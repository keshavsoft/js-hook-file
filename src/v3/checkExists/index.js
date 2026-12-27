import fs from "node:fs";
import path from "node:path";

/**
 * Step 2: Check that `rakaFile` exists as a file inside `cwd`.
 */
export function checkExists(cwd, rakaFile) {
    if (!cwd || typeof cwd !== "string" || !cwd.trim()) {
        return { ok: false, error: "Missing required input: cwd." };
    }

    const rakaPath = path.resolve(cwd.trim(), rakaFile);

    let exists = false;
    try {
        exists = fs.statSync(rakaPath).isFile();
    } catch {
        exists = false;
    }

    if (!exists) {
        return { ok: false, error: `raka not found: ${rakaFile} (in ${cwd}).` };
    }

    return { ok: true, rakaPath };
}
