# Repository Guidelines

## Project Structure & Module Organization
- Root contains a minimal static app:
  - `index.html`: UI markup and external QR library include.
  - `app.js`: App logic (state, validation, QR generation, actions).
  - `styles.css`: Theme tokens and layout/styles.
- No build step or package manager; assets are loaded directly from the filesystem/CDN.

## Build, Test, and Development Commands
- Serve locally (recommended for clipboard/print features):
  - Python: `python3 -m http.server 8000` → open `http://localhost:8000/`.
  - macOS quick open without server: `open index.html` (some APIs may be limited).
- Print preview is triggered via the in‑app Print button; downloads save as `wifi_qr_<SSID>.png`.

## Coding Style & Naming Conventions
- JavaScript: 2‑space indent, semicolons, `camelCase` variables/functions, small pure helpers first (e.g., `escapeWiFi`, `buildWiFiString`).
- HTML: semantic tags, lowercase attributes, classes in `kebab-case` (e.g., `qr-panel`, `error`).
- CSS: variables under `:root`, names in `--kebab-case`; prefer utility classes kept minimal.
- Keep modules framework‑free and event‑driven; avoid adding dependencies.

## Testing Guidelines
- Manual cross‑browser check: Chrome, Firefox, Safari (desktop + mobile).
- Validate flows: generate → modal appears → download → print → close; toggle security modes (WPA/WEP/Open).
- String correctness: confirm output matches `WIFI:T:<auth>;S:<ssid>;P:<password>;;` and escapes special chars.
- Accessibility: focus order, button labels, `aria-live` updates on QR render; modal traps focus and closes on overlay click.

## Commit & Pull Request Guidelines
- Commits: concise imperative subject (≤72 chars) + brief body when useful.
  - Example: `fix(validation): show hint for short WEP keys`.
- PRs must include:
  - Purpose and before/after summary.
  - Screenshots or a short GIF of the UI.
  - Browser checklist and tested cases.
  - Notes on any UI/behavior changes.

## Security & Configuration Tips
- The QR library is loaded from a CDN; prefer running via a local server for clipboard APIs.
- Never inject user content via `innerHTML`; use `textContent`. Maintain escaping in `escapeWiFi` for SSID/password.

## Architecture Overview
- Vanilla JS, event‑driven UI bound on `DOMContentLoaded`.
- LocalStorage preserves form state and theme; no backend.
