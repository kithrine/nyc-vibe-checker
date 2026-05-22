# NYC Vibe Checker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page fullstack app where the user picks an NYC borough and day of week to see a bar chart of top 311 complaint types and a generated headline.

**Architecture:** Structured Express backend (index.js + db.js + routes/vibe.js) serves one JSON endpoint queried by a React frontend using Recharts for visualization. The SQLite database is read-only and opened once as a singleton. Vite's dev proxy forwards `/api/*` to the Express server so CORS is never needed in production.

**Tech Stack:** React 19, Vite 8, Recharts, Node.js, Express 4, better-sqlite3, Jest, supertest, Vitest, @testing-library/react

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `nyc_311_2023.db` | Copy from Downloads | Source SQLite database (read-only) |
| `server/package.json` | Create | Server deps + scripts |
| `server/db.js` | Create | Open SQLite, export singleton |
| `server/index.js` | Create | Express app setup, CORS, mount routes, conditional listen |
| `server/routes/vibe.js` | Create | GET /api/vibe — validation, 2 SQL queries, headline builder |
| `server/db.test.js` | Create | Verify DB connection |
| `server/routes/vibe.test.js` | Create | Full route tests via supertest |
| `client/vite.config.js` | Modify | Add /api proxy + Vitest config |
| `client/package.json` | Modify | Add recharts, vitest, testing-library |
| `client/src/test-setup.js` | Create | Import @testing-library/jest-dom |
| `client/src/App.jsx` | Rewrite | Two dropdowns, fetch, bar chart, headline |
| `client/src/App.css` | Rewrite | Clean dark-mode styles |
| `client/src/App.test.jsx` | Create | Component tests |

---

## Task 1: Copy DB + Scaffold Server

**Files:**
- Create: `nyc_311_2023.db` (copy from Downloads)
- Create: `server/package.json`

- [ ] **Step 1: Copy the database file to the project root**

Run from the project root (`nyc-vibe-checker/`) in PowerShell:
```powershell
Copy-Item "$env:USERPROFILE\Downloads\nyc_311_2023.db" "nyc_311_2023.db"
```
Expected: file appears at project root, ~10–30MB.

- [ ] **Step 2: Create `server/package.json`**

```json
{
  "name": "nyc-vibe-checker-server",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js",
    "test": "jest"
  },
  "dependencies": {
    "better-sqlite3": "^9.4.3",
    "cors": "^2.8.5",
    "express": "^4.18.2"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^6.3.4"
  }
}
```

- [ ] **Step 3: Install server dependencies**

Run from `server/`:
```
npm install
```
Expected: `node_modules/` created, no errors.

- [ ] **Step 4: Commit**

```
git add nyc_311_2023.db server/package.json server/package-lock.json
git commit -m "feat: add database file and scaffold server package"
```

---

## Task 2: DB Connection Module

**Files:**
- Create: `server/db.js`
- Create: `server/db.test.js`

- [ ] **Step 1: Write the failing test**

Create `server/db.test.js`:
```js
const db = require('./db');

test('connects to service_requests and returns rows', () => {
  const row = db.prepare('SELECT COUNT(*) as count FROM service_requests').get();
  expect(row.count).toBeGreaterThan(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run from `server/`:
```
npm test -- db.test.js
```
Expected: FAIL — `Cannot find module './db'`

- [ ] **Step 3: Implement `server/db.js`**

```js
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'nyc_311_2023.db'), { readonly: true });

module.exports = db;
```

- [ ] **Step 4: Run test to verify it passes**

```
npm test -- db.test.js
```
Expected: PASS — 1 test, count > 0.

- [ ] **Step 5: Commit**

```
git add server/db.js server/db.test.js
git commit -m "feat: add SQLite connection module"
```

---

## Task 3: Express App Skeleton

**Files:**
- Create: `server/index.js`

- [ ] **Step 1: Create `server/index.js`**

```js
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

module.exports = app;

if (require.main === module) {
  app.listen(3001, () => console.log('Server running on http://localhost:3001'));
}
```

The `require.main === module` guard means: start listening only when run directly (`node index.js`), not when imported by tests.

- [ ] **Step 2: Verify the server starts**

Run from `server/`:
```
node index.js
```
Expected output: `Server running on http://localhost:3001`  
Stop it with Ctrl+C.

