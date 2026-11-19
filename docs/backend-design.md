# 賓果遊戲 — 後端模組設計（MVP v1）

| 項目 | 內容 |
| --- | --- |
| 專案名稱 | 賓果（Bingo）多人連線抽號遊戲 |
| 文件日期 | 2026-11-19 |
| 相依文件 | 功能需求見 `docs/requirements.md`；視覺設計見 `docs/design-spec.md` |
| 範圍 | MVP v1 後端：3×3、號碼池固定 1~36、連 3 線獲勝、平手加賽、免登入、WebSocket |

## 0. 技術選型

| 項目 | 決定 | 理由 |
| --- | --- | --- |
| 框架 | Express + Socket.IO | WebSocket 已拍板（OQ-2）；Socket.IO 內建 room／斷線重連／廣播；Express 保留 health route 與未來 REST。NestJS 對 MVP 過重 |
| 狀態儲存 | 記憶體單例（一次一場，OQ-6） | MVP 最小；DynamoDB／Redis 持久化留到 AWS 部署（OQ-8） |
| 測試 | Vitest | 純遊戲邏輯可獨立單元測試（NFR-7） |

**核心設計原則（NFR-7）**：純遊戲邏輯（抽號、標記、連線、狀態機、加賽）抽成**無 I/O 的純函式模組**，與 Socket.IO 傳輸層分離。傳輸層只負責「收事件 → 呼叫邏輯 → 廣播權威狀態」；勝負判定以後端為唯一真實來源（FR-5.4）。

## 1. 檔案結構

獨立一個 `server/`（自己的 `package.json`，與前端分開）：

```
server/
├── package.json
├── src/
│   ├── index.js              # 進入點：http + Socket.IO、掛載 namespaces
│   ├── config.js             # 常數：POOL_MAX=36, CARD_CELLS=9, GRID=3,
│   │                         #       MAIN_LINES_TO_WIN=3, SUDDEN_DEATH_LINES_TO_WIN=1
│   │
│   ├── game/                 # ★ 純遊戲邏輯（無 I/O、可單元測試）
│   │   ├── card.js           # generateCard() / validateCard()
│   │   ├── lines.js          # 8 條線定義、countCompletedLines()、getCompletedLines()
│   │   ├── pool.js           # createPool() / drawOne()
│   │   ├── evaluate.js       # evaluatePlayers()：算每人標記/線數、找出達標者
│   │   └── stateMachine.js   # 狀態轉移規則 waiting→drawing→suddenDeath→ended
│   │
│   ├── core/                 # 有狀態的聚合層（呼叫 game/* 純函式）
│   │   ├── GameSession.js    # 一場遊戲的狀態 + 操作（join/submitCard/draw/...）
│   │   └── GameManager.js    # 管理當前場次（建立/取得/重設），MVP 單場
│   │
│   ├── socket/               # 傳輸層（Socket.IO）
│   │   ├── events.js         # 事件名稱常數
│   │   ├── playerHandlers.js # player:join / player:submitCard
│   │   ├── adminHandlers.js  # admin:openGame / startDraw / draw / reset
│   │   └── broadcast.js      # 封裝廣播：公開狀態給全場、私密卡片給本人
│   │
│   └── utils/
│       └── shuffle.js        # Fisher-Yates
└── tests/
    ├── card.test.js   lines.test.js   pool.test.js
    ├── evaluate.test.js   stateMachine.test.js
    └── gameSession.test.js   # 加賽流程整合測試
```

## 2. 狀態機（FR-2.2 / FR-6）

```
  reset(任何狀態)
        │
        ▼
   [waiting] ──startDraw──▶ [drawing] ──單一達標/號碼抽完──▶ [ended]
                               │
                          多人同時達標
                               ▼
                        [suddenDeath] ──單一達標──▶ [ended]
                               │▲
                        多人又同時達標（續賽）
```

`stateMachine.js`：
```
STATES = { WAITING, DRAWING, SUDDEN_DEATH, ENDED }
ALLOWED = {
  WAITING:      [DRAWING],
  DRAWING:      [SUDDEN_DEATH, ENDED],
  SUDDEN_DEATH: [SUDDEN_DEATH, ENDED],
  ENDED:        [],            // 僅能 reset
}
canTransition(from, to) => ALLOWED[from].includes(to)
```

## 3. 純邏輯虛擬碼（game/）

