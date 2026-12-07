import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { TitleItem } from '../data/profile'
import { useLanguage } from '../i18n/LanguageContext'
import {
  buildTastePlan,
  displayMatch,
  emptyTaste,
  rowTitleFor,
  rowWeight,
  sourceTitle,
  tasteNote,
  titleScore,
  topicLabelsFor,
  type TastePlan,
  type TasteState,
} from './engine'
import { topicFromText } from './topics'

const STORAGE_PREFIX = 'akashflix-taste:'

interface TasteContextValue {
  plan: TastePlan
  focusToken: number
  isLiked: (id: string) => boolean
  isListed: (id: string) => boolean
  isPinned: (topicId: string) => boolean
  openTitle: (id: string) => void
  toggleLike: (id: string) => void
  toggleList: (id: string) => void
  pinGenre: (label: string) => void
  pinQuery: (text: string) => void
  reset: () => void
  rank: (items: TitleItem[]) => TitleItem[]
  matchFor: (item: TitleItem) => number
  noteFor: (id: string) => string | null
  weight: (ids: string[]) => number
  rowTitle: (rowId: string, weight: number) => string | null
}

const TasteContext = createContext<TasteContextValue | null>(null)

function storageKey(profileId: string) {
  return `${STORAGE_PREFIX}${profileId}`
}

function asStrings(value: unknown) {
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : []
}

function loadTaste(profileId: string): TasteState {
  try {
    const raw = localStorage.getItem(storageKey(profileId))
    if (!raw) return emptyTaste
    const parsed = JSON.parse(raw) as {
      opens?: { titleId?: unknown; at?: unknown }[]
      likes?: unknown
      list?: unknown
      topics?: Record<string, unknown>
      last?: { kind?: unknown; titleId?: unknown; topicId?: unknown; at?: unknown }
    }
    const opens = (parsed.opens ?? [])
      .filter((entry) => typeof entry?.titleId === 'string' && typeof entry.at === 'number')
      .map((entry) => ({ titleId: entry.titleId as string, at: entry.at as number }))
      .slice(-40)
    const topics: Record<string, number> = {}
    if (parsed.topics) {
      for (const [key, value] of Object.entries(parsed.topics)) {
        if (typeof value === 'number') topics[key] = value
      }
    }
    const gestures = ['like', 'list', 'genre', 'open'] as const
    const lastKind = parsed.last?.kind
    const last =
      typeof lastKind === 'string' &&
      (gestures as readonly string[]).includes(lastKind) &&
      typeof parsed.last?.at === 'number'
        ? {
            kind: lastKind as (typeof gestures)[number],
            titleId: typeof parsed.last.titleId === 'string' ? parsed.last.titleId : undefined,
            topicId: typeof parsed.last.topicId === 'string' ? parsed.last.topicId : undefined,
            at: parsed.last.at,
          }
        : null
    return {
      opens,
      likes: asStrings(parsed.likes).slice(-40),
      list: asStrings(parsed.list).slice(-40),
      topics,
      last,
    }
  } catch {
    return emptyTaste
  }
}

function likeCopy(titleId: string, added: boolean) {
  if (!added) return 'Like removed.'
  const labels = topicLabelsFor(titleId)
  if (labels.length === 0) return 'Liked. We’ll keep that in your mix.'
  if (labels.length === 1) return `Liked. More ${labels[0]} is moving up.`
  return `Liked. ${labels[0]} and ${labels[1]} are moving up.`
}

function listCopy(titleId: string, added: boolean) {
  if (!added) return 'Removed from My List.'
  const labels = topicLabelsFor(titleId)
  if (labels.length === 0) return 'Saved to My List.'
  if (labels.length === 1) return `Saved to My List. More ${labels[0]} stays close.`
  return `Saved to My List. ${labels[0]} and ${labels[1]} stay close.`
}

