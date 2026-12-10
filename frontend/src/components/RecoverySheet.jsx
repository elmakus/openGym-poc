import { t } from '../lib/i18n.js'
import { fmtDate } from '../lib/format.js'
import { RECOVERY_LABEL, RECOVERY_ICON } from '../lib/recovery-sessions.js'
import Icon from './Icon.jsx'

// Display previously stored recovery sessions without a new logging or editing path.
export function RecoveryRow({ r, showDate = true }) {
  return <div className="item rec-row">
    <span className="lrow-i rec-i" aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 8, fontSize: 19 }}><Icon name={RECOVERY_ICON[r.kind]} /></span>
    <div className="grow"><div className="tt">{t(RECOVERY_LABEL[r.kind])}</div>
      <div className="ss">{[showDate ? fmtDate(r.d, true) : null, t('{0} min', r.min), r.note].filter(Boolean).join(' · ')}</div></div>
  </div>
}
