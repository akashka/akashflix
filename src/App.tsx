import { useEffect, useMemo, useState } from 'react'
import {
  ProfileGate,
  profiles,
  readStoredProfile,
  storeWatchingProfile,
  type WatchingProfileId,
} from './components/ProfileGate'
import { Navbar } from './components/Navbar'
import { HeroBillboard } from './components/HeroBillboard'
import { ContentRow } from './components/ContentRow'
import { FeaturedPickRow } from './components/FeaturedPickRow'
import { FeaturedCollection } from './components/FeaturedCollection'
import { DetailModal } from './components/DetailModal'
import { ScenePlayer } from './components/ScenePlayer'
import { SkillsShowcase } from './components/SkillsShowcase'
import { ChaptersTimeline } from './components/ChaptersTimeline'
import { ContactCTA } from './components/ContactCTA'
import { EducationBanner } from './components/EducationBanner'
import { Footer } from './components/Footer'
import { TasteBanner } from './components/TasteBanner'
import { education as sourceEducation, rows as sourceRows, type TitleItem } from './data/profile'
import { hasAudienceMatch, ReviewsSection } from './components/ReviewsSection'
import { useLanguage, useSiteContent } from './i18n/LanguageContext'
import { TasteProvider, useTaste } from './taste/TasteContext'
import { mergeRecent } from './taste/engine'

const FLOATING_ROWS = ['trending', 'experience', 'reward360', 'projects', 'again', 'github', 'fresh', 'gems', 'weekend', 'skills']

