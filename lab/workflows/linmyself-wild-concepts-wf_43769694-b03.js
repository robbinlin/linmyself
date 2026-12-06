export const meta = {
  name: 'linmyself-wild-concepts',
  description: 'Six independent wild design concepts for the personal site, scored by a three-lens judge panel',
  phases: [
    { title: 'Concept', detail: 'six designers, six different lenses' },
    { title: 'Judge', detail: 'client lens, design-jury lens, engineering lens' },
  ],
}

const BRIEF = '/home/user/lab/BRIEF.md'

const CONCEPT_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Short memorable concept name' },
    one_line: { type: 'string', description: 'The concept in one sentence a stranger understands' },
    why_him: { type: 'string', description: 'Why this could only be 林彥光 and nobody else; which true facts, photos and traits it is built from' },
    first_three_seconds: { type: 'string', description: 'Exactly what a visitor sees and feels from load to second 3 on a 1440x900 screen, in concrete visual terms' },
    structure: { type: 'array', items: { type: 'string' }, description: 'Ordered scenes/sections of the home page, each as "name: what it holds"' },
    signature_moments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          where: { type: 'string' },
          what_happens: { type: 'string', description: 'Concrete: what moves, triggered by what, how it resolves' },
          technique: { type: 'string', description: 'How it is built (CSS, SVG, Canvas 2D, WebGL, GSAP ScrollTrigger, physics lib ...)' },
        },
        required: ['where', 'what_happens', 'technique'],
      },
    },
    visual_system: {
      type: 'object',
      properties: {
        palette: { type: 'array', items: { type: 'string' }, description: 'Each as "#hex role"' },
        type_treatment: { type: 'string', description: 'How Chiron GoRound TC is pushed: sizes, weights, outlines, splitting, variable-weight animation' },
        shapes_and_texture: { type: 'string' },
        photo_treatment: { type: 'string', description: 'How each photo and cut-out is used, by filename' },
      },
      required: ['palette', 'type_treatment', 'shapes_and_texture', 'photo_treatment'],
    },
    motion_system: {
      type: 'object',
      properties: {
        load: { type: 'string' },
        scroll: { type: 'string' },
        pointer: { type: 'string' },
        section_transitions: { type: 'string' },
        page_transition: { type: 'string', description: 'index <-> publications' },
      },
      required: ['load', 'scroll', 'pointer', 'section_transitions', 'page_transition'],
    },
    publications_page: { type: 'string', description: 'How the 27-paper page with search and year filter lives in this world' },
    mobile_plan: { type: 'string', description: 'What the 390px touch experience is, designed for touch, not a degraded desktop' },
    fallback_plan: { type: 'string', description: 'What reduced-motion and JS-off visitors get' },
    tech: {
      type: 'object',
      properties: {
        libraries: { type: 'array', items: { type: 'string' } },
        hardest_part: { type: 'string' },
        risks: { type: 'array', items: { type: 'string' } },
      },
      required: ['libraries', 'hardest_part', 'risks'],
    },
    auspicious_check: { type: 'string', description: 'How the concept avoids every item of lesson 1 in the brief, and what makes it feel lucky and alive' },
    not_academic_check: { type: 'string', description: 'How it shows his several sides rather than a CV' },
  },
  required: ['name', 'one_line', 'why_him', 'first_three_seconds', 'structure', 'signature_moments', 'visual_system', 'motion_system', 'publications_page', 'mobile_plan', 'fallback_plan', 'tech', 'auspicious_check', 'not_academic_check'],
}

