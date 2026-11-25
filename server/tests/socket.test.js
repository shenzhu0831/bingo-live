import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { io as createClient } from 'socket.io-client'
import { createGameServer } from '../src/createGameServer.js'
import { CLIENT_EVENTS, SERVER_EVENTS } from '../src/socket/events.js'

const CARD_A = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const CARD_B = [10, 11, 12, 13, 14, 15, 16, 17, 18]

let httpServer
let baseUrl
const clients = []

const connect = (namespace) => {
  const socket = createClient(`${baseUrl}${namespace}`, {
    forceNew: true,
    transports: ['websocket'],
  })
  clients.push(socket)
  return socket
}

// 等待某事件中「第一個符合 predicate」的 payload，避免搶到較早的廣播。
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

// 以 ack 發送事件並等待伺服器回覆。
const emitWithAck = (socket, event, payload) =>
  new Promise((resolve) => {
    socket.emit(event, payload, resolve)
  })

const waitConnect = (socket) =>
  new Promise((resolve) => {
    socket.on('connect', resolve)
  })

beforeEach(async () => {
  // 固定亂數：drawOne 永遠取首位，抽號序列確定（首抽為 1）。
  vi.spyOn(Math, 'random').mockReturnValue(0)

  const server = createGameServer()
  httpServer = server.httpServer
  await new Promise((resolve) => {
    httpServer.listen(0, resolve)
  })
  const { port } = httpServer.address()
  baseUrl = `http://localhost:${port}`
})

afterEach(async () => {
  clients.forEach((socket) => socket.close())
  clients.length = 0
  await new Promise((resolve) => httpServer.close(resolve))
  vi.restoreAllMocks()
})

describe('Socket 傳輸層', () => {
  it('玩家加入、填卡並收到私密卡片', async () => {
    const admin = connect('/admin')
    await waitConnect(admin)
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_OPEN_GAME, {})

    const playerA = connect('/play')
    await waitConnect(playerA)

    const joinResult = await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小明' })
    expect(joinResult.ok).toBe(true)

    const cardStatePromise = waitFor(playerA, SERVER_EVENTS.STATE_CARD)
    const submitResult = await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_A })
    expect(submitResult.ok).toBe(true)

    const cardState = await cardStatePromise
    expect(cardState.cells).toEqual(CARD_A)
    expect(cardState.locked).toBe(false)
  })

  it('抽號即時廣播、自動標記命中格，且公開狀態不外洩卡片數字', async () => {
    const admin = connect('/admin')
    await waitConnect(admin)
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_OPEN_GAME, {})

    const playerA = connect('/play')
    const playerB = connect('/play')
    await Promise.all([waitConnect(playerA), waitConnect(playerB)])
    await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小明' })
    await emitWithAck(playerB, CLIENT_EVENTS.PLAYER_JOIN, { nickname: '小華' })
    await emitWithAck(playerA, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_A })
    await emitWithAck(playerB, CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells: CARD_B })
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_START_DRAW, {})

    // 等待抽號後的廣播（drawnCount 變為 1）與命中後的卡片（marked 一格）。
    const publicPromise = waitFor(playerA, SERVER_EVENTS.STATE_PUBLIC, (state) => state.drawnCount === 1)
    const cardPromise = waitFor(playerA, SERVER_EVENTS.STATE_CARD, (card) => card.marked.length === 1)
    await emitWithAck(admin, CLIENT_EVENTS.ADMIN_DRAW, {})

    const publicState = await publicPromise
    const cardState = await cardPromise

    // 即時廣播：抽出號碼 1（亂數固定）
    expect(publicState.latestNumber).toBe(1)
    expect(publicState.drawnCount).toBe(1)
    expect(publicState.drawnNumbers).toEqual([1])

    // 公開狀態不含任何玩家卡片數字
    expect(JSON.stringify(publicState)).not.toContain('cells')
    publicState.players.forEach((player) => {
      expect(player).not.toHaveProperty('cells')
      expect(player).not.toHaveProperty('card')
    })

    // 自動標記：號碼 1 位於 CARD_A 索引 0
    expect(cardState.marked).toEqual([0])
  })

  it('非法操作回報錯誤（尚未開場即抽號）', async () => {
    const admin = connect('/admin')
    await waitConnect(admin)

    const result = await emitWithAck(admin, CLIENT_EVENTS.ADMIN_DRAW, {})

    expect(result.ok).toBe(false)
    expect(result.error).toBe('尚未開場')
  })
})
