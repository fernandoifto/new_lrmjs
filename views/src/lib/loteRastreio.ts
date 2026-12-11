/** Código de rastreabilidade: L{id}-{numero}-{validade AAMMDD}{unidade}[-sequência hexadecimal]. */

const HEX_SEQUENCIA_RE = /^[0-9A-F]{8,20}$/;

let sequenciaHex = 0;

/**
 * 20 caracteres hexadecimais: instante (12) + contador (4) + aleatório (4).
 * O contador separa etiquetas no mesmo milissegundo; o aleatório separa dois computadores.
 */
export function gerarSequenciaHex(): string {
    sequenciaHex = (sequenciaHex + 1) & 0xffff;
    const tempo = Date.now().toString(16).toUpperCase().padStart(12, "0").slice(-12);
    const seq = sequenciaHex.toString(16).toUpperCase().padStart(4, "0");
    const aleatorio = new Uint8Array(2);
    const cryptoApi = globalThis.crypto;
    if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
        cryptoApi.getRandomValues(aleatorio);
    } else {
        aleatorio[0] = Math.floor(Math.random() * 256);
        aleatorio[1] = Math.floor(Math.random() * 256);
    }
    const rand = Array.from(aleatorio, (b) => b.toString(16).padStart(2, "0").toUpperCase()).join("");
    return `${tempo}${seq}${rand}`;
}

/** Datas de lote são calendário (BR); evita divergência UTC vs navegador. */
const TZ_LOTE = 'America/Sao_Paulo';

function datePartsInTimeZone(
    datavencimento: string | Date,
    timeZone: string
): { year: number; month: number; day: number } {
    const d = new Date(datavencimento);
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(d);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    return {
        year: parseInt(get('year'), 10),
        month: parseInt(get('month'), 10),
        day: parseInt(get('day'), 10),
    };
}

function aammddFromParts(year: number, month: number, day: number): string {
    const yy = String(year).slice(-2);
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${yy}${mm}${dd}`;
}

/** Validade AAMMDD no fuso do sistema (America/Sao_Paulo). */
export function formatValidadeAammdd(datavencimento: string | Date): string {
    const { year, month, day } = datePartsInTimeZone(datavencimento, TZ_LOTE);
    return aammddFromParts(year, month, day);
}

export function sanitizeNumeroLoteParaCodigo(numero: string): string {
    return (
        String(numero || '')
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
            .slice(0, 20) || 'SEMNUM'
    );
}

export function buildCodigoRastreioLote(opts: {
    id: number;
    numero: string;
    datavencimento: string | Date;
}): string {
    const numero = sanitizeNumeroLoteParaCodigo(opts.numero);
    const validade = formatValidadeAammdd(opts.datavencimento);
    return `L${opts.id}-${numero}-${validade}`;
}

/** Ex.: L1-000001124-2810291-019B8E4A1C3F0001A1B2 */
export function buildCodigoRastreioUnidade(
    opts: {
        id: number;
        numero: string;
        datavencimento: string | Date;
    },
    unidade: number,
    sequenciaHexadecimal?: string
): string {
    const base = `${buildCodigoRastreioLote(opts)}${unidade}`;
    if (sequenciaHexadecimal == null || sequenciaHexadecimal === "") {
        return base;
    }
    const hex = sequenciaHexadecimal.trim().toUpperCase();
    if (!HEX_SEQUENCIA_RE.test(hex)) {
        throw new Error("Sequência hexadecimal inválida");
    }
    return `${base}-${hex}`;
}

export type CodigoRastreioParsed = {
    idLote: number;
    numero: string;
    validadeAammdd: string;
    unidade: number | null;
    hexUnico: string | null;
    codigoBase: string;
    codigo: string;
};

/**
 * Interpreta L{id}-{numero}-{AAMMDD}{unidade} e o sufixo hexadecimal opcional.
 * Ex.: L1-000001124-2810291-019B8E4A1C3F0001A1B2 → unidade 1.
 */
export function parseCodigoRastreio(raw: string): CodigoRastreioParsed | null {
    const codigo = String(raw || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '');
    const m = codigo.match(/^L(\d+)-([A-Z0-9]+)-(\d{6})(\d*)(?:-([0-9A-F]{8,20}))?$/);
    if (!m) {
        return null;
    }
    const idLote = parseInt(m[1], 10);
    const numero = m[2];
    const validadeAammdd = m[3];
    const unidadeStr = m[4];
    const hexUnico = m[5] ?? null;
    const unidade = unidadeStr ? parseInt(unidadeStr, 10) : null;
    if (Number.isNaN(idLote) || idLote < 1) {
        return null;
    }
    if (unidade !== null && (Number.isNaN(unidade) || unidade < 1)) {
        return null;
    }
    return {
        idLote,
        numero,
        validadeAammdd,
        unidade,
        hexUnico,
        codigoBase: `L${idLote}-${numero}-${validadeAammdd}`,
        codigo,
    };
}

export function formatValidadeBr(datavencimento: string | Date): string {
    return new Date(datavencimento).toLocaleDateString('pt-BR', {
        timeZone: TZ_LOTE,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}