- [ ] **Step 3: Commit**

```
git add server/index.js
git commit -m "feat: add Express app skeleton"
```

---

## Task 4: Vibe Route (TDD)

**Files:**
- Create: `server/routes/vibe.js`
- Create: `server/routes/vibe.test.js`
- Modify: `server/index.js` (mount route)

- [ ] **Step 1: Write the failing tests**

Create `server/routes/vibe.test.js`:
```js
const request = require('supertest');
const app = require('../index');

describe('GET /api/vibe', () => {
  test('returns 400 when borough is missing', async () => {
    const res = await request(app).get('/api/vibe?day=Friday');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('returns 400 when day is missing', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('returns 400 for invalid borough', async () => {
    const res = await request(app).get('/api/vibe?borough=NARNIA&day=Friday');
    expect(res.status).toBe(400);
  });

  test('returns 400 for invalid day', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Funday');
    expect(res.status).toBe(400);
  });

  test('returns 200 with correct shape for valid params', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Friday');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('borough', 'BROOKLYN');
    expect(res.body).toHaveProperty('day', 'Friday');
    expect(res.body).toHaveProperty('complaints');
    expect(res.body).toHaveProperty('peakHour');
    expect(res.body).toHaveProperty('headline');
  });

  test('complaints is a non-empty array with complaint_type and total', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Friday');
    expect(res.body.complaints.length).toBeGreaterThan(0);
    expect(res.body.complaints[0]).toHaveProperty('complaint_type');
    expect(res.body.complaints[0]).toHaveProperty('total');
  });

  test('headline mentions the borough and day', async () => {
    const res = await request(app).get('/api/vibe?borough=BROOKLYN&day=Friday');
    expect(res.body.headline).toContain("Brooklyn's");
    expect(res.body.headline).toContain('Friday');
  });

  test('works for STATEN ISLAND (borough with a space)', async () => {
    const res = await request(app).get('/api/vibe?borough=STATEN%20ISLAND&day=Monday');
    expect(res.status).toBe(200);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run from `server/`:
```
npm test -- vibe.test.js
```
Expected: all 8 tests FAIL with `expected 400/200 but received 404` — the route isn't mounted yet.

- [ ] **Step 3: Create `server/routes/vibe.js`**

```js
const express = require('express');
const router = express.Router();
const db = require('../db');

