/**
 * 產生一張隨機卡片：9 個介於 1～poolMax 的不重複數字（前端「隨機產生卡片」用）。
 * 伺服器仍會再次驗證，前端僅為輔助輸入。
 * @param {number} [poolMax] 號碼池最大值，預設 36
 * @returns {number[]} 長度 9 的卡片
 */
export const buildRandomCard = (poolMax = 36) => {
  const pool = Array.from({ length: poolMax }, (_, index) => index + 1)

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  return pool.slice(0, 9)
}
