import { resolve } from "./resolve.js";
import { exists } from "./exists.js";
import { parsePoka } from "./parse.js";
import { analyze } from "./analyze.js";
import { checkReady } from "./checkReady.js";

/**
 * Build pokaKnowledge and keep parsed AST once (resolve → exists → parsePoka → analyze → checkReady).
 */
export function studyPoka({ cwd, poka }) {
    const resolved = resolve(poka);
    if (!resolved.ok) return { ok: false, cwd, poka, ready: false, host: null, variableNames: [], ast: null, knowledge: null, error: resolved.error };

    const file = exists(cwd, resolved.pokaFile);
    if (!file.ok) return { ok: false, cwd, poka: resolved.poka, pokaFile: resolved.pokaFile, ready: false, host: null, variableNames: [], ast: null, knowledge: null, error: file.error };

    const parsed = parsePoka(file.pokaPath, resolved.pokaFile);
    if (!parsed.ok) return { ok: false, cwd, poka: resolved.poka, pokaFile: resolved.pokaFile, pokaPath: file.pokaPath, ready: false, host: null, variableNames: [], ast: null, knowledge: null, error: parsed.error };

    const knowledge = analyze(parsed.ast);
    const readyCheck = checkReady(parsed.ast, resolved.pokaFile);

    return {
        ok: readyCheck.ok,
        cwd,
        poka: resolved.poka,
        pokaFile: resolved.pokaFile,
        pokaPath: file.pokaPath,
        inputVersion: resolved.inputVersion,
        ready: readyCheck.ready,
        host: readyCheck.host,
        variableNames: readyCheck.variableNames,
        ast: parsed.ast,
        knowledge,
        ...(readyCheck.ok ? {} : { error: readyCheck.error })
    };
}
