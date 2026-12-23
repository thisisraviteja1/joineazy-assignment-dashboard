import { AppProvider, useApp } from './context/AppContext'
import { useTheme } from './hooks/useTheme'
import Header from './components/layout/Header'
import LoginPage from './components/auth/LoginPage'
import StudentDashboard from './components/StudentDashboard'
import AdminDashboard from './components/AdminDashboard'
import LoadingState from './components/common/LoadingState'
import ErrorState from './components/common/ErrorState'

// Choose the active dashboard only once saved data is available.
function AppContent() {
  const { status, error, retry, resetDemoData, currentUser } = useApp()

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <LoadingState />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="px-4 py-16">
        <ErrorState message={error} onRetry={retry} onReset={resetDemoData} />
      </div>
    )
  }

  return (
    <>
      {error && (
        <p role="alert" className="mx-auto max-w-xl rounded-lg bg-amber-100 p-4 text-sm text-amber-950">
          {error}
        </p>
      )}
      {!currentUser ? <LoginPage /> : currentUser.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />}
    </>
  )
}

// Render the shared header and provide dashboard state to both roles.
export default function App() {
  const { theme, toggleTheme } = useTheme()
  return (
    <AppProvider>
      <div className="min-h-screen">
        <Header theme={theme} onToggleTheme={toggleTheme} />
        <main>
          <AppContent />
        </main>
      </div>
    </AppProvider>
  )
}
