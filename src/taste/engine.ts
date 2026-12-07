import { allTitles, type TitleItem } from '../data/profile'
import { topicByKey, topicsFor, type TasteTopic } from './topics'

export type TasteGesture = 'like' | 'list' | 'genre' | 'open'

export interface TasteSignal {
  titleId: string
  at: number
}

export interface TasteLast {
  kind: TasteGesture
  titleId?: string
  topicId?: string
  at: number
}

export interface TasteState {
  opens: TasteSignal[]
  likes: string[]
  list: string[]
  topics: Record<string, number>
  last: TasteLast | null
}

export interface TopicScore {
  id: string
  label: string
  score: number
  gesture: TasteGesture
}

export interface BecauseRowSpec {
  id: string
  title: string
  itemIds: string[]
}

export interface TasteCopy {
  bannerKicker: string
  banner: string
  heroBadge: string | null
  topPicksTitle: string | null
  collectionEyebrow: string | null
  collectionTitle: string | null
  collectionBlurb: string | null
  skillsKicker: string | null
  skillsTitle: string | null
  skillsText: string | null
  topTenTitle: string | null
}

export interface TastePlan {
  engaged: boolean
  active: boolean
  lead: TopicScore | null
  support: TopicScore | null
  topics: TopicScore[]
  because: BecauseRowSpec[]
  copy: TasteCopy | null
  recentOpenIds: string[]
  listIds: string[]
}

export const emptyTaste: TasteState = {
  opens: [],
  likes: [],
  list: [],
  topics: {},
  last: null,
}

const sourceById = new Map(allTitles.map((item) => [item.id, item]))

const OPEN_WEIGHT = 1
const LIST_WEIGHT = 2.4
const LIKE_WEIGHT = 4
const GENRE_WEIGHT = 3.2
const gestureRank: Record<TasteGesture, number> = { open: 1, genre: 2, list: 3, like: 4 }

export function sourceTitle(id: string) {
  return sourceById.get(id)
}

function topicMap(state: TasteState) {
  const scores = new Map<string, { score: number; rank: number }>()
  const add = (topic: TasteTopic, amount: number, gesture: TasteGesture) => {
    const current = scores.get(topic.id) ?? { score: 0, rank: 0 }
    current.score += amount
    current.rank = Math.max(current.rank, gestureRank[gesture])
    scores.set(topic.id, current)
  }
  const openCounts = new Map<string, number>()
  for (const open of state.opens) openCounts.set(open.titleId, (openCounts.get(open.titleId) ?? 0) + 1)
  for (const [titleId, count] of openCounts) {
    const item = sourceById.get(titleId)
    if (!item) continue
    for (const topic of topicsFor(item)) add(topic, Math.min(count, 3) * OPEN_WEIGHT, 'open')
  }
  const latest = state.opens[state.opens.length - 1]
  if (latest) {
    const item = sourceById.get(latest.titleId)
    if (item) for (const topic of topicsFor(item)) add(topic, 0.75, 'open')
  }
  for (const titleId of state.likes) {
    const item = sourceById.get(titleId)
    if (!item) continue
    for (const topic of topicsFor(item)) add(topic, LIKE_WEIGHT, 'like')
  }
  for (const titleId of state.list) {
    const item = sourceById.get(titleId)
    if (!item) continue
    for (const topic of topicsFor(item)) add(topic, LIST_WEIGHT, 'list')
  }
  for (const [topicId, at] of Object.entries(state.topics)) {
    if (!at) continue
    const topic = topicByKey(topicId)
    if (!topic) continue
    add(topic, GENRE_WEIGHT, 'genre')
  }
  return scores
}

function gestureFromRank(rank: number): TasteGesture {
  if (rank >= 4) return 'like'
  if (rank >= 3) return 'list'
  if (rank >= 2) return 'genre'
  return 'open'
}

