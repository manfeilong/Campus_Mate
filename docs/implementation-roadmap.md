# Campus Mate 校園揪伴 實作路線圖（Prototype -> Beta）

## A. 已完成（本次）

1. 建立前後端分層骨架（`app/` + `server/`）。
2. 將架構文件 9.x API 轉為可執行 mock endpoint。
3. 完成 MVP P0 可展示主流程。
4. 補齊簡報可用 demo 劇本。
5. 完成第一輪內測前 hardening：
   - Demo 後門改為 env 開關
   - CORS allowlist / body size limit / rate limit
   - 活動狀態機集中
   - 信譽分防重複刷分
6. 加入 SQLite snapshot 持久化（migration + 啟動載入 + 寫入同步）。
7. 前端拆分為 `api/state/views/utils` 模組化結構。
8. server modules 導入 repository layer（去除模組內直接 `db.*` 操作）。
9. SQLite 新增正規化核心資料表（users/activities/...）並與 runtime state 同步。
10. core entity repository 寫入改為 write-through SQLite CRUD。

## B. 下一階段（2-4 週）

1. DB migration：
   - 將 in-memory 模型改為 PostgreSQL schema（對齊文件 8.x）。
2. 認證強化：
   - JWT/Refresh Token、OTP 真實寄送、請求頻率限制。
3. Realtime：
   - 聊天室改為 WebSocket + room presence。
4. 後台治理：
   - Report 處理流程加 audit log 與案件狀態機。

## C. Beta 階段（4-8 週）

1. 推播與通知中心（FCM + 站內通知）。
2. 推薦排序指標儀表（成團率、互動率、D7 留存）。
3. 進階篩選與活動收藏。
4. E2E 測試與 staging 部署管線。
