[ExamRoute](README.md) / Privacy

# What happens to your information?

The reporting service assigns a random reference to each request. For slow or failed server responses, its diagnostic log contains the reference, route name, response status and elapsed time. The application excludes form contents and account identities from those entries. The reference changes with every request.

You can search venues, compare an address and plan a trip without signing in.

The [exam-week pack](docs/STUDENT-GUIDE.md#print-an-exam-week-pack) prepares selected trips on your device. It includes their addresses, schedules, checklist progress and any valid return times. Your browser handles printing and PDF saving. Keep files and printouts private. Clearing ExamRoute data does not delete exported copies.

The [analytics page](docs/ANALYTICS.md) publishes totals from voluntary public GitHub feedback. The underlying issues remain public on GitHub. The page reads daily activity CSV files locally in your tab. Clearing the chart leaves the original download on your device.

| Action | Where information goes |
| --- | --- |
| Search and compare | Text is processed in the browser. No admit card upload is needed. |
| Save a trip or centre | Your browser profile keeps bookmarks, private destinations, times and checklist progress. Anyone using that profile may be able to read them. |
| Share or export | A venue link contains its public identifier. A downloaded driver card includes the address. A calendar file includes timing and the trip label. |
| Open a map | Google receives the location query and selected route details. Its own privacy terms apply. |
| Submit a facility report | The reporting site uses ChatGPT sign-in. Its database records a hashed account identifier, venue, facility, observation, dates and review status. A random form receipt links answers from one submission to handle retries. New withdrawals record the day and whether the author or reviewer withdrew the answer. |
| Flag an address on GitHub | Submitting an issue publishes the text and GitHub username. Do not include private details. |

## Your controls

- Use **Privacy & device data** to change optional counting or clear saved trips and bookmarks. This cannot remove exported files, calendar entries, data on other devices or posts made elsewhere.
- Open [My reports](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/mine) to withdraw your pending or approved reports. Withdrawal removes the observation from the next public summary refresh. A nonpublic database record remains.
- Avoid including names, application numbers, IDs, login details or exam documents in labels, screenshots or reports.

## What becomes public?

Approved summaries include the public venue, facility, availability and dates. Account identifiers are excluded. The service uses a site-specific hash for account checks. This is pseudonymisation, not a guarantee of anonymity. A venue and date could still identify a visit to someone familiar with it.

## Demo and feedback

The optional discovery question adds a category you choose to your public feedback draft. Skipping it leaves the field out. No campaign cookie or automatic referrer tracking is used. A venue's WhatsApp link sends its public name and canonical URL to WhatsApp when opened. It excludes private plans, search text and incoming query parameters.

The demo uses a fixed reporting time and adjustable travel estimates. The feedback form creates a draft with a difficulty category, optional price preference and, only if selected after marking arrival, an on-time or late label. The reader study separately offers a score code. Opening either GitHub link sends those draft fields to GitHub in the URL, which may remain in browser history. Posting makes your answers and GitHub username public. Avoid personal details and attachments. Neither form requires activity counting.

## Optional activity counts

Counting is off by default. If enabled, the app can send directory loads, public centre views, direction clicks and public trip saves. The analytics table stores day, action, public centre code where relevant and total count. It does not store search text, private destinations, personal travel times or visitor IDs. Turning counting off stops future events. Previously aggregated totals remain.

GitHub Pages and the reporting host process network requests to deliver their services. Application storage is separate from any infrastructure logs those providers maintain.

[View the architecture](docs/ARCHITECTURE.md) · [Review the analytics client](activity.js)
