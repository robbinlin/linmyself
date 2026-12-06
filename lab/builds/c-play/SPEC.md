# BUILD C — 「黃鏟子：髒兮兮 → 亮晶晶」 everything he made has weight (port 8803)

**One sentence:** a heap of colourful dirty data rains onto his giant name, his photograph hands you the yellow shovel, and everything he has made — five courses, three tools, twenty-seven papers, twenty years — is a solid object with weight that you can push, throw and stack until the 光 in his name lights up.

**This build is the interaction bet.** He asked twice for 更多 interaction and now for 最瘋狂. Here the page is physical: real rigid bodies, real collisions, things that land with a thud and right themselves. The engineering judge ranked this concept first; the client lens warned exactly how it fails: *a ball pit, a kindergarten counting toy, him as a mascot.* So the rule of this build is **heavy, few, meaningful, self-righting**:

- **Heavy:** objects are large flat-colour slabs and blocks with mass, not hundreds of bouncy balls. Squash on landing, a 3 px screen thud, then stillness.
- **Few:** the only swarm is the dirty-data pellets, and they are capped (≈ 180 desktop, ≈ 70 phone) and get cleared, not accumulated.
- **Meaningful:** every body is one real thing from CONTENT.md and the count on screen equals the number in the markup (5, 3, 27, 5 + 6…). Nothing is a ball for the sake of a ball.
- **Self-righting:** anything carrying text settles upright and legible within a second (angular spring to 0°), and **no fact ever requires play to be read** — all text and links are DOM, laid out by CSS first; physics only borrows the elements and gives them back (a 「歸位」 reset returns everything to the CSS layout, and it happens by itself after idle).
- He is always the photograph (`snow-full-shovel.webp`): no wobbling doll base, no cartoon outline, no sticker-mascot of his face.

The full original concept and the judges' reasoning are appended below for reference; **where this page and the appended concept differ, this page wins.**

## Palette

shovel `#FFC928` ground · ink `#14224A` (text only, never a ground) · cream `#FFF8EC` · vermilion `#E03A26` (tiny accents) · cobalt `#1D5FD8` · sage `#8FA77F` · pink `#FF8FA3` · apricot `#FF9A5A`. Pellet colours: cream, cobalt, pink, sage, apricot (no white-on-blue-on-yellow screens, no red pellets on his name). Flat colour, hard offset shadows in a darker tint of the ground, no gradients, no outlines everywhere.

## The engine

- matter.js (vendored), one `Engine` per physical section, created when the section nears the viewport and **destroyed/slept when it leaves**. Fixed timestep with an accumulator and delta clamp; your own pointer handling (not `Matter.Mouse`); clamped velocities; sleeping enabled.
- Rendering: pellets on one Canvas 2D inside the section **under** the DOM; text-bearing bodies are real DOM elements moved with `transform` (so they stay selectable, focusable links).
- Colliders for the name are built from the DOM glyph boxes / a few convex hulls per glyph after `document.fonts.load` resolves (timeout → plain boxes). Rebuild on resize.
- The shovel: on fine pointers a kinematic wide yellow blade body follows the cursor (`pointer-events:none` follower; native cursor stays). On touch, a **tap is one sideways impulse** and a horizontal drag pushes; vertical scrolling is never blocked (`touch-action: pan-y`).

## Hero (the recordable 3 seconds)

- 0 ms (CSS): shovel-yellow screen; 林彥光 in ink, weight 900, ≈ 22vw glyphs on one line; 「資料科學家」 pill; the full-colour figure at the right with the real shovel; lead sentence, two buttons, the four facts as four heavy slabs (5 / 3 / 200+ / 2007) along the floor; four facet links. This is the static composition.
- JS intro (≤ 2.4 s): the three glyphs drop in 80 ms apart, fattening 300→900, squashing on landing. Pellets pour from two spouts, ping off the strokes and settle on the floor **beside** the name (they may perch briefly, but a soft upward shrug shakes the name clean within a second: at rest, nothing sits on his name). At 2.4 s the blade pops off the handle in his photo and arcs to the pointer; speech pill 「資料很髒。鏟子給你。」; a chip counts 「還有 N 筆髒資料」.
- Play: push pellets off either side of the screen (sideways only; an invisible floor keeps them from being buried). When N hits 0: **光 lights up** (a warm glow out of the glyph, the ground flashes from yellow to gold for a beat), the chip reads 「亮晶晶」, the blade flies back to his hands. With reduced motion / `?still=1`: already clean, 光 already lit.
- The figure leans toward the hovered facet link and the name layers counter-move with slight tilt (the parallax he asked for).

## Sections — each a different physical behaviour

| section | ground | the bodies | behaviour |
|---|---|---|---|
| `#teaching` 五門課，五個網站 | cream | five big course blocks (each a real screenshot card with title, 12 章 / 8 章 / 11 章 / 18 週 / 29 單元, description, link), sized by nothing false (equal mass) | they drop one by one and stack into a leaning tower you can nudge; they always re-settle upright into a readable shelf; clicking a block follows its link |
| `#tools` 自己做的三個工具 | cobalt or sage | three tool slabs with real screenshots and their buttons — three separate things | a seesaw/balance beam would imply comparison, so no: they stand on three separate plinths and each **does its own trick** when poked (SPSScraft stamps out a clean chart card; DataFlow AI sweeps pellets off its plinth; the generator dispenses a handful of fresh pellets) |
| `#research` 研究的四個方向 | shovel | four direction words as four wide heavy bars; three recent paper slabs; a giant 27 block that is the door to publications.html | the bars swing in on hinges like signboards and settle; push the 27 over and it falls flat into the next page (page transition) |
| `#talks` 演講與統計諮詢 | pink/apricot | the two stage photos (captioned only 上台演講) pinned up; six venue plates; six service plates | plates hang on two rails and sway when the cursor passes (pendulum constraints), settle fast |
| `#lab` 實驗室近況 | sage | eleven small round-cornered tokens, 5 + 6, computed from markup; six news cards | the eleven follow the cursor in a loose flock with soft collisions, then line up as 5 博士生 / 6 碩士生 when left alone |
| `#career` 一路走來 | cream | role bars of true length 2007→2026 as translucent slabs that **overlap** (multiply) rather than collide; full-text labels | they slide in along the time line from the right and stop at their true years; no gravity here (time does not fall) |
| `#life` 講台之外 | apricot | the watercolour large (it paints itself: pencil → wash → real image), three other images as loose prints, B&W collage once and smallest | prints can be dragged and tossed and come to rest tilted; no pellets and no shovel in this section |
| `#contact` | gold | the motto at poster size; 髒兮兮 grubby, rub it to gold; mail + copy; closing 「原來都在這張照片裡」 with the uncropped photo and four quiet colour labels; 「謝謝，你清掉了 N 筆。換我回你信。」 (N = pellets the visitor actually cleared; hide if 0) | the cleared pellets return as a tidy sorted row by colour — dirty data, cleaned |

