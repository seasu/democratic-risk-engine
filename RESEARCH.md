# Research backlog
2026-11-30 — 以下是候選資源及待驗證假設，不是已完成的競品調查或合作關係。

| 候選 | URL | 驗證方向 |
|---|---|---|
| g0v | https://g0v.tw/ | 公民科技、國會協作 |
| OpenFun | https://github.com/openfunltd | 立法資料與程式授權 |
| 立法院 API | https://ly.govapi.tw/v2/ | 端點、涵蓋率、時間戳、原始紀錄 |
| 公督盟 | https://ccw.org.tw/ | 議事觀測方法 |
| Cofacts | https://cofacts.tw/ | 既有查核流程 |
| IORG | https://iorg.tw/ | 資訊環境研究 |
| Doublethink Lab | https://doublethinklab.org/ | 境外影響研究 |
| 台灣事實查核中心 | https://tfc-taiwan.org.tw/ | 查核方法 |
| International IDEA | https://www.idea.int/ | 民主監測方法 |
| V-Dem | https://www.v-dem.net/ | 指標與限制 |
| UK National Risk Register | https://www.gov.uk/government/collections/national-risk-register | 風險登錄方法 |
| EU rule of law | https://commission.europa.eu/ | 法治監測方法 |

## 驗證任務
- 尋找現成同類專案，記錄維護狀況、授權、實際 API 回應及缺口。採用優先，若已有充分方案，考慮貢獻而非重建。
- 公開社群需求探索：搜尋資訊取得、法案理解及查證痛點；匿名聚合，不收集政治傾向或私人資料，不宣稱代表全台。正式發文及聯繫另行核准。
- 查證台北研究院公開籌備與招募資訊；不代替所有者聯絡或投遞。
- 首批案例：以官方法規、公報、任命及議事紀錄查證中選會運作條件及立法程序。任何門檻先確認法源、有效日期和例外。
- 每項證據記錄 URL、發布及取得日期、原文定位、版本、授權、限制；無法取得即標未知。保留反證與更正。