```
// lines.js — 3×3 的 8 條線（索引 0..8）
LINES = [[0,1,2],[3,4,5],[6,7,8], [0,3,6],[1,4,7],[2,5,8], [0,4,8],[2,4,6]]
countCompletedLines(markedSet) => LINES.filter(l => l.every(i => markedSet.has(i))).length
getCompletedLines(markedSet)   => LINES.filter(l => l.every(i => markedSet.has(i)))  // 標示獲勝線

// card.js
generateCard(poolMax = 36):
  nums = shuffle([1..poolMax]).slice(0, 9)   // 9 個不重複
  return nums                                 // 長度 9 陣列，對應 3×3
validateCard(cells, poolMax = 36):
  return length===9 且 全為 1..poolMax 整數 且 無重複 → { ok, error? }

// pool.js
createPool(max = 36) => [1..max]
drawOne(remaining):
  i = randInt(remaining.length); num = remaining[i]
  return { number: num, remaining: remaining 去掉 i }   // 不重複（FR-4.2）

// evaluate.js — 後端權威計算（FR-5.4）
evaluatePlayers(players, drawnSet, linesToWin):
  perPlayer = players.map(p => {
     marked = indices i where drawnSet.has(p.card[i])
     lineCount = countCompletedLines(new Set(marked))
     return { id:p.id, marked, lineCount, achieved: lineCount >= linesToWin }
  })
  achievers = perPlayer.filter(x => x.achieved)
  return { perPlayer, achievers }
```

## 4. 核心編排：抽號一次的資料流（FR-4 ~ FR-6）

`GameSession.draw()`（勝負與加賽的關鍵）：
```
draw():
  assert status in [DRAWING, SUDDEN_DEATH]
  { number, remaining } = drawOne(this.remaining)
  this.remaining = remaining; this.drawn.add(number); this.latest = number

  linesToWin = (this.round === 'main') ? 3 : 1
  { perPlayer, achievers } = evaluatePlayers(this.activePlayers, this.drawn, linesToWin)
  this.perPlayer = perPlayer

  if achievers.length === 1:
     this.status = ENDED; this.winner = achievers[0]
  else if achievers.length >= 2:
     this.startSuddenDeath(achievers)          // 平手 → 加賽
  else if this.remaining.length === 0:
     this.status = ENDED; this.winner = null    // 抽完無人 → 無人獲勝
  // 否則維持原狀態，等下一次抽號

startSuddenDeath(tiedPlayers):
  this.round = 'suddenDeath'; this.status = SUDDEN_DEATH
  this.activePlayers = tiedPlayers              // 僅平手者（其餘淘汰）
  for p in tiedPlayers: p.card = generateCard() // 系統發新卡（FR-6.5.2）
  this.remaining = createPool(36); this.drawn = new Set(); this.latest = null
```

## 5. Socket 事件與廣播

```
Client → Server
  player:join        { nickname }
  player:submitCard  { cells }         // 僅 waiting 可送；後端 validateCard
  admin:openGame                       // 建立場次 → waiting
  admin:startDraw                      // waiting → drawing、鎖卡（FR-2.3）
  admin:draw                           // 觸發 GameSession.draw()
  admin:reset                          // → waiting，清空（FR-8）

Server → Client
  state:public  （廣播全場）
     { status, round, latestNumber, drawnNumbers, drawnCount, poolMax,
       players:[{ id, nickname, lineCount, achieved }], winner }
  state:card    （只送該玩家本人）
     { cells, marked, lineCount, locked, winningLines }   // ← 卡片數字不外流
  error         { message }
```

- **權威推播**：每次狀態變動，後端計算完就 `broadcast` 一份快照（FR-5.1／5.4）；前端只渲染、不自行判定勝負。
- **隱私**：公開狀態只含暱稱與線數，卡片數字僅私送本人。
- **admin／player 區分**：用兩個 namespace `/admin`、`/play`（MVP 免登入，權限驗證列為未來擴充，NFR-3）。

## 6. 測試計畫（NFR-7）

- `game/*` 全為純函式：卡片驗證、8 種線、抽號不重複、達標判定逐一測。
- `gameSession.test.js`：模擬「多人同時 3 線 → 進加賽 → 發新卡 → 1 線決勝 ／ 再平手續賽 ／ 抽完無人」整條路徑。

## 7. 待辦與延後

- MVP 不做：持久化（DynamoDB／Redis）、管理員登入驗證、多場次並行、號碼池自訂（見 `requirements.md` §8）。
- 既有前端留有舊的圈圈叉叉骨架（`src/composables/useTicTacToe.js`、`src/components/GameBoard.vue` 等），前端重做時一併清理。
