# NYC Vibe Checker — Design Spec

**Date:** 2026-05-22  
**Status:** Approved

---

## Overview

A single-page fullstack app that lets a user pick a NYC borough and a day of the week, then see what people complained about most on that day in 2023, derived from 25,000 real NYC 311 service requests. The page shows a bar chart of top complaint types and a one-sentence "vibe" headline generated from the data.

---

## Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | React 19 + Vite (already scaffolded in `client/`) |
| Backend  | Node.js + Express, port 3001       |
| Database | SQLite via `better-sqlite3`        |
| Charts   | Recharts                           |

---

## Project Structure

```
nyc-vibe-checker/
├── nyc_311_2023.db               ← copied from Downloads into project root
├── client/
│   ├── vite.config.js            ← add /api proxy → localhost:3001
│   └── src/
│       ├── App.jsx               ← full rewrite: two dropdowns, bar chart, headline
│       └── App.css               ← updated styles
└── server/
    ├── package.json              ← express, better-sqlite3, cors
    ├── index.js                  ← Express setup, CORS, mount routes, listen :3001
    ├── db.js                     ← open DB connection, export singleton
    └── routes/
        └── vibe.js               ← GET /api/vibe — queries + headline
```

---

## API

### `GET /api/vibe?borough=BROOKLYN&day=Friday`

Both params are query strings to avoid URL-encoding issues with `STATEN ISLAND`.

**Query params:**
- `borough` — one of `MANHATTAN`, `BROOKLYN`, `BRONX`, `QUEENS`, `STATEN ISLAND`
- `day` — one of `Monday`, `Tuesday`, `Wednesday`, `Thursday`, `Friday`, `Saturday`, `Sunday`

**Response:**
```json
{
  "borough": "BROOKLYN",
  "day": "Friday",
  "complaints": [
    { "complaint_type": "Noise - Residential", "total": 412 },
    { "complaint_type": "Illegal Parking", "total": 287 }
  ],
  "peakHour": 23,
  "headline": "Brooklyn's Friday vibe: mostly Noise - Residential, peaking around 11pm"
}
```

**SQL Query 1 — Top 8 complaint types:**
```sql
SELECT complaint_type, COUNT(*) as total
FROM service_requests
WHERE borough = ? AND created_day_of_week = ?
GROUP BY complaint_type
ORDER BY total DESC
LIMIT 8
```

**SQL Query 2 — Peak complaint hour:**
```sql
SELECT created_hour
FROM service_requests
WHERE borough = ? AND created_day_of_week = ?
GROUP BY created_hour
ORDER BY COUNT(*) DESC
LIMIT 1
```

**Headline template** (built in `vibe.js`):
```
"${titleCase(borough)}'s ${day} vibe: mostly ${topComplaintType}, peaking around ${formatHour(peakHour)}"
```
Where `formatHour(23)` → `"11pm"`, `formatHour(14)` → `"2pm"`.

**Error handling:** If the combination yields no data, return `{ complaints: [], headline: "No complaints on record for that day — sounds peaceful." }`.

**Input validation:** If `borough` or `day` are missing or not in the allowed lists, return 400.

---

## Frontend

### Components (all in `App.jsx`)

**`<App>`** — root component, holds state: `selectedBorough`, `selectedDay`, `data`, `loading`, `error`

**Borough selector** — `<select>` with 5 hardcoded options (Manhattan, Brooklyn, Bronx, Queens, Staten Island). Defaults to Brooklyn.

**Day selector** — `<select>` with 7 options (Monday–Sunday). Defaults to Friday.

**Fetch trigger** — fires when either dropdown changes, calling `GET /api/vibe?borough=...&day=...`

**Headline** — `<p>` rendered from `data.headline`. Hidden while loading.

**Bar chart** — Recharts `<BarChart>` with `layout="vertical"` so complaint type labels are readable on the Y-axis.

**Loading / error states** — simple text fallbacks while fetch is in-flight or if the API errors.

### Vite Proxy

Add to `client/vite.config.js` so `/api/*` calls in dev go to the Express server:
```js
server: {
  proxy: {
    '/api': 'http://localhost:3001'
  }
}
```

---

## Data Flow

```
User picks borough + day
      ↓
App.jsx fetch("/api/vibe?borough=BROOKLYN&day=Friday")
      ↓
Express → vibe.js route
      ↓
db.js (better-sqlite3) runs 2 queries with both params
      ↓
Builds headline string
      ↓
JSON response
      ↓
Recharts renders bar chart + headline displayed
```

---

## Out of Scope

- Authentication
- More than one page / view
- Map visualization
- Filtering by date range or complaint type
- Deployment (local dev only)
