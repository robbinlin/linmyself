# BUILD B — 「清到發光」 the sunlit snow morning (port 8802)

**One sentence:** the snowy-driveway photo he chose becomes the whole site: a warm sunrise ground lies under soft, lit, real-relief snow, and his yellow shovel — which is also your cursor, your thumb and your scroll — clears it stroke by stroke until each side of him shines.

**This build is the material bet.** Its reason to exist is one thing no template has: snow you can actually plough, with relief, a heaped ridge and warm light. If the snow looks like grey noise, cotton wool or a blurry gradient, the build has failed, so the material comes first and is judged by eye against his photograph before anything else is built.

The full original concept and the judges' reasoning are appended below for reference. The judges loved the idea and listed how it dies. **This page fixes those deaths; where it differs from the appended concept, this page wins.**

## The five corrections (non-negotiable)

1. **Snow is under the DOM, never over it.** The snow canvas lives inside each section, behind the content. A section's markup marks its "cleared" rectangles (`data-clear`): the renderer keeps those lanes ploughed so content always sits on clean, coloured ground. Clearing a section = the lane being ploughed open under the content while the DOM content rises in sync with the blade. If the canvas fails, lags or is absent, the visitor sees finished coloured sections. No content is ever hidden behind pixels.
2. **Warm, and under half.** At rest, snow covers well under 40% of any screen: drifts along edges, banks between sections, a ridge beside each lane. Snow is warm cream `#FFF8EC` with peach rim light `#FFD9B0` and soft periwinkle shadow `#B9C6F2` used sparingly. The ground under it is the sunrise: gold `#FFC21A`, apricot `#FF9A5A`, cream; section grounds borrow sage `#8FA77F`, cobalt `#1D5FD8`, pink `#FF8FA3`. First paint (CSS, 0 ms) is the sunrise ground with his name and figure on it — not a snowfield.
3. **His name is never carved.** 林彥光 is bold ink `#14213D` DOM text, weight 900, standing on sunlit cleared ground, with light coming out of 光 (a warm gold glow from the glyph). No bevel, no engraving, no red, no gradient fill. Only **section headings** may be "shovelled": a heading can appear as a lane ploughed through a drift (thin first pass, wide second pass), and even those end as solid DOM text.
4. **No American-driveway props.** No garage doors, pegboard, truck, eave lights or ball as section metaphors. Each side is built from things that are his: the five course sites' own colours and screenshots, the three tools' real screens, his slides' big circles and pink bars (as colour and shape only), the 5 + 6 students, the overlapping years, his watercolour. Shovels are never planted upright in snow; a resting shovel lies flat or leans.
5. **Budget.** At most three pinned scenes on desktop (≈6 viewport heights total), none on touch. Deterministic section reveals (pure functions of progress, driven by uniforms/params) are kept separate from the decaying layer of the visitor's own plough marks. No more than two sections share a clearing gesture.

## The engine (spike it first; give it at most a quarter of your effort)

- One low-resolution height field per visible snow canvas (about 256–384 px on the long side), shaded by a light from the upper right: normal from height → warm diffuse + a little rim, soft shadow on the lee side, sparkle optional. Ploughing subtracts height along the blade's path and **adds it to a ridge on the leading/outer edge** (volume is pushed aside, not deleted). Redraw only when dirty; stop when idle.
- Choose: Canvas 2D with `ImageData` shading (simplest, robust), or one OGL context reused across sections. Not both. No full-page fixed canvas; if you use one context, move the single canvas into the section in view. DPR 1–1.5 for this layer.
- Tiny embossed dirty-data tokens (`NA` `-1` `999` `#N/A`) are stamped into the height field so the snow is literally made of messy data; when ploughed they spray ahead of the blade as a few dozen sprites.
- CPU-side tally of cleared cells (no `readPixels`) for the closing line.
- Phone: the thumb's scroll path is read passively (`touchmove`, passive) and ploughed into the snow. Never `preventDefault`.
- **Go/no-go:** make a standalone `spike.html`, screenshot it next to `portrait-snow-full.jpg`. It must read as sunlit snow at a glance. If after an honest effort it does not, fall back to layered SVG/CSS drifts with a canvas ridge and say so in NOTES.md.

## Hero (the recordable 3 seconds)

- 0 ms: sunrise ground (gold to apricot), 林彥光 in ink at 900 across the left two thirds, `snow-full-shovel.webp` standing bottom right in full colour, the 彥光 sticker and 「資料科學家」. A gold sun disc sits cropped in the upper-right corner (touching only his shoulder, never centred behind his head).
- JS intro (≤ 2 s): a low snow bank lies across the lower third (not over the name or his face). A screen-wide shovel-yellow scoop pushes across from the left, the bank heaps ahead of it and leaves a clean lane with a lit ridge; the scoop slows, shrinks and **docks onto the real blade in his hands**. 光 glows. Lead sentence, two buttons, the four facts (5 / 3 / 200+ / 2007) and four facet links rise in the cleared lane.
- Then: the cursor is a small yellow pusher that ploughs real lanes in the remaining drifts (with the ridge!). The figure leans toward the facet being hovered; layers counter-move with slight tilt (the parallax he asked for).

## Sections — a different stroke per side