Scroll budget: no pinned scenes are required at all (physics is time-based); at most two short pins on desktop if they earn it (watercolour, 27 → publications). None on touch.

## Publications page

27 paper slabs stacked in nine year-shelves of three (compute). The search field is large; typing makes non-matching slabs slide off to the side bank (moved aside, dimmed, never covered) and the matches drop into a neat column; the giant count re-forms. Year chips are nine coloured blocks (warm 2026 → cool 2018). His name in each author line on a yellow pill at 900 (`PDYK Lin` verbatim). Filter state in the URL; all 27 in the HTML; works with physics off as a plain filter.

## Phone

Its own design: lower body counts, gravity gets a gentle tilt from scroll velocity (not device motion permissions), tap = push. Stacks become tidy shelves quickly. Nothing overlaps text at rest.

## Cut list

The wobbling 不倒翁 base under his figure, cream die-cut cartoon keyline around him, 260+ pellets, pellets resting on his name, any ball-pit screen, physics on every section at once, `Matter.Mouse`, device-orientation prompts, objects whose size pretends to be data.

## Priority if time runs short

static both pages → engine spike (name colliders + pellets + blade) → hero full loop to 「亮晶晶」 → teaching stack → publications shelves → research signboards/27 → contact (rub-clean, reveal, tally) → lab flock → the rest.


---

# APPENDIX 1 — what the judges said about this concept (their fatal flaws are your checklist)

## jury chair (awards lens) — score 6.1

The core gesture is right and it has one excellent beat: the blade that is cropped off his cut-out unclips and flies to your cursor with 「資料很髒。鏟子給你。」. The self-righting law (anything that carries text returns to upright and readable) and the decision to make the readable page and the toy the same DOM are mature thinking, and the cultural care is thorough (refusing the 鏟光/清光 pun, rays from the glyph not from behind his head). But judged on originality this is the weakest. A matter.js rain of pills onto giant type that you can drag and throw is among the most reproduced tricks on personal sites, and the surface (3px navy outlines, hard offset shadows, die-cut stickers, saturated flats) is the neo-brutalist sticker template. The 'single idea' is a physics engine, not an idea: nine dioramas (book stack, three machines, balls, plinth, staircase, pawns, clothesline, tape measure, stamps) share gravity and nothing else. It explicitly has no pinned or scrubbed scenes, so the transitions he asked for are the thinnest of the six (a wavy edge and a few pellets). It will be fun for forty seconds and then read as a toy box.

**Fatal flaws they named:**
- Known template in costume: matter.js falling tokens plus drag-and-throw plus sticker-brutalist styling; a jury has seen this many times.
- Nine unrelated toy stations with no shared visual law: toy parade, lowest refinement of the six.
- Effectively no section transitions, against an explicit client request.
- The three-machine conveyor presents three independent tools as one pipeline: an invented relationship under the never-invent rule, patched only by a disclaimer line.
- The client becomes a wobbling roly-poly that visitors flick, and his students become faceless pawns; dignity and omen risk needing explicit sign-off.
- A running counter 「還有 260 筆髒資料」 is a game HUD readout; play becomes a task.

## the client lens (林彥光 himself) — score 6.5

This is the funniest and most hands-on pitch. It uses my photo, my motto and my yellow, and 「資料很髒。鏟子給你。」 with the blade unclipping and flying to the cursor is the best single joke in all six. Its cultural care is also the most thoughtful: no name in red, deliberately not using 鏟光 / 清光, rays opening from the 光 glyph rather than behind my head, a wide pusher never a spade, a staircase that climbs. I do not mind being goofy (the watercolour shows that). But the first thing that happens to my name is 260 pieces of 髒資料 dumped on it, and they stay there with a counter reading 「還有 260 筆髒資料」 unless the visitor does the cleaning. 光 is switched off by default, so my light is a reward for chores. I put 最精緻 first, and this is 3 px outlines, toy blocks, machines on a conveyor, faceless pawns for my students and a mascot of me in the corner changing costume. That is 可愛, not 設計感, and it is the pitch most likely to be called childish in a bad way. Me as a 不倒翁 on a red dome is funny once; across nine scenes, for visitors from hospitals and ministries, it wears thin. Nine different toys is a gimmick parade, as the pitch itself admits.

**Fatal flaws they named:**
- Dirty data is dumped onto my name and left there by default, with a counter announcing how dirty it still is, and 光 is unlit until the visitor works. My name must start clean and lit; mess belongs on the ground and on headings.
- The toy aesthetic (thick navy outlines, hard shadows, blocks, machines, pawns, a corner mascot of me) fails 'most refined' and 'more design sense'. This is the highest risk of the six for being rejected as childish.
- Me as a wobbling 不倒翁 doll and a costume-changing 小彥光 is a dignity risk; it needs my explicit consent and should not be the site's governing rule.
- My students as eleven faceless pawns: 'faceless' and 'pawns' are both the wrong feeling for people I supervise.
- The conveyor linking three independent tools implies they are integrated, which is a factual misimpression the copy has to fight.
- matter.js bodies made from live DOM text (stack jitter, blurred rotated text, objects resting on copy) can break the page it is meant to decorate.

## engineering lens — score 7

