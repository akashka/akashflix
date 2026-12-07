import { Check, Plus, ThumbsUp } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { useTaste } from '../taste/TasteContext'

interface Props {
  titleId: string
  variant?: 'card' | 'modal'
}

export function TasteActions({ titleId, variant = 'card' }: Props) {
  const { t } = useLanguage()
  const { isLiked, isListed, toggleLike, toggleList } = useTaste()
  const liked = isLiked(titleId)
  const listed = isListed(titleId)
  const size = variant === 'modal' ? 18 : 15
  const style = variant === 'modal' ? { width: 40, height: 40 } : undefined

  return (
    <>
      <button
        type="button"
        className={`icon-circle${listed ? ' on' : ''}`}
        style={style}
        aria-pressed={listed}
        aria-label={listed ? t('Remove from My List') : t('Add to My List')}
        onClick={(event) => {
          event.stopPropagation()
          toggleList(titleId)
        }}
      >
        {listed ? <Check size={size} /> : <Plus size={size} />}
      </button>
      <button
        type="button"
        className={`icon-circle${liked ? ' liked' : ''}`}
        style={style}
        aria-pressed={liked}
        aria-label={liked ? t('Remove like') : t('Like')}
        onClick={(event) => {
          event.stopPropagation()
          toggleLike(titleId)
        }}
      >
        <ThumbsUp size={size} fill={liked ? 'currentColor' : 'none'} />
      </button>
    </>
  )
}
