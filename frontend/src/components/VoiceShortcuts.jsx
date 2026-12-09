// Android launcher shortcuts and Assistant: how to start a workout, log weight or open Stats.
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import { Button, Section, Row } from './ui.jsx'

const ui = () => useUI.getState()

export const voiceRowTitle = () => t('Assistant & shortcuts')

function VoiceShortcuts({ close }) {
  return <>
    <h3>{voiceRowTitle()}</h3>
    <div className="small muted" style={{ marginBottom: 10 }}>{t('Touch and hold the openGym icon. You can also drag a shortcut onto your home screen.')}</div>
    <Section>
      <Row icon="play" iconTint="var(--green)" title={t('Start workout')} subtitle={t('Starts what’s planned for today, or opens the one already running.')} />
      <Row icon="scale" iconTint="var(--green)" title={t('Log body weight')} />
      <Row icon="chart" iconTint="var(--blue)" title={t('Stats')} />
    </Section>
    <div className="small dim" style={{ marginBottom: 12 }}>{t('Google Assistant can open them by voice too.')}</div>
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const voiceShortcutsSheet = () => ui().openSheet(close => <VoiceShortcuts close={close} />)
