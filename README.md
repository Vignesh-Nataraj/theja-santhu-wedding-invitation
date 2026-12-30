# Theja and Santhu Wedding Invitation

A responsive Sakura wedding storybook with hand-painted puppy animation,
personalizable photo placeholders, a countdown, venue links and SQLite-backed
RSVPs.

## Get started

Follow the [installation guide](INSTALLATION.md) to run or deploy the website.

## Add photos

Copy your photos into [public/photos](public/photos/README.md) using the
descriptive filenames in the photo guide. The site detects them on refresh.
Edit [public/config.js](public/config.js) for names, dates, story text, venues
and other details.

## Project layout

- `public/` — website, artwork, configuration and photo slots
- `server/` — HTTP server, photo discovery and RSVP storage
- `tests/` — automated server tests
- `.github/workflows/` — GitHub Actions checks

Keep `.env`, RSVP databases, exports and private guest information out of Git.
See [INSTALLATION.md](INSTALLATION.md) for secure RSVP export and deployment.
