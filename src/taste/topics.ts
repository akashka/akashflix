import type { TitleItem } from '../data/profile'

export interface TasteTopic {
  id: string
  label: string
  aliases: string[]
}

export const TASTE_TOPICS: TasteTopic[] = [
  { id: 'nextjs', label: 'Next.js', aliases: ['next.js', 'nextjs', 'next', 'app router', 'ssr'] },
  { id: 'react', label: 'React', aliases: ['react', 'react.js', 'reactjs'] },
  { id: 'typescript', label: 'TypeScript', aliases: ['typescript', 'types'] },
  { id: 'ai', label: 'AI', aliases: ['ai', 'machine learning'] },
  { id: 'architecture', label: 'Architecture', aliases: ['architecture', 'architect'] },
  { id: 'loyalty', label: 'Loyalty', aliases: ['loyalty', 'rewards', 'reward', 'banking'] },
  { id: 'nodejs', label: 'Node.js', aliases: ['node.js', 'nodejs', 'node'] },
  { id: 'css', label: 'CSS', aliases: ['css', 'design systems'] },
  { id: 'angular', label: 'Angular', aliases: ['angular'] },
  { id: 'mobile', label: 'Mobile', aliases: ['mobile', 'ionic'] },
  { id: 'edtech', label: 'EdTech', aliases: ['edtech', 'learning', 'lms', 'tuition'] },
  { id: 'leadership', label: 'Leadership', aliases: ['leadership', 'mentorship', 'ownership'] },
]

/** Known titles stay predictable even if a genre string changes. */
const TITLE_TOPICS: Record<string, string[]> = {
  reward360: ['loyalty', 'architecture'],
  'reckonsys-architect': ['architecture', 'leadership'],
  betterplace: ['react'],
  'reckonsys-sse': ['react'],
  'edge-rewards': ['loyalty', 'react'],
  lms: ['nextjs', 'edtech', 'react'],
  'activate-ai': ['ai'],
  'catalog-uploader': ['loyalty'],
  'product-audit': ['nodejs'],
  propsahi: ['nextjs'],
  learnbuddy: ['typescript', 'edtech', 'ai', 'react'],
  'uff-live': ['nextjs', 'react'],
  chainyard: ['react'],
  'party-poll': ['react'],
  contactmanager: ['react'],
  'numetry-client': ['mobile', 'angular'],
  'olw-web': ['angular', 'typescript'],
  'dummy-spark': ['mobile', 'nodejs'],
  react: ['react'],
  typescript: ['typescript'],
  architecture: ['architecture'],
  nextjs: ['nextjs'],
  css: ['css'],
  mentorship: ['leadership'],
  bishal: ['loyalty', 'react'],
  gaurang: ['react', 'leadership'],
}

const topicById = new Map(TASTE_TOPICS.map((topic) => [topic.id, topic]))

function norm(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function wordHit(haystack: string, needle: string) {
  const cleaned = needle.trim().toLowerCase()
  if (cleaned.length < 2) return false
  const escaped = cleaned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|[^a-z0-9])${escaped}s?(?:[^a-z0-9]|$)`, 'i').test(haystack)
}

export function topicByKey(id: string) {
  return topicById.get(id)
}

export function topicsFor(item: Pick<TitleItem, 'id' | 'title' | 'subtitle' | 'genres'>) {
  const mapped = TITLE_TOPICS[item.id]
  if (mapped) {
    return mapped.map((id) => topicById.get(id)).filter((topic): topic is TasteTopic => Boolean(topic))
  }
  const haystack = [item.id, item.title, item.subtitle, ...item.genres].join(' ').toLowerCase()
  return TASTE_TOPICS.filter((topic) => topic.aliases.some((alias) => wordHit(haystack, alias)) || wordHit(haystack, topic.label))
}

export function topicFromText(raw: string) {
  const trimmed = raw.trim().toLowerCase()
  if (trimmed.length < 2) return undefined
  const compact = norm(trimmed)
  const exact = TASTE_TOPICS.find((topic) =>
    [topic.label, ...topic.aliases].some((alias) => {
      const key = norm(alias)
      return key === compact || compact === `${key}js`
    }),
  )
  if (exact) return exact
  return TASTE_TOPICS.find(
    (topic) => topic.aliases.some((alias) => wordHit(trimmed, alias)) || wordHit(trimmed, topic.label),
  )
}
