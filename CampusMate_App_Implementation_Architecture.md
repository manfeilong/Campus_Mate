# Campus Mate 校園揪伴 App 實作步驟與詳細架構

版本：v1.0  
日期：2026-05-25  
用途：創業計畫書 BP、期末簡報 PPT、MVP 開發規格、團隊分工文件

---

## 0. 文件摘要

「Campus Mate 校園揪伴」是一款以中央大學學生為核心族群的校園揪團 App，目標是解決學生在校園生活中「想做一件事，但剛好找不到人」的痛點。產品透過學生信箱認證、虛擬形象、快速發車、條件篩選、任務導向聊天室與信譽積分制度，打造低門檻、高安全、高效率的校內活動媒合平台。

本文件將產品從「想法」拆解成可實作的規格，包含：

1. 產品定位與 MVP 範圍
2. 使用者角色與使用流程
3. 功能模組與畫面架構
4. 系統架構、資料庫設計、API 規格
5. AI、推薦、資安、營運與商業化設計
6. 12 週 MVP 實作步驟與 12 個月產品路線圖
7. 測試、部署、監控、團隊分工與風險控管

---

## 1. 產品定位與核心價值

### 1.1 產品名稱

中文名稱：校園揪伴  
英文名稱：Campus Mate  
定位：中大學生專屬的校園揪團與活動媒合 App

### 1.2 Slogan

「別讓好想法，敗在找不到人。中大專屬，一鍵揪伴！」

### 1.3 核心痛點

目前學生找人一起參加活動時，常遇到以下問題：

| 痛點 | 現況 | Campus Mate 校園揪伴解法 |
|---|---|---|
| 資訊分散 | 活動訊息散落在 Dcard、LINE 群、FB 社團、IG 限動 | 建立統一的校園揪團大廳 |
| 社交門檻高 | 不好意思主動私訊陌生人 | 用活動需求作為破冰理由 |
| 找人效率低 | 問了一圈朋友都沒空或沒興趣 | 用時間、地點、標籤快速媒合 |
| 安全感不足 | 開放平台容易混入校外人士 | 僅限 NCU 信箱註冊 |
| 隱私焦慮 | 不想放真人照片或暴露太多個資 | 使用虛擬形象與有限個資展示 |
| 爽約風險 | 揪團後有人臨時消失 | 信譽積分與檢舉制度降低風險 |

### 1.4 核心價值主張

Campus Mate 校園揪伴的價值不是單純「交友」，而是「任務導向的輕社交」：

- 我不是為了聊天才打開 App，而是因為我想做一件事。
- 我不需要先有很強的人脈，才有機會找到同伴。
- 我可以保有隱私，仍然安全地和校內同學建立連結。
- 我可以從一次讀書、吃飯、運動、競賽開始，自然建立校園關係。

### 1.5 目標族群

初期鎖定中央大學校內學生，優先服務以下族群：

| 族群 | 需求 | 代表場景 |
|---|---|---|
| 大一新生 | 剛進校園，生活圈尚未穩定 | 找人吃飯、跑社團、打球 |
| 外籍生、交換生 | 想融入校園但語言與文化有門檻 | 找語伴、校園導覽、共食 |
| 轉學生 | 原有朋友圈較少 | 找讀書夥伴、課堂組員 |
| 內向學生 | 想參與活動但害怕主動破冰 | 用虛擬形象降低暴露壓力 |
| 技術/競賽型學生 | 需要跨系找特定技能隊友 | 黑客松、CTF、演算法競賽 |
| 運動健身族 | 需要臨時補位或互相保護 | 重訓護槓、羽球雙打、籃球缺人 |
| 美食外送族 | 想共食、湊單、湊免運 | 宵夜街、飲料團、餐廳共食 |

### 1.6 核心指標 KPI

MVP 上線後應持續追蹤：

| 指標 | 定義 | MVP 目標 |
|---|---|---|
| 註冊轉換率 | 完成信箱驗證的人數 / 進入註冊流程的人數 | 60% 以上 |
| DAU | 每日活躍使用者 | 第 3 個月 300 人 |
| WAU | 每週活躍使用者 | 第 3 個月 1,000 人 |
| 發車數 | 每日新增揪團活動數 | 第 3 個月每日 50 筆 |
| 申請加入數 | 使用者點擊申請加入的次數 | 第 3 個月每日 200 次 |
| 成團率 | 成功達到最低人數的活動 / 總活動 | 30% 以上 |
| 赴約完成率 | 完成活動的人數 / 成功配對人數 | 70% 以上 |
| 檢舉率 | 被檢舉活動或使用者數 / 活躍使用者數 | 低於 3% |
| 留存率 D7 | 註冊後第 7 天仍活躍比例 | 25% 以上 |
| 留存率 D30 | 註冊後第 30 天仍活躍比例 | 10% 以上 |

---

## 2. 產品階段與 MVP 範圍

### 2.1 三階段產品策略

| 階段 | 時間 | 目標 | 主要功能 | 成功標準 |
|---|---:|---|---|---|
| Alpha 內測 | 第 1-2 個月 | 驗證需求與基本流程 | 註冊、發車、找車、聊天室 | 50-100 位種子用戶、完成 30 次以上揪團 |
| Beta 校內擴散 | 第 3-6 個月 | 擴大全校使用 | 信譽積分、通知、檢舉、推薦排序 | WAU 1,000、成團率 30% |
| 商業化試營運 | 第 7-12 個月 | 驗證營收 | PRO、商家優惠、廣告、導流碼 | 10 家合作店家、付費轉換 2%-5% |

### 2.2 MVP 必做功能 P0

P0 是第一版沒有就無法成立的功能：

1. NCU 信箱註冊與 OTP 驗證
2. 基本個人檔案
3. 虛擬形象選擇
4. 揪團活動建立
5. 揪團活動列表與篩選
6. 申請加入活動
7. 發起者審核申請
8. 配對成功後聊天室
9. 活動完成確認
10. 基礎評價與信譽分
11. 檢舉與封鎖
12. 後台管理介面

### 2.3 MVP 可延後功能 P1

P1 是 Beta 版或使用者數增加後再做：

1. 推播通知
2. 進階篩選
3. 熱門標籤
4. 活動收藏
5. 活動推薦排序
6. 地圖模式
7. 好友系統
8. 聊天室圖片傳送
9. 多語系：中文、英文
10. PRO 會員基礎功能

### 2.4 進階功能 P2

P2 是產品有穩定使用量後再做：

1. AI 揪團文案生成
2. AI 標籤建議
3. 個人化推薦演算法
4. 商家後台
5. O2O 優惠核銷
6. 動態虛擬形象
7. 活動徽章與成就
8. 校園活動 API 串接
9. iPad 或平板最佳化
10. 社團與系學會官方帳號

---

## 3. 使用者角色與權限

### 3.1 角色定義

| 角色 | 說明 | 權限 |
|---|---|---|
| 訪客 Guest | 尚未註冊使用者 | 只能看登入/註冊頁 |
| 已驗證學生 Student | 完成 NCU 信箱驗證 | 發車、找車、申請、聊天、評價 |
| 活動發起者 Host | 建立活動的人 | 審核申請、管理成員、取消活動 |
| 活動參與者 Participant | 成功加入活動的人 | 查看聊天室、確認完成、評價 |
| PRO 使用者 Pro User | 訂閱付費會員 | 更多申請次數、置頂、進階外觀 |
| 商家 Partner | 合作店家 | 建立優惠、查看導流成效 |
| 管理員 Admin | 平台營運人員 | 審核檢舉、停權、查看數據 |

### 3.2 權限矩陣

