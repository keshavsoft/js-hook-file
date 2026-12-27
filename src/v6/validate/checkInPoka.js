/**
 * Check whether `inputFunctionName` is already present in poka.
 * Present -> ok: false. Absent -> ok: true.
 */
export function checkInPoka(inputFunctionName, pokaReport) {
    if (!pokaReport?.ok) {
        return {
            ok: false,
            inputFunctionName,
            present: null,
            foundIn: [],
            error: pokaReport?.error || "poka is not ready."
        };
    }

    const foundIn = [];

    const importedLocals = (pokaReport.knowledge?.imports?.items ?? []).flatMap((item) => item.locals ?? []);
    if (importedLocals.includes(inputFunctionName)) {
        foundIn.push("imports");
    }

    const functionNames = (pokaReport.knowledge?.functionBodies ?? []).map((fn) => fn.name).filter(Boolean);
    if (functionNames.includes(inputFunctionName)) {
        foundIn.push("functions");
    }

    const variableNames = pokaReport.variableNames ?? [];
    if (variableNames.includes(inputFunctionName)) {
        foundIn.push("variables");
    }

    if (foundIn.length > 0) {
        return {
            ok: false,
            inputFunctionName,
            present: true,
            foundIn,
            error: `"${inputFunctionName}" is already present in ${pokaReport.pokaFile} (${foundIn.join(", ")}).`
        };
    }

    return {
        ok: true,
        inputFunctionName,
        present: false,
        foundIn: []
    };
}
