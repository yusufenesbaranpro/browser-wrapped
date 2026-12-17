# Browser Wrapped

A privacy-first browser history analyzer that turns a year of browsing into a Spotify Wrapped–style slideshow and a stats dashboard.

Everything runs in your browser: the history file is read and analyzed in a Web Worker, and nothing is uploaded or sent to any server or third-party service.

## Features

- **Slideshow:** total visits, unique sites, top destinations, categories, daily rhythms, a calendar of your year, hidden gems and a year-in-review summary.
- **Swipe and share:** swipe or use the arrow keys between slides, press Esc to jump to the dashboard, and save a story (9:16) or square (1:1) card from the last slide.
- **Dashboard:** activity heatmap, visits by hour and weekday, category breakdown and a full list of tracked sites.
- **Accessible:** keyboard navigation, labelled controls, screen-reader announcements and support for "reduce motion".

## Supported files

The easiest route is to upload the browser's own history database. It is read in the browser with [sql.js](https://sql.js.org) (SQLite compiled to WebAssembly), which is loaded only when you pick a database file.

| Browser | File to upload | Where to find it |
|---|---|---|
| Chrome, Edge, Brave, Opera, Vivaldi | `History` | The **Profile Path** shown on `chrome://version` (or `edge://version`) |
| Firefox | `places.sqlite` | `about:support` → Profile Folder → Open Folder (close Firefox first) |
| Safari (macOS) | `History.db` | `~/Library/Safari` (quit Safari first; your browser may need Full Disk Access) |

Exports work too:

| Browser | How to export | Format |
|---|---|---|
| Chrome, Brave, Opera, Vivaldi | "Export Chrome History" extension, or Google Takeout (`Browser History.json`) | JSON or CSV |
| Microsoft Edge | History (Ctrl+H) → … → Export browsing data | CSV |

For history databases, each visit is counted once. Chrome's subframe visits (embedded ads and widgets) and Firefox's embedded and framed-link visits are left out, so the totals match pages you actually opened.

The text parser accepts:

- **JSON:** a top-level array, or an object holding the array (for example `"Browser History"`). Each entry needs a `url` and a time field such as `time_usec`, `lastVisitTime`, `visitTime`, `visit_date` or `last_visit_time`.
- **CSV / TSV:** a header row with a URL column and a date or time column (comma, semicolon or tab separated). Separate date and time columns are combined.

Timestamps can be Unix seconds, milliseconds or microseconds, Chrome/WebKit microseconds since 1601, Windows FILETIME, or date strings. Entries without a valid date and browser-internal pages (`chrome://`, `about:`, `file://` …) are skipped, and the number skipped is shown on the summary slide. All dates use your local timezone.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and drop in your history file. `npm run dev` and `npm run build` first copy `sql-wasm.wasm` from `node_modules/sql.js` into `public/` (see `scripts/copy-sqljs-wasm.mjs`); the copy is git-ignored.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint with the Next.js rules |
| `npm test` | Unit tests for the parsers, stats and share card (Vitest) |

## Project structure

```
app/                      Page, layout and global styles
components/wrapped/       Slideshow, slides, dashboard and export instructions
components/ui/card.tsx    Card primitives used by the dashboard
hooks/use-history-analyzer.ts   Starts the worker and exposes data / loading / error
workers/history.worker.ts       Web Worker entry point
lib/history-file.ts       Detects SQLite vs. text files and picks the reader
lib/sqlite-history.ts     Reads Chrome/Edge, Firefox and Safari history databases with sql.js
lib/analyzer.ts           Parsing (JSON/CSV, timestamps, URLs) and aggregation
lib/share-image.ts        Draws the 9:16 and 1:1 share cards on a canvas
lib/categories.ts         Domain → category map
lib/stats.ts              Shared date and stat helpers used by the UI
lib/types.ts              Shared types, including the worker message contract
lib/utils.ts              cn() helper for merging Tailwind classes
tests/                    Vitest unit tests
```

To add or change a website category, edit `lib/categories.ts`. Subdomains use their closest listed parent, so `docs.google.com` and `google.com` can belong to different categories.

Built with Next.js, React, Tailwind CSS, Framer Motion and Recharts.
