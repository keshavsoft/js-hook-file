/**
 * Pull the default export name from the raka postmortem as `inputFunctionName`.
 */
export function getInputName(rakaReport) {
    if (!rakaReport?.ok) {
        return { ok: false, inputFunctionName: null, error: rakaReport?.error || "raka is not ready." };
    }

    const defaultExport = rakaReport.exports?.defaultExport;
    if (!defaultExport) {
        return {
            ok: false,
            inputFunctionName: null,
            error: `No default export found in ${rakaReport.rakaFile}.`
        };
    }

    if (!defaultExport.name) {
        return {
            ok: false,
            inputFunctionName: null,
            error: `Default export in ${rakaReport.rakaFile} is anonymous (no name).`
        };
    }

    return { ok: true, inputFunctionName: defaultExport.name };
}
