# BUILD A — 「一鏟一面」 the living poster (port 8801)

**One sentence:** a sunflower-yellow kinetic poster in his own rounded typeface: he pushes a drift of dirty-data glyphs off the page with his yellow shovel, and every push uncovers one side of him.

**The law of this build (everything is a consequence of these three):**
1. **One verb: 清 (push aside).** Things enter by being cleared, never by fading in.
2. **Weight is material.** Chiron GoRound's weight axis has a fixed meaning everywhere: 900 solid = built, near, loud; thin = not yet built / far / quiet (thin only in transit or as a ghost behind a solid twin).
3. **Photos arrive through letterforms and numerals first**, then step out and become real pictures you can read. (The client asked for 各種視覺圖像: every section must end with a real, large, readable image, not only letter-shaped holes.)

This is the client-judge's preferred hybrid: the frame, type and name rules of 一鏟一面, plus the blade that wipes the screen and docks into his hands, the handoff line, the glazed career, the self-painting watercolour, the 9×3 year grid, and the closing whole-photo reveal. The full original concept and the judges' reasoning are appended below for reference; **where this page and the appended concept differ, this page wins.**

## Palette (sampled from his photo and slides; flat, confident)

| token | value | use |
|---|---|---|
| shovel | `#FFC21A` | the ground of the hero and the page's home colour |
| amber | `#F08A00` | the moving blade, hot accents |
| ink | `#14213D` (beanie navy) | all text; **ink is never a ground** |
| cream | `#FFFDF7` / `#FFF4D6` | cleared ground, cards, tokens |
| vermilion | `#E03A26` | tiny: the 彥光 sticker, one glove-red accent per screen |
| cobalt | `#1D5FD8` (jeans) | one section ground or accent, never under white text of his name |
| sage | `#8FA77F` (garage door) | one section ground |
| pink | `#FF8FA3` (his slide bars) | one section accent |
| apricot | `#FF9A5A` | sunrise accents, closing |

Each section owns one ground colour; neighbouring sections must not share one. No gradients as decoration, no glassmorphism, no drop-shadowed card grids.

## Hero (the recordable 3 seconds) — build this to the frame

- 0 ms (CSS only): full shovel-yellow screen. The name 林彥光 is already there in ink at weight 900, about 22–24vw per glyph on desktop, one horizontal line, never cropped. `snow-full-shovel.webp` stands at the right, feet on the fold, ≤ native size, full colour. Small vermilion 彥光 sticker (tilted −6°) and 「資料科學家」 pill. This is also the JS-off / `?still=1` composition, with the lead sentence, two buttons, the four facts (5 / 3 / 200+ / 2007) and the four facet links.
- JS intro (≤ 2.2 s, skippable, shortened to 0.6 s on return visits via sessionStorage): a drift of cream dirty-data tokens (`NA` `-1` `999` `#N/A` `NULL` `?` `37822 37822`; symbols only) covers **less than 40%** of the screen, low and to the right, never over his face. A screen-tall amber blade sweeps in from the left and bulldozes the drift off the right edge (Canvas 2D token layer, inside the hero, under the DOM). Behind the blade each character of his name **rises** and inflates 300→900 with a small overshoot (≤ 500 ms each, three glyphs only). The blade then slows, shrinks and **docks exactly onto the real yellow blade in his hands** and cross-fades into the photograph: the thing that wiped your screen was his shovel. 光 lights: a warm glow breathes out of the glyph once.
- After 2.4 s: a speech pill by his glove: 「資料很髒。鏟子給你。」 The pointer now carries a small blade follower that shoves leftover tokens around (fine pointers only; on touch a tap sends one push).
- Kept from the site he liked: the figure leans a few degrees toward the facet link being hovered/focused, name layers counter-move with slight 3D tilt (rAF + lerp, stops when settled).
- Pinned scene 1 (≈120vh): **光 is an aperture.** The glyph scales about its own centre until the screen is inside it, discovering the full-colour photo (`portrait-snow-full.jpg`, still, not zoomed). Draw it on a 2D canvas (fill ground, `destination-out` the glyph) — not a scaled SVG/CSS mask. Reverse-scrub must work.

## Sections — one gesture each, never the same twice

| section | ground | the picture | the gesture |
|---|---|---|---|
| 教 `#teaching` | cream | five giant numerals **12 · 8 · 11 · 18 · 29** (章/章/章/週/單元, from CONTENT.md) as windows onto the five course screenshots; each then opens into a full, readable screenshot card with title, description and link | pinned scene 2: a horizontal track of the five numerals (≈250vh desktop); on touch a native horizontal snap scroller. The outgoing heading's characters are the snow the blade pushes into a heap. |
| 做 `#tools` | cobalt or sage (text in cream/ink with ≥4.5:1) | three large real screenshots, each a different size and angle, clearly three separate things | the blade tips each one upright one after another (a 3D flip from flat to standing), not a scrub |
| 研 `#research` | shovel | four directions as four huge words; the three recent papers; a giant **27** that is the door to publications.html | hovering/tapping a direction pushes the other three aside (weight 900 vs thin ghost); clicking 27 floods the screen and the same 27 lands on the next page |
| 講 `#talks` | pink or apricot | `talk-stage.jpg` and `talk-chart.jpg` large, captioned only 上台演講; the six venue names as a typographic list whose weight swells as each is "spoken"; the six consulting services | the blade tips up and becomes a spotlight cone (a yellow wedge), time-based |
| 帶 `#lab` | sage or cream | **5 + 6 = eleven dots/tokens computed from the markup** that fall in behind the visitor's cursor like a lab following its lead, then line up as 5 博士生 / 6 碩士生; six news items as a ticker you can drag | follower behaviour; on touch they line up on scroll-in |
| 一路走來 `#career` | cream | roles as **overlapping transparent glazes of true length on one time line 2007→2026** (`mix-blend-mode: multiply`): 2011–2021 visibly runs under 2012–2014 and 2019–2021, 2019–2020 inside it, 2025→ open-ended, a thin line from 2007 for consulting. Labels are full text beside the bars. No table, no CV numbering. | bars pour in left to right when the section enters; reviewer journals as a quiet line |
| 講台之外 `#life` | apricot → the watercolour's own colours | the emotional peak: **the watercolour paints itself** (pencil lines first, then washes slightly off the lines, then the real image). The other three images small and tilted around it; the B&W collage once, smallest. | pinned scene 3 (≈150vh) on desktop, a 3.5 s one-shot with a replay button on touch. No shovel in this scene. |
| `#contact` | shovel | the motto at poster size; **髒兮兮 is actually grubby and can be rubbed clean to gleaming gold** (small 2D canvas clipped to the three glyphs, `destination-out`; clean by default with reduced motion); mail button, copy button | then the pay-off: 「原來都在這張照片裡」 — the uncropped photo shown whole, once, with four quiet labels pointing at where the yellow, the navy, the red and the blue came from |

