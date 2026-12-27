/**
 * Pure check: write only when apply produced a change.
 */
export function shouldWrite(applied) {
    return Boolean(applied?.changed);
}
