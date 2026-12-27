const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Return the local identifier if `spec` is already imported in `content`.
 */
export function findExisting(content, spec) {
    const escaped = escapeRegExp(spec);

    const defaultRe = new RegExp(`^\\s*import\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+["']${escaped}["']`, "m");
    const defaultMatch = content.match(defaultRe);
    if (defaultMatch) return defaultMatch[1];

    const namedRe = new RegExp(`^\\s*import\\s+\\{([^}]+)\\}\\s+from\\s+["']${escaped}["']`, "m");
    const namedMatch = content.match(namedRe);
    if (namedMatch) {
        const first = namedMatch[1].split(",")[0].trim();
        const aliasParts = first.split(/\s+as\s+/);
        return (aliasParts[1] || aliasParts[0]).trim();
    }

    const nsRe = new RegExp(`^\\s*import\\s+\\*\\s+as\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+["']${escaped}["']`, "m");
    const nsMatch = content.match(nsRe);
    if (nsMatch) return nsMatch[1];

    return null;
}
