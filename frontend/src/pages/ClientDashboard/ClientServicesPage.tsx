import { useTranslation } from 'react-i18next'

export default function ClientServicesPage() {
  const { t } = useTranslation('client')
  return (
    <div className="c-page">
      <h1 className="c-page-title">{t('navServicePage')}</h1>
      <p className="c-page-stub">{t('comingSoon')}</p>
    </div>
  )
}