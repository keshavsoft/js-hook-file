/**
 * Pure function: check import status in pokaKnowledge.
 * Returns status: "absent" | "same-file" | "collision".
 */
export function checkImport({ inputFunctionName, expectedSpec, pokaKnowledge, variableNames }) {
    const importItems = pokaKnowledge?.imports?.items ?? [];

    const sameFile = importItems.find((item) => item.source === expectedSpec);
    if (sameFile) {
        return {
            status: "same-file",
            present: true,
            source: sameFile.source,
            localName: sameFile.locals?.[0] ?? null,
            foundIn: ["imports"]
        };
    }

    const foundIn = [];

    const otherLocals = importItems.flatMap((item) => item.locals ?? []);
    if (otherLocals.includes(inputFunctionName)) {
        foundIn.push("imports");
    }

    const functionNames = (pokaKnowledge?.functionBodies ?? []).map((fn) => fn.name).filter(Boolean);
    if (functionNames.includes(inputFunctionName)) {
        foundIn.push("functions");
    }

    if ((variableNames ?? []).includes(inputFunctionName)) {
        foundIn.push("variables");
    }

    if (foundIn.length > 0) {
        return {
            status: "collision",
            present: true,
            source: null,
            localName: null,
            foundIn
        };
    }

    return {
        status: "absent",
        present: false,
        source: null,
        localName: null,
        foundIn: []
    };
}
