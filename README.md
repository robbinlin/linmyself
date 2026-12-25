# 網站重做的工作區備份與目前進度

這個分支不是網站本體，而是施工工作區的備份，供之後接續。網站本體在 `main`，線上版本在 `gh-pages`，重做前的舊版在 `backup/v1-before-wild`。

## 目前進度（2026-12-25）

- 「一鏟一面」黃色海報版（`lab/builds/a-poster`）已完成並上線：https://robbinlin.github.io/linmyself/
- 網站內容最後一次改動是 `main` 的 `12b2429`，快取版號 `?v=202612251051`。`main` 另有 `.claude/CLAUDE.md`（給 Claude Code 讀的專案說明，不會發佈到線上）。
- 上線後的修改，都已上線：
  - 修正高解析螢幕上「光」字放大到一半變成整片黃色。
  - 「一路走來」的資料科學家改為 2007 至今；審稿期刊拿掉 IJERPH（著作清單沒有動）。
  - 「工具」區加入第四個工具「學術研究者雷達」。首頁下方的工具數字依擁有者的決定顯示 4（4 個自己做的工具）。
  - 「工具」區另有一張私人工具卡，只有用私人連結開過的裝置看得到（見下方「私人工具卡」）。
- 每個階段做了什麼、怎麼驗的，記在 `lab/builds/a-poster/NOTES.md`（第 1 到第 7 階段）。

## 還沒做的

- 「文章分享」與「個人心得」兩個區塊：等內容。
- 瀏覽器只檢查過 Chromium，Safari 與 Firefox 尚未實測。
- 水彩那一段的每格耗時只在無頭瀏覽器（軟體繪圖）量過，約 26–35 毫秒。
- 略過未查的兩項：數字只有一位數時的落點寬度、視窗寬度跨過 1024 px 時的重新排版。

## 這個分支放了什麼

- `lab/BRIEF.md`、`lab/CONTRACT.md`、`lab/CONTENT.md`、`lab/JUDGES.md`：設計規格、規則與內容清單。網站上的事實只能出自 `CONTENT.md`，規則以 `CONTRACT.md` 為準。
- `lab/builds/a-poster`：上線的版本。
  - `site/`：網站檔案，與 `main` 的根目錄相同（少一張 `img/portrait-snow-full.webp`，見下方「未放入」）。
  - `DIRECTOR.md`、`SPEC.md`：設計方向。`NOTES.md`：施工紀錄。
  - `tools/`：`paint_layers.py` 產生水彩那一段的四張圖層（`life-wc-*.webp`），`build_pubs.py` 產生 `publications.html`，其餘是各段動畫的檢查腳本。
- `lab/builds/b-snow`：沒有採用的另一個半成品。`lab/builds/c-play`：只有設計方向。
- `lab/review`：最後審查與上線檢查用的腳本（見下方）。
- `lab/qa.js`：驗收腳本。
- `lab/cutouts`：去背圖。`lab/vendor-pool`：試作時備用的前端函式庫，上線的版本沒有用到任何函式庫。

未放入：原始照片，以及雪地全身照 `portrait-snow-full.*`（需要時從 `main` 的 `img/` 取，那一張的車牌已經處理過）。

## 接續施工

以下指令都從 `linmyself` 資料夾執行。

還原工作區（在 `linmyself` 的上一層產生 `lab/`）：

```bash
git fetch origin wip/wild-rebuild-lab
git archive FETCH_HEAD lab | tar -x -C ..
cp img/portrait-snow-full.webp ../lab/builds/a-poster/site/img/
```

本機預覽與驗收：

```bash
(cd ../lab/builds/a-poster/site && python3 -m http.server 8801)
```

```bash
node ../lab/qa.js 8801 <輸出資料夾> quick
```

改完之後：

1. 把快取版號 `?v=<UTC 年月日時分>` 換新，共四處：`site/index.html`、`site/publications.html`、`site/app.js` 裡的 `V`、`tools/build_pubs.py` 裡的 `V`。
2. 把 `site/` 裡改過的檔案複製到 `main` 的根目錄，提交並推上 `main`。網站放在 `/linmyself/` 這個子路徑下，發佈前可以先在同樣的子路徑預覽：

```bash
mkdir -p /tmp/pages && ln -sfn "$PWD" /tmp/pages/linmyself && (cd /tmp/pages && python3 -m http.server 8811)
```

3. 發佈到 `gh-pages`。內容等於 `main` 去掉 `.claude/`：

