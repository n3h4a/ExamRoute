[ExamRoute](../README.md) / Developer handbook

# Run, test and maintain ExamRoute

The development server uses readable source files. The release packager uses Terser to shorten local JavaScript names while keeping shared globals intact. The offline shell also includes the original [Jaipur skyline](../jaipur.svg). The size checks run on the files shipped to browsers.

Run `node tests/layout-browser.cjs` to check the directory and planner in English and Hindi after an offline reload. Pass the deployed URL with its trailing slash to repeat the checks against the public build.

Use Git and Node.js 24. Run commands from the repository root. Node's built-in SQLite module powers the database tests. The public directory needs no dependency install.

```sh
git clone https://github.com/n3h4a/ExamRoute.git
cd ExamRoute
node scripts/serve.cjs
```

Open [the local directory](http://127.0.0.1:4173/ExamRoute/) and wait for **Offline ready**. Stop with Ctrl+C. The server binds to loopback and serves files on the app's cache list plus the service worker. Directly opening the HTML file skips service worker installation.

The preview uses real external links, including the hosted reporting service. Keep testing data in the isolated suites below. Avoid submitting sample reports to the live site.

## Test the project

The strict type check also covers [the delay sampler](../risk.js). Run the [simulation checks](SIMULATION.md#reproduce-the-checks) when changing its assumptions.

Run `npm run docs` to check relative links, image paths and heading anchors. This also runs during packaging. `npm run tour` captures the public demo in Chrome for the README. Review [the walkthrough](assets/tour.png) after layout changes.

| Command | Checks |
| --- | --- |
| `node tests/test.cjs` | Search, venue counts, source URLs, routes, bookmarks, calendar times and address fields |
| `node data/test.cjs` | In-memory SQLite constraints, legacy moderation and facility freshness |
| `node service/test.mjs` | Worker with simulated identities and in-memory SQLite, including access control and analytics export |

For browser tests, install Google Chrome and then run the following commands. The suite starts its own local server.

```sh
npm ci --ignore-scripts
npm run check
npm run test:browser
npm audit --audit-level=high
```

To smoke-test the published directory, run `node tests/browser-test.cjs https://n3h4a.github.io/ExamRoute/`. Tests use disposable Chrome profiles at 360 and 1280 pixels, simulate a different device time zone and exercise an offline reload. They do not sign in to production. A desktop browser at phone width cannot verify installation on a physical phone.

## Update the directory

1. Edit [data/catalog.cjs](../data/catalog.cjs). Preserve stable names because bookmarks, deep links and report identifiers depend on them.
2. Review sources, resolve or flag conflicting details and update relevant dates. The catalogue review date is currently a shared literal in [data/database.cjs](../data/database.cjs). Avoid advancing it for the whole directory after checking one listing.
3. Run `node data/database.cjs build`. Inspect the generated [directory.js](../directory.js) diff. Keep the local database and backups outside Git. The legacy issue importer does not power live reports.
4. Update tests if counts or expected search results change. Increment the cache version in [sw.js](../sw.js) for any changed app asset. Include new public files in its shell list.
5. Run the test suites. If names or facility codes changed, coordinate the hosted Worker update.

## Release checklist

**Directory.** [Verify and publish](../.github/workflows/release.yml) checks pull requests and main. The release job publishes only the validated web artifact from main. Confirm the deployed revision and test the [live URL](https://n3h4a.github.io/ExamRoute/). Close all old tabs when checking a cache update.

The type check covers [trip timing](../timing.js) with strict TypeScript checking of JavaScript and JSDoc. The UI remains plain JavaScript. [Storage tests](../tests/storage-test.cjs) cover legacy plans, missing fields, duplicate keys and malformed data. Recovery mode preserves the original storage. Export readable trips before clearing damaged storage. Reload if another tab edits your trips.

The [packager](../scripts/package.cjs) checks the service worker shell against HTML script tags and the expected assets. Reader distributions must match the locked npm files byte for byte. Build output goes into a fresh ignored directory per run. Limits are 300 KiB raw for the core, 105 KiB estimated compressed and 11 MiB for optional reader files. Estimates are per-file gzip capped at original size. They exclude response headers and are not field performance measurements.

**Reporting service.** The hosted service has a separate deployment. A GitHub push alone does not update it. The maintainer uses an authenticated Sites checkout in `.local/report-service/`. Run `node service/build.cjs` only with that checkout present. It combines the Worker, dashboard and public venue allowlist, then copies SQL migrations. The isolated tests use the same assembly code without writing a deployment.

Preserve existing migrations and append schema changes in order. Bind D1 as `DB` and keep `REVIEWER_EMAIL` in the hosting secret store. The Worker depends on trusted identity headers supplied by Sites. Do not expose it through an untrusted proxy. Check that anonymous requests reach sign-in and non-owners cannot access moderation, analytics or CSV exports.

## Troubleshooting

- **Old interface** — Close other ExamRoute tabs, reopen online and wait for the offline-ready indicator.
- **No live facility information locally** — The production summary permits the published directory origin. The local browser suite substitutes an empty response. Test the local directory separately from live reporting.
- **SQLite import fails** — Check `node --version` and use Node 24.
- **Browser tests cannot start** — Check that Chrome is installed and that the local `playwright-core` package is present.
