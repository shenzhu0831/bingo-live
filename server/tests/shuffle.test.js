import { describe, it, expect } from 'vitest'
import { shuffle } from '../src/utils/shuffle.js'

const ascending = (a, b) => a - b

describe('shuffle', () => {
  it('保持長度不變', () => {
    const input = [1, 2, 3, 4, 5]

    expect(shuffle(input)).toHaveLength(input.length)
  })

  it('元素不增減（相同多重集合）', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9]

    const result = shuffle(input)

    expect([...result].sort(ascending)).toEqual([...input].sort(ascending))
  })

  it('不變動原輸入陣列', () => {
    const input = [1, 2, 3]
    const snapshot = [...input]

    shuffle(input)

    expect(input).toEqual(snapshot)
  })

  it('空陣列回傳空陣列', () => {
    expect(shuffle([])).toEqual([])
  })
})
