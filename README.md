<p align="center">
  <a href="https://n3h4a.github.io/ExamRoute/"><img src="docs/assets/jaipur.svg" width="100%" alt="ExamRoute · Plan the journey to your exam in Jaipur"></a>
</p>
<p align="center">
  <a href="https://github.com/n3h4a/ExamRoute/actions/workflows/release.yml"><img src="https://github.com/n3h4a/ExamRoute/actions/workflows/release.yml/badge.svg" alt="Verify and publish"></a>
  <a href="docs/LAUNCH.md"><img src="https://img.shields.io/badge/public_beta-Jaipur-12594d" alt="Jaipur public beta"></a>
  <a href="docs/ACCESSIBILITY.md"><img src="https://img.shields.io/badge/English-हिन्दी-b85534" alt="English and Hindi"></a>
  <a href="docs/DEVELOPMENT.md"><img src="https://img.shields.io/badge/Node.js-24-12594d" alt="Node.js 24"></a>
</p>
<p align="center">
  <b>Check the entrance on your admit card, work out when to leave<br>and keep the plan on your phone when the signal drops.</b>
</p>
<p align="center">
  <a href="https://n3h4a.github.io/ExamRoute/"><b>Open app</b></a> ·
  <a href="https://n3h4a.github.io/ExamRoute/#demo"><b>Try the demo</b></a> ·
  <a href="docs/PLAYBOOK.md"><b>Complete project guide</b></a> ·
  <a href="docs/STUDENT-GUIDE.md">Student guide</a> ·
  <a href="https://n3h4a.github.io/ExamRoute/analytics/">Analytics</a> ·
  <a href="docs/ANALYTICS.md">Measurement guide</a> ·
  <a href="https://n3h4a.github.io/ExamRoute/#feedback">Feedback</a>
</p>

# ExamRoute

<p align="center">
  <a href="https://n3h4a.github.io/ExamRoute/"><img src="docs/assets/directory-desktop.png" width="73%" alt="Jaipur centre search, admit card scanner, metro shortcuts and listing filters"></a>
  <a href="docs/assets/directory-mobile.png"><img src="docs/assets/directory-mobile.png" width="23%" alt="Phone view with centre search and bottom navigation"></a>
</p>

