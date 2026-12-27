import { studyRaka, getAvailableKeys } from "./raka/index.js";
import { studyPoka } from "./poka/index.js";

export { studyRaka, studyPoka, getAvailableKeys };

/**
 * v5 orchestrator — separate postmortems for raka and poka (no combining, no writes yet).
 */
export function inspectPair({ cwd, raka, poka }) {
    const rakaReport = studyRaka({ cwd, raka });
    const pokaReport = studyPoka({ cwd, poka });

    return {
        ok: rakaReport.ok && pokaReport.ok,
        cwd,
        raka: rakaReport,
        poka: pokaReport
    };
}
