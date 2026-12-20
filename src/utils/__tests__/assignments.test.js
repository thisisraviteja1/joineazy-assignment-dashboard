import { describe, expect, it } from 'vitest'
import { applyFilters, getAssignedStudentIds, isAssignedTo, studentStatus } from '../assignments'
import { daysUntil, relativeDue } from '../dates'

const iso = (offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const students = [{ id: 's1' }, { id: 's2' }, { id: 's3' }]
const all = {
  id: 'a',
  title: 'Alpha',
  description: 'first',
  dueDate: iso(3),
  assignedTo: 'all',
  createdAt: '2026-01-01',
}
const some = {
  id: 'b',
  title: 'Beta',
  description: 'second',
  dueDate: iso(-1),
  assignedTo: ['s2'],
  createdAt: '2026-01-02',
}

describe('assignment targeting', () => {
  it('resolves "all" to every student', () => {
    expect(getAssignedStudentIds(all, students)).toEqual(['s1', 's2', 's3'])
  })
  it('only targets selected students', () => {
    expect(isAssignedTo(some, 's2')).toBe(true)
    expect(isAssignedTo(some, 's1')).toBe(false)
  })
})

describe('studentStatus', () => {
  it('is submitted when a submission exists', () => {
    expect(studentStatus(some, { b: { s2: '2026-01-01T00:00:00Z' } }, 's2')).toBe('submitted')
  })
  it('is overdue past the due date', () => {
    expect(studentStatus(some, {}, 's2')).toBe('overdue')
  })
  it('is pending before the due date', () => {
    expect(studentStatus(all, {}, 's1')).toBe('pending')
  })
})

describe('applyFilters', () => {
  const getStatus = (a) => (a.id === 'a' ? 'pending' : 'overdue')
  it('searches title and description', () => {
    expect(applyFilters([all, some], { query: 'second', status: 'all', sort: 'due-asc' }, getStatus)).toEqual([some])
  })
  it('filters by status', () => {
    expect(applyFilters([all, some], { query: '', status: 'pending', sort: 'due-asc' }, getStatus)).toEqual([all])
  })
  it('sorts by due date', () => {
    const ids = applyFilters([all, some], { query: '', status: 'all', sort: 'due-asc' }, getStatus).map((a) => a.id)
    expect(ids).toEqual(['b', 'a'])
  })
})

describe('dates', () => {
  it('computes days until due', () => {
    expect(daysUntil(iso(2))).toBe(2)
    expect(relativeDue(iso(0))).toBe('Due today')
    expect(relativeDue(iso(-3))).toBe('Overdue by 3 days')
  })
})
