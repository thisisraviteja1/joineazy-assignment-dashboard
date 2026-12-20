// Search + status filter + sort controls, shared by the student and admin views.
export default function FilterBar({ filters, onChange, statusOptions }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value })

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <label htmlFor="search" className="sr-only">
          Search assignments
        </label>
        <span
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        >
          🔍
        </span>
        <input
          id="search"
          type="search"
          className="input pl-9"
          placeholder="Search by title or description…"
          value={filters.query}
          onChange={set('query')}
        />
      </div>
      <div className="flex gap-2">
        <label htmlFor="status-filter" className="sr-only">
          Filter by status
        </label>
        <select id="status-filter" className="input sm:w-40" value={filters.status} onChange={set('status')}>
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <label htmlFor="sort" className="sr-only">
          Sort assignments
        </label>
        <select id="sort" className="input sm:w-44" value={filters.sort} onChange={set('sort')}>
          <option value="due-asc">Due date (soonest)</option>
          <option value="due-desc">Due date (latest)</option>
          <option value="newest">Newest first</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>
    </div>
  )
}
