import { createGameServer } from './createGameServer.js'

const PORT = Number(process.env.PORT) || 3000

const { httpServer } = createGameServer()

httpServer.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`賓果遊戲後端已啟動：http://localhost:${PORT}`)
})
