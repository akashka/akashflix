export type TitleKind = 'experience' | 'project' | 'skill' | 'education' | 'recommendation'

/** Netflix-style poster labels — set only on select titles */
export type TitleBadge = 'top10' | 'recently-added' | 'new-season' | 'new-episode'

export interface TitleItem {
  id: string
  kind: TitleKind
  title: string
  subtitle: string
  year: string
  duration: string
  rating: string
  match: number
  genres: string[]
  synopsis: string
  accent: string
  accentSecondary: string
  featured?: boolean
  /** Rank number for the numbered Top 10 row only */
  topTen?: number
  /** Optional corner / bottom poster label */
  badge?: TitleBadge
  maturity: string
  episodes?: string
  link?: string
  image?: string
  logo?: string
  video?: string
  /** AI still of Akash in the lead role, shown when Play opens */
  scene?: string
}

export const media = {
  /** Large starring figure — Korean cinema AI portrait */
  portrait: '/media/akash-cinema.jpg',
  /** Profile gate + nav — real face-centered square crop */
  avatar: '/media/akash-avatar-sq.jpg',
  /** Real professional headshot */
  headshot: '/media/akash.jpg',
  /** Full-body lifestyle */
  full: '/media/akash-full.jpg',
  casual: '/media/akash-avatar.jpg',
  beach: '/media/akash-beach.jpg',
  /** Cinematic Netflix / Kingdom-style backdrop */
  heroBg: '/media/hero-bg-cinema.jpg',
  /** Wide still with subject + atmosphere (optional composite) */
  heroStill: '/media/hero-still-cinema.jpg',
  /** Cinema billboard — face mid-right, left clear for title/CTAs */
  heroBillboard: '/media/hero-billboard.jpg',
  trailer: '/media/hero-trailer.mp4',
}

const art: Record<string, Pick<TitleItem, 'image' | 'logo' | 'video'>> = {
  reward360: {
    image: '/media/posters/edge-rewards.jpg',
    logo: '/media/logos/edge-logo.png',
    video: '/media/scenes/scene-reward360.mp4?v=2',
  },
  'reckonsys-architect': { image: '/media/posters/architect.jpg' },
  betterplace: { image: '/media/posters/betterplace.jpg' },
  'reckonsys-sse': { image: '/media/posters/architect.jpg' },
  axisrooms: { image: '/media/posters/travel.jpg' },
  rentongo: { image: '/media/posters/travel.jpg' },
  ellegant: { image: '/media/posters/react.jpg' },
  'edge-rewards': {
    image: '/media/posters/edge-rewards.jpg',
    logo: '/media/logos/axis-bank.svg',
  },
  lms: { image: '/media/posters/lms.jpg' },
  'activate-ai': {
    image: '/media/posters/activate-ai.jpg',
    logo: '/media/logos/activate-ai.svg',
  },
  'catalog-uploader': {
    image: '/media/posters/catalog.jpg',
    logo: '/media/logos/edge-logo.png',
  },
  'product-audit': { image: '/media/shots/catalog-ops.jpg' },
  propsahi: { image: '/media/posters/propsahi.jpg', logo: '/media/logos/propsahi.png' },
  learnbuddy: { image: '/media/posters/lms.jpg', logo: '/media/logos/learnbuddy.svg' },
  'uff-live': { image: '/media/posters/betterplace.jpg' },
  chainyard: { image: '/media/posters/architect.jpg' },
  'party-poll': { image: '/media/posters/react.jpg' },
  contactmanager: { image: '/media/posters/react.jpg' },
  abacus: { image: '/media/posters/education.jpg' },
  'numetry-client': { image: '/media/posters/catalog.jpg' },
  'olw-web': { image: '/media/posters/travel.jpg' },
  'dummy-spark': { image: '/media/posters/activate-ai.jpg' },
  react: { image: '/media/posters/react.jpg' },
  typescript: { image: '/media/posters/architect.jpg' },
  architecture: { image: '/media/posters/architect.jpg' },
  nextjs: { image: '/media/posters/lms.jpg' },
  css: { image: '/media/posters/react.jpg' },
  mentorship: { image: '/media/posters/betterplace.jpg' },
  vtu: { image: '/media/posters/education.jpg' },
  bishal: { image: '/media/posters/edge-rewards.jpg', logo: '/media/logos/axis-bank.svg' },
  gaurang: { image: '/media/posters/betterplace.jpg' },
}

