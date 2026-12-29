import input from "json-api-builder-input";

export function resolve(poka) {
    if (!poka || typeof poka !== "string" || !poka.trim()) {
        return { ok: false, error: "Missing required input: poka." };
    }

    const key = poka.trim();
    const mappings = input?.mappings || {};
    const available = Object.keys(mappings);

    if (key.endsWith(".js")) {
        return {
            ok: false,
            error: `Pass key name without ".js" for poka (got "${key}"). Available keys: ${available.join(", ")}.`
        };
    }

    if (!Object.hasOwn(mappings, key)) {
        return {
            ok: false,
            error: `Unknown poka key "${key}". Available keys: ${available.join(", ")}.`
        };
    }

    return { ok: true, poka: key, pokaFile: mappings[key], inputVersion: input?.version ?? null };
}
