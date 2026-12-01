# Bi·lingual Subjects

一個整合八個學科的雙語學習圖鑑，包含搜尋、發音、收藏、雙語例句，以及元素週期表與生物分類互動模組。

## 檔案結構

- `index.html`：單一主入口
- `styles.css`：視覺與響應式版面
- `app.js`：資料載入、搜尋、收藏與互動
- `*.csv`：八個學科資料（與主入口放在同一資料夾）
- `periodic.html`、`taxonomy.html`：原始互動學習模組
- `DESIGN.md`：設計系統與互動規格

## 使用方式

本頁以 `fetch()` 讀取同資料夾中的 CSV，因此請透過 GitHub Pages 或本機網站伺服器開啟，不要直接雙擊 `index.html`。

在 GitHub 儲存庫的 Settings → Pages，選擇由 `main` branch 根目錄部署即可。