function withArt<T extends { id: string }>(item: T): TitleItem {
  const titled = { ...(item as unknown as TitleItem), ...art[item.id] }
  return {
    ...titled,
    scene: `/media/scenes/scene-${titled.id}.jpg?v=2`,
  }
}

export interface ContentRow {
  id: string
  title: string
  items: TitleItem[]
  numbered?: boolean
}

export const profile = {
  name: 'Akash Agarwal',
  handle: 'akash-agarwal-89491373',
  headline: 'Staff Software Engineer',
  company: 'Reward360 Global Services',
  location: 'Greater Bengaluru Area, India',
  experienceYears: '12+',
  connections: '500+',
  followers: '929',
  about:
    'Staff Software Engineer with 12 years of experience building scalable, end-to-end frontend systems. Specializes in React, modern web architectures, and shipping reliable product experiences for loyalty, HR-tech, and travel platforms.',
  phone: '7259596963',
  phoneDisplay: '+91 72595 96963',
  email: 'akash.ka01@gmail.com',
  linkedin: 'https://www.linkedin.com/in/akash-agarwal-89491373/',
  github: 'https://github.com/akashka',
  whatsapp: 'https://wa.me/917259596963',
  languages: ['English', 'Kannada', 'Hindi'],
}

export const connectLinks = [
  {
    id: 'call',
    title: 'Call',
    subtitle: 'Connect • phone',
    href: 'tel:+917259596963',
    image: '/media/posters/connect-call-poster.jpg',
    external: false,
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp',
    subtitle: 'Connect • chat',
    href: 'https://wa.me/917259596963',
    image: '/media/posters/connect-whatsapp-poster.jpg',
    external: true,
  },
  {
    id: 'email',
    title: 'Email',
    subtitle: 'Connect • email',
    href: 'mailto:akash.ka01@gmail.com',
    image: '/media/posters/connect-email-poster.jpg',
    external: false,
  },
  {
    id: 'linkedin',
    title: 'LinkedIn',
    subtitle: 'Connect • linkedin',
    href: 'https://www.linkedin.com/in/akash-agarwal-89491373/',
    image: '/media/posters/connect-linkedin-poster.jpg',
    external: true,
  },
  {
    id: 'github',
    title: 'GitHub',
    subtitle: 'Connect • github',
    href: 'https://github.com/akashka',
    image: '/media/posters/connect-github-poster.jpg',
    external: true,
  },
] as const

export const featured: TitleItem = withArt({
  id: 'reward360',
  kind: 'experience',
  title: 'Reward360',
  subtitle: 'Staff Software Engineer',
  year: '2026',
  duration: 'Now Streaming',
  rating: '98% Match',
  match: 98,
  genres: ['Frontend', 'Loyalty Platforms', 'Architecture'],
  synopsis:
    'Leading frontend engineering for Reward360 — a full-service loyalty platform that powers ambitious reward programs for enterprises. Building scalable, high-performance product experiences across the Edge Rewards ecosystem.',
  accent: '#7f1d1d',
  accentSecondary: '#b91c1c',
  featured: true,
  badge: 'new-season',
  maturity: '12Y+',
  episodes: 'Season 8',
  link: 'https://www.linkedin.com/company/reward360',
})

