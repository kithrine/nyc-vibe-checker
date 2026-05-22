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
