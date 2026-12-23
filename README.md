# 讓愛無限・讓夢飛行 6K 公益路跑

活動網站（GitHub Pages）與 Google Sheet 報名後台。

- `docs/`：網站本體。`config.js` 是平常要改的設定。
- `tools/build.py`：頁面內容，改完執行 `python3 tools/build.py`。
- `後台/`：Apps Script 程式與安裝說明。
- `bash tools/test-all.sh`：單元測試與瀏覽器整合測試（需要 Node 22 以上與 Google Chrome）。

正式上線前：填 `API_URL`、把 `build.py` 的 `PREVIEW` 改成 `False`、換網域時改 `BASE`。

圖示：[Phosphor Icons](https://phosphoricons.com)，MIT License。
