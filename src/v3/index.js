import { resolveRaka, getAvailableKeys } from "./resolveRaka/index.js";
import { checkExists } from "./checkExists/index.js";
import { parseAst } from "./parseAst/index.js";
import { analyzeRaka } from "./analyzeRaka/index.js";
import { checkExports } from "./checkExports/index.js";

export { getAvailableKeys };

/**
 * v3 Step 1 orchestrator — inspect `raka` only (read-only, zero regex, zero defaults):
 * 1. resolveRaka  → resolve mapping key via input.mappings (no ".js")
 * 2. checkExists  → confirm raka file exists in cwd
 * 3. parseAst     → convert JS to ESTree JSON (acorn, with loc)
 * 4. analyzeRaka  → extract knowledge JSON via ast-knowledge
 * 5. checkExports → confirm raka has an export ready to be consumed
 */
export function inspectRaka({ cwd, raka }) {
    const resolved = resolveRaka(raka);
    if (!resolved.ok) {
        return { ok: false, cwd, raka, ready: false, error: resolved.error };
    }

    const exists = checkExists(cwd, resolved.rakaFile);
    if (!exists.ok) {
        return {
            ok: false,
            cwd,
            raka: resolved.raka,
            rakaFile: resolved.rakaFile,
            inputVersion: resolved.inputVersion,
            ready: false,
            error: exists.error
        };
    }

    const parsed = parseAst(exists.rakaPath, resolved.rakaFile);
    if (!parsed.ok) {
        return {
            ok: false,
            cwd,
            raka: resolved.raka,
            rakaFile: resolved.rakaFile,
            rakaPath: exists.rakaPath,
            inputVersion: resolved.inputVersion,
            ready: false,
            error: parsed.error
        };
    }

    const knowledge = analyzeRaka(parsed.ast);
    const exported = checkExports(knowledge, resolved.rakaFile);

    if (!exported.ok) {
        return {
            ok: false,
            cwd,
            raka: resolved.raka,
            rakaFile: resolved.rakaFile,
            rakaPath: exists.rakaPath,
            inputVersion: resolved.inputVersion,
            ready: false,
            exports: exported.exports,
            error: exported.error
        };
    }

    return {
        ok: true,
        cwd,
        raka: resolved.raka,
        rakaFile: resolved.rakaFile,
        rakaPath: exists.rakaPath,
        inputVersion: resolved.inputVersion,
        ready: true,
        exports: exported.exports,
        knowledge
    };
}
