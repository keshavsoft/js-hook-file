import { studyRaka, getAvailableKeys } from "./raka/index.js";
import { studyPoka } from "./poka/index.js";
import { validatePair } from "./validate/index.js";

export { studyRaka, studyPoka, validatePair, getAvailableKeys };

/**
 * v6 orchestrator — raka → poka → validate (no writes yet):
 * 1. studyRaka    → postmortem of raka
 * 2. studyPoka    → postmortem of poka
 * 3. validatePair → confirm raka's default export name is not already present in poka
 */
export function inspectPair({ cwd, raka, poka }) {
    const rakaReport = studyRaka({ cwd, raka });
    const pokaReport = studyPoka({ cwd, poka });
    const validation = validatePair(rakaReport, pokaReport);

    return {
        ok: rakaReport.ok && pokaReport.ok && validation.ok,
        cwd,
        raka: rakaReport,
        poka: pokaReport,
        validate: validation
    };
}