function scoreItem(item: TitleItem, state: TasteState, scores: Map<string, { score: number }>, biasProjects: boolean) {
  let score = item.match
  const topicIds = new Set(topicsFor(item).map((topic) => topic.id))
  for (const [topicId, entry] of scores) {
    if (topicIds.has(topicId)) score += entry.score * 8
  }
  if (state.likes.includes(item.id)) score += 20
  if (state.list.includes(item.id)) score += 12
  let opens = 0
  for (const open of state.opens) {
    if (open.titleId === item.id) opens += 1
  }
  score += Math.min(opens, 3) * 5
  if (biasProjects && item.kind === 'project') score += 6
  return score
}

function titlesForTopic(topicId: string) {
  return allTitles.filter(
    (item) =>
      (item.kind === 'project' || item.kind === 'experience') &&
      topicsFor(item).some((topic) => topic.id === topicId),
  )
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? ''
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`
}

function becauseTitle(topic: TopicScore) {
  if (topic.gesture === 'like') return `Because you liked ${topic.label}`
  if (topic.gesture === 'list') return `Because you added ${topic.label}`
  if (topic.gesture === 'genre') return `More ${topic.label} for you`
  return `Because you watched ${topic.label}`
}

function projectCount(topicId: string) {
  return allTitles.filter((item) => item.kind === 'project' && topicsFor(item).some((topic) => topic.id === topicId)).length
}

interface Anchor {
  kind: TasteGesture
  item: TitleItem | null
}

function resolveAnchor(state: TasteState): Anchor | null {
  const last = state.last
  if (last?.kind === 'genre') return { kind: 'genre', item: null }
  if (last?.titleId) {
    const item = sourceById.get(last.titleId) ?? null
    const stillLiked = last.kind !== 'like' || state.likes.includes(last.titleId)
    const stillListed = last.kind !== 'list' || state.list.includes(last.titleId)
    if (item && stillLiked && stillListed) return { kind: last.kind, item }
  }
  const liked = state.likes[state.likes.length - 1]
  if (liked && sourceById.get(liked)) return { kind: 'like', item: sourceById.get(liked) ?? null }
  const listed = state.list[state.list.length - 1]
  if (listed && sourceById.get(listed)) return { kind: 'list', item: sourceById.get(listed) ?? null }
  const opened = state.opens[state.opens.length - 1]
  if (opened && sourceById.get(opened.titleId)) return { kind: 'open', item: sourceById.get(opened.titleId) ?? null }
  return null
}

function verb(kind: TasteGesture) {
  if (kind === 'like') return 'liking'
  if (kind === 'list') return 'saving'
  if (kind === 'genre') return 'choosing'
  return 'watching'
}

function bannerSentence(kind: TasteGesture, subject: string, label: string, names: string, same: boolean) {
  const are = names.includes(' and ') || names.includes(', ') ? 'are' : 'is'
  if (!names) {
    if (kind === 'like') return `You liked ${same ? label : subject}. ${label} is moving up in your mix.`
    if (kind === 'list') return `You saved ${same ? label : subject}. ${label} stays close.`
    if (kind === 'genre') return `You picked ${label}. Related rows are moving up.`
    return `You opened ${same ? label : subject}. ${label} is moving up in your mix.`
  }
  if (kind === 'genre' || same) {
    if (kind === 'like') return `You liked ${label}, so ${names} ${are} leading the page.`
    if (kind === 'list') return `You added ${label}, so ${names} ${are} staying near the top.`
    if (kind === 'genre') return `You picked ${label}, so ${names} ${are} higher on the page.`
    return `You opened ${label}, so ${names} ${are} leading the page.`
  }
  if (kind === 'like') return `You liked ${subject}, so other ${label} work like ${names} moved up.`
  if (kind === 'list') return `You saved ${subject}. More ${label} titles, including ${names}, are up front.`
  return `You opened ${subject}. More ${label} is up front, including ${names}.`
}

function buildCopy(
  state: TasteState,
  lead: TopicScore | null,
  support: TopicScore | null,
  scores: Map<string, { score: number }>,
  because: BecauseRowSpec[],
): TasteCopy | null {
  const anchor = resolveAnchor(state)
  if (!anchor && !lead && state.likes.length === 0 && state.list.length === 0 && Object.keys(state.topics).length === 0) {
    return null
  }
  if (!lead) {
    const name = anchor?.item?.title
    if (!name) return null
    const banner =
      anchor?.kind === 'like'
        ? `You liked ${name}. It’s in your taste now.`
        : anchor?.kind === 'list'
          ? `You saved ${name} to My List.`
          : `You opened ${name}. It’s now first in Continue Watching.`
    return {
      bannerKicker: 'Picked for you',
      banner,
      heroBadge: null,
      topPicksTitle: null,
      collectionEyebrow: null,
      collectionTitle: null,
      collectionBlurb: null,
      skillsKicker: null,
      skillsTitle: null,
      skillsText: null,
      topTenTitle: null,
    }
  }

  const examples = titlesForTopic(lead.id)
    .filter((item) => item.kind === 'project' && item.id !== anchor?.item?.id)
    .sort((a, b) => scoreItem(b, state, scores, true) - scoreItem(a, state, scores, true))
    .slice(0, 3)
  const names = joinNames(examples.map((item) => item.title))
  const subject = anchor?.item?.title ?? lead.label
  const same = !anchor?.item || anchor.item.title === lead.label || anchor.kind === 'genre'
  const kind = anchor?.kind ?? 'open'
  let banner = bannerSentence(kind, subject, lead.label, names, same)
  if (support && because.some((row) => row.id === `because-${support.id}`)) {
    banner += ` ${support.label} is in the mix too.`
  }

  const watching = verb(kind)
  return {
    bannerKicker: 'Picked for you',
    banner,
    heroBadge: `For you · ${lead.label}`,
    topPicksTitle: names ? `Today’s ${lead.label} Picks for You` : null,
    collectionEyebrow: names ? 'Picked for you' : null,
    collectionTitle: names ? `More ${lead.label}` : null,
    collectionBlurb: names
      ? `${names} landed here because they match the ${lead.label} work you’ve been ${watching}.`
      : null,
    skillsKicker: `Tuned to ${lead.label}`,
    skillsTitle: `TITLE DECK · ${lead.label.toUpperCase()}`,
    skillsText: `${lead.label} is carrying the most weight, based on what you’ve opened, liked, and saved.`,
    topTenTitle: 'Top 10 for you',
  }
}

function buildBecause(topics: TopicScore[], state: TasteState, scores: Map<string, { score: number }>) {
  const rows: BecauseRowSpec[] = []
  const used = new Set<string>()
  for (const topic of topics.slice(0, 2)) {
    const items = titlesForTopic(topic.id).sort((a, b) => {
      const kindDelta = (a.kind === 'project' ? 0 : 1) - (b.kind === 'project' ? 0 : 1)
      if (kindDelta) return kindDelta
      return scoreItem(b, state, scores, true) - scoreItem(a, state, scores, true)
    })
    const fresh = items.filter((item) => !used.has(item.id))
    if (fresh.length < 2) continue
    for (const item of items) used.add(item.id)
    rows.push({
      id: `because-${topic.id}`,
      title: becauseTitle(topic),
      itemIds: items.slice(0, 12).map((item) => item.id),
    })
  }
  return rows
}

export function buildTastePlan(state: TasteState): TastePlan {
  const scores = topicMap(state)
  const anchor = resolveAnchor(state)
  const anchorOrder = new Map(anchor?.item ? topicsFor(anchor.item).map((topic, index) => [topic.id, index]) : [])
  const topics: TopicScore[] = [...scores.entries()]
    .map(([id, entry]) => {
      const topic = topicByKey(id)
      return topic
        ? { id: topic.id, label: topic.label, score: entry.score, gesture: gestureFromRank(entry.rank) }
        : null
    })
    .filter((topic): topic is TopicScore => Boolean(topic))
    .sort(
      (a, b) =>
        b.score - a.score ||
        (anchorOrder.get(a.id) ?? 100) - (anchorOrder.get(b.id) ?? 100) ||
        projectCount(b.id) - projectCount(a.id),
    )

  const lead = topics[0] ?? null
  const support = topics[1] ?? null
  const because = lead ? buildBecause(topics, state, scores) : []
  const recentOpenIds: string[] = []
  for (let index = state.opens.length - 1; index >= 0; index -= 1) {
    const titleId = state.opens[index].titleId
    if (!recentOpenIds.includes(titleId)) recentOpenIds.push(titleId)
  }
  const engaged = Boolean(lead) || state.likes.length > 0 || state.list.length > 0 || state.opens.length > 0
  return {
    engaged,
    active: Boolean(lead),
    lead,
    support,
    topics,
    because,
    copy: engaged ? buildCopy(state, lead, support, scores, because) : null,
    recentOpenIds,
    listIds: [...state.list].reverse(),
  }
}

export function titleScore(id: string, plan: TastePlan, state: TasteState) {
  const item = sourceById.get(id)
  if (!item) return 0
  const scores = new Map(plan.topics.map((topic) => [topic.id, { score: topic.score }]))
  return scoreItem(item, state, scores, plan.active)
}

export function displayMatch(base: number, score: number) {
  const bump = Math.round(Math.min(8, Math.max(0, score - base) / 5))
  return Math.min(99, base + bump)
}

export function rowWeight(ids: string[], plan: TastePlan) {
  if (!plan.active) return 0
  let total = 0
  for (const id of ids) {
    const item = sourceById.get(id)
    if (!item) continue
    const topicIds = new Set(topicsFor(item).map((topic) => topic.id))
    plan.topics.forEach((topic, index) => {
      if (topicIds.has(topic.id)) total += topic.score / (index + 1)
    })
  }
  return total
}

export function rowTitleFor(plan: TastePlan, rowId: string, weight: number) {
  if (!plan.lead || weight <= 0) return null
  const label = plan.lead.label
  switch (rowId) {
    case 'trending':
      return `Trending in ${label}`
    case 'projects':
      return `${label} projects first`
    case 'github':
      return `GitHub · ${label} first`
    case 'skills':
      return `Skills around ${label}`
    case 'fresh':
      return `New releases · ${label}`
    case 'experience':
      return `Experience that fits ${label}`
    case 'reward360':
      return plan.lead.id === 'loyalty' ? 'Because loyalty is in your mix' : null
    case 'weekend':
      return `Weekend binge · ${label}`
    default:
      return null
  }
}

export function tasteNote(id: string, plan: TastePlan, state: TasteState) {
  if (!plan.engaged) return null
  const item = sourceById.get(id)
  if (!item) return null
  const labels = topicsFor(item).map((topic) => topic.label)
  const lane = plan.lead?.label ?? labels[0]
  if (state.likes.includes(id)) {
    return lane ? `You liked this. Similar ${lane} titles are higher on the page.` : 'You liked this. It’s part of your taste now.'
  }
  if (state.list.includes(id)) {
    return lane ? `On your list. ${lane} stays close because of saves like this.` : 'On your list.'
  }
  if (plan.lead && labels.includes(plan.lead.label)) {
    return `This sits higher because it lines up with ${plan.lead.label}.`
  }
  return null
}

export function topicLabelsFor(id: string) {
  const item = sourceById.get(id)
  if (!item) return []
  return topicsFor(item).slice(0, 2).map((topic) => topic.label)
}

export function mergeRecent(recentIds: string[], fallback: TitleItem[], byId: Map<string, TitleItem>) {
  const seen = new Set<string>()
  const merged: TitleItem[] = []
  const push = (item: TitleItem | undefined) => {
    if (!item || seen.has(item.id)) return
    seen.add(item.id)
    merged.push(item)
  }
  for (const id of recentIds) push(byId.get(id))
  for (const item of fallback) push(item)
  return merged.slice(0, 12)
}