| section | cleared ground | what is on it | the stroke |
|---|---|---|---|
| `#teaching` 五門課，五個網站 | five lanes, each in its course site's own colour (navy+gold, dark teal, library warm, dark green, pale grid/red track — sample from the screenshots) | five large readable screenshots with title, the chapter count (12 章 / 8 章 / 11 章 / 18 週 / 29 單元), description, link | pinned scene 1: five parallel lanes ploughed one after another as you scroll; hover a lane and the blade runs down it again |
| `#tools` 自己做的三個工具 | one wide cleared yard, three separate things on it | three real screenshots at different sizes, each with its own action button | three single pushes outward from the centre (time-based) |
| `#research` 研究的四個方向 | gold | four big words; three recent papers; a giant 27 half-snowed that the visitor ploughs clean, the door to publications.html | the lane curves (a single arc) — the only curved stroke on the site |
| `#talks` 演講與統計諮詢 | pink/apricot from his slides | the two stage photos captioned only 上台演講; six venues as a clean typographic list; six services | the blade tips up and its yellow becomes a spotlight wedge; snow here is only a thin edge |
| `#lab` 實驗室近況 | sage | eleven small blades (5 + 6, computed from markup) lying flat in a row that each push a short lane when the section enters; the six news items sit in the six longest lanes | eleven parallel short strokes, staggered |
| `#career` 一路走來 | cream | overlapping transparent glazes of true length 2007→2026 (multiply blending); full-text labels; reviewer journals as one quiet line | no snow gesture: the day is warm now, the snow has thinned to patches |
| `#life` 講台之外 | the watercolour's blues and oranges | **the one scene with no shovel:** the last snow melts and the melt-water becomes his watercolour, which paints itself (pencil → washes → the real image). Three other images small around it; B&W collage once, smallest | pinned scene 2 on desktop; a 3.5 s one-shot with replay on touch |
| `#contact` | full gold: 清到發光 | the motto at poster size; 髒兮兮 is grubby and rubs clean to gold; mail + copy; then 「原來都在這張照片裡」: the uncropped photo whole, with quiet labels for where the yellow, navy, red and blue came from; and a line that returns what the visitor did: 「謝謝，你幫我清了 N 格。換我回你信。」 (N from the CPU tally; hide the line if N is 0 or motion is off) | the tokens the visitor cleared drift back sideways and settle into the motto's letterforms, then cross-fade to live text |

The day brightens down the page: first sun at the hero, full gold at the contact.

## Publications page

Same world: the page ground runs gold (2026) back to dawn coral (2018). The giant 27 is snowed in and is re-ploughed as the live result count when you type. Search is large. A 9×3 year grid filters by year (compute from markup). Filtered-out papers are pushed aside into the bank (moved, dimmed, never covered); his name in each author line on a yellow pill at weight 900 (`PDYK Lin` verbatim). Filter state in the URL. All 27 in the HTML.

## Cut list

Garage-door course cards, pegboard, truck/ball/eave-light motifs, seven numbered strokes (第一鏟…第七鏟), carved numerals and year ranges, a snow layer above content, more than three pins, any snow on his name or face, upright shovels, cold blue-white screens.

## Priority if time runs short

static both pages (sunrise poster, no snow) → snow spike go/no-go → hero plough + docking → cursor ploughing with ridge → teaching lanes → publications page → contact (rub-clean, reveal, tally) → watercolour melt → lab blades → the rest.


---

# APPENDIX 1 — what the judges said about this concept (their fatal flaws are your checklist)

## jury chair (awards lens) — score 8.7

The only pitch where typeface, tool, material, name, motto and photo collapse into one verb (清). Display type is never printed, it is shovelled: lanes cut through relief snow, cut thin then widened, and the rounded face is justified as the mark a round-nosed pusher leaves. That is jury-level coherence, not decoration. The load has a real twist (the blade that wiped your screen docks into his hands), the pointer ploughs actual relief with a heaped ridge (screen-recordable in six seconds), and the ending pays off twice: the tokens you cleared assemble his motto, and the uncropped photo reveals that doors, lights, truck red and ball were all quoted from one picture (I checked the photo: sage panelled door, eave lights, red truck and the ball are all there). Transitions are one family with seven different gestures that each mean something (eleven parallel blades for the lab; no shovel, a melt into the watercolour, for the dad). The system holds further down the page than any other. Held below 9 because: the first frame is nearly all pale snow; the name fill starts in vermilion; once a section is cleared the resting layout is partly conventional (three cards on a pegboard, lists); garage-door and pegboard skeuomorphism can tip into suburban kitsch before the final reveal explains it; and the snow shader is a high-variance bet.

**Fatal flaws they named:**
- Name fill is a vermilion-to-gold gradient seen through white snow, i.e. his name in red on white. A red-written name is a known taboo and two rival pitches explicitly avoid it. Must become gold/apricot or navy; gold also fits 發光 better.
- At t=0 the viewport is almost entirely cream-white with periwinkle shadow. Unless warm sun, the yellow blade and the full-colour figure are present in the very first paint, the hero reads cold and white, against 'alive, warm, lucky'.
- Transparent holes in a WebGL height-field must stay pixel-locked to DOM grounds through pin, resize, scrub-back and native touch scroll, and the snow must not read as grey noise. If either fails, the whole material collapses into a mask wipe.
- Seven pinned strokes of up to 1.3 viewport heights plus a pinned horizontal street: roughly 9 to 10 viewport heights of scrubbed scroll. Needs a hard budget or it becomes scroll-jacking.
- American-driveway props (sectional garage doors, pegboard) are opaque to a Taiwanese visitor until the last screen; if the doors look like stock CSS 3D shutters, the middle of the site reads as costume.

## the client lens (林彥光 himself) — score 7.5

The opening made me laugh out loud on paper: a yellow blade wipes my whole screen, my name is left behind, and the blade shrinks into my own hands. It is the most physical and most 'only me' three seconds of the six. The cursor really ploughs snow, 髒兮兮 can be rubbed to gold, the snow melts into my watercolour (the one place with no shovel), and the tokens I cleared come back as my motto with 「換我回你信」. The title has my name in it and the premise is my own phrase 講台之外. But this is also the pitch most likely to make me say 不吉利 again if built as written. (1) My name is bevelled letters cut into a pale slab and filled vermilion to gold. A red-filled carved name is how a living person's name is pre-cut on a gravestone, and the pitch 'carves' 2007, the year marks and role year-ranges the same way. (2) White is the mood: every scene 'arrives snowed under' and the first quarter-second is a white field; white is the colour of 白事. (3) Eleven small shovels stuck upright in a snow mound beside mine look like sticks in an incense burner. (4) Garage doors, the red truck, eave lights and a ball are the accidental background of a photo taken abroad. Nothing says they mean anything to me, and five courses as garage doors plus tools on a pegboard is American suburbia, not a Taiwanese data scientist. (5) Seven pinned strokes labelled 第一鏟 to 第七鏟 with 01–07 and 學術經歷 kept is CV numbering by another name. With the inauspicious points fixed this is a 9; as pitched it is 7.5.

