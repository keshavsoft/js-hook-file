import { studyRaka, getAvailableKeys } from "./raka/index.js";
import { studyPoka } from "./poka/index.js";
import { validatePair } from "./validate/index.js";
import { hookAst } from "./hook/index.js";
import { writePoka } from "./write/index.js";

export { studyRaka, studyPoka, validatePair, hookAst, writePoka, getAvailableKeys };

function stripAst(pokaReport) {
    const { ast, ...rest } = pokaReport;
    return rest;
}

/**
 * v8 orchestrator — raka -> poka -> validate -> hook (AST JSON) -> write (estree-printer).
 */
export function hookPair({ cwd, raka, poka, rakaFile = null, importName = null, routePrefix = null }) {
    const rakaReport = studyRaka({ cwd, raka, rakaFile });
    const pokaReport = studyPoka({ cwd, poka });

    if (!rakaReport.ok || !pokaReport.ok) {
        return {
            ok: false,
            cwd,
            raka: rakaReport,
            poka: stripAst(pokaReport),
            validate: null,
            hook: null,
            written: false
        };
    }

    const validation = validatePair({
        rakaKey: rakaReport.raka,
        rakaFile: rakaReport.rakaFile,
        rakaPath: rakaReport.rakaPath,
        rakaKnowledge: rakaReport.knowledge,
        pokaFile: pokaReport.pokaFile,
        pokaPath: pokaReport.pokaPath,
        hostName: pokaReport.host.name,
        variableNames: pokaReport.variableNames,
        pokaKnowledge: pokaReport.knowledge,
        importName,
        routePrefix
    });

    if (!validation.ok) {
        return {
            ok: false,
            cwd,
            raka: rakaReport,
            poka: stripAst(pokaReport),
            validate: validation,
            hook: null,
            written: false
        };
    }

    const hooked = hookAst({
        rakaKey: rakaReport.raka,
        hostName: pokaReport.host.name,
        pokaAst: pokaReport.ast,
        pokaKnowledge: pokaReport.knowledge,
        validation,
        routePrefix
    });

    if (!hooked.ok) {
        return {
            ok: false,
            cwd,
            raka: rakaReport,
            poka: stripAst(pokaReport),
            validate: validation,
            hook: {
                ok: false,
                changed: false,
                importInserted: false,
                consumeInserted: false,
                importIndex: -1,
                consumeIndex: -1,
                error: hooked.error
            },
            written: false
        };
    }

    const saved = writePoka(pokaReport.pokaPath, hooked);

    return {
        ok: true,
        cwd,
        raka: rakaReport,
        poka: stripAst(pokaReport),
        validate: validation,
        hook: {
            ok: true,
            changed: hooked.changed,
            importInserted: hooked.importInserted,
            consumeInserted: hooked.consumeInserted,
            importIndex: hooked.importIndex,
            consumeIndex: hooked.consumeIndex
        },
        written: saved.written
    };
}
