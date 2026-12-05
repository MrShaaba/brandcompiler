# Validation

Executed locally on 2026-12-04:

```sh
npm test
```

Result: **9 tests passed, 0 failed**. 8 engine tests and 1 HTTP integration test. Includes a 100-token alias chain; declaration-order invariance; independent contrast anchors (black/white 21, identity 1); symmetric bounded contrast; cycles, missing aliases, type errors and CSS-name collisions.

HTTP tests start an ephemeral loopback server, evaluate a bundled scenario, reject malformed JSON (400) and invalid model input (422), serve the application and refuse unlisted files (404). They close the server after execution.

Browser automation and rendered appearance are verified separately by the collection-level checks. This record does not claim those checks have already passed. No real integrations, customer data, remote services or production deployment were tested. Numeric input bounds are not a performance guarantee for every maximal input.
