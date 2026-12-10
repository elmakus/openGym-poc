import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { parseHTML } from 'linkedom'
import { describe, expect, it, vi } from 'vitest'

function page(path, userAgent, location) {
  const html = readFileSync(new URL('../../../website/' + path + '/index.html', import.meta.url), 'utf8')
  const { document } = parseHTML(html)
  runInNewContext(document.querySelector('script').textContent, {
    document, navigator: { userAgent }, location, URL, URLSearchParams, TextDecoder, atob,
    localStorage: { getItem: () => '', setItem: () => {} },
  })
  return id => document.getElementById(id)
}

describe('website links without a native Apple app', () => {
  it.each(['iPhone', 'iPad', 'Macintosh', 'Windows'])('keeps NFC on the web page for %s', agent => {
    const location = { search: '?do=start', href: '' }
    const $ = page('nfc', agent, location)
    expect(location.href).toBe('')
    expect($('open').hidden).toBe(true)
    expect($('open').getAttribute('href')).toBeNull()
    expect($('web').hidden).toBe(false)
  })

  it('forwards an Android NFC action with only the allowed query fields', () => {
    const location = { search: '?do=start&extra=unused', href: '' }
    const $ = page('nfc', 'Android', location)
    expect(location.href).toBe('opengym://nfc?do=start')
    expect($('open').hidden).toBe(false)
    expect($('open').getAttribute('href')).toBe(location.href)
  })

  it.each(['Android', 'iPhone', 'iPad', 'Macintosh'])('offers appropriate routine links for %s', async agent => {
    const payload = '1.j.' + Buffer.from(JSON.stringify({
      routines: [{ name: 'Push', ex: [{ id: '0025', sets: 3, reps: 8 }] }],
    })).toString('base64url')
    const $ = page('r', agent, { hash: '#' + payload, href: '' })
    await vi.waitFor(() => expect($('name').textContent).toBe('Push'))
    expect($('android-actions').hidden).toBe(agent !== 'Android')
    expect($('open').getAttribute('href')).toBe(agent === 'Android' ? 'opengym://r#' + payload : null)
    expect($('web').hidden).toBe(false)
    expect($('demo').getAttribute('href')).toBe('/demo/#/r/' + payload)
  })
})
