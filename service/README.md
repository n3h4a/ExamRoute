# Community reporting service

[API and trust boundary](../docs/PLAYBOOK.md#reporting-api) · [Data rules](../docs/DATA.md)

| Component | Purpose |
| --- | --- |
| [Worker](worker.mjs) | Sign-in, venue forms, review decisions and public summaries |
| [Dashboard](dashboard.mjs) | Owner-only analytics and CSV |
| [Migration 1](0001.sql) · [Migration 2](0002.sql) | Observations and daily counters |
| [Builder](build.cjs) · [Tests](test.mjs) | Packaging and isolated database checks |

Use `node service/test.mjs` from the project root. Never use live reports as fixtures. Pages deploys separately. [Hosting requirements](../docs/DEVELOPMENT.md#release-checklist)
