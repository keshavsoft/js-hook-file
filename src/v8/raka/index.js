import { resolve, getAvailableKeys } from "./resolve.js";
import { exists } from "./exists.js";
import { parseRaka } from "./parse.js";
import { analyze } from "./analyze.js";
import { checkExport } from "./checkExport.js";

export { getAvailableKeys };

/**
 * Build rakaKnowledge once (resolve → exists → parseRaka → analyze → checkExport).
 */
export function studyRaka({ cwd, raka }) {
    const resolved = resolve(raka);
    if (!resolved.ok) return { ok: false, cwd, raka, ready: false, knowledge: null, error: resolved.error };

    const file = exists(cwd, resolved.rakaFile);
    if (!file.ok) return { ok: false, cwd, raka: resolved.raka, rakaFile: resolved.rakaFile, ready: false, knowledge: null, error: file.error };

    const parsed = parseRaka(file.rakaPath, resolved.rakaFile);
    if (!parsed.ok) return { ok: false, cwd, raka: resolved.raka, rakaFile: resolved.rakaFile, rakaPath: file.rakaPath, ready: false, knowledge: null, error: parsed.error };

    const knowledge = analyze(parsed.ast);
    const exported = checkExport(knowledge, resolved.rakaFile);

    return {
        ok: exported.ok,
        cwd,
        raka: resolved.raka,
        rakaFile: resolved.rakaFile,
        rakaPath: file.rakaPath,
        inputVersion: resolved.inputVersion,
        ready: exported.ready,
        knowledge,
        ...(exported.ok ? {} : { error: exported.error })
    };
}
