# js-hook-file

Hook a **`raka`** (inward) mapping key into a **`poka`** (outward) mapping key using `json-api-builder-input`.

No defaults and no `.js` extensions — both `<raka>` and `<poka>` must be valid keys from `input.mappings`.

## Usage

```bash
npx js-hook-file <raka> <poka>    # e.g. npx js-hook-file read app
npx js-hook-file help             # show valid keys and usage (help, -help, --help, h, -h, --h)
```

Add `--json` for machine-readable output.

## Story (`src/v2/`)

- **`validate/`** — `checkInputs` → `resolveMappings` → `checkFiles` → `readExport` → `readPoka`
- **`apply/`** — `resolveSpec` → `addImport` (`findExisting`, `pickLocalName`, `renderImport`, `insertImport`) → `addConsume` (`findSnippet`, `findAnchor`, `renderConsume`, `insertConsume`)
- **`write/`** — `shouldWrite` → `writePoka`

`src/v1/` is preserved untouched.
