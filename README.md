# BrandCompiler

A local compiler for a small, explicitly typed design-token language. Edit a token graph, override its roots for different themes, inspect dependency errors and export resolved CSS and SVG color boards.

## Run

Node.js 22 or newer. No packages, network requests or account are needed.

```sh
npm test
npm start
# http://localhost:4419
# PORT=4519 npm start
```

The first scenario runs automatically. Switch presets, edit the JSON workspace, or import a local JSON file. Export results saves the complete model output. CSS and SVG exports become available only for compilable data. Saving input preserves an unfinished scenario; there is no server database.

## Implemented language

- 1–200 uniquely named tokens, types `color`, `dimension`, `number`, `fontFamily`.
- Colors are opaque six-digit hexadecimal. Dimensions are nonnegative `px`, `rem`, `em` or `%`, capped at 10,000. Numbers are finite with absolute value at most 1,000,000. Font families are a constrained comma-separated list of ordinary family names.
- An alias is exactly `{ "$ref": "other.token" }`. An alias must target the same type. Arithmetic, interpolation and executable expressions are deliberately absent.
- 1–8 themes contain token-value overrides. Each theme resolves its own graph, so an overridden primitive changes all downstream aliases.
- Token ids use lowercase letters, numbers, dots and hyphens. `a.b` and `a-b` cannot coexist because both compile to `--a-b`.
- Depth-first resolution reports missing references, incompatible types and cycle paths. Failed tokens stay unresolved. Any structural diagnostic blocks the combined CSS export; successfully compiled individual themes retain their SVG boards.
- Optional `contrastChecks` compare two resolved color tokens against an explicit ratio target. A contrast failure is a design finding and does not make the token language invalid. Unresolved inputs produce an unknown comparison.

The exported CSS uses `[data-theme="name"]` selectors. It contains literal resolved values, so exported files need no runtime resolver. Output is ordered by theme and token id; token declaration order does not affect output.

## Modules and interface

`engine.mjs` is a pure evaluator. `server.mjs` exposes `POST /api/evaluate`, `GET /api/health` and a fixed list of static files. Requests above 1 MB are rejected. `public/app.js` manages the working input and renders graph rows, theme boards and diagnostics. Editing input or failing an import invalidates previous results; late HTTP responses cannot restore stale output.

## Boundaries

This is not a browser layout engine or an implementation of every design-token interchange format. It does not measure fonts, calculate layered/translucent contrast, test complete page accessibility, synchronize design tools, or preserve project history. SVG output is a color inventory, not a complete brand manual. See `ROADMAP.md` for unfinished work.

## Convenience launchers

From this directory, `./run.sh` starts this project and `./test.sh` runs its native test suite. These scripts change to their own directory, so they also work when invoked by absolute path.

## License

MIT. See `LICENSE`.
