import input from "json-api-builder-input";

export function buildImportNode({ localName, spec }) {
    const template = input?.snippets?.crud?.import;
    if (!template) {
        return { ok: false, error: "Missing input.snippets.crud.import." };
    }

    const node = structuredClone(template);
    node.specifiers[0].local.name = localName;
    node.source.value = spec;
    node.source.raw = JSON.stringify(spec);

    return { ok: true, node };
}
