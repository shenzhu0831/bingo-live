import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { GameSession } from '../src/core/GameSession.js'
import { GameManager } from '../src/core/GameManager.js'
import { SESSION_STATUS, ROUND_TYPE, POOL_MAX } from '../src/config.js'

const { WAITING, DRAWING, SUDDEN_DEATH, ENDED } = SESSION_STATUS

// 卡片 card[index] = index + 1，故號碼 n 位於索引 n-1。
const FULL_LINE_CARD = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const OTHER_CARD = [20, 21, 22, 23, 24, 25, 26, 27, 28]

// 以 Math.random = 0 固定 drawOne 取首位；配合設定 remaining 精準抽出指定號碼。
const SENTINEL = -1
const forceDraw = (session, number) => {
  session.remaining = [number, SENTINEL]
  return session.draw()
}

// 依序強制抽出多個號碼，遇到場次結束即停止。
const forceDrawSequence = (session, numbers) => {
  numbers.forEach((number) => {
    if (session.status === DRAWING || session.status === SUDDEN_DEATH) {
      forceDraw(session, number)
    }
  })
}

describe('GameSession', () => {
  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('加入與填卡', () => {
    it('等待中可加入並填寫合法卡片', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')

      expect(session.submitCard('a', FULL_LINE_CARD)).toEqual({ ok: true })
    })

    it('重複數字的卡片被拒', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')

      const result = session.submitCard('a', [1, 1, 2, 3, 4, 5, 6, 7, 8])

      expect(result.ok).toBe(false)
    })

    it('開始抽號後卡片鎖定，改卡與加入皆被拒', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')
      session.submitCard('a', FULL_LINE_CARD)
      session.startDraw()

      expect(() => session.submitCard('a', OTHER_CARD)).toThrow()
      expect(() => session.addPlayer('b', '小華')).toThrow()
    })
  })

  describe('勝負判定', () => {
    it('單一玩家達成 3 線 → 單一贏家並結束', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')
      session.addPlayer('b', '小華')
      session.submitCard('a', FULL_LINE_CARD)
      session.submitCard('b', [10, 11, 12, 13, 14, 15, 16, 17, 18])
      session.startDraw()

      forceDrawSequence(session, [1, 2, 3, 4, 7, 5])

      expect(session.status).toBe(ENDED)
      expect(session.winner.id).toBe('a')
      expect(session.winner.lineCount).toBeGreaterThanOrEqual(3)
      expect(session.winner.winningLines.length).toBeGreaterThanOrEqual(3)
      expect(session.noWinner).toBe(false)
    })

    it('多人同時達標 → 進入加賽、發新卡、重置號碼池', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')
      session.addPlayer('b', '小華')
      session.submitCard('a', FULL_LINE_CARD)
      session.submitCard('b', FULL_LINE_CARD)
      session.startDraw()

      forceDrawSequence(session, [1, 2, 3, 4, 7, 5])

      expect(session.status).toBe(SUDDEN_DEATH)
      expect(session.round).toBe(ROUND_TYPE.SUDDEN_DEATH)
      expect([...session.activePlayerIds].sort()).toEqual(['a', 'b'])
      expect(session.players.get('a').card).toHaveLength(9)
      expect(session.players.get('b').card).toHaveLength(9)
      expect(session.remaining).toHaveLength(POOL_MAX)
      expect(session.drawn.size).toBe(0)
      expect(session.winner).toBeNull()
    })

    it('加賽以先連 1 線決出單一贏家', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')
      session.addPlayer('b', '小華')
      session.submitCard('a', FULL_LINE_CARD)
      session.submitCard('b', FULL_LINE_CARD)
      session.startDraw()
      forceDrawSequence(session, [1, 2, 3, 4, 7, 5]) // → 進入加賽

      // 覆寫加賽卡片，使 a 可憑第一橫列獲勝、b 無任何命中
      session.players.get('a').card = FULL_LINE_CARD
      session.players.get('b').card = OTHER_CARD
      forceDrawSequence(session, [1, 2, 3])

      expect(session.status).toBe(ENDED)
      expect(session.winner.id).toBe('a')
    })

    it('加賽又平手則續賽（維持加賽中、重置號碼池）', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')
      session.addPlayer('b', '小華')
      session.submitCard('a', FULL_LINE_CARD)
      session.submitCard('b', FULL_LINE_CARD)
      session.startDraw()
      forceDrawSequence(session, [1, 2, 3, 4, 7, 5]) // → 進入加賽

      // 加賽兩人同卡，同一次抽號同時連成 1 線 → 再平手
      session.players.get('a').card = FULL_LINE_CARD
      session.players.get('b').card = FULL_LINE_CARD
      forceDrawSequence(session, [1, 2, 3])

      expect(session.status).toBe(SUDDEN_DEATH)
      expect(session.winner).toBeNull()
      expect(session.drawn.size).toBe(0) // 已開新一輪加賽
    })

    it('無人加入時抽完整池 → 無人獲勝（保底分支）', () => {
      const session = new GameSession()
      session.startDraw() // 0 位玩家

      while (session.status === DRAWING && session.remaining.length > 0) {
        session.draw()
      }

      expect(session.status).toBe(ENDED)
      expect(session.noWinner).toBe(true)
      expect(session.winner).toBeNull()
    })
  })

  describe('重設', () => {
    it('重設後清空開獎、標記、勝負與卡片，回到等待中', () => {
      const session = new GameSession()
      session.addPlayer('a', '小明')
      session.submitCard('a', FULL_LINE_CARD)
      session.startDraw()
      forceDrawSequence(session, [1, 2, 3])

      session.reset()

      expect(session.status).toBe(WAITING)
      expect(session.drawn.size).toBe(0)
      expect(session.latest).toBeNull()
      expect(session.winner).toBeNull()
      expect(session.noWinner).toBe(false)
      expect(session.players.get('a').card).toBeNull()
      expect(session.players.get('a').submitted).toBe(false)
    })
  })
})

describe('GameManager', () => {
  it('開場建立新場次，重設沿用同一場次物件', () => {
    const manager = new GameManager()

    expect(manager.hasActiveGame()).toBe(false)

    const session = manager.openGame()
    expect(manager.getSession()).toBe(session)
    expect(session.poolMax).toBe(POOL_MAX)

    expect(manager.resetGame()).toBe(session)
  })

  it('尚未開場時重設回傳 null', () => {
    expect(new GameManager().resetGame()).toBeNull()
  })
})
