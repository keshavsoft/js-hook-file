#!/usr/bin/env node
import { hookPair, getAvailableKeys } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--json");

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
if (args.some((arg) => HELP_ARGS.has(arg.toLowerCase()))) {
    const keys = getAvailableKeys();
    console.log("js-hook-file");
    console.log("Hook a raka (inward) key into a poka (outward) key using json-api-builder-input.");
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
} else if (!result.ok) {
    console.error(result.error);
} else {
    const imp = result.importResult;
    const con = result.consumeResult;

    if (imp.added) {
        console.log(`import added    ${imp.line}  (${result.rakaFile} -> ${result.pokaFile})`);
    } else {
        console.log(`import skipped  ${result.rakaFile} (${imp.reason})`);
    }

    if (con.added) {
        console.log(`consume added   ${con.line}  (${result.rakaFile} -> ${result.pokaFile})`);
    } else {
        console.log(`consume skipped ${result.rakaFile} (${con.reason})`);
    }

    console.log(
        result.written
            ? `Done! Updated ${result.pokaFile}.`
            : `Nothing to update — ${result.pokaFile} unchanged.`
    );
}

process.exit(result.ok ? 0 : 1);
