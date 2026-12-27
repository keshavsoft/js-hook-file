import input from "json-api-builder-input";

export function getAvailableKeys() {
    return Object.keys(input?.mappings || {});
}

/**
 * Step 1: Resolve `raka` mapping key to its filename via input.mappings.
 * No defaults and no ".js" extensions allowed.
 */
export function resolveRaka(raka) {
    if (!raka || typeof raka !== "string" || !raka.trim()) {
        return { ok: false, error: "Missing required input: raka." };
    }

    const key = raka.trim();
    const mappings = input?.mappings || {};
    const available = Object.keys(mappings);

    if (key.endsWith(".js")) {
        return {
            ok: false,
            error: `Pass key name without ".js" for raka (got "${key}"). Available keys: ${available.join(", ")}.`
        };
    }

    if (!Object.hasOwn(mappings, key)) {
        return {
            ok: false,
            error: `Unknown raka key "${key}". Available keys: ${available.join(", ")}.`
        };
    }

    return {
        ok: true,
        raka: key,
        rakaFile: mappings[key],
        inputVersion: input?.version ?? null
    };
}
