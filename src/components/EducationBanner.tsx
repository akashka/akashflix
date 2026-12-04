import { Play } from 'lucide-react'
import type { TitleItem } from '../data/profile'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  item: TitleItem
  onPlay: (item: TitleItem) => void
}

export function EducationBanner({ item, onPlay }: Props) {
  const { t } = useLanguage()
  return (
    <section className="edu-banner" id="education" aria-label="Education">
      <img className="edu-banner-photo" src={item.image} alt="" aria-hidden />
      <div className="edu-banner-scrim" aria-hidden />

      <div className="edu-banner-copy">
        <p className="edu-banner-kicker">
          <span className="edu-banner-n" aria-hidden>
            N
          </span>
          {t('Documentary')}
        </p>

        <h2 className="edu-banner-title">
          {t('Bachelor’s')}
          <span>{t('in Computer Science')}</span>
        </h2>

        <p className="edu-banner-school">{item.subtitle}</p>
        <p className="edu-banner-place">{t('Belagavi, Karnataka')}</p>

        <dl className="edu-facts">
          <div>
            <dt>{t('Years')}</dt>
            <dd>{item.year}</dd>
          </div>
          <div>
            <dt>{t('Duration')}</dt>
            <dd>{item.duration}</dd>
          </div>
          <div>
            <dt>{t('Focus')}</dt>
            <dd>{item.genres.slice(0, 2).join(' · ')}</dd>
          </div>
        </dl>

        <p className="edu-banner-synopsis">{item.synopsis}</p>

        <button type="button" className="btn-nf btn-nf-play" onClick={() => onPlay(item)}>
          <Play size={22} fill="currentColor" />
          {t('Play')}
        </button>
      </div>
    </section>
  )
}