const LENSES = [
  { key: 'type', label: 'kinetic-type', lens: 'TYPOGRAPHY IS THE IMAGE. The rounded face (Chiron GoRound TC, weights 200-900) at enormous scale, moving, splitting, masking photos, becoming layout. A poster that is alive. Push it far past what a "bold headline" means.' },
  { key: 'data', label: 'living-data', lens: 'THE SITE IS ALIVE WITH HIS OWN NUMBERS. Code-drawn generative visuals (Canvas/WebGL/SVG) that are built from true quantities in the content (5 courses, 3 tools, 27 papers across 2018-2026, 200+ papers, since 2007, 48/24 episodes, 37,822 students, 5+6 students ...). It must read as play, energy and beauty, never as a classroom chart with axes and readouts (he removed one of those). Think swarm, flock, bloom, confetti, constellation, physical beads, not diagram.' },
  { key: 'paint', label: 'painted-world', lens: 'A HAND-PAINTED WORLD. He gave a watercolour illustration of himself and his child that radiates warmth. Extend that feeling into the whole site: paint, paper, wash, bleed, brush-wipe transitions, an illustrated journey through his sides. Everything painted must be drawn in code (SVG filters, canvas, masks) or come from his own images; no stock, no generated people.' },
  { key: 'play', label: 'playground', lens: 'THE VISITOR PLAYS. Things on the page are physical: they can be dragged, thrown, stacked, shaken, popped; his cut-out is a character on the page; the courses, tools and papers are objects with weight. A desk, a playground, a toy box, an arcade, whatever is right for him. Delight first, and still every fact reachable.' },
  { key: 'sport', label: 'stadium', lens: 'THE ENERGY OF SPORT. He works in sport: his lab publishes on baseball (fly-ball revolution, CPBL count situations, predicting game outcomes), marathons and ultramarathons; his course sites use running tracks and runners. Stadium, broadcast graphics, scoreboards, lanes, tickets, jersey numbers, replay wipes, crowd energy, translated into a personal site that is warm and his, not a sports brand template.' },
  { key: 'wild', label: 'wildcard', lens: 'NO LENS. Ignore every obvious direction (giant type poster, data art, painted world, playground, stadium are already taken by other designers). Find the idea nobody else would think of that fits this particular man, and commit to it completely.' },
]

function conceptPrompt(l) {
  return `You are a world-class design director competing in a pitch. Six directors each pitch one concept for the same client; a panel will fund only the best. Yours must be the one they cannot forget.

First, Read ${BRIEF} completely (it has the client, his own words, hard-won lessons that are hard constraints, the content inventory, the assets and the technical rules). Then Read /home/user/lab/CONTENT.md. Then open his photos with the Read tool so you know the man: /home/user/lab/source/img/portrait-snow.jpg, /home/user/lab/source/img/life-watercolor.jpg, /home/user/lab/cutouts/_sheet.jpg, /home/user/lab/source/img/talk-stage.jpg, and a couple of the course-*.jpg screenshots. You may also open /home/user/lab/source/index.html to see the current (timid) page you are replacing.

YOUR LENS: ${l.lens}

Design ONE complete concept for the whole site (home page as one long experience + the publications page) through that lens. Requirements:
- It must be genuinely wild and jury-stopping, not a nicer portfolio template. If a line of your concept could describe a thousand other personal sites, replace it.
- It must be unmistakably about this man: built from his true facts, his photos and cut-outs, his own words. Never invent a fact.
- It must obey every hard constraint in the brief (nothing funereal, the rounded typeface for everything, not academic, no textbook-statistics UI, relative static files, works on phones, real fallbacks).
- It must be buildable by ONE excellent front-end engineer in plain HTML/CSS/JS with locally vendored libraries. Be honest about the hardest part.
- Be concrete everywhere: name colours as hex, say what moves and what triggers it, say which photo goes where. Vague mood words are worth nothing to the panel.

Do not write any files. Return only the structured concept.`
}

