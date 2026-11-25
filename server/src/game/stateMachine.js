import { SESSION_STATUS } from '../config.js'

const { WAITING, DRAWING, SUDDEN_DEATH, ENDED } = SESSION_STATUS

/**
 * 場次狀態的合法前進轉移表。
 * 重設（任何狀態 → waiting）為獨立操作，不在此表內。
 */
const ALLOWED_TRANSITIONS = Object.freeze({
  [WAITING]: [DRAWING],
  [DRAWING]: [SUDDEN_DEATH, ENDED],
  [SUDDEN_DEATH]: [SUDDEN_DEATH, ENDED],
  [ENDED]: [],
})

/**
 * 判斷是否為合法的狀態前進轉移。
 * @param {string} from 來源狀態
 * @param {string} to 目標狀態
 * @returns {boolean}
 */
export const canTransition = (from, to) => {
  const allowed = ALLOWED_TRANSITIONS[from]

  if (!allowed) {
    return false
  }

  return allowed.includes(to)
}
