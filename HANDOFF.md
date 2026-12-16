# Handoff – SB Agenda Tracker (as of 2026-12-16)

Branch `main`, in step with `origin/main` (GitHub: SoraOu/sb-agenda-tracker). Last commit `77f245c`.
Static HTML/JS app on Supabase. See `README.md` for the file list and setup.

## What this session shipped

| Commit | Change |
|---|---|
| `ac5791c` | Top-bar search and notification bell; Needs attention as clickable **Overdue N / Due soon N** cards (Dashboard, Legislative, Correspondence, Barangay); Settings tabs **General / Roles / Customization**; sidebar System = Settings + Audit Trail only; footer under Sign out removed; "Correspondence & Communication" renamed **Correspondence** |
| `234277c` | Search and bell on **every** page; alert rules moved to `rules.js`, search/bell to `notify.js`; the old search box under Pipeline by stage removed |
| `807390f` | On register pages the top search also **filters the register list** (chip "Search: words ✕"); dropdown shows only other registers; Enter keeps the filtered list |
| `77f245c` | Muted text (`--mut`) 20% darker toward the main text colour in every theme; table zeros less faded |

## How the pieces fit

- **`rules.js`** → `window.SBR`: status tree, document types, clocks and alerts. `app.js` unpacks it under the same names (`const {…}=window.SBR`), so app code is unchanged. Change alert rules here only.
  - **Due soon** = `al(r)==AL.warn && alw(r)>=24` (Approaching Deadline and reaching 31 days within 7 days). `alw` = days since approval for post-approval records, else the larger of days in pipeline and days since last meeting.
- **`notify.js`** → `window.SBN`, plus globals `gs`, `goRec`, `nbRead`.
  - Pages with `app.js` call `SBN.use(getRecords, openRecord, {here, typed})`; `here`/`typed` are passed only on pages with the register list (`#tb`).
  - Other pages (Audit, Resolutions, Ordinances, Settings, Roles, Sessions) load `measures` themselves after sign-in and open records via `<register>.html?open=<id>`.
  - Bell "read" state: localStorage `sbseen`, keyed `id:o` / `id:t`.
- **`shell.js`** draws the top bar (search `#gq`, results `#gsr`, bell `#nbw/#nb/#nbc/#nbp`) and the sidebar; `gsKey` handles Escape/Enter.
- **Links**: `?open=<id>` opens a record, `?gq=<words>` runs the search (`deepLink()` in `app.js`).
- **Settings**: `system.js` `G.tab(k)`; `settings.html#roles` / `#customization` open a tab. `roles.html` still works by address. `openTP()` in `theme.js` redirects to `settings.html#customization` when the page has no drawer.
- **Script order** on every page: `config.js, theme.js, shell.js, …page scripts…, rules.js, notify.js` (register pages: `rules.js, notify.js, app.js`).
- CSS for all of this is the tail of `styles.css` (`.gsw .gsr .gso .gsh .gsn`, `.nb* `, `.nag .nat .nal`, `.stabs .stp2`). Classes `nat-o/nat-t` and `nb-o/nb-t` avoid the global `.t` class.

## User's standing preferences

- Change **only** what is asked; don't touch the register designs (Legislative, Correspondence, Barangay, Signed Resolutions, Municipal Ordinances).
- No Sessions & Agenda in the sidebar (page still exists).
- Show a clickable mockup first when asked for design changes (Design canvas artifact `7be31235-c7ba-4d64-bc74-8a5288eb0037`, boards `Main.dc.html`, `Changes.dc.html`).
- Commit and push only when asked; commit messages end with the Co-Authored-By line.
- Replies in terse "caveman" style.

## Not verified yet

- Everything was tested with **sample records** (local mode and a fake signed-in Supabase client), not the real database. Ask the user whether the bell count, Due soon list and register filtering look right with live data.
- The darker muted text was not checked in a browser.

## Testing method used

Headless Chrome driven over the DevTools protocol (Node's built-in WebSocket), against a copy of the site served on `localhost:8765` with `config.js` pointing at a stub Supabase client (`stub.js`: fake session, `measures` read from localStorage `stubD`). The `--screenshot` CLI crashes here because `app.js` calls `alert()` in local mode, so use CDP with dialog auto-accept. The scripts lived in the session scratchpad and may be gone; rebuild if needed.

## Loose ends

- The old `*.patch` files and `reference-designs/` in the repo root predate this work; leave them unless the user asks.
- This file (`HANDOFF.md`) is not committed.
