# Design

## Context

見 `proposal.md` - Why。需求與行為見本變更 `specs/`；後端檔案結構與資料流的完整版見 `docs/backend-design.md`，視覺規範見 `docs/design-spec.md`。現況：repo 僅有空的前端 Vite 骨架（殘留圈圈叉叉範例），無後端。MVP 鎖定：3×3、號碼池固定 1～36、連 3 線獲勝、平手加賽、免登入、WebSocket、一次一場。

## Goals / Non-Goals

**Goals:**
- 將純遊戲邏輯與傳輸層分離，使連線判定、抽號、狀態機、加賽可獨立單元測試（NFR-7）。
- 後端為標記與勝負的唯一真實來源（FR-5.4），前端只渲染。
- 即時廣播在可接受延遲內送達（NFR-1）。

**Non-Goals:**
- 持久化（DynamoDB／Redis）、水平擴展與長連線負載均衡（留待 AWS 部署，OQ-8）。
- 管理員登入／權限驗證、號碼池自訂、多場次並行、4×4（見 `requirements.md` §8）。

## Decisions

- **Express + Socket.IO（而非 NestJS／純 ws／SSE）**：WebSocket 已拍板（OQ-2）；Socket.IO 內建 room、斷線重連、namespace 與廣播，MVP 開發成本最低。NestJS 對單一小遊戲過重；SSE 為單向，不利未來雙向擴充。
- **記憶體單例狀態（而非 DB）**：OQ-6 一次一場、10～20 人，記憶體 `GameManager` 持有單一 `GameSession` 即足夠。代價是重啟即失效——MVP 可接受，持久化列為 Non-Goal。
- **純函式 `game/` 與有狀態 `core/` 分層**：`card／lines／pool／evaluate／stateMachine` 無 I/O、輸入輸出明確，可大量單元測試；`GameSession` 聚合狀態並呼叫純函式；`socket/` 只做事件對應與廣播。對應 `specs/*` 的可測情境。
- **加賽＝重置副本 + 新卡 + 1 線決勝（而非沿用同一副牌）**：沿用原卡與原牌會讓同一批人高機率再次同時達標，難以收斂；發新卡並重抽、門檻降為 1 線可快速決出單一贏家，並自然支援「再平手續賽」。
- **公開狀態 vs 私密卡片兩種推播**：公開狀態（狀態／開獎／暱稱＋線數／贏家）廣播給全場；卡片數字僅私送本人（`state:card`），滿足隱私要求。
- **以 namespace `/admin`、`/play` 區分角色**：免登入下仍能清楚區隔管理員與玩家事件；權限驗證為未來擴充（NFR-3）。

## Risks / Trade-offs

- [記憶體狀態於重啟或多實例下不一致] → MVP 單實例部署；正式環境改用 Redis 共享狀態（Non-Goal，後續變更）。
- [免登入，任何人可連 `/admin` 觸發抽號] → 內部尾牙場景可接受；未來擴充加上登入與 namespace 驗證。
- [小號碼池 1～36 導致卡片重疊高、加賽較常觸發] → 已由加賽機制正確收斂；數字為刻意取捨（短局 vs 加賽頻率），可日後開放自訂。
- [前端樂觀標記與後端權威結果短暫不一致] → 後端快照覆蓋為準（FR-5.4）；以可接受延遲（NFR-1）降低感知落差。

## Migration Plan

全新能力，無既有行為需遷移。部署採單一 Node 實例承載 Express + Socket.IO；前端經 Vite 建置後由同源或 CDN 提供。回復策略：MVP 無資料持久化，重啟即回到乾淨狀態，無需資料遷移或回滾腳本。
