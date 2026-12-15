'use strict';

const RISKS = [
  {
    id: 'risk-cec',
    num: '01',
    title: '選務機關停擺風險',
    domain: '選舉持續性・中選會為首案',
    status: '◆ 官網列 8 人',
    statusType: 'ready',
    focus: '追蹤委員缺額是否跌破法定決議門檻，影響選舉公告與選務程序連續性。',
    question: '在委員任期交接與補缺期間，中選會是否仍具備法定合議決議能力？',
    chips: ['在任 / 法定編制', '會議決議門檻', '補缺與代理期限'],
    keywords: '選舉 選務 中選會 委員 門檻 停擺 公告 公投',
    steps: [
      { title: '核對法定編制與實際在任人數', desc: '依《中央選舉委員會組織法》第 3 條（9 至 11 名委員）分離「法定總額」、「實際在任」與「任期屆滿缺額」。' },
      { title: '確認適用分母與案件類型門檻', desc: '依組織法第 7 條區分普通案件與重大爭議案件之出席及同意比例；官方函釋未核對前，不將二手轉載寫死為正式法律分母。' },
      { title: '檢驗代理與備援是否恢復合議表決', desc: '依組織法第 4 條區分「行政首長代理」與「合議制委員決議權」，避免誤把行政代理當成已補足決議人數。' },
      { title: '比對實際會議紀錄與更正版本', desc: '交叉查核公開會議紀錄（如第 621 次會議 PDF）之出席人數、議案類型與後續更正紀錄，缺口維持未知。' },
    ],
    counterExamples: [
      '僅有委員缺額、但在任與出席仍達法定門檻時，不等於機關停擺。',
      '委員名單經立法院合法否決，屬憲政職權行使，不等於違法或政治動機證明。',
      '日常行政仍可由代理機制維運，須與「重大合議決議受限」分開判斷。',
    ],
    indicators: [
      { name: '法定編制與任期規範', state: '✓ 已核法源', stateType: 'ok', note: '已查核中選會組織法第 3、4、6、7 條（全國法規資料庫）。' },
      { name: '官網列出的委員人數', state: '✓ 真實 · 2026-12-15', stateType: 'ok', note: '中選會官網委員簡介列出 8 人（主任委員 1、委員 7，未列副主任委員）；行政院 2026-04-27 新聞稿亦稱任命後共 8 人。低於組織法下限 9 人只是人數比較，不是法律效力判斷。' },
      { name: '低於組織法下限的起始日', state: '? 未知', stateType: 'unknown', note: '2025-11-03 有 6 人任期屆滿，2026-04-27 任命後為 8 人；兩者之間的在任人數查不到，所以何時開始低於 9 人仍未知。時間線見雷達頁「機關現況快照」。' },
      { name: '下一批任期屆滿', state: '◇ 假設 · 2027-11-03', stateType: 'unknown', note: '依行政院 2023 年 8 月提名文件所載任期推估 4 人於 2027-11-03 屆滿；尚未對照總統府公報任命令。' },
      { name: '法定分母官方函釋原文', state: '? 未知', stateType: 'unknown', note: '僅取得二手函釋轉載，「全體委員」以法定或在任人數計算仍保留未知。' },
      { name: '公開會議出席紀錄樣本', state: '✓ 已收錄 1 筆', stateType: 'ok', note: '已收錄第 621 次會議首頁出席計數（10 人），不含表決當下細節。' },
    ],
    sources: [
      { label: '中央選舉委員會組織法（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0000153' },
      { label: '中選會會議規則（中選會法規）', url: 'https://law.cec.gov.tw/LawContent.aspx?id=GL000302' },
      { label: '中選會第 621 次會議紀錄 PDF', url: 'https://web.cec.gov.tw/api/file/abac8f0d-253f-4245-a88e-4d39994efe04.pdf#page=1' },
    ],
    simScenario: 'single-cec-stalled',
    simTitle: '實測「中選會缺額」單點承壓 vs. 與大法官雙重鎖死',
    simDesc: '載入中選會僅剩 4 席的合成情境：先看憲法法庭正常時仍有救濟路徑，再試著同步調降大法官人數，觀察風險如何升級為雙重鎖死。',
    limits: [
      '在任人數來自 2026-12-15 的官網快照，尚未建立每日自動更新與逐案表決管線。',
      '通用門檻算術不等於正式法律效力判定；分母解釋存在爭議時一律標示未知。',
    ],
  },
  {
    id: 'risk-court',
    num: '02',
    title: '憲法救濟失能風險',
    domain: '司法救濟・憲法法庭（大法官）',
    status: '◆ 在任 8 / 15',
    statusType: 'ready',
    focus: '追蹤大法官在任人數與評議／宣告門檻，檢視憲政爭議最終救濟網是否暢通。',
    question: '當憲法法庭因缺額或門檻變動無法做成裁判時，憲政爭議還剩下哪些合法修復路徑？',
    chips: ['大法官在任人數', '評議與宣告門檻', '救濟管道暢通度'],
    keywords: '憲法 大法官 憲法法庭 司法 救濟 評議 門檻 違憲',
    steps: [
      { title: '區分憲法法定總額與實際在任人數', desc: '追蹤大法官法定 15 人編制中，實際在任人數與任期屆滿時間節點。' },
      { title: '對照現行憲法訴訟法評議與宣告門檻', desc: '核對修法前後之最低參與評議與違憲宣告人數要求，並保留不同法律見解與暫時處分紀錄。' },
      { title: '檢驗跨機關爭議之最終救濟能力', desc: '憲法法庭不只是單一機關，更是其他獨立機關與院際爭議的最終救濟網；若其受限，將放大全系統風險。' },
    ],
    counterExamples: [
      '立法院依法審查並否決大法官被提名人，本身屬憲法職權，不自動構成違憲或失能。',
      '案件審理時間較長或合憲判決結果不符合特定立場，不等於司法救濟失能。',
    ],
    indicators: [
      { name: '憲法所定人數與任期', state: '✓ 真實 · 法源', stateType: 'ok', note: '憲法增修條文第 5 條：大法官 15 人，任期 8 年，個別計算，不得連任。' },
      { name: '在任大法官人數', state: '✓ 真實 · 至 2026-07', stateType: 'ok', note: '司法院憲法法庭統計月報記載 2024 年 11 月至 2026 年 7 月大法官人數為 8 人（法定 15 人）。' },
      { name: '2026 年 8 月以後的人數', state: '? 未知', stateType: 'unknown', note: '找不到 8 月以後的官方人數；憲法法庭網站 2026-12-15 連線逾時。查不到不等於沒有變動。' },
      { name: '評議與宣告門檻', state: '? 適用門檻未知', stateType: 'unknown', note: '憲法訴訟法第 30 條條文（現有總額 2/3 參與、不得低於 10 人）與 114 年憲判字第 1 號（宣告部分規定失效）並存，各方見解不同；本站不判斷何者適用。' },
      { name: '規則變更時間線', state: '◆ 部分接入 · 2026-12-15', stateType: 'ready', note: '雷達頁「機關現況快照」的時間線列出憲法增修條文第 5 條、憲法訴訟法 2025-01-23 修正版本與 114 年憲判字第 1 號；更早的修正紀錄尚未讀取，標為未知。' },
      { name: '跨機關救濟依賴模型', state: '✓ 合成模型就緒', stateType: 'ok', note: '已納入多機關憲政連鎖模擬器，可實測救濟網斷裂效應。' },
    ],
    sources: [
      { label: '司法院憲法法庭官方網站', url: 'https://cons.judicial.gov.tw/' },
      { label: '全國法規資料庫（憲法訴訟法）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030159' },
      { label: '114 年憲判字第 1 號判決摘要（司法院）', url: 'https://www.judicial.gov.tw/tw/cp-1887-1463845-a7c4a-1.html' },
      { label: '德國基本法第 93 條（比較法參考）', url: 'https://www.gesetze-im-internet.de/gg/art_93.html' },
    ],
    simScenario: 'cec-court-lock',
    simTitle: '實測「大法官缺額 × 中選會」雙重鎖死效應',
    simDesc: '在多機關模擬器中觀察：當大法官跌破假設評議門檻時，獨立機關的爭議為何會失去最終憲法救濟網。',
    limits: [
      '在任人數來自統計月報，只到 2026 年 7 月；之後保留未知，也尚未接入收案與裁判統計。',
      '比較法案例（如德國 2024 憲法法院改革）須明示兩院制差異，不可直接照搬套用於台灣。',
    ],
  },
  {
    id: 'risk-leg',
    num: '03',
    title: '立法程序失真風險',
    domain: '國會程序・立法院議案與表決',
    status: '? 現況待查',
    statusType: 'unknown',
    focus: '追蹤議案提案、委員會審議、表決版本與時間戳是否透明且完整可追溯。',
    question: '人民能否在合理時間內核對法案從提案、修正動議到三讀表決的完整版本差異？',
    chips: ['議案版本差異', '委員會審議紀錄', '表決與時間戳'],
    keywords: '立法 立法院 國會 議案 法案 三讀 委員會 表決 版本',
    steps: [
      { title: '以官方 15 碼議案編號串聯生命週期', desc: '依立法院 BillNo 規則（保留前導零與子案碼），連結提案（ID20）與委員會審議（ID46）紀錄。' },
      { title: '核對逐階段版本與公開時間戳', desc: '分開記錄提案、委員會審查、協商、院會修正動議、三讀、公布與生效日期，不混為一談。' },
      { title: '優先連結既有成熟開源工具', desc: '遵循 Adopt First 原則，優先檢驗並銜接 LawTrace、Dataly 與立法院開放資料目錄，避免重造搜尋引擎。' },
    ],
    counterExamples: [
      '開放資料集暫缺某筆紀錄，不等於該法定程序未發生，須先標記「資料缺口」。',
      '法案內容具高度政治爭議但程序公開可查，屬正常民主辯論而非程序失真。',
    ],
    indicators: [
      { name: '立法院官方資料目錄與授權', state: '✓ 已核目錄', stateType: 'ok', note: '已查核 ID20 / ID46 欄位與政府資料開放授權第 1 版。' },
      { name: 'ID46 JSON 實際讀取', state: '✓ 真實 · 2026-12-15', stateType: 'ok', note: '第 11 屆第 5 會期樣本回傳 dataList，含屆別、會期、會議編號、議案編號、案由與文件連結；授權為政府資料開放授權條款第 1 版。' },
      { name: '議案編號匹配率與缺值', state: '? 未知', stateType: 'unknown', note: '目前只用瀏覽器讀取樣本，尚未批次抓取，也未與 ID20 計算匹配率。' },
      { name: '報告事項（ID23）與討論決議（ID24）對照鍵', state: '? 待補對照證據', stateType: 'unknown', note: '公開欄位未列 billNo，不可假設直接關聯。' },
      { name: '程序繞行（未經委員會審查即進入院會）', state: '? 規則待資料實測', stateType: 'unknown', note: '候選指標：統計未經委員會審查、逕付二讀或不經討論的議案比例，並與歷年同類程序比較。ID20 的議案狀態欄位可能值尚未實測（2026-12-15 試讀失敗），在欄位確認前不寫判斷規則；ID46 查無某案也可能只是資料缺口。' },
    ],
    sources: [
      { label: '立法院開放資料目錄', url: 'https://data.ly.gov.tw/catelog.action' },
      { label: '官方 15 碼議案編號規則 PDF', url: 'https://data.ly.gov.tw/BillNo.pdf' },
      { label: 'LawTrace 立法歷程（g0v / OpenFun）', url: 'https://lawtrace.tw/' },
    ],
    simScenario: 'baseline-healthy',
    simTitle: '比較正常程序與僵局情境下的憲政連動',
    simDesc: '進入憲政連鎖模擬器，對照正常審議與逾期未表決在不同機關組合下的系統影響。',
    limits: [
      '已用瀏覽器讀到 ID46 樣本，但專案命令列網路連不到立法院網站，自動抓取與欄位完整性檢驗尚未建立。',
      '衍生平台（如民間或國會辦公室整理站）僅列候選參考，須回溯立法院原始公報核對。',
    ],
  },
  {
    id: 'risk-cascade',
    num: '04',
    title: '跨機關連鎖僵局風險',
    domain: '憲政韌性・大法官 × 中選會 × NCC',
    status: '◆ 合成模型就緒',
    statusType: 'ready',
    focus: '追蹤同一提名同意僵局同時衝擊多個獨立機關與憲法法庭時，如何引發系統性失能。',
    question: '當 NCC、中選會與憲法法庭同時面臨缺額與高門檻，系統性危機何時觸發？哪些備援既能修復又不破壞監督？',
    chips: ['共同原因失效', '救濟網斷裂', '合法備援與反向風險'],
    keywords: '權力 制衡 連鎖 僵局 NCC 中選會 大法官 備援 韌性 獨立機關 提名 同意',
    steps: [
      { title: '盤點共同依賴節點（提名 × 同意）', desc: '憲法法庭、中選會與 NCC 均高度依賴同一組行政提名與國會同意程序，存在「共同原因失效」風險。' },
      { title: '區分單點承壓 vs. 多機關雙重／三重鎖死', desc: '單一機關缺額尚可透過司法救濟或修法處理；若大法官同步受限，最終救濟網即告斷裂。' },
      { title: '檢驗合法備援與反向行政濫用風險', desc: '比較有限延任、預審備援名單與替代選任；同時把「無期限行政單方代理」標為反向監督失衡風險。' },
      { title: '政黨角色互換對稱檢驗', desc: '將執政與在野陣營角色互換後重新運算，確保所有風險規則對各方完全一致。' },
    ],
    counterExamples: [
      '正常任期輪替且提名審查順利完成時，不會觸發連鎖失能。',
      '啟動附法定落日條款的有限延任或預審備援名單，可阻斷連鎖並維持國會監督。',
      '為求快速補位而開放「無期限行政單方代理」並非解方，反而製造規避國會監督的反向風險。',
    ],
    indicators: [
      { name: '大法官 × 中選會 × NCC 連鎖引擎', state: '✓ 已實作驗證', stateType: 'ok', note: '已建立 7 組合成連鎖情境並通過自動化政黨對稱測試。' },
      { name: '5 種合法備援利弊比較框架', state: '✓ 已建置完成', stateType: 'ok', note: '涵蓋正當性、獨立性、落日條件與濫用風險。' },
      { name: '人事與規則變更時間線', state: '◆ 部分接入 · 2026-12-15', stateType: 'ready', note: '快照時間線並列各機關的缺額起訖與法規版本日期，例如 NCC 至少自 2026 年 8 月起 0 / 7 人、NCC 組織法 2024-11-27 修正；修正內容與更早沿革未讀取，標為未知。' },
      { name: '各機關真實在任人數', state: '◆ 部分接入 · 2026-12-15', stateType: 'ready', note: 'NCC 在任 0 / 7、中選會官網列 8 人、大法官至 2026 年 7 月在任 8 / 15（皆為真實），大法官 8 月以後人數未知。模擬器數值仍是合成情境，見雷達頁「機關現況快照」。' },
    ],
    sources: [
      { label: '系統性民主風險研究紀錄（RESEARCH.md）', url: 'https://github.com/seasu/democratic-risk-engine/blob/main/RESEARCH.md' },
      { label: '多機關連鎖引擎原始碼（resilience.js）', url: 'https://github.com/seasu/democratic-risk-engine/blob/main/docs/assets/resilience.js' },
      { label: '司法院憲法法庭', url: 'https://cons.judicial.gov.tw/' },
      { label: '學理：Tushnet〈Constitutional Hardball〉（2004，憲法強硬球）', url: 'https://hls.harvard.edu/bibliography/constitutional-hardball' },
      { label: '學理：Bermeo〈On Democratic Backsliding〉（2016，行政擴權）', url: 'https://www.journalofdemocracy.org/articles/on-democratic-backsliding/' },
      { label: '學理：Weyland 評《Tyranny of the Minority》（2023，獨立機關作為防線）', url: 'https://revista.drclas.harvard.edu/a-review-of-tyranny-of-the-minority-why-american-democracy-reached-the-breaking-point' },
    ],
    simScenario: 'tri-organ-cascade',
    simTitle: '立即模擬：大法官 × 中選會 × NCC × 預算連鎖危機',
    simDesc: '直接載入三機關同時缺額加上公共資訊受限的系統危機情境，並測試切換合法備援或互換政黨角色的效果。',
    limits: [
      '目前模擬器為「條件式合成壓力測試」，用以展示依賴結構與修復取捨，不等於即時預警或違法認定。',
      '尚未納入監察院、考試院等其他憲政機關之個別法定條文細部差異。',
      '「憲法強硬球」、「行政擴權」等學理概念來自美國與比較政治研究，本站只借來描述規則與程序事件，不用來判斷任何政黨或人物的意圖；台灣是半總統制，不能直接套用。',
    ],
  },
  {
    id: 'risk-budget',
    num: '05',
    title: '關鍵預算與公共資訊風險',
    domain: '預算監測・公共資訊可及性為首案',
    status: '? 研究架構中',
    statusType: 'unknown',
    focus: '區分預算原案、刪減、凍結與解凍，雙向檢視必要公共資訊觸及受損或不當宣傳風險。',
    question: '預算變動究竟只是合理節流、暫時凍結，還是已實際削弱必要公共資訊觸及與機關執行能力？',
    chips: ['原案 / 法定 / 執行', '刪減 vs. 凍結', '替代渠道與雙向反證'],
    keywords: '預算 刪減 凍結 解凍 宣導 媒體 公共資訊 可及性 主計 審計',
    steps: [
      { title: '分離預算版本與資源限制類型', desc: '嚴格區分「原提案、審議、法定預算、執行與決算」，絕不把「凍結（可解凍）」與「刪減」混算。' },
      { title: '檢驗同口徑基準與替代傳播渠道', desc: '核對年度、科目移轉與一次性支出，並檢查官方網站、直接通知、公共媒體等替代渠道是否已維持服務。' },
      { title: '雙向證據檢視（不設任意百分比紅線）', desc: '同時觀測兩端風險：必要公共資訊觸及下降／澄清受限，以及預算膨脹下的不當政治宣傳與媒體獨立性風險。' },
    ],
    counterExamples: [
      '預算刪減或凍結本身不等於功能受損——若效率提升或替代渠道維持觸及，即為正常反例。',
      '預算大幅增加不等於民主健全——也可能伴隨浪費、採購不透明或不當政治宣傳風險。',
      '絕不使用未經實證的「刪減超過 X% 即危機」作為武斷紅線。',
    ],
    indicators: [
      { name: '跨領域預算風險監測研究框架', state: '✓ 研究方法已定', stateType: 'ok', note: '已確認首案為「公共資訊可及性」與雙向證據準則。' },
      { name: '115 / 116 年度官方預算審議與凍結明細', state: '? 待逐筆查核', stateType: 'unknown', note: '新聞轉載數字未逐筆核對官方文件，不列為事實。' },
      { name: 'NCC 115 年度基本行政經費', state: '◇ 機關自述', stateType: 'unknown', note: 'NCC 2026-08-17 新聞稿稱 8 至 12 月基本行政維持經費 5,782.3 萬元遭全數刪除；尚未比對立法院議決與預算書。' },
      { name: '實際服務觸及與替代渠道證據', state: '? 待建立首案', stateType: 'unknown', note: '待建立首筆來源可追溯之預算事件與功能影響紀錄。' },
    ],
    sources: [
      { label: '行政院主計總處（中央政府總預算）', url: 'https://www.dgbas.gov.tw/' },
      { label: '審計部公開決算審核報告', url: 'https://www.audit.gov.tw/' },
      { label: '政府資料開放平臺', url: 'https://data.gov.tw/' },
    ],
    simScenario: 'budget-cut-counterexample',
    simTitle: '實測「預算刪減反例」vs.「疊加 NCC／選務缺額」',
    simDesc: '先看預算縮減但有替代渠道為何不構成危機，再切為「缺乏替代渠道＋NCC 缺額」，觀察資訊韌性雙重夾擊。',
    limits: [
      '目前僅確立研究方法與合成情境模型，尚未驗證主計總處或開放預算資料集之實際欄位與授權。',
      '任何功能影響均保留因果不確定性，不以單一預算變動推定特定政治動機。',
    ],
  },
];

