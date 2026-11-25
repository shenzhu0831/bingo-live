import express from 'express'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { GameManager } from './core/GameManager.js'
import { registerPlayerHandlers } from './socket/playerHandlers.js'
import { registerAdminHandlers } from './socket/adminHandlers.js'

/**
 * 建立賓果遊戲伺服器（Express + Socket.IO），掛載 /play 與 /admin namespace。
 * 回傳元件供進入點啟動或測試使用；本函式不自行 listen。
 * @returns {{ app: import('express').Express, httpServer: import('node:http').Server, io: Server, manager: GameManager }}
 */
export const createGameServer = () => {
  const app = express()
  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true })
  })

  const httpServer = createServer(app)
  // MVP：CORS 全開以利內部測試；上線時應收斂為前端來源。
  const io = new Server(httpServer, { cors: { origin: '*' } })

  const manager = new GameManager()
  const playNsp = io.of('/play')
  const adminNsp = io.of('/admin')

  playNsp.on('connection', (socket) => {
    registerPlayerHandlers({ socket, manager, playNsp, adminNsp })
  })

  adminNsp.on('connection', (socket) => {
    registerAdminHandlers({ socket, manager, playNsp, adminNsp })
  })

  return { app, httpServer, io, manager }
}
