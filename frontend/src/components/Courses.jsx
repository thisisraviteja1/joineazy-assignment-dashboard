import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { courses } from '../data/seed'
import { applyFilters, isAssignedTo } from '../utils/assignments'
import { isOverdue, formatDateTime as time } from '../utils/dates'
import ProgressBar from './common/ProgressBar'
import Modal from './common/Modal'
import FilterBar from './common/FilterBar'
import Toast from './common/Toast'
import AssignmentForm from './AssignmentForm'

function Teams({ teams, team, course, notify }) {
  const { join, students } = useApp()
  const [name, set] = useState('')
  const members = (g) =>
    g.members.map((id, i) => students.find((s) => s.id === id).name + (i ? '' : ' (leader)')).join(', ')
  if (team)
    return (
      <p className="card p-4">
        <b>{team.name}</b> · {members(team)}
      </p>
    )
  return (
    <div className="space-y-4">
      {teams.map((g) => (
        <div key={g.id}>
          <button
            className="btn-secondary mr-2"
            onClick={() => {
              join(course, g.id)
              notify('Joined ' + g.name)
            }}
          >
            Join {g.name}
          </button>
          {members(g)}
        </div>
      ))}
      <label>
        New group name
        <input className="input" maxLength="35" value={name} onChange={(e) => set(e.target.value)} />
      </label>
      <button
        className="btn-primary mt-3"
        disabled={!name.trim() || teams.some((g) => g.name.toLowerCase() === name.trim().toLowerCase())}
        onClick={() => {
          join(course, null, name.trim())
          notify('Group created')
        }}
      >
        Create group
      </button>
    </div>
  )
}
const options = ['All', 'Pending', 'Submitted', 'Overdue'].map((label) => ({ label, value: label.toLowerCase() }))
const defaults = { query: '', status: 'all', sort: 'due-asc' }
export default function Courses() {
  const {
    students,
    groups,
    assignments,
    currentUser: u,
    submissions,
    markSubmitted,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  } = useApp()
  const admin = u.role === 'admin'
  const [course, select] = useState(null),
    [filters, filter] = useState(defaults),
    [modal, show] = useState(null),
    [toast, say] = useState('')
  function notify(msg) {
    say(msg)
    show(null)
  }
  const list = (i) =>
    assignments.filter((a) => a.course === i && (admin ? a.createdBy === u.id : isAssignedTo(a, u.id)))
  const mine = (i) => groups.find((g) => g.course === i && g.members.includes(u.id))
  const teams = groups.filter((g) => g.course === course),
    team = mine(course)
  const leader = (g) => students.find((s) => s.id === g.members[0]).name
  function stats(a) {
    const roster = admin
      ? a.group
        ? groups.filter((g) => g.course === a.course)
        : students.filter((s) => isAssignedTo(a, s.id))
      : [a.group ? mine(a.course) : u]
    const records = submissions[a.id] || {}
    const count = roster.filter((r) => records[r?.id]).length,
      total = roster.length
    const status = count && count === total ? 'submitted' : isOverdue(a.dueDate) ? 'overdue' : 'pending'
    return { roster, records, count, total, status }
  }
  function summary(i) {
    const items = list(i),
      done = items.filter((a) => stats(a).status === 'submitted').length
    return (
      <ProgressBar value={done} total={items.length} label={done + ' of ' + items.length + ' assignments complete'} />
    )
  }
  const visible = applyFilters(list(course), filters, (a) => stats(a).status)
  const manage = (
    <button className="btn-secondary" onClick={() => show({ action: 'Create or join a group' })}>
      Create or join a group
    </button>
  )
  const close = () => show(null)
  const { action, item } = modal || {}
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {course === null ? (
        <>
          <p className="text-sm font-semibold tracking-widest text-brand-500">
            {admin ? 'TEACHING' : 'STUDENT'} / THIS SEMESTER
          </p>
          <h1 className="text-3xl font-bold">My courses</h1>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((name, i) =>
              (admin && u.id === '0' && i === 2) || (admin && u.id === '1' && i !== 2) ? null : (
                <button
                  key={name}
                  className="card text-left overflow-hidden hover:-translate-y-1 hover:shadow-lg transition"
                  onClick={() => {
                    select(i)
                    filter(defaults)
                  }}
                >
                  <div
                    style={{ backgroundColor: ['#4338ca', '#08665d', '#933461'][i] }}
                    className="relative overflow-hidden p-6 text-white"
                  >
                    <div className="absolute -right-10 -top-16 w-44 h-44 rounded-full border-[24px] border-white/10 ring-[20px] ring-white/10" />
                    <b className="text-xs tracking-widest">IT 30{i + 1}　↗</b>
                    <h2 className="text-xl font-bold mt-10">{name}</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <p>
                      {list(i).length} assignments · {list(i).filter((a) => stats(a).status === 'overdue').length}{' '}
                      overdue
                    </p>
                    {summary(i)}
                  </div>
                </button>
              ),
            )}
          </div>
        </>
      ) : (
        <>
          <button className="btn-secondary" onClick={() => select(null)}>
            ← My courses
          </button>
          <div className="flex flex-wrap gap-4 justify-between">
            <h1 className="text-3xl font-bold">{courses[course]}</h1>
            {admin ? (
              <button className="btn-primary" onClick={() => show({ action: 'form' })}>
                New assignment
              </button>
            ) : team ? (
              <Teams team={team} />
            ) : (
              manage
            )}
          </div>
          {summary(course)}
          <FilterBar filters={filters} onChange={filter} statusOptions={options} />
          {!visible.length && <p className="card p-8">No assignments to show.</p>}
          {visible.map((a) => {
            const { roster, records, count, total, status } = stats(a)
            return (
              <article className="card p-5 space-y-3" key={a.id}>
                <div className="flex gap-3 flex-wrap text-sm font-semibold">
                  <span className="text-brand-500">{a.group ? 'Group' : 'Individual'}</span>
                  <span>Due {time(a.dueDate)}</span>
                  <span
                    className={
                      status === 'overdue'
                        ? 'text-red-600 bg-red-50 px-2 rounded'
                        : status === 'submitted'
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                    }
                  >
                    {status === 'submitted' ? '✓ Submitted' : status === 'overdue' ? 'Overdue' : 'Pending'}
                  </span>
                </div>
                <h2 className="text-xl font-bold">{a.title}</h2>
                <p>{a.description}</p>
                <a
                  className="inline-block underline text-brand-500"
                  href={a.driveLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open OneDrive ↗
                </a>
                {admin ? (
                  <>
                    <ProgressBar
                      value={count}
                      total={total}
                      label={count + ' / ' + total + (a.group ? ' groups' : ' students') + ' submitted'}
                    />
                    <div className="flex flex-wrap gap-2">
                      {['Track submissions', 'Edit', 'Delete'].map((label) => (
                        <button
                          key={label}
                          className="btn-secondary"
                          onClick={() => show({ action: label === 'Edit' ? 'form' : label, item: a })}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : count ? (
                  <p className="font-medium text-emerald-600">
                    Acknowledged {a.group ? 'by ' + leader(team) + ' ' : ''}on {time(records[roster[0].id])}
                  </p>
                ) : a.group && !team ? (
                  <>
                    <p>You are not part of any group. Create or join one to submit this assignment.</p>
                    {manage}
                  </>
                ) : a.group && team.members[0] !== u.id ? (
                  <p>Only {leader(team)}, your group leader, can acknowledge.</p>
                ) : (
                  <div>
                    <button className="btn-primary" onClick={() => show({ action: 'Confirm submission', item: a })}>
                      Yes, I have submitted
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </>
      )}
      {action === 'form' ? (
        <AssignmentForm
          initial={item}
          students={students}
          onClose={close}
          onSave={(fields) => {
            if (item) updateAssignment(item.id, fields)
            else createAssignment({ ...fields, course })
            notify('Assignment saved')
          }}
        />
      ) : (
        modal && (
          <Modal open title={action} onClose={close}>
            {!item ? (
              <Teams {...{ teams, team, course, notify }} />
            ) : (
              <div className="space-y-4">
                <b>{item.title}</b>
                {action === 'Track submissions' ? (
                  <>
                    {!stats(item).total && <p>No groups yet.</p>}
                    {stats(item).roster.map((r) => (
                      <p key={r.id}>
                        {r.name} {item.group && '· ' + leader(r)} —{' '}
                        {stats(item).records[r.id] ? '✓ ' + time(stats(item).records[r.id]) : 'Pending'}
                      </p>
                    ))}
                  </>
                ) : action === 'Delete' ? (
                  <button
                    className="btn-danger block"
                    onClick={() => {
                      deleteAssignment(item.id)
                      notify('Assignment deleted')
                    }}
                  >
                    Delete permanently
                  </button>
                ) : (
                  <>
                    <p>Have you uploaded the work to OneDrive{item.group ? ' for your entire group' : ''}?</p>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        markSubmitted(item.id)
                        notify('Submission acknowledged')
                      }}
                    >
                      Confirm
                    </button>
                  </>
                )}
              </div>
            )}
          </Modal>
        )
      )}
      <Toast message={toast} onDone={() => say('')} />
    </div>
  )
}
