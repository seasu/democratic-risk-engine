# Ocean Flow source record

來源為 [seasu/ocean-flow @ 5c8e40a](https://github.com/seasu/ocean-flow/tree/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7)。2026-12-02 原專案開發者確認《洋流》是其開發專案，並指定 DRE 直接沿用遊戲框架、角色、試煉動物、通關動畫及配樂。此紀錄只涉及 DRE 的使用範圍。

- 原檔保留：`math.js`、`avatar2.js`、`world.js`、`audio.js`、`items.js`、`realmicon.js`。DRE 使用《洋流》的渲染器、模型、獸靈幾何、音訊及徽章繪圖。港灣的地圖資料與事件內容由 DRE 提供。
- `gl.js` 讓港灣傳入畫布尺寸、渲染像素上限及反鋸齒設定。試煉動畫沿用渲染器原預設。
- `controls.js` 採用原 `main.js` 的搖桿向量、鏡頭跟隨、鏡頭拖曳及角色轉向／步態計算，接到 DRE 的地圖移動與事件。
- `ascend.js` 沿用原打坐、靈光、四彩光柱、光環、圖示和音效，將外層改成可略過的對話框，使用 DRE 通關標題與線索名稱。
- `../audio/bgm-loop.mp3` 與 `../audio/victory.mp3` 為原始 MP3。原 README 記錄遊戲配樂由 Gemini Lyria 生成。檔案 Git blob 分別為 `d94b1434549de74273f2b100bb508361a8304d66` 和 `a190a810930732fea512fb39cf99f9d8302aa441`。

## 2026-12-02 — 授權範圍更新
原先港灣章節限定已由所有者最新指示擴展至 DRE 整體遊戲。完整專案限定使用許可及共同權利、第三方素材限制以 [GAME-DESIGN.md](../../../GAME-DESIGN.md) 的權利與實作策略為準。本紀錄不是通用開源授權；上述來源與改動紀錄仍保留。新增移植項目須續記來源版本、必要改動及具體權利例外。
