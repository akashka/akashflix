import { useEffect, useState } from 'react'
import { Volume2, VolumeX, X } from 'lucide-react'
import type { TitleItem } from '../data/profile'
import { useLanguage, useSiteContent } from '../i18n/LanguageContext'

interface Props {
  item: TitleItem | null
  onClose: () => void
}

export function ScenePlayer({ item, onClose }: Props) {
  const { t } = useLanguage()
  const { profile } = useSiteContent()
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      if (!document.querySelector('.modal-backdrop')) document.body.style.overflow = ''
    }
  }, [item, onClose])

  if (!item) return null

  const still = item.scene ?? item.image

  return (
    <div className="scene-player" role="dialog" aria-modal="true" aria-label={item.title}>
      <button type="button" className="scene-close" aria-label={t('Close')} onClick={onClose}>
        <X size={22} />
      </button>

      {item.video ? (
        <video
          className="scene-media"
          autoPlay
          loop
          playsInline
          muted={muted}
          poster={still}
          src={item.video}
        />
      ) : (
        still && <img className="scene-media scene-still" src={still} alt="" />
      )}

      <div className="scene-scrim" aria-hidden />

      <div className="scene-caption">
        <p className="scene-kicker">{t('Now playing')}</p>
        <h2 className="scene-title">{item.title}</h2>
        <p className="scene-starring">
          {t('Starring')} {profile.name}
        </p>
        <p className="scene-role">{item.subtitle}</p>
      </div>

      {item.video && (
        <button
          type="button"
          className="scene-sound"
          aria-label={muted ? t('Unmute') : t('Mute')}
          onClick={() => setMuted((value) => !value)}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      )}
    </div>
  )
}
