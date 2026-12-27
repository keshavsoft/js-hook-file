#!/usr/bin/env node
import { hookPair, getDefaults } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--json");

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
if (args.some((arg) => HELP_ARGS.has(arg.toLowerCase()))) {
    const defaults = getDefaults();
    console.log("js-hook-file");
    console.log("Hook a raka (inward) JS file into a poka (outward) JS file using json-api-builder-input.");
    console.log("");
    console.log("Usage:");
    console.log(`  js-hook-file                  # default: ${defaults.raka} -> ${defaults.poka}`);
    console.log("  js-hook-file <raka> <poka>    # hook a specific raka file into a specific poka file");
    console.log("");
    console.log("Flags:");
    console.log("  --json                           print JSON output");
    console.log("  help, -help, --help, h, -h, --h  show this help");
    process.exit(0);
}

if (args.length !== 0 && args.length !== 2) {
    console.error("Expected either no arguments (defaults) or <raka> <poka>.");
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
        console.log(`import added    ${imp.line}  (${result.raka} -> ${result.poka})`);
    } else {
        console.log(`import skipped  ${result.raka} (${imp.reason})`);
    }

    if (con.added) {
        console.log(`consume added   ${con.line}  (${result.raka} -> ${result.poka})`);
    } else {
        console.log(`consume skipped ${result.raka} (${con.reason})`);
    }

    console.log(
        result.written
            ? `Done! Updated ${result.poka}.`
            : `Nothing to update — ${result.poka} unchanged.`
    );
}

process.exit(result.ok ? 0 : 1);
