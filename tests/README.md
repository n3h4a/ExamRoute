# Regression suites

From the repository root, run `npm test` for logic and `npm run test:browser` for Chrome. [Setup](../docs/DEVELOPMENT.md)

| Area | Tests |
| --- | --- |
| Search and planning | [Core](test.cjs) · [Rankings](matching-test.cjs) · [Metro](metro-test.cjs) · [Family](family-test.cjs) |
| Device data | [Storage](storage-test.cjs) · [Backup](backup-test.cjs) |
| Browser | [Full journey](browser-test.cjs) · [Hindi](hindi-test.cjs) · [Reader](reader-test.cjs) · [Accessibility](accessibility-test.cjs) |
| Database and service | [Catalogue](../data/test.cjs) · [Moderation](../service/test.mjs) |

Use synthetic fixtures only. Deterministic test results cannot measure field accuracy.
