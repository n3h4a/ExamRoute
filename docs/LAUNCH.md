# Jaipur public beta

## Phase 1 · Public discovery

Use the [area directory](https://n3h4a.github.io/ExamRoute/venues/) for general enquiries, the [exam guide](https://n3h4a.github.io/ExamRoute/exams/) for exam-specific reminders and a venue page for specific location questions. Share only where permitted. A WhatsApp link opens a draft. No messages are sent automatically.

The [generator](../scripts/discovery.cjs) builds venue URLs from stable public IDs. Each page links to the source and opens the matching app listing. Locality-only pages remain available with a noindex directive. The [sitemap](https://n3h4a.github.io/ExamRoute/sitemap.xml) includes detailed listings and the main entry points. Search engine discovery and ranking are separate from deployment.

When reviewing feedback, report source counts only for volunteered answers. The difference between total responses and those with a source is the skipped count. These are self-reported channels among respondents. They cannot establish traffic volume, unique users or conversion rates.

[Try the demo](https://n3h4a.github.io/ExamRoute/#demo) · [Leave feedback](https://n3h4a.github.io/ExamRoute/#feedback) · [Reader study](STUDY.md)

## Online invitation

> Jaipur exam coming up? If reporting is at 9 and the journey takes 45 minutes, what happens when traffic adds another 30? [Try the delay simulator](https://n3h4a.github.io/ExamRoute/#demo). You can check a venue, plan your departure and keep the checklist offline in English or Hindi. Free, no sign-in for planning. Always confirm your gate and address with your official notice.

> जयपुर में परीक्षा है? रिपोर्टिंग सुबह 9 बजे है और रास्ते में 45 मिनट लगते हैं। अगर 30 मिनट की और देरी हो जाए तो कब निकलें? [डेमो आज़माएँ](https://n3h4a.github.io/ExamRoute/#demo)। हिंदी और अंग्रेज़ी में मुफ़्त योजना बनाएँ। सही पता और गेट अपने प्रवेश पत्र से मिलाएँ।

For a first online trial, share the invitation in a Jaipur student group that permits project posts. Ask adults to try the sample delay before using a real plan. No admit cards, screenshots or personal information in replies. No paid ads.

## Weekly review

1. Use the owner dashboard for opt-in daily loads, public venue views, direction clicks and saves. These are events. Repeat clicks and offline use prevent reliable user or conversion estimates.
2. Run `node scripts/feedback.cjs` with internet access. It reads open and closed public issues, counts the first valid ERL1 response per GitHub account and prints totals only. Review excluded counts. Edited issues can change results. Replace the body with “withdrawn” to opt out of future reports.
3. Report on-time / (on-time + late) for volunteered arrivals. Exclude skips, show the denominator and leave the rate undefined at zero. The label uses a manually marked arrival and saved reporting deadline. It cannot prove attendance, admission or that ExamRoute caused an outcome.
4. For the hypothetical ₹29 PDF add-on, report yes, maybe and no separately. Exclude skips. This tests stated interest only. No checkout, purchase commitments or revenue.
5. Rank difficulties excluding “none”. Reproduce the top issue in both languages, add a regression test and compare new reports after release. Public GitHub participation skews the sample. Avoid population claims.

The launch fixes one observed navigation problem. An empty search now lets students add a missing centre directly. Whether this is the biggest obstacle awaits feedback.
