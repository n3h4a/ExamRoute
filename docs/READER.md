# Admit card reader

## Local ranking model

Open **Admit card** and type **बियानी गर्ल्स कॉलेज** or **JaipurEngineeringCollege**. Expand **Why this suggestion?** to see what supported a recovered name. Review against the official address before selecting a trip. Matching happens locally, including when the app is cached offline.

The [production reader](../retrieval.js) starts with the original rules below. It drops partial results supported only by generic institution terms. When no candidates remain, it tries a compact name model. All partial and recovered suggestions require manual confirmation. The [ER1 study](STUDY.md) continues to measure the original rules and cannot validate this update.

The model indexes names using a small Hindi dictionary, BM25 word scoring (k1 1.2, b 0.75) and character trigram TF-IDF with cosine similarity. Training uses full-batch logistic regression with L2 regularisation. Each generated query contributes a positive catalogue match and the five closest other names by cosine. The features are an intercept, cosine, scaled BM25, matched word fraction, trigram overlap in each direction and exact equality after joining letters. Seven [coefficients](../venue-model.js) ship with the app. The model sees no student files.

Only a nonnegative model margin, cosine and both overlap fractions of at least 0.55, plus either an exact joined name or two shared trigrams seen in at most three names, qualify for recovery. If the top candidate fails, the fallback returns nothing. The original text goes through gate, PIN, phase and locality checks. The model cannot clear a detected conflict. Translations are limited to supported terms, and missing spaces can still hide a number or a locality.

Run `npm run train` to rebuild weights and the [benchmark](BENCHMARK.md), then `npm run benchmark` to reproduce and compare both files. The controls influenced development, including the generic-term rule. These are regression checks, with venue-disjoint training labels and synthetic test queries. Collect fresh consented samples under a new study version before estimating field performance. No displayed percentage estimates confidence.

Choose **Find my centre from an admit card** and try the built-in example. For a real trip, select a PDF with the venue on page one or a JPEG or PNG crop of the venue block. Files must be 10 MB or smaller. The reader works best with English labels such as “Venue” followed by a colon. Select Hindi before choosing an image to add Hindi recognition. Hindi search depends on the directory’s existing locality and institution aliases.

## What happens on the device

1. The browser reads embedded PDF text first. For images and sparse PDF pages it draws a canvas up to 2,100 pixels on the longest edge and runs Tesseract in a worker.
2. The reader looks for a labelled centre block or a short crop with a recognisable name. Check every character before using a suggestion. A scan can accidentally include personal details. Keep the crop small.
3. The matcher gives uncommon terms more weight using log₂(1 + directory size / term frequency). Name matches count double. A single edit or adjacent swap in a word of five or more letters gets partial credit. The resulting rank is a search heuristic, never a probability.
4. Full names in order get extra weight. One missing letter in a five-letter word is allowed when the other words of a multiword name match. Recognised locality, gate, phase, PIN, sector or SP plot conflicts block the corresponding trip button. Multiple recognised values for a field also block it. Close rankings, conflicting PIN sources and unknown identifiers require an extra address check. These checks can miss unfamiliar formats or mistake nearby landmarks for the venue area. Use your current official notice.
5. A single labelled numeric exam date in day/month/year order and reporting time can prefill a new trip. Review the time in IST. Changing the address clears this suggestion. Existing saved trips keep their times. Follow the exam authority’s latest instructions.

The app downloads reader code and language models from the same site on demand. The service worker caches those assets when storage permits. First use requires internet. The app never posts the file or extracted text, and clears the reader fields on close. A saved trip can retain the chosen directory entry and time on the device. Use manual entry for password-protected PDFs, unsupported layouts, uncertain results or missing centres.

## Reproduce the checks

Run `node tests/matching-test.cjs`. All 59 exact names and 59 name-and-address pairs ranked first. All 236 generated single-error queries also ranked first (59 each of swaps, deletions, duplications and substitutions). These deterministic regression cases were used during development. They cannot establish accuracy on unseen names, real cards or OCR output.

For Chrome integration tests with Node 24, install `playwright-core` and `pdf-lib` locally with `npm install --no-save --package-lock=false playwright-core pdf-lib`, then run `node tests/reader-test.cjs`. The test generates fixtures in memory. No student documents are required.

## Bundled reader dependencies

The vendor directory contains browser distributions from pdfjs-dist 6.5.438 (legacy build), tesseract.js 7.0.0, tesseract.js-core 7.0.0 (LSTM only), and English and Hindi 4.0.0_best_int trained data distributed by @tesseract.js-data/eng and @tesseract.js-data/hin 1.0.0. See the bundled Apache 2.0 licenses and notices. Keep the service worker asset list and cache version in sync when updating them.
