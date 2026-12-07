import { useLanguage, useSiteContent } from '../i18n/LanguageContext'
import { useTaste } from '../taste/TasteContext'

const ringColors = ['#e50914', '#f40612', '#b20710']
const ringLabel: Record<string, string> = {
  react: 'React',
  typescript: 'TypeScript',
  architecture: 'Architecture',
  nextjs: 'Next.js',
  css: 'CSS',
  mentorship: 'Mentorship',
}

export function SkillsShowcase() {
  const { t } = useLanguage()
  const { skills } = useSiteContent()
  const { plan, rank, matchFor } = useTaste()
  const ordered = rank(skills)
  const rings = ordered.slice(0, 3).map((skill, index) => ({
    id: skill.id,
    label: ringLabel[skill.id] ?? skill.title,
    value: matchFor(skill),
    color: ringColors[index] ?? ringColors[0],
  }))
  return (
    <section className="panel skills-panel" id="skills-panel">
      <div className="panel-inner">
        <div className="panel-copy">
          <p className="panel-kicker">{t(plan.copy?.skillsKicker || 'Continue Watching · Skills')}</p>
          <h2 className="panel-title">{t(plan.copy?.skillsTitle || 'TITLE DECK · EXPERTISE')}</h2>
          <p className="panel-text">
            {t(
              plan.copy?.skillsText ||
                'Visual skill breakdown inspired by Netflix presentation layouts — red bars, match scores, and circular progress for core craft.',
            )}
          </p>
          <button type="button" className="btn btn-play-red panel-cta">
            {t('Continue Watching')}
          </button>
        </div>

        <div className="skills-visuals">
          <div className="skill-bars">
            {ordered.map((skill) => {
              const match = matchFor(skill)
              return (
                <div key={skill.id} className="skill-bar-row">
                  <div className="skill-bar-label">
                    <span>{skill.title}</span>
                    <span>{match}%</span>
                  </div>
                  <div className="skill-bar-track">
                    <div className="skill-bar-fill" style={{ width: `${match}%` }} />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="skill-rings">
            {rings.map((ring) => (
              <div key={ring.id} className="skill-ring">
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="30" className="ring-bg" />
                  <circle
                    cx="40"
                    cy="40"
                    r="30"
                    className="ring-fg"
                    style={{
                      stroke: ring.color,
                      strokeDasharray: `${(ring.value / 100) * 188} 188`,
                    }}
                  />
                </svg>
                <strong>{ring.value}%</strong>
                <span>{t(ring.label)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
