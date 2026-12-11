-- datavisita passa a ser uma data AAAA-MM-DD escolhida no calendário.
-- Registros antigos (texto livre) recebem a data de cadastro no fuso de São Paulo;
-- "created" é TIMESTAMP sem fuso gravado em UTC pelo Prisma.
UPDATE "agendamentos"
SET "datavisita" = to_char(("created" AT TIME ZONE 'UTC') AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD')
WHERE "datavisita" IS NULL
   OR "datavisita" !~ '^\d{4}-\d{2}-\d{2}$';
