/**
 * Insert the rendered consume line under the anchor (preserving EOL).
 */
export function insertConsume(content, anchorIndex, line) {
    const eol = content.includes("\r\n") ? "\r\n" : "\n";
    const lines = content.replace(/\r\n/g, "\n").split("\n");

    if (lines[anchorIndex + 1] === "") {
        lines.splice(anchorIndex + 2, 0, line);
    } else {
        lines.splice(anchorIndex + 1, 0, "", line);
    }

    return lines.join(eol);
}
