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

function getConsumeSnippet(rakaKey) {
    return input?.snippets?.crud?.[rakaKey]?.consume ?? input?.snippets?.[rakaKey]?.consume ?? null;
}

/**
 * Pure validate orchestrator — operates strictly on rakaKnowledge & pokaKnowledge.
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
    pokaKnowledge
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

    const expectedSpec = toImportSpec(rakaPath, pokaPath);
    const consumeSnippet = getConsumeSnippet(rakaKey);

    const importCheck = checkImport({
        inputFunctionName: picked.inputFunctionName,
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
        inputFunctionName: picked.inputFunctionName,
        pokaFile,
        importCheck,
        consumeCheck
    });

    return {
        ok: decision.ok,
        inputFunctionName: picked.inputFunctionName,
        expectedSpec,
        import: importCheck,
        consume: consumeCheck,
        state: decision.state,
        needImport: decision.needImport,
        needConsume: decision.needConsume,
        ...(decision.error ? { error: decision.error } : {})
    };
}
