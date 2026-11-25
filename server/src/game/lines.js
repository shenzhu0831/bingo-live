/**
 * 3×3 卡片的 8 種線（格子索引 0..8）：
 * 3 橫、3 直、2 斜。
 * @type {readonly (readonly number[])[]}
 */
export const LINES = Object.freeze([
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // 橫
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // 直
  [0, 4, 8],
  [2, 4, 6], // 斜
])

/**
 * 回傳所有已完成（三格皆標記）的線，可用於標示獲勝線。
 * @param {Set<number>} markedSet 已標記格子索引
 * @returns {readonly number[][]} 已完成的線
 */
export const getCompletedLines = (markedSet) =>
  LINES.filter((line) => line.every((index) => markedSet.has(index)))

/**
 * 計算已完成的線數。
 * @param {Set<number>} markedSet 已標記格子索引
 * @returns {number} 已完成線數
 */
export const countCompletedLines = (markedSet) => getCompletedLines(markedSet).length
