# Demo 隱藏資訊清單（不在 UI 顯示）

以下內容已從前端畫面移除，避免在對外 demo 時出現內部或開發導向資訊：

1. 頁首內部說明
- `目標：創業報告展示用 Prototype`
- `啟動：node server/index.js`
- `依據架構文件實作：註冊、發車、申請、審核、聊天、評價、檢舉、後台。`

2. 登入區敏感提示
- Token 顯示列（`token-label`）
- OTP 預設值 `123456`
- Email 預設帳號 `student.demo@g.ncu.edu.tw`

3. 開發者輸出區
- 底部系統日誌面板（`log-output`）

## 內部操作（僅團隊使用）

- 啟動專案：`npm run start` 或 `node server/index.js`
- 自動測試：`npm run smoke`
- demo 帳號流程：先呼叫 OTP，再驗證 OTP 登入

> 此檔案保留給團隊內部與彩排使用，不在產品 UI 對外展示。
