import input from "json-api-builder-input";
import { applyRoutePrefix } from "../validate/index.js";

export function buildConsumeNode({ rakaKey, hostName, localName, routePrefix = null }) {
    const template =
        input?.snippets?.crud?.[rakaKey]?.consume ??
        input?.snippets?.[rakaKey]?.consume ??
        null;

    if (!template) {
        return { ok: false, error: `Missing consume snippet in input for "${rakaKey}".` };
    }

    const node = applyRoutePrefix(structuredClone(template), routePrefix);
    if (hostName && node?.expression?.callee?.object?.type === "Identifier") {
        node.expression.callee.object.name = hostName;
    }

    const args = node?.expression?.arguments;
    if (Array.isArray(args) && args.length >= 2 && args[1]?.type === "Identifier") {
        args[1].name = localName;
    }

    return { ok: true, node };
}
