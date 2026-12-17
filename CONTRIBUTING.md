[ExamRoute](README.md) / Contributing

# Help improve ExamRoute

## Correct a venue

Open the listing and choose **Flag address (public GitHub issue)**. Include a public link to the current authority notice or campus page, the publication date, the relevant programme or shift, and the field that appears wrong. If sources disagree, share both.

A useful report might say “The campus page and exam circular list different PINs for this plot. Please flag the mismatch.” Never publish a candidate's admit card, roll number or phone number.

## Report a facility

Choose **Report a facility** on the venue card. Sign in, select the facility, choose what you observed and give the date. Use a first-hand visit within 90 days. A moderator reviews submissions before publication. [How reports are displayed](docs/DATA.md)

## Propose a code change

1. Read the [developer handbook](docs/DEVELOPMENT.md) and reproduce the problem locally.
2. Work on a focused branch. Keep public directory behaviour independent of sign-in.
3. Add a regression test. For visible changes, check both phone and desktop widths plus an offline reload.
4. Open a pull request with the problem, change, test results and any remaining uncertainty. Use synthetic data in screenshots.

Keep private databases, backups, environment files and credentials out of commits. Review generated directory changes carefully. Never render raw user input as HTML.

For a security concern, avoid posting sensitive details in a public issue. Use GitHub private vulnerability reporting if available, or ask the maintainer for a private channel before sharing details.
