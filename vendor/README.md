# On-device reader assets

[Reader implementation](../reader.js) · [Privacy and limitations](../docs/READER.md)

PDF.js extracts text and renders pages. Tesseract.js uses the worker, WebAssembly core and English or Hindi language files. The service worker downloads these assets on demand. Preserve the accompanying licence notices.

Update locked dependencies and their matching vendored files together. The [release packager](../scripts/package.cjs) compares all eight runtime files byte for byte and checks the optional download budget.