**Fatal flaws they named:**
- The name is rendered as engraved, bevelled lanes in a pale relief with a vermilion-to-gold fill, so 林 is mostly red. That is my name in red, cut into a white slab, which is the gravestone convention. The 'carved' numerals and year ranges (2011—2021 and so on) in the same relief compound it. The fill must drop the red and the look must read as a soft ploughed snow lane, never an inscription.
- White dominance: a full-screen white field at t=0 and snow covering every section before it is cleared. This could breach the 'never an overall white/black mood' lesson unless the snow stays visibly warm and occupies well under half of any settled screen.
- Eleven shovels planted upright in a snowbank next to my big one read as incense sticks or markers in a mound. Lay them down or lean them in a rack.
- The garage-door street, pegboard, red truck and ball are borrowed from the photo's background, not from me. I chose the photo for the smile and the shovel. If I ask 「為什麼是車庫？」 two whole sections collapse.
- Seven scrubbed, pinned thresholds of up to 1.3 viewports each is scroll-jacking, and the 01–07 numbering plus 學術經歷 keeps a résumé skeleton.
- The single WebGL snow height-field carries the whole look. If it renders grey or noisy, the site reads cold, which is the opposite of lucky.

## engineering lens — score 5

A strong single idea with a mid-size engine. A 384x216 height-field buffer, a full-screen shade pass, a font-rasterised mask and instanced token quads is perhaps 300 lines of OGL and cheap per frame if it draws only when dirty. The three-shape system (blade, garage door, circle) keeps the non-GL art burden low and the CSS-3D doors are ordinary work. The fallback statement is the right way round: the HTML is the fully cleared morning and JS only adds the snow.

Two structural problems hold it at 5.

First, the snow canvas sits on top of the content with holes in it. Every other concept puts its canvas under or beside the DOM. Here any slip leaves real content buried or mis-registered while JS is on: a scrub that does not reach its end after an instant jump, a lost context, a mask rasterised before the font slice arrives, or a frame of lag between the fixed canvas and natively scrolled DOM on touch.

Second, it asks for seven different GL threshold gestures (push, door, four strokes outward, blade to spotlight, eleven parallel blades, a curving lane, a melt). These must also scrub backwards while the same height field holds the visitor's own ploughing. Stateful simulation and reversible scrubbing fight each other.

The look is also art-critical. At t=0 the whole viewport is snow, so if the relief reads as grey noise or cotton the first frame fails.

Technical traps:
- Keep deterministic section reveals (uniforms) separate from a decaying layer of user stamps.
- The 'cells cleared' tally must be accounted on the CPU, not by readPixels.
- Thumb-path ploughing needs touch events; pointer events are cancelled when native scrolling starts.
- Docking the SVG blade onto the cropped shaft at four breakpoints is percentage-coordinate fiddling.
- Re-carving the count on every keystroke re-rasterises a mask.
- Cap the overlay at DPR 1 to 1.5.

**Fatal flaws they named:**
- Canvas-over-content: a full-viewport snow layer above the DOM means any GL, scrub, font-timing or scroll-sync fault hides or misaligns real content with JS on. It needs a bulletproof instant-clear path at every section and on every failure.
- Seven distinct scrubbed, reversible GL transitions on top of a stateful user-ploughed height field is too much shader choreography to finish and tune in one session.
- Fixed-canvas holes must stay pixel-registered with natively scrolled DOM on phones, which lags by at least a frame and shows as content sliding under the snow edge.


---

# APPENDIX 2 — the original concept pitch, in full (reference only; the director's page above wins on any conflict, and CONTRACT.md wins over both)

## 清到發光 — The Yellow Shovel

### one_line

The snowy-driveway photo he chose himself becomes the whole site: every page arrives snowed under with messy data, and his yellow snow shovel (which is also your cursor, your thumb and your scroll wheel) clears it stroke by stroke until each side of him shines through in full colour.

### why_him

Two true things collide that exist for nobody else. (1) His motto, in his own words: 「熱愛資料科學，不怕清資料清到髒兮兮。」 (2) The hero photo he personally picked shows him grinning while CLEARING a driveway with a yellow snow shovel. He is literally photographed doing his motto. So 清資料 = 鏟雪, and the site's single verb is 清. His name supplies the pay-off: 彥光. Under the snow is always light and colour (光); he gets 髒兮兮 so the data can be 清到發光. Everything on screen is quoted from his own material, nothing borrowed: the yellow blade, the red of the truck and gloves, the navy beanie, the sage panelled garage doors, the string of lights on the eaves and the ball by the truck (all visible in portrait-snow-full.jpg); the blue/orange washes of life-watercolor.jpg; the big coloured circles of his own slide in talk-stage.jpg; his 5 博士生 + 6 碩士生 as eleven small shovels; the three kinds of dirt his own DataFlow AI finds (缺失值、重複值、異常值) as the snow's glyphs (NA, -1, 999, doubled tokens). Even his typeface decision becomes physical: Chiron GoRound's constant-width, round-ended strokes are exactly what a round-nosed shovel leaves when it clears a lane, so every headline on the site is a lane shovelled out of snow. And his own section title 講台之外 becomes the premise: the entire site takes place off stage, on a snow morning; the stage is just one of seven strokes.

### first_three_seconds

