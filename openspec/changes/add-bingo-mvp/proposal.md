# Proposal

## Why

公司尾牙需要一套 10～20 人可同時遊玩的賓果抽號遊戲。目前 repo 只有空的前端骨架（殘留的圈圈叉叉範例），尚無任何遊戲行為。本變更依 `docs/requirements.md`、`docs/design-spec.md`、`docs/backend-design.md` 已鎖定的 MVP 決策，建立第一版可玩的賓果遊戲規格。

## What Changes

- 新增**玩家加入與填卡**：玩家以暱稱免登入加入當前場次，在 3×3 卡片填入 9 個不重複的 1～36 數字（含隨機產生、重複/未填滿錯誤提示），開始抽號後鎖卡。
- 新增**場次管理與狀態機**：管理員免登入進入後台，開場 → 開始抽號 → 結束 → 重設；場次狀態 `等待中 → 進行中 →（平手時）加賽中 → 已結束`。
- 新增**管理員抽號**：號碼池固定 1～36，手動一次抽一顆不重複數字，累積開獎紀錄並標示最新號碼。
- 新增**即時同步與自動標記**：每次抽號經 WebSocket 即時廣播給所有玩家，卡片對應格自動標記；後端為標記與勝負的唯一真實來源（前端僅渲染）。
- 新增**勝負判定與加賽**：連成 3 條線（8 種線）獲勝；同一次抽號多人同時達標時進入加賽（sudden death）——僅平手者參加、系統發新卡、先連 1 條線者勝、再平手則續賽；號碼抽完無人達標則無人獲勝。
- 不在本版範圍（見 `requirements.md` §8）：管理員帳號密碼登入、號碼池自訂、多場次並行、4×4 卡片、持久化儲存。此為 **BREAKING**-free 的全新能力，無既有行為被移除。

## Capabilities

### New Capabilities
- `game-session`: 場次生命週期與狀態機——開場、開始抽號、結束、重設，以及 `等待中/進行中/加賽中/已結束` 的狀態轉移與卡片鎖定規則。
- `player-card`: 玩家以暱稱加入與填寫 3×3 卡片——數字範圍、不重複、填滿驗證與錯誤提示、隨機產生、鎖卡。
- `number-draw`: 管理員手動抽號——固定號碼池 1～36、同場不重複、開獎紀錄與最新號碼標示。
- `realtime-marking`: 抽號結果經 WebSocket 即時同步、卡片自動標記、畫面即時更新，且以後端為唯一真實來源。
- `win-determination`: 勝負判定與加賽——3 線獲勝、平手 sudden death（發新卡、1 線決勝、續賽）、無人獲勝、標示獲勝線。

### Modified Capabilities
<!-- 無既有 capability，皆為全新。 -->

## Impact

- **新增後端**（目前不存在）：Node.js + Express + Socket.IO，`server/` 獨立套件；純遊戲邏輯模組（card／lines／pool／evaluate／stateMachine）、核心聚合（GameSession／GameManager）、Socket 傳輸層；記憶體單場狀態（MVP 不持久化）。
- **前端**：以 Vue 3 + Vite + TailwindCSS 重做玩家前台（填卡／遊戲中／加賽／結果）與管理員後台（抽號控制台），清理殘留的圈圈叉叉骨架（`src/composables/useTicTacToe.js`、`src/components/GameBoard.vue` 等）。
- **相依套件**：後端新增 `express`、`socket.io`、`vitest`；前端新增 `socket.io-client`、字型（Press Start 2P／DotGothic16）。
- **即時通訊契約**：定義 client↔server 事件（`player:join`／`player:submitCard`／`admin:*`／`state:public`／`state:card`）。
- **無障礙與響應式**：卡片格可聚焦、`aria-live` 播報、手機至桌機無水平捲動（對應 NFR-4／NFR-5）。
