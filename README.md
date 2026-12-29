# js-hook-file

[![npm version](https://img.shields.io/npm/v/js-hook-file.svg)](https://www.npmjs.com/package/js-hook-file)
[![node](https://img.shields.io/node/v/js-hook-file.svg)](https://nodejs.org/)
[![GitHub Pages](https://img.shields.io/badge/docs-GitHub%20Pages-0f52ba)](https://keshavsoft.github.io/js-hook-file/)
[![GitHub](https://img.shields.io/badge/repo-GitHub-181717)](https://github.com/keshavsoft/js-hook-file)
[![license](https://img.shields.io/npm/l/js-hook-file.svg)](https://github.com/keshavsoft/js-hook-file)

Hook a **`raka`** (inward ES module, e.g. `read.js` or `patients/read.js`) into a **`poka`** (outward **`hono`** or zero-dependency **`node:http`** host, e.g. `app.js` or `routes.js`) using **zero regex** — pure ESTree AST parsing, analysis, guideline-driven splicing, and printing.

Built on [`acorn`](https://www.npmjs.com/package/acorn), [`ast-knowledge`](https://www.npmjs.com/package/ast-knowledge), [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input), and [`estree-printer`](https://www.npmjs.com/package/estree-printer).

> **Latest (`src/v10/` · `1.9.1`):** Accepts both `new Hono()` and `node:http` router objects (`{ get, post, put, delete }`), optional `rakaFile` / `importName` / `routePrefix` overrides for nested/schema-driven handlers, keeps `server.listen(...)` at the bottom via `guidelines.json` `fallbackBefore`, and groups consecutive route lines with no blank lines between them.

**[Documentation Hub](./docs/index.html)** · **[User Guide](./docs/user/index.html)** · **[Workflows & API](./docs/user/workflows.html)** · **[Developer Architecture](./docs/developer/index.html)** · **[npm](https://www.npmjs.com/package/js-hook-file)** · **[GitHub](https://github.com/keshavsoft/js-hook-file)**

---

## Documentation (Dual Track)

This repository ships two complete HTML documentation tracks under [`docs/`](./docs/index.html) (also published on [GitHub Pages](https://keshavsoft.github.io/js-hook-file/)):

### Track 1 · User Documentation
- **[Documentation Hub](./docs/index.html)** — overview, visual pipeline diagram, and connected npm packages
- **[User Guide & CLI Reference](./docs/user/index.html)** — `raka`/`poka` concepts, `npx` usage, flags, mapping keys, exit codes, and before/after examples
- **[Workflows, API & npm-Only Testing](./docs/user/workflows.html)** — ecosystem workflow, full JS API, 7 validation states, troubleshooting, and clean-room `npx` test checklist

### Track 2 · Developer Documentation (`src/v8/` foundation)
- **[Developer Architecture & Splitting Blueprint](./docs/developer/index.html)** — orchestrator gates, `v1 → v8` evolution timeline, coupling audit, and future package extraction notes
- **[`src/v8/raka/`](./docs/developer/modules/raka.html)** — Stage 1: inward key resolution, existence, AST parse, analysis, and export check
- **[`src/v8/poka/`](./docs/developer/modules/poka.html)** — Stage 2: outward host resolution, `new Hono()` verification, top-level variables, retained AST
- **[`src/v8/validate/`](./docs/developer/modules/validate.html)** — Stage 3: pure JSON decision engine (imports, consumes, collisions, alias reuse)
- **[`src/v8/hook/`](./docs/developer/modules/hook.html)** — Stage 4: pure AST JSON → AST JSON transformer driven by `guidelines.json` + `shiftLoc`
- **[`src/v8/write/`](./docs/developer/modules/write.html)** — Stage 5: single isolated side-effect boundary (`estree-printer` + one safe disk write)

---

## Quick Start (`npx`)

Requires **Node.js >= 20** (ESM). No defaults and no `.js` extensions — pass both mapping keys explicitly.

```bash
# Show version banner and live keys from json-api-builder-input
npx js-hook-file help

# Hook read.js into app.js
npx js-hook-file read app

# Hook create.js into routes.js
npx js-hook-file create routes

# Machine-readable JSON output (poka.ast is stripped)
npx js-hook-file read app --json
```

Help aliases: `help`, `-help`, `--help`, `h`, `-h`, `--h` (case-insensitive).

### Example: `npx js-hook-file read app`

Before (`app.js`):

```js
import { Hono } from "hono";

const app = new Hono();

export default app;
```

After (`app.js`):

```js
import { Hono } from "hono";
import read from "./read.js";

const app = new Hono();

app.get("/read", read);

export default app;
```

First run inserts `consume` **first** (higher index), then `import` (lower index), so indices never drift. Second run reports `state=already-hooked` with `written=false` and leaves `app.js` untouched.

### Valid mapping keys

Keys are loaded live from `input.mappings` in [`json-api-builder-input`](https://www.npmjs.com/package/json-api-builder-input) (currently `v17`, inheriting `v16/mappings.json`):

| Key | File | Typical Role | Consume Snippet |
|---|---|---|---|
| `app` | `app.js` | Outward host (`poka`) | — |
| `routes` | `routes.js` | Outward host (`poka`) or inward router | No (import-only) |
| `endpoints` | `end-points.js` | Inward module (`raka`) | No (import-only) |
| `create` | `create.js` | Inward CRUD handler (`raka`) | Yes |
| `read` | `read.js` | Inward CRUD handler (`raka`) | Yes |
| `update` | `update.js` | Inward CRUD handler (`raka`) | Yes |
| `delete` | `delete.js` | Inward CRUD handler (`raka`) | Yes |
| `createAndRedirect` | `createAndRedirect.js` | Inward helper/handler (`raka`) | No (import-only unless defined in input) |

---

## Programmatic API

Install locally if calling from Node.js tooling:

```bash
npm install js-hook-file
```

```js
import hookPair, {
  studyRaka,
  studyPoka,
  validatePair,
  hookAst,
  writePoka,
  getAvailableKeys
} from "js-hook-file";

console.log(getAvailableKeys());

const result = hookPair({
  cwd: process.cwd(),
  raka: "read",
  poka: "app"
});

console.log(result.ok, result.validate.state, result.written);
```

| Export | Side Effects | Responsibility |
|---|---|---|
| `hookPair` (`default`) | Writes only if changed | Runs all 5 stages and strips `poka.ast` from the returned report |
| `studyRaka` | Read-only | Resolves, checks existence, parses, analyzes, and checks exports of `raka` |
| `studyPoka` | Read-only | Same pipeline plus `new Hono()` host check, variable collection, and retained `ast` |
| `validatePair` | Pure | Evaluates `rakaKnowledge` + `pokaKnowledge` into 1 of 7 states (plus `invalid-raka`) |
| `hookAst` | Pure | Clones AST, builds snippet nodes, inserts consume before import, shifts `loc` lines |
| `writePoka` | Disk write (if changed) | Prints updated AST with `estree-printer` and writes once via `fs.writeFileSync` |
| `getAvailableKeys` | None | Lists valid keys from `json-api-builder-input` |

---

## Architecture (`src/v8/`)

```text
raka/ (study inward)  ──┐
                        ├──► validate/ (pure rules) ──► hook/ (AST JSON → AST JSON) ──► write/ (estree-printer + 1 write)
poka/ (study host)    ──┘
```

| Stage | Folder | Docs Page | Files |
|---|---|---|---|
| 1 | `src/v8/raka/` | [raka.html](./docs/developer/modules/raka.html) | `index.js`, `resolve.js`, `exists.js`, `parse.js`, `analyze.js`, `checkExport.js` |
| 2 | `src/v8/poka/` | [poka.html](./docs/developer/modules/poka.html) | `index.js`, `resolve.js`, `exists.js`, `parse.js`, `analyze.js`, `checkReady.js` |
| 3 | `src/v8/validate/` | [validate.html](./docs/developer/modules/validate.html) | `index.js`, `getInputName.js`, `checkImport.js`, `checkConsume.js`, `decide.js` |
| 4 | `src/v8/hook/` | [hook.html](./docs/developer/modules/hook.html) | `index.js`, `buildImportNode.js`, `buildConsumeNode.js`, `findImportIndex.js`, `findConsumeIndex.js`, `insertNode.js` |
| 5 | `src/v8/write/` | [write.html](./docs/developer/modules/write.html) | `index.js`, `printAst.js`, `writeFile.js` |

Previous versions (`src/v1/` through `src/v7/`) are preserved untouched for traceability. See the full evolution table in [Developer Architecture](./docs/developer/index.html).

---

## Test Strictly From npm / npx

Before publishing further changes or splitting modules into separate packages, verify everything in a fresh empty folder using only published npm packages:

```bash
mkdir hook-smoke-test && cd hook-smoke-test
npx --yes json-api-builder-init
npx --yes json-api-builder-templates-app-crud
npx --yes js-hook-file help
npx --yes js-hook-file read app
npx --yes js-hook-file read app --json   # verify written: false, state: "already-hooked"
node --check app.js
```

See the complete checklist and troubleshooting guide in [Workflows, API & npm-Only Testing](./docs/user/workflows.html).

---

## Dependencies & Ecosystem

| Package | Relationship | npm | GitHub | Docs |
|---|---|---|---|---|
| `js-hook-file` | This package | [npm](https://www.npmjs.com/package/js-hook-file) | [GitHub](https://github.com/keshavsoft/js-hook-file) | [Docs](https://keshavsoft.github.io/js-hook-file/) |
| `json-api-builder-input` | Runtime dep (`^1.17.1`) — mappings, snippets, `guidelines.json` | [npm](https://www.npmjs.com/package/json-api-builder-input) | [GitHub](https://github.com/keshavsoft/json-api-builder-input) | [Docs](https://keshavsoft.github.io/json-api-builder-input/) |
| `ast-knowledge` | Runtime dep (`^1.2.2`) — structural AST analyzer | [npm](https://www.npmjs.com/package/ast-knowledge) | [GitHub](https://github.com/keshavsoft/ast-knowledge) | [Docs](https://keshavsoft.github.io/ast-knowledge/) |
| `estree-printer` | Runtime dep (`^1.4.2`) — ESTree JSON → JS printer | [npm](https://www.npmjs.com/package/estree-printer) | [GitHub](https://github.com/keshavsoft/estree-printer) | — |
| `acorn` | Runtime dep (`^8.19.2`) — ESM JS parser | [npm](https://www.npmjs.com/package/acorn) | [GitHub](https://github.com/acornjs/acorn) | — |
| `json-api-builder-init` | Ecosystem — scaffold starter project | [npm](https://www.npmjs.com/package/json-api-builder-init) | [GitHub](https://github.com/keshavsoft/json-api-builder-init) | [Docs](https://keshavsoft.github.io/json-api-builder-init/) |
| `json-api-builder-templates-app` | Ecosystem — place app-layer templates | [npm](https://www.npmjs.com/package/json-api-builder-templates-app) | [GitHub](https://github.com/keshavsoft/json-api-builder-templates-app) | [Docs](https://keshavsoft.github.io/json-api-builder-templates-app/) |
| `json-api-builder-templates-app-crud` | Ecosystem — place CRUD templates | [npm](https://www.npmjs.com/package/json-api-builder-templates-app-crud) | [GitHub](https://github.com/keshavsoft/json-api-builder-templates-app-crud) | — |
| `json-api-builder-hook-app` | Ecosystem — batch-hook files into `app.js` | [npm](https://www.npmjs.com/package/json-api-builder-hook-app) | [GitHub](https://github.com/keshavsoft/json-api-builder-hook-app) | [Docs](https://keshavsoft.github.io/json-api-builder-hook-app/) |

## Local Syntax Check

```bash
npm run check
```

## License

MIT © [KeshavSoft](https://github.com/keshavsoft)