const experienceRaw: TitleItem[] = [
  featured,
  {
    id: 'reckonsys-architect',
    kind: 'experience',
    title: 'Reckonsys Tech Labs',
    subtitle: 'Tech Architect',
    year: '2025–2026',
    duration: '1y 7m',
    rating: '96% Match',
    match: 96,
    genres: ['Architecture', 'Leadership', 'Frontend'],
    synopsis:
      'Drove technical architecture and delivery across distributed engineering teams spanning India, France, and the United States. Shaped scalable frontend systems and mentored engineers through complex product builds.',
    accent: '#1e3a5f',
    accentSecondary: '#2563eb',
    badge: 'top10',
    maturity: '12Y+',
    episodes: 'Season 7',
  },
  {
    id: 'betterplace',
    kind: 'experience',
    title: 'BetterPlace',
    subtitle: 'Senior Software Engineer',
    year: '2021–2025',
    duration: '3y 6m',
    rating: '95% Match',
    match: 95,
    genres: ['React', 'HR Tech', 'Product'],
    synopsis:
      'Built people-centric HR technology experiences spanning employee benefits, upskilling, and workforce fulfillment. Delivered scalable React applications focused on operational excellence for large organizations.',
    accent: '#14532d',
    accentSecondary: '#16a34a',
    badge: 'new-episode',
    maturity: '12Y+',
    episodes: 'Season 6',
  },
  {
    id: 'reckonsys-sse',
    kind: 'experience',
    title: 'Reckonsys Tech Labs',
    subtitle: 'Senior Software Engineer',
    year: '2019–2021',
    duration: '2y 6m',
    rating: '93% Match',
    match: 93,
    genres: ['React', 'Web Apps', 'Consulting'],
    synopsis:
      'Delivered senior frontend engineering for client products and platforms. Owned complex UI implementations, performance, and maintainable React codebases for high-stakes deliveries.',
    accent: '#312e81',
    accentSecondary: '#6366f1',
    maturity: '12Y+',
    episodes: 'Season 5',
  },
  {
    id: 'axisrooms',
    kind: 'experience',
    title: 'AxisRooms',
    subtitle: 'Senior Frontend Developer',
    year: '2016–2019',
    duration: '2y 2m',
    rating: '91% Match',
    match: 91,
    genres: ['Travel Tech', 'Frontend', 'UI'],
    synopsis:
      'Crafted travel distribution interfaces and booking experiences. Strengthened deep frontend fundamentals while shipping production UIs for hospitality and travel partners.',
    accent: '#713f12',
    accentSecondary: '#d97706',
    maturity: '12Y+',
    episodes: 'Season 4',
  },
  {
    id: 'rentongo',
    kind: 'experience',
    title: 'RentOnGo',
    subtitle: 'Web Developer',
    year: '2016',
    duration: '6m',
    rating: '88% Match',
    match: 88,
    genres: ['Web', 'Startups', 'Product'],
    synopsis:
      'Built web experiences for a rental marketplace platform during a high-velocity startup chapter in Bengaluru.',
    accent: '#3f3f46',
    accentSecondary: '#71717a',
    maturity: '12Y+',
    episodes: 'Season 3',
  },
  {
    id: 'ellegant',
    kind: 'experience',
    title: 'Ellegant Apps',
    subtitle: 'Software Developer',
    year: '2015–2016',
    duration: '1y 2m',
    rating: '86% Match',
    match: 86,
    genres: ['Software', 'Apps', 'Foundations'],
    synopsis:
      'Started the professional journey building software and web applications — laying the foundation for a decade-plus career in frontend engineering.',
    accent: '#44403c',
    accentSecondary: '#a8a29e',
    maturity: '12Y+',
    episodes: 'Season 2',
  },
]

export const experience: TitleItem[] = experienceRaw.map(withArt)

