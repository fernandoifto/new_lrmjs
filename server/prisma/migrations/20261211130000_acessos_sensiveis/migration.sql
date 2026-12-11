CREATE TABLE IF NOT EXISTS "acessos_sensiveis" (
    "id" SERIAL PRIMARY KEY,
    "id_user" INTEGER NOT NULL,
    "recurso" VARCHAR(40) NOT NULL,
    "recurso_id" INTEGER NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "acessos_sensiveis_recurso_idx"
    ON "acessos_sensiveis" ("recurso", "recurso_id");
