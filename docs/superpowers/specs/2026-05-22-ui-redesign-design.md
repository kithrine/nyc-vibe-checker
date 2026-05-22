# NYC Vibe Checker — UI Redesign Spec

**Date:** 2026-05-22  
**Status:** Approved

---

## Overview

Full visual redesign of the React frontend to match a provided mockup. Warm dark-mode palette, left sidebar navigation, two-column main layout, large typographic borough+day display, animated heartbeat squiggle, three vibe-score summary cards computed client-side, styled Recharts bar chart, NYC skyline SVG, and a dark/light theme toggle.

Stack addition: Tailwind CSS v4 (via `@tailwindcss/vite` plugin).

---

## Color System

Defined as CSS custom properties on `:root`, consumed via Tailwind's arbitrary-value syntax (`bg-[var(--bg-base)]` etc.) and direct CSS.

| Token | Dark value | Light value | Used for |
|---|---|---|---|
| `--bg-base` | `#1c1713` | `#f5f0e8` | Page background |
| `--bg-sidebar` | `#141210` | `#e8e0d4` | Sidebar background |
| `--bg-panel` | `#231e18` | `#ffffff` | Cards, panels |
| `--bg-panel-hover` | `#2e2720` | `#f0ebe4` | Hover state on cards |
| `--accent` | `#f0900a` | `#c97208` | Active nav, icons, bar highlight, squiggle |
| `--text-primary` | `#f5f0e8` | `#1c1713` | Headings, values |
| `--text-muted` | `#8a7d6b` | `#6b5d4e` | Labels, subtitles |
| `--border` | `#2e2720` | `#d4c9bc` | Card/panel borders |

Light mode is activated by adding class `light` to the root `<div>`.

---

## Layout

Full-viewport 3-zone layout. No scrolling on desktop.

```
┌──────────┬──────────────────────┬───────────────┐
│ Sidebar  │   Main Panel         │  Chart Panel  │
│  200px   │   flex-1 (~55%)      │  ~420px       │
│  fixed   │                      │               │
└──────────┴──────────────────────┴───────────────┘
```

Top-level structure in `App.jsx`:
```jsx
<div className={`root ${theme}`}>   // 'dark' | 'light' class
  <Sidebar theme={theme} onToggle={toggleTheme} />
  <main>                             // flex-1, main panel
    {/* dropdowns, big display, squiggle, headline, VibeCards */}
  </main>
  <ChartPanel complaints={data?.complaints} loading={loading} />
</div>
```

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `client/package.json` | Modify | Add `tailwindcss`, `@tailwindcss/vite` |
| `client/vite.config.js` | Modify | Add `tailwindcss()` to plugins array |
| `client/src/App.css` | Rewrite | `@import "tailwindcss"` + CSS vars + squiggle animation |
| `client/src/App.jsx` | Rewrite | Layout shell, state, dropdowns, big display, squiggle, headline, compose components |
| `client/src/components/Sidebar.jsx` | Create | Logo, nav links (visual only), dark/light toggle button |
| `client/src/components/VibeCards.jsx` | Create | 3 score cards computed from complaints array |
| `client/src/components/ChartPanel.jsx` | Create | Recharts BarChart + NYC skyline SVG |

---

## Components

### `Sidebar.jsx`

**Props:** `theme: 'dark'|'light'`, `onToggle: () => void`

**Layout:** Full height, fixed 200px wide. Three sections:
1. **Top** — NYC Vibe Checker logo: orange square icon + "NYC VIBE CHECKER" in all-caps bold + tagline "What's shaping your borough?" in muted small text
2. **Middle** — Nav list with 4 items. Each has an icon + label. Active item ("Vibe Checker") gets accent background + accent text. Others are muted.
   - Vibe Checker (active — chart-bar icon)
   - Compare Days (calendar icon)
   - All Boroughs (map icon)
   - About (info icon)
   - Icons: use Unicode emoji or simple inline SVGs (📊 🗓 🗺 ℹ or custom)
3. **Bottom** — Dark/Light toggle: pill-shaped button showing "🌙 Dark" or "☀️ Light"

Nav items are non-functional (`<button>` elements with no click handler except Vibe Checker which is always "active").

---

### `VibeCards.jsx`

**Props:** `complaints: Array<{complaint_type: string, total: number}>`