| 功能 | Guest | Student | Host | Pro User | Partner | Admin |
|---|---:|---:|---:|---:|---:|---:|
| 註冊登入 | Y | Y | Y | Y | Y | Y |
| 瀏覽活動 | N | Y | Y | Y | N | Y |
| 建立活動 | N | Y | Y | Y | N | Y |
| 申請加入 | N | Y | Y | Y | N | Y |
| 審核申請 | N | N | Y | Y | N | Y |
| 聊天 | N | Y | Y | Y | N | Y |
| 檢舉 | N | Y | Y | Y | N | Y |
| 使用 PRO 外觀 | N | N | N | Y | N | Y |
| 建立商家優惠 | N | N | N | N | Y | Y |
| 處理檢舉 | N | N | N | N | N | Y |
| 停權帳號 | N | N | N | N | N | Y |

---

## 4. 使用者流程 User Flow

### 4.1 首次使用流程

```mermaid
flowchart TD
    A["開啟 App"] --> B["選擇註冊"]
    B --> C["輸入 @g.ncu.edu.tw 信箱"]
    C --> D["系統寄送 OTP"]
    D --> E["輸入驗證碼"]
    E --> F{"驗證成功？"}
    F -- 否 --> C
    F -- 是 --> G["設定暱稱、系級、興趣標籤"]
    G --> H["選擇虛擬形象"]
    H --> I["進入揪團大廳"]
```

### 4.2 發車流程

```mermaid
flowchart TD
    A["點擊發車"] --> B["選擇活動分類"]
    B --> C["填寫時間區間"]
    C --> D["選擇地點"]
    D --> E["設定人數與性別/年級限制（選填）"]
    E --> F["填寫活動描述"]
    F --> G["預覽揪團卡片"]
    G --> H{"確認發布？"}
    H -- 否 --> F
    H -- 是 --> I["活動上架"]
    I --> J["等待申請者"]
```

### 4.3 上車流程

```mermaid
flowchart TD
    A["進入揪團大廳"] --> B["篩選時間、地點、標籤"]
    B --> C["瀏覽揪團卡片"]
    C --> D["點擊活動詳情"]
    D --> E["送出加入申請"]
    E --> F["等待 Host 審核"]
    F --> G{"審核通過？"}
    G -- 否 --> H["收到未通過通知"]
    G -- 是 --> I["加入聊天室"]
    I --> J["活動開始前提醒"]
```

### 4.4 活動完成與評價流程

```mermaid
flowchart TD
    A["活動時間結束"] --> B["系統推送完成確認"]
    B --> C["使用者點擊已赴約/未赴約"]
    C --> D["互相評價"]
    D --> E{"是否有檢舉？"}
    E -- 否 --> F["調整信譽分"]
    E -- 是 --> G["送入管理員審核"]
    G --> H["審核後調整信譽分或處分"]
    F --> I["聊天室 24 小時後封存"]
    H --> I
```

---

## 5. 功能模組詳細設計

### 5.1 模組總覽

| 模組 | 目的 | MVP 必要性 |
|---|---|---|
| 認證系統 | 確認使用者是中大學生 | P0 |
| 個人檔案 | 建立基本身份與興趣 | P0 |
| 虛擬形象 | 保護隱私並增加個性化 | P0 |
| 揪團活動 | 發布與瀏覽活動 | P0 |
| 申請與審核 | 控制活動參與名單 | P0 |
| 聊天室 | 配對成功後溝通 | P0 |
| 信譽積分 | 降低放鳥與騷擾 | P0 |
| 檢舉封鎖 | 維護平台安全 | P0 |
| 通知系統 | 提醒審核、聊天與活動 | P1 |
| 推薦系統 | 提升媒合效率 | P1/P2 |
| PRO 訂閱 | C 端變現 | P2 |
| 商家優惠 | B 端變現 | P2 |
| 管理後台 | 營運與安全審核 | P0 |

### 5.2 認證系統

#### 功能需求

1. 僅允許 `@g.ncu.edu.tw` 信箱註冊。
2. 使用 OTP 驗證碼完成註冊。
3. OTP 有效時間建議為 10 分鐘。
4. 同一信箱每日最多寄送 5 次 OTP，避免濫用。
5. 使用 JWT 或 Session Token 保持登入狀態。
6. 可支援登出、刪除帳號、重寄驗證碼。

#### 主要畫面

- 登入頁
- 註冊頁
- OTP 驗證頁
- 建立個人檔案頁

#### 邏輯規則

| 規則 | 說明 |
|---|---|
| 信箱格式 | 必須符合 `*@g.ncu.edu.tw` |
| OTP 長度 | 6 位數字 |
| OTP 失敗限制 | 連續錯誤 5 次鎖定 15 分鐘 |
| Token 有效期 | Access Token 15-60 分鐘，Refresh Token 7-30 天 |
| 裝置限制 | MVP 可先不限制，多裝置同步登入 |

### 5.3 個人檔案

#### 欄位

| 欄位 | 必填 | 是否公開 | 說明 |
|---|---:|---:|---|
| 暱稱 | Y | Y | 不需真名 |
| 系級 | Y | Y | 例如資工二、企管一 |
| 學號 | N | N | 不建議公開，MVP 可不收 |
| 自我介紹 | N | Y | 限 120 字 |
| 興趣標籤 | Y | Y | 最少 3 個 |
| 虛擬形象 | Y | Y | 預設形象也可 |
| 信譽分 | Y | 部分公開 | 可顯示等級，不顯示精確分數 |
| PRO 狀態 | Y | N | 付費狀態 |

#### 隱私設計

MVP 不應要求使用者上傳真人照片，也不應公開學號、信箱、手機號碼。公開資訊應以「活動媒合足夠」為原則：

- 可公開：暱稱、系級、興趣、虛擬形象、信譽等級
- 不公開：信箱、登入紀錄、裝置資訊、檢舉紀錄、精確個資

### 5.4 虛擬形象系統

#### MVP 實作方式

MVP 不建議直接開發複雜 3D 編輯器，成本太高。建議採用「零件組合式 2D Avatar」：

| 元件 | 選項範例 |
|---|---|
| 臉型 | 圓臉、方臉、長臉 |
| 髮型 | 短髮、長髮、捲髮、帽子 |
| 表情 | 微笑、酷、害羞、專注 |
| 上衣 | 校園 T-shirt、運動服、帽 T |
| 配件 | 耳機、筆電、球拍、咖啡、書本 |
| 背景 | 圖書館、操場、宿舍、松果館 |

#### 技術做法

1. 前端用多層 SVG 或 PNG 疊圖。
2. 後端只存使用者選擇的零件 ID。
3. 客戶端根據零件 ID 組合出 Avatar。
4. PRO 外觀只需增加稀有零件與動態效果。

#### 資料範例

```json
{
  "avatar": {
    "face": "face_round_01",
    "hair": "hair_short_03",
    "eyes": "eyes_smile_02",
    "outfit": "outfit_hoodie_green",
    "accessory": "acc_laptop_code",
    "background": "bg_library"
  }
}
```

### 5.5 揪團活動系統

#### 活動分類

| 分類 | 標籤範例 |
|---|---|
| 學術進修 | 讀書會、考前衝刺、專題組員、語伴 |
| 運動健身 | 重訓、籃球、羽球、跑步、瑜伽 |
| 休閒娛樂 | 桌遊、電影、唱歌、打 Game |
| 餐飲宵夜 | 共食、外送湊單、飲料團、宵夜街 |
| 競賽活動 | 黑客松、CTF、演算法競賽、創業競賽 |
| 校園生活 | 校園導覽、社團體驗、二手交換 |

#### 發車必填欄位

| 欄位 | 說明 | 範例 |
|---|---|---|
| 活動標題 | 30 字內 | 今晚 19:00 重訓互相護槓 |
| 活動分類 | 單選 | 運動健身 |
| 活動標籤 | 多選 | 重訓、護槓、校內健身房 |
| 開始時間 | 日期時間 | 2026-05-25 19:00 |
| 結束時間 | 日期時間 | 2026-05-25 20:30 |
| 地點 | 校內或商圈地點 | 校內重訓室 |
| 人數需求 | 最少與最多人數 | 1 缺 1 |
| 描述 | 活動細節 | 徵一位有經驗的同學互相保護 |

