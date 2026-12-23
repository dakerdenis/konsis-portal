import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../store/auth'
import LanguageSwitcher from '../../components/LanguageSwitcher/LanguageSwitcher'
import './ManagerSidebar.css'

export default function ManagerSidebar() {
  const { t } = useTranslation('manager')
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <aside className="m-sidebar">
      <div className="m-sidebar-brand">
        <span className="m-sidebar-mark">K</span>
        <span className="m-sidebar-name">KONSIS</span>
      </div>

      <nav className="m-sidebar-nav">
        <NavLink
          to="/manager"
          end
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          {t('navCatalog')}
        </NavLink>
        <NavLink
          to="/manager/clients"
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          {t('navClients')}
        </NavLink>
      </nav>

      <div className="m-sidebar-footer">
        <LanguageSwitcher />
        <div className="m-sidebar-user">{user?.email}</div>
        <button className="m-logout" onClick={handleLogout}>
          {t('logout')}
        </button>
      </div>
    </aside>
  )
}
