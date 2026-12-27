import input from "json-api-builder-input";
import printEstree from "estree-printer";

/**
 * Render the import line strictly from input.snippets.crud.import via estree-printer.
 */
export function renderImport({ spec, exportType, exportName, localName }) {
    const template = input?.snippets?.crud?.import;
    if (!template) {
        return { ok: false, reason: "missing input.snippets.crud.import" };
    }

    const node = structuredClone(template);
    if (exportType === "named") {
        node.specifiers = [
            {
                type: "ImportSpecifier",
                imported: { type: "Identifier", name: exportName },
                local: { type: "Identifier", name: localName }
            }
        ];
    } else {
        node.specifiers[0].local.name = localName;
    }

    node.source.value = spec;
    node.source.raw = JSON.stringify(spec);

    const line = printEstree({ type: "Program", sourceType: "module", body: [node] }).trim();
    return { ok: true, line };
}
