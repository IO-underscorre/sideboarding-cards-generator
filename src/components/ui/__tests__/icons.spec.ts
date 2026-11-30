import { describe, expect, it } from 'vitest'
import { ICONS, parseIcon } from '../icons'

describe('icons', () => {
  it('reads every icon file', () => {
    for (const [name, icon] of Object.entries(ICONS)) {
      expect(icon.viewBox, name).toBe('0 -960 960 960')
      expect(icon.paths.length, name).toBeGreaterThan(0)
    }
  })

  it('takes the viewBox and every path', () => {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M1 1h2"/><path fill="red" d="M4 4h2"/></svg>'
    expect(parseIcon(svg)).toEqual({ viewBox: '0 0 24 24', paths: ['M1 1h2', 'M4 4h2'] })
  })

  it('rejects files it could not draw', () => {
    expect(() => parseIcon('<svg viewBox="0 0 24 24"><circle r="4"/></svg>')).toThrow()
    expect(() => parseIcon('<svg><path d="M1 1h2"/></svg>')).toThrow()
  })
})
