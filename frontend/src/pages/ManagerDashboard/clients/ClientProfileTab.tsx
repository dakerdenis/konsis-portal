import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

import {
  updateClient,
  deleteClient,
  type ClientDetail,
} from '../api/clients'
import './datepicker.css'

interface Props {
  client: ClientDetail
  onSaved: () => void
}

export default function ClientProfileTab({ client, onSaved }: Props) {
  const { t } = useTranslation('manager')
  const navigate = useNavigate()

  const [company, setCompany] = useState(client.company_name)
  const [contact, setContact] = useState(client.contact_person)
  const [phone, setPhone] = useState(client.phone)
  const [active, setActive] = useState(client.is_active)
  const [unlimited, setUnlimited] = useState(client.is_unlimited)
  const [accessUntil, setAccessUntil] = useState<Date | null>(
    client.access_until ? new Date(client.access_until) : null
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      await updateClient(client.id, {
        company_name: company,
        contact_person: contact,
        phone,
        is_active: active,
        is_unlimited: unlimited,
        access_until: unlimited || !accessUntil
          ? null
          : accessUntil.toISOString().slice(0, 10),
      })
      setSaved(true)
      onSaved()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(t('confirmDelete', { email: client.email }))) return
    await deleteClient(client.id)
    navigate('/manager/clients')
  }

  return (
    <form className="profile-form" onSubmit={submit}>
      <div className="profile-grid">
        <label>
          {t('fieldEmail')}
          <input type="email" value={client.email} disabled />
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
      </div>

      <label className="profile-checkbox">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />
        {t('activeLabel')}
      </label>
      <label className="profile-checkbox">
        <input
          type="checkbox"
          checked={unlimited}
          onChange={(e) => setUnlimited(e.target.checked)}
        />
        {t('unlimitedAccess')}
      </label>

      {!unlimited && (
        
        <label className="profile-access-date">
          <br />
          {t('accessUntil')}
          <DatePicker
            selected={accessUntil}
            onChange={(date: Date | null) => setAccessUntil(date)}
            dateFormat="dd.MM.yyyy"
            minDate={new Date()}
            placeholderText={t('accessUntil')}
            className="datepicker-input"
            calendarClassName="konsis-calendar"
          />
        </label>
      )}
      <div className="profile-actions">
        <button type="button" className="btn-danger" onClick={handleDelete}>
          {t('deleteClient')}
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? t('saving') : saved ? t('savedLabel') : t('save')}
        </button>
      </div>
    </form>
  )
}