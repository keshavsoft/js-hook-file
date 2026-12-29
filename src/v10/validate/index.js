import path from "node:path";
import input from "json-api-builder-input";
import { getInputName } from "./getInputName.js";
import { checkImport } from "./checkImport.js";
import { checkConsume } from "./checkConsume.js";
import { decide } from "./decide.js";

function toImportSpec(rakaPath, pokaPath) {
    const rel = path.relative(path.dirname(pokaPath), rakaPath).replace(/\\/g, "/");
    return rel.startsWith(".") ? rel : `./${rel}`;
}

export function applyRoutePrefix(snippet, routePrefix) {
    if (!snippet) return null;
    if (!routePrefix) return snippet;

    const cleanPrefix = routePrefix === "/" ? "" : routePrefix.replace(/\/+$/, "");
    const cloned = structuredClone(snippet);
    const arg0 = cloned?.expression?.arguments?.[0];
    if (arg0 && typeof arg0.value === "string") {
        const sub = arg0.value.startsWith("/") ? arg0.value : `/${arg0.value}`;
        const nextPath = `${cleanPrefix}${sub}` || "/";
        arg0.value = nextPath;
        arg0.raw = JSON.stringify(nextPath);
    }
    return cloned;
}

function getConsumeSnippet(rakaKey, routePrefix) {
    const raw = input?.snippets?.crud?.[rakaKey]?.consume ?? input?.snippets?.[rakaKey]?.consume ?? null;
    return applyRoutePrefix(raw, routePrefix);
}

/**
 * Pure validate orchestrator — operates strictly on rakaKnowledge & pokaKnowledge.
 * Supports optional importName and routePrefix overrides for schema-driven tables.
 */
export function validatePair({
    rakaKey,
    rakaFile,
    rakaPath,
    rakaKnowledge,
    pokaFile,
    pokaPath,
    hostName,
    variableNames,
    pokaKnowledge,
    importName = null,
    routePrefix = null
}) {
    const picked = getInputName(rakaKnowledge, rakaFile);
    if (!picked.ok) {
        return {
            ok: false,
            inputFunctionName: null,
            expectedSpec: null,
            import: null,
            consume: null,
            state: "invalid-raka",
            needImport: false,
            needConsume: false,
            error: picked.error
        };
    }

    const chosenName = importName || picked.inputFunctionName;
    const expectedSpec = toImportSpec(rakaPath, pokaPath);
    const consumeSnippet = getConsumeSnippet(rakaKey, routePrefix);

    const importCheck = checkImport({
        inputFunctionName: chosenName,
        expectedSpec,
        pokaKnowledge,
        variableNames
    });

    const consumeCheck = checkConsume({
        rakaKey,
        hostName,
        pokaKnowledge,
        consumeSnippet
    });

    const decision = decide({
        inputFunctionName: chosenName,
        pokaFile,
        importCheck,
        consumeCheck
    });

    return {
        ok: decision.ok,
        inputFunctionName: chosenName,
        expectedSpec,
        import: importCheck,
        consume: consumeCheck,
        state: decision.state,
        needImport: decision.needImport,
        needConsume: decision.needConsume,
        ...(decision.error ? { error: decision.error } : {})
    };
}
