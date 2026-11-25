import { describe, it, expect } from 'vitest'
import { LINES, countCompletedLines, getCompletedLines } from '../src/game/lines.js'

describe('LINES', () => {
  it('共 8 條線（3 橫、3 直、2 斜）', () => {
    expect(LINES).toHaveLength(8)
  })
})

describe('countCompletedLines', () => {
  it('每一條線單獨標記皆計為 1 條', () => {
    LINES.forEach((line) => {
      expect(countCompletedLines(new Set(line))).toBe(1)
    })
  })

  it('未完成任一線時為 0', () => {
    expect(countCompletedLines(new Set([0, 1]))).toBe(0)
  })

  it('整張卡標滿為 8 條線', () => {
    expect(countCompletedLines(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]))).toBe(8)
  })

  it('兩條對角線（X 形）為 2 條', () => {
    expect(countCompletedLines(new Set([0, 2, 4, 6, 8]))).toBe(2)
  })
})

describe('getCompletedLines', () => {
  it('回傳實際完成的線內容', () => {
    const completed = getCompletedLines(new Set([0, 1, 2]))

    expect(completed).toEqual([[0, 1, 2]])
  })
})
