# BUILD B 「清到發光」 — handoff notes (port 8802)

## Cut list + section plan (written before any code)

**Cut:** garage doors / pegboard / truck / ball / eave lights; 第一鏟…第七鏟 numbering and 01–07 eyebrows; carved or bevelled type (name is plain ink DOM text); any snow above content; vertical text; upright shovels; cobalt or navy as a section ground; OGL/three/matter (raw WebGL2, one context); Lenis (not needed yet); marquee band (its six phrases become one static line in the hero foot); a tally chip in the hero (the tally only appears at contact).

**Law:** flat sunrise grounds + warm relief snow that is always *under* the DOM. Markup says where snow lies (`data-snow` zones) and where it must stay cleared (`data-clear`). No JS = baked snow strips + coloured sections.

| # | section | ground | layout at rest (the poster) | stroke (later stages unless marked) |
|---|---|---|---|---|
| 1 | `#top` | apricot sky → gold ground, sun disc cropped top-right | name 林彥光 ink 900 at ~19vw, figure bottom-right, 資料科學家 sticker, lead + 2 buttons, four facet links each carrying its own number (5 / 3 / 200+ / 2007) in the cleared lane | **stage 1:** scoop ploughs the lane, docks into his hands, 光 lights, handoff, cursor plough, lean |
| 2 | `#teaching` | gold, five lanes in course colours | five full-width lanes: giant chapter count, title, line, screenshot, link | pinned scene 1: lanes ploughed one after another |
| 3 | `#tools` | apricot yard | three screenshots at three sizes, each its own button | three pushes outward |
| 4 | `#research` | gold | four big words, three papers, giant 27 → publications.html | one curved lane |
| 5 | `#talks` | pink | two photos (上台演講), six venues as type, six services | blade → spotlight wedge |
| 6 | `#lab` | sage | 5 + 6 small flat blades (computed), six news lanes | eleven staggered strokes |
| 7 | `#career` | cream | overlapping multiply glazes 2007→2026 | none |
| 8 | `#life` | paper + watercolour washes | watercolour large, three small, B&W smallest | melt → self-painting (pinned 2) |
| 9 | `#contact` | full gold | motto at poster size, mail + copy, whole photo with palette labels, tally line | tokens settle into motto |

Publications: gold (2026) → dawn coral (2018), giant 27 as live count, big search, 9×3 year grid, all 27 in HTML.


## Stage 1 log (second agent, continuing the first agent's static site)

**State when picked up:** both HTML pages + `style.css` + `snow.js` existed and passed content QA; `main.js` was a placeholder (so `__ready` never fired and the failsafe showed the static poster).

**Engine decision: GO (raw WebGL2, one shared context, CPU height field).** `site/spike.html` → `shots/spike-2.jpg`, judged next to crops of `portrait-snow-full`. Reads as warm sunlit relief snow at a glance: cream lit faces, peach speckle, periwinkle lee side, soft cast shadow on the coloured ground, embossed `NA / 999 / #N/A` tokens, a real heaped ridge beside a ploughed lane. Tuned once after the first look (cast shadow was banded → 12 averaged taps; grain normal halved so it stops reading as stucco). Not photoreal: it is a graphic relief that matches the flat poster. No fallback needed; without WebGL2 the baked SVG strips (`img/snow-*.svg`) stay because zones get `.fallback`.
- `snow.js`: `Snow.init()`, `Snow.add(el,opt)` → `Field` (canvas inserted as first child of the zone, under the DOM). `field.plough(ax,ay,bx,by,r,user)` in cell units moves volume onto a ridge; `field.spray()` token sprites; `Snow.tally` = cells cleared by the visitor (CPU). `data-snow-pad="64"` gives a zone head-room above itself so a ridge is not cut by the canvas edge. `[data-clear]` descendants are kept free of deposits.

**JS architecture (`main.js`, no module, GSAP loaded but not yet used):**
- head inline script: `.js` + `.anim` | `.still`; 2.5 s failsafe → `.still.failsafe`; `?t=` forces anim; `yk-wipe` session flag → `.arriving`.
- hooks: `?still=1`, `?t=<ms>` (intro replayed in 16 ms steps to that time, then frozen; all intro state is a function of t), `window.__ready`.
- pill `.motion` 「動態 開／關」 → `localStorage['yk-motion']` + reload (falls back to `?still=1` if storage is blocked).
- hero intro timeline (ms): 0 CSS frame (he holds a bare handle: figure = `fig-body.webp` + `fig-blade.webp` layers, blade hidden) · 0–200 bank fades in · 200–1300 SVG scoop (silhouette traced from the real blade) ploughs the lane, tokens spray, facets rise as the blade passes · 1300–1840 scoop lifts, shrinks, docks on the real blade, cross-fade, he rocks · 1820– 光 glow + shine · 2380–2980 handoff: follower blade leaves his hands for the pointer, chip 「鏟子借你，幫我清一下。」 · 3150 `intro-done`.
- after intro: pointer ploughs every visible snow zone (hero bank, ridge, all seams), follower `.plow` (top view, blade across travel) only near snow; `touchmove` (passive) does the same for thumbs while scrolling; facet hover/focus → figure leans toward it, name/sun counter-move, facets tilt in 3D (rAF-lerped, loop stops when settled).
- publications: search + year buttons (anchors without JS), count + giant numeral from markup, `?q=&y=` in URL, `/` focuses, Esc clears, non-matching rows pushed aside then removed from flow. Cross-page wipe (yellow push, ~0.35 s out / 0.42 s in, cleared on `pageshow`). Copy button.

**Helper scripts (`tools/`):** `serve.sh`, `shot.js`, `frames.js <w> <h> <prefix> [t,t,…]` (intro frames), `live.js` (real-time intro + pointer strokes + facet hover), `sheet.py`.
