# ExamRoute · Jaipur pilot

Open index.html in a browser. No packages, API keys or paid services required. Run `node test.cjs` from this folder for the search and URL tests.

## Day 1 walkthrough

Try typing Sitapura. Two records remain. Select Jaipur Junction and expand each result. Compare the phase and gate before opening Maps.

1. Each row of `venues` stores a name, address, evidence label, source link and optional caution. Only add trusted, reviewed records. The renderer currently assumes the data is safe HTML.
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
