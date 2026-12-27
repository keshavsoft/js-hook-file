import { validate, getDefaults } from "./validate/index.js";
import { apply } from "./apply/index.js";
import { write } from "./write/index.js";

export { getDefaults };

/**
 * Clean 3-stage orchestrator (v1, single raka -> poka pair):
 * 1. validate → confirm raka & poka exist, differ, and raka has an export
 * 2. apply    → inject import & consume in memory via json-api-builder-input AST snippets
 * 3. write    → write poka once if changed
 */
export function hookPair({ cwd = process.cwd(), raka, poka } = {}) {
    const plan = validate({ cwd, raka, poka });
    if (!plan.ok) {
        return {
            ok: false,
            cwd,
            raka: plan.raka,
            poka: plan.poka,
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
        cwd,
        raka: plan.raka,
        poka: plan.poka,
        inputVersion: plan.inputVersion,
        written: saved.written,
        importResult: saved.importResult,
        consumeResult: saved.consumeResult
    };
}
