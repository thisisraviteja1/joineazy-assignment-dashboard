import { isOverdue } from './dates'

// Resolve which student ids an assignment targets ('all' means every student).
export const getAssignedStudentIds = (assignment, students) =>
  assignment.assignedTo === 'all' ? students.map((s) => s.id) : assignment.assignedTo

export const isAssignedTo = (assignment, studentId) =>
  assignment.assignedTo === 'all' || assignment.assignedTo.includes(studentId)

export const hasSubmitted = (submissions, assignmentId, studentId) =>
  Boolean(submissions[assignmentId]?.[studentId])

// Status shown to a student for one assignment.
export const studentStatus = (assignment, submissions, studentId) => {
  if (hasSubmitted(submissions, assignment.id, studentId)) return 'submitted'
  return isOverdue(assignment.dueDate) ? 'overdue' : 'pending'
}

// Search / filter / sort shared by both dashboards.
export function applyFilters(list, { query, status, sort }, getStatus) {
  const q = query.trim().toLowerCase()
  let out = list.filter((a) => {
    const matchesQuery = !q || a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
    const matchesStatus = status === 'all' || getStatus(a) === status
    return matchesQuery && matchesStatus
  })
  out = [...out].sort((a, b) => {
    switch (sort) {
      case 'due-desc':
        return b.dueDate.localeCompare(a.dueDate)
      case 'title':
        return a.title.localeCompare(b.title)
      case 'newest':
        return (b.createdAt || '').localeCompare(a.createdAt || '')
      case 'due-asc':
      default:
        return a.dueDate.localeCompare(b.dueDate)
    }
  })
  return out
}
