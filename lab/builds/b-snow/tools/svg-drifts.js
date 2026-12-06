// Fallback snow strips as SVG (used before/without the baked WebGL plates). Tile seamlessly in x.
const fs = require('fs');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function edge(W, n, base, amp) { // periodic lumpy y(x)
  const ks = Array.from({ length: n }, (_, i) => ({ k: i + 1, a: amp * (0.4 + rnd()) / (i * 0.7 + 1), p: rnd() * 6.283 }));
  return x => base + ks.reduce((s, c) => s + c.a * Math.sin(c.k * x / W * 6.283 + c.p), 0);
}
function strip(name, W, H, topBase, botBase, amp, flatBottom) {
  const top = edge(W, 7, topBase, amp), bot = flatBottom ? () => H + 2 : edge(W, 6, botBase, amp * 0.8);
  const pts = (f, dy = 0, rev = false) => { const a = []; for (let x = 0; x <= W; x += 12) a.push([x, f(x) + dy]); return rev ? a.reverse() : a; };
  const d = (a, b) => 'M' + a.map(p => p[0] + ' ' + p[1].toFixed(1)).join('L') + 'L' + b.map(p => p[0] + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  const thick = x => bot(x) - top(x);
  const body = d(pts(top), pts(bot, 0, true));
  const shade = d(pts(x => top(x) + thick(x) * 0.58), pts(bot, 0, true));       // periwinkle lee side (lower)
  const rim = d(pts(top), pts(x => top(x) + Math.min(7, thick(x) * 0.22), 0, true)); // peach rim on the lit edge
  const cast = d(pts(bot, 0), pts(x => bot(x) + 7, 0, true));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="none">` +
    (flatBottom ? '' : `<path d="${cast}" fill="#8A4B12" opacity=".16"/>`) +
    `<path d="${body}" fill="#FFF8EC"/><path d="${shade}" fill="#B9C6F2" opacity=".42"/><path d="${rim}" fill="#FFD9B0" opacity=".9"/></svg>`;
  fs.writeFileSync(__dirname + '/../site/img/' + name, svg); console.log(name, svg.length);
}
strip('snow-seam.svg', 1200, 150, 34, 112, 16, false);
strip('snow-ridge.svg', 1200, 60, 14, 44, 7, false);
strip('snow-bank.svg', 1200, 130, 36, 0, 18, true);
