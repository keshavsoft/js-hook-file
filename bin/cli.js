#!/usr/bin/env node
import { inspectRaka, getAvailableKeys } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--json");

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
if (args.some((arg) => HELP_ARGS.has(arg.toLowerCase()))) {
    const keys = getAvailableKeys();
    console.log("js-hook-file (v3 step 1 — inspect raka)");
    console.log("Checks that <raka> exists, parses it to ESTree JSON, runs ast-knowledge,");
    console.log("and verifies it has an export ready to be imported/consumed.");
    console.log("No defaults and no .js extensions: pass mapping keys explicitly.");
    console.log("");
    console.log("Usage:");
    console.log("  js-hook-file <raka> [poka]    # e.g. js-hook-file read");
    console.log("");
    console.log("Valid keys (from json-api-builder-input mappings):");
    console.log(`  ${keys.join(", ")}`);
    console.log("");
    console.log("Flags:");
    console.log("  --json                           print JSON output");
    console.log("  help, -help, --help, h, -h, --h  show this help");
    process.exit(0);
}

if (args.length < 1 || args.length > 2) {
    console.error("Expected <raka> (or <raka> <poka>) mapping key (no defaults, no .js).");
    console.error("Example: js-hook-file read");
    process.exit(1);
}

const [raka] = args;
const result = inspectRaka({ cwd: process.cwd(), raka });

if (asJson) {
    console.log(JSON.stringify(result, null, 2));
} else if (!result.ok) {
    console.error(result.error);
} else {
    const def = result.exports.defaultExport;
    const summary = result.knowledge.summary;
    const exportLabel = def
        ? `default ${def.declarationType || ""} ${def.name || "(anonymous)"} (index ${def.index})`.replace(/\s+/g, " ")
        : `${result.exports.count} export(s)`;

    console.log(`raka:    ${result.raka} (${result.rakaFile})`);
    console.log(`ready:   ${result.ready}`);
    console.log(`export:  ${exportLabel}`);
    console.log(
        `summary: imports=${summary.importCount}, exports=${summary.exportCount}, functions=${summary.functionBodyCount}, variables=${summary.variableCount}, routeCalls=${summary.routeCallCount}`
    );
}

process.exit(result.ok ? 0 : 1);
