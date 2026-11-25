import { countCompletedLines } from './lines.js'

/**
 * @typedef {Object} PlayerInput
 * @property {string} id 玩家識別
 * @property {number[]} card 長度 9 的卡片
 */

/**
 * @typedef {Object} PlayerResult
 * @property {string} id 玩家識別
 * @property {number[]} marked 已標記的格子索引
 * @property {number} lineCount 已完成線數
 * @property {boolean} achieved 是否達成當局獲勝門檻
 */

/**
 * 後端權威計算：依已抽號碼算出每位玩家的標記、線數與是否達標。
 * @param {readonly PlayerInput[]} players 參賽玩家
 * @param {Set<number>} drawnSet 已抽出的號碼
 * @param {number} linesToWin 當局獲勝門檻（線數）
 * @returns {{ perPlayer: PlayerResult[], achievers: PlayerResult[] }}
 */
export const evaluatePlayers = (players, drawnSet, linesToWin) => {
  const perPlayer = players.map((player) => {
    const marked = []

    player.card.forEach((value, index) => {
      if (drawnSet.has(value)) {
        marked.push(index)
      }
    })

    const lineCount = countCompletedLines(new Set(marked))

    return {
      id: player.id,
      marked,
      lineCount,
      achieved: lineCount >= linesToWin,
    }
  })

  const achievers = perPlayer.filter((entry) => entry.achieved)

  return { perPlayer, achievers }
}
