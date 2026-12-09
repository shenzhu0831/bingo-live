import { SESSION_STATUS } from './socketEvents.js'

// 前後台共用的場次顯示設定（狀態文字、獲勝門檻）。

/** 號碼池最大值（本版固定 1～36，後端未回傳時的保底值）。 */
export const DEFAULT_POOL_MAX = 36

/** 主局 / 加賽的獲勝門檻（後端未回傳 linesToWin 時的保底值）。 */
export const MAIN_LINES_TO_WIN = 3
export const SUDDEN_DEATH_LINES_TO_WIN = 1

/** 場次狀態對應的中文標籤。 */
export const STATUS_LABEL = Object.freeze({
  [SESSION_STATUS.WAITING]: '等待中',
  [SESSION_STATUS.DRAWING]: '進行中',
  [SESSION_STATUS.SUDDEN_DEATH]: '加賽中',
  [SESSION_STATUS.ENDED]: '已結束',
})

/**
 * 取得目前的獲勝門檻：優先使用後端回傳值，否則依狀態推算。
 * @param {{ linesToWin?: number, status?: string, round?: string } | null} publicState
 * @returns {number}
 */
export const resolveLinesToWin = (publicState) => {
  if (publicState?.linesToWin) {
    return publicState.linesToWin
  }
  const isSuddenDeath =
    publicState?.status === SESSION_STATUS.SUDDEN_DEATH ||
    publicState?.round === SESSION_STATUS.SUDDEN_DEATH
  return isSuddenDeath ? SUDDEN_DEATH_LINES_TO_WIN : MAIN_LINES_TO_WIN
}
