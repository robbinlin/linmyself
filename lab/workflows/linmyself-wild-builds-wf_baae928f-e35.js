export const meta = {
  name: 'linmyself-wild-builds',
  description: 'Three teams each build a complete version of the personal site (poster / snow / physics), then fresh-eyes critique and a refine pass per build',
  phases: [
    { title: 'Foundation', detail: 'static site, visual system, engine spike, hero' },
    { title: 'Scenes 1', detail: 'teaching, tools, research, publications page' },
    { title: 'Scenes 2', detail: 'talks, lab, career, life, contact, phone, fallbacks' },
    { title: 'Critique', detail: 'fresh eyes: QA harness, timed frames, interactions' },
    { title: 'Refine', detail: 'fix defects and close the wow gap' },
  ],
}

const BUILDS = [
  { key: 'a-poster', port: 8801, title: 'BUILD A 「一鏟一面」 the living poster (kinetic type on shovel yellow)' },
  { key: 'b-snow', port: 8802, title: 'BUILD B 「清到發光」 the sunlit snow morning (ploughable relief snow)' },
  { key: 'c-play', port: 8803, primary: 'opus', title: 'BUILD C 「黃鏟子」 everything has weight (rigid-body physics)' },
]

const L = '/home/user/lab'
const FALLBACK = 'opus'
// Builders run on the session model; if that model refuses (usage limit) the same stage is retried on FALLBACK.
// A build with `primary` set runs on that model only.
const run = async (b, prompt, opts) => {
  if (b.primary) return agent(prompt, { ...opts, model: b.primary })
  try {
    const r = await agent(prompt, opts)
    if (r != null) return r
    log(opts.label + ': no result on the session model, retrying on ' + FALLBACK)
  } catch (e) {
    log(opts.label + ': failed on the session model (' + String((e && e.message) || e).slice(0, 140) + '), retrying on ' + FALLBACK)
  }
  return agent(prompt, { ...opts, model: FALLBACK, label: opts.label + ':' + FALLBACK })
}

const common = (b) => `
WHERE THINGS ARE
- Your folder: ${L}/builds/${b.key}/  (site in site/, screenshots in shots/, handoff notes in NOTES.md). Your port: ${b.port}.
- ${L}/CONTRACT.md  — binding rules for every build (decisions, auspicious rules, engineering order, debug hooks, how to work).
- ${L}/builds/${b.key}/DIRECTOR.md — the creative director's page for THIS build (the law of the build, palette, hero to the frame, per-section gestures, cut list, priority).
- ${L}/builds/${b.key}/SPEC.md — the same director's page followed by two appendices: what three judges said about this concept, and the original concept pitch in full.
- ${L}/BRIEF.md — who the client is, the lessons from five earlier rounds of his feedback, assets, technical rules.
- ${L}/CONTENT.md — every word, number and URL that may appear (canonical). ${L}/source/ is the current live site (index.html, publications.html, style.css, script.js, img/): take text and the Google Fonts <link> from there.
- ${L}/JUDGES.md — the three judges' general advice and a list of ideas worth stealing from all six concepts.
- ${L}/cutouts/ (transparent cut-outs, use the .webp; _sheet.jpg is a contact sheet), ${L}/source/img/ (photos and screenshots), ${L}/vendor-pool/ (+README.md: GSAP and all plugins, Lenis, matter.js, OGL, three).
- QA harness: cd ${L}/builds/${b.key} && node ${L}/qa.js ${b.port} shots quick   (drop "quick" for the full run). It prints a JSON report and writes screenshots you must open with the Read tool.
- Server: cd ${L}/builds/${b.key}/site && (curl -s -o /dev/null http://127.0.0.1:${b.port}/ || nohup python3 -m http.server ${b.port} >/dev/null 2>&1 &)   — it can die at any time; run this line before every screenshot run.

GROUND RULES
- Work only inside ${L}/builds/${b.key}/. Never touch /home/user/linmyself, other builds, or git. Never upload his photos or send his details to any outside service. No AI-generated pictures of people.
- A previous agent on this stage may have been interrupted. If files already exist, read NOTES.md and the code, look at what is there, and continue from it instead of starting over.
- Update NOTES.md after every milestone (not only at the end), so an interruption never loses the trail.
- Look at your own work constantly: screenshots at 1440x900 and 390x844 after every meaningful change, opened with the Read tool. If a frame is not beautiful, it is not done.
- The client is a real person who rejected an earlier design as 不吉利 and three typefaces as 死板. CONTRACT.md section 2 is how you avoid that. Re-read it before you call anything finished.
- Your final message is read by the creative director, not shown to a user: return a compact factual report, no pleasantries.`

