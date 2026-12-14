# 掌心聖誕 · Christmas in your hands

用小幅手勢操控的立體粒子聖誕樹，搭配裝飾、風雪、合照與北極小遊戲。純靜態 HTML / CSS / JavaScript，無後端與建置流程。

- [線上體驗](https://ives-cream.github.io/christmas-in-your-hands/)
- [原始碼](https://github.com/ives-cream/christmas-in-your-hands)

## 先玩起來

1. 在專案資料夾執行 `python3 -m http.server 5173 --directory docs`。
2. 開啟 http://localhost:5173 。也可直接使用線上體驗。
3. 點「開啟手勢魔法」並允許攝影機。所有效果都有按鈕／滑鼠操作替代。

`npm start` 等同上述 Python 指令；除了本機預覽用的 Python，不需要安裝 npm 套件。攝影機必須從 HTTPS 或 localhost 開啟，不能直接以 file:// 打開 HTML。

## 輕鬆模式（預設）

| 動作 | 效果 |
| --- | --- |
| 食指豎起，輕轉手腕 | 像轉小旋鈕，約 2° 的手部方向變化就能帶動樹正反旋轉，不用完成圓圈；另一隻手自然放著也不阻擋。張掌畫小圈也仍可使用。 |
| 捏一下再放開 | 立即掛上裝飾，不必先移到托盤，也不必精準對上樹枝。 |
| 張掌、左右揮動 | 手的高度控制雪量，揮手控制風。 |
| 握拳一下 | 切換燈串開關，放開後保留狀態，不用持續握住。 |
| 兩手靠近再打開 | 小煙火，取消原本停留等待，並縮短冷卻。 |
| 短暫比 V | 啟動約兩秒合照倒數，拍好先預覽，下載後才保存檔案。 |
| 捏放雪球 | 短時間即可蓄滿力，不必長按。 |

在「怎麼玩」可以調整旋轉靈敏度（輕轉優先／標準／精準）。雙手拉開讓樹變星河預設關閉，避免正常入鏡時誤觸；可自行勾選進階手勢。微笑點星也是選用功能。

滑鼠直接拖曳可以轉樹；按住 Shift 畫圈可體驗軌跡旋轉。右側另有順轉、逆轉、煙火試玩按鈕。

## 其他玩法

- 星河聚散、三款配色、短暫指尖星光軌跡、節奏燈與合成鐘聲。
- 可寫下願望，下載 1200 × 1500 PNG 聖誕卡。
- 同鏡頭最多四隻手；十秒裝飾賽以畫面左右席位分配粉紅／薄荷玩家，不辨識人員身分。
- 鏡頭背景／純夜景可切換。選用 Face Landmarker 微笑星星最多讀取兩張臉。
- 雪球投投樂：20 秒移動靶、拋物線投射、連擊倍數與本機最高分；三連擊有聖誕老人彩蛋。
- 聖誕驚喜盲盒：快速搖開禮物，收集七款小道具，集滿前優先拆到新款；可下載禮物卡。

## 開發與檢查

建議 Node.js 22 以上。執行 `npm test` 或 `node --test tests/*.mjs`。

```text
docs/
  index.html          互動介面
  tree.js / tree.css  Three.js 場景與控制
  camera.js          MediaPipe 攝影機生命週期
  gestures.mjs       手勢幾何與多手追蹤
  interaction.mjs    輕鬆操作偏好、握拳切換
  motion-engine.mjs  手腕旋鈕、小圈擬合、動作來源、煙火判定
  motion.js          旋轉連動與星光軌跡
  party.js           掛飾、裝飾賽、微笑與合照
  fun.js / fun.css   北極遊樂場介面
  fun-engine.mjs     雪球物理、碰撞與收藏邏輯
  vendor/            Three.js 0.170.0 與 MIT 授權
tests/               幾何、回歸、相機狀態、遊戲測試
```

程式檢查包括小圈低延遲、另一隻手入鏡、噪音排除、追蹤中斷、正反方向、攝影機關閉、燈光切換、遊戲計分與收藏。合成軌跡與按鈕測試不等於真人攝影機驗證，辨識手感仍會受到光線、距離與硬體影響。

## 技術與資料

Three.js 0.170.0 為本地 vendor，授權見 `docs/vendor/THREE-LICENSE.txt`。MediaPipe Tasks Vision 0.10.21 從 jsDelivr 載入，手部／臉部模型從 Google Storage 下載；字體由 Google Fonts 提供，失敗時使用系統字體。

影像只在瀏覽器內辨識、合成，本站沒有影像上傳端點。願望、最高分、收藏與操作偏好存於此瀏覽器 localStorage。音效預設關閉，開啟後使用 Web Audio 合成聲音，不使用麥克風。

本站由 GitHub Pages 提供，從 `main` 分支的 `/docs` 發布。更新 `docs/` 並推送後會自動重新部署。所有遊玩程式均為純靜態檔案。
