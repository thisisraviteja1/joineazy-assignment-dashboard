import { useApp } from '../../context/AppContext'

const initials = (name) =>
  name
    .replace(/^(Dr\.|Prof\.)\s*/, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

export default function Header({ theme, onToggleTheme }) {
  const { currentUser, logout } = useApp()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <div
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-600 font-bold text-white"
            aria-hidden="true"
          >
            J
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Assignment Dashboard</div>
            <div className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">Joineazy</div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            onClick={onToggleTheme}
            className="btn-ghost px-2.5"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
          </button>

          {currentUser && (
            <>
              <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-700 sm:flex">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                  {initials(currentUser.name)}
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-medium">{currentUser.name}</div>
                  <div className="text-xs capitalize text-slate-500 dark:text-slate-400">
                    {currentUser.role === 'admin' ? 'Professor' : 'Student'}
                  </div>
                </div>
              </div>
              <button onClick={logout} className="btn-secondary whitespace-nowrap px-3 py-1.5" aria-label="Switch user">
                <span className="hidden sm:inline">Switch user</span>
                <span className="sm:hidden" aria-hidden="true">
                  ⇄ Switch
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
