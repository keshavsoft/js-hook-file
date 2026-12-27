import fs from "node:fs";
import { parse } from "acorn";

export function parsePoka(pokaPath, pokaFile) {
    const code = fs.readFileSync(pokaPath, "utf8");
    try {
        const ast = parse(code, { ecmaVersion: "latest", sourceType: "module", locations: true });
        return { ok: true, ast };
    } catch (err) {
        return { ok: false, error: `Failed to parse ${pokaFile}: ${err.message}` };
    }
}
