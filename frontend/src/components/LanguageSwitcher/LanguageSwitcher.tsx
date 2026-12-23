import { useTranslation } from 'react-i18next'
import './LanguageSwitcher.css'

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const change = (lng: string) => {
    i18n.changeLanguage(lng)
    localStorage.setItem('konsis_lang', lng)
  }

  return (
    <div className="lang-switcher">
      <button
        className={i18n.language === 'az' ? 'active' : ''}
        onClick={() => change('az')}
      >
        AZ
      </button>
      <button
        className={i18n.language === 'en' ? 'active' : ''}
        onClick={() => change('en')}
      >
        EN
      </button>
    </div>
  )
}