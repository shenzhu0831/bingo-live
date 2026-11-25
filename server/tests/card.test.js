import { describe, it, expect } from 'vitest'
import { generateCard, validateCard } from '../src/game/card.js'

describe('generateCard', () => {
  it('產生 9 格、1～36、不重複且通過驗證的卡片', () => {
    const card = generateCard()

    expect(card).toHaveLength(9)
    expect(new Set(card).size).toBe(9)
    expect(card.every((value) => value >= 1 && value <= 36)).toBe(true)
    expect(validateCard(card)).toEqual({ ok: true })
  })
})

describe('validateCard', () => {
  it('合法卡片回傳 ok', () => {
    expect(validateCard([1, 2, 3, 4, 5, 6, 7, 8, 9])).toEqual({ ok: true })
  })

  it('未填滿 9 格被拒', () => {
    const result = validateCard([1, 2, 3])

    expect(result.ok).toBe(false)
    expect(result.error).toContain('9')
  })

  it('含重複數字被拒', () => {
    const result = validateCard([1, 1, 3, 4, 5, 6, 7, 8, 9])

    expect(result.ok).toBe(false)
    expect(result.error).toBe('數字不可重複')
  })

  it('超出 1～36 範圍被拒', () => {
    const result = validateCard([1, 2, 3, 4, 5, 6, 7, 8, 37])

    expect(result.ok).toBe(false)
    expect(result.error).toContain('36')
  })

  it('含非整數被拒', () => {
    expect(validateCard([1.5, 2, 3, 4, 5, 6, 7, 8, 9]).ok).toBe(false)
  })

  it('非陣列被拒', () => {
    expect(validateCard(null).ok).toBe(false)
  })
})
