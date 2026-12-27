import { printAst } from "./printAst.js";
import { writeFile } from "./writeFile.js";

/**
 * write orchestrator:
 * 1. If hookResult.changed is false, do nothing
 * 2. printAst  -> convert updated ESTree JSON back to JS via estree-printer
 * 3. writeFile -> write poka once
 */
export function writePoka(pokaPath, hookResult) {
    if (!hookResult?.ok || !hookResult.changed) {
        return { written: false };
    }

    const code = printAst(hookResult.ast);
    writeFile(pokaPath, code);
    return { written: true };
}
