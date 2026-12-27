import path from "node:path";
import { addImport } from "./addImport.js";
import { addConsume } from "./addConsume.js";

function toImportSpecifier(rakaPath, pokaPath) {
    let rel = path.relative(path.dirname(pokaPath), rakaPath).replace(/\\/g, "/");
    if (!rel.startsWith(".")) rel = `./${rel}`;
    return rel;
}

/**
 * Stage 2: Apply import + consume for the single raka -> poka pair (in memory).
 */
export function apply(plan) {
    const spec = toImportSpecifier(plan.rakaPath, plan.pokaPath);
    const importStep = addImport({
        content: plan.pokaContent,
        spec,
        raka: plan.raka,
        exportType: plan.exportType,
        exportName: plan.exportName
    });

    const consumeStep = addConsume({
        content: importStep.content,
        raka: plan.raka,
        localName: importStep.localName
    });

    return {
        content: consumeStep.content,
        changed: importStep.added || consumeStep.added,
        importResult: {
            added: importStep.added,
            skipped: importStep.skipped,
            reason: importStep.reason,
            localName: importStep.localName,
            line: importStep.line
        },
        consumeResult: {
            added: consumeStep.added,
            skipped: consumeStep.skipped,
            reason: consumeStep.reason,
            line: consumeStep.line
        }
    };
}
