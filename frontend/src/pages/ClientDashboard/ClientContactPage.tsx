import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import './ClientContact.css'

const COMPANY = {
  email: 'info@example.com',
  phone: '+994 12 000 00 00',
  address: 'Baku, Azerbaijan',
}

export default function ClientContactPage() {
  const { t } = useTranslation('client')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const body = `${t('ctName')}: ${name}\n${t('ctEmail')}: ${email}\n${t('ctPhone')}: ${phone}\n\n${message}`
    window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(t('ctSubject'))}&body=${encodeURIComponent(body)}`
  }

  return (
    <div className="c-page">
      <h1 className="c-page-title">{t('navContact')}</h1>

      <div className="ct-grid">
        <form className="ct-form" onSubmit={submit}>
          <label>
            {t('ctName')}
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            {t('ctEmail')}
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            {t('ctPhone')}
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label>
            {t('ctMessage')}
            <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
          </label>
          <button type="submit" className="ct-submit">{t('ctSend')}</button>
        </form>

        <aside className="ct-info">
          <h3>{t('ctReachUs')}</h3>
          <div className="ct-info-item">
            <span className="ct-info-label">{t('ctEmail')}</span>
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          </div>
          <div className="ct-info-item">
            <span className="ct-info-label">{t('ctPhone')}</span>
            <a href={`tel:${COMPANY.phone}`}>{COMPANY.phone}</a>
          </div>
          <div className="ct-info-item">
            <span className="ct-info-label">{t('ctAddress')}</span>
            <span>{COMPANY.address}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}