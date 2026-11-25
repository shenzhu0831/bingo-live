import { CLIENT_EVENTS, SERVER_EVENTS } from './events.js'
import { broadcastState, buildPublicState, buildCardState } from './broadcast.js'

const respond = (ack, payload) => {
  if (typeof ack === 'function') {
    ack(payload)
  }
}

/**
 * 註冊單一玩家連線的事件處理。
 * @param {{ socket: import('socket.io').Socket, manager: import('../core/GameManager.js').GameManager, playNsp: import('socket.io').Namespace, adminNsp: import('socket.io').Namespace }} ctx
 */
export const registerPlayerHandlers = ({ socket, manager, playNsp, adminNsp }) => {
  // 連線即推播目前狀態
  socket.emit(SERVER_EVENTS.STATE_PUBLIC, buildPublicState(manager.getSession()))

  socket.on(CLIENT_EVENTS.PLAYER_JOIN, ({ nickname } = {}, ack) => {
    const session = manager.getSession()
    if (!session) {
      respond(ack, { ok: false, error: '尚未開場' })
      socket.emit(SERVER_EVENTS.ERROR, { message: '尚未開場' })
      return
    }

    try {
      session.addPlayer(socket.id, String(nickname ?? '').trim() || '玩家')
      respond(ack, { ok: true })
      broadcastState({ playNsp, adminNsp, session })
    } catch (error) {
      respond(ack, { ok: false, error: error.message })
      socket.emit(SERVER_EVENTS.ERROR, { message: error.message })
    }
  })

  socket.on(CLIENT_EVENTS.PLAYER_SUBMIT_CARD, ({ cells } = {}, ack) => {
    const session = manager.getSession()
    if (!session) {
      respond(ack, { ok: false, error: '尚未開場' })
      socket.emit(SERVER_EVENTS.ERROR, { message: '尚未開場' })
      return
    }

    try {
      const result = session.submitCard(socket.id, cells)
      respond(ack, result)
      if (!result.ok) {
        socket.emit(SERVER_EVENTS.ERROR, { message: result.error })
        return
      }
      socket.emit(SERVER_EVENTS.STATE_CARD, buildCardState(session, socket.id))
      broadcastState({ playNsp, adminNsp, session })
    } catch (error) {
      respond(ack, { ok: false, error: error.message })
      socket.emit(SERVER_EVENTS.ERROR, { message: error.message })
    }
  })
}
