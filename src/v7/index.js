import { studyRaka, getAvailableKeys } from "./raka/index.js";
import { studyPoka } from "./poka/index.js";
import { validatePair } from "./validate/index.js";

export { studyRaka, studyPoka, validatePair, getAvailableKeys };

/**
 * v7 orchestrator:
 * 1. Build rakaReport (rakaKnowledge) once outside
 * 2. Build pokaReport (pokaKnowledge) once outside
 * 3. Pass both knowledge objects into pure validatePair (no JS access in validate/)
 */
export function inspectPair({ cwd, raka, poka }) {
    const rakaReport = studyRaka({ cwd, raka });
    const pokaReport = studyPoka({ cwd, poka });

    if (!rakaReport.ok || !pokaReport.ok) {
        return {
            ok: false,
            cwd,
            raka: rakaReport,
            poka: pokaReport,
            validate: null
        };
    }

    const validation = validatePair({
        rakaKey: rakaReport.raka,
        rakaFile: rakaReport.rakaFile,
        rakaPath: rakaReport.rakaPath,
        rakaKnowledge: rakaReport.knowledge,
        pokaFile: pokaReport.pokaFile,
        pokaPath: pokaReport.pokaPath,
        hostName: pokaReport.host.name,
        variableNames: pokaReport.variableNames,
        pokaKnowledge: pokaReport.knowledge
    });

    return {
        ok: validation.ok,
        cwd,
        raka: rakaReport,
        poka: pokaReport,
        validate: validation
    };
}
