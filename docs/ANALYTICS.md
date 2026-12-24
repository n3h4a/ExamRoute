[ExamRoute](../README.md) / [Open analytics](https://n3h4a.github.io/ExamRoute/analytics/)

# Reading the dashboard

| Question | Evidence | Limit |
| --- | --- | --- |
| Which matcher finds the correct venue? | Compare five methods on the same benchmark. | Test cases cannot establish how often real candidates reach the right gate. |
| How reliable is the directory? | Check the [source audit](https://n3h4a.github.io/ExamRoute/quality/) and review dates. | Facility rules may change between exam sessions. |
| How did people discover ExamRoute? | Respondents choose a channel in public feedback. | People who never respond are missing. |
| Did they arrive on time? | Count on-time answers among those who answered the arrival question. | Arrival is self-reported. ExamRoute cannot establish what caused it. |
| Would they pay? | Compare yes, maybe and no among price answers. | Interest is different from a purchase. |

## Explore daily activity

1. Open **Daily activity** and choose **Try sample data** to explore a synthetic example. Keep this label visible in demos.
2. For actual activity, export a daily CSV from the [owner dashboard](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/dashboard) and choose it in **Owner CSV**. Keep the download private. The analytics page processes it in memory.
3. Choose an event and a 7, 30 or 90 day window. Expand **Daily values** to check individual dates. **Clear data** removes the chart and values from the page.

The file needs consecutive dates in ascending order, up to 90 days. Keep the exported header unchanged.

```csv
Date (IST),Directory loads,Centre views,Direction clicks,Trip saves,Reports received
2026-01-01,12,7,3,2,1
```

The example row is fictional. Opt-in activity counts include repeat actions. A person can save two trips, and a facility report can include several answers. Dividing these columns cannot tell you what percentage of visitors completed a trip.

The last date in the file anchors the chart and may cover a partial day. A 30-day comparison needs 60 days of data. A previous total of zero has no defined percentage change.

## Reproduce the public numbers

Run `npm run benchmark` to check the committed matching results. Run `node scripts/feedback.cjs` to count public feedback. Each release from main reads open and closed issues and counts the earliest valid response per GitHub account. It publishes aggregate counts and a timestamp. Skipped answers and missing discovery channels are excluded from the relevant percentages.

A failed GitHub read leaves feedback unavailable. A successful read with no qualifying responses gives zero. The public snapshot changes on publication, so a fresh local count can differ. Local builds start with feedback unavailable.
