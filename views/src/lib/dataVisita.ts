/** Data da visita é calendário (BR): AAAA-MM-DD no fuso de São Paulo. */
const TZ_VISITA = 'America/Sao_Paulo';
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const MSG_FIM_DE_SEMANA = 'Não há coleta aos sábados e domingos. Escolha um dia de segunda a sexta.';

export function hojeIsoSaoPaulo(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: TZ_VISITA,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(now);
}

export function isFimDeSemana(value: string): boolean {
    const match = ISO_DATE.exec(value);
    if (!match) return false;
    const [, y, m, d] = match;
    const diaSemana = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay();
    return diaSemana === 0 || diaSemana === 6;
}

/** Para o onChange do input de data: o navegador bloqueia o envio e mostra a mensagem. */
export function validarDiaUtil(input: HTMLInputElement): void {
    input.setCustomValidity(isFimDeSemana(input.value) ? MSG_FIM_DE_SEMANA : '');
    if (input.validationMessage) input.reportValidity();
}

/** AAAA-MM-DD → DD/MM/AAAA; valores fora do formato são devolvidos como estão. */
export function formatDataVisita(value: string | null | undefined): string {
    if (!value) return '';
    const match = ISO_DATE.exec(value.trim());
    if (!match) return value;
    const [, y, m, d] = match;
    return `${d}/${m}/${y}`;
}