[Directory quality dashboard](https://n3h4a.github.io/ExamRoute/quality/) · [How weekly checks work](docs/DATA.md#weekly-source-monitoring)

[Browse Jaipur centres by area](https://n3h4a.github.io/ExamRoute/venues/) · [Check exam instructions](https://n3h4a.github.io/ExamRoute/exams/) · [Sitapura example](https://n3h4a.github.io/ExamRoute/venues/ion-digital-zone-idz-sitapura-2/)

<p align="center">
  <a href="https://n3h4a.github.io/ExamRoute/demo/"><img src="demo/quick-demo.gif" width="800" alt="A 30-minute delay changes arrival from 08:40 to 09:10. Leaving earlier restores the buffer."></a>
  <br>
  <b><a href="https://n3h4a.github.io/ExamRoute/demo/">▶ Watch the full desktop and phone tour · 1:52</a></b>
  <br><sub>Search → admit card → timing → metro → offline journey → return and expenses</sub>
  <br><sub>English captions · Synthetic data · <a href="demo/demo-video.mp4">MP4</a> · <a href="demo/captions.vtt">Transcript</a></sub>
</p>

**Reporting is at 09:00. The trip takes 45 minutes. Is 07:55 early enough?**

It gives you a 20-minute buffer. A 30-minute pickup delay puts you at the gate at **09:10**. Leaving at **07:25** instead preserves the original buffer. [Change the numbers yourself →](https://n3h4a.github.io/ExamRoute/#demo)

[View the three screens side by side](docs/assets/tour.png) · No account, admit card or saved trip required.

[Problem](#the-problem) · [Features](#from-card-to-gate) · [Architecture](#how-it-works) · [Evidence](#what-we-tested) · [Quick start](#run-locally) · [Repository](#explore-the-repository)

## The problem

A Jaipur exam notice might specify **Gate 2** while a search result points to the same institution at **Gate 1**. A route to the campus can look plausible even when the entrance is wrong. And the time printed most prominently on a card may be the exam start, well after reporting.

ExamRoute separates three decisions. **Which listing matches the notice? Which details disagree? How much time is left to reach the gate?** It shows the evidence for each one and leaves the final choice with the student.

> [!IMPORTANT]
> Your current official notice determines your assignment. The directory includes historical venues and college listings. Verify the entrance, reporting time and exam rules before travelling.

## From card to gate

**Leaving your phone behind?** Open **My trips → Exam-week pack** and select the exams you need. [Print a page for each trip](docs/STUDENT-GUIDE.md#print-an-exam-week-pack) with the address, IST schedule, checklist and space for gate or pickup notes. The preview works offline in English and Hindi.

| 01 · Compare the address | 02 · Test your timing | 03 · Show the driver |
| :---: | :---: | :---: |
| [![Gate comparison](docs/assets/compare.png)](docs/assets/compare.png) | [![Planner showing a late arrival](docs/assets/planner.png)](docs/assets/planner.png) | [![Bilingual destination card](docs/assets/driver.png)](docs/assets/driver.png) |
| Spot a gate mismatch | Combine delays | Share the destination without the exam time |

| When | What you can do |
| --- | --- |
| **The card arrives** | [Search Sitapura](https://n3h4a.github.io/ExamRoute/#ion-digital-zone-idz-sitapura-2) or try `41683`. Read a PDF or photo on your device, check suggestions and add an unlisted address privately. |
| **The night before** | Check [16 exam guides](exams.js), compare [11 metro stations](docs/METRO.md), test delays, catch overlapping trips and export a calendar. |
| **On the way** | Reopen the checklist offline, update remaining travel time, display a bilingual driver card and mark arrival. |
| **Heading home** | Plan the return, track rupee expenses, preview a family message and [report a facility](docs/DATA.md) after a visit. |
| **Changing phones** | [Back up and restore](docs/STUDENT-GUIDE.md#moving-to-another-device) with a passphrase and review the import before saving. |

**हिन्दी** · ऐप में ऊपर **हिन्दी** चुनें। यात्रा से पहले **Offline ready** का इंतज़ार करें। [भाषा और पहुँच](docs/ACCESSIBILITY.md)

## How it works

**[Compare metro exits](docs/METRO.md#comparing-exits-offline)** by rail minutes, standard fare and straight-line distance to campus. The offline planner uses dated JMRC timetable examples and a fare cap. Check the onward road route separately.

**[Simulate 4,096 journeys](docs/SIMULATION.md)** in the trip planner. Choose maximum delays for traffic, pickup and finding the gate. Compare three models, see which delays affect the most journeys and try a buffer that covers your chosen share of simulated arrivals. Results depend on your assumptions.

![Local search, OCR and trips stay on the device. A SQLite snapshot supplies the directory. A separate service handles moderated reports.](docs/assets/system.svg)

| Decision | Why it fits | Cost |
| --- | --- | --- |
| Plain JavaScript PWA on GitHub Pages | One link, installable on Android, works after caching | Browser storage can be cleared |
| PDF.js and Tesseract.js | Documents stay on the device | Initial reader download and device CPU |
| SQLite snapshot and deterministic matching | Search still works offline and conflicts can be explained | Directory changes require a release |
| Worker and D1 | Review reports without exposing the moderation queue | Online sign-in and separate deployment |

**[Read the complete project guide →](docs/PLAYBOOK.md)** Features, rejected alternatives, algorithms, data model, API, privacy, failure cases, tests and deployment in one file.

## What we tested

[Compare five venue matching methods](docs/BENCHMARK.md) · [How the on-device ranking model works](docs/READER.md#local-ranking-model)

Try **Admit card → बियानी गर्ल्स कॉलेज** or **JaipurEngineeringCollege**. The reader can recover some Hindi spellings and missing spaces, explain the match and require a manual address check. On 89 synthetic queries the hybrid reader ranked 81 intended listings first, up from 58 with the original rules. It still suggested a listing on 3 of 20 negative examples.

[![59 listings, 20 with additional campus links, 20 locality-only addresses, 10 mapped listings and 3 conflicting PIN pairs](docs/assets/coverage.svg)](docs/COVERAGE.md)

The directory spans **35 area labels**. Ten listings share eight approximate campus points. None identifies an entrance. [See the audit](docs/COVERAGE.md) and [map sources](docs/METRO.md).

| Reproducible check | What it establishes |
| --- | --- |
| [236 generated spelling variants](tests/matching-test.cjs) | The expected name ranks first for these regression cases. Real OCR accuracy remains unknown. |
| [121 ordered station pairs](tests/metro-test.cjs) | Direction and stop calculations across the included line. No live timetable. |
| [22 automated accessibility scans](tests/accessibility-test.cjs) | Eleven interface states in each language. Physical TalkBack testing remains open. |
| [Offline browser flows](tests/browser-test.cjs) | Saved trips, recovery, sharing and timing at phone and desktop widths. |
| [Service tests](service/test.mjs) | Permissions, moderation, isolation and aggregate reporting against a test database. |

**Public beta** · Adults can [join the reader study](https://n3h4a.github.io/ExamRoute/#study) with a cropped venue block. Share only the score code. [Protocol and limitations](docs/STUDY.md) · [Feedback and launch plan](docs/LAUNCH.md)

## Run locally

Use Node.js 24. The basic preview needs no API key or dependency installation.

```sh
git clone https://github.com/n3h4a/ExamRoute.git
cd ExamRoute
node scripts/serve.cjs
```

Open [the local demo](http://127.0.0.1:4173/ExamRoute/#demo). The preview links to live community services. Keep synthetic submissions in the test suites.

<details>
<summary><b>Run the checks and regenerate the walkthrough</b></summary>

Install Chrome, then run these from the repository root.

```sh
npm ci --ignore-scripts
npm run check
npm run test:browser
node scripts/tour.cjs
```

[Developer setup, data updates and release checks](docs/DEVELOPMENT.md)

</details>

## Explore the repository

| Start here | What you will find |
| --- | --- |
| [Project guide](docs/PLAYBOOK.md) · [Documentation index](docs/README.md) | Complete explanation and focused walkthroughs |
| [UI](index.html) · [Search](app.js) · [Planner](planner.js) | Browser entry points and user flows |
| [Data](data/) · [Service](service/) | Directory generation, schema, reports and owner dashboard |
| [Tests](tests/) · [Scripts](scripts/) · [CI](.github/workflows/release.yml) | Regression cases, tools and release gates |
| [Privacy](PRIVACY.md) · [Contributing](CONTRIBUTING.md) · [Roadmap](docs/ROADMAP.md) | Data boundaries, corrections and outstanding work |

Built by [Neha](https://github.com/n3h4a) in Jaipur. Independent student project. No affiliation with an exam authority.
