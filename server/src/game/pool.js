import { POOL_MIN, POOL_MAX } from '../config.js'

/**
 * 建立號碼池，內容為 min～max 的連續整數。
 * @param {number} [max] 最大值，預設 POOL_MAX
 * @param {number} [min] 最小值，預設 POOL_MIN
 * @returns {number[]} 號碼池
 */
export const createPool = (max = POOL_MAX, min = POOL_MIN) => {
  const pool = []

  for (let number = min; number <= max; number += 1) {
    pool.push(number)
  }

  return pool
}

/**
 * 從剩餘號碼中隨機抽出一個，回傳抽出的號碼與「新的」剩餘陣列（不變動輸入）。
 * 號碼池為空時 number 為 null。
 * @param {readonly number[]} remaining 尚未抽出的號碼
 * @returns {{ number: number | null, remaining: number[] }}
 */
export const drawOne = (remaining) => {
  if (remaining.length === 0) {
    return { number: null, remaining: [] }
  }

  const index = Math.floor(Math.random() * remaining.length)
  const number = remaining[index]
  const next = [...remaining.slice(0, index), ...remaining.slice(index + 1)]

  return { number, remaining: next }
}
