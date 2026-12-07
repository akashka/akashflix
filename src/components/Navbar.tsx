import { useEffect, useRef, useState } from 'react'
import { Bell, Check, ChevronDown, Menu, Search, X } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { AkashflixLogo } from './AkashflixLogo'
import { LanguageMenu } from './LanguageMenu'
import { profiles, type WatchingProfileId } from './ProfileGate'

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'GitHub', href: '#github' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Connect', href: '#contact' },
]

interface Props {
  onSearch?: (q: string) => void
  watchingProfile?: WatchingProfileId
  onProfileChange?: (id: WatchingProfileId) => void
}

export function Navbar({ onSearch, watchingProfile, onProfileChange }: Props) {
  const { t } = useLanguage()
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('#home')
  const profileRef = useRef<HTMLDivElement>(null)
  const currentProfile = profiles.find((profile) => profile.id === watchingProfile) ?? profiles[0]

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    return () => document.removeEventListener('mousedown', onPointer)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((section): section is HTMLElement => Boolean(section))
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActive(`#${visible.target.id}`)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0.15, 0.4] },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  const go = (href: string) => {
    setActive(href)
    closeMenu()
    const section = document.getElementById(href.slice(1))
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className={`navbar navbar-browse ${scrolled ? 'scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
      <div className="navbar-left">
        <button
          type="button"
          className="nav-menu-btn"
          aria-label={menuOpen ? t('Close menu') : t('Open menu')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <a
          href="#home"
          className="logo"
          aria-label={t('Akashflix home')}
          onClick={(event) => {
            event.preventDefault()
            go('#home')
          }}
        >
          <AkashflixLogo />
        </a>

        <nav className="nav-desktop" aria-label={t('Primary')}>
          <ul className="nav-links">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={active === link.href ? 'active' : undefined}
                  onClick={(event) => {
                    event.preventDefault()
                    go(link.href)
                  }}
                >
                  {t(link.label)}
                </a>
              </li>
            ))}
            <li>
              <LanguageMenu />
            </li>
          </ul>
        </nav>
      </div>

      <div className="navbar-right">
        <div className={`nav-search ${searchOpen ? 'open' : ''}`}>
          <button
            type="button"
            className="nav-icon-btn"
            aria-label={t('Search')}
            onClick={() => setSearchOpen((value) => !value)}
          >
            <Search size={20} />
          </button>
          <input
            type="search"
            placeholder={t('Titles, people, genres')}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              onSearch?.(event.target.value)
            }}
          />
        </div>

        <button type="button" className="nav-icon-btn" aria-label={t('Notifications')}>
          <Bell size={20} />
        </button>

        <div className="nav-pop" ref={profileRef}>
          <button
            type="button"
            className={`nav-profile ${profileOpen ? 'open' : ''}`}
            aria-label={t('Profile menu')}
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen((value) => !value)}
          >
            <span className="nav-avatar nav-avatar-photo">
              <img src={currentProfile.photo} alt="" />
            </span>
            <ChevronDown size={14} />
          </button>
          {profileOpen && (
            <div className="nav-dropdown nav-profile-menu" role="menu">
              {profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  className={`nav-profile-item ${profile.id === currentProfile.id ? 'active' : ''}`}
                  role="menuitem"
                  onClick={() => {
                    onProfileChange?.(profile.id)
                    setProfileOpen(false)
                  }}
                >
                  <img src={profile.photo} alt="" />
                  <span>{t(profile.name)}</span>
                  {profile.id === currentProfile.id && <Check size={16} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav className="nav-drawer" aria-label={t('Mobile')}>
          {links.map((link) => (
            <a
              key={`${link.href}-m`}
              href={link.href}
              onClick={(event) => {
                event.preventDefault()
                go(link.href)
              }}
            >
              {t(link.label)}
            </a>
          ))}
          <LanguageMenu variant="inline" onSelect={closeMenu} />
        </nav>
      )}
    </header>
  )
}
