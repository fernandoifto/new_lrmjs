const TZ_VISITA = 'America/Sao_Paulo';
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Data de hoje (AAAA-MM-DD) no fuso de São Paulo. */
export function hojeIsoSaoPaulo(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: TZ_VISITA,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(now);
}

export const MSG_FIM_DE_SEMANA = 'Não há coleta aos sábados e domingos. Escolha um dia de segunda a sexta.';

/** Valida a data da visita (AAAA-MM-DD) e rejeita datas anteriores a hoje ou em fim de semana. */
export function parseDataVisita(raw: unknown, now: Date = new Date()): string {
    const value = typeof raw === 'string' ? raw.trim() : '';
    const match = ISO_DATE.exec(value);
    if (!match) {
        throw new Error('Data da visita inválida. Use o formato AAAA-MM-DD.');
    }

    const [, y, m, d] = match;
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    if (
        date.getUTCFullYear() !== Number(y) ||
        date.getUTCMonth() !== Number(m) - 1 ||
        date.getUTCDate() !== Number(d)
    ) {
        throw new Error('Data da visita inválida.');
    }

    if (value < hojeIsoSaoPaulo(now)) {
        throw new Error('A data da visita não pode ser anterior a hoje.');
    }

    const diaSemana = date.getUTCDay();
    if (diaSemana === 0 || diaSemana === 6) {
        throw new Error(MSG_FIM_DE_SEMANA);
    }

    return value;
}
