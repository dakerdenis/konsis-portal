import type { AxiosError } from 'axios'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import api from '../../api/client'
import { useAuth } from '../../store/auth'
import './LoginForm.css'

interface Props {
  endpoint: string
  redirectTo: string
}

export default function LoginForm({ endpoint, redirectTo }: Props) {
  const { t } = useTranslation('login')
  const navigate = useNavigate()
  const setUser = useAuth((s) => s.setUser)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post(endpoint, { email, password })
      await useAuth.getState().fetchMe()
      setUser({ id: 0, email: data.email, role: data.role })
      navigate(redirectTo)
    } catch (cause) {
      const status = (cause as AxiosError).response?.status
      if (status === 429) setError(t('errorTooMany'))
      else if (status === 401) setError(t('errorInvalid'))
      else setError(t('errorGeneric'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="login-form" onSubmit={submit}>
      <label>
        {t('email')}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </label>

      <label>
        {t('password')}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
      </label>

      {error && <div className="login-error">{error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? t('loading') : t('submit')}
      </button>
    </form>
  )
}