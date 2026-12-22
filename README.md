# LUMIERE CINEMA

以電影購票為主題的 React 期末專題。深色背景、暖金色視覺、電影海報與響應式版面，提供從電影探索到模擬訂票的完整體驗。

## 本機執行

需求：Node.js 22.12 以上（建議 Node.js 24）。

```sh
npm ci
npm run dev
```

開啟終端機顯示的本機網址，預設為 http://127.0.0.1:5173。

```sh
npm test
npm run build
npm run preview
```

瀏覽器測試使用已安裝的 Google Chrome：

```sh
npm run test:e2e
```

## 功能

- 三組主打電影左右滑動輪播、10 部熱映電影、3 部即將上映電影。
- 片名搜尋、類型篩選、熱映／即將上映切換及空結果提示。
- 快速訂票、影城切換、依本機日期產生七天排片。
- 日期與場次選擇、60 席互動選位，每筆最多 6 席。
- 統一全票，每張 NT$ 350，依選位數量計算金額，無須填寫個人資料。
- 本機訂單保存、我的票券、重新整理後保留已訂座位。
- 儲存失敗處理、送出前重新檢查本機座位占用。
- 手機版、鍵盤操作、視窗焦點限制與減少動畫偏好支援。
- 九則演唱會、影集與電影消息可左右無限循環，兩側顯示淡化卡片；主打電影可直接開啟 YouTube 官方預告。

輪播元件位於 `src/Hero.jsx`，對應動畫位於 `src/hero.css`。

## 程式結構

| 檔案                       | 內容                                           |
| -------------------------- | ---------------------------------------------- |
| `src/main.jsx`             | App、Modal、Booking、TicketCard 元件與互動流程 |
| `src/data.js`              | 電影、影城、場次等示範資料                     |
| `src/booking.js`           | 票價、日期、選位驗證與 localStorage 存取       |
| `src/styles.css`           | 品牌視覺、動畫與響應式版面                     |
| `public/images/`           | 隨網站部署的海報與照片                         |
| `tests/booking.test.js`    | 價格、驗證、座位隔離與日期測試                 |
| `tests/e2e/cinema.spec.js` | Chrome 購票、保存與手機排版測試                |

## GitHub Pages

部署目標： https://princehuang1.github.io/lumiere-cinema/

1. 將專案推送至 `princehuang1/lumiere-cinema` 的 `main` 分支。
2. 儲存庫 Settings → Pages → Build and deployment → Source 選擇 **GitHub Actions**。
3. `.github/workflows/deploy.yml` 會在推送後執行安裝、單元測試、建置與部署。若首次推送時尚未啟用 Pages，啟用後到 Actions 重新執行工作流程。

Vite 的 `base: './'` 與不依賴伺服器路由的介面可支援 GitHub Pages 的儲存庫子路徑。原始碼與建置結果分離；不需把 `node_modules` 或 `dist` 提交至 Git。

## 示範限制

本網站為課堂展示，電影排片、影城與評分皆為本地示範資料，並非即時院線資訊。售出座位包含固定產生的示範座位及此瀏覽器已保存的訂單。

沒有資料庫、會員登入、實際付款、寄信或有效入場券。訂單使用 `localStorage`（key：`lumiere-orders-v1`）保存在目前瀏覽器與網站來源之下；清除網站資料會移除訂單，本機與 GitHub Pages 也不會共用訂單。跨裝置與不同瀏覽器不會同步，並不提供真正的併發鎖位保證。

## 視覺參考與素材來源

UI 參考 Dribbble 的深色電影探索與購票介面；版面、品牌與程式為本專題獨立實作：

- [Movie Ticket Booking App UI (Dark Mode) — Mohan](https://dribbble.com/shots/26732796-Movie-Ticket-Booking-App-UI-Dark-Mode)
- [Movie Discovery & Ticket App UI — Terabit Projects](https://dribbble.com/shots/26996572-Movie-Discovery-Ticket-App-UI-Premium-Cinema)
- 電影海報與沙丘主視覺：[TMDB](https://www.themoviedb.org/)。電影素材權利歸各自權利人所有，非本專題原創；本網站未獲 TMDB 認可或認證。
- 新增海報來源：[官方與公開素材清單](docs/ASSETS.md)。
- 影廳照片：[Unsplash](https://unsplash.com/photos/evlkOfkQ5rE)
- 字型：Google Fonts 的 Outfit 與 Noto Sans TC；無網路時使用系統字型。
- 圖示：Lucide。

## 期末展示與分工

第 10 組，黃柏瑞（B1229031），個人組，報告日期 12/24。

本專題使用 ChatGPT／Codex 協助架構、程式產生與修改、除錯、自動化測試、部署及文件整理，程式包含 AI 產生內容。本人負責題目與需求、片單與素材指定、介面修改決策、最終提交及現場展示。電影圖像屬第三方素材。

- [10 分鐘講稿與操作流程](docs/DEMO.md)
- [個人貢獻與 AI 使用說明](docs/CONTRIBUTION_AI.md)
- [展示與繳交檢查表](docs/SUBMISSION_CHECKLIST.md)

Windows 可雙擊 `啟動網站.cmd`，第一次會安裝依賴（需要網路及 Node.js），再啟動本機網站。不要直接雙擊 `dist/index.html`，請使用開發或預覽伺服器。
