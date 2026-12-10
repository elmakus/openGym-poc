// Read-only local Health Connect vitals, independent of subjective check-ins.
import { useEffect, useState } from 'react'
import { t } from '../lib/i18n.js'
import { fmtNum, todayISO } from '../lib/format.js'
import { MOBILE } from '../lib/mobile.js'
import { loadHealth, onHealthChange } from '../lib/health-sync.js'
import { vitalsSummary } from '../lib/vitals.js'
import CardHead from './CardHead.jsx'

function Vital({ label, value, unit, usual }) {
  return <div className="dfc-vital">
    <span className="dfc-vital-k">{label}</span>
    <b>{value}{unit && <i> {unit}</i>}</b>
    <span className="dfc-vital-s">{usual || ' '}</span>
  </div>
}

export default function DailyFormCard() {
  const [h, setH] = useState(null)
  useEffect(() => {
    if (!MOBILE) return
    let gone = false
    loadHealth().then(f => { if (!gone) setH(f) }).catch(() => {})
    const off = onHealthChange(f => { if (!gone) setH(f) })
    return () => { gone = true; off() }
  }, [])
  const vitals = h?.readVitals ? h.vitals : null
  const today = todayISO()
  const vs = vitals ? vitalsSummary(vitals, today) : null
  if (!vs || !Object.values(vs).some(Boolean)) return null
  const hm = m => { const hh = Math.floor(m / 60), mm = Math.round(m % 60); return mm ? t('{0} h {1} min', fmtNum(hh), fmtNum(mm)) : t('{0} h', fmtNum(hh)) }
  const usual = (u, f) => (u ? t('Usually {0}', f(u)) : null)

  return <div className="card dform-card" data-daily-form>
    <CardHead icon="moon" tint="var(--indigo)" eyebrow={t('Daily form')} title={t('Sleep, heart rate and steps')} />
      <div className="dfc-vitals">
        {vs.sleep && <Vital label={t('Sleep')} value={hm(vs.sleep.v)} usual={usual(vs.sleep.usual, hm)} />}
        {vs.rhr && <Vital label={t('Resting heart rate')} value={fmtNum(vs.rhr.v)} unit="bpm" usual={usual(vs.rhr.usual, v => fmtNum(v))} />}
        {vs.hrv && <Vital label={vitals.hrvKind === 'sdnn' ? t('HRV (SDNN)') : t('HRV (RMSSD)')} value={fmtNum(vs.hrv.v)} unit="ms" usual={usual(vs.hrv.usual, v => fmtNum(v))} />}
        {vs.steps && <Vital label={vs.steps.d === today ? t('Steps today') : t('Steps')} value={fmtNum(vs.steps.v)} usual={usual(vs.steps.usual, v => fmtNum(v))} />}
      </div>
      <div className="small dim dfc-src">{t('From Health Connect, read-only, on this phone only.')}</div>
  </div>
}
