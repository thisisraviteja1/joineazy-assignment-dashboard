// Convert counts to a percentage while handling an empty class.
export default function ProgressBar({ value, total, label, size = 'md' }) {
  const pct = total === 0 ? 0 : Math.round((value / total) * 100)
  const color = pct === 100 ? 'bg-emerald-500' : pct >= 50 ? 'bg-brand-500' : 'bg-amber-500'
  const height = size === 'sm' ? 'h-1.5' : 'h-2.5'

  return (
    <div>
      {label && (
        <div className="mb-1 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${height}`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div className={`${height} ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
