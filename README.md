# Bi·lingual Subjects

一個整合八個完整學科空間的 Saturn 雙語學習入口。科目在同一個主頁切換，每一科仍保留原本的視覺、搜尋、發音、收藏、閃卡與專屬互動工具。

## 檔案結構

- `index.html`：單一主入口
- `styles.css`：視覺與響應式版面
- `app.js`：同頁科目切換、網址狀態、載入與內容高度協調
- `*.csv`：八個學科資料（與主入口放在同一資料夾）
- `biology.html`、`chemistry.html`、`physics.html`、`math.html`、`geography.html`、`humanities.html`、`language-arts.html`、`business.html`：保留原始設計的學科空間
- `periodic.html`、`taxonomy.html`：原始互動學習模組
- `DESIGN.md`：設計系統與互動規格

## 使用方式

各學科頁以 `fetch()` 讀取同資料夾中的 CSV，因此請透過 GitHub Pages 或本機網站伺服器開啟，不要直接雙擊 `index.html`。

在 GitHub 儲存庫的 Settings → Pages，選擇由 `main` branch 根目錄部署即可。
