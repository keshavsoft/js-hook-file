import { getInputName } from "./getInputName.js";
import { checkInPoka } from "./checkInPoka.js";

/**
 * validate orchestrator (raka vs poka):
 * 1. getInputName → pull raka's default export name as inputFunctionName
 * 2. checkInPoka  → confirm inputFunctionName is NOT already present in poka
 */
export function validatePair(rakaReport, pokaReport) {
    const picked = getInputName(rakaReport);
    if (!picked.ok) {
        return {
            ok: false,
            inputFunctionName: null,
            present: null,
            foundIn: [],
            error: picked.error
        };
    }

    return checkInPoka(picked.inputFunctionName, pokaReport);
}
