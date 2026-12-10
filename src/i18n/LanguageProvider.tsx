import { useLayoutEffect, useState, type ReactNode } from 'react'
import { en, type Messages } from './en'
import { isLanguage, LanguageContext, type Language } from './language'
import { ru } from './ru'
import { uz } from './uz'

const catalogs: Record<Language, Messages> = { uz, ru, en }
const storageKey = 'portfolio-language'

function readLanguage(): Language {
  try {
    const stored = localStorage.getItem(storageKey)
    if (isLanguage(stored)) return stored
  } catch {
    // Language switching still works for this visit when storage is unavailable.
  }

  return 'uz'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState(readLanguage)
  const messages = catalogs[language]

  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.querySelector('meta[name="description"]')?.setAttribute('content', messages.common.description)
  }, [language, messages])

  function setLanguage(next: Language) {
    updateLanguage(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // The selected language is already active in this tab.
    }
  }

  return <LanguageContext.Provider value={{ language, messages, setLanguage }}>{children}</LanguageContext.Provider>
}
