import type { TitleBadge, TitleItem } from '../data/profile'
import { useLanguage } from '../i18n/LanguageContext'
import { TasteActions } from './TasteActions'

interface Props {
  item: TitleItem
  numbered?: boolean
  progress?: number
  edge?: 'left' | 'right' | 'center'
  cardId?: string
  onOpen: (item: TitleItem) => void
}

const STATUS_LABEL: Partial<Record<TitleBadge, string>> = {
  'recently-added': 'Recently added',
  'new-season': 'New season',
  'new-episode': 'New episode',
}

export function TitleCard({
  item,
  numbered,
  progress,
  edge = 'center',
  cardId,
  onOpen,
}: Props) {
  const { t } = useLanguage()
  const fallback = `linear-gradient(160deg, ${item.accentSecondary} 0%, ${item.accent} 55%, #111 100%)`
  const bg = item.image
    ? `linear-gradient(to top, rgba(0,0,0,.45) 0%, rgba(0,0,0,.06) 40%, transparent 70%), url(${item.image})`
    : fallback

  // Numbered Top 10 row uses big rank numerals only — no extra poster chrome
  const showTopTenRibbon = !numbered && item.badge === 'top10'
  const statusLabel = !numbered && item.badge ? t(STATUS_LABEL[item.badge] ?? '') : undefined

  return (
    <div
      className={`card ${numbered ? 'numbered' : ''} edge-${edge}`}
      data-card-id={cardId}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest('button')) return
        onOpen(item)
      }}
    >
      {numbered && item.topTen != null && <div className="rank">{item.topTen}</div>}

      <div className="card-poster">
        <button
          type="button"
          className="card-open"
          aria-label={`${item.title} — ${item.subtitle}`}
          onClick={() => onOpen(item)}
        />
        <div
          className="card-poster-inner"
          style={{ backgroundImage: bg, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          {showTopTenRibbon && <span className="card-top10-badge">{t('TOP 10')}</span>}
          {item.logo && <img className="card-logo" src={item.logo} alt="" />}
          {statusLabel && <span className="card-status-tag">{statusLabel}</span>}
        </div>
        {typeof progress === 'number' && (
          <div className="card-progress" aria-hidden="true">
            <div className="card-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        )}
        <div className="card-actions">
          <TasteActions titleId={item.id} />
        </div>
      </div>

      <div className="card-meta">
        <p className="card-title">{item.title}</p>
        <p className="card-sub">{item.subtitle}</p>
      </div>
    </div>
  )
}
