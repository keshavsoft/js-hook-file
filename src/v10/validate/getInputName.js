/**
 * Pure function: pull raka's default export name from rakaKnowledge.
 */
export function getInputName(rakaKnowledge, rakaFile) {
    const defaultExport = rakaKnowledge?.exports?.defaultExport;
    if (!defaultExport) {
        return { ok: false, inputFunctionName: null, error: `No default export found in ${rakaFile}.` };
    }
    if (!defaultExport.name) {
        return { ok: false, inputFunctionName: null, error: `Default export in ${rakaFile} is anonymous (no name).` };
    }
    return { ok: true, inputFunctionName: defaultExport.name };
}
