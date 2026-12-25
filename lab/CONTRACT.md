# CONTRACT — binding for every build (read after BRIEF.md; where they differ, this file wins)

Three teams are each building a complete, shippable version of 林彥光's personal site from a different concept.
The creative director will look at all three with their own eyes, pick one, and graft the best pieces of the others.
You are not making a prototype. You are making the site that could go live tonight.

His words, which are the whole brief: 「最精緻、最瘋狂、最令人驚豔、最能看出我的個人風格……各種視覺圖像、轉場動畫，想怎麼做就怎麼做。」

## 0. New since BRIEF.md was written

- **The yellow shovel is in the photo.** New cut-outs in `/home/user/lab/cutouts/`:
  - `snow-full-shovel.webp` / `.png` — 624×1351, **him full-body holding the real yellow snow pusher** (blade sticks out to the right at about 62% of the height). This replaces `snow-full` as the default figure. Blade bounding box inside this image: x 317–620, y 730–870. The yellow cap of the handle sits at about (251, 733); the blade proper spans x 323–618, y 752–867.
  - `shovel-blade.webp` / `.png` — 307×143, the blade and its grey bracket alone (small: use at or under native size, or redraw it as SVG for anything large. The real one is a wide, flat, slightly curved sunflower-yellow scoop `#F5A81C`→`#FFC21A` with moulded diagonal ribs and a dark grey bracket).
  - Every cut-out also exists as `.webp` (10–65 KB; `sketch-selfie.webp` 214 KB). Ship the WebP.
- Never draw him at more than native pixel size ×1.15. The figure is 624 px wide: let type, colour and material carry the scale.
- Look at `/home/user/lab/source/img/portrait-snow-full.jpg` (the uncropped photo). Everything in the palette comes from it.

## 1. What is decided (do not reopen)