1440x900. t=0.0s: the viewport is a sunlit snowfield with real relief: warm cream #FFF8EC highlights, peach rim light, periwinkle #9DB4EE shadows, a soft gold glow top-right. Look closely and the snow is made of tiny embossed tokens (NA, -1, 999, #N/A). Identity is legible at once in the nav, which sits above the snow: a vermilion seal with cream 彥光, then 林彥光 · 資料科學家 in navy, and a sagging string of nine unlit bulbs along the top edge. t=0.25s: a huge shovel-yellow #FFC21A scoop, 46vh tall, pushes in from the left edge and ploughs across the screen in 1.1s. Snow tokens spray ahead of it and pile into a ridge along the lane. Behind the blade the three characters 林 彥 光 are left as shovelled lanes, each about 300px tall, spanning x=64 to 930: first cut thin (weight 300), then springing wide to weight 900 a quarter-second later, glowing with the sunrise ground beneath (vermilion #E63B2E to apricot #FF8A4C to gold). The name is fully readable by 1.3s. t=1.3 to 2.0s: the blade slows at the right third, tilts, shrinks, and docks onto the shovel handle of his full-colour, full-body cut-out (snow-full.png, 78vh tall, feet on the bottom bank at x about 74%) who has stepped in from the right, smiling straight at you. The thing that just wiped your screen was his shovel. A gold sun disc melts a full circle open in the upper-right corner, cropped by the viewport edge and overlapping only his shoulder (never centred behind his head). t=2.0 to 3.0s: in the cleared lane under the name a small blade wipes in the yellow blade-shaped tag 資料科學家, Y. K. Lin, the lead sentence and the two buttons; four trail signs pop out of the snow around him (01 教學, 02 工具, 03 研究, 04 演講); 5 / 3 / 200+ / 2007 are carved into the bottom bank with their captions; the first bulb lights; your cursor turns into a small yellow blade and a chip says 「雪還很多，游標借你，幫我清一下。」 The feeling runs: surprise, then a laugh of recognition, then an itch to shovel.

### structure

