export function findImportIndex(pokaKnowledge, guidelines) {
    const rule = guidelines?.import;
    if (!rule) {
        return { ok: false, error: "Missing input.snippets.routes.guidelines.import." };
    }

    const imports = pokaKnowledge?.imports;
    const index = imports && imports.count > 0 ? imports.endIndex + 1 : rule.fallbackIndex;

    return { ok: true, index, blankLinesBefore: rule.blankLinesBefore };
}
