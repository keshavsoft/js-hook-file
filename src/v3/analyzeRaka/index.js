import analyzeAst from "ast-knowledge";

/**
 * Step 4: Extract structural knowledge JSON from the ESTree AST via ast-knowledge.
 */
export function analyzeRaka(ast) {
    return analyzeAst(ast);
}
