// A tiny mock API backed by localStorage.
// It adds a short artificial delay so the UI can show realistic loading states,
// and keeps all persistence logic in one place so it could be swapped for a real API later.

import { groups, SEED_USERS, buildSeedAssignments, buildSeedSubmissions } from '../data/seed'

const STORAGE_KEY = 'jz-dashboard-v2'
const LATENCY_MS = 350

const wait = (ms = LATENCY_MS) => new Promise((resolve) => setTimeout(resolve, ms))

// Create a fresh set of examples for first use and reset.
export const buildSeedState = () => ({
  users: SEED_USERS,
  groups,
  assignments: buildSeedAssignments(),
  submissions: buildSeedSubmissions(),
})

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isText = (value) => typeof value === 'string' && value.trim().length > 0

// Check the fields used by the cards and filters before rendering.
function isAssignment(a) {
  if (!isRecord(a)) return false
  const fields = [a.id, a.title, a.description, a.driveLink, a.dueDate, a.createdBy, a.createdAt]
  const validAudience = a.assignedTo === 'all' || (Array.isArray(a.assignedTo) && a.assignedTo.every(isText))
  return fields.every(isText) && validAudience && /^https?:\/\//i.test(a.driveLink)
}

// Reject incomplete accounts, assignments or submission maps before rendering.
function isValidState(state) {
  if (!isRecord(state)) return false
  const { users, assignments, submissions } = state
  if (!Array.isArray(users) || !Array.isArray(state.groups) || users.length < SEED_USERS.length) return false
  if (
    !SEED_USERS.every((seed) =>
      users.some((u) => u?.id === seed.id && u.role === seed.role && isText(u.name) && isText(u.email)),
    )
  )
    return false
  if (!Array.isArray(assignments) || !assignments.every(isAssignment)) return false
  return (
    isRecord(submissions) &&
    Object.values(submissions).every((group) => isRecord(group) && Object.values(group).every(isText))
  )
}

// Seed an empty browser or validate its existing dashboard.
export async function loadState() {
  await wait()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) {
    const seed = buildSeedState()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }
  const parsed = JSON.parse(raw) // throws on corrupted data -> handled by caller
  if (!isValidState(parsed)) throw new SyntaxError('Saved data is in an unexpected format.')
  return parsed
}

// Store the shared snapshot so a refresh preserves changes.
export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

// Replace saved work with a fresh demo for the next walkthrough.
export async function resetState() {
  await wait()
  const seed = buildSeedState()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
  return seed
}

// Give new records stable keys for editing and tracking submissions.
export const createId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