Most shippable architecture of the six. Three decisions do the work. (1) The toy and the readable page are the same DOM, laid out by CSS at rest, and physics only starts from that layout, so JS-off, reduced motion and a failed physics init all land on a finished page. (2) Nothing is pinned and stages wake by visibility, so the QA harness's instant scroll jumps, resizes and iOS address-bar changes cannot strand a half-scrubbed state. (3) One matter.js kernel is reused at every station, with no WebGL and pellets drawn from a sprite atlas on Canvas 2D. Body counts are sane (about 260 dynamic plus roughly 240 static rects on desktop, 110 pellets on phones) and should hold 60fps. The touch plan is the simplest and most honest: tap is one radial shove, vertical pan is never blocked, tilt is optional.

Why not higher: nine stations plus a ball-pit publications page is the pitch's own 3 to 4 weeks. In one session expect the kernel, the hero and four or five stations; the linked conveyor and the gravity-built career should be cut first, as its own cut list says. Unbuilt stations fall back to a complete static layout, which is why this still scores well. Physics is emergent, so its bugs are intermittent: stacks of DOM-synced text bodies jitter, objects escape after a resize or a hidden tab, and 'feel' cannot be checked from screenshots.

Technical traps:
- matter's Mouse/MouseConstraint calls preventDefault on wheel and touch and will kill page scrolling. Write your own pointer-to-Constraint code.
- matter has no continuous collision detection. A spring-driven blade at pointer speed will tunnel through 12px pellets unless per-step travel is clamped or the step is sub-divided.
- Use a fixed timestep with an accumulator and a delta clamp. matter 0.20 warns above 16.7ms, and stepping once per rAF doubles speed on 120Hz screens.
- Glyph colliders built before the weight-900 font slice has loaded have the wrong shape. Gate on document.fonts.load and rebuild.
- 'One fixed canvas' has to become an absolutely positioned canvas inside each stage, or pellets slide off the strokes during native touch scrolling.
- With JS on and reduced motion, the books must default to open, or the harness's visible-text check fails on the course one-liners.
- Rotated DOM text blurs. Snap to 0 degrees and integer pixels at rest and only set will-change while moving.

**Fatal flaws they named:**
- No hard-constraint break as pitched. The thing that would sink it is scope: nine physics stations plus a physics publications page cannot all be tuned in one session, so the conveyor and gravity-built career must be cut up front rather than left half-working.
- Course descriptions and screenshots sit behind a pull/open interaction when JS is on. If reduced-motion mode keeps the books closed, required text is not visible and the QA report fails.


---

# APPENDIX 2 — the original concept pitch, in full (reference only; the director's page above wins on any conflict, and CONTRACT.md wins over both)

## 黃鏟子 The Yellow Shovel（髒兮兮 → 亮晶晶）

### one_line

A heap of colourful "dirty data" rains onto his giant name, his cut-out hands you the yellow snow shovel from his own photo, and everything he has made (five courses, three tools, his papers) is a heavy object you can push, pull, throw and stack until the 光 in his name lights up.

### why_him

The concept comes from joining two things only he has: the hero photo he chose (smiling, holding a yellow snow shovel) and his lab motto 「熱愛資料科學，不怕清資料清到髒兮兮。」. Shovelling is cleaning, so the visitor does his motto with his shovel.

Every station is built from a true detail:
- **The handoff:** the brief notes the shovel blade is cropped off `snow-full.png`. I use the flaw: he has handed the blade to you.
- **His name:** 林 (woods) catches the falling data in its strokes; 光 (light) switches on when the data is clean.
- **Dirty pellets:** three species named in his own DataFlow AI copy: 缺失值, 重複值, 異常值.
- **Books:** five course books whose thickness is 12 章 / 8 章 / 11 章 / 18 週 / 29 單元. Flying books already appear in his watercolour and in his 懸案書庫 course site.
- **Machines:** the generator lever pours 30 points because `tool-spss.jpg` shows 樣本數量 30. SPSScraft prints its real journal figure. Its 81 MB is a weight plate.
- **Balls and blocks:** the research balls and the venue blocks take their shape from the coloured circles on the slide in `talk-stage.jpg`, and the blocks their pink from the bars in `talk-chart.jpg`.
- **Lab:** 5 + 6 students are 11 pawns.
- **Career:** statistical consulting since 2007 is the floor the other roles stand on.
- **Seal:** his 彥光 seal becomes the reviewer stamps.
- **Dad:** the watercolour with the child is the warm centre of the life scene.

It also keeps what he said he liked: the portrait leaning toward his facets, counter-moving rays, 3D tilt, and the rounded typeface he picked.

### first_three_seconds

At 1440×900:

- **0.0 s.** The whole screen is shovel yellow #FFC928 with a faint print grain. There is no loader and no fade from dark. The nav is already there: red rounded seal 彥光 + 林彥光 on the left; 教學 / 工具 / 研究 / 演講 / 來信 on the right.
- **0.0–0.6 s.** 林, 彥, 光 fall in from above, 80 ms apart, in navy #14224A at 22vw (about 317 px each). Each glyph fattens from weight 300 to 900 as it lands, squashes (scaleY 0.86 → 1.04 → 1) and shakes the viewport 3 px. A navy pill 資料科學家 and "Y. K. Lin" drop onto the line above.
- **0.4–1.6 s.** His full-body cut-out (`snow-full.png`, about 800 px tall, cream die-cut edge) rolls in from the right on a red half-dome base, rocks ±9° like a 不倒翁 and settles beside 光, leaning a few degrees toward the pointer.
- **0.7–2.4 s.** About 260 pellets (12–26 px; sky blue, cream, red, green, pink) pour from two spouts above the screen. They ping off the tops of the strokes, snag in the branches of 林, the bowl of 彥 and the legs of 光, and spill onto the floor against four heavy number slabs (5 / 3 / 200+ / 2007) and his red base. They bounce off the description and the two buttons, so that text stays clear.
- **2.4 s.** The yellow blade on the end of his shovel shaft unclips with a pop and arcs to the visitor's pointer. A navy speech pill by his glove reads 「資料很髒。鏟子給你。」
- **By 3.0 s.** The first mouse move has sent a spray of pellets flying. A chip counts 「還有 260 筆髒資料」.

