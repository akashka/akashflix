import type { TitleItem } from '../data/profile'
import { media } from '../data/profile'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  items: TitleItem[]
  onOpen: (item: TitleItem) => void
  onExplore?: () => void
  eyebrow?: string | null
  title?: string | null
  blurb?: string | null
}

export function FeaturedCollection({ items, onOpen, onExplore, eyebrow, title, blurb }: Props) {
  const { t } = useLanguage()
  return (
    <section className="featured-collection" aria-label="Featured collection">
      <div
        className="featured-collection-bg"
        style={{ backgroundImage: `url(${media.heroBg})` }}
        aria-hidden
      />
      <div className="featured-collection-scrim" aria-hidden />

      <div className="featured-collection-inner">
        <div className="featured-collection-copy">
          <p className="featured-collection-eyebrow">{t(eyebrow || 'Featured Collection')}</p>
          <h2 className="featured-collection-title">{t(title || 'Career Highlights')}</h2>
          <p className="featured-collection-blurb">
            {t(blurb || 'Flagship products and platforms from across the seasons — loyalty, AI, and systems built to scale.')}
          </p>
          <button type="button" className="featured-collection-cta" onClick={onExplore}>
            {t('Explore All')}
          </button>
        </div>

        <div className="featured-collection-cards">
          {items.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              className="featured-collection-card"
              onClick={() => onOpen(item)}
              aria-label={item.title}
            >
              <div
                className="featured-collection-card-media"
                style={{
                  backgroundImage: item.image
                    ? `linear-gradient(to top, rgba(0,0,0,.65) 0%, transparent 55%), url(${item.image})`
                    : `linear-gradient(160deg, ${item.accentSecondary}, ${item.accent})`,
                }}
              >
                {item.logo && <img src={item.logo} alt="" className="featured-collection-logo" />}
                <span className="featured-collection-card-title">{item.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
