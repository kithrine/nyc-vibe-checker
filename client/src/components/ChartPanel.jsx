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
      <div className="flex-1 overflow-y-auto min-h-0">
        {loading || !complaints ? (
          <div className="h-32 flex items-center justify-center text-[var(--text-muted)] text-sm">
            Loading…
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={chartData.length * 36}>
            <BarChart
              layout="vertical"
              data={chartData}
              margin={{ top: 2, right: 44, left: 4, bottom: 2 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="complaint_type"
                width={155}
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
                interval={0}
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
              <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={18}>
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