export function TasteProvider({ profileId, children }: { profileId: string; children: ReactNode }) {
  const { t } = useLanguage()
  const [state, setState] = useState<TasteState>(() => loadTaste(profileId))
  const [notice, setNotice] = useState<string | null>(null)
  const [focusToken, setFocusToken] = useState(0)
  const stateRef = useRef(state)
  const noticeTimer = useRef(0)

  useEffect(() => {
    stateRef.current = state
    try {
      localStorage.setItem(storageKey(profileId), JSON.stringify(state))
    } catch {
      /* private mode or quota */
    }
  }, [profileId, state])

  useEffect(() => () => window.clearTimeout(noticeTimer.current), [])

  const notify = useCallback((message: string) => {
    setNotice(message)
    window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3200)
  }, [])

  const commit = useCallback(
    (next: TasteState, message?: string) => {
      const previousLead = buildTastePlan(stateRef.current).lead?.id ?? ''
      const nextLead = buildTastePlan(next).lead?.id ?? ''
      const previous = stateRef.current
      const moved =
        nextLead !== previousLead ||
        next.likes.length !== previous.likes.length ||
        next.list.length !== previous.list.length ||
        Object.keys(next.topics).length !== Object.keys(previous.topics).length
      stateRef.current = next
      setState(next)
      if (moved) setFocusToken((token) => token + 1)
      if (message) notify(message)
    },
    [notify],
  )

  const plan = useMemo(() => buildTastePlan(state), [state])

  const value = useMemo<TasteContextValue>(() => {
    const decorate = (item: TitleItem) => {
      const source = sourceTitle(item.id)
      const base = source?.match ?? item.match
      if (!plan.active) return item.match === base ? item : { ...item, match: base }
      const match = displayMatch(base, titleScore(item.id, plan, state))
      return match === item.match ? item : { ...item, match }
    }
    return {
      plan,
      focusToken,
      isLiked: (id) => state.likes.includes(id),
      isListed: (id) => state.list.includes(id),
      isPinned: (topicId) => Boolean(state.topics[topicId]),
      openTitle: (id) => {
        const now = Date.now()
        commit({
          ...stateRef.current,
          opens: [...stateRef.current.opens, { titleId: id, at: now }].slice(-40),
          last: { kind: 'open', titleId: id, at: now },
        })
      },
      toggleLike: (id) => {
        const liked = stateRef.current.likes.includes(id)
        const now = Date.now()
        commit(
          {
            ...stateRef.current,
            likes: liked ? stateRef.current.likes.filter((entry) => entry !== id) : [...stateRef.current.likes, id].slice(-40),
            last: liked ? stateRef.current.last : { kind: 'like', titleId: id, at: now },
          },
          likeCopy(id, !liked),
        )
      },
      toggleList: (id) => {
        const listed = stateRef.current.list.includes(id)
        const now = Date.now()
        commit(
          {
            ...stateRef.current,
            list: listed ? stateRef.current.list.filter((entry) => entry !== id) : [...stateRef.current.list, id].slice(-40),
            last: listed ? stateRef.current.last : { kind: 'list', titleId: id, at: now },
          },
          listCopy(id, !listed),
        )
      },
      pinGenre: (label) => {
        const topic = topicFromText(label)
        if (!topic || stateRef.current.topics[topic.id]) return
        commit(
          {
            ...stateRef.current,
            topics: { ...stateRef.current.topics, [topic.id]: Date.now() },
            last: { kind: 'genre', topicId: topic.id, at: Date.now() },
          },
          `More ${topic.label} coming up.`,
        )
      },
      pinQuery: (text) => {
        const topic = topicFromText(text)
        if (!topic || stateRef.current.topics[topic.id]) return
        commit(
          {
            ...stateRef.current,
            topics: { ...stateRef.current.topics, [topic.id]: Date.now() },
            last: { kind: 'genre', topicId: topic.id, at: Date.now() },
          },
          `More ${topic.label} coming up.`,
        )
      },
      reset: () => {
        stateRef.current = emptyTaste
        setState(emptyTaste)
        notify('Back to the full lineup.')
      },
      rank: (items) => {
        if (!plan.active) return items
        return [...items].sort((a, b) => titleScore(b.id, plan, state) - titleScore(a.id, plan, state)).map(decorate)
      },
      matchFor: (item) => {
        const base = sourceTitle(item.id)?.match ?? item.match
        if (!plan.active) return base
        return displayMatch(base, titleScore(item.id, plan, state))
      },
      noteFor: (id) => tasteNote(id, plan, state),
      weight: (ids) => rowWeight(ids, plan),
      rowTitle: (rowId, weight) => rowTitleFor(plan, rowId, weight),
    }
  }, [commit, focusToken, notify, plan, state])

  return (
    <TasteContext.Provider value={value}>
      {children}
      {notice ? (
        <div className="taste-toast" role="status">
          {t(notice)}
        </div>
      ) : null}
    </TasteContext.Provider>
  )
}

export function useTaste() {
  const value = useContext(TasteContext)
  if (!value) throw new Error('useTaste must be used within TasteProvider')
  return value
}