#### 發車選填欄位

| 欄位 | 說明 |
|---|---|
| 參與條件 | 例如需會基本重訓動作 |
| 是否需要 Host 審核 | 預設需要 |
| 性別限制 | 預設不限，避免歧視性濫用 |
| 年級限制 | 預設不限 |
| 是否公開聊天室 | MVP 建議不公開 |
| 商家優惠 | P2 功能 |

#### 活動狀態

| 狀態 | 說明 |
|---|---|
| DRAFT | 草稿 |
| OPEN | 開放申請 |
| FULL | 人數已滿 |
| LOCKED | 活動即將開始，不再接受申請 |
| ONGOING | 活動進行中 |
| COMPLETED | 活動完成 |
| CANCELLED | 已取消 |
| REPORTED | 被檢舉，等待審核 |

### 5.6 申請與審核系統

#### 申請流程

1. 使用者點擊「申請加入」。
2. 系統檢查是否符合條件：
   - 帳號已驗證
   - 沒有被封鎖
   - 信譽分未低於門檻
   - 沒有時間衝突
   - 尚未達每日申請上限
3. 申請送出後 Host 收到通知。
4. Host 可接受或拒絕。
5. 接受後使用者加入聊天室。

#### 申請狀態

| 狀態 | 說明 |
|---|---|
| PENDING | 等待 Host 審核 |
| ACCEPTED | 已接受 |
| REJECTED | 已拒絕 |
| WITHDRAWN | 使用者自行撤回 |
| EXPIRED | 活動已開始或過期 |

### 5.7 聊天室

#### MVP 聊天功能

| 功能 | 是否做 | 說明 |
|---|---:|---|
| 文字訊息 | Y | 基本溝通 |
| 系統訊息 | Y | 某某加入、活動提醒 |
| 圖片傳送 | N | P1 再做，避免審核成本 |
| 已讀狀態 | N | MVP 可只做送達 |
| 訊息檢舉 | Y | 長按訊息檢舉 |
| 自動封存 | Y | 活動結束 24 小時後封存 |

#### 聊天室規則

1. 只有成功配對的使用者可進入聊天室。
2. 活動取消時聊天室改為唯讀。
3. 活動結束 24 小時後聊天室封存。
4. 若雙方互加好友，未來可延伸為私訊，但 MVP 不建議先做好友私訊。
5. 訊息應保留一段時間以處理檢舉，例如 90 天。

### 5.8 信譽積分

#### 設計原則

信譽分不是用來製造壓力，而是降低爽約與騷擾風險。建議前台不要顯示精確分數，而是顯示等級。

#### 分數規則範例

| 行為 | 分數變化 |
|---|---:|
| 完成活動且互相給讚 | +3 |
| 活動後準時確認完成 | +1 |
| 被多人確認爽約 | -10 |
| 被檢舉騷擾且成立 | -20 |
| 發布惡意或詐騙活動 | -30 |
| 連續取消活動 | -3 到 -10 |

#### 等級

| 等級 | 分數區間 | 權限 |
|---|---:|---|
| S | 120 以上 | 高信任，可優先曝光 |
| A | 100-119 | 正常 |
| B | 80-99 | 正常，但提醒維持信用 |
| C | 60-79 | 每日申請次數降低 |
| D | 低於 60 | 暫時限制發車或申請 |

#### 防濫用設計

1. 單一活動中，互評只能影響一次分數。
2. 新帳號之間互刷評價應設上限。
3. 檢舉扣分需經系統規則或人工審核。
4. 低分不應永久封鎖，應提供申訴機制。

### 5.9 檢舉與封鎖

#### 檢舉類型

| 類型 | 說明 |
|---|---|
| 爽約 | 配對後未出現 |
| 騷擾 | 不當言語、持續私訊 |
| 詐騙 | 假活動、金錢詐騙 |
| 冒充 | 冒用身份 |
| 危險行為 | 活動內容有安全風險 |
| 廣告洗版 | 非合作商家或垃圾訊息 |

#### 處理流程

```mermaid
flowchart TD
    A["使用者送出檢舉"] --> B["系統建立 Report"]
    B --> C{"是否高風險？"}
    C -- 是 --> D["暫時隱藏內容或限制帳號"]
    C -- 否 --> E["進入待審核佇列"]
    D --> E
    E --> F["管理員審核證據"]
    F --> G{"檢舉成立？"}
    G -- 否 --> H["關閉案件"]
    G -- 是 --> I["扣分、警告、停權或封鎖"]
```

---

## 6. UI/UX 架構

### 6.1 App 主要分頁

建議 MVP 使用底部 Tab Bar：

| Tab | 名稱 | 功能 |
|---|---|---|
| 1 | 大廳 | 瀏覽活動、篩選、推薦 |
| 2 | 發車 | 建立新揪團活動 |
| 3 | 聊天 | 查看已配對聊天室 |
| 4 | 我的 | 個人檔案、信譽、設定 |

### 6.2 畫面清單

#### 認證與 onboarding

1. Splash 頁
2. 登入頁
3. 註冊頁
4. OTP 驗證頁
5. 設定個人資料頁
6. 選擇虛擬形象頁
7. 興趣標籤選擇頁

#### 大廳

1. 活動卡片列表
2. 篩選器 Bottom Sheet
3. 活動詳情頁
4. 申請加入確認頁
5. 申請狀態頁

#### 發車

1. 選擇活動分類
2. 填寫時間與地點
3. 填寫人數與描述
4. 預覽揪團卡片
5. 發布成功頁

#### 聊天

1. 聊天室列表
2. 聊天室詳情
3. 活動資訊置頂區
4. 活動完成確認
5. 評價頁

#### 我的

1. 個人檔案頁
2. 編輯虛擬形象
3. 信譽等級頁
4. 我的活動
5. 申請紀錄
6. PRO 會員頁
7. 設定頁
8. 檢舉紀錄與申訴頁

#### 後台

1. 儀表板
2. 使用者列表
3. 活動列表
4. 檢舉案件
5. 商家合作
6. 系統公告
7. 數據分析

### 6.3 主要元件

| 元件 | 用途 |
|---|---|
| ActivityCard | 大廳活動卡片 |
| AvatarPreview | 顯示虛擬形象 |
| TagPill | 活動標籤 |
| FilterSheet | 條件篩選 |
| TimeRangePicker | 時間區間選擇 |
| LocationPicker | 地點選擇 |
| TrustBadge | 信譽等級 |
| ApplyButton | 申請加入 |
| ChatBubble | 聊天訊息 |
| ReportModal | 檢舉彈窗 |
| RatingSheet | 活動後評價 |

### 6.4 視覺設計方向

建議採用「乾淨、年輕、可信任」的視覺語言：

| 項目 | 建議 |
|---|---|
| 主色 | 中大識別色延伸，可使用深藍或綠色作為主色 |
| 輔色 | 黃色或亮綠用於 CTA 與活動感 |
| 字體 | 系統字體，iOS 使用 SF Pro，Android 使用 Roboto/Noto Sans TC |
| 圓角 | App 卡片可用 12-16px，按鈕 10-12px |
| 圖像 | Avatar、校園地點插圖、活動分類圖標 |
| 卡片資訊 | 時間、地點、人數、標籤應一眼可讀 |

### 6.5 活動卡片資訊層級

卡片上應優先呈現：

1. 活動標題
2. 時間
3. 地點
4. 目前人數 / 目標人數
5. 分類與標籤
6. Host 虛擬形象與信譽等級
7. CTA：申請加入

---

## 7. 技術架構總覽

### 7.1 推薦技術棧

若團隊希望快速完成 MVP，建議採用：

