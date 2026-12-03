# Civic Journey 遊戲來源

來源固定為 [seasu/ocean-flow 5c8e40a2](https://github.com/seasu/ocean-flow/tree/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7)。DRE 自 `cba5c19` 分支建立新版本（原 `codex/whole-game-baseline` @ `42cffdf`，後續於隔離分支 `antigravity/whole-game-baseline` 完成修復與驗收）。原實作可由此前的 Git 紀錄取回。

DRE 的遊戲起點為原版 `index.html` 與 `src/` 的完整遊戲程式。WebGL 世界生成、角色、步態、相機、主迴圈、原生小遊戲、修煉、選單、收藏與音訊來自該快照。虛擬節點連至 DRE 教材。教材、來源查詢及觀測台沿用 DRE 的資料與規則。

專案限定使用許可及團隊權利說明見 [GAME-DESIGN.md](../../../GAME-DESIGN.md)。原版 README 將探索配樂與結尾曲列為 Gemini Lyria 作品。保留原遊戲角色、場景、獸靈、音軌及圖示。臺北旅遊網景點資料（`data/`）、集章照片（`img/stamps/`）、商業兌換、GPS 定位、Google Fonts 外部請求及宣傳影片（`video/`）均已排除。

## 原始框架重用與差異清單

以下 `src/` 模組與原版 `5c8e40a2` 完全一致、未做改動：`ascend.js`、`audio.js`、`avatar.js`、`avatar2.js`、`charlab.js`、`gl.js`、`items.js`、`lore.js`、`math.js`、`realmicon.js`、`roar.js`、`stories.js`、`version.js`、`world.js`，以及 `src/games/` 全部六個小遊戲（`match3.js`、`memory.js`、`mines.js`、`sigil.js`、`sudoku.js`、`taphero.js`）。

| 檔案 | 變更類型 | 必要性與說明 |
| --- | --- | --- |
| `docs/journey/index.html` | 改動 | 更新頁面標題、入口、查證圖鑑、玩法說明與結尾頁預設文案；連結簡易模式（`lesson.html`）與回首頁／觀測台；移除外部 Google Fonts、GPS 雷達／集章／Demo 階段／未啟用語言列與商戶兌換按鈕；修正六字標題在手機 `.calm` 狀態下的字級與連結點擊行為；僅於 `#launch.show` 顯示時載入背景圖示以減少首頁流量；支援 `prefers-reduced-motion`。 |
| `docs/journey/src/main.js` | 改動 | 停用 GPS 現世模式、外部旅遊資料 fetch 與「台灣之美」地景彈窗；將前六座靈脈節點、地圖標記、任務進度條、個人資訊頁統計（`#meGrid`）、查證圖鑑（`#dex`）與結尾統計全面對應至 DRE 兩章六站（透過 `lesson-bridge.js` 開啟並回寫本機進度、通關後保留原版獸靈小遊戲練習與突破動畫）；隔離 `localStorage` 鍵名（`dre-of-*`）；`openNav()` 改為虛擬傳送至下一任務點並立即清除前一站殘留的 `#act` 提示；於試煉彈窗開啟時暫停島嶼主迴圈輸入；強化桌機鍵盤焦點守衛；將章節縮圖與頭像選單改為按需延遲載入以降低初始載入流量。 |
| `docs/journey/src/geo.js` | 改動 | 移除 `navigator.geolocation.watchPosition` 與裝置定位存取，改為純虛擬 no-op 介面，確保不蒐集或讀取使用者定位資料。 |
| `docs/journey/src/battle.js` | 改動 | 將頭像本機儲存鍵名由 `of-avatar` 隔離為 `dre-of-avatar`，並將 15 張獸靈圖改為進戰或重播勝利卡時按需載入，減少首頁約 2.1 MB 的預載流量。 |
| `docs/journey/src/i18n.js` | 改動 | 隔離語言鍵名為 `dre.oceanflow.lang`、將 `document.title` 設為「民主修煉之旅｜Civic Journey」，並將「怎麼玩」、境界說明、查證圖鑑、結尾文案與平行宇宙說明替換為 DRE 民主素養內容。 |
| `docs/journey/manifest.webmanifest` | 改動 | 更新 PWA 名稱與說明為 DRE 民主修煉之旅，保留既有圖示路徑。 |
| `docs/journey/lesson-bridge.js`、`lesson.html`、`lesson.js`、`lesson.css`、`archive-puzzles.js`、`harbor-quests.js`、`evidence.json` | 新增／沿用 | DRE 兩章六站查證試煉、傳承之書、公開證據、舊存檔遷移（`v1` → `v2`）與無 WebGL／鍵盤等價備援入口。 |

## 重現比較

在 DRE 根目錄執行以下指令。測試以同一 Chromium 分別開啟原版與 DRE，截圖保存於指定資料夾。

```sh
git clone https://github.com/seasu/ocean-flow.git /tmp/ocean-reference
git -C /tmp/ocean-reference checkout --detach 5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7
npm ci
npx playwright install chromium
DRE_OCEAN_BASELINE_DIR=/tmp/ocean-reference DRE_SCREENSHOT_DIR=/tmp/dre-captures node --test tests/whole-game.test.cjs
DRE_OCEAN_BASELINE_DIR=/tmp/ocean-reference DRE_SCREENSHOT_DIR=/tmp/dre-captures npm test
```

可用 `diff -rq /tmp/ocean-reference/src docs/journey/src` 與 `git diff --no-index /tmp/ocean-reference/src docs/journey/src` 逐檔核對。教育試煉與可鍵盤操作的簡易入口在 `lesson.html`，原主迴圈透過 `lesson-bridge.js` 接收學習結果。完整測試的輸入路徑見 [瀏覽器比較測試](../../../tests/whole-game.test.cjs)、[遊戲學習流程測試](../../../tests/journey.test.cjs) 與 [雙入口產品測試](../../../tests/product.test.cjs)。
