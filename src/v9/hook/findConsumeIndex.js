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
