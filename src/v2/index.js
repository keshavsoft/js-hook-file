import { validate, getAvailableKeys } from "./validate/index.js";
import { apply } from "./apply/index.js";
import { write } from "./write/index.js";

export { getAvailableKeys };

/**
 * Top-level v2 orchestrator (explicit mapping keys only — no defaults, no ".js"):
 * 1. validate → checkInputs → resolveMappings → checkFiles → readExport → readPoka
 * 2. apply    → resolveSpec → addImport → addConsume
 * 3. write    → shouldWrite → writePoka
 */
export function hookPair({ cwd, raka, poka }) {
    const plan = validate({ cwd, raka, poka });
    if (!plan.ok) {
        return {
            ok: false,
            cwd: plan.cwd,
            raka: plan.raka,
            poka: plan.poka,
            rakaFile: plan.rakaFile ?? null,
            pokaFile: plan.pokaFile ?? null,
            inputVersion: plan.inputVersion,
            error: plan.error,
            written: false,
            importResult: null,
            consumeResult: null
        };
    }

    const applied = apply(plan);
    const saved = write(plan, applied);

    return {
        ok: true,
        cwd: plan.cwd,
        raka: plan.raka,
        poka: plan.poka,
        rakaFile: plan.rakaFile,
        pokaFile: plan.pokaFile,
        inputVersion: plan.inputVersion,
        written: saved.written,
        importResult: saved.importResult,
        consumeResult: saved.consumeResult
    };
}