/* ===========================================================
   1. View Router & Risk Radar / Detail Renderer (Mobile-First)
   =========================================================== */
let activeRiskId = null;
let loadCascadePreset = null;

function setView(paneName, opts = {}) {
  const panes = document.querySelectorAll('.view-pane');
  panes.forEach(p => {
    const match = p.dataset.pane === paneName;
    p.classList.toggle('is-active', match);
    p.hidden = !match;
  });

  const navView = paneName === 'detail' ? 'radar' : paneName;
  document.querySelectorAll('.mode-tab').forEach(tab => {
    const active = tab.dataset.view === navView;
    tab.classList.toggle('is-active', active);
    if (active) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  });

  if (opts.scrollTarget) {
    const targetEl = document.querySelector(opts.scrollTarget);
    if (targetEl) targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
  } else if (!opts.preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }
}

function setDetailTab(tabName) {
  document.querySelectorAll('.dtab').forEach(btn => {
    const active = btn.dataset.dtab === tabName;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.dpanel').forEach(panel => {
    const active = panel.dataset.dpanel === tabName;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
}

function openRiskDetail(riskId, pushHash = true) {
  const risk = RISKS.find(r => r.id === riskId);
  if (!risk) return;
  activeRiskId = risk.id;

  document.getElementById('detail-code').textContent = `RISK ${risk.num} / 05`;
  document.getElementById('detail-domain').textContent = risk.domain;
  const statusEl = document.getElementById('detail-status');
  statusEl.textContent = risk.status;
  statusEl.dataset.type = risk.statusType;
  document.getElementById('detail-title').textContent = risk.title;
  document.getElementById('detail-question').textContent = risk.question;

  // Sub-panel 1: Evaluation logic + counter-examples
  const stepsEl = document.getElementById('detail-steps');
  stepsEl.replaceChildren(
    ...risk.steps.map((s, idx) => {
      const li = document.createElement('li');
      const num = document.createElement('span');
      num.className = 'step-num';
      num.textContent = `0${idx + 1}`;
      const body = document.createElement('div');
      const h = document.createElement('strong');
      h.textContent = s.title;
      const p = document.createElement('p');
      p.textContent = s.desc;
      body.append(h, p);
      li.append(num, body);
      return li;
    })
  );

  const counterEl = document.getElementById('detail-counter');
  counterEl.replaceChildren(
    ...risk.counterExamples.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    })
  );

  // Sub-panel 2: Indicators & Sources
  const indEl = document.getElementById('detail-indicators');
  indEl.replaceChildren(
    ...risk.indicators.map(ind => {
      const card = document.createElement('div');
      card.className = 'indicator-row';
      card.dataset.state = ind.stateType;
      const head = document.createElement('div');
      head.className = 'ind-head';
      const name = document.createElement('strong');
      name.textContent = ind.name;
      const badge = document.createElement('span');
      badge.className = 'ind-badge';
      badge.textContent = ind.state;
      head.append(name, badge);
      const note = document.createElement('p');
      note.textContent = ind.note;
      card.append(head, note);
      return card;
    })
  );

  const srcEl = document.getElementById('detail-sources');
  srcEl.replaceChildren(
    ...risk.sources.map(src => {
      const a = document.createElement('a');
      a.href = src.url;
      a.textContent = `${src.label} ↗`;
      return a;
    })
  );

  // Sub-panel 3: Simulation Bridge
  document.getElementById('detail-sim-title').textContent = risk.simTitle;
  document.getElementById('detail-sim-desc').textContent = risk.simDesc;
  const launchBtn = document.getElementById('detail-launch-sim');
  launchBtn.onclick = () => {
    if (typeof loadCascadePreset === 'function') {
      loadCascadePreset(risk.simScenario);
    }
    history.replaceState(null, '', '#stress-lab');
    setView('lab');
  };

  // Sub-panel 4: Limitations
  const limEl = document.getElementById('detail-limits');
  limEl.replaceChildren(
    ...risk.limits.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    })
  );

  setDetailTab('logic');
  setView('detail');
  if (pushHash && location.hash !== '#' + risk.id) {
    history.pushState(null, '', '#' + risk.id);
  }
}

