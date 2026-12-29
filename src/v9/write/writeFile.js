import fs from "node:fs";

export function writeFile(pokaPath, code) {
    fs.writeFileSync(pokaPath, code, "utf8");
}
