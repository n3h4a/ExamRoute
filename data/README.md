# Building the Jaipur directory

[Project guide](../docs/PLAYBOOK.md) · [Published audit](../docs/COVERAGE.md)

1. Edit [catalog.cjs](catalog.cjs). Keep public identifiers stable and link the source.
2. Run `node data/database.cjs build` at the project root. The [builder](database.cjs) applies [schema.sql](schema.sql) and generates [directory.js](../directory.js).
3. Run `node data/audit.cjs`, review the evidence gaps and inspect the diff.
4. Update the [cache version](../sw.js) and run `npm run check`.

Local legacy review tools are separate from [hosted observations](../service/). Do not commit databases or real student material.
