import { studyRaka, getAvailableKeys } from "./raka/index.js";

export { getAvailableKeys };

/**
 * v4 orchestrator — study raka and return summary (poka untouched).
 */
export function inspectRaka({ cwd, raka }) {
    return studyRaka({ cwd, raka });
}
