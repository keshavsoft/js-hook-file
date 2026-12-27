import path from "node:path";
import input from "json-api-builder-input";
import printEstree from "estree-printer";

function resolveInputKey(raka) {
    const fileName = path.basename(raka);
    const mappings = input?.mappings || {};
    for (const [key, mappedFile] of Object.entries(mappings)) {
        if (mappedFile === fileName) return key;
    }
    return path.basename(raka, path.extname(raka));
}

function findConsumeNode(raka) {
    const key = resolveInputKey(raka);
    const crudEntry = input?.snippets?.crud?.[key];
    if (crudEntry?.consume) return crudEntry.consume;

    const topEntry = input?.snippets?.[key];
    if (topEntry?.consume) return topEntry.consume;
    return null;
}

function findHonoAnchor(lines) {
    const index = lines.findIndex((line) => /new\s+Hono\s*\(/.test(line));
    if (index === -1) return { index: -1, hostVar: null };
    const varMatch = lines[index].match(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*new\s+Hono\s*\(/);
    return { index, hostVar: varMatch ? varMatch[1] : null };
}

function renderConsumeLine(template, localName, hostVar) {
    const node = structuredClone(template);
    if (hostVar && node?.expression?.callee?.object?.type === "Identifier") {
        node.expression.callee.object.name = hostVar;
    }

    const args = node?.expression?.arguments;
    if (Array.isArray(args) && args.length >= 2 && args[1]?.type === "Identifier") {
        args[1].name = localName;
    }

    return printEstree({ type: "Program", sourceType: "module", body: [node] }).trim();
}

/**
 * Add the consume line from json-api-builder-input for `raka` into `poka` content (idempotent).
 */
export function addConsume({ content, raka, localName }) {
    const template = findConsumeNode(raka);
    if (!template) {
        return {
            content,
            added: false,
            skipped: true,
            reason: "no consume snippet in input",
            line: null
        };
    }

    const eol = content.includes("\r\n") ? "\r\n" : "\n";
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const anchor = findHonoAnchor(lines);
    if (anchor.index === -1) {
        return {
            content,
            added: false,
            skipped: true,
            reason: "no `new Hono()` anchor found in poka",
            line: null
        };
    }

    const line = renderConsumeLine(template, localName, anchor.hostVar);
    if (content.includes(line)) {
        return {
            content,
            added: false,
            skipped: true,
            reason: "already consumed",
            line: null
        };
    }

    if (lines[anchor.index + 1] === "") {
        lines.splice(anchor.index + 2, 0, line);
    } else {
        lines.splice(anchor.index + 1, 0, "", line);
    }
    return {
        content: lines.join(eol),
        added: true,
        skipped: false,
        reason: null,
        line
    };
}
