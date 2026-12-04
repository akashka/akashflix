import { useId } from 'react'

interface Props {
  className?: string
  title?: string
}

/** Netflix-style condensed red wordmark with a cinema-screen arc. */
export function AkashflixLogo({ className = '', title = 'Akashflix' }: Props) {
  const uid = useId().replace(/:/g, '')
  const pathId = `akashflix-arc-${uid}`

  return (
    <svg
      className={`akashflix-logo ${className}`.trim()}
      viewBox="0 0 560 90"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title}</title>
      <defs>
        {/* Cinema-screen arc: middle dips, ends sit higher — Netflix wordmark shape */}
        <path id={pathId} d="M16 52 Q280 78 544 52" fill="none" />
      </defs>
      <text
        className="akashflix-logo-text"
        fill="#E50914"
        fontFamily="'Bebas Neue', Impact, 'Arial Narrow', sans-serif"
        fontSize="76"
        letterSpacing="3"
        fontWeight="400"
      >
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          AKASHFLIX
        </textPath>
      </text>
    </svg>
  )
}
