# Jaipur reader study · ER1

ER1 uses the original matcher. The main app now has an additional trained retrieval stage. Keep ER1 responses separate from any future study of [the new reader](READER.md#local-ranking-model).

**Field results at launch — 0 accepted volunteer trials.** Accuracy is unknown. A synthetic image read correctly in the offline Chrome smoke test. That fixture is excluded from field results.

## Volunteer online

[Open the bilingual study](https://n3h4a.github.io/ExamRoute/#study) or choose Volunteer in the reader. Adults with permission to use a past Jaipur notice can take part once. Use a fresh screenshot cropped to just the printed venue block. Exclude personal information, identifiers, barcodes and QR codes. Never attach the file or paste its contents into an issue.

Select the actual campus from the notice before scanning. Choose missing only if sure it is absent. Transcribe the crop exactly, including labels. Enable Hindi for mixed text. Run once and include failures. You can withdraw locally by unchecking consent. The optional GitHub link opens a draft with just the result code. Posting makes your username and code public. To withdraw a posted result before analysis, replace the issue body with “withdrawn”. Public copies may remain.

## Evaluation protocol

Freeze ER1 recognition, directory and ranking for the first 30 eligible distinct GitHub accounts. This is a convenience pilot. Use only first attempts with previously unseen notices. Exclude development examples, retries, withdrawn entries and malformed submissions. Record exclusions by reason. Never collect original notices. Change the version before tuning and recruit fresh samples for any retest.

Review issues titled “Reader study” in chronological order. Use the first eligible code per account. Keep only one code per line in an ignored local file. Identical codes from different volunteers are valid. Run `Get-Content .local/scores.txt | node scripts/study.cjs` in PowerShell.

| Position | Meaning |
| --- | --- |
| ER1 | Frozen pilot version |
| E / H | English or English plus Hindi OCR |
| I / O | Campus in directory or outside it |
| S / D / F | Exact OCR after NFC and whitespace normalization, different, or scan failure including timeout |
| Typed then scanned | T first, L lower in top four, W other suggestion, C first result has a conflict, N no suggestion, F scan failure |

Report counts and denominators separately by mode and coverage. For listed campuses divide T by all attempts and compare typed T against scanned T. Use paired counts to show losses such as TN. A conflicting first result takes precedence over lower ranks. For missing campuses report N and unexpected suggestions separately. Retain failures in denominators. Publish exclusions, scan failures and OCR differences alongside successes.

Labels and transcription are self-reported. Duplicate notices across accounts, intentional misreporting and selection bias cannot be ruled out. Score codes cannot establish which characters failed or confirm a gate, journey or assignment. No estimates for physical Android or assistive technology usability follow from this pilot.
