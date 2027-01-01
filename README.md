# React Frontend Lab

A responsive, local-first workspace built with React, React Router, Tailwind CSS and Vite. The lab brings practical frontend features into one consistent interface rather than embedding separate websites.

## Features

- **Overview:** tool navigation, task progress and recent notes.
- **Weather:** city search, current conditions and a five-day forecast from Open-Meteo. Internet access is required for weather data; no API key is needed.
- **Tasks:** create, edit, complete, filter and delete tasks.
- **Articles:** create, search, edit and read notes on dedicated routes.
- **Events:** schedule and edit sessions, optionally assigning a host from the directory.
- **People:** create and manage a local collaborator directory.

Tasks, articles, events, people and the selected city are stored in the browser's localStorage. Data is specific to the browser and origin, and is not synchronized to GitHub. The visual design includes lightweight CSS 3D layers, subtle transitions, responsive navigation and reduced-motion support.

## Workspace reveal

The overview includes an original, responsive SVG prism and layered platform. A fabric-like cover sweeps away once on the first overview visit after a page load. Use **Replay reveal** to play it again. Mouse movement gently tilts the scene; touch devices retain the static composition. The reveal and decorative movement are disabled for reduced-motion preferences. The interface has no automatic audio and does not require a video download.

The scene lives in `src/LabReveal.jsx` and its motion styles in `src/reveal.css`. Navigation and workspace data remain independent of the animation.

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
git clone --branch develop https://github.com/KhusniddinIskandarov/frontend-lab.git "Frontend Lab"
cd "Frontend Lab"
npm install
npm run dev
```

Open the local URL printed by Vite, normally http://127.0.0.1:5173. No Vercel deployment is required.

## Checks

```bash
npm test
npm run build
npm run preview
```

## Branch workflow

- `main` contains the stable release.
- `develop` collects reviewed changes.
- Create a short-lived `feature/*` branch from `develop`, push it to GitHub, and open a pull request into `develop`.
- Delete the merged feature branch after checking the merge. Keep `main` and `develop`.
