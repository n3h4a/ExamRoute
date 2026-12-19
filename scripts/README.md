# Project tools

Run from the repository root with Node 24.

| Command | Effect |
| --- | --- |
| `node scripts/serve.cjs` | Preview the PWA on loopback, port 4173 |
| `node scripts/package.cjs` | Check asset allowlists, sizes and vendor integrity, then assemble a temporary web release |
| `node scripts/tour.cjs` | Recreate the README screens using Chrome and synthetic input |
| `node scripts/docs.cjs` | Verify local documentation references |
| `node scripts/study.cjs` | Aggregate [reviewed score codes](../docs/STUDY.md) on standard input |
| `node scripts/feedback.cjs` | Read public issues and print [feedback counts](../docs/LAUNCH.md) |

[Developer handbook](../docs/DEVELOPMENT.md)
