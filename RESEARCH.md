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
