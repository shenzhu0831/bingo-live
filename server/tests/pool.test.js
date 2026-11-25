import { describe, it, expect } from 'vitest'
import { createPool, drawOne } from '../src/game/pool.js'

describe('createPool', () => {
  it('預設建立 1～36 共 36 個號碼', () => {
    const pool = createPool()

    expect(pool).toHaveLength(36)
    expect(pool[0]).toBe(1)
    expect(pool[35]).toBe(36)
  })

  it('可自訂範圍', () => {
    expect(createPool(5, 1)).toEqual([1, 2, 3, 4, 5])
  })
})

describe('drawOne', () => {
  it('抽出的號碼來自剩餘池，且剩餘數量減一', () => {
    const remaining = [1, 2, 3, 4, 5]

    const { number, remaining: next } = drawOne(remaining)

    expect(remaining).toContain(number)
    expect(next).toHaveLength(4)
    expect(next).not.toContain(number)
  })

  it('不變動輸入陣列', () => {
    const remaining = [1, 2, 3]
    const snapshot = [...remaining]

    drawOne(remaining)

    expect(remaining).toEqual(snapshot)
  })

  it('抽完整個號碼池皆不重複', () => {
    let remaining = createPool()
    const drawn = []

    while (remaining.length > 0) {
      const result = drawOne(remaining)
      drawn.push(result.number)
      remaining = result.remaining
    }

    expect(drawn).toHaveLength(36)
    expect(new Set(drawn).size).toBe(36)
  })

  it('空池回傳 number 為 null', () => {
    expect(drawOne([])).toEqual({ number: null, remaining: [] })
  })
})
