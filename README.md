# 賓果（Bingo）多人連線抽號遊戲

公司尾牙用的 3×3 多人連線賓果遊戲。玩家在 3×3 卡片填入數字，由管理員手動抽號、即時同步標記，最先連成 3 條線者獲勝；多人同時達標則進入加賽（sudden death）決出單一贏家。

## 技術棧

- **前端**：Vue 3（Composition API + `<script setup>`）、Vite、TailwindCSS
- **後端**：Node.js、Express、Socket.IO（WebSocket 即時同步）
- 測試：Vitest；Lint：ESLint

## 專案結構

```
.
├── src/                  # 前端（玩家前台，像素紅金尾牙風）
│   ├── components/player/ # 玩家端元件
│   ├── composables/       # useGameSocket（連 /play）
│   ├── constants/         # socket 事件常數
│   └── utils/             # 隨機卡片
├── server/               # 後端（Express + Socket.IO）
│   ├── src/game/          # 純遊戲邏輯（card/lines/pool/evaluate/stateMachine）
│   ├── src/core/          # GameSession / GameManager
│   ├── src/socket/        # 事件處理與廣播
│   └── tests/             # Vitest 測試
├── docs/                 # 需求、設計、後端架構文件
└── openspec/             # OpenSpec 變更與規格
```

## 開始使用

本專案為**前後端分離**，開發時需同時啟動「後端」與「前端」兩個服務。
> 統一使用 **npm**（repo 以 `package-lock.json` 管理相依）。

### 1. 後端（Socket.IO 伺服器 → http://localhost:3000）

```bash
cd server
npm install     # 第一次需安裝相依
npm run dev     # 開發模式（node --watch，自動重載）
# npm start     # 一般啟動
# npm test      # 執行後端測試（Vitest）
```

啟動後可用 `curl http://localhost:3000/health` 驗證（回 `{"ok":true}`）。

### 2. 前端（Vite → http://localhost:5173）

```bash
# 於專案根目錄
npm install     # 第一次需安裝相依
npm run dev     # 啟動前端開發伺服器
npm run build   # 建置正式版
npm run preview # 預覽建置結果
npm run lint    # 執行 ESLint 檢查
```

前端預設連線後端 `http://localhost:3000`，可用環境變數 `VITE_SERVER_URL` 覆寫。

### 頁面（vue-router）

- `/` — 玩家前台（加入、填卡、遊戲中、結果）
- `/admin` — 管理員後台（開場、抽號、結束、重設）
- `/admin/login` — 管理員金鑰登入（進入 `/admin` 前的前端守衛）

管理金鑰以環境變數設定（前端），例如：

```bash
# 專案根目錄 .env（開發預設金鑰為 bingo-admin）
VITE_ADMIN_KEY=你的管理金鑰
```

> ⚠️ 目前 `/admin` 為**前端路由守衛**：金鑰比對在瀏覽器端，無法阻止直接連線後端 `/admin` Socket 繞過。**後端連線驗證尚待完成**（見 `docs/requirements.md` FR-1）。
>
> 注意：玩家端需由管理員「開場 → 開始抽號 → 抽號」才會進行；尚未開場時加入會提示「尚未開場」。

## 文件

- [需求規格書](./docs/requirements.md)
- [視覺設計需求書](./docs/design-spec.md)
- [後端模組設計](./docs/backend-design.md)