export const projects: TitleItem[] = [
  {
    id: 'edge-rewards',
    kind: 'project',
    title: 'Edge Rewards Portal',
    subtitle: 'Reward360 · Axis Bank',
    year: 'Featured',
    duration: 'Flagship',
    rating: '99% Match',
    match: 99,
    genres: ['React', 'Loyalty', 'Banking'],
    synopsis:
      'Led frontend development for V2 of the Edge Rewards Portal for Axis Bank — a maintainable, scalable, and reliable rewards experience praised for ownership and engineering quality.',
    accent: '#7f1d1d',
    accentSecondary: '#ef4444',
    badge: 'top10',
    maturity: '12Y+',
    episodes: 'Limited Series',
  },
  {
    id: 'lms',
    kind: 'project',
    title: 'Learning Management System',
    subtitle: 'LMS 2.0 · Next.js',
    year: 'Recent',
    duration: 'Ongoing',
    rating: '94% Match',
    match: 94,
    genres: ['Next.js', 'EdTech', 'Admin'],
    synopsis:
      'Modern learning platform work spanning LMS Next.js apps, admin surfaces, and learner experiences — connecting catalogue data, audits, and product workflows.',
    accent: '#1e3a8a',
    accentSecondary: '#3b82f6',
    badge: 'recently-added',
    maturity: '12Y+',
  },
  {
    id: 'activate-ai',
    kind: 'project',
    title: 'Activate AI',
    subtitle: 'AI Product Suite',
    year: 'Recent',
    duration: 'Product',
    rating: '92% Match',
    match: 92,
    genres: ['AI', 'Frontend', 'Platform'],
    synopsis:
      'Frontend and product engineering across Activate AI surfaces — bringing intelligent workflows into polished, production-ready interfaces.',
    accent: '#581c87',
    accentSecondary: '#a855f7',
    badge: 'new-season',
    maturity: '12Y+',
  },
  {
    id: 'catalog-uploader',
    kind: 'project',
    title: 'Catalog Bulk Uploader',
    subtitle: 'Reward360 · Reward ops',
    year: 'Recent',
    duration: 'Tooling',
    rating: '90% Match',
    match: 90,
    genres: ['Ops', 'Data', 'UX'],
    synopsis:
      'Bulk catalogue upload tooling for loyalty and rewards operations — reducing friction in large-scale product data workflows.',
    accent: '#0f766e',
    accentSecondary: '#14b8a6',
    maturity: '12Y+',
  },
  {
    id: 'product-audit',
    kind: 'project',
    title: 'Product Audit Cron',
    subtitle: 'Catalogue audit',
    year: 'Recent',
    duration: 'Automation',
    rating: '91% Match',
    match: 91,
    genres: ['Node.js', 'Audit', 'Reliability'],
    synopsis:
      'Scheduled Node.js auditing for CMS + LMS catalogue health — catching inactive mismatches, missing assets, Redis/ES drift, and UI visibility issues before they hit users.',
    accent: '#9a3412',
    accentSecondary: '#f97316',
    badge: 'new-episode',
    maturity: '12Y+',
  },
].map(withArt)

/** Work that is not a company engagement and not a public GitHub repo. */
export const independentProjects: TitleItem[] = [
  {
    id: 'propsahi',
    kind: 'project',
    title: 'PropSahi',
    subtitle: 'Independent · PropTech',
    year: 'Side project',
    duration: 'Product',
    rating: '89% Match',
    match: 89,
    genres: ['Next.js', 'PropTech', 'UI'],
    synopsis:
      'Property intelligence and verification experiences — an independent product exploring real-estate workflows and data clarity, separate from company work and public GitHub repos.',
    accent: '#1e40af',
    accentSecondary: '#60a5fa',
    maturity: '12Y+',
  },
].map(withArt)

