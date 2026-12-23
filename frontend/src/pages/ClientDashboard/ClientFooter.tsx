import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export default function ClientFooter() {
  const { t } = useTranslation('client')
  const year = new Date().getFullYear()

  return (
    <footer className="c-footer">
      <div className="c-footer-inner">
        <div className="c-footer-brand">
          <span className="c-brand-mark">K</span>
          <div>
            <div className="c-footer-name">KONSIS</div>
            <div className="c-footer-tag">{t('footerTagline')}</div>
          </div>
        </div>

        <nav className="c-footer-nav">
          <Link to="/client">{t('navServices')}</Link>
          <Link to="/client/faq">{t('navFaq')}</Link>
          <Link to="/client/terms">{t('navTerms')}</Link>
          <Link to="/client/services">{t('navServicePage')}</Link>
          <Link to="/client/contact">{t('navContact')}</Link>
        </nav>

        <div className="c-footer-copy">© {year} Konsis. {t('footerRights')}</div>
      </div>
    </footer>
  )
}