## 2026-11-30 — 第一輪來源與重用查核
- [立法院官方資料目錄](https://data.ly.gov.tw/catelog.action)：本次讀取成功，列出議案提案、議事錄、公報、表決及三讀等資料；議案提案目錄標示更新日期 2026-11-30。這是目錄查核，不是資料下載或完整性測試。
- [官方開發指南](https://data.ly.gov.tw/developer.action) 確認支援 API 與多種交換格式。[官方授權](https://data.ly.gov.tw/principle.action) 為政府資料開放授權條款第1版；重用須依附件標示機關、年份、資料名稱及版本、授權連結，另檢查個資與第三方權利。尚未逐資料集驗證。
- [LYAPI](https://ly.govapi.tw/v2/) 首頁讀取成功，提供 Swagger、資料集及既有應用：[LawTrace](https://lawtrace.tw/)（立法歷程）、[Dataly](https://dataly.openfun.app/)（資料瀏覽）、[law-diff](https://openfunltd.github.io/)（條文比較；此連結為組織網站，實際應用網址待確認）。這些功能優先評估重用，不直接重建。API JSON 尚未取得；/v2/bill 無法透過本次工具讀取，不代表服務故障或端點有效。
- [Acta 授權頁](https://acta.tw/guide/license) 讀取成功：該站自述整理資料採 CC BY 4.0，要求標示 Acta、立法院、OpenFun；原始資料及第三方內容另依原授權。其製作單位自述為立委辦公室，故僅作候選衍生來源，不視為獨立官方證據。LYAPI 資料授權仍須從原始資料集核對。
- 下一步：先驗證官方議案與公報資料集的實際回應、欄位及來源連結，再比較現成工具是否已滿足需求；DRE 優先補足可追溯制度條件與未知狀態，而非複製立法搜尋功能。

## 2026-11-30 — 官方資料關聯鍵查核
- [議案提案 ID20](https://data.ly.gov.tw/getds.action?id=20)：官方描述列出 billNo、billStatus、pdfUrl、docUrl、term、sessionPeriod 等欄位；目錄顯示 35,785 筆、2026-11-30 04:21:32 更新。此為目錄快照，不是實際下載筆數。
- [委員會審議之議案 ID46](https://data.ly.gov.tw/getds.action?id=46)：官方描述列出 billNo、meetingNo、term、sessionPeriod。可候選以 billNo 連接提案與委員會紀錄，保留一對多關係；尚未驗證實際唯一性、空值或匹配率。
- [官方議案編號規則](https://data.ly.gov.tw/BillNo.pdf)：15 碼包含類別、來源、屆別、流水號及兩層子案；應以字串保留前導零與完整子案，不以名稱模糊匹配替代。
- [報告事項 ID23](https://data.ly.gov.tw/getds.action?id=23) 與 [討論事項決議 ID24](https://data.ly.gov.tw/odw/getds.action?id=24) 的公開欄位描述未列 billNo；不可假設能直接以此鍵連接，須另找官方對照證據。
- [開發指南](https://data.ly.gov.tw/odw/developer.action) 說明通用 JSON 分頁每頁 1000 筆。ID46 第11屆第1會期第1會次 JSON 試讀（https://data.ly.gov.tw/odw/ID46Action.action?term=11&sessionPeriod=01&sessionTimes=01&meetingTimes=&fileType=json）未能透過網頁工具取得；未驗證 HTTP 狀態或內容。Pages 再次試讀亦不可用，不推定故障。下一步應在已授權且具網路能力的執行環境取得小樣本，檢查 schema、重複鍵、缺值及匹配率；缺少紀錄不等於程序未發生。

## 2026-11-30 — 中選會制度條件研究（非現況判定）
- [中央選舉委員會組織法](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0000153)：本次重新讀取官方全文，公布日 2009-06-10，資料庫整編截止 2026-11-20。第3條規範9至11名委員、提名同意任命及補缺例外；第4條規範代理；第6條列出須經委員會議決議的事項；第7條區分普通與重大爭議案件的出席與同意門檻。
- [法律字第10203512670號函釋轉載](https://lawplayer.com/rule/643ce9a4e800e5f0b940e632)：2013-12-03，二手來源顯示普通會議門檻涉及現有委員數及法定最低人數限制；原始官方函釋及重大爭議案件適用方式尚未確認，不將此解讀編碼為正式法律規則。
- 設計要求：分離法定編制、實際在任、適用分母、出席、同意、案件類型、代理與資料日期。缺少適用分母或法律解讀時回傳未知；不得把數值門檻測試等同法律效力或整體選務運作判定。未取得現任名冊、會議紀錄及官方函釋，不發布現況結論。

## 2026-12-01 — 全球競品與相鄰方案桌面調查
方法：2026-12-01 以英文、繁中搜尋 civic education game / gamified civic learning / achievements unlock / real legislative data / democracy risk dashboard / 公民教育遊戲與國會監督，查閱開發者、政府及國際組織公開說明。以「學習任務完成 → 個人真實制度觀測能力解鎖 → 持續觀測 → 新學習」作為待驗證的整合差異。未逐一遊玩、審閱完整程式碼、查專利或窮盡全球非英語與未公開作品；未見某功能不等於不存在。
| 方案 | 已有能力／公開狀態 | 重用或差異 |
|---|---|---|
| [World of Statecraft](https://cosmopolitancoalition.org/world-of-statecraft/) | 2026 公開說明：任務、成就、學習路線、Atlas、立法機構、憲法時鐘、真實人口與地理；pre-alpha，未安全審計及真實治理驗證 | 最接近整合概念；實作其憲政模板而非已確認觀測既有制度風險；宣告 Apache 2.0，待核對 repo 與依賴 |
| [Forward](https://solve.mit.edu/solutions/74474) | 2017 源於 MIT 研究；地點觸發公民學習、徽章、升級、新挑戰，威斯康辛試點；全美 2026 目標未確認達成 | 洋流式探索及成人學習先例，未確認真實制度風控解鎖 |
| [iCivics](https://vision.icivics.org/impact/) | 2009 起，公民教育遊戲、課程及原始來源探究；官方自報累計逾兩億遊玩次數 | 教學設計與評估，未確認個人真實制度風控模組解鎖 |
| [The Civics Game](https://www.civicsgame.com/) | 課堂角色扮演、點數、徽章、學習目標解鎖、長期治理模擬 | 進度與任務機制；未確認真實制度風控 |
| [MyPolis Citizenship Agents](https://www.coe.int/en/web/portal/-/portuguese-citizenship-agents-project-wins-council-of-europe-s-democracy-innovation-award) | 2025 歐洲理事會民主創新獎；遊戲與社區議題、公共參與 | 學習到現實參與的先例 |
| [ActionCitizen](https://apps.apple.com/tt/app/actioncitizen/id6447067587) | Indiana University；原始資料分析、主題與小遊戲 | 以原始證據學習的先例 |
| [Cities in Play](https://oecd-opsi.org/innovations/enhancing-civic-engagement-in-high-school-students-through-online-gamification-the-case-of-cities-in-play/) | 巴西學校治理模擬，OECD OPSI 收錄 | 教育模擬先例 |
| [International IDEA Democracy Tracker](https://www.idea.int/publications/catalogue/html/democracy-tracker-methodology-and-user-guide-version-3-april-2026) | 173 國、2022-08 起事件資料；2026-04 第三版方法 | 事件、來源與制度影響方法；未確認 RPG 學習解鎖 |
| [V-Dem](https://www.v-dem.net/about/v-dem-project/) | 多維度民主研究資料 | 研究分類與長期資料，非遊戲學習 |
| [公督盟國會桌遊](https://ccw.org.tw/news/-1610) / [公民評鑑](https://ivod.ccw.org.tw/) | 2020 集資、2021 上市活動；同一組織兼教育與國會監督 | 台灣重要合作／重用候選；未確認遊戲成就與觀測模組連動；DRE 不採人物評分 |
| [g0v Summit 2026](https://summit.g0v.tw/2026/nan-tw/agenda/day2/) | LawTrace、開放預算等公開資料工具與韌性研究 | 優先連結及重用，不複製成熟工具 |
結論：教育遊戲、RPG 成就、真實公民參與、民主監測以及遊戲與治理軟體的結合皆有先例。此次未找到已驗證完全符合上述學習到真實制度風控閉環的產品，但全球首創不能成立為已證實事實，DRE 自身也尚未交付完整閉環。禁止以全球第一作現階段宣傳。下一步優先驗證 World of Statecraft 實際功能／授權，評估教育教材與開放資料重用；如現有產品滿足需求優先合作或貢獻（對外聯繫須另核准）。學習成效以知識增益、來源辨識、延遲保留及新案例遷移評估，使用及分享屬次要指標，不衡量政治立場或投票改變。無新增費用。

## 2026-12-01 — 《洋流》資產與第一章來源查核

- 以 [《洋流》樹狀快照 5c8e40a](https://github.com/seasu/ocean-flow/tree/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7) 為準。快照中未找到 LICENSE、COPYING 或 NOTICE。[IP 歸屬決策](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/docs/decisions/0011-ip-ownership-partnership.md) 記錄權利歸團隊、合作方取得非專屬授權。目前欠缺可證明 DRE 有權公開重用的角色、動畫、原始碼及各素材授權；公開可讀及共同維護帳號均不足以確認授權。
- 優先候選為 [avatar2.js](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/avatar2.js) 的角色幾何及動畫（直接匯入 math.js，以渲染器繪製），搭配 [charlab.js](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/charlab.js) 的展示方式。展示模組另依賴 gl、math、items、i18n、原站 DOM、WebGL 與動畫迴圈；故事模組另有座標與在地文案。優先取得明示的素材與程式範圍、可公開散布及改作條件、第三方權利與歸屬標示。第一章採用探索站與札記收藏的設計模式，畫面使用 DRE 新生成的場景背景，未匯入《洋流》資產或程式。
- 重新核對[組織法第 3、4、6、7 條](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0000153)及[會議規則第 5、15–18 條](https://law.cec.gov.tw/LawContent.aspx?id=GL000302)。規則第 17 條涵蓋會議紀錄更正，第 15 條涉及表決時的在場人數。第 7 條的一般出席比例包含等於二分之一，與本章虛構的嚴格過半假設有別。
- [中選會第 621 次會議公開 PDF](https://web.cec.gov.tw/api/file/abac8f0d-253f-4245-a88e-4d39994efe04.pdf#page=1) 首頁日期為 2025-09-19，「出席委員」欄列 10 人。產品只保存計數、日期、來源位置及限制，未收錄個人姓名與議案指控。僅憑首頁不能重建個別案件的適用分母、表決當下在場與同意人數，故保留未知。來源版本、取得日與限制已寫入 [來源紀錄](docs/journey/evidence.json)。
- 立法院官方 ID20／ID46 目錄仍可讀，均於 2026-12-01 更新。ID46 JSON 在網頁與雲端網路環境仍無法取得，連線結果不足以判斷服務狀態或資料涵蓋率。

### 遊戲化改版的重用查核

- 比對同一快照的 [src/main.js](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/main.js)、[src/world.js](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/world.js) 與 [src/ascend.js](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/ascend.js)。玩法優先借鏡接近觸發、收藏與突破演出。原地圖依賴 gl.js 與 math.js，主場景還接上地理定位及其他模組。原突破演出另依賴角色、WebGL、音效、多語及境界圖示。
- 後續直接重用前，需權利人確認阿流、阿汐角色設定及幾何、avatar2.js、math.js、gl.js、realmicon.js、ascend.js 與任何擬散布音效、圖示的公開散布及改作範圍。DRE 目前使用獨立 2D 圖像與動畫驗證互動流程，未匯入上述程式或素材。待辦與體驗驗收留在 [Issue #2](https://github.com/seasu/democratic-risk-engine/issues/2)。

### 席位與證據操作的重用選擇

- 已確認《洋流》main 仍為 `5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7`。查閱[記憶配對](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/games/memory.js)及[畫符](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/games/sigil.js)的操作模式。配對的二步選取與即時回饋適合席號及來源分類。本章使用既有 DRE 場景與原生按鈕，讓觸控及鍵盤都可完成。重新核對[團隊 IP 決策](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/docs/decisions/0011-ip-ownership-partnership.md)，公開重用代碼、圖像及音效仍待授權。

### 手機探索的重用選擇

- [《洋流》main.js 操作段](https://github.com/seasu/ocean-flow/blob/5c8e40a2e52c2ecd08ea4ed9ef8233d7416255e7/src/main.js#L211)把搖桿、鏡頭及定位分開。港灣地圖採用其單手連續移動及發現機緣的玩法模式，沿用 DRE 自有角色、位置資料與事件流程。固定俯視鏡頭可讓手機單手完成探索。沒有匯入《洋流》的角色、地圖、WebGL 模組、原始碼、音效或 GPS。

### 2026-12-02 — 《洋流》原始模組實際採用

- 原專案開發者已確認並指定 DRE 使用原遊戲框架、角色、試煉動物、過關動畫與配樂。採用版本、原檔與在地調整逐項記錄於 [Ocean Flow 來源紀錄](docs/journey/ocean-flow/SOURCE.md)。
- 使用原渲染器、方塊網格、阿流與阿汐的角色、四種獸靈及海水 shader 跑 DRE 港灣。沿用原配樂、過關音、突破演出及搖桿／跟隨鏡頭公式。DRE 試煉、證據、地圖座標、進度及 2D 備援共用原有流程。
