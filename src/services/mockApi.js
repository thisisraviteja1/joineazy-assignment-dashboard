// A tiny mock API backed by localStorage.
// It adds a short artificial delay so the UI can show realistic loading states,
// and keeps all persistence logic in one place so it could be swapped for a real API later.

import { SEED_USERS, buildSeedAssignments, buildSeedSubmissions } from '../data/seed'

const STORAGE_KEY = 'jz-dashboard-v1'
const LATENCY_MS = 350

const wait = (ms = LATENCY_MS) => new Promise((resolve) => setTimeout(resolve, ms))

const buildSeedState = () => ({
  users: SEED_USERS,
  assignments: buildSeedAssignments(),
  submissions: buildSeedSubmissions(),
})

const isValidState = (s) =>
  s && Array.isArray(s.users) && Array.isArray(s.assignments) && typeof s.submissions === 'object'

export async function loadState() {
  await wait()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seed = buildSeedState()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
    return seed
  }
  const parsed = JSON.parse(raw) // throws on corrupted data -> handled by caller
  if (!isValidState(parsed)) throw new Error('Saved data is in an unexpected format.')
  return parsed
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export async function resetState() {
  await wait()
  const seed = buildSeedState()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
  return seed
}

export const createId = (prefix) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
