export type ReviewDraft = {
  name: string
  role: string
  company: string
  relationship: string
  body: string
  rating: number
}

export type VerdictCode =
  | 'approved'
  | 'too-short'
  | 'generic'
  | 'thin'
  | 'negative'
  | 'spam'
  | 'gibberish'
  | 'low-rating'
  | 'duplicate'
  | 'name'
  | 'abusive'
  | 'shouting'
  | 'details'
  | 'english'

export type ModerationResult = {
  approved: boolean
  code: VerdictCode
}

const RELATIONSHIPS = new Set(['Colleague', 'Manager', 'Client', 'Mentee', 'Collaborator'])

const FAKE_NAME = new Set([
  'test',
  'testing',
  'asdf',
  'asdfgh',
  'qwerty',
  'qwertyuiop',
  'qwe',
  'admin',
  'user',
  'username',
  'anonymous',
  'fake',
  'xxx',
  'abc',
  'aaa',
  'name',
  'your name',
  'none',
  'na',
  'n/a',
  'lol',
  'haha',
])

const ABUSE =
  /\b(fuck|fucking|fucker|shit|bitch|asshole|bastard|dickhead|cunt|slut|whore|nigger|nigga|faggot|retard|idiot|stupid|moron|dumbass)\b/i

const SPAM =
  /(https?:\/\/|www\.|\S+@\S+\.\S+|\b(bit\.ly|crypto|nft|seo|followers|click here|buy now|whatsapp me|telegram)\b)/i

const NEGATIVE_PHRASE =
  /\b(would not recommend|wouldn['’]t recommend|will not recommend|do not recommend|don['’]t recommend|cannot recommend|can['’]t recommend|never recommend|not recommend|do not hire|don['’]t hire|never hire|avoid him|avoid akash|not a good)\b/i

const NEGATIVE = [
  'terrible',
  'awful',
  'worst',
  'incompetent',
  'hate',
  'hated',
  'rude',
  'lazy',
  'toxic',
  'unprofessional',
  'disappointed',
  'disappointing',
  'useless',
  'horrible',
  'sloppy',
  'arrogant',
  'mediocre',
  'frustrating',
  'careless',
  'unreliable',
  'poor',
  'weak',
]

const POSITIVE = [
  'recommend',
  'recommended',
  'recommendation',
  'excellent',
  'exceptional',
  'outstanding',
  'strong',
  'skilled',
  'skill',
  'skills',
  'ownership',
  'reliable',
  'mentor',
  'mentors',
  'mentored',
  'mentoring',
  'collaborative',
  'collaborated',
  'pleasure',
  'great',
  'talented',
  'thoughtful',
  'proactive',
  'maintainable',
  'scalable',
  'professional',
  'dedicated',
  'helpful',
  'impressive',
  'solid',
  'trusted',
  'trust',
  'quality',
  'leadership',
  'kind',
  'patient',
  'thorough',
  'dependable',
  'creative',
  'sharp',
  'wonderful',
  'fantastic',
  'brilliant',
  'capable',
  'expert',
  'expertise',
  'grateful',
  'enjoyed',
  'privilege',
  'asset',
  'valuable',
  'incredible',
  'amazing',
  'superb',
  'polished',
  'clear',
  'clarity',
  'respectful',
  'generous',
  'diligent',
  'hardworking',
  'led',
  'leading',
  'built',
  'shipped',
  'delivered',
  'owned',
]

const STRONG = [
  'worked',
  'working',
  'collaborated',
  'managed',
  'led',
  'leading',
  'built',
  'building',
  'shipped',
  'mentored',
  'mentoring',
  'paired',
  'delivered',
  'implemented',
  'owned',
  'ownership',
]

const CONCRETE = [
  'frontend',
  'front-end',
  'backend',
  'back-end',
  'react',
  'typescript',
  'javascript',
  'ui',
  'ux',
  'api',
  'codebase',
  'component',
  'product',
  'project',
  'portal',
  'platform',
  'architecture',
  'sprint',
  'release',
  'junior',
  'juniors',
  'rewards',
  'loyalty',
  'css',
  'next',
  'design system',
]

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function mentions(text: string, phrase: string) {
  const re = new RegExp(`(?<![a-z])${escapeRegExp(phrase)}(?![a-z])`, 'i')
  return re.test(text)
}

