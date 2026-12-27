# js-hook-file

Hook a **`raka`** (inward source file) into a **`poka`** (outward target file) using mappings and ESTree snippets from `json-api-builder-input`.

By default, `raka` is `read.js` (`input.mappings.read`) and `poka` is `app.js` (`input.mappings.app`).

## Usage

```bash
npx js-hook-file                  # default: read.js -> app.js
npx js-hook-file <raka> <poka>    # custom pair, e.g. js-hook-file create.js app.js
npx js-hook-file help             # show usage and defaults (help, -help, --help, h, -h, --h)
```

Add `--json` for machine-readable output.

## Stages (`src/v1/`)

1. **`validate`** — confirm `raka` and `poka` exist as distinct files and `raka` exports something.
2. **`apply`** — add `import` (collision-safe, idempotent) and `consume` (from `json-api-builder-input`, idempotent) in memory.
3. **`write`** — write `poka` once if changed.
# js-hook-file
