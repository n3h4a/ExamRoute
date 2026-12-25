# Community reporting service

[API and trust boundary](../docs/PLAYBOOK.md#reporting-api) · [Data rules](../docs/DATA.md)

| Component | Purpose |
| --- | --- |
| [Worker](worker.mjs) | Sign-in, venue forms, review decisions and public summaries |
| [Dashboard](dashboard.mjs) | Owner-only analytics and CSV |
| [Migration 1](0001.sql) · [Migration 2](0002.sql) · [Migration 3](0003.sql) | Observations, daily counters, retry receipts, withdrawal history and indexes |
| [Builder](build.cjs) · [Tests](test.mjs) | Packaging and isolated database checks |

Use `node service/test.mjs` from the project root. Never use live reports as fixtures. Pages deploys separately. [Hosting requirements](../docs/DEVELOPMENT.md#release-checklist)

## From a visit to a public answer

1. The form generates a random receipt. The service takes identity from the hosting platform and validates the venue, date and selected answers against the directory. Each visit may have one to six answers.
2. A single conditional insert checks the daily quota and duplicate keys before writing any rows. The limit is 12 answers per account per IST day, including withdrawn ones. Within the reporting window an exact retry using the original receipt redirects to My reports. A changed payload using the same receipt returns HTTP 409. Older forms without a receipt retain duplicate rejection.
3. The review queue lists pending answers oldest first. A moderator can reject a stale or personal report but cannot approve it. The dashboard shows the oldest pending date and counts submissions past the 90-day window. Approval and rejection require a pending row at the time of the write.
4. Only approved answers enter the summary. Each account contributes its newest approved answer per facility and centre. Answers over 90 days old count as zero and can support the **Out of date** label. Conflicting current answers remain visible.
5. Withdrawal removes that answer from future summaries and may uncover an earlier approved answer. A private record remains. New withdrawals record the date and role. Older records have no invented withdrawal history.

## Checks and recovery

### Request handling

Read routes accept GET. The three write routes accept POST. Other methods receive 405 with an Allow header. Form reads stop at 2,048 bytes for reports or decisions and 200 bytes for activity. Counts require the directory origin and a known event and destination. The server ignores activity when the browser sends Global Privacy Control. These counters measure actions and can include repeats. They cannot verify a unique person.

The dashboard batches grouped queries for a consistent view. CSV downloads request only the two daily series. The owner queue opens on the oldest pending entries. Choose approved, rejected or withdrawn to review previous decisions. Next uses the last visible report ID within the selected state so resolving items on earlier pages does not shift the next page. Return to the first page to see new entries.

### Diagnosing failures

The service generates a fresh `X-Request-Id` per request. For responses taking at least two seconds and server failures, the application logs that random reference, the route name, HTTP status and elapsed milliseconds. It excludes query strings, account details, request bodies and exception text. Search the hosting logs by the request reference to investigate a failure.

During a service failure, JSON endpoints return HTTP 503 and `Retry-After: 30`. Wait before retrying. A missing summary means availability is unknown. Never treat a network failure as evidence that a facility is unavailable. After a failed submission check My reports before resending the same form.

| Command | Scope |
| --- | --- |
| `node service/test.mjs` | Isolated Worker tests with simulated platform identities and real SQL, including what the directory displays |
| `node service/recovery-test.mjs` | Upgrade a populated synthetic database, race six independent writers, copy the database, reopen it read-only, run integrity checks and compare every row |
| `node service/check-live.mjs` | Signed-out GET requests only. Check schema availability, public summary fields and sign-in requirements. No report contents are logged |

The reporting job runs separately from the Pages build on main pushes, manual main releases and the weekly schedule. A failure is visible in GitHub Actions. The offline planner can still ship if reporting is down. These checks do not establish continuous uptime or exercise real sign-in.

### If a check fails

- **Unexpected signed-out access or unexpected summary fields** — restrict access to the service while investigating. Check the deployed version and identity configuration. Never post response bodies, personal records or credentials in GitHub issues.
- **Database read failure** — inspect the deployment status and the DB binding. Confirm the schema version before retrying. Migrations may have completed before a failed Worker release. Preserve the existing database and applied SQL. Roll back only the Worker to a compatible version or issue a forward repair.
- **A submission times out** — check My reports, then retry the same form if needed. An HTTP 409 indicates that nothing new was inserted. Compare the existing answers before opening a fresh form.
- **Suspected data loss** — pause writes and check the hosting provider's available recovery points. Validate a recovered copy separately before switching traffic. The SQLite drill does not back up the hosted database. The analytics CSV contains aggregate counts and cannot restore reports.

Keep the DB binding and reviewer configuration private. The service trusts identity headers provided by Sites. Another host must authenticate visitors and strip untrusted identity headers before forwarding requests. Do not deploy the Worker directly behind a proxy that passes client-supplied identity headers.
