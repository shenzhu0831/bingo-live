import { ref } from 'vue'
import { io } from 'socket.io-client'
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/socketEvents.js'

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000'

// 模組層級單例：管理員後台共用同一條 /admin 連線與狀態。
const publicState = ref(null)
const connected = ref(false)
const lastError = ref('')

let socket = null

const ensureSocket = () => {
  if (socket) {
    return socket
  }

  socket = io(`${SERVER_URL}/admin`, { transports: ['websocket'] })

  socket.on('connect', () => {
    connected.value = true
  })
  socket.on('disconnect', () => {
    connected.value = false
  })
  socket.on(SERVER_EVENTS.STATE_PUBLIC, (state) => {
    publicState.value = state
  })
  socket.on(SERVER_EVENTS.ERROR, (payload) => {
    lastError.value = payload?.message ?? '發生錯誤'
  })

  return socket
}

const emitWithAck = (event, payload = {}) =>
  new Promise((resolve) => {
    ensureSocket().emit(event, payload, resolve)
  })

const runAction = async (event, payload) => {
  lastError.value = ''
  const result = await emitWithAck(event, payload)
  if (!result?.ok) {
    lastError.value = result?.error ?? '操作失敗'
  }
  return result
}

/**
 * 管理員後台連線。回傳反應式狀態與操作（本版免登入）。
 */
export const useAdminSocket = () => {
  ensureSocket()

  return {
    publicState,
    connected,
    lastError,
    handleOpenGame: () => runAction(CLIENT_EVENTS.ADMIN_OPEN_GAME, {}),
    handleStartDraw: () => runAction(CLIENT_EVENTS.ADMIN_START_DRAW, {}),
    handleDraw: () => runAction(CLIENT_EVENTS.ADMIN_DRAW, {}),
    handleReset: () => runAction(CLIENT_EVENTS.ADMIN_RESET, {}),
  }
}
