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
