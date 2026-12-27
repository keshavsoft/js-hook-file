import { findSnippet } from "./findSnippet.js";
import { findAnchor } from "./findAnchor.js";
import { renderConsume } from "./renderConsume.js";
import { insertConsume } from "./insertConsume.js";

/**
 * addConsume orchestrator:
 * 1. findSnippet   → look up consume AST in json-api-builder-input by raka key
 * 2. findAnchor    → locate `new Hono()` anchor and host variable in poka
 * 3. renderConsume → print consume line via estree-printer
 * 4. insertConsume → skip if already consumed, otherwise insert under anchor
 */
export function addConsume({ content, rakaKey, localName }) {
    const snippet = findSnippet(rakaKey);
    if (!snippet.ok) {
        return {
            content,
            added: false,
            skipped: true,
            reason: snippet.reason,
            line: null
        };
    }

    const anchor = findAnchor(content);
    if (!anchor.ok) {
        return {
            content,
            added: false,
            skipped: true,
            reason: anchor.reason,
            line: null
        };
    }

    const line = renderConsume({
        template: snippet.template,
        localName,
        hostVar: anchor.hostVar
    });

    if (content.includes(line)) {
        return {
            content,
            added: false,
            skipped: true,
            reason: "already consumed",
            line: null
        };
    }

    return {
        content: insertConsume(content, anchor.index, line),
        added: true,
        skipped: false,
        reason: null,
        line
    };
}
