const CACHE_PREFIX = 'akashflix-tr:'
const DELIM = '\n||| \n'
const MAX_BYTES = 420

/** Kept as written so names and product brands survive machine translation. */
const PROTECT = [
  'Akash Agarwal',
  'Reward360 Global Services',
  'Reckonsys Tech Labs',
  'Greater Bengaluru Area',
  'Reward360',
  'Akashflix',
  'Reckonsys',
  'BetterPlace',
  'Edge Rewards',
  'GitHub',
  'LinkedIn',
  'WhatsApp',
  'TypeScript',
  'JavaScript',
  'Next.js',
  'Node.js',
  'React.js',
  'React',
  'Akash',
]

const SKIP_KEYS = new Set([
  'id',
  'kind',
  'href',
  'link',
  'image',
  'logo',
  'video',
  'scene',
  'accent',
  'accentSecondary',
  'email',
  'phone',
  'phoneDisplay',
  'linkedin',
  'github',
  'whatsapp',
  'handle',
  'photo',
])

export function shouldSkipTranslation(text: string) {
  const value = text.trim()
  if (!value) return true
  if (/^(https?:|mailto:|tel:)/i.test(value)) return true
  if (value.startsWith('/') || value.startsWith('#')) return true
  if (/^#[0-9a-f]{3,8}$/i.test(value)) return true
  if (/^[\d\s.%+\-–—:/]+$/.test(value)) return true
  if (/^[\d\s.%+\-–—:yYmM]+$/.test(value)) return true
  if (/^[\w.+-]+@[\w.-]+\.\w+$/.test(value)) return true
  return false
}

export function mapStrings<T>(value: T, translate: (text: string) => string, key?: string): T {
  if (typeof value === 'string') {
    if (key && SKIP_KEYS.has(key)) return value
    return translate(value) as T
  }
  if (Array.isArray(value)) {
    return value.map((entry) => mapStrings(entry, translate)) as T
  }
  if (value && typeof value === 'object') {
    const copy: Record<string, unknown> = {}
    for (const [entryKey, entryValue] of Object.entries(value)) {
      copy[entryKey] = mapStrings(entryValue, translate, entryKey)
    }
    return copy as T
  }
  return value
}

function cacheKey(lang: string, text: string) {
  return `${CACHE_PREFIX}${lang}:${text}`
}

export function readTranslationCache(lang: string) {
  const dict: Record<string, string> = {}
  const prefix = `${CACHE_PREFIX}${lang}:`
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (!key?.startsWith(prefix)) continue
      const value = localStorage.getItem(key)
      if (value) dict[key.slice(prefix.length)] = value
    }
  } catch {
    /* private mode */
  }
  return dict
}

function writeCache(lang: string, text: string, translated: string) {
  try {
    localStorage.setItem(cacheKey(lang, text), translated)
  } catch {
    /* quota */
  }
}

function shield(text: string) {
  let shielded = text
  const slots: string[] = []
  for (const term of PROTECT) {
    if (!shielded.includes(term)) continue
    const token = `XZX${slots.length}XZX`
    slots.push(term)
    shielded = shielded.split(term).join(token)
  }
  return { shielded, slots }
}

function restore(text: string, slots: string[]) {
  return slots.reduce((result, term, index) => result.split(`XZX${index}XZX`).join(term), text)
}

