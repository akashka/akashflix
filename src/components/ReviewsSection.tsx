import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { Check, ChevronLeft, ChevronRight, Pause, PenLine, Play, Star, X } from 'lucide-react'
import { recommendations as sourceRecommendations, type TitleItem } from '../data/profile'
import { useLanguage, useSiteContent } from '../i18n/LanguageContext'
import { moderateReview, type ReviewDraft, type VerdictCode } from '../reviews/moderate'
import { loadAudienceReviews, saveAudienceReview, type StoredReview } from '../reviews/storage'

const RELATIONS = ['Colleague', 'Manager', 'Client', 'Mentee', 'Collaborator'] as const

const ACCENTS = ['#9f1239', '#1d4ed8', '#0f766e', '#b45309', '#6d28d9', '#047857', '#be123c']

const REASONS: Record<VerdictCode, string> = {
  approved: 'It names real work, stays professional, and reads like someone who actually worked with Akash.',
  'too-short': 'Say a bit more. A genuine note mentions what you worked on and what stood out.',
  generic: 'The tone is warm, but it never mentions the work you did together, so it does not read as a real recommendation yet.',
  thin: 'There is some detail, but nothing says what Akash did well. Add the part you would actually praise.',
  negative: 'This page only publishes positive, professional recommendations.',
  spam: 'This looks like a pitch or spam, so it stays off the page.',
  gibberish: 'This does not read like a review a person would write.',
  'low-rating': 'Recommendations here are the strong ones. Choose 4 or 5 stars if you would stand behind the note.',
  duplicate: 'This is too close to a review already on the page.',
  name: 'Add the name you would put on a real recommendation.',
  abusive: 'This has language that does not belong on a recommendation.',
  shouting: 'Write it as a normal sentence. All caps does not read as a genuine note.',
  details: 'Add a real role and company so the note is clearly yours.',
  english: 'This check reads English. Rewrite the note in English so tone and detail can be judged.',
}

type Card = {
  id: string
  name: string
  relation: string
  role: string
  body: string
  rating: number
  tags: string[]
  accent: string
  search: string
}

type Phase = 'form' | 'reading' | 'approved' | 'held'

const EMPTY: ReviewDraft = {
  name: '',
  role: '',
  company: '',
  relationship: '',
  body: '',
  rating: 0,
}

