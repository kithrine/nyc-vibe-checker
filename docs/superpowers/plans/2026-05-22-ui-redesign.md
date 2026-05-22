# NYC Vibe Checker UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the React frontend to match a warm-dark mockup: sidebar nav, two-column layout, large typographic day display, animated heartbeat squiggle, vibe score cards, styled Recharts bar chart, and NYC skyline SVG.

**Architecture:** Tailwind v4 (via `@tailwindcss/vite`) handles all utility classes; CSS custom properties define the warm dark/light color tokens consumed throughout. `App.jsx` orchestrates state and layout, composing three focused components: `Sidebar` (branding + nav), `VibeCards` (computed category scores), and `ChartPanel` (bar chart + skyline). Responsive via Tailwind breakpoints — sidebar hidden below `lg`, layout stacks below `md`.

**Tech Stack:** React 19, Vite 8, Tailwind CSS v4, `@tailwindcss/vite`, Recharts 3, Vitest, @testing-library/react

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `client/package.json` | Modify | Add `tailwindcss`, `@tailwindcss/vite` |
| `client/vite.config.js` | Modify | Add `tailwindcss()` plugin |
| `client/src/App.css` | Rewrite | `@import "tailwindcss"` + CSS vars + squiggle keyframe |
| `client/src/components/Sidebar.jsx` | Create | Logo, nav items (visual only), dark/light toggle |
| `client/src/components/Sidebar.test.jsx` | Create | Nav rendering + toggle interaction |
| `client/src/components/VibeCards.jsx` | Create | `computeScores` + 3 score card UI |
| `client/src/components/VibeCards.test.jsx` | Create | `computeScores` unit tests + render check |
| `client/src/components/ChartPanel.jsx` | Create | Recharts `BarChart` + NYC skyline SVG |
| `client/src/components/ChartPanel.test.jsx` | Create | Header render + loading state |
| `client/src/App.jsx` | Rewrite | Full layout shell, state, dropdowns, squiggle, TIP strip |
| `client/src/App.test.jsx` | Verify | Existing 5 tests should still pass — run to confirm |

---

## Task 1: Tailwind v4 Setup

**Files:**
- Modify: `client/package.json`
- Modify: `client/vite.config.js`
- Rewrite: `client/src/App.css`

- [ ] **Step 1: Install Tailwind v4**

Run from `client/`:
```
npm install tailwindcss @tailwindcss/vite
```
Expected: both packages added to `node_modules`, no errors.

- [ ] **Step 2: Update `client/vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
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

- [ ] **Step 3: Rewrite `client/src/App.css`**

```css
@import "tailwindcss";

:root {
  --bg-base: #1c1713;
  --bg-sidebar: #141210;
  --bg-panel: #231e18;
  --bg-panel-hover: #2e2720;
  --accent: #f0900a;
  --text-primary: #f5f0e8;
  --text-muted: #8a7d6b;
  --border: #2e2720;
}

.light {
  --bg-base: #f5f0e8;
  --bg-sidebar: #e8e0d4;
  --bg-panel: #ffffff;
  --bg-panel-hover: #f0ebe4;
  --accent: #c97208;
  --text-primary: #1c1713;
  --text-muted: #6b5d4e;
  --border: #d4c9bc;
}

@keyframes draw {
  from { stroke-dashoffset: 400; }
  to   { stroke-dashoffset: 0; }
}

.squiggle path {
  stroke-dasharray: 400;
  stroke-dashoffset: 400;
  animation: draw 0.8s ease forwards;
}
```

- [ ] **Step 4: Verify Tailwind works**

Run from `client/`:
```
npm run build
```
Expected: build completes, no errors. The output CSS will include Tailwind utilities.

- [ ] **Step 5: Run existing tests to confirm they still pass**

```
npm test
```
Expected: 5/5 pass. (Tailwind setup shouldn't affect tests.)

- [ ] **Step 6: Commit**

```
git add client/package.json client/package-lock.json client/vite.config.js client/src/App.css
git commit -m "feat: install Tailwind v4 and define CSS color tokens"
```

---

## Task 2: Sidebar Component (TDD)

**Files:**
- Create: `client/src/components/Sidebar.jsx`
- Create: `client/src/components/Sidebar.test.jsx`

- [ ] **Step 1: Create `client/src/components/` directory**

On Windows PowerShell from project root:
```powershell
New-Item -ItemType Directory -Path "client\src\components" -Force
```

- [ ] **Step 2: Write the failing tests**

Create `client/src/components/Sidebar.test.jsx`:
```jsx
import { render, screen, fireEvent } from '@testing-library/react'
import { vi, test, expect } from 'vitest'
import Sidebar from './Sidebar'

