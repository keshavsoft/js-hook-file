import path from "node:path";
import input from "json-api-builder-input";
import printEstree from "estree-printer";

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toValidIdentifier(fileName) {
    const base = path.basename(fileName, path.extname(fileName));
    const cleaned = base.replace(/[^A-Za-z0-9_$]/g, "_");
    if (!cleaned) return "handler";
    return /^[0-9]/.test(cleaned) ? `_${cleaned}` : cleaned;
}

function findExistingImportLocal(content, spec) {
    const escaped = escapeRegExp(spec);
    const defaultRe = new RegExp(`^\\s*import\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+["']${escaped}["']`, "m");
    const defaultMatch = content.match(defaultRe);
    if (defaultMatch) return defaultMatch[1];

    const namedRe = new RegExp(`^\\s*import\\s+\\{([^}]+)\\}\\s+from\\s+["']${escaped}["']`, "m");
    const namedMatch = content.match(namedRe);
    if (namedMatch) {
        const first = namedMatch[1].split(",")[0].trim();
        const aliasParts = first.split(/\s+as\s+/);
        return (aliasParts[1] || aliasParts[0]).trim();
    }

    const nsRe = new RegExp(`^\\s*import\\s+\\*\\s+as\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+["']${escaped}["']`, "m");
    const nsMatch = content.match(nsRe);
    if (nsMatch) return nsMatch[1];

    return null;
}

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

function pickLocalName(content, raka, exportName) {
    const taken = collectImportedNames(content);
    if (!taken.has(exportName)) return exportName;

    const base = toValidIdentifier(raka);
    if (!taken.has(base)) return base;

    let i = 2;
    while (taken.has(`${base}_${i}`)) i++;
    return `${base}_${i}`;
}

function renderImportLine({ spec, exportType, exportName, localName }) {
    const template = input?.snippets?.crud?.import;
    if (template && exportType !== "named") {
        const node = structuredClone(template);
        node.specifiers[0].local.name = localName;
        node.source.value = spec;
        node.source.raw = JSON.stringify(spec);
        return printEstree({ type: "Program", sourceType: "module", body: [node] }).trim();
    }

    if (exportType === "named") {
        const specifier = localName === exportName ? exportName : `${exportName} as ${localName}`;
        return `import { ${specifier} } from "${spec}";`;
    }

    return `import ${localName} from "${spec}";`;
}

/**
 * Add an import for `raka` into `poka` content (idempotent + collision-safe).
 */
export function addImport({ content, spec, raka, exportType, exportName }) {
    const existingLocal = findExistingImportLocal(content, spec);
    if (existingLocal) {
        return {
            content,
            added: false,
            skipped: true,
            reason: "already imported",
            localName: existingLocal,
            line: null
        };
    }

    const localName = pickLocalName(content, raka, exportName);
    const line = renderImportLine({ spec, exportType, exportName, localName });

    const eol = content.includes("\r\n") ? "\r\n" : "\n";
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    let insertAt = 0;
    for (let i = 0; i < lines.length; i++) {
        if (/^\s*import\s+/.test(lines[i])) {
            insertAt = i + 1;
        }
    }

    lines.splice(insertAt, 0, line);
    return {
        content: lines.join(eol),
        added: true,
        skipped: false,
        reason: null,
        localName,
        line
    };
}