function renderRiskCards(query = '') {
  const container = document.getElementById('cards');
  const q = query.trim().toLowerCase();
  const matched = RISKS.filter(r => {
    if (!q) return true;
    const hay = [r.title, r.domain, r.focus, r.keywords, ...r.chips].join(' ').toLowerCase();
    return hay.includes(q);
  });

  container.replaceChildren(
    ...matched.map(risk => {
      const card = document.createElement('article');
      card.className = 'risk-card';
      card.dataset.risk = risk.id;
      card.dataset.type = risk.statusType;

      const top = document.createElement('div');
      top.className = 'risk-card-top';
      const code = document.createElement('span');
      code.className = 'risk-num';
      code.setAttribute('lang', 'en');
      code.textContent = risk.num;
      const badge = document.createElement('span');
      badge.className = 'status-badge';
      badge.dataset.type = risk.statusType;
      badge.textContent = risk.status;
      top.append(code, badge);

      const title = document.createElement('h3');
      title.textContent = risk.title;

      const domain = document.createElement('p');
      domain.className = 'risk-domain';
      domain.textContent = risk.domain;

      const focus = document.createElement('p');
      focus.className = 'risk-focus';
      focus.textContent = risk.focus;

      const chipRow = document.createElement('ul');
      chipRow.className = 'chip-row';
      chipRow.setAttribute('aria-label', '關鍵指標');
      for (const c of risk.chips) {
        const li = document.createElement('li');
        li.textContent = c;
        chipRow.append(li);
      }

      const link = document.createElement('a');
      link.href = '#' + risk.id;
      link.className = 'card-cta';
      link.setAttribute('aria-label', `查看「${risk.title}」評估方式`);
      link.innerHTML = '<span>查看評估方式</span><b aria-hidden="true">→</b>';
      link.addEventListener('click', e => {
        e.preventDefault();
        openRiskDetail(risk.id, true);
      });

      card.append(top, title, domain, focus, chipRow, link);
      return card;
    })
  );

  const count = document.getElementById('count');
  count.textContent = matched.length
    ? `顯示 ${matched.length} / ${RISKS.length} 項核心風險`
    : '找不到符合條件的風險項目，請嘗試「中選會」、「大法官」、「NCC」或「預算」。';
}