const VERDICT_SCHEMA = {
  type: 'object',
  properties: {
    scores: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          concept: { type: 'string', description: 'Concept name exactly as given' },
          score: { type: 'number', description: '1-10 through your lens' },
          reasoning: { type: 'string' },
          fatal_flaws: { type: 'array', items: { type: 'string' } },
          ideas_worth_stealing: { type: 'array', items: { type: 'string' }, description: 'Specific moments from this concept that any winning build should graft in' },
        },
        required: ['concept', 'score', 'reasoning', 'fatal_flaws', 'ideas_worth_stealing'],
      },
    },
    ranking: { type: 'array', items: { type: 'string' }, description: 'Concept names best to worst' },
    advice_to_builders: { type: 'string', description: 'What the builders must get right whichever concept wins' },
  },
  required: ['scores', 'ranking', 'advice_to_builders'],
}

const JUDGES = [
  { key: 'client', lens: `You ARE the client, 林彥光, reading these pitches. Use everything the brief records about what he said and did: he found black/white + kai + arch frame + vertical text inauspicious; he called three serif faces stiff and chose the rounded bold face; he does not want it academic; he removed the z-score curve; he asked for parallax, transitions, more interaction, more design sense; he picked the smiling snow photo; he supplied a watercolour of himself and his child; he now asks for the craziest, most refined, most personal site ever. Score how much he would love each concept and feel "this is me", and flag anything he would call inauspicious, stiff, academic, childish-in-a-bad-way or not him.` },
  { key: 'jury', lens: `You are a design-award jury chair (think Awwwards Site of the Year, FWA). Score originality, the strength and coherence of the single idea, craft potential, whether there is one moment people will screen-record and share, and whether the system holds across every section instead of being a great hero with ordinary sections under it. Punish anything that is a known template wearing a costume.` },
  { key: 'eng', lens: `You are a principal creative technologist who has shipped award sites. Score how likely ONE excellent engineer can build this concept to a truly finished standard in plain HTML/CSS/JS with vendored libraries, in one working session, and have it run at 60fps on a mid laptop and well on a phone, with honest reduced-motion and JS-off fallbacks and all content reachable. A concept that will ship as a half-broken tech demo scores low; a concept whose wildness is achievable scores high. Name the specific technical traps.` },
]

phase('Concept')
const concepts = (await parallel(LENSES.map(l => () =>
  agent(conceptPrompt(l), { label: `concept:${l.label}`, phase: 'Concept', schema: CONCEPT_SCHEMA })
    .then(c => c ? Object.assign({ lens: l.label }, c) : null)
))).filter(Boolean)
log(`${concepts.length} of ${LENSES.length} concepts returned: ${concepts.map(c => c.name).join(' | ')}`)

phase('Judge')
const pack = JSON.stringify(concepts, null, 1)
const verdicts = (await parallel(JUDGES.map(j => () =>
  agent(`You are judging a pitch for a personal website. First Read ${BRIEF} completely and open /home/user/lab/source/img/portrait-snow.jpg and /home/user/lab/source/img/life-watercolor.jpg with the Read tool.

YOUR LENS: ${j.lens}

Here are the ${concepts.length} concepts as JSON:

${pack}

Score every concept 1-10 through your lens only, with reasoning, fatal flaws (things that break a hard constraint in the brief or would sink it), and the specific ideas worth grafting into whichever concept wins. Be harsh and specific; a 9 or 10 must be earned. Then rank them and give advice to the builders. Do not write files.`, { label: `judge:${j.key}`, phase: 'Judge', schema: VERDICT_SCHEMA })
    .then(v => v ? Object.assign({ judge: j.key }, v) : null)
))).filter(Boolean)

const totals = concepts.map(c => {
  const per = verdicts.map(v => {
    const s = v.scores.find(x => x.concept === c.name) || v.scores.find(x => x.concept && c.name && (x.concept.includes(c.name) || c.name.includes(x.concept)))
    return { judge: v.judge, score: s ? s.score : null, flaws: s ? s.fatal_flaws : [] }
  })
  const got = per.filter(p => typeof p.score === 'number')
  return { name: c.name, lens: c.lens, mean: got.length ? got.reduce((a, p) => a + p.score, 0) / got.length : 0, per }
}).sort((a, b) => b.mean - a.mean)

return { totals, concepts, verdicts }
