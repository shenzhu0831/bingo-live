import {
  POOL_MAX,
  MAIN_LINES_TO_WIN,
  SUDDEN_DEATH_LINES_TO_WIN,
  SESSION_STATUS,
  ROUND_TYPE,
} from '../config.js'
import { createPool, drawOne } from '../game/pool.js'
import { generateCard, validateCard } from '../game/card.js'
import { getCompletedLines } from '../game/lines.js'
import { evaluatePlayers } from '../game/evaluate.js'
import { canTransition } from '../game/stateMachine.js'

const { WAITING, DRAWING, SUDDEN_DEATH, ENDED } = SESSION_STATUS

/**
 * 一場賓果遊戲的聚合狀態與操作。純邏輯委派給 game/* 模組；本類別負責狀態、
 * 玩家、號碼池與狀態轉移的編排。狀態不持久化（MVP）。
 */
export class GameSession {
  /**
   * @param {number} [poolMax] 號碼池最大值，預設 POOL_MAX
   */
  constructor(poolMax = POOL_MAX) {
    this.poolMax = poolMax
    /** @type {Map<string, { id: string, nickname: string, card: number[] | null, submitted: boolean }>} */
    this.players = new Map()
    this.resetRoundState()
    this.status = WAITING
    this.activePlayerIds = []
  }

  /** 當局獲勝門檻：主局 3 條線、加賽 1 條線。 */
  get linesToWin() {
    return this.round === ROUND_TYPE.MAIN ? MAIN_LINES_TO_WIN : SUDDEN_DEATH_LINES_TO_WIN
  }

  /** 重置「對局進行中」的狀態（開獎、標記、勝負），保留玩家名單。 */
  resetRoundState() {
    this.round = ROUND_TYPE.MAIN
    this.remaining = createPool(this.poolMax)
    this.drawn = new Set()
    this.latest = null
    this.winner = null
    this.noWinner = false
    this.perPlayer = []
  }

  /**
   * 玩家以暱稱加入（僅限等待中）。
   * @param {string} id 玩家識別（例如 socket id）
   * @param {string} nickname 暱稱
   */
  addPlayer(id, nickname) {
    if (this.status !== WAITING) {
      throw new Error('場次非等待中，無法加入')
    }

    const player = { id, nickname, card: null, submitted: false }
    this.players.set(id, player)

    return player
  }

  /**
   * 送出 / 更新卡片（僅限等待中）。數字驗證失敗回傳錯誤結果。
   * @param {string} id 玩家識別
   * @param {number[]} cells 卡片 9 格
   * @returns {{ ok: boolean, error?: string }}
   */
  submitCard(id, cells) {
    if (this.status !== WAITING) {
      throw new Error('卡片已鎖定，無法修改')
    }

    const player = this.players.get(id)
    if (!player) {
      throw new Error('玩家不存在')
    }

    const validation = validateCard(cells, this.poolMax)
    if (!validation.ok) {
      return validation
    }

    player.card = [...cells]
    player.submitted = true

    return { ok: true }
  }

  /** 開始抽號：等待中 → 進行中，鎖定已填卡玩家。 */
  startDraw() {
    if (!canTransition(this.status, DRAWING)) {
      throw new Error('目前狀態無法開始抽號')
    }

    this.activePlayerIds = [...this.players.values()]
      .filter((player) => player.submitted)
      .map((player) => player.id)
    this.status = DRAWING
  }

  /**
   * 抽出一顆號碼並即時結算：單一達標 → 結束；多人達標 → 加賽；抽完無人 → 無人獲勝。
   * @returns {number} 抽出的號碼
   */
  draw() {
    if (this.status !== DRAWING && this.status !== SUDDEN_DEATH) {
      throw new Error('目前狀態無法抽號')
    }
    if (this.remaining.length === 0) {
      throw new Error('號碼池已抽完')
    }

    const { number, remaining } = drawOne(this.remaining)
    this.remaining = remaining
    this.drawn.add(number)
    this.latest = number

    this.resolve()

    return number
  }

  /** 依目前已抽號碼結算當局，決定結束 / 加賽 / 續抽。 */
  resolve() {
    const { linesToWin } = this
    const activePlayers = this.activePlayerIds.map((id) => this.players.get(id))

    const { perPlayer, achievers } = evaluatePlayers(activePlayers, this.drawn, linesToWin)
    this.perPlayer = perPlayer

    if (achievers.length === 1) {
      this.declareWinner(achievers[0])
      return
    }

    if (achievers.length >= 2) {
      this.startSuddenDeath(achievers.map((entry) => entry.id))
      return
    }

    if (this.remaining.length === 0) {
      this.declareNoWinner()
    }
  }

  /**
   * 宣告單一贏家並結束場次。
   * @param {{ id: string, marked: number[], lineCount: number }} achiever 達標者結算
   */
  declareWinner(achiever) {
    if (!canTransition(this.status, ENDED)) {
      throw new Error('目前狀態無法結束')
    }

    const player = this.players.get(achiever.id)
    this.winner = {
      id: achiever.id,
      nickname: player.nickname,
      lineCount: achiever.lineCount,
      marked: achiever.marked,
      winningLines: getCompletedLines(new Set(achiever.marked)),
    }
    this.status = ENDED
  }

  /** 無人達標且號碼抽完：判定無人獲勝（保底分支）。 */
  declareNoWinner() {
    if (!canTransition(this.status, ENDED)) {
      throw new Error('目前狀態無法結束')
    }

    this.winner = null
    this.noWinner = true
    this.status = ENDED
  }

  /**
   * 進入加賽（sudden death）：僅保留平手者、發新卡、重置號碼池重抽。
   * @param {string[]} tiedPlayerIds 平手玩家 id
   */
  startSuddenDeath(tiedPlayerIds) {
    if (!canTransition(this.status, SUDDEN_DEATH)) {
      throw new Error('目前狀態無法進入加賽')
    }

    this.activePlayerIds = tiedPlayerIds
    tiedPlayerIds.forEach((id) => {
      this.players.get(id).card = generateCard(this.poolMax)
    })

    this.round = ROUND_TYPE.SUDDEN_DEATH
    this.remaining = createPool(this.poolMax)
    this.drawn = new Set()
    this.latest = null
    this.perPlayer = []
    this.status = SUDDEN_DEATH
  }

  /** 重設場次：清除開獎、標記、勝負與卡片，回到等待中。 */
  reset() {
    this.players.forEach((player) => {
      player.card = null
      player.submitted = false
    })
    this.activePlayerIds = []
    this.resetRoundState()
    this.status = WAITING
  }
}