| 層級 | 建議技術 | 原因 |
|---|---|---|
| Mobile App | Flutter 或 React Native | 一套程式碼支援 iOS/Android |
| Web Admin | Next.js 或 React | 快速開發後台 |
| Backend API | Node.js NestJS 或 Python FastAPI | 結構清楚、適合 API 開發 |
| Database | PostgreSQL | 關聯資料清楚，適合活動與申請流程 |
| Cache / Queue | Redis | OTP、限流、聊天室狀態、任務佇列 |
| Realtime | WebSocket / Socket.IO | 聊天與即時通知 |
| Object Storage | S3 相容服務 | 儲存 Avatar、商家圖片 |
| Push | Firebase Cloud Messaging | Android/iOS 推播整合 |
| Email | SendGrid / Mailgun / SMTP | OTP 寄送 |
| Analytics | PostHog / Firebase Analytics | 追蹤轉換與留存 |
| Deployment | Docker + Cloud VM 或 Render/Fly.io | MVP 部署簡單 |

### 7.2 MVP 最小可行架構

```mermaid
flowchart LR
    A["Flutter / React Native App"] --> B["API Gateway / Backend"]
    C["Admin Web"] --> B
    B --> D["PostgreSQL"]
    B --> E["Redis"]
    B --> F["Email Service"]
    B --> G["Object Storage"]
    B --> H["Push Notification"]
    B --> I["WebSocket Server"]
    I --> A
```

### 7.3 後端服務模組

| Service | 負責功能 |
|---|---|
| AuthService | 註冊、登入、OTP、Token |
| UserService | 個人資料、興趣、封鎖 |
| AvatarService | 虛擬形象零件、外觀解鎖 |
| ActivityService | 發車、活動列表、活動狀態 |
| ApplicationService | 申請加入、審核、撤回 |
| ChatService | 聊天室、訊息、封存 |
| TrustService | 信譽分、評價、懲罰 |
| ReportService | 檢舉、審核、處分 |
| NotificationService | 推播、站內通知、Email |
| RecommendationService | 活動排序、熱門活動 |
| SubscriptionService | PRO 會員、付款狀態 |
| PartnerService | 商家、優惠、核銷 |
| AdminService | 管理後台、營運數據 |

### 7.4 前端 App 架構

建議採用 Feature-based 架構：

```text
app/
  core/
    config/
    theme/
    router/
    network/
    storage/
    errors/
  features/
    auth/
      screens/
      components/
      services/
      models/
    profile/
    avatar/
    activities/
    applications/
    chat/
    trust/
    notifications/
    subscription/
  shared/
    components/
    hooks/
    utils/
    constants/
```

### 7.5 後端專案架構

```text
server/
  src/
    main.ts
    app.module.ts
    common/
      guards/
      decorators/
      filters/
      interceptors/
      validators/
    modules/
      auth/
      users/
      avatars/
      activities/
      applications/
      chats/
      reports/
      trust/
      notifications/
      subscriptions/
      partners/
      admin/
    database/
      migrations/
      seeds/
    jobs/
      archive-chats.job.ts
      expire-activities.job.ts
      send-reminders.job.ts
    websocket/
    config/
  test/
  docker-compose.yml
```

---

## 8. 資料庫設計

