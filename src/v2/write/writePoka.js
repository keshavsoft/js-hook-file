import fs from "node:fs";

/**
 * Write updated content to pokaPath.
 */
export function writePoka(pokaPath, content) {
    fs.writeFileSync(pokaPath, content, "utf8");
}
