# Frontend Lab Workbench

## Direction
The workbench uses a warm paper canvas, deep forest ink, and a lime signal accent.
The custom orbital instrument is original SVG artwork, visible immediately with
no curtain or blocking intro. Its subtle core motion respects reduced motion.

## Foundations
Shared semantic colors live in `src/workbench.css` and the base tokens in
`src/style.css`. Use `--lab-ink`, `--lab-canvas`, `--lab-surface`,
`--lab-muted`, `--lab-border`, and `--lab-accent` for application UI.
Use `--signal` for the high-contrast highlight and semantic status colors for
errors and success. Typography uses the system sans stack; instrument labels
use `--font-mono`. Prefer rem, clamp, and flexible grids.

## Navigation and interaction
Desktop navigation sits in the header; narrower screens use the menu.
Search opens with the header button or Ctrl/Cmd+K and searches local workspace
records. Native dialogs contain focus and support Escape. Forms show inline
errors and destructive actions require confirmation. Sound is opt-in.

## Data
SQLite remains authoritative. Browser storage is a cache and migration source.
Revision conflicts preserve unsaved changes and offer a JSON download.
The application is a local single-user workspace, not a hosted multi-user service.