**Score computation** (pure function, runs on every render):
```js
function computeScores(complaints) {
  const sum = (keywords) =>
    complaints
      .filter(c => keywords.some(k => c.complaint_type.toLowerCase().includes(k)))
      .reduce((acc, c) => acc + c.total, 0)

  const noise = sum(['noise'])
  const pedestrian = sum(['sidewalk', 'pedestrian'])
  const maintenance = sum(['maintenance', 'rodent', 'heat', 'plumbing', 'paint'])

  const maxRaw = Math.max(noise, pedestrian, maintenance, 1)
  const normalize = (v) => Math.round((v / maxRaw) * 100) / 10  // 1 decimal, 0–10

  return [
    { label: 'NOISE',       score: normalize(noise),       icon: '🔊' },
    { label: 'PEDESTRIAN',  score: normalize(pedestrian),  icon: '🚶' },
    { label: 'MAINTENANCE', score: normalize(maintenance), icon: '🔧' },
  ]
}
```

**Score labels:**
- ≥ 8.0 → "Very High"
- ≥ 6.0 → "High"
- ≥ 4.0 → "Moderate"
- ≥ 2.0 → "Medium"
- < 2.0 → "Low"

**Layout:** 3 cards in a row, each showing icon, label, large score number, and label badge.

---

### `ChartPanel.jsx`

**Props:** `complaints: Array<{complaint_type: string, total: number}>`, `loading: boolean`

**Layout:** Fixed ~420px wide, full height, flex column:
1. **Header** — "TOP COMPLAINTS" in small all-caps + "by volume" muted label right-aligned
2. **Chart** — Recharts `<BarChart layout="vertical">`:
   - `<Bar dataKey="total">` — filled `--accent` with opacity gradient (first bar full opacity, fades slightly down the list)
   - Each bar has a value label on the right end
   - Y-axis labels: complaint_type, truncated at 30 chars if needed
   - No X-axis labels (clean look, values shown on bars)
   - Custom `<Tooltip>` matching panel background
3. **Skyline** — NYC skyline inline SVG at bottom, `fill="var(--accent)"` at 15% opacity, full width

**NYC skyline SVG:** A simplified silhouette path of the NYC skyline (Empire State, Chrysler, WTC area, bridges). Width 100%, height ~80px, positioned at the absolute bottom of the panel.

---

## `App.jsx` Structure

**State:** `borough`, `day`, `data`, `loading`, `error`, `theme` (`'dark'` default)

**Top bar:**
- Left: BOROUGH label + `<select>` styled with Tailwind, value shown as title-cased
- Right: DAY label + `<select>`

**Main display (center of panel):**
```
[borough name in small all-caps muted]
[DAY NAME in huge bold display text ~5xl–6xl]
[heartbeat squiggle SVG]
[headline sentence in italic muted]
```

**Heartbeat squiggle:**
- Inline SVG, ~300×30px, path approximating a heartbeat pulse
- Stroke: `var(--accent)`, strokeWidth 2, fill none
- CSS animation: `stroke-dasharray` + `stroke-dashoffset` keyframe from full length to 0 over 0.8s, triggered by key prop changing on borough/day change
- Defined in `App.css` as `.squiggle path { animation: draw 0.8s ease forwards; }`

**Bottom of main panel:** `<VibeCards complaints={data.complaints} />`

**TIP strip** (bottom of full layout):
- Small amber-tinted bar: "💡 TIP — [data.headline]"

---

## App.css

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
  from { stroke-dashoffset: 600; }
  to   { stroke-dashoffset: 0; }
}

.squiggle path {
  stroke-dasharray: 600;
  stroke-dashoffset: 600;
  animation: draw 0.8s ease forwards;
}
```

---

## Tailwind Setup

**Install** (from `client/`):
```
npm install tailwindcss @tailwindcss/vite
```

**`vite.config.js` update:**
```js
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  ...
})
```

**`App.css`:** First line is `@import "tailwindcss";`

---

## Responsive Layout

Three breakpoints:

| Breakpoint | Layout |
|---|---|
| `lg` (≥1024px) | Full 3-column: sidebar (200px) + main panel (flex-1) + chart panel (~420px) |
| `md` (768–1023px) | Sidebar hidden, top nav bar instead; main + chart side-by-side |
| `< md` | Single column: top nav bar, main panel stacked above chart panel |

**Sidebar → top nav on mobile/tablet:**
- Sidebar is `hidden lg:flex`
- A top bar appears `flex lg:hidden` with the NYC Vibe Checker logo left + hamburger/icon row right (nav items as icons only, no labels)

**Main panel:**
- Borough + day display text: `text-3xl md:text-5xl lg:text-6xl`
- VibeCards: `grid-cols-1 sm:grid-cols-3`

**Chart panel:**
- On `< md`: full width, placed below main panel, chart height reduces to 280px
- On `md`: side-by-side with main, chart height 320px
- On `lg`: full height panel, chart height 380px

**Skyline SVG:** always full width of its container, scales naturally.

---

## Out of Scope

- Functional Compare Days, All Boroughs, About pages
- Persisting theme preference to localStorage
- Animations beyond the squiggle draw