Pinned scenes on desktop: exactly the three above (aperture, numerals, watercolour) ≈ 5.2 viewport heights. Everything else is a time-based one-shot on enter.

## Publications page (authored, not themed)

- The search field **is the headline**: the largest type on the page (≈9vw), placeholder as a thin ghost.
- A giant numeral shows the live match count and re-forms itself as you type (27 → n).
- A 9×3 year grid (2026→2018, three papers each — compute, don't assume) as the year filter, one colour per year running warm (2026) to cool (2018).
- In every author line, his name (`YK Lin`, `林彥光`, `PDYK Lin` verbatim) sits on a yellow pill at weight 900.
- Filter + query are mirrored in the URL (`?q=…&y=…`), all 27 are in the HTML, non-matching papers slide aside (not covered), empty state is friendly.
- The QA harness types `sarcopenia` and expects exactly the matching titles to stay visible.

## Phone (390×844) is its own poster

Name fills the width on one line (≈27vw glyphs), figure below it at native size or smaller, facts as a 2×2 block. The thumb is the shovel only where it cannot block scrolling: a tap pushes; the hero intro and section gestures are time-based one-shots. No pinning. Numerals become a native snap scroller.

## Cut list (do not build)

Sound rings, draggable spring circles, the year odometer, a one-character navigation rail, cropped-by-the-viewport giant glyphs, any 100vh 爸, more than three pins, six identical wipes, weight driven continuously by the pointer, `background-clip:text` on moving backgrounds (use it only for static numeral windows), the words 缺失/異常/重複 as tokens.

## Priority if time runs short

static both pages → hero intro + docking → publications page → numerals track → career glazes → 光 aperture → watercolour self-paint → rub-clean motto + closing reveal → lab followers → the rest.


---

# APPENDIX 1 — what the judges said about this concept (their fatal flaws are your checklist)

## jury chair (awards lens) — score 8.3

The most disciplined typographic system on the table: one face, five sizes, and a weight axis with fixed semantics (200 outline = not built or far, 900 solid = built, near, loud) reused six ways. That is real craft language and it survives every section, because photos always enter through letterforms first (numerals as windows onto course sites, 講 filled with the stage, 爸 with the watercolour). The 光 aperture, where the last character of his name becomes a window that widens over a still photograph, is a genuine signature moment and belongs only to him. The publications page is the best of the six: the search field is the headline at 9vw and the 27 is the live counter. The hero is sunny, funny and legible inside 1.3 s. Why not higher: flat colour block per section plus a viewport-tall glyph plus a scrubbed wipe is the house style of the last four years of kinetic-type winners, so originality rests on the content of the type rather than the form. Beneath the type law, each section adds an unrelated gadget (sound rings, spring circles, follower dots, odometer), which dilutes 'one push, one side'. And the pin budget is about 15.5 viewport heights (150 + 6x100 + 350 + 300 + 150), with the same wipe six times.

**Fatal flaws they named:**
- About 1,550vh of pinned or scrubbed scroll and six near-identical 100vh shovel wipes: by the third it stops being a moment and becomes a toll gate. Needs halving and varying.
- Section gadgets (rings, draggable circles, dots, odometer) are not consequences of the shovel or the weight law; cut or re-derive them or the site reads as colour-block template plus tricks.
- A viewport-tall 爸 is an editorial claim he has not approved; must be confirmed (the pitch's own fallback is 外).
- Giant 講 filled with talk-stage.jpg exposes that slide's own text (a different, corporate event) while the rings attribute six hospital venues to the same figure: a misattribution under the never-invent rule.
- Animating wght on a viewport-tall CJK glyph re-rasterises every frame; on mid phones this stutters exactly at the signature moments.

## the client lens (林彥光 himself) — score 8.5

Read as 林彥光: this is the pitch where I recognise myself fastest. It is built on the rounded bold face I picked from the specimen sheet, used huge, fat and funny on the yellow of my own shovel, so nothing in it is 死板. The structure is literally what I asked for with 「我想要是我的各個面向的呈現」: one push, one side, in my own verbs, with the university and 教授 gone and the paper list on its own page. My name gets the luckiest treatment of the six. It rises and grows fatter, shakes the mess off and ends spotless, is never sliced or covered, and 光 lights up and opens onto my colour photo. The parallax I liked is kept (cut-out leans to the facet, name layers counter-move with tilt). 爸 opening into the watercolour is an emotional peak no CV has. Why it is not a 9: (a) the first frame is two thirds white junk, including the Chinese words 缺失 / 異常 / 重複 and NULL around my name, with white bits fluttering down afterwards; (b) I asked for 各種視覺圖像 and this is nearly all letters, with pictures seen only through letter-shaped holes (a course screenshot inside the digits 12 is unreadable until it opens); (c) characters deliberately cropped by the screen edge and a one-character rail (帶? 研? 信?) are designer cleverness I may read as broken or cryptic; (d) about twenty screens, with the same shovel wipe six times plus 350vh and 300vh pins, tells the joke too often; (e) a 62vh vertical amber slab does not look like my wide, flat yellow pusher; (f) the heading 學術經歷 is still on the home page; (g) a viewport-tall 爸 has to be my decision.

**Fatal flaws they named:**
- No hard constraint is broken. The items below are what could still sink it.
- First impression: about 380 white tokens, including the negative words 缺失 / 異常 / 重複 / NULL, sit around my name at t=0 and white flakes drift down after. Use symbols only (NA, -1, 999, #N/A), keep them clearly letters and not paper, and clear them fast.
- Scroll fatigue: roughly twenty screens with six identical pinned wipes, two apertures, a 350vh numeral track and a 300vh odometer. If the total pinned distance is not cut, people will not reach 爸 or the contact section.
- Legibility: CJK glyphs cropped by the viewport and a single-character nav. If a visitor cannot tell what 帶 or 研 means without hovering, the 'sides' idea fails on touch devices.
- The home-page heading 學術經歷 survives. Rename it; I said not academic.
- 爸 at 100vh, and the fact it states, need my explicit yes. The 外 fallback must be equally well designed.

## engineering lens — score 6.5

Lowest engine risk and lowest art burden of the six: no WebGL, no physics library and no illustration. Everything is live type, flat colour and photos seen through letterforms. That is also why its JS-off and reduced-motion compositions will look designed, not degraded; the numeral windows are pure CSS. Four reusable components (token sim x2, aperture x2, wipe x6, numeral window x5) cover most of the page, and every scrubbed state is deterministic, so it can be verified frame by frame.

Why not higher: the scroll budget. As pitched it pins roughly 1,550vh (hero 150, six wipes at 100, numeral track 350, odometer 300, 爸 150) across about twenty screens. It then asks for a separately designed phone poster with pinned bottom-to-top wipes on native iOS scroll. That will not be tuned at four breakpoints in one session. Around fifteen bespoke micro-mechanics (rings, spring circles, follower dots, odometer, the 27 marquee, FLIP cards, the headline-size search input) are 'each under a day' by its own count.

Technical traps:
- Scaling an SVG mask 14x repaints the full viewport every frame and is not compositor-driven. Draw the aperture on a 2D canvas instead (yellow fill, then destination-out fillText or Path2D).
- That also removes the dev-time outline extraction, which depends on instancing a variable CJK font. fontkit can do it; opentype.js is unreliable for this.
- The 'identical metrics' swap from live 光 to a mask will jump by a few pixels unless both states use the same renderer.
- Pointer-driven weight on a viewport-tall glyph is layout plus raster every frame. Cut the 'breathing'.
- background-clip: text with a moving background is paint-only work and has Safari bugs under transforms.
- SVG textPath rings rotated as SVG children are re-rasterised each frame. Use one svg element per ring and rotate the element.
- Weight-scrubbed Latin wordmarks change width (CJK glyphs do not), so a line 'fitted to full width' will reflow.
- -webkit-text-stroke on a variable font can show internal contour lines where strokes overlap. I have not checked this font; test it before committing to the outline voice.
- Call ScrollTrigger.refresh after fonts and images load, or pins overlap.

**Fatal flaws they named:**
- No hard-constraint break, but the pin budget as pitched (about 1,550vh pinned on desktop, plus pinned wipes on native iOS scroll) would sink the finish. It has to be cut to three or four pins on desktop and none on touch.
- The aperture as specified (a full-viewport SVG mask scaled 14x) is a likely frame-rate failure on a mid laptop at DPR 2 and a known Safari paint-bug area. It needs the canvas route.


---

# APPENDIX 2 — the original concept pitch, in full (reference only; the director's page above wins on any conflict, and CONTRACT.md wins over both)

## 「一鏟一面」 One Push, One Side

### one_line

A sunflower-yellow living poster set entirely in his rounded typeface: 林彥光, yellow snow shovel in hand, pushes a snowdrift of dirty-data glyphs (NA, -1, 999, #N/A) off the page, and every push uncovers one side of him as a single viewport-tall character (教 做 研 講 帶 爸) that you look through, walk into, or shout from.

### why_him

It is built from two things only he has, and they turn out to be the same thing. (1) The hero photo he chose himself: smiling, navy beanie, yellow snow shovel. (2) The motto he wrote himself: 「熱愛資料科學，不怕清資料清到髒兮兮。」 Shovelling snow and cleaning data are one gesture, so the shovel becomes the site's cursor, its load animation and its section transition, and the "snow" is made of the junk he really cleans: the missing/duplicate/outlier values DataFlow AI hunts (缺失值、重複值、異常值) and the literal "-1" codes visible in his own 真實世界運動大數據分析 course screenshot. Everything else is equally his: the last character of his name, 光 (light), is the glyph that lights up and opens onto the sunlit photograph; the six giant characters are his own verbs from his own copy (教書、做工具、做研究、上台演講、帶實驗室, plus 爸 for the watercolour of him and his child); every giant numeral is a true number (12/8/11/18/29 course sizes, 5/3/200+/2007, 5+6 students, 27 papers, v0.12.2, 81 MB, 2007 to 2025); the research circles are sampled from the coloured circles on the slide behind him in talk-stage.jpg; the talks ground is the pink of the bars behind him in talk-chart.jpg; the palette is his photo (shovel yellow, beanie navy, glove/truck red, jeans and watercolour cobalt). The rounded face he picked from a specimen sheet is the only typeface and the only shape language. It also keeps what he explicitly liked: the portrait leaning toward his facets, layers counter-moving with 3D tilt.

### first_three_seconds

1440x900. t=0.0s: the whole screen is shovel yellow #FFC21A. The lower two thirds are filled by a canvas snowbank of about 380 white tokens in Chiron GoRound TC (NA, -1, 999, #N/A, NULL, ？, 缺失, 重複, 異常, "37822 37822"), sizes 14 to 40px, weights 200 to 500, each at a random angle, the bank sloping higher to the right. Top-left a vermilion squircle sticker 彥光 (horizontal, tilted -6deg) and "林彥光　資料科學家" at 16px are already readable. t=0.3 to 1.5s: his full-body cut-out (snow-full.png, 86vh tall, feet on the bottom edge) walks in from the left pushing an amber #F08A00 shovel blade (a round-ended slab 3vw thick, 62vh tall, drawn in CSS where the real blade is cropped). The blade bulldozes the snowbank to the right; tokens tumble, hop and stream off the right edge. Where the blade has passed, the three characters of his name rise from the cleared ground one by one (0.55s, 0.85s, 1.15s): each 26vw wide, navy #14213D, travelling up 40% of its height while its variable weight puffs from 200 to 900 with an elastic overshoot, like something inflating. The third character 光 lands white #FFFDF7 and a soft circular glow behind it pulses once from 0.6 to 1.2 scale: 光 literally lights. t=1.5 to 2.2s: he stops at the right edge with his elbow just in front of the hook of 光, settles with a 2deg rock; a light flurry of 80 late tokens drifts down and a few perch on top of the fat strokes. t=2.2 to 3.0s: the name does one small shrug (weight 900 to 800 to 900 plus a 6px jiggle) and shakes the perched tokens off, ending spotless; a navy pill with yellow text 資料科學家 pops beside his shoulder like a name tag; "Y. K. Lin" appears under 林 at 4vw, weight 200; six round keys 教 做 研 講 帶 爸 (84px circles) roll in from the right like balls and stop in a row above a low leftover drift; the cursor turns into a small amber blade and the drift moves when you push it. What you feel at second 3: sunny, lucky, funny, and you already know the name, the face and the job.

### structure

- 常駐外框: vermilion sticker 彥光 + 林彥光 (to #top); a character rail 教 做 研 講 帶 爸 信 that unfolds to full labels 教學/工具/研究/演講/實驗室/講台之外/來信 on hover and focus (current side at weight 900, others 300); a 動態 開/關 pill that pauses all looping motion
- 開場・鏟出名字 (#top): the shovel sweep; h1 林彥光 at 26vw per character; 資料科學家 pill; Y. K. Lin; six side keys carrying the hero facet lines (五門課，五個網站 / 三個自己做的工具 / 四個方向，27 篇著作 / 到醫院講統計 / 實驗室 / 講台之外)
- 光・打開照片 (pinned, second beat of the hero): 光 scales up into an aperture onto the full-colour snow photograph; beside it the self-description 教統計，也把課做成網站、把分析做成工具。 and 專長是生物統計、高維度統計模型、機器學習與人工智慧。; buttons 看教學網站 / 試試我做的工具; the four key numbers 5 · 3 · 200+ · 2007 as 14vw numerals with their captions
- 一鏟 → 教 (#teaching): wipe carrying the words 教書; giant 教; h2 五門課，五個網站 + 每門課都做成一個可以自學的網站。點課名進入。; five numeral windows 12 章 / 8 章 / 11 章 / 18 週 / 29 單元, each holding its course screenshot, name, one line and exact link
- 一鏟 → 做 (#tools): wipe carrying 做工具; cobalt blueprint ground; h2 自己做的三個工具 + lede; SPSScraft (jamovi 模組, description, 原型 v0.12.2 · 需要 jamovi 2.3 以上 · 檔案約 81 MB as three spec tokens, 下載 SPSScraft with the exact Dropbox dl=1 URL, tool-spsscraft.png), DataFlow AI (打開 DataFlow AI, tool-deck.jpg), 運動統計資料生成器 (打開資料生成器, tool-spss.jpg)
- 一鏟 → 研 (#research): wipe carrying 做研究; h2 研究的四個方向 as four big circles (精準大健康 / 人工智慧與預測模型 / 心理計量學 / 運動與身心健康 with their English names); 最近發表的三篇 set as three poster-size titles with year and journal; a giant 27 made of paper titles = the link 看 27 篇代表著作 to publications.html, with the line 運動與健康領域的代表作，2018 至 2026 年共 27 篇。
- 一鏟 → 講 (#talks): wipe carrying 上台演講; pink ground; h2 演講與統計諮詢 + 受邀到醫院和衛生單位，講臨床試驗的統計原則。; six venues as sound rings plus a plain list; then 統計諮詢，2007 年起 with a giant 2007 and the six services as six pills; talk-chart.jpg
- 一鏟 → 帶 (#lab): wipe carrying 帶實驗室; green ground; h2 實驗室近況; giant 5 and 6 (5 位博士生、6 位碩士生) with eleven dots that follow you; the motto line; six news items grouped under giant years 2026 / 2025 / 2024
- 年份里程表 (#career): h2 學術經歷; vermilion ground; a four-digit year odometer rolling 2007 → 2011 → 2012 → 2019 → 2019 → 2025 with the matching role and institution at each stop (統計諮詢, 研究員, 主任, 主任, 訪問學者, 資料科學家 2025 至今); the consulting sentence; the reviewer journals as a two-row outlined marquee plus plain text
- 一鏟 → 爸 (#life): h2 講台之外; a viewport-tall 爸 whose strokes are the watercolour of him and his child, opening to the whole painting; then three tiltable prints (life-night, life-sketch, and life-collage as the one black-and-white print among colour, on a yellow mat). 爸 is the one editorial choice to confirm with him; fallback glyph is 外
- 信 (#contact): back to shovel yellow; the motto 熱愛資料科學，/ 不怕清資料清到髒兮兮。 at 9vw while glyph-snow piles onto 髒兮兮 and your shovel clears it; he stands at the right with the shovel again; 寄信給林彥光 (mailto:robbinlin@ntsu.edu.tw) as a 96px vermilion pill, 複製信箱, 歡迎與本實驗室聯繫; footer with the sticker, the seven section links and © 2026 林彥光　資料科學家

### signature_moments

- **where:** Hero, on load
  
  **what_happens:** He walks in from the left pushing the amber blade; about 380 glyph tokens are physically bulldozed off the right edge; behind the blade 林, 彥, 光 rise and fatten from weight 200 to 900 in turn; 光 turns white and glows once; late flakes perch on the strokes and the name shrugs them off. Afterwards the visitor's cursor is the blade and the leftover drift can be pushed around. The name itself is never cut, covered at rest, or pushed.
  
  **technique:** One Canvas 2D layer with a small custom particle sim (circle colliders, spatial hash, sleep when still); tokens pre-rasterised into a sprite atlas after document.fonts.ready; static colliders taken from the measured boxes of the live h1 characters; the blade is a kinematic rounded-rect collider driven first by a GSAP timeline, then by the pointer. Name is live text animated with font-variation-settings wght. Cut-out is a plain img moved with transform.
- **where:** Hero, first scroll (pinned 150vh)
  
  **what_happens:** 光 grows from 26vw to roughly 14 times that size around its own centre; its white fill becomes a window onto the full-colour photograph (red truck, blue sky, his smile) which stays still while the window widens, so the photo is discovered rather than zoomed. He and the blade exit right with the last tokens. When the yellow is gone the photo settles into a 48px-radius card on the right 58% and the lede plus the four numerals 5 · 3 · 200+ · 2007 roll into place, each digit column spinning like an odometer.
  
  **technique:** Inline SVG yellow rect with a mask whose black child is the pre-extracted outline path of 光 at weight 900; GSAP ScrollTrigger scrubs the path's transform. The live white 光 is swapped for the mask at identical measured metrics on the first scroll frame. Numerals are digit strips moved with translateY.
- **where:** Every change of side (six times)
  
  **what_happens:** The shovel wipe. The amber blade, full viewport height, crosses the screen with scroll. Each character of the outgoing heading is hit when the blade reaches it, rides ahead of the blade with a random spin and a small hop, and piles up like snow. Behind the blade the next ground colour is revealed, already holding the next giant character, which arrives as five horizontal slices of the same glyph at weights 200, 400, 600, 800 and 900 sliding in from alternate sides and resolving into one 900 glyph. The blade carries the verb phrase (教書, 做工具, 做研究, 上台演講, 帶實驗室) as its caption. Direction alternates left and right.
  
  **technique:** One reusable component: pinned 100vh stage, GSAP timeline scrubbed by ScrollTrigger; reveal done with the two-wrapper curtain trick (outer translateX, inner counter-translate) so only transforms animate; heading characters split with SplitText and given contact times computed from their measured x positions; the sliced glyph is five absolutely stacked copies with clip-path inset bands.
- **where:** 教 (Teaching)
  
  **what_happens:** Five numerals 12, 8, 11, 18, 29, each 78vh tall at weight 900, travel horizontally through a pinned stage. Each numeral is a window: its strokes are filled with that course's screenshot, which pans inside the digits as the pointer moves, like looking into a room through number-shaped glass. When a numeral reaches centre the screenshot escapes its digits and expands to a rounded card with the course name at 6vw, its one line and the link; scrolling on squeezes it back into the next numeral.
  
  **technique:** Live text with background-clip: text and the screenshot as background (SVG clipPath text fallback for Safari paint bugs); background-position driven by one rAF-smoothed pointer value; card expansion is a FLIP tween from the numeral's rect to the card rect; horizontal travel by ScrollTrigger pin.
- **where:** 做 (Tools)
  
  **what_happens:** On cobalt with a faint white grid, 做 and the three product names (SPSScraft, DataFlow AI, 運動統計資料生成器, each fitted to the full width) start as weight-200 white outlines, a blueprint. As each crosses the middle of the screen it is built: weight climbs to 900 and the outline floods solid yellow with a small overshoot. A dashed white line with round dots, echoing the rising Plyometric line of his own SPSScraft chart, draws itself behind the SPSScraft wordmark and its last dot jumps. No axes, no numbers. Each tool's screenshot is a plate that tilts in 3D toward the pointer.
  
  **technique:** CSS only for the build: -webkit-text-stroke with paint-order, color and font-variation-settings scrubbed by ScrollTrigger; SVG path with stroke-dasharray for the line; plates use rotateX/rotateY from a smoothed pointer vector.
- **where:** 研 (Research)
  
  **what_happens:** Four 34vw circles in the red, lime, cyan and orange of the slide behind him roll in from the edges, bump and settle overlapping with multiply blending; each holds one research direction in navy 900. They lean away from the pointer on springs and can be dragged and flung. Below, the three newest paper titles are set at 4.2vw; as you read down, each word thickens from 300 to 800 as it crosses the reading line. Then a 60vh numeral 27 whose strokes are filled with fourteen rows of the real paper titles sliding in alternate directions; it is the link to the publications page.
  
  **technique:** Circles are divs with a tiny spring integrator in one rAF (pointer events for drag); per-word weight via a CSS variable set from ScrollTrigger progress on about 75 spans; the 27 is inline SVG with a clipPath containing text 27 applied to rows of text animated with CSS transforms, paused off-screen by IntersectionObserver.
- **where:** 講 (Talks and consulting)
  
  **what_happens:** A viewport-tall 講 is filled with talk-stage.jpg so the coloured circles of his slide show through its strokes. His speaker cut-out stands bottom right; from his microphone six concentric rings expand, and each ring is a venue name repeated around the circle (衛生福利部・署立台北醫院・台安醫院・雙和醫院・萬芳醫院・台北醫學大學附設醫院), inner ring weight 900 fading to 300 at the outer ring like sound thinning. Rings counter-rotate slowly. Moving the pointer toward the microphone turns the volume up: all rings get bolder. 臨床試驗的統計原則 leaves the mic as a 7vw line. Then a 40vh outlined 2007 and the six consulting services grow out as six cream pills with his small second cut-out standing beside them, as he stands beside the pink bars in talk-chart.jpg.
  
  **technique:** Inline SVG textPath on six circle paths, CSS rotation with transform-box fill-box, wght via one CSS variable from pointer distance; rings are aria-hidden and a plain list carries the venues; pills are scaleX tweens with text fading in after.
- **where:** 帶 (Lab) and 年份里程表 (Career)
  
  **what_happens:** Lab: beside a giant 5 and 6, eleven dots (five yellow, six white) fall into a line behind your cursor and follow it with a springy delay, so the visitor leads the lab for a moment; left alone they jog back to stand under the numerals. Career: four digit columns 44vh tall roll with scroll from 2007 up to 2025, stopping at each real year while the role and institution for that stop swap in beside them.
  
  **technique:** Follow-the-leader chain: eleven elements, each easing toward the previous one's last position in one rAF. Odometer: four vertical strips of 0 to 9 with translateY, a ScrollTrigger timeline with snap points per career stop.
- **where:** 爸 (Off stage) and the finale
  
  **what_happens:** A viewport-tall 爸 shows the watercolour through its strokes; with scroll the character swells until the whole painting of him and his child, books in the air, fills the screen in full colour. Then three prints lie on paper white among cobalt and orange blots; each tilts under the pointer and its cut-out figure floats a little above its own background. Finale: on yellow again, white tokens fall and heap on the characters 髒兮兮 of his motto until the visitor shovels them off; pressing 複製信箱 makes the address burst out as a puff of glyphs and a pill says 已複製.
  
  **technique:** Same SVG mask aperture component as 光, with the outline of 爸 and life-watercolor.jpg. Prints: two aligned layers (jpg plus night-profile.png or sketch-selfie.png cut-out) on a preserve-3d card. Finale reuses the hero particle sim with a top emitter and the motto's line boxes as colliders; clipboard API with a select-text fallback.

### visual_system

**palette:**
- #FFC21A shovel yellow: hero and finale ground, the built fill on cobalt, highlights behind YK Lin in author lists
- #F08A00 blade amber: the shovel blade, the wipe bar, the custom cursor, focus rings
- #14213D beanie navy: the only ink for body text and most giant type; never used as a ground, and pure black is never used
- #FFF6E3 sunlit snow cream: grounds for 教, 研 and the publications page; cards
- #FFFDF7 snow white: glyph tokens, the lit 光, text on cobalt
- #D9361E glove and truck vermilion: the 彥光 sticker, the mail button, the career ground (small text there sits on cream cards for 4.5:1)
- #2452CC jeans and watercolour cobalt: the 做 blueprint ground; the darkest ground on the site
- #FF8FB8 slide pink: the 講 ground, sampled from the bars in talk-chart.jpg
- #57C785 new-leaf green: the 帶 ground, navy text on it
- #EF3E36 / #A8DB3D / #25B4E8 / #F58B2B: the four research circles, sampled from the slide in talk-stage.jpg

**type_treatment:** Chiron GoRound TC for every glyph, Chinese, Latin and numerals, including canvas tokens and SVG text; no second face, no italics, no vertical text anywhere. Five sizes only. (1) Side characters: font-size min(100vh, 92vw), deliberately larger than comfortable so part of the glyph is cropped by the screen edge like a billboard seen too close. (2) The name: 26vw per character, always horizontal, always whole. (3) Numerals: 78vh as windows, 40 to 60vh as landmarks (2007, 27, 5, 6), 14vw for the four key numbers. (4) Statement lines: clamp(40px, 7vw, 112px), weight 900, line-height 1.02. (5) Reading text: 18 to 20px, weight 500 (400 looks weak in a rounded face on colour), line-height 1.75; labels 14px weight 700. The weight axis 200 to 900 is used as a material with fixed meanings: 200 outline = not built yet or far away, 900 solid = built, near, loud. Six uses: the name puffing up on load; side characters arriving as five slices at five weights; blueprint outlines being built in 做; words thickening as you read paper titles; ring weight as volume in 講; year keys on the publications page. Outlines use -webkit-text-stroke 2 to 3px with paint-order: stroke fill. Splitting is applied to headings (characters shovelled into heaps) and to side characters (weight slices), never to his name. Photos enter through letterforms first (background-clip: text or SVG masks), then open.

**shapes_and_texture:** One shape family, taken from the typeface: the round-capped stroke. Everything that is not a glyph is a pill, a dot, a ring or a squircle with 40 to 48px radius; rules are 6px navy lines with round caps at the same thickness-to-size feel as weight 900. Flat colour, no gradients except the single glow behind 光, no drop shadows except a hard 8px navy offset on sticker-like cards. The only texture is the glyph-snow itself. Two local exceptions: a faint white 4vw grid on the cobalt 做 ground (blueprint), and cobalt and orange blots with feTurbulence-roughened edges on the 講台之外 ground, matching the watercolour. No arches, no frames with pointed or arched tops, no thin black borders.

**photo_treatment:** No filter of any kind on any photo; colour stays as shot. snow-full.png: the walking figure in the hero and the standing figure in the finale, 86vh tall, shown at or below native width. snow-half.png: a small peeking sticker (max 220px wide) at the top of the publications page. portrait-snow-full.jpg: what the 光 aperture opens onto on desktop, object-position chosen to keep his face and the red truck; then a 48px-radius card. portrait-snow.jpg: the same aperture on phones (its portrait crop fits), the no-JS hero image and the OG image. course-measurement / advstat / multivariate / realworld / methods .jpg: fills of the numerals 12 / 8 / 11 / 18 / 29, then the expanded cards. tool-spsscraft.png, tool-deck.jpg, tool-spss.jpg: tilting plates in 做 with their existing alt text. talk-stage.jpg: fill of the giant 講. talk-stage-speaker.png: the figure the rings come from, max 600px tall. talk-chart.jpg: a colour print card in the consulting part. talk-chart-speaker.png: the small figure beside the six pills. life-watercolor.jpg: fill of 爸, then full-bleed. life-night.jpg (max 360px wide because it is low-res), life-sketch.jpg, life-collage.jpg: the three prints; the collage is the single black-and-white item, on a yellow mat between colour prints. night-profile.png and sketch-selfie.png: the floating upper layer of their own prints for the 2.5D pop-out.

### motion_system

**load:** Gate on document.fonts.load for the display glyphs (1.5s timeout), then one GSAP timeline: 0.3 to 1.5s blade and cut-out cross with power3.inOut while the sim runs; name characters rise and go wght 200 to 900 with elastic.out(1, 0.5) at 0.55 / 0.85 / 1.15s; 光 colour and glow at 1.2s; flurry 1.5 to 2.2s; shrug at 2.3s; pill, Y. K. Lin and the six keys by 3.0s. A sessionStorage flag shortens it to 0.6s on return visits. The sim sleeps when nothing moves.

**scroll:** Lenis smoothing on fine pointers only, native scroll on touch. GSAP ScrollTrigger owns every pin: hero aperture 150vh, each shovel wipe 100vh, numeral track about 350vh, odometer about 300vh, 爸 aperture 150vh. Between pins the content is ordinary flowing layout. Scroll-linked weight on paper titles and blueprint wordmarks. Each effect has one rAF loop, stopped off-screen and when the tab is hidden.

**pointer:** Over the snow canvases the cursor is the amber blade and pushes tokens. In the hero, hovering or focusing a side key makes his cut-out lean toward it (rotateY up to 12deg, 18px shift), the name layers shift the opposite way with a 3D tilt, the ground cross-fades toward that side's colour and a 78vh outline of that character ghosts behind the name. Giant side characters breathe: weight follows pointer distance. Numeral windows pan their screenshot. Research circles lean away and can be dragged. Rings get louder near the mic. Eleven dots follow. Prints and tool plates tilt. All pointer values are smoothed in a single shared rAF.

**section_transitions:** The shovel wipe described above, six times, alternating direction, each carrying the verb phrase for the side it uncovers; the outgoing heading's characters are the snow. On arrival the side character assembles from five weight slices. The career scene is entered and left by its own odometer roll instead of a wipe, for rhythm.

**page_transition:** index to publications: clicking the 27 scales the numeral until its cream fill floods the screen, then navigates; publications.html opens with the same 27 shrinking from flood into its place as the page's hero numeral. Implemented with cross-document View Transitions (view-transition-name on both 27s) where supported, otherwise a JS overlay driven by a sessionStorage flag. publications to index (回到首頁 or any rail link): the amber blade sweeps the paper list off to the right, and the home page arrives at the target anchor with the blade leaving. Under reduced motion both are plain navigations.

### publications_page

Same world, cream ground. The hero is the 27 the visitor just flew through, 60vh, strokes filled with moving micro-rows of titles, with the real h1 27 篇代表著作, the line 運動與健康領域，2018 至 2026 年，由新到舊。 and 回到首頁. That numeral is also the live result counter: filter to 2025 and it rolls to 3; type a keyword and it rolls to the match count (an aria-live line says 共 N 篇). Search: the input is the headline, set at clamp(40px, 9vw, 132px), weight 900, navy with an amber caret; the placeholder 搜尋著作 is a weight-200 outline, so whatever you type becomes the biggest thing on the page. Year filter: 全部 2026 2025 2024 2023 2022 2021 2020 2019 2018 as a row of 6vw year keys at weight 300; the active year swells to 900 and fills yellow. Results: rows that stop matching are shovelled out to the right with a small spin and their space closes (FLIP); matches keep a yellow pill behind the matched substring. Each year group has its year as a sticky outlined 20vw numeral; titles are 28 to 34px weight 700; in every author line YK Lin (林彥光 in the Chinese paper) is weight 900 on a yellow pill so you can see where he sits in each team. Search covers title, authors and journal. Empty state: the small cut-out with the shovel and 找不到。換個關鍵字試試。 All 27 entries are in the HTML in source order, exact text.

### mobile_plan

390x844 is designed as its own poster, not a shrunken one. Hero: the name stays horizontal at 33vw per character bleeding 2vw off both edges (never stacked vertically); he stands 68svh tall in front of the lower right; 120 tokens at canvas DPR 1.5. The finger is the shovel: horizontal drags push snow, vertical drags scroll (touch-action: pan-y). The six keys become a bottom dock in thumb reach with 48px targets and full labels 教學 工具 研究 演講 來信; the rest are in a sheet. Wipes run bottom to top so the blade pushes the old heading up and off with the scroll direction, with 60svh pins. Teaching is a vertical stack of numeral windows 62vw tall; tapping one opens it into its card with a visible button, no hover needed. Tool names are built by scroll. Research circles sit 2x2 at 44vw and can be dragged and flung. Rings are centred on the mic with the figure at 40svh, and scroll position plays the role of volume. The eleven dots follow a dragging finger and otherwise trail a scroll-driven path. Odometer digits are 34vw with snap stops. 爸 opens to the painting full width; the prints become a swipeable snap deck that tilts with swipe velocity. Finale: finger clears the snow; the mail pill is full width and 64px tall. Publications: sticky search (never below 16px, so iOS does not zoom), year keys as a horizontally snapping strip, single-column list. Units are svh/lvh so the address bar does not break pins.

### fallback_plan

JS off: no .js class, so nothing is hidden. Every scene is a normal block in document order with its ground colour, its giant character as a static decorative glyph beside a real h2, and all text and links. The hero is a static yellow poster: h1 at weight 900, the cut-out, the photo, the lede, the four numbers. Numerals filled with screenshots still work (pure CSS) and each course is also a plain linked card. Rings are replaced by the venue list; the odometer by a list of years and roles; apertures are shown open, with the photo or painting as an ordinary image next to the character. Publications lists all 27 grouped by year with year jump links; search and year keys are injected by JS, so there are no dead controls. Reduced motion: a real static composition, not a frozen animation. No canvas sim (a few tokens are placed as static tilted spans in a low drift), no pins or scrubbing, weights fixed, wipes replaced by a still amber bar between colour blocks with a small still heap of tilted letters, rings and marquees still, numerals show final values, hover feedback by colour only, page changes are plain navigations. The 動態 開/關 pill gives the same static mode to anyone; loops also stop when the tab is hidden. All URLs are relative, CSS and JS carry ?v=timestamp, focus rings are 3px amber, the rail and every control are keyboard reachable.

### tech

**libraries:**
- gsap (core) vendored in vendor/
- gsap ScrollTrigger
- gsap SplitText
- lenis (fine-pointer devices only)
- no physics library and no WebGL: a custom Canvas 2D particle sim of about 200 lines (matter-js held in reserve if it underperforms)
- dev-time only, not shipped: fontkit or opentype.js to extract the outlines of 光, 爸 and the digits 2 and 7 from the OFL font into inline SVG paths

**hardest_part:** The opening sweep, because it joins three different rendering worlds that must agree to the pixel at every breakpoint: live accessible DOM text animating its variable weight, a Canvas particle sim whose colliders are measured from that text after the web font arrives, and a cut-out image on a GSAP timeline. Getting 380 tokens to feel like shovelled snow (mass, friction, piling, sleeping) at 60fps on desktop and 120 tokens on a mid-range phone, with the name clean and readable inside 1.3 seconds, is the part that needs the most tuning. Second hardest is making six pinned, scrubbed wipes plus two apertures behave on iOS Safari, where the address bar resizes the viewport and background-clip: text has paint bugs under transforms.

**risks:**
- Animating wght on a viewport-tall CJK glyph re-rasterises every frame; on weak phones it can stutter. Mitigation: only one giant glyph animates at a time, phones step through 4 discrete weights, and the slices use pre-set weights with transform-only motion.
- Google Fonts serves CJK in many unicode-range slices; a late slice would flash a fallback face at 26vw. Mitigation: a first tiny request limited with the text= parameter to the ~40 display glyphs and digits, an intro gated on fonts.load with a 1.5s timeout, and the hero hidden only by opacity inside the .js gate.
- Safari background-clip: text and huge scaled text can paint incorrectly. Mitigation: the two apertures and the 27 use SVG paths and masks everywhere; numeral windows fall back to SVG clipPath text.
- Scroll length: about twenty screens with several pins can tire. Mitigation: short pin distances, the always-visible character rail, and all real content in normal flow after each pin.
- Low-resolution sources (snow-full.png 439px wide, speaker cut-outs 222px and 141px wide, life-night.jpg 640px). Mitigation: the type carries the scale, so every photo is shown at or under native size on 1x and never as a full-bleed hero except the 1500px snow photo and the 1600px watercolour.
- Single-character navigation can be cryptic. Mitigation: labels unfold on hover and focus, aria-labels carry the full names, the phone dock shows full words.
- Taste risk: he may find the shovel joke too cute, or prefer not to see 爸 at that size. Both are isolated: the blade is one restylable component, 爸 can become 外 without touching the system.
- Scope: eleven scenes for one engineer. Mitigation: four reusable components (particle sim x2, aperture x2, wipe x6, numeral window x5) cover most of it; rings, circles, dots and odometer are each under a day.

### auspicious_check

Point by point against lesson 1. No greyscale or desaturation: no CSS filter touches any photo; his portrait is the full-colour snow photo and its cut-out. No arch-top frame: photos appear only inside letterforms, circles, or squircles with 40 to 48px corners. No kai, brush or serif: one rounded face for every glyph. No small vertical text beside the name: there is no vertical text on the site at all; the name is always horizontal, the job title is a horizontal pill, and the 彥光 seal is reinvented as a horizontal, tilted vermilion sticker. No black-and-white palette and no mostly-black hero: the hero is 100% shovel yellow, the darkest ground anywhere is cobalt #2452CC, navy exists only as ink and #000 is never used. No flowers, incense, candles or sepia: the white in motion is letters and numbers behaving as snow that gets played with and cleared. The black-and-white collage appears once, as one print on a yellow mat between colour prints in 講台之外. Beyond the list, the name is treated as something lucky: it rises from below and grows fatter, 光 lights up, and it is never sliced, struck through, covered at rest, faded or pushed away (only section headings are shovelled); the composition is asymmetric with a smiling man mid-action, the opposite of a centred memorial portrait. What makes it feel lucky and alive: yellow-gold with vermilion is the classic auspicious pair; round forms read as 圓滿; things inflate, bounce, roll and ring; and the first event on the page is a mess being cleared so that light appears.

### not_academic_check

The home page is organised by what he does, in his own verbs, not by CV headings: 教 做 研 講 帶 爸, each a different colour, a different behaviour and a different kind of evidence (five working course sites you can enter, three tools you can open or download, four circles and three titles, six places he has spoken, eleven people he leads, a painting of him with his child). The university name and 教授 appear nowhere on the home page; he is 資料科學家 in the hero pill, the title tag, the meta description, the career stop for 2025 and the footer. The career list is demoted to a playful year odometer between sides rather than a headline section, and the full paper list lives on its own page. Papers on the home page are treated as poster headlines, not citations. In line with lesson 4 there is no axis, tick, legend, readout or bell curve anywhere: the statistical echoes are a jumping dashed line, coloured circles, pills of different lengths and rolling digits, all used as play. The first and last things a visitor sees are a man laughing with a snow shovel and his own sentence about not minding getting dirty, and the emotional peak is 爸 opening into the watercolour, which no CV has.