const s1 = (b) => `You are the lead designer-engineer for ${b.title}: one of three teams each building a complete, shippable version of 林彥光's personal site. He asked for 「最精緻、最瘋狂、最令人驚豔、最能看出我的個人風格」. You have taste and ability; use both. This is stage 1 of 3 build stages (Foundation).
${common(b)}

READ FIRST, in this order, completely: CONTRACT.md, your SPEC.md (all of it, appendices included), BRIEF.md, CONTENT.md, JUDGES.md, vendor-pool/README.md. Then open the images: cutouts/_sheet.jpg, cutouts/snow-full-shovel.png, cutouts/shovel-blade.png, source/img/portrait-snow-full.jpg, source/img/life-watercolor.jpg, the five course screenshots, the three tool screenshots, the two talk photos. Know the man and his pictures before you draw a pixel.

STAGE 1 — FOUNDATION. Deliver, in this order:
1. A written cut list and section plan at the top of NOTES.md (ten lines, not an essay).
2. The complete static site: site/index.html and site/publications.html with every piece of content from CONTENT.md (all nine sections, all 27 papers, all links, alt text), and site/style.css carrying the FINAL visual system of this build (palette, type scale, section grounds, layouts at 1440, 1024, 768 and 390). With JavaScript off this must already be a finished, coloured poster that could belong to no one else. Run the QA harness (quick) until the report is clean: no missing text or hrefs, no banned text, no horizontal overflow, no broken images, JS-off and reduced-motion fallbacks complete.
3. The .js gate with its 2.5 s failsafe, the debug hooks (?still=1, ?t=<ms>, window.__ready), and the visible 動態 開／關 pill.
4. The engine spike for this build's signature material (see DIRECTOR.md), judged by your own eyes in screenshots. Record the go/no-go decision and why in NOTES.md.
5. The hero, complete and polished: the load choreography to the frame described in DIRECTOR.md, the shovel docking into his hands, 光 lighting, the handoff, the pointer behaviour, the lean-toward-facet parallax. Screenshot it with ?t=0, 300, 800, 1300, 2000, 3000 at 1440x900 and at 390x844 and look at every frame: the name must be whole, bold and clean, the first frame warm and coloured.
6. If you still have room: the first section scene from DIRECTOR.md's priority list.

Do not rush past step 2 to get to the fun part: the judges were unanimous that the static poster is what makes the motion look designed instead of degraded.

RETURN: what exists (files, sizes), the engine decision, what you verified by looking (which frames), what is not done, known defects. Under 300 words.`

