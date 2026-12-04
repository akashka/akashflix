import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  connectLinks,
  education,
  experience,
  featured,
  githubProjects,
  profile,
  projects,
  recommendations,
  rows,
  skills,
} from '../data/profile'
import { languageByCode, rtlLanguageCodes } from './languages'
import { mapStrings, readTranslationCache, shouldSkipTranslation, translateMany } from './translate'

const STORAGE_KEY = 'akashflix-lang'

interface LanguageContextValue {
  lang: string
  translating: boolean
  error: string | null
  setLanguage: (code: string) => void
  t: (text: string) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readLang() {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'en'
  } catch {
    return 'en'
  }
}

const sourceContent = {
  profile,
  featured,
  experience,
  projects,
  githubProjects,
  skills,
  education,
  recommendations,
  rows,
  connectLinks,
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState(readLang)
  const [dict, setDict] = useState<Record<string, string>>(() =>
    readLang() === 'en' ? {} : readTranslationCache(readLang()),
  )
  const [translating, setTranslating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const pending = useRef(new Set<string>())
  const timer = useRef(0)
  const langRef = useRef(lang)
  langRef.current = lang

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTick((value) => value + 1), 40)
  }, [])

  const t = useCallback(
    (text: string) => {
      if (!text || lang === 'en' || shouldSkipTranslation(text)) return text
      const translated = dict[text]
      if (translated) return translated
      if (!pending.current.has(text)) {
        pending.current.add(text)
        schedule()
      }
      return text
    },
    [dict, lang, schedule],
  )

  const setLanguage = useCallback((code: string) => {
    const next = languageByCode(code).code
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
    pending.current.clear()
    setError(null)
    setDict(next === 'en' ? {} : readTranslationCache(next))
    setLang(next)
  }, [])

  useEffect(() => {
    const language = languageByCode(lang)
    const title = 'Akashflix — Akash Agarwal'
    document.documentElement.lang = language.code.split('-')[0]
    document.documentElement.dir = rtlLanguageCodes.has(language.code) ? 'rtl' : 'ltr'
    if (lang !== 'en' && !dict[title] && !pending.current.has(title)) {
      pending.current.add(title)
      schedule()
    }
    document.title = lang === 'en' ? title : dict[title] || title
  }, [dict, lang, schedule])

  useEffect(() => {
    if (lang === 'en') {
      setTranslating(false)
      return
    }
    const batch = [...pending.current]
    if (!batch.length) return

    const requestLang = lang
    setTranslating(true)
    translateMany(batch, requestLang, (partial) => {
      if (langRef.current !== requestLang) return
      setDict((current) => ({ ...current, ...partial }))
    })
      .then((result) => {
        if (langRef.current !== requestLang) return
        for (const text of batch) pending.current.delete(text)
        setDict((current) => ({ ...current, ...result }))
        setError(null)
      })
      .catch((reason: unknown) => {
        if (langRef.current !== requestLang) return
        setDict((current) => {
          const next = { ...current }
          for (const text of batch) if (!next[text]) next[text] = text
          return next
        })
        for (const text of batch) pending.current.delete(text)
        setError(reason instanceof Error ? reason.message : 'Translation failed')
      })
      .finally(() => {
        if (langRef.current === requestLang) setTranslating(pending.current.size > 0)
      })
  }, [lang, tick])

  const value = useMemo(
    () => ({ lang, translating, error, setLanguage, t }),
    [error, lang, setLanguage, t, translating],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage must be used within LanguageProvider')
  return value
}

export function useSiteContent() {
  const { t, lang } = useLanguage()
  return useMemo(() => mapStrings(sourceContent, t), [lang, t])
}
