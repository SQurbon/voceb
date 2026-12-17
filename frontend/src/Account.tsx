import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { apiPost } from './api'

export type User = { id: number; email: string }

export function Account({ mode, user, onSignIn }: {
  mode: 'login' | 'register'; user: User | null; onSignIn: (user: User) => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const register = mode === 'register'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      const { user } = await apiPost<{ user: User }>(`/api/auth/${mode}`, {
        email: form.get('email'), password: form.get('password'),
      })
      onSignIn(user)
      navigate('/mashq', { replace: true })
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Qayta urinib ko‘ring.')
    } finally {
      setPending(false)
    }
  }

  if (user) return <Navigate to="/mashq" replace />
  return <main className="page-content">
    <div className="page-heading"><h1>{register ? 'Ro‘yxatdan o‘tish' : 'Kirish'}</h1></div>
    <form className="panel practice-form" onSubmit={submit}>
      <div className="filters account-fields">
        <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Parol<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'}
          minLength={8} maxLength={128} required /></label>
      </div>
      <button className="button primary" disabled={pending}>{pending ? 'Kutilmoqda…' : register ? 'Hisob yaratish' : 'Kirish'}</button>
      {error && <p role="alert">{error}</p>}
      <Link className="text-link" to={register ? '/kirish' : '/royxatdan-otish'}>
        {register ? 'Hisobim bor' : 'Ro‘yxatdan o‘tish'}
      </Link>
    </form>
  </main>
}