function handleRoute() {
  const hash = location.hash || '#dashboard';
  if (RISKS.some(r => '#' + r.id === hash)) {
    openRiskDetail(hash.slice(1), false);
    return;
  }
  if (hash === '#reality') {
    setView('radar', { scrollTarget: '#reality' });
    return;
  }
  if (hash === '#lab' || hash === '#stress-lab') {
    setView('lab');
    return;
  }
  if (['#research', '#personal', '#about', '#status'].includes(hash)) {
    setView('vault', { scrollTarget: hash === '#research' ? null : hash });
    return;
  }
  setView('radar');
}

document.getElementById('detail-back').addEventListener('click', () => {
  history.pushState(null, '', '#dashboard');
  setView('radar');
});

document.querySelectorAll('.dtab').forEach(btn => {
  btn.addEventListener('click', () => setDetailTab(btn.dataset.dtab));
});

document.querySelectorAll('.mode-tab').forEach(tab => {
  tab.addEventListener('click', e => {
    e.preventDefault();
    const href = tab.getAttribute('href');
    history.pushState(null, '', href);
    handleRoute();
  });
});

document.getElementById('brand-home').addEventListener('click', e => {
  e.preventDefault();
  history.pushState(null, '', '#dashboard');
  setView('radar');
});

document.getElementById('filter').addEventListener('input', e => {
  renderRiskCards(e.target.value);
});

