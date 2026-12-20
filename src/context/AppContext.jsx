import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { createId, loadState, resetState, saveState } from '../services/mockApi'

const AppContext = createContext(null)
const SESSION_KEY = 'jz-session-user'

export function AppProvider({ children }) {
  const [data, setData] = useState(null) // { users, assignments, submissions }
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState(null)
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return localStorage.getItem(SESSION_KEY)
    } catch {
      return null
    }
  })

  const load = useCallback(async () => {
    setStatus('loading')
    setError(null)
    try {
      const state = await loadState()
      setData(state)
      setStatus('ready')
    } catch (e) {
      setError(e.message || 'Could not load saved data.')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Persist every change so data survives a page refresh.
  useEffect(() => {
    if (status === 'ready' && data) saveState(data)
  }, [data, status])

  const currentUser = useMemo(
    () => data?.users.find((u) => u.id === currentUserId) ?? null,
    [data, currentUserId],
  )

  const login = (userId) => {
    localStorage.setItem(SESSION_KEY, userId)
    setCurrentUserId(userId)
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setCurrentUserId(null)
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

  const updateAssignment = (id, fields) => {
    setData((d) => ({
      ...d,
      assignments: d.assignments.map((a) =>
        // Only the professor who created it may edit it.
        a.id === id && a.createdBy === currentUserId ? { ...a, ...fields } : a,
      ),
    }))
  }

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
    setData((d) => ({
      ...d,
      submissions: {
        ...d.submissions,
        [assignmentId]: { ...(d.submissions[assignmentId] || {}), [currentUserId]: new Date().toISOString() },
      },
    }))
  }

  const resetDemoData = async () => {
    setStatus('loading')
    const state = await resetState()
    setData(state)
    setStatus('ready')
  }

  const value = {
    status,
    error,
    retry: load,
    users: data?.users ?? [],
    students: data?.users.filter((u) => u.role === 'student') ?? [],
    assignments: data?.assignments ?? [],
    submissions: data?.submissions ?? {},
    currentUser,
    login,
    logout,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    markSubmitted,
    resetDemoData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
