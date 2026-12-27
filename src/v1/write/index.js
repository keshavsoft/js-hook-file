import fs from "node:fs";

/**
 * Stage 3: Write updated poka file once to disk if anything changed.
 */
export function write(plan, applied) {
    if (applied.changed) {
        fs.writeFileSync(plan.pokaPath, applied.content, "utf8");
    }

    return {
        written: applied.changed,
        importResult: applied.importResult,
        consumeResult: applied.consumeResult
    };
}
