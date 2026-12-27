import fs from "node:fs";
import path from "node:path";

export function exists(cwd, rakaFile) {
    if (!cwd || typeof cwd !== "string" || !cwd.trim()) {
        return { ok: false, error: "Missing required input: cwd." };
    }

    const rakaPath = path.resolve(cwd.trim(), rakaFile);
    try {
        if (!fs.statSync(rakaPath).isFile()) {
            return { ok: false, error: `raka not found: ${rakaFile} (in ${cwd}).` };
        }
    } catch {
        return { ok: false, error: `raka not found: ${rakaFile} (in ${cwd}).` };
    }

    return { ok: true, rakaPath };
}