/** Public repos from https://github.com/akashka — curated originals (skips forks / empty boilerplates). */
export const githubProjects: TitleItem[] = [
  {
    id: 'learnbuddy',
    kind: 'project',
    title: 'LearnBuddy',
    subtitle: 'GuruChakra · Tuition Platform',
    year: '2026',
    duration: 'Open Source',
    rating: '97% Match',
    match: 97,
    genres: ['TypeScript', 'EdTech', 'AI'],
    synopsis:
      'Multi-app tuition platform (GuruChakra): Express API, AI microservice, React admin + learner apps, marketing site, and Expo mobile — independently deployable services with Redis caching.',
    accent: '#1e3a8a',
    accentSecondary: '#3b82f6',
    badge: 'recently-added',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/learnbuddy',
  },
  {
    id: 'uff-live',
    kind: 'project',
    title: 'Urban Fashion Factory',
    subtitle: 'UFF · Next.js Ops',
    year: '2026',
    duration: 'Live',
    rating: '95% Match',
    match: 95,
    genres: ['Next.js', 'MongoDB', 'HR'],
    synopsis:
      'Next.js 16 + React 19 ops suite for multi-outlet fashion retail — role-based auth, branches, employees, payments, and EN/KN/HI localization. Live on Vercel.',
    accent: '#4c0519',
    accentSecondary: '#e11d48',
    badge: 'new-season',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/uff-live',
  },
  {
    id: 'chainyard',
    kind: 'project',
    title: 'Chainyard Explorer',
    subtitle: 'Blockchain · React',
    year: '2019',
    duration: 'Challenge',
    rating: '88% Match',
    match: 88,
    genres: ['React', 'Blockchain', 'API'],
    synopsis:
      'React SPA that browses Blockchain.org block and transaction data — latest block, single block, and transaction views built against the public Blockchain API.',
    accent: '#164e63',
    accentSecondary: '#06b6d4',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/chainyard-exercise',
  },
  {
    id: 'party-poll',
    kind: 'project',
    title: 'TreatMeter',
    subtitle: 'Party Poll · React',
    year: '2019',
    duration: 'Side Quest',
    rating: '86% Match',
    match: 86,
    genres: ['React', 'Voting', 'UX'],
    synopsis:
      'React starter that helps friends pick a venue for the next treat — lightweight polling UI for party planning.',
    accent: '#7c2d12',
    accentSecondary: '#f97316',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/party-poll',
  },
  {
    id: 'contactmanager',
    kind: 'project',
    title: 'Contact Manager',
    subtitle: 'React CRM Lite',
    year: '2019',
    duration: 'Practice',
    rating: '85% Match',
    match: 85,
    genres: ['React', 'CRUD', 'Forms'],
    synopsis:
      'React contact management app focused on clean CRUD flows and everyday address-book UX.',
    accent: '#312e81',
    accentSecondary: '#818cf8',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/contactmanager',
  },
  {
    id: 'abacus',
    kind: 'project',
    title: 'Abacus Aloha',
    subtitle: 'Aloha Karnataka · Forms',
    year: '2022',
    duration: 'Client',
    rating: '84% Match',
    match: 84,
    genres: ['JavaScript', 'Forms', 'MEAN'],
    synopsis:
      'Registration and form flows for Abacus Aloha Karnataka — event-oriented web forms built for local program intake.',
    accent: '#14532d',
    accentSecondary: '#22c55e',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/abacus',
  },
  {
    id: 'numetry-client',
    kind: 'project',
    title: 'Numetry Client',
    subtitle: 'Ionic · Mobile',
    year: '2022',
    duration: 'App',
    rating: '83% Match',
    match: 83,
    genres: ['Ionic', 'Angular', 'Mobile'],
    synopsis:
      'Ionic multi-purpose client shell for Numetry — Angular-based mobile UI themes and navigation patterns.',
    accent: '#0e7490',
    accentSecondary: '#22d3ee',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/numetry-client',
  },
  {
    id: 'olw-web',
    kind: 'project',
    title: 'OLW Admin',
    subtitle: 'ngx-admin · TypeScript',
    year: '2020',
    duration: 'Admin',
    rating: '82% Match',
    match: 82,
    genres: ['Angular', 'Admin', 'TypeScript'],
    synopsis:
      'Angular admin surface for OLW, built on the ngx-admin stack — dashboards, theming, and TypeScript UI modules.',
    accent: '#1e3a5f',
    accentSecondary: '#3b82f6',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/olw-web',
  },
  {
    id: 'dummy-spark',
    kind: 'project',
    title: 'Dummy Spark',
    subtitle: 'Ionic · Chennai Demo',
    year: '2023',
    duration: 'Demo',
    rating: '81% Match',
    match: 81,
    genres: ['Ionic', 'Node.js', 'Demo'],
    synopsis:
      'Demo Spark-style Ionic + Node app built for a Chennai showcase — roles, messaging hooks, and media tooling experiments.',
    accent: '#581c87',
    accentSecondary: '#c084fc',
    badge: 'new-episode',
    maturity: '12Y+',
    episodes: 'GitHub',
    link: 'https://github.com/akashka/dummy-spark',
  },
].map(withArt)

