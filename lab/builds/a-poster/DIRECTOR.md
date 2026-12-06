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
