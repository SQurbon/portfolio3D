import { createContext, useContext } from 'react'
import type { Messages } from './en'

export const languages = {
  uz: 'O‘zbekcha',
  ru: 'Русский',
  en: 'English',
} as const

export type Language = keyof typeof languages

export function isLanguage(value: string | null): value is Language {
  return value === 'uz' || value === 'ru' || value === 'en'
}

export const LanguageContext = createContext<{
  language: Language
  messages: Messages
  setLanguage: (language: Language) => void
} | null>(null)

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('LanguageProvider is missing.')
  return context
}
