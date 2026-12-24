[ExamRoute](../README.md) / Student guide

# From your admit card to the exam gate

**Try it without saving a trip.** Open [the interactive demo](https://n3h4a.github.io/ExamRoute/#demo), choose travel time, buffer and a delay, then select **Keep the full buffer** to compare departures. **Reset example** restores the defaults. The demo link always opens a fresh example.

[Open ExamRoute](https://n3h4a.github.io/ExamRoute/) in the browser you plan to use on exam day. You can plan without signing in.

## The night before

1. **Choose your exam** to see the official link and two preparation prompts. A guide doesn't mean ExamRoute has a current list of assigned venues.
2. Search using part of the name, locality or PIN. Try `SKIT`, `कूकस` or `मानसरोवर`. Use **All centres** to clear filters. Hindi support covers selected spellings.
3. **Compare with admit card** checks recognised gate, phase, PIN, sector and SP plot numbers. Enter only the address. Resolve multiple values and missing details against the latest notice before travelling.
4. Choose **Save** to bookmark the venue. **Plan trip** separately saves the reporting time and checklist under **My trips**. Add the walk from your drop-off point to your estimate.

Can't find the venue? Choose **Add your own centre**. Use a distinct label for each visit, such as “North campus, morning paper”. One saved plan per label is kept. A second save replaces its timing.

## Before leaving

In **Jaipur Metro & campuses**, select a mapped destination, boarding station and timetable example. Open **Compare metro exits** to limit the standard train fare. Choosing an option updates the direction, stop list and onward link. For an address-only venue, choose an exit manually. Check current service and allow for waiting and road travel. [Example and source dates](METRO.md#comparing-exits-offline)

- Use the **reporting time** on your instructions. The app uses India time regardless of your phone's time zone.
- Test a delay. A 20-minute buffer minus a 35-minute delay leaves you 15 minutes late. Save again after adjusting the plan.
- **Add to calendar** downloads an event file. Import it and configure reminders yourself. ExamRoute has no background alarm or live traffic feed.
- Finish the checklist. Changing exam guides resets the two exam-specific checks. Checklist edits save immediately, while timing changes need **Save trip on device**.
- Download **Show driver** as a PNG. The request is bilingual and the address stays in its original language. Use **Print / PDF** for a paper copy.

## When connectivity is unreliable

Wait for **Offline ready**. Disconnect briefly and reopen **My trips** before you leave. Online maps are separate, so save any route you need in your maps app. Browser storage can be cleared by the device.

On Android, use Chrome's **Add to Home screen** or **Install app**. On iPhone, use Safari's Share menu and **Add to Home Screen**. If you still see an older version, close all open ExamRoute tabs and reopen online.

## After your visit

Select **Report a facility** on a public venue. Sign in with ChatGPT and report only what you personally observed. To withdraw, open [My reports](https://examroute-jaipur-reports.modestcondor4.chatgpt.site/mine). Reports remain private until approved. A public address correction follows a separate [GitHub process](../CONTRIBUTING.md).

[How to read venue evidence](DATA.md) · [What stays on your device](../PRIVACY.md)
## Print an exam-week pack

1. Save your trips with future reporting times. Open **My trips → Exam-week pack**. No trip is selected by default.
2. Select the trips to include. Pages follow departure order in IST, even when the departure falls on the previous day. Check each address and gate against the latest official notice. The directory may list only a locality.
3. Review the schedule, checklist and any return times. Resolve overlap warnings before you leave. The page includes space to write gate and pickup details by hand.
4. Choose **Print / PDF**. Use A4 portrait and check the browser preview. Hindi printing needs a Devanagari font on the device. If the preview shows boxes or missing text, use a device with Hindi support or switch to English. Choose **Save as PDF** if available or use a trusted printer. Turn off browser headers and footers if you want to omit the page URL.

The pack works after **Offline ready**. Printed copies contain the selected addresses, including private ones. Expenses and recorded journey history stay out. Closing the pack clears your selection. After editing a trip, generate a fresh copy.

Use this as a planning aid. Carry the required official documents and follow the centre's rules on paper and personal items.

## When your exam centre changes

Open **My trips** and select the saved trip. Save any changes to your exam times first. Choose **Change exam centre** and select the new Jaipur listing. Enter a fresh travel estimate including the final walk. Compare both departure times and review any schedule warnings.

Check the address and gate against the latest official notice before choosing **Replace saved centre**. Some listings only identify a locality. If the listing is unclear, close the window to keep your original plan.

The change replaces the destination, including any private address, and clears all checklist ticks. Exam details, buffer, return plan and costs stay saved. Recheck return transport and replace old calendar events, driver cards and messages yourself. Other trips and bookmarks stay unchanged.

This works offline for future trips. A recorded journey must be reset first, which removes its timer and arrival record. If you already have a trip for the new venue and reporting time, open it separately to compare the plans. ExamRoute will not merge them.

## Getting from one exam to the next

Open **My trips → Can I reach my next exam?** Select two consecutive exams, ordered by reporting time in IST. The second exam must still be ahead. The first can be in progress or have finished within the past 24 hours. If its finish is missing, the 24 hours start at reporting.

1. Check **Free to leave**. It starts at the first exam's saved finish, if available. Move it later if the invigilator releases candidates in batches.
2. Enter minutes from release to the second gate, including queues and walking. Count each delay once. Include any detours yourself.
3. Try an extra delay and compare the gate arrival with the second exam's reporting time and saved buffer.

For example, release at 12:00 and reporting at 13:00 leave 60 minutes. With 35 minutes to the gate and a 15-minute buffer, you can absorb another 10 minutes. A 20-minute delay leaves just 5 minutes before reporting.

If release has passed, the calculation starts from the current time. Enter only the travel still needed. The latest exit is the last departure that preserves the entire buffer. Always check the official gate closing time separately.

This offline estimate uses your inputs. It excludes saved return trips and live traffic. Switching pairs or reopening My trips resets the calculation. Saved trips and calendar entries stay unchanged.

## Multiple exams at one centre

Save a trip, then select **Another exam at this centre**. Only the saved travel estimate and buffer carry over. Set the new reporting time, choose the exam and save. Each trip has its own checklist. A card with a different reporting time opens a separate draft.

**My trips** groups upcoming trips, unfinished plans and past reporting times. Enter an expected finish to check for conflicts through the end of the exam. Without it, checks stop at reporting. Allow extra time to leave the building and reach your next departure point.

**Export upcoming trips** creates one calendar file containing venue names, reporting details and a reminder 30 minutes before each departure. Import it and verify reminders in your calendar app. Changes in ExamRoute do not update imported events automatically.
## Moving to another device

1. Open **My trips → Back up or restore**. Enter a unique passphrase with at least 12 characters and download the encrypted file. Keep the passphrase separately. There is no reset service.
2. Select the downloaded file, re-enter the passphrase and choose **Preview restore** to check it opens. On the original device you should see existing trips skipped.
3. Transfer the file privately. On the new device open ExamRoute and preview it again. Check the list before choosing **Restore new items**. The app skips matching trip IDs and matching venue/time pairs, even if checklist progress differs. Compare skipped trips manually.
4. Verify your saved centres, times and checklists before clearing the old device. This is a snapshot. Make another backup after changes.

The file includes manual addresses. The app encrypts the exported file with AES-GCM and derives the key from the passphrase using PBKDF2-SHA256. Local browser storage remains readable by anyone using your browser profile. Card images, reports, sign-in information and consent settings are excluded. Imports support up to 2 MB and 1,000 trips. Files with incompatible venue names or unsupported exam options are rejected.
## Home and navigation

On smaller screens the navigation bar stays at the bottom. On larger screens it sits in the header. **Home** returns to the next trip or centre search. **Search** leaves the saved-only view. Press Enter or choose **View results** to skip to the listings. **Admit card** opens the local reader. **Saved** toggles bookmarked centres. **My trips** includes unfinished and past plans.

The next trip shows your planned departure and reporting times in IST. The progress bar counts completed checklist items. It does not measure your chances of reaching the gate on time.

## Readiness and delay simulation

Open **Simulate 4,096 journeys** below the delay controls. Use your sliders as maximum delays. Change how delays vary and choose the percentage of simulated journeys to cover. **Increase buffer to target** edits only the draft. Save the trip to keep it. The percentage applies to these scenarios only. [Example, assumptions and limits](SIMULATION.md)

Open a trip to review the checklist and four timing checks. Each completed item earns one point. The percentage is rounded. Address warnings stay visible independently of the score. A complete checklist cannot verify the centre or predict arrival.

Use the three sliders to add traffic, pickup and gate delays. With 70 minutes of travel, a 20-minute buffer and 45 minutes of delays, the original departure would put you 25 minutes late. Leaving 45 minutes earlier preserves your 20-minute buffer. If the original departure has passed, the estimate starts from now. All times use IST.

**Move departure earlier** adds all simulated delays to the draft buffer and resets the sliders. Save the trip to keep the new departure. Check for new schedule overlaps and update any previously exported calendar event. During a journey, use the remaining time controls in Exam day view instead.

## Exam day view

Read the timeline from departure to reporting and, if saved, exam finish. Before departure it shows when you would reach the gate **if you leave on schedule**. The separate arrival check estimates what would happen if you left now. After departure time passes, both use the current time until you start the journey.

For example, a 9:00 reporting time with 45 minutes of travel and a 20-minute buffer gives a 7:55 departure and an 8:40 gate arrival. Start at 7:55 and add a 10-minute delay to see the remaining cushion drop to 10 minutes. An expired estimate shows a dash until you update it or confirm arrival.

Use the shortcut below the buffer to jump to the next unchecked task, review your timing, reach the journey controls or open the return plan after arrival. The timeline works after **Offline ready** appears. External directions still require a connection.

Open **Exam day view** from the next trip banner or any timed entry under **My trips**. The countdown uses the device clock and displays the trip in Indian Standard Time. Check your phone clock and verify the gate and time against the latest official instructions.

Enter your estimated **remaining** journey in minutes, including the walk from the drop-off point. Tap **Start journey** when you leave. The countdown resumes after a reload using your device clock. It cannot detect actual movement or traffic. Use **+10 min delay** or enter a fresh estimate and tap **Update remaining time**. Neither changes your saved travel allowance.

Tap **Mark arrived** at the gate. The trip leaves the next departure banner and stays in **My trips**. **Reset journey** clears the timer and recorded arrival. Changing the reporting time also clears them. Journey timestamps stay in this browser and are excluded from encrypted backups.

Checklist updates carry over to your trip. **Show driver** displays the destination without the exam schedule. The view works offline once the app is cached. **Directions** opens Google Maps and sends the destination to Google.
## Report a visit

Open **My trips** after the expected finish time. If no finish was entered, the prompt appears after the reporting day in India. For public directory venues, select **Share what you found**. You can also use **Report a facility** on a listing. The link includes the venue ID only. Custom addresses never get a feedback prompt.

Sign in, confirm the venue and enter the actual visit date. Select available or unavailable for each facility you checked. Leave other fields on Skip. Submit the visit within 90 days. A reviewer considers each answer separately. You can withdraw pending or approved answers in **My reports**.

Counts reflect accounts, not guaranteed facility availability. Contact the organiser if you depend on storage or accessibility arrangements.
## Return, costs and family

Save a trip with a reporting time. Open **My trips → Return, costs & family**, or use the same button in the saved planner or exam day view.

- Enter your departure from the centre in IST and the expected journey length. Include waiting time. The arrival estimate supports overnight journeys. The app checks the outbound schedules of other trips and flags a return before exam finish. Check service times yourself.
- Enter a budget and actual amounts in rupees, including up to two decimal places. Blank budget means no spending limit. Choose **Save return and expenses** to store these details locally and include them in future encrypted backups. Saving the main trip is separate.
- Check only the information you want to share. The preview uses the saved exam schedule and currently entered return and cost values. Only the total is included for expenses. All options start off each time. Choose **Copy message** or, on supported devices, **Open share menu**. Clipboard contents can be visible to other apps. There is no automatic message, live location or background tracking.
- To clear return details, empty both time fields and reset the transport choice. Clear any costs you want removed and save again. Existing exported backups and messages remain unchanged.