```bash
git fetch origin +gh-pages:refs/remotes/origin/gh-pages
git worktree add -f -B gh-pages-pub /tmp/ghw origin/gh-pages
cd /tmp/ghw && git rm -rq --ignore-unmatch . && git checkout main -- . ':!.claude' && git add -A && git commit -m "發佈：<這次改了什麼>" && git push origin gh-pages-pub:gh-pages
cd - && git worktree remove --force /tmp/ghw
```

4. 等線上換成新版號，再做上線檢查：

```bash
until curl -s "https://robbinlin.github.io/linmyself/?cb=$RANDOM" | grep -q "v=<新版號>"; do sleep 8; done
```

```bash
node ../lab/review/smoke.js <輸出資料夾>
```

5. 把工作區備份回這個分支。只放網站用到的圖，另外補上四張由程式組出檔名的 `life-wc-*.webp`，並且永遠排除 `portrait-snow-full.*`。

## 私人工具卡

- 「工具」區的第五張卡是私人的。網頁原始碼裡沒有它：內容（含圖片）加密在 `site/vault.bin`（AES-256-GCM），`app.js` 的 `initVault` 只在持有金鑰的裝置上把它加進頁面。沒有金鑰的訪客不會下載這個檔案，看到的仍是四個工具。
- 金鑰只在擁有者的私人連結裡（`<網站網址>/#k=` 加上 43 個字元），不在儲存庫。卡片的原始片段和圖也不在儲存庫、不在這份備份裡。
- 這張卡的名稱、網址、截圖和金鑰，都不可以出現在任何會推上去的檔案或提交訊息裡。
- 要修改這張卡：請擁有者提供私人連結，把 `#k=` 後面的 43 個字元存成儲存庫以外的金鑰檔，取回片段、編輯、再重新加密：

```bash
node lab/builds/a-poster/tools/vault.js open lab/builds/a-poster/site/vault.bin <金鑰檔> > <片段檔>
```

```bash
node lab/builds/a-poster/tools/vault.js seal <片段檔> lab/builds/a-poster/site/vault.bin <金鑰檔>
```

- 要讓舊連結失效：刪掉金鑰檔再執行 `seal`，會產生新的金鑰，把新的私人連結交給擁有者。
- 檢查：`KEY=<金鑰> node lab/review/vault-test.js <輸出資料夾> [網址]`，會跑公開畫面、私人連結、再次造訪、隱藏按鈕、錯誤金鑰、減少動態與手機寬度。

## 檢查用的腳本（`lab/review`）

`.js` 都用 Playwright。除了 `ap.js`，第一個參數都是輸出資料夾。

- `review.js`：工作區版本（8801 埠）逐段截圖，像素比 1。
- `review2.js`：整合後放在子路徑下的版本（`http://127.0.0.1:8811/linmyself/`），像素比 2。
- `sheet.py`：把截圖拼成一張總表，`python3 sheet.py <資料夾> <檔名開頭> <輸出檔> <欄數> <每格寬度>`。
- `ap.js`：量「光」字開口在像素比 1 與 2 之下，每一步捲動揭開了多少；參數是網址，不給就用 8811 埠的子路徑版本。`apshot.js`：同一段的截圖（8801 埠）。
- `phone-rest.js`：手機版各段靜止後的畫面（8811 埠的子路徑版本）。
- `smoke.js`：線上網站的桌機與手機檢查（載入、字型、錯誤、橫向溢出）。
- `career-shot.js`、`career-live.js`、`career-live-phone.js`：「一路走來」在六種寬度與線上的畫面。
- `tools-shot.js`、`tools-motion.js`、`tools-live.js`：「工具」區在六種寬度的畫面、進場動畫與無腳本狀態、線上檢查。`tool-radar-plate.js`：「學術研究者雷達」卡片圖的拍法。`hero-counters.js`：首頁下方四個數字在五種寬度的畫面，第二個參數可給線上網址。

## 檢查時要記得的事

- 每個 canvas 場景都要在裝置像素比 1 和 2 各看一次。瀏覽器會把字級限制在大約 10 000 px，超過時字會跑到畫面外；「光」字那一段因此把字級壓在 2048 px 以內，其餘用 canvas 的縮放補足。
- 跳到某一段之後要等動畫停下來再截圖，否則半途的畫面看起來像是版面壞掉。
- 用元素截圖拍很長的區塊時，固定在上方的導覽列和「跳到主要內容」連結會被拍進中間，那不是版面問題。
- 找「網站用到哪些圖」時，光搜尋檔名會漏掉由程式組出來的 `img/life-wc-*.webp`。
- 除錯入口：網址加 `?still=1` 直接顯示完成畫面，`?t=<毫秒>` 指定時間點，`window.__ready` 表示頁面已就緒。
