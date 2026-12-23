import StatusBadge from '../common/StatusBadge'
import { formatDate, formatDateTime, relativeDue } from '../../utils/dates'

// Show the student's own status and allow submission once.
export default function StudentAssignmentCard({ assignment, status, submittedAt, professorName, onSubmit }) {
  const overdue = status === 'overdue'

  return (
    <article
      className={`card flex flex-col gap-4 p-5 transition hover:shadow-md sm:flex-row sm:items-start sm:justify-between ${
        overdue ? 'border-l-4 border-l-red-500' : status === 'submitted' ? 'border-l-4 border-l-emerald-500' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold">{assignment.title}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{assignment.description}</p>

        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex gap-1">
            <dt>Due:</dt>
            <dd
              className={`font-medium ${overdue ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'}`}
            >
              {formatDate(assignment.dueDate)}
              {status !== 'submitted' && <span className="ml-1 font-normal">({relativeDue(assignment.dueDate)})</span>}
            </dd>
          </div>
          {professorName && (
            <div className="flex gap-1">
              <dt>By:</dt>
              <dd>{professorName}</dd>
            </div>
          )}
          {submittedAt && (
            <div className="flex gap-1">
              <dt>Submitted:</dt>
              <dd>{formatDateTime(submittedAt)}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:w-44">
        <a
          href={assignment.driveLink}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          aria-label={`Open Drive folder for ${assignment.title} (opens in new tab)`}
        >
          📁 Open Drive link
        </a>
        {status === 'submitted' ? (
          <button
            className="btn border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300"
            disabled
          >
            ✓ Submitted
          </button>
        ) : (
          <button className="btn-primary" onClick={() => onSubmit(assignment)}>
            Submit
          </button>
        )}
      </div>
    </article>
  )
}
