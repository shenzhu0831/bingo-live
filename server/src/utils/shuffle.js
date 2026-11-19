/**
 * 以 Fisher-Yates 演算法回傳打亂後的「新」陣列，不變動輸入。
 * @template T
 * @param {readonly T[]} items 來源陣列
 * @returns {T[]} 打亂後的新陣列
 */
export const shuffle = (items) => {
  const result = [...items]

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}
