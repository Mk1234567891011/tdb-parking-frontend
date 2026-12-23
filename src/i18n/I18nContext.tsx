import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  translations,
  type Language,
  type TranslationDictionary,
} from './translations'

const LANGUAGE_STORAGE_KEY = 'tdb-parking-lang'

interface I18nContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: TranslationDictionary
}

const DEFAULT_CONTEXT: I18nContextValue = {
  language: 'en',
  setLanguage: () => {},
  t: translations.en,
}

const I18nContext = createContext<I18nContextValue>(DEFAULT_CONTEXT)

function readStoredLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === 'en' || stored === 'ml') {
      return stored
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((nextLang: Language) => {
    setLanguageState(nextLang)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang)
    } catch {
      // Ignore storage access errors
    }
  }, [])

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
      }}
    >
      {children}
    </I18nContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nContextValue {
  return useContext(I18nContext)
}
