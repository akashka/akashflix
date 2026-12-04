import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { languages, pinnedLanguageCodes } from '../i18n/languages'

interface Props {
  variant?: 'dropdown' | 'inline'
  onSelect?: () => void
}

export function LanguageMenu({ variant = 'dropdown', onSelect }: Props) {
  const { lang, setLanguage, translating, error, t } = useLanguage()
  const [open, setOpen] = useState(variant === 'inline')
  const [filter, setFilter] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (variant === 'inline') return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [variant])

  const query = filter.trim().toLowerCase()
  const visible = useMemo(
    () =>
      languages.filter((language) => {
        if (!query) return true
        return (
          language.native.toLowerCase().includes(query) ||
          language.english.toLowerCase().includes(query) ||
          language.code.toLowerCase().includes(query)
        )
      }),
    [query],
  )

  const pinned = visible.filter((language) => pinnedLanguageCodes.includes(language.code))
  const rest = visible.filter((language) => !pinnedLanguageCodes.includes(language.code))

  const choose = (code: string) => {
    setLanguage(code)
    setFilter('')
    if (variant === 'dropdown') setOpen(false)
    onSelect?.()
  }

  return (
    <div className={`nav-lang ${variant}`} ref={rootRef}>
      {variant === 'dropdown' && (
        <button
          type="button"
          className={`nav-lang-btn ${lang !== 'en' ? 'active' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{t('Browse by Languages')}</span>
          <ChevronDown size={14} />
        </button>
      )}

      {open && (
        <div className="nav-lang-menu" role="listbox" aria-label={t('Browse by Languages')}>
          <input
            className="nav-lang-search"
            type="search"
            value={filter}
            placeholder={t('Search languages')}
            aria-label={t('Search languages')}
            onChange={(event) => setFilter(event.target.value)}
          />
          {translating && <p className="nav-lang-status">{t('Translating the site…')}</p>}
          {error && <p className="nav-lang-status nav-lang-error">{error}</p>}
          <ul>
            {[...pinned, ...rest].map((language) => (
              <li key={language.code}>
                <button
                  type="button"
                  className={`nav-lang-item ${language.code === lang ? 'active' : ''}`}
                  role="option"
                  aria-selected={language.code === lang}
                  onClick={() => choose(language.code)}
                >
                  <span>
                    {language.native}
                    {language.native !== language.english && <small>{language.english}</small>}
                  </span>
                  {language.code === lang && <Check size={16} />}
                </button>
              </li>
            ))}
            {visible.length === 0 && <li className="nav-lang-empty">{t('No languages found')}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
