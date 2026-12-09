import { SESSION_STATUS } from '../config.js'
import { countCompletedLines } from '../game/lines.js'
import { SERVER_EVENTS } from './events.js'

/**
 * 組出公開場次狀態（廣播給全場）。不含任何玩家的卡片數字。
 * @param {import('../core/GameSession.js').GameSession | null} session
 */
export const buildPublicState = (session) => {
  if (!session) {
    return {
      hasGame: false,
      status: null,
      players: [],
      activePlayerIds: [],
      drawnNumbers: [],
      drawnCount: 0,
      latestNumber: null,
      winner: null,
      noWinner: false,
    }
  }

  const resultById = new Map(session.perPlayer.map((entry) => [entry.id, entry]))
  const players = [...session.players.values()].map((player) => {
    const result = resultById.get(player.id)
    return {
      id: player.id,
      nickname: player.nickname,
      submitted: player.submitted,
      lineCount: result ? result.lineCount : 0,
      achieved: result ? result.achieved : false,
    }
  })

  return {
    hasGame: true,
    status: session.status,
    round: session.round,
    linesToWin: session.linesToWin,
    // 本局參賽者（進行中＝已填卡者；加賽中＝平手者），前台用來區分加賽參賽 / 觀戰
    activePlayerIds: [...session.activePlayerIds],
    poolMax: session.poolMax,
    latestNumber: session.latest,
    drawnNumbers: [...session.drawn],
    drawnCount: session.drawn.size,
    players,
    winner: session.winner
      ? {
          id: session.winner.id,
          nickname: session.winner.nickname,
          lineCount: session.winner.lineCount,
        }
      : null,
    noWinner: session.noWinner,
  }
}

/**
 * 組出單一玩家的私密卡片狀態（只送給本人）。無卡片時回傳 null。
 * @param {import('../core/GameSession.js').GameSession | null} session
 * @param {string} playerId
 */
export const buildCardState = (session, playerId) => {
  if (!session) {
    return null
  }

  const player = session.players.get(playerId)
  if (!player || !player.card) {
    return null
  }

  const marked = []
  player.card.forEach((value, index) => {
    if (session.drawn.has(value)) {
      marked.push(index)
    }
  })

  const isWinner = session.winner?.id === playerId

  return {
    cells: player.card,
    marked,
    lineCount: countCompletedLines(new Set(marked)),
    locked: session.status !== SESSION_STATUS.WAITING,
    winningLines: isWinner ? session.winner.winningLines : [],
  }
}

/**
 * 廣播最新狀態：公開狀態給 /play 與 /admin 全場，私密卡片逐一送給各玩家本人。
 * @param {{ playNsp: import('socket.io').Namespace, adminNsp: import('socket.io').Namespace, session: import('../core/GameSession.js').GameSession | null }} params
 */
export const broadcastState = ({ playNsp, adminNsp, session }) => {
  const publicState = buildPublicState(session)

  playNsp.emit(SERVER_EVENTS.STATE_PUBLIC, publicState)
  adminNsp.emit(SERVER_EVENTS.STATE_PUBLIC, publicState)

  playNsp.sockets.forEach((socket, socketId) => {
    const cardState = buildCardState(session, socketId)
    if (cardState) {
      socket.emit(SERVER_EVENTS.STATE_CARD, cardState)
    }
  })
}
