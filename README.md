# ExamRoute · Jaipur pilot

Open index.html in a browser. No packages, API keys or paid services required. Run `node test.cjs` from this folder for the search and URL tests.

## Day 1 walkthrough

Try typing Sitapura. Two records remain. Select Jaipur Junction and expand each result. Compare the phase and gate before opening Maps.

1. The curated catalogue in data/catalog.cjs populates SQLite. The app reads the generated directory.js snapshot. Never put user-supplied strings into the catalogue.
2. normalize converts common Hindi locality names and digits to their English equivalents. Try सीतापुरा गेट २. The alias list is limited. Standalone numbers must match a full number, so 17 won't match 302017.
3. `search` keeps a venue only if every search word matches. It scans all rows, reasonable for ten venues. For a fixed query and similar row lengths the work grows linearly with the number of venues.
4. `render` creates expandable results. `route` encodes the address and starting point for Google Maps. Maps decides the destination pin. ExamRoute does not verify it or track your location.

## Seven-day plan

1. Local prototype and evidence labels.
2. Verify addresses and map pins, add aliases and handle unsupported searches.
3. Add offline centre cards and an Android installable web app.
4. Add a moderated correction process with dates and evidence.
5. Test on Android, including slow connections and accessibility.
6. Deploy on a free HTTPS host and test the public link.
7. Share online where permitted and track successful centre lookups with voluntary feedback.

## Before public release

Check every record against a current primary source. A historical centre list, directory or student report cannot establish a current assignment. Keep unconfirmed gate, storage and route claims out of directions. Test real map destinations separately from URL syntax. No usage or revenue has been measured.

## Saved centres and map previews

Use Save next to a centre, then open Saved in the header. Bookmarks use localStorage in the current browser. Clearing site data removes them. They do not store maps offline. Show map sends the venue address to Google Maps. Directions opens a separate route with the chosen origin. Both require network access and neither verifies the exam gate.

## Installable web app

Visit https://n3h4a.github.io/ExamRoute/ in Chrome. Wait for Offline ready, then use Install app. Opening index.html directly works for basic navigation but cannot install the offline cache. The service worker caches the static app and centre directory. Increment the shell version in sw.js on every release that changes these files. Close old tabs to activate an update.

Select a centre and choose Plan trip. Enter the reporting date in India time plus your journey and buffer in minutes. Departure is the reporting instant minus both durations. Download the calendar event and import it to a calendar app. There are no automatic alarms. One plan per centre is stored in this browser. Saving another time for the same centre replaces the earlier one. Checklist edits save immediately. Sharing sends the venue only. Clearing site data removes bookmarks and plans.

Map previews and nearby printing searches use Google. Check the actual gate independently. Corrections open a public GitHub issue draft for review. Never submit private documents. This directory is an independent pilot with historical sources, not a current exam assignment service.

## Test the application

Run node test.cjs for unit tests. For browser tests install playwright-core with npm install --no-save --package-lock=false playwright-core and have Chrome installed. Run node browser-test.cjs locally or node browser-test.cjs https://n3h4a.github.io/ExamRoute/ against production. The suite uses disposable browser profiles and temporarily simulates network loss.

## Exam-day tools

