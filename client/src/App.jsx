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
    <div className={`${theme} flex w-full min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]`}>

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
      <main className="flex-1 flex flex-col min-w-0 p-4 lg:p-6 pt-8 lg:pt-6 overflow-y-auto">

        {/* Page header + controls */}
        <header className="mb-4">
          <h1
            className="mb-0.5 font-semibold"
            style={{
              color: 'var(--heading-color)',
              marginTop: 0,
              marginBottom: '0.6rem',
              fontSize: '2rem',
              lineHeight: '1.05',
            }}
          >
            Neighborhood Vibe Checker
          </h1>
          <p className="text-[var(--text-muted)] text-xs mb-4">
            See what's bothering New Yorkers, by borough and day
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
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
          <h2
            className="font-black uppercase leading-none tracking-tight text-4xl md:text-5xl lg:text-6xl mb-3"
            style={{ color: 'var(--text-primary)' }}
          >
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
              Use the borough and day selectors above to explore complaint patterns across NYC.
            </p>
          </div>
        )}
      </main>

      {/* Chart panel */}
      <ChartPanel complaints={data?.complaints ?? null} loading={loading} />

    </div>
  )
}
