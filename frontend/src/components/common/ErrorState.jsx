export default function ErrorState({ message, onRetry, onReset }) {
  return (
    <div role="alert" className="card mx-auto max-w-md border-red-200 p-6 text-center dark:border-red-900">
      <div className="text-4xl" aria-hidden="true">
        ⚠️
      </div>
      <h2 className="mt-2 text-lg font-semibold">Something went wrong</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{message}</p>
      <div className="mt-5 flex justify-center gap-2">
        <button className="btn-secondary" onClick={onRetry}>
          Try again
        </button>
        {onReset && (
          <button className="btn-danger" onClick={onReset}>
            Reset demo data
          </button>
        )}
      </div>
    </div>
  )
}
