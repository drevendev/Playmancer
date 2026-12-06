# Offline reviewed-batch screening

Refs #268. Before constructing a new immutable catalog, screen a bounded batch of
already reviewed factual identity/store receipts:

```sh
node scripts/screen-reviewed-batch.mjs examples/catalog.multistore-74.real.json examples/reviewed-mixed-batch-2026-11-29.json
```

The JSON report lists input row indices and a projected count, not a published
snapshot. Exit 0 means all rows passed structural checks; 2 means one or more
rows are blocked or in conflict; 1 means the envelope or combined validation
failed. No output file is written. Before parsing, the CLI bounds regular UTF-8 JSON files to 8 MiB for the base and 256 KiB for the reviewed batch; invalid UTF-8, non-regular inputs and oversized files fail with exit 1 and no report. A file growing during reading cannot exceed the read budget by more than one detection byte. Limit: 50 receipts per invocation. All
individually valid sides of an identity/title/store collision are quarantined,
rather than silently admitting the first row. Existing rows are blocked by
the strict importer, including a replay against a newer base.

A human or authorized intake worker must still confirm canonical identity,
base-game release, official availability and field rights before supplying
reviewed receipts. This command neither discovers games nor certifies those
facts, and does not authorize API access. Resolve conflicts and prepare a
reviewed subset explicitly, then use the ordinary strict importer, tests,
release binding and separate promotion gates. Never publish rejected input or
private selection metadata. The exact 74-to-78 receipt is a regression fixture;
it does not add games to the current release.