### 8.1 ERD 概念

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : has
    USERS ||--|| USER_AVATARS : has
    USERS ||--o{ ACTIVITIES : hosts
    USERS ||--o{ ACTIVITY_APPLICATIONS : applies
    ACTIVITIES ||--o{ ACTIVITY_APPLICATIONS : receives
    ACTIVITIES ||--o{ ACTIVITY_PARTICIPANTS : includes
    USERS ||--o{ ACTIVITY_PARTICIPANTS : joins
    ACTIVITIES ||--o{ CHAT_ROOMS : owns
    CHAT_ROOMS ||--o{ CHAT_MESSAGES : contains
    USERS ||--o{ CHAT_MESSAGES : sends
    USERS ||--o{ TRUST_EVENTS : receives
    USERS ||--o{ REPORTS : reports
    USERS ||--o{ REPORTS : reported
    PARTNERS ||--o{ PARTNER_OFFERS : owns
    ACTIVITIES ||--o{ OFFER_REDEMPTIONS : redeems
```

### 8.2 users

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 使用者 ID |
| email | varchar unique | NCU 信箱 |
| password_hash | varchar nullable | 若採密碼登入 |
| auth_provider | varchar | email、google 等 |
| email_verified_at | timestamp nullable | 信箱驗證時間 |
| status | enum | ACTIVE、SUSPENDED、DELETED |
| role | enum | STUDENT、ADMIN、PARTNER |
| trust_score | integer | 信譽分，預設 100 |
| created_at | timestamp | 建立時間 |
| updated_at | timestamp | 更新時間 |

### 8.3 user_profiles

| 欄位 | 型別 | 說明 |
|---|---|---|
| user_id | UUID PK/FK | 使用者 ID |
| nickname | varchar | 暱稱 |
| department | varchar | 系所 |
| grade | varchar | 年級 |
| bio | text | 自我介紹 |
| language | varchar | 語言偏好 |
| interests | jsonb | 興趣標籤 |
| visibility | jsonb | 隱私設定 |
| created_at | timestamp | 建立時間 |
| updated_at | timestamp | 更新時間 |

### 8.4 user_avatars

| 欄位 | 型別 | 說明 |
|---|---|---|
| user_id | UUID PK/FK | 使用者 ID |
| face_id | varchar | 臉型 |
| hair_id | varchar | 髮型 |
| eyes_id | varchar | 眼睛 |
| outfit_id | varchar | 服裝 |
| accessory_id | varchar | 配件 |
| background_id | varchar | 背景 |
| updated_at | timestamp | 更新時間 |

### 8.5 activities

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 活動 ID |
| host_user_id | UUID FK | 發起者 |
| title | varchar | 標題 |
| description | text | 描述 |
| category | varchar | 分類 |
| tags | jsonb | 標籤 |
| location_name | varchar | 地點名稱 |
| location_lat | decimal nullable | 緯度 |
| location_lng | decimal nullable | 經度 |
| start_at | timestamp | 開始時間 |
| end_at | timestamp | 結束時間 |
| min_people | integer | 最低成團人數 |
| max_people | integer | 最高人數 |
| current_people | integer | 目前已加入人數 |
| status | enum | OPEN、FULL、ONGOING、COMPLETED、CANCELLED |
| require_approval | boolean | 是否需審核 |
| visibility | enum | PUBLIC、LINK_ONLY |
| created_at | timestamp | 建立時間 |
| updated_at | timestamp | 更新時間 |

### 8.6 activity_applications

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 申請 ID |
| activity_id | UUID FK | 活動 ID |
| applicant_user_id | UUID FK | 申請者 |
| message | text nullable | 申請留言 |
| status | enum | PENDING、ACCEPTED、REJECTED、WITHDRAWN、EXPIRED |
| reviewed_by | UUID nullable | 審核者 |
| reviewed_at | timestamp nullable | 審核時間 |
| created_at | timestamp | 建立時間 |

### 8.7 activity_participants

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 參與紀錄 ID |
| activity_id | UUID FK | 活動 ID |
| user_id | UUID FK | 使用者 ID |
| role | enum | HOST、PARTICIPANT |
| status | enum | JOINED、LEFT、NO_SHOW、COMPLETED |
| joined_at | timestamp | 加入時間 |
| completed_at | timestamp nullable | 完成確認時間 |

### 8.8 chat_rooms

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 聊天室 ID |
| activity_id | UUID FK | 活動 ID |
| status | enum | ACTIVE、ARCHIVED、LOCKED |
| archived_at | timestamp nullable | 封存時間 |
| created_at | timestamp | 建立時間 |

### 8.9 chat_messages

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 訊息 ID |
| room_id | UUID FK | 聊天室 ID |
| sender_user_id | UUID FK nullable | 發送者，系統訊息可為 null |
| type | enum | TEXT、SYSTEM |
| content | text | 訊息內容 |
| status | enum | SENT、DELETED、REPORTED |
| created_at | timestamp | 建立時間 |

### 8.10 trust_events

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 信譽事件 ID |
| user_id | UUID FK | 被影響的使用者 |
| activity_id | UUID nullable | 關聯活動 |
| delta | integer | 分數變化 |
| reason | varchar | 原因 |
| created_by | UUID nullable | 建立者 |
| created_at | timestamp | 建立時間 |

### 8.11 reports

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 檢舉 ID |
| reporter_user_id | UUID FK | 檢舉者 |
| reported_user_id | UUID nullable | 被檢舉者 |
| activity_id | UUID nullable | 關聯活動 |
| message_id | UUID nullable | 關聯訊息 |
| type | varchar | 檢舉類型 |
| description | text | 說明 |
| evidence_urls | jsonb | 證據 |
| status | enum | PENDING、ACCEPTED、REJECTED |
| admin_note | text nullable | 管理員備註 |
| resolved_by | UUID nullable | 處理人 |
| resolved_at | timestamp nullable | 處理時間 |
| created_at | timestamp | 建立時間 |

### 8.12 partners

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 商家 ID |
| name | varchar | 商家名稱 |
| category | varchar | 類型 |
| address | varchar | 地址 |
| contact_name | varchar | 聯絡人 |
| contact_phone | varchar | 聯絡電話 |
| status | enum | PENDING、ACTIVE、PAUSED |
| created_at | timestamp | 建立時間 |

### 8.13 partner_offers

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 優惠 ID |
| partner_id | UUID FK | 商家 ID |
| title | varchar | 優惠標題 |
| description | text | 優惠內容 |
| min_group_size | integer | 最少人數 |
| starts_at | timestamp | 開始時間 |
| ends_at | timestamp | 結束時間 |
| status | enum | ACTIVE、PAUSED、EXPIRED |

### 8.14 offer_redemptions

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 核銷 ID |
| offer_id | UUID FK | 優惠 ID |
| activity_id | UUID FK | 活動 ID |
| redeemed_by | UUID FK | 核銷使用者 |
| group_size | integer | 人數 |
| redeemed_at | timestamp | 核銷時間 |

---

## 9. API 規格草案

### 9.1 Auth API

#### POST /auth/request-otp

用途：寄送 OTP 至 NCU 信箱。

Request:

```json
{
  "email": "student@g.ncu.edu.tw"
}
```

Response:

```json
{
  "success": true,
  "message": "OTP sent"
}
```

#### POST /auth/verify-otp

用途：驗證 OTP 並登入。

Request:

```json
{
  "email": "student@g.ncu.edu.tw",
  "otp": "123456"
}
```

Response:

```json
{
  "accessToken": "jwt_access_token",
  "refreshToken": "jwt_refresh_token",
  "user": {
    "id": "uuid",
    "email": "student@g.ncu.edu.tw",
    "profileCompleted": false
  }
}
```

### 9.2 Profile API

#### GET /me

用途：取得目前使用者資料。

#### PATCH /me/profile

用途：更新個人資料。

Request:

```json
{
  "nickname": "小中大",
  "department": "資訊工程學系",
  "grade": "大二",
  "bio": "喜歡重訓、CTF、宵夜。",
  "interests": ["重訓", "CTF", "宵夜"]
}
```

### 9.3 Avatar API

#### GET /avatars/assets

用途：取得可用 Avatar 零件。

#### PUT /me/avatar

用途：更新使用者 Avatar。

Request:

```json
{
  "faceId": "face_round_01",
  "hairId": "hair_short_03",
  "eyesId": "eyes_smile_02",
  "outfitId": "outfit_hoodie_green",
  "accessoryId": "acc_laptop_code",
  "backgroundId": "bg_library"
}
```

### 9.4 Activity API

#### GET /activities

用途：取得活動列表。

Query:

```text
category=food
tags=宵夜,飲料
startAfter=2026-05-25T18:00:00Z
location=後門商圈
sort=recommended
page=1
limit=20
```

Response:

```json
{
  "items": [
    {
      "id": "uuid",
      "title": "迷客夏湊單差 100 免運",
      "category": "food",
      "tags": ["飲料", "外送", "湊單"],
      "locationName": "女十四舍",
      "startAt": "2026-05-25T20:00:00Z",
      "endAt": "2026-05-25T20:30:00Z",
      "currentPeople": 2,
      "maxPeople": 4,
      "host": {
        "nickname": "奶茶控",
        "trustLevel": "A",
        "avatar": {}
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasMore": true
  }
}
```

#### POST /activities

用途：建立活動。

Request:

```json
{
  "title": "19:00 重訓室徵護槓補手",
  "description": "想練胸推，徵一位有經驗的同學互相幫忙。",
  "category": "fitness",
  "tags": ["重訓", "護槓"],
  "locationName": "校內重訓室",
  "startAt": "2026-05-25T19:00:00+08:00",
  "endAt": "2026-05-25T20:30:00+08:00",
  "minPeople": 2,
  "maxPeople": 2,
  "requireApproval": true
}
```

#### GET /activities/{activityId}

用途：取得活動詳情。

#### PATCH /activities/{activityId}

用途：修改活動，僅 Host 或 Admin 可操作。

#### POST /activities/{activityId}/cancel

用途：取消活動。

### 9.5 Application API

#### POST /activities/{activityId}/applications

用途：申請加入活動。

Request:

```json
{
  "message": "我 19:00 也會去重訓，可以互相護槓。"
}
```

#### GET /activities/{activityId}/applications

用途：Host 查看申請列表。

#### POST /applications/{applicationId}/accept

用途：接受申請。

#### POST /applications/{applicationId}/reject

用途：拒絕申請。

### 9.6 Chat API

#### GET /chat/rooms

用途：取得聊天室列表。

#### GET /chat/rooms/{roomId}/messages

用途：取得聊天室訊息。

#### WebSocket: chat.message.send

用途：傳送即時訊息。

Payload:

```json
{
  "roomId": "uuid",
  "content": "我到了，在門口。"
}
```

### 9.7 Rating API

#### POST /activities/{activityId}/complete

用途：確認活動完成。

Request:

```json
{
  "attended": true,
  "ratings": [
    {
      "userId": "uuid",
      "positive": true,
      "note": "準時且友善"
    }
  ]
}
```

### 9.8 Report API

#### POST /reports

用途：檢舉使用者、活動或訊息。

Request:

```json
{
  "reportedUserId": "uuid",
  "activityId": "uuid",
  "messageId": null,
  "type": "NO_SHOW",
  "description": "對方接受後完全沒有出現，也沒有回訊息。"
}
```

### 9.9 Admin API

| API | 用途 |
|---|---|
| GET /admin/dashboard | 儀表板數據 |
| GET /admin/users | 使用者列表 |
| PATCH /admin/users/{id}/status | 停權或恢復 |
| GET /admin/reports | 檢舉列表 |
| POST /admin/reports/{id}/resolve | 處理檢舉 |
| GET /admin/activities | 活動列表 |
| PATCH /admin/activities/{id}/hide | 隱藏活動 |

---

## 10. 推薦與排序邏輯

### 10.1 MVP 排序規則

MVP 不必立刻導入複雜 AI，可先使用規則式排序：

```text
score =
  時間接近程度分數 * 0.35 +
  地點相關分數 * 0.25 +
  興趣標籤匹配分數 * 0.25 +
  Host 信譽分數 * 0.10 +
  活動熱度分數 * 0.05
```

### 10.2 分數設計

| 因素 | 計分方式 |
|---|---|
| 時間 | 越接近目前時間但尚未開始，分數越高 |
| 地點 | 使用者常活動地點或手動選擇地點越近，分數越高 |
| 標籤 | 使用者興趣與活動標籤重疊越多，分數越高 |
| 信譽 | Host 等級越高，分數越高 |
| 熱度 | 收藏、點擊、申請數高但未滿團，分數越高 |

### 10.3 進階推薦 P2

未來可導入：

1. Collaborative Filtering：根據相似使用者參與活動推薦。
2. Content-based Recommendation：根據標籤、地點、時間推薦。
3. Learning to Rank：根據點擊、申請、完成活動等行為訓練排序模型。
4. Cold Start Strategy：新使用者先依興趣標籤與熱門活動推薦。

---

## 11. AI 賦能設計

### 11.1 AI 文案生成

#### 使用場景

使用者想發車，但不知道怎麼寫描述。例如輸入：

```text
重訓、今晚 7 點、需要護槓、校內重訓室
```

AI 生成：

```text
今晚 19:00 在校內重訓室徵一位護槓夥伴！主要想練胸推，希望找有基本重訓經驗的同學互相幫忙，安全第一，也可以順便交流訓練菜單。
```

#### API 草案

POST /ai/activity-copy

Request:

```json
{
  "keywords": ["重訓", "護槓", "19:00", "校內重訓室"],
  "tone": "friendly",
  "maxLength": 120
}
```

Response:

```json
{
  "title": "19:00 重訓室徵護槓夥伴",
  "description": "今晚 19:00 在校內重訓室徵一位護槓夥伴..."
}
```

#### 安全限制

1. 禁止生成歧視、騷擾、危險或違法活動文案。
2. 使用者仍須確認後才能發布。
3. AI 生成文案需標記為輔助，不應取代使用者責任。
4. 對輸入和輸出都進行內容審核。

### 11.2 AI 標籤建議

當使用者輸入活動描述後，自動建議標籤：

| 描述內容 | 建議標籤 |
|---|---|
| 想找人一起去後門吃酸菜魚 | 吃飯、宵夜、後門、共食 |
| CTF 缺一位會 web 的隊友 | CTF、資安、競賽、Web |
| 期中考前想找人 K 中刷題 | 讀書、考試、K 中、刷題 |

### 11.3 AI 審核輔助

AI 可以輔助管理員初步判斷：

1. 活動是否有危險內容。
2. 聊天訊息是否包含騷擾。
3. 檢舉案件是否高風險。
4. 廣告洗版或詐騙行為。

注意：涉及停權、封鎖、扣分的最終決策，建議保留人工審核，避免誤判。

---

## 12. 資安與隱私設計

### 12.1 主要威脅模型

| 風險 | 說明 | 防護 |
|---|---|---|
| 假學生註冊 | 校外人士混入 | NCU 信箱驗證 |
| OTP 暴力破解 | 嘗試大量驗證碼 | 限流、錯誤次數鎖定 |
| SQL Injection | 惡意輸入攻擊資料庫 | ORM、參數化查詢 |
| XSS | 聊天或描述插入腳本 | 前後端輸入清理與輸出 escape |
| CSRF | Web 後台偽造請求 | CSRF token、SameSite Cookie |
| IDOR | 修改他人活動或檢舉 | 嚴格檢查 resource ownership |
| 資料外洩 | 個資或聊天紀錄被讀取 | 權限控管、加密、最小化收集 |
| 濫用檢舉 | 惡意檢舉他人 | 檢舉頻率限制、人工審核 |
| 爽約與騷擾 | 線下安全問題 | 信譽分、封鎖、檢舉、活動紀錄 |

### 12.2 安全實作清單

#### 後端

1. 所有 API 都需要驗證 JWT，公開 API 除外。
2. 使用 RBAC 或 Policy-based Authorization。
3. ORM 查詢不可拼接 SQL 字串。
4. 所有輸入使用 schema validation。
5. 限制 request body 大小。
6. 對 OTP、登入、申請、聊天發送設 rate limit。
7. 錯誤訊息不可洩漏資料庫結構。
8. 管理員操作需記錄 audit log。
9. 敏感設定放在環境變數。
10. 定期備份資料庫。

#### 前端

1. Token 儲存在安全儲存區。
2. 不在 log 中印出 token 或個資。
3. 聊天內容與活動描述顯示時做 escape。
4. 重要操作需二次確認。
5. 檢舉與封鎖入口要容易找到。

#### 隱私

1. 不公開信箱與學號。
2. 不強迫上傳真人照片。
3. 使用者可刪除帳號。
4. 使用者可下載自己的資料。
5. 聊天紀錄保留期限要明確。
6. 商家只能看到優惠成效，不應看到個人聊天或完整個資。

---

## 13. 通知系統

### 13.1 通知類型

| 類型 | 觸發時機 | 通道 |
|---|---|---|
| OTP | 註冊或登入 | Email |
| 申請通知 | 有人申請加入你的活動 | Push、站內 |
| 申請結果 | Host 接受或拒絕申請 | Push、站內 |
| 聊天訊息 | 聊天室有新訊息 | Push、站內 |
| 活動提醒 | 活動開始前 30 分鐘 | Push |
| 完成確認 | 活動結束後 | Push、站內 |
| 檢舉結果 | 管理員處理完成 | 站內 |
| PRO 到期 | 會員即將到期 | Push、站內 |

### 13.2 通知資料表 notifications

| 欄位 | 型別 | 說明 |
|---|---|---|
| id | UUID PK | 通知 ID |
| user_id | UUID FK | 接收者 |
| type | varchar | 通知類型 |
| title | varchar | 標題 |
| body | text | 內容 |
| data | jsonb | 關聯資料 |
| read_at | timestamp nullable | 已讀時間 |
| created_at | timestamp | 建立時間 |

---

## 14. 商業模式實作

### 14.1 PRO 會員

#### 功能設計

| 功能 | Free | PRO |
|---|---:|---:|
| 瀏覽活動 | 無限制 | 無限制 |
| 每日申請加入 | 5 次 | 無限制或 30 次 |
| 發車 | 每日 3 次 | 每日 10 次 |
| 置頂廣播 | 無 | 每月 3 次 |
| Avatar 基礎外觀 | Y | Y |
| Avatar 高階外觀 | N | Y |
| AI 文案生成 | 每日 3 次 | 每日 30 次 |

#### 訂價建議

| 方案 | 價格 | 適合族群 |
|---|---:|---|
| 月訂閱 | 50-90 元/月 | 活躍使用者 |
| 學期方案 | 199-299 元/學期 | 高留存學生 |
| 活動加購 | 10-30 元/次置頂 | 偶爾發車者 |

### 14.2 商家合作

#### 商家價值

1. 精準觸及中央大學學生。
2. 帶來多人同行的團體客。
3. 可在期中、期末、社團季推出限時活動。
4. 可追蹤導流與核銷成效。

#### 合作模式

| 模式 | 收費方式 |
|---|---|
| 廣告曝光 | 每週固定上架費 |
| 優惠上架 | 月費 |
| 導客抽成 | 每筆核銷抽固定金額或比例 |
| 校園活動贊助 | 專案報價 |

### 14.3 O2O 優惠流程

```mermaid
flowchart TD
    A["商家建立優惠"] --> B["使用者建立揪團活動"]
    B --> C["活動選擇合作優惠"]
    C --> D["揪團達最低人數"]
    D --> E["到店出示核銷 QR Code"]
    E --> F["店家掃碼或輸入核銷碼"]
    F --> G["平台記錄導流成功"]
    G --> H["月底與商家結算"]
```

---

## 15. 後台管理設計

### 15.1 管理後台首頁

應包含：

1. 今日 DAU
2. 今日新增註冊
3. 今日發車數
4. 今日成團數
5. 待審核檢舉
6. 高風險使用者
7. 熱門活動分類
8. 商家優惠核銷數

### 15.2 管理員功能

| 功能 | 說明 |
|---|---|
| 使用者搜尋 | 用信箱、暱稱、系級查詢 |
| 帳號狀態管理 | ACTIVE、SUSPENDED、DELETED |
| 活動審核 | 隱藏違規活動 |
| 檢舉處理 | 接受、拒絕、備註 |
| 信譽分調整 | 人工加扣分 |
| 系統公告 | 發布平台公告 |
| 商家管理 | 審核合作店家 |
| 數據匯出 | 匯出匿名化營運數據 |

### 15.3 Audit Log

所有管理員操作需記錄：

| 欄位 | 說明 |
|---|---|
| admin_user_id | 操作者 |
| action | 操作類型 |
| target_type | 操作對象類型 |
| target_id | 操作對象 ID |
| before | 操作前資料 |
| after | 操作後資料 |
| ip_address | IP |
| created_at | 操作時間 |

---

## 16. MVP 開發里程碑：12 週實作計畫

### 第 0 週：前置準備

目標：確定團隊、工具、範圍。

任務：

1. 決定技術棧。
2. 建立 GitHub repository。
3. 設定 issue template、branch 規範、commit 規範。
4. 建立 Figma wireframe。
5. 完成資料庫 ERD。
6. 建立 API contract 草案。
7. 決定 MVP 不做清單。

產出：

- Product Requirement Document
- ERD
- Wireframe
- API Spec
- Sprint Backlog

### 第 1-2 週：基礎架構與認證

目標：完成可登入的 App 骨架。

前端：

1. 建立 App 專案。
2. 建立路由架構。
3. 完成主題樣式。
4. 建立登入、註冊、OTP 頁。
5. 建立 Token 儲存與 API client。

後端：

1. 建立後端專案。
2. 建立 PostgreSQL schema。
3. 建立 users table。
4. 實作 OTP 寄送與驗證。
5. 實作 JWT 登入。
6. 加入 rate limit。

驗收：

- 使用者可以輸入 NCU 信箱。
- 可以收到 OTP。
- OTP 成功後可以登入。
- 非 NCU 信箱被拒絕。

### 第 3 週：個人檔案與 Avatar

目標：完成 onboarding。

前端：

1. 個人資料頁。
2. 興趣標籤選擇。
3. Avatar 選擇器。
4. 我的頁面。

後端：

1. user_profiles API。
2. user_avatars API。
3. Avatar asset seed data。

驗收：

- 使用者第一次登入會被導向建立檔案。
- 完成檔案後進入大廳。
- 可修改暱稱、系級、興趣與 Avatar。

### 第 4-5 週：活動發車與大廳

目標：完成核心活動發布與瀏覽。

前端：

1. 大廳活動列表。
2. 活動卡片元件。
3. 發車表單。
4. 活動詳情頁。
5. 篩選器。

後端：

1. activities table。
2. 建立活動 API。
3. 活動列表 API。
4. 活動詳情 API。
5. 活動狀態排程：過期、即將開始、完成。

驗收：

- 使用者可以建立活動。
- 大廳可以看到活動。
- 可以依分類、時間、地點篩選。
- 活動過期後不再顯示為可申請。

### 第 6 週：申請與審核

目標：完成上車流程。

前端：

1. 申請加入按鈕。
2. 申請留言。
3. Host 申請列表。
4. 接受/拒絕操作。
5. 申請紀錄頁。

後端：

1. activity_applications table。
2. activity_participants table。
3. 申請 API。
4. 審核 API。
5. 人數上限檢查。
6. 每日申請上限檢查。

驗收：

- 使用者可申請加入活動。
- Host 可接受或拒絕。
- 接受後活動人數增加。
- 滿團後狀態變為 FULL。

### 第 7-8 週：聊天室

目標：完成配對後溝通。

前端：

1. 聊天室列表。
2. 聊天室頁面。
3. 訊息 bubble。
4. 活動資訊置頂。

後端：

1. chat_rooms table。
2. chat_messages table。
3. WebSocket 連線。
4. 訊息發送與接收。
5. 聊天室權限檢查。
6. 活動結束後封存排程。

驗收：

- 只有活動參與者可進入聊天室。
- 訊息可即時發送。
- 活動結束 24 小時後聊天室封存。

### 第 9 週：評價、信譽分、檢舉

目標：完成平台信任機制。

前端：

1. 活動完成確認頁。
2. 評價頁。
3. 檢舉彈窗。
4. 信譽等級顯示。

後端：

1. trust_events table。
2. reports table。
3. 完成活動 API。
4. 評價 API。
5. 檢舉 API。
6. 信譽分計算。

驗收：

- 活動完成後可互評。
- 信譽分會根據規則調整。
- 可檢舉使用者或訊息。

### 第 10 週：管理後台

目標：營運人員能處理安全與資料。

前端：

1. Admin 登入。
2. Dashboard。
3. 使用者列表。
4. 活動列表。
5. 檢舉列表。

後端：

1. Admin RBAC。
2. 檢舉處理 API。
3. 停權 API。
4. Audit log。

驗收：

- 管理員可查看檢舉。
- 可停權使用者。
- 可隱藏活動。
- 管理操作有紀錄。

### 第 11 週：測試、修正、效能優化

目標：準備封閉測試。

任務：

1. 補單元測試。
2. 補 API integration test。
3. 前端 E2E 測試核心流程。
4. 修 UI bug。
5. 測試不同手機尺寸。
6. 檢查 API 錯誤處理。
7. 壓力測試活動列表與聊天。

驗收：

- 註冊到完成活動的完整流程可跑通。
- 主要 API 有測試。
- 沒有明顯 UI 破版。

### 第 12 週：內測上線

目標：給 50-100 位種子用戶測試。

任務：

1. 部署 production 環境。
2. 設定監控與錯誤追蹤。
3. 建立 feedback form。
4. 邀請創意與創業課程同學。
5. 建立客服與問題回報流程。
6. 每週彙整回饋。

驗收：

- 第一批種子用戶可正常註冊。
- 至少完成 30 次真實揪團。
- 收集 50 份以上 UI/UX 回饋。

---

## 17. 12 個月產品路線圖

| 月份 | 目標 | 重點任務 |
|---:|---|---|
| 1 | 原型與內測 | 完成核心流程、種子用戶 |
| 2 | 修正體驗 | 優化發車、篩選、聊天 |
| 3 | 校內 Beta | Dcard、IG、FB 宣傳，擴大註冊 |
| 4 | 信任強化 | 信譽分、檢舉、管理後台優化 |
| 5 | 推薦優化 | 熱門活動、個人化排序 |
| 6 | 留存提升 | 成就、徽章、任務活動 |
| 7 | PRO 試營運 | Avatar 外觀、置頂功能 |
| 8 | 商家試點 | 5 家後門/宵夜街商家合作 |
| 9 | O2O 優惠 | QR code 核銷、導流報表 |
| 10 | AI 功能 | 文案生成、標籤建議 |
| 11 | 多校評估 | 是否擴張至清大、陽明交大等 |
| 12 | 商業化整理 | 營收數據、投資簡報、擴張策略 |

---

## 18. 測試策略

### 18.1 測試類型

| 類型 | 測什麼 |
|---|---|
| Unit Test | 信譽分計算、OTP 驗證、活動狀態 |
| Integration Test | Auth API、Activity API、Application API |
| E2E Test | 註冊、發車、申請、聊天、完成評價 |
| Security Test | SQL Injection、XSS、IDOR、限流 |
| Load Test | 大廳列表、聊天訊息、通知 |
| Usability Test | 新使用者是否能 3 分鐘內完成發車 |

### 18.2 核心 E2E 測試案例

1. 新使用者註冊並完成 Avatar。
2. 使用者 A 建立活動。
3. 使用者 B 申請加入活動。
4. 使用者 A 接受 B。
5. A 與 B 進入聊天室。
6. 活動結束後 A 與 B 互評。
7. 信譽分更新。
8. 聊天室封存。

### 18.3 安全測試案例

| 測試 | 預期 |
|---|---|
| 使用非 NCU 信箱註冊 | 被拒絕 |
| 暴力猜 OTP | 鎖定或限流 |
| 修改 API path 存取他人活動 | 403 |
| 非參與者讀取聊天室 | 403 |
| 活動描述輸入 script | 不執行，正常 escape |
| 重複申請同一活動 | 被拒絕 |
| 活動滿團後再申請 | 被拒絕 |

---

## 19. 部署與維運

### 19.1 環境

| 環境 | 用途 |
|---|---|
| local | 開發者本機 |
| staging | 測試與 Demo |
| production | 真實使用者 |

### 19.2 CI/CD 流程

```mermaid
flowchart LR
    A["Push to GitHub"] --> B["Lint"]
    B --> C["Unit Test"]
    C --> D["Build"]
    D --> E{"Branch?"}
    E -- develop --> F["Deploy Staging"]
    E -- main --> G["Deploy Production"]
```

### 19.3 監控項目

| 項目 | 工具或方式 |
|---|---|
| API 錯誤率 | Sentry、Logtail |
| App crash | Firebase Crashlytics |
| API latency | APM 或 Cloud metrics |
| Database CPU | Cloud dashboard |
| WebSocket 連線數 | Server metrics |
| OTP 寄送失敗 | Email provider logs |
| 使用者行為 | Analytics |

### 19.4 備份策略

1. PostgreSQL 每日自動備份。
2. 重要資料保留至少 30 天。
3. 上線前測試還原流程。
4. 備份資料需加密。

---

## 20. 團隊分工建議

### 20.1 最小團隊

| 角色 | 人數 | 工作 |
|---|---:|---|
| Product Manager | 1 | 需求、BP、路線圖、使用者訪談 |
| UI/UX Designer | 1 | Wireframe、設計系統、原型 |
| Frontend App Engineer | 1-2 | App 開發 |
| Backend Engineer | 1-2 | API、資料庫、Auth、Chat |
| QA / Security | 1 | 測試、資安檢查 |
| Growth / BD | 1 | 校內推廣、商家合作 |

### 20.2 若團隊人少的分工

| 成員 | 主要負責 |
|---|---|
| A | PM、BP、簡報、使用者訪談 |
| B | UI/UX、前端頁面 |
| C | 後端 API、資料庫 |
| D | 聊天、通知、部署 |
| E | 測試、行銷、商家訪談 |

---

## 21. BP 與簡報可用亮點

### 21.1 一句話介紹

Campus Mate 校園揪伴是中央大學學生專屬的任務導向揪團 App，用學生信箱認證、虛擬形象與信譽積分，讓學生可以安全、低壓力、高效率地找到一起讀書、吃飯、運動、競賽的夥伴。

### 21.2 投資人或評審會在意的問題

| 問題 | 回答方向 |
|---|---|
| 為什麼不用 Dcard 或 LINE？ | 那些是社群或聊天工具，不是專門為「活動媒合」設計；Campus Mate 校園揪伴有時間、地點、人數、信譽與完成確認。 |
| 如何確保安全？ | NCU 信箱驗證、虛擬形象、信譽分、檢舉審核、聊天室封存。 |
| 如何冷啟動？ | 先從創意與創業課程、生活圈、宿舍、系學會導入種子用戶。 |
| 如何變現？ | PRO 訂閱、置頂、Avatar 外觀、商家廣告、O2O 導流抽成。 |
| 如何擴張？ | 先在中大驗證，再複製到其他大學，每校建立自己的信任圈與在地商圈合作。 |

### 21.3 Demo 劇本

1. 使用者用 NCU 信箱註冊。
2. 選擇 Avatar 與興趣標籤。
3. 進入大廳看到「今晚重訓護槓」、「迷客夏湊單」、「CTF 缺 Web」。
4. 使用者申請加入 CTF 活動。
5. Host 接受申請。
6. 雙方進入聊天室。
7. 活動完成後互評，信譽分提升。
8. 展示商家優惠：4 人成團到店折扣。

---

## 22. 風險與應對

| 風險 | 影響 | 應對 |
|---|---|---|
| 冷啟動困難 | 沒有活動就沒人用 | 種子用戶、課程導入、官方活動、任務獎勵 |
| 爽約問題 | 使用者信任下降 | 信譽分、完成確認、檢舉、低分限制 |
| 騷擾與安全 | 品牌風險 | 隱私設計、封鎖、檢舉、管理後台 |
| 開發範圍過大 | MVP 延遲 | 嚴格分 P0/P1/P2，先不做複雜 AI 與 3D |
| 商家合作不順 | B 端營收延後 | 先以免費試點換案例，再收費 |
| 付費轉換低 | C 端收入不足 | PRO 先作為加值，不影響核心體驗 |
| 資料隱私疑慮 | 使用者不敢註冊 | 不公開信箱學號，不強迫真人照，清楚說明資料用途 |

---

## 23. 成本估算

### 23.1 MVP 每月基礎成本

| 項目 | 預估 |
|---|---:|
| Cloud VM / App hosting | 500-2,000 元 |
| PostgreSQL | 0-1,500 元 |
| Redis | 0-1,000 元 |
| Email OTP | 0-500 元 |
| Object Storage | 0-300 元 |
| Monitoring / Logging | 0-1,000 元 |
| Domain | 約 300-1,000 元/年 |

MVP 初期可控制在每月 1,000-5,000 元內，視使用者量與雲端選擇而定。

### 23.2 人力成本

學生團隊若以課程專案方式開發，主要成本是時間：

| 角色 | 每週投入 |
|---|---:|
| PM / BP | 5-8 小時 |
| UI/UX | 5-8 小時 |
| 前端 | 8-12 小時 |
| 後端 | 8-12 小時 |
| 測試/行銷 | 4-8 小時 |

---

## 24. 實作優先順序建議

若時間有限，請照以下順序完成：

1. NCU 信箱 OTP 登入
2. 個人檔案與 Avatar
3. 發車表單
4. 活動大廳
5. 申請加入
6. Host 接受/拒絕
7. 聊天室
8. 活動完成與評價
9. 檢舉
10. 後台
11. 通知
12. PRO 與商家
13. AI 文案
14. 推薦演算法

最重要的 MVP 驗證不是 AI，也不是商業化，而是證明：

1. 學生真的願意發布活動。
2. 學生真的願意申請陌生同學的活動。
3. 配對後真的會在線下完成活動。
4. 使用者覺得這比在 LINE、Dcard、FB 找人更有效率。

---

## 25. 可直接放入 BP 的產品架構文字

Campus Mate 校園揪伴 App 採用「校園身份認證 + 活動媒合 + 任務導向聊天室 + 信譽積分」四層架構。使用者必須透過中央大學學生信箱完成 OTP 驗證，確保平台內部皆為校內成員；完成註冊後，使用者可建立具隱私保護的虛擬形象，並依據興趣標籤與活動需求在揪團大廳發布或申請活動。當活動發起者接受申請後，系統會自動開啟限時聊天室，協助參與者完成活動前溝通；活動結束後，平台透過雙向評價與信譽積分機制，降低爽約、騷擾與惡意行為風險。

在技術上，Campus Mate 校園揪伴前端採跨平台 App 架構，可同時支援 iOS 與 Android；後端以 API Server、PostgreSQL、Redis、WebSocket 與推播服務組成，支援活動列表、即時聊天、通知、信譽分與管理後台。未來平台將導入 AI 文案生成、智能標籤與個人化推薦，提高使用者發車效率與媒合成功率；商業化則透過 PRO 訂閱、虛擬形象加值、活動置頂與校園周邊商家 O2O 導流達成。

---

## 26. 結論

Campus Mate 校園揪伴的產品核心不是「再做一個社交 App」，而是把校園裡每天都會發生的具體需求，例如讀書、吃飯、運動、競賽、湊單、找補手，轉化成低壓力的互動入口。  

MVP 階段的成功關鍵在於：

1. 嚴格控制功能範圍。
2. 快速讓真實學生完成真實揪團。
3. 用信譽與檢舉機制維持安全。
4. 從校內高頻場景開始累積口碑。
5. 等使用量穩定後再導入 AI 與商業化。

只要第一階段能證明「學生願意在 Campus Mate 校園揪伴上發車，也願意和校內陌生同學完成一次活動」，這個產品就具備繼續擴張到全校、商圈，甚至其他大學的基礎。
