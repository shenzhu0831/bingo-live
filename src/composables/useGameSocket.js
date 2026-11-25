import { ref } from 'vue'
import { io } from 'socket.io-client'
import { CLIENT_EVENTS, SERVER_EVENTS } from '../constants/socketEvents.js'

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000'

// 模組層級單例：整個玩家前台共用同一條連線與狀態。
const publicState = ref(null)
const cardState = ref(null)
const connected = ref(false)
const lastError = ref('')
const joined = ref(false)

let socket = null

const ensureSocket = () => {
  if (socket) {
    return socket
  }

  socket = io(`${SERVER_URL}/play`, { transports: ['websocket'] })

  socket.on('connect', () => {
    connected.value = true
  })
  socket.on('disconnect', () => {
    connected.value = false
  })
  socket.on(SERVER_EVENTS.STATE_PUBLIC, (state) => {
    publicState.value = state
  })
  socket.on(SERVER_EVENTS.STATE_CARD, (card) => {
    cardState.value = card
  })
  socket.on(SERVER_EVENTS.ERROR, (payload) => {
    lastError.value = payload?.message ?? '發生錯誤'
  })

  return socket
}

const emitWithAck = (event, payload) =>
  new Promise((resolve) => {
    ensureSocket().emit(event, payload, resolve)
  })

/**
 * 玩家端遊戲連線。回傳反應式狀態與操作。
 */
export const useGameSocket = () => {
  ensureSocket()

  const handleJoin = async (nickname) => {
    lastError.value = ''
    const result = await emitWithAck(CLIENT_EVENTS.PLAYER_JOIN, { nickname })
    if (result?.ok) {
      joined.value = true
    } else {
      lastError.value = result?.error ?? '加入失敗'
    }
    return result
  }

  const handleSubmitCard = async (cells) => {
    lastError.value = ''
    const result = await emitWithAck(CLIENT_EVENTS.PLAYER_SUBMIT_CARD, { cells })
    if (!result?.ok) {
      lastError.value = result?.error ?? '填卡失敗'
    }
    return result
  }

  const getMyId = () => socket?.id ?? null

  return {
    publicState,
    cardState,
    connected,
    lastError,
    joined,
    handleJoin,
    handleSubmitCard,
    getMyId,
  }
}
