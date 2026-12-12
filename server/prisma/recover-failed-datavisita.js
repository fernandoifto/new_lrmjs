/**
 * Se a migração da datavisita ficou marcada como falha, libera o Prisma
 * para aplicá-la de novo. O SQL foi tornado seguro para coluna texto ou date.
 */
const { Client } = require("pg");

const MIGRATION = "20261210190000_datavisita_data_cadastro";

function clientConfig(connectionString) {
    const url = new URL(connectionString);
    url.searchParams.delete("schema");
    const sslmode = url.searchParams.get("sslmode");
    const config = { connectionString: url.toString() };
    if (sslmode === "require" || sslmode === "prefer" || sslmode === "no-verify") {
        url.searchParams.delete("sslmode");
        config.connectionString = url.toString();
        config.ssl = { rejectUnauthorized: false };
    } else if (sslmode === "disable") {
        url.searchParams.delete("sslmode");
        config.connectionString = url.toString();
        config.ssl = false;
    }
    return config;
}

async function main() {
    const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error("DIRECT_URL ou DATABASE_URL não definida");
    }

    const client = new Client(clientConfig(connectionString));
    await client.connect();
    try {
        const found = await client.query(
            `SELECT migration_name, finished_at, rolled_back_at, logs
             FROM "_prisma_migrations"
             WHERE migration_name = $1
             ORDER BY started_at DESC
             LIMIT 1`,
            [MIGRATION]
        );
        const row = found.rows[0];
        if (!row || row.finished_at || row.rolled_back_at) {
            return;
        }

        if (row.logs) {
            console.error(`Migração ${MIGRATION} falhou anteriormente:\n${row.logs}`);
        }

        await client.query(
            `UPDATE "_prisma_migrations"
             SET rolled_back_at = NOW()
             WHERE migration_name = $1
               AND finished_at IS NULL
               AND rolled_back_at IS NULL`,
            [MIGRATION]
        );
        console.log(`Migração ${MIGRATION} marcada como revertida para nova tentativa.`);
    } finally {
        await client.end();
    }
}

main().catch((error) => {
    console.error("Falha ao liberar a migração da datavisita:", error);
    process.exit(1);
});
