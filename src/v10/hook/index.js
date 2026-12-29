import input from "json-api-builder-input";
import { buildImportNode } from "./buildImportNode.js";
import { buildConsumeNode } from "./buildConsumeNode.js";
import { findImportIndex } from "./findImportIndex.js";
import { findConsumeIndex } from "./findConsumeIndex.js";
import { insertNode } from "./insertNode.js";

/**
 * hook orchestrator (AST JSON -> AST JSON, driven by input.snippets.routes.guidelines):
 * Insert consume FIRST (higher index), then import (lower index), so indices never drift.
 */
export function hookAst({ rakaKey, hostName, pokaAst, pokaKnowledge, validation, routePrefix = null }) {
    const guidelines = input?.snippets?.routes?.guidelines;
    if (!guidelines) {
        return {
            ok: false,
            changed: false,
            ast: pokaAst,
            importInserted: false,
            consumeInserted: false,
            importIndex: -1,
            consumeIndex: -1,
            error: "Missing input.snippets.routes.guidelines (requires json-api-builder-input v17+)."
        };
    }

    const ast = structuredClone(pokaAst);
    const localName = validation.needImport
        ? validation.inputFunctionName
        : validation.import?.localName ?? validation.inputFunctionName;

    let consumeInserted = false;
    let consumeIndex = -1;
    if (validation.needConsume) {
        const built = buildConsumeNode({ rakaKey, hostName, localName, routePrefix });
        if (!built.ok) {
            return { ok: false, changed: false, ast: pokaAst, importInserted: false, consumeInserted: false, importIndex: -1, consumeIndex: -1, error: built.error };
        }
        const place = findConsumeIndex(pokaKnowledge, ast, guidelines);
        if (!place.ok) {
            return { ok: false, changed: false, ast: pokaAst, importInserted: false, consumeInserted: false, importIndex: -1, consumeIndex: -1, error: place.error };
        }
        insertNode(ast, place.index, built.node, place.blankLinesBefore);
        consumeInserted = true;
        consumeIndex = place.index;
    }

    let importInserted = false;
    let importIndex = -1;
    if (validation.needImport) {
        const built = buildImportNode({ localName, spec: validation.expectedSpec });
        if (!built.ok) {
            return { ok: false, changed: false, ast: pokaAst, importInserted: false, consumeInserted: false, importIndex: -1, consumeIndex: -1, error: built.error };
        }
        const place = findImportIndex(pokaKnowledge, guidelines);
        if (!place.ok) {
            return { ok: false, changed: false, ast: pokaAst, importInserted: false, consumeInserted: false, importIndex: -1, consumeIndex: -1, error: place.error };
        }
        insertNode(ast, place.index, built.node, place.blankLinesBefore);
        importInserted = true;
        importIndex = place.index;
    }

    return {
        ok: true,
        changed: importInserted || consumeInserted,
        ast,
        importInserted,
        consumeInserted,
        importIndex,
        consumeIndex
    };
}
