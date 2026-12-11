import prismaClient from "../tools/prisma";

export async function registrarAcessoSensivel(opts: {
    userId?: number;
    recurso: "paciente" | "solicitacao";
    recursoId: number;
}): Promise<void> {
    if (!opts.userId) return;
    try {
        await prismaClient.$executeRaw`
            INSERT INTO acessos_sensiveis (id_user, recurso, recurso_id, created)
            VALUES (${opts.userId}, ${opts.recurso}, ${opts.recursoId}, NOW())
        `;
    } catch (error) {
        console.error("Falha ao registrar acesso sensível:", error);
    }
}
