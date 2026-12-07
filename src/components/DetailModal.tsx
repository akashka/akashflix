import { useEffect } from 'react'
import { X, Play } from 'lucide-react'
import { allTitles, type TitleItem } from '../data/profile'
import { useLanguage, useSiteContent } from '../i18n/LanguageContext'
import { topicFromText } from '../taste/topics'
import { useTaste } from '../taste/TasteContext'
import { TasteActions } from './TasteActions'

interface Props {
  item: TitleItem | null
  onClose: () => void
  onPlay: (item: TitleItem) => void
}

export function DetailModal({ item, onClose, onPlay }: Props) {
  const { t } = useLanguage()
  const { profile } = useSiteContent()
  const taste = useTaste()
  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (!document.querySelector('.scene-player')) document.body.style.overflow = ''
    }
  }, [item, onClose])

  if (!item) return null

  const source = allTitles.find((entry) => entry.id === item.id)
  const sourceGenres = source?.genres ?? item.genres
  const match = taste.matchFor(item)
  const note = taste.noteFor(item.id)
  const still = item.scene ?? item.image
  const bg = still
    ? `linear-gradient(to top, #181818 0%, rgba(24,24,24,.25) 42%, transparent 70%), url(${still})`
    : `linear-gradient(135deg, ${item.accentSecondary} 0%, ${item.accent} 50%, #111 100%)`

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" aria-label={t('Close')} onClick={onClose}>
          <X size={20} />
        </button>

        <div
          className="modal-hero"
          style={{ backgroundImage: bg, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          {item.video ? (
            <video className="modal-video" autoPlay muted loop playsInline poster={still}>
              <source src={item.video} type="video/mp4" />
            </video>
          ) : (
            still && <img className="modal-video" src={still} alt="" />
          )}
          {item.logo && <img className="modal-logo" src={item.logo} alt="" />}
          <div className="modal-hero-content">
            <h2 id="modal-title" className="modal-title">
              {item.title}
            </h2>
            <div className="hero-actions">
              <button type="button" className="btn btn-play-red" onClick={() => onPlay(item)}>
                <Play size={20} fill="currentColor" />
                {t('Play')}
              </button>
              <TasteActions titleId={item.id} variant="modal" />
            </div>
          </div>
        </div>

        <div className="modal-body">
          <div>
            <div className="hero-meta">
              <span className="modal-match">{match}% {t('Match')}</span>
              <span>{item.year}</span>
              <span className="hero-chip">{item.maturity}</span>
              <span>{item.duration}</span>
              {item.episodes && <span>{item.episodes}</span>}
              <span className="hero-chip">HD</span>
            </div>
            <p className="modal-synopsis">{item.synopsis}</p>
            {note && <p className="modal-taste">{t(note)}</p>}
          </div>

          <aside className="modal-side">
            <div>
              <strong>{t('Cast:')} </strong>
              {profile.name}
            </div>
            <div>
              <strong>{t('Studio:')} </strong>
              {item.subtitle}
            </div>
            <div>
              <strong>{t('Genres:')} </strong>
              {item.genres.join(', ')}
            </div>
            <div>
              <strong>{t('This title is:')} </strong>
              {item.kind === 'experience'
                ? t('Company')
                : item.link?.includes('github.com')
                  ? t('GitHub Project')
                  : item.id === 'propsahi'
                    ? t('Independent Project')
                    : item.kind === 'project'
                      ? t('Company Project')
                      : item.kind === 'skill'
                        ? t('Skill')
                        : item.kind === 'recommendation'
                          ? t('Recommendation')
                          : t('Education')}
            </div>
            <div className="modal-tags">
              {item.genres.map((genre, index) => {
                const sourceGenre = sourceGenres[index] ?? genre
                const topic = topicFromText(sourceGenre)
                if (!topic) {
                  return (
                    <span key={genre} className="modal-tag">
                      {genre}
                    </span>
                  )
                }
                const pinned = taste.isPinned(topic.id)
                return (
                  <button
                    key={genre}
                    type="button"
                    className={`modal-tag${pinned ? ' on' : ''}`}
                    aria-pressed={pinned}
                    onClick={() => taste.pinGenre(sourceGenre)}
                  >
                    {genre}
                  </button>
                )
              })}
            </div>
            {item.link && (
              <div style={{ marginTop: '1rem' }}>
                <a href={item.link} target="_blank" rel="noreferrer" style={{ color: '#54b9c5' }}>
                  {item.link.includes('github.com') ? t('View on GitHub') : t('Visit company')} →
                </a>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
