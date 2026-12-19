[![ExamRoute — Plan the journey to your exam in Jaipur](docs/assets/jaipur.svg)](https://n3h4a.github.io/ExamRoute/)

<p align="center">
  <strong><a href="https://n3h4a.github.io/ExamRoute/">Open ExamRoute</a></strong> &nbsp; · &nbsp;
  <a href="docs/STUDENT-GUIDE.md">Student guide</a> &nbsp; · &nbsp;
  <a href="docs/ARCHITECTURE.md">How it works</a> &nbsp; · &nbsp;
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

# ExamRoute

[Try the interactive commute demo](https://n3h4a.github.io/ExamRoute/#demo) · [Give feedback](https://n3h4a.github.io/ExamRoute/#feedback) · [Launch and measurement guide](docs/LAUNCH.md)

**Help test Jaipur centre matching.** Adults with a past exam notice can [try the local reader study](https://n3h4a.github.io/ExamRoute/#study). Use only a cropped venue block. Share only the score code. [Study design and results](docs/STUDY.md)

[![Verify and publish ExamRoute](https://github.com/n3h4a/ExamRoute/actions/workflows/release.yml/badge.svg)](https://github.com/n3h4a/ExamRoute/actions/workflows/release.yml)

**Planning the trip home?** Open **My trips → Return, costs & family** for a saved exam. Check the return time, track rupee expenses and preview a message before sharing. [How to use it](docs/STUDENT-GUIDE.md#return-costs-and-family)

**हिन्दी में इस्तेमाल करें** · ऊपर **हिन्दी** चुनें। भाषा इसी ब्राउज़र में सहेजी जाएगी। [हिन्दी निर्देश और accessibility checks](docs/ACCESSIBILITY.md)

**Been to an exam centre?** Share a visit from **My trips**. Reviewed reports now show how many accounts agree or disagree for each facility. [How facility evidence works](docs/DATA.md)

[Follow the ten-step ExamRoute 2.0 roadmap](docs/ROADMAP.md)

**Arriving by metro?** Open **Jaipur Metro & campuses** to compare 11 stations, see the direction of travel and check onward directions. [Coverage, sources and limitations](docs/METRO.md)

**Will your buffer hold?** Open a trip and test traffic, pickup and gate delays together. See which checks remain and how early to leave to keep your planned margin. [Readiness and delay simulation](docs/STUDENT-GUIDE.md#readiness-and-delay-simulation)

**On the way to an exam?** Open **Exam day view** and tap **Start journey**. The offline timer resumes after a reload. Add delays, check your remaining buffer and record your arrival at the gate.

**Changing phones?** Open **My trips → Back up or restore**. Download a passphrase-protected file, transfer it privately and preview the restore on your new device. [Backup and recovery guide](docs/STUDENT-GUIDE.md#moving-to-another-device).

**[Try the on-device admit card reader](https://n3h4a.github.io/ExamRoute/)** · Choose **Find my centre** and try the example without sharing a document. Compare suggestions, check conflicting gates and review a draft reporting time before saving. [See how matching works and where it can fail](docs/READER.md).

ExamRoute helps students in Jaipur **check an exam address, decide when to leave and carry directions offline**. You can use the directory and planner without an account. If your venue is missing, add a private destination anywhere in India.

| Jaipur directory | Coverage | Preparation | Community |
| :---: | :---: | :---: | :---: |
| **59** listings | **35** areas and nearby towns | **16** exam guides | **6** facility categories |

## Try an exam morning

Your reporting time is **9:00 am**. The journey takes an hour, but your admit card mentions a different gate from the one you found online. Here's how to work through both problems.

| 1 · Check the gate | 2 · Test a delay | 3 · Show the driver |
|:---:|:---:|:---:|
| [![Address check highlighting Gate 1 versus Gate 2](docs/assets/compare.png)](docs/assets/compare.png) | [![A 45-minute delay results in arrival 15 minutes late](docs/assets/planner.png)](docs/assets/planner.png) | [![Hindi and English destination card](docs/assets/driver.png)](docs/assets/driver.png) |
| Compare the address locally. No document upload. | Add a buffer and see when a delay would make you late. | Download a bilingual card without your reporting time. |

*Real app screens using a sample address comparison and travel times.*

1. [Open the Sitapura example](https://n3h4a.github.io/ExamRoute/#ion-digital-zone-idz-sitapura-2). Try searching for `सीतापुरा गेट २` or `41683`.
2. Choose **Plan trip**, enter a future date at 9:00 am, then enter 60 minutes of travel and 30 minutes of extra time. ExamRoute suggests **7:30 am IST**.
3. Move the delay slider to 45 minutes. Arrival changes to **9:15 am**. Adjust the buffer, save the trip and try reopening **My trips** offline.

> [!IMPORTANT]
> Only your current admit card and exam authority can confirm your assigned centre and gate. The directory includes past exam venues and college listings. A matching address, map pin or community report cannot confirm your assignment.

If a search returns no listings, choose **Check similar names across Jaipur**. Compare localities, follow the source links and check the dates. The [matching tests](docs/READER.md#reproduce-the-checks) cover 236 generated spelling errors across 59 names.

## What works offline?

| After the first successful load | Requires a connection |
| --- | --- |
| Search by locality, PIN, abbreviation or supported Hindi spelling | Google Maps, transit directions and nearby printing searches |
| Reopen saved trips, checklists and exam preparation prompts | Latest official notices and campus sources |
| Generate a driver card, print a plan or export a calendar event | Submit a facility report or see newly reviewed observations |

Wait for **Offline ready** before disconnecting. On Android, open the site in Chrome and choose **Install app**. [Full walkthrough](docs/STUDENT-GUIDE.md)

## Run locally

Use Node.js 24. The directory needs no dependency installation, account or API key.

```sh
git clone https://github.com/n3h4a/ExamRoute.git
cd ExamRoute
node scripts/serve.cjs
```

Open [localhost on port 4173](http://127.0.0.1:4173/ExamRoute/). Press Ctrl+C to stop. The local site uses the live reporting service for community data. [Run the isolated tests](docs/DEVELOPMENT.md#test-the-project) to try moderation without submitting a real report.

## Inside the project

The installable web app uses plain JavaScript and a service worker. A local SQLite build produces the searchable directory. A separate Cloudflare Worker with D1 handles signed-in submissions, moderation and owner analytics. GitHub Pages serves the public app.

| If you want to… | Start here |
| --- | --- |
| Prepare for an exam or install the app | [Student guide](docs/STUDENT-GUIDE.md) |
| Understand what each listing proves | [Venue sources and limitations](docs/DATA.md) |
| Trace a search, trip or report through the code | [Architecture and design decisions](docs/ARCHITECTURE.md) |
| Set up tests, update the catalogue or deploy | [Developer handbook](docs/DEVELOPMENT.md) |
| Understand data collection and delete device data | [Privacy](PRIVACY.md) |
| Correct an address or propose a change | [Contributing](CONTRIBUTING.md) |

Built by [Neha](https://github.com/n3h4a) as an independent student project. ExamRoute has no affiliation with an exam authority.
