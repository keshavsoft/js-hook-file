import input from "json-api-builder-input";

export function getAvailableKeys() {
    return Object.keys(input?.mappings || {});
}

/**
 * Resolve raka and poka key names strictly via input.mappings (no ".js" allowed).
 */
export function resolveMappings({ raka, poka }) {
    const mappings = input?.mappings || {};
    const available = Object.keys(mappings);

    if (raka.endsWith(".js")) {
        return {
            ok: false,
            error: `Pass key name without ".js" for raka (got "${raka}"). Available keys: ${available.join(", ")}.`
        };
    }
    if (poka.endsWith(".js")) {
        return {
            ok: false,
            error: `Pass key name without ".js" for poka (got "${poka}"). Available keys: ${available.join(", ")}.`
        };
    }
    if (!Object.hasOwn(mappings, raka)) {
        return {
            ok: false,
            error: `Unknown raka key "${raka}". Available keys: ${available.join(", ")}.`
        };
    }
    if (!Object.hasOwn(mappings, poka)) {
        return {
            ok: false,
            error: `Unknown poka key "${poka}". Available keys: ${available.join(", ")}.`
        };
    }

    return {
        ok: true,
        rakaKey: raka,
        pokaKey: poka,
        rakaFile: mappings[raka],
        pokaFile: mappings[poka]
    };
}