const s2 = (b, prev) => `You are continuing ${b.title}: one of three teams each building a complete, shippable version of 林彥光's personal site (「最精緻、最瘋狂、最令人驚豔、最能看出我的個人風格」). Stage 1 (Foundation) was done by a colleague; you have only the files and their notes. This is stage 2 of 3 build stages (Scenes 1).
${common(b)}

READ FIRST: CONTRACT.md, builds/${b.key}/DIRECTOR.md, builds/${b.key}/NOTES.md, then the existing code in site/. Skim BRIEF.md sections 2 and 4 and the judges' fatal-flaw lists in SPEC.md appendix 1. Open CONTENT.md whenever you write a word or a number. Then run the QA harness (quick) and LOOK at the current state at 1440x900 and 390x844, plus the hero frames (?t=0, 800, 2000, 3000).

The previous stage reported:
${prev ? String(prev).slice(0, 2500) : '(no report came back — rely on NOTES.md and the files)'}

STAGE 2 — SCENES 1. Deliver:
1. Fix anything in the hero or the static foundation that is plainly broken or ugly when you look at it (do not redesign what works).
2. The scenes for #teaching, #tools and #research exactly in the spirit of DIRECTOR.md: each with its own gesture, real large readable images, and a resting state that is still a poster. Respect the pin budget and make every scrubbed state a pure function of progress (test by jumping the scroll position and by wheel-scrolling forwards and backwards with page.mouse.wheel).
3. The publications page as an authored page of this world (DIRECTOR.md has its own section for it): live search, year filter computed from the markup, live count, his name marked in every author line, state mirrored in the URL, all 27 papers in the HTML, plain and complete with JS off. The QA harness types "sarcopenia" and checks the result.
4. The cross-page transition index <-> publications (short, cleared on pageshow, plain link without JS).
5. Touch equivalents for everything you add, and the ?still=1 static composition for each new scene.
6. QA harness (quick) clean. Update NOTES.md: how to see each signature moment, what you cut, known defects.

RETURN: what you built, what you verified by looking, what is not done, known defects. Under 300 words.`

const s3 = (b, prev) => `You are finishing ${b.title}: one of three teams each building a complete, shippable version of 林彥光's personal site (「最精緻、最瘋狂、最令人驚豔、最能看出我的個人風格」). Two colleagues built the foundation, the hero, the first three sections and the publications page; you have only the files and their notes. This is stage 3 of 3 build stages (Scenes 2 and finish).
${common(b)}

READ FIRST: CONTRACT.md, builds/${b.key}/DIRECTOR.md, builds/${b.key}/NOTES.md, then the existing code in site/. Skim BRIEF.md sections 2 and 4. Open CONTENT.md whenever you write a word or a number. Then run the QA harness (quick) and LOOK at the whole page top to bottom at 1440x900 and 390x844.

The previous stage reported:
${prev ? String(prev).slice(0, 2500) : '(no report came back — rely on NOTES.md and the files)'}

STAGE 3 — SCENES 2 AND FINISH. Deliver:
1. The scenes for #talks, #lab, #career (headed 一路走來), #life (講台之外, the emotional peak: the watercolour that paints itself) and #contact (the motto at poster size with 髒兮兮 that rubs clean, mail and copy buttons, and the closing pay-off 「原來都在這張照片裡」 with the uncropped photo), each in the spirit of DIRECTOR.md, each with its own gesture.
   Remember: the two stage photos are captioned only 上台演講 and never carry the hospital names; do not print 爸; the career section has no CV numbering.
2. The phone at 390x844 as its own design, section by section: no pinning, native scroll, taps and thumb gestures, nothing overflowing, the signature idea still present. Then 768x1024 and 1024x768.
3. The static compositions: prefers-reduced-motion, the 動態 開／關 pill and ?still=1 all give the same finished poster with everything visible and everything that opens already open; JS off is complete.
4. Performance hygiene: every rAF loop stops off-screen and when hidden, DPR caps, images lazy below the fold with width/height, total JS under 350 KB gzipped (measure: gzip -c each shipped js | wc -c), ?v=<timestamp> on CSS and JS.
5. The FULL QA harness run (no "quick"), report clean, and every screenshot it wrote opened and looked at. Then your own Playwright pass: wheel-scroll down and back up through the whole page at 1440x900 with screenshots every viewport; hover, click, drag and keyboard-focus each interactive thing; tap through the phone version.
6. Fix what you see. Then update NOTES.md with a truthful state of the build: each signature moment and how to see it (URL flags, scroll position), what was cut, known defects.

RETURN: what you built, what you verified by looking, what is not done, known defects. Under 300 words.`

