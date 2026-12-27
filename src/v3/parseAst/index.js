import fs from "node:fs";
import { parse } from "acorn";

/**
 * Step 3: Read `rakaPath` and convert JS source to ESTree JSON (with locations).
 */
export function parseAst(rakaPath, rakaFile) {
    const code = fs.readFileSync(rakaPath, "utf8");

    try {
        const ast = parse(code, {
            ecmaVersion: "latest",
            sourceType: "module",
            locations: true
        });
        return { ok: true, ast };
    } catch (err) {
        return { ok: false, error: `Failed to parse ${rakaFile}: ${err.message}` };
    }
}