window.addEventListener('hashchange', handleRoute);
renderRiskCards();

/* ===========================================================
   2. Personal Learning Progress Shortcut
   =========================================================== */
function refreshShortcut() {
  const done = typeof getLearningProgress === 'function' ? getLearningProgress() : 0;
  const earned = done >= 3;
  const shortcut = document.getElementById('shortcut');
  if (shortcut) shortcut.hidden = !earned;
  const statusEl = document.getElementById('learning-status');
  if (statusEl) {
    statusEl.textContent = earned
      ? '已取得「證據追跡者」。你的憲政連鎖模擬捷徑已開啟。'
      : '完成《失落的一席》可在這裡收藏觀測捷徑；未通關仍可直接使用所有公開工具。';
  }
  const progressLabel = document.getElementById('obs-progress-label');
  if (progressLabel) {
    progressLabel.textContent = done
      ? `本機修煉進度：已完成 ${done} / 6 站`
      : '本機修煉進度：0 / 6 站（免通關可自由查閱）';
  }
  document.querySelectorAll('#obs-chips i').forEach((dot, idx) => {
    dot.classList.toggle('done', idx < done);
  });
}
refreshShortcut();
window.addEventListener('pageshow', refreshShortcut);
window.addEventListener('storage', refreshShortcut);

