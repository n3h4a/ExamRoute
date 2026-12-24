[ExamRoute](../README.md) / [Project guide](PLAYBOOK.md)

# How much buffer should I leave?

Choose **Plan trip**, enter a future reporting time and travel duration, then choose **Try a 45 min delay → Simulate 4,096 journeys**. Use the three sliders to set maximum additional minutes for traffic, pickup and finding the gate. The original calculator above the simulation shows all three maxima happening together.

The simulator asks how often a chosen buffer would be exceeded under your assumptions. There is no live traffic feed, historical calibration or GPS input. Real delays can exceed these limits. Include the usual walk to the gate in travel time and check the current notice for any earlier deadline.

## Worked example

Reporting at 09:00 IST, 45 minutes of travel and a 20-minute buffer give a planned departure of 07:55. With maximum delays of 20, 15 and 10 minutes, the worst case within those limits reaches the gate at 09:25. Run the example before the planned departure.

| Model | Late at 07:55 departure | Median extra minutes | Buffer covering 95% of runs | Leave by IST |
| --- | ---: | ---: | ---: | ---: |
| Mostly short | 911 / 4,096 | 15 | 26 min | 07:49 |
| Evenly spread | 2,540 / 4,096 | 23 | 36 min | 07:39 |
| Rise together | 2,272 / 4,096 | 23 | 43 min | 07:32 |

The last two models have similar typical delays. When delays rise together, the upper end gets worse because severe traffic always coincides with a long pickup and a long gate search. This can raise the 95th percentile even when fewer journeys cross the original 20-minute threshold.

## Implementation

[The simulator](../risk.js) runs on the device. It starts with the same pseudorandom seed for each comparison. For a slider limit L and uniform draw U in [0, 1), the mostly short model uses L × (1 − √(1 − U)), a triangular distribution with its mode at zero. The uniform model uses L × U independently for each factor. The linked stress test uses the same U across all three factors.

Sum the sampled delays, round up once and count the resulting minutes in 301 bins. A run arriving exactly at reporting counts as on time. If planned departure has passed, use the whole minutes of slack left when leaving now. A negative slack means every run misses reporting.

The first cumulative bin covering the chosen 80%, 90%, 95% or 99% is the smallest whole-minute buffer meeting that simulated target. Subtract it and the travel estimate from reporting in IST. Applying the suggestion only increases the draft buffer. A past target or overlap with another planned exam blocks applying it. Save explicitly to keep a change. Reopening resets the assumptions.

For sensitivity, reuse each late draw and remove one factor at a time. Count how many journeys become on time. In the mostly short example, removing traffic recovers 886 late journeys, pickup 730 and gate delay 545. One run may be rescued by more than one change. These counts cannot be added or interpreted as causal effects.

## Reproduce the checks

Run `node tests/risk-test.cjs` for deterministic results, analytic single-factor checks, input bounds and minimum buffer tests. Run `node tests/risk-browser.cjs` with Chrome installed for the offline 320 px workflow, midnight rollover, overlap and past-departure checks. The [Hindi](../tests/hindi-test.cjs) and [accessibility](../tests/accessibility-test.cjs) suites also exercise the expanded panel.
