import path from "node:path";

function collectImportedNames(content) {
    const names = new Set();
    const importRe = /^\s*import\s+(.+?)\s+from\s+["'][^"']+["']/gm;

    for (const match of content.matchAll(importRe)) {
        const clause = match[1].trim();
        const braceMatch = clause.match(/\{([^}]+)\}/);
        if (braceMatch) {
            for (const part of braceMatch[1].split(",")) {
                const trimmed = part.trim();
                if (!trimmed) continue;
                const aliasParts = trimmed.split(/\s+as\s+/);
                names.add((aliasParts[1] || aliasParts[0]).trim());
            }
        }
        const withoutBraces = clause.replace(/\{[^}]*\}/, "").replace(/,/g, " ").trim();
        const nsMatch = withoutBraces.match(/^\*\s+as\s+([A-Za-z_$][\w$]*)$/);
        if (nsMatch) {
            names.add(nsMatch[1]);
        } else if (/^[A-Za-z_$][\w$]*$/.test(withoutBraces)) {
            names.add(withoutBraces);
        }
    }

    return names;
}

function toValidIdentifier(fileName) {
    const base = path.basename(fileName, path.extname(fileName));
    const cleaned = base.replace(/[^A-Za-z0-9_$]/g, "_");
    if (!cleaned) return "";
    return /^[0-9]/.test(cleaned) ? `_${cleaned}` : cleaned;
}

/**
 * Pick a collision-free local identifier for importing `raka` into `content`.
 */
export function pickLocalName(content, raka, exportName) {
    const taken = collectImportedNames(content);
    if (!taken.has(exportName)) {
        return { ok: true, localName: exportName };
    }

    const base = toValidIdentifier(raka);
    if (!base) {
        return { ok: false, reason: `cannot derive identifier from ${raka}` };
    }
    if (!taken.has(base)) {
        return { ok: true, localName: base };
    }

    let suffix = 2;
    while (taken.has(`${base}_${suffix}`)) suffix++;
    return { ok: true, localName: `${base}_${suffix}` };
}
