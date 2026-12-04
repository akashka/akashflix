import { useLanguage, useSiteContent } from '../i18n/LanguageContext'

const rings = [
  { label: 'React', value: 99, color: '#e50914' },
  { label: 'TypeScript', value: 97, color: '#f40612' },
  { label: 'Architecture', value: 96, color: '#b20710' },
]

export function SkillsShowcase() {
  const { t } = useLanguage()
  const { skills } = useSiteContent()
  return (
    <section className="panel skills-panel" id="skills-panel">
      <div className="panel-inner">
        <div className="panel-copy">
          <p className="panel-kicker">{t('Continue Watching · Skills')}</p>
          <h2 className="panel-title">{t('TITLE DECK · EXPERTISE')}</h2>
          <p className="panel-text">
            {t(
              'Visual skill breakdown inspired by Netflix presentation layouts — red bars, match scores, and circular progress for core craft.',
            )}
          </p>
          <button type="button" className="btn btn-play-red panel-cta">
            {t('Continue Watching')}
          </button>
        </div>

        <div className="skills-visuals">
          <div className="skill-bars">
            {skills.map((skill) => (
              <div key={skill.id} className="skill-bar-row">
                <div className="skill-bar-label">
                  <span>{skill.title}</span>
                  <span>{skill.match}%</span>
                </div>
                <div className="skill-bar-track">
                  <div className="skill-bar-fill" style={{ width: `${skill.match}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="skill-rings">
            {rings.map((ring) => (
              <div key={ring.label} className="skill-ring">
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
