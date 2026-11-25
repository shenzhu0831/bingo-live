import { describe, it, expect } from 'vitest'
import { evaluatePlayers } from '../src/game/evaluate.js'

// 卡片索引對應 3×3：
// 0 1 2
// 3 4 5
// 6 7 8
const makePlayer = (id, card) => ({ id, card })

describe('evaluatePlayers', () => {
  it('只標記命中的格子', () => {
    const players = [makePlayer('a', [10, 20, 30, 40, 50, 60, 70, 80, 90])]
    const drawn = new Set([20, 70])

    const { perPlayer } = evaluatePlayers(players, drawn, 3)

    expect(perPlayer[0].marked.sort((x, y) => x - y)).toEqual([1, 6])
    expect(perPlayer[0].lineCount).toBe(0)
    expect(perPlayer[0].achieved).toBe(false)
  })

  it('達成門檻時 achieved 為 true 並列入 achievers', () => {
    // 卡片 card[index] = index + 1，故號碼 n 位於索引 n-1。
    // 標記索引 {0,1,2,3,4,6,8} → 線 [0,1,2]、[0,3,6]、[0,4,8]、[2,4,6] 共 ≥3 條。
    const card = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    const players = [makePlayer('a', card)]
    const drawn = new Set([1, 2, 3, 4, 5, 7, 9]) // 對應索引 0,1,2,3,4,6,8

    const { perPlayer, achievers } = evaluatePlayers(players, drawn, 3)

    expect(perPlayer[0].lineCount).toBeGreaterThanOrEqual(3)
    expect(perPlayer[0].achieved).toBe(true)
    expect(achievers.map((a) => a.id)).toEqual(['a'])
  })

  it('偵測多位玩家同時達標（平手）', () => {
    const fullCard = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    const players = [makePlayer('a', fullCard), makePlayer('b', fullCard)]
    const drawn = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]) // 整張標滿 → 8 條線

    const { achievers } = evaluatePlayers(players, drawn, 3)

    expect(achievers).toHaveLength(2)
  })

  it('以 1 線為門檻時（加賽）首條線即達標', () => {
    const players = [makePlayer('a', [1, 2, 3, 4, 5, 6, 7, 8, 9])]
    const drawn = new Set([1, 2, 3]) // 第一橫列

    const { perPlayer } = evaluatePlayers(players, drawn, 1)

    expect(perPlayer[0].lineCount).toBe(1)
    expect(perPlayer[0].achieved).toBe(true)
  })
})
