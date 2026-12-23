import { useCallback, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { applyFilters, getAssignedStudentIds } from '../utils/assignments'
import { isOverdue } from '../utils/dates'
import AdminAssignmentCard from './admin/AdminAssignmentCard'
import AssignmentForm from './AssignmentForm'
import ConfirmDialog from './common/ConfirmDialog'
import FilterBar from './common/FilterBar'
import EmptyState from './common/EmptyState'
import StatCard from './common/StatCard'
import Toast from './common/Toast'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All assignments' },
  { value: 'active', label: 'Active' },
  { value: 'past-due', label: 'Past due' },
  { value: 'complete', label: 'Fully submitted' },
]

// Show the professor's assignments and manage the create, edit and delete dialogs.
export default function AdminDashboard() {
  const { currentUser, assignments, students, submissions, createAssignment, updateAssignment, deleteAssignment } =
    useApp()
  const [filters, setFilters] = useState({ query: '', status: 'all', sort: 'due-asc' })
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState('')
  const clearToast = useCallback(() => setToast(''), [])

  // Professors only see assignments they created.
  const mine = useMemo(() => assignments.filter((a) => a.createdBy === currentUser.id), [assignments, currentUser.id])

  // Resolve the audience so the roster and completion bar count the same students.
  const studentsFor = (a) => {
    const ids = getAssignedStudentIds(a, students)
    return students.filter((s) => ids.includes(s.id))
  }
  // Count only current recipients who have submitted.
  const submittedFor = (a) => studentsFor(a).filter((s) => submissions[a.id]?.[s.id]).length

  // Derive the status for filtering from the latest data.
  const getStatus = (a) => {
    const assigned = studentsFor(a).length
    if (assigned > 0 && submittedFor(a) === assigned) return 'complete'
    return isOverdue(a.dueDate) ? 'past-due' : 'active'
  }

  const totals = mine.reduce(
    (acc, a) => {
      acc.expected += studentsFor(a).length
      acc.received += submittedFor(a)
      return acc
    },
    { expected: 0, received: 0 },
  )
  const avgRate = totals.expected ? Math.round((totals.received / totals.expected) * 100) : 0
  const visible = applyFilters(mine, filters, getStatus)

  // Start a blank form for a new assignment.
  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }
  // Prefill the form with the selected assignment.
  const openEdit = (a) => {
    setEditing(a)
    setFormOpen(true)
  }
  // Create or edit based on which form the professor opened.
  const handleSave = (fields) => {
    if (editing) {
      updateAssignment(editing.id, fields)
      setToast('Assignment updated')
    } else {
      createAssignment(fields)
      setToast('Assignment created')
    }
    setFormOpen(false)
    setEditing(null)
  }
  // Delete only after the professor confirms.
  const handleDelete = () => {
    deleteAssignment(deleting.id)
    setToast(`Deleted “${deleting.title}”`)
    setDeleting(null)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Your assignments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Create assignments and track who has submitted.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          + New assignment
        </button>
      </div>

      <section aria-label="Summary" className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Assignments" value={mine.length} />
        <StatCard label="Students" value={students.length} />
        <StatCard label="Submissions" value={`${totals.received}/${totals.expected}`} />
        <StatCard label="Avg. completion" value={`${avgRate}%`} accent="text-brand-600 dark:text-brand-400" />
      </section>

      <div className="mb-4">
        <FilterBar filters={filters} onChange={setFilters} statusOptions={STATUS_OPTIONS} />
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon="📝"
          title="No assignments yet"
          message="Create your first assignment and choose which students should receive it."
          action={
            <button className="btn-primary" onClick={openCreate}>
              + New assignment
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="🔎"
          title="No matching assignments"
          message="Try a different search term or filter."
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
            <AdminAssignmentCard
              key={a.id}
              assignment={a}
              assignedStudents={studentsFor(a)}
              submissions={submissions}
              onEdit={openEdit}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <AssignmentForm
          key={editing?.id ?? 'new'}
          initial={editing}
          students={students}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete assignment?"
        message={
          deleting && (
            <p>
              <strong>{deleting.title}</strong> and all of its submission records will be permanently removed.
            </p>
          )
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />

      <Toast message={toast} onDone={clearToast} />
    </div>
  )
}
