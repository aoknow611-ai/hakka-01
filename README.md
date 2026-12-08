# 山風作伴｜客語拼音與創作靈感工坊

純前端、免安裝依賴的響應式網頁，支援客語詞彙查詢、多語發音參考、歌曲靈感產生，以及瀏覽器本機收藏。

## 專案規劃與檔案

```text
.
├── index.html              # 網頁入口與各功能區塊
├── src/
│   ├── app.js               # 查詢、練習、產生企劃、篩選與本機儲存
│   └── style.css            # 桌機與手機版樣式
├── data/
│   ├── vocabulary.js        # 內建與可搜尋詞彙資料
│   └── prompts.js           # 靈感卡片資料
├── render.yaml              # Render Static Site Blueprint
├── .gitignore
└── README.md
```

詞彙採 JavaScript 模組陣列，每筆有 `term`、`meaning`、`four`、`hailu`、`pinyin`、`en`、`ja` 和 `tags` 欄位。訪客新增的詞彙與收藏使用 `localStorage`，留在該瀏覽器，不會上傳伺服器。歌曲企劃由頁面內的範本組合產生，不需要 API 金鑰。

## 本機啟動

請使用支援 ES modules 的本機靜態伺服器（不要直接以 `file://` 開啟）。例如已安裝 Node.js 時：

```bash
npx serve .
```

然後開啟終端機顯示的本機網址。也可以在 VS Code 使用 Live Server 開啟根目錄的 `index.html`。

## 推送至 GitHub

1. 在 GitHub 建立空白 repository。
2. 在專案根目錄開啟終端機，執行：

```bash
git init
git add index.html src data README.md .gitignore render.yaml
git commit -m "Build Hakka songwriting studio"
git branch -M main
git remote add origin https://github.com/你的帳號/你的repository.git
git push -u origin main
```

若資料夾已經是 Git repository，略過 `git init`，並先確認現有 remote 與分支設定。

## 部署至 Render Static Site

### 使用 Blueprint

1. 將 repository 推送至 GitHub。
2. 在 Render 選擇 **New → Blueprint**，連結該 GitHub repository。
3. Render 會讀取根目錄 `render.yaml`：服務類型為 Static Site、發佈根目錄 `.`，不需建置步驟。
4. 建立完成後，以 Render 提供的網址開啟網站。

### 手動建立

- **New → Static Site** 並連結 repository。
- **Root Directory**：留空（repository 根目錄）。
- **Build Command**：留空；這是原生 HTML、CSS、ES modules，不需編譯。
- **Publish Directory**：`.`。
- 推送到部署分支後，Render 會自動重新部署。

## 手動驗收清單

- [ ] 本機靜態伺服器能載入首頁、CSS 與 ES modules。
- [ ] 快速詞彙、精確查詢、複製與練習模式能正常操作。
- [ ] 未收錄詞會顯示 GoHakka 外部連結、複製搜尋詞與自訂詞卡表單；新增後重新整理仍可查到。
- [ ] 靈感主題／曲風篩選、隨機選項、企劃產生與完整 Prompt 複製可用。
- [ ] 靈感與企劃收藏在重新整理後保留，也能移除。
- [ ] 手機窄螢幕無水平溢位，導覽選單可開關。
- [ ] GitHub Actions 或 Render 建置前，確認提交內容不含機密或個人暫存資料。
- [ ] Render Static Site 發佈目錄是 `.`，網站入口為根目錄 `index.html`。

## 資料與發音說明

此工具的客語拼音與多語發音參考用於學習與創作發想。內建拼音是示例，客語腔調、詞彙讀法及轉寫慣例可能因地區或教材而異；請以熟悉該腔的講者、GoHakka 客語辭典及可靠學習資源核對。英文、日文欄位提供發音或語意近似參考，並非逐字翻譯。AI 音樂工具產生的客語語音也可能需要依需求微調。
