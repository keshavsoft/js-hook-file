/**
 * Insert the rendered import line right after the last existing import line.
 */
export function insertImport(content, line) {
    const eol = content.includes("\r\n") ? "\r\n" : "\n";
    const lines = content.replace(/\r\n/g, "\n").split("\n");

    let insertAt = 0;
    for (let i = 0; i < lines.length; i++) {
        if (/^\s*import\s+/.test(lines[i])) {
            insertAt = i + 1;
        }
    }

    lines.splice(insertAt, 0, line);
    return lines.join(eol);
}
