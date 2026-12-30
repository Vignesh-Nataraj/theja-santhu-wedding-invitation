# Installation and setup

## Requirements

- Node.js 22.13 or newer, with npm
- Git, if you want to clone or contribute to the repository

The app uses Node's built-in SQLite support. No separate database installation
or third-party npm packages are required.

## Run locally

1. Clone the repository and enter its folder.
2. Install the project and create a local environment file.

On macOS or Linux

```sh
npm ci
cp .env.example .env
npm start
```

On Windows PowerShell

```powershell
npm ci
Copy-Item .env.example .env
npm start
```

3. Open http://localhost:3000 in your browser. Press the puppy invitation
   button to play the opening animation.
4. Press Ctrl+C in the terminal to stop the server.

For development, use `npm run dev` to restart the server when server files
change. Refresh the browser after editing page content or photos. Set `PORT`
in `.env` if port 3000 is already in use.

## Personalize

- Add photos to `public/photos/` using the descriptive filenames in
  [the photo guide](public/photos/README.md). The website detects them automatically.
- Edit `public/config.js` to set names, introductions, family details, story
  text, event details and the wedding venue.
- Set `wedding.dateTime` to an ISO 8601 timestamp with a time-zone offset.
  This drives the countdown. Optional `dateLabel` and `timeLabel` control
  the displayed wording.
- Set `wedding.mapsQuery` and each event's `mapsQuery` to a venue name or
  address. If omitted, the venue text is used.
- To enable music, place an audio file you have permission to use under
  `public/assets/` and set `music` to its path in `config.js`. It never
  autoplays.
- Set `rsvpEnabled` to `false` to close responses. Restart the server after
  changing the configuration in production.

## RSVP data

The default database is `data/rsvps.sqlite`. It is created on first startup
and ignored by Git. To export responses on the server

```sh
npm run --silent export:rsvps > rsvps.csv
```

For remote exports, set a long random `RSVP_ADMIN_TOKEN` in the server
environment. Request `GET /api/admin/rsvps.csv` with
`Authorization: Bearer <token>` over HTTPS. The endpoint is disabled without
a token. Keep the token, database and CSV exports private.

## Deploy

Use a Node.js host with a persistent writable disk. Set the start command to
`npm start`, configure the host's `PORT`, set `RSVP_DATABASE_PATH` to a file
on the persistent volume, and set `PUBLIC_ORIGIN` to the site's HTTPS origin.
Set `RSVP_ADMIN_TOKEN` if remote export is needed. Use a single app instance
with SQLite. Ephemeral serverless filesystems will lose responses.

## Verify

```sh
npm run check
npm test
```

GitHub Actions runs these checks on pushes and pull requests.
