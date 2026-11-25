import { CARD_CELLS, POOL_MIN, POOL_MAX } from '../config.js'
import { createPool } from './pool.js'
import { shuffle } from '../utils/shuffle.js'

/**
 * 隨機產生一張合法卡片：9 個介於 min～max 的不重複數字。
 * @param {number} [max] 最大值，預設 POOL_MAX
 * @returns {number[]} 長度 9 的卡片，對應 3×3
 */
export const generateCard = (max = POOL_MAX) => shuffle(createPool(max)).slice(0, CARD_CELLS)

/**
 * 驗證卡片是否合法：需填滿 9 格、皆為 min～max 整數、且不重複。
 * @param {unknown} cells 待驗證的卡片
 * @param {number} [max] 最大值，預設 POOL_MAX
 * @param {number} [min] 最小值，預設 POOL_MIN
 * @returns {{ ok: boolean, error?: string }}
 */
export const validateCard = (cells, max = POOL_MAX, min = POOL_MIN) => {
  if (!Array.isArray(cells) || cells.length !== CARD_CELLS) {
    return { ok: false, error: `卡片需填滿 ${CARD_CELLS} 格` }
  }

  const allIntegersInRange = cells.every(
    (value) => Number.isInteger(value) && value >= min && value <= max,
  )
  if (!allIntegersInRange) {
    return { ok: false, error: `數字需為 ${min}～${max} 的整數` }
  }

  if (new Set(cells).size !== cells.length) {
    return { ok: false, error: '數字不可重複' }
  }

  return { ok: true }
}
