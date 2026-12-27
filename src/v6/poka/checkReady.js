function findHostInstance(ast) {
    const body = ast?.body ?? [];

    for (let index = 0; index < body.length; index++) {
        const node = body[index];
        if (node.type !== "VariableDeclaration") continue;

        for (const decl of node.declarations ?? []) {
            if (
                decl.id?.type === "Identifier" &&
                decl.init?.type === "NewExpression" &&
                decl.init.callee?.type === "Identifier" &&
                decl.init.callee.name === "Hono"
            ) {
                return { index, name: decl.id.name, callee: decl.init.callee.name };
            }
        }
    }

    return null;
}

function collectTopLevelVariableNames(ast) {
    const names = [];
    for (const node of ast?.body ?? []) {
        if (node.type !== "VariableDeclaration") continue;
        for (const decl of node.declarations ?? []) {
            if (decl.id?.type === "Identifier") {
                names.push(decl.id.name);
            }
        }
    }
    return names;
}

export function checkReady(ast, knowledge, pokaFile) {
    const host = findHostInstance(ast);
    if (!host) {
        return {
            ok: false,
            ready: false,
            host: null,
            error: `No Hono instance found in poka: ${pokaFile}.`
        };
    }

    return {
        ok: true,
        ready: true,
        host,
        variableNames: collectTopLevelVariableNames(ast),
        imports: knowledge?.imports ?? null,
        routeCalls: (knowledge?.routeCalls ?? []).filter((call) => call.scope === "program"),
        exports: knowledge?.exports ?? null
    };
}