1. **Typeface:** Chiron GoRound TC only (Google Fonts, variable 200–900), for Chinese, Latin and numerals. No serif, no italics, no kai/brush. Standing text is weight 500–900; thinner only inside a brief transition.
2. **He is 資料科學家.** Never print 國立體育大學, 教授, 所長 on the home page. The site is not an academic CV.
3. **Headings are renamed** (the old site's English eyebrows "01 Teaching" etc. and its CV numbering are dropped):

   | id (keep) | what it is | heading to use (you may sharpen the wording, not the meaning) |
   |---|---|---|
   | `#top` | hero | 林彥光 · 資料科學家 |
   | `#teaching` | 5 course sites | 五門課，五個網站 |
   | `#tools` | 4 tools (3 online tools + the jamovi module SPSScraft) | 自己做的四個工具 |
   | `#research` | 4 directions, 3 recent papers, link to publications.html | 研究的四個方向 |
   | `#talks` | 6 venues + 6 consulting services | 演講與統計諮詢 |
   | `#lab` | 5 博士生 + 6 碩士生, 6 news items | 實驗室近況 |
   | `#career` | roles 2007→now | **一路走來** (not 學術經歷) |
   | `#life` | 4 personal images | 講台之外 |
   | `#contact` | motto, mail, copy button | 熱愛資料科學，不怕清資料清到髒兮兮。 |

   Nav stays: 教學 / 工具 / 研究 / 演講 / 來信 (full words; a one-character label is allowed only as a giant graphic that has the full word next to it).
4. **Do not print 爸**, and never state that the child in the watercolour is his. The section is 講台之外; alt text stays as in CONTENT.md.
5. **Facts:** every word, number, name and URL comes from `/home/user/lab/CONTENT.md`. Never invent a statistic, venue, date, award, quote or caption. `200+` is not 200. Counts shown as objects (27 papers, 5+6 students, 5 courses) must be computed from the markup. `PDYK Lin` in one author list stays verbatim. URLs are copied character for character.
6. **The two stage photos are from another event.** Caption them only 上台演講. Never put the six hospital/ministry names on, around or pointing at those photos, and do not use the text visible on their slides as content.
7. **The four tools are independent.** Do not draw them as a pipeline or as steps 1→2→3→4.
8. Decorative marks must be obviously decoration. No axes, tick marks, bell curves, Galton boards, fake charts or read-outs. (He asked for the textbook-statistics look to be removed.)
9. **One tool card is private.** It is not in the markup: its HTML is sealed in `site/vault.bin` (AES-256-GCM, `tools/vault.js`), and `app.js` `initVault` adds it as `.tool--mine` only on a device that holds the owner's key (it arrives once as `#k=…` and is kept in localStorage `lyk-vault`). Public counts and headings stay at four. Never write its name, URL, screenshot or key into any file or commit message that is pushed; its fragment and key file live outside the repository.

## 2. Auspicious rules (he rejected an earlier version as 不吉利 — this is the easiest way to lose)

- First paint (0 ms, CSS only, before fonts or scripts) is **warm and coloured**: shovel yellow / gold / apricot. Never white, pale, grey, mostly snow, mostly red, or dark.
- Within 2 s on a normal connection: his name, his smiling **full-colour** photo and 資料科學家 are readable.
- **His name** is always horizontal, whole, bold (800–900), and clean at rest. It is never sliced by a mask or the viewport edge, never covered, soiled, buried, struck through, pushed away or carved/engraved/bevelled; never red; never white on blue; never a thin hollow outline as its resting state. No date range next to his name or his figure. The visitor never has to clean his name.
- **Light comes out of 光** (the last character). No ring, halo or sun centred behind his head.
- Dirty data is written as symbols only: `NA`, `-1`, `999`, `#N/A`, `NULL`, `?`. No 缺失/異常/重複 floating near his name or face.
- White things in motion must read as glyphs or snow being pushed sideways, never as paper falling from the sky.
- The shovel is a wide flat yellow pusher that **moves sideways and clears a path**. It never digs down. Nothing is buried. Nothing is stuck upright in a mound. Filtered-out items are moved aside, never covered.
- No strings of beads next to the portrait, no pale radial flower heads, no enlarged lone 4, **no vertical text anywhere (phones included)**, no blue + white + yellow as the dominant trio of a screen, no black-and-white mood. The B&W collage appears once, small, among colour.
- No paper-doll, effigy or mascot version of him. He is always the photograph.
- The hero counter for tools is a plain `4` (「4 個自己做的工具」). The owner chose this himself on 2026-12-21 when the fourth tool was added, so the "no enlarged lone 4" rule above does not apply to that counter; it still applies to decoration.
- Vermilion is a small accent (a tilted rounded sticker, a glove), never a ground for text and never the colour of his name.

## 3. Engineering order (binding)

1. **Static first.** Write complete semantic HTML for `index.html` and `publications.html` (all text, 27 papers, all links, all alt text) and the final visual system in CSS. With JavaScript off this must already be a finished, handsome, coloured poster at all four widths, and `qa.js` must report clean. Only then add motion.
2. `.js` gate: an inline script in `<head>` adds `class="js"`; a 2.5 s failsafe removes every "hidden until animated" state if the main script never signals ready (ES-module failure, blocked CDN font, etc.).
3. **One engine.** One simulation/renderer for the signature material, spiked first and judged by eye. At most one WebGL context on the page. If the spike disappoints, ship the DOM/CSS/Canvas-2D version without regret.
4. **Canvas never sits on top of content.** Each canvas lives inside its own section, absolutely positioned, under or beside the DOM. All text, images and links are DOM. No fixed full-page canvas.
5. Fonts before pixels: `await document.fonts.load('900 100px "Chiron GoRound TC"', '<exact glyphs>')` (with a 1.5 s timeout fallback) before rasterising text to canvas, building a mask or a collider. Rebuild on resize.
6. Animate `font-variation-settings`/weight only briefly (< 600 ms) on a handful of large glyphs. Never per-frame from the pointer.
7. **Scroll budget (desktop):** at most 3–4 pinned/scrubbed scenes, about 6–7 viewport heights of pinned distance in total. Every scrubbed state is a pure function of scroll progress (the QA harness jumps instantly). Nav jumps land on finished states. **Touch devices: no pinning at all** — native scroll plus time-based one-shots.
8. No transition gesture is used more than twice unchanged. Each side of him gets its own gesture.
9. Lenis (if used) on fine pointers only. `touch-action: pan-y` on anything draggable. Never block vertical scroll. Every hover has a tap and a keyboard-focus equivalent. Keep the native cursor; a follower is `pointer-events:none`.
10. DPR cap 2 (1.5 on phones). Every rAF loop stops when its section is off-screen or the tab is hidden, and settles by itself when idle.
11. JS ≤ 350 KB gzipped in total. Vendored libraries only (`/home/user/lab/vendor-pool/`, see its README), copied into `site/vendor/`.
12. Reduced motion (`prefers-reduced-motion: reduce`) **and** the visible 「動態 開／關」 pill (persisted, try/catch around storage) both give the same finished static composition: everything visible, anything that opens is open.
13. Cross-page transition index ⇄ publications: under ~500 ms, an overlay or View Transition, cleared on `pageshow`; a plain link without JS.
14. Hygiene from BRIEF.md §5 still applies: relative URLs only, `lang="zh-Hant"`, title/description/OG, `favicon.svg`, `?v=<timestamp>` on CSS/JS, images with width/height/alt, lazy below the fold.

## 4. Debug hooks you must implement (the reviewers use them)

- `?still=1` → no intro, no scroll effects: the finished static composition (same as reduced motion).
- `?t=<milliseconds>` → run the load intro to exactly that time and freeze there (used to screenshot 0, 300, 800, 1300, 2000, 3000 ms).
- `window.__ready === true` once the page has finished initialising.

## 5. How to work

- Your folder: `/home/user/lab/builds/<key>/`. Site in `site/`, screenshots in `shots/`, handoff notes in `NOTES.md` (what exists, what you cut and why, known defects, how to see each signature moment). The next agent has only the files and NOTES.md — write for them.
- Serve: `cd /home/user/lab/builds/<key>/site && (curl -s -o /dev/null http://127.0.0.1:<port>/ || nohup python3 -m http.server <port> >/dev/null 2>&1 &)`. The server can die when a worker restarts; re-run this line before every screenshot run.
- QA: `cd /home/user/lab/builds/<key> && node /home/user/lab/qa.js <port> shots quick` while iterating, the same without `quick` before you finish. Read the JSON report **and open the screenshots with the Read tool**. A page nobody looked at is not finished.
- Write your own Playwright scripts for what the harness cannot see: timed intro frames via `?t=`, hover/drag/click states, a wheel-scroll pass (`page.mouse.wheel`) through every pinned scene forwards and backwards, the phone at 390×844 with touch. `require('playwright')` works from any directory; never run `playwright install`.
- Do not touch `/home/user/linmyself`, other builds' folders, or anything outside your folder. No git, no network publishing, and never upload his photos anywhere.
- Taste rules: empty space on every screen; one accent per screen; when an effect has finished, the resting screen must still be a poster that could not belong to anyone else. Screenshot every section at rest with `?still=1`: if it looks like a row of cards from a template, redo it.
- Spend as much care on the middle sections as on the hero, and design 390 px as its own thing, not a shrunk desktop.
