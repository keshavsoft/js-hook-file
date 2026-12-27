import fs from "node:fs";

/**
 * Read poka content from disk.
 */
export function readPoka(pokaPath) {
    return fs.readFileSync(pokaPath, "utf8");
}