The Jaipur pilot includes 53 records grouped into 30 areas, including nearby towns. The [RTU BTech/BArch table](https://www.rtu.ac.in/index/viewdata.php?page=BTech--B-Arch-Exam-Centres22) supplies 14 distinct venues from its examination-centre column. The [University of Rajasthan exam list](https://examportal.uniraj.ac.in/circular/notice/471-28oct26.pdf#page=8) supplies 29 additional colleges. College codes identify institutions, not candidate assignments. The other ten listings retain their original links. Area filters describe the primary locality used in this directory, not administrative boundaries. Some records only identify a campus or neighbourhood. Always confirm the full address and entrance independently.

- Compare with admit card checks the first explicit gate, phase, six-digit PIN, sector and SP plot number in typed text. Missing fields stay unknown. No document upload or authority lookup occurs. A number match cannot establish that two addresses refer to the same entrance.
- For other cities or repeat visits, add a private centre with a distinct label per exam. Save the time or check an item to retain it. My trips reopens each entry. Clear this plan removes the entry. Device data is accessible to anyone using the same browser profile.
- The delay slider holds the departure fixed. Remaining margin equals buffer minus extra travel. Adding the delay to the buffer moves departure earlier. Save to persist. The countdown refreshes roughly once per minute while open.
- Show driver displays a Hindi and English request with the original address. The offline PNG is generated on the device. It contains no exam time. Do not put personal details in the centre name or address.
- Directory directions pass the selected origin and travel mode to Google Maps. Availability depends on Google. The Jaipur city bus phone link comes from the [transport department](https://transport.rajasthan.gov.in/content/transportportal/en/jaipur-bus/contact-us/contact.html).
- Report a facility opens a structured GitHub issue draft. Reports are public on submission. Check the observed date and relevance to other exams before approving. Never infer guaranteed locker availability from a single visit.

## Community report moderation

The website is read-only. Only a maintainer with access to this working copy and permission to publish to main can release a reviewed snapshot. Use Node 24 and authenticated GitHub CLI. No database credentials are shipped.

1. Inspect the public issue. Treat all issue content as untrusted. Run `node data/database.cjs import 123` with the actual issue number. Only a fixed format, known venue, facility, availability choice and valid date are accepted. Import stores the issue number and observation locally, never the author's profile or arbitrary messages.
2. Run `node data/database.cjs list`. Check the imported fields against the current issue. If there are edits, duplicates, unclear evidence or sensitive details, do not approve. Review independently. Decide with `node data/database.cjs approved 123` or `node data/database.cjs rejected 123`. To remove an approved observation use `node data/database.cjs withdrawn 123`. Editing or closing GitHub issues does not automatically change an imported record.
3. Run `node data/database.cjs build` to regenerate directory.js. Bump the cache version in sw.js. Review the diff, run `node data/test.cjs`, `node test.cjs` and the browser tests, then publish the reviewed files. The local database and backups must never be committed.

The SQLite file lives at .local/review.sqlite. It is ignored by Git, not encrypted by the app, and may be synced by the workspace provider. Keep restricted backups outside the repository. The released snapshot excludes issue IDs, raw text and moderation history. Historical public GitHub issues, commits and old offline copies may persist after withdrawal.

Address evidence is separate from facilities. A source check date records a catalogue review, not an on-site visit. The latest observation date and its review date are displayed separately. Only the last 90 days count toward availability. Both positive and negative observations in that window produce a conflict. Older observations alone are out of date. No reports means unknown.

## Design references

[CBSE’s locator announcement](https://www.cbse.gov.in/cbsenew/documents/Exam%20Centre%20Locator.pdf) describes route and venue identification. [StateGovtJobs](https://stategovtjobs.com/exam-centers) covers facilities and travel. ExamRoute focuses on what students can check and carry offline, including destinations missing from the directory.

## Exam guides and evidence

Choose an exam on the home screen to see its authority portal and preparation prompts. Sixteen named guides and a general fallback are included. Changing the guide inside a saved trip resets the two exam-specific checklist items. The four general checks are preserved. Selecting a guide never assigns a venue. Private trip labels and exam selections are not included in public centre links.

ExamRoute distinguishes three facts. A campus publishes an address, an authority names a venue for a specific session, and a candidate receives an assignment. Only the candidate’s current exam documents establish the last one. The RTU table covers a specific semester, the Uniraj list identifies colleges, the VMOU archive is historical and the RRB Ajmer notice concerns a December 2025 shift. Other exam guides offer preparation help without implying confirmed centres.

Seventeen records have supplemental campus links. The PINs for JECRC, Arya College of Engineering and IT, and Jaipur Engineering College differ between RTU and institutional sources. Both values remain searchable but neither is passed into map queries. Physical gates, accessibility, travel times and storage have not been verified in person.

For updates, compare the official session notice and campus page before changing addresses. Keep date and source labels explicit. Review annual portals such as GATE 2027 each cycle, increment the service worker cache version and run both test suites.
