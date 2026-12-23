import { useState } from 'react'
import { useApp } from '../../context/AppContext'

// Mock login: pick a seeded user. No real authentication, per the brief.
export default function LoginPage() {
  const { users, login, resetDemoData } = useApp()
  const [role, setRole] = useState('student')

  const visible = users.filter((u) => u.role === role)

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <div className="text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">Welcome back 👋</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Choose a demo account to continue. This is a mock login — no password needed.
        </p>
      </div>

      <div className="card mt-8 p-5 sm:p-6">
        <div
          role="tablist"
          aria-label="Choose role"
          className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
        >
          {[
            { value: 'student', label: '🎓 Student' },
            { value: 'admin', label: '👩‍🏫 Professor' },
          ].map((r) => (
            <button
              key={r.value}
              role="tab"
              aria-selected={role === r.value}
              onClick={() => setRole(r.value)}
              className={`rounded-md py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                role === r.value
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <ul className="mt-5 space-y-2" role="tabpanel">
          {visible.map((u) => (
            <li key={u.id}>
              <button
                onClick={() => login(u.id)}
                className="group flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left transition hover:border-brand-400 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:hover:border-brand-500 dark:hover:bg-brand-500/10"
              >
                <div>
                  <div className="text-sm font-medium">{u.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{u.email}</div>
                </div>
                <span className="text-sm text-brand-600 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-brand-400">
                  Continue →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Data is stored in your browser.{' '}
        <button
          onClick={resetDemoData}
          className="font-medium text-brand-600 underline-offset-2 hover:underline dark:text-brand-400"
        >
          Reset demo data
        </button>
      </p>
    </div>
  )
}
