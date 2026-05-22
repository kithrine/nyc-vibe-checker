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
    setData(null)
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
