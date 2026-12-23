import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { buildSeedState, createId, loadState, resetState, saveState } from '../utils/storage'

const AppContext = createContext(null)
const SESSION_KEY = 'jz-token'

// Share one dashboard state across both roles so submissions update the same records.
export function AppProvider({ children }) {
  const [data, setData] = useState(null) // { users, assignments, submissions }
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return JSON.parse(atob(localStorage.getItem(SESSION_KEY).split('.')[1])).sub
    } catch {
      return null
    }
  })

  // Recover malformed records automatically while keeping storage permission errors actionable.
  const load = useCallback(async (readState) => {
    try {
      const state = await readState()
      setData(state)
      setError(null)
      setStatus('ready')
    } catch (e) {
      if (e instanceof SyntaxError) {
        setData(buildSeedState())
        setError('Saved data was damaged. The demo assignments and accounts have been restored.')
        setStatus('ready')
        return
      }
      setError('Could not access saved data. Allow browser storage and try again.')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void load(loadState)
  }, [load])

  // Show the skeleton while retrying a read or resetting the demo.
  const reload = (readState) => {
    setStatus('loading')
    load(readState)
  }

  // Persist every change so data survives a page refresh.
  useEffect(() => {
    if (status !== 'ready' || !data) return
    try {
      saveState(data)
    } catch {
      setError('Changes could not be saved. Check browser storage. Retrying reloads the last saved data.')
      setStatus('error')
    }
  }, [data, status])

  const currentUser = useMemo(() => data?.users.find((u) => u.id === currentUserId) ?? null, [data, currentUserId])

  // Keep the selected account across refreshes and clear it on logout.
  const switchUser = (userId) => {
    try {
      if (userId)
        localStorage.setItem(SESSION_KEY, 'demo.' + btoa(JSON.stringify({ sub: userId })) + '.' + createId('session'))
      else localStorage.removeItem(SESSION_KEY)
      setCurrentUserId(userId)
    } catch {
      setError('Allow browser storage to switch accounts.')
      setStatus('error')
    }
  }

  // ---- Admin actions -------------------------------------------------------
  const createAssignment = (fields) => {
    const assignment = {
      ...fields,
      id: createId('as'),
      createdBy: currentUserId,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setData((d) => ({ ...d, assignments: [assignment, ...d.assignments] }))
    return assignment
  }

  // Replace only the owner's matching assignment so other records are unchanged.
  const updateAssignment = (id, fields) => {
    setData((d) => ({
      ...d,
      assignments: d.assignments.map((a) =>
        // Only the professor who created it may edit it.
        a.id === id && a.createdBy === currentUserId ? { ...a, ...fields } : a,
      ),
    }))
  }

  // Remove the assignment and its submissions together to avoid orphaned records.
  const deleteAssignment = (id) => {
    setData((d) => {
      const target = d.assignments.find((a) => a.id === id)
      if (!target || target.createdBy !== currentUserId) return d
      const { [id]: _removed, ...restSubmissions } = d.submissions
      return { ...d, assignments: d.assignments.filter((a) => a.id !== id), submissions: restSubmissions }
    })
  }

  // ---- Student actions -----------------------------------------------------
  const markSubmitted = (assignmentId) => {
    const a = data.assignments.find((a) => a.id === assignmentId)
    const team = data.groups.find((g) => g.course === a?.course && g.members[0] === currentUserId)
    const key = a?.group ? team?.id : currentUserId
    if (
      !a ||
      !key ||
      currentUser.role !== 'student' ||
      data.submissions[a.id]?.[key] ||
      (a.assignedTo !== 'all' && !a.assignedTo.includes(currentUserId))
    )
      return
    setData((d) => ({
      ...d,
      submissions: {
        ...d.submissions,
        [assignmentId]: { ...(d.submissions[assignmentId] || {}), [key]: new Date().toISOString() },
      },
    }))
  }

  const register = (fields) => {
    const id = createId('user')
    setData((d) => ({ ...d, users: [...d.users, { ...fields, id }] }))
    switchUser(id)
  }
  const join = (course, id, name) =>
    setData((d) => {
      if (
        currentUser.role !== 'student' ||
        d.groups.some((g) => g.course === course && g.members.includes(currentUserId))
      )
        return d
      const groups = id
        ? d.groups.map((g) =>
            g.id === id && g.course === course ? { ...g, members: [...g.members, currentUserId] } : g,
          )
        : [...d.groups, { course, id: createId('team'), name, members: [currentUserId] }]
      return { ...d, groups }
    })
  const value = {
    register,
    join,
    groups: data?.groups ?? [],
    status,
    error,
    retry: () => reload(loadState),
    users: data?.users ?? [],
    students: data?.users.filter((u) => u.role === 'student') ?? [],
    assignments: data?.assignments ?? [],
    submissions: data?.submissions ?? {},
    currentUser,
    login: switchUser,
    logout: () => switchUser(null),
    createAssignment,
    updateAssignment,
    deleteAssignment,
    markSubmitted,
    resetDemoData: () => reload(resetState),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// Access shared state and report a missing provider early.
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
