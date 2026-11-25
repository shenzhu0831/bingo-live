import { CLIENT_EVENTS, SERVER_EVENTS } from './events.js'
import { broadcastState, buildPublicState } from './broadcast.js'

const respond = (ack, payload) => {
  if (typeof ack === 'function') {
    ack(payload)
  }
}

/**
 * 註冊管理員連線的事件處理（本版免登入）。
 * @param {{ socket: import('socket.io').Socket, manager: import('../core/GameManager.js').GameManager, playNsp: import('socket.io').Namespace, adminNsp: import('socket.io').Namespace }} ctx
 */
export const registerAdminHandlers = ({ socket, manager, playNsp, adminNsp }) => {
  socket.emit(SERVER_EVENTS.STATE_PUBLIC, buildPublicState(manager.getSession()))

  // 以同一流程處理各管理操作：執行動作 → 回覆 → 廣播；失敗則回報錯誤。
  const runAction = (action, ack) => {
    try {
      const session = action()
      respond(ack, { ok: true })
      broadcastState({ playNsp, adminNsp, session })
    } catch (error) {
      respond(ack, { ok: false, error: error.message })
      socket.emit(SERVER_EVENTS.ERROR, { message: error.message })
    }
  }

  socket.on(CLIENT_EVENTS.ADMIN_OPEN_GAME, ({ poolMax } = {}, ack) => {
    runAction(() => manager.openGame(poolMax), ack)
  })

  socket.on(CLIENT_EVENTS.ADMIN_START_DRAW, (_payload, ack) => {
    runAction(() => {
      const session = requireSession(manager)
      session.startDraw()
      return session
    }, ack)
  })

  socket.on(CLIENT_EVENTS.ADMIN_DRAW, (_payload, ack) => {
    runAction(() => {
      const session = requireSession(manager)
      session.draw()
      return session
    }, ack)
  })

  socket.on(CLIENT_EVENTS.ADMIN_RESET, (_payload, ack) => {
    runAction(() => {
      const session = requireSession(manager)
      session.reset()
      return session
    }, ack)
  })
}

const requireSession = (manager) => {
  const session = manager.getSession()
  if (!session) {
    throw new Error('尚未開場')
  }
  return session
}
