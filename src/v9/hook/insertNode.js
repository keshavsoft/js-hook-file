function shiftLoc(node, delta, seen = new Set()) {
    if (!node || typeof node !== "object" || seen.has(node) || delta === 0) return;
    seen.add(node);

    if (Array.isArray(node)) {
        for (const item of node) shiftLoc(item, delta, seen);
        return;
    }

    if (node.loc?.start && !seen.has(node.loc.start)) {
        seen.add(node.loc.start);
        node.loc.start.line += delta;
    }
    if (node.loc?.end && !seen.has(node.loc.end)) {
        seen.add(node.loc.end);
        node.loc.end.line += delta;
    }

    for (const [key, value] of Object.entries(node)) {
        if (key === "loc") continue;
        if (value && typeof value === "object") {
            shiftLoc(value, delta, seen);
        }
    }
}

/**
 * Splice an ESTree statement node into program.body and re-anchor loc lines
 * so estree-printer preserves existing blank lines and applies blankLinesBefore.
 */
export function insertNode(ast, index, node, blankLinesBefore) {
    const body = ast.body;
    const prev = index > 0 ? body[index - 1] : null;
    const next = index < body.length ? body[index] : null;

    const originalGap =
        prev?.loc && next?.loc
            ? Math.max(0, next.loc.start.line - prev.loc.end.line - 1)
            : 0;

    const targetStartLine = prev?.loc ? prev.loc.end.line + 1 + blankLinesBefore : 1;

    if (node.loc?.start && node.loc?.end) {
        shiftLoc(node, targetStartLine - node.loc.start.line);
    } else {
        node.loc = {
            start: { line: targetStartLine, column: 0 },
            end: { line: targetStartLine, column: 0 }
        };
    }

    if (next?.loc) {
        const desiredNextStart = node.loc.end.line + 1 + originalGap;
        const delta = desiredNextStart - next.loc.start.line;
        if (delta !== 0) {
            for (let i = index; i < body.length; i++) {
                shiftLoc(body[i], delta);
            }
        }
    }

    body.splice(index, 0, node);
    return ast;
}