/* ===========================================================
   3. Official Snapshot + Evidence Loader (with clean offline fallback)
   =========================================================== */
const STATUS_TYPES = { '真實': 'real', '假設': 'assumed', '未知': 'unknown' };
const VERIFICATION_LABELS = {
  source_checked: '已核對官方原文',
  corroborated: '已交叉核對',
  disputed: '有爭議',
  unverified: '尚未核實',
  unknown: '查不到',
};

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + ' unavailable');
  return response.json();
}

const TIMELINE_TYPES = { staffing: '人事', rule: '規則' };

// Dated events first in date order; events with an unknown date go last.
function sortTimeline(events) {
  return [...events].sort((a, b) => {
    if (!a.date || !b.date) return (a.date ? 0 : 1) - (b.date ? 0 : 1);
    return a.date.localeCompare(b.date);
  });
}

function formatTimelineDate(event) {
  if (!event.date) return '日期未知';
  if (event.precision === 'month') {
    const [year, month] = event.date.split('-');
    return `${year} 年 ${Number(month)} 月`;
  }
  return event.date;
}

function renderTimeline(events, evidenceById) {
  const details = document.createElement('details');
  details.className = 'reality-timeline';
  const summary = document.createElement('summary');
  summary.textContent = `時間線（人事與規則變更，${events.length} 筆）`;
  const list = document.createElement('ol');
  for (const event of events) {
    const item = document.createElement('li');
    item.dataset.status = STATUS_TYPES[event.status] ?? 'unknown';
    item.dataset.type = event.type;
    const when = document.createElement('span');
    when.className = 'timeline-date';
    when.textContent = formatTimelineDate(event);
    const tag = document.createElement('span');
    tag.className = 'timeline-type';
    tag.textContent = TIMELINE_TYPES[event.type] ?? event.type;
    const text = document.createElement('p');
    text.textContent = event.event;
    const meta = document.createElement('p');
    meta.className = 'reality-meta';
    const badge = document.createElement('span');
    badge.className = 'reality-badge';
    badge.textContent = event.status;
    meta.append(badge);
    const sourced = event.evidenceIds.map(id => evidenceById.get(id)).find(record => record && record.source);
    const link = document.createElement('a');
    if (sourced) {
      link.href = sourced.source.url;
      link.textContent = `${sourced.source.publisher} ↗`;
    } else {
      link.href = '#research';
      link.textContent = '查過哪些地方';
    }
    meta.append(link);
    item.append(when, tag, text, meta);
    list.append(item);
  }
  details.append(summary, list);
  return details;
}

function renderSnapshot(snapshot) {
  const listEl = document.getElementById('reality-list');
  const statusEl = document.getElementById('reality-status');
  const evidenceById = new Map(snapshot.evidence.map(record => [record.id, record]));
  const cards = snapshot.organs.map(organ => {
    const card = document.createElement('article');
    card.className = 'reality-card';
    card.dataset.organ = organ.id;
    const title = document.createElement('h3');
    title.textContent = organ.name;
    const rows = document.createElement('dl');
    rows.className = 'reality-rows';
    for (const row of organ.rows) {
      const wrap = document.createElement('div');
      wrap.className = 'reality-row';
      wrap.dataset.status = STATUS_TYPES[row.status] ?? 'unknown';
      const label = document.createElement('dt');
      label.textContent = row.label;
      const value = document.createElement('dd');
      value.textContent = row.value;
      const meta = document.createElement('dd');
      meta.className = 'reality-meta';
      const badge = document.createElement('span');
      badge.className = 'reality-badge';
      badge.textContent = row.asOf ? `${row.status} · ${row.asOf}` : row.status;
      meta.append(badge);
      const sourced = row.evidenceIds.map(id => evidenceById.get(id)).find(record => record && record.source);
      const link = document.createElement('a');
      if (sourced) {
        link.href = sourced.source.url;
        link.textContent = `${sourced.source.publisher} ↗`;
      } else {
        link.href = '#research';
        link.textContent = '查過哪些地方';
      }
      meta.append(link);
      wrap.append(label, value, meta);
      rows.append(wrap);
    }
    card.append(title, rows);
    const events = sortTimeline((snapshot.timeline ?? []).filter(event => event.organ === organ.id));
    if (events.length) card.append(renderTimeline(events, evidenceById));
    return card;
  });
  listEl.replaceChildren(...cards);
  statusEl.textContent = `快照日期 ${snapshot.snapshotDate}。人數會變動，請以官方來源為準。`;
}

function renderEvidenceRecord(record) {
  const details = document.createElement('details');
  details.id = 'ev-' + record.id;
  const summary = document.createElement('summary');
  summary.textContent = record.source ? record.source.locator : '查不到官方來源（標示未知）';
  const claim = document.createElement('p');
  claim.textContent = record.claim;
  const metadata = document.createElement('p');
  metadata.className = 'ev-meta';
  const verification = VERIFICATION_LABELS[record.verification] ?? record.verification;
  metadata.textContent = record.source
    ? [verification, record.source.publisher, record.source.version, record.source.retrievedOn + ' 查閱'].filter(Boolean).join(' · ')
    : verification;
  const limits = document.createElement('ul');
  for (const note of record.limitations) {
    const item = document.createElement('li');
    item.textContent = note;
    limits.append(item);
  }
  details.append(summary, claim, metadata, limits);
  if (record.source) {
    const original = document.createElement('a');
    original.href = record.source.url;
    original.textContent = '查閱官方原文';
    details.append(original);
  }
  return details;
}

