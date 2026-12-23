import { useState } from 'react'
import Modal from './common/Modal'
import { todayISO } from '../utils/dates'

const EMPTY = { group: false, title: '', description: '', dueDate: '', driveLink: '', assignedTo: 'all' }

// Allow web links so students can open the submission folder safely.
const isValidUrl = (v) => {
  try {
    const u = new URL(v)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

// Check all required fields before updating shared data.
function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Title is required.'
  if (!values.description.trim()) errors.description = 'Description is required.'
  if (!values.dueDate) errors.dueDate = 'Pick a due date.'
  if (!values.driveLink.trim()) errors.driveLink = 'OneDrive link is required.'
  else if (!isValidUrl(values.driveLink.trim())) errors.driveLink = 'Enter a valid URL starting with https://'
  if (values.assignedTo !== 'all' && values.assignedTo.length === 0) errors.assignedTo = 'Select at least one student.'
  return errors
}

function ErrorText({ errors, k }) {
  if (!errors[k]) return null
  return (
    <p id={`f-${k}-err`} className="mt-1 text-xs text-red-600 dark:text-red-400">
      {errors[k]}
    </p>
  )
}

// Used for both "Create" and "Edit". The parent mounts it only while open (with a key),
// so the form state is initialised fresh from `initial` each time.
export default function AssignmentForm({ initial, students, onSave, onClose }) {
  const [values, setValues] = useState(() => (initial ? { ...EMPTY, ...initial } : { ...EMPTY }))
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState(false)

  // Refresh validation after the first save attempt so corrections appear immediately.
  const update = (key, value) => {
    const next = { ...values, [key]: value }
    setValues(next)
    if (touched) setErrors(validate(next))
  }

  // Add or remove one recipient without changing other selections.
  const toggleStudent = (id) => {
    const current = values.assignedTo === 'all' ? [] : values.assignedTo
    update('assignedTo', current.includes(id) ? current.filter((s) => s !== id) : [...current, id])
  }

  // Pass trimmed, validated fields back to the dashboard.
  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched(true)
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    onSave({
      group: values.group,
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate,
      driveLink: values.driveLink.trim(),
      assignedTo: values.assignedTo,
    })
  }

  // Associate each input with its error message for screen readers.
  const field = (key) => ({
    id: `f-${key}`,
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `f-${key}-err` : undefined,
  })

  const selectedCount = values.assignedTo === 'all' ? students.length : values.assignedTo.length

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? 'Edit assignment' : 'New assignment'}
      size="lg"
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="assignment-form" className="btn-primary">
            {initial ? 'Save changes' : 'Create assignment'}
          </button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="f-title" className="label">
            Title
          </label>
          <input
            {...field('title')}
            className="input"
            value={values.title}
            onChange={(e) => update('title', e.target.value)}
          />
          <ErrorText errors={errors} k="title" />
        </div>

        <div>
          <label htmlFor="f-description" className="label">
            Description
          </label>
          <textarea
            {...field('description')}
            rows={3}
            className="input resize-y"
            value={values.description}
            onChange={(e) => update('description', e.target.value)}
          />
          <ErrorText errors={errors} k="description" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="f-dueDate" className="label">
              Deadline
            </label>
            <input
              {...field('dueDate')}
              type="datetime-local"
              className="input"
              min={initial ? undefined : todayISO()}
              value={values.dueDate}
              onChange={(e) => update('dueDate', e.target.value)}
            />
            <ErrorText errors={errors} k="dueDate" />
          </div>
          <div>
            <label htmlFor="f-driveLink" className="label">
              OneDrive link (submission folder)
            </label>
            <input
              {...field('driveLink')}
              type="url"
              className="input"
              value={values.driveLink}
              onChange={(e) => update('driveLink', e.target.value)}
            />
            <ErrorText errors={errors} k="driveLink" />
          </div>
        </div>

        <label className="label">
          Submission type
          <select
            disabled={!!initial}
            className="input"
            value={values.group ? 'Group' : 'Individual'}
            onChange={(e) => setValues({ ...values, group: e.target.value === 'Group', assignedTo: 'all' })}
          >
            <option>Individual</option>
            <option>Group</option>
          </select>
        </label>
        {!values.group && (
          <fieldset>
            <legend className="label">Assign to</legend>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="assign-mode"
                  checked={values.assignedTo === 'all'}
                  onChange={() => update('assignedTo', 'all')}
                  className="accent-brand-600"
                />
                All students
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="assign-mode"
                  checked={values.assignedTo !== 'all'}
                  onChange={() => update('assignedTo', [])}
                  className="accent-brand-600"
                />
                Selected students
              </label>
            </div>

            {values.assignedTo !== 'all' && (
              <div className="mt-3 grid gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700 sm:grid-cols-2">
                {students.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <input
                      type="checkbox"
                      checked={values.assignedTo.includes(s.id)}
                      onChange={() => toggleStudent(s.id)}
                      className="h-4 w-4 accent-brand-600"
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {selectedCount} student{selectedCount === 1 ? '' : 's'} will receive this assignment.
            </p>
            <ErrorText errors={errors} k="assignedTo" />
          </fieldset>
        )}
      </form>
    </Modal>
  )
}
