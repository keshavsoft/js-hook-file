import { findExisting } from "./findExisting.js";
import { pickLocalName } from "./pickLocalName.js";
import { renderImport } from "./renderImport.js";
import { insertImport } from "./insertImport.js";

/**
 * addImport orchestrator:
 * 1. findExisting  → reuse localName if spec is already imported
 * 2. pickLocalName → choose collision-free identifier
 * 3. renderImport  → print import AST from json-api-builder-input
 * 4. insertImport  → insert after existing imports
 */
export function addImport({ content, spec, raka, exportType, exportName }) {
    const existingLocal = findExisting(content, spec);
    if (existingLocal) {
        return {
            content,
            added: false,
            skipped: true,
            reason: "already imported",
            localName: existingLocal,
            line: null
        };
    }

    const picked = pickLocalName(content, raka, exportName);
    if (!picked.ok) {
        return {
            content,
            added: false,
            skipped: true,
            reason: picked.reason,
            localName: null,
            line: null
        };
    }

    const rendered = renderImport({
        spec,
        exportType,
        exportName,
        localName: picked.localName
    });
    if (!rendered.ok) {
        return {
            content,
            added: false,
            skipped: true,
            reason: rendered.reason,
            localName: null,
            line: null
        };
    }

    return {
        content: insertImport(content, rendered.line),
        added: true,
        skipped: false,
        reason: null,
        localName: picked.localName,
        line: rendered.line
    };
}
