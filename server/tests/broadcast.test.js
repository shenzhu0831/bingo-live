import { describe, it, expect } from 'vitest'
import { GameSession } from '../src/core/GameSession.js'
import { buildPublicState } from '../src/socket/broadcast.js'
import { MAIN_LINES_TO_WIN, SUDDEN_DEATH_LINES_TO_WIN } from '../src/config.js'

const CARD_A = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const CARD_B = [20, 21, 22, 23, 24, 25, 26, 27, 28]

const createStartedSession = () => {
  const session = new GameSession()
  session.addPlayer('a', '小明')
  session.addPlayer('b', '阿華')
  session.addPlayer('c', '美玲')
  session.submitCard('a', CARD_A)
  session.submitCard('b', CARD_B)
  session.startDraw()
  return session
}

describe('buildPublicState', () => {
  it('尚未開場時 activePlayerIds 為空陣列', () => {
    expect(buildPublicState(null).activePlayerIds).toEqual([])
  })

  it('進行中回傳主局門檻與已填卡的參賽者', () => {
    const state = buildPublicState(createStartedSession())

    expect(state.linesToWin).toBe(MAIN_LINES_TO_WIN)
    expect(state.activePlayerIds).toEqual(['a', 'b'])
  })

  it('加賽中回傳加賽門檻與平手者', () => {
    const session = createStartedSession()
    session.startSuddenDeath(['a', 'b'])
    const state = buildPublicState(session)

    expect(state.linesToWin).toBe(SUDDEN_DEATH_LINES_TO_WIN)
    expect(state.activePlayerIds).toEqual(['a', 'b'])
  })

  it('回傳的 activePlayerIds 為複本，不影響場次內部狀態', () => {
    const session = createStartedSession()
    buildPublicState(session).activePlayerIds.push('x')

    expect(session.activePlayerIds).toEqual(['a', 'b'])
  })
})
