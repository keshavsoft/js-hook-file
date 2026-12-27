import { resolveSpec } from "./resolveSpec.js";
import { addImport } from "./addImport/index.js";
import { addConsume } from "./addConsume/index.js";

/**
 * Apply stage orchestrator:
 * 1. resolveSpec → compute relative ESM import path from poka to raka
 * 2. addImport   → inject import statement into poka
 * 3. addConsume  → inject consume statement into poka
 */
export function apply(plan) {
    const spec = resolveSpec(plan.rakaPath, plan.pokaPath);

    const importStep = addImport({
        content: plan.pokaContent,
        spec,
        raka: plan.rakaFile,
        exportType: plan.exportType,
        exportName: plan.exportName
    });

    const consumeStep = importStep.localName
        ? addConsume({
              content: importStep.content,
              rakaKey: plan.raka,
              localName: importStep.localName
          })
        : {
              content: importStep.content,
              added: false,
              skipped: true,
              reason: importStep.reason,
              line: null
          };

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