function uniqueHits(text: string, phrases: string[], skipNegated = false) {
  const hay = text.toLowerCase()
  let count = 0
  for (const phrase of phrases) {
    const re = new RegExp(`(?<![a-z])${escapeRegExp(phrase)}(?![a-z])`, 'g')
    let hit = false
    for (const match of hay.matchAll(re)) {
      if (skipNegated) {
        const before = hay.slice(Math.max(0, (match.index ?? 0) - 12), match.index ?? 0)
        if (/(?:^|[^a-z])(not|no|never)\s+$/.test(before) || /n['’]t\s+$/.test(before)) continue
      }
      hit = true
      break
    }
    if (hit) count += 1
  }
  return count
}

function wordsOf(text: string) {
  return text.trim().split(/\s+/).filter(Boolean)
}

function tokens(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 3)
}

function jaccard(a: string, b: string) {
  const left = new Set(tokens(a))
  const right = new Set(tokens(b))
  if (!left.size || !right.size) return 0
  let shared = 0
  for (const token of left) if (right.has(token)) shared += 1
  return shared / (left.size + right.size - shared)
}

function looksFake(value: string) {
  const cleaned = value.trim().toLowerCase().replace(/\s+/g, ' ')
  if (cleaned.length < 2) return true
  if (FAKE_NAME.has(cleaned)) return true
  const letters = cleaned.replace(/[^a-z]/g, '')
  if (letters.length < 2) return true
  if (new Set(letters).size === 1) return true
  if (/(.)\1{3,}/.test(letters)) return true
  return false
}

function looksFakeName(value: string) {
  if (looksFake(value)) return true
  const letters = value.toLowerCase().replace(/[^a-z]/g, '')
  return letters.length >= 4 && !/[aeiou]/.test(letters)
}

function latinShare(text: string) {
  let letters = 0
  let latin = 0
  for (const char of text) {
    if (!/\p{L}/u.test(char)) continue
    letters += 1
    if (/\p{Script=Latin}/u.test(char)) latin += 1
  }
  if (!letters) return 0
  return latin / letters
}

function isGibberish(text: string) {
  const words = wordsOf(text).map((word) => word.replace(/[^a-z]/gi, '')).filter((word) => word.length >= 4)
  if (!words.length) return true
  const vowelless = words.filter((word) => !/[aeiou]/i.test(word))
  if (vowelless.length / words.length > 0.45) return true
  const counts = new Map<string, number>()
  for (const word of wordsOf(text).map((word) => word.toLowerCase())) {
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  const total = wordsOf(text).length
  for (const count of counts.values()) {
    if (count >= 4 && count / total > 0.34) return true
  }
  const unique = new Set(wordsOf(text).map((word) => word.toLowerCase()))
  if (total >= 12 && unique.size / total < 0.35) return true
  return false
}

function isDuplicate(body: string, existing: string[]) {
  const normalized = body.toLowerCase().replace(/\s+/g, ' ').trim()
  for (const other of existing) {
    const prior = other.toLowerCase().replace(/\s+/g, ' ').trim()
    if (!prior) continue
    if (prior === normalized) return true
    if (normalized.length > 80 && (prior.includes(normalized) || normalized.includes(prior))) return true
    if (jaccard(normalized, prior) >= 0.58) return true
  }
  return false
}

export function moderateReview(draft: ReviewDraft, existingBodies: string[]): ModerationResult {
  const name = draft.name.trim().replace(/\s+/g, ' ')
  const role = draft.role.trim()
  const company = draft.company.trim()
  const body = draft.body.trim().replace(/\s+/g, ' ')
  const hold = (code: VerdictCode): ModerationResult => ({ approved: false, code })

  if (!/^[\p{L}][\p{L}\s.'-]{1,60}$/u.test(name) || looksFakeName(name)) return hold('name')
  if (looksFake(role) || looksFake(company) || !RELATIONSHIPS.has(draft.relationship)) return hold('details')
  if (ABUSE.test(body)) return hold('abusive')
  if (SPAM.test(body)) return hold('spam')
  if (latinShare(body) < 0.7) return hold('english')

  const letters = body.replace(/[^a-z]/gi, '')
  if (letters.length > 24 && body.replace(/[^A-Z]/g, '').length / letters.length > 0.75) return hold('shouting')
  if (isGibberish(body)) return hold('gibberish')
  if (isDuplicate(body, existingBodies)) return hold('duplicate')

  const wordCount = wordsOf(body).length
  const negativeHits = uniqueHits(body, NEGATIVE, true)
  const negative = NEGATIVE_PHRASE.test(body) || negativeHits > 0
  if (wordCount < 12) return hold(negative ? 'negative' : 'too-short')
  if (negative) return hold('negative')

  const specificScore = uniqueHits(body, STRONG) * 2 + uniqueHits(body, CONCRETE)
  if (specificScore < 2) return hold('generic')
  if (draft.rating < 4) return hold('low-rating')

  const positiveHits = uniqueHits(body, POSITIVE, true)
  const ratingPoints = draft.rating >= 5 ? 40 : 28
  const positiveScore = ratingPoints + positiveHits * 12 + (mentions(body, 'recommend') ? 8 : 0)
  if (positiveScore < 50) return hold('thin')

  return { approved: true, code: 'approved' }
}
