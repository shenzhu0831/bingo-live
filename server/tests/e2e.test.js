import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { io as createClient } from 'socket.io-client'
import { createGameServer } from '../src/createGameServer.js'
import { CLIENT_EVENTS, SERVER_EVENTS } from '../src/socket/events.js'
import { buildPublicState } from '../src/socket/broadcast.js'

// 卡片 card[index] = index + 1。Math.random 固定為 0 時抽號序列為 1,2,3,...
const CARD_WIN = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const CARD_NONE = [10, 11, 12, 13, 14, 15, 16, 17, 18]
const CARD_OTHER = [20, 21, 22, 23, 24, 25, 26, 27, 28]

let httpServer
let manager
let baseUrl
const clients = []

const connect = (namespace) => {
  const socket = createClient(`${baseUrl}${namespace}`, { forceNew: true, transports: ['websocket'] })
  clients.push(socket)
  return socket
}

const waitConnect = (socket) => new Promise((resolve) => socket.on('connect', resolve))

const emitWithAck = (socket, event, payload = {}) =>
  new Promise((resolve) => socket.emit(event, payload, resolve))

const waitFor = (socket, event, predicate = () => true) =>
  new Promise((resolve) => {
    const handler = (payload) => {
      if (predicate(payload)) {
        socket.off(event, handler)
        resolve(payload)
      }
    }
    socket.on(event, handler)
  })

// 持續抽號直到場次達到指定狀態或無法再抽（避免亂數不確定的迴圈）。
const drawUntilStatus = async (admin, status) => {
  for (let i = 0; i < 50; i += 1) {
    const result = await emitWithAck(admin, CLIENT_EVENTS.ADMIN_DRAW)
    if (!result.ok) {
      break
    }
    if (manager.getSession().status === status) {
      break
    }
  }
}

beforeEach(async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const server = createGameServer()
  httpServer = server.httpServer
  manager = server.manager
  await new Promise((resolve) => httpServer.listen(0, resolve))
  baseUrl = `http://localhost:${httpServer.address().port}`
})

afterEach(async () => {
  clients.forEach((socket) => socket.close())
  clients.length = 0
  await new Promise((resolve) => httpServer.close(resolve))
  vi.restoreAllMocks()
})

describe('端到端整合', () => {
  it('7.1 完整一局：多人加入→抽號→單一賓果→結束→重設，且前後端狀態一致', async () => {
    const admin = connect('/admin')
    const playerA = connect('/play')
    const playerB = connect('/play')
    await Promise.all([waitConnect(admin), waitConnect(playerA), waitConnect(playerB)])

    let latestPublicA = null
    playerA.on(SERVER_EVENTS.STATE_PUBLIC, (state) => {
      latestPublicA = state
    })

    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_OPEN_GAME)
    await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小明' })
    await emitWithAck(playerB, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小華' })
    await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_WIN })
    await emitWithAck(playerB, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_NONE })
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_START_DRAW)

    await drawUntilStatus(admin, 'ended')

    // 後端真實狀態
    const session = manager.getSession()
    expect(session.status).toBe('ended')
    expect(session.winner.id).toBe(playerA.id)
    expect(session.noWinner).toBe(false)

    // 前端收到的公開狀態與後端一致
    await waitFor(playerA, SERVER_EVENTS.STATE_PUBLIC, (state) => state.status === 'ended')
    expect(latestPublicA.status).toBe('ended')
    expect(latestPublicA.winner.id).toBe(session.winner.id)
    expect(latestPublicA).toEqual(buildPublicState(session))

    // 重設回等待中
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_RESET)
    await waitFor(playerA, SERVER_EVENTS.STATE_PUBLIC, (state) => state.status === 'waiting')
    expect(manager.getSession().status).toBe('waiting')
    expect(latestPublicA.drawnCount).toBe(0)
  })

  it('7.2 多人同時達標 → 加賽 → 發新卡 → 1 線決出單一贏家', async () => {
    const admin = connect('/admin')
    const playerA = connect('/play')
    const playerB = connect('/play')
    await Promise.all([waitConnect(admin), waitConnect(playerA), waitConnect(playerB)])

    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_OPEN_GAME)
    await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小明' })
    await emitWithAck(playerB, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小華' })
    // 兩人同卡 → 必定同時達標
    await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_WIN })
    await emitWithAck(playerB, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_WIN })
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_START_DRAW)

    await drawUntilStatus(admin, 'suddenDeath')
    const session = manager.getSession()
    expect(session.status).toBe('suddenDeath')
    expect(session.round).toBe('suddenDeath')
    expect([...session.activePlayerIds].sort()).toEqual([playerA.id, playerB.id].sort())

    // 加賽發新卡（亂數固定會產生相同卡 → 覆寫為可分勝負的卡片）
    session.players.get(playerA.id).card = CARD_WIN
    session.players.get(playerB.id).card = CARD_OTHER

    await drawUntilStatus(admin, 'ended')

    expect(session.status).toBe('ended')
    expect(session.winner.id).toBe(playerA.id)
  })
})
