import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from '../../components/LanguageSwitcher/LanguageSwitcher'
import LoginForm from './LoginForm'
import './LoginPage.css'

type Tab = 'manager' | 'client'

export default function LoginPage() {
  const { t } = useTranslation('login')
  const [tab, setTab] = useState<Tab>('manager')

  return (
    <div className="login-layout">
      <aside className="login-brand">
        <div className="brand-top">
          <div className="brand-logo">
            <span className="brand-logo-mark">K</span>
            <span className="brand-logo-text">KONSIS</span>
          </div>
        </div>
        <div className="brand-bottom">
          <h2 className="brand-tagline">{t('brandTagline')}</h2>
          <p className="brand-subtitle">{t('brandSubtitle')}</p>
        </div>
      </aside>

      <main className="login-main">
        <div className="login-topbar">
          <LanguageSwitcher />
        </div>

        <div className="login-content">
          <div className="login-card">
            <h1 className="login-title">{t('title')}</h1>
            <p className="login-hint">{t('subtitle')}</p>

            <div className="login-tabs">
              <button
                className={tab === 'manager' ? 'active' : ''}
                onClick={() => setTab('manager')}
              >
                {t('tabManager')}
              </button>
              <button
                className={tab === 'client' ? 'active' : ''}
                onClick={() => setTab('client')}
              >
                {t('tabClient')}
              </button>
            </div>

            {tab === 'manager' ? (
              <LoginForm endpoint="/auth/manager/login/" redirectTo="/manager" />
            ) : (
              <LoginForm endpoint="/auth/client/login/" redirectTo="/client" />
            )}
          </div>

          <p className="login-footer">© 2026 Konsis</p>
        </div>
      </main>
    </div>
  )
}