const KEY = 'akashflix-audience-reviews'

export type StoredReview = {
  id: string
  name: string
  role: string
  company: string
  relationship: string
  body: string
  rating: number
  createdAt: number
}

function isStoredReview(value: unknown): value is StoredReview {
  if (!value || typeof value !== 'object') return false
  const review = value as Record<string, unknown>
  return (
    typeof review.id === 'string' &&
    typeof review.name === 'string' &&
    typeof review.role === 'string' &&
    typeof review.company === 'string' &&
    typeof review.relationship === 'string' &&
    typeof review.body === 'string' &&
    typeof review.rating === 'number' &&
    typeof review.createdAt === 'number'
  )
}

export function loadAudienceReviews(): StoredReview[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isStoredReview)
  } catch {
    return []
  }
}

export function saveAudienceReview(review: StoredReview) {
  const next = [...loadAudienceReviews(), review]
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* private mode or full storage — still show it this session */
  }
  return next
}
