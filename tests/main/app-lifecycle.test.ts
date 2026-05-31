import { describe, expect, it } from 'vitest'
import { shouldQuitOnWindowAllClosed } from '../../src/main/app-lifecycle'

describe('app lifecycle', () => {
  it('quits on macOS in development so npm run dev can stop', () => {
    expect(shouldQuitOnWindowAllClosed('darwin', false)).toBe(true)
  })

  it('keeps packaged macOS behavior active after closing windows', () => {
    expect(shouldQuitOnWindowAllClosed('darwin', true)).toBe(false)
  })

  it('quits on non-mac platforms', () => {
    expect(shouldQuitOnWindowAllClosed('linux', false)).toBe(true)
    expect(shouldQuitOnWindowAllClosed('win32', true)).toBe(true)
  })
})
