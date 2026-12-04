import { useEffect } from 'react'
import { Plus, ThumbsUp, X, Play } from 'lucide-react'
import type { TitleItem } from '../data/profile'
import { useLanguage, useSiteContent } from '../i18n/LanguageContext'

interface Props {
  item: TitleItem | null
  onClose: () => void
}

export function DetailModal({ item, onClose }: Props) {
  const { t } = useLanguage()
  const { profile } = useSiteContent()
  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [item, onClose])

  if (!item) return null

  const bg = item.image
    ? `linear-gradient(to top, #181818 0%, rgba(24,24,24,.25) 42%, transparent 70%), url(${item.image})`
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
          {item.video && (
            <video className="modal-video" autoPlay muted loop playsInline poster={item.image}>
              <source src={item.video} type="video/mp4" />
            </video>
          )}
          {item.logo && <img className="modal-logo" src={item.logo} alt="" />}
          <div className="modal-hero-content">
            <h2 id="modal-title" className="modal-title">
              {item.title}
            </h2>
            <div className="hero-actions">
              {item.link ? (
                <a
                  className="btn btn-play-red"
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Play size={20} fill="currentColor" />
                  {item.link.includes('github.com') ? t('View on GitHub') : t('Open')}
                </a>
              ) : (
                <button type="button" className="btn btn-play-red">
                  <Play size={20} fill="currentColor" />
                  {t('Play')}
                </button>
              )}
              <button type="button" className="icon-circle" aria-label={t('Add to My List')} style={{ width: 40, height: 40 }}>
                <Plus size={18} />
              </button>
              <button type="button" className="icon-circle" aria-label={t('Like')} style={{ width: 40, height: 40 }}>
                <ThumbsUp size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="modal-body">
          <div>
            <div className="hero-meta">
              <span className="modal-match">{item.match}% {t('Match')}</span>
              <span>{item.year}</span>
              <span className="hero-chip">{item.maturity}</span>
              <span>{item.duration}</span>
              {item.episodes && <span>{item.episodes}</span>}
              <span className="hero-chip">HD</span>
            </div>
            <p className="modal-synopsis">{item.synopsis}</p>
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
                ? t('Career Highlight')
                : item.kind === 'project'
                  ? t('Original Project')
                  : item.kind === 'skill'
                    ? t('Core Skill')
                    : item.kind === 'recommendation'
                      ? t('Peer Endorsement')
                      : t('Origin Story')}
            </div>
            <div className="modal-tags">
              {item.genres.map((g) => (
                <span key={g} className="modal-tag">
                  {g}
                </span>
              ))}
            </div>
            {item.link && (
              <div style={{ marginTop: '1rem' }}>
                <a href={item.link} target="_blank" rel="noreferrer" style={{ color: '#54b9c5' }}>
                  {t('Visit company')} →
                </a>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
