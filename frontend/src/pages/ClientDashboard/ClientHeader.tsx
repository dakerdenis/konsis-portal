import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../store/auth'
import LanguageSwitcher from '../../components/LanguageSwitcher/LanguageSwitcher'

export default function ClientHeader() {
  const { t } = useTranslation('client')
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="c-header">
      <div className="c-header-inner">
        <div className="c-brand">
          <span className="c-brand-mark">K</span>
          <span className="c-brand-name">KONSIS</span>
        </div>
        <div className="c-header-actions">
          <LanguageSwitcher />
          <span className="c-header-user">{user?.email}</span>
          <button className="c-logout" onClick={handleLogout}>
            {t('logout')}
          </button>
        </div>
      </div>
    </header>
  )
}