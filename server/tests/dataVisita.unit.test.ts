import { hojeIsoSaoPaulo, parseDataVisita } from "../src/utils/dataVisita";

// 10/12/2026 01:30 UTC = 09/12/2026 22:30 em São Paulo
const NOW = new Date("2026-12-10T01:30:00Z");

describe("hojeIsoSaoPaulo", () => {
    it("usa o dia no fuso de São Paulo, não o de UTC", () => {
        expect(hojeIsoSaoPaulo(NOW)).toBe("2026-12-09");
    });
});

describe("parseDataVisita", () => {
    it("aceita hoje e datas futuras em dias úteis", () => {
        expect(parseDataVisita("2026-12-09", NOW)).toBe("2026-12-09"); // quarta
        expect(parseDataVisita(" 2027-01-15 ", NOW)).toBe("2027-01-15"); // sexta
        expect(parseDataVisita("2026-12-14", NOW)).toBe("2026-12-14"); // segunda
    });

    it("rejeita datas anteriores a hoje", () => {
        expect(() => parseDataVisita("2026-12-08", NOW)).toThrow("anterior a hoje");
    });

    it("rejeita sábado e domingo", () => {
        expect(() => parseDataVisita("2026-12-12", NOW)).toThrow("sábados e domingos");
        expect(() => parseDataVisita("2026-12-13", NOW)).toThrow("sábados e domingos");
    });

    it("rejeita formato inválido e datas inexistentes", () => {
        expect(() => parseDataVisita("segunda à tarde", NOW)).toThrow("inválida");
        expect(() => parseDataVisita("09/12/2026", NOW)).toThrow("inválida");
        expect(() => parseDataVisita("2027-02-30", NOW)).toThrow("inválida");
        expect(() => parseDataVisita(undefined, NOW)).toThrow("inválida");
    });
});