const BOROUGHS = ['MANHATTAN', 'BROOKLYN', 'BRONX', 'QUEENS', 'STATEN ISLAND'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function formatHour(hour) {
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

function titleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

const complaintsQuery = db.prepare(`
  SELECT complaint_type, COUNT(*) as total
  FROM service_requests
  WHERE borough = ? AND created_day_of_week = ?
  GROUP BY complaint_type
  ORDER BY total DESC
  LIMIT 8
`);

const peakHourQuery = db.prepare(`
  SELECT created_hour
  FROM service_requests
  WHERE borough = ? AND created_day_of_week = ?
  GROUP BY created_hour
  ORDER BY COUNT(*) DESC
  LIMIT 1
`);

router.get('/', (req, res) => {
  const { borough, day } = req.query;

  if (!borough || !day) {
    return res.status(400).json({ error: 'borough and day query params are required' });
  }
  if (!BOROUGHS.includes(borough)) {
    return res.status(400).json({ error: `invalid borough — must be one of: ${BOROUGHS.join(', ')}` });
  }
  if (!DAYS.includes(day)) {
    return res.status(400).json({ error: `invalid day — must be one of: ${DAYS.join(', ')}` });
  }

  const complaints = complaintsQuery.all(borough, day);

  if (complaints.length === 0) {
    return res.json({
      borough,
      day,
      complaints: [],
      peakHour: null,
      headline: `No complaints on record for that day — sounds peaceful.`
    });
  }

  const peakRow = peakHourQuery.get(borough, day);
  const peakHour = peakRow ? peakRow.created_hour : null;
  const top = complaints[0].complaint_type;
  const headline = `${titleCase(borough)}'s ${day} vibe: mostly ${top}, peaking around ${formatHour(peakHour)}`;

  res.json({ borough, day, complaints, peakHour, headline });
});

module.exports = router;
```

- [ ] **Step 4: Mount the route in `server/index.js`**

Replace the contents of `server/index.js`:
```js
const express = require('express');
const cors = require('cors');
const vibeRouter = require('./routes/vibe');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/vibe', vibeRouter);

module.exports = app;

if (require.main === module) {
  app.listen(3001, () => console.log('Server running on http://localhost:3001'));
}
```

- [ ] **Step 5: Run all server tests to verify they pass**

Run from `server/`:
```
npm test
```
Expected: 9 tests across 2 suites — all PASS.

- [ ] **Step 6: Commit**

```
git add server/routes/vibe.js server/routes/vibe.test.js server/index.js
git commit -m "feat: add vibe route with borough+day query and headline generation"
```

---

## Task 5: Vite Proxy Config

**Files:**
- Modify: `client/vite.config.js`

- [ ] **Step 1: Read the current `client/vite.config.js`**

Current contents:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

- [ ] **Step 2: Update `client/vite.config.js` with proxy + Vitest config**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.js'
  }
})
```

- [ ] **Step 3: Commit**

```
git add client/vite.config.js
git commit -m "feat: add Vite dev proxy and Vitest config"
```

---

## Task 6: Install Client Dependencies

**Files:**
- Modify: `client/package.json`
- Create: `client/src/test-setup.js`

- [ ] **Step 1: Install Recharts and test libraries**

Run from `client/`:
```
npm install recharts
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```
Expected: packages added to node_modules, no peer dep errors.

- [ ] **Step 2: Add test script to `client/package.json`**

In the `"scripts"` block, add:
```json
"test": "vitest run",
"test:watch": "vitest"
```

Final scripts section:
```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 3: Create `client/src/test-setup.js`**

```js
import '@testing-library/jest-dom'
```

- [ ] **Step 4: Commit**

```
git add client/package.json client/package-lock.json client/src/test-setup.js
git commit -m "feat: add Recharts and Vitest test dependencies"
```

---

## Task 7: App.jsx Rewrite (TDD)

**Files:**
- Create: `client/src/App.test.jsx`
- Rewrite: `client/src/App.jsx`

- [ ] **Step 1: Write the failing tests**

Create `client/src/App.test.jsx`:
```jsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, beforeEach, test, expect, describe } from 'vitest'
import App from './App'

const mockData = {
  borough: 'BROOKLYN',
  day: 'Friday',
  complaints: [
    { complaint_type: 'Noise - Residential', total: 412 },
    { complaint_type: 'Illegal Parking', total: 287 }
  ],
  peakHour: 23,
  headline: "Brooklyn's Friday vibe: mostly Noise - Residential, peaking around 11pm"
}

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(mockData)
  })
})

test('renders borough and day dropdowns', () => {
  render(<App />)
  expect(screen.getByLabelText(/borough/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/day/i)).toBeInTheDocument()
})

test('shows headline after data loads', async () => {
  render(<App />)
  await waitFor(() => {
    expect(screen.getByText(/Friday vibe/)).toBeInTheDocument()
  })
})

test('fetches correct URL on initial render', async () => {
  render(<App />)
  await waitFor(() => screen.getByText(/Friday vibe/))
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('borough=BROOKLYN')
  )
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('day=Friday')
  )
})

test('re-fetches when borough changes', async () => {
  render(<App />)
  await waitFor(() => screen.getByText(/Friday vibe/))

  await userEvent.selectOptions(screen.getByLabelText(/borough/i), 'MANHATTAN')

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('borough=MANHATTAN')
  )
})

