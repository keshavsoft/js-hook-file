#!/usr/bin/env node
import { hookPair, getAvailableKeys } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--json");

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
if (args.some((arg) => HELP_ARGS.has(arg.toLowerCase()))) {
    const keys = getAvailableKeys();
    console.log("js-hook-file (v8 — pure AST hook driven by guidelines.json)");
    console.log("raka -> poka -> validate -> hook (AST JSON) -> write (estree-printer).");
    console.log("No defaults and no .js extensions: pass mapping keys explicitly.");
    console.log("");
    console.log("Usage:");
    console.log("  js-hook-file <raka> <poka>    # e.g. js-hook-file read app");
    console.log("");
    console.log("Valid keys (from json-api-builder-input mappings):");
    console.log(`  ${keys.join(", ")}`);
    console.log("");
    console.log("Flags:");
    console.log("  --json                           print JSON output");
    console.log("  help, -help, --help, h, -h, --h  show this help");
    process.exit(0);
}

if (args.length !== 2) {
    console.error("Expected exactly two mapping keys: <raka> <poka> (no defaults, no .js).");
    console.error("Example: js-hook-file read app");
    process.exit(1);
}

const [raka, poka] = args;
const result = hookPair({ cwd: process.cwd(), raka, poka });

if (asJson) {
    console.log(JSON.stringify(result, null, 2));
} else {
    if (!result.raka.ok) console.error(`[raka] ${result.raka.error}`);
    if (!result.poka.ok) console.error(`[poka] ${result.poka.error}`);

    if (result.validate) {
        console.log(`[validate] state=${result.validate.state}, needImport=${result.validate.needImport}, needConsume=${result.validate.needConsume}`);
        if (!result.validate.ok && result.validate.error) {
            console.error(`[validate] ${result.validate.error}`);
        }
    }

    if (result.hook) {
        if (!result.hook.ok) {
            console.error(`[hook] ${result.hook.error}`);
        } else {
            console.log(`[hook] importInserted=${result.hook.importInserted} (index ${result.hook.importIndex}), consumeInserted=${result.hook.consumeInserted} (index ${result.hook.consumeIndex})`);
        }
    }

    if (result.ok) {
        console.log(
            result.written
                ? `Done! Updated ${result.poka.pokaFile}.`
                : `Nothing to update — ${result.poka.pokaFile} unchanged.`
        );
    }
}

process.exit(result.ok ? 0 : 1);
