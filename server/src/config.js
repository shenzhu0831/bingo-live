/**
 * 賓果遊戲後端常數（MVP v1）。
 * 對應 docs/requirements.md 的 MVP 鎖定決策與 docs/backend-design.md。
 */

/** 號碼池最大值：本版固定 1～36（不可設定）。 */
export const POOL_MAX = 36

/** 號碼池最小值。 */
export const POOL_MIN = 1

/** 卡片格數：3 × 3 共 9 格。 */
export const CARD_CELLS = 9

/** 卡片邊長（格數）。 */
export const GRID = 3

/** 主局獲勝門檻：連成 3 條線。 */
export const MAIN_LINES_TO_WIN = 3

/** 加賽（sudden death）獲勝門檻：先連成 1 條線。 */
export const SUDDEN_DEATH_LINES_TO_WIN = 1

/** 場次狀態。 */
export const SESSION_STATUS = Object.freeze({
  WAITING: 'waiting',
  DRAWING: 'drawing',
  SUDDEN_DEATH: 'suddenDeath',
  ENDED: 'ended',
})

/** 對局回合類型。 */
export const ROUND_TYPE = Object.freeze({
  MAIN: 'main',
  SUDDEN_DEATH: 'suddenDeath',
})
