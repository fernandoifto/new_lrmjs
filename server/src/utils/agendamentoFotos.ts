import fs from "fs";
import path from "path";

const UPLOADS_BASE = path.resolve(__dirname, "../../uploads");

export function parseFotos(fotos?: string | null): string[] {
    if (!fotos) return [];
    try {
        const parsed = JSON.parse(fotos);
        return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
    } catch {
        return [];
    }
}

export async function removeAgendamentoFotos(fotos?: string | null): Promise<number> {
    let removidos = 0;
    for (const url of parseFotos(fotos)) {
        const rel = url.replace(/^\/+/, "").replace(/^uploads\//, "");
        if (!rel || rel.includes("..")) continue;
        const abs = path.resolve(UPLOADS_BASE, rel);
        if (abs !== UPLOADS_BASE && !abs.startsWith(UPLOADS_BASE + path.sep)) continue;
        try {
            await fs.promises.unlink(abs);
            removidos++;
        } catch {
            // arquivo já inexistente
        }
    }
    return removidos;
}