async function showEvidence() {
  const status = document.getElementById('evidence-status');
  const listEl = document.getElementById('evidence-list');
  const [snapshotResult, journeyResult] = await Promise.allSettled([
    fetchJson('institutions.json'),
    fetchJson('../journey/evidence.json'),
  ]);

  if (snapshotResult.status === 'fulfilled') {
    renderSnapshot(snapshotResult.value);
  } else {
    document.getElementById('reality-status').textContent = '暫時無法讀取機關現況快照，可直接查閱各風險頁的官方來源。';
  }

  const records = [
    ...(snapshotResult.status === 'fulfilled' ? snapshotResult.value.evidence : []),
    ...(journeyResult.status === 'fulfilled' ? journeyResult.value : []),
  ];
  if (!records.length) {
    status.textContent = '暫時無法讀取來源紀錄，可直接查閱下方官方來源。';
    return;
  }
  listEl.replaceChildren(...records.map(renderEvidenceRecord));
  const unknown = records.filter(record => !record.source).length;
  status.textContent = `已收錄 ${records.length} 筆來源紀錄` + (unknown ? `，其中 ${unknown} 筆查不到來源、標示未知` : '');
}
showEvidence();

/* ===========================================================
   4. Multi-Organ Constitutional Cascade Simulator
   =========================================================== */
function initCascadeLab() {
  const engine = window.dreResilience;
  const scenarioSelect = document.getElementById('mc-scenario');
  if (!engine || !scenarioSelect) return;

  const byId = id => document.getElementById(id);
  const sliders = {
    court: byId('mc-court'),
    cec: byId('mc-cec'),
    ncc: byId('mc-ncc'),
  };
  const unknowns = {
    court: byId('unk-court'),
    cec: byId('unk-cec'),
    ncc: byId('unk-ncc'),
  };
  const budgetSel = byId('mc-budget');
  const backupSel = byId('mc-backup');

  let swapped = false;
  let activeScenarioId = engine.CASCADE_SCENARIOS[0].id;

  const opts = engine.CASCADE_SCENARIOS.map(sc => {
    const opt = document.createElement('option');
    opt.value = sc.id;
    opt.textContent = `${sc.title}（${sc.tag}）`;
    return opt;
  });
  const customOpt = document.createElement('option');
  customOpt.value = 'custom';
  customOpt.textContent = '自訂參數（手動調整中）';
  // Status hint only. Disabled while inputs still match a preset so it cannot be chosen as a scenario.
  customOpt.disabled = true;
  opts.push(customOpt);
  scenarioSelect.replaceChildren(...opts);

  function showScenarioSelection() {
    const manual = !activeScenarioId;
    if (manual) customOpt.disabled = false;
    const next = manual ? 'custom' : activeScenarioId;
    if (scenarioSelect.value !== next) scenarioSelect.value = next;
    customOpt.disabled = !manual;
  }

  scenarioSelect.addEventListener('change', () => {
    const picked = scenarioSelect.value;
    if (!picked || picked === 'custom') {
      showScenarioSelection();
      return;
    }
    applyPreset(picked);
  });

  // Render 5 legal backup paths comparison inside collapsible drawer
  const backupGrid = byId('sr-backup-grid');
  if (backupGrid) {
    const order = ['acting_chair', 'limited_holdover', 'prevetted_reserve', 'alternate_selector', 'unlimited_executive_interim'];
    for (const key of order) {
      const b = engine.BACKUP_META[key];
      if (!b) continue;
      const card = document.createElement('article');
      card.className = 'backup-item' + (b.oversightRisk ? ' risk' : '');
      const h = document.createElement('h4');
      h.textContent = b.name;
      const dl = document.createElement('dl');
      for (const [dtText, ddText] of [
        ['民主正當性', b.legitimacy],
        ['獨立性', b.independence],
        ['期限與退場', b.sunset],
        ['濫用風險', b.abuseRisk],
      ]) {
        const dt = document.createElement('dt');
        dt.textContent = dtText;
        const dd = document.createElement('dd');
        dd.textContent = ddText;
        dl.append(dt, dd);
      }
      card.append(h, dl);
      backupGrid.append(card);
    }
  }

  function readParams() {
    return {
      courtSeats: unknowns.court.checked ? 'unknown' : Number(sliders.court.value),
      courtQuorum: 10,
      cecSeats: unknowns.cec.checked ? 'unknown' : Number(sliders.cec.value),
      cecQuorum: 6,
      nccSeats: unknowns.ncc.checked ? 'unknown' : Number(sliders.ncc.value),
      nccQuorum: 4,
      budgetInfo: budgetSel.value,
      backupMechanism: backupSel.value,
      actorLabels: swapped
        ? { executive: '乙陣營', legislature: '甲陣營' }
        : { executive: '甲陣營', legislature: '乙陣營' },
    };
  }

  function updateOrganNode(key, organ, max) {
    const node = byId('node-' + key);
    const pill = byId('pill-' + key);
    const bar = byId('bar-' + key);
    const stat = byId('stat-' + key);
    if (!node) return;
    node.dataset.state = organ.state;
    pill.textContent = organ.badge;
    if (key === 'budget') {
      const pct = organ.state === 'ok' ? 100 : organ.state === 'constrained' ? 28 : 0;
      bar.style.width = pct + '%';
      stat.textContent = organ.detail;
    } else {
      const pct = organ.seats === null ? 0 : Math.round((organ.seats / max) * 100);
      bar.style.width = pct + '%';
      stat.textContent =
        organ.seats === null
          ? `在任人數未知（假設門檻 ${organ.quorum} 席）`
          : `${organ.seats} / ${max} 席（假設門檻 ${organ.quorum} 席）`;
    }
  }

  function renderCascade() {
    const params = readParams();
    byId('val-court').textContent = unknowns.court.checked ? '未知' : `${sliders.court.value} / 15 席`;
    byId('val-cec').textContent = unknowns.cec.checked ? '未知' : `${sliders.cec.value} / 11 席`;
    byId('val-ncc').textContent = unknowns.ncc.checked ? '未知' : `${sliders.ncc.value} / 7 席`;

    sliders.court.disabled = unknowns.court.checked;
    sliders.cec.disabled = unknowns.cec.checked;
    sliders.ncc.disabled = unknowns.ncc.checked;

    const res = engine.evaluateConstitutionalCascade(params);
    const out = byId('sr-output');
    out.dataset.status = res.status;
    byId('sr-badge').textContent = res.badge;
    byId('sr-result').textContent = res.label;
    byId('sr-summary').textContent = res.summary;
    byId('sr-limit').textContent = res.limitations[0] || '';

    updateOrganNode('court', res.organs.court, 15);
    updateOrganNode('cec', res.organs.cec, 11);
    updateOrganNode('ncc', res.organs.ncc, 7);
    updateOrganNode('budget', res.organs.budget, 100);

    const alertsRoot = byId('mc-cascades');
    if (res.cascades.length) {
      alertsRoot.replaceChildren(
        ...res.cascades.map(c => {
          const item = document.createElement('div');
          item.className = 'cascade-item';
          item.dataset.severity = c.severity;
          const strong = document.createElement('strong');
          strong.textContent = c.title;
          const p = document.createElement('p');
          p.textContent = c.detail;
          item.append(strong, p);
          return item;
        })
      );
    } else {
      const calm = document.createElement('div');
      calm.className = 'cascade-item';
      calm.dataset.severity = 'ok';
      const strong = document.createElement('strong');
      strong.textContent = '未觸發跨機關連鎖失能';
      const p = document.createElement('p');
      p.textContent = '試著調降「大法官」與「中選會／NCC」任一組人數，或切換備援選項，觀察系統性連鎖效應。';
      calm.append(strong, p);
      alertsRoot.replaceChildren(calm);
    }

    const symNote = byId('symmetry-note');
    if (symNote) {
      symNote.textContent = swapped
        ? `已互換角色標籤：目前結果維持「${res.label}」，驗證規則對各方完全對稱。`
        : '對稱檢驗：互換執政／在野陣營視角，連鎖結果完全一致。';
    }

    showScenarioSelection();
  }

  function applyPreset(id) {
    const sc = engine.CASCADE_SCENARIOS.find(s => s.id === id) || engine.CASCADE_SCENARIOS[0];
    activeScenarioId = sc.id;
    const p = sc.params;
    unknowns.court.checked = p.courtSeats === 'unknown';
    unknowns.cec.checked = p.cecSeats === 'unknown';
    unknowns.ncc.checked = p.nccSeats === 'unknown';
    if (typeof p.courtSeats === 'number') sliders.court.value = String(p.courtSeats);
    if (typeof p.cecSeats === 'number') sliders.cec.value = String(p.cecSeats);
    if (typeof p.nccSeats === 'number') sliders.ncc.value = String(p.nccSeats);
    budgetSel.value = p.budgetInfo;
    backupSel.value = p.backupMechanism;
    renderCascade();
  }

  loadCascadePreset = applyPreset;

  for (const el of [...Object.values(sliders), ...Object.values(unknowns), budgetSel, backupSel]) {
    el.addEventListener('input', () => {
      activeScenarioId = '';
      renderCascade();
    });
    el.addEventListener('change', () => {
      activeScenarioId = '';
      renderCascade();
    });
  }

  const swapBtn = byId('swap-actors');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      swapped = !swapped;
      swapBtn.setAttribute('aria-pressed', String(swapped));
      byId('swap-label').textContent = swapped
        ? '角色視角：乙陣營（提名）／甲陣營（同意）'
        : '角色視角：甲陣營（提名）／乙陣營（同意）';
      renderCascade();
    });
  }

  applyPreset('baseline-healthy');
}
initCascadeLab();