export const skills: TitleItem[] = [
  {
    id: 'react',
    kind: 'skill',
    title: 'React.js',
    subtitle: 'Expert',
    year: 'Core',
    duration: 'Mastery',
    rating: '99% Match',
    match: 99,
    genres: ['UI', 'SPA', 'Components'],
    synopsis:
      'Deep expertise in React.js — translating complex requirements into intuitive, efficient front-end solutions with scalable and maintainable component architectures.',
    accent: '#0c4a6e',
    accentSecondary: '#0ea5e9',
    badge: 'top10',
    maturity: 'All Ages',
  },
  {
    id: 'typescript',
    kind: 'skill',
    title: 'TypeScript',
    subtitle: 'Advanced',
    year: 'Core',
    duration: 'Daily',
    rating: '97% Match',
    match: 97,
    genres: ['Types', 'DX', 'Safety'],
    synopsis:
      'Strong TypeScript fluency for large-scale frontend codebases — safer refactors, clearer contracts, and production-grade reliability.',
    accent: '#1e3a8a',
    accentSecondary: '#3b82f6',
    maturity: 'All Ages',
  },
  {
    id: 'architecture',
    kind: 'skill',
    title: 'Frontend Architecture',
    subtitle: 'Staff Level',
    year: 'Core',
    duration: 'Leadership',
    rating: '96% Match',
    match: 96,
    genres: ['Systems', 'Scale', 'Patterns'],
    synopsis:
      'Designs maintainable frontend architectures, micro-frontend thinking, and patterns that keep teams shipping confidently at scale.',
    accent: '#4c1d95',
    accentSecondary: '#8b5cf6',
    maturity: 'All Ages',
  },
  {
    id: 'nextjs',
    kind: 'skill',
    title: 'Next.js',
    subtitle: 'Advanced',
    year: 'Core',
    duration: 'Product',
    rating: '94% Match',
    match: 94,
    genres: ['SSR', 'App Router', 'Perf'],
    synopsis:
      'Builds modern Next.js applications with performance, routing, and product-ready delivery in mind.',
    accent: '#18181b',
    accentSecondary: '#52525b',
    badge: 'recently-added',
    maturity: 'All Ages',
  },
  {
    id: 'css',
    kind: 'skill',
    title: 'CSS & Design Systems',
    subtitle: 'Advanced',
    year: 'Core',
    duration: 'Craft',
    rating: '93% Match',
    match: 93,
    genres: ['UI', 'Responsive', 'Polish'],
    synopsis:
      'Pixel-aware UI craft — responsive layouts, design-system thinking, and polished interaction details that feel production-ready.',
    accent: '#831843',
    accentSecondary: '#ec4899',
    maturity: 'All Ages',
  },
  {
    id: 'mentorship',
    kind: 'skill',
    title: 'Mentorship & Ownership',
    subtitle: 'Leadership',
    year: 'Soft Power',
    duration: 'Ongoing',
    rating: '95% Match',
    match: 95,
    genres: ['Team', 'Culture', 'Delivery'],
    synopsis:
      'Collaborative leader who mentors juniors, communicates clearly, and takes ownership — consistently called out in peer recommendations.',
    accent: '#365314',
    accentSecondary: '#84cc16',
    maturity: 'All Ages',
  },
].map(withArt)

export const education: TitleItem[] = [
  {
    id: 'vtu',
    kind: 'education',
    title: "Bachelor's in Computer Science",
    subtitle: 'Visvesvaraya Technological University',
    year: '2009–2013',
    duration: '4 Years',
    rating: '90% Match',
    match: 90,
    genres: ['CS', 'Engineering', 'Foundations'],
    synopsis:
      'Bachelor’s Degree in Computer Science from Visvesvaraya Technological University, Belagavi, Karnataka — the academic launchpad for a career in software engineering.',
    accent: '#1e293b',
    accentSecondary: '#64748b',
    maturity: 'UG',
    episodes: 'Season 1',
  },
].map(withArt)

