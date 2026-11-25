import { POOL_MAX } from '../config.js'
import { GameSession } from './GameSession.js'

/**
 * 管理當前場次。MVP 一次僅一場（OQ-6），以記憶體持有單一 GameSession。
 */
export class GameManager {
  constructor() {
    /** @type {GameSession | null} */
    this.session = null
  }

  /**
   * 建立並開啟一個新場次（取代既有場次）。
   * @param {number} [poolMax] 號碼池最大值
   * @returns {GameSession}
   */
  openGame(poolMax = POOL_MAX) {
    this.session = new GameSession(poolMax)
    return this.session
  }

  /** 取得當前場次（尚未開場時為 null）。 */
  getSession() {
    return this.session
  }

  /** 是否已有場次。 */
  hasActiveGame() {
    return this.session !== null
  }

  /**
   * 重設當前場次；無場次時回傳 null。
   * @returns {GameSession | null}
   */
  resetGame() {
    if (!this.session) {
      return null
    }

    this.session.reset()
    return this.session
  }
}
