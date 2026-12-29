// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"amber-fort-elephants":()=>{
/* amber-fort-elephants: the honey-coloured hill fort above its lake, painted elephants climbing the ramp to the gate, hand-built.
 * Painted once: the warm morning sky, the dry hills with the long wall snaking over their crests, the
 * fort's palace tiers with jharokha windows and domed chhatris, the walled ramp, the lake with its
 * geometric island garden, the fort mirrored. Each frame walks the elephants up the ramp, rows a boat
 * across the lake, flutters the flags and wheels the kites overhead. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, flag, dome, windows, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, WALL = 3, FORT = 4, RAMP = 5, SHORE = 6, LAKE = 7, GARDEN = 8;
const WL = 82;

const base = new Canvas();
base.sky([[0, "#6aa4dc"], [0.6, "#c8dcec"], [1, "#fff0d4"]], SKY, 0, 60);
// the dry Aravalli hills, the old wall riding their crests with its towers
const far = base.ridge({ base: 0.3, amp: 0.1, f: 3, seed: 8, top: "#e0d4b0", bot: "#c8bc94", depth: 20, m: HILL });
for (let x = 0; x < W; x++) { const y = Math.floor(far[x]); base.rect(x, y - 2, x + 1, y + 1, "#e0cc98", WALL); if (x % 4 === 0) base.put(x, y - 3, "#e0cc98", WALL); }
for (const x of [14, 46, 170]) { const y = Math.floor(far[x]); base.rect(x - 2, y - 6, x + 3, y + 1, "#d8c088", WALL); }
const near = base.ridge({ base: 0.5, amp: 0.1, f: 2.4, seed: 3, top: "#d0c494", bot: "#b0a478", depth: 40, m: HILL });
for (let x = 0; x < W; x++) { const y = Math.floor(near[x]); if (x < 40 || x > 158) { base.rect(x, y - 2, x + 1, y + 1, "#d8c088", WALL); if (x % 4 === 0) base.put(x, y - 3, "#d8c088", WALL); } }
// the fort: tiers of palace climbing the hill, parapets catching the light, rows of windows
for (const [x0, x1, y0, y1, c] of [[46, 152, 54, 78, "#e8c890"], [56, 142, 43, 56, "#f0d49c"], [68, 130, 33, 45, "#f4dcac"], [82, 116, 25, 35, "#f8e4bc"]]) {
  base.rect(x0, y0, x1, y1, (x, y) => mix(hex(c), hex("#b48c5e"), clamp(((y - y0) / (y1 - y0)) * 0.45 + (x - x0) / (x1 - x0) * 0.25)), FORT);
  base.rect(x0, y0, x1, y0 + 1, "#fff4dc", FORT);
  windows(base, x0 + 3, y0 + 4, x1 - 3, y1 - 3, { lit: "#6a4a32", dark: "#8a6a48", gx: 5, gy: 5, on: 0.75, seed: x0, w: 2, h: 2 });
}
for (const x of [46, 152]) base.rect(x - 4, 50, x + 4, 78, (xx, y) => mix(hex("#f0d49c"), hex("#a8845a"), clamp((xx - x + 4) / 8 * 0.5 + (y - 50) / 60)), FORT);
// domed chhatris on the roofs: pillared pavilions with white domes
for (const [cx, by, r] of [[90, 25, 4], [99, 23, 5], [108, 25, 4], [68, 33, 3], [130, 33, 3], [56, 43, 3], [142, 43, 3], [46, 50, 4], [152, 50, 4]]) {
  base.rect(cx - r + 1, by, cx + r, by + 3, "#e8cc98", FORT);
  for (let x = cx - r + 2; x < cx + r - 1; x += 2) base.rect(x, by + 1, x + 1, by + 3, "#7a5a3a", FORT);
  dome(base, cx, by, r, { c: "#fffaf0", shade: "#d0b088", finial: "#c89a40", m: FORT });
}
// the walled ramp zigzagging up from the shore to the gate
const PATH = [[2, 80], [44, 74], [22, 68], [50, 62]];
for (let i = 0; i < PATH.length - 1; i++) {
  base.line(PATH[i][0], PATH[i][1] + 2, PATH[i + 1][0], PATH[i + 1][1] + 2, "#a8885a", 2, RAMP);
  base.line(PATH[i][0], PATH[i][1], PATH[i + 1][0], PATH[i + 1][1], "#ead2a0", 2, RAMP);
}
base.rect(50, 58, 56, 64, "#6a4a32", RAMP);
// the shore, then the lake mirroring the fort
base.rect(0, 78, W, WL, (x, y) => mix(hex("#c8b080"), hex("#a08a60"), (y - 78) / 4), SHORE);
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1), hex("#a8c4c4"), clamp(0.3 + (y - WL) / 80)), LAKE);
// the island garden: a walled terrace with star-shaped beds
base.rect(118, 90, 178, 100, "#e0c890", GARDEN); base.rect(118, 99, 178, 101, "#a8885a", GARDEN);
for (let k = 0; k < 5; k++) { const cx = 124 + k * 12; base.poly([[cx, 91], [cx + 4, 95], [cx, 99], [cx - 4, 95]], "#6a9a4a", GARDEN); base.put(cx, 95, "#f2c84a", GARDEN); }

balance(base, 0.35);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#c8b0b0", "#8a7470", "#f08a64", "#f2c84a", "#f4f0e8", "#e85a4a", "#2a2620"] });

const meta = {
  slug: "amber-fort-elephants",
  name: "Amber Fort Elephants",
  category: "india",
  note: "Painted elephants climb the walled ramp to a honey-coloured hill fort as a boat rows across the lake below, the old wall snaking over the hills and kites wheeling overhead.",
  tags: ["amber-fort", "jaipur", "rajasthan", "fort", "elephants", "india", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a point along the ramp, and which way it is heading
function along(p) {
  const seg = [];
  let total = 0;
  for (let i = 0; i < PATH.length - 1; i++) { const d = Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); seg.push(d); total += d; }
  let s = p * total;
  for (let i = 0; i < seg.length; i++) {
    if (s <= seg[i]) { const u = s / seg[i], a = PATH[i], b = PATH[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.sign(b[0] - a[0])]; }
    s -= seg[i];
  }
  return [PATH[3][0], PATH[3][1], 1];
}

// an elephant side-on: grey body, trunk, a red saddle cloth, a yellow howdah, the mahout on its neck
function elephant(f, x, y, dir, step) {
  const sk = "#a8908c";
  f.ellipse(x, y - 4, 4, 2.6, sk);
  f.ellipse(x + dir * 4, y - 5, 2, 2, sk);
  for (let k = 0; k < 4; k++) f.put(x + dir * (5 + (k > 2 ? 1 : 0)), y - 4 + k, sk);
  for (const [lx, ph] of [[-3, 0], [-1, 1], [2, 0], [3, 1]]) f.rect(x + lx, y - 2, x + lx + 1, y + ((step + ph) % 2 ? 0 : 1), sk);
  f.rect(x - 3, y - 7, x + 3, y - 4, "#e85a4a"); f.rect(x - 3, y - 4, x + 3, y - 3, "#f2c84a");
  f.rect(x - 2, y - 10, x + 2, y - 7, "#f2c84a"); f.rect(x - 2, y - 11, x + 2, y - 10, "#f08a64");
  f.put(x + dir * 3, y - 8, "#f4f0e8"); f.put(x + dir * 3, y - 9, "#f08a64");
  f.put(x + dir * 5, y - 5, "#f4f0e8");
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // three elephants plodding up the ramp, one behind the other (40 s)
    for (let i = 0; i < 3; i++) {
      const p = ((t / 40 + i * 0.13) % 1);
      const [x, y, dir] = along(p);
      elephant(f, Math.round(x), Math.round(y), dir, Math.floor(t * 2 + i));
    }
    // a boat rowing across the lake, its wake spreading behind (26 s)
    const bx = lerp(-12, W + 12, (t % 26) / 26), by = 94, ow = Math.sin(t * 3) > 0 ? 1 : 0;
    for (let k = 1; k < 14; k++) { f.add(bx - k * 1.6, by + k * 0.3, "#f4f0e8", (1 - k / 14) * 0.45, LAKE); f.add(bx - k * 1.6, by - k * 0.3 + 1, "#f4f0e8", (1 - k / 14) * 0.3, LAKE); }
    f.rect(bx - 5, by - 1, bx + 5, by + 1, "#6a4a32"); f.put(bx, by - 2, "#f4f0e8"); f.put(bx, by - 3, "#e85a4a");
    f.line(bx - 3, by - 2 + ow, bx + 3, by - ow, "#2a2620", 1);
    // flags on the high pavilions
    flag(f, t, 99, 13, 6, 3, "#f08a64", { pole: "#6a4a32", c2: "#f2c84a" });
    flag(f, t + 1.3, 46, 40, 5, 3, "#f08a64", { pole: "#6a4a32", c2: "#f2c84a" });
    // kites wheeling over the fort on a thermal
    for (let i = 0; i < 3; i++) {
      const a = t * 0.5 + i * 2.1, x = 100 + Math.cos(a) * (22 + i * 8), y = 12 + Math.sin(a) * 4 + i * 2, up = Math.sin(t * 2 + i) > 0.6;
      f.put(x, y, "#2a2620"); f.put(x - 1, y - (up ? 1 : 0), "#2a2620"); f.put(x + 1, y - (up ? 1 : 0), "#2a2620"); f.put(x - 2, y, "#2a2620"); f.put(x + 2, y, "#2a2620");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"andaman-teal-beach":()=>{
/* andaman-teal-beach: a white island beach on teal water at sunset, tall forest at its edge and an elephant swimming in the shallows, hand-built.
 * Painted once: the warm sunset sky, the sea grading from deep teal to clear turquoise over the sand,
 * the curve of white beach, and the tall forest along it, trunks pale against the shadow. Each frame
 * rolls the surf in, swims the elephant across with its trunk up, puts a boat on the horizon, walks
 * two people along the waterline and flies birds home. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, puffs, surf, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SEA = 2, SAND = 3, FOREST = 4;
const HOR = 44;

const base = new Canvas();
base.sky([[0, "#88b0dc"], [0.5, "#c8c0d0"], [0.85, "#ffc8a0"], [1, "#ffe0b0"]], SKY, 0, HOR + 1);
base.glow(118, 40, 4, 30, "#fff4d0", 0.6, SKY);
// the sea: deep teal far out, turquoise and clear over the sand
const shore = (x) => 78 + Math.sin(x / 40 + 0.6) * 6 + x * 0.08;
base.rect(0, HOR, W, H, (x, y) => { const d = clamp((y - HOR) / (shore(x) - HOR)); return mix(mix(hex("#3a8a98"), hex("#58c0c0"), d), hex("#a8ecdc"), clamp((d - 0.75) * 4)); }, SEA);
// the white sand, curving away
for (let x = 0; x < W; x++) for (let y = Math.floor(shore(x)); y < H; y++) base.put(x, y, mix(hex("#fff8ec"), hex("#e0d0b8"), clamp((y - shore(x)) / 30 + fbm(x / 6, y / 3, 2, 3) * 0.2)), SAND);
// the tall forest along the left of the beach: a high canopy of rounded crowns stepping down to the sand, pale trunks in a thin band of shade
const CANOPY = (x) => 10 + x * 0.3 + fbm(x / 6, 2, 3, 7) * 8 - Math.abs(Math.sin(x / 7.5)) * 5 + Math.max(0, x - 50) * 1.5;
for (let x = 0; x < 84; x++) {
  const top = CANOPY(x), bot = Math.min(shore(x) - 1, 68 + x * 0.3), mid = Math.max(top + 6, bot - 9);
  if (top > bot - 2) continue;
  for (let y = Math.floor(top); y < bot; y++) {
    const n = noise2(x / 2.5, y / 2.5, 4);
    base.put(x, y, y < mid ? mix(hex("#9ac86a"), hex("#4a7a44"), clamp((y - top) / 24 + n * 0.45)) : mix(hex("#5a7a52"), hex("#48684a"), n), FOREST);
  }
}
for (const [x, lean] of [[6, 0.1], [17, -0.05], [31, 0.12], [44, 0.04]]) {
  const y1 = Math.min(shore(x) - 1, 68 + x * 0.3), y0 = y1 - 12;
  for (let y = Math.floor(y0); y < y1; y++) base.put(x + (y - y0) * lean, y, "#e8e0d0", FOREST);
}
balance(base);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f4fcfa", "#8a7a7a", "#6a5a5a", "#f08a5a", "#f2c84a", "#2a2420", "#c8d8e0"] });

const meta = {
  slug: "andaman-teal-beach",
  name: "Andaman Teal Beach",
  category: "india",
  note: "An elephant swims through clear teal shallows off a white island beach at sunset, the tall forest standing at the sand's edge and the surf rolling in.",
  tags: ["andaman", "havelock", "beach", "island", "elephant", "teal-water", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.55, 0.12, 5, "#fff4ec", 0.6, "#f0c8b8"], [0.9, 0.2, 4, "#fff4ec", 0.5, "#f0c8b8"]], SKY);
    surf(f, t, 66, 92, { foam: "#ffffff", n: 3, period: 5.5, only: SEA, wob: 2 });
    // the elephant swimming: head and the ridge of the back above water, trunk raised like a snorkel (40 s)
    const ex = lerp(W + 14, 60, (t % 40) / 40), ey = 62 + Math.sin(t * 1.2) * 0.6;
    for (let k = 1; k < 18; k++) f.add(ex + k * 1.5, ey + 1 + (k % 2), "#f4fcfa", (1 - k / 18) * 0.6, SEA);
    f.ellipse(ex + 4, ey, 5, 1.6, "#8a7a7a"); f.ellipse(ex - 2, ey - 1, 3, 2.4, "#8a7a7a");
    f.rect(ex - 3, ey - 2, ex - 1, ey - 1, "#6a5a5a");
    f.line(ex - 5, ey - 1, ex - 6, ey - 6 + Math.sin(t * 0.8) * 0.6, "#8a7a7a", 1);
    for (let k = -4; k < 10; k++) f.add(ex + k, ey + 1, "#ffffff", 0.7, SEA);
    // a boat far out on the horizon
    const bx = across(t, 2.2, 0.3);
    f.rect(bx - 3, HOR + 2, bx + 3, HOR + 3, "#2a2420"); f.rect(bx - 1, HOR, bx + 1, HOR + 2, "#f4f0e8");
    // two people strolling along the waterline
    for (let i = 0; i < 2; i++) { const x = lerp(170, 90, ((t / 34) + i * 0.04) % 1), y = Math.round(shore(x) + 5 + i); person(f, x + i * 3, y, { body: i ? "#f08a5a" : "#f2c84a", head: "#6a5a5a", step: Math.floor(t * 3 + i) }); }
    birds(f, t, { n: 5, y: 16, period: 16, c: "#2a2420", only: SKY });
    return enc(f);
  };
}

function across(t, speed, phase) { const span = W + 40; return ((phase * span + t * speed) % span) - 20; }

return {meta,create:makeArtwork};
},
"chai-stall-dawn":()=>{
/* chai-stall-dawn: a roadside chai stall at dawn, the vendor pouring tea from a height, hand-built.
 * A static scene (dawn sky, hazy town and banyan tree, poles and wires, the dusty
 * road, the stall with its blue tarp, shelves and counter) is painted once; each
 * frame adds the stove flame, steam rising from the kettle, the vendor's pour,
 * customers sipping and a scooter passing on the road. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#6a78a8", "#8a88b0", "#b494b0", "#d8a0a0", "#ecb094", "#f4c094", 10],
  ["#5a5a80", "#6e6a8c", "#847a98", "#9a8aa0", 5],
  ["#a88874", "#c09c84", "#d4b090", 4],
  ["#2a1a14", "#5a3a24", "#8a6440", "#b08458", "#c89a68", 6],
  ["#3a6aa8", "#4a8ac4", "#6aa4d4", 3],
  ["#0e0a10", "#1a141c", "#2a222c", 3],
  ["#c8501c", "#e87a28", "#ffb04a", 3],
  ["#fff0c8", "#fffaf0", 2],
  ["#6a6a72", "#92929a", "#b8b8c0", 3],
  ["#9a5a2a", "#c08048", 2],
  ["#c8c0b8", "#a83a30", "#3a7a5a", "#d8a030", 4],
  ["#d8ccd4", 1],
]);

const meta = {
  slug: "chai-stall-dawn", name: "Roadside Chai Dawn", category: "india",
  note: "At first light a chai vendor pours tea from a height while steam rises from the kettle, customers sip and a scooter putters past.",
  tags: ["chai", "tea", "dawn", "street", "india", "halftone", "cozy", "morning"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const GR = 72, CT = 76; // ground line, counter top
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  // 1. dawn sky with a hazy low sun
  for (let y = 0; y < GR; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#6a78a8"], [0.3, "#8a88b0"], [0.55, "#b494b0"], [0.75, "#d8a0a0"], [1, "#f4c094"]], y / 62);
    const d = Math.hypot(x - 44, (y - 50) * 1.1);
    c = mix(c, hex("#f4c094"), clamp(1 - d / 34) * 0.6);
    if (d < 7) c = mix(hex("#f4c094"), hex("#ecb094"), d / 7 * 0.4);
    put(x, y, c);
  }
  // 2. hazy town: rooftops, water tanks, a small temple, a banyan tree
  const R = rng(4);
  for (let x = 0; x < W;) {
    const w = 8 + Math.floor(R() * 12), top = 50 + Math.floor(R() * 10);
    rect(x, top, x + w, GR, hex(R() > 0.5 ? "#9a8aa0" : "#847a98"));
    if (R() > 0.6) rect(x + 2, top - 3, x + 5, top, hex("#847a98"));
    x += w;
  }
  for (let y = 36; y < 52; y++) { const w = (y - 36) * 0.45; rect(84 - w, y, 85 + w, y + 1, hex("#847a98")); } put(84, 35, hex("#847a98")); put(85, 34, hex("#c8501c"));
  for (let y = 22; y < GR; y++) for (let x = 0; x < 50; x++) {
    const d = Math.hypot((x - 18) / 1.4, y - 36), n = fbm(x / 5, y / 5, 3, 3);
    if (d < 16 + n * 6 - (y > 44 ? 40 : 0)) put(x, y, mix(hex("#5a5a80"), hex("#6e6a8c"), n));
  }
  for (let y = 40; y < GR; y++) rect(16 - (y > 64 ? 2 : 0), y, 21 + (y > 64 ? 2 : 0), y + 1, hex("#5a5a80"));
  for (const px of [62, 140]) rect(px, 18, px + 1, GR, hex("#5a5a80"));
  for (let x = 0; x < W; x++) { const sag = (u) => 4 * u * (1 - u); const u = ((x - 62) / 78 + 2) % 1; put(x, 20 + Math.round(sag(u) * 4), hex("#6e6a8c")); put(x, 23 + Math.round(sag(u) * 5), hex("#6e6a8c")); }
  // 3. the dusty road and the packed earth in front
  for (let y = GR; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - GR) / (H - GR);
    const c = y < 86 ? mix(hex("#c09c84"), hex("#a88874"), (y - GR) / 14) : mix(hex("#a88874"), hex("#8a6440"), v);
    put(x, y, mix(c, hex("#d4b090"), noise2(x / 7, y / 2, 6) * 0.3));
  }
  // 4. the stall: posts, blue tarp, back shelves, counter with a painted sign
  const tarp = [[94, 30], [192, 20], [192, 31], [98, 40]];
  for (let y = 18; y < 42; y++) for (let x = 92; x < W; x++) if (inPoly(x + 0.5, y + 0.5, tarp)) put(x, y, mix(hex("#6aa4d4"), hex("#3a6aa8"), clamp((y - 20) / 20 + noise2(x / 6, y, 2) * 0.3)));
  for (let x = 98; x < W; x += 3) put(x, Math.round(40 - (x - 98) * 0.106) + 1, hex("#3a6aa8"));
  rect(104, 32, 107, 100, hex("#5a3a24")); rect(184, 24, 187, 100, hex("#5a3a24"));
  for (let y = 38; y < CT; y++) for (let x = 107; x < 184; x++) put(x, y, mix(hex("#8a6440"), hex("#b08458"), clamp(1 - Math.hypot(x - 130, y - 70) / 50) + noise2(x / 2, y / 8, 4) * 0.2));
  for (const sy of [48, 60]) {
    rect(107, sy, 184, sy + 1, hex("#8a6440"));
    for (let x = 110; x < 182; x += 6) { const kind = Math.floor(R() * 4); const c = ["#d8a030", "#a83a30", "#3a7a5a", "#92929a"][kind]; rect(x, sy - 6, x + 4, sy, hex(c)); rect(x, sy - 7, x + 4, sy - 6, hex("#b8b8c0")); }
  }
  // biscuit packets hanging in strips from the tarp edge
  for (const hx of [112, 120, 172]) for (let k = 0; k < 4; k++) rect(hx, 40 + k * 3, hx + 3, 42 + k * 3, hex(k % 2 ? "#d8a030" : "#a83a30"));
  const VX = 150;
  // the vendor, behind the counter
  const vend = figure(put, VX, 92, 34, hex("#c8c0b8"));
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9.6) put(VX + dx, vend.head[1] + dy, hex(dy < -1 ? "#2a1a14" : "#c08048"));
  rect(VX - 3, vend.head[1] - 4, VX + 4, vend.head[1] - 2, hex("#c8501c")); // head cloth
  // counter
  rect(100, CT, 190, 101, hex("#8a6440"));
  rect(100, CT, 190, CT + 2, hex("#c89a68"));
  for (let x = 102; x < 190; x += 11) rect(x, CT + 2, x + 1, 101, hex("#5a3a24"));
  rect(112, 80, 154, 97, hex("#d8a030")); sign(put, 118, 83, "CHAI", hex("#2a1a14"), 2);
  rect(158, 80, 186, 97, hex("#3a7a5a")); sign(put, 161, 83, "TEA", hex("#d8a030"), 2);
  // stove and kettle on the counter, glasses in a tray
  rect(121, CT - 5, 135, CT, hex("#1a141c"));
  for (let y = 0; y < 8; y++) { const w = 6 - Math.abs(y - 4) * 0.5; rect(128 - w, CT - 14 + y, 128 + w, CT - 13 + y, hex(y < 2 ? "#b8b8c0" : y < 5 ? "#92929a" : "#6a6a72")); }
  for (let k = 0; k < 4; k++) put(135 + k, CT - 11 - k, hex("#92929a"));
  rect(126, CT - 16, 131, CT - 14, hex("#6a6a72"));
  for (let k = 0; k < 5; k++) { rect(164 + k * 3, CT - 4, 166 + k * 3, CT, hex("#b8b8c0")); rect(164 + k * 3, CT - 2, 166 + k * 3, CT, hex("#9a5a2a")); }
  // the bench on the left
  rect(26, 88, 60, 90, hex("#5a3a24")); rect(28, 90, 30, 98, hex("#2a1a14")); rect(56, 90, 58, 98, hex("#2a1a14"));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#1a141c"), INK2 = hex("#2a222c");
  const customers = [
    { x: 42, y: 88, h: 22, col: "#a83a30", sit: true, ph: 0.3 },
    { x: 70, y: 99, h: 32, col: "#c8c0b8", ph: 2.1 },
    { x: 86, y: 98, h: 30, col: "#3a7a5a", ph: 4.0 },
  ];
  return (t) => {
    out.set(base);
    // stove flame, the one bright point
    for (let yy = -6; yy <= 6; yy++) for (let xx = -9; xx <= 9; xx++) { const d = Math.hypot(xx, yy * 1.4); if (d < 9) add(128 + xx, CT - 5 + yy, hex("#e87a28"), (1 - d / 9) * 0.4); }
    for (let x = 123; x < 134; x++) { const h = 1 + Math.round(Math.sin(x * 1.7 + t * 9) * 0.5 + 0.5); for (let k = 0; k < h; k++) put(x, CT - 6 - k + 1, hex(k ? "#e87a28" : "#ffb04a")); }
    put(128, CT - 6, hex("#fffaf0")); put(127, CT - 6, hex("#fff0c8")); put(129, CT - 6, hex("#fff0c8"));
    // steam rising off the kettle, drifting and fading
    for (let i = 0; i < 26; i++) {
      const a = ((t * 0.45 + i / 26) % 1), y = CT - 17 - a * 30, x = 128 + Math.sin(a * 5 + t * 0.8 + i) * (1 + a * 5) + a * 6;
      const r = 1.6 + a * 3;
      for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { const d = Math.hypot(xx, yy); if (d < r) add(x + xx, y + yy, hex("#d8ccd4"), Math.min(1, (1 - d / r) * 1.6 * (1 - a * 0.75))); }
    }
    // the pour: the kettle hand rises high, a long stream of tea, then lowers
    const p = (t % 3.2) / 3.2, lift = p < 0.25 ? p / 0.25 : p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    const [sx, sy] = vend.shoulder, cupX = 158, cupY = CT - 6, potY = Math.round(lerp(CT - 10, CT - 34, lift)), potX = 160;
    for (let s = 0; s <= 12; s++) { put(lerp(sx + 2, potX - 2, s / 12), lerp(sy + 1, potY + 2, s / 12), hex("#2a1a14")); put(lerp(sx + 1, cupX - 1, s / 12), lerp(sy + 2, cupY + 2, s / 12), hex("#2a1a14")); }
    rect(potX - 3, potY - 1, potX + 3, potY + 4, hex("#92929a")); rect(potX - 3, potY - 1, potX + 3, potY, hex("#b8b8c0")); put(potX + 3, potY + 3, hex("#92929a"));
    rect(cupX - 1, cupY, cupX + 2, cupY + 4, hex("#b8b8c0")); rect(cupX - 1, cupY + 2, cupX + 2, cupY + 4, hex("#9a5a2a"));
    if (p > 0.22 && p < 0.74) for (let y = potY + 4; y < cupY; y++) { const u = (y - potY) / (cupY - potY); put(potX + 3 + Math.round(1 - u * 3.5), y, hex(y % 3 === Math.floor(t * 20) % 3 ? "#c08048" : "#9a5a2a")); }
    // a scooter puttering along the road with its rider
    const span = W + 70, x = ((t * 12 + 40) % span) - 35, y = 84;
    for (const wx of [x, x + 15]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) put(wx + dx, y + dy, INK);
    rect(x + 1, y - 4, x + 16, y - 1, hex("#2a4a7a")); rect(x + 10, y - 7, x + 17, y - 3, hex("#2a4a7a")); rect(x + 15, y - 13, x + 17, y - 4, INK2); rect(x + 13, y - 14, x + 19, y - 13, INK2);
    put(x + 18, y - 10, hex("#ffb04a"));
    figure(put, x + 7, y - 4, 16, INK, 0); rect(x + 6, y - 6, x + 13, y - 4, INK); rect(x + 8, y - 13, x + 15, y - 12, INK);
    for (let k = 0; k < 6; k++) add(x - 3 - k * 1.5, y + 1 - (k % 2), hex("#d4b090"), 0.4 * (1 - k / 6));
    // customers holding glasses, now and then lifting them to drink
    for (const c of customers) {
      const col = hex(c.col);
      const f = figure(put, c.x, c.y, c.h, INK, 0);
      if (!c.sit) rect(c.x - 2, f.shoulder[1], c.x + 3, f.hip[1] + 1, col); else { rect(c.x - 2, f.shoulder[1], c.x + 3, c.y - 6, col); rect(c.x - 2, c.y - 6, c.x + 6, c.y - 4, INK); rect(c.x + 5, c.y - 4, c.x + 7, c.y + 4, INK); }
      const sip = clamp(Math.sin(t * 0.8 + c.ph) * 3 - 2, 0, 1);
      const hx = c.x + 4, hy = Math.round(lerp(f.hip[1] - 2, f.head[1] + 1, sip));
      for (let s = 0; s <= 6; s++) put(lerp(c.x + 2, hx, s / 6), lerp(f.shoulder[1] + 1, hy, s / 6), INK);
      rect(hx, hy - 2, hx + 2, hy + 1, hex("#b8b8c0")); put(hx, hy, hex("#9a5a2a")); put(hx + 1, hy, hex("#9a5a2a"));
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"charminar-night-bazaar":()=>{
/* charminar-night-bazaar: the four-minaret gateway lit up at night over the crowded bangle bazaar, hand-built.
 * Painted once: the night sky, the square monument with its four great arches and four tall minarets,
 * lit warm from below, and the old bazaar shopfronts either side with their glowing awnings. Each frame
 * moves the crowd through the street, flickers the stall lights, passes autorickshaws and circles pigeons. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, arch, dome, stars, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MON = 2, SHOPS = 3, STREET = 4;
const CX = 96, BASE = 84;

const base = new Canvas();
base.sky([[0, "#121838"], [0.6, "#22285a"], [1, "#4a3a6a"]], SKY, 0, BASE);
stars(base, { n: 40, y1: 30, only: SKY, seed: 6 });
// the monument: lit from below, warm cream fading up into the night
const lit = (x, y, x0, x1) => mix(mix(hex("#fff0d4"), hex("#c8a890"), clamp((x - x0) / (x1 - x0) * 0.6)), hex("#5a4a6a"), clamp((BASE - y) / 120));
base.rect(CX - 32, 36, CX + 33, BASE, (x, y) => lit(x, y, CX - 32, CX + 33), MON);
arch(base, CX - 13, 46, 26, 38, "#3a2a3a", MON);
base.rect(CX - 32, 30, CX + 33, 36, (x, y) => lit(x, y, CX - 32, CX + 33), MON);
for (let x = CX - 30; x < CX + 31; x += 4) arch(base, x, 31, 2, 4, "#6a4a5a", MON); // the arcaded gallery
dome(base, CX, 30, 8, { c: "#f4e4cc", shade: "#8a7a8a", finial: "#e8c860", m: MON });
// the four minarets: tall, ringed with balconies, onion caps
for (const x of [CX - 34, CX + 31]) {
  base.rect(x, 4, x + 4, BASE, (xx, y) => lit(xx, y, x, x + 4), MON);
  for (const y of [20, 34, 50]) base.rect(x - 2, y, x + 6, y + 2, "#e8d8c0", MON);
  dome(base, x + 2, 4, 3, { c: "#f4e4cc", shade: "#8a7a8a", finial: "#e8c860", onion: true, m: MON });
}
// the bazaar shopfronts on both sides, warm windows and coloured awnings
const R = rng(9), AWN = ["#e84a6a", "#3a8ae8", "#f2c84a", "#3ac86a", "#e87a3a"];
for (const [x0, x1] of [[0, CX - 38], [CX + 37, W]]) {
  for (let x = x0; x < x1; ) {
    const w = 10 + Math.floor(R() * 8), h = 28 + Math.floor(R() * 12);
    base.rect(x, BASE - h, x + w, BASE, (xx) => mix(hex("#8a7080"), hex("#4a3a50"), clamp((xx - x) / w)), SHOPS);
    for (let y = BASE - h + 3; y < BASE - 14; y += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) base.rect(xx, y, xx + 2, y + 3, R() < 0.6 ? "#ffd890" : "#3a2a3a", SHOPS);
    base.rect(x, BASE - 12, x + w, BASE, "#ffe0a0", SHOPS); // the lit shop
    base.poly([[x - 1, BASE - 13], [x + w + 1, BASE - 13], [x + w + 3, BASE - 9], [x - 3, BASE - 9]], AWN[Math.floor(R() * AWN.length)], SHOPS);
    x += w + 1;
  }
}
base.rect(0, BASE, W, H, (x, y) => mix(hex("#6a5a6a"), hex("#2a222e"), clamp((y - BASE) / 24)), STREET);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 46, extras: ["#ffd890", "#ffffff", "#e84a6a", "#3a8ae8", "#f2c84a", "#3ac86a", "#1e1820", "#e8c8a8"] });

const meta = {
  slug: "charminar-night-bazaar",
  name: "Charminar Night Bazaar",
  category: "india",
  note: "The four-minaret gateway glows at night over the crowded bangle bazaar as shoppers flow through the street, stall lights flicker and autorickshaws weave past.",
  tags: ["hyderabad", "charminar", "bazaar", "night", "monument", "market", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the crowd: shoppers in bright clothes flowing both ways
    const CROWD = ["#e84a6a", "#3a8ae8", "#f2c84a", "#ffffff", "#3ac86a", "#e87a3a"];
    for (let i = 0; i < 18; i++) {
      const dir = i % 2 ? 1 : -1, u = across(t, 2 + (i % 4) * 0.6, i / 18), x = dir > 0 ? u : W - u, y = 92 + (i % 5) * 3;
      person(f, x, y, { body: CROWD[i % CROWD.length], head: "#8a5a3a", step: Math.floor(t * 4 + i) });
    }
    // two autorickshaws weaving through: yellow and green
    for (const [ph, y, dir] of [[0.2, 104, 1], [0.7, 100, -1]]) {
      const u = across(t, 6, ph), x = dir > 0 ? u : W - u;
      f.rect(x, y - 6, x + 9, y - 1, "#3ac86a"); f.rect(x, y - 7, x + 9, y - 6, "#f2c84a");
      f.rect(x + (dir > 0 ? 7 : 1), y - 5, x + (dir > 0 ? 9 : 3), y - 3, "#ffd890");
      f.put(x + 1, y, "#1e1820"); f.put(x + 8, y, "#1e1820");
    }
    // pigeons circling the minarets
    for (let i = 0; i < 6; i++) { const a = t * 0.7 + i, x = CX + Math.cos(a) * 44, y = 16 + Math.sin(a) * 6; f.put(x, y, "#e8c8a8"); }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"desert-fort-camels":()=>{
/* desert-fort-camels: a camel train passing below a sandstone hill fort in the desert at sunset, hand-built.
 * A static scene (sunset sky, the low sun, the rocky hill, the fort's curtain walls,
 * round bastions, palace and domed pavilions, the town at its foot and the dunes) is
 * painted once; each frame adds drifting haze, birds, the camel train walking the
 * dune with its riders and long shadows, and blowing sand. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#4a3a6a", "#8a4a6a", "#d0644a", "#f08a40", "#f8b060", 10],
  ["#ffd080", "#fff0c8", "#fffaf0", 3],
  ["#f0b468", "#e8a860", "#d08a48", "#b07038", 4],
  ["#8a5040", "#6a3a38", "#4e2c34", 3],
  ["#7a4a3a", "#5a3632", "#3e2630", 3],
  ["#e8a060", "#d08850", "#b06a40", "#8a5038", 4],
  ["#1a1018", "#2a1a20", 2],
  ["#c83a2a", "#e0c8a8", 2],
  ["#6a7aa8", "#8a8ab0", 2],
]);

const meta = {
  slug: "desert-fort-camels", name: "Thar Fort Caravan", category: "india",
  note: "A camel train plods across the dunes below a golden sandstone hill fort with round bastions and domed pavilions as the desert sun sets.",
  tags: ["rajasthan", "fort", "camels", "desert", "sunset", "india", "halftone", "landmark"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SUN = [34, 58], SR = 7;
const crest = (x) => 91 + 2.5 * Math.sin(x / 26) + 1.2 * Math.sin(x / 9 + 1);
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  const sky = new Uint8Array(W * H);
  // 1. sunset sky and the low sun
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#4a3a6a"], [0.3, "#8a4a6a"], [0.6, "#d0644a"], [0.82, "#f08a40"], [1, "#f8b060"]], y / 72);
    c = mix(c, hex("#f8b060"), clamp(1 - Math.hypot(x - SUN[0], (y - SUN[1]) * 1.4) / 40) * 0.55);
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SR) c = hex(d < SR - 1.5 ? "#fff0c8" : "#ffd080");
    put(x, y, c); sky[y * W + x] = 1;
  }
  put(SUN[0], SUN[1] - 1, hex("#fffaf0")); put(SUN[0] + 1, SUN[1] - 1, hex("#fffaf0"));
  // far flat ridge on the horizon
  for (let x = 0; x < W; x++) for (let y = Math.floor(78 + 2 * fbm(x / 20, 1, 3, 2)); y < H; y++) { put(x, y, mix(hex("#d0644a"), hex("#b07038"), (y - 78) / 10)); sky[y * W + x] = 0; }
  // 2. the rocky hill the fort stands on, lit from the left
  const hillTop = (x) => x < 64 ? 99 : x < 98 ? lerp(84, 58, (x - 64) / 34) + 2 * Math.sin(x / 3) * 0.5 : 58 + 1.5 * Math.sin(x / 7);
  for (let x = 60; x < W; x++) for (let y = Math.floor(hillTop(x)); y < H; y++) {
    const n = fbm(x / 6, y / 4, 3, 7), strata = Math.sin(y * 0.9 + n * 4) > 0.6;
    const lit = clamp(1 - (y - hillTop(x)) / 30) * (x < 100 ? 1 : 0.75) + 0.15;
    put(x, y, mix(hex(strata ? "#3e2630" : "#5a3632"), hex("#b07038"), lit * 0.65 * (0.6 + n * 0.6)));
    sky[y * W + x] = 0;
  }
  // 3. the curtain wall with crenellations and round bastions
  const WT = 46;
  for (let x = 96; x < W; x++) {
    const top = WT + Math.round(Math.sin(x / 13) * 1.2);
    for (let y = top; y < hillTop(x) + 1; y++) put(x, y, mix(hex("#f0b468"), hex("#d08a48"), (y - top) / 14 + noise2(x / 2, y / 2, 3) * 0.2));
    if (x % 4 < 2) put(x, top - 1, hex("#d08a48"));
  }
  // the zig-zag outer wall climbing up to the gate
  for (let x = 66; x < 98; x++) { const y0 = Math.round(hillTop(x)) - 6; for (let y = y0; y < y0 + 6; y++) put(x, y, mix(hex("#e8a860"), hex("#b07038"), (y - y0) / 6)); if (x % 4 < 2) put(x, y0 - 1, hex("#e8a860")); }
  const bastion = (cx, top, r, h) => {
    for (let y = top; y < top + h; y++) for (let x = cx - r; x <= cx + r; x++) {
      const u = (x - cx) / r, light = clamp(0.85 - u * 0.7 - (y - top) / (h * 2.2));
      put(x, y, light > 0.6 ? hex("#f0b468") : mix(hex("#6a3a38"), hex("#e8a860"), light));
    }
    for (let x = cx - r; x <= cx + r; x += 2) put(x, top - 1, hex("#e8a860"));
    put(cx - 2, top + 3, hex("#2a1a20")); put(cx + 1, top + 3, hex("#2a1a20"));
  };
  for (const [cx, r] of [[100, 5], [124, 6], [150, 6], [176, 5]]) bastion(cx, WT - 3, r, Math.round(hillTop(cx) - WT + 5));
  bastion(80, 70, 4, 10);
  // 4. the palace inside: stepped blocks, rows of windows, domed pavilions
  const blocks = [[108, 132, 32], [128, 160, 24], [156, 178, 34], [168, 192, 38]];
  for (const [x0, x1, top] of blocks) {
    for (let y = top; y < WT; y++) for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0); put(x, y, mix(hex("#f0b468"), hex("#b07038"), clamp(u * 0.7 + noise2(x / 3, y / 3, 5) * 0.2))); sky[y * W + x] = 0; }
    rect(x0 - 1, top, x1 + 1, top + 1, hex("#8a5040"));
    for (let y = top + 3; y < WT - 2; y += 5) for (let x = x0 + 2; x < x1 - 2; x += 4) { rect(x, y, x + 2, y + 3, hex("#4e2c34")); put(x, y, hex("#6a3a38")); }
    rect(x0, top + 9, x1, top + 10, hex("#d08a48")); // balcony line
  }
  const dome = (cx, by, r) => {
    for (let y = -r; y <= 0; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) put(cx + x, by + y, x < 0 ? hex("#f0b468") : hex("#b07038"));
    put(cx, by - r - 1, hex("#d08a48")); put(cx, by - r - 2, hex("#d08a48"));
    for (const px of [cx - r, cx + r]) rect(px, by, px + 1, by + 4, hex("#8a5040"));
    rect(cx - r - 1, by, cx + r + 2, by + 1, hex("#d08a48"));
  };
  dome(120, 29, 4); dome(144, 21, 5); dome(166, 31, 3); dome(182, 35, 4); dome(112, 29, 2);
  // 5. the blue-and-sand town at the foot of the hill
  const R = rng(12);
  for (let x = 92; x < W;) { const w = 4 + Math.floor(R() * 6), h = 4 + Math.floor(R() * 5), b = 82; const c = R() < 0.4 ? "#6a7aa8" : R() < 0.5 ? "#8a8ab0" : "#d08a48"; rect(x, b - h, x + w, b + 2, hex(c)); if (R() < 0.6) put(x + 1, b - h + 2, hex("#2a1a20")); x += w + (R() < 0.3 ? 1 : 0); }
  // 6. the dunes in front, rippled, the crest catching the light
  for (let x = 0; x < W; x++) for (let y = Math.floor(crest(x)); y < H; y++) {
    const d = y - crest(x), rip = Math.sin(x * 0.5 + y * 1.6 + noise2(x / 9, y / 5, 4) * 4) > 0.55;
    const lit = 0.45 + clamp(1 - d / 16) * 0.45;
    put(x, y, mix(hex(rip ? "#b06a40" : "#d08850"), hex("#e8a060"), lit));
    sky[y * W + x] = 0;
  }
  for (let x = 0; x < W; x++) for (let y = 98; y < H; y++) if (y > 98 + 4 * Math.sin(x / 30 + 2)) put(x, y, mix(hex("#d08850"), hex("#8a5038"), noise2(x / 5, y / 2, 9) * 0.6));
  // scrub bushes
  for (const [bx, by] of [[14, 102], [70, 100], [182, 104]]) for (let k = 0; k < 9; k++) put(bx + Math.round(Math.cos(k) * (k % 4)), by - (k % 3), hex("#3e2630"));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#1a1018"), SH = hex("#8a5038");
  const camel = (x, y, t, ph, rider) => {
    const step = t * 4 + ph, P = (dx, dy, c = INK) => put(x + dx, y + dy, c);
    // legs: four long legs swinging in pairs
    for (const [lx, o] of [[-6, 0], [-4, Math.PI], [5, Math.PI], [7, 0]]) {
      const sw = Math.sin(step + o) * 2;
      for (let k = 0; k < 9; k++) P(Math.round(lx + sw * (k / 9) * (k > 4 ? 1 : 0.4)), -k);
    }
    // body and hump
    for (let dx = -8; dx <= 8; dx++) { const hump = Math.max(0, 4 - Math.abs(dx + 1) * 0.6); for (let dy = 0; dy < 5 + hump; dy++) P(dx, -9 - dy); }
    // neck curving forward and up to the head, bobbing as it walks
    const bob = Math.round(Math.sin(step * 2) * 0.6);
    for (let k = 0; k < 7; k++) { P(9 + Math.round(k * 0.8), -11 - Math.round(k * 0.9) + bob); P(9 + Math.round(k * 0.8), -12 - Math.round(k * 0.9) + bob); }
    for (let dx = 0; dx < 5; dx++) { P(14 + dx, -18 + bob); P(14 + dx, -19 + bob); }
    P(-9, -12); P(-10, -11); P(-10, -10); // tail
    if (rider) { // rider on the hump, red or white turban
      for (let dy = 0; dy < 6; dy++) { P(-1, -18 - dy); P(0, -18 - dy); }
      P(1, -20); P(2, -19); P(-2, -15); P(-2, -14);
      for (let dx = -1; dx <= 1; dx++) P(dx, -24, hex(rider)); P(0, -25, hex(rider));
    }
    // long shadow thrown to the right across the sand
    for (let k = 0; k < 26; k++) for (let w = -2; w <= 2; w++) add(x + k + 2, y + 1 + Math.round(k * 0.12) + (w > 0 ? 1 : 0), SH, 0.35 * (1 - k / 26));
  };
  return (t) => {
    out.set(base);
    // thin haze bands drifting across the low sky
    for (let y = 48; y < 70; y++) for (let x = 0; x < W; x++) { if (!sky[y * W + x]) continue; const n = fbm(x / 30 - t * 0.08, y / 2.5, 3, 4); if (n > 0.55) add(x, y, hex("#d0644a"), (n - 0.55) * 1.6); }
    // birds flying home past the fort
    for (let i = 0; i < 5; i++) {
      const bx = ((t * 6 + i * 7) % (W + 40)) - 20, by = 18 + i * 2 + Math.sin(t * 0.7 + i) * 2, up = Math.sin(t * 9 + i * 1.7) > 0;
      put(bx, by, INK); put(bx - 1, by - (up ? 1 : 0), INK); put(bx + 1, by - (up ? 1 : 0), INK);
    }
    // the caravan walking along the dune crest
    const span = W + 130;
    for (let i = 0; i < 5; i++) {
      const x = ((t * 4 + i * 26) % span) - 60, y = Math.round(crest(x)) + 1;
      camel(Math.round(x), y, t, i * 1.3, i === 4 ? null : i % 2 ? "#e0c8a8" : "#c83a2a");
      if (i > 0) { const px = Math.round(x + 18), py = Math.round(crest(x + 18)) - 18; for (let k = 0; k < 8; k++) put(px + k, py + Math.round(Math.sin(k / 7 * Math.PI) * 2), INK); } // lead rope
    }
    // sand blowing off the crest
    for (let i = 0; i < 40; i++) { const a = ((t * 0.6 + i / 40) % 1), x = ((i * 47) % W) + a * 30, y = crest(x) - 1 - a * 3; add(x, y, hex("#e8a060"), 0.5 * (1 - a)); }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"dhol-baraat-drummer":()=>{
/* dhol-baraat-drummer: a wedding procession at night, a dhol player drums and dances as the groom rides a white horse past lamp bearers, dancers and falling petals. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract, TAU }=lib_kit;

const SKY = gradient(["#05040f", "#0e0a26", "#1e1440", "#38204e", "#5a2a4a"], 8);    // 0..7
const BLD = gradient(["#0c0814", "#1a1224", "#281a30"], 3);                          // 8..10
const ROAD = gradient(["#1a1410", "#2e241a", "#463626", "#5e4a34"], 6);              // 11..16
const NAMED = {
  win: "#ffb84a", winD: "#c87a2a", bulbR: "#ff3a5a", bulbY: "#ffd84a", bulbG: "#4aff8a", bulbB: "#4aa8ff",
  horse: "#f4f0e8", horseD: "#bcb4a8", saddle: "#d01a3a", gold: "#ffcc3a", goldD: "#b8862a",
  skin: "#c07a46", skinD: "#6a3a1e", turban: "#ff7a1a", turbanL: "#ffb04a", kurta: "#ffe04a", kurtaD: "#c8a020",
  dholBody: "#b0281a", dholD: "#6a1410", rope: "#ffe8a0", headC: "#f0e0c0", headD: "#b8a88a", stick: "#f0c070",
  sher: "#f2e6c8", sherD: "#c0a880", dA: "#ff3a9a", dB: "#3ad0c0", dC: "#a04aff", dD: "#ff8a1a", pant: "#e8e0d0",
  flame: "#fff0a0", petalO: "#ff9a1a", petalP: "#ff5a9a", petalR: "#ff3030", wave: "#ffe0a0",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[17 + i]));

const meta = {
  slug: "dhol-baraat-drummer",
  name: "Baraat Dhol Night",
  category: "india",
  note: "A wedding procession at night: a dhol player drums and dances while the groom rides a white horse past lamp bearers, dancers and falling petals.",
  tags: ["dhol", "wedding", "baraat", "india", "music", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette([...SKY, ...BLD, ...ROAD, ...Object.values(NAMED)]),
};

const GROUND = 26;
const BEAT = 0.32;
const BULBS = ["bulbR", "bulbY", "bulbG", "bulbB"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(8);
  // a strip of buildings 240 cells long that scrolls past
  const W = 240, bl = [];
  for (let x = 0; x < W;) { const w = 12 + Math.floor(r() * 12); bl.push({ x, w, top: 5 + Math.floor(r() * 7), c: Math.floor(r() * 3), seed: r() * 100 }); x += w; }
  const tops = new Int16Array(W), shade = new Int8Array(W), seeds = new Float32Array(W), starts = new Int16Array(W);
  for (const b of bl) for (let i = 0; i < b.w && b.x + i < W; i++) { tops[b.x + i] = b.top; shade[b.x + i] = b.c; seeds[b.x + i] = b.seed; starts[b.x + i] = b.x; }
  const petals = Array.from({ length: 46 }, () => ({ x: r() * cols, sp: 2 + r() * 3, ph: r(), c: Math.floor(r() * 3), sw: r() * 6 }));
  const dancers = [{ x: 44, c: "dA", ph: 0 }, { x: 52, c: "dB", ph: 1.7 }, { x: 60, c: "dC", ph: 3.1 }];
  const bearers = [{ x: 6, ph: 0.4 }, { x: 37, ph: 2.2 }];

  function figure(x, top, body, arms, ph, t) {
    x = Math.round(x);
    const bob = Math.sin(t * 9 + ph) > 0 ? 0 : 1, y = top + bob;
    g.text(x, y, "▄▄", K.skinD);
    g.text(x, y + 1, "██", K.skin);
    g.fill(x - 1, y + 2, 4, 4, "█", K[body]);
    g.fill(x - 1, y + 6, 4, 1, "▀", K[body]);
    const step = Math.sin(t * 9 + ph) > 0;
    g.line(x, y + 7, x - (step ? 1 : 0), GROUND + 2, "█", K.pant);
    g.line(x + 1, y + 7, x + 1 + (step ? 0 : 1), GROUND + 2, "█", K.pant);
    if (arms) {
      const wv = Math.round(Math.sin(t * 6 + ph) * 1.5);
      g.line(x - 1, y + 2, x - 3 + wv, y - 2, "█", K.skin);
      g.line(x + 2, y + 2, x + 4 + wv, y - 2, "█", K.skin);
    }
  }

  return (t) => {
    g.clear();
    // sky
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.04 + t * 0.02, y * 0.15, 2, 3);
      const v = clamp(y / 22 + (n - 0.5) * 0.35);
      g.set(x, y, n > 0.6 ? "▓" : "█", KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    // a firework every few seconds
    const fp = 3.4, fn = Math.floor(t / fp), fa = t - fn * fp;
    const fx = 30 + fract(Math.sin(fn * 7.3) * 99) * 50, fy = 5 + fract(Math.sin(fn * 3.1) * 77) * 3;
    const fcol = K[BULBS[fn % 4]];
    if (fa < 0.6) g.set(fx, GROUND - (GROUND - fy) * (fa / 0.6), "│", K.gold);
    else if (fa < 2.4) {
      const e = fa - 0.6;
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * TAU, d = 8 * (1 - Math.exp(-e * 2.5));
        g.set(fx + Math.cos(a) * d * 1.8, fy + Math.sin(a) * d * 0.8 + e * e * 1.2, e < 1.1 ? "●" : "•", e < 1.2 ? fcol : K.goldD);
      }
    }
    // buildings with lit windows and bulb strings, scrolling left
    const off = t * 3;
    for (let x = 0; x < cols; x++) {
      const wx = (((Math.floor(x + off)) % W) + W) % W;
      const top = tops[wx], lx = wx - starts[wx];
      for (let y = top; y < GROUND; y++) {
        const ly = y - top;
        const win = lx % 5 >= 1 && lx % 5 <= 2 && ly % 4 >= 2 && ly % 4 <= 3 && ly > 1;
        const lit = win && fract(Math.sin((wx * 13 + ly * 7 + seeds[wx]) * 1.3) * 999) > 0.74;
        g.set(x, y, lit ? "█" : win ? "▓" : "█", lit ? (ly % 8 < 4 ? K.win : K.winD) : KEYS[8 + shade[wx]]);
      }
      // bulb strings sagging from roof to roof
      const u = (wx % 12) / 12;
      const by = top + Math.round(1 + Math.sin(u * Math.PI) * 2);
      g.set(x, by, wx % 2 ? "●" : "▪", K[BULBS[(wx >> 1) % 4]]);
    }
    // road
    for (let y = GROUND; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm((x + t * 6) * 0.1, y * 0.4, 2, 4);
      const v = clamp(0.25 + (y - GROUND) / 14 + (n - 0.5) * 0.4);
      g.set(x, y, n > 0.6 ? "▓" : "█", KEYS[11 + Math.min(5, Math.floor(v * 6))]);
    }
    // lamp bearers with lamp frames on their heads
    for (const b of bearers) {
      const bob = Math.sin(t * 5 + b.ph) > 0 ? 0 : 1;
      figure(b.x, GROUND - 9, "sherD", false, b.ph, t);
      const y = GROUND - 12 + bob;
      g.text(b.x - 3, y, "▄▀▄▀▄▀▄▀", K.gold);
      g.text(b.x - 3, y + 1, "▀▀▀▀▀▀▀▀", K.goldD);
      for (let k = 0; k < 4; k++) g.set(b.x - 3 + k * 2, y - 1, "●", K.flame);
      g.set(b.x - 1, y + 2, "█", K.goldD); g.set(b.x + 2, y + 2, "█", K.goldD);
    }
    // the groom on a white horse, walking in place
    const hx = 14, hy = GROUND - 9;
    const gait = t * 5;
    for (let k = 0; k < 4; k++) {
      const lx = hx + [1, 4, 13, 16][k], sw = Math.round(Math.sin(gait + (k % 2) * Math.PI + (k > 1 ? 1.6 : 0)) * 1.2);
      g.line(lx, hy + 5, lx + sw, GROUND + 3, "█", k % 2 ? K.horseD : K.horse);
    }
    g.fill(hx, hy + 1, 19, 4, "█", K.horse);
    g.text(hx + 1, hy, "▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄", K.horse);
    g.text(hx, hy + 5, "▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀", K.horseD);
    for (let k = 0; k < 6; k++) g.text(hx + 17 + Math.floor(k / 2), hy - k, "███", K.horse);
    g.text(hx + 20, hy - 6, "████▄", K.horse); g.text(hx + 21, hy - 7, "▄", K.horse);
    g.text(hx + 23, hy - 5, "██▀", K.horse);
    g.text(hx + 18, hy - 3, "▓▓▓", K.saddle); g.text(hx + 19, hy - 2, "▀▀▀", K.gold);
    g.set(hx - 1, hy + 1, "█", K.horseD); g.set(hx - 2, hy + 2, "▓", K.horseD); g.set(hx - 2, hy + 3, "▓", K.horseD);
    g.fill(hx + 5, hy + 1, 9, 3, "▓", K.saddle);
    g.hline(hx + 5, hx + 13, hy + 4, "▀", K.gold);
    // groom: cream sherwani, gold turban with a hanging sehra of flower strings
    const gx = hx + 8;
    g.fill(gx, hy - 6, 4, 6, "█", K.sher); g.set(gx + 3, hy - 6, "▓", K.sherD);
    g.text(gx, hy - 9, "▄██▄", K.gold);
    g.text(gx, hy - 8, "████", K.skin);
    g.text(gx, hy - 7, "▌▐▌▐", K.petalO);
    g.line(gx + 3, hy - 4, gx + 6, hy - 2, "█", K.sherD);

    // dancers with arms up
    for (const d of dancers) figure(d.x, GROUND - 9, d.c, true, d.ph, t);
    // the dhol player, bouncing on the beat
    const beat = Math.floor(t / BEAT), bs = t - beat * BEAT;
    const dx = 80, bounce = bs < 0.12 ? 1 : 0, dy = GROUND - 15 + bounce;
    g.text(dx - 1, dy - 1, "▄██▄", K.turbanL);
    g.text(dx - 2, dy, "██████", K.turban);
    g.set(dx + 4, dy - 1, "▄", K.turbanL); g.set(dx + 5, dy - 2, "▄", K.turban);
    g.text(dx - 1, dy + 1, "████", K.skin); g.set(dx - 1, dy + 1, "▐", K.skinD);
    g.text(dx - 1, dy + 2, "▀██▀", K.skinD);
    g.fill(dx - 3, dy + 3, 8, 11, "█", K.kurta);
    for (let y = dy + 3; y < dy + 14; y++) g.set(dx + 4, y, "▓", K.kurtaD);
    const knee = bounce;
    g.line(dx - 2, dy + 14, dx - 3 - knee, GROUND + 6, "█", K.pant);
    g.line(dx - 1, dy + 14, dx - 2 - knee, GROUND + 6, "█", K.pant);
    g.line(dx + 2, dy + 14, dx + 3 + knee, GROUND + 6, "█", K.pant);
    g.line(dx + 3, dy + 14, dx + 4 + knee, GROUND + 6, "█", K.pant);
    // the dhol slung across the belly
    const D0 = dx - 9, D1 = dx + 9, DY = dy + 7;
    for (let x = D0 + 1; x < D1; x++) for (let y = DY - 3; y <= DY + 3; y++) {
      const v = (y - DY) / 3.4;
      const ropeOn = ((x - D0) + (y - DY) * (Math.floor((x - D0) / 3) % 2 ? 1 : -1) + 30) % 3 === 0;
      g.set(x, y, ropeOn ? "▓" : "█", ropeOn ? K.rope : Math.abs(v) > 0.7 ? K.dholD : K.dholBody);
    }
    for (const [ex, hit] of [[D0, 0], [D1, 1]]) {
      for (let y = DY - 3; y <= DY + 3; y++) g.set(ex, y, "█", Math.abs(y - DY) === 3 ? K.headD : K.headC);
      g.set(ex + (hit ? 1 : -1), DY - 4, "▄", K.headD);
    }
    // strokes: heavy stick on the right every beat, thin stick on the left off the beat
    const rHit = bs < 0.1, lHit = Math.abs(bs - BEAT / 2) < 0.06 && beat % 2 === 0;
    const rs = rHit ? [D1 + 1, DY - 1] : [D1 + 4, DY - 6];
    g.line(dx + 4, dy + 5, rs[0] + 1, rs[1], "█", K.skin);
    g.line(rs[0], rs[1], rs[0] - 1, rs[1] - 4, "█", K.stick);
    g.set(rs[0] - 1, rs[1] - 4, "▀", K.stick);
    const ls = lHit ? [D0 - 1, DY] : [D0 - 3, DY - 5];
    g.line(dx - 3, dy + 5, ls[0] - 1, ls[1] + 1, "█", K.skin);
    g.line(ls[0] - 1, ls[1], ls[0] + 1, ls[1] - 5, "│", K.stick);
    // sound waves off each head
    for (const [ex, sgn, age] of [[D1, 1, bs], [D0, -1, beat % 2 === 0 ? bs - BEAT / 2 : -1]]) {
      if (age < 0 || age > 0.28) continue;
      const rr = 2 + age * 18;
      for (let y = -3; y <= 3; y++) g.set(ex + sgn * Math.round(rr - Math.abs(y) * 0.5), DY + y, sgn > 0 ? ")" : "(", K.wave);
    }
    // marigold and rose petals thrown over everyone
    for (const p of petals) {
      const y = fract(t / (rows / p.sp) + p.ph) * rows;
      const x = p.x + Math.sin(t * 1.3 + p.sw) * 2 - t * 1.5;
      const xx = ((x % cols) + cols) % cols;
      g.set(xx, y, (Math.floor(t * 4 + p.sw) % 2) ? "▪" : "■", K[["petalO", "petalP", "petalR"][p.c]]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dosa-tawa-spread":()=>{
/* dosa-tawa-spread: seen from above, a ladle spirals batter thin across a hot iron tawa, it crisps from cream to gold, is rolled up and slid off. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng, fract, TAU, lerp }=lib_kit;

const IRON = gradient(["#0c0c0e", "#18181c", "#26262c", "#363640", "#4a4a56"], 8);       // 0..7
const DOSA = gradient(["#f6eed8", "#f0dca4", "#e8c070", "#d89a44", "#b8702a", "#8a4a1a"], 12); // 8..19
const GRAN = gradient(["#141018", "#221c24", "#302830"], 3);                            // 20..22
const NAMED = {
  speck: "#8a7a8a", flame: "#3a7aff", flameL: "#8ad0ff", steel: "#d8dce4", steelD: "#8a909a", steelL: "#ffffff",
  chut: "#f2f0e0", chutG: "#4ac04a", samb: "#d8702a", sambD: "#9a4418", bowl: "#c0c4cc", ghee: "#ffd24a",
  steam: "#f4f4f8", steamD: "#a8a8b8", drop: "#cfe8ff", leaf: "#2a8a3a", leafD: "#1a5a24",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[23 + i]));

const meta = {
  slug: "dosa-tawa-spread",
  name: "Dosa On The Tawa",
  category: "india",
  note: "Seen from above, a ladle spirals batter thin across a hot iron tawa, the dosa crisps from cream to gold with ghee at the rim, then is rolled up and slid off.",
  tags: ["dosa", "food", "india", "cooking", "breakfast", "loader"],
  cols: 90, rows: 34, fps: 20,
  palette: palette([...IRON, ...DOSA, ...GRAN, ...Object.values(NAMED)]),
};

const CX = 45, CY = 17, TR = 31, DR = 26;
const P = 13;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const bg = [], rad = new Float32Array(N), angF = new Float32Array(N), rough = new Float32Array(N), lace = new Float32Array(N);
  const r = rng(4);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = x + y * cols;
    const dx = x - CX, dy = (y - CY) * 2;
    const rr = Math.hypot(dx, dy);
    rad[i] = rr; angF[i] = fract(Math.atan2(dy, dx) / TAU + 1);
    rough[i] = (fbm(x * 0.3, y * 0.6, 2, 3) - 0.5) * 3;
    lace[i] = fbm(x * 0.45, y * 0.9, 3, 11);
    if (rr < TR) {
      const l = clamp(0.35 - (dx + dy) / (TR * 6) + (rr > TR - 2 ? 0.25 : 0) + (fbm(x * 0.2, y * 0.4, 2, 5) - 0.5) * 0.2);
      bg.push([rr > TR - 1.2 ? "▓" : "█", KEYS[Math.min(7, Math.floor(l * 8))]]);
    } else {
      const n = r();
      bg.push(n > 0.93 ? ["▪", K.speck] : [n > 0.5 ? "▓" : "█", KEYS[20 + Math.floor(n * 3)]]);
    }
  }
  const put = (x, y, ch, co) => { if (x >= 0 && y >= 0 && x < cols && y < rows) bg[x + y * cols] = [ch, co]; };
  const disc = (cx, cy, rx, fn) => {
    for (let y = Math.floor(cy - rx / 2) - 1; y <= cy + rx / 2 + 1; y++) for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 2) / rx;
      if (d <= 1) { const v = fn(d, x, y); if (v) put(x, y, v[0], v[1]); }
    }
  };
  // chutney and sambar bowls in the corners, a curry leaf sprig
  disc(84, 3, 11, (d, x, y) => (d > 0.82 ? ["█", K.bowl] : [(x * 7 + y * 3) % 5 === 0 ? "▓" : "█", (x * 7 + y * 3) % 5 === 0 ? K.chutG : K.chut]));
  disc(5, 30, 12, (d, x, y) => (d > 0.84 ? ["█", K.bowl] : [(x + y) % 4 === 0 ? "▓" : "█", (x * 3 + y) % 6 === 0 ? K.sambD : K.samb]));
  for (let k = 0; k < 5; k++) { put(80 + k * 2, 30 - k, "█", K.leaf); put(81 + k * 2, 30 - k, "▓", K.leafD); }

  const steam = Array.from({ length: 30 }, () => ({ a: r() * TAU, d: r() * 22, ph: r(), sp: 0.6 + r() * 0.5 }));

  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const n = Math.floor(t / P), lt = t - n * P;
    // flames licking out from under the rim
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * TAU;
      const h = 1 + Math.floor((0.5 + 0.5 * Math.sin(t * 11 + k * 2.3)) * 2.2);
      for (let j = 0; j < h; j++) {
        const rr = TR + 0.6 + j;
        g.set(CX + Math.cos(a) * rr, CY + (Math.sin(a) * rr) / 2, j === h - 1 ? "▓" : "█", j === 0 ? K.flame : K.flameL);
      }
    }
    // batter coverage
    let ladle = null, foldX = -999, gone = false;
    const turns = 4;
    if (lt < 0.8) ladle = [CX, CY];
    let cook = clamp((lt - 4.2) / 5);
    if (lt >= 9.5 && lt < 11) foldX = lerp(CX - DR - 1, CX + 12, (lt - 9.5) / 1.5);
    let slide = 0;
    if (lt >= 11 && lt < 12.2) { foldX = CX + 12; slide = (lt - 11) / 1.2 * 50; }
    if (lt >= 12.2) gone = true;
    const u = lt < 0.8 ? 0 : clamp((lt - 0.8) / 3.6) * turns;
    if (lt >= 0.8 && lt < 4.4) {
      const rr = 4 + (DR - 4) * (u / turns), a = u * TAU;
      ladle = [CX + Math.cos(a) * rr, CY + (Math.sin(a) * rr) / 2];
    }
    if (!gone) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols, rr = rad[i] + rough[i] * (rad[i] > 8 ? 1 : 0.3);
      if (rr > DR + 1.5) continue;
      let cov;
      if (lt < 0.8) cov = rr < 4 * (lt / 0.8) + 1;
      else {
        const f = angF[i];
        const reach = u > f ? 4 + ((DR - 4) * (u - f)) / turns + 2.5 : 4.5;
        cov = rr < Math.min(DR + 1, reach);
      }
      if (!cov || x < foldX) continue;
      // cooking: the thin rim browns first, lace holes open as it crisps
      const edge = clamp((rr - 6) / DR);
      const c = clamp(cook * (0.75 + edge * 0.6) + (lace[i] - 0.5) * 0.35 * cook);
      const lv = Math.min(11, Math.floor(c * 11.99));
      let ch = "█";
      if (c > 0.45 && lace[i] > 0.66) ch = "▒";
      else if (c > 0.3 && lace[i] > 0.58) ch = "▓";
      if (rr > DR - 0.5) { ch = "▓"; }
      g.set(x, y, ch, KEYS[8 + Math.max(0, lv)]);
    }
    // ghee drizzled round the rim
    if (lt > 5 && lt < 9.4) {
      const k0 = Math.min(36, Math.floor((lt - 5) * 30));
      for (let k = 0; k < k0; k++) {
        const a = (k / 36) * TAU;
        g.set(CX + Math.cos(a) * (DR - 1.5), CY + (Math.sin(a) * (DR - 1.5)) / 2, "●", K.ghee);
      }
    }
    // the rolled dosa at the fold, sliding off to the right
    if (foldX > -999 && !gone) {
      const fx = Math.round(foldX + slide);
      const half = Math.sqrt(Math.max(0, 1 - ((foldX - CX) / (DR + 1)) ** 2)) * (DR + 1) / 2;
      const span = Math.max(half, 7);
      for (let y = Math.round(CY - span); y <= Math.round(CY + span); y++) {
        g.set(fx - 3, y, "█", KEYS[17]);
        g.set(fx - 2, y, "█", KEYS[15]);
        g.set(fx - 1, y, "█", KEYS[13]);
        g.set(fx, y, "█", KEYS[16]);
      }
      // spatula pushing the roll
      const sx = fx - 5;
      for (let y = CY - 3; y <= CY + 3; y++) g.text(sx - 1, y, "██", y === CY - 3 ? K.steelL : K.steel);
      g.line(sx - 2, CY, sx - 22, CY + 14, "█", K.steelD);
    }
    // water sprinkled on the bare tawa sizzles
    if (lt > 12.2 || lt < 0.25) {
      const rs = rng(n * 7 + 1);
      for (let k = 0; k < 26; k++) {
        const a = rs() * TAU, d = rs() * DR, ph = fract(lt * 2 + rs());
        g.set(CX + Math.cos(a) * d, CY + (Math.sin(a) * d) / 2 - ph * 2, ph < 0.5 ? "●" : "•", ph < 0.5 ? K.drop : K.steamD);
      }
    }
    // steam rising while it cooks
    if (cook > 0.05 && foldX === -999) for (const s of steam) {
      const ph = fract(lt * s.sp * 0.5 + s.ph);
      const x = CX + Math.cos(s.a) * s.d + ph * 6, y = CY + (Math.sin(s.a) * s.d) / 2 - ph * 9;
      g.set(x, y, ph < 0.5 ? "▓" : "▒", ph < 0.5 ? K.steam : K.steamD);
    }
    // the ladle
    if (ladle) {
      const [lx, ly] = ladle;
      g.text(Math.round(lx) - 2, Math.round(ly) - 1, "▄██▄", K.steel);
      g.text(Math.round(lx) - 2, Math.round(ly), "████", K.steelD);
      g.text(Math.round(lx) - 1, Math.round(ly) - 1, "▄", K.steelL);
      g.line(lx + 2, ly - 1, cols + 2, -4, "█", K.steelD);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ellora-rock-temple":()=>{
/* ellora-rock-temple: a whole temple carved down out of a single basalt hillside, its towers standing in the pit, the cliff galleries around it, hand-built.
 * Painted once: the warm afternoon sky, the hillside of dark basalt with the cut walls of the great pit,
 * the galleries carved into the cliff with their pillars, and the temple itself standing free in the
 * pit: the pyramidal tower, the hall, the gateway, the stone pillars and the elephant beside them, all
 * one rock. Each frame walks visitors through the gateway and round the court, swings the light over
 * the cliff as the clouds pass, sends a monkey along the ledge and flies kites over the hill. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, CLIFF = 3, TEMPLE = 4, COURT = 5;
const CX = 96, FLOOR = 94;

const base = new Canvas();
base.sky([[0, "#6a9ad0"], [0.7, "#c8d8e4"], [1, "#f0e8d8"]], SKY, 0, 30);
// the hilltop scrub along the skyline
base.ridge({ base: 0.2, amp: 0.04, f: 3, seed: 3, top: "#a8a070", bot: "#8a8458", depth: 6, m: HILL });
// the cut walls of the pit: sheer basalt, layered, with galleries of pillars carved into them
base.rect(0, 26, W, FLOOR, (x, y) => mix(hex("#b8a494"), hex("#7a6a5e"), clamp((y - 26) / 70 + (Math.sin(y * 0.9) > 0.85 ? 0.12 : 0) + noise2(x / 3, y / 6, 4) * 0.2)), CLIFF);
for (const [gx0, gx1, gy] of [[4, 44, 56], [148, 188, 56], [8, 40, 74], [152, 184, 74]]) {
  base.rect(gx0, gy, gx1, gy + 12, "#3a302a", CLIFF);
  for (let x = gx0 + 2; x < gx1 - 1; x += 5) base.rect(x, gy, x + 2, gy + 12, "#a8968a", CLIFF);
  base.rect(gx0 - 1, gy - 2, gx1 + 1, gy, "#c8b4a4", CLIFF);
}
// the temple: the tower rising in stepped tiers to its capstone, lit warm on the left
const tier = (hw, y0, y1, c1, c2) => base.rect(CX - hw, y0, CX + hw + 1, y1, (x, y) => mix(hex(c1), hex(c2), clamp((x - CX + hw) / (2 * hw))), TEMPLE);
for (let k = 0; k < 7; k++) { const hw = 26 - k * 3.4, y1 = 70 - k * 6; tier(hw, y1 - 6, y1, "#e8d4bc", "#8a7466"); base.rect(CX - hw, y1 - 6, CX + hw + 1, y1 - 5, "#f4e4d0", TEMPLE); for (let x = CX - hw + 2; x < CX + hw - 1; x += 4) base.rect(x, y1 - 4, x + 2, y1 - 1, "#7a6458", TEMPLE); }
base.ellipse(CX, 22, 5, 3, "#d8c4ac", TEMPLE); base.rect(CX, 15, CX + 1, 19, "#d8c4ac", TEMPLE);
// the hall at the tower's foot, its pillared porch, and the gateway in front
tier(36, 70, FLOOR, "#dcc8b0", "#7a6658");
for (let x = CX - 32; x < CX + 33; x += 6) base.rect(x, 76, x + 2, FLOOR, "#5a4a42", TEMPLE);
base.rect(CX - 8, 80, CX + 9, FLOOR, "#3a302a", TEMPLE);
// the two stone pillars and the stone elephant beside them
for (const x of [CX - 50, CX + 50]) { base.rect(x - 1, 52, x + 2, FLOOR, (xx) => mix(hex("#d8c4ac"), hex("#8a7466"), (xx - x + 1) / 3), TEMPLE); base.rect(x - 2, 50, x + 3, 52, "#e8d4bc", TEMPLE); }
base.ellipse(CX - 64, 88, 7, 5, "#a89484", TEMPLE); base.ellipse(CX - 70, 86, 3, 3, "#a89484", TEMPLE); base.line(CX - 72, 87, CX - 73, FLOOR, "#a89484", 1, TEMPLE);
for (const lx of [-68, -60]) base.rect(CX + lx, 90, CX + lx + 2, FLOOR, "#8a7466", TEMPLE);
// the court floor
base.rect(0, FLOOR, W, H, (x, y) => mix(hex("#c8b8a4"), hex("#a8988a"), clamp((y - FLOOR) / 14 + fbm(x / 6, y / 2, 2, 3) * 0.2)), COURT);

balance(base, 0.4);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#2a2420", "#e86a4a", "#f2c84a", "#3a6aa8", "#e8c8a0", "#6a5040", "#f4f0e8"] });

const meta = {
  slug: "ellora-rock-temple",
  name: "Ellora Rock Temple",
  category: "india",
  note: "A whole temple carved down out of a single basalt hillside stands in its pit, tower, hall, pillars and stone elephant all one rock, as visitors walk the court and a monkey runs the cliff ledge.",
  tags: ["ellora", "kailasa", "rock-cut", "temple", "maharashtra", "basalt", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // a cloud's shadow passing over the cliff and the tower (24 s)
    const sx = ((t * 9) % (W + 120)) - 60;
    for (let y = 26; y < FLOOR; y++) for (let x = Math.max(0, Math.floor(sx - 40)); x < Math.min(W, sx + 40); x++) { const d = Math.abs(x - sx) / 40; f.add(x, y, "#4a3e3a", (1 - d * d) * 0.28); }
    // visitors walking in through the gateway and round the court
    for (let i = 0; i < 7; i++) {
      const p = ((t / 28) + i / 7) % 1, x = lerp(4, W - 4, p), y = FLOOR + 4 + (i % 3) * 3;
      person(f, i % 2 ? x : W - x, y, { body: ["#e86a4a", "#ffffff", "#f2c84a", "#3a6aa8"][i % 4], head: "#6a5040", step: Math.floor(t * 3 + i) });
    }
    // a monkey running along the gallery ledge, pausing, running on
    const m = (t % 16) / 16, mx = m < 0.5 ? lerp(150, 186, m * 2) : lerp(186, 150, (m - 0.5) * 2), hop = Math.abs(Math.sin(t * 6)) * (Math.floor(m * 8) % 2 ? 1 : 0);
    f.ellipse(mx, 53 - hop, 1.6, 1.2, "#6a5040"); f.put(mx + (m < 0.5 ? 2 : -2), 52 - hop, "#6a5040"); f.line(mx - (m < 0.5 ? 2 : -2), 53, mx - (m < 0.5 ? 4 : -4), 50, "#6a5040", 1);
    birds(f, t, { n: 4, y: 10, period: 17, c: "#2a2420", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"ganesh-utsav-procession":()=>{
/* ganesh-utsav-procession: a Ganesh idol rides a flower-decked cart through the evening streets, dhol players drum in front, the crowd raises its hands and petals fall. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract, TAU }=lib_kit;

const SKY = gradient(["#0a0a2a", "#1e1448", "#3e1e5a", "#7a2a62", "#c0466a", "#f07a5a"], 10); // 0..9
const BLD = gradient(["#140c1c", "#22142a", "#301c36"], 3);                               // 10..12
const ROAD = gradient(["#2a1a1a", "#3e2822", "#54382a"], 4);                              // 13..16
const NAMED = {
  skin: "#ff9a62", skinL: "#ffbe8a", skinD: "#d8683a", earIn: "#ffd8c8", ear: "#f08a70", c1: "#7a2a5a", c2: "#2a5a7a", c3: "#7a5a1a", c4: "#2a6a4a", gold: "#ffcc2a", goldL: "#fff08a", goldD: "#b8861a",
  red: "#e01a2a", redD: "#8a0a1a", green: "#1aa04a", greenD: "#0a6a2a", silk: "#ffd23a", silkD: "#e0a010", white: "#fff8ec",
  eye: "#1a0a0a", velvet: "#420418", velvetD: "#26020c", mari: "#ff8a10", mariY: "#ffc61a", lotus: "#ff6ab0", lotusD: "#d03a80",
  mouse: "#8a8a96", mouseD: "#5a5a66", wood: "#6a3a1a", woodL: "#9a5a2a", crowd: "#24162c", crowdL: "#5a3a4a",
  saffron: "#ff7a10", saffronL: "#ffa040", kurta: "#f4efe4", kurtaD: "#c8c0b0", dhol: "#b0281a", dholD: "#6a1410", head: "#f0e0c0",
  stick: "#f0c070", petalP: "#ff4a8a", petalO: "#ff9a1a", gulal: "#ff5aa0", gulalD: "#c03a7a", bulbR: "#ff3a5a", bulbG: "#4aff8a", bulbB: "#4ab0ff", win: "#ffb84a",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[17 + i]));

const meta = {
  slug: "ganesh-utsav-procession",
  name: "Ganesh Utsav Procession",
  category: "india",
  note: "A Ganesh idol rides a flower-decked cart through the evening streets as dhol players drum in front, the crowd raises its hands and petals and pink gulal drift by.",
  tags: ["ganesh", "festival", "procession", "india", "drums", "hero"],
  cols: 100, rows: 38, fps: 20,
  palette: palette([...SKY, ...BLD, ...ROAD, ...Object.values(NAMED)]),
};

const CX = 50;
const BEAT = 0.3;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  // ── the idol, painted once into its own layer ──
  const ich = new Array(N).fill(null), ico = new Array(N).fill(null);
  const P = (x, y, ch, co) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < cols && y < rows) { ich[x + y * cols] = ch; ico[x + y * cols] = co; } };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d <= 1) { const v = fn(d, nx, ny, x, y); if (v) P(x, y, v[0], v[1]); }
    }
  };
  const thick = (x0, y0, x1, y1, co, w = 2) => { for (let k = 0; k < w; k++) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1; for (let i = 0; i <= n; i++) P(x0 + ((x1 - x0) * i) / n + k, y0 + ((y1 - y0) * i) / n, "█", co); } };
  // aura arch with velvet behind
  ell(CX, 16, 19, 11, (d, nx, ny, x, y) => {
    if (y > 27) return null;
    if (d > 0.84) return [(x + y) % 2 ? "█" : "▓", (x % 3 === 0) ? K.mari : K.gold];
    if (d > 0.76) return ["█", K.goldD];
    return [(x + y) % 5 === 0 ? "▓" : "█", ny < 0 ? K.velvet : K.velvetD];
  });
  // ears
  for (const s of [-1, 1]) ell(CX + s * 10, 12.5, 5, 4.2, (d) => (d > 0.78 ? ["█", K.goldD] : d > 0.3 ? ["█", K.ear] : ["█", K.earIn]));
  // shawl and torso
  ell(CX, 20.5, 9.5, 4.8, (d, nx) => ["█", nx < -0.4 ? K.skinD : K.skin]);
  ell(CX, 22, 6.5, 2.8, (d) => ["█", d < 0.15 ? K.skinD : K.skinL]);
  thick(CX - 9, 16, CX - 7, 24, K.green); thick(CX + 7, 16, CX + 9, 24, K.greenD);
  // sacred thread
  for (let i = 0; i <= 10; i++) P(CX - 5 + i, 17 + i * 0.7, "█", K.goldL);
  // arms: upper ones raised holding a lotus and an axe, lower ones blessing and holding sweets
  thick(CX - 9, 18, CX - 14, 13, K.skin); thick(CX + 8, 18, CX + 13, 13, K.skin);
  P(CX - 15, 13, "█", K.gold); P(CX - 14, 13, "█", K.gold); P(CX + 13, 13, "█", K.gold); P(CX + 14, 13, "█", K.gold);
  ell(CX - 15, 11, 2.5, 1.5, (d, nx, ny) => ["█", ny < 0 ? K.lotus : K.lotusD]);
  P(CX - 15, 9, "▲", K.lotus); P(CX - 17, 10, "▲", K.lotusD); P(CX - 13, 10, "▲", K.lotusD);
  for (let y = 7; y <= 12; y++) P(CX + 14, y, "█", K.wood);
  P(CX + 13, 7, "▄", K.goldL); P(CX + 15, 7, "█", K.goldL); P(CX + 16, 7, "▀", K.goldL); P(CX + 15, 8, "▀", K.gold);
  thick(CX - 9, 21, CX - 12, 23, K.skin);
  ell(CX - 13, 21.5, 2, 1.8, (d) => ["█", d < 0.2 ? K.red : K.skinL]);
  thick(CX + 8, 21, CX + 11, 23, K.skin);
  for (let x = CX + 10; x <= CX + 15; x++) { P(x, 24, "▀", K.gold); P(x, 23, "█", (x % 2) ? K.goldL : K.white); }
  P(CX + 11, 22, "▲", K.white); P(CX + 13, 22, "▲", K.goldL); P(CX + 12, 21, "▲", K.white);
  // garland of marigolds
  for (let i = 0; i <= 26; i++) { const s = i / 26; P(CX - 8 + s * 16, 16.5 + Math.sin(s * Math.PI) * 7, "█", i % 3 === 0 ? K.red : i % 2 ? K.mari : K.mariY); }
  // seated legs in yellow silk
  ell(CX, 26, 14, 2.6, (d, nx, ny) => ["█", ny > 0.5 ? K.red : d > 0.7 ? K.silkD : K.silk]);
  P(CX - 12, 26, "█", K.skin); P(CX - 11, 26, "█", K.skin); P(CX + 11, 26, "█", K.skin); P(CX + 12, 26, "█", K.skin);
  // head
  ell(CX, 12, 6.6, 4, (d, nx) => ["█", d > 0.78 ? K.skinD : d < 0.3 ? K.skinL : K.skin]);
  for (let x = CX - 6; x <= CX + 6; x++) P(x, 16, x % 2 ? "█" : "▓", x % 2 ? K.gold : K.red);
  P(CX - 3, 11, "█", K.white); P(CX - 2, 11, "█", K.eye); P(CX + 2, 11, "█", K.eye); P(CX + 3, 11, "█", K.white);
  P(CX, 10, "█", K.red); P(CX, 9, "▄", K.white);
  // trunk curling to one side
  const trunk = [[CX - 1, 13, 3], [CX - 1, 14, 3], [CX - 1, 15, 3], [CX, 16, 3], [CX + 1, 17, 3], [CX + 2, 18, 3], [CX + 4, 18, 2], [CX + 5, 17, 2], [CX + 5, 16, 1]];
  trunk.forEach(([x, y, w], i) => { for (let k = 0; k < w; k++) P(x + k, y, "█", i % 2 ? K.skinD : K.skin); });
  P(CX - 3, 14, "█", K.white); P(CX + 3, 14, "▀", K.white);
  // crown
  for (let y = 5; y <= 9; y++) { const w = [1, 3, 4, 5, 6][y - 5]; for (let x = CX - w; x <= CX + w; x++) P(x, y, "█", (x + y) % 2 ? K.gold : K.goldL); }
  P(CX, 4, "▲", K.goldL); P(CX - 3, 8, "█", K.red); P(CX, 7, "█", K.green); P(CX + 3, 8, "█", K.red); P(CX, 8, "█", K.red);
  // mouse at the base
  P(CX + 16, 27, "▄", K.mouse); P(CX + 17, 27, "█", K.mouse); P(CX + 18, 27, "█", K.mouseD); P(CX + 19, 27, "▄", K.mouse);
  P(CX + 15, 26, "▄", K.mouseD); P(CX + 20, 27, "▄", K.mouseD);
  // cart: platform, marigold strands, wheels drawn per frame
  for (let x = CX - 22; x <= CX + 22; x++) {
    P(x, 28, "▀", K.goldL);
    for (let y = 29; y <= 32; y++) P(x, y, "█", y === 32 ? K.redD : K.red);
    const len = 1 + ((x * 7) % 4);
    if (x % 2 === 0) for (let k = 0; k < len; k++) P(x, 29 + k, "█", k % 2 ? K.mariY : K.mari);
  }

  // ── background buildings, scrolling ──
  const r = rng(14);
  const Wd = 220, tops = new Int16Array(Wd), sh = new Int8Array(Wd), st = new Int16Array(Wd);
  for (let x = 0; x < Wd;) { const w = 10 + Math.floor(r() * 12), top = 9 + Math.floor(r() * 8), c = Math.floor(r() * 3); for (let i = 0; i < w && x + i < Wd; i++) { tops[x + i] = top; sh[x + i] = c; st[x + i] = x; } x += w; }
  const petals = Array.from({ length: 50 }, () => ({ x: r() * cols, sp: 3 + r() * 3, ph: r(), c: r() < 0.5, sw: r() * 6 }));
  const crowd = Array.from({ length: 22 }, (_, i) => ({ x: 2 + i * 4.6 + r() * 2, h: 22 + Math.floor(r() * 3), ph: r() * 6, up: r() < 0.6, col: ["c1", "c2", "c3", "c4", "crowd"][Math.floor(r() * 5)] }));
  const drummers = [8, 23, 77, 92].map((x, i) => ({ x, ph: i * 0.7 }));

  return (t) => {
    g.clear();
    // dusk sky with drifting gulal haze
    for (let y = 0; y < 30; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.04 - t * 0.08, y * 0.15, 3, 2);
      const v = clamp(y / 26 + (n - 0.5) * 0.3);
      g.set(x, y, n > 0.62 ? "▓" : "█", KEYS[Math.min(9, Math.floor(v * 10))]);
      if (y > 12) {
        const h = fbm(x * 0.06 - t * 0.35, y * 0.2 + t * 0.05, 3, 9);
        if (h > 0.56) g.set(x, y, h > 0.64 ? "▓" : "▒", h > 0.64 ? K.gulal : K.gulalD);
      }
    }
    // buildings with lit windows and bulb strings
    const off = t * 2.2;
    for (let x = 0; x < cols; x++) {
      const wx = ((Math.floor(x + off) % Wd) + Wd) % Wd, top = tops[wx], lx = wx - st[wx];
      for (let y = top; y < 30; y++) {
        const ly = y - top, win = lx % 4 >= 1 && lx % 4 <= 2 && ly % 4 === 2 && fract(Math.sin(wx * 3.1 + ly * 1.7) * 999) > 0.55;
        g.set(x, y, "█", win ? K.win : KEYS[10 + sh[wx]]);
      }
      g.set(x, top + 1 + Math.round(Math.sin(((wx % 10) / 10) * Math.PI) * 1.5), wx % 2 ? "●" : "▪", K[["bulbR", "gold", "bulbG", "bulbB"][(wx >> 1) % 4]]);
    }
    // road
    for (let y = 30; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm((x + t * 4) * 0.12, y * 0.4, 2, 4);
      g.set(x, y, n > 0.6 ? "▓" : "█", KEYS[13 + Math.min(3, Math.floor(clamp(0.2 + (y - 30) / 10 + (n - 0.5) * 0.4) * 4))]);
    }
    // crowd behind the cart, hands raised and swaying
    for (const c of crowd) {
      const bob = Math.sin(t * 4 + c.ph) > 0 ? 0 : 1, x = Math.round(c.x), y = c.h + bob;
      g.text(x, y, "▄▄", K.crowdL); g.fill(x - 1, y + 1, 4, 30 - y, "█", K[c.col]);
      if (c.up) { const sw = Math.round(Math.sin(t * 3 + c.ph) * 1.2); g.line(x - 1, y + 1, x - 2 + sw, y - 3, "█", K.crowdL); g.line(x + 2, y + 1, x + 3 + sw, y - 3, "█", K.crowdL); }
    }
    // the idol and cart (moves gently with the cart)
    const sway = Math.sin(t * 2.2) > 0.6 ? 1 : 0;
    for (let i = 0; i < N; i++) if (ich[i] !== null) { const y = Math.floor(i / cols); g.set(i % cols, y - sway * (y < 28 ? 0 : 0), ich[i], ico[i]); }
    // wheels with turning spokes
    for (const wxc of [CX - 15, CX + 15]) {
      for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; g.set(wxc + Math.cos(a) * 4, 33 + Math.sin(a) * 2.2, "█", K.wood); }
      for (let k = 0; k < 3; k++) { const a = t * 2.5 + (k * Math.PI) / 3; g.line(wxc - Math.cos(a) * 3, 33 - Math.sin(a) * 1.6, wxc + Math.cos(a) * 3, 33 + Math.sin(a) * 1.6, "█", K.woodL); }
      g.set(wxc, 33, "●", K.gold);
    }
    // dhol players up front
    const beat = Math.floor(t / BEAT), bs = t - beat * BEAT;
    for (const d of drummers) {
      const hit = (bs + d.ph * 0.1) % BEAT < 0.09, b = hit ? 1 : 0;
      const x = d.x, y = 24 + b;
      g.text(x - 1, y, "▄██▄", K.saffronL); g.text(x - 2, y + 1, "██████", K.saffron); g.set(x + 4, y + 2, "█", K.saffron); g.set(x + 4, y + 3, "▀", K.saffron);
      g.text(x - 1, y + 2, "████", K.skinD); g.text(x - 1, y + 3, "▀██▀", K.skinD);
      g.fill(x - 3, y + 4, 8, 6, "█", K.kurta); g.vline(x + 4, y + 4, y + 9, "▓", K.kurtaD);
      g.line(x - 2, y + 10, x - 3, rows - 1, "█", K.kurtaD); g.line(x + 3, y + 10, x + 4, rows - 1, "█", K.kurtaD);
      for (let yy = y + 6; yy <= y + 10; yy++) for (let xx = x - 5; xx <= x + 6; xx++) {
        const edge = xx === x - 5 || xx === x + 6;
        g.set(xx, yy, "█", edge ? K.head : (xx + yy) % 3 === 0 ? K.gold : yy === y + 6 || yy === y + 10 ? K.dholD : K.dhol);
      }
      const sx = hit ? x + 6 : x + 8, sy = hit ? y + 7 : y + 3;
      g.line(x + 3, y + 5, sx, sy, "█", K.skinD); g.line(sx, sy, sx - 1, sy - 3, "█", K.stick);
      const lx = hit ? x - 6 : x - 8, ly = hit ? y + 8 : y + 4;
      g.line(x - 2, y + 5, lx, ly, "█", K.skinD); g.line(lx, ly, lx + 1, ly - 3, "│", K.stick);
    }
    // petals falling
    for (const p of petals) {
      const y = fract(t / (rows / p.sp) + p.ph) * rows;
      const xx = (((p.x + Math.sin(t * 1.4 + p.sw) * 2 - t) % cols) + cols) % cols;
      g.set(xx, y, (Math.floor(t * 3 + p.sw) % 2) ? "■" : "▪", p.c ? K.petalP : K.petalO);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ghat-evening-aarti":()=>{
/* ghat-evening-aarti: priests swing brass lamps in slow arcs at the evening aarti on the river ghats, hand-built.
 * A static scene (dusk sky, temple spires and ghat houses, the stone steps, umbrellas,
 * the seated crowd, the river) is painted once; each frame adds the priests' lamps
 * circling with their smoke, the lamp reflections, drifting boats and floating diyas. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#1a1c48", "#2c2a5e", "#4a3470", "#7a3e6e", "#b0505e", "#d8704e", "#e89050", 10],
  ["#0c0a14", "#16121e", "#2a2034", "#3e2e48", "#5a4058", "#7a5060", 8],
  ["#4a3238", "#6a4440", "#8a5a44", "#a8704c", "#c08858", 6],
  ["#c85a1c", "#e8802a", "#f8a440", "#ffc868", 5],
  ["#fff0c8", "#fffaf0", 2],
  ["#24245a", "#363672", "#4c4a8c", "#6a5ea4", 5],
  ["#5a3040", "#904a34", "#c06a30", 3],
  ["#a8401a", "#d8601e", 2],
  ["#5a5466", "#7e7482", 2],
]);

const meta = {
  slug: "ghat-evening-aarti", name: "Ghat Evening Aarti", category: "india",
  note: "Priests swing brass lamps in slow circles on the river steps at dusk while boats of onlookers drift and leaf lamps float downstream.",
  tags: ["varanasi", "aarti", "river", "lamps", "dusk", "india", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const WL = 76; // waterline
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  const water = new Uint8Array(W * H);
  // 1. dusk sky
  for (let y = 0; y < WL; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#2c2a5e"], [0.25, "#4a3470"], [0.45, "#4a3470"], [0.62, "#7a3e6e"], [0.8, "#b0505e"], [1, "#d8704e"]], y / 52);
    c = mix(c, hex("#e89050"), clamp(1 - Math.hypot(x - 120, (y - 50) * 1.8) / 60) * 0.35);
    put(x, y, c);
  }
  // 2. ghat houses and temple spires, a dark wall of silhouettes with a few lit windows
  const R = rng(5), roof = new Float32Array(W);
  for (let x = 0; x < W;) {
    const w = 10 + Math.floor(R() * 16), top = 26 + Math.floor(R() * 18);
    for (let xx = x; xx < x + w && xx < W; xx++) roof[xx] = top;
    x += w;
  }
  const spire = (cx, peak, hw, base) => { for (let y = peak; y < base; y++) { const f = (y - peak) / (base - peak), w = hw * Math.pow(f, 0.6); for (let x = Math.floor(cx - w); x <= cx + w; x++) if (x >= 0 && x < W) roof[x] = Math.min(roof[x], y); } };
  spire(40, 6, 11, 34); spire(28, 18, 6, 34); spire(54, 18, 6, 34); spire(152, 12, 9, 36); spire(166, 22, 5, 36);
  for (let x = 0; x < W; x++) {
    for (let y = Math.floor(roof[x]); y < 56; y++) {
      const n = noise2(x / 3, y / 3, 7) * 0.3, f = (y - roof[x]) / 34, warm = clamp((y - 36) / 20) * clamp(1 - Math.abs(x - 96) / 110);
      put(x, y, mix(mix(hex(y - roof[x] < 1 ? "#7a5060" : "#2a2034"), hex("#5a4058"), clamp(f * 0.8 + n)), hex("#8a5a44"), warm * 0.6));
    }
  }
  // finials, little domed pavilions on the roofs, flags
  for (const [cx, py] of [[40, 6], [152, 12]]) { put(cx, py - 1, hex("#a8704c")); put(cx, py - 2, hex("#a8704c")); for (let k = 0; k < 4; k++) put(cx + 1 + k, py - 3 + (k > 1 ? 1 : 0), hex("#d8601e")); }
  for (const cx of [78, 100, 124, 182]) { const by = roof[cx]; for (let y = 0; y < 5; y++) for (let x = -4; x <= 4; x++) if (x * x + (y - 4) * (y - 4) * 2.5 < 18) put(cx + x, by - 5 + y, hex("#16121e")); }
  // windows: arched slits, a few lit warm
  for (let x = 4; x < W - 4; x += 5) for (let y = 34; y < 52; y += 6) {
    if (y < roof[x] + 3 || R() < 0.35) continue;
    const lit = R() < 0.5;
    for (let j = 0; j < 3; j++) put(x, y + j, lit ? hex(j ? "#e8802a" : "#c85a1c") : hex("#0c0a14"));
  }
  // 3. the steps, lit warm toward the middle where the aarti is
  for (let y = 54; y < WL; y++) for (let x = 0; x < W; x++) {
    const band = (y - 54) % 3, glow = clamp(1 - Math.abs(x - 96) / 90) * 0.7;
    const base = band === 0 ? "#8a5a44" : band === 1 ? "#5a4058" : "#3e2e48";
    put(x, y, mix(mix(hex(base), hex("#c08858"), glow * (band === 0 ? 0.5 : 0.2)), hex("#2a2034"), noise2(x / 4, y, 3) * 0.3));
  }
  // bamboo umbrellas leaning over the steps
  for (const [cx, cy, r] of [[14, 52, 11], [34, 55, 9], [168, 53, 10], [186, 56, 8]]) {
    for (let y = -r; y <= 0; y++) for (let x = -r * 1.6; x <= r * 1.6; x++) if ((x / 1.6) ** 2 + y * y < r * r && y > -r * 0.55) put(cx + x, cy + y, hex(y > -2 ? "#30243a" : "#16121e"));
    for (let y = 0; y < 14; y++) put(cx, cy + y, hex("#16121e"));
  }
  // the seated crowd on the lower steps: a row of heads and shoulders
  for (let x = 2; x < W; x += 3) {
    if (Math.abs(x - 96) < 52) continue;
    const by = 70 + (x % 2), hh = 3 + (hash(x, 3) > 0.5 ? 1 : 0);
    rect(x - 1, by - hh, x + 2, by + 1, hex("#16121e"));
    put(x, by - hh - 1, hex("#16121e")); put(x + 1, by - hh - 1, hex("#16121e"));
  }
  // the five wooden platforms the priests stand on
  const PRIESTS = [60, 78, 96, 114, 132];
  for (const px of PRIESTS) { rect(px - 7, 65, px + 8, 68, hex("#30243a")); rect(px - 7, 65, px + 8, 66, hex("#8a5a44")); for (const lx of [px - 6, px + 6]) rect(lx, 68, lx + 1, 72, hex("#16121e")); }
  // priests: dark silhouettes with saffron dhotis catching the lamplight
  const sh = [];
  for (const px of PRIESTS) {
    const s = figure(put, px, 65, 19, hex("#0c0a14"));
    rect(px - 2, 57, px + 3, 65, hex("#a8401a")); rect(px - 2, 57, px + 3, 58, hex("#d8601e"));
    sh.push(s.shoulder);
  }
  // 4. the river
  for (let y = WL; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - WL) / (H - WL);
    put(x, y, mix(mix(hex("#6a5ea4"), hex("#2a2a66"), Math.pow(v, 0.8)), hex("#904a34"), clamp(1 - Math.abs(x - 100) / 70) * 0.3 * (1 - v)));
    water[y * W + x] = 1;
  }
  // the steps reflected, dark and broken
  for (let y = WL; y < WL + 10; y++) for (let x = 0; x < W; x++) if (noise2(x / 6, y * 1.3, 4) > 0.45) add(x, y, hex("#2a2034"), 0.55 * (1 - (y - WL) / 10));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#0c0a14"), RIM = hex("#8a5a44");
  const LR = rng(21);
  const diyas = Array.from({ length: 14 }, () => ({ y: WL + 4 + LR() * 28, ph: LR() * 400, sp: 1.4 + LR() * 1.6 }));
  const boat = (x0, y0, len, seated, t, ph) => {
    const bob = Math.round(Math.sin(t * 0.9 + ph) * 0.6);
    const y = y0 + bob;
    for (let x = 0; x < len; x++) {
      const u = x / (len - 1), rise = Math.round(Math.pow(Math.abs(u - 0.5) * 2, 3) * 3);
      for (let k = -rise; k < 4; k++) put(x0 + x, y + k, k === -rise || k === 1 ? RIM : INK);
    }
    for (let i = 0; i < seated; i++) { const sx = x0 + 6 + i * ((len - 12) / Math.max(1, seated - 1)); rect(sx - 1, y - 4, sx + 2, y, INK); put(sx, y - 5, INK); put(sx + 1, y - 5, INK); }
    // its dark reflection
    for (let x = 2; x < len - 2; x++) for (let k = 4; k < 8; k++) if ((x + k) % 3) add(x0 + x, y + k, INK, 0.45);
  };

  return (t) => {
    out.set(base);
    // lamps: every priest swings his lamp in the same slow vertical circle
    const lamps = [];
    PRIESTS.forEach((px, i) => {
      const [sx, sy] = sh[i], a = t * 1.5;
      for (let k = 7; k >= 1; k--) { // smoke trailing the lamp's path
        const b = a - k * 0.16, lx = sx + Math.sin(b) * 6, ly = sy - 3 - Math.cos(b) * 6 - k * 0.5;
        add(lx, ly, hex("#7e7482"), 0.32 * (1 - k / 8)); add(lx + 1, ly, hex("#5a5466"), 0.25 * (1 - k / 8));
      }
      const lx = sx + Math.sin(a) * 6, ly = sy - 3 - Math.cos(a) * 6;
      lamps.push([lx, ly]);
      // arm from the shoulder to the lamp's handle
      const steps = 8; for (let s = 0; s <= steps; s++) put(lerp(sx, lx, s / steps), lerp(sy, ly + 2, s / steps), INK);
      // glow
      for (let yy = -9; yy <= 9; yy++) for (let xx = -11; xx <= 11; xx++) { const d = Math.hypot(xx, yy * 1.2); if (d < 11) add(lx + xx, ly + yy, hex("#e8802a"), (1 - d / 11) * 0.33); }
      // the tiered lamp: a cone of small flames
      for (let r = 0; r < 4; r++) for (let c = -r; c <= r; c++) put(lx + c, ly - 2 + r, hex(r === 0 ? "#ffc868" : r < 3 ? "#f8a440" : "#c85a1c"));
      if (i === 2) { put(lx, ly - 2, hex("#fffaf0")); put(lx, ly - 1, hex("#fff0c8")); put(lx - 1, ly - 1, hex("#ffc868")); put(lx + 1, ly - 1, hex("#ffc868")); }
      put(lx, ly + 2, hex("#8a5a44"));
    });
    // lamp reflections: broken streaks below each lamp, ripples drifting toward us
    for (const [lx] of lamps) for (let y = WL + 1; y < H - 4; y++) {
      const k = (y - WL) / (H - WL), wob = Math.sin(y * 0.9 - t * 2.2) * 1.2 * (0.5 + k);
      if (Math.sin(y * 1.7 - t * 3) < -0.2) continue;
      add(lx + wob, y, hex("#d8601e"), 0.65 * (1 - k)); add(lx + wob + 1, y, hex("#c06a30"), 0.4 * (1 - k));
    }
    // floating leaf diyas carried downstream
    for (const d of diyas) {
      const x = ((t * d.sp + d.ph) % (W + 20)) - 10, sc = (d.y - WL) / 32;
      put(x, d.y, hex(sc > 0.6 ? "#ffc868" : "#f8a440")); if (sc > 0.5) put(x + 1, d.y, hex("#e8802a"));
      put(x - 1, d.y + 1, hex("#30243a")); put(x, d.y + 1, hex("#30243a")); put(x + 1, d.y + 1, hex("#30243a"));
      add(x, d.y + 2, hex("#c06a30"), 0.5); add(x, d.y + 3, hex("#904a34"), 0.3);
      for (let yy = -2; yy <= 2; yy++) for (let xx = -3; xx <= 3; xx++) add(x + xx, d.y + yy, hex("#904a34"), 0.12 * (1 - Math.hypot(xx, yy) / 4));
    }
    // boats of onlookers, one rowing slowly across, two moored and bobbing
    boat(((t * 2.2 + 110) % (W + 90)) - 70, 87, 44, 5, t, 0);
    boat(4, 98, 54, 6, t, 1.7);
    boat(140, 96, 50, 5, t, 3.1);
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"goa-shack-sunset":()=>{
/* goa-shack-sunset: a beach shack under coconut palms at sunset on the Goan coast, hand-built.
 * A static scene (sunset sky and sun, the sea and its reflected path, the sand, the
 * thatched shack with its lamps and sign) is painted once; each frame adds waves
 * rolling in and washing up the sand, palms swaying, a fishing boat crossing,
 * people strolling the shore and birds. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#3a2a5a", "#7a3a6a", "#c04a5a", "#e8704a", "#f89a48", "#fbb860", 11],
  ["#ffd480", "#fff0c8", "#fffaf0", 3],
  ["#2a2a5a", "#4a3a6a", "#7a4a6a", "#a85a5a", "#d07a5a", 6],
  ["#e8b8a0", "#d0a090", 2],
  ["#6a4252", "#8a5a5a", "#b07060", "#c88a60", "#d8a070", 5],
  ["#140c14", "#24141e", "#3a2028", 3],
  ["#5a3a2a", "#7a5030", 2],
  ["#ffb050", "#e88a30", 2],
  ["#c83a2a", "#2a8ab0", "#e8c040", 3],
]);

const meta = {
  slug: "goa-shack-sunset", name: "Goa Shack Sunset", category: "india",
  note: "Waves roll up the sand below swaying coconut palms as the sun sets behind a fishing boat and the beach shack lights its lamps.",
  tags: ["goa", "beach", "sunset", "palms", "sea", "india", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const HZ = 54, SUN = [84, 44], SR = 8;
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  // 1. sunset sky
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#3a2a5a"], [0.3, "#7a3a6a"], [0.55, "#c04a5a"], [0.78, "#e8704a"], [1, "#f89a48"]], y / HZ);
    c = mix(c, hex("#fbb860"), Math.pow(clamp(1 - Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3) / 44), 1.5) * 0.75);
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SR) c = hex(d < SR - 1.5 ? "#fff0c8" : "#ffd480");
    put(x, y, c);
  }
  put(SUN[0], SUN[1] - 1, hex("#fffaf0")); put(SUN[0] + 1, SUN[1] - 1, hex("#fffaf0")); put(SUN[0], SUN[1], hex("#fffaf0"));
  // streaks of cloud across the sun
  for (const [cy, x0, x1] of [[38, 40, 130], [47, 60, 150], [26, 10, 90]]) for (let x = x0; x < x1; x++) { const a = Math.sin(((x - x0) / (x1 - x0)) * Math.PI); put(x, cy, mix(C.get(x, cy), hex("#7a3a6a"), a * 0.8)); if (a > 0.5) put(x, cy + 1, mix(C.get(x, cy + 1), hex("#c04a5a"), (a - 0.5))); }
  // 2. the sea, warm near the horizon, with the sun's reflected path
  for (let y = HZ; y < 82; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / 28;
    let c = mix(hex("#a85a5a"), hex("#2a2a5a"), Math.pow(v, 0.7));
    const path = Math.abs(x - SUN[0]) < 3 + v * 10 && noise2(x / 3, y * 1.4, 5) > 0.42;
    if (path) c = mix(c, hex("#fbb860"), 0.75 - v * 0.4);
    put(x, y, c);
  }
  // 3. the sand: wet and reflective near the water, dry further up
  for (let y = 78; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - 78) / 30;
    let c = mix(hex("#8a5a5a"), hex("#c88a60"), clamp(v * 1.6));
    if (y < 88 && Math.abs(x - SUN[0]) < 6 + (y - 78)) c = mix(c, hex("#e8704a"), 0.35 * (1 - (y - 78) / 10));
    put(x, y, mix(c, hex("#d8a070"), noise2(x / 5, y / 2, 4) * 0.25));
  }
  // 4. the shack on the right: thatched roof, posts, lit interior, sign, lamps
  const roof = [[124, 46], [188, 38], [196, 50], [118, 58]];
  for (let y = 36; y < 60; y++) for (let x = 118; x < W; x++) if (inPoly(x + 0.5, y + 0.5, roof)) put(x, y, mix(hex("#7a5030"), hex("#5a3a2a"), ((x + y * 2) % 4 < 2 ? 0.2 : 0.7)));
  for (let x = 118; x < W; x += 2) put(x, Math.round(58 - (x - 118) * 0.1) + 1, hex("#5a3a2a")); // frayed thatch edge
  for (let y = 56; y < 90; y++) for (let x = 128; x < W; x++) if (y > 58 - (x - 118) * 0.1) put(x, y, mix(hex("#7a5030"), hex("#ffb050"), clamp(0.75 - Math.abs(y - 74) / 30 + noise2(x / 3, y / 3, 2) * 0.2)));
  for (const px of [126, 150, 172, 190]) rect(px, 54 - Math.round((px - 126) * 0.1), px + 2, 94, hex("#24141e"));
  rect(126, 86, W, 88, hex("#3a2028")); // counter
  rect(140, 59, 176, 72, hex("#e8c040")); sign(put, 143, 61, "CAFE", hex("#c83a2a"), 2);
  for (const lx of [134, 182]) { rect(lx, 74, lx + 1, 77, hex("#24141e")); rect(lx - 1, 77, lx + 2, 80, hex("#ffb050")); }
  // tables and chairs on the sand in front of the shack
  for (const tx of [118, 140, 164]) { rect(tx, 94, tx + 9, 95, hex("#24141e")); rect(tx + 4, 95, tx + 5, 100, hex("#24141e")); for (const cx of [tx - 3, tx + 11]) { rect(cx, 96, cx + 2, 97, hex("#24141e")); rect(cx, 97, cx + 1, 100, hex("#24141e")); } }
  // diners at the tables
  for (const [dx, dy] of [[116, 96], [151, 96], [176, 96]]) figure(put, dx, dy, 11, hex("#24141e"), 0, { skirt: true });

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#140c14"), FOAM = hex("#e8b8a0"), FOAM2 = hex("#d0a090");
  const palm = (bx, by, h, lean, t, ph) => {
    // a curved trunk, then fronds that sway together in the breeze
    let x = bx, y = by;
    for (let k = 0; k < h; k++) { const f = k / h; x = bx + lean * f * f * h * 0.5; y = by - k; put(x, y, INK); put(x + 1, y, INK); if (k < h * 0.4) put(x - 1, y, INK); }
    const sway = Math.sin(t * 0.9 + ph) * 0.18 + Math.sin(t * 2.1 + ph) * 0.05;
    for (let fi = 0; fi < 9; fi++) {
      const a = -Math.PI / 2 + (fi - 4) * 0.42 + sway * (1 + Math.abs(fi - 4) * 0.2), L = 14 + (fi % 3) * 3;
      for (let r = 1; r < L; r++) {
        const droop = (r / L) ** 2 * 7;
        const fx = x + Math.cos(a) * r * 1.2, fy = y + Math.sin(a) * r * 0.7 + droop;
        put(fx, fy, INK); put(fx, fy - 1, INK); if (r > 2 && r < L - 1) { put(fx, fy + 1, INK); put(fx + 1, fy + 2, INK); put(fx - 1, fy + 2, INK); }
      }
    }
    for (const [cx, cy] of [[-1, 2], [1, 2], [0, 3]]) put(x + cx, y + cy, hex("#3a2028")); // coconuts
  };
  const walkers = [{ sp: 2.4, ph: 70, h: 15 }, { sp: 2.2, ph: 80, h: 14 }, { sp: -1.8, ph: 120, h: 16 }];
  return (t) => {
    out.set(base);
    // waves: crest lines rolling in toward the shore, spacing growing as they near
    const shore = 81 + 2.5 * Math.sin(t * 0.7) + 1;
    for (let k = 0; k < 7; k++) {
      const u = ((t * 0.07 + k / 7) % 1), y = HZ + 2 + u * u * (shore - HZ - 2);
      for (let x = 0; x < W; x++) {
        if (noise2(x / (4 + u * 10), k * 7.3 + Math.floor(t * 0.07 + k / 7) * 3, 6) < 0.4 - u * 0.3) continue;
        add(x, y, FOAM, 0.35 + u * 0.5);
        if (u > 0.6) add(x, y + 1, FOAM2, (u - 0.6) * 1.2);
      }
    }
    // the wash: foam edge climbing and sliding back on the sand, with a wet sheen behind it
    for (let x = 0; x < W; x++) {
      const e = shore + Math.sin(x / 11 + t * 0.7) * 1.2 + noise2(x / 6, t * 0.3, 2) * 1.5;
      for (let y = Math.floor(e) - 2; y <= e; y++) add(x, y, FOAM, y === Math.floor(e) ? 0.85 : 0.45);
      for (let y = Math.floor(e) - 6; y < e - 2; y++) add(x, y, hex("#7a4a6a"), 0.3);
    }
    // the fishing boat crossing slowly with its outrigger, a fisherman standing
    const bx = ((t * 3 + 120) % (W + 60)) - 30, by = 62;
    for (let i = 0; i < 20; i++) { const u = i / 19, rise = Math.round(Math.pow(Math.abs(u - 0.5) * 2, 3) * 2); for (let k = -rise; k < 3; k++) put(bx + i, by + k, k === 1 ? hex("#c83a2a") : k === 0 || k === -rise ? hex("#2a8ab0") : INK); }
    for (let i = 2; i < 18; i++) put(bx + i, by + 5, INK); put(bx + 4, by + 4, INK); put(bx + 15, by + 4, INK);
    figure(put, Math.round(bx + 12), by - 1, 9, INK, 0); rect(Math.round(bx + 5), by - 4, Math.round(bx + 9), by, hex("#3a2028"));
    for (let k = 0; k < 14; k++) add(bx + 3 + k, by + 3, hex("#7a4a6a"), 0.4);
    // birds
    for (let i = 0; i < 4; i++) { const x = ((t * 5 + i * 9) % (W + 30)) - 15, y = 18 + i * 3 + Math.sin(t + i) * 2, up = Math.sin(t * 8 + i * 1.3) > 0; put(x, y, INK); put(x - 1, y - (up ? 1 : 0), INK); put(x + 1, y - (up ? 1 : 0), INK); }
    // people strolling along the wet sand
    for (const w of walkers) {
      const span = W + 30, x = w.sp > 0 ? ((t * w.sp + w.ph) % span) - 15 : span - 15 - ((t * -w.sp + w.ph) % span);
      const y = 92;
      figure(put, Math.round(x), y, w.h, INK, Math.sin(t * 4.5 + w.ph));
      for (let k = 1; k < 5; k++) add(Math.round(x), y + k, hex("#6a4252"), 0.5 * (1 - k / 5)); // reflection on wet sand
    }
    // palms framing the left side and over the shack, swaying
    palm(12, H, 62, 1.2, t, 0);
    palm(36, H, 46, -0.6, t, 1.1);
    palm(186, 96, 54, -1.1, t, 2.3);
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"golden-shrine-pool":()=>{
/* golden-shrine-pool: a gilded shrine on a sacred pool at night, pilgrims crossing the causeway, hand-built.
 * A static scene (night sky, the white marble arcades and gateway round the pool,
 * the causeway with its lamps, the floodlit golden shrine and dome, the near marble
 * walkway) is painted once; each frame adds the reflection broken by moving ripple
 * lines, pilgrims walking the causeway and the walkway, and a few drifting clouds. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#0e1430", "#18204a", "#24305e", "#34406e", 5],
  ["#d0c8c4", "#aaa4a8", "#84808c", "#5a5868", 5],
  ["#e8a040", "#ffc860", 2],
  ["#6a4410", "#8a5a10", "#b07818", "#d8a030", "#f0c048", 6],
  ["#fff0c8", "#fffaf0", 2],
  ["#060a1a", "#0c1430", "#142048", "#1e2c5a", 4],
  ["#5a4420", "#7a5a20", "#a07828", 3],
  ["#06080e", "#10121c", 2],
  ["#e07a28", "#3a6ac8", "#c83a5a", 3],
]);

const meta = {
  slug: "golden-shrine-pool", name: "Golden Shrine Pool", category: "india",
  note: "A floodlit golden shrine glows on its sacred pool at night as pilgrims cross the marble causeway and ripples run through its reflection.",
  tags: ["shrine", "golden", "night", "pool", "reflection", "india", "halftone", "landmark"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const WL = 70, WALK = 98;
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect, get } = C;
  // 1. night sky, lifted near the horizon by the lights
  for (let y = 0; y < WL; y++) for (let x = 0; x < W; x++) put(x, y, ramp([[0, "#0e1430"], [0.6, "#18204a"], [1, "#34406e"]], y / 60));
  const SR = rng(3);
  for (let k = 0; k < 40; k++) put(SR() * W, SR() * 30, hex("#5a5868"));
  // 2. the marble arcade around the far side of the pool
  const ARC = 52;
  for (let y = ARC; y < WL; y++) for (let x = 0; x < W; x++) put(x, y, mix(hex("#aaa4a8"), hex("#84808c"), (y - ARC) / 18 + noise2(x / 4, y / 3, 2) * 0.15));
  rect(0, ARC, W, ARC + 2, hex("#d0c8c4"));
  for (let x = 3; x < W; x += 7) { rect(x, ARC + 5, x + 4, WL - 3, hex("#5a4420")); rect(x + 1, ARC + 4, x + 3, ARC + 5, hex("#5a4420")); rect(x, ARC + 9, x + 4, WL - 3, hex("#e8a040")); }
  for (let x = 2; x < W; x += 3) put(x, ARC - 1, hex("#aaa4a8"));
  for (let k = 0; k < 9; k++) { const cx = 10 + k * 22; for (let y = -3; y <= 0; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y * 1.6 < 10) put(cx + x, ARC - 2 + y, hex("#d0c8c4")); put(cx, ARC - 6, hex("#d8a030")); }
  rect(0, WL - 3, W, WL, hex("#d0c8c4"));
  // the gateway building at the start of the causeway, with its gilded dome
  for (let y = 30; y < WL; y++) for (let x = 18; x < 52; x++) put(x, y, mix(hex("#d0c8c4"), hex("#84808c"), (x - 18) / 40 + (y - 30) / 120));
  for (let r = 0; r < 3; r++) for (let x = 22; x < 50; x += 7) { rect(x, 35 + r * 10, x + 4, 41 + r * 10, hex("#5a4420")); rect(x + 1, 38 + r * 10, x + 3, 41 + r * 10, hex("#e8a040")); }
  rect(16, 29, 54, 31, hex("#d0c8c4"));
  for (let y = 0; y < 9; y++) { const w = Math.round(Math.sin(((y + 1) / 10) * Math.PI) * 8); rect(35 - w, 28 - y, 36 + w, 29 - y, hex(y > 5 ? "#d8a030" : "#b07818")); }
  rect(35, 16, 36, 20, hex("#d8a030"));
  // 3. the causeway with lamp posts
  for (let x = 52; x < 104; x++) { rect(x, WL - 2, x + 1, WL + 2, hex(x % 2 ? "#d0c8c4" : "#aaa4a8")); put(x, WL - 3, hex("#84808c")); }
  for (let x = 56; x < 104; x += 8) { rect(x, WL - 8, x + 1, WL - 2, hex("#5a4420")); put(x, WL - 9, hex("#ffc860")); }
  // 4. the shrine: gilded lower storey with arches, upper storey, dome and corner kiosks
  const GX = 128;
  rect(100, WL - 4, 157, WL + 2, hex("#d0c8c4"));
  for (let y = 46; y < WL - 4; y++) for (let x = 104; x < 153; x++) { const u = (x - 104) / 49; put(x, y, mix(hex("#f0c048"), hex("#b07818"), clamp(Math.abs(u - 0.4) * 1.4 + noise2(x / 2, y / 2, 8) * 0.25))); }
  for (let k = 0; k < 6; k++) { const ax = 107 + k * 8; rect(ax, 54, ax + 4, WL - 4, hex("#6a4410")); rect(ax + 1, 53, ax + 3, 54, hex("#6a4410")); rect(ax + 1, 58, ax + 3, WL - 4, hex("#e8a040")); }
  rect(102, 45, 155, 47, hex("#d8a030")); for (let x = 103; x < 155; x += 2) put(x, 44, hex("#b07818"));
  for (let y = 34; y < 45; y++) for (let x = 112; x < 145; x++) put(x, y, mix(hex("#d8a030"), hex("#8a5a10"), clamp(Math.abs(x - 124) / 26 + noise2(x / 2, y / 2, 4) * 0.2)));
  for (let k = 0; k < 4; k++) { const ax = 115 + k * 8; rect(ax, 37, ax + 3, 44, hex("#6a4410")); }
  rect(110, 33, 147, 35, hex("#f0c048"));
  for (let y = 0; y < 15; y++) { const v = y / 14, w = Math.round(10 * Math.sin(Math.PI * (0.15 + v * 0.75)) * (v < 0.25 ? 0.7 + v * 1.2 : 1)); for (let x = -w; x <= w; x++) put(GX + x, 33 - (14 - y) + 0, mix(hex("#f0c048"), hex("#8a5a10"), clamp((x + 4) / 16 + (x % 3 === 0 ? 0.15 : 0)))); }
  for (const [kx, ky] of [[106, 44], [150, 44], [114, 33], [142, 33]]) { for (let y = -3; y <= 0; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y * 1.4 < 7) put(kx + x, ky + y, hex(x < 1 ? "#f0c048" : "#b07818")); put(kx, ky - 4, hex("#d8a030")); }
  // floodlight wash on the shrine front
  for (let y = 20; y < WL; y++) for (let x = 96; x < 160; x++) add(x, y, hex("#ffc860"), clamp(1 - Math.hypot(x - GX, (y - 50) * 1.3) / 40) * 0.12);
  // 5. the pool: base water colour; the reflection is built per frame from the scene above
  for (let y = WL + 2; y < WALK; y++) for (let x = 0; x < W; x++) put(x, y, mix(hex("#142048"), hex("#060a1a"), (y - WL) / (WALK - WL)));
  // 6. the near marble walkway
  for (let y = WALK; y < H; y++) for (let x = 0; x < W; x++) put(x, y, y === WALK ? hex("#d0c8c4") : mix(hex("#aaa4a8"), hex("#84808c"), (y - WALK) / 10 + ((x + (y - WALK) * 3) % 16 < 1 ? 0.3 : 0)));
  for (let x = 0; x < W; x += 3) put(x, WALK - 1, hex("#84808c"));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const WATER0 = hex("#142048"), WATER1 = hex("#060a1a"), INK = hex("#06080e");
  const COLS = ["#e07a28", "#3a6ac8", "#d0c8c4", "#c83a5a", "#e07a28"].map(hex);
  const far = Array.from({ length: 6 }, (_, i) => ({ sp: (i % 2 ? -1 : 1) * (1.4 + (i % 3) * 0.3), ph: i * 9 }));
  const near = Array.from({ length: 5 }, (_, i) => ({ sp: (i % 2 ? -1 : 1) * (2.6 + (i % 3) * 0.5), ph: i * 47, col: COLS[i], h: 16 + (i % 3), skirt: i % 2 === 0 }));
  return (t) => {
    out.set(base);
    // pilgrims on the causeway, small and dark against the lit marble
    for (const f of far) {
      const u = (((t * f.sp + f.ph) % 52) + 52) % 52, x = 52 + u;
      const y = WL - 2, xi = Math.round(x), step = Math.sin(t * 4 + f.ph) > 0;
      rect(xi, y - 7, xi + 2, y - 2, hex("#d0c8c4")); put(xi, y - 8, hex("#e07a28")); put(xi + 1, y - 8, hex("#e07a28")); put(xi + (step ? 0 : 1), y - 1, INK); put(xi + (step ? 1 : 0), y - 1, INK);
    }
    // the reflection: the scene mirrored in the pool, darkened, broken by ripple lines moving toward us
    for (let y = WL + 2; y < WALK; y++) {
      const k = (y - WL) / (WALK - WL), sy = 2 * WL - y + 1;
      const ripple = Math.sin((1 / (k + 0.08)) * 9 - t * 3);
      const dx = Math.round(Math.sin(y * 1.3 - t * 2.2) * (0.5 + k * 1.5));
      const water = mix(WATER0, WATER1, k);
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, si = (sy * W + clamp(x + dx, 0, W - 1)) * 3;
        const r = out[si], g = out[si + 1], b = out[si + 2];
        let a = 0.9 - k * 0.3;
        if (ripple > 0.75) a *= 0.25; // a dark ripple band
        out[i] = lerp(water[0], r * 0.9, a); out[i + 1] = lerp(water[1], g * 0.85, a); out[i + 2] = lerp(water[2], b * 0.85, a);
      }
    }
    // pilgrims walking the near walkway, with their reflections
    for (const p of near) {
      const span = W + 30, x = p.sp > 0 ? ((t * p.sp + p.ph) % span) - 15 : span - 15 - ((t * -p.sp + p.ph) % span);
      const xi = Math.round(x), f = figure(put, xi, WALK + 6, p.h, hex("#d0c8c4"), Math.sin(t * 4 + p.ph), { skirt: p.skirt });
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(xi + dx, f.head[1] + dy, hex("#7a5a20"));
      for (let dy = -2; dy <= -1; dy++) for (let dx = -2; dx <= 2; dx++) put(xi + dx, f.head[1] + dy, p.col); // turban or head scarf
      if (p.skirt) rect(xi - 2, f.shoulder[1], xi + 3, f.hip[1] + 2, p.col);
    }
    // the finial on the dome: the one bright point
    put(GX, 17, hex("#fffaf0")); put(GX, 18, hex("#fff0c8")); put(GX, 19, hex("#f0c048")); put(GX - 1, 19, hex("#d8a030")); put(GX + 1, 19, hex("#d8a030"));
    for (let yy = -6; yy <= 6; yy++) for (let xx = -8; xx <= 8; xx++) { const d = Math.hypot(xx, yy * 1.3); if (d < 8 && d > 1.5) add(GX + xx, 18 + yy, hex("#e8a040"), (1 - d / 8) * 0.25); }
    // thin clouds drifting across the top of the sky
    for (let y = 2; y < 26; y++) for (let x = 0; x < W; x++) { const n = fbm(x / 26 - t * 0.1, y / 5, 3, 6); if (n > 0.58) add(x, y, hex("#24305e"), (n - 0.58) * 2.2); }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"gully-cricket-match":()=>{
/* gully-cricket-match: a gully cricket over in a narrow lane, the bowler runs in, the batter lofts it over the houses and the fielder throws up his arms. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, lerp }=lib_kit;

const SKY = gradient(["#4a9ae8", "#8ac4f0", "#d8ecf4"], 4);                          // 0..3
const GROUND = gradient(["#b08a58", "#c49c64", "#d4b07a", "#e2c48e", "#ecd4a4"], 8);   // 4..11
const WALLS = ["#f0a0b8", "#f4d060", "#60c8c0", "#b8e070", "#c0a8f0", "#f4b070"];      // 12..17
const WALLD = ["#b86a80", "#b89630", "#2e8a84", "#7aa040", "#8070b0", "#b87a40"];      // 18..23
const NAMED = {
  win: "#2a2030", grill: "#5a5060", door: "#6a3a20", skin: "#7a3e1e", hair: "#1a1010",
  shirtA: "#ff4a3a", shirtB: "#2a7aff", shirtC: "#ffd040", shorts: "#2a2a3a", shortsB: "#e8e8e8",
  bat: "#f0c880", ball: "#e02020", brick: "#c0502a", brickD: "#7a2a14", chalk: "#ffffff",
  wire: "#2a2a2a", cloth1: "#ff6ab0", cloth2: "#ffe04a", cloth3: "#4ad0ff", drain: "#3a3a3a",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[24 + i]));

const meta = {
  slug: "gully-cricket-match",
  name: "Gully Cricket Over",
  category: "india",
  note: "A gully cricket over in a narrow lane of painted houses: the bowler runs in, the batter lofts it over the rooftops and the fielder throws up his arms.",
  tags: ["cricket", "gully", "india", "street", "sport", "hero"],
  cols: 100, rows: 34, fps: 24,
  palette: palette([...SKY, ...GROUND, ...WALLS, ...WALLD, ...Object.values(NAMED)]),
};

const FY = 32;          // feet row
const WALL_BOTTOM = 24;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const bg = [];
  const r = rng(21);
  const houses = [];
  for (let x = 0; x < cols;) { const w = 14 + Math.floor(r() * 8); houses.push({ x, w, top: 2 + Math.floor(r() * 4), c: houses.length % 6 }); x += w; }
  const houseAt = (x) => houses.find((h) => x >= h.x && x < h.x + h.w);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const h = houseAt(x);
    if (y > WALL_BOTTOM) {
      const n = fbm(x * 0.1, y * 0.4, 3, 2);
      if (y === WALL_BOTTOM + 1) { bg.push(["▄", K.drain]); continue; }
      const v = clamp(0.3 + ((y - WALL_BOTTOM) / 8) * 0.5 + (n - 0.5) * 0.45);
      bg.push([n > 0.62 ? "▓" : "█", KEYS[4 + Math.min(7, Math.floor(v * 8))]]);
      continue;
    }
    if (y < h.top) { bg.push(["█", KEYS[Math.min(3, y)]]); continue; }
    const lx = x - h.x, ly = y - h.top;
    const edge = lx >= h.w - 2;
    let ch = "█", co = KEYS[(edge ? 18 : 12) + h.c];
    if (ly === 0) { ch = "▀"; co = KEYS[18 + h.c]; }
    const wy = (ly - 3) % 7, wx = (lx - 3) % 7;
    if (ly >= 3 && ly < 19 && wy >= 0 && wy < 4 && wx >= 0 && wx < 4 && lx < h.w - 3) { ch = wx % 2 ? "▓" : "█"; co = wx % 2 ? K.grill : K.win; }
    if (ly >= 17 && y <= WALL_BOTTOM && lx >= Math.floor(h.w / 2) && lx < Math.floor(h.w / 2) + 3 && h.c % 2 === 0) { ch = "█"; co = K.door; }
    const n = fbm(x * 0.3, y * 0.5, 2, 7);
    if (ch === "█" && co === KEYS[12 + h.c] && n > 0.66) ch = "▓";
    bg.push([ch, co]);
  }
  // overhead wires and a washing line
  const wires = [];
  for (let x = 0; x < cols; x++) { wires.push([x, Math.round(1.5 + Math.sin(x / cols * Math.PI) * 2.2)]); }
  const clothes = [[18, K.cloth1], [22, K.cloth2], [26, K.cloth3], [60, K.cloth2], [64, K.cloth1]];

  function limb(x0, y0, x1, y1, co, thick) {
    g.line(x0, y0, x1, y1, "█", co);
    if (thick) g.line(x0 + 1, y0, x1 + 1, y1, "█", co);
  }
  // a kid about 14 rows tall; offsets are relative to the left shoulder column
  function person(x, pose, shirt, shorts, face) {
    x = Math.round(x);
    const hy = FY - 14;
    g.text(x, hy, "▄██▄", K.hair);
    g.text(x, hy + 1, "████", K.skin);
    g.text(x, hy + 2, "▀██▀", K.skin);
    if (face < 0) g.set(x, hy + 1, "▐", K.hair); else g.set(x + 3, hy + 1, "▌", K.hair);
    limb(x, FY - 5, x + pose.f1, FY, K.skin, true);
    limb(x + 2, FY - 5, x + 2 + pose.f2, FY, K.skin, true);
    g.fill(x - 1, FY - 11, 6, 5, "█", shirt);
    g.text(x - 1, FY - 11, "▄", K.hair === shirt ? shirt : shirt);
    g.fill(x - 1, FY - 6, 6, 2, "█", shorts);
    const sl = face < 0 ? x - 1 : x + 4, sr = face < 0 ? x + 4 : x - 1;
    limb(sl, FY - 10, sl + pose.a1[0], FY - 10 + pose.a1[1], K.skin);
    limb(sr, FY - 10, sr + pose.a2[0], FY - 10 + pose.a2[1], K.skin);
  }

  const C = 6.4;
  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    for (const [x, y] of wires) g.set(x, y, "─", K.wire);
    for (const [x, c] of clothes) {
      const sway = Math.round(Math.sin(t * 1.5 + x) * 0.6);
      g.set(x + sway, 4, "▀", c); g.fill(x - 1 + sway, 5, 3, 2, "█", c);
    }
    const n = Math.floor(t / C), lt = t - n * C;
    // score chalked on the wall, fixed width
    const runs = String(((n * 6 + 18) % 1000)).padStart(3, "0");
    g.text(4, 20, "RUNS " + runs + "/2", K.chalk);
    // brick wicket
    for (let k = 0; k < 3; k++) g.text(90, FY - k - 1, k % 2 ? "▄█▄" : "███", k % 2 ? K.brickD : K.brick);
    g.text(90, FY - 4, "▄▄▄", K.brick); g.text(90, FY - 5, "▄▄▄", K.brickD);
    // bowler
    let bx, bpose;
    const stride = (ph) => ({ f1: Math.round(Math.sin(ph) * 2), f2: -Math.round(Math.sin(ph) * 2) });
    if (lt < 1.5) {
      bx = lerp(12, 33, lt / 1.5);
      const s = { f1: Math.round(Math.sin(lt * 12) * 3), f2: -Math.round(Math.sin(lt * 12) * 3) };
      bpose = { ...s, a1: [-Math.round(Math.sin(lt * 12) * 3), 4], a2: [Math.round(Math.sin(lt * 12) * 3), 4] };
    } else if (lt < 2.1) {
      const p = (lt - 1.5) / 0.6;
      bx = lerp(33, 36, p);
      const a = Math.PI / 2 + p * Math.PI * 2;
      bpose = { f1: 2, f2: -2, a1: [Math.round(Math.cos(a) * 5), Math.round(Math.sin(a) * 4)], a2: [4, -1] };
    } else if (lt < 4.4) {
      bx = 36; bpose = { f1: 2, f2: -1, a1: [1, 4], a2: [-1, 4] };
    } else {
      const p = (lt - 4.4) / (C - 4.4);
      bx = lerp(36, 12, p);
      const s = stride(lt * 9);
      bpose = { ...s, a1: [1, 4], a2: [0, 4] };
    }
    person(bx, bpose, K.shirtA, K.shorts, 1);
    // batter, facing left
    const tx = 81;
    let bat;          // bat angle from the hands, 0 = pointing left, PI/2 = down
    if (lt < 1.6) bat = Math.PI * 0.6;
    else if (lt < 2.35) bat = lerp(Math.PI * 0.6, -Math.PI * 0.75, clamp((lt - 1.6) / 0.5));
    else if (lt < 2.6) bat = lerp(-Math.PI * 0.75, Math.PI * 0.35, (lt - 2.35) / 0.25);
    else if (lt < 3.0) bat = lerp(Math.PI * 0.35, -Math.PI * 0.35, (lt - 2.6) / 0.4);
    else bat = lt < 4.6 ? -Math.PI * 0.35 : lerp(-Math.PI * 0.35, Math.PI * 0.6, clamp((lt - 4.6) / 0.6));
    const hx = tx - 2, hy = FY - 8;
    person(tx, { f1: -3, f2: 2, a1: [-1, 2], a2: [-6, 2] }, K.shirtB, K.shortsB, -1);
    const ex = hx - Math.cos(bat) * 9, ey = hy + Math.sin(bat) * 4.5;
    g.line(hx, hy, ex, ey, "█", K.bat); g.line(hx, hy + 1, ex, ey + 1, "█", K.bat);
    g.set(hx, hy, "█", K.hair);
    // fielder near the wall, arms up when the ball sails over
    const up = lt > 2.9 && lt < 4.6;
    const jump = up && Math.sin((lt - 2.9) * 9) > 0 ? -1 : 0;
    const fx = 55;
    const fp = up ? { f1: -1, f2: 1, a1: [-2, -6], a2: [2, -6] } : { f1: -1, f2: 1, a1: [-1, 4], a2: [1, 4] };
        person(fx, fp, K.shirtC, K.shorts, -1);
    // the ball
    let ball = null;
    if (lt >= 1.95 && lt < 2.25) { const p = (lt - 1.95) / 0.3; ball = [lerp(41, 62, p), lerp(FY - 15, FY, p * p)]; }
    else if (lt >= 2.25 && lt < 2.5) { const p = (lt - 2.25) / 0.25; ball = [lerp(62, 72, p), lerp(FY, FY - 8, Math.sqrt(p))]; }
    else if (lt >= 2.5 && lt < 4.2) { const p = (lt - 2.5) / 1.7; ball = [lerp(72, 20, p), FY - 8 - 46 * p + 30 * p * p]; }
    else if (lt < 1.95 && lt > 1.5) ball = null;
    if (ball && ball[1] >= 0) {
      g.set(ball[0], ball[1], "●", K.ball);
      if (lt >= 2.5) g.set(ball[0] + 1, ball[1] + 1, "·", K.chalk);
    }
    if (lt > 2.5 && lt < 3.4) { if (lt < 2.95) g.text(66, FY - 14, "THWACK!", K.chalk); else g.text(68, FY - 14, "SIX!", K.chalk); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"hampi-boulder-ruins":()=>{
/* hampi-boulder-ruins: the temple gopuram among giant piled boulders at golden hour, the river and banana groves below, hand-built.
 * Painted once: the golden sky, hills of huge rounded boulders piled on each other, the tall temple
 * tower and its pillared halls, coconut palms and banana groves, the river with a coracle. Each frame
 * spins the round coracle downstream, sways the palms, and adds a langur on the rocks and birds. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, palm, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, TEMPLE = 3, GROVE = 4, RIVER = 5;

const base = new Canvas();
base.sky([[0, "#7a8ab8"], [0.5, "#e8b0a0"], [0.85, "#ffd090"], [1, "#ffe4b0"]], SKY, 0, 80);
base.glow(160, 40, 5, 32, "#fff4d0", 0.55, SKY);
// boulder hills: piles of big rounded stones, lit warm from the right
const R = rng(13);
const boulder = (cx, cy, rx, ry) => base.ellipse(cx, cy, rx, ry, (x, y) => {
  const lit = clamp(0.55 + (x - cx) / (rx * 2.5) - (y - cy) / (ry * 2)), n = noise2(x / 2.5, y / 2.5, 7) * 0.15; // sun high on the right: tops and right flanks lit
  return mix(hex("#a8785e"), hex("#ffd8a8"), clamp(lit + n));
}, ROCK);
// boulder hills: wide, low heaps of huge rounded stones, the biggest at the bottom
for (const [cx, w, h] of [[26, 40, 26], [74, 16, 12], [156, 40, 28], [188, 16, 14]]) {
  for (let k = 0; k < 22; k++) {
    const v = Math.pow(k / 22, 1.4), y = 84 - v * h, half = w * (1 - v * 0.75);
    boulder(cx + (R() - 0.5) * 2 * half, y, 11 - v * 5 + R() * 4, 7 - v * 3 + R() * 2);
  }
}
// the temple: a tall stepped gopuram over a pillared hall
const GX = 96;
for (let k = 0; k < 9; k++) {
  const hw = 14 - k * 1.3, y0 = 62 - k * 5;
  base.rect(GX - hw, y0, GX + hw + 1, y0 + 5, (x, y) => mix(hex("#ffd8a8"), hex("#9a6a52"), clamp((x - GX + hw) / (2 * hw) * 0.9 + (y === y0 ? -0.2 : 0))), TEMPLE);
  for (let x = GX - hw + 1; x < GX + hw; x += 3) base.put(x, y0 + 2, "#7a4e3e", TEMPLE);
}
base.rect(GX - 3, 12, GX + 4, 17, "#c8905e", TEMPLE); base.ellipse(GX + 0.5, 11, 3, 2, "#e8b070", TEMPLE);
base.rect(GX - 30, 62, GX + 31, 76, (x, y) => mix(hex("#f4c898"), hex("#9a6a52"), clamp((x - GX + 30) / 61 * 0.8)), TEMPLE);
for (let x = GX - 28; x < GX + 30; x += 4) base.rect(x + 1, 65, x + 3, 76, "#6a4436", TEMPLE); // pillared hall openings
base.rect(GX - 4, 66, GX + 5, 76, "#3a2420", TEMPLE);
// banana groves and the river
base.rect(0, 80, W, 94, (x, y) => mix(hex("#a8c86a"), hex("#5a7a3a"), clamp((y - 80) / 14 + fbm(x / 3, y / 2, 3, 9) * 0.4)), GROVE);
base.rect(0, 94, W, H, (x, y) => mix(mix(hex("#a8b8a0"), hex("#5a7a7a"), clamp((y - 94) / 14)), hex("#ffe0b0"), Math.sin(y * 2 + Math.sin(x * 0.2) * 2) > 0.7 ? 0.2 : 0), RIVER);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#1e1814", "#5a3a2a", "#e8d8c0", "#3a3028"] });

const meta = {
  slug: "hampi-boulder-ruins",
  name: "Hampi Boulder Ruins",
  category: "india",
  note: "An old temple tower rises among hills of giant piled boulders at golden hour as a round coracle spins down the river past banana groves and a langur watches from the rocks.",
  tags: ["hampi", "karnataka", "temple", "ruins", "boulders", "golden-hour", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    const sw = Math.sin(t * 0.8) * 0.7;
    palm(f, 20, 94, 34, { lean: 0.2, c: "#1e1814", sway: sw, fronds: 8 });
    palm(f, 172, 94, 30, { lean: -0.2, c: "#1e1814", sway: sw * 0.9, fronds: 7 });
    // the coracle: a round basket boat spinning slowly as it drifts downstream, a boatman paddling
    const x = across(t, 3, 0.3), y = 101, spin = t * 0.8;
    f.ellipse(x, y, 6, 2.2, "#5a3a2a"); f.ellipse(x, y - 0.5, 4.5, 1.4, "#3a3028");
    const bx = x + Math.cos(spin) * 2.5;
    f.rect(bx, y - 6, bx + 1, y - 2, "#e8d8c0"); f.put(bx, y - 7, "#5a3a2a");
    f.line(bx + 1, y - 4, bx + 3 + Math.sin(t * 2) * 2, y + 2, "#1e1814", 1);
    // a langur sitting on the boulders, its long tail swinging
    const lx = 150, ly = 54, tail = Math.sin(t * 1.2) * 2;
    f.rect(lx, ly - 4, lx + 2, ly, "#e8d8c0"); f.put(lx + 1, ly - 5, "#3a3028");
    f.line(lx + 1, ly, lx + 3 + tail, ly + 6, "#e8d8c0", 1);
    birds(f, t, { n: 5, y: 22, period: 15, c: "#1e1814", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"harbour-gateway-mumbai":()=>{
/* harbour-gateway-mumbai: the basalt triumphal arch on the waterfront at sunset, the grand hotel's red domes beside it and ferries in the harbour, hand-built.
 * Painted once: the sunset sky, the great arch with its four turrets and latticed windows, the hotel with
 * its red domes, the harbour wall and the water. Each frame bobs ferry launches on the water, wheels
 * pigeons over the plaza and walks people along the promenade. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, dome, arch, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HOTEL = 2, GATE = 3, SEA = 4, PLAZA = 5;
const GX = 60, SEAWALL = 80;

const base = new Canvas();
base.sky([[0, "#5a5a98"], [0.45, "#d088a0"], [0.8, "#f8a070"], [1, "#ffd090"]], SKY, 0, SEAWALL);
base.glow(30, 62, 6, 34, "#fff0c0", 0.6, SKY);
// the grand hotel on the right: long stone facade, arched windows, red domes
base.rect(108, 30, W, SEAWALL, (x, y) => mix(hex("#f0d8c0"), hex("#9a8078"), clamp((x - 108) / 100 * 0.6 + noise2(x / 3, y / 3, 3) * 0.06)), HOTEL);
for (let y = 36; y < SEAWALL - 4; y += 7) for (let x = 112; x < W - 2; x += 6) arch(base, x, y, 3, 5, "#5a4a52", HOTEL);
for (const [x, r] of [[150, 12], [118, 6], [182, 6]]) dome(base, x, 30, r, { c: "#e86a4a", shade: "#8a3a32", finial: "#f2c84a", onion: false, m: HOTEL });
// the gateway: yellow basalt arch, four corner turrets, a central dome hidden behind the parapet, jali windows
const g = (x, y) => mix(hex("#ffd8a0"), hex("#9a6a50"), clamp((x - (GX - 26)) / 52 * 0.9 + noise2(x / 2, y / 2, 5) * 0.08));
base.rect(GX - 26, 30, GX + 27, SEAWALL, g, GATE);
arch(base, GX - 10, 46, 20, 34, "#3a2a2e", GATE);
for (const dx of [-21, 14]) { arch(base, GX + dx, 50, 7, 14, "#4a3a3e", GATE); for (let y = 36; y < 44; y += 2) for (let x = GX + dx; x < GX + dx + 7; x += 2) base.put(x, y, "#6a4a42", GATE); }
for (const dx of [-26, 21]) { base.rect(GX + dx, 18, GX + dx + 6, 30, g, GATE); dome(base, GX + dx + 3, 18, 4, { c: "#ffd8a0", shade: "#9a6a50", finial: "#c8a060", m: GATE }); }
base.rect(GX - 20, 26, GX + 21, 30, (x) => mix(hex("#ffe4b8"), hex("#b88a68"), clamp((x - GX + 20) / 41)), GATE);
for (let x = GX - 20; x < GX + 21; x += 3) base.put(x, 25, "#e8b888", GATE);
// the plaza and the harbour wall, then the sea
base.rect(0, SEAWALL, W, 86, (x, y) => mix(hex("#d8c0b0"), hex("#9a8888"), (y - SEAWALL) / 6), PLAZA);
base.rect(0, 86, W, H, (x, y) => {
  const u = (y - 86) / (H - 86), path = Math.exp(-((x - 30) ** 2) / (30 + u * 600));
  return mix(mix(hex("#c8908c"), hex("#4a5070"), clamp(u * 1.2)), hex("#ffe0a8"), clamp(path * 0.7 + (Math.sin(y * 2 + Math.sin(x * 0.2) * 2) > 0.7 ? 0.1 : 0)));
}, SEA);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#1e1820", "#e84a3a", "#2a5a9a", "#f2c84a", "#e8c8a8", "#9a9aa8"] });

const meta = {
  slug: "harbour-gateway-mumbai",
  name: "Harbour Gateway Mumbai",
  category: "india",
  note: "The basalt triumphal arch stands on the waterfront at sunset beside the grand hotel's red domes as ferry launches bob in the harbour and pigeons wheel over the plaza.",
  tags: ["mumbai", "gateway", "harbour", "sunset", "landmark", "ferries", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // ferry launches: white with a blue band, bobbing, one crossing
    for (const [x0, y, ph, moving] of [[20, 94, 0, false], [140, 98, 1.3, false], [0, 104, 2.2, true]]) {
      const x = moving ? across(t, 4, 0.3) : x0, bob = Math.round(Math.sin(t * 1.5 + ph));
      f.rect(x, y - 3 + bob, x + 20, y + bob, "#ffffff"); f.rect(x, y - 1 + bob, x + 20, y + bob, "#2a5a9a");
      f.rect(x + 3, y - 6 + bob, x + 15, y - 3 + bob, "#f4f0ec"); for (let k = 0; k < 5; k++) f.put(x + 4 + k * 2, y - 5 + bob, "#1e1820");
    }
    // pigeons wheeling over the plaza
    for (let i = 0; i < 8; i++) {
      const a = t * 0.8 + i * 0.8, x = GX + 30 + Math.cos(a) * 30, y = 66 + Math.sin(a) * 6, up = Math.sin(t * 9 + i) > 0;
      f.put(x, y, "#9a9aa8"); f.put(x - 1, y - (up ? 1 : 0), "#9a9aa8"); f.put(x + 1, y - (up ? 1 : 0), "#9a9aa8");
    }
    for (const [ph, c, dir] of [[0, "#e84a3a", 1], [0.35, "#f2c84a", -1], [0.7, "#ffffff", 1]]) {
      const u = across(t, 3, ph), x = dir > 0 ? u : W - u;
      person(f, x, 84, { body: c, head: "#8a5a3a", step: Math.floor(t * 4 + ph * 9) });
    }
    birds(f, t, { n: 4, y: 14, period: 15, c: "#1e1820", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"hill-train-kanchenjunga":()=>{
/* hill-train-kanchenjunga: the little blue toy train climbing through tea gardens below the snow giant at dawn, hand-built.
 * Painted once: the dawn sky, the great white massif glowing pink, the blue ridges below it, the
 * terraced tea gardens and the hill town on the slope. Each frame runs the steam train along its
 * winding track with puffs of smoke, and adds mist in the valley and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, smoke, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SNOW = 2, RIDGE = 3, TEA = 4, TOWN = 5;

const base = new Canvas();
base.sky([[0, "#6a7ab0"], [0.5, "#c8a8c4"], [1, "#f8d8c0"]], SKY, 0, 56);
// the snow massif: broad, many-summited, pink in the first light
for (let x = 0; x < W; x++) {
  const top = 30 - Math.max(0, 18 - Math.abs(x - 110) * 0.32) - Math.max(0, 10 - Math.abs(x - 60) * 0.4) + fbm(x / 6, 2, 4, 3) * 6;
  for (let y = Math.floor(top); y < 56; y++) {
    const lit = clamp(0.8 - (y - top) / 30 + (fbm(x / 3, y / 3, 3, 5) - 0.5) * 0.5);
    base.put(x, y, mix(hex("#9a8ab8"), hex("#fff0f0"), lit), SNOW);
  }
}
base.ridge({ base: 0.54, amp: 0.06, f: 3, seed: 4, top: "#6a78a8", bot: "#4a5888", depth: 12, m: RIDGE });
base.ridge({ base: 0.62, amp: 0.06, f: 4, seed: 9, top: "#4a6a7a", bot: "#2e4a5a", depth: 12, m: RIDGE });
// the tea garden slope: rows of rounded bushes following the contour
const slope = (x) => 68 + (x / W) * 10 + Math.sin(x / 30) * 3;
for (let x = 0; x < W; x++) for (let y = Math.floor(slope(x)); y < H; y++) {
  const row = Math.sin((y - slope(x)) * 1.4 + Math.sin(x * 0.08) * 1.5);
  base.put(x, y, mix(mix(hex("#c4e888"), hex("#6a9a4a"), clamp(row * 0.5 + 0.5)), hex("#4a7a3a"), clamp((y - slope(x)) / 80)), TEA);
}
// the hill town on the left: houses with coloured roofs stacked on the slope
for (let i = 0; i < 26; i++) {
  const x = 4 + (i * 13) % 70, y = slope(x) - 2 + (i % 4) * 3, w = 5 + (i % 3) * 2;
  base.rect(x, y - 4, x + w, y + 1, (xx) => mix(hex("#f4f0e8"), hex("#a8a0a0"), (xx - x) / w), TOWN);
  base.rect(x - 1, y - 5, x + w + 1, y - 4, ["#c84a3a", "#3a7ab8", "#3a9a6a", "#e8a83a"][i % 4], TOWN);
}

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#4a90f0", "#2a5aa8", "#1e1e28", "#e8e0d8", "#ffd27a", "#5a3a2a", "#ffffff"] });

const meta = {
  slug: "hill-train-kanchenjunga",
  name: "Hill Train Kanchenjunga",
  category: "india",
  note: "The little blue steam train climbs its winding track through tea gardens below the snow giant glowing pink at dawn, puffing smoke as mist fills the valley.",
  tags: ["darjeeling", "toy-train", "himalaya", "kanchenjunga", "tea", "dawn", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// the track: a gentle S across the slope
const track = (x) => slope(x) + 14 - Math.sin(x / 26) * 4;

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 54, y1: 72, c: "#e8e0d8", a: 0.55, speed: 0.04, scale: 30, cut: 0.45 });
    for (let x = 0; x < W; x++) f.put(x, track(x) + 1, "#5a3a2a");
    // the train: a little blue engine and three coaches, chuffing along
    const ex = ((t * 9) % (W + 90)) - 10;
    for (let c = 0; c < 4; c++) {
      const cx = ex - c * 15, cy = track(cx), w = c === 0 ? 12 : 13;
      if (cx < -15 || cx > W + 15) continue;
      f.rect(cx - w, cy - 7, cx, cy, "#4a90f0");
      f.rect(cx - w, cy - 8, cx, cy - 7, "#ffffff");
      f.rect(cx - w, cy - 1, cx, cy, "#2a5aa8");
      if (c > 0) for (let wx = cx - w + 2; wx < cx - 1; wx += 3) f.rect(wx, cy - 5, wx + 1, cy - 3, "#ffd27a");
      else { f.rect(cx - 4, cy - 10, cx - 1, cy - 6, "#1e1e28"); }
      f.put(cx - w + 2, cy + 1, "#1e1e28"); f.put(cx - 2, cy + 1, "#1e1e28");
    }
    smoke(f, t, ex - 3, track(ex) - 11, { c: "#e8e0d8", n: 7, rise: 3, drift: -2.5, size: 2.2, a: 0.6 });
    birds(f, t, { n: 5, y: 14, period: 16, c: "#1e1e28", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"himalayan-flower-valley":()=>{
/* himalayan-flower-valley: a high alpine meadow thick with wildflowers below snow peaks, a stream running through and trekkers on the trail, hand-built.
 * Painted once: the deep blue mountain sky, the snow peaks with their glaciers, the dark fir slopes, and
 * the meadow sloping down to us spread with pink, yellow, blue and white flowers, the stream winding
 * through it. Each frame runs the stream, drifts the clouds over the peaks, flutters butterflies over
 * the flowers, walks trekkers up the trail and sways the flower heads. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, person, pine, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PEAK = 2, FIR = 3, MEADOW = 4, STREAM = 5, TRAIL = 6;

const base = new Canvas();
base.sky([[0, "#4a7ac8"], [0.7, "#9ac0e4"], [1, "#d8e8f4"]], SKY, 0, 50);
// snow peaks: white faces, blue shadow sides, rock showing below the snow line
const pk = base.ridge({ base: 0.44, amp: 0.36, f: 3, seed: 7, top: "#ffffff", bot: "#c8d4e4", depth: 16, m: PEAK });
for (let x = 1; x < W - 1; x++) for (let y = Math.floor(pk[x]); y < 56; y++) {
  const xs = Math.max(1, Math.min(W - 2, Math.round(x - (y - pk[x]) * 0.7))), slope = pk[xs + 1] - pk[xs - 1], rock = y > 42 + noise2(x / 3, y / 4, 3) * 8, shade = clamp(0.5 + slope * 0.8);
  base.put(x, y, rock ? mix(hex("#9a9aa8"), hex("#7a7a8a"), noise2(x / 2, y / 2, 5)) : mix(mix(hex("#ffffff"), hex("#a8bcd8"), shade), hex("#d8e4f0"), clamp((y - pk[x]) / 30)), PEAK);
}
// the fir slopes on either side, dark
for (const [x0, x1, dir] of [[0, 70, 1], [130, W, -1]]) for (let x = x0; x < x1; x++) {
  const u = dir > 0 ? (x - x0) / (x1 - x0) : (x1 - x) / (x1 - x0), top = 44 + u * 20;
  for (let y = Math.floor(top); y < 70; y++) base.put(x, y, mix(hex("#5a7a5e"), hex("#46664e"), noise2(x / 2, y / 2, 4)), FIR);
}
for (let i = 0; i < 26; i++) { const x = i < 13 ? i * 5 + 2 : 130 + (i - 13) * 5 + 2, u = i < 13 ? i / 13 : 1 - (i - 13) / 13; pine(base, x, 46 + u * 20, 8 + (i % 3) * 2, "#3a5a44", FIR); }
// the meadow: green sloping down to us, sprinkled with flowers that grow bigger toward the front
const COLS = ["#f8a8c8", "#f8e070", "#a8c0f8", "#ffffff", "#f8b8a0", "#d0b0f0"].map(hex);
base.rect(0, 56, W, H, (x, y) => mix(hex("#a8cc78"), hex("#6a9a50"), clamp((y - 56) / 60 + fbm(x / 8, y / 4, 2, 3) * 0.3)), MEADOW);
for (let i = 0; i < 900; i++) {
  const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * W, y = 58 + Math.pow(Math.sin(i * 78.233) * 0.5 + 0.5, 0.7) * 50, c = COLS[Math.floor(fbm(x / 20, y / 10, 2, 9) * 6 + (i % 2)) % 6];
  base.put(x, y, c, MEADOW); if (y > 80) base.put(x + 1, y, c, MEADOW); if (y > 94) { base.put(x, y - 1, c, MEADOW); base.put(x + 1, y - 1, c, MEADOW); }
}
// the stream winding down from the glacier, and the trail beside it
const sx = (y) => 100 + Math.sin(y / 7) * 10 + (y - 56) * 0.9;
for (let y = 56; y < H; y++) { const w = 1 + (y - 56) * 0.07; base.rect(sx(y) - w, y, sx(y) + w, y + 1, "#a8d4ec", STREAM); }
const tx = (y) => 70 - Math.sin(y / 9) * 8 - (y - 60) * 0.7;
for (let y = 60; y < H; y++) { const w = 0.5 + (y - 60) * 0.05; base.rect(tx(y) - w, y, tx(y) + w, y + 1, "#d8c8a8", TRAIL); }

balance(base, 0.4);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#2a2a2a", "#e86a4a", "#3a6aa8", "#f2c84a", "#e8c8a0", "#f8a8c8", "#a8c0f8", "#f8e070"] });

const meta = {
  slug: "himalayan-flower-valley",
  name: "Himalayan Flower Valley",
  category: "india",
  note: "A high alpine meadow thick with pink, yellow, blue and white wildflowers runs down from the snow peaks, a glacier stream winding through it as trekkers climb the trail and butterflies flutter.",
  tags: ["valley-of-flowers", "himalaya", "uttarakhand", "meadow", "wildflowers", "trek", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.2, 0.14, 5, "#ffffff", 0.6, "#dce4f0"], [0.65, 0.08, 6, "#ffffff", 0.45, "#dce4f0"]], SKY);
    // the stream running: bright flecks travelling down it
    for (let y = 56; y < H; y++) { const s = Math.sin((y - t * 10) * 0.7) * 0.5 + 0.5; if (s > 0.7) f.add(sx(y) + Math.sin(y * 3) * 0.5, y, "#ffffff", 0.85, STREAM); }
    // trekkers climbing the trail, packs on (40 s)
    for (let i = 0; i < 3; i++) { const p = ((t / 40) + i * 0.06) % 1, y = Math.round(lerp(H - 2, 62, p)); person(f, tx(y), y, { body: ["#e86a4a", "#3a6aa8", "#f2c84a"][i], head: "#e8c8a0", step: Math.floor(t * 2 + i) }); f.put(tx(y) + 1, y - 2, "#2a2a2a"); }
    // butterflies fluttering over the flowers
    for (let i = 0; i < 6; i++) { const x = 30 + i * 28 + Math.sin(t * 0.7 + i * 2) * 10, y = 80 + Math.sin(t * 1.1 + i) * 8 + (i % 3) * 6, open = Math.sin(t * 14 + i) > 0, c = ["#f8e070", "#ffffff", "#f8a8c8"][i % 3]; f.put(x, y, "#2a2a2a"); if (open) { f.put(x - 1, y - 1, c); f.put(x + 1, y - 1, c); } else { f.put(x - 1, y, c); f.put(x + 1, y, c); } }
    // the nearest flower heads swaying
    for (let x = 2; x < W; x += 5) { const y = 104 - (x * 3) % 6, sw = Math.round(Math.sin(t * 1.4 + x * 0.2)), c = ["#f8a8c8", "#f8e070", "#a8c0f8", "#ffffff"][x % 4]; f.line(x, H, x + sw, y, "#5a8a44", 1); f.rect(x + sw - 1, y - 2, x + sw + 1, y, c); }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"houseboat-backwater-dusk":()=>{
/* houseboat-backwater-dusk: a thatched rice-barge houseboat gliding down the palm-lined backwaters at dusk, a fisherman casting a net, hand-built.
 * Painted once: the dusk sky, the far bank of coconut palms leaning over the water, the near bank with a
 * village path, and the still canal mirroring it all. Each frame glides the houseboat along with its
 * curved thatch roof and lit windows, casts the fisherman's net from his canoe, sways the palms and adds
 * egrets. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, palm, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, BANK = 2, WATER = 3;
const WL = 62;

const base = new Canvas();
base.sky([[0, "#4a5a98"], [0.45, "#c88aa8"], [0.8, "#f8a878"], [1, "#ffd498"]], SKY, 0, WL);
base.glow(130, 50, 5, 34, "#fff0c4", 0.6, SKY);
// the far bank: a low strip of green and a crowd of palms leaning out
base.rect(0, WL - 6, W, WL + 1, (x, y) => mix(hex("#6a7a4a"), hex("#3a4a32"), (y - WL + 6) / 7), BANK);
for (let i = 0; i < 16; i++) palm(base, 4 + i * 12 + (i % 3) * 3, WL - 4, 18 + (i % 4) * 4, { lean: (i % 2 ? 0.25 : -0.15), c: "#2e3a2a", fronds: 7 });
// the canal: dusk mirrored, the sun's path, the near bank at the bottom
const snap = new Canvas().copy(base);
base.rect(0, WL, W, 96, (x, y) => mix(snap.get(x, 2 * WL - y - 1 + Math.round(Math.sin(y * 0.8 + x * 0.05) * 0.6)), hex("#4a4a72"), clamp(0.25 + (y - WL) / 60)), WATER);
base.rect(0, 96, W, H, (x, y) => mix(hex("#5a6a3a"), hex("#2e3a24"), clamp((y - 96) / 12 + fbm(x / 4, y / 2, 2, 5) * 0.4)), BANK);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#1e1814", "#c89a5a", "#8a5a32", "#ffd27a", "#ffffff", "#e8e0d0"] });

const meta = {
  slug: "houseboat-backwater-dusk",
  name: "Houseboat Backwater Dusk",
  category: "india",
  note: "A thatched rice-barge houseboat glides down the palm-lined backwaters at dusk, its windows lit, as a fisherman casts his net from a canoe and egrets fly home.",
  tags: ["kerala", "backwaters", "houseboat", "palms", "dusk", "canal", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the houseboat: long hull, a curved woven-thatch roof, lit windows, gliding right to left
    const x = W - across(t, 3.5, 0.4, W, 50), y = 80;
    for (let k = 3; k < 30; k++) f.add(x + 40 + k, y + 1, "#e8e0d0", (1 - k / 30) * 0.4, WATER);
    for (let i = -2; i <= 42; i++) { const lift = i < 4 ? (4 - i) * 0.8 : i > 38 ? (i - 38) * 0.6 : 0; f.rect(x + i, y - 2 - lift, x + i + 1, y + 1, "#8a5a32"); }
    for (let i = 2; i <= 38; i++) { const arc = Math.sin(((i - 2) / 36) * Math.PI) * 4; f.rect(x + i, y - 10 - arc, x + i + 1, y - 7, i % 3 ? "#c89a5a" : "#a8783e"); }
    for (let i = 5; i < 36; i += 4) f.rect(x + i, y - 6, x + i + 2, y - 3, "#ffd27a");
    // a fisherman in his canoe casting the net in a wide circle
    const cx = 50, cy = 90, p = (t % 6) / 6;
    f.rect(cx - 8, cy, cx + 9, cy + 1, "#1e1814");
    f.rect(cx, cy - 6, cx + 1, cy, "#1e1814"); f.put(cx, cy - 7, "#1e1814");
    if (p > 0.2 && p < 0.75) { const r = (p - 0.2) * 22; for (let a = 0; a < 24; a++) f.add(cx + 4 + Math.cos(a / 3.8) * r * 1.5, cy - 4 + Math.sin(a / 3.8) * r * 0.4 + (p - 0.2) * 8, "#e8e0d0", 0.7); }
    const sw = Math.sin(t * 0.8) * 0.7;
    palm(f, 182, 100, 30, { lean: -0.3, c: "#1e1814", sway: sw, fronds: 8 });
    birds(f, t, { n: 5, y: 34, period: 13, c: "#ffffff", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"howrah-bridge-dawn":()=>{
/* howrah-bridge-dawn: the great steel cantilever bridge over the river at a hazy dawn, buses and yellow taxis crossing, country boats below, hand-built.
 * Painted once: the soft dawn sky with the sun low and red-gold in the haze, the far city shore, the
 * bridge's two towering trusses and the hanging span between them, the river catching the light, the
 * bathing ghat steps on the near bank. Each frame runs traffic across the deck, rows country boats and
 * a ferry across the river, walks bathers down the ghat and flies a flock of pigeons. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, boat, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CITY = 2, BRIDGE = 3, RIVER = 4, GHAT = 5;
const WL = 66, DECK = 52;

const base = new Canvas();
base.sky([[0, "#8a9ab8"], [0.55, "#e0c0b0"], [1, "#f8dcb0"]], SKY, 0, WL + 1);
base.glow(150, 44, 5, 34, "#fff0c8", 0.65, SKY);
// the far shore: the city low and hazy
for (let x = 0; x < W; x++) { const h = 4 + Math.abs(Math.sin(x * 0.37) * 4) + (x % 13 < 2 ? 4 : 0); base.rect(x, WL - h, x + 1, WL + 1, "#b8a8b0", CITY); }
// the bridge: two great towers of crossed steel, the cantilever arms reaching to the hanging span
const truss = (x0, x1, top, bot) => {
  base.line(x0, bot, x0, top, "#5a5560", 2, BRIDGE); base.line(x1, bot, x1, top, "#5a5560", 2, BRIDGE);
  for (let k = 0; k < 4; k++) { const y0 = lerp(top, bot, k / 4), y1 = lerp(top, bot, (k + 1) / 4); base.line(x0, y0, x1, y1, "#6a6570", 1, BRIDGE); base.line(x1, y0, x0, y1, "#6a6570", 1, BRIDGE); }
};
truss(40, 50, 14, WL); truss(142, 152, 14, WL);
// the top chords: curving down from each tower top to the deck and up again, a lattice between them and the deck
const chord = (x) => { const towers = [45, 147]; let y = DECK; for (const tx of towers) { const d = Math.abs(x - tx); if (d < 50) y = Math.min(y, 14 + (d / 50) ** 1.4 * 30); } return y; };
for (let x = 0; x < W; x++) { const y = chord(x); base.rect(x, y, x + 1, y + 2, "#4a4550", BRIDGE); if (x % 6 === 0) base.line(x, y + 2, x + 3, DECK, "#6a6570", 1, BRIDGE); if (x % 6 === 3) base.line(x, y + 2, x - 3, DECK, "#6a6570", 1, BRIDGE); }
base.rect(0, DECK, W, DECK + 3, "#4a4550", BRIDGE);
// the river, catching the dawn
base.rect(0, WL, W, H, (x, y) => { const road = Math.exp(-((x - 150) ** 2) / (40 + (y - WL) * 30)); return mix(mix(hex("#c8b0b0"), hex("#7a7a90"), clamp((y - WL) / 40)), hex("#fff0c8"), clamp(road * 0.8)); }, RIVER);
// the reflection of the towers, broken by the current
for (let y = WL; y < H; y++) for (const tx of [44, 146]) for (let k = 0; k < 10; k++) if (Math.sin(y * 1.3 + k) > -0.2) base.add(tx + k + Math.sin(y * 0.8) * 1.5, y, "#5a5560", 0.35 * (1 - (y - WL) / 42), RIVER);
// the bathing ghat in the near corner, stepped
for (let k = 0; k < 7; k++) base.rect(0, 92 + k * 2, 50 - k * 4, 94 + k * 2, k % 2 ? "#c8b49a" : "#e0ccb0", GHAT);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f2c84a", "#e86a4a", "#3a6aa8", "#2a2620", "#f4f0e8", "#e8c8a0", "#5a4030"] });

const meta = {
  slug: "howrah-bridge-dawn",
  name: "Howrah Bridge Dawn",
  category: "india",
  note: "Buses and yellow taxis cross the great steel cantilever bridge in a hazy dawn as country boats and a ferry work the river below and bathers walk down the ghat.",
  tags: ["howrah-bridge", "kolkata", "bridge", "hooghly", "river", "dawn", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // traffic across the deck both ways: yellow taxis, red buses, carts
    for (let i = 0; i < 9; i++) {
      const dir = i % 2 ? 1 : -1, sp = [9, 6, 11, 5, 8][i % 5], w = i % 3 === 1 ? 7 : 3, c = i % 3 === 1 ? "#e86a4a" : "#f2c84a";
      const x = dir > 0 ? ((t * sp + i * 41) % (W + 20)) - 10 : W + 10 - ((t * sp + i * 41) % (W + 20));
      f.rect(x, DECK - (w > 3 ? 3 : 2), x + w, DECK, c);
    }
    // country boats and a ferry crossing
    boat(f, ((t * 3) % (W + 20)) - 10, 84, 10, { hull: "#5a4030", sail: "#f4f0e8", sailH: 7, dir: 1 });
    boat(f, W + 10 - ((t * 2 + 80) % (W + 20)), 76, 7, { hull: "#5a4030", dir: -1 });
    const fx = W + 20 - ((t * 4) % (W + 40));
    f.rect(fx - 9, 96, fx + 9, 99, "#f4f0e8"); f.rect(fx - 7, 93, fx + 6, 96, "#3a6aa8"); f.rect(fx - 9, 99, fx + 9, 100, "#2a2620");
    for (let k = 1; k < 14; k++) f.add(fx + 9 + k * 1.4, 99 + (k % 2), "#ffffff", (1 - k / 14) * 0.5, RIVER);
    // bathers walking down the ghat steps
    for (let i = 0; i < 2; i++) { const p = ((t / 20) + i * 0.5) % 1, x = lerp(4, 30, p), y = Math.round(92 + p * 12); person(f, x, y, { body: i ? "#f4f0e8" : "#e86a4a", head: "#5a4030", step: Math.floor(t * 3 + i) }); }
    birds(f, t, { n: 7, y: 24, period: 15, c: "#2a2620", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"india-gate-evening":()=>{
/* india-gate-evening: the great memorial arch at dusk, its lamps coming on, families on the lawns and balloon sellers along the avenue, hand-built.
 * Painted once: the dusk sky, the arch of pale sandstone with its cornice and dome-topped crown, the
 * canopy behind it, the long avenue and the lawns either side with their lamp posts. Each frame walks
 * families along the avenue, bobs the balloon sellers' bunches, lights the lamps one by one, runs the
 * fountain and flies birds home. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ARCH = 2, TREES = 3, LAWN = 4, ROAD = 5;
const CX = 96, GROUND = 70;

const base = new Canvas();
base.sky([[0, "#3a4a80"], [0.5, "#9a7aa8"], [0.85, "#f0a88a"], [1, "#ffd0a0"]], SKY, 0, GROUND + 1);
// the trees along the avenue, dark and low
for (let x = 0; x < W; x++) { const top = GROUND - 6 - fbm(x / 5, 2, 3, 4) * 6; for (let y = Math.floor(top); y < GROUND + 1; y++) base.put(x, y, mix(hex("#4a4a5a"), hex("#3a3a4a"), (y - top) / 12), TREES); }
// the arch: tall piers, the vaulted opening, the cornice and the stepped crown with its shallow dome
base.rect(CX - 22, 20, CX + 23, GROUND + 1, (x, y) => mix(hex("#f4e0c8"), hex("#c0a088"), clamp((x - CX + 22) / 45 * 0.8 + (Math.sin(y * 1.1) > 0.85 ? 0.08 : 0))), ARCH);
for (let y = 32; y < GROUND + 1; y++) for (let x = CX - 10; x <= CX + 10; x++) { if (y < 42 && Math.hypot(x - CX, y - 42) > 10) continue; base.put(x, y, mix(hex("#9a7a8a"), hex("#6a5a6a"), (y - 32) / 40), ARCH); }
base.rect(CX - 24, 26, CX + 25, 29, "#fff0dc", ARCH);
base.rect(CX - 16, 14, CX + 17, 20, (x) => mix(hex("#f4e0c8"), hex("#c0a088"), (x - CX + 16) / 33), ARCH);
base.rect(CX - 10, 10, CX + 11, 14, (x) => mix(hex("#f4e0c8"), hex("#c0a088"), (x - CX + 10) / 21), ARCH);
base.ellipse(CX, 10, 7, 3, "#e8d4bc", ARCH);
for (const x of [CX - 18, CX + 14]) base.rect(x, 34, x + 4, 36, "#8a6a7a", ARCH);
// the lawns and the long avenue running toward us
base.rect(0, GROUND, W, H, (x, y) => mix(hex("#6a8a5a"), hex("#3a5a3a"), clamp((y - GROUND) / 40 + fbm(x / 6, y / 3, 2, 3) * 0.2)), LAWN);
base.poly([[CX - 24, GROUND], [CX + 25, GROUND], [CX + 70, H], [CX - 70, H]], (x, y) => mix(hex("#c8b8b0"), hex("#9a8a90"), (y - GROUND) / 38), ROAD);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#ffd27a", "#fff4c8", "#e86a7a", "#f2c84a", "#3a6aa8", "#8ad06a", "#2a2630", "#e8c8a0"] });

const meta = {
  slug: "india-gate-evening",
  name: "India Gate Evening",
  category: "india",
  note: "The great memorial arch glows at dusk as its lamps come on, families stroll the long avenue and balloon sellers' bunches bob over the lawns.",
  tags: ["india-gate", "delhi", "memorial", "arch", "dusk", "families", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const LAMPS = [[20, 78], [44, 74], [148, 74], [172, 78], [8, 92], [184, 92]];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // lamp posts lighting up one after another as the dusk deepens, then all off at the loop
    const lit = Math.floor((t % 30) / 3);
    LAMPS.forEach(([x, y], i) => {
      f.rect(x, y - 12, x + 1, y, "#2a2630");
      if (i < lit) { f.glow(x, y - 13, 1, 6, "#ffd27a", 0.5); f.put(x, y - 13, "#fff4c8"); } else f.put(x, y - 13, "#9a8a90");
    });
    // the fountain jets in front of the arch
    for (const fx of [CX - 34, CX + 34]) for (let k = 0; k < 10; k++) { const s = ((t * 1.2 + k / 10) % 1), h = Math.sin(s * Math.PI) * 8; f.add(fx + (s - 0.5) * 6, GROUND + 2 - h, "#ffffff", 0.75); }
    // families strolling along the avenue
    for (let i = 0; i < 8; i++) {
      const p = ((t / 30) + i / 8) % 1, up = i % 2 === 0, u = up ? p : 1 - p, y = Math.round(lerp(H - 2, GROUND + 4, u)), x = CX + (i % 4 - 1.5) * lerp(30, 12, u);
      person(f, x, y, { body: ["#e86a7a", "#ffffff", "#f2c84a", "#3a6aa8"][i % 4], head: "#5a4040", legs: "#2a2630", step: Math.floor(t * 3 + i) });
    }
    // balloon sellers with their bobbing bunches
    for (const [x, y] of [[30, 96], [160, 98]]) {
      person(f, x, y, { body: "#ffffff", head: "#5a4040", step: 0 });
      for (let k = 0; k < 6; k++) { const bx = x + (k - 2.5) * 2 + Math.sin(t * 1.5 + k) * 0.8, by = y - 12 - (k % 2) * 2 + Math.sin(t * 2 + k * 1.3) * 0.8; f.line(x, y - 3, bx, by + 1, "#9a8a90", 1); f.ellipse(bx, by, 1.2, 1.5, ["#e86a7a", "#f2c84a", "#8ad06a", "#3a6aa8", "#ffffff", "#e86a7a"][k]); }
    }
    birds(f, t, { n: 7, y: 14, period: 16, c: "#2a2630", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"kolkata-tram-morning":()=>{
/* kolkata-tram-morning: an old two-car tram rattling down a street of weathered colonial buildings at morning, yellow taxis and a hand-pulled rickshaw alongside, hand-built.
 * Painted once: the hazy morning sky, the row of tall old buildings in faded pastels with green shutters,
 * iron balconies and shop awnings, the tram wires strung across on their poles, the street with its
 * rails, and a tea stall on the corner. Each frame runs the tram along the rails with its trolley pole
 * on the wire, passes taxis both ways, pulls a rickshaw by, steams the tea stall's kettle and flies crows. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, smoke, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FACADE = 2, WIRE = 3, STREET = 4, STALL = 5;
const KERB = 74, RAIL = 92, WIREY = 30;

const base = new Canvas();
base.sky([[0, "#a8bcd0"], [1, "#ece4d4"]], SKY, 0, 40);
// the buildings: tall, faded pastel, weathered, green shutters, iron balconies, awnings over the shops
const R = rng(17), TINTS = ["#f0dcb4", "#ecc4a8", "#d0dcc0", "#dccce0", "#f0e0c8", "#e0c8b0"];
for (let x = 0; x < W; ) {
  const w = 26 + Math.floor(R() * 18), top = 10 + Math.floor(R() * 18), c = hex(TINTS[Math.floor(R() * TINTS.length)]);
  base.rect(x, top, x + w, KERB, (xx, yy) => mix(c, hex("#8a7a6a"), clamp(noise2(xx / 3, yy / 7, x) * 0.35 + (Math.sin(xx * 2.1) > 0.9 ? 0.15 : 0))), FACADE);
  base.rect(x, top, x + w, top + 2, mix(c, hex("#ffffff"), 0.3), FACADE);
  for (let y = top + 5; y < KERB - 16; y += 11) {
    for (let wx = x + 3; wx + 4 < x + w - 1; wx += 7) { base.rect(wx, y, wx + 4, y + 7, "#3a3430", FACADE); base.rect(wx - 1, y, wx, y + 7, "#6a9a72", FACADE); base.rect(wx + 4, y, wx + 5, y + 7, "#6a9a72", FACADE); }
    base.rect(x + 1, y + 7, x + w - 1, y + 8, "#4a4440", FACADE);
    for (let bx = x + 1; bx < x + w - 1; bx += 2) base.put(bx, y + 6, "#4a4440", FACADE);
  }
  base.rect(x + 1, KERB - 14, x + w - 1, KERB - 12, R() < 0.5 ? "#e88a6a" : "#5a9ac8", FACADE);
  base.rect(x + 2, KERB - 12, x + w - 2, KERB, "#4a3a30", FACADE);
  x += w + 1;
}
// the pavement and the street with its rails
base.rect(0, KERB, W, KERB + 4, "#c8bcac", STREET);
base.rect(0, KERB + 4, W, H, (x, y) => mix(hex("#a8a094"), hex("#8a8278"), clamp((y - KERB) / 40 + fbm(x / 8, y / 3, 2, 3) * 0.2)), STREET);
for (const y of [RAIL, RAIL + 6]) base.rect(0, y, W, y + 1, "#d8d0c4", STREET);
// tram wires on their poles
for (const px of [20, 120]) base.rect(px, WIREY - 2, px + 1, KERB + 2, "#3a3430", WIRE);
base.rect(0, WIREY, W, WIREY + 1, "#3a3430", WIRE);
// the tea stall on the corner: a little cart under an awning, kettle on the stove
base.rect(4, 62, 24, 74, "#a8805a", STALL); base.rect(2, 58, 26, 61, "#e8c86a", STALL); base.rect(10, 59, 16, 62, "#3a3430", STALL);

balance(base, 0.4);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#f2c84a", "#2a2420", "#5a8ad0", "#f4ecd8", "#e86a4a", "#e8c8a0", "#d8d0c8"] });

const meta = {
  slug: "kolkata-tram-morning",
  name: "Kolkata Tram Morning",
  category: "india",
  note: "An old two-car tram rattles down a street of weathered colonial buildings at morning, its pole on the wire, as yellow taxis pass, a rickshaw puller runs by and the tea stall's kettle steams.",
  tags: ["kolkata", "tram", "yellow-taxi", "rickshaw", "street", "colonial", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    smoke(f, t, 14, 57, { c: "#d8d0c8", n: 6, rise: 6, drift: 2, size: 2, a: 0.5, seed: 3 });
    // the tram: two cream cars with a blue band, windows full of passengers, the trolley pole up to the wire (40 s)
    const tx = ((t * 6 + 60) % (W + 110)) - 100;
    for (const [cx, len] of [[tx, 40], [tx + 42, 40]]) {
      f.rect(cx, RAIL - 22, cx + len, RAIL + 1, "#f4ecd8"); f.rect(cx, RAIL - 6, cx + len, RAIL - 2, "#5a8ad0"); f.rect(cx, RAIL - 23, cx + len, RAIL - 22, "#5a8ad0");
      for (let wx = cx + 3; wx + 5 < cx + len; wx += 7) { f.rect(wx, RAIL - 19, wx + 5, RAIL - 11, "#3a3430"); f.put(wx + 2, RAIL - 15, "#e8c8a0"); f.put(wx + 2, RAIL - 14, ["#e86a4a", "#ffffff", "#f2c84a"][(((wx >> 3) % 3) + 3) % 3]); }
      for (const wx of [cx + 6, cx + len - 8]) { f.rect(wx, RAIL + 1, wx + 3, RAIL + 3, "#2a2420"); }
    }
    f.line(tx + 30, RAIL - 23, tx + 46, WIREY + 1, "#2a2420", 1);
    // taxis both ways, rounded yellow cars
    for (let i = 0; i < 3; i++) {
      const dir = i % 2 ? -1 : 1, y = dir > 0 ? 107 : 102, x = dir > 0 ? ((t * (14 + i * 4) + i * 90) % (W + 30)) - 15 : W + 15 - ((t * 16 + i * 90) % (W + 30));
      f.rect(x - 8, y - 4, x + 8, y, "#f2c84a"); f.rect(x - 4, y - 7, x + 4, y - 4, "#f2c84a"); f.rect(x - 3, y - 6, x + 3, y - 4, "#3a3430");
      for (const wx of [-5, 5]) f.rect(x + wx - 1, y, x + wx + 2, y + 2, "#2a2420");
    }
    // a hand-pulled rickshaw: the puller running between the shafts, big wheel, a passenger under the hood
    const rx = W + 20 - ((t * 5 + 40) % (W + 40)), ry = 100, st = Math.floor(t * 5) % 2;
    for (let a = 0; a < 14; a++) f.put(rx + 4 + Math.cos(a / 14 * Math.PI * 2) * 3.5, ry - 3 + Math.sin(a / 14 * Math.PI * 2) * 3.5, "#2a2420");
    f.rect(rx + 1, ry - 10, rx + 8, ry - 5, "#2a2420"); f.put(rx + 4, ry - 7, "#e8c8a0"); f.put(rx + 4, ry - 6, "#ffffff");
    f.line(rx + 1, ry - 5, rx - 8, ry - 4, "#6a4a30", 1);
    person(f, rx - 9, ry, { body: "#ffffff", head: "#6a4a30", legs: "#6a4a30", step: st });
    // people on the pavement and crows over the wires
    for (let i = 0; i < 4; i++) { const x = ((t * 2.5 + i * 47) % (W + 10)) - 5; person(f, i % 2 ? x : W - x, KERB + 3, { body: ["#e86a4a", "#ffffff", "#5a8ad0", "#f2c84a"][i], head: "#6a4a30", step: Math.floor(t * 3 + i) }); }
    birds(f, t, { n: 4, y: 20, period: 15, c: "#2a2420", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"ladakh-crag-monastery":()=>{
/* ladakh-crag-monastery: a whitewashed monastery stacked up a rocky crag in the high desert, prayer flags flapping, hand-built.
 * A static scene (deep blue high sky, snow peaks, bare ochre mountains, the crag with
 * the monastery's whitewashed and maroon-banded buildings, chortens) is painted once;
 * each frame adds drifting cloud, a vulture circling and strings of prayer flags
 * rippling in the wind. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#3a70c8", "#4a7ece", "#5a8cd4", "#7aa8e0", "#a8c8ea", 8],
  ["#c8d4e4", "#a8b8d0", 2],
  ["#d0d8e0", "#b0bccc", "#8a9ab4", "#6a7a98", 4],
  ["#e8c088", "#d0a870", "#b08a5c", "#8e6c48", "#5e4430", 6],
  ["#c8c2b8", "#a8a298", "#86827a", 3],
  ["#8a2a2a", "#5a1e22", 2],
  ["#141010", 1],
  ["#d8a030", "#fff0c8", "#fffaf0", 3],
  ["#2a6ad0", "#d8d8d0", "#c83a2a", "#2a9a4a", "#e8c030", 5],
]);

const meta = {
  slug: "ladakh-crag-monastery", name: "Crag Monastery Flags", category: "india",
  note: "A whitewashed monastery climbs a rocky crag below snow peaks in the high desert while strings of prayer flags ripple in the wind.",
  tags: ["ladakh", "monastery", "prayer-flags", "mountains", "himalaya", "india", "halftone", "landmark"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  const sky = new Uint8Array(W * H);
  // 1. deep blue high-altitude sky
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { put(x, y, ramp([[0, "#3a70c8"], [0.4, "#5a8cd4"], [0.75, "#7aa8e0"], [1, "#a8c8ea"]], y / 56)); sky[y * W + x] = 1; }
  // 2. snow peaks: ridged, lit from the left
  const peak = (x) => 52 - 26 * Math.max(0, 1 - Math.abs(x - 40) / 46) - 20 * Math.max(0, 1 - Math.abs(x - 158) / 40) - 6 * fbm(x / 9, 2, 3, 4);
  for (let x = 0; x < W; x++) for (let y = Math.floor(peak(x)); y < H; y++) {
    const slope = peak(x + 1) - peak(x - 1), snow = y < 46 + 6 * noise2(x / 5, 1, 3) - (y - peak(x)) * 0.2;
    const lit = slope > 0 ? 0.9 : 0.35;
    put(x, y, snow ? mix(hex("#6a7a98"), hex("#d0d8e0"), lit + noise2(x / 3, y / 2, 2) * 0.2) : hex("#6a7a98"));
    sky[y * W + x] = 0;
  }
  // 3. bare ochre mountains in front
  const brown = (x) => 60 + 8 * Math.sin(x / 23 + 2) - 6 * fbm(x / 14, 5, 3, 6);
  for (let x = 0; x < W; x++) for (let y = Math.floor(brown(x)); y < H; y++) {
    const slope = brown(x + 1) - brown(x - 1), n = fbm(x / 7, y / 5, 3, 8);
    put(x, y, mix(hex(slope > 0 ? "#e8c088" : "#d0a870"), hex("#b08a5c"), clamp((y - brown(x)) / 50 + (n - 0.5) * 0.6)));
    sky[y * W + x] = 0;
  }
  // 4. the crag: a steep rock pinnacle, lit on its left face
  const crag = [[44, H], [62, 82], [74, 62], [86, 44], [96, 32], [106, 34], [118, 50], [130, 66], [146, 84], [160, H]];
  for (let y = 28; y < H; y++) for (let x = 40; x < 164; x++) if (inPoly(x + 0.5, y + 0.5, crag)) {
    const n = fbm(x / 4, y / 4, 3, 11), face = x < 101 ? 0.65 : 0.25;
    put(x, y, mix(hex("#8e6c48"), hex("#e8c088"), clamp(face + (n - 0.5) * 0.9)));
    sky[y * W + x] = 0;
  }
  // 5. the monastery: whitewashed blocks stacked up the crag, maroon parapet bands, dark windows
  const B = [[88, 30, 112, 44], [76, 42, 98, 53], [102, 44, 124, 55], [66, 54, 90, 64], [94, 56, 116, 66], [118, 58, 138, 68], [58, 66, 80, 76], [84, 68, 108, 78], [112, 70, 134, 80], [136, 72, 150, 82]];
  for (const [x0, y0, x1, y1] of B) {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0); put(x, y, hex(u > 0.78 ? "#86827a" : u > 0.6 ? "#a8a298" : "#c8c2b8")); }
    rect(x0, y0, x1, y0 + 2, hex("#8a2a2a")); rect(x0 - 1, y0 - 1, x1 + 1, y0, hex("#5a1e22"));
    for (let y = y0 + 4; y < y1 - 2; y += 4) for (let x = x0 + 3; x < x1 - 3; x += 6) { rect(x, y + 1, x + 2, y + 3, hex("#141010")); rect(x - 1, y, x + 3, y + 1, hex("#8a2a2a")); }
  }
  // the top shrine: a maroon prayer hall, a victory banner and a gilded finial
  rect(94, 24, 106, 31, hex("#8a2a2a")); rect(93, 23, 107, 24, hex("#d8a030")); rect(98, 26, 102, 31, hex("#141010"));
  rect(90, 26, 92, 31, hex("#5a1e22")); rect(108, 26, 110, 31, hex("#5a1e22"));
  rect(99, 19, 101, 23, hex("#d8a030")); put(100, 18, hex("#fffaf0")); put(99, 18, hex("#fff0c8")); put(100, 17, hex("#fff0c8"));
  // stairs zig-zagging up between the buildings
  for (let k = 0; k < 30; k++) put(70 + k * 0.6 + (Math.floor(k / 6) % 2 ? 6 - (k % 6) : k % 6), 88 - k * 0.9, hex("#c8c2b8"));
  // chortens at the foot: white stupas
  const chorten = (cx, by, s) => {
    rect(cx - 3 * s, by - 2 * s, cx + 3 * s + 1, by, hex("#c8c2b8"));
    for (let y = 0; y < 3 * s; y++) { const w = Math.round(Math.sqrt(Math.max(0, (3 * s) ** 2 - (y - 1.5 * s) ** 2 * 1.6)) * 0.8); rect(cx - w, by - 2 * s - y - 1, cx + w + 1, by - 2 * s - y, hex(y > s ? "#c8c2b8" : "#a8a298")); }
    rect(cx, by - 7 * s, cx + 1, by - 5 * s, hex("#d8a030"));
  };
  chorten(24, 96, 2); chorten(36, 98, 1); chorten(170, 98, 2); chorten(182, 99, 1);
  // ground in front
  for (let y = 96; y < H; y++) for (let x = 0; x < W; x++) if (!(x > 44 && x < 160 && y < 100)) put(x, y, mix(hex("#d0a870"), hex("#b08a5c"), noise2(x / 4, y / 2, 12) * 0.7));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#141010"), STR = hex("#3e2c20");
  const FLAGS = ["#2a6ad0", "#d8d8d0", "#c83a2a", "#2a9a4a", "#e8c030"].map(hex);
  const strings = [
    { x0: -2, y0: 14, x1: 86, y1: 26, sag: 10, n: 13, ph: 0 },
    { x0: 194, y0: 22, x1: 112, y1: 30, sag: 8, n: 12, ph: 1.5 },
    { x0: -2, y0: 58, x1: 52, y1: 92, sag: 6, n: 8, ph: 3 },
    { x0: 194, y0: 64, x1: 150, y1: 94, sag: 5, n: 7, ph: 4.5 },
  ];
  return (t) => {
    out.set(base);
    // clouds drifting over the peaks
    for (let y = 2; y < 40; y++) for (let x = 0; x < W; x++) { if (!sky[y * W + x]) continue; const n = fbm(x / 22 - t * 0.2, y / 6, 3, 3); if (n > 0.6) add(x, y, hex(n > 0.68 ? "#c8d4e4" : "#a8b8d0"), clamp((n - 0.6) * 4) * 0.85); }
    // a vulture circling high over the crag
    const va = t * 0.35, vx = 100 + Math.cos(va) * 40, vy = 12 + Math.sin(va) * 6, tilt = Math.cos(va);
    for (let k = -5; k <= 5; k++) put(vx + k, vy + Math.abs(k) * 0.25 * (k * tilt > 0 ? 1.4 : 0.6), INK);
    put(vx, vy + 1, INK); put(vx + 1, vy + 1, INK);
    // prayer flags: square flags hanging below each string, rippling with a wave that runs down it
    for (const s of strings) {
      const pts = 120;
      for (let i = 0; i <= pts; i++) { const u = i / pts, x = lerp(s.x0, s.x1, u), y = lerp(s.y0, s.y1, u) + Math.sin(u * Math.PI) * s.sag + Math.sin(t * 2 + u * 9 + s.ph) * 0.5; put(x, y, STR); put(x, y + 1, STR); }
      for (let k = 0; k < s.n; k++) {
        const u = (k + 0.5) / s.n, x = lerp(s.x0, s.x1, u), y = lerp(s.y0, s.y1, u) + Math.sin(u * Math.PI) * s.sag + Math.sin(t * 2 + u * 9 + s.ph) * 0.5;
        const wave = Math.sin(t * 6 - k * 0.9 + s.ph), lift = Math.sin(t * 4.3 - k * 1.3 + s.ph);
        const fw = 5 + Math.round(wave), fh = 6 - Math.round(Math.max(0, lift) * 2);
        const col = FLAGS[k % 5];
        for (let j = 0; j < fh; j++) {
          const sk = Math.round(wave * j * 0.5); // the free edge swings
          for (let i = 0; i < fw; i++) put(Math.round(x) - 1 + i + sk, Math.round(y) + 1 + j, (i + j) % 3 === 0 ? mix(col, hex("#141010"), 0.15) : col);
        }
      }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"lake-palace-udaipur":()=>{
/* lake-palace-udaipur: the white marble palace floating on the lake at sunset, the city palace and the Aravalli hills behind, hand-built.
 * Painted once: the sunset sky, the hills, the long city palace on the shore with its towers and
 * balconies, the lake, the island palace with domed pavilions and arches, mirrored in the still water.
 * Each frame adds boats ferrying across with their wakes, pigeons wheeling and the lamps coming on. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, dome, arch, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, SHORE = 3, LAKE = 4, PALACE = 5;
const WL = 62, PX = 104;

const base = new Canvas();
base.sky([[0, "#5a5a98"], [0.45, "#d08aa0"], [0.8, "#f8a878"], [1, "#ffd498"]], SKY, 0, WL);
base.glow(40, 44, 5, 34, "#fff0c4", 0.6, SKY);
base.ridge({ base: 0.42, amp: 0.08, f: 3, seed: 6, top: "#a07898", bot: "#7a6088", depth: 12, m: HILL });
// the city palace along the far shore: long, many-towered, warm sandstone and white
const R = rng(5);
for (let x = 120; x < W; ) {
  const w = 6 + Math.floor(R() * 8), h = 10 + Math.floor(R() * 12);
  base.rect(x, WL - h, x + w, WL + 1, (xx) => mix(hex("#fff0dc"), hex("#c09080"), clamp((xx - x) / w * 0.7)), SHORE);
  for (let yy = WL - h + 3; yy < WL - 2; yy += 4) for (let xx = x + 1; xx < x + w - 1; xx += 3) base.rect(xx, yy, xx + 1, yy + 2, "#7a5060", SHORE);
  if (R() < 0.5) dome(base, x + w / 2, WL - h, w / 3, { c: "#fff4e4", shade: "#c09888", finial: "#d8a840", m: SHORE });
  x += w;
}
// the lake: sunset colours mirrored, the sun's path across it
base.rect(0, WL, W, H, (x, y) => {
  const u = (y - WL) / (H - WL), path = Math.exp(-((x - 40) ** 2) / (40 + u * 800));
  return mix(mix(hex("#e0a0a0"), hex("#6a6090"), clamp(u * 1.1)), hex("#ffe0a8"), clamp(path * 0.8));
}, LAKE);
// the island palace: a long white building at water level with arched galleries and domed chhatris
base.rect(PX - 44, 66, PX + 45, 80, (x) => mix(hex("#ffffff"), hex("#c8b4c0"), clamp((x - PX + 44) / 89 * 0.7)), PALACE);
for (let x = PX - 40; x < PX + 40; x += 6) arch(base, x, 70, 4, 8, "#8a6a7a", PALACE);
base.rect(PX - 30, 56, PX + 31, 66, (x) => mix(hex("#ffffff"), hex("#c8b4c0"), clamp((x - PX + 30) / 61 * 0.7)), PALACE);
for (let x = PX - 26; x < PX + 26; x += 5) arch(base, x, 59, 3, 6, "#9a7a8a", PALACE);
for (const [x, r] of [[PX - 24, 4], [PX, 6], [PX + 24, 4], [PX - 38, 3], [PX + 38, 3]]) dome(base, x, x === PX ? 56 : 66 - (Math.abs(x - PX) < 30 ? 10 : 0), r, { c: "#ffffff", shade: "#c0b0c4", finial: "#e8b840", m: PALACE });
// mirrored in the still lake
const snap = new Canvas().copy(base);
for (let x = 0; x < W; x++) for (let y = 80; y < H; y++) {
  const sy = 2 * 80 - y;
  if (snap.maskAt(x, sy) === PALACE) base.put(x, y, mix(snap.get(x, sy), snap.get(x, y), clamp(0.4 + (y - 80) / 50)), LAKE);
}
for (let x = 0; x < W; x++) for (let y = WL + 1; y < 74; y++) {
  const sy = 2 * WL - y;
  if (snap.maskAt(x, sy) === SHORE && snap.maskAt(x, y) === LAKE) base.put(x, y, mix(snap.get(x, sy), snap.get(x, y), 0.5), LAKE);
}

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#ffd27a", "#1e1820", "#e84a3a", "#f4e8dc"] });

const meta = {
  slug: "lake-palace-udaipur",
  name: "Lake Palace Udaipur",
  category: "india",
  note: "The white marble palace floats on the lake at sunset below the long city palace and the Aravalli hills, mirrored in the water as boats ferry across.",
  tags: ["udaipur", "rajasthan", "palace", "lake", "sunset", "india", "halftone", "boats"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.25, 0.32, 0.18, 1.2, "#f4b098", 0.45], [0.75, 0.26, 0.3, 1, "#c890a8", 0.35]], SKY, 0.7);
    // boats ferrying to the palace, canopies striped
    for (const [ph, y, dir] of [[0.15, 90, 1], [0.6, 100, -1]]) {
      const u = across(t, 4, ph), x = dir > 0 ? u : W - u;
      for (let k = 2; k < 16; k++) f.add(x - dir * k, y + 1, "#f4e8dc", (1 - k / 16) * 0.5, LAKE);
      f.rect(x - 8, y - 1, x + 9, y + 1, "#f4e8dc"); f.put(x + 9 * dir, y - 2, "#f4e8dc");
      for (let i = -5; i <= 5; i++) f.put(x + i, y - 4, i % 2 ? "#e84a3a" : "#ffd27a");
      for (const i of [-5, 5]) f.rect(x + i, y - 3, x + i + 1, y - 1, "#1e1820");
    }
    // lamps along the palace galleries coming on
    const on = Math.min(1, (t % 18) / 12);
    for (let i = 0; i < 14; i++) if (i / 14 < on) f.put(PX - 39 + i * 6, 78, "#ffd27a");
    birds(f, t, { n: 6, y: 26, period: 14, c: "#1e1820", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"lands-end-sunrise":()=>{
/* lands-end-sunrise: sunrise at the land's end where three seas meet, a rock memorial and a towering stone statue on islets offshore, the crowd watching from the shore, hand-built.
 * Painted once: the sunrise sky glowing gold at the horizon, the sun just risen, the sea with the sun's
 * road across it, two rocky islets, one with the pillared memorial hall and its tower, one with the
 * great standing statue on its pedestal, the shore rocks where the crowd stands. Each frame rolls the
 * waves onto the rocks, ferries a boat out to the memorial, moves the crowd, lifts the sun's glow and
 * flies birds across. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, surf, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ISLE = 2, SEA = 3, SHORE = 4;
const HOR = 54, SX = 96;

const base = new Canvas();
base.sky([[0, "#5a6aa8"], [0.5, "#d8a0a8"], [0.85, "#ffc888"], [1, "#fff0c0"]], SKY, 0, HOR + 1);
base.glow(SX, HOR - 4, 6, 40, "#fff4d0", 0.7, SKY);
// the sea, the sun's road across it
base.rect(0, HOR, W, H, (x, y) => { const u = (y - HOR) / 54, road = Math.exp(-((x - SX) ** 2) / (20 + u * 700)); return mix(mix(hex("#d8a8a0"), hex("#6a7aa0"), clamp(u * 1.4)), hex("#fff0c0"), clamp(road * (Math.sin(y * 2.1) > -0.3 ? 0.9 : 0.4))); }, SEA);
// the islets: low rocks
for (const [cx, w, top] of [[50, 30, 60], [140, 22, 62]]) for (let x = cx - w; x <= cx + w; x++) { const y0 = top - Math.max(0, 1 - Math.abs(x - cx) / w) * 4 + fbm(x / 3, cx, 2, 3) * 2; for (let y = Math.floor(y0); y < HOR + 10; y++) base.put(x, y, mix(hex("#7a6a70"), hex("#4a3e48"), clamp((y - y0) / 12)), ISLE); }
// the memorial: a pillared hall, its tiered tower, a smaller shrine beside it
base.rect(36, 48, 66, 58, "#9a8088", ISLE);
for (let x = 37; x < 66; x += 3) base.rect(x, 50, x + 1, 58, "#6a5460", ISLE);
for (let k = 0; k < 4; k++) base.rect(42 + k * 2, 44 - k * 4, 60 - k * 2, 48 - k * 4, k % 2 ? "#8a7078" : "#a08890", ISLE);
base.ellipse(51, 30, 3, 2, "#a08890", ISLE); base.put(51, 27, "#d8a040", ISLE);
base.rect(28, 52, 34, 58, "#8a7078", ISLE); base.poly([[27, 52], [35, 52], [31, 47]], "#8a7078", ISLE);
// the statue: a tall standing figure in robes on a high pedestal, one hand raised
base.rect(134, 50, 146, 62, "#7a6a70", ISLE);
base.rect(136, 24, 144, 50, (x) => mix(hex("#a08890"), hex("#6a5460"), (x - 136) / 8), ISLE);
base.ellipse(140, 20, 3, 4, "#9a8088", ISLE); base.rect(139, 15, 141, 17, "#9a8088", ISLE);
base.line(144, 30, 148, 24, "#8a7078", 2, ISLE); base.rect(147, 21, 149, 24, "#8a7078", ISLE);
// the shore rocks in front, where the crowd stands
for (let x = 0; x < W; x++) { const top = 94 + Math.sin(x / 9) * 2 + fbm(x / 4, 5, 2, 4) * 3; for (let y = Math.floor(top); y < H; y++) base.put(x, y, mix(hex("#8a7a78"), hex("#5a4a4a"), clamp((y - top) / 10 + noise2(x / 2, y / 2, 3) * 0.3)), SHORE); }

balance(base, 0.4);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#fff4d0", "#2a2228", "#f2c84a", "#e86a7a", "#f4f0e8", "#3a6aa8", "#f08a5a"] });

const meta = {
  slug: "lands-end-sunrise",
  name: "Lands End Sunrise",
  category: "india",
  note: "The sun rises where three seas meet at the land's end, a rock memorial and a towering stone statue on islets offshore as a ferry heads out and the crowd watches from the shore.",
  tags: ["kanyakumari", "sunrise", "memorial", "statue", "three-seas", "tamil-nadu", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the sun's disc just clear of the sea, its glow breathing out as it climbs
    const up = ((t % 40) / 40) * 3;
    f.glow(SX, HOR - 4 - up, 4, 6 + up * 2, "#fff4d0", 0.8, SKY);
    surf(f, t, HOR + 14, 94, { foam: "#f4f0e8", n: 4, period: 5.5, only: SEA, wob: 2 });
    // spray on the islet rocks
    for (const [cx, ph] of [[50, 0], [140, 2.5]]) { const q = ((t + ph) % 5) / 5; if (q > 0.6) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI, r = (q - 0.6) * 20; f.add(cx + Math.cos(a) * r * 1.6, HOR + 9 - Math.sin(a) * r * 0.6, "#ffffff", (1 - q) * 2); } }
    // the ferry heading out to the memorial and back (30 s)
    const p = (t % 30) / 30, u = p < 0.5 ? p * 2 : 2 - p * 2, x = lerp(110, 64, u), y = lerp(86, 66, u), dir = p < 0.5 ? -1 : 1;
    f.rect(x - 7, y - 1, x + 7, y + 1, "#f4f0e8"); f.rect(x - 5, y - 4, x + 4, y - 1, "#3a6aa8"); f.rect(x - 7, y + 1, x + 7, y + 2, "#2a2228");
    for (let k = 1; k < 12; k++) f.add(x - dir * (7 + k * 1.4), y + 1 + (k % 2), "#ffffff", (1 - k / 12) * 0.5, SEA);
    // the crowd along the shore, shifting and turning
    for (let i = 0; i < 16; i++) { const x = 6 + i * 12 + Math.round(Math.sin(t * 0.3 + i * 2) * 2), y = 97 + (i % 3); person(f, x, y, { body: ["#f08a5a", "#ffffff", "#e86a7a", "#f2c84a", "#3a6aa8"][i % 5], head: "#2a2228", legs: "#2a2228", step: Math.floor(t * 0.8 + i) }); }
    birds(f, t, { n: 6, y: 26, period: 15, c: "#2a2228", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"lattu-spinning-top":()=>{
/* lattu-spinning-top: a striped wooden top spins and wobbles inside a chalk ring on a dusty courtyard, kicking up dust. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract, TAU }=lib_kit;

const EARTH = gradient(["#3a2412", "#5a3a1c", "#7a5428", "#9a6e3a", "#b88a50"], 10);  // 0..9
const WALL = gradient(["#6a3a22", "#a05a34", "#c87a48", "#e0a06a"], 6);              // 10..15
const STRIPES = [
  ["#7a0a10", "#c81a24", "#ff4a4a"], ["#8a6a00", "#e0b000", "#ffe04a"],
  ["#0a5a2a", "#18a04a", "#5ae07a"], ["#0a2a7a", "#2058d0", "#5a9aff"],
];                                                                                    // 16..27
const NAMED = { nail: "#d0d4dc", nailD: "#7a808a", chalk: "#f4ecdc", shadow: "#24160a", dust: "#d8b888", string: "#f0e8d0", knob: "#4a2a14", knobL: "#8a5a30" };
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[28 + i]));

const meta = {
  slug: "lattu-spinning-top",
  name: "Lattu Spinning Top",
  category: "india",
  note: "A striped wooden lattu spins and wobbles on its iron nail inside a chalk ring on a dusty courtyard, flicking up dust, its string coiled nearby.",
  tags: ["lattu", "top", "india", "toy", "childhood", "loader"],
  cols: 80, rows: 30, fps: 24,
  palette: palette([...EARTH, ...WALL, ...STRIPES.flat(), ...Object.values(NAMED)]),
};

const H = 15;
function width(v) {                         // half width in cells at fraction v from the knob (0) to the tip (1)
  if (v < 0.1) return 1.6;
  if (v < 0.2) return 1.6 + ((v - 0.1) / 0.1) * 9.4;
  if (v < 0.28) return 11;
  if (v < 0.9) return 11 * Math.pow(1 - (v - 0.28) / 0.62, 0.85) + 0.8;
  return 0.7;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const bg = [];
  const HOR = 7;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y < HOR) {
      const brick = ((y % 2) ? (x + 3) % 8 : x % 8) === 0;
      const n = fbm(x * 0.2, y * 0.4, 2, 3);
      bg.push(brick ? ["▒", KEYS[10]] : [n > 0.55 ? "▓" : "█", KEYS[11 + Math.min(4, Math.floor(clamp(0.35 + y * 0.05 + (n - 0.5) * 0.6) * 5))]]);
    } else if (y === HOR) bg.push(["▀", KEYS[10]]);
    else {
      const n = fbm(x * 0.12, y * 0.35, 3, 5), p = fbm(x * 0.6, y * 1.1, 1, 8);
      const v = clamp(0.4 + ((y - HOR) / (rows - HOR)) * 0.4 + (n - 0.5) * 0.35);
      bg.push([n > 0.6 ? "▓" : "█", KEYS[Math.min(9, Math.floor(v * 10))]]);
    }
  }
  function SHC(v) { return v > 0.6 ? "█" : v > 0.4 ? "▓" : "▒"; }
  const r = rng(12);
  const dust = Array.from({ length: 22 }, () => ({ a: r() * TAU, s: 6 + r() * 10, ph: r() }));
  // coiled string lying on the ground
  const coil = [];
  for (let k = 0; k < 90; k++) { const a = k * 0.21; const rr = 0.8 + k * 0.045; coil.push([9 + Math.cos(a) * rr * 1.9, 25 + Math.sin(a) * rr * 0.75]); }
  for (let k = 0; k < 10; k++) coil.push([15 + k * 1.2, 27 + Math.sin(k * 0.8) * 0.6]);

  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // chalk ring
    for (let k = 0; k < 120; k++) { const a = (k / 120) * TAU; if (k % 4 !== 3) g.set(42 + Math.cos(a) * 30, 22.5 + Math.sin(a) * 5.5, "▓", K.chalk); }
    for (const [x, y] of coil) g.set(x, y, "█", K.string);
    // precession path of the tip and the wobble of the axis
    const tipx = 42 + Math.sin(t * 0.55) * 9 + Math.sin(t * 1.3) * 2;
    const tipy = 24 + Math.sin(t * 0.9) * 1.6;
    const wob = 0.08 + 0.06 * (0.5 + 0.5 * Math.sin(t * 0.37));
    const tilt = Math.sin(t * 5.2) * wob + Math.sin(t * 0.55 + 1) * 0.06;
    const spin = t * 2.6;
    // shadow
    for (let dx = -10; dx <= 10; dx++) {
      const w = 1 - (dx / 10) ** 2;
      g.set(tipx + dx + 3, tipy, w > 0.3 ? "█" : "▓", K.shadow);
      if (w > 0.5) g.set(tipx + dx + 2, tipy + 1, "▓", K.shadow);
    }
    // dust flicks from the tip
    for (const d of dust) {
      const ph = fract(t * 0.9 + d.ph);
      const rr = ph * d.s;
      const a = d.a + t * 0.3;
      g.set(tipx + Math.cos(a) * rr * 1.6, tipy + Math.sin(a) * rr * 0.35 - Math.sin(ph * Math.PI) * 1.5, ph < 0.5 ? "▓" : "▒", ph < 0.6 ? K.dust : KEYS[9]);
    }
    // the top: axis from tip upward, tilted; sample cells in its bounding box
    const ax = Math.sin(tilt), ay = -Math.cos(tilt);        // unit axis in (x, 2y) space, pointing up
    const L = H * 2;                                          // length in (x, 2y) units
    const x0 = Math.floor(tipx - 16), x1 = Math.ceil(tipx + 16);
    const y0 = Math.floor(tipy - H - 3), y1 = Math.ceil(tipy);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - tipx, py = (y + 0.5 - tipy) * 2;
      const along = px * ax + py * ay;                    // 0 at tip, L at knob
      const across = px * -ay + py * ax;
      if (along < -0.5 || along > L) continue;
      const v = 1 - along / L;
      const w = width(v);
      const u = across / w;
      if (Math.abs(u) > 1) continue;
      if (v >= 0.9) { g.set(x, y, "█", u < 0 ? K.nail : K.nailD); continue; }
      const light = clamp(0.55 + 0.45 * Math.sqrt(1 - u * u) - u * 0.35);
      if (v < 0.1) { g.set(x, y, "█", light > 0.6 ? K.knobL : K.knob); continue; }
      const az = Math.asin(clamp(u, -1, 1)) / Math.PI;     // -0.5..0.5 around the front
      const band = Math.floor(v * 7 + (az + spin) * 2);
      const s = ((band % 4) + 4) % 4;
      const lv = light > 0.78 ? 2 : light > 0.45 ? 1 : 0;
      const ridge = Math.abs(v - 0.28) < 0.02 || Math.abs(v - 0.2) < 0.015;
      g.set(x, y, ridge ? "▀" : lv === 2 ? "█" : "▓", ridge ? K.knob : KEYS[16 + s * 3 + lv]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"living-root-bridge":()=>{
/* living-root-bridge: a bridge grown from the roots of rubber fig trees over a clear stream in the misty rainforest, hand-built.
 * Painted once: the green rainforest light, the two great fig trunks on either bank, the woven span of
 * living roots arching between them, mossy boulders, ferns and the clear blue-green pool under it. Each
 * frame drifts mist through the forest, ripples the stream, walks a villager across and drips the leaves. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const FOREST = 1, ROOT = 2, ROCK = 3, WATER = 4;
const SPAN = (x) => 52 + Math.pow((x - 96) / 66, 2) * -10 + 10; // the bridge's walking line

const base = new Canvas();
// the forest light: bright mist in the middle distance, dark green crowding the edges
base.fill((x, y) => {
  const d = Math.hypot((x - 96) / 1.7, y - 34) / 90, n = fbm(x / 6, y / 5, 4, 3);
  return mix(mix(hex("#e8f0d4"), hex("#6a9a5a"), clamp(d * 1.7)), hex("#1e3a24"), clamp(d * 1.1 + (n - 0.5) * 0.9));
}, FOREST);
// the two trunks, rooted on the banks, wrapped in twisting roots
for (const [cx, dir] of [[26, 1], [168, -1]]) {
  for (let y = 0; y < 82; y++) {
    const w = 9 + (y > 60 ? (y - 60) * 0.5 : 0) + Math.sin(y * 0.3) * 1.5;
    for (let x = Math.floor(cx - w); x <= cx + w; x++) {
      const twist = Math.sin((x - cx) * 0.9 + y * 0.35) > 0.4 ? 0.2 : 0;
      base.put(x, y, mix(mix(hex("#9a8a6a"), hex("#4a3e32"), clamp((x - cx + w) / (2 * w) * (dir > 0 ? 1 : -1) + (dir < 0 ? 1 : 0))), hex("#2a2420"), twist), ROOT);
    }
  }
}
// the span: many roots woven into a thick arch with a flat stone-paved top, railings of thinner roots
for (let x = 30; x <= 164; x++) {
  const y = SPAN(x);
  for (let k = 0; k < 7; k++) base.put(x, y + k * 0.8 + Math.sin(x * 0.4 + k) * 0.6, mix(hex("#a8946a"), hex("#4a3e30"), k / 7 + ((x + k) % 3 === 0 ? 0.15 : 0)), ROOT);
  base.put(x, y - 1, "#c8b88a", ROOT);
  base.put(x, y - 8 + Math.sin(x * 0.18) * 1.5, "#6a5a42", ROOT); // the hand-rail root
  if (x % 7 === 0) base.line(x, y - 8 + Math.sin(x * 0.18) * 1.5, x + 2, y - 1, "#6a5a42", 1, ROOT);
}
// mossy boulders, the stream and a deep pool under the span
base.rect(0, 80, W, H, (x, y) => mix(hex("#7ac8b8"), hex("#2a7a7a"), clamp((y - 80) / 28 + noise2(x / 5, y / 2, 4) * 0.25)), WATER);
for (const [x, y, rx, ry] of [[14, 84, 18, 8], [58, 92, 12, 6], [128, 96, 14, 7], [180, 86, 16, 8], [96, 104, 10, 5]]) base.ellipse(x, y, rx, ry, (xx, yy) => mix(hex("#9ac070"), hex("#4a6a42"), clamp((yy - y + ry) / (2 * ry) + noise2(xx / 2, yy / 2, 5) * 0.3)), ROCK);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 50, extras: ["#f4f8ec", "#e84a3a", "#2a2420", "#ffffff", "#c8e8e0"] });

const meta = {
  slug: "living-root-bridge",
  name: "Living Root Bridge",
  category: "india",
  note: "A bridge grown from the twisted roots of two great fig trees arches over a clear blue-green stream in the misty rainforest as a villager crosses and mist drifts through.",
  tags: ["meghalaya", "root-bridge", "rainforest", "stream", "mist", "northeast", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 10, y1: 60, c: "#f4f8ec", a: 0.5, speed: 0.04, scale: 24, cut: 0.45 });
    // the stream: slow ripple lines drifting downstream
    for (let k = 0; k < 6; k++) { const y = 82 + k * 4, x0 = ((t * 6 + k * 37) % (W + 40)) - 20; for (let i = 0; i < 10; i++) f.add(x0 + i, y + Math.sin(i * 0.6) * 0.6, "#c8e8e0", 0.45, WATER); }
    // a villager crossing with a basket, red shawl
    const p = (t % 22) / 22, x = lerp(36, 158, p < 0.5 ? p * 2 : 2 - p * 2), y = SPAN(x) - 1;
    f.rect(x, y - 5, x + 2, y, "#e84a3a"); f.put(x, y - 6, "#2a2420"); f.rect(x - 1, y - 8, x + 3, y - 7, "#c8b88a");
    // drips falling from the leaves
    for (let i = 0; i < 12; i++) { const yy = ((t * 30 + i * 17) % 70), xx = 40 + i * 11; f.add(xx, yy, "#ffffff", 0.6, FOREST); }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"lotus-temple-dusk":()=>{
/* lotus-temple-dusk: the white marble lotus temple glowing at dusk above its pools, visitors walking the paths, hand-built.
 * Painted once: the dusk sky, the city's tree line, the temple's three ranks of white petals, inner buds
 * rising, outer petals spreading over the doors, lit from below, the podium and stairs, the nine pools
 * mirroring it, the lawns and the paths. Each frame walks visitors along the paths, drifts clouds,
 * flies parakeets home to the trees and ripples the pools. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, TREES = 2, TEMPLE = 3, PODIUM = 4, POOL = 5, LAWN = 6, PATH = 7;
const CX = 96, BASE = 66;

const base = new Canvas();
base.sky([[0, "#3a4a88"], [0.5, "#8a78a8"], [0.85, "#f0a890"], [1, "#ffd0a0"]], SKY, 0, 70);
// the city's trees on the horizon
for (let x = 0; x < W; x++) { const top = 58 + fbm(x / 6, 1, 3, 3) * 6; for (let y = Math.floor(top); y < 72; y++) base.put(x, y, mix(hex("#3a4a42"), hex("#2a3432"), (y - top) / 14), TREES); }
// a petal: a pointed lens rising from its base, leaning out, lit on the face and grey at the edges
function petal(cx, by, w, h, lean, shade = 0) {
  for (let y = Math.floor(by - h); y <= by; y++) {
    const v = (by - y) / h, hw = (w / 2) * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)) * (1 - v * 0.25), c0 = cx + lean * v * v * h;
    for (let x = Math.floor(c0 - hw); x <= c0 + hw; x++) {
      const e = Math.abs(x - c0) / (hw + 0.01);
      base.put(x, y, mix(mix(hex("#ffffff"), hex("#b8b4c8"), clamp(e * e * 0.9 + shade)), hex("#fff0dc"), clamp((v < 0.3 ? 0.3 - v : 0) * 1.2)), TEMPLE);
    }
  }
}
// back rank: the closed buds rising in the middle
for (const [dx, h] of [[-12, 34], [12, 34], [0, 42]]) petal(CX + dx, BASE - 4, 16, h, dx * -0.012, dx ? 0.12 : 0);
// middle rank: petals opening outward
for (const dx of [-22, 22, -10, 10]) petal(CX + dx, BASE - 2, 18, 28, dx * 0.022, 0.08);
// outer rank: wide petals arching over the doors, leaning out
for (const dx of [-38, 38, -20, 20, 0]) petal(CX + dx, BASE, 24, 16, dx * 0.03, 0.04);
// dark doors under the outer petals
for (const dx of [-38, -20, 0, 20, 38]) base.rect(CX + dx - 3, BASE - 4, CX + dx + 3, BASE, "#5a4a5a", TEMPLE);
// the podium and its wide stairs
base.rect(CX - 62, BASE, CX + 63, BASE + 6, (x, y) => mix(hex("#e8e0e8"), hex("#a8a0b0"), (y - BASE) / 6), PODIUM);
for (let k = 0; k < 4; k++) base.rect(CX - 14 - k * 3, BASE + 6 + k * 2, CX + 15 + k * 3, BASE + 8 + k * 2, k % 2 ? "#d8d0d8" : "#f0e8f0", PODIUM);
// the lawns, the pools mirroring the temple, the paths
base.rect(0, 72, W, H, (x, y) => mix(hex("#4a6a3a"), hex("#2e4a2a"), clamp((y - 72) / 36 + fbm(x / 6, y / 3, 2, 5) * 0.3)), LAWN);
const snap = new Canvas().copy(base);
for (const [x0, x1, y0, y1] of [[6, 70, 76, 88], [122, 186, 76, 88], [20, 78, 92, 104], [114, 172, 92, 104]]) {
  base.rect(x0 - 1, y0 - 1, x1 + 1, y1 + 1, "#d8d0d8", PATH);
  base.rect(x0, y0, x1, y1, (x, y) => mix(snap.get(x, 2 * BASE - y + 10), hex("#4a5a8a"), clamp(0.3 + (y - y0) / 40)), POOL);
}
base.poly([[CX - 20, 74], [CX + 21, 74], [CX + 34, H], [CX - 33, H]], (x, y) => mix(hex("#e0d8dc"), hex("#b8a8b0"), (y - 74) / 34), PATH);

balance(base);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#2a2a3a", "#f08a5a", "#f2c84a", "#8ad06a", "#e8eef8", "#fff0dc"] });

const meta = {
  slug: "lotus-temple-dusk",
  name: "Lotus Temple Dusk",
  category: "india",
  note: "A temple of white marble petals glows at dusk above its mirror pools as visitors walk the paths and parakeets fly home to the trees.",
  tags: ["lotus-temple", "delhi", "temple", "marble", "dusk", "architecture", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.1, 0.4, 0.14, 1.4, "#c8a8c0", 0.6], [0.6, 0.3, 0.24, 1.2, "#f0b8a8", 0.45], [0.35, 0.25, 0.32, 1, "#ffd0b0", 0.35]], SKY, 0.7);
    // a breeze wrinkling the pools: bands of ripple moving across
    for (let y = 77; y < 104; y += 2) for (let x = 0; x < W; x++) if (f.maskAt(x, y) === POOL && Math.sin(x * 0.4 - t * 3 + y * 0.9) > 0.9) f.add(x, y, "#e8eef8", 0.35);
    // visitors walking up the path to the temple and back down
    for (let i = 0; i < 6; i++) {
      const p = ((t / 24) + i / 6) % 1, up = i % 2 === 0, u = up ? p : 1 - p;
      const y = Math.round(lerp(H - 1, 76, u)), x = CX + (i - 2.5) * lerp(8, 4, u);
      person(f, x, y, { body: ["#f08a5a", "#ffffff", "#f2c84a"][i % 3], head: "#5a4a4a", legs: "#2a2a3a", step: Math.floor(t * 3 + i) });
    }
    // parakeets flying home to the trees
    birds(f, t, { n: 6, y: 30, period: 14, c: "#8ad06a", only: SKY, dir: 1 });
    birds(f, t, { n: 4, y: 20, period: 19, c: "#2a2a3a", only: SKY, phase: 0.5 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"mangrove-tiger-creek":()=>{
/* mangrove-tiger-creek: a tiger swimming across a tidal creek in the mangrove forest at morning, a boat waiting and a kingfisher diving, hand-built.
 * Painted once: the hazy morning sky, the mangrove walls on both banks with their arching stilt roots and
 * spiked breathing roots in the mud, the shining mud flats and the wide brown creek. Each frame swims
 * the tiger across with its head and shoulders above the water, rocks a wooden boat at its mooring,
 * dives a kingfisher, crawls crabs over the mud and drifts the mist. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FOREST = 2, MUD = 3, CREEK = 4;
const WL = 62;

const base = new Canvas();
base.sky([[0, "#9ab4cc"], [0.7, "#dce4dc"], [1, "#f0eedc"]], SKY, 0, WL + 1);
// the far bank: a low even wall of mangrove, pale in the haze
for (let x = 0; x < W; x++) { const top = WL - 10 - fbm(x / 6, 1, 3, 3) * 6; for (let y = Math.floor(top); y < WL + 1; y++) base.put(x, y, mix(hex("#a8b89a"), hex("#8a9a80"), (y - top) / 16), FOREST); }
// the near banks: dense canopy above, the stilt roots arching down into the mud below
for (const [x0, x1, top0] of [[0, 62, 8], [138, W, 12]]) for (let x = x0; x < x1; x++) {
  const edge = x0 === 0 ? (x1 - x) / (x1 - x0) : (x - x0) / (x1 - x0), top = top0 + (1 - edge) * 30 + fbm(x / 5, 2, 3, 5) * 6, roots = top + 22 - (1 - edge) * 8;
  for (let y = Math.floor(top); y < roots; y++) base.put(x, y, mix(hex("#a8c888"), hex("#6a9060"), clamp((y - top) / 20 + noise2(x / 2.5, y / 2.5, 4) * 0.35)), FOREST);
  for (let y = Math.floor(roots); y < WL + 6; y++) {
    const arc = Math.sin(x * 0.9) * Math.sin((y - roots) * 0.35 + x) > 0.5;
    base.put(x, y, arc ? hex("#5a4a3c") : mix(hex("#b8b49c"), hex("#9a9884"), (y - roots) / 20), FOREST);
  }
}
// the mud flats shining at the creek's edge, spiked with breathing roots
base.rect(0, WL + 4, W, WL + 12, (x, y) => mix(hex("#c8b8a0"), hex("#a8987e"), (y - WL - 4) / 8), MUD);
for (let i = 0; i < 70; i++) { const x = (i * 29) % W, y = WL + 6 + (i % 5); base.rect(x, y - 2, x + 1, y, "#6a5a48", MUD); }
// the creek: brown, wide, catching the sky
base.rect(0, WL + 12, W, H, (x, y) => mix(hex("#e0d4bc"), hex("#c0b098"), clamp((y - WL - 12) / 30 + fbm(x / 10, y / 3, 2, 4) * 0.15)), CREEK);

balance(base, 0.3);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f8a050", "#e88838", "#2a2420", "#f4f0e8", "#3a8ad8", "#f2a060", "#7a5a40"] });

const meta = {
  slug: "mangrove-tiger-creek",
  name: "Mangrove Tiger Creek",
  category: "india",
  note: "A tiger swims across a wide tidal creek in the mangrove forest at morning, head and shoulders above the brown water, as a kingfisher dives and a wooden boat rocks at its mooring.",
  tags: ["sundarbans", "tiger", "mangroves", "creek", "bengal", "wildlife", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: WL - 12, y1: WL + 8, c: "#f4f0e8", a: 0.5, speed: 0.04, scale: 24, cut: 0.42 });
    // the tiger swimming across: head up, striped shoulders, a V of wake spreading behind (36 s)
    const p = ((t + 14) % 36) / 36, x = lerp(W + 16, -36, p), y = 94 + Math.sin(t * 1.4) * 0.5;
    for (let k = 1; k < 26; k++) { const a = (1 - k / 26) * 0.6; f.add(x + 18 + k * 1.2, y + 3 + k * 0.35, "#f4f0e8", a, CREEK); f.add(x + 18 + k * 1.2, y + 3 - k * 0.15, "#f4f0e8", a * 0.7, CREEK); }
    // drawn at twice the scale so the head reads: orange shoulders striped black, the white-cheeked face, ears up
    f.ellipse(x + 9, y + 1, 11, 2.6, "#e88838");
    for (let k = 0; k < 6; k++) f.line(x + 3 + k * 3, y - 1, x + 4 + k * 3, y + 3, "#2a2420", 1);
    f.ellipse(x - 3, y - 2, 5.5, 4.2, "#f8a050");
    f.rect(x - 7, y - 7, x - 5, y - 5, "#e88838"); f.rect(x - 1, y - 7, x + 1, y - 5, "#e88838");
    f.rect(x - 6, y - 3, x - 5, y - 2, "#2a2420"); f.rect(x - 2, y - 3, x - 1, y - 2, "#2a2420");
    f.ellipse(x - 4, y + 1, 3, 1.4, "#ffffff"); f.put(x - 4, y, "#2a2420");
    f.line(x - 1, y - 6, x - 1, y - 4, "#2a2420", 1); f.line(x - 5, y - 6, x - 5, y - 4, "#2a2420", 1);
    for (let k = -8; k < 22; k++) f.add(x + k, y + 4, "#ffffff", 0.55, CREEK);
    // a wooden boat rocking at its mooring by the left bank
    const r = Math.sin(t * 1.1) * 0.6;
    f.rect(16, 80 + r, 46, 83 + r, "#7a5a40"); f.rect(20, 77 + r, 40, 80 + r, "#2a2420"); f.rect(24, 74 + r, 34, 77 + r, "#f2a060");
    f.line(46, 81, 58, 72, "#2a2420", 1);
    // a kingfisher diving from a root, a splash, back up (10 s)
    const d = (t % 10) / 10, kx = 140 + d * 20, ky = d < 0.4 ? 58 : d < 0.55 ? lerp(58, 84, (d - 0.4) / 0.15) : lerp(84, 58, (d - 0.55) / 0.45);
    f.rect(kx, ky, kx + 2, ky + 1, "#3a8ad8"); f.put(kx + 2, ky, "#f8a050"); f.put(kx + 3, ky, "#2a2420");
    if (d > 0.54 && d < 0.7) for (let k = 0; k < 8; k++) f.add(kx + Math.cos(k) * 3, 84 + Math.sin(k) * 1, "#ffffff", 0.7, CREEK);
    // fiddler crabs scuttling on the mud
    for (let i = 0; i < 4; i++) { const cx = 70 + i * 18 + Math.sin(t * 0.7 + i * 2) * 4; f.put(cx, WL + 8, i % 2 ? "#e88838" : "#ffffff"); f.put(cx + 1, WL + 8, "#7a5a40"); }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"market-auto-rickshaws":()=>{
/* market-auto-rickshaws: auto-rickshaws and motorbikes threading a busy bazaar street, hand-built.
 * A static scene (warm afternoon sky, two-storey shop row with balconies and tangled
 * wires, painted signboards, awnings and goods, the pavement and road) is painted
 * once; each frame adds auto-rickshaws and bikes in two lanes, shoppers walking,
 * a cow flicking its tail and laundry swinging on a balcony. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#d89a68", "#e8b070", "#f0c48a", 4],
  ["#c87a7a", "#a85e62", "#6a9ab8", "#4e7a98", "#d8b050", "#b08c3a", "#7aa878", "#5a8a5a", 8],
  ["#140e10", "#241a1a", "#3a2c28", "#54403a", 4],
  ["#c03a2a", "#e8c040", "#d8d0c0", "#2a5aa0", "#2a8a4a", 5],
  ["#1e6a38", "#3aa060", "#c8a030", 3],
  ["#8a8078", "#6a625c", "#a89888", "#bcae9c", 4],
  ["#c03a7a", "#e07a28", "#2a8a8a", 3],
  ["#ffc868", "#fff0c8", "#fffaf0", 3],
  ["#9a6a4a", "#7a5a48", 2],
]);

const meta = {
  slug: "market-auto-rickshaws", name: "Bazaar Rickshaw Rush", category: "india",
  note: "Green and yellow auto-rickshaws and motorbikes weave along a busy bazaar street past the chai, tailor and sweet shops.",
  tags: ["auto-rickshaw", "bazaar", "market", "street", "traffic", "india", "halftone", "city"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const PAVE = 64, ROAD = 70;
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  // 1. warm afternoon sky
  for (let y = 0; y < 20; y++) for (let x = 0; x < W; x++) put(x, y, ramp([[0, "#e8b070"], [1, "#f0c48a"]], y / 20));
  // 2. the shop row: four buildings, upper storey with balconies and windows
  const SHOPS = [
    { x0: 0, x1: 40, top: 6, wall: "#c87a7a", wall2: "#a85e62", sign: "CHAI", bg: "#e8c040", fg: "#241a1a" },
    { x0: 40, x1: 94, top: 2, wall: "#6a9ab8", wall2: "#4e7a98", sign: "TAILOR", bg: "#d8d0c0", fg: "#2a5aa0" },
    { x0: 94, x1: 150, top: 8, wall: "#d8b050", wall2: "#b08c3a", sign: "SWEETS", bg: "#c03a2a", fg: "#e8c040" },
    { x0: 150, x1: 192, top: 4, wall: "#7aa878", wall2: "#5a8a5a", sign: "CLOTH", bg: "#2a8a4a", fg: "#d8d0c0" },
  ];
  for (const s of SHOPS) {
    for (let y = s.top; y < PAVE; y++) for (let x = s.x0; x < s.x1; x++) put(x, y, mix(hex(s.wall), hex(s.wall2), noise2(x / 4, y / 4, 2) * 0.5));
    rect(s.x0, s.top, s.x1, s.top + 1, hex(s.wall2));
    // upper windows with shutters and a balcony rail
    for (let x = s.x0 + 4; x < s.x1 - 6; x += 12) { rect(x, s.top + 4, x + 6, 20, hex("#3a2c28")); rect(x - 1, s.top + 3, x + 7, s.top + 4, hex(s.wall2)); rect(x + 2, s.top + 5, x + 4, 19, hex("#241a1a")); }
    rect(s.x0 + 2, 20, s.x1 - 2, 21, hex("#241a1a")); for (let x = s.x0 + 2; x < s.x1 - 2; x += 2) put(x, 19, hex("#241a1a"));
    // signboard
    const w = signW(s.sign, 2), sx = Math.round((s.x0 + s.x1) / 2 - w / 2);
    rect(s.x0 + 2, 22, s.x1 - 2, 35, hex(s.bg)); rect(s.x0 + 2, 34, s.x1 - 2, 35, hex("#3a2c28"));
    sign(put, sx, 24, s.sign, hex(s.fg), 2);
    // the shop opening, dark inside, striped awning above
    rect(s.x0 + 3, 40, s.x1 - 3, PAVE, hex("#241a1a"));
    for (let x = s.x0 + 1; x < s.x1 - 1; x++) for (let y = 36; y < 40; y++) put(x + (y - 36) * 0, y, hex(Math.floor((x - s.x0) / 3) % 2 ? s.bg : "#d8d0c0"));
    for (let x = s.x0 + 1; x < s.x1 - 1; x += 3) put(x, 40, hex(s.bg));
  }
  // goods: chai glasses and a kettle, tailor's cloth on hangers, sweet trays, fabric rolls
  rect(6, 52, 34, 54, hex("#9a6a4a")); for (let x = 8; x < 32; x += 3) rect(x, 49, x + 2, 52, hex("#d8d0c0"));
  rect(22, 44, 30, 49, hex("#8a8078"));
  for (let x = 48; x < 90; x += 6) { const c = ["#c03a7a", "#e07a28", "#2a8a8a", "#e8c040"][(x / 6) % 4 | 0]; rect(x, 43, x + 1, 44, hex("#8a8078")); rect(x - 2, 44, x + 3, 56, hex(c)); }
  for (const ty of [48, 54, 60]) { rect(104, ty, 144, ty + 2, hex("#bcae9c")); for (let x = 106; x < 142; x += 3) rect(x, ty - 2, x + 2, ty, hex(["#e8c040", "#e07a28", "#d8d0c0", "#c03a7a"][(x + ty) % 4])); }
  for (let k = 0; k < 6; k++) for (let y = 44 + k * 3; y < 46 + k * 3; y++) for (let x = 156; x < 186; x++) put(x, y, hex(["#c03a7a", "#2a8a8a", "#e07a28", "#e8c040", "#2a5aa0", "#c03a2a"][k]));
  // 3. pavement and road
  for (let y = PAVE; y < H; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < ROAD) c = mix(hex("#bcae9c"), hex("#a89888"), (y - PAVE) / 6);
    else c = mix(hex("#a89888"), hex("#8a8078"), (y - ROAD) / (H - ROAD));
    put(x, y, mix(c, hex("#6a625c"), noise2(x / 6, y / 3, 5) * 0.3));
  }
  rect(0, ROAD, W, ROAD + 1, hex("#6a625c"));
  for (let x = 0; x < W; x += 16) rect(x, 89, x + 8, 90, hex("#d8d0c0"));
  // 4. tangled overhead wires and a pole
  rect(150, 0, 152, PAVE, hex("#241a1a"));
  for (let k = 0; k < 6; k++) for (let x = 0; x < W; x++) { const u = x / W, y = 6 + k * 1.6 + Math.sin(u * Math.PI * (1 + k % 3)) * (3 + k) + (x > 150 ? 0 : 0); put(x, y, hex("#241a1a")); }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#140e10"), INK2 = hex("#241a1a"), HUB = hex("#8a8078");
  const wheel = (cx, cy, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = dx * dx + dy * dy; if (d <= r * r + 0.5) put(cx + dx, cy + dy, d < 1.5 ? HUB : INK); } };
  const auto = (x0, y, s, dir, t, seed) => {
    const L = Math.round(30 * s), X = (u) => (dir > 0 ? x0 + u : x0 + L - u);
    const bodyTop = y - Math.round(9 * s), roofTop = y - Math.round(22 * s), bounce = Math.round(Math.sin(t * 9 + seed) * 0.4);
    for (let u = 0; u < L; u++) {
      const f = u / L;
      // lower body, the nose sloping down to the single front wheel
      const top = f > 0.8 ? bodyTop + Math.round((f - 0.8) * 22 * s) : bodyTop;
      if (f > 0.03) for (let yy = top; yy < y - 2; yy++) put(X(u), yy + bounce, yy <= top + 1 ? hex("#3aa060") : hex("#1e6a38"));
      // canopy: a yellow roof rounded down over the back, open sides
      if (f < 0.8) {
        const rt = roofTop + (f < 0.22 ? Math.round(Math.pow((0.22 - f) / 0.22, 2) * 7 * s) : 0);
        const th = Math.round(3.5 * s);
        for (let yy = rt; yy < rt + th; yy++) put(X(u), yy + bounce, hex(yy === rt ? "#e8c040" : "#c8a030"));
        for (let yy = rt + th; yy < bodyTop; yy++) if (f < 0.12 || f > 0.72) put(X(u), yy + bounce, f < 0.12 ? hex("#c8a030") : hex("#3a2c28"));
      }
    }
    // driver and passengers
    const head = (u, h) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) put(X(u) + dx, bodyTop - Math.round(h * s) + dy + bounce, INK); };
    head(L * 0.64, 6); head(L * 0.3, 5.5); if (seed % 2) head(L * 0.42, 5);
    rect(Math.min(X(L * 0.64 - 1), X(L * 0.64 + 1)), bodyTop - Math.round(5 * s) + bounce, Math.max(X(L * 0.64 - 1), X(L * 0.64 + 1)) + 1, bodyTop + bounce, hex("#d8d0c0"));
    wheel(X(L * 0.22), y - 1, Math.max(2, Math.round(2.6 * s)));
    wheel(X(L * 0.9), y - 1, Math.max(2, Math.round(2.2 * s)));
    put(X(L - 1), bodyTop + Math.round(5 * s) + bounce, hex("#ffc868"));
    for (let k = 0; k < L - 4; k += 2) add(X(k + 2), y + 1, INK, 0.35);
  };
  const bike = (x, y, dir, t, col) => {
    wheel(x, y - 1, 2); wheel(x + 12 * dir, y - 1, 2);
    rect(Math.min(x, x + 12 * dir), y - 5, Math.max(x, x + 12 * dir) + 1, y - 3, INK2);
    rect(Math.min(x + 3 * dir, x + 7 * dir), y - 7, Math.max(x + 3 * dir, x + 7 * dir) + 1, y - 5, hex(col));
    const f = figure(put, x + 5 * dir, y - 4, 14, INK, 0);
    rect(x + 3 * dir, f.shoulder[1], x + 3 * dir + 4, f.hip[1], hex(col));
    for (let k = 0; k < 6; k++) put(x + 5 * dir + k * dir, f.shoulder[1] + 1 + k * 0.3, INK);
  };
  const SHIRT = ["#c03a7a", "#e07a28", "#2a8a8a", "#d8d0c0", "#2a5aa0", "#c03a2a", "#e8c040"];
  const walkers = Array.from({ length: 7 }, (_, i) => ({ sp: (i % 2 ? -1 : 1) * (2.2 + (i % 3) * 0.5), ph: i * 29, col: SHIRT[i], y: PAVE + 2 + (i % 4), h: 16 + (i % 3), sari: i % 3 === 1 }));

  return (t) => {
    out.set(base);
    // the bare bulb in the sweet shop, the one bright point
    const BX = 124, BY = 44;
    for (let yy = -10; yy <= 12; yy++) for (let xx = -14; xx <= 14; xx++) { const d = Math.hypot(xx, yy); if (d < 14) add(BX + xx, BY + yy, hex("#ffc868"), (1 - d / 14) * 0.35); }
    rect(BX, 40, BX + 1, BY - 1, INK2); put(BX, BY - 1, hex("#fff0c8")); put(BX, BY, hex("#fffaf0")); put(BX - 1, BY, hex("#fff0c8")); put(BX + 1, BY, hex("#fff0c8"));
    // laundry swinging on the blue house's balcony
    for (let k = 0; k < 4; k++) { const sw = Math.round(Math.sin(t * 1.4 + k) * 1.2); rect(50 + k * 9 + sw, 12, 55 + k * 9 + sw, 19, hex(["#c03a7a", "#e8c040", "#d8d0c0", "#e07a28"][k])); }
    // shoppers on the pavement
    for (const w of walkers) {
      const span = W + 30, x = w.sp > 0 ? ((t * w.sp + w.ph) % span) - 15 : span - 15 - ((t * -w.sp + w.ph) % span);
      const f = figure(put, Math.round(x), w.y, w.h, INK, Math.sin(t * 5 + w.ph), { skirt: w.sari });
      rect(Math.round(x) - 1, f.shoulder[1], Math.round(x) + 2, f.hip[1] + (w.sari ? 4 : 0), hex(w.col));
    }
    // a cow standing at the kerb, flicking its tail
    const CX = 34, CY = ROAD + 4;
    rect(CX, CY - 9, CX + 18, CY - 3, hex("#d8d0c0")); rect(CX + 4, CY - 8, CX + 9, CY - 5, hex("#bcae9c"));
    rect(CX + 17, CY - 11, CX + 22, CY - 6, hex("#d8d0c0")); put(CX + 17, CY - 12, hex("#3a2c28")); put(CX + 20, CY - 12, hex("#3a2c28")); put(CX + 21, CY - 7, hex("#3a2c28"));
    for (const lx of [CX + 1, CX + 4, CX + 13, CX + 16]) rect(lx, CY - 3, lx + 2, CY + 1, hex("#bcae9c"));
    const tail = Math.sin(t * 2.2) * 3; for (let k = 0; k < 6; k++) put(CX - 1 + tail * (k / 6) * 0.6, CY - 9 + k, hex("#54403a"));
    // traffic: autos and bikes going right in the far lane, left in the near lane
    auto(((t * 14) % (W + 80)) - 50, 84, 0.85, 1, t, 1);
    bike(((t * 20 + 110) % (W + 80)) - 50, 84, 1, t, "#c03a2a");
    auto(((t * 14 + 160) % (W + 80)) - 50, 84, 0.85, 1, t, 2);
    auto(W + 20 - ((t * 18 + 40) % (W + 90)), 104, 1.15, -1, t, 3);
    bike(W + 20 - ((t * 24 + 150) % (W + 90)), 104, -1, t, "#2a5aa0");
    auto(W + 20 - ((t * 18 + 140) % (W + 90)), 104, 1.15, -1, t, 5);
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"mehndi-hand-design":()=>{
/* mehndi-hand-design: a henna cone traces a mandala, finger bands and wrist borders onto an open palm, then the paste dries to a deep orange stain. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, TAU }=lib_kit;

const SKIN = gradient(["#7a4426", "#a8643a", "#c8804e", "#e0a070", "#f0bc8c"], 8);   // 0..7
const CLOTH = gradient(["#2a0614", "#4a0a22", "#6e1232", "#8e1a40"], 6);             // 8..13
const NAMED = {
  paste: "#2e1206", pasteL: "#4e2410", stain: "#c2401a", stainL: "#e0602a",
  gold: "#f0c040", goldD: "#b88a20", foil: "#e8d070", foilD: "#a89040", tip: "#1a0a04", red: "#e02040",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[14 + i]));

const meta = {
  slug: "mehndi-hand-design",
  name: "Mehndi Hand Design",
  category: "india",
  note: "A henna cone traces a palm mandala, finger bands and wrist borders on an open hand, then the paste dries and flakes to a deep orange stain.",
  tags: ["mehndi", "henna", "india", "wedding", "pattern", "hero"],
  cols: 84, rows: 38, fps: 20,
  palette: palette([...SKIN, ...CLOTH, ...Object.values(NAMED)]),
};

const FINGERS = [
  { a: [33, 17], b: [30, 5], r: 3.3 },
  { a: [39, 16], b: [39, 2], r: 3.4 },
  { a: [45, 16], b: [47, 3], r: 3.3 },
  { a: [51, 18], b: [55, 8], r: 3.0 },
  { a: [31, 26], b: [20, 16], r: 3.6 },  // thumb
];
const PC = [42, 24];

function capsule(x, y, f) {
  const px = x, py = y * 2, ax = f.a[0], ay = f.a[1] * 2, bx = f.b[0], by = f.b[1] * 2;
  const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy;
  const h = clamp(((px - ax) * vx + (py - ay) * vy) / L2);
  const dx = px - ax - vx * h, dy = py - ay - vy * h;
  return { h, d: Math.hypot(dx, dy), side: (dx * vy - dy * vx) / Math.sqrt(L2) };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const inHand = new Uint8Array(N);
  const inside = (x, y) => {
    const ex = (x - PC[0]) / 13.5, ey = (y - PC[1]) / 8;
    if (ex * ex + ey * ey < 1) return true;
    if (y >= 26 && x >= 33 - (y - 26) * 0.1 && x <= 51 + (y - 26) * 0.1) return true;
    for (const f of FINGERS) if (capsule(x, y, f).d < f.r) return true;
    return false;
  };
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (inside(x + 0.5, y + 0.5)) inHand[x + y * cols] = 1;
  // static layer: cloth with gold motifs, shaded hand
  const base = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = x + y * cols;
    if (inHand[i]) {
      let e = 0;
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0]]) {
        const xx = x + ox, yy = y + oy;
        if (xx < 0 || yy < 0 || xx >= cols || yy >= rows || !inHand[xx + yy * cols]) e++;
      }
      const n = fbm(x * 0.15, y * 0.3, 2, 9);
      const v = clamp(0.78 - e * 0.14 + (n - 0.5) * 0.25 - (x - 42) * 0.006);
      base.push([e > 1 ? "▓" : "█", KEYS[Math.min(7, Math.floor(v * 8))]]);
    } else {
      const n = fbm(x * 0.08, y * 0.18, 3, 2);
      const motif = (x % 10 === 5 && y % 6 === 3) || (x % 10 === 0 && y % 6 === 0);
      if (motif) base.push(["◆", K.goldD]);
      else if (y === rows - 1 || y === rows - 2) base.push(["▓", K.goldD]);
      else base.push([n > 0.55 ? "▓" : "█", KEYS[8 + Math.min(5, Math.floor(clamp(0.3 + (n - 0.5) * 1.1) * 6))]]);
    }
  }
  // the stroke order of the design
  const strokes = [], used = new Uint8Array(N);
  const add = (x, y, ch) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = x + y * cols;
    if (!inHand[i] || used[i]) return;
    used[i] = 1; strokes.push([x, y, ch]);
  };
  const ring = (r, ch, step = 1) => {
    const n = Math.ceil(r * 7);
    for (let k = 0; k < n; k += step) { const a = (k / n) * TAU - Math.PI / 2; add(PC[0] + Math.cos(a) * r, PC[1] + Math.sin(a) * r * 0.5, typeof ch === "function" ? ch(k) : ch); }
  };
  add(PC[0], PC[1], "●");
  ring(1.6, "█"); ring(3, "•"); ring(4.5, "○");
  for (let p = 0; p < 8; p++) {                       // petals
    const a = (p / 8) * TAU - Math.PI / 2;
    for (let r = 5.5; r <= 8.5; r += 0.5) {
      const w = Math.sin(((r - 5.5) / 3) * Math.PI) * 0.22;
      add(PC[0] + Math.cos(a - w) * r, PC[1] + Math.sin(a - w) * r * 0.5, "▓");
      add(PC[0] + Math.cos(a + w) * r, PC[1] + Math.sin(a + w) * r * 0.5, "▓");
    }
    add(PC[0] + Math.cos(a) * 9.3, PC[1] + Math.sin(a) * 9.3 * 0.5, "◆");
  }
  ring(10.8, (k) => (k % 2 ? "▄" : "▀"));
  ring(12.2, "·", 2);
  // fingers: solid tip, a band, a row of dots, a lattice band, a small diamond
  for (const f of FINGERS) {
    const cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = capsule(x + 0.5, y + 0.5, f);
      if (c.d < f.r) cells.push([x, y, c]);
    }
    cells.sort((p, q) => q[2].h - p[2].h || p[0] - q[0]);
    for (const [x, y, c] of cells) if (c.h > 0.86) add(x, y, "█");
    for (const [x, y, c] of cells) if (Math.abs(c.h - 0.74) < 0.035) add(x, y, "━");
    for (const [x, y, c] of cells) if (c.h < 0.7 && c.h > 0.5 && Math.abs(c.side) < 1.1) add(x, y, "•");
    for (const [x, y, c] of cells) if (Math.abs(c.h - 0.45) < 0.035) add(x, y, "━");
    for (const [x, y, c] of cells) if (c.h < 0.42 && c.h > 0.28) add(x, y, (x + y) % 2 ? "╳" : " ");
    for (const [x, y, c] of cells) if (Math.abs(c.h - 0.2) < 0.04 && Math.abs(c.side) < 1.2) add(x, y, "◆");
  }
  // wrist borders
  for (const [y, f] of [[30, (x) => (x % 2 ? "▄" : "▀")], [31, (x) => (x % 3 === 0 ? "◆" : "·")], [32, (x) => (x % 2 ? "▀" : "▄")], [34, () => "━"], [35, (x) => (x % 2 ? "•" : " ")], [36, () => "━"]]) {
    for (let x = 30; x < 55; x++) add(x, y, f(x));
  }
  const S = strokes.length;
  const flake = new Float32Array(S);
  const r = rng(31);
  for (let k = 0; k < S; k++) flake[k] = r();

  const P = 18, DRAW = 11;
  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = base[i][0]; g.co[i] = base[i][1]; }
    const lt = (t + 5) % P;
    const shown = lt < DRAW ? Math.floor((lt / DRAW) * S) : S;
    const dry = clamp((lt - 13) / 2), gone = clamp((lt - 16.6) / 1.2);
    for (let k = 0; k < shown; k++) {
      const [x, y, ch] = strokes[k];
      if (ch === " ") continue;
      if (flake[k] < gone) continue;
      const stained = flake[k] < dry;
      g.set(x, y, ch, stained ? (ch === "█" || ch === "▓" ? K.stain : K.stainL) : (k > shown - 6 && lt < DRAW ? K.pasteL : K.paste));
    }
    if (lt < DRAW && shown > 0) {
      const [x, y] = strokes[Math.min(S - 1, shown - 1)];
      g.set(x + 1, y - 1, "▼", K.tip);
      for (let k = 0; k < 7; k++) {
        g.set(x + 2 + k, y - 2 - Math.floor(k * 0.6), "█", k % 3 === 1 ? K.foilD : K.foil);
        g.set(x + 3 + k, y - 2 - Math.floor(k * 0.6), k < 5 ? "█" : "▀", k % 2 ? K.foil : K.gold);
      }
      g.set(x + 10, y - 7, "▄", K.red);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mumbai-monsoon-street":()=>{
/* mumbai-monsoon-street: a monsoon downpour on a Mumbai street, hand-built.
 * A static scene (heavy grey sky, old balconied buildings, the railway bridge, the
 * wet road and pavement) is painted once; each frame adds drifting cloud, a local
 * train crossing the bridge, black and yellow taxis, people under umbrellas, the
 * falling rain and the street lamp's reflection on the wet road. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#4a5664", "#5e6a78", "#727e8a", "#86909a", "#98a0a6", 8],
  ["#2a3038", "#3a424c", "#4c5560", 4],
  ["#6a6458", "#8a7c62", "#a89470", "#8a6a50", 5],
  ["#0e1216", "#181e24", "#222a32", 3],
  ["#c88a3a", "#e8a848", "#ffc868", 3],
  ["#fff0c8", "#fffaf0", 2],
  ["#c8a018", "#e8bc24", 3],
  ["#6a2228", "#963630", "#c8bca0", "#a8a088", 4],
  ["#b23a30", "#2c5a96", "#3a7a5a", 3],
  ["#a8b4c0", "#bcc6ce", 2],
  ["#3a3a48", "#504a5a", 2],
]);

const meta = {
  slug: "mumbai-monsoon-street", name: "Mumbai Monsoon Street", category: "india",
  note: "Monsoon rain pours on a Mumbai street as black and yellow taxis splash past, people hurry under umbrellas and a local train crosses the bridge.",
  tags: ["mumbai", "monsoon", "rain", "taxi", "train", "india", "halftone", "city"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const DECK = 44, CURB = 66;
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  const sky = new Uint8Array(W * H), road = new Uint8Array(W * H);
  // 1. heavy monsoon sky
  for (let y = 0; y < CURB; y++) for (let x = 0; x < W; x++) { put(x, y, ramp([[0, "#4a5664"], [0.5, "#727e8a"], [1, "#98a0a6"]], y / 50)); sky[y * W + x] = 1; }
  // far towers in the rain haze
  const R = rng(8);
  for (let x = 40; x < 160;) { const w = 8 + Math.floor(R() * 10), top = 14 + Math.floor(R() * 16); rect(x, top, x + w, CURB, hex(R() > 0.5 ? "#86909a" : "#7e8892")); for (let y = top + 2; y < CURB - 4; y += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) put(xx, y, hex("#727e8a")); x += w + 1 + Math.floor(R() * 4); }
  for (let y = CURB - 6; y < CURB; y++) for (let x = 46; x < 146; x++) put(x, y, mix(hex("#727e8a"), hex("#5e6a78"), (y - CURB + 6) / 6));
  // 2. old balconied buildings on both sides, ochre and grey
  const LIT = [];
  const building = (x0, x1, top, col) => {
    for (let y = top; y < CURB; y++) for (let x = x0; x < x1; x++) { put(x, y, mix(hex(col), hex("#4c5560"), noise2(x / 5, y / 5, 3) * 0.35 + (y - top) / 160)); sky[y * W + x] = 0; }
    rect(x0 - 1, top - 1, x1 + 1, top + 1, hex("#3a424c"));
    for (let y = top + 4; y < CURB - 10; y += 8) {
      rect(x0, y + 4, x1, y + 5, hex("#2a3038")); // balcony slab
      for (let x = x0 + 1; x < x1 - 1; x += 2) put(x, y + 3, hex("#3a424c")); // railing
      for (let x = x0 + 2; x < x1 - 3; x += 7) { const lit = R() < 0.4; rect(x, y, x + 3, y + 3, hex(lit ? "#c88a3a" : "#222a32")); if (lit) LIT.push([x + 1, y + 1]); }
    }
  };
  building(0, 22, 6, "#a89470"); building(22, 46, 16, "#8a7c62"); building(146, 170, 12, "#8a7c62"); building(170, 192, 4, "#a89470");
  // shopfronts at street level with awnings
  for (const [x0, x1, col] of [[2, 20, "#b23a30"], [24, 44, "#2c5a96"], [148, 168, "#3a7a5a"], [172, 190, "#b23a30"]]) {
    for (let x = x0; x < x1; x++) { put(x, CURB - 11, hex(col)); put(x, CURB - 10, hex(col)); if (x % 3 === 0) put(x, CURB - 9, hex(col)); }
    rect(x0 + 1, CURB - 8, x1 - 1, CURB - 1, hex("#e8a848")); rect(x0 + 3, CURB - 6, x1 - 3, CURB - 1, hex("#c88a3a"));
  }
  // 3. the railway bridge: a deck on a truss girder, on stone piers
  for (let x = 46; x < 146; x++) {
    rect(x, DECK, x + 1, DECK + 3, hex("#222a32"));
    put(x, DECK + 8, hex("#222a32"));
    const k = (x - 46) % 12; put(x, DECK + 3 + Math.round((k < 6 ? k : 12 - k) * 5 / 6), hex("#3a424c"));
    if (k === 0) for (let y = DECK + 3; y < DECK + 9; y++) put(x, y, hex("#3a424c"));
  }
  for (const px of [46, 94, 142]) rect(px - 2, DECK + 9, px + 3, CURB, hex("#4c5560"));
  for (let x = 46; x < 146; x += 3) put(x, DECK - 1, hex("#3a424c")); // parapet posts
  // 4. pavement and wet road
  for (let y = CURB; y < H; y++) for (let x = 0; x < W; x++) {
    if (y < CURB + 4) { put(x, y, hex(y === CURB ? "#98a0a6" : "#86909a")); continue; }
    const v = (y - CURB - 4) / (H - CURB - 4);
    put(x, y, mix(mix(hex("#727e8a"), hex("#5e6a78"), v), hex("#86909a"), noise2(x / 9, y / 2, 5) * 0.4));
    road[y * W + x] = 1;
  }
  // buildings and arches reflected in the wet road, dim and streaky
  for (let x = 0; x < W; x++) for (let y = CURB + 4; y < CURB + 24; y++) { const sy = 2 * (CURB + 4) - y; const c = C.get(x, sy); if (noise2(x / 1.5, y * 0.8, 9) > 0.45) add(x, y, c, 0.25 * (1 - (y - CURB - 4) / 20)); }
  // lane markings
  for (let x = 0; x < W; x += 14) rect(x, 86, x + 7, 87, hex("#98a0a6"));
  // the street lamp
  const LX = 120, LY = 50;
  rect(LX, LY, LX + 1, CURB + 1, hex("#181e24")); for (let k = 0; k < 5; k++) put(LX - k, LY - 1, hex("#181e24"));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#0e1216"), INK2 = hex("#181e24");
  const taxi = (x, y, s, dir, t) => {
    // a small boxy taxi: black lower body, yellow cabin and roof, dark windows, headlights
    const L = Math.round(26 * s), bh = Math.round(5 * s), th = Math.round(6 * s);
    for (let i = 0; i < L; i++) {
      const u = i / L, f = dir > 0 ? u : 1 - u;
      for (let k = 0; k < bh; k++) put(x + i, y - k - 2, k === bh - 1 ? hex("#c8a018") : INK2);
      if (f > 0.16 && f < 0.74) for (let k = 0; k < th; k++) {
        const pane = Math.floor((f - 0.16) / 0.58 * 3), edge = ((f - 0.16) / 0.58 * 3) % 1;
        const win = k > 0 && k < th - 1 && edge > 0.14 && edge < 0.92;
        put(x + i, y - bh - 2 - k, win ? hex(pane === 1 ? "#3a424c" : "#2a3038") : hex("#e8bc24"));
      }
    }
    // roof sign
    rect(x + Math.round(L * 0.4), y - bh - th - 3, x + Math.round(L * 0.5), y - bh - th - 1, hex("#e8bc24"));
    for (const wf of [0.2, 0.78]) { const wx = x + Math.round(wf * L); for (let dx = -2; dx <= 2; dx++) for (let dy = 0; dy < 3; dy++) if (Math.abs(dx) + dy < 4) put(wx + dx, y - 1 + dy - 1, INK); put(wx, y - 1, hex("#727e8a")); }
    const hx = dir > 0 ? x + L : x - 1;
    put(hx, y - 4, hex("#ffc868")); put(hx, y - 3, hex("#e8a848"));
    for (let k = 1; k < 9; k++) add(hx + dir * k, y - 3, hex("#e8a848"), 0.3 * (1 - k / 9)); // headlight beam in the rain
    for (let k = 1; k < 8; k++) if (k % 2) add(hx, y + k, hex("#c88a3a"), 0.45 * (1 - k / 8)); // reflection
    for (let i = 2; i < L - 2; i += 2) add(x + i, y + 2, INK, 0.4);
    // spray from the wheels
    for (const wf of [0.2, 0.78]) for (let k = 0; k < 6; k++) { const a = (t * 7 + k * 0.37 + wf) % 1; add(x + wf * L - dir * (a * 7), y - a * 4 * (1 - a) * 3, hex("#bcc6ce"), 0.5 * (1 - a)); }
  };
  const UMB = ["#0e1216", "#b23a30", "#0e1216", "#2c5a96", "#0e1216", "#3a7a5a"].map(hex);
  const walkers = Array.from({ length: 7 }, (_, i) => ({ sp: (i % 2 ? -1 : 1) * (2 + (i % 3) * 0.6), ph: i * 37, col: UMB[i % UMB.length], y: CURB + 2 + (i % 3) }));
  const RR = rng(41);
  const drops = Array.from({ length: 520 }, () => ({ x: RR() * (W + 40), y: RR() * H, sp: 60 + RR() * 30, near: RR() }));

  return (t) => {
    out.set(base);
    // heavy cloud drifting
    for (let y = 0; y < 30; y++) for (let x = 0; x < W; x++) { if (!sky[y * W + x]) continue; const n = fbm(x / 28 - t * 0.15, y / 9, 3, 2); if (n > 0.5) add(x, y, hex("#4a5664"), (n - 0.5) * 1.6 * (1 - y / 30)); }
    // the local train crossing the bridge, maroon and cream cars with lit windows
    const trainX = ((t * 16 + 230) % 520) - 200;
    for (let c = 0; c < 5; c++) {
      const cx = trainX + c * 31;
      for (let i = 0; i < 30; i++) {
        const x = Math.floor(cx + i); if (x < 46 || x >= 146) continue;
        for (let k = 0; k < 9; k++) {
          const y = DECK - 1 - k;
          let col = k < 3 ? "#6a2228" : k < 7 ? "#c8bca0" : "#a8a088";
          if (k >= 3 && k <= 5 && i % 5 > 0 && i % 5 < 4 && i > 1 && i < 28) col = "#e8a848";
          if ((i === 7 || i === 22) && k < 7) col = "#222a32"; // doors, open, people inside
          put(x, y, hex(col));
        }
      }
    }
    // the street lamp: the one warm light in the rain
    for (let yy = -14; yy <= 14; yy++) for (let xx = -16; xx <= 16; xx++) { const d = Math.hypot(xx, yy * 1.2); if (d < 16) add(LX - 4 + xx, LY + yy, hex("#e8a848"), (1 - d / 16) * 0.35); }
    put(LX - 4, LY, hex("#fffaf0")); put(LX - 5, LY, hex("#fff0c8")); put(LX - 3, LY, hex("#fff0c8")); put(LX - 4, LY + 1, hex("#ffc868"));
    for (let y = CURB + 5; y < H; y++) { const w = 1 + (y - CURB) / 12; if ((y + Math.floor(t * 6)) % 3 === 0) continue; for (let x = -w; x <= w; x++) add(LX - 4 + x + Math.sin(y * 0.8 + t * 3) * 1.2, y, hex("#e8a848"), 0.5 * (1 - (y - CURB) / 45) * (1 - Math.abs(x) / (w + 1))); }
    // taxis: far lane to the right, near lane to the left
    for (let k = 0; k < 2; k++) taxi(((t * 13 + k * 120) % (W + 60)) - 40, 80, 0.8, 1, t);
    for (let k = 0; k < 2; k++) taxi(W + 20 - ((t * 19 + k * 135) % (W + 80)), 100, 1.2, -1, t);
    // people under umbrellas on the pavement
    for (const w of walkers) {
      const span = W + 30, x = w.sp > 0 ? ((t * w.sp + w.ph) % span) - 15 : span - 15 - ((t * -w.sp + w.ph) % span);
      const step = Math.sin(t * 5 + w.ph), xi = Math.round(x);
      figure(put, xi, w.y, 13, INK, step);
      for (let dy = -4; dy <= 0; dy++) for (let dx = -6; dx <= 6; dx++) if (dx * dx / 36 + dy * dy / 16 <= 1) put(xi + dx, w.y - 13 + dy, dy === 0 && dx % 2 ? INK : w.col);
      for (let k = 0; k < 2; k++) put(xi, w.y - 13 + 1 + k, INK);
    }
    // the rain: slanted streaks, near ones longer and brighter, splashing on the road
    for (const d of drops) {
      const y = (d.y + t * d.sp) % (H + 8) - 4, x = (d.x - (y + 4) * 0.25) % (W + 40) - 10;
      const len = d.near > 0.7 ? 4 : 2, a = d.near > 0.7 ? 0.55 : 0.35;
      for (let k = 0; k < len; k++) add(x - k * 0.25, y - k, hex("#bcc6ce"), a);
      if (y > CURB + 6 && d.near > 0.85) { add(x - 1, y + 1, hex("#a8b4c0"), 0.4); add(x + 1, y + 1, hex("#a8b4c0"), 0.4); }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"munnar-tea-mist":()=>{
/* munnar-tea-mist: tea estate hills in drifting morning mist with pickers working the rows, hand-built.
 * A static scene (pale morning sky and sun, misty far ranges, the mid hill with its
 * estate bungalow and shade trees, the near hill clipped into rows of tea bushes) is
 * painted once; each frame adds mist drifting through the valleys and the pickers
 * moving along the rows with baskets on their backs, plucking leaves. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#8aa4b8", "#9cb2c0", "#b0c0c4", "#c4c8bc", "#d8cca8", "#e4d0a0", 9],
  ["#fff4d8", "#fffaf0", 2],
  ["#7a94a0", "#6e8894", "#627c88", "#5a7078", 4],
  ["#4a7a44", "#5e9050", "#74a45a", 3],
  ["#1e3a1e", "#2e5a2a", "#4a8a34", "#6aa840", "#8ac050", 6],
  ["#14281a", "#2a4a2a", 2],
  ["#d0d8d8", "#b8c4c8", 2],
  ["#d0302a", "#e8a020", "#c02a8a", "#2a6ac0", 4],
  ["#8a6a40", "#a88050", 2],
  ["#3a2a20", "#1a1410", 2],
  ["#b8402a", "#d0c8b8", 2],
]);

const meta = {
  slug: "munnar-tea-mist", name: "Tea Hills Mist", category: "india",
  note: "Morning mist drifts over hills clipped into rows of tea as pickers in bright saris work along the bushes with baskets on their backs.",
  tags: ["tea", "plantation", "hills", "mist", "morning", "india", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SUN = [152, 20], SR = 5;
const farTop = (x) => 30 + 10 * fbm(x / 34, 2, 3, 3) - 9 * Math.max(0, 1 - Math.abs(x - 52) / 40);
const midTop = (x) => 46 + 8 * Math.sin(x / 38 + 1) + 3 * fbm(x / 16, 4, 3, 5);
const nearTop = (x) => 66 + 9 * Math.sin(x / 46 - 0.6) + 2 * fbm(x / 12, 6, 2, 9);
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  const layer = new Uint8Array(W * H); // 0 sky, 1 far, 2 mid, 3 near
  // 1. pale morning sky, warm round the sun
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#8aa4b8"], [0.5, "#9cb2c0"], [1, "#b0c0c4"]], y / 50);
    c = mix(c, hex("#e4d0a0"), Math.pow(clamp(1 - Math.hypot(x - SUN[0], y - SUN[1]) / 34), 1.6) * 0.8);
    if (Math.hypot(x - SUN[0], y - SUN[1]) < SR) c = hex("#fff4d8");
    put(x, y, c);
  }
  put(SUN[0], SUN[1], hex("#fffaf0")); put(SUN[0] - 1, SUN[1], hex("#fffaf0"));
  // 2. far ranges, blue in the haze
  for (let x = 0; x < W; x++) for (let y = Math.floor(farTop(x)); y < H; y++) { put(x, y, mix(hex("#7a94a0"), hex("#627c88"), clamp((y - farTop(x)) / 16))); layer[y * W + x] = 1; }
  // 3. the mid hill: tea rows, shade trees and the estate bungalow
  const rows = (x, y, top, k, c0, c1, c2) => {
    const d = y - top, u = d / (k + d * 0.05), f = u - Math.floor(u);
    const tuft = noise2(x / 1.6, y * 0.9, 3);
    if (f < 0.22) return hex(c0);
    return mix(hex(c1), hex(c2), clamp(Math.sin(f * Math.PI) * 0.8 + tuft * 0.4 - 0.2));
  };
  for (let x = 0; x < W; x++) for (let y = Math.floor(midTop(x)); y < H; y++) { put(x, y, rows(x, y, midTop(x), 1.6, "#4a7a44", "#5e9050", "#74a45a")); layer[y * W + x] = 2; }
  const R = rng(6);
  const oak = (bx, by, h, dark) => {
    for (let k = 0; k < h; k++) put(bx + Math.round(Math.sin(k * 0.3) * 0.5), by - k, hex(dark));
    for (let k = 0; k < 4; k++) { const cy = by - h + k * 3, w = 2 + (k % 2); for (let x = -w; x <= w; x++) if (R() > 0.2) put(bx + x, cy, hex(dark)); for (let x = -w + 1; x < w; x++) put(bx + x, cy + 1, hex(dark)); }
  };
  for (let x = 6; x < W; x += 9 + Math.floor(R() * 8)) oak(x, Math.round(midTop(x)) + 4 + Math.floor(R() * 6), 9 + Math.floor(R() * 5), "#2a4a2a");
  // the bungalow on the mid hill
  const BX = 64, BY = Math.round(midTop(64)) + 4;
  rect(BX, BY - 5, BX + 14, BY, hex("#d0c8b8")); for (let k = 0; k < 4; k++) rect(BX - 1 + k, BY - 6 - k, BX + 15 - k, BY - 5 - k, hex("#b8402a"));
  rect(BX + 3, BY - 3, BX + 5, BY, hex("#3a2a20")); rect(BX + 9, BY - 4, BX + 11, BY - 2, hex("#3a2a20"));
  // 4. the near hill: big rows of clipped tea and a footpath down through them
  for (let x = 0; x < W; x++) for (let y = Math.floor(nearTop(x)); y < H; y++) { put(x, y, rows(x, y, nearTop(x), 2.4, "#1e3a1e", "#4a8a34", "#8ac050")); layer[y * W + x] = 3; }
  oak(28, Math.round(nearTop(28)) + 10, 30, "#14281a"); oak(176, Math.round(nearTop(176)) + 8, 26, "#14281a");

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#1a1410"), SKIN = hex("#3a2a20");
  const SARI = ["#d0302a", "#e8a020", "#c02a8a", "#2a6ac0", "#e8a020"].map(hex);
  const pickers = [
    { x0: 40, d: 10, h: 17, sp: 0.9, ph: 0 },
    { x0: 92, d: 18, h: 22, sp: -0.7, ph: 1.6 },
    { x0: 150, d: 8, h: 15, sp: 0.6, ph: 3.1 },
    { x0: 70, d: 30, h: 28, sp: 0.5, ph: 4.4 },
    { x0: 58, d: 2, h: 9, sp: -0.5, ph: 2.2 },
  ];
  return (t) => {
    out.set(base);
    // mist drifting through the valleys, thickest low in each band
    for (let y = 26; y < 92; y++) {
      for (let x = 0; x < W; x++) {
        const L = (y * W + x), lay = L >= 0 ? (y > nearTop(x) ? 3 : y > midTop(x) ? 2 : y > farTop(x) ? 1 : 0) : 0;
        let a = 0;
        if (lay === 1 || (lay === 2 && y < midTop(x) + 8)) { const n = fbm(x / 30 - t * 0.12, y / 6, 3, 2); a = clamp((n - 0.42) * 2.4) * clamp(1 - Math.abs(y - midTop(x) + 2) / 14); }
        if ((lay === 2 && y > nearTop(x) - 10) || (lay === 3 && y < nearTop(x) + 6)) { const n = fbm(x / 26 + t * 0.09, y / 5 + 9, 3, 7); a = Math.max(a, clamp((n - 0.45) * 2.2) * clamp(1 - Math.abs(y - nearTop(x)) / 12)); }
        if (a > 0.02) add(x, y, hex("#d0d8d8"), a * 0.85);
      }
    }
    // pickers moving slowly along their rows, waist deep in the tea
    for (let i = 0; i < pickers.length; i++) {
      const p = pickers[i], span = 60, x = Math.round(p.x0 + (((t * p.sp + p.ph * 7) % span + span) % span) - span / 2);
      const y = Math.round(nearTop(x) + p.d), dir = p.sp > 0 ? 1 : -1, col = SARI[i];
      const f = figure(put, x, y, p.h, col, 0, { skirt: true });
      rect(x - 1, f.shoulder[1], x + 2, f.shoulder[1] + Math.max(2, Math.round(p.h * 0.12)), hex(i % 2 ? "#d0c8b8" : "#2a6ac0"));
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (Math.abs(dx) + Math.abs(dy) < 2 || p.h > 20) put(x + dx, f.head[1] + dy, dy < 0 ? INK : SKIN);
      // the basket hanging on the back from a head strap
      const bw = Math.max(2, Math.round(p.h * 0.18)), bh = Math.max(3, Math.round(p.h * 0.32)), bx = x - dir * (bw + 1);
      rect(Math.min(bx, bx - dir * bw), f.shoulder[1], Math.max(bx, bx - dir * bw) + 1, f.shoulder[1] + bh, hex("#a88050"));
      for (let k = 0; k < bh; k += 2) put(bx - dir * Math.floor(bw / 2), f.shoulder[1] + k, hex("#8a6a40"));
      put(x - dir, f.head[1] - 1, hex("#8a6a40"));
      // plucking arm reaching down into the bushes and back
      const reach = (Math.sin(t * 2.6 + p.ph) + 1) / 2, ax = x + dir * Math.round(2 + reach * p.h * 0.15), ay = Math.round(f.hip[1] + reach * p.h * 0.1);
      const n = 6; for (let k = 0; k <= n; k++) put(lerp(f.shoulder[0] + dir, ax, k / n), lerp(f.shoulder[1] + 1, ay, k / n), SKIN);
      // bushes in front cover the legs
      const cut = f.hip[1] + 1;
      for (let yy = cut; yy <= y; yy++) for (let xx = x - bw - 4; xx <= x + bw + 4; xx++) { if (xx < 0 || xx >= W) continue; const i3 = (yy * W + xx) * 3; out[i3] = base[i3]; out[i3 + 1] = base[i3 + 1]; out[i3 + 2] = base[i3 + 2]; }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"mysore-palace-lights":()=>{
/* mysore-palace-lights: the palace lit by tens of thousands of bulbs at night, every dome and arch outlined in gold, hand-built.
 * Painted once: the deep night sky, the palace's dark mass with its central tower, onion domes and
 * arcades, the lawn and the fountain. Each frame switches the bulb outlines on in a sweep and holds
 * them, reflects the glow in the fountain pool and moves the crowd and a decorated elephant. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, dome, arch, stars, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PALACE = 2, LAWN = 3, POOL = 4;
const CX = 96, BASE = 80;

const base = new Canvas();
base.sky([[0, "#0c1030"], [0.7, "#1a2050"], [1, "#2e2a5a"]], SKY, 0, BASE);
stars(base, { n: 50, y1: 40, only: SKY, seed: 2 });
// the palace: the outline points (bulbs) are collected while the dark mass is painted
const OUT = [];
const mass = (x0, y0, x1, y1) => { base.rect(x0, y0, x1, y1, (x, y) => mix(hex("#4a3a4a"), hex("#2a2030"), clamp((y - y0) / (y1 - y0) * 0.5 + (x - x0) / (x1 - x0) * 0.3)), PALACE); for (let x = x0; x < x1; x += 2) OUT.push([x, y0]); for (let y = y0; y < y1; y += 2) { OUT.push([x0, y]); OUT.push([x1 - 1, y]); } };
const bulbDome = (cx, by, r, onion) => { dome(base, cx, by, r, { c: "#5a4a5a", shade: "#2a2030", finial: null, onion, m: PALACE }); const hgt = onion ? r * 1.5 : r; for (let a = 0; a <= Math.PI; a += 0.25) OUT.push([cx + Math.cos(a) * r * (onion ? 1.1 : 1), by - Math.sin(a) * hgt]); OUT.push([cx, by - hgt - 2]); };
mass(20, 52, 172, BASE);
for (let x = 26; x < 166; x += 8) { arch(base, x, 60, 5, 12, "#1a1420", PALACE); for (let a = 0; a <= Math.PI; a += 0.5) OUT.push([x + 2.5 + Math.cos(a) * 2.5, 62.5 - Math.sin(a) * 2.5]); }
mass(70, 36, 122, 52);
mass(86, 16, 106, 36);
bulbDome(CX, 16, 9, true);
for (const [x, y] of [[74, 36], [118, 36], [24, 52], [168, 52]]) bulbDome(x, y, 4, true);
for (const [x, y] of [[50, 52], [142, 52]]) bulbDome(x, y, 6, false);
// lawn and the fountain pool
base.rect(0, BASE, W, H, (x, y) => mix(hex("#1e3a24"), hex("#0e1e14"), clamp((y - BASE) / 28)), LAWN);
base.ellipse(CX, 96, 34, 6, "#1a2040", POOL);

balance(base, 0.4);
const PAL = fitPalette(base, { n: 46, extras: ["#ffe08a", "#fff4c4", "#ffb84a", "#ffffff", "#e84a6a", "#f2c84a", "#5a4a4a"] });

const meta = {
  slug: "mysore-palace-lights",
  name: "Mysore Palace Lights",
  category: "india",
  note: "The palace blazes at night with tens of thousands of bulbs outlining every dome and arch in gold, mirrored in the fountain as the crowd gathers and a decorated elephant walks past.",
  tags: ["mysore", "palace", "lights", "dasara", "night", "festival", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the lights sweep on from the centre outward over 3 s, hold, then reset every 16 s
    const ph = t % 16, reach = ph < 3 ? (ph / 3) * 100 : ph < 15 ? 999 : 0;
    for (const [x, y] of OUT) {
      if (Math.abs(x - CX) > reach) continue;
      f.put(x, y, "#ffe08a"); f.add(x + 1, y, "#ffb84a", 0.4); f.add(x, y + 1, "#ffb84a", 0.25);
      if (y < BASE && Math.abs(x - CX) < 34) { const ry = 2 * 96 - y - 10; if (ry > 91 && ry < 101) f.add(x, ry, "#ffe08a", 0.4, POOL); }
    }
    // the crowd, and a decorated elephant with a gold cloth walking slowly across
    for (let i = 0; i < 10; i++) { const x = (i * 21 + Math.sin(t * 0.3 + i) * 3) % W, y = 100 + (i % 3) * 3; person(f, x, y, { body: ["#e84a6a", "#ffffff", "#f2c84a"][i % 3], head: "#8a5a3a" }); }
    const ex = across(t, 2.2, 0.3), ey = 92, step = Math.sin(t * 2);
    f.rect(ex, ey - 9, ex + 14, ey - 3, "#5a4a4a"); f.rect(ex + 12, ey - 10, ex + 17, ey - 4, "#5a4a4a"); f.line(ex + 16, ey - 4, ex + 17, ey + 1, "#5a4a4a", 1);
    f.rect(ex + 3, ey - 9, ex + 11, ey - 5, "#f2c84a"); f.rect(ex + 5, ey - 12, ex + 9, ey - 9, "#e84a6a");
    for (const l of [1, 4, 9, 12]) f.rect(ex + l, ey - 3, ex + l + 2, ey + (l % 2 ? step : -step) * 0.5, "#5a4a4a");
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"pressure-cooker-whistle":()=>{
/* pressure-cooker-whistle: an aluminium pressure cooker on a gas flame builds pressure, its weight rattles and it whistles out a jet of steam, counting up to three. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract, TAU }=lib_kit;

const TILE = gradient(["#123e48", "#1a5260", "#246878", "#2e7c8c"], 5);           // 0..4
const ALU = gradient(["#4a4e56", "#6e737c", "#9aa0a8", "#c4c8ce", "#e8eaee", "#ffffff"], 10); // 5..14
const SLAB = gradient(["#141016", "#241e26", "#342c34"], 3);                       // 15..17
const NAMED = {
  grout: "#0a2a32", band: "#c85a1a", bandL: "#ffd04a", bake: "#141414", bakeL: "#3a3a3a", flame: "#2a6aff", flameL: "#8ad4ff",
  steel: "#c0c4cc", steelD: "#7a7e86", knob: "#202020", steam: "#ffffff", steamM: "#e4e8f0", steamD: "#b0b8c4",
  note: "#ffe066", noteD: "#c8a830", ink: "#2a2a6a", red: "#e83a2a", weight: "#1a1a1a", speck: "#6a5a6a",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[18 + i]));

const meta = {
  slug: "pressure-cooker-whistle",
  name: "Pressure Cooker Whistle",
  category: "india",
  note: "An aluminium pressure cooker on a gas flame builds pressure, its weight rattles, then it whistles out a jet of steam while a note on the wall counts to three.",
  tags: ["kitchen", "cooking", "india", "steam", "home", "loader"],
  cols: 72, rows: 40, fps: 24,
  palette: palette([...TILE, ...ALU, ...SLAB, ...Object.values(NAMED)]),
};

const W = 4;               // seconds per whistle
const VX = 35, VY = 16;    // vent

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 34) {
      const n = fbm(x * 0.4, y * 0.8, 2, 2);
      bg.push(y === 34 ? ["▀", K.steelD] : n > 0.7 ? ["▓", K.speck] : ["█", KEYS[15 + Math.floor(n * 2.99)]]);
      continue;
    }
    const grout = x % 8 === 0 || y % 4 === 0;
    const bandRow = y >= 24 && y <= 27;
    if (grout) { bg.push(["▓", K.grout]); continue; }
    if (bandRow) { bg.push([((x >> 1) + y) % 3 === 0 ? "◆" : "█", ((x >> 1) + y) % 3 === 0 ? K.bandL : K.band]); continue; }
    const n = fbm(x * 0.1, y * 0.2, 2, 6);
    bg.push(["█", KEYS[Math.min(4, Math.floor(clamp(0.55 + (n - 0.5) * 0.6 - y * 0.008) * 5))]]);
  }
  const put = (x, y, ch, co) => { if (x >= 0 && y >= 0 && x < cols && y < rows) bg[x + y * cols] = [ch, co]; };
  // gas stove
  for (let x = 12; x <= 60; x++) { put(x, 32, "▄", K.steel); put(x, 33, "█", K.steelD); }
  for (const kx of [16, 54]) { put(kx, 33, "●", K.knob); }
  // cooker body
  const B0 = 22, B1 = 49, BT = 19, BB = 30;
  for (let y = BT; y <= BB; y++) for (let x = B0; x <= B1; x++) {
    const u = (x - B0) / (B1 - B0);
    const l = clamp(0.25 + 0.75 * Math.sin(u * Math.PI) ** 0.6 - (u - 0.35) * 0.4 - (y === BB ? 0.3 : 0));
    put(x, y, y === BB ? "▀" : "█", KEYS[5 + Math.min(9, Math.floor(l * 10))]);
  }
  for (let x = B0 + 1; x < B1; x++) put(x, BT + 4, "▀", KEYS[7]);
  // lid and long handle
  for (let x = B0 - 1; x <= B1 + 1; x++) { put(x, BT - 1, "▄", KEYS[11]); put(x, BT, "█", KEYS[12]); }
  for (let x = B0 + 3; x <= B1 - 3; x++) put(x, BT - 2, "▄", KEYS[13]);
  for (let x = B1 + 1; x <= B1 + 18; x++) { put(x, BT + 1, "█", K.bake); put(x, BT, "▄", K.bakeL); }
  for (let x = B1 + 4; x <= B1 + 16; x++) put(x, BT - 1, "▄", K.bake);
  put(B1 + 18, BT + 2, "▀", K.bake);
  for (let x = B0 - 8; x <= B0 - 1; x++) put(x, BT + 1, "█", K.bake);
  put(VX, VY + 1, "█", KEYS[9]); put(VX, VY + 2, "█", KEYS[9]);

  // sticky note frame (drawn each frame with the counter)
  const r = rng(6);
  const puffs = Array.from({ length: 70 }, () => ({ d: r() * 0.9, sp: 16 + r() * 10, dr: (r() - 0.5) * 2, sw: r() * 6 }));

  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const tt = t + 1, n = Math.floor(tt / W), lt = tt - n * W;
    const blowing = lt > 2.5 && lt < 3.7;
    const count = (n % 3) + (lt > 2.5 ? 1 : 0);
    // flame under the base
    for (let x = 24; x <= 47; x++) {
      const h = 1 + Math.floor((0.5 + 0.5 * Math.sin(t * 13 + x * 1.9)) * 1.6);
      for (let j = 0; j < h; j++) g.set(x, 31 - j, j === h - 1 ? "▓" : "█", j === 0 ? K.flame : K.flameL);
    }
    // weight: still, then rattling faster, then lifted while the steam blows
    const press = clamp(lt / 2.5);
    let wy = VY - 1, wx = VX;
    if (blowing) wy = VY - 2;
    else if (press > 0.5 && Math.sin(t * (20 + press * 30)) > 0.4) wx = VX + (Math.sin(t * 37) > 0 ? 1 : -1) * 0;
    const jig = !blowing && press > 0.5 && Math.sin(t * (18 + press * 40)) > 0.3;
    g.text(wx - 1, wy - (jig ? 1 : 0), "▄█▄", K.weight);
    g.text(wx - 1, wy + 1 - (jig ? 1 : 0), "▀█▀", K.weight);
    // a thin wisp before the whistle, a jet and cloud during it, drifting remains after
    for (const p of puffs) {
      const age = blowing ? lt - 2.5 - p.d * 0.9 : lt >= 3.7 ? lt - 2.5 - p.d * 0.9 : -1;
      if (age < 0 || age > 1.8) continue;
      const rise = age * p.sp * (1 - age * 0.25);
      const y = VY - 2 - rise;
      const spread = Math.max(0, rise - 2) * 0.9;
      const x = VX + p.dr * spread * 1.6 + Math.sin(age * 4 + p.sw) * age * 1.5 + age * 4;
      if (y < -1) continue;
      const ch = age < 0.35 ? "█" : age < 0.8 ? "▓" : age < 1.3 ? "▒" : "░";
      const co = age < 0.5 ? K.steam : age < 1.1 ? K.steamM : K.steamD;
      const w = Math.min(3, Math.floor(spread / 3));
      for (let k = -w; k <= w; k++) g.set(x + k, y, Math.abs(k) === w && w > 0 ? "▒" : ch, co);
      if (spread > 4) g.set(x, y + 1, "░", K.steamD);
    }
    if (!blowing && lt < 2.5) {
      for (let k = 0; k < 4; k++) {
        const ph = fract(t * 0.8 + k / 4);
        g.set(VX + Math.sin(ph * 6 + k) * 1.2 + ph * 2, VY - 2 - ph * 6 * press, ph < 0.5 ? "▒" : "░", K.steamM);
      }
    }
    if (blowing) {
      const word = "WHEEEE!";
      const nshow = Math.min(word.length, 1 + Math.floor((lt - 2.5) * 10));
      g.text(VX + 8, 5, word.slice(0, nshow), K.red);
    }
    // sticky note counting whistles, fixed width
    g.fill(2, 3, 13, 6, "█", K.note);
    g.hline(2, 14, 8, "▀", K.noteD);
    g.text(3, 4, "whistles", K.ink);
    g.text(4, 6, `${count} of 3`, K.ink);
    for (let k = 0; k < 3; k++) g.set(10 + k, 7, k < count ? "●" : "○", K.red);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pushkar-camel-fair":()=>{
/* pushkar-camel-fair: the desert camel fair at sunset, a big wheel turning over the tents and camels crossing the dunes, hand-built.
 * Painted once: the sunset sky, the sun on the horizon, the low hills, rolling dunes lit on their crests,
 * the white and striped tents of the fair, resting camels. Each frame turns the big wheel with its
 * swinging cars, walks a camel train with riders across the sand, raises their dust and flies birds home. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, flag, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, DUNE = 3, TENT = 4, FRONT = 5;
const HOR = 58, WX = 46, WY = 36, WR = 20;

const base = new Canvas();
base.sky([[0, "#8a90c0"], [0.45, "#e0a0a8"], [0.8, "#ffb878"], [1, "#ffe0a0"]], SKY, 0, HOR + 1);
base.glow(138, 52, 6, 40, "#fff4d0", 0.65, SKY);
base.ridge({ base: 0.5, amp: 0.05, f: 3, seed: 4, top: "#b88a8a", bot: "#a07a7a", depth: 10, m: HILL });
// rolling dunes: each a smooth swell, lit gold on the sunward face and rosy in the lee
for (const [y0, amp, f0, seed, lit, shade] of [[60, 4, 2, 1, "#ffd8a0", "#f0b890"], [70, 6, 1.6, 5, "#ffd090", "#e8a888"], [84, 7, 1.3, 9, "#f8c888", "#d89c80"]]) {
  for (let x = 0; x < W; x++) {
    const c = y0 - amp * Math.sin(x / W * Math.PI * f0 * 2 + seed) - fbm(x / 40, seed, 2, seed) * 4;
    const slope = Math.cos(x / W * Math.PI * f0 * 2 + seed);
    for (let y = Math.floor(c); y < H; y++) base.put(x, y, mix(mix(hex(lit), hex(shade), clamp(0.5 + slope * 0.7)), hex("#c08a6a"), clamp((y - c) / 34)), DUNE);
  }
}
// the fair: rows of tents, white canvas and red-striped, with pennants
for (let i = 0; i < 14; i++) {
  const x = 70 + i * 9 + (i % 3) * 2, y = 66 + (i % 2) * 2, w = 6 + (i % 3);
  base.poly([[x - w / 2, y], [x + w / 2, y], [x, y - 5]], i % 3 === 1 ? "#f8b8a8" : "#fff4e4", TENT);
  if (i % 3 === 1) for (let k = 0; k < 3; k++) base.line(x - 2 + k * 2, y, x, y - 5, "#f08a7a", 1, TENT);
  base.rect(x - 1, y - 2, x + 1, y, "#7a5a48", TENT);
}
// the wheel's frame: two legs to the hub
base.line(WX - 12, HOR + 10, WX, WY, "#4a3040", 1, FRONT); base.line(WX + 12, HOR + 10, WX, WY, "#4a3040", 1, FRONT);
// camels resting in the foreground sand, legs folded
for (const [x, y] of [[20, 98], [34, 101], [162, 100], [178, 97]]) {
  base.ellipse(x, y - 3, 6, 3, "#6a4430", FRONT); base.ellipse(x - 1, y - 6, 2.6, 1.6, "#6a4430", FRONT);
  base.line(x + 5, y - 3, x + 8, y - 9, "#6a4430", 2, FRONT); base.rect(x + 7, y - 10, x + 11, y - 8, "#6a4430", FRONT);
}

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#3a2a2a", "#5a3a28", "#f08a5a", "#f2c84a", "#e8f0a0", "#f4f0e8", "#e86a7a", "#ffe8c8"] });

const meta = {
  slug: "pushkar-camel-fair",
  name: "Pushkar Camel Fair",
  category: "india",
  note: "A big wheel turns over the tents of the desert camel fair as a camel train with turbaned riders crosses the dunes at sunset, kicking up gold dust.",
  tags: ["pushkar", "camel-fair", "rajasthan", "desert", "camels", "ferris-wheel", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a camel walking, side-on: hump, long legs swinging, neck stretched forward, a rider with a bright turban
function camel(f, x, y, dir, step, rider) {
  const c = "#3a2a2a";
  f.ellipse(x, y - 9, 5, 2.4, c); f.ellipse(x - dir, y - 11.5, 2.6, 1.8, c);
  f.line(x + dir * 4, y - 9, x + dir * 7, y - 13, c, 1); f.line(x + dir * 5, y - 9, x + dir * 8, y - 13, c, 1);
  f.line(x + dir * 7, y - 14, x + dir * 10, y - 13, c, 2);
  for (const [lx, ph] of [[-4, 0], [-2, 1], [3, 1], [5, 0]]) { const sw = (step + ph) % 2 ? 1 : -1; f.line(x + lx * dir, y - 8, x + lx * dir + sw, y, c, 1); }
  f.put(x + dir * 6, y - 11, "#f08a5a"); f.put(x + dir * 2, y - 8, "#f2c84a"); f.put(x - dir * 3, y - 8, "#e86a7a");
  if (rider) { f.rect(x - 1, y - 16, x + 1, y - 12, rider); f.rect(x - 1, y - 18, x + 1, y - 16, "#f2c84a"); }
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the big wheel: rim, spokes turning, cars hanging level (24 s a turn)
    const a0 = (t / 24) * Math.PI * 2;
    for (let k = 0; k < 120; k++) { const a = (k / 120) * Math.PI * 2; f.put(WX + Math.cos(a) * WR, WY + Math.sin(a) * WR, "#4a3040"); }
    for (let k = 0; k < 10; k++) {
      const a = a0 + (k / 10) * Math.PI * 2, cx = WX + Math.cos(a) * WR, cy = WY + Math.sin(a) * WR;
      f.line(WX, WY, cx, cy, "#4a3040", 1);
      f.rect(cx - 1, cy + 1, cx + 2, cy + 3, k % 2 ? "#f2c84a" : "#e86a7a");
    }
    f.rect(WX - 1, WY - 1, WX + 2, WY + 2, "#4a3040");
    // pennants on the tallest tents
    flag(f, t, 88, 56, 4, 2, "#f2c84a", { pole: "#7a5a48" });
    flag(f, t + 0.9, 133, 56, 4, 2, "#e86a7a", { pole: "#7a5a48" });
    // a camel train with riders crossing the dunes, dust lifting from their feet (36 s)
    const p = (t % 36) / 36;
    for (let i = 0; i < 4; i++) {
      const x = lerp(W + 20, -60, p) + i * 18, y = 82 - Math.sin(x / W * Math.PI * 2.6 + 9) * 4;
      if (x < -14 || x > W + 14) continue;
      camel(f, Math.round(x), Math.round(y), -1, Math.floor(t * 3 + i), i % 2 ? "#f08a5a" : "#ffffff");
      for (let k = 0; k < 8; k++) { const d = (t * 1.5 + k * 0.6) % 4; f.add(x + 6 + d * 3, y - d * 1.2 - (k % 3), "#ffe8c8", 0.35 * (1 - d / 4)); }
    }
    birds(f, t, { n: 6, y: 16, period: 18, c: "#3a2a2a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"qutub-minar-dusk":()=>{
/* qutub-minar-dusk: the tall fluted red sandstone minaret with its carved balconies at dusk, ruined arches at its foot, hand-built.
 * Painted once: the dusk sky, the tapering fluted tower in five storeys with projecting balconies and
 * bands of carved script, the ruined screen of arches beside it, and the lawns. Each frame circles
 * parakeets and kites around the tower, lights lamps along the path and walks visitors. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, arch, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, TOWER = 2, RUIN = 3, LAWN = 4;
const CX = 118, BASE = 92, TOP = 6;

const base = new Canvas();
base.sky([[0, "#3a4a8a"], [0.45, "#a87aa0"], [0.8, "#f8a078"], [1, "#ffcf98"]], SKY, 0, BASE);
base.glow(40, 70, 5, 34, "#fff0c4", 0.55, SKY);
// the minaret: five storeys tapering upward, fluted (alternating round and angular flutes), red below,
// buff and white marble above, a balcony ring at each storey
const storeys = [[BASE, 52, 12, "#e88a62", "#8a3a2a"], [52, 32, 10, "#ec9a6e", "#8e4030"], [32, 20, 8.5, "#f0a878", "#944632"], [20, 12, 7, "#f4e4d4", "#a8988e"], [12, TOP, 5.5, "#f8ece0", "#b0a294"]];
for (const [y1, y0, hw, c1, c2] of storeys) {
  for (let y = y0; y < y1; y++) {
    const w = hw + (y - y0) / (y1 - y0) * 2.5;
    for (let x = Math.floor(CX - w); x <= CX + w; x++) {
      const u = (x - CX) / w, flute = Math.cos(u * Math.PI * 4) > 0.3 ? 0.18 : 0;
      base.put(x, y, mix(hex(c1), hex(c2), clamp((u + 1) * 0.45 + flute)), TOWER);
    }
    if ((y - y0) % 6 === 2) for (let x = Math.floor(CX - w); x <= CX + w; x += 2) base.put(x, y, mix(hex(c2), hex("#5a2a22"), 0.4), TOWER); // carved bands
  }
  const bw = hw + 4; // the balcony ring
  base.rect(CX - bw, y0 - 1, CX + bw + 1, y0 + 1, (x) => mix(hex("#ffd8b0"), hex("#7a3a2a"), clamp((x - CX + bw) / (2 * bw))), TOWER);
  for (let x = CX - bw; x <= CX + bw; x += 2) base.put(x, y0 + 1, "#7a3a2a", TOWER);
}
base.rect(CX - 1, TOP - 3, CX + 2, TOP, "#e8d8c8", TOWER);
// the ruined screen of tall pointed arches on the left
base.rect(14, 54, 86, BASE, (x, y) => mix(hex("#e8a07a"), hex("#8a4a3a"), clamp((x - 14) / 72 * 0.6 + noise2(x / 2, y / 2, 4) * 0.15)), RUIN);
for (const [x, w, h] of [[20, 12, 30], [40, 18, 34], [66, 12, 30]]) { arch(base, x, BASE - h, w, h, "#3a2a3a", RUIN); base.poly([[x, BASE - h + w / 2], [x + w, BASE - h + w / 2], [x + w / 2, BASE - h - 4]], "#3a2a3a", RUIN); }
for (let x = 14; x < 86; x += 3) base.put(x, 53, "#c87a5a", RUIN);
// the lawns and the path
base.rect(0, BASE, W, H, (x, y) => (Math.abs(x - CX) < 8 + (y - BASE) * 0.6 ? mix(hex("#e8d0b8"), hex("#a8907e"), (y - BASE) / 16) : mix(hex("#7a9a4a"), hex("#3e5a2e"), clamp((y - BASE) / 16 + fbm(x / 4, y / 2, 2, 5) * 0.3))), LAWN);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#3ac86a", "#ffd27a", "#1e1820", "#ffffff", "#e84a3a", "#f2c84a"] });

const meta = {
  slug: "qutub-minar-dusk",
  name: "Qutub Minar Dusk",
  category: "india",
  note: "The tall fluted sandstone minaret with its carved balconies rises over ruined arches at dusk as parakeets and kites circle it and the path lamps come on.",
  tags: ["delhi", "qutub-minar", "minaret", "monument", "dusk", "heritage", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // parakeets circling the tower, green flashes
    for (let i = 0; i < 6; i++) {
      const a = t * 0.9 + i * 1.05, x = CX + Math.cos(a) * (22 + (i % 2) * 6), y = 30 + Math.sin(a) * 4 + i * 4;
      if (Math.sin(a) > 0 || f.maskAt(x, y) !== TOWER) { f.rect(x, y, x + 2, y + 1, "#3ac86a"); f.put(x - 1, y + 1, "#3ac86a"); }
    }
    birds(f, t, { n: 3, y: 16, period: 14, c: "#1e1820", only: SKY, spread: 2.2 });
    // the path lamps lighting one after another
    const on = Math.min(6, Math.floor((t % 14) / 1.5));
    for (let i = 0; i < 6; i++) { const y = BASE + 2 + i * 2.6, x = CX - 10 - i * 1.6; f.rect(x, y - 3, x + 1, y, "#1e1820"); if (i < on) f.glow(x, y - 4, 0.5, 3, "#ffd27a", 0.7); f.rect(x + 20 + i * 3.2, y - 3, x + 21 + i * 3.2, y, "#1e1820"); if (i < on) f.glow(x + 20 + i * 3.2, y - 4, 0.5, 3, "#ffd27a", 0.7); }
    for (const [ph, c] of [[0.1, "#e84a3a"], [0.5, "#f2c84a"], [0.8, "#ffffff"]]) person(f, across(t, 2.6, ph), 100, { body: c, head: "#8a5a3a", step: Math.floor(t * 4 + ph * 9) });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"rangoli-powder-bloom":()=>{
/* rangoli-powder-bloom: a symmetric rangoli drawing itself ring by ring in coloured powder on a red oxide floor. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract, TAU }=lib_kit;

const FLOOR = gradient(["#2a0a08", "#4a140e", "#6e2214", "#8e3420"], 8);                 // 0..7
const NAMED = {
  white: "#fff6e6", chalk: "#d8c8b8", yellow: "#ffd21a", orange: "#ff8a10", red: "#ff2a2a",
  magenta: "#ff2a9a", pink: "#ff8ac8", purple: "#a440ff", blue: "#2a8cff", teal: "#14d2c0",
  green: "#3ad24a", lime: "#b8f040", skin: "#b0703c", skinD: "#7a4424", skinL: "#d8925a",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[8 + i]));

const meta = {
  slug: "rangoli-powder-bloom",
  name: "Rangoli Powder Bloom",
  category: "india",
  note: "A symmetric rangoli draws itself ring by ring in bright coloured powder, trickled from a pinching hand onto a red oxide floor.",
  tags: ["rangoli", "india", "festival", "pattern", "hero", "wallpaper"],
  cols: 96, rows: 38, fps: 20,
  palette: palette([...FLOOR, ...Object.values(NAMED)]),
};

const SH = " ░▒▓█";
// ring outer edges (normalised radius); the pattern draws inside out
const RINGS = [0.1, 0.24, 0.31, 0.5, 0.57, 0.8, 0.88, 1.0];
const SCHEMES = [
  ["yellow", "magenta", "orange", "green", "blue", "red", "teal", "purple"],
  ["orange", "blue", "yellow", "magenta", "green", "purple", "pink", "teal"],
  ["white", "green", "red", "yellow", "purple", "orange", "lime", "magenta"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 48, cy = 19, R = 34;
  const P = 16, DRAW = 11, HOLD = 3.6;
  // static floor
  const floor = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const n = fbm(x * 0.12, y * 0.25, 3, 4), grout = x % 16 === 0 || y % 8 === 0;
    const v = clamp(0.42 + (n - 0.5) * 0.35);
    floor.push(grout ? ["░", KEYS[1]] : [n > 0.55 ? "▓" : "█", KEYS[2 + Math.min(4, Math.floor(v * 6))]]);
  }
  const ringOf = (r) => { for (let i = 0; i < RINGS.length; i++) if (r < RINGS[i]) return i; return -1; };

  function motif(ring, r, th, S) {
    const c = (i) => K[S[i % S.length]];
    switch (ring) {
      case 0: return r < 0.045 ? ["●", K.white] : ["█", c(0)];
      case 1: {
        const p = (r - 0.1) / 0.14;
        const w = Math.abs(Math.cos(4 * th));
        return w > p * 0.8 + 0.1 ? [w > 0.85 ? "█" : "▓", c(1)] : ["▒", c(2)];
      }
      case 2: return [Math.floor((th / TAU) * 24 + 24) % 2 ? "◆" : "•", K.white];
      case 3: {
        const p = (r - 0.31) / 0.19;
        const a = (th / TAU) * 16 + 16, idx = Math.floor(a), w = Math.abs(fract(a) - 0.5) * 2;
        if (w < (1 - p) * 0.9 + 0.08) return [w < 0.35 ? "█" : "▓", idx % 2 ? c(3) : c(4)];
        return ["▒", c(5)];
      }
      case 4: return [Math.floor((th / TAU) * 40 + 40) % 2 ? "●" : "•", Math.floor((th / TAU) * 40 + 40) % 4 < 2 ? K.yellow : K.white];
      case 5: {
        const p = (r - 0.57) / 0.23;
        const a = (th / TAU) * 8 + 8.5, w = Math.abs(fract(a) - 0.5) * 2;
        if (w < (1 - p) * 0.95) return [p > 0.75 ? "▓" : "█", p > 0.75 ? c(6) : c(1)];
        const b = (th / TAU) * 8 + 8, wb = Math.abs(fract(b) - 0.5) * 2;
        if (wb < (1 - p) * 0.55) return ["▓", c(7)];
        return ["▒", c(2)];
      }
      case 6: return [Math.floor((th / TAU) * 48 + 48) % 3 === 0 ? "◆" : "▓", Math.floor((th / TAU) * 48 + 48) % 3 === 0 ? K.white : c(4)];
      case 7: {
        const a = (th / TAU) * 24 + 24, bump = 1 - Math.abs(fract(a) - 0.5) * 2;
        const edge = 0.88 + 0.12 * (0.3 + 0.7 * bump);
        if (r > edge) return null;
        return r > edge - 0.035 ? ["▒", K.white] : ["▓", Math.floor(a) % 2 ? c(0) : c(3)];
      }
    }
    return null;
  }

  return (t) => {
    g.clear();
    const tt = t + 7, n = Math.floor(tt / P), lt = tt - n * P;
    const S = SCHEMES[n % SCHEMES.length];
    // progress through rings: p in 0..RINGS.length (fractional part sweeps the angle)
    let prog;
    if (lt < DRAW) prog = (lt / DRAW) * RINGS.length;
    else if (lt < DRAW + HOLD) prog = RINGS.length;
    else prog = RINGS.length * (1 - (lt - DRAW - HOLD) / (P - DRAW - HOLD)); // swept away from the rim
    const sweeping = lt >= DRAW + HOLD;
    const curRing = Math.floor(prog), frac = prog - curRing;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      const dx = x - cx, dy = (y - cy) * 2.1;
      const r = Math.hypot(dx, dy) / R;
      let th = Math.atan2(dx, -dy);                   // 0 at the top, symmetric left and right
      const ring = r < 1 ? ringOf(r) : -1;
      let shown = false;
      if (ring >= 0) {
        if (sweeping) shown = r < prog / RINGS.length;
        else shown = ring < curRing || (ring === curRing && Math.abs(th) / Math.PI < frac);
      }
      if (shown) {
        const m = motif(ring, r, th, S);
        if (m) { g.set(x, y, m[0], m[1]); continue; }
      } else if (ring >= 0 && ring <= curRing + 1 && !sweeping) {
        // faint chalk guide circles ahead of the powder
        const edge = RINGS[ring];
        if (Math.abs(r - edge) < 0.012) { g.set(x, y, "·", K.chalk); continue; }
      }
      g.set(x, y, floor[i][0], floor[i][1]);
    }
    // the hand trickling powder at the drawing front
    if (!sweeping && lt < DRAW) {
      const ring = Math.min(RINGS.length - 1, curRing);
      const r0 = ring === 0 ? 0 : RINGS[ring - 1];
      const rm = ((r0 + RINGS[ring]) / 2) * R;
      const side = Math.floor(lt * 1.3) % 2 ? 1 : -1;
      const a = frac * Math.PI * side;
      const px = Math.round(cx + Math.sin(a) * rm), py = Math.round(cy - (Math.cos(a) * rm) / 2.1);
      const col = K[S[(ring + 1) % S.length]];
      g.set(px, py, "●", col);
      for (let k = 1; k <= 3; k++) g.set(px + (k === 2 ? 1 : 0), py - k, k % 2 ? "•" : "·", col);
      const hx = px - 1, hy = py - 7;
      g.text(hx - 1, hy, "▄██▄", K.skinD);
      g.text(hx - 2, hy + 1, "▐████▌", K.skin);
      g.text(hx - 1, hy + 2, "████", K.skinL);
      g.text(hx, hy + 3, "▀▀", K.skin);
      g.set(hx + 3, hy + 3, "▀", K.skinD);
      for (let k = 1; k <= 4; k++) g.text(hx - 2 + k, hy - k, "███", k > 2 ? K.skinD : K.skin);
    }
    // a sweeping broom of powder dust at the rim while it is cleared
    if (sweeping) {
      const rr = (prog / RINGS.length) * R;
      for (let k = 0; k < 40; k++) {
        const a = (k / 40) * TAU + lt;
        g.set(cx + Math.cos(a) * (rr + 1 + (k % 3)), cy + (Math.sin(a) * (rr + 1)) / 2.1, k % 2 ? "░" : "·", K[S[k % S.length]]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rhino-grassland-mist":()=>{
/* rhino-grassland-mist: one-horned rhinos grazing in tall elephant grass on a misty morning, egrets riding their backs, hand-built.
 * Painted once: the pale morning sky with the sun a soft disc in the haze, the far forest line, the
 * swamp pool reflecting the light, and the tall pale-gold grass in waves across the plain. Each frame
 * moves the rhinos as they graze, lifts and settles the egrets, drifts the mist through the grass,
 * sways the grass heads and walks an elephant safari along the far edge. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, TREES = 2, POOL = 3, GRASS = 4;
const HOR = 50;

const base = new Canvas();
base.sky([[0, "#b8c4d4"], [0.7, "#e8e4dc"], [1, "#f4ecd8"]], SKY, 0, HOR + 1);
base.glow(140, 26, 6, 26, "#fff8e8", 0.6, SKY);
// the far forest, faint in the mist
for (let x = 0; x < W; x++) { const top = HOR - 8 - fbm(x / 7, 2, 3, 5) * 8 - (Math.abs(Math.sin(x / 9)) * 4); for (let y = Math.floor(top); y < HOR + 1; y++) base.put(x, y, mix(hex("#c8d0c4"), hex("#b4bcb0"), (y - top) / 16), TREES); }
// the plain: a swamp pool in the middle distance, the tall grass in bands of gold and green
base.rect(0, HOR, W, H, (x, y) => { const n = fbm(x / 9, y / 3, 3, 2), stalk = Math.sin(x * 1.7 + n * 6) > 0.2; return mix(mix(hex("#f4e8b8"), hex("#d4cc94"), clamp((y - HOR) / 50 + n * 0.3)), hex("#7a7c4e"), stalk ? 0.5 : 0); }, GRASS);
for (let y = 58; y < 66; y++) for (let x = 20; x < 120; x++) { const d = Math.hypot((x - 70) / 50, (y - 62) / 4) + fbm(x / 6, y, 2, 3) * 0.2; if (d < 1) base.put(x, y, mix(hex("#f0ece0"), hex("#c8ccc8"), (y - 58) / 8), POOL); }

balance(base, 0.3);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#5a5456", "#3e383a", "#2a2426", "#e8c8a0", "#a8a0a0", "#2a2622", "#f2c84a"] });

const meta = {
  slug: "rhino-grassland-mist",
  name: "Rhino Grassland Mist",
  category: "india",
  note: "One-horned rhinos graze in tall elephant grass on a misty morning, white egrets riding their backs and lifting off, as a safari elephant walks the far edge of the plain.",
  tags: ["kaziranga", "rhino", "one-horned-rhino", "grassland", "assam", "egrets", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a one-horned rhino side-on, facing dir: armoured plates, low head, the horn, small ears
function rhino(f, x, y, s, dir, graze) {
  const c = "#5a5456", d = "#3e383a";
  f.ellipse(x, y - 6 * s, 9 * s, 5 * s, c);
  for (const k of [-4, 3]) f.line(x + k * s, y - 10 * s, x + k * s, y - 2 * s, d, 1);
  const hx = x + dir * 10 * s, hy = y - (4 - graze * 2) * s;
  f.ellipse(hx, hy, 3.6 * s, 2.6 * s, c);
  f.line(hx + dir * 3 * s, hy - s, hx + dir * 3 * s, hy - 4 * s, "#2a2426", Math.max(1, Math.round(s)));
  f.put(hx - dir * 2 * s, hy - 3 * s, d);
  for (const lx of [-6, -3, 4, 7]) f.rect(x + lx * s - s, y - 2 * s, x + lx * s + s, y, d);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // a safari elephant walking the far edge of the plain, riders aboard
    const ex = ((t * 2) % (W + 30)) - 15;
    f.ellipse(ex, HOR + 1, 4, 2.4, "#a8a0a0"); f.ellipse(ex + 4, HOR, 1.8, 1.8, "#a8a0a0"); f.rect(ex - 2, HOR - 4, ex + 2, HOR - 1, "#e8c8a0");
    // the rhinos grazing: heads dipping into the grass and lifting, shuffling slowly forward
    for (const [x0, y, s, dir, ph] of [[60, 92, 1.4, 1, 0], [138, 84, 1.1, -1, 2], [100, 72, 0.7, 1, 4]]) {
      const graze = (Math.sin(t * 0.7 + ph) + 1) / 2, x = x0 + Math.sin(t * 0.08 + ph) * 6 * dir;
      rhino(f, Math.round(x), y, s, dir, graze);
    }
    // egrets riding on the rhinos' backs, lifting off and settling (12 s)
    for (const [x0, y, ph] of [[58, 79, 0], [140, 74, 6]]) {
      const q = ((t + ph) % 12) / 12, fly = q > 0.7, h = fly ? Math.sin((q - 0.7) / 0.3 * Math.PI) * 10 : 0, x = x0 + (fly ? Math.sin((q - 0.7) / 0.3 * Math.PI) * 8 : 0), up = Math.sin(t * 10) > 0;
      f.rect(x, y - h, x + 2, y - h + 1, "#ffffff"); f.put(x + 2, y - h - 1, "#ffffff"); f.put(x + 3, y - h - 1, "#f2c84a");
      if (fly) { f.put(x - 1, y - h - (up ? 1 : -1), "#ffffff"); f.put(x + 1, y - h - (up ? 2 : -1), "#ffffff"); }
    }
    // the grass in front of them, its heads swaying in the breeze
    for (let x = 0; x < W; x += 2) { const y = 100 + (x * 7) % 8, sw = Math.round(Math.sin(t * 1.2 + x * 0.15) * 1.5); f.line(x, H, x + sw, y, "#b8ac70", 1); f.put(x + sw, y - 1, "#f4ecd8"); }
    mist(f, t, { y0: 36, y1: 86, c: "#ffffff", a: 0.5, speed: 0.05, scale: 26, cut: 0.42 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"rishikesh-suspension-bridge":()=>{
/* rishikesh-suspension-bridge: the iron suspension bridge across the green Ganga between forested hills, temples on the bank, hand-built.
 * Painted once: the morning sky, steep forested hills, the many-storeyed temple tower on the far bank,
 * the jade-green river with white rapids, the bridge's towers and sweeping cables. Each frame walks
 * pilgrims and a cow across the bridge, runs rafts down the rapids and swings monkeys on the cables. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, TEMPLE = 3, RIVER = 4, BRIDGE = 5;
const DECK = 58, T1 = 18, T2 = 176;

const base = new Canvas();
base.sky([[0, "#7aa8d8"], [0.7, "#c4d8ea"], [1, "#eef0e8"]], SKY, 0, 30);
base.ridge({ base: 0.26, amp: 0.12, f: 2.5, seed: 4, top: "#8aa878", bot: "#5a7a52", depth: 30, m: HILL });
base.ridge({ base: 0.4, amp: 0.1, f: 3, seed: 9, top: "#5a8a4a", bot: "#2e5a32", depth: 30, m: HILL });
// the temple tower on the far bank: thirteen storeys, cream and orange, flags on top
for (let k = 0; k < 11; k++) {
  const hw = 12 - k * 0.7, y0 = 66 - (k + 1) * 4.2;
  base.rect(130 - hw, y0, 130 + hw + 1, y0 + 4.2, (x, y) => (y - y0 < 1 ? hex("#e8783a") : mix(hex("#fff4e0"), hex("#c8a890"), clamp((x - 130 + hw) / (2 * hw)))), TEMPLE);
  for (let x = 130 - hw + 2; x < 130 + hw - 1; x += 3) base.put(x, y0 + 2, "#8a5a4a", TEMPLE);
}
base.rect(128, 12, 133, 20, "#e8783a", TEMPLE);
// the river: jade green with white rapids around the rocks
base.rect(0, 66, W, H, (x, y) => {
  const rapid = fbm(x / 8, y / 2, 3, 6) > 0.62 + (y - 66) / 200;
  return rapid ? hex("#f4fcf8") : mix(hex("#5ac0a0"), hex("#1e7a6a"), clamp((y - 66) / 40 + noise2(x / 6, y / 3, 4) * 0.2));
}, RIVER);
for (const [x, y, r] of [[30, 84, 4], [150, 96, 5], [90, 102, 3]]) base.ellipse(x, y, r * 1.4, r * 0.6, "#6a6a62", RIVER);
// the bridge: two tall towers, the main cables sagging between them, hangers, the deck
for (const tx of [T1, T2]) { base.rect(tx - 3, 22, tx + 4, 70, (x) => mix(hex("#f4f0e8"), hex("#a8a4a0"), clamp((x - tx + 3) / 7)), BRIDGE); base.rect(tx - 4, 22, tx + 5, 25, "#e8783a", BRIDGE); }
const cable = (x) => 26 + Math.pow((x - (T1 + T2) / 2) / ((T2 - T1) / 2), 2) * -24 + 24 + 6;
for (let x = T1; x <= T2; x++) {
  const cy = 30 + (1 - Math.pow((x - (T1 + T2) / 2) / ((T2 - T1) / 2), 2)) * 22;
  base.put(x, cy, "#3a3a42", BRIDGE);
  if ((x - T1) % 4 === 0) base.rect(x, cy, x + 1, DECK, "#6a6a72", BRIDGE);
}
base.rect(T1, DECK, T2, DECK + 2, "#5a5a62", BRIDGE);
for (let x = T1; x < T2; x += 2) base.put(x, DECK - 2, "#8a8a92", BRIDGE);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 48, extras: ["#ff8a3a", "#ffffff", "#e84a3a", "#f2c84a", "#3a6ab8", "#f4f0e8", "#5a4a3a"] });

const meta = {
  slug: "rishikesh-suspension-bridge",
  name: "Rishikesh Suspension Bridge",
  category: "india",
  note: "The iron suspension bridge spans the jade-green Ganga between forested hills and a towering temple as pilgrims and a cow cross, rafts shoot the rapids and monkeys swing on the cables.",
  tags: ["rishikesh", "ganga", "bridge", "temple", "rafting", "himalaya", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 26, y1: 46, c: "#f4f0e8", a: 0.35, speed: 0.03, scale: 26, cut: 0.5 });
    // pilgrims in saffron and a cow crossing the bridge
    for (const [ph, c, dir] of [[0, "#ff8a3a", 1], [0.3, "#ffffff", -1], [0.55, "#ff8a3a", 1], [0.8, "#e84a3a", -1]]) {
      const u = across(t, 3, ph, T2 - T1, 0), x = T1 + (dir > 0 ? u : T2 - T1 - u);
      person(f, x, DECK - 1, { body: c, head: "#8a5a3a", step: Math.floor(t * 4 + ph * 9) });
    }
    const cx = T1 + across(t, 1.6, 0.4, T2 - T1, 0);
    f.rect(cx, DECK - 4, cx + 6, DECK - 1, "#f4f0e8"); f.rect(cx + 6, DECK - 5, cx + 8, DECK - 3, "#f4f0e8"); f.put(cx, DECK, "#5a4a3a"); f.put(cx + 5, DECK, "#5a4a3a");
    // rafts with paddlers in helmets running the rapids
    for (const [ph, y] of [[0.1, 80], [0.6, 96]]) {
      const x = across(t, 9, ph);
      f.rect(x, y, x + 12, y + 3, "#e84a3a"); for (let k = 0; k < 4; k++) { f.put(x + 2 + k * 3, y - 1, "#f2c84a"); f.put(x + 2 + k * 3, y - 2, "#3a6ab8"); f.line(x + 2 + k * 3, y, x + k * 3 + (Math.sin(t * 6 + k) > 0 ? 0 : 4), y + 4, "#5a4a3a", 1); }
    }
    // a monkey swinging along the main cable
    const mp = (t % 18) / 18, mx = lerp(T1 + 10, T2 - 10, mp), my = 30 + (1 - Math.pow((mx - (T1 + T2) / 2) / ((T2 - T1) / 2), 2)) * 22;
    f.rect(mx - 1, my + 1, mx + 1, my + 4, "#8a6a4a"); f.line(mx + 1, my + 3, mx + 4, my + 6 + Math.sin(t * 3), "#8a6a4a", 1);
    birds(f, t, { n: 5, y: 12, period: 16, c: "#5a4a3a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"river-bridge-taxis":()=>{
/* river-bridge-taxis: yellow taxis crossing a giant steel cantilever bridge over a wide river at dusk, hand-built.
 * A static scene (dusk sky and low sun, the far bank, the bridge's towers, chords,
 * lattice and deck lamps, the river) is painted once; each frame adds the yellow
 * taxis and buses crossing behind the lattice, walkers on the footway, the bridge's
 * reflection broken by moving ripple lines, and country boats drifting below. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#3e2c5c", "#6a3a6a", "#a84e66", "#e0704e", "#f0a050", "#f8c070", 11],
  ["#ffd890", "#fff0c8", "#fffaf0", 3],
  ["#141220", "#24203a", "#3a3050", 3],
  ["#4a3050", "#6a3a58", 2],
  ["#3a2a4a", "#6a3a5a", "#a0505a", "#d07058", 5],
  ["#e8c020", "#b89018", 2],
  ["#ffb050", "#e09060", 2],
  ["#2a1a20", "#5a3a2a", 2],
  ["#c83a2a", "#d8ccb0", 2],
]);

const meta = {
  slug: "river-bridge-taxis", name: "River Bridge Taxis", category: "india",
  note: "Yellow taxis stream across a giant steel cantilever bridge as the sun sets over the wide river and country boats drift below.",
  tags: ["kolkata", "bridge", "taxi", "river", "dusk", "india", "halftone", "city"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const WL = 74, DECK = 66, SUN = [96, 30], SR = 6;
const LT = 40, RT = 152;
const topChord = (x) => {
  if (x < LT) return 14 + ((LT - x) / LT) * 44;
  if (x > RT) return 14 + ((x - RT) / (W - RT)) * 44;
  return 44 - 30 * Math.pow(Math.abs(x - 96) / 56, 1.4);
};
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  const steel = new Uint8Array(W * H);
  // 1. dusk sky with the low sun
  for (let y = 0; y < WL; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#3e2c5c"], [0.25, "#6a3a6a"], [0.5, "#a84e66"], [0.75, "#e0704e"], [1, "#f0a050"]], y / WL);
    c = mix(c, hex("#f8c070"), Math.pow(clamp(1 - Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3) / 44), 1.6) * 0.8);
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SR) c = hex(d < SR - 1.5 ? "#fff0c8" : "#ffd890");
    put(x, y, c);
  }
  put(SUN[0], SUN[1] - 1, hex("#fffaf0")); put(SUN[0] - 1, SUN[1] - 1, hex("#fffaf0"));
  // 2. the far bank: low city, a domed building, chimneys
  const R = rng(5);
  for (let x = 0; x < W;) { const w = 4 + Math.floor(R() * 9), h = 2 + Math.floor(R() * 5); rect(x, WL - h, x + w, WL, hex(R() < 0.5 ? "#6a3a58" : "#4a3050")); x += w; }
  for (let y = -5; y <= 0; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y * 2.2 < 36) put(70 + x, WL - 6 + y, hex("#4a3050"));
  rect(126, WL - 12, 128, WL, hex("#4a3050")); rect(176, WL - 10, 178, WL, hex("#4a3050"));
  // 3. the river
  for (let y = WL; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - WL) / (H - WL);
    put(x, y, mix(ramp([[0, "#e0704e"], [0.35, "#d07058"], [0.7, "#a0505a"], [1, "#6a3a5a"]], v), hex("#f0a050"), clamp(1 - Math.abs(x - SUN[0]) / (8 + v * 20)) * 0.45 * (1 - v)));
  }
  // 4. the bridge: towers, top chord, deck, lattice
  const S = (x, y, c = "#141220") => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; put(x, y, hex(c)); steel[y * W + x] = 1; };
  const line = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) S(lerp(x0, x1, i / n), lerp(y0, y1, i / n), c); };
  for (const tx of [LT, RT]) {
    for (let y = 8; y < WL + 4; y++) { const w = 3 + (y - 8) * 0.05; for (let x = Math.floor(tx - w); x <= tx + w; x++) if (Math.abs(x - tx) > w - 1.2 || y % 8 < 1) S(x, y); }
    for (let y = 10; y < DECK; y += 8) line(tx - 3, y, tx + 3, y + 8);
    rect(tx - 6, WL - 1, tx + 7, WL + 5, hex("#24203a")); // pier
  }
  for (let x = 0; x < W; x++) { S(x, topChord(x)); S(x, topChord(x) + 1); S(x, DECK); S(x, DECK + 1); S(x, DECK + 3); }
  for (let x = 4; x <= W; x += 14) {
    const t0 = topChord(x), t1 = topChord(x + 14);
    line(x, t0, x, DECK);
    if (Math.floor(x / 14) % 2) line(x, t0, x + 14, DECK); else line(x + 14, t1, x, DECK);
    const mid = (t0 + DECK) / 2; line(x, mid, x + 14, (t1 + DECK) / 2);
  }
  // deck lamps
  const LAMPS = []; for (let x = 4; x < W; x += 16) LAMPS.push(x);
  for (const x of LAMPS) { put(x, DECK - 5, hex("#ffb050")); }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#141220"), YEL = hex("#e8c020"), YEL2 = hex("#b89018");
  const taxi = (x, y, dir) => {
    // the rounded old-style taxi: bulbous roof, long bonnet, yellow all over
    const L = 14, X = (u) => Math.round(dir > 0 ? x + u : x + L - u);
    for (let u = 0; u < L; u++) {
      const f = u / L, roof = f > 0.25 && f < 0.7 ? 4 + (f > 0.32 && f < 0.62 ? 1 : 0) : f > 0.05 && f < 0.95 ? 2 : 1;
      for (let k = 0; k < roof + 1; k++) put(X(u), y - 1 - k, k === 0 ? YEL2 : (k >= 3 && f > 0.3 && f < 0.66 && (u % 4 !== 0)) ? INK : YEL);
    }
    put(X(2), y, INK); put(X(3), y, INK); put(X(10), y, INK); put(X(11), y, INK);
    put(X(L - 1), y - 2, hex("#fff0c8"));
  };
  const bus = (x, y, dir) => {
    for (let u = 0; u < 22; u++) for (let k = 0; k < 7; k++) put(x + u, y - 1 - k, k > 2 && k < 6 && u % 3 && u > 1 && u < 21 ? hex("#ffb050") : hex(k < 2 ? "#d8ccb0" : "#c83a2a"));
    for (const u of [4, 17]) { put(x + u, y, INK); put(x + u + 1, y, INK); }
  };
  const BOATS = [{ y: 86, sp: 1.6, ph: 30 }, { y: 98, sp: -1.1, ph: 140 }];
  return (t) => {
    out.set(base);
    // traffic on the deck: taxis both ways, a bus now and then
    const span = W + 40;
    for (let k = 0; k < 5; k++) taxi(((t * 10 + k * 46) % span) - 20, DECK - 1, 1);
    for (let k = 0; k < 4; k++) taxi(span - 20 - ((t * 8 + k * 57 + 20) % span), DECK - 1, -1);
    bus(((t * 7 + 120) % (W + 60)) - 40, DECK - 1, 1);
    // walkers on the footway along the lower edge
    for (let k = 0; k < 6; k++) { const dir = k % 2 ? -1 : 1, x = dir > 0 ? ((t * 2 + k * 37) % span) - 20 : span - 20 - ((t * 1.7 + k * 37) % span); const xi = Math.round(x), st = Math.sin(t * 5 + k) > 0; rect(xi, DECK - 5, xi + 1, DECK - 1, INK); put(xi, DECK - 6, INK); put(xi + (st ? -1 : 1), DECK - 1, INK); }
    // the near lattice stays in front of the traffic
    for (let y = 8; y <= DECK + 3; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (steel[i]) { const j = i * 3; out[j] = base[j]; out[j + 1] = base[j + 1]; out[j + 2] = base[j + 2]; } }
    // lamp glow
    for (const x of LAMPS) for (let yy = -4; yy <= 4; yy++) for (let xx = -5; xx <= 5; xx++) { const d = Math.hypot(xx, yy); if (d < 5) add(x + xx, DECK - 5 + yy, hex("#ffb050"), (1 - d / 5) * 0.35); }
    // the reflection: the bridge and sky mirrored, broken by ripple lines drifting toward us
    for (let y = WL + 4; y < H; y++) {
      const k = (y - WL) / (H - WL), sy = 2 * WL - y + 4;
      if (sy < 0) break;
      const ripple = Math.sin((1 / (k + 0.06)) * 8 - t * 2.6), dx = Math.round(Math.sin(y * 1.1 - t * 2) * (0.5 + k * 2));
      if (ripple > 0.7) continue;
      for (let x = 0; x < W; x++) { const xs = clamp(x + dx, 0, W - 1); if (!steel[sy * W + xs]) continue; add(x, y, INK, 0.55 * (1 - k)); }
    }
    // country boats drifting, a boatman poling
    for (const b of BOATS) {
      const x = b.sp > 0 ? ((t * b.sp + b.ph) % (W + 40)) - 20 : W + 20 - ((t * -b.sp + b.ph) % (W + 40));
      const L = 22, y = b.y;
      for (let u = 0; u < L; u++) { const f = u / (L - 1), rise = Math.round(Math.pow(Math.abs(f - 0.5) * 2, 2.5) * 3); for (let k = -rise; k < 2; k++) put(x + u, y + k, k === -rise ? hex("#5a3a2a") : hex("#2a1a20")); }
      for (let u = 6; u < 15; u++) for (let k = 0; k < 3; k++) if (Math.hypot(u - 10.5, k * 1.6) < 5) put(x + u, y - 3 + k, hex("#2a1a20")); // the hood
      const px = Math.round(x + 18); figure(put, px, y - 1, 10, hex("#2a1a20"), 0);
      const pole = Math.sin(t * 1.2 + b.ph) * 2; for (let k = 0; k < 14; k++) put(px + 1 + Math.round(pole * (k / 14)) + Math.round(k * 0.3), y - 9 + k, hex("#2a1a20"));
      for (let u = 2; u < L - 2; u++) add(x + u, y + 2, hex("#3a2a4a"), 0.5);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"rooftop-kite-sunset":()=>{
/* rooftop-kite-sunset: the winter kite festival over a dense city of flat rooftops at sunset, hand-built.
 * A static scene (sunset sky and sun, three bands of rooftops with water tanks,
 * stairwells and parapets, the near terraces) is painted once; each frame adds kites
 * swooping on their strings, the people on the roofs tugging them, and pigeons. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with put (opaque) and add (blend) helpers
function canvas() {
  const rgb = new Float32Array(W * H * 3);
  const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(Math.floor(x), 0, W - 1); y = clamp(Math.floor(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) put(x, y, c); };
  return { rgb, put, add, get, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
// a standing or walking person, feet on row y, h cells tall; step in -1..1 swings the legs
function figure(put, x, y, h, c, step = 0, o = {}) {
  const legH = Math.max(2, Math.round(h * 0.4)), headR = Math.max(1, Math.round(h * 0.09)), bodyH = h - legH - headR * 2;
  const bw = Math.max(1, Math.round(h * 0.1));
  for (let k = 0; k < legH; k++) {
    const f = k / legH;
    if (o.skirt) { const sw = bw + Math.round(f * 1.2); for (let dx = -sw; dx <= sw; dx++) put(x + dx, y - legH + k, c); }
    else { put(x - 1 + step * f, y - legH + k, c); put(x + 1 - step * f, y - legH + k, c); put(x, y - legH, c); }
  }
  for (let k = 0; k < bodyH; k++) for (let dx = -bw; dx <= bw; dx++) put(x + dx, y - legH - k - 1, c);
  const hy = y - legH - bodyH - headR;
  for (let dy = -headR; dy <= headR; dy++) for (let dx = -headR; dx <= headR; dx++) if (dx * dx + dy * dy <= headR * headR + 0.6) put(x + dx, hy + dy, c);
  return { shoulder: [x, y - legH - bodyH + 1], head: [x, hy], hip: [x, y - legH] };
}
// 3x5 capitals for shop signs
const F5 = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", K: "101101110101101",
  L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  R: "110101110101101", S: "011100010001110", T: "111010010010010", U: "101101101101111", W: "1000110001101011010101010",
  Y: "101101010010010", " ": "000000000000000",
};
function sign(put, x, y, s, c, k = 1) { for (const ch of s) { const g = F5[ch] || F5[" "], gw = g.length / 5; for (let i = 0; i < g.length; i++) if (g[i] === "1") for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + (i % gw) * k + a, y + Math.floor(i / gw) * k + b, c); x += (gw + 1) * k; } return x; }
const signW = (s, k = 1) => [...s].reduce((w, ch) => w + ((F5[ch] || F5[" "]).length / 5 + 1) * k, -k);
const PAL = buildPal([
  ["#3a2a5a", "#6a3a6e", "#a84a6a", "#d8604a", "#f08a3a", "#f8b050", 11],
  ["#d88a7a", "#b86a6e", "#9a5a6a", "#7a4a62", 5],
  ["#3e2a40", "#2e2034", 3],
  ["#1a1220", "#120c16", 2],
  ["#c86a4a", "#e08a50", 2],
  ["#ff4a3a", "#f0c020", "#ff4aa8", "#3ac060", "#4a9aff", "#f07a1a", "#b06aff", 7],
  ["#f0d0b0", 1],
  ["#ffc868", "#fff0c8", "#fffaf0", 3],
]);

const meta = {
  slug: "rooftop-kite-sunset", name: "Rooftop Kite Sunset", category: "india",
  note: "On the winter kite festival, people on crowded city rooftops tug their strings as bright paper kites swoop across the sunset.",
  tags: ["kites", "uttarayan", "rooftops", "sunset", "festival", "india", "halftone", "celebration"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SUN = [140, 50], SR = 8;
const makeArtwork = function create() {
  const C = canvas(), { put, add, rect } = C;
  // 1. sunset sky
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#3a2a5a"], [0.22, "#6a3a6e"], [0.45, "#a84a6a"], [0.65, "#d8604a"], [0.85, "#f08a3a"], [1, "#f8b050"]], y / 66);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.2);
    c = mix(c, hex("#f8b050"), clamp(1 - d / 46) * 0.5);
    put(x, y, c);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - SUN[0], y - SUN[1]); if (d < SR) put(x, y, hex(d < SR - 1.5 ? "#fff0c8" : "#ffc868")); }
  put(SUN[0], SUN[1] - 2, hex("#fffaf0")); put(SUN[0] - 1, SUN[1] - 2, hex("#fffaf0"));
  // 2. three bands of flat rooftops, far to near
  const R = rng(17);
  const band = (y0, y1, hmin, hmax, wmin, wmax, col, rim, tanks) => {
    for (let x = -4; x < W;) {
      const w = wmin + Math.floor(R() * (wmax - wmin)), top = y0 + Math.floor(R() * (y1 - y0)) - Math.floor(R() * (hmax - hmin));
      for (let y = top; y < H; y++) for (let xx = x; xx < x + w; xx++) put(xx, y, hex(y === top && rim ? rim : col));
      if (tanks && R() < 0.45) { const tx = x + 1 + Math.floor(R() * Math.max(1, w - 5)); rect(tx, top - 4, tx + 4, top, hex(col)); rect(tx, top - 4, tx + 4, top - 3, hex(rim || col)); }
      if (tanks && R() < 0.3) { const sx = x + w - 6; rect(sx, top - 5, sx + 5, top, hex(col)); }
      if (R() < 0.3) for (let k = 0; k < 2; k++) put(x + 2 + k * 3, top - 1, hex(col)); // parapet posts
      x += w;
    }
  };
  band(60, 66, 0, 4, 6, 12, "#d88a7a", "#f08a3a", true);
  band(68, 74, 0, 6, 8, 16, "#b86a6e", "#e08a50", true);
  band(76, 82, 0, 6, 10, 20, "#9a5a6a", "#e08a50", true);
  // windows in the mid band, a few lit
  for (let k = 0; k < 40; k++) { const x = Math.floor(R() * W), y = 80 + Math.floor(R() * 20); put(x, y, hex(R() < 0.4 ? "#e08a50" : "#3e2a40")); put(x + 1, y, hex("#3e2a40")); }
  // 3. the near terraces: left and right, with parapets, a stairwell and a water tank
  const NL = 86, NR = 90;
  for (let y = NL; y < H; y++) for (let x = 0; x < 84; x++) put(x, y, y === NL ? hex("#e08a50") : y < NL + 3 ? hex("#3e2a40") : mix(hex("#2e2034"), hex("#1a1220"), (y - NL) / 22));
  for (let y = NR; y < H; y++) for (let x = 118; x < W; x++) put(x, y, y === NR ? hex("#e08a50") : y < NR + 3 ? hex("#3e2a40") : mix(hex("#2e2034"), hex("#1a1220"), (y - NR) / 18));
  rect(150, NR - 12, 168, NR, hex("#2e2034")); rect(150, NR - 12, 168, NR - 11, hex("#c86a4a")); rect(153, NR - 9, 158, NR, hex("#120c16")); // stairwell with door
  rect(176, NR - 9, 186, NR - 2, hex("#1a1220")); rect(176, NR - 9, 186, NR - 8, hex("#c86a4a")); for (const lx of [177, 184]) rect(lx, NR - 2, lx + 1, NR, hex("#1a1220"));
  for (let x = 0; x < 84; x += 6) rect(x, NL - 2, x + 1, NL, hex("#2e2034")); rect(0, NL - 2, 84, NL - 1, hex("#2e2034"));
  // drying line on the left terrace
  for (let x = 6; x < 40; x++) put(x, NL - 11 + Math.round(Math.sin((x - 6) / 34 * Math.PI) * 2), hex("#2e2034"));
  rect(5, NL - 12, 6, NL, hex("#1a1220")); rect(40, NL - 12, 41, NL, hex("#1a1220"));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#120c16"), STR = hex("#f0d0b0");
  const KC = ["#ff4a3a", "#f0c020", "#ff4aa8", "#3ac060", "#4a9aff", "#f07a1a", "#b06aff"].map(hex);
  // fliers: hand anchor; their kites fly on figure-of-eight paths
  const FL = [
    { x: 22, y: NL, h: 18, kx: 66, ky: 16, ax: 14, ay: 5, w: 0.5, ph: 0, c: 0, s: 1.7 },
    { x: 58, y: NL, h: 17, kx: 104, ky: 30, ax: 10, ay: 4, w: 0.65, ph: 2, c: 1, s: 1.4 },
    { x: 140, y: NR, h: 18, kx: 86, ky: 22, ax: 12, ay: 6, w: 0.45, ph: 4, c: 2, s: 1.8 },
    { x: 172, y: NR - 9, h: 15, kx: 150, ky: 12, ax: 9, ay: 4, w: 0.7, ph: 1, c: 3, s: 1.3 },
  ];
  // far kites: tied to the distant roofs
  const FAR = Array.from({ length: 7 }, (_, i) => ({ x: 14 + i * 28 + (i % 2 ? 30 : -24), y: 62 + (i % 3) * 3, kx: 14 + i * 28, ky: 8 + ((i * 11) % 30), ax: 4 + (i % 3) * 2, ay: 2 + (i % 2), w: 0.4 + (i % 4) * 0.12, ph: i * 1.3, c: (i + 4) % 7, s: 0.8 + (i % 3) * 0.2 }));
  const kite = (kx, ky, s, tilt, col) => {
    const a = 5 * s, b = 6 * s, ca = Math.cos(tilt), sa = Math.sin(tilt);
    const P = [[0, -b], [a, -b * 0.15], [0, b], [-a, -b * 0.15]].map(([u, v]) => [kx + u * ca - v * sa, ky + u * sa + v * ca]);
    for (let y = Math.floor(ky - b - 1); y <= ky + b + 1; y++) for (let x = Math.floor(kx - b - 1); x <= kx + b + 1; x++) if (inPoly(x + 0.5, y + 0.5, P)) put(x, y, col);
    // spars
    for (let k = -b; k <= b; k += 0.5) put(kx - k * sa, ky + k * ca, mix(col, hex("#f0d0b0"), 0.5));
    // tail ribbon
    for (let k = 1; k < 5 * s + 2; k++) put(P[2][0] + Math.sin(k * 0.9 + tilt * 6) * 0.8 - sa * k, P[2][1] + k * ca * 0.8, col);
    return P[2];
  };
  const string = (x0, y0, x1, y1, sag, a) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.1);
    for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag; add(x, y, STR, a); }
  };
  return (t) => {
    out.set(base);
    for (const k of FAR) {
      const p = t * k.w + k.ph, kx = k.kx + Math.sin(p) * k.ax, ky = k.ky + Math.sin(2 * p) * k.ay;
      const tail = kite(kx, ky, k.s, Math.sin(p) * 0.4, KC[k.c]);
      string(tail[0], tail[1], k.x, k.y, 4, 0.3);
    }
    // pigeons wheeling over the roofs
    for (let i = 0; i < 6; i++) {
      const a = t * 0.5 + i * 0.35, x = 96 + Math.cos(a) * 38, y = 44 + Math.sin(a) * 8 + (i % 2) * 2, up = Math.sin(t * 10 + i) > 0;
      put(x, y, INK); put(x - 1, y - (up ? 1 : 0), INK); put(x + 1, y - (up ? 1 : 0), INK);
    }
    for (const f of FL) {
      const p = t * f.w + f.ph, kx = f.kx + Math.sin(p) * f.ax, ky = f.ky + Math.sin(2 * p) * f.ay;
      const tug = Math.max(0, Math.sin(t * 2.4 + f.ph * 3)) ;
      const fig = figure(put, f.x, f.y, f.h, INK, 0);
      const hx = f.x + (kx > f.x ? 3 : -3), hy = fig.head[1] - 2 - Math.round(tug * 3);
      for (let s = 0; s <= 6; s++) { put(lerp(fig.shoulder[0], hx, s / 6), lerp(fig.shoulder[1], hy, s / 6), INK); put(lerp(fig.shoulder[0], f.x - (hx - f.x) * 0.3, s / 6), lerp(fig.shoulder[1], fig.hip[1] - 1, s / 6), INK); }
      const tail = kite(kx, ky + tug * 1.5, f.s, Math.sin(p) * 0.5, KC[f.c]);
      string(tail[0], tail[1], hx, hy, 6 - tug * 3, 0.55);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"sea-link-night":()=>{
/* sea-link-night: a cable-stayed bridge sweeping across the bay at night, its fans of cables lit, headlights and tail lights streaming along the deck, hand-built.
 * Painted once: the night sky with a low glow over the city, the skyline of lit towers along the far
 * shore, the bridge's tall pylons with their fanned cables, the curving deck, and the dark bay holding
 * every light in long broken reflections. Each frame streams the traffic both ways, blinks the
 * aviation lights on the pylons, glides a fishing boat's lamp across the water and drifts the clouds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, clouds, windows, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CITY = 2, BRIDGE = 3, BAY = 4;
const WL = 66;
const deck = (x) => 54 + Math.pow((x - 96) / 120, 2) * 14;
const PYLONS = [62, 132];

const base = new Canvas();
base.sky([[0, "#1a2240"], [0.7, "#3a3a64"], [1, "#8a6a7a"]], SKY, 0, WL + 1);
// the far city: towers of lit windows along the shore
for (let x = 0; x < W; ) {
  const w = 4 + ((x * 7) % 9), h = 6 + ((x * 13) % 22);
  base.rect(x, WL - h, x + w, WL + 1, "#4a4a6a", CITY);
  windows(base, x + 1, WL - h + 1, x + w - 1, WL, { lit: "#ffd27a", dark: "#3a3a5a", gx: 2, gy: 2, on: 0.45, seed: x });
  x += w + 1;
}
// the pylons: tall inverted-Y towers, and the fans of cables from their tops to the deck
for (const px of PYLONS) {
  base.line(px - 4, deck(px), px, 12, "#c8c4d8", 2, BRIDGE); base.line(px + 4, deck(px), px, 12, "#c8c4d8", 2, BRIDGE);
  base.rect(px - 1, 8, px + 1, 14, "#c8c4d8", BRIDGE);
  for (let k = 1; k <= 9; k++) for (const s of [-1, 1]) { const ax = px + s * k * 6.5; base.line(px, 14 + k * 1.5, ax, deck(ax), "#b8b0d0", 1, BRIDGE); }
}
// the deck sweeping across, its edge lit
for (let x = 0; x < W; x++) { base.rect(x, deck(x), x + 1, deck(x) + 2, "#5a5a7a", BRIDGE); base.put(x, deck(x), "#e8e0f0", BRIDGE); }
// the dark bay with long broken reflections of the lights
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => { const src = snap.get(x + Math.round(Math.sin(y * 1.7) * 1.5), 2 * WL - y - 1), lum = (src[0] + src[1] + src[2]) / 765; return mix(hex("#2a2a48"), src, Math.sin(y * 2.3 + x * 0.1) > -0.2 ? clamp(lum * 0.9) : 0.1); }, BAY);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#fff4d8", "#ff8a7a", "#ffd27a", "#ff6a5a", "#8ab0ff", "#e8e0f0"] });

const meta = {
  slug: "sea-link-night",
  name: "Sea Link Night",
  category: "india",
  note: "A cable-stayed bridge sweeps across the bay at night, its fans of cables lit, as headlights and tail lights stream along the deck past the glittering city towers.",
  tags: ["sea-link", "mumbai", "bridge", "cable-stayed", "night", "traffic", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.4, 0.12, 1.2, "#4a4a6a", 0.5], [0.7, 0.3, 0.2, 1, "#5a4a6a", 0.4]], SKY, 0.6);
    // traffic: white headlights coming toward us on one lane, red tail lights going away on the other
    for (let i = 0; i < 14; i++) {
      const outbound = i % 2 === 0, sp = 14 + (i % 4) * 3, x = outbound ? ((t * sp + i * 29) % (W + 20)) - 10 : W + 10 - ((t * sp + i * 29) % (W + 20));
      const y = deck(x) + (outbound ? 1 : 0), c = outbound ? "#ff8a7a" : "#fff4d8";
      f.put(x, y, c); f.put(x + 1, y, c);
      for (let k = 1; k < 4; k++) f.add(x - (outbound ? k : -k), y, c, 0.5 - k * 0.12);
      f.add(x, WL + (WL - y) + 1, c, 0.35, BAY); f.add(x, WL + (WL - y) + 3, c, 0.2, BAY);
    }
    // aviation lights blinking on the pylon tops
    for (const [i, px] of PYLONS.entries()) if (Math.floor(t * 1.2 + i * 0.5) % 2 === 0) { f.glow(px, 7, 0, 3, "#ff6a5a", 0.6); f.put(px, 7, "#ff8a7a"); }
    // a fishing boat's lamp gliding across the bay, its light trailing in the water
    const bx = W + 10 - ((t * 3) % (W + 20)), by = 92;
    f.rect(bx - 4, by, bx + 4, by + 1, "#3a3a5a"); f.put(bx, by - 2, "#ffd27a"); f.glow(bx, by - 2, 0, 3, "#ffd27a", 0.5);
    for (let k = 1; k < 10; k++) f.add(bx + (Math.sin(k * 2) * 1), by + 1 + k, "#ffd27a", 0.4 * (1 - k / 10), BAY);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"shikara-dal-lake":()=>{
/* shikara-dal-lake: painted shikaras gliding across the mirror lake past houseboats, snow peaks and chinar trees in autumn, hand-built.
 * Painted once: the morning sky, the snow-capped ranges, the far shore with its poplars and chinars in
 * autumn red, the line of carved wooden houseboats, the still lake mirroring it all and lotus leaves
 * in front. Each frame paddles the shikaras across with their canopies and ripples, and adds birds. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, SHORE = 3, BOATS = 4, LAKE = 5;
const WL = 66;

const base = new Canvas();
base.sky([[0, "#6a9ad0"], [0.7, "#c4d8ea"], [1, "#eef0ec"]], SKY, 0, 50);
base.ridge({ base: 0.36, amp: 0.14, f: 3, seed: 8, top: "#ffffff", bot: "#a8b4c8", depth: 12, m: MTN });
base.ridge({ base: 0.48, amp: 0.06, f: 3, seed: 3, top: "#8a96b0", bot: "#6a7a94", depth: 12, m: MTN });
// the far shore: poplars and chinars in autumn
const R = rng(6);
for (let x = 0; x < W; x++) for (let y = 50; y < WL - 6; y++) if (fbm(x / 4, y / 3, 3, 9) > 0.5 - (y - 50) / 40) base.put(x, y, mix(hex(R() < 0.5 ? "#ffa860" : "#f07a4a"), hex("#a86a3a"), clamp((y - 50) / 16)), SHORE);
for (let i = 0; i < 16; i++) { const x = 4 + i * 12 + Math.floor(R() * 5); for (let y = 0; y < 16; y++) { const w = Math.max(0.5, (16 - y) * 0.13); for (let d = -Math.floor(w); d <= w; d++) base.put(x + d, WL - 6 - y, "#c8a83a", SHORE); } }
// the houseboats: long carved wooden hulls with roofs and verandas
for (let x = 2; x < W; x += 38) {
  base.rect(x, WL - 8, x + 32, WL - 2, (xx, y) => mix(hex("#e8b888"), hex("#a8724e"), clamp((y - WL + 8) / 6 + ((xx % 4) === 0 ? 0.25 : 0))), BOATS);
  base.poly([[x - 1, WL - 8], [x + 33, WL - 8], [x + 30, WL - 12], [x + 2, WL - 12]], "#b88a6a", BOATS);
  for (let xx = x + 2; xx < x + 30; xx += 4) base.rect(xx, WL - 7, xx + 2, WL - 5, "#ffe0a0", BOATS);
  base.rect(x - 2, WL - 2, x + 34, WL, "#6a4a32", BOATS);
}
// the lake: a mirror, cooler toward us, lotus leaves near the front
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1 + Math.round(Math.sin(y * 0.6 + x * 0.04) * 0.5)), hex("#4a7a8a"), clamp(0.3 + (y - WL) / 70)), LAKE);
for (let i = 0; i < 50; i++) { const x = (i * 41) % W, y = 94 + ((i * 7) % 14); base.ellipse(x, y, 3, 1.2, i % 4 ? "#5a8a4a" : "#f0a0b0", LAKE); }

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#e84a3a", "#ffd27a", "#3a7ab8", "#1e1820", "#f4ece0", "#5a3a28"] });

const meta = {
  slug: "shikara-dal-lake",
  name: "Shikara Dal Lake",
  category: "india",
  note: "Painted shikaras glide across the mirror lake past carved wooden houseboats, autumn chinars and snow peaks, their boatmen paddling through the morning stillness.",
  tags: ["srinagar", "kashmir", "dal-lake", "shikara", "houseboats", "autumn", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a shikara: long low hull with upswept ends, a canopy on four posts, the boatman at the stern
function shikara(f, x, y, dir, t, c) {
  for (let i = -14; i <= 14; i++) { const lift = Math.pow(Math.abs(i) / 14, 3) * 3; f.put(x + i, y - lift, "#5a3a28"); f.put(x + i, y + 1 - lift * 0.5, "#5a3a28"); }
  f.rect(x - 6, y - 8, x + 7, y - 6, c);
  for (const i of [-6, -2, 3, 6]) f.rect(x + i, y - 6, x + i + 1, y - 1, "#ffd27a");
  f.rect(x - 5, y - 3, x + 6, y - 1, "#f4ece0");
  const sx = x - 11 * dir, st = Math.sin(t * 1.8);
  f.rect(sx, y - 6, sx + 1, y - 1, "#1e1820"); f.put(sx, y - 7, "#e8c8a8");
  f.line(sx, y - 4, sx - dir * (2 + st * 2), y + 3, "#1e1820", 1);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 44, y1: 60, c: "#f4ece0", a: 0.35, speed: 0.03, scale: 28, cut: 0.5 });
    for (const [ph, y, dir, c] of [[0.1, 80, 1, "#e84a3a"], [0.55, 90, -1, "#3a7ab8"]]) {
      const u = across(t, 3, ph), x = dir > 0 ? u : W - u;
      for (let k = 3; k < 22; k++) f.add(x - dir * k, y + 1, "#f4ece0", (1 - k / 22) * 0.4, LAKE);
      shikara(f, x, y, dir, t, c);
    }
    birds(f, t, { n: 5, y: 16, period: 16, c: "#1e1820", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"shore-temple-waves":()=>{
/* shore-temple-waves: the twin granite towers of the shore temple at sunrise, the sea breaking on the rocks below, hand-built.
 * Painted once: the dawn sky with the sun just up over the sea, the sea, the two stepped pyramid towers
 * of weathered granite with their capstones, the compound wall lined with carved bulls, the beach with
 * catamarans drawn up. Each frame rolls the waves in, throws spray off the rocks, walks fishermen down
 * the sand, rocks a catamaran out at sea and flies gulls. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, surf, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SEA = 2, ROCK = 3, TEMPLE = 4, BEACH = 5;
const HOR = 46, SX = 160;

const base = new Canvas();
base.sky([[0, "#7a9ccc"], [0.55, "#c8c0c8"], [0.85, "#ffd8a8"], [1, "#fff0c8"]], SKY, 0, HOR + 1);
base.glow(SX, 40, 5, 34, "#fff4d4", 0.7, SKY);
// the sea, the sun's road laid across it
base.rect(0, HOR, W, 84, (x, y) => { const u = (y - HOR) / 38, road = Math.exp(-((x - SX) ** 2) / (30 + u * 500)); return mix(mix(hex("#8aa0b8"), hex("#3e5e7c"), clamp(u * 1.2)), hex("#ffe8b8"), clamp(road * 0.9)); }, SEA);
// the breakwater rocks the temple stands on
for (let x = 20; x < 150; x++) { const top = 74 - Math.max(0, 1 - Math.abs(x - 84) / 70) * 6 + fbm(x / 4, 1, 3, 2) * 3; for (let y = Math.floor(top); y < 86; y++) base.put(x, y, noise2(x / 2.2, y / 1.6, 5) > 0.72 ? hex("#6a5e54") : mix(hex("#fce6c0"), hex("#c8a888"), clamp((y - top) / 16 + noise2(x / 3, y / 2, 5) * 0.3)), ROCK); }
// a stepped granite tower: tiers narrowing upward, each with a row of little arched niches, the octagonal capstone and finial
function vimana(cx, by, w, tiers) {
  let y = by, ww = w;
  base.rect(cx - w / 2 - 2, by, cx + w / 2 + 2, by + 6, (x) => mix(hex("#d8c8a8"), hex("#8a7a64"), clamp((x - cx + w / 2) / w)), TEMPLE);
  for (let i = 0; i < tiers; i++) {
    const th = Math.max(3, 8 - i);
    base.rect(cx - ww / 2, y - th, cx + ww / 2, y, (x, yy) => mix(hex("#e8d8b8"), hex("#8a7860"), clamp((x - cx + ww / 2) / ww * 0.85 + (yy - y + th) / th * 0.15)), TEMPLE);
    base.rect(cx - ww / 2 - 1, y - th, cx + ww / 2 + 1, y - th + 1, "#f4e8cc", TEMPLE);
    for (let x = cx - ww / 2 + 2; x < cx + ww / 2 - 1; x += 3) base.rect(x, y - th + 2, x + 1, y - 1, "#7a6a58", TEMPLE);
    y -= th; ww *= 0.78;
  }
  base.ellipse(cx, y - 2, ww * 0.6 + 1, 3, "#e8d8b8", TEMPLE); base.ellipse(cx + 1, y - 1, ww * 0.4, 2, "#a89478", TEMPLE);
  base.rect(cx, y - 8, cx + 1, y - 4, "#c8a860", TEMPLE);
}
vimana(104, 66, 30, 5);
vimana(68, 70, 20, 4);
// the compound wall with its row of carved bulls
base.rect(28, 70, 140, 76, (x) => mix(hex("#f4e0bc"), hex("#b89c7c"), clamp((x - 28) / 112)), TEMPLE);
for (let x = 30; x < 140; x += 6) { base.ellipse(x, 69, 2, 1.2, "#b8a888", TEMPLE); base.put(x + 2, 68, "#b8a888", TEMPLE); }
// the beach in front, catamarans drawn up on it
base.rect(0, 86, W, H, (x, y) => mix(hex("#f0d8b0"), hex("#c8a880"), clamp((y - 86) / 22 + fbm(x / 5, y / 3, 2, 4) * 0.25)), BEACH);
for (const [x, y] of [[150, 96], [168, 100]]) { base.rect(x - 9, y - 1, x + 9, y + 1, "#5a4030", BEACH); base.line(x - 6, y - 1, x - 4, y - 7, "#5a4030", 1, BEACH); }

balance(base, 0.5);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f4f8f8", "#2a2420", "#5a4030", "#f08a5a", "#f2c84a", "#e8eef4"] });

const meta = {
  slug: "shore-temple-waves",
  name: "Shore Temple Waves",
  category: "india",
  note: "The twin stepped towers of an ancient granite temple stand on the rocks at sunrise as the sea breaks white below them and fishermen walk down to their catamarans.",
  tags: ["mahabalipuram", "shore-temple", "tamil-nadu", "temple", "sea", "sunrise", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    surf(f, t, HOR + 6, 84, { foam: "#f4f8f8", n: 4, period: 6, only: SEA, wob: 3 });
    // waves breaking on the rocks: spray thrown up and falling back (6 s)
    const ph = (t % 6) / 6;
    if (ph > 0.6) { const s = (ph - 0.6) / 0.4; for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI, r = s * 10 + (k % 3); f.add(146 + Math.cos(a) * r * 1.8, 76 - Math.sin(a) * r * (1 - s * 0.5), "#ffffff", (1 - s) * 0.85); } }
    // the tide washing up the beach and back
    const wash = 88 + Math.sin(t * (Math.PI / 3)) * 2;
    for (let x = 0; x < W; x++) { const y = wash + Math.sin(x * 0.09) * 1.2; f.add(x, y, "#ffffff", 0.7, BEACH); f.add(x, y - 1, "#c8d8e0", 0.4, BEACH); }
    // a catamaran rocking out at sea
    const cy = 58 + Math.sin(t * 1.6) * 0.8, cx = 30 + ((t * 0.8) % 40);
    f.rect(cx - 5, cy, cx + 5, cy + 1, "#2a2420"); f.line(cx, cy, cx + 2, cy - 7, "#2a2420", 1); f.poly([[cx + 1, cy - 6], [cx + 6, cy - 1], [cx + 1, cy - 1]], "#f4f0e8");
    // fishermen walking down to their boats
    for (let i = 0; i < 3; i++) { const x = lerp(10, 140, ((t / 30) + i * 0.27) % 1), y = 102 - i * 3; person(f, x, y, { body: i % 2 ? "#f08a5a" : "#f4f0e8", head: "#5a4030", step: Math.floor(t * 3 + i) }); }
    birds(f, t, { n: 5, y: 20, period: 15, c: "#2a2420", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"sitar-string-pluck":()=>{
/* sitar-string-pluck: a sitar lying across the frame, a finger stops a fret, the main string is plucked and blurs into a vibrating lens while sound rings spread from the gourd. */
const { Grid, palette, gradient, KEYS, fbm, clamp, lerp, TAU }=lib_kit;

const BG = gradient(["#0a0814", "#160c22", "#24102a", "#341626"], 6);            // 0..5
const WOOD = gradient(["#2a1206", "#4e220c", "#7a3a16", "#a85a24", "#d4843c", "#f0b06a"], 10); // 6..15
const RUG = gradient(["#1e2a5a", "#2a3e80", "#3a56a8"], 3);                       // 16..18
const NAMED = {
  ivory: "#f4ecd8", ivoryD: "#bcae90", fret: "#d8dce4", fretD: "#8a909a", str: "#ffffff", strD: "#c8b088",
  blur: "#fff0b0", ring: "#ffcf6a", ringD: "#a8783a", skin: "#a8683a", skinL: "#c8844e", sleeve: "#e8e0f0",
  sleeveD: "#a89ab8", gold: "#ffd04a", dim: "#7a6a8a", bright: "#fff6dc", peg: "#3a1a0a",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[19 + i]));

const meta = {
  slug: "sitar-string-pluck",
  name: "Sitar String Pluck",
  category: "india",
  note: "A finger stops a fret on a sitar, the main string is plucked and blurs into a decaying vibration while sound rings spread out from the gourd.",
  tags: ["sitar", "music", "india", "strings", "classical", "hero"],
  cols: 100, rows: 30, fps: 30,
  palette: palette([...BG, ...WOOD, ...RUG, ...Object.values(NAMED)]),
};

const NUT = 9, BRIDGE = 79, SY = 12;
const FRETS = [];
for (let i = 0; i < 17; i++) FRETS.push(Math.round(NUT + 3 + (BRIDGE - NUT) * (1 - Math.pow(2, -i / 12)) * 0.95));
const NOTES = [["Sa", 0], ["Re", 2], ["Ga", 4], ["Ma", 5], ["Pa", 7], ["Dha", 9], ["Ni", 11], ["Sa'", 12]];
const ORDER = [0, 1, 2, 4, 5, 4, 2, 3, 2, 1];
const P = 1.8;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 26) { bg.push([(x + y) % 4 === 0 ? "◆" : "█", (x + y) % 4 === 0 ? K.gold : KEYS[16 + ((x >> 3) + y) % 3]]); continue; }
    const n = fbm(x * 0.05, y * 0.12, 3, 6);
    const v = clamp(0.2 + y / 40 + (n - 0.5) * 0.6);
    bg.push([n > 0.6 ? "▓" : "█", KEYS[Math.min(5, Math.floor(v * 6))]]);
  }
  const put = (x, y, ch, co) => { if (x >= 0 && y >= 0 && x < cols && y < rows) bg[x + y * cols] = [ch, co]; };
  const woodK = (l) => KEYS[6 + Math.min(9, Math.max(0, Math.floor(l * 10)))];
  // small upper gourd under the pegbox
  const gourd = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, r = nx * nx + ny * ny;
      if (r > 1) continue;
      const l = clamp(0.95 - Math.sqrt(r) * 0.55 - nx * 0.25 - ny * 0.2);
      put(x, y, l > 0.7 ? "█" : "▓", woodK(l));
    }
  };
  gourd(13, 20, 7, 5);
  gourd(83, 17, 16, 9);
  // tabli (sound board) and floral inlay on the big gourd
  for (let x = 70; x <= 97; x++) { put(x, 10, "▄", woodK(0.75)); put(x, 11, "█", woodK(0.85)); }
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; put(Math.round(83 + Math.cos(a) * 9), Math.round(19 + Math.sin(a) * 4), "◆", K.ivory); }
  put(83, 19, "●", K.ivory);
  // neck
  for (let x = 3; x <= 72; x++) {
    put(x, 10, "▄", woodK(0.7));
    for (let y = 11; y <= 14; y++) put(x, y, "█", woodK(0.8 - (y - 11) * 0.08));
    put(x, 15, x % 4 === 0 ? "◆" : "▀", x % 4 === 0 ? K.ivory : woodK(0.2));
  }
  // pegs
  for (const [x, up] of [[4, 1], [7, 0], [10, 1], [5, 0], [8, 1]]) {
    for (let k = 1; k <= 3; k++) put(x, up ? 10 - k : 15 + k, "█", K.peg);
    put(x, up ? 6 : 19, "●", K.ivoryD);
  }
  for (const fx of FRETS) for (let y = 11; y <= 14; y++) put(fx, y, "│", y === 11 ? K.fret : K.fretD);
  put(NUT, 11, "█", K.ivory); put(NUT, 12, "█", K.ivory); put(NUT, 13, "█", K.ivoryD);
  for (let x = BRIDGE - 1; x <= BRIDGE + 1; x++) { put(x, 12, "▄", K.ivory); put(x, 13, "█", K.ivory); }
  // the other strings, still
  const OTHER = [14];

  const hand = (px, py, fingerTo, side) => {
    const ex = side < 0 ? px - 10 : px + 12, ey = -1;
    for (let k = 0; k < 4; k++) g.line(px + 1 + k, py - 2, ex + k, ey, "█", k === 0 || k === 3 ? K.sleeveD : K.sleeve);
    g.text(px, py - 1, "▄████▄", K.skin);
    g.text(px, py, "██████", K.skinL);
    for (let y = py + 1; y <= fingerTo; y++) g.set(px + (side < 0 ? 4 : 1), y, "█", K.skinL);
  };

  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const n = Math.floor(t / P), a = t - n * P;
    const note = NOTES[ORDER[((n % ORDER.length) + ORDER.length) % ORDER.length]];
    const fi = note[1];
    const xf = fi === 0 ? NUT : FRETS[fi - 1] + 1;
    const env = Math.exp(-a * 1.1);
    // sound rings from the gourd, only outside the instrument
    for (let k = 0; k < 3; k++) {
      const age = a - k * 0.18;
      if (age <= 0) continue;
      const rr = 18 + age * 22;
      const fade = env * (1 - age / P);
      if (fade < 0.12) continue;
      for (let q = 0; q < 180; q++) {
        const th = (q / 180) * TAU;
        const x = Math.round(83 + Math.cos(th) * rr), y = Math.round(17 + Math.sin(th) * rr * 0.5);
        if (x < 0 || y < 0 || x >= cols || y >= 26) continue;
        const i = x + y * cols;
        if (KEYS.indexOf(g.co[i]) > 5) continue;
        g.set(x, y, fade > 0.4 ? "▓" : "▒", fade > 0.4 ? K.ring : K.ringD);
      }
    }
    for (const y of OTHER) for (let x = NUT; x <= BRIDGE; x++) if (g.ch[x + y * cols] === "█") g.set(x, y, "▓", K.strD);
    // the plucked string: a decaying lens envelope and the instantaneous position
    const L = BRIDGE - xf, w = TAU * 3.1;
    g.hline(NUT, xf, SY, "─", K.str);
    for (let x = xf; x <= BRIDGE; x++) {
      const u = (x - xf) / L;
      const A = 2.7 * env * Math.sin(Math.PI * u);
      const d = A * Math.cos(w * a) + 0.35 * env * Math.sin(TAU * u) * Math.cos(w * 2 * a);
      if (A > 0.5) for (let y = Math.ceil(SY - A); y <= Math.floor(SY + A); y++) if (y !== SY) g.set(x, y, Math.abs(y - SY) < A * 0.6 ? "▒" : "░", K.blur);
      const yy = SY + d, ry = Math.round(yy), fr = yy - ry;
      g.set(x, ry, Math.abs(fr) < 0.2 ? "─" : fr < 0 ? "▀" : "▄", K.str);
    }
    // left hand stops the fret, right hand plucks near the bridge
    hand(xf - 3, 7, SY - 1, -1);
    const pl = a < 0.12 ? lerp(SY - 1, SY + 1, a / 0.12) : lerp(SY + 1, 7, clamp((a - 0.12) / 0.5));
    hand(70, Math.round(pl) - 1, Math.round(pl), 1);
    // swara strip
    let x = 22;
    for (const [nm, f] of NOTES) {
      g.text(x, 1, nm, f === fi ? K.bright : K.dim);
      if (f === fi) g.text(x, 2, "▀".repeat(nm.length), K.gold);
      x += nm.length + 4;
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"summer-cooler-afternoon":()=>{
/* summer-cooler-afternoon: a hot afternoon indoors, a ceiling fan whirls, a desert cooler blows the curtains about and the wall calendar flips day after day. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract, TAU, bigText }=lib_kit;

const WALLU = gradient(["#c8b47a", "#e0cc8e", "#f2e0a4", "#fff0c0"], 6);   // 0..5
const WALLL = gradient(["#2a8a84", "#3aa8a0", "#5ac4b8"], 4);              // 6..9
const FLOOR = gradient(["#5a1a10", "#7a2818", "#9a3a22", "#b84e2e"], 5);   // 10..14
const SUN = gradient(["#ffe8a0", "#fff4c8", "#ffffff"], 3);                // 15..17
const NAMED = {
  ceil: "#f4ecd8", ceilD: "#c8bca0", blade: "#4a3a2c", bladeL: "#7a644e", hub: "#2a2018", blur: "#a89878",
  frame: "#1e5a3a", frameL: "#2e7a50", curtA: "#e0306a", curtB: "#ff6a9a", curtD: "#a01a4a",
  calW: "#fafaf4", calR: "#d81e2a", calK: "#1a1a24", calG: "#3a8a3a", calB: "#4a8ad8", calY: "#ffcc3a", nail: "#3a3a3a",
  cool: "#e8e4d4", coolD: "#a8a494", coolS: "#7a766a", grill: "#2a2a30", pad: "#b8904a", padD: "#7a5a2a",
  wind: "#ffffff", windD: "#e4f4ff", therm: "#e02020", thermT: "#f4f4f4", wheel: "#1a1a1a", paper: "#f4f0e0", paperD: "#b0a890",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[18 + i]));

const meta = {
  slug: "summer-cooler-afternoon",
  name: "Hot Afternoon Cooler",
  category: "india",
  note: "A hot afternoon indoors: the ceiling fan whirls, the desert cooler blows the curtains about and the wall calendar flips from one scorching day to the next.",
  tags: ["summer", "india", "home", "fan", "heat", "wallpaper"],
  cols: 100, rows: 36, fps: 24,
  palette: palette([...WALLU, ...WALLL, ...FLOOR, ...SUN, ...Object.values(NAMED)]),
};

const FLOORY = 29, DADO = 21;
const MONTHS = [["MAY", 31], ["JUN", 30]];
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y < 2) { bg.push(["█", y ? K.ceilD : K.ceil]); continue; }
    if (y >= FLOORY) {
      const tile = (x % 10 === 0) || ((y - FLOORY) % 3 === 0);
      const n = fbm(x * 0.2, y * 0.5, 2, 3);
      bg.push(tile ? ["▓", KEYS[10]] : [n > 0.6 ? "▓" : "█", KEYS[11 + Math.min(3, Math.floor(clamp(0.3 + (y - FLOORY) / 10 + (n - 0.5) * 0.5) * 4))]]);
      continue;
    }
    const n = fbm(x * 0.05, y * 0.15, 3, 8);
    if (y >= DADO) bg.push([y === DADO ? "▀" : n > 0.6 ? "▓" : "█", y === DADO ? KEYS[6] : KEYS[7 + Math.min(2, Math.floor(clamp(0.5 + (n - 0.5) * 0.8) * 3))]]);
    else bg.push([n > 0.62 ? "▓" : "█", KEYS[Math.min(5, Math.floor(clamp(0.55 + (n - 0.5) * 0.6 - y * 0.01) * 6))]]);
  }
  const put = (x, y, ch, co) => { if (x >= 0 && y >= 0 && x < cols && y < rows) bg[x + y * cols] = [ch, co]; };
  // window with a green grill, glaring outside
  const WX0 = 6, WX1 = 26, WY0 = 7, WY1 = 21;
  for (let y = WY0; y <= WY1; y++) for (let x = WX0; x <= WX1; x++) {
    const edge = x === WX0 || x === WX1 || y === WY0 || y === WY1;
    const bar = (x - WX0) % 5 === 0 || (y - WY0) % 7 === 0;
    const sky = clamp(1 - Math.hypot(x - 20, (y - 9) * 2) / 26);
    put(x, y, edge || bar ? "█" : "█", edge ? K.frame : bar ? K.frameL : KEYS[15 + Math.min(2, Math.floor(sky * 3))]);
  }
  for (let x = WX0 - 2; x <= WX1 + 2; x++) put(x, WY1 + 1, "▀", K.ceilD);
  // sun patch thrown on the floor
  for (let y = FLOORY; y < rows; y++) {
    const s = (y - FLOORY) * 2.2;
    for (let x = Math.round(WX0 + 6 + s); x <= Math.round(WX1 + 6 + s); x++) {
      const bar = (x - Math.round(WX0 + 6 + s)) % 5 === 0;
      if (!bar) put(x, y, (x + y) % 2 ? "▓" : "█", KEYS[15 + ((y - FLOORY) < 3 ? 1 : 0)]);
    }
  }
  // thermometer
  for (let y = 9; y <= 19; y++) put(64, y, "█", y >= 10 ? K.therm : K.thermT);
  put(64, 20, "●", K.therm);
  put(63, 9, "▐", K.thermT); put(65, 9, "▌", K.thermT);
  const label = "46°C";
  for (let i = 0; i < label.length; i++) put(62 + i, 22, label[i], K.calR);
  // the cooler
  const CX0 = 70, CX1 = 96, CY0 = 12, CY1 = 31;
  for (let y = CY0; y <= CY1; y++) for (let x = CX0; x <= CX1; x++) {
    let ch = "█", co = K.cool;
    if (x >= CX1 - 1) co = K.coolS;
    if (y === CY0) { ch = "▄"; co = K.coolD; }
    if (y === CY1) { ch = "▀"; co = K.coolS; }
    if (x <= CX0 + 4 && y > CY0 + 1 && y < CY1 - 1) { ch = (x + y) % 2 ? "▒" : "▓"; co = (x + y) % 3 ? K.pad : K.padD; }
    put(x, y, ch, co);
  }
  put(CX0 + 2, CY1 + 1, "●", K.wheel); put(CX1 - 2, CY1 + 1, "●", K.wheel);
  for (let x = CX0 + 8; x <= CX0 + 16; x++) put(x, CY0 + 1, "▀", K.coolD);
  // newspaper on the floor
  const P = { x: 34, y: FLOORY + 2 };

  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // cooler louvres swinging, front grill
    const sw = Math.sin(t * 1.4);
    for (let y = 15; y <= 27; y++) for (let x = 78; x <= 93; x++) {
      const row = (y - 15) % 2;
      g.set(x, y, row ? (sw > 0.3 ? "▀" : sw < -0.3 ? "▄" : "█") : "█", row ? K.coolD : K.grill);
    }
    // wind streaks blowing left out of the cooler
    const r = rng(3);
    for (let k = 0; k < 26; k++) {
      const y = 13 + Math.floor(r() * 14), sp = 14 + r() * 10, ph = r();
      const x = 77 - fract(t * sp / 60 + ph) * 60;
      const len = 2 + Math.floor(r() * 3);
      if (x > WX1 + 3) for (let i = 0; i < len; i++) {
        const xx = Math.round(x) + i;
        if (xx >= 78) continue;
        if (xx >= 46 && xx <= 60 && y >= 10 && y <= 27) continue;
        g.set(xx, y + Math.round(Math.sin(x * 0.2 + t) * 0.6), "█", i === 0 ? K.wind : K.windD);
      }
    }
    // curtains blown by the cooler
    for (const [cx, dir] of [[WX0 - 1, 1], [WX1 - 3, -1]]) {
      for (let y = WY0 - 2; y <= WY1 + 2; y++) {
        const f = (y - (WY0 - 2)) / (WY1 - WY0 + 4);
        const off = Math.round(f * f * (3 + 2 * Math.sin(t * 2.3 + y * 0.4 + cx)) * (dir < 0 ? -1 : 1) * -1);
        for (let k = 0; k < 5; k++) g.set(cx + k + off * (dir < 0 ? 1 : 1), y, "█", k === 0 || k === 4 ? K.curtD : k % 2 ? K.curtA : K.curtB);
      }
    }
    for (let x = WX0 - 3; x <= WX1 + 3; x++) g.set(x, WY0 - 3, "▄", K.nail);
    // newspaper corners lifting in the draught
    const lift = Math.sin(t * 3.1) > 0.2;
    g.text(P.x, P.y, "████████", K.paper); g.text(P.x, P.y + 1, "▓▓▓▓▓▓▓▓", K.paperD);
    g.text(P.x + 1, P.y, "▀▀▀", K.paperD); g.text(P.x + 5, P.y, "▀▀", K.paperD);
    g.set(P.x + 8, P.y - (lift ? 1 : 0), lift ? "▄" : "█", K.paper);
    // calendar: a page flips every 1.6 s
    const fp = 1.6, n = Math.floor(t / fp), a = (t - n * fp) / fp;
    let d = 18 + n, m = 0;
    while (d > MONTHS[m % 2][1]) { d -= MONTHS[m % 2][1]; m++; }
    const CX = 46, CY = 11, CW = 15, CH = 16;
    g.set(CX + 7, CY - 1, "▄", K.nail);
    g.fill(CX, CY, CW, CH, "█", K.calW);
    // picture
    for (let y = CY + 1; y < CY + 7; y++) for (let x = CX + 1; x < CX + CW - 1; x++) {
      const hill = CY + 4 + Math.round(Math.sin((x - CX) * 0.7) * 1.2);
      g.set(x, y, "█", y < hill ? K.calB : y === hill ? K.calY : K.calG);
    }
    g.text(CX + 1, CY + 8, MONTHS[m % 2][0], K.calR);
    g.text(CX + CW - 4, CY + 8, DAYS[(n + 1) % 7], n % 7 === 5 ? K.calR : K.calK);
    bigText(g, CX + 4, CY + 10, String(d).padStart(2, "0"), (n + 1) % 7 === 6 ? K.calR : K.calK);
    // the page being torn off curls up from the bottom
    if (a > 0.82) {
      const p = (a - 0.82) / 0.18;
      const top = CY + CH - 1 - Math.floor(p * (CH - 2));
      for (let y = top; y < CY + CH; y++) g.hline(CX, CX + CW - 1, y, "█", K.paper);
      g.hline(CX, CX + CW - 1, CY + CH - 1, "▀", K.paperD);
      g.hline(CX, CX + CW - 1, top, "▄", K.calW);
    }
    // ceiling fan, seen from below
    const FX = 40, FY = 6, ang = t * 6.5;
    g.vline(FX, 2, FY - 1, "█", K.hub);
    const tipAt = (q, rr) => [FX + Math.cos(q) * rr, FY + Math.sin(q) * rr * 0.2];
    for (let k = 0; k < 3; k++) {
      const q = ang + (k * TAU) / 3;
      for (const [lag, ch] of [[0.5, "░"], [0.3, "▒"]]) {
        const [x0, y0] = tipAt(q - lag, 5), [x1, y1] = tipAt(q - lag, 23);
        g.line(x0, y0, x1, y1, ch, K.blur);
      }
    }
    for (let k = 0; k < 3; k++) {
      const q = ang + (k * TAU) / 3;
      for (const [dq, co] of [[0.09, K.blade], [0, K.bladeL], [-0.06, K.blade]]) {
        const [x0, y0] = tipAt(q + dq, 4), [x1, y1] = tipAt(q + dq * 0.6, 24);
        g.line(x0, y0, x1, y1, "█", co);
      }
    }
    g.text(FX - 4, FY - 1, "▄▄▄▄▄▄▄▄▄", K.hub);
    g.text(FX - 5, FY, "███████████", K.hub);
    g.text(FX - 4, FY + 1, "▀▀▀▀▀▀▀▀▀", K.blade);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sun-temple-wheel":()=>{
/* sun-temple-wheel: the giant carved stone chariot wheel of the sun temple at golden hour, the temple rising behind it, hand-built.
 * Painted once: the warm sky, the pyramidal temple roof in tiers, the carved platform, and in front the
 * great wheel with its thick rim, eight broad spokes, eight thin ones and the carved hub. Each frame moves
 * the shadows of the spokes as the sun sinks, adds parakeets darting and visitors pausing. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, TEMPLE = 2, WHEEL = 3, GROUND = 4;
const WX = 70, WY = 66, WR = 30; // the wheel's centre and radius

const base = new Canvas();
base.sky([[0, "#6a8ac0"], [0.6, "#f0b890"], [1, "#ffd8a8"]], SKY, 0, 70);
// the temple: tiered pyramidal roof, carved bands, behind and right of the wheel
const stone = (x, y, x0, x1) => mix(hex("#f0b880"), hex("#7a4a3a"), clamp((x - x0) / (x1 - x0) * 0.9 + noise2(x / 1.8, y / 1.8, 5) * 0.18));
for (let k = 0; k < 7; k++) {
  const hw = 46 - k * 5, y0 = 46 - k * 5;
  base.rect(118 - hw, y0, 118 + hw, y0 + 5, (x, y) => (y === y0 ? hex("#ffd8a8") : stone(x, y, 118 - hw, 118 + hw)), TEMPLE);
}
base.ellipse(118, 11, 8, 4, (x, y) => stone(x, y, 110, 126), TEMPLE);
base.rect(66, 51, 172, 92, (x, y) => mix(stone(x, y, 66, 172), hex("#c88a5e"), (y % 4 === 0) ? 0.35 : 0), TEMPLE); // the carved platform
// the wheel: thick rim, hub, spokes, everything carved and pitted
const inWheel = (x, y) => {
  const dx = x - WX, dy = y - WY, d = Math.hypot(dx, dy);
  if (d > WR) return null;
  const a = Math.atan2(dy, dx);
  if (d > WR - 5) return d > WR - 1 ? "rimEdge" : "rim";
  if (d < 6) return "hub";
  for (let k = 0; k < 16; k++) {
    const sa = (k / 16) * Math.PI * 2, wide = k % 2 === 0, diff = Math.abs(Math.atan2(Math.sin(a - sa), Math.cos(a - sa))) * d;
    if (diff < (wide ? 2.6 : 1.1)) return wide ? "spoke" : "thin";
  }
  return null;
};
for (let y = WY - WR; y <= WY + WR; y++) for (let x = WX - WR; x <= WX + WR; x++) {
  const part = inWheel(x, y);
  if (!part) continue;
  const carve = noise2(x / 1.3, y / 1.3, 9) * 0.3;
  const c = { rim: "#e8a870", rimEdge: "#ffd0a0", hub: "#d89a68", spoke: "#e0a070", thin: "#c8885e" }[part];
  base.put(x, y, mix(hex(c), hex("#5a3428"), clamp(carve + (x - WX) / (WR * 3))), WHEEL);
}
// the ground
base.rect(0, 92, W, H, (x, y) => mix(hex("#c8a078"), hex("#7a5a42"), clamp((y - 92) / 16 + noise2(x / 4, y / 2, 3) * 0.2)), GROUND);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#2a1810", "#3ac86a", "#e84a4a", "#ffffff", "#f2c84a"] });

const meta = {
  slug: "sun-temple-wheel",
  name: "Sun Temple Chariot Wheel",
  category: "india",
  note: "The giant carved stone chariot wheel of the sun temple glows at golden hour, the shadows of its spokes turning across its face as parakeets dart past the tiered temple roof.",
  tags: ["konark", "odisha", "sun-temple", "wheel", "carving", "golden-hour", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the spoke shadows creeping round as the sun moves (a full sweep in 40 s)
    const sh = (t / 40) * 0.6;
    for (let y = WY - WR + 5; y <= WY + WR - 5; y++) for (let x = WX - WR + 5; x <= WX + WR - 5; x++) {
      if (f.maskAt(x, y) !== WHEEL) continue;
      const a = Math.atan2(y - WY, x - WX) - sh, d = Math.hypot(x - WX, y - WY);
      if (d > 6 && d < WR - 5 && Math.sin(a * 8) > 0.6) f.add(x + 1, y + 1, "#2a1810", 0.35);
    }
    // parakeets darting past
    for (let i = 0; i < 3; i++) {
      const x = ((t * 22 + i * 70) % (W + 40)) - 20, y = 24 + i * 9 + Math.sin(t * 3 + i) * 3;
      f.rect(x, y, x + 2, y + 1, "#3ac86a"); f.line(x - 1, y + 1, x - 4, y + 2, "#3ac86a", 1); f.put(x + 2, y, "#e84a4a");
    }
    for (const [ph, c] of [[0.2, "#f2c84a"], [0.7, "#ffffff"]]) person(f, across(t, 2.5, ph), 102, { body: c, head: "#8a5a3a", step: Math.floor(t * 4 + ph * 9) });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"tabla-hands-rhythm":()=>{
/* tabla-hands-rhythm: two hands play a sixteen beat teental theka on a tabla pair, each stroke rippling the drum heads while the bols light up above. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const ROOM = gradient(["#12070a", "#24100e", "#3a1a12", "#4e2416"], 6);          // 0..5
const COPPER = gradient(["#3a1608", "#7a3414", "#b45a24", "#e08a44", "#ffc07a"], 8); // 6..13
const WOOD = gradient(["#24120a", "#4a2414", "#6e3a1e", "#93552c"], 6);          // 14..19
const HEAD = gradient(["#8a7a5a", "#c8b48a", "#e8d8b0", "#f6ead0"], 5);          // 20..24
const RUG = gradient(["#4a0a14", "#7a1420", "#a8202c"], 4);                       // 25..28
const NAMED = {
  syahi: "#14100e", syahiL: "#3a3430", strap: "#d8c49a", strapD: "#9a845a", block: "#5a2e14",
  skin: "#b0703e", skinL: "#d08e58", skinD: "#7a4424", sleeve: "#f2ece0", sleeveD: "#bcb4a6",
  gold: "#ffd04a", goldD: "#a08030", dim: "#8a6a5a", bright: "#fff4d0", ring: "#3a5aa0", ringL: "#6a8ad0",
};
const NK = Object.keys(NAMED);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[29 + i]));

const meta = {
  slug: "tabla-hands-rhythm",
  name: "Tabla Teental Hands",
  category: "india",
  note: "Two hands play a sixteen beat teental theka on a tabla pair, each stroke rippling the drum heads while the bols light up in a strip above.",
  tags: ["tabla", "music", "india", "rhythm", "drums", "loader"],
  cols: 90, rows: 34, fps: 24,
  palette: palette([...ROOM, ...COPPER, ...WOOD, ...HEAD, ...RUG, ...Object.values(NAMED)]),
};

const BOLS = ["dha", "dhin", "dhin", "dha", "dha", "dhin", "dhin", "dha", "dha", "tin", "tin", "ta", "ta", "dhin", "dhin", "dha"];
const USE = { dha: [1, 1], dhin: [1, 1], tin: [0, 1], ta: [0, 1], na: [0, 1], ge: [1, 0] };
const B = 0.36;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const BAY = { cx: 26, cy: 17, rx: 15, ry: 4, sx: -2, sy: -0.6, sr: 0.42 };
  const DAY = { cx: 63, cy: 15, rx: 10, ry: 3.2, sx: 0, sy: 0, sr: 0.45 };
  // static layer: room, rug, drum bodies
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 25) {
      const band = (y - 25) % 4 === 0;
      const m = (x + (y % 2) * 3) % 6 === 0;
      bg.push(band ? ["▀", K.goldD] : m ? ["◆", K.gold] : [((x + y) % 2) ? "▓" : "█", KEYS[25 + ((x >> 2) + y) % 4]]);
      continue;
    }
    const n = fbm(x * 0.06, y * 0.12, 3, 4);
    const v = clamp(0.25 + y / 50 + (n - 0.5) * 0.5);
    bg.push([n > 0.58 ? "▓" : "█", KEYS[Math.min(5, Math.floor(v * 6))]]);
  }
  const put = (x, y, ch, co) => { if (x >= 0 && y >= 0 && x < cols && y < rows) bg[x + y * cols] = [ch, co]; };
  // cushion rings under each drum
  for (const d of [BAY, DAY]) for (let x = d.cx - d.rx - 3; x <= d.cx + d.rx + 3; x++) { put(x, 28, "█", K.ring); put(x, 29, "▀", K.ringL); }
  // bayan: copper bowl that bulges then tucks in
  for (let y = BAY.cy; y <= 28; y++) {
    const f = (y - BAY.cy) / (28 - BAY.cy);
    const w = BAY.rx * (1 + 0.18 * Math.sin(f * Math.PI * 0.9)) * (f > 0.8 ? 1 - (f - 0.8) * 1.4 : 1);
    for (let x = Math.round(BAY.cx - w); x <= Math.round(BAY.cx + w); x++) {
      const u = (x - BAY.cx) / w;
      const lum = clamp(0.25 + 0.75 * Math.sqrt(Math.max(0, 1 - u * u)) - u * 0.35 - f * 0.25);
      put(x, y, lum > 0.85 ? "█" : "▓", KEYS[6 + Math.min(7, Math.floor(lum * 8))]);
    }
  }
  // dayan: wooden barrel with leather straps and tuning blocks
  for (let y = DAY.cy; y <= 28; y++) {
    const f = (y - DAY.cy) / (28 - DAY.cy);
    const w = DAY.rx * (1 + 0.12 * Math.sin(f * Math.PI));
    for (let x = Math.round(DAY.cx - w); x <= Math.round(DAY.cx + w); x++) {
      const u = (x - DAY.cx) / w;
      const lum = clamp(0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - u * u)) - u * 0.3);
      const strap = ((x - DAY.cx + 40) % 3) === 0;
      const blk = y >= 22 && y <= 24 && ((x - DAY.cx + 40) % 5) < 3;
      if (blk) put(x, y, y === 22 ? "▄" : "█", y === 24 ? K.block : K.block);
      else if (strap) put(x, y, "│", lum > 0.6 ? K.strap : K.strapD);
      else put(x, y, "█", KEYS[14 + Math.min(5, Math.floor(lum * 6))]);
    }
  }

  function head(d, ripples) {
    for (let y = Math.floor(d.cy - d.ry - 1); y <= Math.ceil(d.cy + d.ry); y++) for (let x = d.cx - d.rx - 1; x <= d.cx + d.rx + 1; x++) {
      const nx = (x - d.cx) / d.rx, ny = (y - d.cy) / d.ry;
      const r = Math.hypot(nx, ny);
      if (r > 1.05) continue;
      if (r > 0.88) { g.set(x, y, "█", y < d.cy ? K.block : WOODK(1)); continue; }
      const sr = Math.hypot((x - d.cx - d.sx) / d.rx, (y - d.cy - d.sy) / d.ry);
      let ch = "█", co = KEYS[20 + Math.min(4, Math.floor(clamp(0.9 - nx * 0.3 - ny * 0.2) * 5))];
      if (sr < d.sr) { ch = "█"; co = sr < d.sr - 0.12 ? K.syahi : K.syahiL; }
      else if (r > 0.78) { ch = "▓"; co = KEYS[21]; }
      for (const rr of ripples) if (Math.abs(r - rr) < 0.08) { ch = sr < d.sr ? "▓" : "▒"; co = sr < d.sr ? K.syahiL : KEYS[20]; }
      g.set(x, y, ch, co);
    }
  }
  function WOODK(i) { return KEYS[14 + i]; }
  function hand(px, py, side) {
    // forearm in a white sleeve, coming in from the side
    const ex = side < 0 ? -3 : cols + 2, ey = 6;
    for (let k = 0; k < 5; k++) g.line(px + 4 + k - 2, py - 3, ex, ey + k - 2, "█", k === 0 || k === 4 ? K.sleeveD : K.sleeve);
    g.text(px, py - 3, "▄▄▄▄▄▄▄▄▄", K.skinD);
    g.text(px, py - 2, "█████████", K.skin);
    g.text(px, py - 1, "█████████", K.skinL);
    g.text(px, py - 1, "▐", K.skinD);
    g.text(px + 1, py, "█▌█▌█▌█", K.skinL);
  }
  return (t) => {
    g.clear();
    for (let i = 0; i < N; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const beat = Math.floor(t / B), s = t - beat * B, cur = ((beat % 16) + 16) % 16;
    // last strike per hand and recent ripples
    const last = [99, 99], rip = [[], []];
    for (let k = 0; k < 6; k++) {
      const bi = (((beat - k) % 16) + 16) % 16, ago = s + k * B;
      const u = USE[BOLS[bi]];
      for (let h = 0; h < 2; h++) if (u[h]) {
        if (last[h] === 99) last[h] = ago;
        if (ago < 0.5) rip[h].push(ago * 2.2);
      }
    }
    head(BAY, rip[0]);
    head(DAY, rip[1]);
    const lift = (a) => (a < 0.06 ? 0 : Math.min(4, (a - 0.06) * 26));
    hand(BAY.cx - 3, Math.round(BAY.cy - 1 - lift(last[0])), -1);
    hand(DAY.cx - 4, Math.round(DAY.cy - 1 - lift(last[1])), 1);
    // bol strip on its own dark band
    g.fill(0, 0, cols, 4, "█", KEYS[0]);
    g.hline(0, cols - 1, 4, "▀", K.goldD);
    const x0 = 3;
    for (let i = 0; i < 16; i++) {
      const x = x0 + i * 5 + Math.floor(i / 4) * 2;
      const on = i === cur;
      const w = BOLS[i];
      g.text(x, 1, w, on ? K.bright : K.dim);
      if (on) g.text(x, 2, "▀▀▀▀".slice(0, w.length), K.gold);
      if (i % 4 === 0) g.set(x, 3, i === 0 ? "X" : i === 8 ? "0" : String(i / 4 + 1), i === 0 ? K.gold : K.dim);
      if (i % 4 === 3 && i < 15) g.set(x + 5, 1, "│", K.goldD);
    }
    // the spoken bol drifting up from the drum it was played on
    for (let k = 0; k < 3; k++) {
      const ago = s + k * B;
      const bi = (((beat - k) % 16) + 16) % 16;
      const w = BOLS[bi], u = USE[w];
      const y = Math.round(10 - ago * 7);
      if (y < 6) continue;
      const x = u[0] && u[1] ? 44 : u[1] ? 72 : 20;
      g.text(x - (w.length >> 1), y, w.toUpperCase(), k === 0 ? K.bright : K.gold);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"temple-gopuram-madurai":()=>{
/* temple-gopuram-madurai: a towering temple gateway crowded with painted figures in a hundred colours, morning light, hand-built.
 * Painted once: the morning sky, a second gopuram behind, the great tapering tower of many tiers each
 * crowded with tiny painted figures, its barrel-vault crown with gold finials, the gateway at its foot
 * and the temple wall. Each frame adds pigeons circling the tower, pilgrims passing the gate and flowers
 * on a stall. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, TOWER = 2, WALL = 3, STREET = 4;
const CX = 100, BASE = 84, TIERS = 11;

const base = new Canvas();
base.sky([[0, "#5a9ad8"], [0.7, "#a8cce8"], [1, "#e8eef0"]], SKY, 0, BASE);
// a second, smaller gopuram behind on the left, paler in the haze
const gopuram = (cx, by, hw0, tiers, th, vivid, m) => {
  const R = rng(cx);
  // light, bright paint: saturated darks read as black in halftone, these keep their colour
  const COLS = vivid ? ["#ff9a9a", "#8ac4ff", "#ffe48a", "#8ae8a4", "#ffb880", "#dca8ff", "#ffffff", "#ffc4d4", "#a4f4f0"] : ["#d8ccd8", "#c8d4e4", "#e8e0d0"];
  for (let k = 0; k < tiers; k++) {
    const hw = hw0 * (1 - k / (tiers + 2.2)), y0 = by - (k + 1) * th;
    for (let y = Math.floor(y0); y < y0 + th; y++) for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const ledge = y === Math.floor(y0) + th - 1, side = (x - cx + hw) / (2 * hw);
      if (ledge) { base.put(x, y, mix(hex("#fff4e0"), hex("#a8988a"), side * 0.6), m); continue; }
      // the figures: a little block of colour per niche, shaded toward the right
      const niche = Math.floor((x - cx + hw) / 4) + k * 7, c = hex(COLS[Math.abs(Math.floor(Math.sin(niche * 12.9898) * 43758.5)) % COLS.length]);
      base.put(x, y, (x % 4) === 0 ? mix(c, hex("#7a6a7a"), 0.25) : mix(c, hex("#8a7a8a"), clamp(side * 0.25)), m);
    }
  }
  const top = by - tiers * th, cw = hw0 * 0.32;
  base.ellipse(cx, top - 1, cw, 4, (x) => mix(hex(vivid ? "#f2c84a" : "#d8d0c0"), hex("#8a6a3a"), clamp((x - cx + cw) / (2 * cw))), m);
  for (let i = -2; i <= 2; i++) { base.rect(cx + i * cw * 0.4, top - 7, cx + i * cw * 0.4 + 1, top - 3, "#ffd84a", m); base.put(cx + i * cw * 0.4, top - 8, "#ffd84a", m); }
};
gopuram(36, 70, 18, 7, 5, false, TOWER);
gopuram(CX, BASE, 34, TIERS, 6.2, true, TOWER);
// the gateway at the foot and the temple wall either side
base.rect(0, 70, W, BASE + 6, (x, y) => mix(hex("#f4e4c8"), hex("#b8a488"), clamp((y - 70) / 30 + noise2(x / 3, y / 3, 3) * 0.1)), WALL);
for (let x = 0; x < W; x += 4) base.rect(x, 70, x + 2, 72, ((x / 4) | 0) % 2 ? "#e84a4a" : "#ffffff", WALL); // red and white stripes on the wall
base.rect(CX - 6, 70, CX + 7, BASE + 6, "#3a2420", WALL);
base.rect(CX - 8, 68, CX + 9, 70, "#f2c84a", WALL);
// the street
base.rect(0, BASE + 6, W, H, (x, y) => mix(hex("#d8c0a0"), hex("#9a8070"), clamp((y - BASE) / 30 + noise2(x / 5, y / 2, 4) * 0.15)), STREET);

balance(base, 0.3);
// the tower's paint gets its own palette slots: left to the fit, a hundred small niches average to mud
const PAINT = ["#ff9a9a", "#8ac4ff", "#ffe48a", "#8ae8a4", "#ffb880", "#dca8ff", "#ffc4d4", "#a4f4f0", "#c87a7a", "#6a9ad8", "#d8b860", "#6ac080"];
const PAL = fitPalette(base, { n: 40, extras: [...PAINT, "#ffffff", "#1e1818", "#ff8a3a", "#f8e84a", "#e8c8a8", "#9a9aa8"] });

const meta = {
  slug: "temple-gopuram-madurai",
  name: "Temple Gopuram Madurai",
  category: "india",
  note: "A towering temple gateway rises in tiers crowded with painted figures in a hundred colours as pigeons circle it and pilgrims pass the gate in the morning light.",
  tags: ["madurai", "tamil-nadu", "temple", "gopuram", "colourful", "pilgrims", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // pigeons circling the tower in a loose flock
    for (let i = 0; i < 10; i++) {
      const a = t * 0.6 + i * 0.6, x = CX + Math.cos(a) * (40 + (i % 3) * 6), y = 26 + Math.sin(a) * 8 + (i % 4) * 3, up = Math.sin(t * 9 + i) > 0;
      f.put(x, y, "#9a9aa8"); f.put(x - 1, y - (up ? 1 : 0), "#9a9aa8"); f.put(x + 1, y - (up ? 1 : 0), "#9a9aa8");
    }
    // pilgrims in saffron and white passing the gate
    for (const [ph, c, dir] of [[0.1, "#ff8a3a", 1], [0.4, "#ffffff", -1], [0.65, "#e84a4a", 1], [0.85, "#f8e84a", -1]]) {
      const u = across(t, 3.5, ph), x = dir > 0 ? u : W - u;
      person(f, x, 100, { body: c, head: "#8a5a3a", step: Math.floor(t * 4 + ph * 9) });
    }
    // a flower stall with marigold garlands
    f.rect(150, 92, 170, 96, "#5a3a2a");
    for (let i = 0; i < 18; i++) f.put(151 + i, 91 - (i % 3 === 0 ? 1 : 0), i % 2 ? "#ff8a3a" : "#f8e84a");
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"varanasi-morning-boats":()=>{
/* varanasi-morning-boats: rowing boats on the river at sunrise below the ghats, temples stacked up the bank, gulls in the mist, hand-built.
 * Painted once: the hazy sunrise sky and sun, the long stepped ghats with their palaces, temples and
 * spires stacked up the bank, the steps down to the water, the river with the sun's path. Each frame rows
 * the wooden boats across, flies gulls low over the water, drifts mist and adds bathers at the steps. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, mist, across, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, GHAT = 2, RIVER = 3;
const WL = 70;

const base = new Canvas();
base.sky([[0, "#c8a8b8"], [0.6, "#f4c8a8"], [1, "#ffe0c0"]], SKY, 0, 50);
base.glow(150, 30, 6, 30, "#fff4d8", 0.65, SKY);
// the ghats: tall buildings stacked up the bank, every one a different faded colour, temple spires among them
const R = rng(27), COLS = ["#f4d8b8", "#e8b8a0", "#f0e0c8", "#e8c8a8", "#d8a890", "#f8e8c8", "#c8a8a0"];
for (let x = -4; x < W; ) {
  const w = 8 + Math.floor(R() * 12), h = 14 + Math.floor(R() * 22), c = hex(COLS[Math.floor(R() * COLS.length)]);
  const y0 = 56 - h;
  base.rect(x, y0, x + w, 58, (xx) => mix(c, hex("#8a7078"), clamp((xx - x) / w * 0.6)), GHAT);
  for (let yy = y0 + 3; yy < 54; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) base.rect(xx, yy, xx + 2, yy + 3, "#6a5058", GHAT);
  if (R() < 0.35) { const sx = x + w / 2; for (let k = 0; k < 10; k++) base.rect(sx - (5 - k * 0.5), y0 - k, sx + (5 - k * 0.5) + 1, y0 - k + 1, mix(c, hex("#c8784a"), 0.3), GHAT); }
  if (R() < 0.3) base.rect(x + 1, y0 - 2, x + w - 1, y0, "#d8784a", GHAT);
  x += w;
}
// the steps running down to the water, umbrellas on the landings
for (let y = 58; y < WL; y++) base.rect(0, y, W, y + 1, (x) => mix(hex("#e8d4bc"), hex("#a8988a"), (y % 2) * 0.35 + noise2(x / 4, y, 3) * 0.1), GHAT);
for (let x = 10; x < W; x += 26) { base.line(x, 58, x, 63, "#5a4a42", 1, GHAT); base.ellipse(x, 57, 6, 2, "#c8a878", GHAT); }
// the river, wide and milky in the haze, the sun's path on it
base.rect(0, WL, W, H, (x, y) => {
  const u = (y - WL) / (H - WL), path = Math.exp(-((x - 150) ** 2) / (40 + u * 900));
  return mix(mix(hex("#e8c8b8"), hex("#8a8090"), clamp(u)), hex("#fff0d0"), clamp(path * 0.8 + (Math.sin(y * 2 + Math.sin(x * 0.18) * 2) > 0.68 ? 0.1 : 0)));
}, RIVER);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#1e1818", "#ffffff", "#e84a3a", "#f2c84a", "#5a3a2a", "#e8c8a8"] });

const meta = {
  slug: "varanasi-morning-boats",
  name: "Varanasi Morning Boats",
  category: "india",
  note: "Wooden rowing boats cross the misty river at sunrise below the ghats, temples and palaces stacked up the bank as gulls skim the water and bathers step down.",
  tags: ["varanasi", "ganges", "ghats", "boats", "sunrise", "gulls", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

function rowboat(f, x, y, dir, t, s) {
  for (let i = -Math.round(12 * s); i <= 12 * s; i++) { const lift = Math.pow(Math.abs(i) / (12 * s), 3) * 2 * s; f.rect(x + i, y - lift, x + i + 1, y + 2 * s - lift * 0.5, "#5a3a2a"); }
  const st = Math.sin(t * 1.6);
  for (const [px, c] of [[-4 * s, "#e84a3a"], [2 * s, "#f2c84a"]]) { f.rect(x + px, y - 4 * s, x + px + 1.5 * s, y, c); f.put(x + px, y - 5 * s, "#e8c8a8"); }
  f.line(x - dir * 2 * s, y - 2 * s, x - dir * (2 + st * 4) * s, y + 4 * s, "#1e1818", 1);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 66, y1: 90, c: "#fff0e0", a: 0.5, speed: 0.05, scale: 28, cut: 0.45 });
    rowboat(f, across(t, 3, 0.1), 84, 1, t, 1);
    rowboat(f, W - across(t, 2.2, 0.55), 96, -1, t + 1, 1.3);
    rowboat(f, across(t, 1.8, 0.8), 76, 1, t + 2, 0.7);
    // gulls skimming low over the water in a loose flock
    for (let i = 0; i < 9; i++) {
      const x = ((t * 11 + i * 13) % (W + 40)) - 20, y = 74 + (i % 3) * 4 + Math.sin(t * 2 + i) * 2, up = Math.sin(t * 8 + i) > 0;
      f.put(x, y, "#ffffff"); f.put(x - 1, y - (up ? 1 : 0), "#ffffff"); f.put(x + 1, y - (up ? 1 : 0), "#ffffff");
    }
    for (const [x, c] of [[40, "#f2c84a"], [96, "#e84a3a"], [140, "#ffffff"]]) person(f, x + Math.round(Math.sin(t * 0.3 + x) * 2), 68, { body: c, head: "#c89a7a" });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"white-salt-desert-moon":()=>{
/* white-salt-desert-moon: the endless white salt desert under a full moon, a camel cart crossing and folk musicians by a fire, hand-built.
 * Painted once: the deep blue night sky with the full moon and stars, the far horizon, and the white salt
 * desert cracked into hexagons glowing in the moonlight. Each frame crosses a camel cart along the
 * horizon, flickers a little fire with musicians beside it and sends a shooting star over. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, stars, shootingStar, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SALT = 2;
const HOR = 58, MOON = [140, 24];

const base = new Canvas();
base.sky([[0, "#0e1438"], [0.6, "#1e2a5a"], [1, "#4a5a8a"]], SKY, 0, HOR + 1);
stars(base, { n: 110, y1: HOR - 6, only: SKY, seed: 7 });
base.glow(MOON[0], MOON[1], 8, 30, "#c8d8ff", 0.4, SKY);
base.ellipse(MOON[0], MOON[1], 8, 8, (x, y) => mix(hex("#ffffff"), hex("#d8e0f0"), clamp(noise2(x / 2, y / 2, 3) * 0.5 + (x - MOON[0] + 8) / 30)), SKY);
// the salt desert: white crust cracked into hexagonal plates, the cracks fading into the distance
base.rect(0, HOR, W, H, (x, y) => {
  const u = (y - HOR) / (H - HOR), s = 1 + u * 5;          // plates grow bigger toward us
  const px = x / (7 * s), py = (y - HOR) / (3.5 * s) * 1.0;
  const hx = px - Math.floor(px), hy = py - Math.floor(py);
  const crack = Math.min(hx, 1 - hx, hy, 1 - hy) < 0.06 + (1 - u) * 0.1;
  const moonPath = Math.exp(-((x - MOON[0]) ** 2) / (80 + u * 1200)) * (1 - u * 0.6);
  return mix(mix(hex("#c8d0e8"), hex("#8a94b8"), clamp(u * 0.6 + (crack ? 0.35 : 0))), hex("#ffffff"), clamp(moonPath * 0.6));
}, SALT);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 50, extras: ["#ff9a3a", "#ffd27a", "#1e1418", "#e84a3a", "#fff4e0", "#5a3a2a"] });

const meta = {
  slug: "white-salt-desert-moon",
  name: "White Salt Desert Moon",
  category: "india",
  note: "The endless white salt desert glows under a full moon, its crust cracked into hexagons, as a camel cart crosses the horizon and musicians play beside a small fire.",
  tags: ["kutch", "rann", "gujarat", "salt-desert", "full-moon", "night", "india", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    shootingStar(f, t, { period: 13, y: 10, only: SKY });
    // the camel cart crossing the horizon, silhouetted against the glow
    const x = ((t * 5) % (W + 60)) - 30, y = HOR;
    f.rect(x, y - 7, x + 8, y - 4, "#1e1418"); f.rect(x + 5, y - 10, x + 7, y - 6, "#1e1418"); f.rect(x + 7, y - 11, x + 10, y - 9, "#1e1418");
    for (const l of [1, 6]) f.rect(x + l, y - 4, x + l + 1, y - Math.floor(t * 4 + l) % 2, "#1e1418");
    f.rect(x - 14, y - 6, x - 2, y - 3, "#1e1418"); f.ellipse(x - 8, y - 2, 2.5, 2.5, "#1e1418");
    for (let k = -14; k < -2; k += 3) f.put(x + k, y - 7, "#e84a3a");
    // a small fire with three musicians sitting round it, the flames moving
    const FX = 60, FY = 92;
    for (let k = 0; k < 7; k++) { const h = 3 + Math.sin(t * 9 + k * 1.7) * 1.5 + (k === 3 ? 2 : 0); f.rect(FX - 3 + k, FY - h, FX - 2 + k, FY, k % 3 ? "#ff9a3a" : "#ffd27a"); }
    f.glow(FX + 0.5, FY - 2, 1, 14, "#ff9a3a", 0.35);
    for (const [dx, c] of [[-10, "#e84a3a"], [9, "#fff4e0"], [-2, "#ffd27a"]]) { const mx = FX + dx, my = FY + (dx === -2 ? 6 : 0); f.rect(mx - 2, my - 4, mx + 2, my, c); f.put(mx, my - 5, "#5a3a2a"); }
    f.line(FX - 8, FY - 3, FX - 5, FY - 6 + Math.sin(t * 4), "#5a3a2a", 1); // a fiddle bow
    return enc(f);
  };
}

return {meta,create:makeArtwork};
}
};
