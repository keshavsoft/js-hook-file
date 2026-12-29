const NODE_HTTP_METHODS = new Set(["get", "post", "put", "delete"]);

function isNodeHttpRouterObject(init) {
    if (init?.type !== "ObjectExpression" || !Array.isArray(init.properties)) {
        return false;
    }

    return init.properties.some((prop) => {
        if (prop.type !== "Property") return false;
        const name = prop.key?.name ?? prop.key?.value;
        return NODE_HTTP_METHODS.has(name);
    });
}

function findHostInstance(ast) {
    const body = ast?.body ?? [];

    for (let index = 0; index < body.length; index++) {
        const node = body[index];
        if (node.type !== "VariableDeclaration") continue;

        for (const decl of node.declarations ?? []) {
            if (decl.id?.type !== "Identifier") continue;

            if (
                decl.init?.type === "NewExpression" &&
                decl.init.callee?.type === "Identifier" &&
                decl.init.callee.name === "Hono"
            ) {
                return { index, name: decl.id.name, callee: decl.init.callee.name };
            }

            if (isNodeHttpRouterObject(decl.init)) {
                return { index, name: decl.id.name, callee: "node:http" };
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

export function checkReady(ast, pokaFile) {
    const host = findHostInstance(ast);
    if (!host) {
        return {
            ok: false,
            ready: false,
            host: null,
            variableNames: [],
            error: `No Hono or node:http app instance found in poka: ${pokaFile}.`
        };
    }

    return {
        ok: true,
        ready: true,
        host,
        variableNames: collectTopLevelVariableNames(ast)
    };
}
