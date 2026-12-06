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
