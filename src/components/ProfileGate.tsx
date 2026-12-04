import { useLanguage } from '../i18n/LanguageContext'
import { LanguageMenu } from './LanguageMenu'

export const WATCHING_PROFILE_KEY = 'akashflix-watching-profile'

export const profiles = [
  {
    id: 'akash',
    name: 'Akash',
    photo: '/media/profiles/profile-akash.jpg',
  },
  {
    id: 'recruiter',
    name: 'Recruiter',
    photo: '/media/profiles/profile-recruiter.png',
  },
  {
    id: 'friends',
    name: 'Friends',
    photo: '/media/profiles/profile-friends.png',
  },
  {
    id: 'others',
    name: 'Others',
    photo: '/media/profiles/profile-others.png',
  },
] as const

export type WatchingProfileId = (typeof profiles)[number]['id']

export function readStoredProfile(): WatchingProfileId | null {
  try {
    const value = localStorage.getItem(WATCHING_PROFILE_KEY)
    if (!value) return null
    return profiles.some((p) => p.id === value) ? (value as WatchingProfileId) : null
  } catch {
    return null
  }
}

export function storeWatchingProfile(id: WatchingProfileId) {
  try {
    localStorage.setItem(WATCHING_PROFILE_KEY, id)
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearStoredProfile() {
  try {
    localStorage.removeItem(WATCHING_PROFILE_KEY)
  } catch {
    /* ignore */
  }
}

interface Props {
  onSelect: (id: WatchingProfileId) => void
}

export function ProfileGate({ onSelect }: Props) {
  const { t } = useLanguage()
  return (
    <div className="gate">
      <div className="gate-lang">
        <LanguageMenu />
      </div>
      <h1 className="gate-watching">{t('Who’s Watching?')}</h1>
      <div className="gate-profiles">
        {profiles.map((p) => (
          <button
            key={p.id}
            type="button"
            className="gate-profile"
            onClick={() => onSelect(p.id)}
          >
            <div className={`gate-avatar ${p.id === 'akash' ? '' : 'gate-avatar-art'}`}>
              <img
                src={p.photo}
                alt={p.name}
                className="gate-photo"
                width={1024}
                height={1024}
                decoding="async"
              />
            </div>
            <span className="gate-name">{t(p.name)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