/* ===========================================================
   5. Collapsible Low-Level Threshold Arithmetic Calculator
   =========================================================== */
(function initArithmeticLab() {
  const den = document.getElementById('den');
  const obs = document.getElementById('obs');
  const ratio = document.getElementById('ratio');
  if (!den || !obs || !ratio || typeof window.threshold !== 'function') return;

  const ratios = {
    majority: [1, 2, true],
    half: [1, 2, false],
    'two-thirds': [2, 3, false],
    all: [1, 1, false],
  };
  const labels = {
    met: '達假設算術門檻',
    not_met: '未達假設算術門檻',
    unknown: '未知（缺少資料）',
    invalid: '請輸入合理非負整數',
  };
  const badges = {
    met: '✓ 達門檻',
    not_met: '✕ 未達標',
    unknown: '? 未知',
    invalid: '! 格式不符',
  };

  function run() {
    const [numerator, divisor, strict] = ratios[ratio.value];
    const num = el => (el.value.trim() === '' ? null : el.valueAsNumber);
    const denominator = num(den);
    const observed = num(obs);
    const r = window.threshold({ denominator, observed, numerator, divisor, strict });
    document.getElementById('result').textContent = labels[r.status] || r.status;
    document.getElementById('result-badge').textContent = badges[r.status] || '? 未知';
    document.getElementById('lab-readout').dataset.status = r.status;
    document.getElementById('detail').textContent =
      r.required ? `在假設分母下至少需 ${r.required} 人；僅為算術示範，非法律規則。` : '';
    const pct =
      Number.isFinite(denominator) && denominator > 0 && Number.isFinite(observed) && observed >= 0
        ? Math.min(100, Math.max(0, (observed / denominator) * 100))
        : 0;
    document.getElementById('lab-bar').style.width = `${pct}%`;
  }

  for (const el of [den, obs, ratio]) el.addEventListener('input', run);
  run();
})();

/* ===========================================================
   6. Lazy STATUS.md Loader
   =========================================================== */
(function initStatusLog() {
  const statusEl = document.getElementById('status-log');
  if (!statusEl) return;
  fetch('https://raw.githubusercontent.com/seasu/democratic-risk-engine/main/STATUS.md')
    .then(r => (r.ok ? r.text() : Promise.reject()))
    .then(t => {
      statusEl.textContent = t;
    })
    .catch(() => {
      statusEl.textContent = '暫時無法直接載入，請點擊下方 GitHub 連結查閱最新進度。';
    });
})();

handleRoute();
