import fs from "node:fs";
import path from "node:path";

function isFile(filePath) {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
}

/**
 * Resolve raka and poka against cwd and confirm both exist as distinct files.
 */
export function checkFiles({ cwd, raka, poka }) {
    const rakaPath = path.resolve(cwd, raka);
    const pokaPath = path.resolve(cwd, poka);

    if (rakaPath === pokaPath) {
        return { ok: false, error: `raka and poka cannot be the same file (${raka}).` };
    }
    if (!isFile(rakaPath)) {
        return { ok: false, error: `raka not found: ${raka} (in ${cwd}).` };
    }
    if (!isFile(pokaPath)) {
        return { ok: false, error: `poka not found: ${poka} (in ${cwd}).` };
    }

    return { ok: true, rakaPath, pokaPath };
}