test('renders Vibe Checker as active nav item', () => {
  render(<Sidebar theme="dark" onToggle={() => {}} />)
  expect(screen.getByText('Vibe Checker')).toBeInTheDocument()
})

test('renders all 4 nav items', () => {
  render(<Sidebar theme="dark" onToggle={() => {}} />)
  expect(screen.getByText('Compare Days')).toBeInTheDocument()
  expect(screen.getByText('All Boroughs')).toBeInTheDocument()
  expect(screen.getByText('About')).toBeInTheDocument()
})

test('shows Light button when theme is dark', () => {
  render(<Sidebar theme="dark" onToggle={() => {}} />)
  expect(screen.getByText('☀️ Light')).toBeInTheDocument()
})

test('shows Dark button when theme is light', () => {
  render(<Sidebar theme="light" onToggle={() => {}} />)
  expect(screen.getByText('🌙 Dark')).toBeInTheDocument()
})

test('calls onToggle when toggle button is clicked', () => {
  const onToggle = vi.fn()
  render(<Sidebar theme="dark" onToggle={onToggle} />)
  fireEvent.click(screen.getByText('☀️ Light'))
  expect(onToggle).toHaveBeenCalledOnce()
})
```

- [ ] **Step 3: Run tests to verify they fail**

Run from `client/`:
```
npm test -- Sidebar
```
Expected: FAIL — `Cannot find module './Sidebar'`

- [ ] **Step 4: Implement `client/src/components/Sidebar.jsx`**

```jsx
const NAV_ITEMS = [
  { id: 'vibe',     label: 'Vibe Checker', icon: '📊' },
  { id: 'compare',  label: 'Compare Days', icon: '🗓' },
  { id: 'boroughs', label: 'All Boroughs', icon: '🗺' },
  { id: 'about',    label: 'About',        icon: 'ℹ️' },
]

