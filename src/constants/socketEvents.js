// 與後端 server/src/socket/events.js 對應（兩個套件獨立，故各自維護一份）。

export const CLIENT_EVENTS = Object.freeze({
  PLAYER_JOIN: 'player:join',
  PLAYER_SUBMIT_CARD: 'player:submitCard',
  ADMIN_OPEN_GAME: 'admin:openGame',
  ADMIN_START_DRAW: 'admin:startDraw',
  ADMIN_DRAW: 'admin:draw',
  ADMIN_RESET: 'admin:reset',
})

export const SERVER_EVENTS = Object.freeze({
  STATE_PUBLIC: 'state:public',
  STATE_CARD: 'state:card',
  ERROR: 'error',
})

export const SESSION_STATUS = Object.freeze({
  WAITING: 'waiting',
  DRAWING: 'drawing',
  SUDDEN_DEATH: 'suddenDeath',
  ENDED: 'ended',
})
