# BRIEF — 林彥光 personal site, the "go wild" rebuild

Read this whole file before doing anything. It is the single source of truth for every agent in this project.

## 1. The client and the ask

- **Who:** 林彥光 (Latin: "Y. K. Lin"). He presents himself as **資料科學家** (data scientist). He teaches statistics, builds course websites and data tools himself, does research in sport and health, gives talks, does statistical consulting, runs a lab, and is a father.
- **Live site:** https://robbinlin.github.io/linmyself/ (GitHub Pages, served under the `/linmyself/` sub-path).
- **His words for this round (translated faithfully):** "Optimise my site. Throw away anchoring bias completely; imagine how crazy things can get, because the future really will be like that. I want this to be the most refined, the craziest, the most stunning personal site you have ever seen, the one that shows my personal style best — academic, teaching and personal. Any visual imagery, any transition animation, do whatever you want. I believe you can make something stunning, because you have taste and ability."
- **What that means:** this is NOT an incremental polish of the current page. The current page (in `/home/user/lab/source/`) is the **content source and the anti-reference for timidity**. Keep its facts; replace its look, structure and motion with something a design jury would stop scrolling for. Ambition is the brief. Safe is failure.
- **But it must stay his:** a visitor should know within two seconds this is 林彥光's own site, and leave knowing him as a person with several sides (teacher / tool-maker / researcher / speaker-consultant / lab lead / dad off stage), not as an academic CV.

## 2. Hard-won lessons from earlier rounds (he rejected these — do not repeat them)

Each line is something he actually said or did. Treat them as hard constraints.

