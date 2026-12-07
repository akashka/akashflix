import { Info, Play } from 'lucide-react'
import type { TitleItem } from '../data/profile'
import { media } from '../data/profile'
import { useLanguage, useSiteContent } from '../i18n/LanguageContext'

interface Props {
  featured: TitleItem
  onPlay: (item: TitleItem) => void
  onInfo: (item: TitleItem) => void
  badge?: string | null
}

export function HeroBillboard({ featured, onPlay, onInfo, badge }: Props) {
  const { t, lang } = useLanguage()
  const { profile } = useSiteContent()
  const meta = [
    t('Film'),
    featured.genres[0] ?? t('Drama'),
    featured.year,
    `${profile.experienceYears} ${t('yrs')}`,
    `U/A ${featured.maturity.replace(/Y\+?$/, '+')}`,
  ].join(' • ')

  const languages = profile.languages
    .map((language) => (/^[\u0000-\u007F]+$/.test(language) && lang === 'en' ? language.slice(0, 3) : language))
    .join(', ')

  return (
    <section className="hero-card" id="home" aria-label="Featured">
      <img
        className="hero-card-photo"
        src={media.heroBillboard}
        alt=""
        aria-hidden
      />
      <div className="hero-card-vignette" aria-hidden />

      <div className="hero-card-content">
        <div className="hero-card-brand">
          <span className="hero-card-n" aria-hidden>
            N
          </span>
          <span>{t('FILM')}</span>
        </div>

        <h1 className="hero-card-title" aria-label={profile.name}>
          <span className="hero-card-title-main">{profile.name.split(' ')[0].toUpperCase()}</span>
        </h1>

        <p className="hero-card-meta">{meta}</p>
        <p className="hero-card-synopsis">{featured.synopsis}</p>

        <div className="hero-card-actions">
          <button type="button" className="btn-nf btn-nf-play" onClick={() => onPlay(featured)}>
            <Play size={26} fill="currentColor" />
            {t('Play')}
          </button>
          <button type="button" className="btn-nf btn-nf-info" onClick={() => onInfo(featured)}>
            <Info size={22} />
            {t('More Info')}
          </button>
        </div>
      </div>

      <div className="hero-card-badges">
        <span className="hero-badge-pill">
          {t('In')} {languages}
        </span>
        <span className="hero-badge-pill">{t(badge || 'React meets Scale')}</span>
      </div>
    </section>
  )
}
