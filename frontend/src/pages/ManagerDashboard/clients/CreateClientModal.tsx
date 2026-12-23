import type { AxiosError } from 'axios'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { createClient } from '../api/clients'
import './CreateClientModal.css'
import './datepicker.css'

interface Props {
  onClose: () => void
  onCreated: () => void
}

export default function CreateClientModal({ onClose, onCreated }: Props) {
  const { t } = useTranslation('manager')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [contact, setContact] = useState('')
  const [phone, setPhone] = useState('')
  const [accessUntil, setAccessUntil] = useState<Date | null>(null)
  const [unlimited, setUnlimited] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await createClient({
        email,
        password,
        company_name: company,
        contact_person: contact,
        phone,
        access_until: unlimited || !accessUntil
          ? null
          : accessUntil.toISOString().slice(0, 10),
        is_unlimited: unlimited,
      })
      onCreated()
      onClose()
    } catch (cause) {
      const data = (cause as AxiosError<Record<string, string[]>>).response?.data
      if (data?.email) setError(data.email[0])
      else if (data?.password) setError(data.password[0])
      else if (data?.access_until) setError(data.access_until[0] ?? data.access_until)
      else setError(t('errorGeneric'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{t('createClientTitle')}</h2>

        <form className="modal-form" onSubmit={submit}>
          <label>
            {t('fieldEmail')} *
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="off"
            />
          </label>

          <label>
            {t('fieldPassword')} *
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="off"
            />
          </label>

          <label>
            {t('fieldCompany')}
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </label>

          <label>
            {t('fieldContact')}
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </label>

          <label>
            {t('fieldPhone')}
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={unlimited}
              onChange={(e) => setUnlimited(e.target.checked)}
            />
            {t('unlimitedAccess')}
          </label>

          {!unlimited && (
            <label>
              {t('accessUntil')} *
              <DatePicker
                selected={accessUntil}
                onChange={(date: Date | null) => setAccessUntil(date)}
                dateFormat="dd.MM.yyyy"
                minDate={new Date()}
                placeholderText={t('accessUntil')}
                className="datepicker-input"
                calendarClassName="konsis-calendar"
                required
              />
            </label>
          )}
          {error && <div className="modal-error">{error}</div>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? t('saving') : t('create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}