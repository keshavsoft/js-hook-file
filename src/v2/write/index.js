import { shouldWrite } from "./shouldWrite.js";
import { writePoka } from "./writePoka.js";

/**
 * Write stage orchestrator:
 * 1. shouldWrite → check if poka changed
 * 2. writePoka   → persist poka once
 */
export function write(plan, applied) {
    const changed = shouldWrite(applied);
    if (changed) {
        writePoka(plan.pokaPath, applied.content);
    }

    return {
        written: changed,
        importResult: applied.importResult,
        consumeResult: applied.consumeResult
    };
}
