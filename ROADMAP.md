# Further work

1. Add a visual alias editor with undo/redo, preserving the current compiler as the source of diagnostics.
2. Define a versioned import/export schema and migration rules before accepting additional token formats.
3. Add composition types for typography, borders and shadows; specify dependency/type rules before extending output generation.
4. Compare theme revisions and explain affected downstream aliases with minimal change sets.
5. Add a constrained component preview document, then independently verify exported CSS in a browser.
6. Add local project persistence and crash recovery, with explicit schema version upgrades.

Each extension needs new invalid examples, deterministic exports, and tests against independently specified expected outputs. No external design-tool integration exists yet.
