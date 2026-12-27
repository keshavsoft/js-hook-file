import path from "node:path";

/**
 * Compute the relative ESM import specifier from poka's folder to raka.
 */
export function resolveSpec(rakaPath, pokaPath) {
    const rel = path.relative(path.dirname(pokaPath), rakaPath).replace(/\\/g, "/");
    return rel.startsWith(".") ? rel : `./${rel}`;
}