export const recommendations: TitleItem[] = [
  {
    id: 'bishal',
    kind: 'recommendation',
    title: 'Bishal Karki',
    subtitle: 'Senior Software Engineer',
    year: 'Rec',
    duration: 'Colleague',
    rating: '100% Match',
    match: 100,
    genres: ['Edge Rewards', 'Axis Bank', 'Frontend'],
    synopsis:
      '“I worked with Akash on V2 of the Edge Rewards Portal for Axis Bank, where he led frontend development. He brought strong frontend engineering skills to the project, with a focus on building maintainable, scalable, and reliable UI. He took ownership of the frontend implementation and worked collaboratively with the team to deliver the product. I’d recommend Akash to any team looking for a capable software engineer who combines technical expertise with a strong sense of ownership.”',
    accent: '#7c2d12',
    accentSecondary: '#ea580c',
    maturity: 'All Ages',
  },
  {
    id: 'gaurang',
    kind: 'recommendation',
    title: 'Gaurang Parab',
    subtitle: 'Senior Engineering Manager, Betterplace',
    year: 'Rec',
    duration: 'Manager',
    rating: '100% Match',
    match: 100,
    genres: ['React', 'Leadership', 'Mentorship'],
    synopsis:
      '“I had the pleasure of working closely with Akash as his manager, and I can confidently say he is an exceptional front-end developer. With expertise in React.js, he consistently demonstrated outstanding technical skills, problem-solving abilities, and an unwavering commitment to delivering high-quality user experiences. One of the standout qualities of Akash is his ability to take complex requirements and translate them into intuitive and efficient front-end solutions. He excels at creating scalable, maintainable code and is always up-to-date with the latest front-end technologies and best practices. Beyond his technical expertise, Akash is a collaborative and proactive team player. He communicates effectively, mentors junior team members, and always contributes to fostering a positive and productive team environment. His ability to balance technical depth with a strong sense of ownership and accountability has been instrumental in the success of our projects. Akash would be an incredible asset to any organization, and I wholeheartedly recommend him for any role that requires strong front-end development skills and a passion for building exceptional products.”',
    accent: '#1e3a5f',
    accentSecondary: '#38bdf8',
    maturity: 'All Ages',
  },
].map(withArt)

const topTenCareer: TitleItem[] = [
  { ...projects[0], topTen: 1 },
  { ...experience[1], topTen: 2 },
  { ...experience[2], topTen: 3 },
  { ...experience[0], topTen: 4 },
  { ...projects[1], topTen: 5 },
  { ...githubProjects[0], topTen: 6 },
  { ...projects[2], topTen: 7 },
  { ...githubProjects[1], topTen: 8 },
  { ...experience[4], topTen: 9 },
  { ...skills[0], topTen: 10 },
]

export const rows: ContentRow[] = [
  {
    id: 'top10',
    title: 'Top 10 in Akash’s Career',
    items: topTenCareer,
    numbered: true,
  },
  {
    id: 'continue',
    title: 'Continue Watching',
    items: [experience[0], experience[1], experience[2], projects[0], projects[1]],
  },
  {
    id: 'trending',
    title: 'Trending Now',
    items: [projects[0], githubProjects[0], experience[1], githubProjects[1], experience[2], projects[2]],
  },
  {
    id: 'experience',
    title: 'Experience · Now Playing',
    items: experience,
  },
  {
    id: 'reward360',
    title: 'Because You Watched Reward360',
    items: [experience[0], projects[0], projects[3], projects[4]],
  },
  {
    id: 'projects',
    title: 'Original Projects',
    items: projects,
  },
  {
    id: 'again',
    title: 'Watch It Again',
    items: [experience[3], experience[4], experience[5], experience[6]],
  },
  {
    id: 'github',
    title: 'From the Vault · GitHub',
    items: githubProjects,
  },
  {
    id: 'fresh',
    title: 'New Releases',
    items: [githubProjects[0], githubProjects[1], githubProjects[8], independentProjects[0]],
  },
  {
    id: 'gems',
    title: 'Hidden Gems',
    items: githubProjects.slice(2, 8),
  },
  {
    id: 'weekend',
    title: 'Weekend Binge',
    items: [independentProjects[0], githubProjects[3], githubProjects[8], githubProjects[4]],
  },
  {
    id: 'skills',
    title: 'Because You Watched React.js',
    items: skills,
  },
  {
    id: 'recs',
    title: 'Critics’ Choice · Recommendations',
    items: recommendations,
  },
  {
    id: 'education',
    title: 'Documentaries · Education',
    items: education,
  },
]

export const allTitles: TitleItem[] = [
  ...experience,
  ...projects,
  ...githubProjects,
  ...independentProjects,
  ...skills,
  ...education,
  ...recommendations,
]
