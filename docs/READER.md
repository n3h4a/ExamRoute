# Admit card reader

Choose **Find my centre from an admit card** and try the built-in example. For a real trip, select a PDF with the venue on page one or a JPEG or PNG crop of the venue block. Files must be 10 MB or smaller. The reader works best with English labels such as “Venue” followed by a colon. Select Hindi before choosing an image to add Hindi recognition. Hindi search depends on the directory’s existing locality and institution aliases.

## What happens on the device

1. The browser reads embedded PDF text first. For images and sparse PDF pages it draws a canvas up to 2,100 pixels on the longest edge and runs Tesseract in a worker.
2. The reader looks for a labelled centre block or a short crop with a recognisable name. Check every character before using a suggestion. A scan can accidentally include personal details. Keep the crop small.
3. The matcher gives uncommon terms more weight using log₂(1 + directory size / term frequency). Name matches count double. A single edit or adjacent swap in a word of five or more letters gets partial credit. The resulting rank is a search heuristic, never a probability.
4. Full names in order get extra weight. One missing letter in a five-letter word is allowed when the other words of a multiword name match. Recognised locality, gate, phase, PIN, sector or SP plot conflicts block the corresponding trip button. Multiple recognised values for a field also block it. Close rankings, conflicting PIN sources and unknown identifiers require an extra address check. These checks can miss unfamiliar formats or mistake nearby landmarks for the venue area. Use your current official notice.
5. A single labelled numeric exam date in day/month/year order and reporting time can prefill a new trip. Review the time in IST. Changing the address clears this suggestion. Existing saved trips keep their times. Follow the exam authority’s latest instructions.

The app downloads reader code and language models from the same site on demand. The service worker caches those assets when storage permits. First use requires internet. The app never posts the file or extracted text, and clears the reader fields on close. A saved trip can retain the chosen directory entry and time on the device. Use manual entry for password-protected PDFs, unsupported layouts, uncertain results or missing centres.

## Reproduce the checks

Run `node matching-test.cjs`. All 53 exact names and 53 name-and-address pairs ranked first. The expected listing also ranked first for all 212 generated single-error queries (53 adjacent swaps, 53 deletions, 53 duplicated letters and 53 substitutions). The earlier matcher ranked 49 of the 53 swaps first. These deterministic regression cases were used during development. They cannot establish accuracy on unseen names, real cards or OCR output.

For Chrome integration tests with Node 24, install `playwright-core` and `pdf-lib` locally with `npm install --no-save --package-lock=false playwright-core pdf-lib`, then run `node reader-test.cjs`. The test generates fixtures in memory. No student documents are required.

## Bundled reader dependencies

The vendor directory contains browser distributions from pdfjs-dist 6.5.438 (legacy build), tesseract.js 7.0.0, tesseract.js-core 7.0.0 (LSTM only), and English and Hindi 4.0.0_best_int trained data distributed by @tesseract.js-data/eng and @tesseract.js-data/hin 1.0.0. See the bundled Apache 2.0 licenses and notices. Keep the service worker asset list and cache version in sync when updating them.
