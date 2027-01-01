# React Frontend Lab

A responsive, local workspace built with React, React Router, Tailwind CSS, Vite and a Node.js/SQLite API. The lab brings practical frontend features into one consistent interface.

## Features

- **Overview:** tool navigation, task progress and recent notes.
- **Weather:** city search, current conditions and a five-day forecast from Open-Meteo through the local API. Internet access is required for weather data; no API key is needed.
- **Tasks:** create, edit, complete, filter and delete tasks.
- **Articles:** create, search, edit and read notes on dedicated routes.
- **Events:** schedule and edit sessions, optionally assigning a host from the directory.
- **People:** create and manage a local collaborator directory.

Tasks, articles, events, people and the selected city are saved to local SQLite through `/api/workspace`. On first connection, valid data from the previous browser localStorage is imported if the database is empty. A browser cache is updated after successful saves. Data is not sent to GitHub. Revision checks protect concurrent edits; a conflict offers a download of unsaved changes before reloading. The visual design includes lightweight CSS 3D layers, subtle transitions, responsive navigation and reduced-motion support.

## Workspace reveal

The overview includes an original, responsive SVG prism and layered platform. A fabric-like cover sweeps away once on the first overview visit after a page load. Use **Replay reveal** to play it again. Mouse movement gently tilts the scene; touch devices retain the static composition. The reveal and decorative movement are disabled for reduced-motion preferences. The interface has no automatic audio and does not require a video download.

The scene lives in `src/LabReveal.jsx` and its motion styles in `src/reveal.css`. Navigation and workspace data remain independent of the animation.

## Run locally

Use Node.js 22.13+ or 24+ (the built-in SQLite module is required). No paid service, API key or Vercel deployment is required. Weather requests need an internet connection from the local server to Open-Meteo.

```bash
git clone --branch develop https://github.com/KhusniddinIskandarov/frontend-lab.git "Frontend Lab"
cd "Frontend Lab"
npm install
npm run dev
```

Open the local URL printed by Vite, normally http://127.0.0.1:5173. No Vercel deployment is required.

The development server starts the local API automatically. The database is created at `.data/frontend-lab.sqlite` and excluded from Git. Back up this file when the server is stopped. Set `LAB_DATABASE` before starting to choose another path. Do not expose the server to the public internet: this local app has no user authentication.

## Checks

```bash
npm test
npm run build
npm run preview
```

The preview server also serves the local API. Opening a standalone HTML file or hosting only `dist/` does not run the database.

## Branch workflow

- `main` contains the stable release.
- `develop` collects reviewed changes.
- Create a short-lived `feature/*` branch from `develop`, push it to GitHub, and open a pull request into `develop`.
- Delete the merged feature branch after checking the merge. Keep `main` and `develop`.

## Design and interaction guide

See [the design system](docs/design-system.md) for tokens, responsive layout, accessible dialogs, and opt-in sound. Articles search title, category and body; Weather offers multiple matching cities with region and country.
