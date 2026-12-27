import input from "json-api-builder-input";

/**
 * Look up the consume AST snippet in json-api-builder-input by raka key.
 */
export function findSnippet(rakaKey) {
    const template =
        input?.snippets?.crud?.[rakaKey]?.consume ??
        input?.snippets?.[rakaKey]?.consume ??
        null;

    if (!template) {
        return { ok: false, reason: `no consume snippet in input for "${rakaKey}"` };
    }

    return { ok: true, key: rakaKey, template };
}
