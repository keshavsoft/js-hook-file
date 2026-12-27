#!/usr/bin/env node
import { inspectPair, getAvailableKeys } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--json");

const HELP_ARGS = new Set(["help", "-help", "--help", "h", "-h", "--h"]);
if (args.some((arg) => HELP_ARGS.has(arg.toLowerCase()))) {
    const keys = getAvailableKeys();
    console.log("js-hook-file (v7 — rakaKnowledge, pokaKnowledge, pure 2x2 validate)");
    console.log("Builds rakaKnowledge and pokaKnowledge once, then runs pure import + consume checks (no writes yet).");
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
const result = inspectPair({ cwd: process.cwd(), raka, poka });

if (asJson) {
    console.log(JSON.stringify(result, null, 2));
} else {
    console.log("[raka]");
    if (!result.raka.ok) {
        console.log(`  error:   ${result.raka.error}`);
    } else {
        const def = result.raka.knowledge.exports.defaultExport;
        const s = result.raka.knowledge.summary;
        const exportLabel = def
            ? `default ${def.declarationType || ""} ${def.name || "(anonymous)"} (index ${def.index})`.replace(/\s+/g, " ")
            : `${result.raka.knowledge.exports.count} export(s)`;
        console.log(`  file:    ${result.raka.raka} (${result.raka.rakaFile})`);
        console.log(`  ready:   ${result.raka.ready}`);
        console.log(`  export:  ${exportLabel}`);
        console.log(`  summary: imports=${s.importCount}, exports=${s.exportCount}, functions=${s.functionBodyCount}, variables=${s.variableCount}, routeCalls=${s.routeCallCount}`);
    }

    console.log("");
    console.log("[poka]");
    if (!result.poka.ok) {
        console.log(`  error:   ${result.poka.error}`);
    } else {
        const h = result.poka.host;
        const s = result.poka.knowledge.summary;
        const imp = result.poka.knowledge.imports;
        const topRoutes = result.poka.knowledge.routeCalls.filter((call) => call.scope === "program");
        console.log(`  file:    ${result.poka.poka} (${result.poka.pokaFile})`);
        console.log(`  ready:   ${result.poka.ready}`);
        console.log(`  host:    ${h.name} = new ${h.callee}() (index ${h.index})`);
        console.log(`  imports: count=${imp.count}, startIndex=${imp.startIndex}, endIndex=${imp.endIndex}`);
        console.log(`  routes:  ${topRoutes.length} top-level call(s)`);
        console.log(`  summary: imports=${s.importCount}, exports=${s.exportCount}, functions=${s.functionBodyCount}, variables=${s.variableCount}, routeCalls=${s.routeCallCount}`);
    }

    if (result.validate) {
        const v = result.validate;
        console.log("");
        console.log("[validate]");
        console.log(`  inputFunctionName: ${v.inputFunctionName ?? "(none)"}`);
        if (v.import) {
            console.log(`  import:            ${v.import.status}`);
        }
        if (v.consume) {
            const label = v.consume.method && v.consume.path
                ? `${v.consume.status} (${v.consume.method} "${v.consume.path}")`
                : `${v.consume.status} (${v.consume.reason})`;
            console.log(`  consume:           ${label}`);
        }
        console.log(`  state:             ${v.state}`);
        console.log(`  needImport:        ${v.needImport}`);
        console.log(`  needConsume:       ${v.needConsume}`);
        console.log(`  ok:                ${v.ok}`);
        if (v.error) {
            console.log(`  error:             ${v.error}`);
        }
    }
}

process.exit(result.ok ? 0 : 1);
