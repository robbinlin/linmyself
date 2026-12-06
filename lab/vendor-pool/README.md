# vendor-pool — libraries already downloaded for you

Copy only what you use into your build's `vendor/` folder. Sizes are gzipped.

| file | gz | how to load |
|---|---|---|
| gsap.min.js | 28 KB | `<script src="vendor/gsap.min.js"></script>` (global `gsap`) |
| ScrollTrigger.min.js | 18 KB | classic script, then `gsap.registerPlugin(ScrollTrigger)` |
| SplitText.min.js | 4 KB | classic script (GSAP 3.15: all plugins are free to use) |
| Flip, Draggable, InertiaPlugin, MotionPathPlugin, DrawSVGPlugin, MorphSVGPlugin, CustomEase, Observer, ScrollSmoother, ScrambleTextPlugin, Physics2DPlugin `.min.js` | 1–14 KB each | classic scripts |
| lenis.min.js + lenis.css | 6 KB | classic script (global `Lenis`) |
| matter.min.js | 26 KB | classic script (global `Matter`), 2D rigid-body physics |
| ogl.esm.min.js | 39 KB | ES module: `import { Renderer, Program, Mesh, Triangle, ... } from './vendor/ogl.esm.min.js'` — small WebGL library, good for full-screen shaders and simple scenes |
| three.esm.min.js | 190 KB (more than half the JS budget) | ES module: `import * as THREE from './vendor/three.esm.min.js'` — only if you truly need a 3D scene graph; it eats most of the JS budget |

Versions: gsap 3.15.1, lenis 1.3.30, matter-js 0.20.0, ogl (latest), three 0.187.0.
Need something else? `cd /home/user/lab/_npm && npm i <pkg>` then copy/bundle it yourself (esbuild is installed there: `npx esbuild <entry> --bundle --format=esm --minify --outfile=...`).