export default function Sidebar({ theme, onToggle }) {
  return (
    <aside className="hidden lg:flex flex-col w-[200px] min-h-screen bg-[var(--bg-sidebar)] border-r border-[var(--border)] shrink-0">
      {/* Logo */}
      <div className="p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-9 h-9 bg-[var(--accent)] rounded-lg flex items-center justify-center text-white font-black text-xs leading-tight text-center">
            NYC
          </div>
          <div>
            <p className="text-[var(--text-primary)] font-black text-xs uppercase tracking-widest leading-tight">
              Vibe<br />Checker
            </p>
          </div>
        </div>
        <p className="text-[var(--text-muted)] text-xs leading-snug">
          What's shaping your borough?
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-1">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
              item.id === 'vibe'
                ? 'bg-[var(--accent)] text-white font-semibold'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-panel-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Theme toggle */}
      <div className="p-4 border-t border-[var(--border)]">
        <button
          onClick={onToggle}
          className="w-full px-3 py-2 rounded-full text-xs font-semibold bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border)] transition-colors"
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 5: Run tests to verify they pass**

```
npm test -- Sidebar
```
Expected: 5/5 PASS.

- [ ] **Step 6: Commit**

```
git add client/src/components/Sidebar.jsx client/src/components/Sidebar.test.jsx
git commit -m "feat: add Sidebar component with nav and theme toggle"
```

---

## Task 3: VibeCards Component (TDD)

**Files:**
- Create: `client/src/components/VibeCards.jsx`
- Create: `client/src/components/VibeCards.test.jsx`

- [ ] **Step 1: Write the failing tests**

Create `client/src/components/VibeCards.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react'
import { test, expect } from 'vitest'
import VibeCards, { computeScores } from './VibeCards'

const complaints = [
  { complaint_type: 'Noise - Residential', total: 400 },
  { complaint_type: 'Noise - Commercial',  total: 200 },
  { complaint_type: 'Sidewalk Condition',  total: 100 },
  { complaint_type: 'Rodent',              total: 50  },
]

test('computeScores: noise is 10.0 when it has the highest total', () => {
  const scores = computeScores(complaints)
  expect(scores.find(s => s.label === 'NOISE').score).toBe(10.0)
})

test('computeScores: pedestrian normalized relative to noise', () => {
  const scores = computeScores(complaints)
  // pedestrian = 100, noise = 600 → round(100/600 * 100) / 10 = round(16.67) / 10 = 1.7
  expect(scores.find(s => s.label === 'PEDESTRIAN').score).toBe(1.7)
})

test('computeScores: maintenance includes rodent keyword', () => {
  const scores = computeScores(complaints)
  // maintenance = 50 (rodent), noise = 600 → round(50/600 * 100) / 10 = round(8.33) / 10 = 0.8
  expect(scores.find(s => s.label === 'MAINTENANCE').score).toBe(0.8)
})

test('computeScores: empty array returns all zeros without crashing', () => {
  const scores = computeScores([])
  scores.forEach(s => expect(s.score).toBe(0))
})

test('renders 3 score card labels', () => {
  render(<VibeCards complaints={complaints} />)
  expect(screen.getByText('NOISE')).toBeInTheDocument()
  expect(screen.getByText('PEDESTRIAN')).toBeInTheDocument()
  expect(screen.getByText('MAINTENANCE')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run tests to verify they fail**

```
npm test -- VibeCards
```
Expected: FAIL — `Cannot find module './VibeCards'`

- [ ] **Step 3: Implement `client/src/components/VibeCards.jsx`**

```jsx
export function computeScores(complaints) {
  const sum = keywords =>
    complaints
      .filter(c => keywords.some(k => c.complaint_type.toLowerCase().includes(k)))
      .reduce((acc, c) => acc + c.total, 0)

  const noise       = sum(['noise'])
  const pedestrian  = sum(['sidewalk', 'pedestrian'])
  const maintenance = sum(['maintenance', 'rodent', 'heat', 'plumbing', 'paint'])

  const maxRaw   = Math.max(noise, pedestrian, maintenance, 1)
  const normalize = v => Math.round((v / maxRaw) * 100) / 10

  return [
    { label: 'NOISE',       score: normalize(noise),       icon: '🔊' },
    { label: 'PEDESTRIAN',  score: normalize(pedestrian),  icon: '🚶' },
    { label: 'MAINTENANCE', score: normalize(maintenance), icon: '🔧' },
  ]
}

function scoreLabel(score) {
  if (score >= 8) return 'Very High'
  if (score >= 6) return 'High'
  if (score >= 4) return 'Moderate'
  if (score >= 2) return 'Medium'
  return 'Low'
}

export default function VibeCards({ complaints }) {
  const scores = computeScores(complaints)

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
      {scores.map(({ label, score, icon }) => (
        <div
          key={label}
          className="bg-[var(--bg-panel)] border border-[var(--border)] rounded-xl p-4 flex flex-col gap-1"
        >
          <span className="text-2xl mb-1">{icon}</span>
          <span className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-widest">
            {label}
          </span>
          <span className="text-[var(--text-primary)] text-3xl font-black leading-none">
            {score.toFixed(1)}
          </span>
          <span className="text-[var(--accent)] text-xs font-semibold">
            {scoreLabel(score)}
          </span>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```
npm test -- VibeCards
```
Expected: 5/5 PASS.

- [ ] **Step 5: Commit**

```
git add client/src/components/VibeCards.jsx client/src/components/VibeCards.test.jsx
git commit -m "feat: add VibeCards component with computeScores"
```

---

## Task 4: ChartPanel Component (TDD)

**Files:**
- Create: `client/src/components/ChartPanel.jsx`
- Create: `client/src/components/ChartPanel.test.jsx`

- [ ] **Step 1: Write the failing tests**

Create `client/src/components/ChartPanel.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react'
import { test, expect } from 'vitest'
import ChartPanel from './ChartPanel'

const complaints = [
  { complaint_type: 'Noise - Residential', total: 412 },
  { complaint_type: 'Illegal Parking',     total: 287 },
]

test('renders Top Complaints header', () => {
  render(<ChartPanel complaints={complaints} loading={false} />)
  expect(screen.getByText(/top complaints/i)).toBeInTheDocument()
})

test('shows loading text when loading=true', () => {
  render(<ChartPanel complaints={null} loading={true} />)
  expect(screen.getByText(/loading/i)).toBeInTheDocument()
})

test('shows loading text when complaints is null and not loading', () => {
  render(<ChartPanel complaints={null} loading={false} />)
  expect(screen.getByText(/loading/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Run tests to verify they fail**

```
npm test -- ChartPanel
```
Expected: FAIL — `Cannot find module './ChartPanel'`

- [ ] **Step 3: Implement `client/src/components/ChartPanel.jsx`**

```jsx
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, LabelList
} from 'recharts'

const SKYLINE_PATH =
  'M0,80 L0,65 L8,65 L8,55 L12,55 L12,48 L16,48 L16,42 L20,42 ' +
  'L20,36 L23,36 L23,28 L25,28 L25,22 L27,22 L27,16 L29,16 L29,10 ' +
  'L30,10 L30,6 L31,6 L31,2 L32,2 L32,6 L33,6 L33,10 L34,10 L34,16 ' +
  'L36,16 L36,22 L39,22 L39,16 L41,16 L41,12 L43,12 L43,16 L45,16 ' +
  'L45,22 L49,22 L49,28 L52,28 L52,20 L54,20 L54,14 L56,14 L56,20 ' +
  'L58,20 L58,28 L62,28 L62,35 L65,35 L65,28 L68,28 L68,22 L70,22 ' +
  'L70,28 L73,28 L73,35 L77,35 L77,42 L81,42 L81,34 L84,34 L84,26 ' +
  'L87,26 L87,20 L90,20 L90,15 L92,15 L92,11 L94,11 L94,15 L96,15 ' +
  'L96,20 L98,20 L98,26 L100,26 L100,34 L103,34 L103,42 L107,42 ' +
  'L107,34 L110,34 L110,26 L113,26 L113,20 L116,20 L116,15 L118,15 ' +
  'L118,11 L120,11 L120,15 L122,15 L122,20 L124,20 L124,26 L126,26 ' +
  'L126,34 L129,34 L129,42 L133,42 L133,46 L136,46 L136,42 L139,42 ' +
  'L139,38 L142,38 L142,42 L145,42 L145,46 L149,46 L149,52 L153,52 ' +
  'L153,46 L157,46 L157,52 L161,52 L161,58 L165,58 L165,54 L169,54 ' +
  'L169,58 L173,58 L173,62 L177,62 L177,58 L181,58 L181,62 L185,62 ' +
  'L185,66 L189,66 L189,62 L193,62 L193,66 L197,66 L197,70 L200,70 ' +
  'L200,80 Z'

function truncate(str, max = 26) {
  return str.length > max ? str.slice(0, max) + '…' : str
}

export default function ChartPanel({ complaints, loading }) {
  const chartData = (complaints || []).map(c => ({
    ...c,
    complaint_type: truncate(c.complaint_type),
  }))

  return (
    <aside className="w-full md:w-[380px] lg:w-[420px] bg-[var(--bg-sidebar)] border-l border-[var(--border)] flex flex-col p-5 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <span className="text-[var(--text-primary)] text-xs font-bold uppercase tracking-widest">
          Top Complaints
        </span>
        <span className="text-[var(--text-muted)] text-xs">by volume</span>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0">
        {loading || !complaints ? (
          <div className="h-full flex items-center justify-center text-[var(--text-muted)] text-sm">
            Loading…
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 4, right: 44, left: 4, bottom: 4 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="complaint_type"
                width={155}
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-panel)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                }}
                cursor={{ fill: 'var(--bg-panel-hover)' }}
              />
              <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                {chartData.map((_, i) => (
                  <Cell
                    key={i}
                    fill={`rgba(240, 144, 10, ${Math.max(0.25, 1 - i * 0.09)})`}
                  />
                ))}
                <LabelList
                  dataKey="total"
                  position="right"
                  style={{ fill: 'var(--text-muted)', fontSize: '11px' }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* NYC Skyline */}
      <div className="shrink-0 mt-4">
        <svg
          viewBox="0 0 200 80"
          width="100%"
          height="72"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={SKYLINE_PATH} fill="var(--accent)" opacity="0.18" />
        </svg>
      </div>
    </aside>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```
npm test -- ChartPanel
```
Expected: 3/3 PASS.

- [ ] **Step 5: Commit**

```
git add client/src/components/ChartPanel.jsx client/src/components/ChartPanel.test.jsx
git commit -m "feat: add ChartPanel with Recharts bar chart and NYC skyline SVG"
```

---

## Task 5: Rewrite App.jsx

**Files:**
- Rewrite: `client/src/App.jsx`
- Verify: `client/src/App.test.jsx` (no changes needed — existing 5 tests should still pass)

- [ ] **Step 1: Run existing App tests as baseline**

```
npm test -- App.test
```
Expected: 5/5 PASS. (Confirms starting state before rewrite.)

- [ ] **Step 2: Rewrite `client/src/App.jsx`**

```jsx
import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import VibeCards from './components/VibeCards'
import ChartPanel from './components/ChartPanel'
import './App.css'

const BOROUGHS = ['MANHATTAN', 'BROOKLYN', 'BRONX', 'QUEENS', 'STATEN ISLAND']
const DAYS     = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function toTitleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
}

function SelectField({ id, label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-[var(--text-muted)] text-xs font-bold uppercase tracking-widest"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="appearance-none bg-[var(--bg-panel)] border border-[var(--border)] text-[var(--text-primary)] text-sm rounded-lg pl-3 pr-8 py-2 outline-none focus:border-[var(--accent)] transition-colors cursor-pointer w-full"
        >
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs">▾</span>
      </div>
    </div>
  )
}

export default function App() {
  const [borough,     setBorough]     = useState('BROOKLYN')
  const [day,         setDay]         = useState('Friday')
  const [data,        setData]        = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState(null)
  const [theme,       setTheme]       = useState('dark')
  const [squiggleKey, setSquiggleKey] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setData(null)
    setSquiggleKey(k => k + 1)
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

  const boroughOptions = BOROUGHS.map(b => ({ value: b, label: toTitleCase(b) }))
  const dayOptions     = DAYS.map(d => ({ value: d, label: d }))

  return (
    <div className={`${theme} flex min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]`}>

      {/* Sidebar — hidden below lg */}
      <Sidebar
        theme={theme}
        onToggle={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
      />

      {/* Mobile top bar — visible below lg */}
      <div className="flex lg:hidden fixed top-0 left-0 right-0 z-10 bg-[var(--bg-sidebar)] border-b border-[var(--border)] px-4 py-3 items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[var(--accent)] rounded flex items-center justify-center text-white font-black text-xs">
            NYC
          </div>
          <span className="text-[var(--text-primary)] font-bold text-sm uppercase tracking-wide">
            Vibe Checker
          </span>
        </div>
        <button
          onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          className="text-[var(--text-muted)] text-sm"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      {/* Main panel */}
      <main className="flex-1 flex flex-col min-w-0 p-6 lg:p-8 pt-20 lg:pt-8 overflow-y-auto">

        {/* Page header + controls */}
        <header className="mb-8">
          <h1 className="text-[var(--text-primary)] font-black text-xl lg:text-2xl mb-1 tracking-tight">
            Neighborhood Vibe Checker
          </h1>
          <p className="text-[var(--text-muted)] text-sm mb-5">
            See what's bothering New Yorkers, by borough and day
          </p>
          <div className="flex flex-wrap gap-4">
            <SelectField
              id="borough-select"
              label="Borough"
              value={borough}
              onChange={setBorough}
              options={boroughOptions}
            />
            <SelectField
              id="day-select"
              label="Day"
              value={day}
              onChange={setDay}
              options={dayOptions}
            />
          </div>
        </header>

        {/* Big day display */}
        <div className="flex-1">
          <p className="text-[var(--text-muted)] text-sm font-semibold uppercase tracking-widest mb-1">
            {toTitleCase(borough)}
          </p>
          <h2 className="text-[var(--text-primary)] font-black uppercase leading-none tracking-tight text-5xl md:text-6xl lg:text-7xl mb-3">
            {day}
          </h2>

          {/* Animated squiggle */}
          <div className="mb-4">
            <svg
              key={squiggleKey}
              className="squiggle"
              viewBox="0 0 300 30"
              width="280"
              height="28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M0,15 L20,15 L30,5 L40,25 L50,5 L55,20 L60,15 L80,15 L90,5 L100,25 L110,15 L300,15"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Status / headline */}
          {error && (
            <p className="text-red-400 text-sm mb-4">{error}</p>
          )}
          {loading && !error && (
            <p className="text-[var(--text-muted)] text-sm italic mb-4 animate-pulse">
              Loading…
            </p>
          )}
          {data && !loading && (
            <p className="text-[var(--text-muted)] text-sm italic mb-6 max-w-md leading-relaxed">
              {data.headline}
            </p>
          )}

          {/* Vibe score cards */}
          {data && !loading && (
            <VibeCards complaints={data.complaints} />
          )}
        </div>

        {/* TIP strip */}
        {data && !loading && (
          <div className="mt-8 bg-[var(--bg-panel)] border border-[var(--border)] rounded-xl px-4 py-3 flex items-start gap-2">
            <span className="text-[var(--accent)] shrink-0">💡</span>
            <p className="text-[var(--text-muted)] text-xs leading-relaxed">
              <span className="font-bold text-[var(--accent)] uppercase tracking-wider mr-2">Tip</span>
              {data.headline}
            </p>
          </div>
        )}
      </main>

      {/* Chart panel */}
      <ChartPanel complaints={data?.complaints ?? null} loading={loading} />

    </div>
  )
}
```

- [ ] **Step 3: Run all tests to verify they pass**

```
npm test
```
Expected: all tests pass — 5 in App.test.jsx, 5 in Sidebar.test.jsx, 5 in VibeCards.test.jsx, 3 in ChartPanel.test.jsx = **18 total**.

- [ ] **Step 4: Commit**

```
git add client/src/App.jsx
git commit -m "feat: rewrite App with full redesign layout — sidebar, big display, squiggle, vibe cards"
```

---

## Task 6: Visual Verification

**Files:** None (verification only)

- [ ] **Step 1: Start the server**

In a terminal from `server/`:
```
node index.js
```
Expected: `Server running on http://localhost:3001`

- [ ] **Step 2: Start the client dev server**

In a separate terminal from `client/`:
```
npm run dev
```
Expected: Vite prints a local URL (usually `http://localhost:5173`). Open it.

- [ ] **Step 3: Verify the desktop layout (lg)**

Check at full browser width (≥1024px):
- [ ] Left sidebar visible with NYC Vibe Checker logo, 4 nav items, theme toggle
- [ ] "Vibe Checker" nav item has orange/amber active background
- [ ] "Neighborhood Vibe Checker" header + subtitle visible
- [ ] Borough and Day dropdowns styled (dark background, no browser default arrow)
- [ ] Large day name ("FRIDAY") in huge bold uppercase
- [ ] Heartbeat squiggle animates in (orange, draws left to right on load)
- [ ] Squiggle re-animates when borough or day changes
- [ ] Italic headline sentence below squiggle
- [ ] 3 vibe score cards (NOISE, PEDESTRIAN, MAINTENANCE) with scores + labels
- [ ] TIP strip at bottom of main panel
- [ ] Right panel: "TOP COMPLAINTS" header + horizontal bar chart
- [ ] Bars fade from amber to dimmer amber down the list
- [ ] Value labels visible on the right of each bar
- [ ] NYC skyline silhouette at bottom of chart panel
- [ ] Dark/Light toggle switches colors correctly

- [ ] **Step 4: Verify responsive layout (md — resize browser to ~800px)**

- [ ] Sidebar hidden, mobile top bar appears
- [ ] Main content + chart panel side by side
- [ ] Day text scales down appropriately

- [ ] **Step 5: Verify responsive layout (sm — resize to ~400px)**

- [ ] Layout stacks: main panel above chart panel
- [ ] VibeCards stack vertically (1 column)
- [ ] No horizontal scrollbar

- [ ] **Step 6: Commit verification**

```
git add .
git commit -m "feat: complete NYC Vibe Checker UI redesign"
```
