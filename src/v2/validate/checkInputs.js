/**
 * Verify all required inputs are explicitly provided (no hidden defaults).
 */
export function checkInputs({ cwd, raka, poka }) {
    if (!cwd || typeof cwd !== "string" || !cwd.trim()) {
        return { ok: false, error: "Missing required input: cwd." };
    }
    if (!raka || typeof raka !== "string" || !raka.trim()) {
        return { ok: false, error: "Missing required input: raka." };
    }
    if (!poka || typeof poka !== "string" || !poka.trim()) {
        return { ok: false, error: "Missing required input: poka." };
    }

    return {
        ok: true,
        cwd: cwd.trim(),
        raka: raka.trim(),
        poka: poka.trim()
    };
}
