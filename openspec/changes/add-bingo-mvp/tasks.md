# Tasks

## 1. 後端專案骨架與相依

- [x] 1.1 建立 `server/` 與 `server/package.json`（type: module），加入 `express`、`socket.io`、開發相依 `vitest`，並驗證 `cd server && npm install` 成功
- [x] 1.2 建立 `server/src/config.js` 常數（POOL_MAX=36、CARD_CELLS=9、GRID=3、MAIN_LINES_TO_WIN=3、SUDDEN_DEATH_LINES_TO_WIN=1），並驗證可被 import 無誤
- [x] 1.3 建立 `server/src/utils/shuffle.js`（Fisher-Yates），並以單元測試驗證長度不變、元素不增減

## 2. 純遊戲邏輯模組（game/）與單元測試

- [x] 2.1 實作 `game/pool.js`（createPool／drawOne），單元測試驗證同場不重複、抽完為空（number-draw）
- [x] 2.2 實作 `game/card.js`（generateCard／validateCard），單元測試驗證 9 格、1~36、不重複，並涵蓋重複與未填滿的錯誤情境（player-card）
- [x] 2.3 實作 `game/lines.js`（8 條線定義、countCompletedLines、getCompletedLines），單元測試驗證 3 橫 3 直 2 斜皆正確辨識（win-determination）
- [x] 2.4 實作 `game/evaluate.js`（evaluatePlayers：標記、線數、達標者），單元測試驗證命中標記與達標判定（realtime-marking／win-determination）
- [x] 2.5 實作 `game/stateMachine.js`（canTransition），單元測試驗證合法轉移與拒絕非法轉移（game-session）

## 3. 核心聚合層（core/）與整合測試

- [ ] 3.1 實作 `core/GameSession.js`（狀態、activePlayers、addPlayer／submitCard／startDraw／draw／reset、startSuddenDeath），呼叫 game/* 純函式
- [ ] 3.2 實作 `core/GameManager.js`（建立／取得／重設單一當前場次）
- [ ] 3.3 整合測試 `gameSession.test.js`：單一贏家、「多人同時 3 線 → 加賽 → 發新卡 → 1 線決勝」、加賽再平手續賽、號碼抽完無人獲勝，全部通過（win-determination）

## 4. Socket 傳輸層（socket/）與連線整合測試

- [ ] 4.1 定義 `socket/events.js` 事件名稱常數，並建立 `socket/broadcast.js`（公開狀態廣播全場、私密卡片只送本人）
- [ ] 4.2 實作 `socket/playerHandlers.js`（player:join／player:submitCard，含驗證與鎖卡拒絕）與 `socket/adminHandlers.js`（admin:openGame／startDraw／draw／reset）
- [ ] 4.3 建立 `server/src/index.js`（http + Socket.IO、掛載 `/admin` 與 `/play` namespace），並驗證伺服器可啟動、health route 回應 200
- [ ] 4.4 連線整合測試：以 socket.io-client 模擬 2+ 玩家加入填卡、管理員抽號，驗證即時廣播、自動標記、卡片數字不外洩他人（realtime-marking）

## 5. 前端共用與玩家前台（像素紅金尾牙風）

- [ ] 5.1 移除殘留圈圈叉叉骨架（`src/composables/useTicTacToe.js`、`src/components/GameBoard.vue`、`BoardCell.vue`、`GameStatus.vue`），並驗證 `npm run build` 仍成功
- [ ] 5.2 加入 `socket.io-client` 與 Press Start 2P／DotGothic16 字型、`design-spec` 色票與像素樣式 token（Tailwind theme／CSS 變數），並驗證字型與配色於頁面套用
- [ ] 5.3 實作填卡畫面（等待中）：暱稱加入、3×3 輸入 1~36、隨機產生、完成填卡、重複／未填滿錯誤提示；驗證錯誤情境有明確提示且無法送出（player-card）
- [ ] 5.4 實作遊戲中畫面（進行中）：最新號碼大字、已完成線數、自動標記卡片（鎖定）、開獎紀錄並標示最新；驗證抽號後畫面即時更新（realtime-marking／number-draw）
- [ ] 5.5 實作加賽畫面與結果畫面：加賽過場與新卡、結果顯示「你贏了／XXX 獲勝／無人獲勝」並以像素動畫標示獲勝線；驗證加賽與結果流程顯示正確（win-determination）
- [ ] 5.6 套用無障礙與響應式：卡片格可聚焦與 `aria-label`、狀態列 `aria-live`、Enter／Space 操作、手機至桌機無水平捲動；驗證鍵盤可完成填卡且手機版面正常（NFR-4／NFR-5）

## 6. 前端管理員後台（現代白底風）

- [ ] 6.1 實作抽號控制台（免登入進入）：開場、抽號主按鈕、最新號碼、開獎紀錄、已抽/總數進度、已達標/領先玩家清單、結束/重設、場次狀態（含加賽中）；驗證可完成開場→抽號→結束→重設整路操作（game-session／number-draw）

## 7. 端到端整合驗收

- [ ] 7.1 以本機後端 + 前端跑一局完整流程（多玩家加入→抽號→有人賓果結束→重設），並驗證狀態前後台一致
- [ ] 7.2 構造「多人同時達標」情境，驗證進入加賽、發新卡、1 線決勝並決出單一贏家
- [ ] 7.3 執行 `npm run lint` 與前後端測試套件（Vitest）全部通過
