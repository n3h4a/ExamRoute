[ExamRoute](../README.md) / Data guide

# What a listing tells you

## Weekly source monitoring

The [review dashboard](https://n3h4a.github.io/ExamRoute/quality/) groups flags by listing. The release workflow runs on main and on Mondays at 01:23 UTC. The [monitor](../scripts/monitor.cjs) checks each distinct public source URL once per run, ignoring page fragments. It runs up to four hosts in parallel and serialises requests per host. Redirects, responses over 12 MiB, unexpected PDF headers and failures go to review. Each request has a 12 second timeout.

The build reads the preceding public snapshot and compares SHA-256 fingerprints. A failed fetch preserves the last known fingerprint where available. If the snapshot is unavailable the run establishes a new baseline. A detected change after the manual review day stays flagged until the catalogue review date catches up. Same-day changes, dynamic HTML and temporary network errors need human judgement. Only fingerprints, public catalogue fields, outcomes and timestamps are retained. The published queue is refreshed on successful deployment. GitHub Actions shows warnings and counts in the run summary.

Address completeness counts locality, detail beyond locality, an undisputed PIN and a numbered gate equally. A score measures field presence. It cannot establish correctness. Review dates age independently of fetches, with a 90-day reminder. Similar normalised name prefixes and identical non-locality addresses trigger comparisons. Never merge automatically.

Run `npm run monitor` then `npm start` and open [the local queue](http://127.0.0.1:4173/ExamRoute/quality/). For each alert, compare the document to the actual campus, preserve conflicts and record a new review date only on the relevant catalogue row. Follow [the rebuild process](DEVELOPMENT.md#update-the-directory). No automated check rewrites venue data.

Three questions matter when choosing a destination. Where is the campus? Has an authority used it for this exam? Were **you** assigned there? A campus website can answer the first, a dated notice can support the second, and only your current exam documents answer the third.

## Jaipur directory

[Coverage report by venue and locality](COVERAGE.md) · Run `node data/audit.cjs --check` to check the published snapshot and report against SQLite. Regenerate with `node data/audit.cjs` after rebuilding the directory.

| Records | Basis | How to use them |
| ---: | --- | --- |
| 14 | [Rajasthan Technical University](https://www.rtu.ac.in/index/viewdata.php?page=BTech--B-Arch-Exam-Centres22) | Check the exam centre column for the relevant programme and semester. A home college can differ from the exam venue. |
| 29 | [University of Rajasthan exam list](https://examportal.uniraj.ac.in/circular/notice/471-28oct26.pdf#page=8) | College codes identify institutions in the 2027 list. They do not establish an individual allocation. |
| 10 | Other records including [RRB Ajmer](https://rrbajmer.gov.in/Upload_PDF/Notice%20dated%2021122025-639019415373193197.pdf#page=1), [VMOU](https://vmou.ac.in/sites/default/files/2024-08-notices-temp/Examination.pdf) and third-party directories | Open the source on each card. The RRB notice concerns one affected shift on 21 December 2025. |
| 3 | [University of Rajasthan archive](https://www.uniraj.ac.in/circular/notice/centrelist-ugnoncoll-27feb18.pdf) | Historical 2018 undergraduate centres. Current campus information is linked separately. |
| 3 | [NIOS change notice](https://cdn.nios.ac.in/cms/documents/2026/Oct/18/1792324835_NIOS_Consolidated_Details_Of_Change_Exam_Centres-_RC_Jaipur.pdf) | Temporary replacement locations for specified dates in October and November 2026 outside Jaipur city. |

The 35 area labels include nearby towns. They group results for searching and are not official boundaries. Twenty records link to additional campus information. The source review date describes a desk review. Physical gates and facilities have not been inspected.

### Link audit · 18 December 2026

Of 25 distinct links in the prior 53-record snapshot, 18 responded with HTTP 200. RTU denied the automated request (403). Compucom DNS failed. RRB Ajmer, Maharani College and the Uniraj 2027 list timed out. These outcomes do not establish whether those sites work in another browser. The PIET document and JVBI archive returned 404. PIET now links to [Poornima group contact information](https://www.poornima.org/contact-us/) which covers both sites. The JVBI record retains its historical citation with an availability warning. This pass did not independently reverify all legacy addresses.

### When PIN codes disagree

JECRC, Arya College of Engineering & IT and Jaipur Engineering College have conflicting postal codes across sources. Both values are searchable. The app leaves disputed PINs out of map requests and displays the conflict. Compare the plot number and full address with your own documents.

## Exam guides

- **Admissions** — JEE Main, JEE Advanced, NEET UG, CUET UG and GATE 2027.
- **Recruitment** — SSC, IBPS, SBI, Railway RRB, UPSC, REET, RPSC and RSSB.
- **University** — RTU, University of Rajasthan and VMOU.

There is also a general fallback. [Guide definitions and official links](../exams.js) are separate from venue records. Check the cycle and publication date before relying on a portal.

## Facility status

Reports cover bag storage, water, toilets, step-free entrance, parking and waiting areas. A moderator reviews submissions. Availability can change between shifts.

| Display | Meaning |
| --- | --- |
| Unknown | Live data could not be retrieved or is still loading. |
| No reports | The service responded but has no approved observation for this facility here. |
| Reported available or unavailable | Approved observations from the last 90 days agree. One observation is enough to display a status. |
| Conflicting reports | Both answers occur in the 90-day window. |
| Out of date | All approved observations are older than 90 days. |

The observation date describes a visit. The review date describes moderation. These dates can come from different submissions. Confirm arrangements such as bag storage with the organiser.

Each account contributes its latest approved observation per venue and facility. A newer pending answer has no effect. Withdrawal removes the selected report, so an earlier approved visit can count again. Observations more than 90 days old contribute zero to counts. A split remains visible even when one side has more accounts. Multiple accounts do not prove independent visits.

One visit can include up to six answers. Unchecked facilities are skipped. A duplicate facility for the same account, date and venue or a total above 12 answers per day rejects the whole submission. Each accepted answer enters the private review queue separately.

[Suggest a correction](../CONTRIBUTING.md) · [Read the architecture](ARCHITECTURE.md)
