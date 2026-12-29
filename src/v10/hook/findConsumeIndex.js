function findMemberCallIndex(body, target) {
    const [objName, methodName] = String(target).split(".");
    if (!objName || !methodName) return -1;

    return body.findIndex((node) => {
        if (node.type !== "ExpressionStatement") return false;
        const expr = node.expression;
        if (expr?.type !== "CallExpression" || expr.callee?.type !== "MemberExpression") return false;
        return expr.callee.object?.name === objName && expr.callee.property?.name === methodName;
    });
}

function resolveFallbackIndex(fallback, pokaKnowledge, pokaAst) {
    if (!fallback) return -1;
    const candidates = Array.isArray(fallback) ? fallback : [fallback];
    const body = pokaAst?.body ?? [];

    for (const candidate of candidates) {
        if (candidate === "exports.defaultExport" || candidate === "exports.defaultExport.index") {
            const defaultExport = pokaKnowledge?.exports?.defaultExport;
            if (defaultExport) return defaultExport.index;
            continue;
        }

        if (typeof candidate === "string" && candidate.includes(".")) {
            const idx = findMemberCallIndex(body, candidate);
            if (idx !== -1) return idx;
        }
    }

    return -1;
}

export function findConsumeIndex(pokaKnowledge, pokaAst, guidelines) {
    const rule = guidelines?.consume;
    if (!rule) {
        return { ok: false, error: "Missing input.snippets.routes.guidelines.consume." };
    }

    const topRoutes = (pokaKnowledge?.routeCalls ?? []).filter((call) => call.scope === "program");
    if (topRoutes.length > 0) {
        return {
            ok: true,
            index: topRoutes[topRoutes.length - 1].index + 1,
            blankLinesBefore: 0
        };
    }

    const fallbackIndex = resolveFallbackIndex(rule.fallbackBefore, pokaKnowledge, pokaAst);
    if (fallbackIndex !== -1) {
        return {
            ok: true,
            index: fallbackIndex,
            blankLinesBefore: rule.blankLinesBefore
        };
    }

    const defaultExport = pokaKnowledge?.exports?.defaultExport;
    if (defaultExport) {
        return {
            ok: true,
            index: defaultExport.index,
            blankLinesBefore: rule.blankLinesBefore
        };
    }

    return {
        ok: true,
        index: pokaAst.body.length,
        blankLinesBefore: rule.blankLinesBefore
    };
}