- 開場｜雪停了 (hero, #top): carved name 林彥光, seal 彥光, tag 資料科學家, Y. K. Lin, lead 「教統計，也把課做成網站、把分析做成工具。專長是生物統計、高維度統計模型、機器學習與人工智慧。」, buttons 看教學網站 / 試試我做的工具, four trail signs (01 教學 五門課，五個網站 / 02 工具 三個自己做的工具 / 03 研究 四個方向，27 篇著作 / 04 演講 到醫院講統計), four numbers carved in the bank (5 門課的教學網站 · 3 個自己做的工具 · 200+ 篇論文 · 2007 年起做統計諮詢)
- 第一鏟｜教學 (#teaching, ground shovel-yellow): 01 Teaching, 五門課，五個網站, 「每門課都做成一個可以自學的網站。點課名進入。」 A street of five garage doors, each painted in its course site's own colours (navy+gold / dark teal / arcane purple-brown / dark green / pale grid with red track), numbered 01-05 with 12 章 / 8 章 / 11 章 / 18 週 / 29 單元 set across the panels; each door rolls up to show its course-*.jpg glowing inside, with name, one-liner and the exact course URL (the whole door is the link)
- 雪堤跑馬燈 (band): the six phrases 教書・做工具・做研究・上台演講・統計諮詢・帶實驗室 carved along a snow ridge that slides sideways with scroll; faster scrolling makes the lettering bolder (wght 300 to 900)
- 第二鏟｜工具 (#tools, ground vermilion like the red truck): 02 Tools, 自己做的三個工具 and its intro sentence. A full-bleed sage garage door (the one in his photo) rolls up; inside, three cream cards hang from hooks on a pegboard: SPSScraft (jamovi 模組, tool-spsscraft.png, description, 「原型 v0.12.2，需要 jamovi 2.3 以上，檔案約 81 MB」, 下載 SPSScraft with the exact Dropbox dl=1 URL), DataFlow AI (結構化資料分析, tool-deck.jpg, 打開 DataFlow AI), 運動統計資料生成器 (SPSS 練習資料, tool-spss.jpg, 打開資料生成器)
- 第三鏟｜研究 (#research, ground cobalt): 03 Research, 研究的四個方向. Four lanes ploughed outward from one crossing, each a different colour carrying Precision Health 精準大健康 / AI & Prediction 人工智慧與預測模型 / Psychometrics 心理計量學 / Exercise & Well-being 運動與身心健康; then 最近發表的三篇 as three freshly cleared lanes (2026 + title + journal each), the line 「運動與健康領域的代表作，2018 至 2026 年共 27 篇。」 and the blade button 看 27 篇代表著作 to publications.html
- 第四鏟｜演講與統計諮詢 (#talks, ground cream like a projection screen): 04 Talks, 「受邀到醫院和衛生單位，講臨床試驗的統計原則。」 The only scene where he changes out of the snow jacket: the suit-and-microphone cut-out stands before a coded slide whose six big coloured circles (quoting his real slide) hold 講過的地方: 衛生福利部 · 署立台北醫院 · 台安醫院 · 雙和醫院 · 萬芳醫院 · 台北醫學大學附設醫院; talk-stage.jpg and talk-chart.jpg as two prints; then 統計諮詢，2007 年起: a giant carved 2007 and the six services, each line swept clean by its own small blade
- 第五鏟｜實驗室近況 (#lab, ground garage-green): 05 Lab, 「目前有 5 位博士生、6 位碩士生。」 shown as eleven small shovels (5 yellow, 6 cream) stuck in a snowbank beside his big one; the motto 「熱愛資料科學，不怕清資料清到髒兮兮。」 set huge with 髒兮兮 actually grubby; the six news items 2024-2026 as cleared rows with carved years
- 第六鏟｜經歷 (#career, ground apricot): 06 Career, 學術經歷. One long lane shovelled from 2007 to 2026 with carved year marks (2007 2011 2015 2019 2023 2026); the five roles sit as parallel lanes of their true lengths (2025— 資料科學家; 2019—2021 主任, Research Center of Big Data, TMU; 2019—2020 訪問學者, Center for AI in Diagnostic Medicine, UC Irvine; 2012—2014 主任, Biostatistics and Research Consultation Center, TMU; 2011—2021 研究員, Biostatistics Center, TMU); the consulting sentence; the reviewer journals as an outlined marquee on the bank
- 第七鏟｜講台之外 (#life): 07 Off stage. No shovel here: the sun melts the snow and the melt-water spreads into life-watercolor.jpg full-bleed (him and the child, books flying). On top, three loose prints you can pick up and toss: life-night.jpg (with the night-profile cut-out on an orange disc), life-sketch.jpg (sketch-selfie cut-out bursting out of a cobalt square), and life-collage.jpg (the one black-and-white item, smallest, red frame, yellow tape)
- 原來都在這張照片裡: portrait-snow-full.jpg shown once, whole and untouched, as a large print; quiet labels point at the yellow shovel (你的游標), the garage doors (五門課的門), the lights on the eaves (上面那串燈), the red truck (工具間的紅), the ball. The visitor realises the entire site was this one photograph
- 收工｜來信 (contact + footer, ground full gold): every token shovelled during the visit rains down and assembles the two motto lines 熱愛資料科學，/ 不怕清資料清到髒兮兮。; blade button 寄信給林彥光 (mailto:robbinlin@ntsu.edu.tw), 複製信箱, 歡迎與本實驗室聯繫; footer nav as a small garage-door panel grid (教學 工具 研究 演講 實驗室 經歷 講台之外); © 2026 林彥光　資料科學家

### signature_moments

- **where:** Hero, on load
  
  **what_happens:** A screen-high yellow blade ploughs left to right through relief snow, spraying dirty-data tokens. The name 林彥光 is left behind as shovelled lanes that widen from weight 300 to 900. The blade then shrinks and docks into the hands of his smiling full-body cut-out: the wipe was his shovel all along. The SVG blade completes the shovel that is cropped at the right edge of snow-full.png.
  
  **technique:** One fixed WebGL canvas (OGL): a low-res height-field of snow (384x216) shaded with a warm key light and periwinkle shadow, alpha = height so cleared areas are transparent holes over the CSS sunrise ground. The name is rasterised from the real webfont into a mask texture (R = wght 900, G = wght 300, B = blurred copy for bevel) and revealed by a blade-x uniform. Blade is an inline SVG driven by a GSAP timeline; token spray is instanced quads from a small glyph atlas.
- **where:** Everywhere there is snow (hero, thresholds, banks, publications)
  
  **what_happens:** Your pointer IS the shovel. A small yellow blade follows the cursor, turns to face its direction of travel, and ploughs a real lane: snow is removed under the blade and heaped into a raised, lit ridge at the front and sides. Hovering a hero trail sign makes him turn toward it (rotateY up to 10 degrees, blade swings up to 25 degrees) while the sun, far bank, signs and foreground bank shift in opposite directions with 3D tilt. A tiny tally chip counts 「你幫我清了 1,284 格」.
  
  **technique:** Pointer segments are stamped into the height-field FBO (subtract inside a capsule, add in a forward annulus); redraw only when dirty. Parallax and turn are rAF-lerped CSS 3D transforms on three depth layers. Canvas is pointer-events:none so every link underneath stays clickable; tally = integrated removed height, kept in sessionStorage.
- **where:** Teaching: the street of five garage doors
  
  **what_happens:** On desktop the section pins and the street slides sideways as you scroll; a small cut-out of him pushes the shovel along the bottom, clearing the snow in front of each door, and each door rolls up as he passes: four panel sections travel up and fold back overhead, warm light spills onto the snow, and the course site glows inside. Hover lifts a door a third of the way for a peek; click or Enter opens the course.
  
  **technique:** CSS 3D sectional doors (four divs per door, translateY plus rotateX on a top origin inside a perspective box, brightness shading), progress set by GSAP ScrollTrigger scrub on desktop and by viewport entry on phones. Door numerals 01-05 in outlined wght-900 type across the panels. Light spill is one gradient polygon whose opacity equals door progress.
- **where:** Tools: inside the garage
  
  **what_happens:** The threshold is a full-viewport sage garage door (the door behind him in the photo) that your scroll rolls up to reveal a vermilion workshop wall. Three cream cards hang from pegboard hooks and swing like real hung objects when you scroll fast, settling with a damped wobble; under the pointer a card unhooks slightly and tilts toward you in 3D. A ball sits on the floor as in the photo; nudge it and it rolls across the scene.
  
  **technique:** Same door component at full size. Pendulum is a per-card spring on rotation around a hook origin, fed by Lenis scroll velocity, one rAF loop paused off-screen. Ball is an SVG with a 30-line 1D roll-and-bounce integrator. No physics library.
- **where:** Talks: the costume change
  
  **what_happens:** Scrolling into 演講, the yellow blade tips upright and stretches into a yellow spotlight cone; where the light lands he now stands in suit with microphone (talk-stage-speaker.png). Six big saturated circles rise behind him like his real slide and each takes one venue name. Moving the pointer drifts the circles opposite to it while he stays put. Further down, the six consulting services are each wiped clean by a mini blade, left to right, 80ms apart.
  
  **technique:** GSAP timeline morphing one SVG path (blade to cone, MorphSVG not needed: same point count, tweened d). Circles are plain DOM discs with rounded text, parallaxed by depth. List reveal is a clip-path inset wipe per line with a tiny blade riding its edge.
- **where:** Lab: eleven shovels and a dirty word
  
  **what_happens:** The threshold is cleared by eleven small blades sweeping down in parallel, like a team clearing a street in one pass, and those eleven shovels then plant themselves in the bank: 5 yellow for the doctoral students, 6 cream for the master's students. Run the pointer along them and they lean away like a fence of reeds. In the motto, the three characters 髒兮兮 are speckled with grime; rub them with the pointer or thumb and the dirt comes off to leave them gleaming gold.
  
  **technique:** Eleven instances of one SVG symbol with proximity-driven rotation (single rAF). The grime is a 2D canvas overlay clipped to the three glyphs; rubbing erases with destination-out; underneath is a gold gradient via background-clip:text. Glyph weights step between 600 and 900 a few times, then rest.
- **where:** Off stage and the last photo
  
  **what_happens:** For the only time, nothing is shovelled: the snow melts from the centre outward with a wet, irregular edge tinted blue and orange, and the melt becomes the watercolour of him and the child at full bleed. Three loose prints can be dragged and flicked with inertia. Then the uncropped snow photo appears whole and the visitor sees where every door, light, colour and the shovel came from.
  
  **technique:** Melt = a noise-threshold dissolve mode in the same snow shader (edge tint from two palette colours). Prints use GSAP Draggable + InertiaPlugin, keyboard-focusable with arrow-key nudging. The source-photo labels are positioned by percentages over the image.
- **where:** Contact: the mess becomes the message
  
  **what_happens:** As the last scene scrolls in, the tokens you cleared along the way fall from the top, bounce, and settle exactly into the letterforms of 熱愛資料科學，不怕清資料清到髒兮兮。 The live text then takes over, crisp and selectable, and the tally chip resolves to 「謝謝，你幫我清了 N 格。換我回你信。」 next to the blade button 寄信給林彥光.
  
  **technique:** Canvas 2D: target points sampled from the motto rendered off-screen in the webfont (about 1500 points desktop, 600 phone), tokens tweened from a gravity fall to targets on a scroll-scrubbed 0 to 1, then cross-faded with the real DOM text at identical metrics.
- **where:** Publications page: the count that re-carves itself
  
  **what_happens:** A giant 27 is carved in the top bank. Type sarcopenia and a blade runs down the lane: non-matching papers are pushed off to the right into the snowbank, the two matches close ranks with the keyword marked in shovel yellow, and the 27 fills with snow and is re-shovelled as 2. Clear the box and the pushed rows slide back and 27 is carved again.
  
  **technique:** Filtering in plain JS over the 27 rows in the HTML; exit/enter choreography with GSAP Flip; the numeral is a second mask in the snow shader, swapped with a fill-then-carve uniform animation; an aria-live region announces 共 N 篇.

### visual_system

**palette:**
- #FFF8EC sunlit snow: snow highlights, card paper, display text on colour
- #FFE3C4 warm face of the snow: peach rim light in the relief
- #9DB4EE snow shadow: periwinkle relief shadow and contact shadows (from the watercolour's blue washes)
- #FFC21A shovel yellow: the blade, cursor, primary buttons, lit bulbs, teaching ground, keyword highlight
- #E63B2E vermilion: the 彥光 seal, start of the name's sunrise fill, tools workshop wall (the red truck and gloves)
- #FF8A4C morning apricot: sunrise mid-tone, career ground
- #2B50C8 watercolour cobalt: research ground, links and journal names on cream
- #18A27B garage green (brightened from the door in his photo): lab ground, copy-confirmed state
- #8C9A72 the door's true sage: the full-bleed garage door of the tools threshold only
- #14213D beanie navy: all body text and ink; pure black is never used

**type_treatment:** Chiron GoRound TC for every glyph, Chinese, Latin and numerals, loaded as the variable axis wght 200..900; no second face, no italics. Display type is never printed: it is shovelled. The name (about 300px per character at 1440, 28vw on phones, always horizontal) and every section title (教學, 工具, 研究, 演講, 實驗室, 經歷, 講台之外 at up to 40vw) are lanes cut through relief snow, weight 900, showing the next ground colour through the letterforms with a lit bevel on the snow edge. Variable weight carries meaning: each carved word is cut thin first (wght 300) and widened to 900 on the blade's second pass, like clearing a narrow lane and then widening it; the marquee band thickens from 300 to 900 with scroll speed; links and buttons animate wght 500 to 800 on hover and focus. Outline type (text-stroke 3px, transparent fill) is the second voice: door numerals 01-05, career years, reviewer journals. Characters are split for per-glyph timing in the name and the motto; 髒兮兮 alone is allowed to be dirty and to jitter in weight. Body copy is wght 400 at 18px/1.85, lead 22px wght 500, small English labels wght 700 with 0.12em tracking. Body text is always navy on cream, yellow or apricot, or sits in cream cards; cream-on-colour is reserved for display sizes.

**shapes_and_texture:** Three shapes, all lifted from his photo. (1) The blade: a wide rounded scoop with a curved leading edge, used as cursor, primary button, tag, list bullet, loading wipe and the lab's eleven shovels. (2) The garage door: a rectangle of four rows of recessed rounded panels with flat tops and 20px corners (never arched), used for the five course doors, the tools threshold and the footer nav. (3) Full circles: the sun and the six venue circles from his own slide. Texture is one material: thick, warm, sunlit relief snow whose grain is tiny embossed dirty-data tokens (NA, -1, 999, #N/A, doubled values). Section edges are organic snowbank silhouettes with a blue cast shadow instead of straight rules. Grounds under the snow are flat, saturated fields with a 4 percent paper grain that echoes watercolour paper; the only gradient is the sunrise. A string of nine coloured bulbs (the eave lights in his photo) runs under the nav as scene progress and jump menu.

**photo_treatment:** All portraits stay in full natural colour, unframed or in plain rounded rectangles. snow-full.png: the hero protagonist at 78vh, always standing on top of the snow, plus a 200px walker in the teaching street. snow-half.png: the phone hero (bigger smile at small size) and a peek over the top bank on the publications page. portrait-snow.jpg: og:image, the no-JS hero, and the 回到首頁 thumbnail. portrait-snow-full.jpg: shown once, whole, as the closing reveal print. talk-stage-speaker.png: the stage figure, capped at 400px tall because the source is small. talk-chart-speaker.png: a 240px figure beside the consulting list. talk-stage.jpg and talk-chart.jpg: two tilted prints on the stage scene. course-measurement / advstat / multivariate / realworld / methods.jpg: lit interiors behind the five doors, top-aligned, slowly panning on hover. tool-spsscraft.png, tool-deck.jpg, tool-spss.jpg: faces of the three hung cards. life-watercolor.jpg: full-bleed climax of 講台之外. night-profile.png over an orange disc with life-night.jpg as its print (kept under 300px wide, the source is low-res). sketch-selfie.png bursting from a cobalt square with life-sketch.jpg as its print. life-collage.jpg: the smallest print, red frame and yellow tape, one item among colourful ones and only in this section.

### motion_system

**load:** 0 to 3s as described: snowfield, blade sweep, name carved thin then wide, blade docks into his hands, sun melts open, lane text wiped in, signs pop, first bulb lights. Fonts are awaited with document.fonts.load for the exact strings before the mask is drawn; if they are not ready in 2.5s the real h1 simply shows. Repeat visits in the same session get a 0.8s version.

**scroll:** Scroll is the push on the shovel. Lenis smoothing on desktop, native scrolling on touch. Each of the seven strokes is a pinned threshold of at most 1.3 viewport heights, scrubbed with 0.6s smoothing: scroll forward and the blade advances, carving the section title and then pushing the rest of the snow off-screen so the section's ground colour floods in; scroll back and the snow drifts back. Scroll velocity feeds the spray amount, the marquee weight and the swing of the hung tool cards. Between pins everything scrolls normally; nav and bulb jumps skip pins with an instant clear.

**pointer:** The cursor is a small yellow blade, lerped at 0.18 and rotated to its heading. On snow it ploughs real relief lanes with a ridge. On the hero he turns toward whichever trail sign you approach while sun, banks and signs counter-move with up to 6 degrees of 3D tilt. Over links the blade stands upright and the label thickens; blade buttons are slightly magnetic and tip forward 6 degrees with a puff. Doors peek, hung cards unhook and tilt, the eleven shovels lean away, prints can be thrown, grime can be rubbed off.

**section_transitions:** Seven strokes, one family, each saying something about that side of him. 教學: one horizontal push, left to right. 工具: the sage garage door rolls up. 研究: four strokes outward from a crossing. 演講: the blade tips up and becomes a spotlight. 實驗室: eleven small blades sweep in parallel. 經歷: one long curving lane from 2007 to 2026. 講台之外: no shovel, the sun melts the snow into watercolour. Inside sections, text never fades up: every block is wiped clean by a blade edge with a small puff.

**page_transition:** index to publications: clicking 看 27 篇代表著作 sends the blade across the viewport pushing a wall of snow over the page (0.45s), the browser navigates normally, and publications.html opens with that wall already in place and the same blade finishing the stroke to clear it, so two page loads read as one shovel pass. Returning via 回到首頁 runs it in the opposite direction and lands on #research. Implemented with a sessionStorage flag, with cross-document View Transitions as an enhancement where supported; without JS it is an ordinary link.

### publications_page

Same morning, same snow, one long cleared lane. The header is a snowbank with a giant carved 27 (wght 900, about 34vh), the label Publications, the title 27 篇代表著作, the line 「運動與健康領域，2018 至 2026 年，由新到舊。」, a left-pointing blade button 回到首頁, and snow-half.png peeking over the bank. The ground colour runs with time: full gold at 2026 at the top, through apricot, to dawn coral at 2018 at the bottom, so reading back through the years is walking back toward sunrise. A sticky control rail holds the search field (a pill-shaped lane cleared in snow, labelled 搜尋著作) and ten year posts styled as trail markers: 全部, 2026 ... 2018 (real buttons with aria-pressed). The 27 papers are real HTML rows on a cream lane, grouped under sticky carved year numerals in the left bank. Each row: title (wght 600, 20px), authors with YK Lin (and 林彥光 in the Chinese paper) marked in shovel yellow so you can see where he stands in every author list, journal in cobalt. Hovering a row widens its lane and tilts it slightly. Filtering is a shovel pass: the blade runs down the lane, non-matching rows are pushed off to the right into the bank and then hidden, matches close ranks with the keyword highlighted, and the big numeral re-carves itself to the live count (27 to 2 for sarcopenia); search and year combine; an aria-live line reads 共 N 篇. An empty result shows 「沒有符合的著作，換個關鍵字試試。」 on the bare lane. The footer repeats the motto, mail button, copy button and nav, linking back to index.html#sections. All 27 titles, author strings and journals are copied exactly from CONTENT.md.

### mobile_plan

Designed for a thumb at 390x844, not a shrunken desktop. There is no cursor, so every scroll swipe is a shovel stroke: while a snow threshold is pinned, the thumb's path across the glass is read passively (no preventDefault, vertical scrolling untouched) and ploughed into the snow, so the lane appears exactly where your thumb travelled. Sweeps are time-based (0.7s on entry) rather than scrubbed, to stay smooth. Hero: the name stays horizontal across the full width at 28vw (never stacked vertically), snow-half.png at about 52vh so the smile is large, the sun top-right, lead and two full-width blade buttons below, the four trail signs as a 2x2 grid of large tap targets, the four numbers as a 2x2 carved block. Teaching: doors stack vertically at 88vw; each rolls up as it crosses the middle of the screen; one tap opens the course. Tools: the three hung cards become a horizontal snap carousel that swings with swipe velocity. Research: the four lanes become four stacked diagonal bands. Talks: circles in a 2x3 grid behind a 300px speaker. Lab: eleven shovels in two rows (5 + 6); rub 髒兮兮 with a finger. Career: the lane turns vertical, 2026 at the top. Off stage: the prints become a tap-to-shuffle deck over the watercolour. Publications: a compact sticky bar with the search field and horizontally scrollable year posts; the carved count shrinks to 22vh. Canvas DPR capped at 1.5, snow sim at 192x416, at most 120 spray tokens, Lenis off, bulbs become a five-item bottom-safe nav on demand. Checked at 768x1024 as a two-column door grid and at 1024x768 with the pinned street.

### fallback_plan

The HTML is the finished, fully cleared morning; JavaScript only adds the snow and the shovelling. A .js class set in head gates every hidden-until-animated state. JavaScript off: every section shows its flat colour ground with static snowbank edges (one small pre-rendered snow tile plus SVG silhouettes), titles as large coloured GoRound text, the hero as carved-look gradient name plus snow-full.png with a static SVG blade and sun; all five doors are drawn open with the door rolled into a strip above the screenshot; cards hang still; every text, number, image alt and link (eight external URLs, mailto, publications.html) is visible and works; the copy button is hidden and the address shown as text; on publications all 27 rows are listed, year posts are in-page anchors to year headings, and the search field is hidden. prefers-reduced-motion: JS runs but nothing is pinned, scrubbed, sprayed, swung or parallaxed; the snow canvas draws each band once in its final carved state (a still relief image); doors and cards appear with a 150ms opacity change; the page transition is a plain navigation; search and year filter still work with instant show/hide and the count swapped as text. For everyone: a 暫停動態 toggle in the nav stops all ambient loops (snow glints, pendulum, bulb sway); nothing flashes; focus rings are 3px navy-on-yellow; the string of bulbs, doors, cards, prints and filters are all keyboard-reachable; if WebGL is missing or the context is lost, the site drops to the same static CSS snow with DOM blade wipes.

### tech

**libraries:**
- GSAP 3.15 core (timelines, blade choreography)
- ScrollTrigger (pinned, scrubbed strokes; street scroll)
- Flip (publication rows closing ranks)
- Draggable + InertiaPlugin (the loose prints)
- Lenis (desktop smooth scroll and velocity only)
- OGL (one WebGL canvas for the relief snow; no three.js, no matter.js)
- All vendored from /home/user/lab/vendor-pool into vendor/, about 120 KB gz plus roughly 30 KB of own code; relative URLs and ?v=timestamp on CSS/JS

**hardest_part:** The snow itself. It has to read as thick, warm, sunlit snow rather than grey noise, and one engine has to do four things at once: (1) a height-field simulation where the pointer or thumb removes snow and heaps a lit ridge, at 60fps including phones (low-res FBO, draw only when dirty, single context); (2) carving crisp CJK letterforms from the real webfont, which means forcing the right Google Fonts unicode-range subsets to load before rasterising two weight masks and re-rasterising on resize; (3) keeping the transparent holes pixel-aligned with the DOM grounds and text beneath through pin, unpin, resize and four breakpoints while the canvas stays pointer-transparent; (4) being scrubbed backwards cleanly. Second hardest: docking the animated SVG blade onto the cropped shovel handle in snow-full.png at every viewport size, and tuning seven scrubbed strokes so none overstays.

**risks:**
- Snow could read as cold or white: mitigated by warm cream/peach light, periwinkle (not grey) shadow, saturated colour under every stroke, and the hero being more than half colour by second 2
- Canvas text drawn before the CJK font subset arrives would carve the wrong glyphs: await document.fonts.load with the exact strings, 2.5s timeout, fall back to the DOM heading
- iOS Safari: WebGL context loss and pinned sections with smooth scroll; use native scroll and CSS sticky on touch, one context, static CSS snow on contextlost
- Seven strokes could feel repetitive or like scroll-jacking: each has a different gesture, is capped at 1.3 viewport heights, and nav jumps bypass them
- Small source images (talk cut-outs 222x642 and 141x509, life-night 640x480) must stay small on screen
- Image weight (about 2.9 MB of sources, 1 MB sketch cut-out): convert locally to WebP with JPEG/PNG fallback, width/height set, lazy-load below the fold
- Garage doors, eave lights and the ball could read as generic suburbia until the closing reveal: every one is coloured from his own course sites and the real photo is shown at the end to tie them to him
- The tally chip must stay a playful step-counter, never a statistics readout; it can be dropped without harming the concept

### auspicious_check

Item by item against lesson 1. No grayscale or desaturation: every portrait is in full natural colour. No arch-top or tombstone frame: cut-outs stand free, prints and doors are flat-topped rounded rectangles, and the sun is a full circle placed off-axis in the corner so it never sits behind his head like a niche. No kai, brush or calligraphy: one rounded face throughout. No small vertical text beside the name: all text is horizontal, and the name is never stacked vertically even on phones (a vertical name would read as a tablet). No black-and-white palette: ink is beanie navy, snow is warm cream with periwinkle shadow, and seven saturated colour fields carry the page. No white flowers, incense, candles or sepia. No dark hero: the hero is cream snow over a vermilion-to-gold sunrise. The black-and-white collage appears once, smallest, in 講台之外, red-framed among colourful prints. Two extra rules I set myself because a shovel is involved: the motion is always a horizontal push that clears a path, never digging down, and nothing is ever buried (filtered papers are pushed aside, not covered); and snow never covers his face or name: he always stands on top of it as the one doing the clearing. What makes it lucky and alive: red and gold lead (vermilion seal, gold sun, shovel yellow); the story of every screen is light coming out (光, his own name); the day gets brighter as you go, from first sun to full gold at the contact scene; a string of coloured festival bulbs lights one by one; he is smiling at full height in the first two seconds; the visitor is doing something physical and playful with him; and it ends on the warm watercolour with the child and a thank-you.

### not_academic_check

There is no CV layout anywhere and the university name and title never appear on the home page: he is 資料科學家 in the nav, hero, career lane, footer and meta. Instead of sections of a résumé there are seven shovel strokes, and each reveals a different man. The teacher is a street of five garage doors you open like a neighbour's workshop. The tool-maker is a pegboard with three things he built hanging on hooks. The researcher is a crossroads of four coloured lanes. The speaker is the only moment he swaps the snow jacket for a suit and microphone, under a spotlight made from the shovel. The consultant is the person who clears other people's snow, line by line, since 2007. The lab lead is eleven shovels planted next to his. The career is a single path he has cleared since 2007, drawn as a lane, not a table. The dad is the watercolour that the melted snow turns into. He appears in person five times in four outfits (snow jacket, suit, puffer selfie, night profile, watercolour), and the site's premise is his own phrase 講台之外: the whole thing happens off stage, on a driveway, in a beanie. Papers are present and exact (three on the home page, all 27 searchable on their own page) but they are one stroke of seven, and even there the page is something you shovel, not a reference list.