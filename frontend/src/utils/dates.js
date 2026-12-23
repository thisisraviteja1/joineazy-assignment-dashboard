// Date helpers. Due dates are stored as YYYY-MM-DD strings (local calendar days).

const toLocalDate = (yyyyMmDd) => {
  const [y, m, d] = yyyyMmDd.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const startOfToday = () => {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}

export const daysUntil = (dueDate) => Math.round((toLocalDate(dueDate) - startOfToday()) / 86400000)

export const isOverdue = (dueDate) =>
  dueDate.includes('T') ? Date.parse(dueDate) < Date.now() : daysUntil(dueDate) < 0

export const formatDate = (dueDate) =>
  toLocalDate(dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const relativeDue = (dueDate) => {
  const n = daysUntil(dueDate)
  if (n === 0) return 'Due today'
  if (n === 1) return 'Due tomorrow'
  if (n > 1) return `Due in ${n} days`
  if (n === -1) return 'Overdue by 1 day'
  return `Overdue by ${-n} days`
}

export const todayISO = () => {
  const t = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`
}
