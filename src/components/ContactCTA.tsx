import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage, useSiteContent } from '../i18n/LanguageContext'

export function ContactCTA() {
  const { t } = useLanguage()
  const { connectLinks, profile } = useSiteContent()
  const trackRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateArrows = () => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    setCanScrollLeft(el.scrollLeft > 2)
    setCanScrollRight(maxScroll - el.scrollLeft > 2)
  }

  useLayoutEffect(() => {
    const el = trackRef.current
    if (!el) return
    updateArrows()
    const observer = new ResizeObserver(updateArrows)
    observer.observe(el)
    Array.from(el.children).forEach((child) => observer.observe(child))
    el.addEventListener('scroll', updateArrows, { passive: true })
    window.addEventListener('resize', updateArrows)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', updateArrows)
      window.removeEventListener('resize', updateArrows)
    }
  }, [])

  const scroll = (dir: 'left' | 'right') => {
    const el = trackRef.current
    if (!el) return
    const amount = el.clientWidth * 0.75
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  return (
    <section className="row connect-row" id="contact" aria-label={t(`Connect with ${profile.name.split(' ')[0]}`)}>
      <div className="row-header">
        <h2 className="row-title">{t(`Connect with ${profile.name.split(' ')[0]}`)}</h2>
      </div>

      <div className="row-slider">
        {canScrollLeft && (
          <button type="button" className="row-arrow left" aria-label={t('Previous')} onClick={() => scroll('left')}>
            <ChevronLeft size={36} strokeWidth={1.5} />
          </button>
        )}

        <div className="row-track connect-track" ref={trackRef}>
          {connectLinks.map((link) => (
            <a
              key={link.id}
              className="connect-card"
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer' : undefined}
            >
              <div className="connect-poster">
                <img src={link.image} alt="" loading="lazy" />
              </div>
              <div className="connect-meta">
                <p className="connect-title">{link.title}</p>
                <p className="connect-sub">{link.subtitle}</p>
              </div>
            </a>
          ))}
        </div>

        {canScrollRight && (
          <button type="button" className="row-arrow right" aria-label={t('Next')} onClick={() => scroll('right')}>
            <ChevronRight size={36} strokeWidth={1.5} />
          </button>
        )}
      </div>
    </section>
  )
}
