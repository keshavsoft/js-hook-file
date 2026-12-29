/**
 * Pure function: check consume status in pokaKnowledge using consumeSnippet metadata.
 * Returns status: "absent" | "present" | "no-snippet".
 */
export function checkConsume({ rakaKey, hostName, pokaKnowledge, consumeSnippet }) {
    if (!consumeSnippet) {
        return {
            status: "no-snippet",
            present: null,
            method: null,
            path: null,
            index: -1,
            reason: `no consume snippet in input for "${rakaKey}"`
        };
    }

    const method = consumeSnippet?.expression?.callee?.property?.name ?? null;
    const routePath = consumeSnippet?.expression?.arguments?.[0]?.value ?? null;
    const calls = pokaKnowledge?.routeCalls ?? [];

    const match = calls.find(
        (call) =>
            call.scope === "program" &&
            call.object === hostName &&
            call.method === method &&
            call.path === routePath
    );

    if (match) {
        return {
            status: "present",
            present: true,
            method,
            path: routePath,
            index: match.index,
            reason: null
        };
    }

    return {
        status: "absent",
        present: false,
        method,
        path: routePath,
        index: -1,
        reason: null
    };
}
