import { useMemo, useState } from 'react'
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
import { SkillsShowcase } from './components/SkillsShowcase'
import { ChaptersTimeline } from './components/ChaptersTimeline'
import { ContactCTA } from './components/ContactCTA'
import { EducationBanner } from './components/EducationBanner'
import { Footer } from './components/Footer'
import { education as sourceEducation, rows as sourceRows, type TitleItem } from './data/profile'
import { useLanguage, useSiteContent } from './i18n/LanguageContext'

export default function App() {
  const { t } = useLanguage()
  const { education, experience, featured, projects, rows } = useSiteContent()
  const [watchingProfile, setWatchingProfile] = useState<WatchingProfileId | null>(() => readStoredProfile())
  const [selected, setSelected] = useState<TitleItem | null>(null)
  const [query, setQuery] = useState('')

  const topPicks = [projects[0], projects[1], projects[2], projects[3], projects[4], projects[5]].filter(Boolean)
  const continueWatching = [experience[0], experience[1], projects[0], projects[1], projects[2]].filter(Boolean)
  const collectionItems = [projects[0], projects[1], projects[2]].filter(Boolean)
  const top10Row = rows.find((row) => row.id === 'top10')
  const watcherName = profiles.find((profile) => profile.id === watchingProfile)?.name ?? 'Akash'

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = rows.filter((row) => !['top10', 'continue', 'education'].includes(row.id))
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

  const enterWithProfile = (id: WatchingProfileId) => {
    storeWatchingProfile(id)
    setWatchingProfile(id)
  }

  if (!watchingProfile) {
    return <ProfileGate onSelect={enterWithProfile} />
  }

  return (
    <div className="stage stage-browse">
      <Navbar onSearch={setQuery} watchingProfile={watchingProfile} onProfileChange={enterWithProfile} />
      <div className="billboard-wrap">
        <HeroBillboard featured={featured} onPlay={setSelected} />
      </div>
      <main className="browse browse-below-card">
        {!query.trim() && (
          <>
            <FeaturedPickRow
              rowId="top-picks"
              title={t('Today’s Top Picks for You')}
              items={topPicks}
              onOpen={setSelected}
            />
            <FeaturedPickRow
              rowId="continue"
              title={t(`Continue Watching for ${watcherName}`)}
              items={continueWatching}
              onOpen={setSelected}
            />
            {top10Row && <ContentRow row={top10Row} onOpen={setSelected} />}
          </>
        )}

        {filteredRows.slice(0, 2).map((row) => (
          <ContentRow key={row.id} row={row} onOpen={setSelected} />
        ))}

        {!query.trim() && (
          <FeaturedCollection
            items={collectionItems}
            onOpen={setSelected}
            onExplore={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
          />
        )}

        <ChaptersTimeline items={experience} onOpen={setSelected} />
        <SkillsShowcase />

        {filteredRows.slice(2).map((row) => (
          <ContentRow key={row.id} row={row} onOpen={setSelected} />
        ))}

        {filteredRows.length === 0 && query.trim() && !educationMatches && (
          <p style={{ padding: '2rem 3vw', color: '#b3b3b3' }}>
            {t('No titles matched')} “{query}”. {t('Try React, Reward360, or BetterPlace.')}
          </p>
        )}

        {educationMatches && <EducationBanner item={education[0]} onPlay={setSelected} />}

        <ContactCTA />
      </main>
      <Footer />
      <DetailModal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
