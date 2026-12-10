// The home-screen icons a phone can switch to (Settings → Look & Home → App icon). Plain data, no
// imports: scripts/app-icons.mjs draws every icon file from this list and the settings row lists
// the same ids, so the picker can never offer an icon the native projects do not have.
//
// `name` is the English key the row passes to t(), and `android` the activity-alias in
// AndroidManifest.xml. `art` is a
// hand-made SVG the script renders instead of the glyph; `bg`/`fg` are then just its main colours.
export const APP_ICON_VARIANTS = [
  { id: 'default', name: 'Original', bg: '#0c0e12', fg: '#a3e635', android: 'IconDefault' },
  { id: 'light', name: 'Light', bg: '#ffffff', fg: '#65a30d', android: 'IconLight' },
  { id: 'mono', name: 'Mono', bg: '#0c0e12', fg: '#f2f2f7', android: 'IconMono' },
  { id: 'neon', name: 'Green', bg: '#a3e635', fg: '#0c0e12', android: 'IconNeon' },
  { id: 'sky', name: 'Blue', bg: '#0a84ff', fg: '#ffffff', android: 'IconSky' },
  { id: 'orange', name: 'Orange', bg: '#ff9f0a', fg: '#0c0e12', android: 'IconOrange' },
  { id: 'pink', name: 'Pink', bg: '#ff375f', fg: '#ffffff', android: 'IconPink' },
  { id: 'violet', name: 'Purple', bg: '#bf5af2', fg: '#ffffff', android: 'IconViolet' },
  // All year, Halloween theme or not: some people are spooky in March.
  { id: 'halloween', name: 'Halloween', bg: '#0d0517', fg: '#ff7a1a', art: 'resources/icons/halloween.svg', android: 'IconHalloween' },
  // The same for Christmas: a Santa hat in July is nobody's business but yours.
  { id: 'christmas', name: 'Christmas', bg: '#070b16', fg: '#a3e635', art: 'resources/icons/christmas.svg', android: 'IconChristmas' },
]

export const APP_ICON_IDS = APP_ICON_VARIANTS.map(v => v.id)

/** Every installed launcher icon remains selectable. */
export const offeredIcons = () => APP_ICON_VARIANTS
