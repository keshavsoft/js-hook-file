import printEstree from "estree-printer";

export function printAst(ast) {
    return printEstree(ast);
}
