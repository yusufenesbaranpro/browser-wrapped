# Browser Wrapped

A privacy-first browser history analyzer that turns a year of browsing into a Spotify Wrapped–style slideshow and a stats dashboard.

Everything runs in your browser: the history file is read and analyzed in a Web Worker, and nothing is uploaded or sent to any server or third-party service.

## Features

- **Slideshow:** total visits, unique sites, top destinations, categories, daily rhythms, a calendar of your year, hidden gems and a year-in-review summary.
- **Dashboard:** activity heatmap, visits by hour and weekday, category breakdown and a full list of tracked sites.
- **Accessible:** keyboard navigation, labelled controls, screen-reader announcements and support for "reduce motion".

## Supported exports

| Browser | How to export | Format |
|---|---|---|
| Chrome, Brave, Opera, Vivaldi | "Export Chrome History" extension, or Google Takeout (`Browser History.json`) | JSON or CSV |
| Microsoft Edge | History (Ctrl+H) → … → Export browsing data | CSV |
| Firefox | Copy `places.sqlite`, open it in DB Browser for SQLite, run the query below and save the result as CSV | CSV |

```sql
SELECT p.url, v.visit_date FROM moz_historyvisits v JOIN moz_places p ON p.id = v.place_id;
```

The parser accepts:

- **JSON:** a top-level array, or an object holding the array (for example `"Browser History"`). Each entry needs a `url` and a time field such as `time_usec`, `lastVisitTime`, `visitTime`, `visit_date` or `last_visit_time`.
- **CSV / TSV:** a header row with a URL column and a date or time column (comma, semicolon or tab separated). Separate date and time columns are combined.

Timestamps can be Unix seconds, milliseconds or microseconds, Chrome/WebKit microseconds since 1601, Windows FILETIME, or date strings. Entries without a valid date and browser-internal pages (`chrome://`, `about:`, `file://` …) are skipped, and the number skipped is shown on the summary slide. All dates use your local timezone.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and drop in your history export.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint with the Next.js rules |
| `npm test` | Unit tests for the parser and stats (Vitest) |

## Project structure

```
app/                      Page, layout and global styles
components/wrapped/       Slideshow, slides, dashboard and export instructions
components/ui/card.tsx    Card primitives used by the dashboard
hooks/use-history-analyzer.ts   Starts the worker and exposes data / loading / error
workers/history.worker.ts       Web Worker entry point
lib/analyzer.ts           Parsing (JSON/CSV, timestamps, URLs) and aggregation
lib/categories.ts         Domain → category map
lib/stats.ts              Shared date and stat helpers used by the UI
lib/types.ts              Shared types, including the worker message contract
lib/utils.ts              cn() helper for merging Tailwind classes
tests/                    Vitest unit tests
```

To add or change a website category, edit `lib/categories.ts`. Subdomains use their closest listed parent, so `docs.google.com` and `google.com` can belong to different categories.

Built with Next.js, React, Tailwind CSS, Framer Motion and Recharts.
