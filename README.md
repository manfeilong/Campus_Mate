# Campus Mate 校園揪伴 MVP Prototype (創業簡報商品模擬版)

本專案依據 [`CampusMate_App_Implementation_Architecture.md`](./CampusMate_App_Implementation_Architecture.md) 建立「可演示」的初期產品架構，目標是支援創業報告 Demo，而不是直接上架的正式系統。

## 1. 你現在拿到的是什麼

- 一個可啟動的 **Mock Backend API**（Node.js，runtime in-memory + SQLite snapshot 持久化）
- 一個可操作的 **Prototype Web UI**（模擬手機端流程 + Admin 後台）
- 完整涵蓋文件 MVP P0 的主流程：註冊驗證、發車、申請審核、聊天室、完成評價、檢舉、後台查詢

## 2. 如何啟動

```bash
node server/index.js
```

啟動後開啟：

- App Demo: [http://localhost:8787](http://localhost:8787)
- Health Check: [http://localhost:8787/health](http://localhost:8787/health)

## 3. 目錄結構

```text
.
├─ app/
│  ├─ index.html        # Prototype UI
│  ├─ styles.css        # 視覺與版面
│  ├─ main.js           # 前端初始化入口
│  ├─ api.js            # API client / auth guard
│  ├─ state.js          # 全域狀態
│  ├─ utils/
│  │  ├─ dom.js
│  │  └─ logger.js
│  └─ views/
│     ├─ auth.js
│     ├─ profile.js
│     ├─ activities.js
│     ├─ chat.js
│     └─ admin.js
├─ server/
│  ├─ index.js          # API + 靜態檔案伺服器
│  └─ src/
│     ├─ db.js          # runtime 資料模型與 seed
│     ├─ config.js      # 環境設定
│     ├─ router.js      # 輕量路由器
│     ├─ utils.js       # 共用工具
│     ├─ validators.js  # request 驗證
│     ├─ rate-limit.js  # 記憶體限流
│     ├─ persistence/
│     │  ├─ sqlite-store.js
│     │  └─ migrations/
│     └─ modules/       # 各功能模組
│        ├─ auth.js
│        ├─ profile.js
│        ├─ avatar.js
│        ├─ activities.js
│        ├─ applications.js
│        ├─ chat.js
│        ├─ trust.js
│        ├─ reports.js
│        └─ admin.js
└─ docs/
   └─ demo-script.md    # 簡報示範腳本
```

## 4. 對應架構文件的 MVP P0 完成度

- [x] NCU 信箱 OTP 驗證（Demo 固定 OTP：`123456`）
- [x] 基本個人檔案更新
- [x] 虛擬形象選擇
- [x] 揪團活動建立
- [x] 活動列表與篩選（含推薦排序權重）
- [x] 申請加入活動
- [x] 發起者審核申請（接受/拒絕）
- [x] 配對成功後聊天室
- [x] 活動完成確認
- [x] 基礎評價與信譽分事件
- [x] 檢舉與封鎖（MVP 版）
- [x] 管理後台資料查詢（Dashboard/Users/Reports/Activities）

## 5. Demo 帳號與資料

- 預設測試學生：`student.demo@g.ncu.edu.tw`
- 預設 Host：`host.demo@g.ncu.edu.tw`（可用 OTP 登入後建立/審核流程）
- Admin：前端按鈕 `Admin 快速登入`（走 `/auth/mock-login-admin`）

## 6. 目前是模擬版，哪些還是 Mock

- 資料庫：目前為「記憶體運行 + SQLite 快照持久化」（預設 `TEMP/CampusMate/campus-mate.sqlite`）
- OTP：固定 code，僅供 Demo（`ENABLE_DEBUG_OTP=true` 才會回傳 debugOtp）
- 聊天：HTTP 拉取，不是 WebSocket 即時推送
- 權限與資安：僅 MVP 等級，尚未做 production hardening
- 推播、訂閱、商家核銷：尚未串真實第三方服務

## 7. 本輪已加的內測前強化

- Demo 後門改為可控：
  - `ENABLE_DEMO_AUTH_TOOLS=true` 才啟用 `/auth/mock-login-admin` 與 `/auth/debug-user`
  - `ENABLE_DEBUG_OTP=true` 才在 OTP API 回傳 `debugOtp`
- CORS 改為 allowlist（`ALLOWED_ORIGINS`）
- request body 大小限制（預設 100KB，可用 `BODY_LIMIT_BYTES` 調整）
- OTP / chat / report 加入記憶體 rate limit
- 活動狀態轉移集中到 `activity-state.js`
- 完成與評價加入防重複刷分規則
- SQLite migration + 啟動載入 + 寫入後同步
- server modules 改為透過 repository 存取資料（不再直接操作 `db.*`）
- core entity（users/profiles/avatars/activities）已接上 repository write-through SQLite CRUD
- 前端主邏輯拆分為 `api/state/views/utils` 模組

可用環境變數（示例）：

```bash
NODE_ENV=production
ALLOWED_ORIGINS=http://localhost:8787,https://your-staging-domain.com
ENABLE_DEMO_AUTH_TOOLS=false
ENABLE_DEBUG_OTP=false
BODY_LIMIT_BYTES=102400
DB_FILE_PATH=C:\\Users\\USER\\AppData\\Local\\Temp\\CampusMate\\campus-mate.sqlite
```

## 8. 下一步（若要往可測試 Beta 前進）

1. 將 repository 的讀取路徑也切到 SQL-first（目前 core entity 已 write-through，仍有 in-memory 快取參與）。
2. 將 applications/participants/chat/trust/reports 也改成 SQL CRUD 實作。
3. 將聊天室改為 WebSocket / Socket.IO。
4. 導入 JWT + refresh token + rate limit + audit log。
5. 補上單元測試/E2E 與部署腳本。
