import { isLanguage, languages, useLanguage } from './i18n/language'

export function LanguageSwitcher() {
  const { language, messages, setLanguage } = useLanguage()

  return (
    <label className="language-switch">
      <span aria-hidden="true">{language.toUpperCase()} <i className="language-chevron" /></span>
      <select aria-label={messages.common.language} value={language}
        onChange={(event) => {
          const next = event.currentTarget.value
          if (isLanguage(next)) setLanguage(next)
        }}>
        {Object.entries(languages).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
    </label>
  )
}
