# Frontend Lab design system

## Tokens
The semantic tokens live in `src/style.css` under `:root`. Use `--lab-ink`,
`--lab-canvas`, `--lab-surface`, `--lab-muted`, `--lab-border`, and
`--lab-accent` for normal UI. Use `--lab-danger`, `--lab-warning-*` and
`--lab-success-*` for status, not arbitrary colors. Spacing and corner radii
use the `--space-*` and `--radius-*` scales. The custom SVG prism has its own
illustrative palette in `LabReveal.jsx`.

## Layout and type
Prefer rem, percentages, grid fractions and clamp() over fixed pixel widths.
The sidebar becomes a mobile menu at 47.5rem; grids reflow to fit available
space. Test narrow phones, tablets, desktop and 200% zoom. Keep text readable
and allow wrapping. Use CSS pixels for fine borders and SVG coordinates.

## Interaction
Use the shared form and confirmation dialogs in `WorkspaceUI.jsx`. Native
dialog supplies modal focus containment; dialogs have names, restore focus
and support Escape. Forms show inline errors associated with their fields.
Filter buttons expose their pressed state. Provide a visible focus ring and
skip link. Destructive actions require a confirmation.

## Motion and sound
The original SVG prism is visible immediately and responds gently to pointer movement. Respect
prefers-reduced-motion. Sound is off on every fresh load; only an explicit
user gesture enables it. The sound toggle plays a quiet cue when enabled, with a
volume control. No autoplay or external audio files.

## Data
SQLite is authoritative; localStorage is a cache and a one-time migration
source. Revision conflicts preserve the unsaved view and offer a JSON
download before reloading. This is a local, single-user app, not a hosted
multi-user service.
