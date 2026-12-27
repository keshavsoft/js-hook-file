import input from "json-api-builder-input";
import { checkInputs } from "./checkInputs.js";
import { resolveMappings, getAvailableKeys } from "./resolveMappings.js";
import { checkFiles } from "./checkFiles.js";
import { readExport } from "./readExport.js";
import { readPoka } from "./readPoka.js";

export { getAvailableKeys };

/**
 * Validate stage orchestrator:
 * 1. checkInputs     → confirm cwd, raka, poka are all explicitly supplied
 * 2. resolveMappings → resolve key names via input.mappings (no ".js" allowed)
 * 3. checkFiles      → resolve paths and confirm distinct existing files
 * 4. readExport      → read raka export metadata
 * 5. readPoka        → read poka content
 */
export function validate({ cwd, raka, poka }) {
    const inputVersion = input?.version ?? null;

    const checked = checkInputs({ cwd, raka, poka });
    if (!checked.ok) {
        return { ok: false, cwd, raka, poka, inputVersion, error: checked.error };
    }

    const mapped = resolveMappings(checked);
    if (!mapped.ok) {
        return { ...checked, ok: false, inputVersion, error: mapped.error };
    }

    const files = checkFiles({
        cwd: checked.cwd,
        raka: mapped.rakaFile,
        poka: mapped.pokaFile
    });
    if (!files.ok) {
        return {
            ok: false,
            cwd: checked.cwd,
            raka: mapped.rakaKey,
            poka: mapped.pokaKey,
            rakaFile: mapped.rakaFile,
            pokaFile: mapped.pokaFile,
            inputVersion,
            error: files.error
        };
    }

    const exportInfo = readExport(files.rakaPath, mapped.rakaFile);
    if (!exportInfo.ok) {
        return {
            ok: false,
            cwd: checked.cwd,
            raka: mapped.rakaKey,
            poka: mapped.pokaKey,
            rakaFile: mapped.rakaFile,
            pokaFile: mapped.pokaFile,
            inputVersion,
            error: exportInfo.error
        };
    }

    const pokaContent = readPoka(files.pokaPath);

    return {
        ok: true,
        cwd: checked.cwd,
        raka: mapped.rakaKey,
        poka: mapped.pokaKey,
        rakaFile: mapped.rakaFile,
        pokaFile: mapped.pokaFile,
        rakaPath: files.rakaPath,
        pokaPath: files.pokaPath,
        exportType: exportInfo.exportType,
        exportName: exportInfo.exportName,
        pokaContent,
        inputVersion
    };
}