function stripQuotes(value: string) {
  return value.replace(/^[\s"'“”‘’]+|[\s"'“”‘’]+$/g, '').trim()
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function accentFrom(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return ACCENTS[hash % ACCENTS.length]
}

function seedCards(items: TitleItem[]): Card[] {
  const sourceById = new Map(sourceRecommendations.map((item) => [item.id, item]))
  return items.map((item) => {
    const source = sourceById.get(item.id)
    const body = stripQuotes(item.synopsis)
    return {
      id: item.id,
      name: item.title,
      relation: item.duration,
      role: item.subtitle,
      body,
      rating: 5,
      tags: item.genres,
      accent: item.accent,
      search: [
        item.title,
        item.subtitle,
        item.synopsis,
        item.duration,
        body,
        ...item.genres,
        source?.title,
        source?.subtitle,
        source?.synopsis,
        source?.duration,
        ...(source?.genres ?? []),
      ]
        .filter(Boolean)
        .join('\n'),
    }
  })
}

function storedCards(items: StoredReview[]): Card[] {
  return items.map((item) => {
    return {
      id: item.id,
      name: item.name,
      relation: item.relationship,
      role: `${item.role}, ${item.company}`,
      body: item.body,
      rating: item.rating,
      tags: [],
      accent: accentFrom(item.name),
      search: [item.name, item.role, item.company, item.relationship, item.body].join('\n'),
    }
  })
}

export function hasAudienceMatch(query: string, translated: TitleItem[]) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  const cards = [...seedCards(translated), ...storedCards(loadAudienceReviews())]
  return cards.some((card) => card.search.toLowerCase().includes(needle))
}

function fieldErrors(draft: ReviewDraft) {
  const errors: Partial<Record<keyof ReviewDraft, string>> = {}
  if (draft.name.trim().length < 2) errors.name = 'Add your name.'
  if (draft.role.trim().length < 2) errors.role = 'Add your role.'
  if (draft.company.trim().length < 2) errors.company = 'Add your company or team.'
  if (!draft.relationship) errors.relationship = 'Choose how you know Akash.'
  if (!draft.rating) errors.rating = 'Choose a star rating.'
  if (draft.body.trim().length < 8) errors.body = 'Write your review.'
  return errors
}

export function ReviewsSection({ query }: { query: string }) {
  const { t } = useLanguage()
  const { recommendations } = useSiteContent()
  const formId = useId()
  const [stored, setStored] = useState<StoredReview[]>(() => loadAudienceReviews())
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('form')
  const [draft, setDraft] = useState<ReviewDraft>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof ReviewDraft, string>>>({})
  const [hoverStars, setHoverStars] = useState(0)
  const [verdict, setVerdict] = useState<VerdictCode>('approved')
  const [freshId, setFreshId] = useState<string | null>(null)
  const [scene, setScene] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const timerRef = useRef(0)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const cards = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const all = [...seedCards(recommendations), ...storedCards(stored)]
    if (!needle) return all
    return all.filter((card) => card.search.toLowerCase().includes(needle))
  }, [query, recommendations, stored])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduceMotion(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    setScene((current) => (cards.length === 0 ? 0 : Math.min(current, cards.length - 1)))
  }, [cards.length])

  useEffect(() => {
    if (!freshId) return
    const next = cards.findIndex((card) => card.id === freshId)
    if (next >= 0) setScene(next)
  }, [freshId, cards])

  const playing = !paused && !reduceMotion && cards.length > 1

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setScene((current) => (current + 1) % cards.length)
    }, 11000)
    return () => window.clearInterval(id)
  }, [playing, cards.length, scene])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && phase !== 'reading') setOpen(false)
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, phase])

  if (!cards.length) return null

  const setField = <K extends keyof ReviewDraft>(key: K, value: ReviewDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const openForm = () => {
    setPhase('form')
    setErrors({})
    setHoverStars(0)
    setOpen(true)
  }

  const closeForm = () => {
    setOpen(false)
    if (phase === 'approved') {
      setDraft(EMPTY)
      setPhase('form')
      const id = freshId
      window.setTimeout(() => {
        document.getElementById(`review-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 40)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next = fieldErrors(draft)
    setErrors(next)
    if (Object.keys(next).length) return
    setPhase('reading')
    const snapshot = draft
    const existing = [...seedCards(recommendations).map((card) => card.body), ...stored.map((item) => item.body)]
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      const result = moderateReview(snapshot, existing)
      setVerdict(result.code)
      if (!result.approved) {
        setPhase('held')
        return
      }
      const review: StoredReview = {
        id: crypto.randomUUID?.() ?? `review-${Date.now()}`,
        name: snapshot.name.trim().replace(/\s+/g, ' '),
        role: snapshot.role.trim(),
        company: snapshot.company.trim(),
        relationship: snapshot.relationship,
        body: snapshot.body.trim().replace(/\s+/g, ' '),
        rating: snapshot.rating,
        createdAt: Date.now(),
      }
      setStored(saveAudienceReview(review))
      setFreshId(review.id)
      setPhase('approved')
    }, 900)
  }

  const shownStars = hoverStars || draft.rating
  const countLabel = cards.length === 1 ? t('review') : t('reviews')
  const index = Math.min(scene, cards.length - 1)
  const active = cards[index]
  const go = (step: number) => setScene((current) => (current + step + cards.length) % cards.length)

  return (
    <section className="reviews" id="recs" aria-labelledby="reviews-title">
      <div className="reviews-head">
        <div>
          <p className="reviews-kicker">{t('Audience')}</p>
          <div className="reviews-title-row">
            <h2 id="reviews-title" className="reviews-title">
              {t('Reviews')}
            </h2>
            <span className="reviews-count">
              {cards.length} {countLabel}
            </span>
          </div>
          <p className="reviews-sub">
            {t('From people who worked with Akash. Each note plays as a scene.')}
          </p>
        </div>
        <button type="button" className="btn btn-play reviews-write" onClick={openForm}>
          <PenLine size={18} />
          {t('Write a review')}
        </button>
      </div>

      <div
        className="reel"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') go(-1)
          if (event.key === 'ArrowRight') go(1)
        }}
      >
        <div className="reel-sprocket" aria-hidden />
        <div className="reel-stage">
          <div className="reel-top">
            <span className="reel-scene">
              {t('Scene')} {String(index + 1).padStart(2, '0')}
            </span>
            <span className="reel-rec" aria-hidden>
              <span className="reel-rec-dot" />
              REC
            </span>
          </div>
          <article
            key={active.id}
            id={`review-${active.id}`}
            className={`reel-frame${active.id === freshId ? ' is-fresh' : ''}`}
            aria-live="polite"
          >
            <div className="reel-portrait" style={{ background: active.accent }}>
              <span className="reel-grain" aria-hidden />
              <span className="reel-initials">{initials(active.name)}</span>
            </div>
            <div className="reel-copy">
              <div className="review-stars" aria-label={t(`${active.rating} stars`)}>
                {Array.from({ length: 5 }, (_, star) => (
                  <Star key={star} size={15} fill={star < active.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <blockquote className="reel-quote">{active.body}</blockquote>
              {active.tags.length > 0 && (
                <ul className="review-tags">
                  {active.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
              <footer className="reel-credit">
                <p className="reel-relation">{active.relation}</p>
                <h3 className="reel-name">
                  {active.name}
                  {active.id === freshId && <span className="review-new">{t('New')}</span>}
                </h3>
                <p className="reel-role">{active.role}</p>
              </footer>
            </div>
          </article>
          {cards.length > 1 && (
            <div className="reel-controls">
              <button type="button" className="reel-btn" aria-label={t('Previous review')} onClick={() => go(-1)}>
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="reel-btn"
                aria-label={playing ? t('Pause reviews') : t('Play reviews')}
                aria-pressed={!playing}
                onClick={() => setPaused((value) => !value)}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button type="button" className="reel-btn" aria-label={t('Next review')} onClick={() => go(1)}>
                <ChevronRight size={18} />
              </button>
              <span className="reel-progress" aria-hidden>
                <span key={`${active.id}-${playing ? 'run' : 'hold'}`} className={playing ? 'is-running' : ''} />
              </span>
            </div>
          )}
        </div>
        <div className="reel-sprocket" aria-hidden />
      </div>

      {cards.length > 1 && (
        <div className="reel-strip" role="tablist" aria-label={t('Reviews')}>
          {cards.map((card, cardIndex) => (
            <button
              key={card.id}
              type="button"
              role="tab"
              aria-selected={cardIndex === index}
              className={cardIndex === index ? 'is-on' : ''}
              onClick={() => {
                setScene(cardIndex)
                setPaused(true)
              }}
            >
              <span className="reel-strip-mark" style={{ background: card.accent }} aria-hidden>
                {initials(card.name)}
              </span>
              <span className="reel-strip-copy">
                <strong>{card.name}</strong>
                <em>{card.role}</em>
              </span>
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="review-backdrop" onClick={phase === 'reading' ? undefined : closeForm} role="presentation">
          <div
            className="review-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${formId}-title`}
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="review-dialog-close" aria-label={t('Close')} onClick={closeForm} disabled={phase === 'reading'}>
              <X size={18} />
            </button>

            {phase === 'form' && (
              <form onSubmit={submit} noValidate>
                <p className="reviews-kicker">{t('Your note')}</p>
                <h3 id={`${formId}-title`} className="review-dialog-title">
                  {t('Write a review')}
                </h3>
                <p className="review-dialog-lead">
                  {t(
                    'Share who you are and what it was like to work with Akash. It is published here only if it reads as specific, genuine, and positive.',
                  )}
                </p>

                <div className="review-form-grid">
                  <label className="review-field">
                    <span>{t('Name')}</span>
                    <input
                      autoFocus
                      autoComplete="name"
                      value={draft.name}
                      maxLength={60}
                      aria-invalid={Boolean(errors.name)}
                      onChange={(event) => setField('name', event.target.value)}
                    />
                    {errors.name && <small>{t(errors.name)}</small>}
                  </label>
                  <label className="review-field">
                    <span>{t('Role')}</span>
                    <input
                      autoComplete="organization-title"
                      value={draft.role}
                      maxLength={60}
                      aria-invalid={Boolean(errors.role)}
                      onChange={(event) => setField('role', event.target.value)}
                    />
                    {errors.role && <small>{t(errors.role)}</small>}
                  </label>
                  <label className="review-field">
                    <span>{t('Company')}</span>
                    <input
                      autoComplete="organization"
                      value={draft.company}
                      maxLength={80}
                      aria-invalid={Boolean(errors.company)}
                      onChange={(event) => setField('company', event.target.value)}
                    />
                    {errors.company && <small>{t(errors.company)}</small>}
                  </label>
                  <label className="review-field">
                    <span>{t('How you know Akash')}</span>
                    <select
                      value={draft.relationship}
                      aria-invalid={Boolean(errors.relationship)}
                      onChange={(event) => setField('relationship', event.target.value)}
                    >
                      <option value="">{t('Select one')}</option>
                      {RELATIONS.map((relation) => (
                        <option key={relation} value={relation}>
                          {t(relation)}
                        </option>
                      ))}
                    </select>
                    {errors.relationship && <small>{t(errors.relationship)}</small>}
                  </label>
                </div>

                <div className="review-field">
                  <span id={`${formId}-stars`}>{t('Rating')}</span>
                  <div
                    className="review-star-input"
                    role="radiogroup"
                    aria-labelledby={`${formId}-stars`}
                    onMouseLeave={() => setHoverStars(0)}
                  >
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1
                      const on = value <= shownStars
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={draft.rating === value}
                          aria-label={value === 1 ? t('1 star') : t(`${value} stars`)}
                          className={on ? 'is-on' : undefined}
                          onMouseEnter={() => setHoverStars(value)}
                          onClick={() => setField('rating', value)}
                        >
                          <Star size={22} fill={on ? 'currentColor' : 'none'} />
                        </button>
                      )
                    })}
                  </div>
                  <p className="review-star-hint">{t('4 or 5 stars if you would recommend him.')}</p>
                  {errors.rating && <small className="review-error">{t(errors.rating)}</small>}
                </div>

                <label className="review-field">
                  <span>{t('Your review')}</span>
                  <textarea
                    value={draft.body}
                    maxLength={700}
                    rows={6}
                    placeholder={t('What did you work on together, and what should someone hiring know?')}
                    aria-invalid={Boolean(errors.body)}
                    onChange={(event) => setField('body', event.target.value)}
                  />
                  <p className="review-star-hint">
                    {t('Write in English. A specific, professional note gets published. A vague compliment does not.')}{' '}
                    {draft.body.length}/700
                  </p>
                  {errors.body && <small>{t(errors.body)}</small>}
                </label>

                <div className="review-dialog-actions">
                  <button type="button" className="btn btn-mylist" onClick={closeForm}>
                    {t('Cancel')}
                  </button>
                  <button type="submit" className="btn btn-play-red">
                    {t('Submit review')}
                  </button>
                </div>
              </form>
            )}

            {phase === 'reading' && (
              <div className="review-result" aria-live="polite">
                <div className="review-spinner" aria-hidden />
                <h3 id={`${formId}-title`} className="review-dialog-title">
                  {t('Reading your note')}
                </h3>
                <p className="review-dialog-lead">
                  {t('Checking that it is specific, genuine, and positive before it goes on the page.')}
                </p>
              </div>
            )}

            {(phase === 'approved' || phase === 'held') && (
              <div className="review-result" aria-live="polite">
                <div className={`review-result-mark${phase === 'approved' ? ' is-approved' : ' is-held'}`}>
                  {phase === 'approved' ? <Check size={22} /> : <X size={22} />}
                </div>
                <h3 id={`${formId}-title`} className="review-dialog-title">
                  {phase === 'approved' ? t('Published') : t('Not published')}
                </h3>
                <p className="review-dialog-lead">{t(REASONS[verdict])}</p>
                {phase === 'approved' ? (
                  <button type="button" className="btn btn-play-red" onClick={closeForm}>
                    {t('See it on the page')}
                  </button>
                ) : (
                  <button type="button" className="btn btn-play" onClick={() => setPhase('form')}>
                    {t('Edit review')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
