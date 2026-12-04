import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ContentRow as ContentRowType, TitleItem } from '../data/profile'
import { useLanguage } from '../i18n/LanguageContext'
import { TitleCard } from './TitleCard'

interface Props {
  row: ContentRowType
  onOpen: (item: TitleItem) => void
}

const continueProgress = [72, 45, 88, 33, 61]

export function ContentRow({ row, onOpen }: Props) {
  const { t } = useLanguage()
  const trackRef = useRef<HTMLDivElement>(null)
  const [edgeMap, setEdgeMap] = useState<Record<string, 'left' | 'right' | 'center'>>({})
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const isContinue = row.id === 'continue'

  const updateEdges = () => {
    const track = trackRef.current
    if (!track) return
    const maxScroll = track.scrollWidth - track.clientWidth
    setCanScrollLeft(track.scrollLeft > 2)
    setCanScrollRight(maxScroll - track.scrollLeft > 2)
    const trackBox = track.getBoundingClientRect()
    const next: Record<string, 'left' | 'right' | 'center'> = {}
    track.querySelectorAll<HTMLElement>('[data-card-id]').forEach((el) => {
      const id = el.dataset.cardId
      if (!id) return
      const box = el.getBoundingClientRect()
      const leftGap = box.left - trackBox.left
      const rightGap = trackBox.right - box.right
      if (leftGap < 48) next[id] = 'left'
      else if (rightGap < 48) next[id] = 'right'
      else next[id] = 'center'
    })
    setEdgeMap(next)
  }

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    updateEdges()
    const observer = new ResizeObserver(updateEdges)
    observer.observe(track)
    Array.from(track.children).forEach((child) => observer.observe(child))
    track.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)
    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [row.items])

  const scroll = (dir: 'left' | 'right') => {
    const el = trackRef.current
    if (!el) return
    const amount = el.clientWidth * 0.9
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  return (
    <section className="row" id={row.id}>
      <div className="row-header">
        <h2 className="row-title">{row.title}</h2>
        <span className="row-explore">{t('Explore All')} ›</span>
      </div>

      <div className="row-slider">
        {canScrollLeft && (
          <button type="button" className="row-arrow left" aria-label={t('Previous')} onClick={() => scroll('left')}>
            <ChevronLeft size={36} strokeWidth={1.5} />
          </button>
        )}

        <div className="row-track" ref={trackRef} onScroll={updateEdges}>
          {row.items.map((item, index) => {
            const cardId = `${row.id}-${item.id}-${index}`
            return (
              <TitleCard
                key={cardId}
                cardId={cardId}
                item={item}
                numbered={row.numbered}
                edge={edgeMap[cardId] || (index === 0 ? 'left' : 'center')}
                progress={isContinue ? continueProgress[index % continueProgress.length] : undefined}
                onOpen={onOpen}
              />
            )
          })}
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
