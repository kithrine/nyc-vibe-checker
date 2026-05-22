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