const CRITIQUE = {
  type: 'object',
  properties: {
    scores: {
      type: 'object',
      properties: {
        stunning: { type: 'number' }, refined: { type: 'number' }, personal: { type: 'number' },
        auspicious: { type: 'number' }, interaction: { type: 'number' }, phone: { type: 'number' }, robustness: { type: 'number' },
      },
      required: ['stunning', 'refined', 'personal', 'auspicious', 'interaction', 'phone', 'robustness'],
    },
    verdict: { type: 'string' },
    best_moments: { type: 'array', items: { type: 'string' } },
    weakest_sections: { type: 'array', items: { type: 'string' } },
    rule_violations: {
      type: 'array',
      items: { type: 'object', properties: { rule: { type: 'string' }, where: { type: 'string' }, evidence: { type: 'string' }, fix: { type: 'string' } }, required: ['rule', 'where', 'fix'] },
    },
    defects: {
      type: 'array',
      items: {
        type: 'object',
        properties: { severity: { type: 'string', enum: ['blocker', 'major', 'minor'] }, where: { type: 'string' }, what: { type: 'string' }, evidence: { type: 'string' }, fix: { type: 'string' } },
        required: ['severity', 'where', 'what', 'fix'],
      },
    },
    wow_gaps: {
      type: 'array',
      items: { type: 'object', properties: { title: { type: 'string' }, why: { type: 'string' }, how: { type: 'string' } }, required: ['title', 'why', 'how'] },
    },
  },
  required: ['scores', 'verdict', 'best_moments', 'weakest_sections', 'rule_violations', 'defects', 'wow_gaps'],
}

const s4 = (b) => `You are an independent critic with fresh eyes. You did not build this and you owe its builders nothing. Subject: ${b.title}, a complete personal site for 林彥光 (資料科學家) who asked for 「最精緻、最瘋狂、最令人驚豔、最能看出我的個人風格」 and who has already rejected one design as 不吉利 and three typefaces as 死板.
${common(b)}

DO NOT EDIT anything in site/. Your output is a critique that the next agent will act on. Also save it as ${L}/builds/${b.key}/CRITIQUE.md.

READ: CONTRACT.md (all of it, it is your rulebook), BRIEF.md section 2 (lessons from his feedback), builds/${b.key}/DIRECTOR.md (what this build promised), builds/${b.key}/NOTES.md (what the builders say exists). Use CONTENT.md to check facts.

THEN LOOK, HARD:
1. Run the FULL QA harness and read the whole JSON report. Open at least 40 of its screenshots with the Read tool, across all four widths, plus the publications shots and the reduced-motion and no-JS full-page shots.
2. Write your own Playwright scripts (save under ${L}/builds/${b.key}/crit/):
   - the load intro at ?t=0, 300, 800, 1300, 2000, 3000 at 1440x900 and 390x844;
   - a real wheel-scroll pass (page.mouse.wheel in small steps) down the whole page and back up at 1440x900, a screenshot every ~0.5 viewport, including the middle of every pinned scene;
   - every interaction: hover each facet link, move the pointer across the hero, click/drag/keyboard-focus each interactive thing, the publications search with two different queries and a year filter, the copy button, the motion pill, the page transition both ways;
   - the phone at 390x844 with touch: scroll, tap, swipe; check nothing blocks vertical scrolling;
   - with JavaScript disabled and with reducedMotion: 'reduce'.
   - measure: total gzipped JS, number of canvases and WebGL contexts, a rough frame-time sample while scrolling (requestAnimationFrame deltas over 3 s), console errors.
3. Judge it three times:
   - AS 林彥光: would he feel lucky and proud, or would he say 不吉利 / 死板 / 太學術? Check every rule in CONTRACT.md sections 1 and 2 one by one against what is on screen, at rest and in motion (the name, 光, first paint, white things, vertical text, colours, 爸, the stage-photo captions, invented facts, counts that do not match the markup).
   - AS AN AWARDS JURY: is there a recordable 6-second moment? Does every section rest as a poster that could belong to no one else, or do the middle sections fall back to rows of cards? Is the craziness real, and is it refined (space, one accent, motion that settles)? Which sections are the weakest?
   - AS AN ENGINEER: jank, layout breaks at any of the four widths, overlap, cropped text, unreadable contrast, dead links, pins that trap or skip, states that break when scrolled backwards or jumped to via the nav, missing touch equivalents, fallbacks that hide content.

Be specific and unsentimental: name the screenshot file for every defect, say exactly where and what to change. Score each dimension 0-10 (10 = you have not seen better). "wow_gaps" are the five to eight highest-leverage changes that would make this more stunning without breaking its law: concrete, buildable in a few hours each, not vague wishes.`

