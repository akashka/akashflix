import { useLanguage } from '../i18n/LanguageContext'
import { useTaste } from '../taste/TasteContext'

export function TasteBanner() {
  const { t } = useLanguage()
  const { plan, reset } = useTaste()
  if (!plan.copy) return null

  return (
    <section className="taste-banner" id="taste-banner" aria-live="polite">
      <div className="taste-banner-copy">
        <p className="taste-kicker">{t(plan.copy.bannerKicker)}</p>
        <p className="taste-copy">{t(plan.copy.banner)}</p>
      </div>
      <button type="button" className="taste-reset" onClick={reset}>
        {t('Reset picks')}
      </button>
    </section>
  )
}
