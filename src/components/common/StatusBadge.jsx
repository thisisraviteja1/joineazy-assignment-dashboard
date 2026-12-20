const STYLES = {
  submitted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  'not-submitted': 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300',
}

const LABELS = {
  submitted: 'Submitted',
  pending: 'Pending',
  overdue: 'Overdue',
  'not-submitted': 'Not submitted',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[status]}`}
    >
      <span aria-hidden="true">{status === 'submitted' ? '✓' : '•'}</span>
      {LABELS[status]}
    </span>
  )
}
