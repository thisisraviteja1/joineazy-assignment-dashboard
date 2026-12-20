import { useState } from 'react'
import ProgressBar from '../common/ProgressBar'
import StatusBadge from '../common/StatusBadge'
import { formatDate, formatDateTime, isOverdue, relativeDue } from '../../utils/dates'

// One assignment from the professor's point of view: details, class progress and per-student status.
export default function AdminAssignmentCard({ assignment, assignedStudents, submissions, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const subs = submissions[assignment.id] || {}
  const submittedCount = assignedStudents.filter((s) => subs[s.id]).length
  const overdue = isOverdue(assignment.dueDate)
  const panelId = `students-${assignment.id}`

  return (
    <article className="card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold">{assignment.title}</h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {assignment.assignedTo === 'all' ? 'All students' : `${assignedStudents.length} selected`}
            </span>
            {overdue && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
                Past due
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{assignment.description}</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Due <strong className="text-slate-700 dark:text-slate-200">{formatDate(assignment.dueDate)}</strong> ·{' '}
              {relativeDue(assignment.dueDate)}
            </span>
            <a
              href={assignment.driveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Drive link ↗
            </a>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            className="btn-secondary px-3 py-1.5"
            onClick={() => onEdit(assignment)}
            aria-label={`Edit ${assignment.title}`}
          >
            ✏️ Edit
          </button>
          <button
            className="btn px-3 py-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            onClick={() => onDelete(assignment)}
            aria-label={`Delete ${assignment.title}`}
          >
            🗑 Delete
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>
            {submittedCount} / {assignedStudents.length} submitted
          </span>
        </div>
        <ProgressBar value={submittedCount} total={assignedStudents.length} label="Class completion" />
      </div>

      <button
        className="mt-3 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? 'Hide' : 'Show'} student status {expanded ? '▲' : '▼'}
      </button>

      {expanded && (
        <div id={panelId} className="mt-3 animate-fade-in overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th scope="col" className="py-2 pr-4 font-medium">
                  Student
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Status
                </th>
                <th scope="col" className="py-2 font-medium">
                  Submitted at
                </th>
              </tr>
            </thead>
            <tbody>
              {assignedStudents.map((s) => (
                <tr key={s.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                  <td className="py-2 pr-4">
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{s.email}</div>
                  </td>
                  <td className="py-2 pr-4">
                    <StatusBadge status={subs[s.id] ? 'submitted' : 'not-submitted'} />
                  </td>
                  <td className="py-2 text-xs text-slate-500 dark:text-slate-400">
                    {subs[s.id] ? formatDateTime(subs[s.id]) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
}
