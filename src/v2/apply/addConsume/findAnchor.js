/**
 * Locate the `new Hono()` line and capture its host variable name.
 */
export function findAnchor(content) {
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const index = lines.findIndex((line) => /new\s+Hono\s*\(/.test(line));
    if (index === -1) {
        return { ok: false, reason: "no `new Hono()` anchor found in poka" };
    }

    const varMatch = lines[index].match(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*new\s+Hono\s*\(/);
    return {
        ok: true,
        index,
        hostVar: varMatch ? varMatch[1] : null
    };
}
