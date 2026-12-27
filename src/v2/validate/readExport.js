import fs from "node:fs";
import path from "node:path";

const DEFAULT_EXPORT_RE = /export\s+default\s+(?:async\s+)?(?:function\s+([A-Za-z_$][\w$]*)|class\s+([A-Za-z_$][\w$]*)|([A-Za-z_$][\w$]*))?/;
const NAMED_EXPORT_RE = /export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/;

/**
 * Read raka from disk and detect its default or first named export.
 */
export function readExport(rakaPath, raka) {
    const content = fs.readFileSync(rakaPath, "utf8");

    const defaultMatch = content.match(DEFAULT_EXPORT_RE);
    if (defaultMatch) {
        const exportName =
            defaultMatch[1] ||
            defaultMatch[2] ||
            defaultMatch[3] ||
            path.basename(rakaPath, path.extname(rakaPath));

        return { ok: true, exportType: "default", exportName };
    }

    const namedMatch = content.match(NAMED_EXPORT_RE);
    if (namedMatch) {
        return { ok: true, exportType: "named", exportName: namedMatch[1] };
    }

    return { ok: false, error: `No export found in raka: ${raka}.` };
}
