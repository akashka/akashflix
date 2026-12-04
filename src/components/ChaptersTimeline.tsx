import type { TitleItem } from '../data/profile'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  items: TitleItem[]
  onOpen: (item: TitleItem) => void
}

export function ChaptersTimeline({ items, onOpen }: Props) {
  const { t } = useLanguage()
  const chapters = items.slice(0, 4)

  return (
    <section className="panel chapters-panel" id="chapters">
      <div className="panel-header">
        <h2 className="panel-title">{t('Episodes · Career Chapters')}</h2>
        <p className="panel-text">{t('A presentation-style numbered rundown of recent seasons.')}</p>
      </div>
      <div className="chapters-grid">
        {chapters.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="chapter-card"
            onClick={() => onOpen(item)}
            style={{
              backgroundImage: item.image
                ? `linear-gradient(to top, rgba(0,0,0,.82), rgba(0,0,0,.25) 50%), url(${item.image})`
                : `linear-gradient(160deg, ${item.accentSecondary}99, ${item.accent}ee 60%, #000 100%)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <span className="chapter-num">{String(index + 1).padStart(2, '0')}</span>
            <div className="chapter-body">
              <h3>{item.title}</h3>
              <p className="chapter-sub">{item.subtitle}</p>
              <p className="chapter-text">{item.synopsis}</p>
              <span className="chapter-meta">
                {item.year} · {item.duration}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
