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

## 2026-12-03 — Constitutional Resilience：人事僵局與機關持續運作

狀態：所有者確認納入研究範圍；下列為研究問題與制度假設，非正式法律結論、現況判定或公投倡議。沿用 DRE 的跨黨一致證據標準，不推定否決人事案者的動機或境外關係。

- 核心問題：提名、同意、任期及法定決議門檻之間是否存在單點失效，使重要機關在長期缺額時無法履行職權？同時檢驗行政權藉備援程序規避立法監督的反向風險。
- 研究對象：憲法法庭、監察院、考試院，以及中選會、NCC 等法律設置的獨立機關。區分憲法明定之人事同意權與法律設定之任命程序；分別研究修憲、普通立法、立法原則創制公投之適用界線，不假設公投能直接任命個人或取代修憲。
- 原始來源待逐條核對：[司法院憲法法庭](https://cons.judicial.gov.tw/)（釋字第632號、113年憲判字第9號、114年憲判字第1號）、[全國法規資料庫](https://law.moj.gov.tw/)（憲法增修條文、公民投票法、中選會及NCC組織法與歷史版本）、[德國基本法第93條](https://www.gesetze-im-internet.de/gg/art_93.html)及[聯邦憲法法院法](https://www.gesetze-im-internet.de/bverfgg/)。研究德國2024年改革及替代選任機制的實際觸發條件，不直接套用兩院制至台灣。上述來源是查核入口，尚未在本次文件更新中重新驗證全文。
- 比較機制：限期提名及表決、有限延任、臨時代理、事先審查備援名單、替代選任。逐項比較合法性、獨立性、民主正當性、權力分立、啟動條件、期限、退出條件、救濟及濫用風險。區分不表決、合法否決、提名延誤及實際功能失能。
- 觀測資料：法定編制、在任及缺額、任期、提名／審查／表決時間線、決議門檻、職權類型、實際會議與決議紀錄、適用法規版本及備援狀態。資料不足回傳未知；缺額不等同停擺，否決不等同違法。
- 驗收方向：以中選會既有案例為起點，建立可重現的正常輪替、反覆否決、逾期不表決、提名延誤、備援啟動及權力濫用等合成情境；政黨角色互換後規則應保持一致。公開教育內容可比較不同制度修復路徑及利弊，不要求支持特定公投或政治立場。
- 延伸研究：公職廉潔資格及境外政治資助與公職資格的關聯，另行核對選罷法、任用法、政治獻金法、反滲透法與比較法；區分確定判決、指控、合法交流與非法資助，檢驗比例原則與救濟。不得建立個人忠誠度評分。
- 交付邊界：本次僅納入研究紀錄，未驗證最新在任人數、未制定風控規則、未實作遊戲或觀測模組，亦未變更現有工程優先順序。後續由既有研究與成果監督流程依證據及優先級決定是否建立 Issue。

## 2026-12-04 — 系統性民主風險：研究架構擴充

所有者確認此為 DRE 核心研究方向。延伸既有憲政韌性研究，以共同依賴、連鎖失能、備援獨立性及恢復能力作為分析單位。研究範圍：司法救濟、選務及直接民主、監督與通訊監管、國防資源、立法程序、公職資格與廉潔、定居／設籍／參政資格、境外非法資助與資訊干預。逐項記錄法案階段（提案、審議、三讀、公布、生效）、法源版本、事件日期、機關實際功能、依賴關係、證據與反證；合法移民身分不構成風險證據。比較香港等案例須明示制度差異，不從相似事件推定共同指揮。以情境壓力測試探索多個機關同時受限及修復路徑受阻的條件，包含正常輪替、改善及無連鎖效應的反例。優先核實中選會任期、會議門檻與歷史缺額，再建立條件式時間線；未核實不發布為現況。觀測與教材共用可追溯的概念與證據，但遊戲不依賴即時資料服務。本次為研究範圍確認，未新增實證結論或風險分數。

## 2026-12-04 — Budget Risk Monitoring｜預算風險監測

所有者確認新增此跨領域觀測能力，納入系統性民主風險研究。不是新增頂層風險分數，也不預設預算刪減即危害民主。適用於所有政府及立法機關，採一致證據標準。首個研究案例為政府媒體政策及業務宣導費與公共資訊可及性；延伸至選務、司法、監督、國防及其他必要公共服務。

### 制度功能依賴

```mermaid
flowchart TD
 L["法律與法定職權"] --> F["機關執行能力"]
 H["人事與專業能力"] --> F
 B["預算與實際可用資源"] --> F
 F --> S["公共服務及資訊傳播"]
 S --> O["人民權益與制度運作"]
 A["替代資源、效率改善與備援"] --> F
 E["實際產出與反證"] --> V["功能影響驗證"]
 O --> V
```

預算事件只是風險訊號。分開記錄預算變動、資源可用性、機關功能變化、實際服務結果與因果證據。預算增加也可能有浪費、利益衝突或不當政治宣傳風險。削減浪費、改善效率、替代渠道維持服務等均是應保留的反例。

### 候選資料模型與監測方向

| 觀測面向 | 最小資料及限制 |
| --- | --- |
| 預算版本 | 年度、機關、計畫及科目、原提案、審議版本、法定預算、追加減、決算；區分提案、通過、公布與執行 |
| 資源限制 | 刪減、凍結、解凍、撥付延誤、執行率、實際可用資源；不可混算凍結與刪減 |
| 比較基準 | 同口徑金額、幣別、年度、基準版本、科目移轉、一次性支出及必要時物價；分母為零或缺失時比例不適用／未知 |
| 制度依賴 | 法定職權、受影響服務、最低必要資源是否有可靠依據、人力及替代資源、影響時間 |
| 功能影響 | 實際服務量、等待時間、可及性、覆蓋率、產出、服務中斷或恢復；保留正常運作及效率改善反例 |
| 系統性影響 | 跨機關共同限制、服務依賴、連鎖影響、備援及恢復；避免同一通案刪減重複計分 |
| 證據 | 官方原始文件、頁碼／科目、日期、版本、決議與理由、機關說明、獨立資料、限制及更正 |

### 首案：公共資訊可及性

研究媒體政策及業務宣導費、新聞發布、公共政策說明、緊急／防災資訊、福利及權益告知等功能。區分必要公共資訊與政績宣傳、廣告採購，不將預算總額等同公共資訊品質。雙向觀測：一端為必要資訊觸及率下降、數位落差、政策使用率下降、澄清能力受限；另一端為不當政治宣傳、採購透明性不足及媒體獨立性受損。兩端皆需證據，不能以政治立場推定。

先核對 115、116 年度預算的實際審議狀態、機關及科目、刪減／凍結、例外及理由，再評估替代渠道（官方網站、社群、直接通知、公共媒體等）、實際觸及與服務結果。先前討論中的新聞數字尚未在本次文件更新中逐筆查核，不寫成已驗證事實。

### 原始來源與驗收

候選查核入口：[行政院主計總處](https://www.dgbas.gov.tw/)、[立法院](https://www.ly.gov.tw/)、[政府資料開放平臺](https://data.gov.tw/)、[審計部](https://www.audit.gov.tw/)、各機關預決算及業務報告。優先評估既有開放預算工具與授權，不重造資料庫。本次尚未驗證具體資料集、API、涵蓋率或資料授權。

先建立一筆來源可追溯的預算事件及功能影響紀錄，再以合成測試驗證刪減但功能不變、凍結後解凍、科目移轉、缺資料、增加預算但效率下降、必要服務失能與恢復等案例。不可設定未有依據的通用刪減百分比紅線；狀態可區分事件已確認、功能影響待查、功能受損有證據、恢復有證據，並保留因果不確定。觀測台未來可顯示預算版本、制度依賴、時間線、證據及反證；教材使用明示虛構情境，公開觀測工具不需通關。

本次為研究與產品範圍確認，未實作資料管線、規則、網站或實際風險判定；不改變 Issue #2 當前 P0 工程優先級，不增加費用。

## 2026-12-15 — 機關現況官方核對與立法院 ID46 實測

完整來源、日期與限制見 [docs/observatory/institutions.json](docs/observatory/institutions.json)；以下只記方法與缺口。

- **查到的**：中選會組織法第 3、4、7 條與官網委員簡介（8 人）、行政院 2026-04-27 任命新聞稿；憲法增修條文第 5 條、憲法訴訟法第 30 條、司法院 114 年憲判字第 1 號判決摘要；NCC 組織法第 4、10 條、NCC 2026-08-17 新聞稿與委員簡介頁（0 筆）；立法院開放資料 ID46 JSON 與授權條款頁。
- **大法官人數**：憲法法庭統計月報（統計至 115 年 7 月）記載 113 年 11 月至 115 年 7 月為 8 人。
- **政治人物說法的用法**：公開說法只當搜尋線索，不寫入證據；人數與法源一律以官方文件核對後才寫入。
- **查不到、標為未知的**：2026 年 8 月以後的大法官人數（試過 cons.judicial.gov.tw 大法官介紹頁、司法院與總統府網站、2026 年新聞搜尋）；中選會「全體委員」分母的官方函釋原文；ID46 批次匹配率。
- **網路限制**：專案命令列的出站代理拒絕上述政府網站，所以不能在 CI 或本機腳本自動抓取。後續若要每日更新，需先決定在哪個環境執行（例如 GitHub Actions 是否能連到這些網站），這會涉及權限與排程設定，需所有者決定。
- **刻意不做的**：不保存個人姓名；不把「人數低於法定下限」寫成會議效力或違法判斷；不判斷 114 年憲判字第 1 號與第 30 條何者適用；NCC 預算數字只記為機關自述。

## 2026-12-15 — 《How Democracies Die》與民主退化文獻：可借用的部分與界線

完整研究見所有者的研究文件（Claude Doc，2026-12-15）；以下只保存方法、結論與來源，供之後的 AI 或協作者沿用。

### 採用什麼
- **「裁判、球員、規則」三種手法**（Levitsky 與 Ziblatt，2018）：掌控裁判（獨立機關、法院）、排擠對手、改寫規則。本站只取其中可用官方資料觀察的制度層：獨立機關的在任人數與缺額期間、提名與同意的時間線、選任／任期／門檻規則的修法紀錄、立法程序是否繞過常規審查。
- **憲法強硬球**（Tushnet，2004）：合法但違背慣例的權力運用。只用來描述規則與程序事件的類型，不推定動機。
- **行政擴權**（Bermeo，2016）：民主退化多半是逐步、經合法程序的改變，因此觀測重點放在時間線與規則版本，而不是單一事件。
- **續作《Tyranny of the Minority》（2023）**：提出「半忠誠」與反多數制度的討論。Weyland（2023）的書評指出，在部分國家，獨立機關與法院反而是防線；這與台灣的情況較接近，所以本站不採用續作中削弱反多數制度的改革方向。

### 不採用什麼（及理由）
- **四項威權行為指標、守門人、互相容忍**：這些是針對政治人物與政黨的判斷，與 AGENTS.md「不對人物或政黨評分、不推定動機」衝突，所以不進觀測台評分。只考慮用在明示虛構的教材情境（見 GAME-DESIGN.md 同日紀錄）。
- **專家評分式指標**：Little 與 Meng（2024）指出專家評分可能受評分者觀感影響，客觀指標與專家評分的退化趨勢不一致。本站優先可由官方文件驗證的客觀指標，並保留未知。
- **直接套用美國經驗**：書以美國總統制與兩黨制為主，Parker（2018）、Rosenfeld（2023）等書評也對其解釋框架提出不同看法。台灣是半總統制、多黨競爭，概念只作比較參考。

### 落地到觀測台的部分（2026-12-15）
- 機關現況快照新增「低於法定人數／決議門檻的期間」與每個機關的人事與規則變更時間線（[institutions.json](docs/observatory/institutions.json)）。
- 全國法規資料庫的「沿革」頁拒絕自動抓取（2026-12-15），只能讀到現行版本日期；更早的修正日期與內容標為未知，需人工查閱或對照立法院公報。
- 立法程序繞行指標（未經委員會審查、逕付二讀等）只登記為候選。2026-12-15 試讀 ID20 JSON 失敗（網站的自動存取規則無法讀取），議案狀態欄位的可能值仍未實測，所以尚未寫判斷規則。下一步是在可連到 data.ly.gov.tw 的環境取得 ID20 小樣本，列出 billStatus 實際值，再決定規則；同時記住 ID46 查無某案可能只是資料缺口。

### 來源（皆為 2026-12-15 讀取原頁；書本身未取得全文，第 23–24 頁四項指標細項未核對）
- Levitsky & Ziblatt 書摘：[Pomona College Magazine](https://magazine.pomona.edu/2020/spring-summer/how-democracies-die/)
- 作者訪談：[California Magazine（2018）](https://alumni.berkeley.edu/california-magazine/online/qa-daniel-ziblatt-trump-and-how-democracies-die/)、[LARB（2018）](https://lareviewofbooks.org/blog/interviews/trump-symptom-much-cause-talking-steven-levitsky/)、[WPR（2022）](https://wpr.org/killing-democracy-theres-playbook)、[Harvard Gazette（2023）](https://news.harvard.edu/gazette/story/2023/09/scholars-warn-of-danger-in-an-outdated-constitution-democracy-tyranny-of-the-minority)、[PBS NewsHour（2023）](https://www.pbs.org/newshour/show/tyranny-of-the-minority-writers-say-constitution-not-strong-enough-to-protect-democracy)
- 書評與學術：[Rozenshtein, Lawfare（2018）](https://www.lawfaremedia.org/whimper-not-bang)、[Parker, Perspectives on Politics（2018）](https://www.polisci.washington.edu/sites/polisci/files/documents/news/parker_discussion_of_steven_levitsky_and_daniel_ziblatts_how_democracies_die.pdf)、[Rosenfeld, The New Republic（2023）](https://newrepublic.com/article/176821/democracy-peril-just-not-way-thought)、[Weyland, ReVista（2023）](https://revista.drclas.harvard.edu/a-review-of-tyranny-of-the-minority-why-american-democracy-reached-the-breaking-point)、[Patriquin, LSE USAPP（2023）](https://blogs.lse.ac.uk/usappblog/2023/12/10/book-review-tyranny-of-the-minority-how-to-reverse-an-authoritarian-turn-and-forge-a-democracy-for-all)、[Shewan, Review of Democracy（2024）](https://revdem.ceu.edu/2024/11/14/tyranny-minority/)、[Bermeo, Journal of Democracy（2016）](https://www.journalofdemocracy.org/articles/on-democratic-backsliding/)、[Little & Meng（2024，SSRN 摘要）](https://papers.ssrn.com/abstract=4327307)、[Tushnet（2004）](https://hls.harvard.edu/bibliography/constitutional-hardball)
