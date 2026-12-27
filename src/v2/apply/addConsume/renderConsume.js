import printEstree from "estree-printer";

/**
 * Clone the consume AST, plug hostVar and localName, and print via estree-printer.
 */
export function renderConsume({ template, localName, hostVar }) {
    const node = structuredClone(template);

    if (hostVar && node?.expression?.callee?.object?.type === "Identifier") {
        node.expression.callee.object.name = hostVar;
    }

    const args = node?.expression?.arguments;
    if (Array.isArray(args) && args.length >= 2 && args[1]?.type === "Identifier") {
        args[1].name = localName;
    }

    return printEstree({ type: "Program", sourceType: "module", body: [node] }).trim();
}
