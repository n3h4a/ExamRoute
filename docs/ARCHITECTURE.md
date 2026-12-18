[ExamRoute](../README.md) / Architecture

# How ExamRoute works

A student can plan a trip without a login or a working connection after the first load. Community observations change over time, so the app fetches them separately. This split lets the directory keep working when the reporting service is unavailable.

```mermaid
flowchart TD
    A["Curated venue catalogue"] --> B["Local SQLite build"]
    B --> C["directory.js on GitHub Pages"]
    C --> D["ExamRoute in the browser"]
    D <--> E["Device storage and offline cache"]
    D -->|"Map or directions"| F["Google Maps"]
    D -->|"Sign in to report"| G["Cloudflare Worker"]
    H["Owner review queue"] --> G
    G <--> I["D1 reports and daily counts"]
    G -->|"Approved summary"| D
    D -.->|"Optional usage counts"| G
```

## Three paths through the code

### 1. Finding a destination

[The catalogue](../data/catalog.cjs) contains curated venue rows and source links. [The builder](../data/database.cjs) writes them into SQLite and generates [directory.js](../directory.js). The browser searches that snapshot locally.

[app.js](../app.js) normalises case, selected Hindi terms and Devanagari numerals. It checks every search term and treats standalone numbers as whole numbers. A gate number must match the gate field. For a fixed query and bounded address length, work grows linearly with the number of venues. At 59 listings that avoids an external search service.

[guide.js](../guide.js) extracts address identifiers for comparison. A matching plot number cannot rule out an incorrect entrance. The app keeps mismatches and unknowns visible.

### 2. Saving an exam morning

[planner.js](../planner.js) parses the reporting time with India's fixed UTC+05:30 offset. It subtracts travel and buffer minutes from that instant. A departure can fall on the previous day. The delay simulator holds departure fixed and adds delay to the journey. Calendar export converts the instants to UTC.

| Storage | Contents | Lifetime |
| --- | --- | --- |
| Browser local storage | Bookmarks, trip labels, schedules, checklist and usage preference | Browser profile until cleared or evicted |
| Service worker cache | App files and bundled directory | Versioned in [sw.js](../sw.js) |
| Local SQLite | Catalogue build and legacy review tooling | Maintainer machine |
| Hosted D1 | Facility observations, moderation status and daily activity totals | Managed by the reporting service |

### 3. Publishing a community observation

The directory opens the reporting service with a public venue ID. The hosted identity provider handles sign-in. The [Worker](../service/worker.mjs) checks identity, request origin, allowed fields, observation date, duplicates and the daily limit. Approval is a server-side owner action.

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Approved: Owner approves
    Pending --> Rejected: Owner rejects
    Pending --> Withdrawn: Author or owner withdraws
    Approved --> Withdrawn: Author or owner withdraws
```

The public summary groups approved observations by venue, facility and answer. [facilities.js](../facilities.js) interprets freshness and disagreement. The summary refreshes when the page is shown, returns to the foreground or reconnects. An old service worker cache cannot serve stale approval data as live.

## Analytics and limits

[activity.js](../activity.js) asks before sending usage counts. [dashboard.mjs](../service/dashboard.mjs) groups activity by India date, action and public venue. The owner can inspect 7, 30 or 90 days and download daily totals. Counts measure actions. Duplicate visits and repeated clicks are possible. Offline and opted-out activity is absent.

Reports are grouped by submission date with their current status. Contributors are distinct submitting accounts in the period. The pending queue is overall, and approved coverage uses the most recent 90 days. [Privacy details](../PRIVACY.md)

## Code map

| Task | Files |
| --- | --- |
| Change the page structure or styles | [index.html](../index.html), [style.css](../style.css) |
| Update exam prompts or evidence | [exams.js](../exams.js), [data/catalog.cjs](../data/catalog.cjs) |
| Change installation or offline assets | [manifest.webmanifest](../manifest.webmanifest), [sw.js](../sw.js) |
| Inspect schemas | [Local SQLite](../data/schema.sql), [D1 observations](../service/0001.sql), [D1 activity](../service/0002.sql) |
| Run checks and publish | [Developer handbook](DEVELOPMENT.md) |