const FINAL = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    signature_moments: {
      type: 'array',
      items: { type: 'object', properties: { name: { type: 'string' }, how_to_see: { type: 'string' } }, required: ['name', 'how_to_see'] },
    },
    fixed: { type: 'array', items: { type: 'string' } },
    not_fixed: { type: 'array', items: { type: 'string' } },
    qa_clean: { type: 'boolean' },
    qa_notes: { type: 'string' },
    js_gzip_kb: { type: 'number' },
    self_score: { type: 'number' },
  },
  required: ['summary', 'signature_moments', 'fixed', 'not_fixed', 'qa_clean', 'qa_notes', 'self_score'],
}

const s5 = (b, crit) => `You are the finishing designer-engineer for ${b.title}: one of three teams each building a complete, shippable version of 林彥光's personal site (「最精緻、最瘋狂、最令人驚豔、最能看出我的個人風格」). The site is built; an independent critic has just torn it apart. Your job is to make it the one the creative director picks.
${common(b)}

READ FIRST: CONTRACT.md, builds/${b.key}/DIRECTOR.md, builds/${b.key}/NOTES.md, builds/${b.key}/CRITIQUE.md, then the code in site/. Look at the page yourself (QA harness quick + the critic's screenshots in crit/) before changing anything.

THE CRITIQUE (also in CRITIQUE.md):
${crit ? JSON.stringify(crit).slice(0, 24000) : '(the critic returned nothing — run the full QA harness, look at every screenshot, and write your own defect list first)'}

DO, in this order:
1. Every rule violation and every blocker. Verify each fix in a screenshot.
2. Every major defect, then the minors that are visible to a visitor.
3. The weakest sections: bring each up to the level of the best one. A section that rests as a row of cards gets redesigned as a poster.
4. The wow gaps, in the critic's order, as far as they obey this build's law and CONTRACT.md. Prefer finishing two properly to starting five.
5. A last polish pass with your own eyes on the first three seconds (desktop and phone) and on the closing.
6. The FULL QA harness, clean; open the screenshots. Measure gzipped JS. Update NOTES.md truthfully and bump the ?v= stamps.

Disagree with the critic where they are wrong, and say so in not_fixed with the reason. Do not break what works: after each batch of changes, re-check the hero, the publications search and the JS-off page.`

const results = await pipeline(
  BUILDS,
  (b) => run(b, s1(b), { label: `foundation:${b.key}`, phase: 'Foundation' }),
  (prev, b) => run(b, s2(b, prev), { label: `scenes1:${b.key}`, phase: 'Scenes 1' }),
  (prev, b) => run(b, s3(b, prev), { label: `scenes2:${b.key}`, phase: 'Scenes 2' }),
  (prev, b) => agent(s4(b), { label: `critic:${b.key}`, model: FALLBACK, phase: 'Critique', schema: CRITIQUE }).catch(() => null).then((c) => ({ built: prev, critique: c })),
  (prev, b) => run(b, s5(b, prev && prev.critique), { label: `refine:${b.key}`, phase: 'Refine', schema: FINAL }).then((f) => ({ key: b.key, port: b.port, critique: prev && prev.critique, final: f })),
)

return { builds: results }
