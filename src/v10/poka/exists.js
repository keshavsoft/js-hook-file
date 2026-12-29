import fs from "node:fs";
import path from "node:path";

export function exists(cwd, pokaFile) {
    if (!cwd || typeof cwd !== "string" || !cwd.trim()) {
        return { ok: false, error: "Missing required input: cwd." };
    }

    const pokaPath = path.resolve(cwd.trim(), pokaFile);
    try {
        if (!fs.statSync(pokaPath).isFile()) {
            return { ok: false, error: `poka not found: ${pokaFile} (in ${cwd}).` };
        }
    } catch {
        return { ok: false, error: `poka not found: ${pokaFile} (in ${cwd}).` };
    }

    return { ok: true, pokaPath };
}
