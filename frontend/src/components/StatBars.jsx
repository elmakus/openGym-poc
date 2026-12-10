// Shared Stats amount bars and chart legends.
// Pure presentation: the callers work the numbers out. Fractions are 0..1 of the row's scale.
import { tappable } from '../lib/use-sheet-keyboard.js'

const pct = f => (Math.max(0, Math.min(1, Number(f) || 0)) * 100).toFixed(2).replace(/\.?0+$/, '') + '%'

/**
 * One amount on a shared scale. `tone` colours the fill: 'neutral' (grey, the default for lists
 * that support the screen), 'acc' (the accent, the card's main series), or a status of a target
 * range: 'below' (grey, room left), 'in' (green ink), 'above' (orange ink). `band` draws the target
 * range as a pale span behind the fill, `tick` a 2px mark (a plan, a comparison). The value column
 * is right-aligned with tabular figures, so the numbers line up digit for digit.
 */
export function BarRow({ label, labelClass = '', value, fill = 0, band = null, tick = null, tone = 'neutral', onClick, ariaLabel, className = '', after = null, ...rest }) {
  const press = onClick ? tappable(onClick) : {}
  return <div className={'sbar-row ' + tone + (onClick ? ' tap' : '') + (className ? ' ' + className : '')}
    role={onClick ? 'button' : 'group'} aria-label={ariaLabel} {...press} {...rest}>
    <span className={'sbar-n' + (labelClass ? ' ' + labelClass : '')}>{label}</span>
    <span className="sbar-t" aria-hidden="true">
      {band && <span className="sbar-band" style={{ insetInlineStart: pct(band[0]), width: pct(Math.max(0, band[1] - band[0])) }} />}
      <span className="sbar-f" style={{ width: pct(fill) }} />
      {tick != null && <span className="sbar-tick" style={{ insetInlineStart: `calc(${pct(tick)} - 1px)` }} />}
    </span>
    <span className="sbar-v">{value}</span>
    {after}
  </div>
}

/**
 * One legend style for every Stats chart: a swatch drawn as the mark it explains ('fill' a square
 * with the bar's ends, 'band' the pale target span, 'tick' the 2px plan mark, 'dot' a line chart's
 * point), its label, and optionally its value right after it.
 */
export function ChartLegend({ items, className = '' }) {
  return <ul className={'slegend' + (className ? ' ' + className : '')}>
    {items.map(it => <li key={it.key || it.label} className={it.muted ? 'muted' : undefined}>
      <span className={'slegend-m ' + (it.mark || 'fill')} style={it.color || it.opacity != null ? { '--m': it.color, opacity: it.opacity } : undefined} aria-hidden="true" />
      <span className="slegend-l">{it.label}</span>
      {it.value != null && <span className="slegend-v">{it.value}</span>}
    </li>)}
  </ul>
}