The feeling is a laugh, then an itch to push things.

### structure

- 頂欄與小彥光 (persistent): red rounded seal 彥光 + 林彥光 + 教學 / 工具 / 研究 / 演講 / 來信 (mailto). A 96 px roly-poly half-body cut-out parked bottom-right is the control hub: 暫停動態 / 全部歸位 / 搖一搖 / 回到最上面.
- 開場〈資料很髒，鏟子給你〉 (yellow #FFC928): 資料科學家, 林彥光, Y. K. Lin, the self-description, CTAs 看教學網站 and 試試我做的工具. Four heavy slabs merge the four key numbers with the four facet links: 5 門課的教學網站 → 教學｜五門課，五個網站; 3 個自己做的工具 → 工具｜三個自己做的工具; 200+ 篇論文 → 研究｜四個方向，27 篇著作; 2007 年起做統計諮詢 → 演講｜到醫院講統計. The data pile, the shovel, the full-body 不倒翁.
- 教學〈五本書疊起來〉 (cream #FFF6E3): 每門課都做成一個可以自學的網站。點課名進入。 Five books lie flat in a stack so the spine text is horizontal. Each spine carries the course name as the real link plus its size (12 章 / 8 章 / 11 章 / 18 週 / 29 單元). Pulling a book opens it on the reading desk: its course-*.jpg screenshot, the one-line description, 進入網站.
- 推雪帶 (transition band): the six verbs 教書 · 做工具 · 做研究 · 上台演講 · 統計諮詢 · 帶實驗室 as six fat tiles pushed across the screen by a 300 px yellow blade as you scroll.
- 工具〈三台機器〉 (sky #3BA7F0): the intro line, then three machines on one conveyor: 運動統計資料生成器 (panel shows tool-spss.jpg, red lever, 打開資料生成器) → DataFlow AI (monitor shows tool-deck.jpg, 打開 DataFlow AI) → SPSScraft (press that prints tool-spsscraft.png; 原型 v0.12.2，需要 jamovi 2.3 以上，檔案約 81 MB; 下載 SPSScraft with the exact Dropbox dl=1 URL). Microcopy: 三個工具各做各的事，我把它們排成一條線給你玩。
- 研究〈四顆球〉 (red #F0452B): four big labelled balls (精準大健康 Precision Health / 人工智慧與預測模型 AI & Prediction / 心理計量學 Psychometrics / 運動與身心健康 Exercise & Well-being) bounce on three cream slabs holding 最近發表的三篇 (year, title, journal). The line 運動與健康領域的代表作，2018 至 2026 年共 27 篇。 and a round pocket-button 看 27 篇代表著作 → publications.html.
- 演講與統計諮詢〈站上去〉 (green #34B37A): 受邀到醫院和衛生單位，講臨床試驗的統計原則。 talk-stage.jpg as a tilting screen with the speaker standee in front; talk-chart.jpg beside it. Six venue blocks (衛生福利部, 署立台北醫院, 台安醫院, 雙和醫院, 萬芳醫院, 台北醫學大學附設醫院) drop and stack into a plinth. A six-step staircase holds 統計諮詢，2007 年起 with the six services in lifecycle order.
- 實驗室〈洗好，晾起來〉 (cream): 目前有 5 位博士生、6 位碩士生 as 11 faceless mini roly-poly pawns. The motto is set huge with pellets clinging to 髒兮兮. The six 2024–2026 news items are landscape colour cards pegged on two sagging lines.
- 經歷〈捲尺〉 (pink #FF7BAC): a yellow tape measure from 2007 to 2026. The five role blocks drop onto it and stack where years overlap, standing on a full-width base bar 統計諮詢 2007–. Five legend cards carry the exact years, roles and organisations. Eight reviewer-journal seal impressions with the reviewer sentence.
- 講台之外〈走出照片〉 (paper cream with blue and orange watercolour washes): life-watercolor.jpg large with drawn books flying out of it. Throwable prints of portrait-snow-full.jpg, life-sketch.jpg, life-night.jpg and life-collage.jpg. The standee stands in front of his snow print, as if stepped out of it.
- 來信〈亮晶晶〉 + footer (yellow): the motto in two lines, the pellets tidying themselves into a dot-matrix 光, 寄信給林彥光 (mailto), 複製信箱, 歡迎與本實驗室聯繫, footer links 教學 / 工具 / 研究 / 演講 / 實驗室 / 經歷 / 講台之外, © 2026 林彥光　資料科學家.

### signature_moments

- **where:** Hero: data settling on the strokes of 林彥光
  
  **what_happens:** About 260 pellets fall and come to rest on the real stroke shapes of the three glyphs: in the forks of 林, inside 彥, on the legs of 光. They also rest on button tops, on the four number slabs and on his red base. Three species are dirty: a hollow dashed ring marked NA (缺失值), two fused twins marked ×2 (重複值), and an oversized red ball marked 999 or -1 (異常值). Pushing them past the left or right edge counts down the chip 「還有 N 筆髒資料」.
  
  **technique:** matter.js world. Each glyph is rasterised to an offscreen canvas after document.fonts.load, alpha-sampled on a 14 px grid, and row-runs are merged into roughly 60–80 static rectangles per glyph. Pellets are circles and pills drawn from a pre-rendered sprite atlas on one fixed Canvas 2D (DPR capped at 2, or 1.5 on phones). Text blocks become rounded static colliders from getBoundingClientRect.
- **where:** Hero: the blade handoff
  
  **what_happens:** The cut-out's shovel is missing its blade. A drawn yellow blade sits on the shaft end, unclips at 2.4 s and flies to the pointer. From then on, across the whole site, a 132×40 px blade trails the native cursor on a spring, turns to face its direction of travel and physically pushes whatever it meets: pellets, books, balls, blocks, cards. Mouse-down grabs an object and release throws it. If the visitor is idle for 6 s, a ghost blade does one demo sweep.
  
  **technique:** Inline SVG blade pinned at the shaft tip by percentage coordinates on the PNG. GSAP MotionPath for the arc. Afterwards it is a kinematic matter body driven by a critically damped spring (position and velocity set every tick so collisions pass on momentum). Grab and throw use a matter Constraint. The native cursor is never hidden.
- **where:** Hero reward: 光 lights up
  
  **what_happens:** When fewer than about 20 pellets remain, twelve soft rounded rays in #FFE27A open from the centre of the 光 glyph (not from behind his head) and turn slowly against the pointer. The ground brightens to #FFD84D, the chip reads 「清乾淨了。亮了。」, the four slabs hop and the 不倒翁 rocks once. It is never required: scrolling works at any moment.
  
  **technique:** SVG ray group with a GSAP timeline. Rotation is rAF-lerped opposite to pointer x. State is kept in sessionStorage so returning from the publications page does not replay the full dump.
- **where:** Everywhere: the 不倒翁 rule
  
  **what_happens:** His cut-out is a roly-poly standee. Flick it and it rocks and always comes back upright and smiling. It leans up to 7° toward the pointer and toward whichever facet slab is hovered. The same law applies to every object that carries text (slabs, books, balls, blocks): once it slows down it rights itself to 0°, so facts are always readable after play. A small copy of him rides the bottom-right corner, leans back when you scroll fast, changes costume per scene (snow-half.png by default, talk-stage-speaker.png in 演講) and opens the motion menu.
  
  **technique:** Custom damped spring on rotation about the base centre (transform-origin 50% 100%). In matter, a restoring torque of −k·angle − c·angular velocity is applied to text-bearing bodies below a speed threshold. Cut-outs get a pre-baked 6 px cream contour.
- **where:** 教學: the book stack
  
  **what_happens:** Five books lie flat, stacked in course order. Spine height is 6 px per unit (72 / 48 / 66 / 108 / 174 px), so the 29-unit book is the fat one at the bottom. Spine colours are sampled from each course site: navy and gold, dark teal, library purple-brown, dark green, pale grid with running-track red. Drag or click 翻開 and the book slides out, the books above drop with a thud, and it falls open on the desk at the right showing its screenshot, one-liner and 進入網站. 收回書架 restacks.
  
  **technique:** Five DOM cards synced to matter rectangles by translate3d and rotate. The cover opens with a CSS 3D rotateY. GSAP Flip moves the pulled book to the desk slot. Font weight on the spine label goes 500 → 900 on pick-up.
- **where:** 工具: three machines, one conveyor
  
  **what_happens:** Pull the red lever on the generator and exactly 30 pellets pour out (the 樣本數量 30 in his screenshot). The belt carries them to the DataFlow AI gate, which flicks out the dirty ones. Each pops with its own word: 缺失值, 重複值 or 異常值. Clean dots roll on into the SPSScraft press. When about 20 have arrived the press squashes and his real journal figure slides out of the slot as a paper sheet you can grab and throw. The 下載 SPSScraft button lands as a weight plate stamped 81 MB.
  
  **technique:** The same physics kernel. The machines are static colliders with sensor bodies. The belt applies a surface velocity. Pops are sprite bursts on the canvas. The sheet is an img on a matter body. SVG stripes animate the belt and stop with the global pause.
- **where:** 研究 → publications.html
  
  **what_happens:** Four 220–260 px balls (yellow, sky, green, cream, each with a navy outline) drop onto the three paper slabs and can be thrown around. Their shape echoes the coloured circles on his own slide in talk-stage.jpg. Press the round 27 pocket and 27 small balls burst out of it and flood the screen. On the publications page the same 27 fall into the pile.
  
  **technique:** DOM list items synced to matter circles with self-righting. The transition is a fixed overlay canvas, about 450 ms, then navigation. A sessionStorage flag read in the head makes the next page start covered and play the continuation.
- **where:** Publications: search that pops
  
  **what_happens:** Above the list sits a trough holding 27 balls, one per paper, coloured by year and marked with a two-digit year. Type "sarcopenia" and 25 balls pop while 2 keep bouncing. In the list, non-matching slabs tip and fall away and the matching ones drop together with a thud. Choose a year chip and that year's balls jump while the rest sink through a trapdoor. Click a ball and the page scrolls to its slab, which hops.
  
  **technique:** matter.js for the 27 balls. GSAP Flip for restacking real list items. Filtering toggles the hidden attribute. An aria-live chip reports 共 N 篇.
- **where:** 經歷: gravity builds the timeline
  
  **what_happens:** On a yellow tape measure (2007 to 2026, about 58 px per year at 1100 px) the role blocks fall and stack on their own: 研究員 2011–2021 lands on the base bar 統計諮詢 2007–; the two 主任 blocks (2012–2014 and 2019–2021) land on top of it; 訪問學者 2019–2020 lands on the later 主任; 資料科學家 2025– lands on the base with an open end. Poke a block and it hops and falls back; it cannot move sideways, so the years stay true. Hovering a legend card makes its block hop. Beside it, a stamp thumps the eight journal names in vermilion.
  
  **technique:** matter bodies constrained to the vertical axis, with the x position and width computed from the years. Stamps use a GSAP scale thump, a 2 px sheet shake and an SVG turbulence ink mask.
- **where:** 來信: 髒兮兮 → 亮晶晶
  
  **what_happens:** Under the motto, about 160 pellets rain down. At the first push (or after 2 s) they slide into a dot-matrix 光 and the rays open. 複製信箱 makes the dots hop and the label change to 已複製. The button 再弄髒一次 scatters everything again with the line 「又髒了。不怕。」
  
  **technique:** Target points sampled from the 光 glyph on a grid of roughly 17×17. Each pellet is steered by a spring force toward its target inside matter and put to sleep on arrival. The Clipboard API has a select-text fallback.
- **where:** Whole page: scrolling sloshes everything
  
  **what_happens:** The page behaves like a box you are carrying. Scroll acceleration makes the visible pile surge, the roly-polies lean back, the clothesline cards swing and the hero glyphs lose and regain weight (900 → 750 → 900).
  
  **technique:** Lenis velocity and acceleration (native scroll on touch) feed one global ticker. A pseudo-force is added to the active matter world; CSS variables drive the springs.

### visual_system

**palette:**
- #FFC928 shovel yellow: hero and contact ground, the tape measure, highlights
- #14224A beanie navy: all text and 3 px outlines; ink only, never a section ground
- #F0452B truck red / seal vermilion: seal, roly-poly bases, lever, research ground, stamps
- #FFF6E3 sunlit cream: paper ground, cards, die-cut borders; no pure white or pure black anywhere
- #3BA7F0 clear-sky blue: tools ground, pellets, print borders
- #34B37A grass green: talks ground, pellets, one research ball
- #FF7BAC bar-chart pink (from his slide in talk-chart.jpg): venue blocks, career ground
- #FF8A3D watercolour orange: the blade (so it reads on yellow), accents, print border
- #FFE27A light gold: rays, the yellow marker on "YK Lin"
- #44547A slate: secondary text on cream (7:1)

**type_treatment:** Chiron GoRound TC is the only face, for Chinese, Latin and numerals. There are no italics and no vertical text anywhere. The governing rule is that font weight is physical weight.

- **Hero name:** 22vw on desktop and 29vw on phones, weight 900, tracking −0.02em. Each glyph lands going 300 → 900.
- **Section titles:** clamp(44px, 7vw, 112px), weight 900, split into characters that fall in one by one with a squash.
- **Body:** 18px / 1.75 at weight 450. Captions 14px at weight 600.
- **Key numerals** (5, 3, 200+, 2007, 27): 96–140 px, weight 900, coloured fill with a 5 px navy stroke (paint-order: stroke fill) and a hard 6 px offset shadow, like stickers.
- **Year headings on the publications page:** outlined (text-stroke 3 px navy, fill in that year's colour).
- **Interaction:** a label gains weight when picked up or hovered (500 → 900 in 160 ms) and drops back on release. Characters near the blade nudge away on a small spring.
- **Limit:** no more than about 12 CJK glyphs animate weight at once; everything else moves by transform.

**shapes_and_texture:** Everything is rounded to match the typeface: 28 px card radius, pills, half-domes, discs. Objects carry 3 px navy outlines and hard offset shadows so they read as cut vinyl or toy blocks. Cut-outs have a 6 px cream die-cut contour like standees. Flat saturated grounds carry a 4% SVG-turbulence grain so they feel printed. Section boundaries are hand-cut wavy plough lines, not straight rules. Pellets come as plain dots, hollow dashed rings (NA), fused twins (×2) and big red outliers (999 / -1). There are no arch shapes, no thin hairline frames, no gradients except the two watercolour washes in the life scene, and no section numbers.

**photo_treatment:** Every photo is shown in full colour with no filter.

- `cutouts/snow-full.png`: the hero 不倒翁 (about 800 px tall on desktop) on a red half-dome; returns in the contact scene.
- `cutouts/snow-half.png`: the phone hero (about 240 px) and the 96 px corner companion.
- `portrait-snow.jpg`: og:image only.
- `portrait-snow-full.jpg`: the large sky-blue-bordered print in 講台之外, with the standee in front of it.
- `life-watercolor.jpg`: the centrepiece of 講台之外, about 900 px wide, 32 px radius, pointer tilt, drawn books flying out of it.
- `life-sketch.jpg`: a print with a pink border. `cutouts/sketch-selfie.png`: a 220 px sticker.
- `life-night.jpg`: a small print (240 px or less, because it is low-res) with an orange border. `cutouts/night-profile.png`: a 180 px sticker.
- `life-collage.jpg`: one print among five, 240 px, thick yellow border, never first and never largest.
- `talk-stage.jpg`: the big tilting screen in 演講, with `cutouts/talk-stage-speaker.png` as a standee of 300 px or less in front.
- `talk-chart.jpg`: a second, smaller screen. `cutouts/talk-chart-speaker.png`: the 140 px figure that climbs the consulting stairs.
- `course-*.jpg`: the opened page of each book, about 520 px wide.
- `tool-spss.jpg` and `tool-deck.jpg`: the screens on the generator and DataFlow machines.
- `tool-spsscraft.png`: the sheet the press prints.

### motion_system

**load:** There is no preloader. The static composition is painted by CSS first. With JS:

- Glyphs drop and gain weight (0–0.6 s).
- The 不倒翁 rolls in and settles (0.4–1.6 s).
- Pellets pour (0.7–2.4 s).
- The blade is handed over (2.4 s).

The landing ease is a CustomEase that overshoots to 1.04 and settles. Glyph colliders are built only after the webfont has loaded. If the font is late, the pellet dump waits for it; the name is visible throughout in the fallback font.

**scroll:** Lenis smooth scroll on fine-pointer desktops; native scroll on touch. Nothing is pinned, and no scrubbed state hides content, so instant jumps always land on a finished layout.

- Each stage wakes at 25% visibility: its objects fall the last 40 px into their resting layout with a thud, and its physics pauses again off-screen or when the tab is hidden.
- Titles drop in character by character, once.
- Scroll acceleration sloshes the active pile, tips the roly-polies, swings the clothesline and briefly thins the hero glyphs.
- The only scrubbed piece is the 推雪帶, where the big blade pushes the six verb tiles.

**pointer:** - The orange-yellow blade follows the native cursor on a spring, faces its heading, squashes on impact and pushes any body.
- Mouse-down grabs; release throws with inertia.
- Over links the blade tips up 20° and the label gains weight.
- The 不倒翁 leans toward the pointer and toward the hovered facet slab. The rays around 光 turn the opposite way. Slabs, screens and the watercolour tilt in 3D by up to 6°, smoothed in rAF. This is the parallax he asked for.
- For keyboard users, every toy has a real button (鏟一下, 翻開, 拉一下, 蓋章) that triggers the same action.

**section_transitions:** - The next ground colour arrives under a wavy plough edge (an SVG path whose bulge follows scroll velocity).
- Ten to twenty pellets drop from the edge onto the incoming title, so the same data seems to follow you down the page.
- Between 教學 and 工具, the 300 px blade pushes the six verb tiles (教書 · 做工具 · 做研究 · 上台演講 · 統計諮詢 · 帶實驗室) across the screen; they bunch and tumble like snow ahead of a plough.

**page_transition:** - **Index → publications:** 27 balls burst from the 27 pocket and cover the screen in about 450 ms. The publications page starts covered and the balls fall into its trough.
- **Publications → index:** on 回到首頁, a full-height blade sweeps a yellow wipe across; the index page opens at #research with the wipe leaving.

Both use a manual overlay plus a sessionStorage flag read in the head. Without JS they are plain links; under reduced motion a 120 ms cross-fade.

### publications_page

Same world, same nav, same blade and same corner companion.

**Header.** A yellow band with 27 篇代表著作 in weight 900, the line 運動與健康領域，2018 至 2026 年，由新到舊。 and 回到首頁 (the shovel-wipe link).

**The trough.** Under the header is a 320 px stage (180 px on phones) holding 27 balls, one per paper. All are the same size, so no metric is invented. Each is coloured by year on a nine-step ramp and marked with the two-digit year:

| Year | Colour |
|---|---|
| 2018 | #3BA7F0 |
| 2019 | #35B8C8 |
| 2020 | #34B37A |
| 2021 | #8CC63F |
| 2022 | #FFC928 |
| 2023 | #FFA62B |
| 2024 | #FF8A3D |
| 2025 | #FF7BAC |
| 2026 | #F0452B |

You can shovel them around. The balls are the playful index; the list is the readable record.

**The list.** A real ordered list grouped under outlined year headings. Each paper is a cream slab with a left bar in its year colour, the title at weight 700, the authors, and the journal line. The exact tokens "YK Lin" and 林彥光 get a light-gold marker swipe, so you can see where he sits in each author list.

**Search.** 搜尋著作 is a big rounded slot. Each keystroke pops the balls that do not match and tips the non-matching slabs off the page; the remaining slabs drop together with a thud. The chip reads 共 N 篇 and is announced politely. Clearing the search re-inflates the balls and restacks the list.

**Year filter.** 全部 plus 2026 to 2018 are heavy pill chips. Choosing one makes that year's balls jump and the others sink through a trapdoor. Search and year combine.

**Linking.** Clicking a ball scrolls to its slab, which hops and takes focus. Hovering a slab makes its ball bounce.

**Footer.** The same footer and contact block as the home page.

### mobile_plan

At 390 px the finger is the shovel. Nothing depends on hover and nothing blocks vertical scroll.

**Touch rules**
- Stages use `touch-action: pan-y`, so vertical swipes always scroll.
- A tap is one thrust (鏟一下): a radial shove at the touch point, with an 8 ms vibration where supported.
- A horizontal swipe is a sweep; the blade appears under the finger while it is down.
- The pill 傾斜手機 asks for motion permission once. After that gravity follows the tilt of the phone and a real shake re-dumps the data.

**Hero (390×844)**
- 林彥光 stays horizontal on one row at 29vw.
- `snow-half.png` (about 240 px) stands on its red dome at bottom right.
- About 110 pellets, DPR capped at 1.5; they settle on the glyphs and on top of the two buttons.
- The four slabs form a 2×2 grid just below.

**Scenes**
- **教學:** the stack is full width. Tapping a spine slides it out and opens the book inline, like a heavy accordion.
- **工具:** the machines stack vertically and pellets fall from one to the next. The lever is a large tap target.
- **研究:** tap a ball to bounce it; tilt to roll them.
- **演講:** blocks stack on entry; tap to knock them over, and they restack after 2 s. The staircase advances one step per tap.
- **實驗室:** clothesline cards swing with scroll and when tapped.
- **經歷:** five role cards, each with a small 2007–2026 track showing its span. The stamps are tappable.
- **講台之外:** the watercolour is full-bleed with gyro tilt. The prints become a swipe deck: fling the top card and it goes to the back. The collage is third in the deck.

**Chrome**
- The corner companion is a 56 px button with the menu (暫停動態 / 全部歸位 / section links). It hides while you scroll down.
- Publications: the search field sticks under the nav, the year chips are a horizontally scrollable row, and tapping a ball jumps to its paper.

All tap targets are at least 44 px and nothing scrolls horizontally.

### fallback_plan

The readable page and the toy are the same DOM. Every object is a semantic element laid out by CSS in its resting position, and physics only starts from that layout. Hidden-until-animated states exist only under the `.js` class set in the head.

**JavaScript off**
- Hero: yellow ground, the navy name, the static cut-out on its red dome, and an inline SVG of about 60 pellets at positions baked from a real simulation run, so the picture of data resting on his name is still there. The description, both CTAs and the four slabs sit in a row.
- 教學: five open book cards with screenshots and links.
- 工具: three machine cards.
- 研究: the four directions as four discs in a row above the three paper slabs.
- 演講: the venue blocks already stacked and the staircase complete.
- 實驗室: the clothesline cards hanging still.
- 經歷: role blocks pre-positioned by CSS on the tape, with the legend and the eight stamp impressions.
- 講台之外: prints in a tilted grid.
- 來信: the 光 dot-matrix as static SVG, with the mailto link and the address in plain text.
- Publications: all 27 papers by year; the search and filter controls are not shown.
- Every link, including the Dropbox dl=1 URL, is an ordinary anchor.

**prefers-reduced-motion: reduce**
- The same static composition. No blade, no falling, no rays turning, no smooth scroll, no page-transition animation.
- Controls still work as instant state changes: a book opens, a filter applies, a stamp appears.
- One clearly labelled button, 我想玩（開啟動態）, lets the visitor opt in.

**For everyone**
- 暫停動態 in the nav and in the companion menu freezes every loop (rays, belt, drifting books, physics).
- 全部歸位 springs every object back to its place.
- Toy canvases are aria-hidden, focus rings are 3 px navy on every ground, and body text is at least 7:1 on cream and 10:1 on yellow. Body text on the red ground always sits on cream slabs.

### tech

**libraries:**
- gsap.min.js (core timelines, springs)
- ScrollTrigger.min.js (stage wake-up, title drops, the one scrubbed band)
- SplitText.min.js (per-character titles)
- Flip.min.js (book to desk, publication restacking)
- MotionPathPlugin.min.js (blade handoff arc)
- CustomEase.min.js (thud and squash eases)
- Draggable.min.js + InertiaPlugin.min.js (throwable prints and the phone swipe deck)
- matter.min.js (all rigid-body play: pellets, books, balls, blocks, publication balls)
- lenis.min.js + lenis.css (desktop smooth scroll and velocity signal)
- No three.js or OGL: all drawing is Canvas 2D, SVG and CSS. Vendored JS is about 128 KB gzipped (README sizes: gsap 28, ScrollTrigger 18, SplitText 4, matter 26, Lenis 6, and my estimate of about 46 for the five small plugins). Site code I estimate at about 45 KB, so roughly 175 KB against the 350 KB budget.

**hardest_part:** The hard part is one physics kernel that makes real DOM into toys without ever breaking the page. It has to:

- create bodies from live layout, so the fallback and the toy are the same markup;
- build stroke-accurate colliders for 林彥光, which only exist after a large CJK webfont loads and must be rebuilt on resize without objects teleporting;
- keep every text-bearing body readable through self-righting and 全部歸位;
- run eight stations through one ticker that sleeps off-screen;
- separate scrolling from playing on touch.

On top of that comes feel-tuning. Mass, friction, restitution and righting torque decide whether things feel heavy and satisfying or floaty and cheap, and that takes days.

My estimate is 3 to 4 weeks for one excellent engineer. If time runs short, cut in this order:
1. Gravity-built career blocks become CSS-positioned blocks.
2. The linked conveyor becomes three independent machines.
3. Tilt gravity and shake on phones.

**risks:**
- Toy fatigue: nine stations could feel like a gimmick parade. The mitigation is one mechanic per station, a designed resting layout, and never requiring play to read a fact.
- Low-end Android performance: pellets capped at about 110, DPR 1.5, a fixed timestep, sleeping bodies, and a canvas that draws only the active stage. This needs testing on a real device; I have not measured it.
- Chiron GoRound TC arrives in many unicode-range slices. Glyph colliders must wait for the exact weight-900 glyphs and rebuild if the fallback font was measured first. Animating weight on CJK glyphs is costly, so it is limited to about 12 glyphs at a time.
- matter.js stacks can jitter (book stack, venue plinth, career blocks). Mitigations are sleeping, low body counts, generous slop, and snapping to the layout once at rest.
- Rotated DOM text can blur and cost paint. Bodies rest at exactly 0° and get will-change only while moving.
- The corner companion and the blade must never cover a link or steal focus. The companion hides on scroll-down at 390 px and the blade has pointer-events: none.
- iOS requires a tap to grant motion access, so tilt and shake must be optional extras, never the only way to do anything.
- The QA harness jumps scroll instantly. No scene may depend on having passed an earlier one, and every stage must settle within about 1 s of waking.
- The three-machine line could suggest the tools are integrated. The copy must say plainly that each tool works on its own and the line is only for play.

### auspicious_check

**Lesson 1, item by item**
- **No grayscale or desaturation.** Every photo and cut-out is full colour. The one black-and-white collage appears once, in 講台之外, as one print among five with a thick yellow border; it is never first and never largest.
- **No arch or tombstone frames.** The only shapes are rounded rectangles, discs, half-domes and die-cut silhouettes.
- **No kai, brush or calligraphy.** Chiron GoRound TC is the only face.
- **No vertical text at all**, small or large. Books lie flat so their spines read horizontally, clothesline cards are landscape, the tape is horizontal, and the name is always one horizontal row, including on phones.
- **No black-and-white palette.** Nine saturated grounds. Navy is ink only and never a section ground, so there is no dark scene anywhere and the hero is solid yellow.
- **No white flowers, incense, candles or sepia.**

**Further cultural care**
- His name and the students' names are never set in red. Red is for the seal, bases, levers and journal stamps.
- The rays open from the 光 glyph, not from behind his head, so there is no halo around a portrait. They are gold on yellow, not a red-and-white sunburst.
- Nothing white hangs in strips. The lab cards are coloured, landscape and pegged like bunting.
- The tool is a wide snow pusher and the verbs are 推, 鏟 and 清. I avoid the words and imagery of digging or covering over.
- I deliberately do not use the tempting pun 鏟光 / 清光, because 光 in the sense of "nothing left" could read as unlucky. On this site 光 only ever means light.
- There are no section numerals, so no giant "04".

**What makes it lucky and alive**
- Gold and red throughout.
- The opening looks like confetti falling.
- The figure is a 不倒翁, the toy that never falls and always comes up smiling.
- Things stack upward: the plinth of venues and the rising staircase (步步高).
- The page literally gets brighter the more you play, ending on 亮晶晶 and a man laughing in the sun.

### not_academic_check

The home page never shows the university name or 教授. The role is 資料科學家 in the hero, the footer, the career legend and the meta tags; the school appears only inside his own course screenshots and the mail domain. The first image is a man in a beanie laughing with a snow shovel, not a headshot beside a title.

There are no CV numerals, no list-of-sections layout, and no charts with axes or readouts. The only plotted figure is the product image SPSScraft itself drew, shown as a printed sheet.

Each side of him gets its own toy instead of a paragraph:
- **Teacher:** a stack of five books you pull apart.
- **Tool-maker:** three machines you operate.
- **Researcher:** four balls you throw; the 27 papers live on their own page as a ball pit.
- **Speaker:** a stage with a plinth of the places he has spoken.
- **Consultant:** a six-step staircase from research design to answering reviewers.
- **Lab lead:** eleven wobbling pawns and news pegged out to dry under his own motto.
- **Career:** building blocks on a tape measure.
- **Dad off stage:** the watercolour at the school gate with books flying into the page, and photo prints you can toss.

A visitor leaves remembering what they did with his things, and the sentence 不怕清資料清到髒兮兮, which they have just acted out.