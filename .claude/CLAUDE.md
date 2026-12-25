# linmyself：林彥光的個人網站

純靜態網站（HTML、CSS、JS，沒有框架、沒有建置步驟），發佈在 GitHub Pages：https://robbinlin.github.io/linmyself/

## 分支

- `main`：網站原始檔，根目錄就是網站。
- `gh-pages`：線上版本，內容等於 `main` 去掉 `.claude/`。
- `wip/wild-rebuild-lab`：施工工作區的備份，裡面有設計規格、內容清單、驗收與檢查腳本、施工紀錄。接續工作前先讀它的 `README.md`，目前進度、還沒做的事、還原與發佈的指令都在那裡。
- `backup/v1-before-wild`：重做前的舊版網站。

## 改動網站時

1. 先讀 `wip/wild-rebuild-lab` 分支的 `lab/CONTRACT.md` 與 `lab/CONTENT.md`。網站上的事實只能出自 `CONTENT.md`，規則以 `CONTRACT.md` 為準。
2. 改完把快取版號 `?v=<UTC 年月日時分>` 換新：`index.html`、`publications.html`、`app.js` 裡的 `V`，以及工作區 `tools/build_pubs.py` 裡的 `V`。
3. 發佈分兩步：先提交到 `main`，再把 `main` 去掉 `.claude/` 的內容提交到 `gh-pages`。
4. 上線後用版號確認線上已經換新，再看桌機與手機畫面。

## 檢查時

- 每個 canvas 場景都要在裝置像素比 1 和 2 各看一次。
- 截圖要等動畫停下來再拍；網址加 `?still=1` 會直接顯示完成畫面。
- 目前只在 Chromium 檢查過，Safari 與 Firefox 尚未實測。

## 工作方式

- 一律用繁體中文回覆。
- 用量有限：一次只開一個代理，小改動直接做；大工程先規劃，執行交給較省的模型，最後再審查驗收。
- 沒有明確要求就不要開 pull request。
- 雪地照的車牌必須維持處理過的版本，原始照片不要推上任何分支。
- 「工具」區有一張私人工具卡：內容加密在 `vault.bin`，只有用擁有者的私人連結開過的裝置才會顯示。它的名稱、網址、截圖和金鑰都不可以寫進任何會推上去的檔案或提交訊息；要修改這張卡，先請擁有者提供私人連結，做法在 `wip/wild-rebuild-lab` 的 `README.md`。