function decodeEntities(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function byteLength(value: string) {
  return new TextEncoder().encode(value).length
}

async function requestTranslation(text: string, lang: string) {
  const params = new URLSearchParams({
    q: text,
    langpair: `en|${lang}`,
    de: 'akash.ka01@gmail.com',
  })
  const response = await fetch(`https://api.mymemory.translated.net/get?${params}`)
  if (!response.ok) throw new Error('Translation service unavailable')
  const payload = (await response.json()) as {
    responseStatus?: number
    responseData?: { translatedText?: string }
    quotaFinished?: boolean
  }
  const translated = payload.responseData?.translatedText?.trim() ?? ''
  if (!translated || translated.includes('MYMEMORY WARNING') || payload.quotaFinished) {
    throw new Error('Translation limit reached for now. Try again in a little while.')
  }
  if (payload.responseStatus && payload.responseStatus !== 200) {
    throw new Error('This language is not available right now.')
  }
  return decodeEntities(translated)
}

function cachedTranslation(lang: string, text: string) {
  try {
    return localStorage.getItem(cacheKey(lang, text))
  } catch {
    return null
  }
}

async function translatePlain(text: string, lang: string) {
  const cached = cachedTranslation(lang, text)
  if (cached) return cached
  if (byteLength(text) <= MAX_BYTES) {
    const translated = await requestTranslation(text, lang)
    writeCache(lang, text, translated)
    return translated
  }

  const sentences = text.split(/(?<=[.!?])\s+/)
  const parts: string[] = []
  let buffer = ''
  for (const sentence of sentences) {
    const next = buffer ? `${buffer} ${sentence}` : sentence
    if (byteLength(next) > MAX_BYTES && buffer) {
      parts.push(buffer)
      buffer = sentence
    } else {
      buffer = next
    }
  }
  if (buffer) parts.push(buffer)
  const translatedParts: string[] = []
  for (const part of parts) {
    translatedParts.push(await requestTranslation(part, lang))
  }
  const translated = translatedParts.join(' ')
  writeCache(lang, text, translated)
  return translated
}

async function translateOne(text: string, lang: string) {
  const { shielded, slots } = shield(text)
  if (!slots.length) return translatePlain(text, lang)
  const translated = await translatePlain(shielded, lang)
  return restore(translated, slots)
}

function pack(texts: string[]) {
  const groups: string[][] = []
  let current: string[] = []
  let size = 0
  for (const text of texts) {
    const { shielded } = shield(text)
    const weight = byteLength(shielded) + byteLength(DELIM)
    if (weight > MAX_BYTES) {
      if (current.length) groups.push(current)
      groups.push([text])
      current = []
      size = 0
      continue
    }
    if (current.length && size + weight > MAX_BYTES) {
      groups.push(current)
      current = [text]
      size = weight
    } else {
      current.push(text)
      size += weight
    }
  }
  if (current.length) groups.push(current)
  return groups
}

export async function translateMany(
  texts: string[],
  lang: string,
  onProgress?: (dict: Record<string, string>) => void,
) {
  const unique = [...new Set(texts.filter((text) => text && !shouldSkipTranslation(text)))]
  const dict: Record<string, string> = {}
  const pending: string[] = []

  for (const text of unique) {
    const cached = cachedTranslation(lang, text)
    if (cached) dict[text] = cached
    else pending.push(text)
  }
  if (Object.keys(dict).length) onProgress?.({ ...dict })
  if (!pending.length) return dict

  const groups = pack(pending)
  const queue = groups.slice()
  let quotaError: Error | null = null

  const worker = async () => {
    while (queue.length && !quotaError) {
      const group = queue.shift()
      if (!group) return
      try {
        if (group.length === 1) {
          dict[group[0]] = await translateOne(group[0], lang)
          writeCache(lang, group[0], dict[group[0]])
        } else {
          const shielded = group.map((text) => shield(text))
          const joined = shielded.map((entry) => entry.shielded).join(DELIM)
          const translated = await requestTranslation(joined, lang)
          const parts = translated.split(/\n\s*\|\|\|\s*\n/)
          if (parts.length !== group.length) {
            for (const text of group) {
              dict[text] = await translateOne(text, lang)
              writeCache(lang, text, dict[text])
            }
          } else {
            group.forEach((text, index) => {
              const value = restore(parts[index].trim(), shielded[index].slots)
              dict[text] = value
              writeCache(lang, text, value)
            })
          }
        }
        onProgress?.({ ...dict })
      } catch (error) {
        quotaError = error instanceof Error ? error : new Error('Translation failed')
        for (const text of group) dict[text] = text
      }
    }
  }

  await Promise.all([worker(), worker(), worker()])
  if (quotaError) {
    for (const text of pending) {
      if (!dict[text]) dict[text] = text
    }
    throw quotaError
  }
  return dict
}