test('re-fetches when day changes', async () => {
  render(<App />)
  await waitFor(() => screen.getByText(/Friday vibe/))

  await userEvent.selectOptions(screen.getByLabelText(/day/i), 'Saturday')

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('day=Saturday')
  )
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run from `client/`:
```
npm test
```
Expected: FAIL — App.jsx still contains the Vite boilerplate, no dropdowns or fetch logic.

- [ ] **Step 3: Rewrite `client/src/App.jsx`**

```jsx
import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'
import './App.css'

const BOROUGHS = ['MANHATTAN', 'BROOKLYN', 'BRONX', 'QUEENS', 'STATEN ISLAND']
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function toTitleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
}

function App() {
  const [borough, setBorough] = useState('BROOKLYN')
  const [day, setDay] = useState('Friday')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetch(`/api/vibe?borough=${encodeURIComponent(borough)}&day=${encodeURIComponent(day)}`)
      .then(r => {
        if (!r.ok) throw new Error('Request failed')
        return r.json()
      })
      .then(json => {
        setData(json)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load data. Is the server running?')
        setLoading(false)
      })
  }, [borough, day])

  return (
    <div className="app">
      <h1>NYC Vibe Checker</h1>

      <div className="controls">
        <label htmlFor="borough-select">Borough</label>
        <select
          id="borough-select"
          value={borough}
          onChange={e => setBorough(e.target.value)}
        >
          {BOROUGHS.map(b => (
            <option key={b} value={b}>{toTitleCase(b)}</option>
          ))}
        </select>

        <label htmlFor="day-select">Day</label>
        <select
          id="day-select"
          value={day}
          onChange={e => setDay(e.target.value)}
        >
          {DAYS.map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {loading && <p className="status">Loading...</p>}
      {error && <p className="status error">{error}</p>}

      {data && !loading && (
        <>
          <p className="headline">{data.headline}</p>
          {data.complaints.length > 0 ? (
            <ResponsiveContainer width="100%" height={380}>
              <BarChart
                layout="vertical"
                data={data.complaints}
                margin={{ top: 8, right: 40, left: 200, bottom: 8 }}
              >
                <XAxis type="number" stroke="#8b949e" />
                <YAxis
                  type="category"
                  dataKey="complaint_type"
                  width={190}
                  tick={{ fontSize: 12, fill: '#c9d1d9' }}
                />
                <Tooltip
                  contentStyle={{ background: '#161b22', border: '1px solid #30363d' }}
                />
                <Bar dataKey="total" fill="#e63946" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="status">No complaints found.</p>
          )}
        </>
      )}
    </div>
  )
}

export default App
```

- [ ] **Step 4: Run tests to verify they pass**

Run from `client/`:
```
npm test
```
Expected: 5 tests — all PASS.

- [ ] **Step 5: Commit**

```
git add client/src/App.jsx client/src/App.test.jsx
git commit -m "feat: implement borough+day vibe checker UI with Recharts bar chart"
```

---

## Task 8: App.css

**Files:**
- Rewrite: `client/src/App.css`

- [ ] **Step 1: Replace `client/src/App.css`**

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #0d1117;
  color: #f0f0f0;
  min-height: 100vh;
}

.app {
  max-width: 860px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #e63946;
  margin-bottom: 1.75rem;
  letter-spacing: -0.5px;
}

.controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;
}

.controls label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #8b949e;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

select {
  padding: 0.5rem 1rem;
  font-size: 1rem;
  border-radius: 6px;
  border: 1px solid #30363d;
  background: #161b22;
  color: #f0f0f0;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s;
}

select:focus {
  border-color: #e63946;
}

.headline {
  font-size: 1.15rem;
  font-style: italic;
  color: #8b949e;
  margin-bottom: 1.75rem;
  line-height: 1.5;
}

.status {
  margin-top: 2rem;
  color: #8b949e;
  font-size: 0.95rem;
}

.status.error {
  color: #e63946;
}
```

- [ ] **Step 2: Verify the full app works end-to-end**

Open two terminals:
- Terminal 1 (from `server/`): `node index.js` → should print `Server running on http://localhost:3001`
- Terminal 2 (from `client/`): `npm run dev` → open the URL printed (usually `http://localhost:5173`)

Check:
- Borough and Day dropdowns render
- Changing either dropdown triggers a new fetch and updates the chart
- Headline sentence is grammatically correct
- Bar chart labels are readable
- STATEN ISLAND selection works without errors

- [ ] **Step 3: Commit**

```
git add client/src/App.css
git commit -m "feat: add dark-mode styles for NYC Vibe Checker"
```
