import { useTranslation } from 'react-i18next'

export default function ClientTermsPage() {
  const { t } = useTranslation('client')
  return (
    <div className="c-page">
      <h1 className="c-page-title">{t('navTerms')}</h1>
      <p className="c-page-stub">{t('comingSoon')}</p>
    </div>
  )
}