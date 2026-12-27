import fs from "node:fs";
import path from "node:path";
import input from "json-api-builder-input";

const DEFAULT_EXPORT_RE = /export\s+default\s+(?:async\s+)?(?:function\s+([A-Za-z_$][\w$]*)|class\s+([A-Za-z_$][\w$]*)|([A-Za-z_$][\w$]*))?/;
const NAMED_EXPORT_RE = /export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/;

const isFile = (filePath) => {
    try {
        return fs.statSync(filePath).isFile();
    } catch {
        return false;
    }
};

export function getDefaults() {
    const mappings = input?.mappings || {};
    return {
        raka: mappings.read || "read.js",
        poka: mappings.app || "app.js",
        inputVersion: input?.version || "unknown"
    };
}

function readExport(rakaPath) {
    const content = fs.readFileSync(rakaPath, "utf8");

    const defaultMatch = content.match(DEFAULT_EXPORT_RE);
    if (defaultMatch) {
        return {
            hasExport: true,
            exportType: "default",
            exportName:
                defaultMatch[1] ||
                defaultMatch[2] ||
                defaultMatch[3] ||
                path.basename(rakaPath, path.extname(rakaPath))
        };
    }

    const namedMatch = content.match(NAMED_EXPORT_RE);
    if (namedMatch) {
        return {
            hasExport: true,
            exportType: "named",
            exportName: namedMatch[1]
        };
    }

    return { hasExport: false, exportType: null, exportName: null };
}

/**
 * Stage 1: Validate raka (inward) and poka (outward) files.
 * Defaults come from json-api-builder-input mappings: read.js -> app.js.
 */
export function validate({ cwd = process.cwd(), raka, poka } = {}) {
    const defaults = getDefaults();
    const rakaFile = String(raka || defaults.raka).trim();
    const pokaFile = String(poka || defaults.poka).trim();
    const rakaPath = path.resolve(cwd, rakaFile);
    const pokaPath = path.resolve(cwd, pokaFile);
    const inputVersion = defaults.inputVersion;

    if (rakaPath === pokaPath) {
        return {
            ok: false,
            raka: rakaFile,
            poka: pokaFile,
            inputVersion,
            error: `raka and poka cannot be the same file (${rakaFile}).`
        };
    }

    if (!isFile(rakaPath)) {
        return {
            ok: false,
            raka: rakaFile,
            poka: pokaFile,
            inputVersion,
            error: `raka not found: ${rakaFile} (in ${cwd}).`
        };
    }

    if (!isFile(pokaPath)) {
        return {
            ok: false,
            raka: rakaFile,
            poka: pokaFile,
            inputVersion,
            error: `poka not found: ${pokaFile} (in ${cwd}).`
        };
    }

    const exportInfo = readExport(rakaPath);
    if (!exportInfo.hasExport || !exportInfo.exportName) {
        return {
            ok: false,
            raka: rakaFile,
            poka: pokaFile,
            inputVersion,
            error: `No export found in raka: ${rakaFile}.`
        };
    }

    const pokaContent = fs.readFileSync(pokaPath, "utf8");

    return {
        ok: true,
        cwd,
        raka: rakaFile,
        poka: pokaFile,
        rakaPath,
        pokaPath,
        pokaContent,
        exportType: exportInfo.exportType,
        exportName: exportInfo.exportName,
        inputVersion,
        error: null
    };
}
