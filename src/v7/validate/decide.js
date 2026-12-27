/**
 * Pure function: turn importCheck + consumeCheck into one explicit state and next action.
 */
export function decide({ inputFunctionName, pokaFile, importCheck, consumeCheck }) {
    if (importCheck.status === "collision") {
        return {
            ok: false,
            state: "name-collision",
            needImport: false,
            needConsume: false,
            error: `"${inputFunctionName}" is already used in ${pokaFile} (${importCheck.foundIn.join(", ")}).`
        };
    }

    if (consumeCheck.status === "no-snippet") {
        return importCheck.status === "absent"
            ? { ok: true, state: "missing-import-no-consume-snippet", needImport: true, needConsume: false, error: null }
            : { ok: true, state: "imported-no-consume-snippet", needImport: false, needConsume: false, error: null };
    }

    if (importCheck.status === "absent" && consumeCheck.status === "absent") {
        return { ok: true, state: "missing-both", needImport: true, needConsume: true, error: null };
    }

    if (importCheck.status === "same-file" && consumeCheck.status === "absent") {
        return { ok: true, state: "missing-consume", needImport: false, needConsume: true, error: null };
    }

    if (importCheck.status === "absent" && consumeCheck.status === "present") {
        return { ok: true, state: "missing-import", needImport: true, needConsume: false, error: null };
    }

    return { ok: true, state: "already-hooked", needImport: false, needConsume: false, error: null };
}
