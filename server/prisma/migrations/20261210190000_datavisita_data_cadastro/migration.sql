-- datavisita passa a ser uma data AAAA-MM-DD escolhida no calendário.
-- Registros antigos (texto livre) recebem a data de cadastro no fuso de São Paulo;
-- "created" é TIMESTAMP sem fuso gravado em UTC pelo Prisma.
-- Se a coluna já foi convertida para date, a atualização de texto não se aplica.
DO $$
DECLARE
    tipo text;
BEGIN
    SELECT data_type INTO tipo
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'agendamentos'
      AND column_name = 'datavisita';

    IF tipo IN ('text', 'character varying', 'character') THEN
        UPDATE "agendamentos"
        SET "datavisita" = to_char(("created" AT TIME ZONE 'UTC') AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD')
        WHERE "datavisita" IS NULL
           OR btrim("datavisita") = ''
           OR "datavisita" !~ '^\d{4}-\d{2}-\d{2}$';
    END IF;
END $$;
