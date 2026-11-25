/** Client → Server 事件名稱。 */
export const CLIENT_EVENTS = Object.freeze({
  PLAYER_JOIN: 'player:join',
  PLAYER_SUBMIT_CARD: 'player:submitCard',
  ADMIN_OPEN_GAME: 'admin:openGame',
  ADMIN_START_DRAW: 'admin:startDraw',
  ADMIN_DRAW: 'admin:draw',
  ADMIN_RESET: 'admin:reset',
})

/** Server → Client 事件名稱。 */
export const SERVER_EVENTS = Object.freeze({
  STATE_PUBLIC: 'state:public',
  STATE_CARD: 'state:card',
  ERROR: 'error',
})