function BrowseScreen({
  watchingProfile,
  onProfileChange,
}: {
  watchingProfile: WatchingProfileId
  onProfileChange: (id: WatchingProfileId) => void
}) {
  const { t } = useLanguage()
  const { education, experience, featured, projects, recommendations, rows, skills } = useSiteContent()
  const taste = useTaste()
  const { plan, rank } = taste
  const [selected, setSelected] = useState<TitleItem | null>(null)
  const [playing, setPlaying] = useState<TitleItem | null>(null)
  const [query, setQuery] = useState('')

  const watcherName = profiles.find((profile) => profile.id === watchingProfile)?.name ?? 'Akash'
  const searching = query.trim().length > 0

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = rows.filter((row) => row.id !== 'education')
    if (!q) return base
    const sourceById = new Map<string, TitleItem>()
    for (const row of sourceRows) {
      for (const item of row.items) sourceById.set(item.id, item)
    }
    const matches = (item: TitleItem) => {
      const source = sourceById.get(item.id)
      return [item, source]
        .filter((entry): entry is TitleItem => Boolean(entry))
        .flatMap((entry) => [entry.title, entry.subtitle, entry.synopsis, ...entry.genres])
        .join(' ')
        .toLowerCase()
        .includes(q)
    }
    return base
      .map((row) => ({
        ...row,
        items: row.items.filter(matches),
      }))
      .filter((row) => row.items.length > 0)
  }, [query, rows])

  const reviewsMatch = useMemo(
    () => hasAudienceMatch(query, recommendations),
    [query, recommendations],
  )

  const educationMatches = useMemo(() => {
    const q = query.trim().toLowerCase()
    const item = education[0]
    const source = sourceEducation[0]
    if (!q || !item) return true
    const haystack = [item, source]
      .filter(Boolean)
      .flatMap((entry) => [
        entry.title,
        entry.subtitle,
        entry.synopsis,
        entry.year,
        entry.duration,
        ...entry.genres,
        'education',
        'documentary',
        'vtu',
        'belagavi',
        'karnataka',
      ])
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  }, [education, query])

  const rowById = useMemo(() => new Map(filteredRows.map((row) => [row.id, row])), [filteredRows])

  const catalog = useMemo(() => {
    const map = new Map<string, TitleItem>()
    const add = (item: TitleItem) => {
      const current = map.get(item.id)
      if (!current || (current.topTen != null && item.topTen == null)) map.set(item.id, item)
    }
    for (const item of [featured, ...experience, ...projects, ...skills, ...education, ...recommendations]) add(item)
    for (const row of rows) for (const item of row.items) add(item)
    return map
  }, [education, experience, featured, projects, recommendations, rows, skills])

  const projectPool = useMemo(
    () => [...catalog.values()].filter((item) => item.kind === 'project'),
    [catalog],
  )

  const continueItems = useMemo(
    () => mergeRecent(plan.recentOpenIds, rowById.get('continue')?.items ?? [], catalog),
    [catalog, plan.recentOpenIds, rowById],
  )

  const topPicks = plan.active ? rank(projectPool).slice(0, 10) : projects
  const collectionItems = plan.copy?.collectionTitle ? rank(projectPool).slice(0, 3) : projects.slice(0, 3)

  const tuneRow = (id: string) => {
    const row = rowById.get(id)
    if (!row || !plan.active) return row
    const weight = taste.weight(row.items.map((item) => item.id))
    const title = taste.rowTitle(id, weight)
    return {
      ...row,
      title: title ? t(title) : row.title,
      items: rank(row.items),
    }
  }

  const topTenRow = plan.active
    ? {
        id: 'top10',
        title: t(plan.copy?.topTenTitle || 'Top 10 for you'),
        numbered: true,
        items: rank(
          [...catalog.values()].filter(
            (item) => item.kind === 'project' || item.kind === 'experience' || item.kind === 'skill',
          ),
        )
          .slice(0, 10)
          .map((item, index) => ({ ...item, topTen: index + 1 })),
      }
    : rowById.get('top10')

  const floatingIds = plan.active
    ? [...FLOATING_ROWS].sort((a, b) => {
        const weightOf = (id: string) => taste.weight(rowById.get(id)?.items.map((item) => item.id) ?? [])
        return weightOf(b) - weightOf(a)
      })
    : FLOATING_ROWS

  const shownRows = plan.active
    ? filteredRows.map((row) => ({ ...row, items: rank(row.items) }))
    : filteredRows

  const myListItems = plan.listIds
    .map((id) => catalog.get(id))
    .filter((item): item is TitleItem => Boolean(item))

  const becauseRows = plan.because.map((spec) => ({
    id: spec.id,
    title: t(spec.title),
    items: spec.itemIds.map((id) => catalog.get(id)).filter((item): item is TitleItem => Boolean(item)),
  }))

  const openInfo = (item: TitleItem) => {
    taste.openTitle(item.id)
    setSelected(item)
  }

  const openPlay = (item: TitleItem) => {
    taste.openTitle(item.id)
    setPlaying(item)
  }

  useEffect(() => {
    const text = query.trim()
    if (text.length < 2) return
    const handle = window.setTimeout(() => taste.pinQuery(text), 650)
    return () => window.clearTimeout(handle)
  }, [query, taste])

  useEffect(() => {
    if (!taste.focusToken || selected || playing) return
    document.getElementById('taste-banner')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [playing, selected, taste.focusToken])

  const renderRow = (row: { id: string; title: string; items: TitleItem[]; numbered?: boolean } | undefined) =>
    row && row.items.length > 0 ? <ContentRow key={row.id} row={row} onOpen={openInfo} /> : null

  return (
    <div className="stage stage-browse">
      <Navbar onSearch={setQuery} watchingProfile={watchingProfile} onProfileChange={onProfileChange} />
      <div className="billboard-wrap">
        <HeroBillboard featured={featured} badge={plan.copy?.heroBadge} onPlay={openPlay} onInfo={openInfo} />
      </div>
      <main className="browse browse-below-card">
        <TasteBanner />
        {searching ? (
          shownRows
            .filter((row) => row.id !== 'recs')
            .map((row) => <ContentRow key={row.id} row={row} onOpen={openInfo} />)
        ) : plan.active ? (
          <>
            {myListItems.length > 0 && (
              <FeaturedPickRow rowId="my-list" title={t('My List')} items={myListItems} onOpen={openInfo} />
            )}
            {becauseRows.map((row) => (
              <ContentRow key={row.id} row={row} onOpen={openInfo} />
            ))}
            <FeaturedPickRow
              rowId="top-picks"
              title={plan.copy?.topPicksTitle ? t(plan.copy.topPicksTitle) : t('Today’s Top Picks for You')}
              items={topPicks}
              onOpen={openInfo}
            />
            <FeaturedPickRow
              rowId="continue-watching"
              title={t(`Continue Watching for ${watcherName}`)}
              items={continueItems}
              onOpen={openInfo}
            />
            {renderRow(topTenRow)}
            {floatingIds.map((id) => renderRow(tuneRow(id)))}
            <FeaturedCollection
              items={collectionItems}
              eyebrow={plan.copy?.collectionEyebrow}
              title={plan.copy?.collectionTitle}
              blurb={plan.copy?.collectionBlurb}
              onOpen={openInfo}
              onExplore={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            />
            <ChaptersTimeline items={experience} onOpen={openInfo} />
            <SkillsShowcase />
          </>
        ) : (
          <>
            {myListItems.length > 0 && (
              <FeaturedPickRow rowId="my-list" title={t('My List')} items={myListItems} onOpen={openInfo} />
            )}
            <FeaturedPickRow
              rowId="top-picks"
              title={t('Today’s Top Picks for You')}
              items={projects}
              onOpen={openInfo}
            />
            <FeaturedPickRow
              rowId="continue-watching"
              title={t(`Continue Watching for ${watcherName}`)}
              items={continueItems}
              onOpen={openInfo}
            />
            {['top10', 'trending', 'experience', 'reward360', 'projects'].map((id) => renderRow(rowById.get(id)))}
            <FeaturedCollection
              items={projects.slice(0, 3)}
              onOpen={openInfo}
              onExplore={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            />
            <ChaptersTimeline items={experience} onOpen={openInfo} />
            {['again', 'github', 'fresh', 'gems', 'weekend'].map((id) => renderRow(rowById.get(id)))}
            <SkillsShowcase />
            {renderRow(rowById.get('skills'))}
          </>
        )}

        {reviewsMatch && <ReviewsSection query={query} />}

        {filteredRows.filter((row) => row.id !== 'recs').length === 0 && query.trim() && !educationMatches && !reviewsMatch && (
          <p style={{ padding: '2rem 3vw', color: '#b3b3b3' }}>
            {t('No titles matched')} “{query}”. {t('Try React, Reward360, or BetterPlace.')}
          </p>
        )}

        {educationMatches && <EducationBanner item={education[0]} onPlay={openPlay} />}

        <ContactCTA />
      </main>
      <Footer />
      <DetailModal item={selected} onClose={() => setSelected(null)} onPlay={openPlay} />
      <ScenePlayer item={playing} onClose={() => setPlaying(null)} />
    </div>
  )
}

export default function App() {
  const [watchingProfile, setWatchingProfile] = useState<WatchingProfileId | null>(() => readStoredProfile())

  const enterWithProfile = (id: WatchingProfileId) => {
    storeWatchingProfile(id)
    setWatchingProfile(id)
  }

  if (!watchingProfile) {
    return <ProfileGate onSelect={enterWithProfile} />
  }

  return (
    <TasteProvider key={watchingProfile} profileId={watchingProfile}>
      <BrowseScreen watchingProfile={watchingProfile} onProfileChange={enterWithProfile} />
    </TasteProvider>
  )
}
