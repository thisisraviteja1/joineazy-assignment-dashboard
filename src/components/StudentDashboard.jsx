import { useCallback, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { applyFilters, isAssignedTo, studentStatus } from '../utils/assignments'
import StudentAssignmentCard from './student/StudentAssignmentCard'
import SubmitConfirmation from './student/SubmitConfirmation'
import ProgressBar from './common/ProgressBar'
import StatCard from './common/StatCard'
import FilterBar from './common/FilterBar'
import EmptyState from './common/EmptyState'
import Toast from './common/Toast'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'submitted', label: 'Submitted' },
]

// Show assigned work and keep overall progress independent of search filters.
export default function StudentDashboard() {
  const { currentUser, assignments, submissions, users, markSubmitted } = useApp()
  const [filters, setFilters] = useState({ query: '', status: 'all', sort: 'due-asc' })
  const [confirming, setConfirming] = useState(null)
  const [toast, setToast] = useState('')
  const clearToast = useCallback(() => setToast(''), [])

  // Each student only sees assignments assigned to them.
  const mine = useMemo(() => assignments.filter((a) => isAssignedTo(a, currentUser.id)), [assignments, currentUser.id])

  // Derive the status for filtering from the latest data.
  const getStatus = (a) => studentStatus(a, submissions, currentUser.id)
  const submittedCount = mine.filter((a) => getStatus(a) === 'submitted').length
  const overdueCount = mine.filter((a) => getStatus(a) === 'overdue').length
  const visible = applyFilters(mine, filters, getStatus)
  const professorName = (id) => users.find((u) => u.id === id)?.name

  // Record the submission only after the student confirms.
  const handleConfirm = (assignment) => {
    markSubmitted(assignment.id)
    setConfirming(null)
    setToast(`🎉 “${assignment.title}” marked as submitted`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Hi, {currentUser.name.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Here’s what’s on your plate.</p>
      </div>

      <section aria-label="Your progress" className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card col-span-2 p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Overall progress</h2>
            <span className="text-sm font-semibold">
              {submittedCount} of {mine.length} submitted
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={submittedCount} total={mine.length} label="Completion" />
          </div>
        </div>
        <StatCard
          label="Pending"
          value={mine.length - submittedCount - overdueCount}
          accent="text-amber-600 dark:text-amber-400"
        />
        <StatCard label="Overdue" value={overdueCount} accent="text-red-600 dark:text-red-400" />
      </section>

      <div className="mb-4">
        <FilterBar filters={filters} onChange={setFilters} statusOptions={STATUS_OPTIONS} />
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon="🎈"
          title="No assignments yet"
          message="When a professor assigns work to you, it will show up here."
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="🔎"
          title="No matching assignments"
          message="Try a different search term or status filter."
          action={
            <button
              className="btn-secondary"
              onClick={() => setFilters({ query: '', status: 'all', sort: filters.sort })}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((a) => (
            <StudentAssignmentCard
              key={a.id}
              assignment={a}
              status={getStatus(a)}
              submittedAt={submissions[a.id]?.[currentUser.id]}
              professorName={professorName(a.createdBy)}
              onSubmit={setConfirming}
            />
          ))}
        </div>
      )}

      <SubmitConfirmation assignment={confirming} onConfirm={handleConfirm} onCancel={() => setConfirming(null)} />
      <Toast message={toast} onDone={clearToast} />
    </div>
  )
}
