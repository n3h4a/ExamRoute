[ExamRoute](../README.md) / [Documentation](README.md) / Complete project guide

# ExamRoute, from an admit card to the exam gate

**A single-file guide to the product, its implementation and the decisions behind it.** [Open the app](https://n3h4a.github.io/ExamRoute/) · [Run the sample](https://n3h4a.github.io/ExamRoute/#demo)

[Problem](#the-problem) · [Features](#the-whole-product) · [Architecture](#system-design) · [Stack](#why-this-stack) · [Search](#search-and-ocr) · [Planning](#timing-and-state) · [Data](#data-and-privacy) · [API](#reporting-api) · [Trade-offs](#where-things-go-wrong) · [Run](#run-test-and-deploy) · [Evaluation](#what-success-means) · [Files](#code-map)

## The problem

A student has a reporting deadline, an unfamiliar address and a phone. The admit card identifies a gate. A map may identify only the campus. A friend remembers bag storage from an earlier shift. The student needs to know **which facts are confirmed, which details conflict and when to leave**.

ExamRoute puts those decisions in sequence. For example, search for `41683`, compare Gate 1 against the Gate 2 listing, then try a journey to the confirmed destination. The app can point out a mismatch even if the two names look almost identical. It cannot assign a centre or grant entry. Only the current official notice can do that.

**Scope.** The curated directory covers Jaipur and nearby towns. A private address can be entered elsewhere in India. The app uses IST and rupees. Planning works without an account. Online community contributions require sign-in. The release channel is an installable web app on GitHub Pages.

## The whole product

| User goal | How to use it | Boundary |
| --- | --- | --- |
| Try before saving | Open [the demo](https://n3h4a.github.io/ExamRoute/#demo), vary travel, buffer and delay, preserve the margin or reset. Copy a link to the example. | Reporting is fixed at 09:00. The shared link opens defaults. |
| Find a centre | Enter a name, alias, locality, PIN or supported institution code. Filter by area or source, save a bookmark or share a public listing. | No result? Check similar names or add a private address. |
| Understand the evidence | Inspect address, source, review date, campus links, conflicts and history. Flag a public address error. | A historical exam assignment does not establish this year's venue. |
| Read an admit card | Choose a venue crop, first-page PDF or text. Enable Hindi OCR for mixed text. Review suggested campus and reporting time. | 10 MB file limit. Review digits and remove personal details. |
| Compare manually | Paste just the address into the comparison tool. Check gate, phase, sector, plot and PIN separately. | Unknown means information is missing. |
| Prepare by exam | Choose JEE Main or Advanced, NEET UG, CUET UG, GATE, SSC, IBPS, SBI, RRB, REET, UPSC, RPSC, RSSB, RTU, University of Rajasthan or VMOU. Use Other for a different exam. | Prompts and authority links help locate current instructions. |
| Get there | Compare station pairs, direction, intermediate stops and approximate campus distances. Open onward directions, nearby printing or a map. | The diagram works offline. External maps and live searches need internet. |
| Schedule | Save reporting and optional finish times, travel, buffer, exam, checklist and separate trips at one centre. Inspect overlap warnings and readiness. | Without a finish time the conflict window ends at reporting. |
| Test delays | Combine traffic, pickup and entrance delays. See remaining margin and calculate an earlier departure. | Travel time is the student's estimate. |
| Take the plan along | Export calendar events or an agenda, print the plan and download a driver card. | Calendar and map apps have their own data policies. |
| Travel | Open the next trip or My trips. Start, add ten minutes, update remaining time, mark arrival or reset. Reopen after a reload. | Device clock only. No GPS or live traffic. |
| Get home | Set return departure, mode and duration. Check overnight arrival and conflicting plans. Add actual expenses and a budget. | Entered times and costs are estimates. |
| Update family | Select fields, inspect the preview and copy or share. Cost sharing uses the total. | Nothing is selected initially. Sharing goes through the device. |
| Move devices | Export a passphrase-protected backup, preview the restore and import eligible trips. | Keep the passphrase separately. There is no recovery server. |
| Report a visit | For a public venue report bags, water, toilets, step-free access, parking or waiting space. Skip unknowns. Withdraw your own eligible reports. | Observations expire from current counts after 90 days. |
| Review reports | The owner can approve, reject or withdraw, inspect aggregates and download CSV. | Access is checked by the service. |
| Control data | Use Privacy & device data to manage optional counts and saved information. Choose English or Hindi. | Browser data can be removed by the device. |
| Contribute evidence | Try the [reader study](https://n3h4a.github.io/ExamRoute/#study) or [feedback form](https://n3h4a.github.io/ExamRoute/#feedback). Inspect the draft before posting. | Adults only. GitHub usernames and posted responses are public. |

## System design

![The browser, directory build and reporting service](assets/system.svg)

```mermaid
flowchart LR
  A[Curated rows] --> B[SQLite build and audit]
  B --> C[Static directory]
  C --> D[GitHub Pages]
  D --> E[Browser]
  E <--> F[Offline asset cache]
  E <--> G[Local trip storage]
  E --> H[PDF text or OCR worker]
  H --> I[Rank and check conflicts]
  I --> E
  E -->|Read summaries| J[Reporting Worker]
  K[Signed-in visitor] -->|Observation| J
  L[Owner] -->|Decision| J
  J <--> M[(D1)]
```

**What breaks if the reporting service goes down?** A cached student can still search, compare, plan, display a driver card and update a journey. Community updates become unavailable. The UI must distinguish that from a successful request that returned no reports. The same separation keeps a fresh report from requiring a full app deployment.

## Why this stack

These are design trade-offs for this implementation. The alternatives are engineering comparisons, not benchmark results.

| Choice | Why it fits now | Alternative and when to reconsider |
| --- | --- | --- |
| HTML, CSS and plain JavaScript | The browser runs the files directly. Dialogs, forms and a small directory require little infrastructure. | React or Vue could simplify shared state and repeated views if UI coordination keeps growing. Today script order and global functions require care. |
| JSDoc with strict TypeScript checks on timing | Catch incorrect time and trip shapes while keeping the runtime build-free. | Full TypeScript would extend protection to storage and networking but would add a compile step. Those boundaries are good migration candidates. |
| PWA and service worker | One shareable URL, Android installation and offline access without store registration. | Native Android or Flutter becomes attractive for reliable platform integrations, background services or store distribution. |
| Static Pages release | The core app can be served as files without a running application server. | Server rendering adds infrastructure. Consider it if public venue pages need per-request rendering or indexing. |
| SQLite build → generated JavaScript | Audit one small snapshot, cache it and search locally. Students can still find addresses without a server. | A live search database helps when the catalogue spans many cities or changes several times a day. |
| Browser localStorage | Small trip lists and preferences need simple synchronous reads on startup. | IndexedDB supports larger records and transactions. Profile sync would need identity, consent and conflict resolution. |
| PDF.js and Tesseract.js | Embedded text avoids unnecessary recognition. Local workers handle images without sending documents to a vendor. | Cloud OCR may handle complex layouts better but introduces network use, processing agreements and possible fees. |
| Weighted lexical ranking and explicit field rules | Small enough to inspect, reproduce and explain. Gate conflicts need exact checks. | Embeddings or an LLM might help with unfamiliar wording. Evaluate held-out errors first and retain hard identifier checks. |
| Worker with D1 | Central review, uniqueness constraints and grouped SQL counts suit the small online component. | A managed PostgreSQL application offers more operational controls for larger workloads. A purely static site cannot enforce private moderation. |
| Web Crypto backup | Browser primitives provide authenticated encryption without a custom cipher or server-held key. | Account recovery would change who can access the data. A lost passphrase currently means a lost backup. |
| Node 24, Playwright, axe and GitHub Actions | Node runs SQLite checks and the test server. Real Chrome exercises service workers, dialogs, OCR and keyboard flows. | DOM-only tests are quicker for isolated rendering. Device testing is still needed for installation, memory and accessibility. |

## Search and OCR

**Phase 3 update.** After the original rules, the [local name model](../retrieval.js) can recover previously empty results using Hindi aliases, BM25, character trigrams and a logistic ranker. Every partial or recovered result needs manual address confirmation. [Design and thresholds](READER.md#local-ranking-model) · [Synthetic benchmark and errors](BENCHMARK.md)

**Ordinary search.** [app.js](../app.js) normalises selected Hindi terms, digits and aliases. Numeric terms must match as numbers. Gate queries have a specific gate check. For fixed-length records and a fixed query the scan grows linearly with listing count. At 59 rows the simplicity is useful. An inverted index is a sensible next experiment if measurements show a slowdown.

**Admit-card path.** [reader.js](../reader.js) reads text from the first PDF page first. A sparse page or image is drawn onto a bounded canvas and processed with local language assets. The worker is terminated after recognition. A 60-second timeout stops stale results from populating the form. A short unlabelled crop is considered only under extra checks. The browser can still misread a digit.

1. Extract a venue block. Consider a labelled numeric exam date and reporting time only when unambiguous. Never derive reporting from exam start.
2. Build name and address tokens. Rare terms have weight `log₂(1 + N / df)`, where `df` counts directory rows containing a term. A name hit doubles its contribution. An accepted near-word hit receives 65% of the corresponding exact weight.
3. Reward an ordered name match and return up to four candidates. A second score at least 80% of the first can trigger a close-match warning when the second has no conflicts.
4. Compare recognised identifiers separately. A detected gate conflict blocks the candidate even when its name scores well. Missing identifiers, limited sources and close choices require further review.
5. Carry a reviewed time into a new draft. Editing the address clears the suggestion. A new reporting time can create a separate trip at the same venue.

**Why a score is not a probability.** Term rarity describes this particular catalogue. Add three similarly named colleges and the weights can change even though the student's document did not. A claim such as “95% sure” would need independent calibration.

## Timing and state

The [metro graph](METRO.md#comparing-exits-offline) uses Dijkstra for all exits and A* for a selected station pair. Fare limits and Pareto filtering compare rail cost, rail minutes and straight-line campus distance. The user estimates any onward road time separately.

The [Monte Carlo buffer simulator](SIMULATION.md) compares three delay distributions offline. It uses paired simulations to count how many late arrivals each delay contributes to, and computes the minimum whole-minute buffer covering a selected share of runs. It uses assumed distributions without live traffic or observed journey data.

[The timing functions](../timing.js) parse Indian wall-clock time with an explicit UTC+05:30 offset. The device may be set to another time zone. Calendar exports use UTC instants.

| Quantity | Calculation | Example |
| --- | --- | --- |
| Planned departure | Reporting − travel − buffer | 09:00 − 45 min − 20 min = 07:55 |
| Delayed arrival | Later of now and departure + travel + delays | 07:55 + 45 min + 30 min = 09:10 |
| Margin | Reporting − arrival, rounded down to whole minutes | −10 min |
| Preserve the full buffer | Original departure − delay | 07:25, if departure is still possible |
| Latest departure with zero margin | Reporting − travel − delays | 07:45, which leaves no room for another delay |

A 00:30 reporting time and 90 minutes of travel plus buffer put departure on the previous day. Two plans overlap if each starts before the other ends. Adjacent endpoints are allowed. The readiness score counts passed timing checks and checklist steps. It cannot predict the probability of arriving.

**State transitions.** A saved plan can become an active journey, then an arrived journey. An ETA update changes remaining time while preserving the original start. Reset clears journey timestamps. A new reporting time invalidates the old journey. Arrival removes the plan from the next-trip banner. Money uses integer paise for addition and rupees for display.

## Data and privacy

| Store | What it contains | Important detail |
| --- | --- | --- |
| [Catalogue](../data/catalog.cjs) and [schema](../data/schema.sql) | Source rows, addresses, aliases and supporting metadata | The local database builder produces [directory.js](../directory.js). Preserve identifiers when editing. |
| Browser storage | Trip records, private addresses, preferences, bookmarks and checklist | Readable by someone with the same browser profile. Local storage itself is not encrypted by the backup feature. |
| Service worker cache | Versioned public assets and optional reader files | First use of uncached OCR needs internet. A cached plan does not include offline Google Maps. |
| Backup file | Exported records with a random salt and nonce, PBKDF2-derived key and AES-GCM authentication | Restore validates records and skips duplicates. Journey timestamps stay out. Keep exported copies private. |
| [Observations](../service/0001.sql) | Pseudonymous author, venue, facility, value, observation date, status and review dates | Unique per author, venue, facility and observation date. |
| [Daily activity](../service/0002.sql) | Day, event, public venue where relevant and count | Opt-in aggregate loads, views, route clicks and saves. No unique-user funnel. |

Saved records are checked individually. A damaged record can leave other plans readable. Recovery mode protects the original data against overwrite. Export readable records before clearing storage. If another tab changes the plan, reload before editing.

Opening Maps sends destination information to Google. Opening a feedback draft sends its fields to GitHub in the URL. A posted issue is public. Sign-in and hosting providers process network requests. See [Privacy](../PRIVACY.md).

## Reporting API

The public app and the hosted [Worker](../service/worker.mjs) deploy independently. The Worker relies on trusted identity headers from the hosting provider. A proxy that accepts arbitrary identity headers would defeat this assumption.

| Route | Access | Purpose |
| --- | --- | --- |
| `GET /summary` | Public | Grouped approved observations, dates and account counts |
| `GET /health` | Public | Database read check with no report data |
| `POST /count` | Public client with origin and field checks | Increment a daily aggregate |
| `GET /?venue=…` | Signed-in visitor | Enter observations for a public venue |
| `POST /submit` | Signed-in visitor | Submit a dated visit with up to six facility answers |
| `GET /mine` | Signed-in visitor | Inspect own history |
| `POST /decision` | Author for eligible withdrawals, owner for moderation | Change the status of a report |
| `GET /admin` | Owner | Review queue |
| `GET /dashboard` | Owner | View aggregates or request `?download=csv` |

See the [database operations guide](../service/README.md) for retries, withdrawal history, live checks and the isolated recovery drill.

A submission starts pending. Each answer is reviewed separately. A daily limit of 12 answers applies. A new pending observation leaves the previous approved answer visible. The latest approved answer per account and facility contributes within the 90-day window. Withdrawal can reveal an earlier approved observation. One positive and three negative accounts still produce a conflict. Multiple accounts cannot establish independent visits or today's rules.

## Where things go wrong

| Case | Response | Remaining risk |
| --- | --- | --- |
| Similar colleges share a distinctive name | Compare locality, full name, identifiers and sources | An unfamiliar address format can escape parsing |
| Different PINs appear in source material | Flag the discrepancy and omit disputed PINs from directions | The student still needs current confirmation |
| A campus has no verified point | Keep address-based navigation and manual station selection | Straight-line distances cannot estimate road travel |
| An OCR job completes after the user edits the field | Abort or ignore the stale result | Slow hardware can still make the first scan frustrating |
| A student cannot find a listing | Offer a private centre directly in empty results | A custom address has no catalogue evidence |
| A report is stale or unavailable | Label freshness and distinguish service failure | No observation guarantees access or storage |
| A student switches phones | Preview and restore a backup | Browser deletion before export loses unsaved data |

## Run, test and deploy

```sh
git clone https://github.com/n3h4a/ExamRoute.git
cd ExamRoute
node scripts/serve.cjs
```

Visit [the local app](http://127.0.0.1:4173/ExamRoute/). The basic preview does not require dependencies. Use a second shell at the repository root for the following checks with Node 24 and Chrome.

```sh
npm ci --ignore-scripts
npm run check
npm run test:browser
npm audit --audit-level=high
```

**Verification.** The unit suites cover matching, overnight timing, calendar output, storage, backups, return costs, station pairs and moderation. The integration suites exercise offline reload, multiple viewport widths, PDF and image fixtures, Hindi and automated accessibility checks. Test data is synthetic. Run `node scripts/tour.cjs` to recreate the visual walkthrough.

**Release.** Edit the catalogue in `data/catalog.cjs`, rebuild with `node data/database.cjs build` and inspect the generated diff. Regenerate the audit with `node data/audit.cjs`. Bump the shell version in `sw.js` whenever public app assets change. The packaging script verifies the allowlist, reader assets against locked packages and size budgets of 300 KiB raw, 105 KiB estimated gzip and 11 MiB optional reader assets. Actual transfer depends on hosting and cache state.

[GitHub Actions](../.github/workflows/release.yml) verifies pull requests and main. Publishing uses the validated artifact on main. Service changes require a separate release with D1 bound as `DB`, ordered migrations and the owner email configured as a hosting secret. Keep the trusted sign-in boundary intact.

## What success means

- **Directory quality.** The current audit covers 59 records across 35 area labels. Twenty offer only locality-level addresses. Three have conflicting PIN pairs. Ten listings share eight approximate campus points. None of these is a verified gate.
- **Matching quality.** The 236 generated spelling variants are regression evidence. The [ER1 pilot](STUDY.md) compares typed and scanned outcomes on fresh volunteer inputs. Report failures, missing campuses and the denominator. A first-place match does not establish admission.
- **Journey outcomes.** Count volunteered on-time arrivals over on-time plus late responses. Skipped answers stay separate. The saved reporting deadline and manually recorded arrival can both be wrong.
- **Demand.** The ₹29 PDF question measures stated interest. It is optional and does not take payment. Run `node scripts/feedback.cjs` to summarise valid public responses. Self-selection limits conclusions.
- **Next decisions.** Test physical Android installation, low-memory OCR and TalkBack. Prioritise address evidence and real failure reports before expanding to more cities. See the [launch plan](LAUNCH.md).

## Code map

| Path | Responsibility |
| --- | --- |
| [index.html](../index.html), [style.css](../style.css), [manifest](../manifest.webmanifest), [sw.js](../sw.js) | Layout, visual system, installation and offline updates |
| [app.js](../app.js), [guide.js](../guide.js), [reader.js](../reader.js) | Directory search, identifier comparison, driver card and document reading |
| [planner.js](../planner.js), [timing.js](../timing.js), [family.js](../family.js) | Trip UI, pure calculations, return and sharing |
| [storage.js](../storage.js), [backup.js](../backup.js) | Recovery and encrypted export |
| [metro.js](../metro.js), [exams.js](../exams.js), [language.js](../language.js) | Transport, exam prompts and localisation |
| [facilities.js](../facilities.js), [activity.js](../activity.js) | Public summaries and optional activity counts |
| [study.js](../study.js), [launch.js](../launch.js) | Reader evaluation, demo and feedback |
| [data](../data/), [service](../service/), [vendor](../vendor/) | Build-time records, hosted moderation and locked OCR assets |
| [scripts](../scripts/), [tests](../tests/), [workflow](../.github/workflows/release.yml) | Tooling, evidence and publication |

[Back to the README](../README.md) · [All guides](README.md) · [Contributing](../CONTRIBUTING.md)
