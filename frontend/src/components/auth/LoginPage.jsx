import { useState } from 'react'
import { useApp } from '../../context/AppContext'
export default function LoginPage() {
  const { users, register, login } = useApp()
  const [signup, mode] = useState(false),
    [error, warn] = useState('')
  function submit(e) {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.target))
    fields.email = fields.email.trim().toLowerCase()
    const user = users.find((u) => u.email === fields.email)
    if (!signup)
      return user && user.password === fields.password ? login(user.id) : warn('Email or password is incorrect.')
    fields.name = fields.name.trim()
    if (!fields.name || !fields.password.trim()) return warn('Enter a name and a nonblank password.')
    if (user) return warn('This email is already registered.')
    register(fields)
  }
  return (
    <div className="mx-auto grid max-w-4xl md:grid-cols-2 p-4 mt-6 md:mt-20">
      <section className="bg-indigo-950 text-white p-8 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none">
        <p className="text-indigo-200 text-xs tracking-widest font-bold">JOINEAZY / CAMPUS</p>
        <h1 className="text-4xl font-bold tracking-tight my-6">
          Your semester,
          <br />
          in one place.
        </h1>
        <p className="text-indigo-200 mb-4">Explore a demo account</p>
        {['Professor', 'Group leader', 'Member', 'No group'].map((label, i) => {
          const u = users[[0, 2, 3, 4][i]]
          return (
            <button
              key={label}
              className="flex justify-between text-sm w-full rounded-xl bg-white/10 hover:bg-white/20 transition mb-2 p-3"
              onClick={() => {
                mode(false)
                warn('')
                requestAnimationFrame(() => {
                  const form = document.querySelector('form')
                  form.elements.email.value = u.email
                  form.elements.password.value = u.password
                  form.querySelector('button').focus()
                })
              }}
            >
              <b>{u.name}</b>
              <span>{label} →</span>
            </button>
          )
        })}
      </section>
      <form onSubmit={submit} key={String(signup)} className="card p-8 space-y-5 flex flex-col justify-center">
        <h2 className="text-2xl font-bold">{signup ? 'Create account' : 'Welcome back'}</h2>
        {signup && (
          <>
            <label>
              Name
              <input className="input" name="name" required maxLength="45" />
            </label>
            <label>
              Role
              <select className="input" name="role">
                <option value="student">Student</option>
                <option value="admin">Professor</option>
              </select>
            </label>
          </>
        )}
        <label>
          Email
          <input required className="input" name="email" type="email" />
        </label>
        <label>
          Password · 6+ characters
          <input className="input" name="password" type="password" minLength="6" required />
        </label>
        {error && (
          <p role="alert" className="text-red-500">
            {error}
          </p>
        )}
        <button className="btn-primary">{signup ? 'Register' : 'Log in'}</button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            warn('')
            mode(!signup)
          }}
        >
          {signup ? 'Back to login' : 'Register an account'}
        </button>
        <small>Local demo only. Use a practice password.</small>
      </form>
    </div>
  )
}
