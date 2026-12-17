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
- Report a facility uses a separate signed-in service. Address corrections are still public GitHub issues. Never share personal details.

## Community report moderation

[Owner analytics](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/dashboard) uses the same owner check as the review queue. Choose a 7, 30 or 90 day period and a metric, or download the daily CSV. Dates use India time. The first collection day is 17 December 2026 and the current day is incomplete. Report counts use submission date and current status. Contributors are distinct submitting accounts within the period, including withdrawn reports. The pending queue and recent coverage figures are independent of the selected period.

Directory counts are optional and disabled until consent. They count actions rather than unique visitors, exclude private trip saves and may undercount offline activity. Anonymous browser events can be repeated or fabricated. Do not use them for payments or audited numbers. Only daily totals grouped by action and public centre are stored in daily_activity. Users can change their choice in Privacy & device data.

Run node service/test.mjs to test the bundled Worker with in-memory SQLite. Run node service/build.cjs with the Sites checkout available to bundle the dashboard and copy all SQL migrations. The second migration adds daily counters without changing observation records.

[Report a visit](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/) · [My reports](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/mine) · [Owner dashboard](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/admin)

The GitHub Pages directory remains available without login. The separate reporting site uses Sites authentication and a Cloudflare D1 database. Reporters sign in with ChatGPT, choose a venue, facility, availability and observation date. No free text or document upload is accepted. The app stores a hashed site-specific identifier for account isolation, a submission date, status and review date. Hashing is pseudonymisation, not encryption. The platform handles authentication. Owner access is checked on every moderation request using the platform-provided identity and a server secret. Never deploy behind a proxy that accepts client-supplied identity headers.

The owner reviews pending records. Approve corroborated observations only. Reject unclear submissions and withdraw invalid approvals. The public summary omits profiles, account hashes and IDs. Each status has a latest observation date and latest approval date. Both positive and negative reports in 90 days produce a conflict. The browser refreshes when opened, reconnected or brought back to the foreground. No network means unknown. Withdrawals remove observations from the next public refresh and retain a nonpublic database record.

The local SQLite catalogue is still built with node data/database.cjs build. Its old GitHub issue importer is a legacy utility. Live community observations are now read exclusively from D1. Keep the .local directory out of Git. Run node service/test.mjs for simulated role and data isolation tests using an in-memory database. The tests do not sign in to production.

The service source is service/worker.mjs with schema service/0001.sql. The deployment build injects only the public ID-to-name map and facilities from directory.js in place of the CATALOG marker. Refresh the service when the venue or facility list changes. Bind D1 as DB, configure REVIEWER_EMAIL privately, and deploy via Sites. Never store credentials in source. Preserve existing migrations.

## Exam guides and evidence

Choose an exam on the home screen to see its authority portal and preparation prompts. Sixteen named guides and a general fallback are included. Changing the guide inside a saved trip resets the two exam-specific checklist items. The four general checks are preserved. Selecting a guide never assigns a venue. Private trip labels and exam selections are not included in public centre links.

ExamRoute distinguishes three facts. A campus publishes an address, an authority names a venue for a specific session, and a candidate receives an assignment. Only the candidate’s current exam documents establish the last one. The RTU table covers a specific semester, the Uniraj list identifies colleges, the VMOU archive is historical and the RRB Ajmer notice concerns a December 2025 shift. Other exam guides offer preparation help without implying confirmed centres.

Seventeen records have supplemental campus links. The PINs for JECRC, Arya College of Engineering and IT, and Jaipur Engineering College differ between RTU and institutional sources. Both values remain searchable but neither is passed into map queries. Physical gates, accessibility, travel times and storage have not been verified in person.

For updates, compare the official session notice and campus page before changing addresses. Keep date and source labels explicit. Review annual portals such as GATE 2027 each cycle, increment the service worker cache version and run both test suites.
