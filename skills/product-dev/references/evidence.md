# Evidence and recovery

Separate business truth (specification, contracts, schema, tests) from working notes. Reuse existing locations. Do not create an approval/state registry for a small task.

For material approvals, record the decision, authority, timestamp and reference to the exact content shown. No CLI is needed: record an immutable commit or an identified set of artifact versions; if the current files cannot be matched to that revision, revalidate before relying on it. A change to an approved upstream decision invalidates affected downstream approvals and tests, not unrelated work. A handoff cannot grant permission or turn unverified evidence into a pass.

For each mandatory verification record the scenario ID, command or manual action, tested revision and relevant working-tree changes, exit/result, and evidence location. Failed, blocked, not run and passed are distinct. Never represent test success on changed code without checking that the evidence still applies. A passing baseline for pre-existing behavior is not a red-green pair.

Optional deterministic byte fingerprints:
```sh
product-dev evidence snapshot docs/change.md tests/change.test.mjs
product-dev evidence verify FULL_DIGEST docs/change.md tests/change.test.mjs
```
The verifier is read-only and requires no project initialization. It checks exactly the listed file bytes and paths, not whether the user approved them, tests ran, or unlisted files are unchanged. Include all affected artifacts or bind to a reviewed commit in addition. Never list credentials.