1. **Nothing funereal.** An earlier version used a black ground, a black-and-white portrait in an arch-topped frame, a kai (楷體) calligraphic face and small vertical text flanking his name. He said it looked **不吉利 (inauspicious)**: it read like a memorial portrait, elegiac couplets and a spirit tablet. Therefore NEVER: a grayscale/desaturated filter on his portrait; an arch-top / tombstone-shaped portrait frame; kai, brush or calligraphy typefaces; small vertical text beside the name; an overall black-and-white palette; white-flower, incense, candle, sepia-memorial motifs; a hero that is mostly black. The page must feel **alive, warm, lucky, energetic**. (One black-and-white collage photo exists and he asked for it to be shown in the personal/life area — it may appear there as one item among colourful ones, never as the hero and never as the page's mood.)
2. **Typeface is decided: Chiron GoRound TC (rounded), for everything.** He called three serif/ming faces "死板 (stiff)" one after another, rejected kai, then chose the rounded bold face himself from a specimen sheet, and afterwards asked that **English and numerals use it too**. So: every glyph on the site is `"Chiron GoRound TC"` (Google Fonts, variable weights 200–900 are available). No serif, no second typeface, no italics (the face has none; faux-italic looks broken). You are free to go wild with weight, size, outline, tracking, variable-weight animation, masking, splitting characters.
3. **Not academic.** He said: "我不想要網頁呈現得太學術，我想要是我的各個面向的呈現." He had the home page's "國立體育大學 / 競技與教練科學研究所 / 教授兼所長" replaced by **資料科學家** everywhere (hero, footer, career row, meta description). Do not put the university name or "教授" back on the home page. (Course screenshots and the course sites themselves naturally contain the school name; that is fine.)
4. **Textbook-statistics UI was removed.** I once built an interactive bell curve with a z-score/percentile readout; he asked me to remove it. Statistical imagery is welcome only when it reads as **play, energy or beauty**, never as a classroom diagram with axis labels and readouts.
5. **Things he explicitly asked for and liked:** mouse parallax where his portrait turns toward his facets, geometric halos and foreground cards moving in the opposite direction with 3D tilt (requestAnimationFrame-smooth); transition animations; "more interaction"; "more design sense". He chose the smiling snow photo as the hero. He supplied a watercolour illustration of himself with his child, which shows the warmth he likes.
6. **Language:** Traditional Chinese (zh-Hant). Short, plain, first-person-ish copy. No marketing filler.
7. **Browser cache bit us once:** always reference CSS/JS with a `?v=<timestamp>` query.

## 3. Content inventory — all of it must survive, facts exact

The canonical text is in `/home/user/lab/CONTENT.md` (plain-text dump of every section, every link, every image alt) and the live markup is `/home/user/lab/source/index.html` and `publications.html`. Summary of what exists:

- **Identity:** 林彥光 · 資料科學家 · "Y. K. Lin" · seal mark「彥光」(a vermilion square seal has been his logo; you may keep, reinvent or drop it, but nothing funereal).
- **Self-description:** 教統計，也把課做成網站、把分析做成工具。專長是生物統計、高維度統計模型、機器學習與人工智慧。
- **Four key numbers:** 5 門課的教學網站 · 3 個自己做的工具 · 200+ 篇論文 · 2007 年起做統計諮詢.
- **Teaching — 5 course sites** (name, size, one line, URL, screenshot): 體育測驗與統計 (12 章) · 高等體育統計 (8 章) · 多變量統計 (11 章) · 真實世界運動大數據分析 (18 週) · 高等體育研究法 (29 單元).
- **Tools — 3 he built:** SPSScraft (jamovi module, prototype v0.12.2, needs jamovi 2.3+, ~81 MB, **download link to Dropbox**), DataFlow AI (opens a web app), 運動統計資料生成器 (opens a web app).
- **Research:** four directions (Precision Health 精準大健康 · AI & Prediction 人工智慧與預測模型 · Psychometrics 心理計量學 · Exercise & Well-being 運動與身心健康); the three most recent papers on the home page; a separate page `publications.html` with all **27** representative papers 2018–2026 (title, authors, journal) with live keyword search + year filter.
- **Talks & consulting:** six venues (衛生福利部 · 署立台北醫院 · 台安醫院 · 雙和醫院 · 萬芳醫院 · 台北醫學大學附設醫院), topic: 臨床試驗的統計原則; six consulting services since 2007.
- **Lab:** 5 位博士生、6 位碩士生; six news items 2024–2026; motto in his own words: 「熱愛資料科學，不怕清資料清到髒兮兮。」
- **Career:** five roles with years (2025– 資料科學家; 2019–2021 主任 Research Center of Big Data, TMU; 2019–2020 訪問學者 UC Irvine; 2012–2014 主任 Biostatistics and Research Consultation Center, TMU; 2011–2021 研究員 Biostatistics Center, TMU), plus 統計諮詢 2007–; journal-reviewer list.
- **Off stage (講台之外):** personal photos.
- **Contact:** mailto:robbinlin@ntsu.edu.tw, plus a copy-email button.

Rules: **never invent** a fact, number, quote, award, client, date or testimonial. Microcopy and headings may be rewritten freely in his plain voice. Every external URL must be copied character-for-character from `CONTENT.md` / the source HTML (including the long Dropbox URL with `dl=1`). There is no content for "articles I liked" or "personal essays" yet — do not create those sections.

## 4. Assets (all his own; use them boldly)

Photos in `/home/user/lab/source/img/`:

| file | size | what it is |
|---|---|---|
| `portrait-snow.jpg` | 780×975 | **the hero photo he chose**: smiling, navy beanie, grey snow jacket, yellow snow shovel, half body |
| `portrait-snow-full.jpg` | 1500×2000 | the uncropped original of the same photo (full body, driveway, red truck, snow) |
| `life-watercolor.jpg` | 1600×900 | watercolour illustration: him and a child with a schoolbag taking a selfie at a school gate, books flying — joyful, blue/orange washes |
| `life-night.jpg` | 640×480 | night street profile shot, warm orange light (low-res) |
| `life-sketch.jpg` | 960×1110 | sketch-filter selfie in a puffer jacket |
| `life-collage.jpg` | 1003×1568 | black-and-white film-strip collage of suit portraits (life area only, see rule 1) |
| `talk-stage.jpg` | 1305×898 | on stage with microphone; slide behind with big blue/green/orange circles |
| `talk-chart.jpg` | 1119×801 | on stage; slide behind is a pink bar chart |
| `course-*.jpg` ×5 | 1256×1120 | screenshots of his five course sites (measurement = navy+gold; advstat = dark teal; multivariate = an illustrated library room; realworld = dark green header + dot plot; methods = pale grid with a red running-track graphic) |
| `tool-deck.jpg`, `tool-spss.jpg` | 1256×785 | screenshots of DataFlow AI (dark navy, blue-violet gradient title) and the data generator (white form) |
| `tool-spsscraft.png` | 1003×826 | a journal-style line chart drawn by SPSScraft (Control vs Plyometric, CMJ height over four time points) |

Transparent cut-outs (background removed locally) in `/home/user/lab/cutouts/` — copy the ones you use into your build's `img/`:

| file | size | note |
|---|---|---|
| `snow-full.png` | 439×1347 | **full-body cut-out** of the hero photo (clean edges; the shovel blade is cropped at the right) |
| `snow-half.png` | 439×620 | head-to-waist cut-out of the same |
| `night-profile.png` | 543×447 | head-and-shoulders profile |
| `sketch-selfie.png` | 960×1062 | sketch selfie cut-out |
| `talk-stage-speaker.png` | 222×642 | him speaking, cut out (small) |
| `talk-chart-speaker.png` | 141×509 | him speaking, cut out (small) |

`_sheet.jpg` in that folder is a contact sheet of the cut-outs. Open the images (Read tool) — know the man before you design for him.

You may also **draw** anything in code: SVG, Canvas 2D, WebGL, CSS. No stock photos, no AI-generated pictures of people, no third-party illustration.

## 5. Technical rules

- **Static files only**, deployable to GitHub Pages under a sub-path: every URL relative (`img/x.jpg`, never `/img/x.jpg`). Pages: `index.html` and `publications.html` (same visual world, working search + year filter over all 27 papers).
- **No build step at deploy.** You may use npm locally, but what ships is plain HTML/CSS/JS. Libraries are allowed when they earn their weight (GSAP + its plugins, Lenis, three.js / OGL, matter.js …) and must be **vendored locally** into `vendor/` (use `npm pack`/`npm i` in a temp folder and copy the minified file) — no runtime CDN for scripts. Fonts come from Google Fonts (`Chiron GoRound TC`).
- **Performance:** animate transform/opacity; one rAF loop per effect, paused when off-screen or tab hidden; canvas DPR capped at 2 (1.5 on phones); nothing may jank scroll. JS payload target ≤ 350 KB gzipped total. Images get `width`/`height`, lazy-load below the fold.
- **Responsive:** must be excellent at 1440×900, 1024×768, 768×1024 and 390×844. No horizontal scroll at any width. Touch devices get an experience designed for touch, not a broken hover one.
- **Resilience:** with JavaScript off, and under `prefers-reduced-motion: reduce`, **all content is visible and readable** and every link works (gate hidden-until-animated states behind a `.js` class set in `<head>`; give reduced-motion a real static composition).
- **Accessibility:** semantic landmarks and heading order, alt text, visible focus, keyboard-reachable links and controls, body-text contrast ≥ 4.5:1, any motion looping longer than 5 s can be paused, no flashing.
- **Hygiene:** `<html lang="zh-Hant">`, proper `<title>`/description/OG tags (title man = 資料科學家), `favicon.svg`, CSS/JS referenced with `?v=<timestamp>`.

## 6. How to look at your work (do this; a page nobody looked at is not finished)

Chromium and Playwright are preinstalled: `require('playwright')` works from any directory, `chromium.launch()` needs no options (do NOT run `playwright install`). Serve your folder with `python3 -m http.server <port>` (run it with `nohup … &`), then drive it:

```js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); // add reducedMotion:'reduce' or javaScriptEnabled:false to test those
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:<port>/', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(3500);
  await p.screenshot({ path: 'shots/d-fold.jpg', type: 'jpeg', quality: 80 });
  // scroll in steps with scrollTo({top, behavior:'instant'}), wait, screenshot each screen; move the mouse with p.mouse.move(x, y, {steps: 10}) to exercise pointer effects
  console.log(await p.evaluate(() => document.documentElement.scrollWidth), errs);
  await b.close();
})();
```

Then **open the screenshots with the Read tool and judge them with your eyes** at all four viewport sizes, plus reduced-motion and JS-off. Fix what you see. Screenshots go in a `shots/` folder inside your build (it is not shipped).

## 7. Shared tooling already prepared for you

- **Libraries, already downloaded:** `/home/user/lab/vendor-pool/` (see its `README.md` for sizes and how to load each: GSAP 3.15 + every plugin, Lenis, matter.js, OGL, three.js). Copy what you use into your build's `vendor/`.
- **QA harness:** `node /home/user/lab/qa.js <port> <outDir>` (add `quick` as a 4th argument for a faster pass). Start `python3 -m http.server <port>` in your build folder first. It screenshots the page at 1440×900, 1024×768, 768×1024 and 390×844 (first screen early in the load, first screen settled, first screen after moving the pointer, then every screen down the page), the publications page (including a live search for "sarcopenia"), a reduced-motion run and a JavaScript-off run, and prints a JSON report: horizontal overflow, console errors, failed requests, broken images, fonts loaded, missing required text, missing required links (all eight external URLs + mailto + publications.html), banned text (the university name / 教授兼所長 must not appear on the home page), root-absolute URLs, images without alt, and whether every required text is actually visible in the two fallback modes. **A build is not done until this report is clean and you have looked at the screenshots yourself.**
- The harness scrolls with instant jumps. If your page relies on scroll-driven scenes, also write your own small Playwright script that scrolls with `page.mouse.wheel(0, 120)` in a loop so you see the in-between states.
