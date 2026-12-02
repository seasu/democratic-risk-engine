# Civic Journey 遊戲來源

來源固定為 [seasu/ocean-flow 5c8e40a2](https://github.com/seasu/ocean-flow/tree/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7)。DRE 自 cba5c19 分支建立新版本。原實作可由此前的 Git 紀錄取回。

DRE 的遊戲起點為原版 index.html 與 src/ 的完整遊戲程式。WebGL 世界生成、角色、步態、相機、主迴圈、原生小遊戲、修煉、選單、收藏與音訊來自該快照。虛擬節點連至 DRE 教材。教材、來源查詢及觀測台沿用 DRE 的資料與規則。

專案限定使用許可及團隊權利說明見 [GAME-DESIGN.md](../../../GAME-DESIGN.md)。原版 README 將探索配樂與結尾曲列為 Gemini Lyria 作品。保留原遊戲角色、場景、獸靈、音軌及圖示。臺北旅遊網景點資料、集章照片、商業兌換及宣傳影片均不屬於這次虛構學習情境。

## 重現比較

在 DRE 根目錄執行以下指令。測試以同一 Chromium 分別開啟原版與 DRE，截圖保存於指定資料夾。

```sh
git clone https://github.com/seasu/ocean-flow.git /tmp/ocean-reference
git -C /tmp/ocean-reference checkout --detach 5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7
npm ci
npx playwright install chromium
DRE_OCEAN_BASELINE_DIR=/tmp/ocean-reference DRE_SCREENSHOT_DIR=/tmp/dre-captures node --test tests/whole-game.test.cjs
npm test
```

可用 `git diff --no-index /tmp/ocean-reference/src docs/journey/src` 逐檔核對。教育試煉與可鍵盤操作的簡易入口在 lesson.html，原主迴圈透過 lesson-bridge.js 接收學習結果。完整測試的輸入路徑見 [瀏覽器比較測試](../../../tests/whole-game.test.cjs)。
