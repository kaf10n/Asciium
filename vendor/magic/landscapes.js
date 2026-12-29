// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"arctic-icebergs":()=>{
/* arctic-icebergs: icebergs drifting on a dark polar sea under a faint aurora. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#03060f", "#071428", "#0e2240", "#1a3458"], 8));
const AUR = add(gradient(["#0e4a3a", "#1a8a5a", "#3ad08a", "#9af0c0"], 6));
const ICE = add(gradient(["#1a3a5a", "#3a6a94", "#7aa8cc", "#bcdcef", "#f2fbff"], 10));
const SEA = add(gradient(["#02050c", "#06111f", "#0c2034", "#173350"], 6));
const SUB = add(["#0e3a52", "#1a5a72"]);
const STAR = add(["#8090b0", "#e0e8ff"]);

const meta = {
  slug: "arctic-icebergs",
  name: "Arctic Icebergs",
  category: "landscapes",
  note: "Icebergs drift on a dark polar sea under a faint green aurora, the swell rolling past them.",
  tags: ["nature", "arctic", "ice", "ocean", "aurora", "wallpaper"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(61);
  const hz = 21;
  const stars = Array.from({ length: 70 }, () => [Math.floor(r() * cols), Math.floor(r() * (hz - 2)), r(), r() * 6.28]);
  // icebergs: jagged profiles, [cx, halfWidth, height, seed, bob phase]
  const bergs = [[22, 16, 11, 1, 0], [62, 9, 6, 2, 2], [84, 12, 9, 3, 4], [44, 4, 3, 4, 1]].map(([cx, w, h, s, ph]) => {
    const prof = [];
    for (let i = -w; i <= w; i++) {
      const u = i / w;
      const base = h * Math.pow(Math.max(0, 1 - u * u), 0.35) * (0.6 + 0.45 * noise2(i * 0.2, s * 3, 4));
      const jag = (noise2(i * 0.5, s * 10, 7) - 0.5) * h * 0.3;
      prof.push(Math.max(0, base + jag));
    }
    return { cx, w, h, prof, ph };
  });
  return (t) => {
    g.clear();
    // night sky with a faint aurora curtain
    for (let y = 0; y < hz; y++) for (let x = 0; x < cols; x++) {
      const v = y / hz;
      const curtainY = 5 + Math.sin(x * 0.06 + t * 0.25) * 2.5 + Math.sin(x * 0.021 - t * 0.15) * 2;
      const rays = fbm(x * 0.25 + t * 0.15, t * 0.1, 2, 13);
      const a = Math.exp(-(((y - curtainY) / (3 + rays * 3)) ** 2)) * (0.3 + rays) * (0.65 + 0.35 * Math.sin(t * 0.4 + x * 0.03));
      if (a > 0.32) g.set(x, y, a > 0.75 ? "▓" : a > 0.5 ? "▒" : "░", KEYS[AUR + clamp(Math.floor(a * 6), 0, 5)]);
      else g.set(x, y, v > 0.6 ? "▒" : "░", KEYS[SKY + clamp(Math.floor(v * 7 + rays), 0, 7)]);
    }
    for (const [sx, sy, b, ph] of stars) {
      const ki = KEYS.indexOf(g.co[sx + sy * cols]);
      if (ki >= AUR && ki < AUR + 6) continue;
      if (Math.sin(t * 1.5 + ph) > -0.3) g.set(sx, sy, b > 0.85 ? "*" : "·", KEYS[STAR + (b > 0.6 ? 1 : 0)]);
    }
    // the sea: rolling swell with aurora light smeared on it
    for (let y = hz; y < rows; y++) {
      const d = (y - hz) / (rows - hz);
      for (let x = 0; x < cols; x++) {
        const w = fbm(x * 0.06 - t * 0.25, y * 0.5 + t * 0.15, 3, 3);
        const swell = Math.sin(x * 0.12 + y * 0.9 - t * 1.6) * 0.15;
        const aur = Math.exp(-(((x - 50 - Math.sin(t * 0.25) * 20) / 30) ** 2)) * (w > 0.55 ? 1 : 0) * (1 - d);
        const v = clamp(0.35 + d * 0.3 + (w - 0.5) * 0.7 + swell);
        if (aur > 0.45) g.set(x, y, "-", KEYS[AUR + 2]);
        else g.set(x, y, v > 0.6 ? "▓" : v > 0.35 ? "▒" : "░", KEYS[SEA + clamp(Math.floor(v * 6), 0, 5)]);
      }
    }
    // icebergs: lit from the left, bobbing, with a submerged shelf and a reflection
    for (const b of bergs) {
      const bob = Math.sin(t * 0.9 + b.ph) * 0.6;
      const drift = Math.sin(t * 0.05 + b.ph) * 3;
      for (let i = 0; i < b.prof.length; i++) {
        const x = Math.round(b.cx + drift) + i - b.w;
        const top = hz - b.prof[i] + bob;
        const slope = (b.prof[Math.min(b.prof.length - 1, i + 1)] - b.prof[Math.max(0, i - 1)]);
        for (let y = Math.floor(top); y < hz; y++) {
          const depthIn = y - top;
          const u = (i - b.w) / b.w;
          const lit = clamp(0.62 - u * 0.4 - depthIn * 0.035 + slope * 0.06 + (noise2(x * 0.4, y * 0.7, 3) - 0.5) * 0.3 + (y === Math.floor(top) ? 0.2 : 0));
          g.set(x, y, lit > 0.75 ? "█" : lit > 0.45 ? "▓" : "▒", KEYS[ICE + clamp(Math.floor(lit * 10), 0, 9)]);
        }
        // pale shelf under the water and broken reflection
        const shelf = Math.round(b.prof[i] * 0.5);
        for (let y = hz; y < Math.min(rows, hz + shelf); y++) {
          const wob = Math.sin(y * 2 + t * 2 + x * 0.3) > 0.2;
          g.set(x + (wob ? 1 : 0), y, wob ? "▒" : "░", KEYS[SUB + (y - hz < 2 ? 1 : 0)]);
        }
        g.set(x, hz, "▀", KEYS[ICE + 8]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"autumn-forest":()=>{
/* autumn-forest: a path through orange and red woods while leaves drift down. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#f6d9a0", "#fbecc8"], 3));
const MIST = add(gradient(["#c89a6a", "#e2b888", "#f0d0a0"], 4));
const LEAF = add(gradient(["#5a1408", "#9a2a10", "#d24a14", "#f07a1e", "#f8a830", "#fcd25a"], 12));
const BARK = add(["#1e120c", "#3a2416", "#5a3a22", "#7a5434"]);
const FLOOR = add(gradient(["#3a1a0c", "#6a2e12", "#a04a1a", "#d07a2a"], 8));
const PATH = add(gradient(["#7a5a3a", "#b08a5a", "#d8b480"], 4));
const FALL = add(["#ff6a1a", "#ffb030", "#e83a1a", "#ffd84a"]);

const meta = {
  slug: "autumn-forest",
  name: "Autumn Forest",
  category: "landscapes",
  note: "A path winds into orange and red autumn woods while leaves drift down through the light.",
  tags: ["nature", "autumn", "forest", "fall", "seasonal", "wallpaper"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(52);
  const hz = 19, vx = 50;
  const backTrunks = Array.from({ length: 9 }, () => [Math.floor(r() * cols), 1]);
  const frontTrunks = [[4, 7], [17, 4], [80, 5], [93, 8], [30, 3], [68, 3]];
  const leaves = Array.from({ length: 50 }, () => [r() * cols, r() * 40, 2 + r() * 3, r() * 6.28, Math.floor(r() * 4)]);
  return (t) => {
    g.clear();
    // bright hazy sky and a misty back canopy
    for (let y = 0; y <= hz; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.07 + t * 0.02, y * 0.18, 3, 3);
      const glow = Math.exp(-(((x - vx) / 20) ** 2) - (((y - hz) / 8) ** 2));
      const haze = glow + (y > hz - 4 ? 0.25 : 0);
      if (n + haze * 0.6 > 0.82) g.set(x, y, haze > 0.5 ? "█" : "▓", KEYS[SKY + (haze > 0.5 ? 2 : 1)]);
      else if (haze > 0.3 || n < 0.42) g.set(x, y, n > 0.5 ? "▓" : "▒", KEYS[MIST + clamp(Math.floor(n * 3 + haze * 2), 0, 3)]);
      else { const hue = fbm(x * 0.04, y * 0.08, 2, 33); g.set(x, y, n > 0.58 ? "█" : "▓", KEYS[LEAF + clamp(Math.floor(hue * 10 + (n - 0.5) * 6), 2, 11)]); }
    }
    for (const [bx, w] of backTrunks) for (let y = 8; y <= hz + 1; y++) for (let i = 0; i < w; i++) g.set(bx + i, y, "│", KEYS[BARK + 2]);
    // forest floor with leaf litter
    for (let y = hz + 1; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.15, y * 0.5, 3, 7);
      const v = clamp(0.3 + (y - hz) / (rows - hz) * 0.4 + (n - 0.5) * 0.8);
      g.set(x, y, n > 0.62 ? "▓" : v > 0.55 ? "▓" : "▒", KEYS[n > 0.62 ? LEAF + 8 + Math.floor(n * 10) % 4 : FLOOR + clamp(Math.floor(v * 8), 0, 7)]);
    }
    // the path, curving gently into the distance
    for (let y = hz + 1; y < rows; y++) {
      const d = (y - hz) / (rows - hz);
      const c = vx + Math.sin(d * 3 + 0.5) * 6 * d;
      const hw = 1 + d * 16;
      for (let x = Math.floor(c - hw); x <= c + hw; x++) {
        const edge = Math.abs(x - c) > hw - 1.5;
        const n = fbm(x * 0.3, y * 0.7, 2, 19);
        if (n > 0.66) g.set(x, y, "•", KEYS[LEAF + 9]);
        else g.set(x, y, edge ? "▒" : n > 0.45 ? "▓" : "▒", KEYS[PATH + clamp(Math.floor(d * 2 + n * 2), 0, 3)]);
      }
    }
    // big foreground trunks with bark lines
    for (const [tx, w] of frontTrunks) {
      const base = rows;
      for (let y = 0; y < base; y++) {
        const flare = y > rows - 4 ? (y - (rows - 4)) : 0;
        for (let x = tx - flare; x < tx + w + flare; x++) {
          const lx = x - tx;
          const lit = lx === 0 ? 3 : lx === w - 1 ? 0 : (lx + Math.floor(y / 3)) % 3 === 0 ? 1 : 2;
          g.set(x, y, lx === 0 ? "▐" : (lx + y) % 5 === 0 ? "║" : "█", KEYS[BARK + lit]);
        }
      }
    }
    // overhanging canopy, swaying slightly
    for (let y = 0; y < 15; y++) for (let x = 0; x < cols; x++) {
      const sway = Math.sin(t * 0.8 + y * 0.3) * 0.6;
      const n = fbm((x + sway) * 0.09, y * 0.22, 4, 11);
      const thick = n - y * 0.03 + (Math.abs(x - vx) > 26 ? 0.15 : 0);
      if (thick > 0.36) {
        const hue = fbm(x * 0.05, y * 0.1, 2, 29);
        const v = clamp(hue * 0.9 + (n - 0.5) * 0.8 + (y < 3 ? -0.15 : 0));
        g.set(x, y, n > 0.6 ? "█" : n > 0.5 ? "▓" : "▒", KEYS[LEAF + clamp(Math.floor(v * 12), 0, 11)]);
      }
    }
    // falling leaves
    for (const [lx, off, sp, ph, c] of leaves) {
      const y = ((t * sp + off) % (rows + 4)) - 2;
      const x = (lx + Math.sin(t * 1.4 + ph) * 3 + t * 1.5) % cols;
      const flick = Math.sin(t * 5 + ph);
      g.set(x, y, flick > 0.3 ? "◆" : flick > -0.3 ? "▪" : "◇", KEYS[FALL + c]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"autumn-pagoda-maples":()=>{
/* autumn-pagoda-maples: a five tier pagoda among red maples in autumn, hand-built.
 * A static scene (evening sky, far hills, maples, the pagoda, an arched bridge over a
 * pond and its reflection) is painted once; each frame adds the sun, ripple lines on
 * the pond, glowing lanterns, a swaying maple branch and maple leaves falling. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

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
function buildPalette(anchors) {
  const pal = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); pal.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return pal;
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
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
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
  return { out, add, begin, finish };
}

const ANCHORS = [
  ["#b07a8a", "#cc8a80", "#e49a78", "#f4ac70", "#ffc078", "#ffd490", "#ffe2a8", 12],
  ["#fffaea", "#fff0c8", 2],
  ["#7a5470", "#5a4060", "#3a2a44", 3],
  ["#1e0e12", "#2a1418", "#3e1a1c", "#5a2420", "#8a3a28", 5],
  ["#ffb050", "#ff8a3a", "#f06a2a", "#d84a24", "#b8341e", "#8a2418", "#5e1a16", 9],
  ["#ffd070", "#f0a838", 2],
  ["#ffa060", "#ff7a40", "#e05a34", "#b04028", 4],
  ["#6a4a5a", "#584056", "#46344a", "#34283c", "#261e2e", 6],
  ["#c09088", "#e0b090", 2],
  ["#2a2026", "#3a2a2a", 2],
];
const PAL = buildPalette(ANCHORS);

const meta = {
  slug: "autumn-pagoda-maples", name: "Autumn Pagoda Maples", category: "landscapes",
  note: "A five tier pagoda stands among red maples on an autumn evening, with lanterns on an arched bridge and maple leaves drifting down.",
  tags: ["autumn", "pagoda", "japan", "maple", "leaves", "bridge", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, HILL = 1, MID = 2, POND = 3, BRIDGE = 4, FORE = 5;
const WL = 86, PX = 130;
const REDS = ["#ffb050", "#ff8a3a", "#f06a2a", "#d84a24", "#b8341e", "#8a2418", "#5e1a16"];

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  const SUN = [60, 50], SUNR = 7;
  // 1. sky: dusty rose overhead to gold low down
  for (let y = 0; y < WL; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#b07a8a"], [0.25, "#cc8a80"], [0.45, "#e49a78"], [0.62, "#f4ac70"], [0.78, "#ffc078"], [1, "#ffd490"]], y / 62);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    c = mix(c, hex("#ffe2a8"), clamp(1 - d / 46) * 0.45);
    put(x, y, c, SKY);
  }
  // 2. far hills
  const far = (x) => 56 + 4 * Math.sin(x / 31 + 2) + 3 * fbm(x / 14, 3, 3, 4);
  for (let x = 0; x < W; x++) for (let y = Math.floor(far(x)); y < WL; y++) put(x, y, mix(hex("#7a5470"), hex("#3a2a44"), clamp((y - far(x)) / 10)), HILL);
  // 3. maple canopies: noisy blobs lit from the upper left
  const canopy = (cx, cy, rx, ry, seed, L, dark = 0) => {
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, n = fbm(x / 3.5, y / 3.5, 3, seed);
      const d = Math.hypot(dx, dy) + (n - 0.5) * 0.7;
      if (d > 1) continue;
      const light = clamp(0.55 - dx * 0.35 - dy * 0.4 + (n - 0.5) * 0.9 - dark);
      put(x, y, hex(REDS[Math.round((1 - light) * (REDS.length - 1))]), L);
    }
  };
  // trees behind the pagoda
  canopy(100, 60, 14, 9, 3, MID, 0.15); canopy(166, 58, 16, 10, 5, MID, 0.15); canopy(186, 64, 12, 9, 7, MID, 0.2);
  // 4. the pagoda: five tiers with upswept eaves, a spire with rings
  const eaves = [68, 56, 45, 35, 26], rws = [23, 20, 17, 14.5, 12], bws = [11, 9.5, 8, 6.8, 5.6];
  const windows = [];
  for (let i = 0; i < 5; i++) {
    const yE = eaves[i], rw = rws[i], bw = bws[i];
    const bodyBot = i === 0 ? 80 : eaves[i - 1] - 5;
    for (let y = yE; y <= bodyBot; y++) for (let x = Math.round(PX - bw); x <= Math.round(PX + bw); x++) {
      const rail = (y - yE) % 4 === 3;
      put(x, y, rail ? hex("#3e1a1c") : x < PX - bw + 2 ? hex("#5a2420") : hex("#2a1418"), MID);
    }
    windows.push([PX - 2, yE + 3, Math.max(2, Math.round(bw * 0.5))]);
    for (let x = Math.round(PX - rw); x <= Math.round(PX + rw); x++) {
      const u = Math.abs(x - PX) / rw, top = yE - 5 + 4.2 * Math.pow(u, 0.85) - 2 * Math.pow(u, 6), bot = yE + 1 - 2.5 * Math.pow(u, 5);
      for (let y = Math.round(top); y <= Math.round(bot); y++) put(x, y, y === Math.round(top) && x < PX ? hex("#8a3a28") : hex("#1e0e12"), MID);
    }
  }
  for (let y = 6; y <= 21; y++) put(PX, y, hex("#1e0e12"), MID);
  for (const y of [9, 11, 13, 15, 17]) { put(PX - 1, y, hex("#1e0e12"), MID); put(PX + 1, y, hex("#1e0e12"), MID); }
  put(PX, 5, hex("#3e1a1c"), MID);
  // trees in front of the pagoda base and the bank hill
  const bank = (x) => 76 + 3 * Math.sin(x / 19) + 2 * fbm(x / 7, 9, 3, 2);
  for (let x = 70; x < W; x++) for (let y = Math.floor(bank(x)); y < WL; y++) put(x, y, fbm(x / 3, y / 3, 2, 8) > 0.55 ? hex("#3a2a2a") : hex("#2a2026"), MID);
  canopy(106, 76, 13, 7, 11, MID); canopy(156, 74, 15, 8, 13, MID); canopy(182, 78, 13, 8, 17, MID); canopy(84, 80, 10, 6, 19, MID, 0.1);
  // 5. the arched bridge, vermilion, with rail posts
  const B0 = 22, B1 = 98, deck = (x) => WL - 1 - 11 * Math.sin((Math.PI * (x - B0)) / (B1 - B0));
  for (let x = B0; x <= B1; x++) {
    const d = deck(x);
    put(x, d - 1, hex("#ffa060"), BRIDGE); put(x, d, hex("#ff7a40"), BRIDGE); put(x, d + 1, hex("#e05a34"), BRIDGE); put(x, d + 2, hex("#5a2420"), BRIDGE);
    put(x, d - 6, hex("#ff7a40"), BRIDGE);
    if ((x - B0) % 6 === 0) for (let y = d - 6; y < d - 1; y++) put(x, y, hex("#e05a34"), BRIDGE);
  }
  for (const bx of [B0, B1]) for (let y = WL - 6; y < WL; y++) { put(bx, y, hex("#e05a34"), BRIDGE); put(bx + (bx === B0 ? 1 : -1), y, hex("#b04028"), BRIDGE); }
  const lanterns = [B0 + 12, B0 + 38, B0 + 64].map((x) => [x, Math.round(deck(x)) - 7]);
  // 6. pond: the scene above mirrored and darkened
  for (let y = WL; y < H; y++) for (let x = 0; x < W; x++) {
    const sy = Math.max(0, Math.round(WL - 1 - (y - WL) * 1.1)), i = (sy * W + x) * 3, k = (y - WL) / (H - WL);
    put(x, y, mix(mix([rgb[i], rgb[i + 1], rgb[i + 2]], hex("#c09088"), 0.22), hex("#46344a"), 0.1 + 0.3 * k), POND);
  }
  // 7. foreground banks
  const bankL = [[0, 84], [14, 88], [24, 96], [30, H], [0, H]], bankR = [[W, 88], [178, 92], [168, 100], [162, H], [W, H]];
  for (let y = 80; y < H; y++) for (let x = 0; x < W; x++) if (inPoly(x + 0.5, y + 0.5, bankL) || inPoly(x + 0.5, y + 0.5, bankR)) put(x, y, fbm(x / 3, y / 3, 2, 41) > 0.55 ? hex("#3a2a2a") : hex("#261e2e"), FORE);

  // a maple branch reaching in from the top left, drawn per frame so it can sway
  const branch = [];
  const twig = (x0, y0, x1, y1) => { for (let k = 0; k <= 1; k += 0.03) branch.push([lerp(x0, x1, k), lerp(y0, y1, k), "#2a1418", 1]); };
  twig(-2, 4, 30, 12); twig(14, 8, 26, 20); twig(30, 12, 46, 9); twig(24, 11, 38, 22);
  const clumps = [[8, 9, 7, 4], [26, 18, 8, 5], [40, 10, 8, 4], [36, 22, 6, 4], [18, 3, 8, 3], [48, 6, 5, 3]];
  clumps.forEach(([cx, cy, rx, ry], k) => {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const n = fbm(x / 2.2, y / 2.2, 2, 50 + k), d = Math.hypot((x - cx) / rx, (y - cy) / ry) + (n - 0.5) * 0.9;
      if (d < 1 && n > 0.36) branch.push([x, y, n > 0.62 ? "#d84a24" : n > 0.5 ? "#b8341e" : "#8a2418", 0]);
    }
  });

  const F = makeFrame(rgb, layer, PAL);
  const { add } = F;
  const leaves = Array.from({ length: 46 }, (_, i) => ({ x: ((i * 97) % 211) - 10, ph: ((i * 37) % 101) / 101, v: 0.035 + ((i * 13) % 7) * 0.006, a: 3 + (i % 5), f: 0.7 + (i % 4) * 0.25, c: REDS[i % 5] }));
  const ripples = Array.from({ length: 18 }, (_, i) => ({ u: ((i * 59) % 83) / 83, ph: ((i * 31) % 47) / 47 }));

  return (t) => {
    F.begin();
    // sun sinking behind the far hills
    for (let y = SUN[1] - SUNR; y <= SUN[1] + SUNR; y++) for (let x = SUN[0] - SUNR; x <= SUN[0] + SUNR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SUNR) add(x, y, d < SUNR - 1.5 ? hex("#fffaea") : hex("#fff0c8"), 1, SKY);
    }
    // ripple lines on the pond
    for (const r of ripples) {
      const p = (r.ph + t * 0.04) % 1, y = Math.round(WL + 2 + (H - WL - 3) * p), len = 4 + 14 * p, x0 = r.u * (W + 20) - 10;
      for (let x = Math.round(x0 - len / 2); x < x0 + len / 2; x++) { add(x, y, hex("#e0b090"), 0.5, POND); add(x, y + 1, hex("#261e2e"), 0.4, POND); }
    }
    // lantern windows in the pagoda and paper lanterns on the bridge, a soft flicker
    windows.forEach(([x, y, w], i) => {
      const f = 0.8 + 0.2 * Math.sin(t * 4.1 + i * 1.9) * Math.sin(t * 1.3 + i);
      for (let xx = x - w + 2; xx <= x + w; xx++) add(xx, y, mix(hex("#f0a838"), hex("#ffd070"), f), 0.95);
    });
    lanterns.forEach(([x, y], i) => {
      const f = 0.82 + 0.18 * Math.sin(t * 3.7 + i * 2.3);
      add(x, y - 1, hex("#2a1418"), 1);
      for (let yy = y; yy < y + 3; yy++) for (let xx = x - 1; xx <= x + 1; xx++) add(xx, yy, mix(hex("#f0a838"), hex("#ffd070"), f), 1);
      for (let yy = WL + (WL - y) - 2; yy < WL + (WL - y) + 1; yy++) add(x, yy, hex("#f0a838"), 0.5, POND);
    });
    // the branch sways, more at its tips
    const sw = Math.sin(t * 0.9) * 1.4 + Math.sin(t * 2.3) * 0.4;
    for (const [x, y, c] of branch) { const k = clamp(x / 50); add(x + sw * k, y + sw * k * 0.4, hex(c), 1); }
    // maple leaves falling, fluttering side to side
    for (const l of leaves) {
      const p = (l.ph + t * l.v) % 1, y = -4 + p * (H + 8), x = l.x + Math.sin(t * l.f + l.ph * 9) * l.a + p * 16;
      const flip = Math.sin(t * l.f * 2.4 + l.ph * 7);
      add(x, y, hex(l.c), 1);
      if (flip > 0.2) add(x + 1, y, hex(l.c), 1); else if (flip < -0.2) add(x, y + 1, hex(l.c), 1);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"autumn-road-cyclist":()=>{
/* autumn-road-cyclist: a lone cyclist riding a forest road through autumn trees, hand-built.
 * A static scene (hazy low sun, far and near tree rows, still light rays, leaf
 * litter, the road and two big foreground trunks) is painted once; each frame
 * adds the cyclist pedalling across and leaves falling and drifting. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ANCHORS = [
  ["#f8c880", "#fde0a0", "#fff2cc", "#fffae8", 5],
  ["#d89464", "#b06a4c", "#7e4234", 4],
  ["#b86a50", "#a05a48", "#8a4c40", 3],
  ["#c8401e", "#e2622a", "#f08834", "#f6ac40", "#fcd060", 9],
  ["#5a3020", "#3e2018", "#2a1410", "#1a0c08", 4],
  ["#7a3e20", "#a4562a", "#c87434", 4],
  ["#7e6656", "#a48468", "#d0b088", "#ecd0a4", 5],
  ["#120806", "#8a1e18", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "autumn-road-cyclist", name: "Autumn Road Cyclist", category: "landscapes",
  note: "A lone cyclist pedals along a forest road under orange and red autumn trees while leaves drift down through the low sunlight.",
  tags: ["autumn", "fall", "cyclist", "bicycle", "forest", "leaves", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";
const BG = 1, FAR = 2, MID = 3, GROUND = 4, ROAD = 5, FORE = 6;

const C = Object.fromEntries(Object.entries({
  sun: "#fffae8", sun2: "#fff2cc", l1: "#fde0a0", l2: "#f8c880", haze: "#d89464", haze2: "#b06a4c", haze3: "#7e4234",
  far: "#b86a50", far2: "#a05a48", far3: "#8a4c40", f1: "#c8401e", f2: "#e2622a", f3: "#f08834", f4: "#f6ac40", f5: "#fcd060",
  tr: "#5a3020", tr2: "#3e2018", tr3: "#2a1410", tr4: "#1a0c08", g1: "#7a3e20", g2: "#a4562a", g3: "#c87434",
  rd: "#7e6656", rd2: "#a48468", rd3: "#d0b088", rd4: "#ecd0a4", ink: "#120806", scarf: "#8a1e18",
}).map(([k, v]) => [k, hex(v)]));

const ROAD0 = 84, ROAD1 = 95;

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H);
  const put = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };
  const SUN = [124, 64];
  // still light rays fanning out from the low sun through the trunks
  const ray = (x, y) => {
    const a = Math.atan2(y - SUN[1], x - SUN[0]);
    const band = Math.max(0, Math.sin(a * 11 + 1.3)) ** 2;
    return band * clamp(1 - Math.hypot(x - SUN[0], y - SUN[1]) / 120);
  };
  // 1. golden backlight, brightest low behind the trees
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.4);
    let c = d < 5 ? C.sun : d < 12 ? mix(C.sun2, C.l1, (d - 5) / 7) : d < 40 ? mix(C.l1, C.l2, (d - 12) / 28) : mix(C.l2, C.haze2, clamp((d - 40) / 70));
    c = mix(c, C.l1, ray(x, y) * 0.3);
    put(x, y, c, BG);
  }
  // 2. far tree row: hazy trunks
  const R = rng(17);
  for (let k = 0; k < 18; k++) {
    const x0 = Math.floor(R() * W), w = 1 + Math.floor(R() * 2);
    if (Math.abs(x0 - SUN[0]) < 6) continue;
    for (let y = 20; y < 78; y++) for (let x = x0; x < x0 + w; x++) put(x, y, mix(C.haze, C.haze2, 0.5), FAR);
  }
  // 3. near trunks, dark and straight, flaring at the roots
  const trunks = [[22, 5], [48, 3], [70, 4], [100, 3], [146, 4], [170, 5]];
  for (const [tx, tw] of trunks) for (let y = 0; y < ROAD0; y++) {
    const ww = tw + (y > 74 ? (y - 74) * 0.5 : 0);
    for (let x = Math.floor(tx - ww / 2); x <= tx + ww / 2; x++) put(x, y, x > tx + tw * 0.2 ? C.tr2 : C.tr3, MID);
  }
  // 4. the canopy: big flat masses of red, orange and gold hanging over the top
  for (let y = 0; y < 50; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 14, y / 9, 4, 7);
    const edge = 0.3 + (y / 50) * 0.4 + clamp(1 - Math.abs(x - SUN[0]) / 40) * (y / 50) * 0.12;
    if (n < edge) continue;
    const v = (n - edge) * 5 + (noise2(x / 18, y / 12, 3) - 0.5) * 0.8;
    const c = v > 1.1 ? C.f2 : v > 0.6 ? C.f3 : v > 0.25 ? C.f4 : C.f5;
    put(x, y, (x * 7 + y * 3) % 23 === 0 ? C.f5 : c, MID);
  }
  // 5. ground: leaf bank above the road, the pale sunlit road, leaf bank below
  for (let y = 74; y < H; y++) for (let x = 0; x < W; x++) {
    const n = noise2(x / 3, y / 2, 13), lit = ray(x, y);
    if (y >= ROAD0 && y <= ROAD1) {
      let c = y === ROAD0 ? C.rd2 : y === ROAD1 ? C.rd : mix(C.rd3, C.rd4, clamp(0.4 + lit * 1.5 - (y - ROAD0) / 30));
      if (n > 0.88) c = C.f3;
      put(x, y, c, ROAD);
    } else {
      const top = 77 + 2 * noise2(x / 6, 0, 4);
      if (y < top) continue;
      const below = y > ROAD1;
      put(x, y, below ? (n > 0.55 ? C.f3 : n > 0.3 ? C.f2 : C.g3) : (n > 0.5 ? C.f4 : C.g3), GROUND);
    }
  }
  // foreground leaf bank across the bottom
  for (let x = 0; x < W; x++) {
    const top = 102 + 3 * fbm(x / 7, 2, 3, 19);
    for (let y = Math.floor(top); y < H; y++) { const n = noise2(x / 2, y / 2, 23); put(x, y, n > 0.55 ? C.f2 : n > 0.3 ? C.f1 : C.g2, FORE); }
  }
  const out = new Float32Array(W * H * 3), adj = new Int8Array(W * H), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };
  const LR = rng(5);
  const leaves = Array.from({ length: 46 }, () => ({ x: LR() * W, sp: 4 + LR() * 6, ph: LR() * 100, sw: 3 + LR() * 6, col: [C.f1, C.f2, C.f3, C.f4, C.f5][Math.floor(LR() * 5)], big: LR() > 0.7 }));

  return (t) => {
    out.set(rgb); adj.fill(0);
    const add = (x, y, c, a, lv) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
      if (lv) adj[i] = lv;
    };
    const behind = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x] === FORE; };
    const seg = (x0, y0, x1, y1, c, th = 0) => {
      const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5) + 1;
      for (let i = 0; i <= n; i++) {
        const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n);
        if (!behind(x, y)) add(x, y, c, 1, -1);
        if (th && !behind(x + 1, y)) add(x + 1, y, c, 1, -1);
      }
    };
    // the cyclist, side view, riding left to right every 16 s
    const P = 16, u = (t % P) / P, cx = lerp(-30, W + 30, u), gy = ROAD1 - 3;
    const r = 5.2, rearX = cx - 9, frontX = cx + 9, wy = gy - r;
    for (const wx of [rearX, frontX]) {
      for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; const x = wx + Math.cos(a) * r, y = wy + Math.sin(a) * r; if (!behind(x, y)) add(x, y, C.ink, 1, -1); }
      const spin = -t * 9 + wx * 0;
      for (let k = 0; k < 3; k++) { const a = spin + (k * Math.PI) / 3; seg(wx - Math.cos(a) * r, wy - Math.sin(a) * r, wx + Math.cos(a) * r, wy + Math.sin(a) * r, C.ink); }
    }
    const crank = [cx - 1, wy], seat = [cx - 4, wy - 9], bar = [cx + 6, wy - 10];
    seg(rearX, wy, crank[0], crank[1], C.ink); seg(rearX, wy, seat[0], seat[1], C.ink); seg(seat[0], seat[1], crank[0], crank[1], C.ink, 1);
    seg(seat[0], seat[1] + 1, bar[0] - 1, bar[1] + 2, C.ink); seg(crank[0], crank[1], bar[0] - 1, bar[1] + 2, C.ink, 1); seg(bar[0], bar[1], frontX, wy, C.ink, 1);
    seg(bar[0], bar[1], bar[0] + 2, bar[1] - 1, C.ink);
    // rider: hips at the saddle, back leaning forward, head, arm to the bars, legs on the pedals
    const hip = [seat[0], seat[1] - 2], sh = [cx + 2, wy - 18], head = [cx + 4, wy - 21];
    seg(hip[0], hip[1], sh[0], sh[1], C.ink, 1); seg(hip[0] - 1, hip[1], sh[0] - 1, sh[1], C.ink);
    for (let yy = -2; yy <= 1; yy++) for (let xx = -1; xx <= 2; xx++) if (xx * xx + yy * yy < 4 && !behind(head[0] + xx, head[1] + yy)) add(head[0] + xx, head[1] + yy, C.ink, 1, -1);
    seg(sh[0] - 1, sh[1] + 1, cx - 3, sh[1] + 3, C.scarf); seg(sh[0] - 1, sh[1] + 2, cx - 4 - Math.sin(t * 5), sh[1] + 4, C.scarf);
    seg(sh[0], sh[1] + 1, bar[0] + 1, bar[1] - 1, C.ink);
    const ca = t * 5.5;
    for (const s of [0, Math.PI]) {
      const pd = [crank[0] + Math.cos(ca + s) * 3, crank[1] + Math.sin(ca + s) * 3];
      const mid = [lerp(hip[0], pd[0], 0.5) + 3, lerp(hip[1], pd[1], 0.5) - 1];
      seg(hip[0], hip[1], mid[0], mid[1], C.ink, 1); seg(mid[0], mid[1], pd[0], pd[1], C.ink);
      seg(pd[0] - 1, pd[1], pd[0] + 1, pd[1], C.ink);
    }
    // a short shadow on the road under the bike
    for (let x = Math.floor(rearX - 4); x < frontX + 6; x++) if (!behind(x, gy + 1)) add(x, gy + 1, C.rd, 0.7);
    // falling leaves, swaying and tumbling as they drop
    for (const L of leaves) {
      const fall = (t * L.sp + L.ph * 7) % (H + 10) - 5;
      const x = (((L.x + Math.sin(t * 0.9 + L.ph) * L.sw - t * 2.5) % W) + W) % W, y = fall;
      const flip = Math.sin(t * 3 + L.ph) > 0;
      add(x, y, L.col, 1, 1);
      if (L.big) { add(x + (flip ? 1 : 0), y + (flip ? 0 : 1), L.col, 1, 1); add(x + 1, y + 1, L.col, 0.8); }
      else add(x + (flip ? 1 : 0), y + (flip ? 0 : 1), L.col, 0.8);
    }

    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12) + adj[y * W + x], 2, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"balloon-valley-sunrise":()=>{
/* balloon-valley-sunrise: hot air balloons over layered valleys at sunrise, hand-built.
 * A static scene (sunrise sky, four hill ranges from hazy far to dark near, tree
 * texture) is painted once; each frame adds the sun, mist drifting in the valleys and
 * balloons drifting and bobbing at different depths, one rising from behind a hill. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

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
function buildPalette(anchors) {
  const pal = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); pal.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return pal;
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
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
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
  return { out, add, begin, finish };
}

const ANCHORS = [
  ["#5a80b8", "#7896c4", "#98a8cc", "#b8b2c8", "#d8b4b0", "#eebaa0", "#f6c896", 12],
  ["#fffaea", "#fff0c0", "#ffe090", 3],
  ["#b0b4d0", "#9ca4c4", "#8a94b8", 3],
  ["#98a4c0", "#8492b2", "#6e7ea0", "#5a6c8e", 4],
  ["#7a9a90", "#64847c", "#4e6e68", "#3a5854", "#2a4642", 5],
  ["#3e5a50", "#22342e", "#4e6c5c", "#5e7c66", 4],
  ["#f6e6e0", "#e8dce4", 2],
  ["#ff8a70", "#e0503c", "#a83030", 3],
  ["#ffe080", "#f0b830", "#b88020", 3],
  ["#70d0c8", "#30a0a0", "#1e6a70", 3],
  ["#fff6e8", "#d8ccc0", 2],
  ["#c890e0", "#8a58b0", "#5a3a80", 3],
  ["#3a2418", 1],
];
const PAL = buildPalette(ANCHORS);

const meta = {
  slug: "balloon-valley-sunrise", name: "Balloon Valley Sunrise", category: "landscapes",
  note: "Hot air balloons drift and rise over layered valleys at sunrise while mist rolls through the low ground.",
  tags: ["balloons", "sunrise", "valley", "mist", "hills", "travel", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, FAR = 1, MID = 2, NEAR = 3, FORE = 4;
const COLS = {
  red: ["#ff8a70", "#e0503c", "#a83030"], yel: ["#ffe080", "#f0b830", "#b88020"], teal: ["#70d0c8", "#30a0a0", "#1e6a70"],
  white: ["#fff6e8", "#d8ccc0", "#a89c98"], purp: ["#c890e0", "#8a58b0", "#5a3a80"],
};

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  const SUN = [44, 38], SUNR = 8;
  // 1. sky: soft blue overhead to warm gold at the horizon, glow on the sun side
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#5a80b8"], [0.22, "#7896c4"], [0.42, "#98a8cc"], [0.6, "#b8b2c8"], [0.76, "#d8b4b0"], [0.9, "#eebaa0"], [1, "#f6c896"]], y / 54);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    c = mix(c, hex("#ffd890"), clamp(1 - d / 44) * 0.3);
    put(x, y, c, SKY);
  }
  // 2. ranges far to near, each darker and less hazy, lit from the left
  const ranges = [
    { L: FAR, base: 50, amp: 6, f: 26, s: 3, cols: ["#b0b4d0", "#9ca4c4", "#8a94b8"] },
    { L: MID, base: 60, amp: 6, f: 20, s: 7, cols: ["#98a4c0", "#8492b2", "#6e7ea0"] },
    { L: NEAR, base: 72, amp: 7, f: 16, s: 11, cols: ["#7a9a90", "#64847c", "#4e6e68"] },
  ];
  const crests = ranges.map((r) => Float32Array.from({ length: W }, (_, x) => r.base - r.amp * (fbm(x / r.f, r.s, 4, r.s) * 1.8 - 0.4) - 2 * Math.sin(x / (r.f * 1.7) + r.s)));
  ranges.forEach((r, k) => {
    for (let x = 0; x < W; x++) {
      const slope = crests[k][Math.min(W - 1, x + 1)] - crests[k][Math.max(0, x - 1)]; // >0: faces the sun on the left
      for (let y = Math.max(0, Math.floor(crests[k][x])); y < H; y++) {
        const d = (y - crests[k][x]) / 14, lit = clamp(0.5 + slope * 0.5);
        let c = mix(hex(r.cols[1]), hex(r.cols[0]), lit * (1 - clamp(d)));
        c = mix(c, hex(r.cols[2]), clamp(d) * 0.7);
        if (k === 2 && fbm(x / 2.5, y / 2.5, 2, 5) > 0.62) c = mix(c, hex("#2a4642"), 0.7); // tree texture
        put(x, y, c, r.L);
      }
    }
  });
  // 3. the dark foreground ridge with rounded trees
  const fore = (x) => 98 - 10 * clamp(1 - x / 60) + 4 * Math.sin(x / 21 + 1) + 2 * fbm(x / 7, 3, 3, 17) - clamp((x - 150) / 42) * 12;
  for (let x = 0; x < W; x++) for (let y = Math.floor(fore(x)); y < H; y++) put(x, y, fbm(x / 3, y / 3, 3, 29) > 0.55 ? hex("#4e6c5c") : hex("#3e5a50"), FORE);
  const trees = [[6, 6], [14, 8], [24, 5], [33, 7], [160, 6], [170, 9], [181, 7], [189, 6], [118, 4], [126, 5]];
  for (const [tx, r] of trees) {
    const by = fore(tx);
    for (let y = Math.floor(by - r * 2.2); y < by + 2; y++) for (let x = tx - r; x <= tx + r; x++) {
      const d = Math.hypot((x - tx) / r, (y - (by - r * 1.2)) / (r * 1.1));
      if (d < 1 + (noise2(x / 1.5, y / 1.5, 3) - 0.5) * 0.4) put(x, y, x < tx - r * 0.3 && y < by - r * 1.4 ? hex("#5e7c66") : hex("#22342e"), FORE);
    }
  }

  const F = makeFrame(rgb, layer, PAL);
  const { add } = F;
  // balloons: x, y, radius, depth (layer it floats in front of), colours, drift speed
  const balloons = [
    { x: 178, y: 20, r: 2.6, d: 1, c: ["teal", "white"], v: 0.35 },
    { x: 22, y: 34, r: 3.2, d: 1, c: ["purp", "yel"], v: 0.3 },
    { x: 96, y: 44, r: 4, d: 1, c: ["red", "white"], v: 0.4 },
    { x: 150, y: 50, r: 5, d: 2, c: ["yel", "red"], v: 0.5 },
    { x: 66, y: 28, r: 7, d: 2, c: ["teal", "white"], v: 0.55 },
    { x: 132, y: 30, r: 11, d: 3, c: ["red", "yel"], v: 0.7 },
    { rise: true, x: 104, r: 6, d: 2, c: ["purp", "white"], v: 0.2 },
  ];
  const sky = (x, y) => { const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  const drawBalloon = (cx, cy, r, b) => {
    const haze = (3 - b.d) * 0.16, up = b.d, rr = r * 1.35;
    for (let y = Math.floor(cy - r - 1); y <= cy + rr + 1; y++) {
      const dy = y - cy;
      const hw = dy <= 0 ? Math.sqrt(Math.max(0, r * r - dy * dy)) : r * (1 - Math.pow(dy / rr, 1.6) * 0.72);
      if (dy > rr || hw <= 0) continue;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = clamp((x - cx) / (hw + 0.5), -1, 1);
        const cov = clamp(hw + 0.5 - Math.abs(x - cx));
        if (cov <= 0) continue;
        const gore = Math.floor((Math.asin(u) / Math.PI + 0.5) * 6);
        const set = COLS[b.c[gore % 2]];
        const light = clamp(0.62 - u * 0.5 - (dy / r) * 0.25);
        let col = light > 0.55 ? mix(hex(set[1]), hex(set[0]), (light - 0.55) / 0.45) : mix(hex(set[2]), hex(set[1]), light / 0.55);
        if (x >= 0 && x < W && y >= 0 && y < H) col = mix(col, sky(x, y), haze);
        add(x, y, col, cov, up);
      }
    }
    // ropes and basket
    const by = cy + rr + Math.max(1, r * 0.35), bw = Math.max(1, r * 0.22);
    if (r > 3) for (let k = 0; k <= 1; k += 0.25) { add(lerp(cx - 0.28 * r, cx - bw, k), lerp(cy + rr, by, k), hex("#3a2418"), 0.8, up); add(lerp(cx + 0.28 * r, cx + bw, k), lerp(cy + rr, by, k), hex("#3a2418"), 0.8, up); }
    for (let y = Math.round(by); y <= by + Math.max(1, r * 0.25); y++) for (let x = Math.round(cx - bw); x <= Math.round(cx + bw); x++) add(x, y, hex("#3a2418"), 1, up);
  };

  return (t) => {
    F.begin();
    // the sun clearing the far range
    for (let y = SUN[1] - SUNR; y <= SUN[1] + SUNR; y++) for (let x = SUN[0] - SUNR; x <= SUN[0] + SUNR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SUNR) add(x, y, d < SUNR - 1.5 ? hex("#fffaea") : hex("#fff0c0"), 1, SKY);
    }
    // mist pooled in each valley, drifting slowly
    for (let k = 0; k < 3; k++) {
      const top = [48, 58, 70][k], bot = [60, 72, 90][k];
      for (let y = top; y < bot; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (layer[i] !== k + 1) continue;
        const depthIn = y - crests[k][x];
        if (depthIn < 2) continue;
        const n = fbm(x / 24 + t * (0.03 + k * 0.012), y / 4 + k * 5, 3, k * 7);
        const a = clamp((n - 0.32) * 2.4) * clamp(depthIn / 8) * (0.7 + k * 0.08);
        if (a > 0.03) add(x, y, k === 0 ? hex("#f6e6e0") : hex("#e8dce4"), a);
      }
    }
    // balloons: slow drift to the right, gentle bob, one rising out of the valley
    for (const b of balloons) {
      let cx, cy;
      if (b.rise) { const p = (t * 0.022 + 0.35) % 1; cx = b.x + p * 30; cy = lerp(92, -14, p); }
      else { cx = ((b.x + t * b.v + 20) % (W + 40)) - 20; cy = b.y + Math.sin(t * 0.35 + b.x) * 1.6; }
      drawBalloon(cx, cy, b.r, b);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"bamboo-grove-path":()=>{
/* bamboo-grove-path: a stone path through a towering bamboo grove, light falling green-gold through the stalks, a rickshaw running down it, hand-built.
 * Painted once: the green air of the grove, ranks of bamboo stalks from pale and far to thick and near
 * with their ringed joints, the woven fences along the path and the path running away into light.
 * Each frame runs a rickshaw down the path toward us, walks visitors the other way, sways the leafy
 * tops and drifts falling leaves through the light. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, snow, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const AIR = 1, STALK = 2, FENCE = 3, PATH = 4;
const VX = 96, VY = 58;

const base = new Canvas();
base.sky([[0, "#c8e0a8"], [0.55, "#e8f4d0"], [1, "#d4e4b8"]], AIR, 0, H);
base.glow(VX, VY - 4, 6, 30, "#fffcec", 0.7, AIR);
// the path: pale stone narrowing to the glow at the end of the grove
for (let y = VY; y < H; y++) { const w = (y - VY) * 0.9 + 2; base.rect(VX - w, y, VX + w, y + 1, (x) => mix(hex("#e8e0c8"), hex("#b8b098"), clamp(Math.abs(x - VX) / (w + 1) * 0.5 + (y - VY) / 80 + (Math.sin(y * 1.4) > 0.8 ? 0.1 : 0))), PATH); }
// stalks: far to near on both sides of the path, ringed joints, lit edge
const R = rng(31);
for (const [far, n, wmin, wmax] of [[0.85, 30, 1, 1], [0.6, 22, 1, 2], [0.3, 14, 2, 3], [0, 7, 4, 6]]) {
  const lit = mix(hex("#a8d070"), hex("#e0f0c8"), far), sh = mix(hex("#4a7a3a"), hex("#b8d498"), far);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, off = (0.2 + R() * 0.8) * (1 - far * 0.55), x = VX + side * (8 + off * 92) * (1.05 - far * 0.4), w = wmin + Math.round(R() * (wmax - wmin));
    const bot = lerp(H + 2, VY + 4, far) - R() * 4;
    for (let y = 0; y < bot; y++) for (let k = 0; k < w; k++) {
      const joint = (y + Math.floor(i * 7)) % Math.round(10 - far * 4) === 0;
      base.put(x + k, y, joint ? mix(sh, hex("#2a3a22"), 0.4) : mix(lit, sh, w > 1 ? k / (w - 1) : 0.3), STALK);
    }
  }
}
// low woven fences along both edges of the path
for (const side of [-1, 1]) for (let y = VY + 2; y < H; y++) { const x = VX + side * ((y - VY) * 0.9 + 4), h = 1 + (y - VY) * 0.12; for (let k = 0; k < h; k++) base.put(x + side * k * 0.2, y - k, (k + y) % 2 ? "#a8885a" : "#c8a878", FENCE); }

balance(base, 0.4);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#2a2420", "#e85a4a", "#3a3a3a", "#f2c84a", "#e8c8a0", "#c8d8a0"] });

const meta = {
  slug: "bamboo-grove-path",
  name: "Bamboo Grove Path",
  category: "landscapes",
  note: "A stone path runs through a towering bamboo grove toward the light, a rickshaw running down it and visitors strolling the other way as leaves drift through the green air.",
  tags: ["bamboo", "grove", "kyoto", "arashiyama", "path", "rickshaw", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the leafy tops moving in the breeze: dark sprays drifting side to side at the top of the frame
    for (let x = 0; x < W; x++) for (let y = 0; y < 14; y++) { const n = fbm(x / 5 + Math.sin(t * 0.5) * 0.6, y / 3, 2, 4); if (n > 0.55 - y * 0.02) f.add(x, y, "#4a7a3a", clamp((n - 0.5) * 3) * 0.8); }
    // the rickshaw running down the path toward us, growing as it comes (16 s)
    const p = (t % 16) / 16, y = lerp(VY + 4, H - 2, p * p), s = lerp(0.4, 2.2, p * p), x = VX + 6 * s, st = Math.floor(t * 6) % 2;
    f.rect(x - 3 * s, y - 7 * s, x + 3 * s, y - 3 * s, "#e85a4a"); f.rect(x - 3 * s, y - 9 * s, x + 3 * s, y - 7 * s, "#3a3a3a");
    for (let a = 0; a < 12; a++) f.put(x + Math.cos(a / 12 * Math.PI * 2) * 2.5 * s, y - 2.5 * s + Math.sin(a / 12 * Math.PI * 2) * 2.5 * s, "#2a2420");
    f.line(x - 3 * s, y - 4 * s, x - 9 * s, y - 4 * s, "#2a2420", 1);
    f.rect(x - 10 * s, y - 7 * s, x - 9 * s, y - 2 * s, "#3a3a3a"); f.rect(x - 10 * s, y - 9 * s, x - 8.6 * s, y - 7 * s, "#e8c8a0");
    f.line(x - 10 * s, y - 2 * s, x - 10 * s - (st ? 1.5 : -1.5) * s, y, "#2a2420", 1);
    // visitors strolling up the path away from us
    for (let i = 0; i < 3; i++) { const q = ((t / 34) + i / 3) % 1, yy = Math.round(lerp(H - 2, VY + 6, q)), ss = lerp(1, 0.4, q); person(f, VX - 10 * ss - i * 4 * ss, yy, { body: ["#f2c84a", "#ffffff", "#3a3a3a"][i], head: "#e8c8a0", step: Math.floor(t * 3 + i) }); }
    snow(f, t, { n: 30, c: "#c8d8a0", speed: 3, sway: 3, seed: 5, a: 0.9 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"bamboo-raft-karsts":()=>{
/* bamboo-raft-karsts: a fisherman poling a bamboo raft down a misty river between cone-shaped karst peaks at dawn, cormorants aboard, hand-built.
 * Painted once: the dawn sky, four ranks of pointed karst peaks fading from green to lilac haze, the
 * near bank with feathery bamboo, and the still river mirroring the peaks. Each frame drifts the raft
 * with its lantern, poles it along, sends a cormorant diving and surfacing, rolls the mist along the
 * water and flies birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PEAK = 2, BANK = 3, RIVER = 4;
const WL = 70;

const base = new Canvas();
base.sky([[0, "#8aa0c8"], [0.55, "#e8c0c8"], [1, "#ffe0c0"]], SKY, 0, WL + 1);
base.glow(130, 46, 5, 28, "#fff4d8", 0.6, SKY);
// the peaks: tall rounded domes with steep sides, rank behind rank, hazier with distance
for (const [far, n, h, seed] of [[0.9, 9, 26, 1], [0.7, 8, 32, 2], [0.45, 6, 38, 3], [0.2, 4, 44, 4]]) {
  const lit = mix(hex("#9ac08a"), hex("#e8dce8"), far), sh = mix(hex("#5e8466"), hex("#d0c4d8"), far);
  for (let i = 0; i < n; i++) {
    const cx = ((i + 0.5) / n) * W + Math.sin(i * 7.3 + seed) * 12, w = 9 + (i * 13 + seed * 5) % 9, hh = h * (0.75 + ((i * 7 + seed) % 5) / 10);
    for (let x = Math.floor(cx - w); x <= cx + w; x++) {
      const u = (x - cx) / w, top = WL - hh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)), 0.6) * (1 + 0.08 * Math.sin(u * 3 + seed)) - fbm(x / 3, seed, 2, seed) * 2;
      for (let y = Math.floor(top); y < WL; y++) base.put(x, y, mix(lit, sh, clamp((u + 1) / 2 * 0.9 + noise2(x / 2, y / 3, seed) * 0.2)), PEAK);
    }
  }
}
// the near bank on the left, clumps of bamboo arching over it, leaves hanging in sprays
for (let x = 0; x < 64; x++) { const top = WL - 4 + x * 0.06; for (let y = Math.floor(top); y < WL + 3 - x * 0.04; y++) base.put(x, y, "#6a8a5a", BANK); }
for (const [bx, s0] of [[8, 1], [26, 1.15], [46, 0.9]]) for (let k = 0; k < 8; k++) {
  const a = (k - 3.5) * 0.16, h = (24 + ((k * 5 + bx) % 9)) * s0;
  for (let i = 0; i < h; i++) {
    const u = i / h, x = bx + a * i + (a * i * i) / (h * 1.2), y = WL - 3 - i + (Math.abs(a) * i * i) / (h * 0.9);
    base.put(x, y, mix(hex("#8ab070"), hex("#5a8a50"), u), BANK);
    if (u > 0.45 && i % 3 === 0) for (let l = 1; l < 4; l++) { base.put(x + l * Math.sign(a || 1), y + l * 0.6, "#a8cc80", BANK); base.put(x - l * Math.sign(a || 1) * 0.6, y + l * 0.8, "#7aa868", BANK); }
  }
}
// the river mirroring it all
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1), hex("#8a98a8"), clamp(0.4 + (y - WL) / 70)), RIVER);

balance(base, 0.4);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f4f0ec", "#2a2622", "#c8a060", "#ffd27a", "#e8c8a0", "#4a3a30"] });

const meta = {
  slug: "bamboo-raft-karsts",
  name: "Bamboo Raft Karsts",
  category: "landscapes",
  note: "A fisherman in a conical hat poles a bamboo raft down a misty river at dawn, his lantern lit and a cormorant diving, between rank on rank of cone-shaped karst peaks.",
  tags: ["guilin", "li-river", "karst", "bamboo-raft", "cormorant", "fisherman", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 56, y1: 76, c: "#f4f0ec", a: 0.6, speed: 0.04, scale: 24, cut: 0.4 });
    // the raft drifting downstream, the fisherman poling, the lantern at the bow (60 s across)
    const x = lerp(W + 20, -40, ((t + 24) % 60) / 60), y = 90, pole = Math.sin(t * 0.9);
    for (let k = 1; k < 22; k++) f.add(x + 16 + k * 1.3, y + 1 + (k % 2), "#f4f0ec", (1 - k / 22) * 0.45, RIVER);
    for (let r = 0; r < 3; r++) f.rect(x - 14, y - 1 + r, x + 16, y + r, r % 2 ? "#c8a060" : "#e8c890");
    f.rect(x + 2, y - 7, x + 4, y - 1, "#2a2622"); f.rect(x + 1, y - 9, x + 5, y - 8, "#e8c8a0"); f.rect(x + 2, y - 10, x + 4, y - 9, "#e8c8a0");
    f.line(x + 4, y - 6, x + 12 + pole * 4, y + 6, "#4a3a30", 1);
    f.rect(x - 13, y - 5, x - 12, y - 1, "#4a3a30"); f.glow(x - 12, y - 6, 1, 4, "#ffd27a", 0.6); f.put(x - 12, y - 6, "#ffd27a");
    // cormorants: one perched, one diving and surfacing (9 s)
    f.rect(x - 6, y - 4, x - 4, y - 1, "#2a2622"); f.put(x - 6, y - 5, "#2a2622");
    const d = (t % 9) / 9;
    if (d < 0.5) { f.rect(x + 8, y - 4, x + 10, y - 1, "#2a2622"); f.put(x + 10, y - 5, "#2a2622"); }
    else if (d > 0.75) { const cx = x + 22 + (d - 0.75) * 30; f.rect(cx, y + 6, cx + 3, y + 7, "#2a2622"); f.put(cx + 3, y + 5, "#2a2622"); for (let k = 0; k < 6; k++) f.add(cx - 2 + k, y + 8, "#f4f0ec", 0.5, RIVER); }
    else { const s = (d - 0.5) / 0.25; for (let k = 0; k < 8; k++) f.add(x + 14 + Math.cos(k) * s * 6, y + 4 + Math.sin(k) * s * 1.5, "#ffffff", (1 - s) * 0.7, RIVER); }
    birds(f, t, { n: 5, y: 18, period: 17, c: "#4a3a30", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"baobab-avenue-dusk":()=>{
/* baobab-avenue-dusk: an avenue of giant baobab trees along a red dirt road at dusk, an ox cart passing, hand-built.
 * Painted once: the glowing dusk sky, the flat land, the red dirt road and the huge bottle-shaped baobabs
 * standing either side with their stubby crowns, mirrored in a roadside pool. Each frame passes the ox
 * cart with its dust, walks a villager with a load on her head and flies bats out from the crowns. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, LAND = 2, TREE = 3, POOL = 4;
const HOR = 80;

const base = new Canvas();
base.sky([[0, "#3a3a7a"], [0.4, "#a86a8a"], [0.75, "#f88a5a"], [1, "#ffc070"]], SKY, 0, HOR + 1);
base.glow(96, 76, 7, 40, "#fff0b0", 0.7, SKY);
base.rect(0, HOR, W, H, (x, y) => mix(hex("#8a4a3a"), hex("#4a2a24"), clamp((y - HOR) / 28 + fbm(x / 5, y / 2, 2, 6) * 0.3)), LAND);
// the road running to the horizon
base.poly([[90, HOR], [102, HOR], [150, H], [40, H]], (x, y) => mix(hex("#e8805a"), hex("#a84a32"), (y - HOR) / 28), LAND);
// baobabs: bottle trunks, flat stubby crowns, silhouetted against the glow
const baobab = (x, s) => {
  const top = HOR - 46 * s, w0 = 5 * s;
  for (let y = Math.floor(top); y <= HOR + 2; y++) {
    const u = (y - top) / (HOR - top), w = w0 * (0.75 + 0.5 * Math.pow(u, 1.5)) + (u > 0.95 ? 2 * s : 0);
    base.rect(x - w, y, x + w + 1, y + 1, (xx) => mix(hex("#3a2a2a"), hex("#1e1418"), clamp((xx - x + w) / (2 * w))), TREE);
  }
  for (let k = 0; k < 7; k++) { // the crown: short thick branches spreading flat
    const a = -Math.PI / 2 + (k - 3) * 0.32, len = (7 + (k % 3) * 2) * s;
    base.line(x, top, x + Math.cos(a) * len * 1.4, top + Math.sin(a) * len * 0.6, "#1e1418", Math.max(1, Math.round(1.6 * s)), TREE);
    base.ellipse(x + Math.cos(a) * len * 1.4, top + Math.sin(a) * len * 0.6 - 1, 2.6 * s, 1.4 * s, "#2a3a24", TREE);
  }
};
for (const [x, s] of [[20, 1.15], [56, 0.85], [78, 0.55], [114, 0.6], [138, 0.9], [176, 1.25], [88, 0.35], [104, 0.38]]) baobab(x, s);
// a pool beside the road mirroring the trees and the sky
const snap = new Canvas().copy(base);
base.ellipse(30, 100, 26, 5, (x, y) => mix(snap.get(x, 2 * 96 - y), hex("#4a3a5a"), 0.35), POOL);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#e8c8a0", "#f4e0c0", "#e84a3a", "#f2c84a", "#140e10"] });

const meta = {
  slug: "baobab-avenue-dusk",
  name: "Baobab Avenue Dusk",
  category: "landscapes",
  note: "Giant bottle-shaped baobabs line a red dirt road at dusk against the glowing sky as an ox cart rolls past in its dust and bats leave the crowns.",
  tags: ["baobab", "madagascar", "avenue", "dusk", "trees", "road", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the ox cart coming down the road toward us and growing (20 s)
    const p = (t % 20) / 20, s = lerp(0.3, 1.4, p), x = lerp(98, 112, p), y = lerp(HOR + 2, 100, p);
    for (let k = 1; k < 10; k++) f.add(x + Math.sin(k) * 3 * s, y - k * 1.2 * s, "#f4e0c0", (1 - k / 10) * 0.4 * s);
    f.rect(x - 3 * s, y - 6 * s, x + 4 * s, y - 2 * s, "#e8c8a0"); f.rect(x - 3 * s, y - 2 * s, x - 2 * s, y, "#140e10"); f.rect(x + 3 * s, y - 2 * s, x + 4 * s, y, "#140e10");
    f.rect(x - 4 * s, y - 13 * s, x + 5 * s, y - 6 * s, "#5a3a2a"); f.ellipse(x + 0.5, y - 5 * s, 3 * s, 3 * s, "#140e10");
    // a woman walking along the road edge with a basket on her head
    const wx = across(t, 3, 0.2), wy = 102;
    f.rect(wx, wy - 6, wx + 2, wy, "#e84a3a"); f.put(wx, wy - 7, "#140e10"); f.rect(wx - 1, wy - 9, wx + 3, wy - 8, "#f2c84a");
    // bats leaving the crowns
    for (let i = 0; i < 6; i++) {
      const bp = ((t * 0.15 + i / 6) % 1), bx = 176 + bp * 40 - i * 30 * bp, by = 22 - bp * 18 + Math.sin(t * 6 + i) * 2;
      f.put(bx, by, "#140e10"); f.put(bx - 1, by - (Math.sin(t * 14 + i) > 0 ? 1 : 0), "#140e10"); f.put(bx + 1, by - (Math.sin(t * 14 + i) > 0 ? 1 : 0), "#140e10");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"basalt-column-coast":()=>{
/* basalt-column-coast: thousands of hexagonal basalt columns stepping down into a stormy sea, waves breaking over them, hand-built.
 * Painted once: the brooding sky with a break of light, the headland cliffs, and the columns: hexagon tops
 * at many heights, stepping like stairs down to the water, their sides shaded. Each frame breaks waves
 * over the lowest columns, throws spray, walks a visitor up the stones and flies gulls. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, surf, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CLIFF = 2, SEA = 3, COL = 4;
const HOR = 50;

const base = new Canvas();
base.sky([[0, "#4a5268"], [0.6, "#8a90a8"], [1, "#e8dcc8"]], SKY, 0, HOR + 1);
base.glow(150, 36, 3, 30, "#fff4d8", 0.45, SKY);
// the headland on the left, dark cliffs with columns showing
for (let x = 0; x < 70; x++) for (let y = Math.floor(24 + x * 0.3 + fbm(x / 6, 2, 3, 4) * 4); y < 70; y++) base.put(x, y, mix(hex("#5a5a52"), hex("#2e2e2a"), clamp((x % 4 === 0 ? 0.3 : 0) + (y - 24) / 80)), CLIFF);
// the sea
base.rect(70, HOR, W, H, (x, y) => mix(hex("#7a8aa0"), hex("#3a4a5a"), clamp((y - HOR) / 40)), SEA);
// the columns: a hex grid in perspective, each column's top at its own height, stepping down to the sea
const TOPS = [];
for (let row = 0; row < 14; row++) for (let col = 0; col < 26; col++) {
  const hx = col * 7 + (row % 2) * 3.5, hy = 52 + row * 4;          // centre of the hex top on the ground plane
  const dist = Math.hypot((hx - 40) / 1.4, hy - 108);
  const height = clamp(1 - dist / 140) * 26 + Math.sin(col * 2.3 + row * 1.7) * 3;
  if (hx > 30 + row * 5 && hy < 60 + (hx - 30) * 0.1) continue; // the sea takes the far right
  TOPS.push([hx, hy - height, height, row]);
}
TOPS.sort((a, b) => a[1] + a[2] - (b[1] + b[2]));
for (const [cx, cy, height] of TOPS) {
  const r = 3.4;
  for (let y = Math.floor(cy); y < cy + height + 2; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) base.put(x, y, mix(hex("#4a4a4e"), hex("#26262a"), clamp((x - cx + r) / (2 * r) * 0.6 + (y - cy) / 40)), COL); // the sides
  for (let y = Math.floor(cy - 1.6); y <= cy + 1.6; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if (Math.abs(x - cx) / r + Math.abs(y - cy) / 3.2 > 1.25) continue;
    base.put(x, y, mix(hex("#a8a49c"), hex("#6a6862"), clamp(noise2(x / 2, y, 3) * 0.5)), COL);   // the hexagon top
  }
}

balance(base);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f4f8f8", "#e84a3a", "#1e1e22", "#f2c84a"] });

const meta = {
  slug: "basalt-column-coast",
  name: "Basalt Column Coast",
  category: "landscapes",
  note: "Thousands of hexagonal basalt columns step down like stairs into a stormy sea as waves break white over the lowest stones and a visitor climbs the steps.",
  tags: ["giants-causeway", "basalt", "columns", "coast", "ireland", "stormy-sea", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    surf(f, t, HOR + 4, 80, { foam: "#f4f8f8", n: 4, period: 5, only: SEA, wob: 3 });
    // spray thrown up where the waves hit the columns
    const ph = (t % 5) / 5;
    if (ph > 0.55 && ph < 0.95) { const s = (ph - 0.55) / 0.4; for (let k = 0; k < 30; k++) { const a = (k / 30) * Math.PI, r = s * 12; f.add(118 + Math.cos(a) * r * 1.6, 70 - Math.sin(a) * r, "#ffffff", (1 - s) * 0.8); } }
    // a visitor in a red coat picking their way up the columns
    const p = (t % 26) / 26, x = lerp(40, 92, p), y = Math.round(lerp(100, 70, p));
    person(f, x, y, { body: "#e84a3a", head: "#f2c84a", step: Math.floor(t * 3) });
    birds(f, t, { n: 4, y: 18, period: 13, c: "#ffffff", only: SKY, spread: 1.4 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"black-sand-falls":()=>{
/* black-sand-falls: a tall waterfall pouring off a green cliff onto a black sand plain under a pale northern sky, hand-built.
 * Painted once: the pale sky, the mossy cliff with its dark rock face and the notch the river pours
 * through, the black sand plain and the braided river crossing it. Each frame pours the water and its
 * spray, walks a hiker toward the falls and flies fulmars along the cliff. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, falls, mist, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CLIFF = 2, FALL = 3, SAND = 4, RIVER = 5;
const TOP = 20, FOOT = 78, FX = 104, FW = 10;

const base = new Canvas();
base.sky([[0, "#a8b8cc"], [0.7, "#d8e0e8"], [1, "#eef0f0"]], SKY, 0, TOP + 10);
// the cliff: a long green-topped wall of dark basalt, deeply grooved
for (let x = 0; x < W; x++) {
  const top = TOP + fbm(x / 12, 1, 3, 4) * 8 + (x < 20 ? (20 - x) * 0.6 : 0) + (x > 170 ? (x - 170) * 0.8 : 0);
  for (let y = Math.floor(top); y < FOOT; y++) {
    const d = y - top, groove = Math.sin(x * 0.9 + noise2(x / 6, y / 8, 3) * 3) > 0.4 ? 0.2 : 0;
    const moss = d < 5 + fbm(x / 4, y / 4, 2, 7) * 6;
    base.put(x, y, moss ? mix(hex("#a8c070"), hex("#5a7a42"), clamp(d / 8)) : mix(hex("#6a6a72"), hex("#2e2e36"), clamp(groove + d / 90 + noise2(x / 3, y / 3, 8) * 0.25)), CLIFF);
  }
}
// the notch where the river leaves the top, and the face behind the falls
base.rect(FX - FW, TOP - 2, FX + FW, FOOT, "#3a3a42", FALL);
// the black sand plain, the braided river running out toward us
base.rect(0, FOOT, W, H, (x, y) => mix(hex("#4a4a50"), hex("#1e1e24"), clamp((y - FOOT) / 30 + noise2(x / 4, y / 2, 5) * 0.25)), SAND);
for (let y = FOOT; y < H; y++) {
  const u = (y - FOOT) / (H - FOOT), cx = FX + Math.sin(u * 5) * 14 + u * 20, w = 6 + u * 18;
  for (let k = 0; k < 3; k++) { const bx = cx + (k - 1) * w * 0.6 + Math.sin(y * 0.3 + k) * 2; base.rect(bx - 2 - u * 2, y, bx + 2 + u * 2, y + 1, mix(hex("#c8d8e4"), hex("#8aa0b0"), u), RIVER); }
}

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#eef6ff", "#a9c8dc", "#e84a3a", "#ffd23a", "#1a1a20"] });

const meta = {
  slug: "black-sand-falls",
  name: "Black Sand Falls",
  category: "landscapes",
  note: "A tall waterfall pours off a mossy green cliff onto a black sand plain under a pale northern sky as a hiker in a red jacket walks toward the spray.",
  tags: ["iceland", "waterfall", "cliff", "black-sand", "north", "nature", "halftone", "spray"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    falls(f, t, FX - FW + 2, FX + FW - 2, TOP - 1, FOOT + 2, { c: "#ffffff", c2: "#a9c8dc", speed: 30, only: FALL });
    mist(f, t, { y0: FOOT - 18, y1: FOOT + 14, c: "#eef6ff", a: 0.8, speed: -0.08, scale: 12, cut: 0.35 });
    // a hiker walking in toward the falls
    const p = (t % 30) / 30, x = lerp(30, FX - 22, p), y = Math.round(lerp(104, 86, p));
    person(f, x, y, { body: "#e84a3a", head: "#ffd23a", step: Math.floor(t * 3) });
    // fulmars gliding along the cliff face
    for (let i = 0; i < 3; i++) {
      const x2 = ((t * (8 + i * 3) + i * 60) % (W + 30)) - 15, y2 = 36 + i * 8 + Math.sin(t + i) * 3;
      f.put(x2, y2, "#ffffff"); f.put(x2 - 1, y2 - 1, "#ffffff"); f.put(x2 + 1, y2 - 1, "#ffffff"); f.put(x2 - 2, y2, "#ffffff"); f.put(x2 + 2, y2, "#ffffff");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"camel-caravan-dusk":()=>{
/* camel-caravan-dusk: a camel caravan walking a dune crest at dusk, hand-built.
 * A static scene (dusk sky, two hazy far dune ranges, the crest dune, the rippled
 * foreground dune and its scrub) is painted once; each frame adds the low sun, thin
 * drifting cloud, the caravan walking the crest and the dust it kicks up. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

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
function buildPalette(anchors) {
  const pal = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); pal.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return pal;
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
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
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
  return { out, add, begin, finish };
}

const ANCHORS = [
  ["#5a3a80", "#7a3e84", "#a24a80", "#c8587a", "#e46e68", "#f48a5a", "#ffa858", "#ffc468", "#ffd88a", 14],
  ["#fff6d8", "#ffe6a8", "#ffd480", 3],
  ["#ffb878", "#f09a70", "#e88070", "#d07882", "#c06a7a", 6],
  ["#9a5674", "#7e4868", "#5e3660", "#3a2248", 5],
  ["#f0a060", "#c87058", 2],
  ["#f2a868", "#e08a56", "#c87050", "#a85a4c", "#86484a", "#643a48", 8],
  ["#140c1c", "#20142a", "#30203a", 3],
  ["#f6c090", "#e8a478", 2],
  ["#ffc8a0", "#d88890", 2],
];
const PAL = buildPalette(ANCHORS);

const meta = {
  slug: "camel-caravan-dusk", name: "Camel Caravan Dusk", category: "landscapes",
  note: "A caravan of camels walks a desert dune crest against a low dusk sun, kicking up trails of dust.",
  tags: ["desert", "camels", "dunes", "dusk", "sunset", "caravan", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, FAR = 1, MAIN = 2, FORE = 3;
// a camel facing left, without legs; legs are drawn per frame
const CAMEL = [
  ".###",
  "#####",
  "######",
  "##..##..........###",
  "....##........#######",
  ".....##......#########",
  "......##...############",
  ".......###############.##",
  "........###############..#",
  "........###############",
  ".........#############",
  "..........###########",
];

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  const SUN = [124, 61], SUNR = 11;
  const crest = (x) => 77 - 4 * Math.sin(x / 38 + 0.4) - 1.5 * Math.sin(x / 15 + 1);
  // 1. sky
  for (let y = 0; y < 80; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#5a3a80"], [0.18, "#7a3e84"], [0.36, "#a24a80"], [0.52, "#c8587a"], [0.66, "#e46e68"], [0.78, "#f48a5a"], [0.9, "#ffa858"], [1, "#ffc468"]], y / 68);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.5);
    c = mix(c, hex("#ffd88a"), clamp(1 - d / 52) * 0.55);
    put(x, y, c, SKY);
  }
  // 2. far dunes, two hazy ranges with soft crests
  const f1 = (x) => 66 + 2 * Math.sin(x / 23 + 2) + Math.sin(x / 9) * 0.6;
  const f2 = (x) => 70.5 + 2 * Math.sin(x / 29 + 5) + 0.8 * Math.sin(x / 11 + 1);
  for (let x = 0; x < W; x++) {
    for (let y = Math.floor(f1(x)); y < H; y++) put(x, y, mix(hex("#ffb878"), hex("#f09a70"), clamp((y - f1(x)) / 5)), FAR);
    for (let y = Math.floor(f2(x)); y < H; y++) {
      const side = Math.cos(x / 29 + 5) > 0 ? 0 : 0.5; // slope away from the sun is darker
      put(x, y, mix(mix(hex("#e88070"), hex("#d07882"), clamp((y - f2(x)) / 5)), hex("#c06a7a"), side), FAR);
    }
  }
  // 3. the crest dune the caravan walks: backlit, a bright rim on the crest
  for (let x = 0; x < W; x++) {
    const cy = crest(x);
    for (let y = Math.floor(cy); y < H; y++) {
      const k = (y - cy) / 18;
      let c = ramp([[0, "#9a5674"], [0.4, "#7e4868"], [1, "#5e3660"]], k);
      if (y - cy < 1) c = hex("#f0a060"); else if (y - cy < 2) c = hex("#c87058");
      put(x, y, c, MAIN);
    }
  }
  // 4. the foreground dune: a sharp crest from the lower left, rippled lit face
  const fg = (x) => 86 + x * 0.13 + 3 * Math.sin(x / 30) + (x > 120 ? (x - 120) * 0.05 : 0);
  for (let x = 0; x < W; x++) for (let y = Math.floor(fg(x)); y < H; y++) {
    const d = y - fg(x), rip = Math.sin((y - x * 0.32) * 0.95 + Math.sin(x / 9) * 1.2);
    let c = ramp([[0, "#f2a868"], [0.25, "#e08a56"], [0.6, "#c87050"], [1, "#a85a4c"]], d / 22 + (x / W) * 0.25);
    if (rip > 0.55) c = mix(c, hex("#86484a"), 0.55);
    if (d < 1) c = hex("#ffd480");
    put(x, y, c, FORE);
  }
  // dry scrub on the foreground dune
  const scrub = [[22, 0], [64, 1], [150, 2], [176, 3]];
  for (const [sx, k] of scrub) {
    const by = fg(sx) + 4 + k;
    for (let j = 0; j < 9; j++) {
      const a = -Math.PI / 2 + (j - 4) * 0.28, len = 4 + ((j * 7 + k) % 4);
      for (let l = 0; l < len; l++) put(sx + Math.cos(a) * l, by + Math.sin(a) * l, hex("#30203a"), FORE);
    }
  }

  const F = makeFrame(rgb, layer, PAL);
  const { add } = F;
  const INK = hex("#140c1c"), DUST = hex("#ffc8a0");
  const N = 6, R = W + 60, SPEED = 2.6;
  const pos = (t, i) => ((((-t * SPEED + (i * R) / N) % R) + R) % R) - 30; // left edge x of the camel
  const leaders = new Set([0, 3]);

  const drawCamel = (x0, t, i) => {
    const ph = t * 3.1 + i * 1.7, bob = Math.round(Math.max(0, Math.sin(ph * 2)) * 0.8);
    const feet = Math.round(crest(x0 + 15)), top = feet - 20 - bob;
    for (let r = 0; r < CAMEL.length; r++) for (let c = 0; c < CAMEL[r].length; c++) if (CAMEL[r][c] === "#") add(x0 + c, top + r, INK, 1, MAIN);
    // four legs, front pair and back pair in counter step
    const legs = [[10, 0], [12, Math.PI], [19, Math.PI * 0.5], [21, Math.PI * 1.5]];
    for (const [lx, o] of legs) {
      const sw = Math.sin(ph + o) * 3, lift = Math.max(0, Math.cos(ph + o)) * 1.5;
      const hx = x0 + lx, hy = top + 11, fx = hx + sw, fy = Math.round(crest(fx)) - lift;
      const kx = hx + sw * 0.4 + 0.6, ky = (hy + fy) / 2;
      for (let s = 0; s <= 1; s += 0.15) { add(lerp(hx, kx, s), lerp(hy, ky, s), INK, 1, MAIN); add(lerp(hx, kx, s) + 1, lerp(hy, ky, s), INK, 1, MAIN); add(lerp(kx, fx, s), lerp(ky, fy, s), INK, 1, MAIN); }
    }
    return [x0 + 1, top + 2];
  };
  const drawWalker = (x0, t, i, head) => {
    const ph = t * 4.4 + i, feet = Math.round(crest(x0 + 1)), top = feet - 14;
    add(x0, top, INK, 1, MAIN); add(x0 + 1, top, INK, 1, MAIN); add(x0, top + 1, INK, 1, MAIN); add(x0 + 1, top + 1, INK, 1, MAIN);
    add(x0 - 1, top + 1, INK, 1, MAIN); add(x0 + 2, top, INK, 1, MAIN); // head cloth
    for (let y = top + 2; y < top + 9; y++) { add(x0, y, INK, 1, MAIN); add(x0 + 1, y, INK, 1, MAIN); add(x0 + 2, y, INK, y > top + 3 ? 1 : 0, MAIN); }
    const s = Math.sin(ph) * 2;
    for (let j = 0; j < 6; j++) { add(x0 + (s * j) / 6, top + 9 + j, INK, 1, MAIN); add(x0 + 1 - (s * j) / 6, top + 9 + j, INK, 1, MAIN); }
    // lead rope back to the camel's head
    const hx = x0 + 2, hy = top + 4, [cx, cy] = head;
    for (let k = 0; k <= 1; k += 0.08) add(lerp(hx, cx, k), lerp(hy, cy, k) + Math.sin(k * Math.PI) * 2, INK, 0.8, MAIN);
  };

  return (t) => {
    F.begin();
    // the sun, half behind the far dunes
    for (let y = SUN[1] - SUNR; y <= SUN[1] + SUNR; y++) for (let x = SUN[0] - SUNR; x <= SUN[0] + SUNR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SUNR) add(x, y, d < SUNR - 2 ? hex("#fff6d8") : hex("#ffe6a8"), 1, SKY);
    }
    // thin cloud streaks drifting left
    const streaks = [[0.2, 0.3, 16, 0.5], [0.7, 0.22, 26, 0.35], [0.45, 0.18, 40, 0.6], [0.9, 0.25, 48, 0.45]];
    for (const [u, len, v, sp] of streaks) {
      const L = len * W, cx = ((((u * W - t * sp * 1.6) % (W + L)) + W + L) % (W + L)) - L / 2;
      for (let x = Math.max(0, Math.floor(cx - L / 2)); x < Math.min(W, cx + L / 2); x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.09 + v) * 1.2;
        add(x, Math.round(v + wob), v > 36 ? hex("#ffc8a0") : hex("#d88890"), clamp(along * 2) * 0.7, SKY);
        if (along > 0.4) add(x, Math.round(v + wob + 1), hex("#d88890"), (along - 0.4) * 0.8, SKY);
      }
    }
    // dust kicked up behind each camel, hanging low on the dune face and drifting off
    for (let i = 0; i < N; i++) for (let j = 0; j < 14; j++) {
      const a = (t * 0.45 + j / 14 + i * 0.13) % 1, te = t - a * 2.2, x0 = pos(te, i);
      if (x0 < -50 || x0 > W + 10) continue;
      const px = x0 + 12 + (j % 2) * 9 + a * 22, py = crest(px) + 4 - a * 3 + (j % 3) - 1;
      const al = (1 - a) * 0.7, rx = 2 + a * 4, ry = 1 + a * 1.5;
      for (let yy = Math.floor(py - ry); yy <= py + ry; yy++) for (let xx = Math.floor(px - rx); xx <= px + rx; xx++) {
        const d = Math.hypot((xx - px) / rx, (yy - py) / ry);
        if (d < 1) add(xx, yy, DUST, al * (1 - d * d), MAIN);
      }
    }
    // the caravan, walking left along the crest
    for (let i = 0; i < N; i++) {
      const x0 = pos(t, i);
      if (x0 < -30 || x0 > W + 12) continue;
      const head = drawCamel(Math.round(x0), t, i);
      if (leaders.has(i)) drawWalker(Math.round(x0 - 10), t, i, head);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"campfire-under-stars":()=>{
/* campfire-under-stars: a crackling campfire throwing sparks up toward the milky way, a tent beside it. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#02030a", "#070b1e", "#101a36", "#1c2a4e"], 6));
const MW = add(gradient(["#1a1a40", "#3a2e6a", "#6a5a9a", "#a898c8", "#e8e0f8"], 6));
const STAR = add(["#6a78a0", "#c8d4ff", "#ffffff", "#ffe8c0"]);
const TREE = add(["#020306", "#060a10"]);
const FIRE = add(gradient(["#5a0a04", "#b02a08", "#ec5a10", "#ff9a2a", "#ffd25a", "#fff6c0"], 10));
const LOG = add(["#2a1608", "#5a3418", "#8a5428"]);
const GROUND = add(gradient(["#06060a", "#1a120e", "#3a2414", "#6a3e1c", "#a0602a"], 8));
const TENT = add(gradient(["#0c0c14", "#2a1e1a", "#6a3a22", "#b0602e"], 5));

const meta = {
  slug: "campfire-under-stars",
  name: "Campfire Under Stars",
  category: "landscapes",
  note: "A crackling campfire sends sparks up toward the milky way while a tent glows in its light.",
  tags: ["night", "camping", "fire", "stars", "cozy", "wallpaper"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(17);
  const hz = 24, fx = 58, fy = 30;
  const stars = Array.from({ length: 140 }, () => [Math.floor(r() * cols), Math.floor(r() * hz), r(), r() * 6.28]);
  const trees = Array.from({ length: cols }, (_, x) => {
    const pine = Math.abs(((x * 0.37) % 1) - 0.5) * 2;
    return hz - 1 - Math.round((1 - pine) * (3 + fbm(x * 0.1, 0, 2, 5) * 6));
  });
  const sparks = Array.from({ length: 36 }, () => [r() * 6.28, 1 + r() * 2, r() * 3, r()]);
  return (t) => {
    g.clear();
    const flick = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3);
    // night sky with the milky way across it
    for (let y = 0; y < hz; y++) for (let x = 0; x < cols; x++) {
      const bandD = (y - (x * 0.32 - 4)) / 6;
      const n = fbm(x * 0.08 + t * 0.01, y * 0.2, 4, 3);
      const dust = Math.exp(-bandD * bandD) * (0.4 + n);
      const dark = fbm(x * 0.15, y * 0.4, 3, 9) > 0.62 && Math.abs(bandD) < 0.6;
      if (dust > 0.4 && !dark) g.set(x, y, dust > 1 ? "▓" : dust > 0.7 ? "▒" : "░", KEYS[MW + clamp(Math.floor((dust - 0.3) * 5), 0, 5)]);
      else g.set(x, y, n > 0.6 ? "░" : " ", KEYS[SKY + clamp(Math.floor(y / hz * 4 + n), 0, 5)]);
      if (g.get(x, y) === " ") g.set(x, y, "░", KEYS[SKY]);
    }
    for (const [sx, sy, b, ph] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + ph);
      const v = b * 0.6 + tw * 0.4;
      if (v > 0.35) g.set(sx, sy, v > 0.85 ? "*" : v > 0.6 ? "•" : "·", KEYS[STAR + (v > 0.85 ? 2 : v > 0.6 ? 1 : 0) + (b > 0.97 ? 1 : 0)]);
    }
    // treeline silhouette
    for (let x = 0; x < cols; x++) for (let y = trees[x]; y < hz + 1; y++) g.set(x, y, "█", KEYS[TREE + (y > hz - 2 ? 1 : 0)]);
    // ground lit by the fire
    for (let y = hz; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - fx) / 2.2, (y - fy) * 1.1);
      const n = fbm(x * 0.2, y * 0.6, 2, 4);
      const v = clamp(Math.exp(-d / 14) * flick * 1.15 + (n - 0.5) * 0.25 + (y - hz) * 0.01);
      g.set(x, y, v > 0.6 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[GROUND + clamp(Math.floor(v * 8), 0, 7)]);
    }
    // tent on the left, its fire-facing side glowing
    const tx = 24, tb = 32, th = 13;
    for (let y = tb - th; y <= tb; y++) {
      const hw = (y - (tb - th)) * 1.5;
      for (let x = Math.round(tx - hw); x <= Math.round(tx + hw); x++) {
        const side = (x - tx) / Math.max(1, hw);
        const v = clamp(0.25 + side * 0.4 * flick + (y - (tb - th)) * 0.02);
        const door = Math.abs(x - tx) < (y - (tb - th)) * 0.45 && y > tb - 7;
        g.set(x, y, door ? "▒" : side > 0.9 ? "\\" : side < -0.9 ? "/" : "█", KEYS[door ? TENT : TENT + clamp(Math.floor(v * 5), 0, 4)]);
      }
    }
    g.set(tx, tb - th - 1, "│", KEYS[TENT + 1]);
    g.line(tx + 18, tb + 1, tx + 1, tb - th, "·", KEYS[TENT + 2]);
    // logs and stones
    g.text(fx - 6, fy + 1, "▄██▀▀▄▄  ▄▄▀▀██▄", KEYS[LOG + 1]);
    g.text(fx - 7, fy + 2, "●▀▀●▀▀●▀▀●▀▀●▀▀●", KEYS[GROUND + 3]);
    // the flames: a noisy teardrop that leaps and licks
    for (let y = fy - 14; y <= fy + 1; y++) for (let x = fx - 9; x <= fx + 9; x++) {
      const h = (fy + 1 - y) / 15;
      const width = (1 - h) * 8 * (0.7 + 0.3 * h) + 0.5;
      const n = noise2(x * 0.5, y * 0.45 + t * 6, 3) * 0.6 + noise2(x * 1.1, y * 0.9 + t * 9, 8) * 0.4;
      const e = 1 - Math.abs(x - fx - Math.sin(t * 3 + y * 0.4) * h * 1.5) / width;
      const v = e * 1.2 - h * 0.6 + (n - 0.5) * 0.9;
      if (v > 0.05) g.set(x, y, v > 0.7 ? "█" : v > 0.4 ? "▓" : v > 0.2 ? "▒" : "░", KEYS[FIRE + clamp(Math.floor(v * 10 * flick), 0, 9)]);
    }
    // sparks rising and fading into the stars
    for (const [ph, sp, off, sway] of sparks) {
      const life = ((t * 0.35 * sp + off) % 1);
      const x = fx + Math.sin(ph + t * 1.5) * (1 + life * 6) + (sway - 0.5) * life * 14;
      const y = fy - 6 - life * 24;
      if (Math.sin(t * 20 + ph * 7) > -0.3) g.set(x, y, life < 0.3 ? "*" : life < 0.7 ? "•" : "·", KEYS[FIRE + clamp(9 - Math.floor(life * 8), 3, 9)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"canal-golden-hour":()=>{
/* canal-golden-hour: a canal between painted houses at golden hour, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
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
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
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
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, put, add, get };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };

const PAL = buildPal([
  ["#d88a50", "#e8a460", "#f2bc72", "#f8cc84", 6],
  ["#fff4d0", "#ffe2a0", 2],
  ["#7a4232", "#965438", "#b06a46", "#c8845a", 6],
  ["#b86e60", "#d08a74", "#e0a488", 3],
  ["#c88850", "#dca060", "#e8b878", "#f0c88c", 5],
  ["#2a1814", "#3e2620", 2],
  ["#3c5a44", "#58785a", 2],
  ["#4e6264", "#627672", "#7a8a7a", "#968e70", "#b49462", "#d0a464", 9],
  ["#140c0a", "#d4ccbc", "#c84a3c", "#4a6aa8", "#e8d080", 5],
  ["#b07858", "#d09870", 2],
]);

const meta = {
  slug: "canal-golden-hour", name: "Golden Canal Gondola", category: "landscapes",
  note: "A narrow canal between old painted houses at golden hour, with a gondola gliding across, laundry swaying on the lines and ripples moving on the water.",
  tags: ["canal", "city", "sunset", "golden-hour", "boat", "halftone", "travel", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put } = C;
  const VX = 96, HZ = 58, FAR = 76, SUN = [96, 46], SUNR = 5.5;
  // wall geometry: d = depth 0 (far) .. 1 (near edge of frame)
  const dL = (x) => 1 - x / FAR, dR = (x) => 1 - (W - x) / FAR;
  const waterAt = (d) => lerp(HZ + 2, 100, d);
  const kind = new Uint8Array(W * H); // 1 sky, 2 water, 3 wall
  // buildings along each wall: [x0, x1, roof drop, colour pair]
  const LB = [[0, 20, 0, ["#965438", "#b06a46"]], [20, 38, 10, ["#b86e60", "#d08a74"]], [38, 52, 4, ["#b06a46", "#c8845a"]], [52, 62, 9, ["#965438", "#b86e60"]], [62, 70, 5, ["#b06a46", "#c8845a"]], [70, 76, 8, ["#b86e60", "#d08a74"]]];
  const RB = [[0, 18, 6, ["#dca060", "#f0c88c"]], [18, 36, 0, ["#c88850", "#e8b878"]], [36, 50, 10, ["#d89a80", "#f0c88c"]], [50, 60, 4, ["#dca060", "#e8b878"]], [60, 68, 8, ["#c88850", "#dca060"]], [68, 76, 5, ["#d89a80", "#e8b878"]]];
  // 1. sky: warm gold, brightest around the low sun
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#d88a50"], [0.5, "#e8a460"], [0.85, "#f2bc72"], [1, "#f8cc84"]], y / HZ);
    c = mix(c, hex("#f8cc84"), clamp(1 - Math.hypot(x - SUN[0], y - SUN[1]) / 24) * 0.8);
    put(x, y, c); kind[y * W + x] = 1;
  }
  // 2. the walls: each building a facade in perspective with rows of windows
  const wall = (side, B) => {
    for (const [a0, a1, drop, [dark, lite]] of B) for (let s = a0; s < a1; s++) {
      const x = side ? W - 1 - s : s, d = 1 - s / FAR, yw = waterAt(d), yt = lerp(-30, 24, s / FAR) + drop * (0.3 + d);
      const u = (s - a0) / (a1 - a0);
      for (let y = Math.max(0, Math.floor(yt)); y < Math.min(H, yw); y++) {
        const v = (y - yt) / (yw - yt), n = noise2(x / 3, y / 3, side + 5) * 0.25;
        let c = mix(hex(dark), hex(lite), clamp((side ? 0.65 : 0.25) + n - v * 0.3));
        const cols = Math.max(2, Math.round((a1 - a0) / 5)), fu = (u * cols) % 1, fv = (v * 7) % 1;
        if (v > 0.06 && v < 0.82 && fu > 0.3 && fu < 0.7 && fv > 0.3 && fv < 0.8) c = hex("#2a1814");
        else if (v > 0.06 && v < 0.82 && (fu > 0.2 && fu <= 0.3 || fu >= 0.7 && fu < 0.8) && fv > 0.3 && fv < 0.8) c = hex(side ? "#58785a" : "#3c5a44");
        if (v > 0.86 && fu > 0.25 && fu < 0.75) c = hex("#3e2620");
        if (v > 0.95) c = hex("#4e6264");
        if (y < yt + 1.2) c = hex(side ? "#b06a46" : "#7a4232");
        put(x, y, c); kind[y * W + x] = 3;
      }
    }
  };
  wall(0, LB); wall(1, RB);
  // 3. the far end: low houses on either side of an opening onto the lagoon
  for (let x = FAR; x < W - FAR; x++) {
    const open = Math.abs(x - VX) < 9;
    const top = open ? HZ : HZ - 10 - (Math.abs(x - VX) > 14 ? 4 : 0) - ((x * 7) % 5 === 0 ? 2 : 0);
    for (let y = Math.floor(top); y < HZ + 2; y++) { put(x, y, mix(hex("#b07858"), hex("#d09870"), x > VX ? 0.8 : 0.2)); kind[y * W + x] = 3; }
    if (!open && x % 4 === 0) for (let y = Math.floor(top) + 3; y < HZ - 1; y += 3) put(x, y, hex("#7a4232"));
  }
  // 4. a stone bridge across the middle distance
  const BD = 0.32, byW = waterAt(BD);
  const bx0 = Math.round(FAR * (1 - BD)) - 2, bx1 = W - bx0, bTop = byW - 12;
  for (let x = bx0; x < bx1; x++) {
    const u = (x - bx0) / (bx1 - bx0), arch = byW - Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.36) ** 2)) * 8;
    for (let y = Math.floor(bTop - Math.sin(u * Math.PI) * 2); y < byW; y++) {
      if (y > arch && Math.abs(u - 0.5) < 0.36) continue;
      put(x, y, y < bTop - Math.sin(u * Math.PI) * 2 + 1.5 ? hex("#f0c88c") : mix(hex("#b8744c"), hex("#dca060"), u)); kind[y * W + x] = 3;
    }
  }
  // 5. water: warm sky in the middle, reflected walls along the sides
  const wl = new Float32Array(W);
  for (let x = 0; x < W; x++) wl[x] = x < FAR ? waterAt(dL(x)) : x > W - FAR ? waterAt(dR(x)) : HZ + 2;
  const sky0 = C.rgb.slice();
  for (let x = 0; x < W; x++) for (let y = Math.floor(wl[x]); y < H; y++) {
    if (kind[y * W + x] === 3 && y < byW) continue;
    const v = clamp((y - HZ) / (H - HZ));
    let c = ramp([[0, "#d0a464"], [0.3, "#b49462"], [0.7, "#7a8a7a"], [1, "#627672"]], v + Math.abs(x - VX) / 250);
    const sy = Math.floor(2 * wl[x] - y), si = (clamp(sy, 0, H - 1) * W + x) * 3;
    if (sy >= 0) c = mix(c, [sky0[si], sky0[si + 1], sky0[si + 2]], 0.45 * (1 - v * 0.6));
    if (Math.abs(x - VX) < 5 - v * 3 && y < HZ + 30) c = mix(c, hex("#ffe2a0"), (1 - v * 2) * 0.9);
    put(x, y, c); kind[y * W + x] = 2;
  }
  // the sun: the one bright point, low over the lagoon
  for (let y = SUN[1] - 7; y < SUN[1] + 7; y++) for (let x = SUN[0] - 7; x < SUN[0] + 7; x++) {
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SUNR && kind[y * W + x] === 1) put(x, y, d < SUNR - 1.5 ? hex("#fff4d0") : hex("#ffe2a0"));
  }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const BLACK = hex("#140c0a"), LIN = [hex("#d4ccbc"), hex("#c84a3c"), hex("#4a6aa8"), hex("#e8d080"), hex("#d4ccbc")];
  const RIP_D = hex("#3a4a50"), RIP_L = hex("#d0a464"), ROPE = hex("#3e2620");
  const lines = [0.5, 0.3].map((d, li) => {
    const xa = Math.round(FAR * (1 - d)), xb = W - xa, ya = lerp(-30, 24, 1 - d) + 18 + d * 16;
    return { d, xa, xb, ya, sag: 6 * d + 2, n: Math.round(6 + d * 6), li };
  });
  const ripples = Array.from({ length: 46 }, (_, i) => [hash(i, 1), hash(i, 2), hash(i, 3)]);

  return (t) => {
    out.set(base);
    // ripples: short lines drifting across the canal, bigger near us
    for (const [a, b, c] of ripples) {
      const v = b * b, y = Math.floor(HZ + 4 + v * (H - HZ - 5)), L = 2 + v * 9;
      const span = W, x0 = ((a * span + t * (1 + v * 3) * (c > 0.5 ? 1 : -1)) % span + span) % span;
      for (let k = 0; k < L; k++) { const x = Math.floor(x0 + k) % W; if (kind[y * W + x] === 2) C.add(x, y, c > 0.35 ? RIP_D : RIP_L, 0.7); }
    }
    // laundry lines across the canal, clothes swaying in the breeze
    for (const L of lines) {
      for (let x = L.xa; x <= L.xb; x++) { const u = (x - L.xa) / (L.xb - L.xa); put(x, L.ya + Math.sin(u * Math.PI) * L.sag, ROPE); }
      for (let k = 0; k < L.n; k++) {
        const u = (k + 0.7) / (L.n + 0.4), x = lerp(L.xa, L.xb, u), y = L.ya + Math.sin(u * Math.PI) * L.sag;
        const w = Math.round(2 + L.d * 3 + hash(k, L.li) * 2), h = Math.round(2 + L.d * 5 + hash(k, L.li + 5) * 2), col = LIN[(k + L.li * 2) % LIN.length];
        const sway = Math.sin(t * 1.6 + k * 0.9 + L.li) * (0.6 + L.d);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i + sway * (j / h), y + 1 + j, col);
      }
    }
    // the gondola: crosses the canal near us, from behind the left houses to behind the right
    const P = 34, ph = (t % P) / P, gx = lerp(-70, W + 70, ph), d = 0.8, gy = waterAt(d) + 6;
    const xl = FAR * (1 - d) + 2, xr = W - xl;
    const vis = (x) => x >= xl && x <= xr;
    const L2 = 30;
    for (let i = -L2; i <= L2; i++) {
      const x = Math.round(gx + i), e = Math.abs(i) / L2;
      if (!vis(x)) continue;
      const lift = Math.pow(e, 4) * 7, th = Math.max(1, 3 * (1 - e * e));
      for (let j = 0; j < th; j++) put(x, gy - lift - j, BLACK);
      if (i > L2 - 3) for (let j = 0; j < 4; j++) put(x, gy - lift - j, BLACK); // prow
    }
    for (let k = 1; k < 30; k++) { const x = Math.round(gx - L2 - k); if (vis(x)) C.add(x, gy + 1, RIP_L, 0.6 - k / 60); }
    // gondolier standing at the stern with a long oar
    const sx = Math.round(gx - L2 * 0.62), sy = gy - 3, bob = Math.sin(t * 1.3) > 0 ? 0 : 1;
    if (vis(sx)) {
      for (let y = sy - 14; y < sy; y++) for (let x = sx - 1; x <= sx + 1; x++) if (y > sy - 12 || x === sx) put(x, y + bob * 0, BLACK);
      for (let x = sx - 3; x <= sx + 3; x++) put(x, sy - 15, BLACK);
      for (let x = sx - 2; x <= sx + 2; x++) put(x, sy - 16, BLACK);
      const oa = Math.sin(t * 1.3) * 0.25 + 0.5;
      for (let r = 0; r < 20; r++) { const ox = sx + 2 + Math.sin(oa) * r * 0.6, oy = sy - 9 + r; if (vis(ox)) put(ox, oy, BLACK); }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"cherry-blossom-river":()=>{
/* cherry-blossom-river: a river running under cherry blossom trees, petals drifting down and floating away. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#8fb8e8", "#bcd4f0", "#f2d6e4", "#ffe8ee"], 8));
const HILL = grp(["#9fb4cc", "#b8c6d8"]);
const BLOSSOM = grp(gradient(["#7a2c50", "#c25486", "#ee8cb4", "#ffc4dc", "#fff2f8"], 12));
const TRUNK = grp(["#2a1418", "#4a2a2a"]);
const GRASS = grp(gradient(["#2e5a2a", "#4f8a3a", "#86b850", "#b8d878"], 8));
const WATER = grp(gradient(["#1e4a78", "#3a72a8", "#6aa0d0", "#a8cff0"], 8));
const PINKW = grp(["#b0607e", "#e094b4"]);
const PETAL = grp(["#ff9cc4", "#ffd6e6", "#ffffff"]);

const meta = {
  slug: "cherry-blossom-river",
  name: "Cherry Blossom River",
  category: "landscapes",
  note: "A quiet river flows beneath rows of cherry blossom trees as pink petals drift down and float away.",
  tags: ["spring", "sakura", "river", "flowers", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const HZ = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(31);
  const cxAt = (y) => 48 + (y - HZ) * 0.6 + Math.sin((y - HZ) * 0.12) * 3;
  const hwAt = (y) => 0.8 + (y - HZ) * 1.25;
  // trees along both banks, far to near: [x, baseY, radius]
  const trees = [];
  for (let k = 0; k < 9; k++) {
    const y = HZ + 1 + Math.pow(k / 8, 1.6) * 21;
    for (const side of [-1, 1]) {
      const rad = 1.8 + (y - HZ) * 0.75;
      trees.push([cxAt(y) + side * (hwAt(y) + 2 + rad * 0.5), y, rad, r() * 9]);
    }
  }
  trees.sort((a, b) => a[1] - b[1]);
  const water = new Int8Array(cols * rows);
  for (let y = HZ + 1; y < rows; y++) for (let x = 0; x < cols; x++) if (Math.abs(x - cxAt(y)) < hwAt(y)) water[x + y * cols] = 1;
  const falling = Array.from({ length: 70 }, () => [r() * cols, r() * rows, 1.5 + r() * 2, r() * TAU, Math.floor(r() * 3)]);
  const floating = Array.from({ length: 40 }, () => [r() * 2 - 1, r(), r() * TAU]);

  return (t) => {
    g.clear();
    // sky and far hills
    for (let y = 0; y <= HZ; y++) for (let x = 0; x < cols; x++) {
      const hill = HZ - 2 - 2.5 * fbm(x * 0.05, 3, 3, 4);
      if (y >= hill) { g.set(x, y, "▓", HILL(y > hill + 1 ? 1 : 0)); continue; }
      const v = clamp(y / HZ + (fbm(x * 0.04 - t * 0.04, y * 0.25, 3, 1) - 0.5) * 0.4);
      g.set(x, y, v > 0.4 ? "█" : "▓", SKY(v));
    }
    // banks and water
    for (let y = HZ + 1; y < rows; y++) {
      const cx = cxAt(y), hw = hwAt(y), d = (y - HZ) / (rows - HZ);
      for (let x = 0; x < cols; x++) {
        if (water[x + y * cols]) {
          const edge = hw - Math.abs(x - cx);
          const flow = fbm(x * 0.12 / (0.3 + d), y * 0.5 - t * 1.4, 3, 7);
          if (edge < 1.2 + d * 3 && flow > 0.38) g.set(x, y, flow > 0.55 ? "▓" : "▒", PINKW(flow > 0.55 ? 1 : 0));
          else {
            const v = clamp(0.2 + d * 0.35 + (flow - 0.5) * 0.9);
            g.set(x, y, flow > 0.62 ? "≈" : sh(0.6 + v * 0.4), WATER(v));
          }
        } else {
          const n = fbm(x * 0.15, y * 0.4, 3, 5);
          const v = clamp(0.25 + d * 0.4 + (n - 0.5) * 0.7);
          g.set(x, y, n > 0.6 ? "▓" : "█", GRASS(v));
          if (n > 0.68 && (x * 7 + y * 3) % 5 === 0) g.set(x, y, "▓", PETAL(0));
        }
      }
    }
    // trees: trunk then a blossom cloud that breathes in the breeze
    for (const [tx, ty, rad, s] of trees) {
      const trunkH = rad * 0.55;
      for (let j = 0; j < trunkH + 1; j++) {
        const y = ty - j, lean = Math.sin(s) * j * 0.15;
        for (let w = 0; w < Math.max(1, rad * 0.12); w++) g.set(tx + lean + w, y, "█", TRUNK(j % 2));
      }
      const cy = ty - trunkH - rad * 0.35;
      const x0 = Math.floor(tx - rad * 1.3), x1 = Math.ceil(tx + rad * 1.3);
      const y0 = Math.floor(cy - rad * 0.6), y1 = Math.ceil(cy + rad * 0.45);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
        const dx = (x - tx) / (rad * 1.25), dy = (y - cy) / (rad * 0.55);
        const sway = Math.sin(t * 1.2 + s + y * 0.3) * 0.08;
        const n = fbm(x * 0.35 / Math.sqrt(rad) + s + sway, y * 0.7 / Math.sqrt(rad) + t * 0.05, 3, 21);
        const dd = Math.hypot(dx, dy) - (n - 0.5) * 0.9;
        if (dd > 1) continue;
        const lit = clamp(0.35 + (n - 0.5) * 1.4 - dy * 0.3 + (1 - dd) * 0.15);
        g.set(x, y, sh(0.55 + lit * 0.5), BLOSSOM(lit));
      }
    }
    // petals floating downstream on the water
    for (const [u, p, ph] of floating) {
      const s = (t * 0.06 + p) % 1, y = HZ + 1 + s * s * (rows - HZ - 1);
      const x = cxAt(y) + u * hwAt(y) * 0.85 + Math.sin(t + ph) * 0.6;
      if (water[Math.floor(x) + Math.floor(y) * cols]) g.set(x, y, s > 0.4 ? "█" : "▓", PETAL(1));
    }
    // petals falling through the air
    for (const [x0, y0, sp, ph, c] of falling) {
      const y = (y0 + t * sp) % rows;
      const x = (((x0 + t * 2.5 + Math.sin(t * 1.7 + ph) * 2) % cols) + cols) % cols;
      g.set(x, y, c === 0 ? "█" : "▓", PETAL(c === 2 ? 2 : c));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cliff-lighthouse-night":()=>{
/* cliff-lighthouse-night: a lighthouse on a sea cliff under the stars, hand-built.
 * A static scene (night sky and stars, the far headland, the sea, the cliff, the tower
 * and the keeper's cottage) is painted once; each frame adds drifting cloud, a ship
 * passing on the horizon, ripple lines, surf at the cliff foot and the turning beam. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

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
function buildPalette(anchors) {
  const pal = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); pal.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return pal;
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
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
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
  return { out, add, begin, finish };
}

const ANCHORS = [
  ["#0c1430", "#16224a", "#22325e", "#2e4272", "#3c5484", "#4a6898", "#5a7aa8", "#7a96c0", 13],
  ["#fffbe8", "#fff0b8", "#ffe08a", "#f8c868", 4],
  ["#c8d4f0", "#e8eeff", 2],
  ["#0a0e1a", "#141a2a", "#1e2638", "#2a3448", "#3a4660", 6],
  ["#16242a", "#22343a", 2],
  ["#6a7898", "#8a98b8", "#aab6d0", "#c8d2e6", 5],
  ["#5a2232", "#7a3040", 2],
  ["#0a1428", "#0e1a36", "#14244a", "#1a2c52", "#24396a", 6],
  ["#3a5488", "#5a72a4", "#8aa0c8", 3],
  ["#a8b8d8", "#d0dcf0", 2],
  ["#ffb860", "#e89048", 2],
  ["#1c2a50", "#2a3a66", "#3a4c7a", 3],
  ["#8a8a7a", "#b8b090", "#e0d4a0", 3],
];
const PAL = buildPalette(ANCHORS);

const meta = {
  slug: "cliff-lighthouse-night", name: "Cliff Lighthouse Night", category: "landscapes",
  note: "A lighthouse on a sea cliff turns its beam across a starry night while a ship passes on the horizon and clouds drift by.",
  tags: ["lighthouse", "night", "stars", "sea", "ship", "coast", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, FAR = 1, SEA = 2, CLIFF = 3, TOWER = 4;
const HOR = 70, LX = 150, LY = 16;

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  // 1. night sky, lighter toward the horizon, with fixed stars
  for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) {
    const c = ramp([[0, "#16224a"], [0.3, "#22325e"], [0.55, "#2e4272"], [0.75, "#3c5484"], [0.9, "#5a7aa8"], [1, "#7a96c0"]], y / HOR);
    put(x, y, c, SKY);
  }
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 120; i++) {
    const x = Math.floor(r() * W), y = Math.floor(Math.pow(r(), 1.4) * (HOR - 14)), big = r() > 0.85;
    put(x, y, big ? hex("#e8eeff") : hex("#c8d4f0"), SKY);
    if (big) { put(x + 1, y, hex("#8aa0c8"), SKY); put(x - 1, y, hex("#8aa0c8"), SKY); put(x, y - 1, hex("#8aa0c8"), SKY); put(x, y + 1, hex("#8aa0c8"), SKY); }
  }
  // 2. far headland on the left
  const far = (x) => HOR - 7 * clamp(1 - x / 70) - 2 * fbm(x / 8, 2, 3, 3) * clamp(1 - x / 80);
  for (let x = 0; x < 80; x++) for (let y = Math.floor(far(x)); y < HOR; y++) put(x, y, hex("#2a3a66"), FAR);
  // 3. sea
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y - HOR) / (H - HOR);
    put(x, y, ramp([[0, "#5a7aa8"], [0.15, "#3c5484"], [0.5, "#2e4272"], [1, "#22325e"]], k), SEA);
  }
  // 4. the cliff: a ragged face falling to the sea, grassy top
  const topY = (x) => 52 - (x - 104) * 0.02 + 1.5 * fbm(x / 6, 1, 3, 17);
  const faceX = (y) => 104 - (y - 52) * 0.35 + 5 * (fbm(y / 4, 3, 3, 19) - 0.5) - (y > 84 ? (y - 84) * 1.2 : 0);
  for (let y = 46; y < H; y++) for (let x = 60; x < W; x++) {
    if (y < topY(x) || x < faceX(y)) continue;
    const strata = Math.sin(y * 0.9 + x * 0.15 + fbm(x / 8, y / 8, 2, 5) * 4), n = fbm(x / 5, y / 5, 3, 23);
    let c = n > 0.6 ? hex("#141a2a") : strata > 0.7 ? hex("#141a2a") : hex("#0a0e1a");
    if (y < topY(x) + 2) c = hex("#16242a");
    if (x < faceX(y) + 1) c = hex("#1e2638"); // a faint rim of sky light on the edge
    put(x, y, c, CLIFF);
  }
  // 5. the tower: tapered, two dark bands, gallery, lantern room and dome
  for (let y = LY + 6; y <= 54; y++) {
    const hw = 3.2 + (y - LY - 6) * 0.075, band = (y > 30 && y < 34) || (y > 42 && y < 46);
    for (let x = Math.round(LX - hw); x <= Math.round(LX + hw); x++) {
      const lit = clamp(0.75 - (x - LX + hw) / (2 * hw) * 0.6);
      put(x, y, band ? mix(hex("#5a2232"), hex("#7a3040"), lit) : mix(hex("#6a7898"), hex("#aab6d0"), lit), TOWER);
    }
  }
  for (let x = LX - 6; x <= LX + 6; x++) { put(x, LY + 5, hex("#0a0e1a"), TOWER); put(x, LY + 4, (x - LX) % 2 ? hex("#0a0e1a") : hex("#1e2638"), TOWER); }
  for (let y = LY - 3; y <= LY + 3; y++) for (let x = LX - 4; x <= LX + 4; x++) put(x, y, Math.abs(x - LX) === 4 || Math.abs(x - LX) === 2 ? hex("#141a2a") : hex("#fff0b8"), TOWER);
  for (let y = LY - 7; y <= LY - 4; y++) { const hw = (y - (LY - 8)) * 1.3; for (let x = Math.round(LX - hw); x <= Math.round(LX + hw); x++) put(x, y, hex("#0a0e1a"), TOWER); }
  put(LX, LY - 8, hex("#0a0e1a"), TOWER); put(LX, LY - 9, hex("#0a0e1a"), TOWER);
  // keeper's cottage
  for (let y = 46; y <= 54; y++) for (let x = 162; x <= 184; x++) put(x, y, mix(hex("#6a7898"), hex("#8a98b8"), x < 170 ? 0.6 : 0.2), TOWER);
  for (let y = 40; y <= 45; y++) for (let x = 160 + (y - 40); x <= 186 - (y - 40) * 0.2; x++) put(x, y, hex("#0a0e1a"), TOWER);
  for (let y = 36; y <= 41; y++) { put(180, y, hex("#141a2a"), TOWER); put(181, y, hex("#141a2a"), TOWER); }
  const windows = [[166, 48], [176, 48]];

  const F = makeFrame(rgb, layer, PAL);
  const { add, out } = F;
  const clouds = [[0.15, 0.35, 12, 3, 0.9], [0.6, 0.42, 22, 2.5, 0.6], [0.9, 0.3, 6, 2, 1.2], [0.35, 0.28, 34, 2, 0.8], [0.8, 0.5, 44, 3, 0.5]];
  const ripples = Array.from({ length: 26 }, (_, i) => ({ u: ((i * 61) % 89) / 89, ph: ((i * 29) % 41) / 41 }));
  const CL = hex("#2a3a66"), CL2 = hex("#3a4c7a"), INK = hex("#0a0e1a"), WARM = hex("#ffb860"), BEAM = hex("#fff0b8");

  return (t) => {
    F.begin();
    // clouds drifting right, soft-edged banks
    for (const [u, len, v, th, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp * 1.5) % (W + L)) + W + L) % (W + L)) - L / 2;
      for (let y = Math.floor(v - th * 3); y <= v + th * 3; y++) for (let x = Math.max(0, Math.floor(cx - L / 2)); x < Math.min(W, cx + L / 2); x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), n = noise2(x / 7, y / 3 + v, 4);
        const a = clamp(along * 2.5) * clamp(1.2 - Math.abs(y - v - (n - 0.5) * 3) / (th * (0.6 + along)));
        if (a > 0.05) add(x, y, y < v ? CL2 : CL, a * 0.9, SKY);
      }
    }
    // a ship crossing the horizon, lit portholes and a mast light, passing behind the cliff
    const sx = Math.round(lerp(-40, 120, ((t + 26) % 64) / 64)), sy = HOR - 1;
    for (let x = -13; x <= 13; x++) { add(sx + x, sy, INK, 1, SEA); if (Math.abs(x) < 12) add(sx + x, sy - 1, INK, 1, SEA); }
    for (let x = -4; x <= 6; x++) for (let y = 2; y <= 4; y++) add(sx + x, sy - y, INK, 1, SEA);
    for (let y = 5; y <= 9; y++) add(sx + 3, sy - y, INK, 1, SEA);
    for (let y = 2; y <= 8; y++) add(sx - 9, sy - y, INK, 1, SEA);
    add(sx + 4, sy - 7, INK, 1, SEA); add(sx + 2, sy - 6, INK, 1, SEA);
    for (const px of [-8, -5, -2, 1, 4, 7, 10]) add(sx + px, sy - 1, WARM, 0.9, SEA);
    add(sx - 9, sy - 9, hex("#ffe08a"), 1, SEA);
    // ripple lines drifting toward the shore
    for (const rp of ripples) {
      const p = (rp.ph + t * 0.03) % 1, y = Math.round(HOR + 2 + (H - HOR - 3) * Math.pow(p, 1.4));
      const len = 3 + 16 * p, x0 = rp.u * (W + 20) - 10;
      for (let x = Math.round(x0 - len / 2); x < x0 + len / 2; x++) { add(x, y, hex("#8aa0c8"), 0.55, SEA); add(x, y + 1, hex("#1a2c52"), 0.5, SEA); }
    }
    // surf breaking along the cliff foot
    for (let y = HOR + 6; y < H; y++) {
      let fx = -1;
      for (let x = 60; x < W; x++) if (layer[y * W + x] === CLIFF) { fx = x; break; }
      if (fx < 0) continue;
      const p = (t * 0.6 + y * 0.07) % 1, reach = Math.round(2 + p * 8);
      for (let x = fx - reach; x < fx; x++) add(x, y, hex("#a8b8d8"), (1 - p) * 0.75 * (x === fx - reach ? 1 : 0.5), SEA);
    }
    // lit cottage windows, a gentle lamp flicker
    windows.forEach(([x, y], i) => {
      const f = 0.85 + 0.15 * Math.sin(t * 5.3 + i * 2) * Math.sin(t * 1.7 + i);
      for (let yy = y; yy < y + 3; yy++) for (let xx = x; xx < x + 3; xx++) add(xx, yy, mix(hex("#e89048"), hex("#ffb860"), f), 1);
    });
    // the beam: a cone that swings round, long when side-on, short and flaring when facing us
    const th = t * 0.8, cs = Math.cos(th), sn = Math.sin(th), dir = cs >= 0 ? 1 : -1, L = 8 + 150 * Math.abs(cs);
    for (let dx = 4; dx < L; dx++) {
      const x = LX + dir * dx, hh = 1.5 + dx * 0.19, k = Math.pow(1 - dx / L, 0.6) * (0.45 + 0.35 * Math.abs(cs));
      if (x < 0 || x >= W) break;
      for (let y = Math.floor(LY - hh); y <= Math.ceil(LY + hh); y++) {
        const e = 1 - Math.abs(y - LY) / hh;
        if (e > 0) { const i = y * W + Math.round(x); if (layer[i] !== TOWER) add(x, y, BEAM, k * Math.min(1, e * 1.6)); }
      }
    }
    // flare round the lamp, biggest when the light faces us
    const fr = 3 + 7 * clamp(sn), fa = 0.3 + 0.55 * clamp(sn);
    for (let y = LY - 12; y <= LY + 12; y++) for (let x = LX - 14; x <= LX + 14; x++) {
      const d = Math.hypot(x - LX, y - LY);
      if (d < fr + 4) add(x, y, BEAM, clamp(1 - d / (fr + 4)) * fa);
    }
    for (let y = LY - 2; y <= LY + 2; y++) for (let x = LX - 2; x <= LX + 2; x++) add(x, y, hex("#fffbe8"), 1);
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"cliff-village-sea":()=>{
/* cliff-village-sea: a whitewashed cliff village over a blue sea, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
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
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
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
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, put, add, get };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };

const PAL = buildPal([
  ["#6aa6e2", "#7ab2e6", "#8cbeea", "#9cc8ee", "#a8d0f0", 8],
  ["#1e58a8", "#2c6cc0", "#3c84d4", "#5aa0e4", "#80bcee", 9],
  ["#7e9cbc", "#9ab4cc", 2],
  ["#dadad4", "#cfd2d6", "#bcc2cc", "#a2acbc", "#8a96aa", 6],
  ["#2058c0", "#3a78d8", "#6a9ae6", 3],
  ["#4a2e26", "#6a4436", "#8a5a46", "#b07458", "#d8987c", 6],
  ["#d84a8a", "#f07ab0", 2],
  ["#3a3230", "#5a4e48", "#c8b8a0", 3],
  ["#30343c", "#585e6a", 2],
  ["#d8e6f2", "#e0ecf6", 2],
]);

const meta = {
  slug: "cliff-village-sea", name: "Whitewashed Cliff Village", category: "landscapes",
  note: "A whitewashed village with blue domes spills down a volcanic cliff above a deep blue sea, with a windmill turning, boats crossing and gulls overhead.",
  tags: ["village", "sea", "island", "summer", "windmill", "halftone", "travel", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put } = C, R = rng(21);
  const HZ = 42;
  const top = (x) => lerp(66, 24, clamp((x - 92) / 100)) + (noise2(x / 7, 1, 3) - 0.5) * 4;
  const kind = new Uint8Array(W * H); // 1 sky, 2 sea
  // 1. sky: pale at the horizon, deeper blue overhead
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) { put(x, y, ramp([[0, "#6aa6e2"], [0.5, "#8cbeea"], [1, "#a8d0f0"]], y / HZ)); kind[y * W + x] = 1; }
  // 2. a far island on the horizon, hazy
  for (let x = 6; x < 70; x++) {
    const h = Math.max(0, 7 * Math.sin(((x - 6) / 64) * Math.PI) + (noise2(x / 6, 2, 1) - 0.5) * 3);
    for (let y = Math.floor(HZ - h); y < HZ; y++) { put(x, y, y < HZ - h + 1.5 ? hex("#9ab4cc") : hex("#7e9cbc")); kind[y * W + x] = 0; }
  }
  // 3. sea: light near the horizon, deep toward us
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) { put(x, y, ramp([[0, "#80bcee"], [0.25, "#5aa0e4"], [0.6, "#3c84d4"], [1, "#1e58a8"]], (y - HZ) / (H - HZ))); kind[y * W + x] = 2; }
  // 4. the cliff: dark volcanic rock in bands
  for (let x = 70; x < W; x++) for (let y = Math.floor(top(Math.max(x, 92))); y < H; y++) {
    const d = y - top(x), n = fbm(x / 9, y / 4, 3, 7);
    const band = Math.sin(y * 0.55 + n * 5) > 0.3;
    let c = ramp([[0, "#e8a888"], [0.25, "#d08c6e"], [0.6, "#b07458"], [1, "#8a5a46"]], clamp(d / 110 + (n - 0.5) * 0.5));
    if (band && d > 10) c = mix(c, hex("#6a4436"), 0.45);
    if (x < 99 - (y - 62) * 0.45 + (noise2(y / 4, 9, 2) - 0.5) * 4) continue; // the cliff foot slopes into the sea
    put(x, y, c); kind[y * W + x] = 0;
  }
  // 5. the village: white cubes stacked down the cliff, back to front
  const houses = [];
  for (let x = 98; x < W + 4;) {
    const w = 6 + Math.floor(R() * 7);
    const layers = 2 + Math.floor(R() * 3);
    for (let l = 0; l < layers; l++) houses.push({ x: x + Math.floor(R() * 3), w, h: 5 + Math.floor(R() * 4), base: top(x + w / 2) + 3 + l * 7 + R() * 3, dome: R() < 0.13, pink: R() < 0.25 });
    x += w - 1;
  }
  houses.sort((a, b) => a.base - b.base);
  for (const hs of houses) {
    if (hs.base > top(hs.x) + 34) continue;
    const y0 = Math.round(hs.base - hs.h), x0 = hs.x, side = 2;
    for (let y = y0; y < hs.base; y++) for (let x = x0; x < x0 + hs.w; x++) {
      const c = x >= x0 + hs.w - side ? hex("#a2acbc") : y === y0 ? hex("#cfd2d6") : hex("#dadad4");
      put(x, y, c); kind[y * W + x] = 0;
    }
    // door and window, deep blue
    const dx = x0 + 1 + Math.floor((hs.w - 4) * 0.5);
    for (let y = hs.base - 3; y < hs.base; y++) put(dx, y, hex("#2058c0"));
    if (hs.w > 7) { put(dx + 3, y0 + 2, hex("#3a78d8")); put(dx - 3, y0 + 2, hex("#3a78d8")); }
    if (hs.pink) for (let k = 0; k < 6; k++) put(x0 + k % 3, hs.base - 1 - Math.floor(k / 3), hex(k % 2 ? "#d84a8a" : "#f07ab0"));
    if (hs.dome) {
      const cx = x0 + hs.w / 2 - 1, r = Math.min(5, hs.w / 2);
      for (let y = Math.floor(y0 - r); y < y0; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const d = Math.hypot(x - cx, (y - y0 + 0.5) * 1.05);
        if (d < r) { put(x, y, x < cx - r * 0.3 && y < y0 - r * 0.5 ? hex("#6a9ae6") : hex("#3a78d8")); kind[y * W + x] = 0; }
      }
      put(Math.round(cx), Math.floor(y0 - r - 1), hex("#cfd2d6"));
    }
  }
  // the big church dome, the village's centre
  const CH = { x: 140, base: top(140) + 12, w: 16, h: 10 };
  for (let y = CH.base - CH.h; y < CH.base; y++) for (let x = CH.x; x < CH.x + CH.w; x++) put(x, y, x > CH.x + CH.w - 4 ? hex("#a2acbc") : hex("#dadad4"));
  for (let y = Math.floor(CH.base - CH.h - 9); y < CH.base - CH.h; y++) for (let x = CH.x - 1; x <= CH.x + CH.w; x++) {
    const cx = CH.x + CH.w / 2 - 0.5, d = Math.hypot(x - cx, (y - (CH.base - CH.h)) * 1.0);
    if (d < 8.5) put(x, y, x < cx - 2 && y < CH.base - CH.h - 4 ? hex("#6a9ae6") : hex("#3c84d4"));
  }
  for (let y = CH.base - 6; y < CH.base; y++) for (let x = CH.x + 5; x < CH.x + 8; x++) put(x, y, hex("#2058c0"));
  // 6. the windmill's tower on the clifftop, right
  const MILL = [176, Math.round(top(176)) - 1];
  for (let y = MILL[1] - 15; y < MILL[1] + 2; y++) { const half = 4 + (y - (MILL[1] - 15)) * 0.12; for (let x = Math.round(MILL[0] - half); x <= MILL[0] + half; x++) { put(x, y, x > MILL[0] + half - 2.5 ? hex("#a2acbc") : hex("#dadad4")); kind[y * W + x] = 0; } }
  for (let y = MILL[1] - 21; y < MILL[1] - 15; y++) { const half = (y - (MILL[1] - 22)) * 0.8; for (let x = Math.round(MILL[0] - half); x <= MILL[0] + half; x++) put(x, y, hex("#5a4e48")); }
  for (let y = MILL[1] - 4; y < MILL[1] + 1; y++) put(MILL[0] - 1, y, hex("#2058c0"));
  const HUB = [MILL[0] - 5, MILL[1] - 17];
  // 7. a stone wall on the lower path, foreground of the village
  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const GULL = hex("#30343c"), SAIL = hex("#dadad4"), HULL = hex("#cfd2d6"), WAKE = hex("#8cbeea"), SPAR = hex("#3a3230"), SAILC = hex("#c8b8a0"), FOAM = hex("#80bcee"), CLOUD = hex("#e0ecf6");
  const gulls = [[0, 16, 0], [6, 19, 1.3], [11, 14, 2.2], [-8, 22, 0.6]];
  const waves = Array.from({ length: 40 }, (_, i) => [hash(i, 1) * W, HZ + 4 + hash(i, 2) * (H - HZ - 6), 3 + hash(i, 3) * 6]);

  return (t) => {
    out.set(base);
    // clouds drifting slowly right across the sky
    for (const [u, v, L, sp] of [[0.1, 10, 40, 0.8], [0.55, 6, 30, 0.6], [0.85, 16, 26, 1.0]]) {
      const cx = ((u * W + t * sp) % (W + 60)) - 30;
      for (let y = v - 3; y <= v + 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        if (x < 0 || x >= W || kind[y * W + x] !== 1) continue;
        const a = clamp(1 - Math.abs(x - cx) / (L / 2)) * clamp(1 - Math.abs(y - v + Math.sin(x * 0.3) * 0.8) / 3);
        C.add(x, y, CLOUD, a * 0.85);
      }
    }
    // wave crests rolling slowly across the sea
    for (const [wx, wy, L] of waves) {
      const x0 = ((wx + t * 1.5) % (W + 10)) - 5, near = (wy - HZ) / (H - HZ);
      for (let k = 0; k < L * (0.6 + near); k++) { const x = Math.floor(x0 + k), y = Math.floor(wy); if (x >= 0 && x < W && kind[y * W + x] === 2) C.add(x, y, FOAM, 0.6); }
    }
    // a sailboat heading right, a motorboat heading left with a long wake
    const sx = ((t * 2.2 + 20) % (W + 40)) - 20, sy = 62;
    for (let k = 1; k < 18; k++) { const x = Math.floor(sx - k); if (x >= 0 && kind[sy * W + x] === 2) C.add(x, sy + 1, WAKE, 0.6 - k / 34); }
    for (let x = 0; x < 9; x++) if (kind[(sy) * W + Math.floor(sx + x)] === 2) { put(sx + x, sy, HULL); if (x > 0 && x < 8) put(sx + x, sy + 1, SPAR); }
    for (let y = 1; y < 11; y++) { put(sx + 4, sy - y, SPAR); for (let x = 5; x < 5 + (11 - y) * 0.45; x++) put(sx + x, sy - y, SAIL); for (let x = 3; x > 3 - (11 - y) * 0.25; x--) put(sx + x, sy - y, SAIL); }
    const mx = W - ((t * 7 + 110) % (W + 120)) + 20, my = 86;
    for (let k = 2; k < 60; k++) { const x = Math.floor(mx + k), sp = Math.floor(k / 14); if (x >= 0 && x < W && kind[my * W + x] === 2) { C.add(x, my + sp, WAKE, 0.85 - k / 75); C.add(x, my - sp, WAKE, 0.6 - k / 90); } }
    for (let x = 0; x < 12; x++) for (let y = 0; y < 2; y++) if (x > y) { const px = Math.floor(mx + x); if (px >= 0 && px < W && kind[(my - y) * W + px] === 2) put(px, my - y, y ? HULL : SAIL); }
    for (let x = 5; x < 9; x++) put(mx + x, my - 2, SAILC);
    // windmill sails turning
    const a0 = t * 0.9;
    for (let s = 0; s < 4; s++) {
      const a = a0 + s * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 1; r < 13; r++) {
        put(HUB[0] + ca * r, HUB[1] + sa * r, SPAR);
        if (r > 3) for (let w = 1; w < 4; w++) put(HUB[0] + ca * r - sa * w, HUB[1] + sa * r + ca * w, w === 3 ? SPAR : SAILC);
      }
    }
    put(HUB[0], HUB[1], SPAR);
    // gulls gliding across, flapping
    const gx = ((t * 6) % (W + 80)) - 40;
    for (const [dx, gy, ph] of gulls) {
      const x = Math.round(gx + dx), y = Math.round(gy + Math.sin(t * 0.7 + ph) * 2), up = Math.sin(t * 7 + ph * 3) > 0;
      put(x, y, GULL); put(x - 1, y - (up ? 1 : 0), GULL); put(x + 1, y - (up ? 1 : 0), GULL); put(x - 2, y - (up ? 2 : 0), GULL); put(x + 2, y - (up ? 2 : 0), GULL);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"cyberpunk-alley":()=>{
/* cyberpunk-alley: a rainy night alley in one-point perspective, neon signs glowing over wet ground. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const WALL = grp(gradient(["#140f2a", "#2c2352", "#4c3f80", "#7a6cb0", "#a898d8"], 9));
const SKY = grp(gradient(["#1a1240", "#3e2878", "#7a4ab0"], 4));
const END = grp(gradient(["#8a3a8a", "#e05a9a", "#ff9ab0", "#ffd6b8", "#fff4e8"], 7));
const FLOOR = grp(gradient(["#0c0c20", "#1c1a3a", "#302c5c", "#4a4480"], 5));
const WIN = grp(["#ffb050", "#ffe2a0"]);
const PINK = grp(gradient(["#4a1040", "#b0207a", "#ff3aa0", "#ffb0dc"], 6));
const CYAN = grp(gradient(["#0a3048", "#1a8ab0", "#3ae6ff", "#c0faff"], 6));
const AMBER = grp(gradient(["#4a2a08", "#b06a10", "#ffb020", "#ffe8a0"], 6));
const GREEN = grp(gradient(["#0a3a1a", "#18a050", "#4aff8a", "#c8ffd8"], 6));
const RAIN = grp(["#7a8ac0", "#cad8ff"]);
const STEAM = grp(gradient(["#5a5a80", "#a8a8c8", "#e8e8f8"], 4));
const DARK = grp(["#06050e", "#1a1830"]);

// colours that glow and so show up in the wet ground
const EMIT = new Map();   // glowing key -> the dimmer key its reflection uses
for (const f of [WIN, END]) for (let v = 0; v <= 1; v += 0.02) EMIT.set(f(v), f(v * 0.55));
for (const f of [PINK, CYAN, AMBER, GREEN]) for (let v = 0.34; v <= 1; v += 0.02) EMIT.set(f(v), f(v * 0.8));

const meta = {
  slug: "cyberpunk-alley",
  name: "Neon Alley",
  category: "landscapes",
  note: "A rainy night alley runs toward a glowing street, its neon signs buzzing and pooling in the wet ground.",
  tags: ["cyberpunk", "neon", "city", "rain", "night", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(P),
};

// 3x5 block letters for the big signs
const F = {
  R: "███│█ █│██ │█ █│█ █", A: "███│█ █│███│█ █│█ █", M: "█   █│██ ██│█ █ █│█   █│█   █",
  E: "███│█  │██ │█  │███", N: "█  █│██ █│█ ██│█  █│█  █", B: "██ │█ █│███│█ █│███",
  H: "█ █│█ █│███│█ █│█ █", O: "███│█ █│█ █│█ █│███", T: "███│ █ │ █ │ █ │ █ ",
  L: "█  │█  │█  │█  │███", "2": "███│  █│███│█  │███", "4": "█ █│█ █│███│  █│  █",
};
const hash = (a, b) => {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const VX = 50, VY = 14, FX = 22, FY = 11;       // vanishing point and focal lengths
const HW = 3.2, CAM = 1.5, TOP = 4.5, ZEND = 9;   // alley half width, eye height, roof, far end

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  // static raycast: what each cell sees
  const kind = new Uint8Array(N), hz = new Float32Array(N), hy = new Float32Array(N), side = new Int8Array(N);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = x + y * cols;
    const dx = (x + 0.5 - VX) / FX, dy = -(y + 0.5 - VY) / FY;
    const tw = dx !== 0 ? HW / Math.abs(dx) : 1e9, tf = dy < 0 ? CAM / -dy : 1e9;
    const t = Math.min(tw, tf, ZEND);
    const Y = dy * t;
    hz[i] = t; hy[i] = Y; side[i] = dx < 0 ? -1 : 1;
    if (t === tf) kind[i] = 1;                    // floor
    else if (Y > TOP) kind[i] = 4;                // sky
    else if (t === tw) kind[i] = 2;               // wall
    else kind[i] = 3;                             // lit far street
  }
  // mirror rays: which screen cell each floor cell reflects
  const src = new Int16Array(N).fill(-1);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = x + y * cols;
    if (kind[i] !== 1) continue;
    const dx = (x + 0.5 - VX) / FX;
    const tm = Math.min(dx !== 0 ? HW / Math.abs(dx) : 1e9, ZEND);
    const sy = Math.floor(2 * VY - y - 0.5 + (2 * CAM * FY) / tm);
    src[i] = sy >= 0 && sy < rows && kind[x + sy * cols] !== 1 ? sy : -1;
  }
  const floorTop = (x) => Math.ceil(VY + (CAM * Math.abs(x + 0.5 - VX) / FX) * FY / HW);

  // signs: screen boxes, colour ramp, text, big font or plain
  const signs = [
    { x: 1, y: 3, w: 26, h: 9, col: PINK, text: "RAMEN", big: true },
    { x: 81, y: 4, w: 15, h: 9, col: CYAN, text: "BAR", big: true, flick: true },
    { x: 30, y: 4, w: 5, h: 9, col: AMBER, text: "HOTEL", vert: true },
    { x: 62, y: 7, w: 7, h: 3, col: GREEN, text: "24H" },
    { x: 36, y: 10, w: 6, h: 3, col: PINK, text: "OPEN" },
  ];
  for (const s of signs) { s.cx = s.x + s.w / 2; s.cy = s.y + s.h / 2; s.ft = floorTop(s.cx) + 1; }

  const mask = new Uint8Array(N + cols * 4);
  for (const s of signs) for (let yy = s.y; yy < s.y + s.h; yy++) for (let xx = s.x; xx < s.x + s.w; xx++) mask[xx + yy * cols] = 1;
  const r = rng(77);
  const drops = Array.from({ length: 120 }, () => ({ x: r() * (cols + 12), y: r() * rows, sp: 22 + r() * 14, near: r() < 0.3 }));
  const puddle = new Float32Array(N);
  for (let i = 0; i < N; i++) puddle[i] = fbm((i % cols) * 0.06, Math.floor(i / cols) * 0.35, 3, 9);

  return (t) => {
    g.clear();
    // flicker for the BAR sign: mostly on, with a stuttering burst every few seconds
    const ph = (t / 4.4) % 1;
    const barOn = ph > 0.72 && ph < 0.86 ? hash(Math.floor(t * 14), 3) > 0.55 : hash(Math.floor(t * 9), 5) > 0.04;
    signs[1].on = barOn;
    for (const s of signs) if (!s.flick) s.on = true;

    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols, k = kind[i], z = hz[i], Y = hy[i];
      // light spill from signs
      let spill = 0, sc = null;
      for (const s of signs) {
        if (!s.on) continue;
        const ddx = Math.max(0, Math.abs(x - s.cx) - s.w / 2) * 0.5, ddy = Math.max(0, Math.abs(y - s.cy) - s.h / 2);
        const v = Math.exp(-(ddx + ddy) / 2.2);
        if (v > spill) { spill = v; sc = s.col; }
      }
      if (k === 4) {
        const v = clamp(0.35 + (y / VY) * 0.5 + (fbm(x * 0.1 + t * 0.05, y * 0.3, 2, 4) - 0.5) * 0.4);
        g.set(x, y, v > 0.6 ? "▓" : "▒", SKY(v));
      } else if (k === 3) {
        // the bright cross street at the end, with a lone figure walking
        const d = Math.abs(x + 0.5 - VX) / 9;
        if (y < VY - 2) {
          // the building across the street, with small lit windows
          const w = (x % 3 === 1) && (y % 2 === 0) && hash(x, y) > 0.35;
          g.set(x, y, w ? "▪" : "▓", w ? WIN(1) : WALL(0.62 + (y - (VY - 6)) * 0.06));
        } else {
          const v = clamp(1 - d * 0.45 - (VY - y) * 0.08 + (fbm(x * 0.3, y * 0.5 + t * 0.3, 2, 2) - 0.5) * 0.2);
          g.set(x, y, y === VY + 1 ? "▀" : v > 0.6 ? "█" : "▓", END(v));
        }
      } else if (k === 2) {
        const zr = z, s = side[i];
        const endLit = Math.exp(-(ZEND - zr) / 2.2);
        let v = 0.5 + endLit * 0.3 - (zr < 2.5 ? (2.5 - zr) * 0.12 : 0);
        let ch = "▓";
        // storefronts at street level, windows above, storey ledges between
        const col = Math.floor(zr / 1.6), zf = zr % 1.6;
        const Yf = (Y + CAM) % 2;
        const store = zr > 2.4 && Y < -0.1 && Y > -1.2 && zf > 0.25 && zf < 1.35;
        const win = zr > 2.2 && Y > 0.7 && zf > 0.55 && zf < 1.1 && Yf > 0.75 && Yf < 1.5;
        if (Math.abs(Y + CAM) < 0.05 * zr || Math.abs(Y - TOP) < 0.06 * zr) { g.set(x, y, "▄", WALL(0.95)); continue; }
        if (store) {
          const on = hash(col, s + 7) > 0.3;
          g.set(x, y, on ? "█" : "▓", on ? WIN(hash(col, s) > 0.5 ? 1 : 0) : WALL(0.1));
          continue;
        }
        if (win) {
          const lit = hash(col * 13 + Math.floor((Y + CAM) / 2), s + 3) > 0.45;
          if (lit) { g.set(x, y, "█", WIN(hash(col, Math.floor(Y)) > 0.5 ? 1 : 0)); continue; }
          v -= 0.3; ch = "█";
        } else if (Yf < 0.12 * Math.max(1, zr * 0.5)) { v += 0.25; ch = "▀"; }
        else if (zf < 0.06 * zr) { v -= 0.18; ch = "▌"; }
        if (spill > 0.45) g.set(x, y, ch, sc(0.1 + (spill - 0.45) * 0.9));
        else g.set(x, y, ch, WALL(v));
      }
    }

    // converging lines: wall base, storey ledges and roofline on both sides
    for (const sd of [-1, 1]) {
      for (const [Yl, c] of [[-CAM, 0.98], [0.5, 0.7], [2.5, 0.7], [TOP, 0.98]]) {
        const x0 = sd < 0 ? 0 : VX + 8, x1 = sd < 0 ? VX - 8 : cols - 1;
        for (let x = x0; x <= x1; x++) {
          const zz = HW * FX / Math.abs(x + 0.5 - VX);
          if (zz > ZEND) continue;
          const yy = Math.round(VY - (Yl / zz) * FY);
          if (yy < 0 || yy >= rows) continue;
          const kk = kind[x + yy * cols];
          if (kk === 2 || Yl === -CAM || Yl === TOP) g.set(x, yy, Yl === TOP ? "▀" : "▄", WALL(c));
        }
      }
    }

    // a figure crossing the lit street at the end
    const fx = Math.round(VX - 7 + ((t * 1.6) % 16));
    if (fx > VX - 7 && fx < VX + 7) {
      g.set(fx, VY - 3, "●", DARK(0)); g.set(fx, VY - 2, "█", DARK(0)); g.set(fx, VY - 1, "█", DARK(0));
      g.set(fx + ((Math.floor(t * 4) % 2) ? 0 : -1), VY, "▌", DARK(0)); g.set(fx + ((Math.floor(t * 4) % 2) ? 1 : 0), VY, "▐", DARK(0));
    }

    // sagging cables across the alley
    for (let c = 0; c < 2; c++) {
      const yy = 1 + c * 3;
      for (let x = 22 + c * 6; x <= 78 - c * 6; x++) {
        const u = (x - 50) / (28 - c * 6);
        g.set(x, Math.round(yy + (1 - u * u) * 2.2), "─", DARK(1));
      }
    }

    // signs
    for (const s of signs) {
      const on = s.on;
      const frame = s.col(on ? 0.75 : 0.2), fill = s.col(0), lit = s.col(on ? 0.98 : 0.25);
      g.fill(s.x, s.y, s.w, s.h, " ", fill);
      for (let yy = s.y; yy < s.y + s.h; yy++) for (let xx = s.x; xx < s.x + s.w; xx++) g.set(xx, yy, "▒", fill);
      g.box(s.x, s.y, s.w, s.h, "double", frame);
      if (s.big) {
        let cx = s.x + 2;
        for (const c of s.text) {
          const rws = F[c].split("│");
          rws.forEach((row, rr) => { for (let j = 0; j < row.length; j++) if (row[j] !== " ") g.set(cx + j, s.y + 2 + rr, "█", lit); });
          cx += rws[0].length + 1;
        }
      } else if (s.vert) {
        for (let j = 0; j < s.text.length; j++) { g.set(s.x + 1, s.y + 2 + j, "█", s.col(0.6)); g.set(s.x + 2, s.y + 2 + j, s.text[j], lit); g.set(s.x + 3, s.y + 2 + j, "█", s.col(0.6)); }
        g.set(s.x + 2, s.y + 1, "═", frame); g.set(s.x + 2, s.y + 7, "═", frame);
      } else {
        g.text(s.x + Math.floor((s.w - s.text.length) / 2), s.y + 1, s.text, lit);
      }
      // bracket to the wall
      const wx = s.x < VX ? s.x - 1 : s.x + s.w;
      g.set(wx, s.y + 1, "═", DARK(1));
    }

    // wet ground: every floor cell mirrors what stands above it, rippled by the rain
    for (let y = VY; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      if (kind[i] !== 1) continue;
      const pd = puddle[i] > 0.5;
      const rip = Math.round(Math.sin(y * 2.1 + t * 5 + x * 0.15) * (pd ? 1 : 1.6));
      const sy = src[i], sx = clamp(x + rip, 0, cols - 1);
      if (sy < 0) { g.set(x, y, "▒", FLOOR(0.3)); continue; }
      const j = sx + sy * cols;
      const c = g.co[j], c0 = g.ch[j];
      const near = (y - VY) / (rows - VY);
      if (EMIT.has(c) && c0 !== "░" && c0 !== "▒" && c0 !== "/") {
        const solid = c0 === "█" || c0 === "▓";
        g.set(x, y, pd ? (solid ? "▓" : "▒") : (solid ? "▒" : "░"), EMIT.get(c));
      } else {
        const line = !pd && Math.floor(hz[i] * 2.2) % 2 === 0;
        g.set(x, y, pd ? "▓" : line ? "▒" : "▓", FLOOR(clamp(0.15 + near * 0.3 + (pd ? 0.15 : 0))));
      }
    }

    // steam rising from a grate on the right
    const gx = 70, gy = 29;
    for (let y = 12; y < gy; y++) {
      const up = gy - y;
      const cx = gx + up * 0.35 + Math.sin(t * 0.9 + up * 0.25) * 1.5;
      const wdt = 1.5 + up * 0.45;
      for (let x = Math.floor(cx - wdt * 2); x <= cx + wdt * 2; x++) {
        const d = Math.abs(x - cx) / (wdt * 2);
        if (d > 1) continue;
        const n = fbm(x * 0.18, y * 0.35 + t * 1.2, 3, 21);
        const v = (1 - d) * (n + 0.4) * clamp(1.5 - up / 15);
        if (v > 0.3 && !mask[x + y * cols]) g.set(x, y, v > 0.6 ? "▓" : v > 0.45 ? "▒" : "░", STEAM(v));
      }
    }
    g.text(gx - 3, gy, "▄▀▄▀▄▀▄", DARK(1));

    // rain, with splashes on the ground
    for (const d of drops) {
      const y = (d.y + t * d.sp) % (rows + 3) - 2;
      const x = Math.round((d.x - y * 0.25) % (cols + 12)) - 4;
      const yi = Math.floor(y);
      if (!mask[x + yi * cols]) g.set(x, yi, "/", RAIN(d.near ? 1 : 0));
      if (d.near && !mask[x + 1 + (yi - 1) * cols]) g.set(x + 1, yi - 1, "/", RAIN(0));
    }
    for (let j = 0; j < 14; j++) {
      const cyc = Math.floor(t * 6 + j * 0.37);
      const sx = Math.floor(hash(cyc, j) * cols), sy = 20 + Math.floor(hash(cyc, j + 50) * (rows - 20));
      if (kind[sx + sy * cols] === 1) g.set(sx, sy, hash(cyc, j + 9) > 0.5 ? "o" : "°", RAIN(1));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"desert-buttes-road":()=>{
/* desert-buttes-road: a straight road running toward giant red sandstone buttes in the desert, a car driving it, hand-built.
 * Painted once: the big sky, the three famous buttes and mesas on the horizon with their talus skirts,
 * the red desert with sage and the long straight road narrowing to a point. Each frame drives a car up
 * the road with a dust trail, drifts cloud shadows over the land and adds cloud and a hawk. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, BUTTE = 2, LAND = 3, ROAD = 4;
const HOR = 66, VX = 96;

const base = new Canvas();
base.sky([[0, "#2e6ab8"], [0.6, "#7aa8dc"], [1, "#d8e4f0"]], SKY, 0, HOR + 1);
// the buttes: sheer-sided towers on talus skirts, lit warm from the left
const butte = (cx, hw, top, skirt) => {
  for (let x = Math.floor(cx - hw - skirt); x <= cx + hw + skirt; x++) {
    const d = Math.abs(x - cx), cap = d < hw ? top : top + (d - hw) * (HOR - top) / skirt;
    for (let y = Math.floor(cap); y <= HOR; y++) {
      const face = d < hw, lit = clamp(0.8 - (x - cx + hw) / (2 * hw) * 0.7);
      const strata = Math.sin(y * 1.1) > 0.7 ? 0.12 : 0;
      base.put(x, y, face ? mix(mix(hex("#b85a3a"), hex("#ff9a5a"), lit), hex("#7a3a2a"), strata) : mix(hex("#d07a52"), hex("#9a4a32"), clamp((y - cap) / 14)), BUTTE);
    }
  }
};
butte(36, 9, 34, 16); butte(70, 5, 30, 12); butte(150, 14, 38, 18); butte(118, 4, 46, 8);
// the desert: red earth and grey-green sage, darker toward us
base.rect(0, HOR, W, H, (x, y) => {
  const u = (y - HOR) / (H - HOR), n = fbm(x / 4, y / 2, 3, 6);
  return mix(mix(hex("#e89a6a"), hex("#a85a3a"), clamp(u)), hex("#8a9a6a"), n > 0.6 ? 0.5 : 0);
}, LAND);
// the road narrowing to the vanishing point, its centre line
base.poly([[VX - 1, HOR], [VX + 1, HOR], [W * 0.7, H], [W * 0.3, H]], (x, y) => mix(hex("#7a7a82"), hex("#4a4a52"), (y - HOR) / 42), ROAD);
for (let y = HOR + 1; y < H; y++) if (Math.floor(Math.pow(y - HOR, 0.6) * 2) % 2 === 0) base.rect(VX - 0.5, y, VX + 0.5 + (y - HOR) / 40, y + 1, "#ffe08a", ROAD);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#e8f0f8", "#d83a3a", "#1e1a1e", "#f4c8a0"] });

const meta = {
  slug: "desert-buttes-road",
  name: "Desert Buttes Road",
  category: "landscapes",
  note: "A straight road runs toward giant red sandstone buttes across the desert as a red car drives it trailing dust, cloud shadows sliding over the land.",
  tags: ["monument-valley", "desert", "road-trip", "buttes", "utah", "arizona", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.1, 0.18, 7, "#ffffff", 1.2, "#e8f0f8"], [0.5, 0.12, 6, "#ffffff", 0.9, "#e8f0f8"], [0.85, 0.26, 5, "#ffffff", 1.5, "#e8f0f8"]], SKY);
    // cloud shadows sliding across the desert
    for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
      const n = fbm(x / 24 - t * 0.04, y / 6, 2, 3);
      if (n > 0.6) f.add(x, y, "#7a3a2a", (n - 0.6) * 1.2, LAND);
    }
    // the car: a small red car driving away up the road, shrinking, dust behind
    const p = (t % 14) / 14, z = 1 + p * 12, s = 1 / z, y = HOR + 40 * s, x = VX + 6 * s;
    if (p < 0.9) {
      for (let k = 1; k < 10; k++) f.add(x + (Math.sin(k) * 2) * s, y + k * 1.4 * s, "#f4c8a0", (1 - k / 10) * 0.5);
      f.rect(x - 5 * s, y - 4 * s, x + 5 * s, y, "#d83a3a"); f.rect(x - 3 * s, y - 6 * s, x + 3 * s, y - 4 * s, "#1e1a1e");
    }
    // a hawk circling
    const a = t * 0.4, hx = 60 + Math.cos(a) * 18, hy = 20 + Math.sin(a) * 4;
    for (let k = -3; k <= 3; k++) f.add(hx + k, hy - (Math.abs(k) > 1 ? 1 : 0), "#1e1a1e", 1, SKY);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"desert-camp-milky-way":()=>{
/* desert-camp-milky-way: a desert camp under the arch of the Milky Way, tents glowing and a fire burning among the dunes, hand-built.
 * Painted once: the deep night sky with its stars and the bright band of the galaxy arching across it,
 * dark lanes of dust through the band, moonlit dunes in soft ridges, the camp's tents lit from inside,
 * resting camels. Each frame flickers the campfire and lifts its sparks and smoke, walks a figure with
 * a lantern between the tents, sends a shooting star across and wheels the sky slowly. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, shootingStar, smoke, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, DUNE = 2, CAMP = 3;
const HOR = 66, FX = 96, FY = 90;

const base = new Canvas();
base.sky([[0, "#141a34"], [0.7, "#2a3458"], [1, "#4a4a6a"]], SKY, 0, HOR + 1);
// the galaxy: a glowing band arching across the sky, mottled, with dark dust lanes along its middle
const band = (x) => 70 - Math.sin((x / W) * Math.PI) * 58;
for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) {
  const d = Math.abs(y - band(x)), n = fbm(x / 6, y / 4, 4, 3), glow = clamp(1 - d / (14 + n * 6)), lane = Math.abs(y - band(x) + 2 + (n - 0.5) * 8) < 2.2 && n > 0.4;
  if (glow > 0) base.add(x, y, lane ? "#2a2a44" : mix(hex("#c8c0e8"), hex("#fff0d8"), n), glow * (0.35 + n * 0.55), SKY);
}
// stars: thick near the band, sparse away from it
for (let i = 0; i < 420; i++) {
  const x = (Math.sin(i * 91.17) * 0.5 + 0.5) * W, y = ((Math.sin(i * 47.31) * 0.5 + 0.5) * HOR) | 0, near = Math.abs(y - band(x)) < 16;
  if (!near && i % 3) continue;
  base.put(x, y, i % 5 ? "#fff8e8" : "#c8d4ff", SKY);
}
// moonlit dunes in soft overlapping ridges
for (const [y0, amp, fq, seed, lit, sh] of [[HOR, 4, 1.4, 1, "#7a7494", "#4e4c6c"], [74, 6, 1.1, 4, "#948cac", "#5e5880"], [88, 8, 0.8, 7, "#a8a0bc", "#6a6488"]]) {
  for (let x = 0; x < W; x++) {
    const c = y0 - amp * Math.sin((x / W) * Math.PI * fq * 2 + seed) - fbm(x / 30, seed, 2, seed) * 3, slope = Math.cos((x / W) * Math.PI * fq * 2 + seed);
    for (let y = Math.floor(c); y < H; y++) base.put(x, y, mix(mix(hex(lit), hex(sh), clamp(0.5 + slope * 0.6)), hex("#4a4868"), clamp((y - c) / 40)), DUNE);
  }
}
// the camp: tents in a crescent, canvas lit warm from inside, open doors glowing
for (const [x, y, w] of [[60, 86, 14], [78, 82, 12], [116, 82, 12], [134, 86, 14]]) {
  base.poly([[x - w / 2, y], [x + w / 2, y], [x + w / 4, y - w * 0.55], [x - w / 4, y - w * 0.55]], (xx, yy) => mix(hex("#f8c890"), hex("#c88a68"), clamp((xx - x + w / 2) / w)), CAMP);
  base.rect(x - 2, y - 5, x + 2, y, "#ffe4a8", CAMP);
}
for (const [x, y] of [[30, 100], [166, 98]]) { base.ellipse(x, y - 3, 6, 3, "#2a2638", CAMP); base.ellipse(x - 1, y - 6, 2.6, 1.6, "#2a2638", CAMP); base.line(x + 5, y - 3, x + 8, y - 9, "#2a2638", 2, CAMP); base.rect(x + 7, y - 10, x + 11, y - 8, "#2a2638", CAMP); }

balance(base, 0.35);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#fff4c8", "#ffd27a", "#ffa04a", "#f86a3a", "#c8c0d0", "#2a2638", "#e8c8a0"] });

const meta = {
  slug: "desert-camp-milky-way",
  name: "Desert Camp Milky Way",
  category: "landscapes",
  note: "The Milky Way arches over a desert camp among moonlit dunes, tents glowing warm and a campfire throwing sparks as a figure with a lantern walks between them.",
  tags: ["milky-way", "desert", "camp", "stars", "campfire", "night", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    shootingStar(f, t, { period: 13, y: 10, only: SKY });
    // the fire: flames licking up, its glow on the sand, sparks rising and a thread of smoke
    f.glow(FX, FY - 1, 2, 12, "#ffa04a", 0.35, DUNE);
    for (let k = 0; k < 7; k++) {
      const h = 3 + Math.abs(Math.sin(t * 9 + k * 1.7)) * 4, x = FX - 3 + k;
      for (let j = 0; j < h; j++) f.put(x + Math.round(Math.sin(t * 7 + j + k) * 0.6), FY - j, j < h * 0.4 ? "#fff4c8" : j < h * 0.75 ? "#ffd27a" : "#f86a3a");
    }
    f.rect(FX - 4, FY, FX + 4, FY + 1, "#2a2638");
    for (let k = 0; k < 6; k++) { const s = ((t * 0.7 + k / 6) % 1), x = FX + Math.sin(k * 3 + t) * 3 + s * 4, y = FY - 6 - s * 26; f.add(x, y, "#ffd27a", 1 - s); }
    smoke(f, t, FX + 1, FY - 8, { c: "#c8c0d0", n: 6, rise: 6, drift: 2, size: 2, a: 0.3, seed: 2 });
    // a figure with a lantern walking from tent to tent and back (24 s)
    const p = (t % 24) / 24, u = p < 0.5 ? p * 2 : 2 - p * 2, x = lerp(64, 132, u), y = 92 - Math.sin(u * Math.PI) * 2;
    person(f, x, y, { body: "#e8c8a0", head: "#c8c0d0", legs: "#2a2638", step: Math.floor(t * 3) });
    f.glow(x + 2, y - 2, 0, 4, "#ffd27a", 0.5); f.put(x + 2, y - 2, "#fff4c8");
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"desert-dunes":()=>{
/* desert-dunes: rolling sand dunes under a hot sky, sand streaming off the crests. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#2f6fb6", "#6aa3d4", "#b9d3df", "#f5dfae", "#ffe9c2"], 12));
const SUN = grp(gradient(["#fff0b8", "#ffffff"], 3));
const LIT = grp(gradient(["#d98d4a", "#f0b462", "#ffd58a", "#fff0c4"], 8));
const SHD = grp(gradient(["#5a2a1c", "#8a4428", "#b4643a"], 6));
const BLOW = grp(gradient(["#a8683a", "#d29a5a", "#ecc48a"], 3));

const meta = {
  slug: "desert-dunes",
  name: "Desert Dunes",
  category: "landscapes",
  note: "Rolling sand dunes bake under a blazing sky while the wind lifts sand off every crest.",
  tags: ["desert", "dunes", "sand", "landscape", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
// skewed triangle wave: long gentle windward slope, short steep lee face
const dune = (u) => { const f = u - Math.floor(u); return f < 0.72 ? f / 0.72 : (1 - f) / 0.28; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const L = 4;
  const base = [15, 20, 26, 33], amp = [3, 5, 7, 9], wl = [26, 34, 44, 60], drift = [0.4, 0.7, 1.1, 1.6];
  const ridge = Array.from({ length: L }, () => new Float32Array(cols + 2));
  const owner = new Int8Array(cols * rows);
  const crest = Array.from({ length: L }, () => new Int16Array(cols));
  const sx = cols * 0.2, sy = 5;

  return (t) => {
    g.clear();
    for (let i = 0; i < L; i++) for (let x = 0; x < cols + 2; x++) {
      const u = (x - 1 + t * drift[i]) / wl[i] + i * 0.37;
      ridge[i][x] = base[i] - amp[i] * (0.8 * dune(u) + 0.2 * noise2(u * 3, i, 7)) + 2;
    }
    for (let i = 0; i < L; i++) {
      let c = -99;
      const R = ridge[i];
      for (let x = 0; x < cols; x++) {
        if (R[x + 1] < R[x] && R[x + 1] <= R[x + 2]) c = x;
        crest[i][x] = c;
      }
    }
    owner.fill(-1);
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++)
      for (let i = L - 1; i >= 0; i--) if (y >= ridge[i][x + 1]) { owner[x + y * cols] = i; break; }
    // sky and sun with heat shimmer near the horizon
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (owner[x + y * cols] >= 0) continue;
      const d = Math.hypot((x - sx) / 2, y - sy);
      const shimmer = y > 9 ? Math.sin(x * 0.5 + t * 6 + y) * 0.06 : 0;
      const v = clamp(0.1 + (y / 16) * 0.75 + Math.exp(-d / 8) * 0.5 + shimmer + (fbm(x * 0.05 - t * 0.05, y * 0.3, 2, 4) - 0.5) * 0.15);
      if (d < 3.4) g.set(x, y, "█", SUN(1 - d / 3.4));
      else g.set(x, y, d < 6 ? "▓" : sh(0.45 + v * 0.55), SKY(Math.max(v, d < 6 ? 0.95 : 0)));
    }
    // dunes, lit on the sun-facing slope, ripples on the windward side
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
      const i = owner[x + y * cols];
      if (i < 0) continue;
      const R = ridge[i];
      const s = R[x + 2] - R[x];            // > 0 means the face falls to the right, away from the sun
      const depth = y - R[x + 1];
      const far = (L - 1 - i) * 0.12;
      const dc = x - crest[i][x];
      if (dc >= 0 && dc < wl[i] * 0.6 && depth < 0.5 + dc * 0.9 && s > -0.2) {
        const v = clamp(0.25 + far + depth * 0.05 + (noise2(x * 0.3, y * 0.6, 3) - 0.5) * 0.3);
        g.set(x, y, sh(0.55 + v * 0.45), SHD(v));
      } else {
        const rip = Math.sin(x * 0.55 + y * 2.2 - depth * 0.8 + t * 0.4 * drift[i]);
        const v = clamp(0.45 + far - s * 0.6 + rip * 0.12 - depth * 0.05 + (noise2(x * 0.2, y * 0.5, 9) - 0.5) * 0.2);
        g.set(x, y, rip > 0.6 ? "▓" : "█", LIT(v));
      }
    }
    // sand streaming off the crests in gusts
    for (let i = 0; i < L; i++) {
      const R = ridge[i];
      for (let x = 1; x < cols; x++) {
        if (!(R[x + 1] < R[x] && R[x + 1] <= R[x + 2])) continue;
        const cy = R[x + 1], len = 8 + i * 4;
        for (let k = 0; k < len; k++) {
          const gust = fbm(k * 0.25 - t * 3, i * 5 + x * 0.1, 2, 13);
          const fade = 1 - k / len;
          if (gust * fade > 0.22) {
            const py = cy - 1 - k * 0.12 + Math.sin(k * 0.6 - t * 5) * 0.6;
            g.set(x + k, py, gust * fade > 0.36 ? "█" : "▓", BLOW(fade));
          }
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"desert-oasis-palms":()=>{
/* desert-oasis-palms: a ring of date palms around a turquoise pool deep in golden dunes, a traveller leading camels down to the water, hand-built.
 * Painted once: the hot pale sky, great dunes with sharp crests and shadowed lee faces, the green pool
 * fringed with reeds and mirrored palms, and the palms themselves. Each frame walks the traveller and
 * camels down the dune, blows sand off the crests, sways the palms, ripples the pool and flies a hawk. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, palm, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, DUNE = 2, POOL = 3, REED = 4;

const base = new Canvas();
base.sky([[0, "#7aa8d8"], [0.7, "#d8e0e0"], [1, "#f4ead4"]], SKY, 0, 60);
// the dunes: sharp crests, lit faces gold, lee faces in warm shadow
const DUNES = [[56, 18, 150, 0.55, "#fce4b4", "#e8b88c"], [66, 26, 40, 0.4, "#fcdca4", "#e4b084"], [80, 20, 170, 0.5, "#f8d49c", "#dca87c"]];
for (const [base0, h, cx, k, lit, sh] of DUNES) {
  const crest = (x) => { const u = (x - cx) / (W * k); return base0 - h * Math.exp(-u * u * 3) - fbm(x / 20, base0, 2, 3) * 3; };
  for (let x = 0; x < W; x++) {
    const c = crest(x), py = crest(cx);
    // the slip face: everything right of the ridge line running down from the peak lies in shadow
    for (let y = Math.floor(c); y < H; y++) { const ridge = cx + (y - py) * 1.1 + Math.sin(y / 5) * 2, lee = clamp((x - ridge) / 3 + 0.5); base.put(x, y, mix(mix(hex(lit), hex(sh), lee), hex("#d8b080"), clamp((y - c) / 40) * 0.5), DUNE); }
  }
}
// the oasis pool, mirrored sky, reeds round its edge
for (let y = 82; y < 100; y++) for (let x = 50; x < 150; x++) {
  const d = Math.hypot((x - 100) / 46, (y - 91) / 7) + fbm(x / 8, y / 3, 2, 4) * 0.12;
  if (d < 1) base.put(x, y, mix(hex("#b8ece0"), hex("#6ac0c4"), clamp((y - 84) / 14)), POOL);
  else if (d < 1.15) base.put(x, y, noise2(x, y, 3) > 0.4 ? hex("#7aa050") : hex("#5a8040"), REED);
}

balance(base, 0.3);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#2a2420", "#3a5a2a", "#5a7a3a", "#5a3a28", "#3a6aa8", "#e8c8a0", "#fff4dc"] });

const meta = {
  slug: "desert-oasis-palms",
  name: "Desert Oasis Palms",
  category: "landscapes",
  note: "Date palms ring a turquoise pool deep in the golden dunes as a traveller leads camels down to the water and the wind lifts sand off the crests.",
  tags: ["oasis", "desert", "palms", "dunes", "sahara", "camels", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const PALMS = [[56, 88, 22, 0.3], [70, 84, 28, -0.1], [84, 83, 18, 0.2], [122, 83, 24, -0.25], [138, 86, 30, 0.15], [148, 90, 20, -0.3]];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // sand streaming off the dune crests in the wind
    for (const [base0, h, cx] of DUNES.slice(0, 2)) for (let k = 0; k < 24; k++) { const s = ((t * 0.6 + k / 24) % 1), x = cx - 4 + s * 30 + Math.sin(k) * 3, y = base0 - h - 1 - s * 4 + Math.sin(k * 2) * 1.5; f.add(x, y, "#fff4dc", (1 - s) * 0.55); }
    // the palms' reflections, then the palms swaying
    for (const [x, y, h, lean] of PALMS) palm(f, x, y, h, { c: "#3a5a2a", lean, sway: Math.sin(t * 0.9 + x) * 1.4 });
    for (let x = 50; x < 150; x++) for (let y = 84; y < 100; y++) if (f.maskAt(x, y) === POOL) { const src = f.get(x, 2 * 84 - y - 4); if (src[1] < 110) f.add(x, y, "#3a5a2a", 0.4, POOL); }
    // ripples on the pool where a camel drinks
    for (let k = 0; k < 16; k++) { const r = ((t * 3) % 10) + 1, a = (k / 16) * Math.PI * 2; f.add(108 + Math.cos(a) * r * 2, 86 + Math.sin(a) * r * 0.4, "#ffffff", 0.45 * (1 - r / 11), POOL); }
    // the traveller and two camels coming down the dune to the water (30 s)
    const p = Math.min(1, (t % 36) / 28);
    for (let i = 0; i < 3; i++) {
      const u = clamp(p - i * 0.08), x = lerp(186, 112, u) + i * 0, y = lerp(56, 84, u) + 0, step = u < 1 ? Math.floor(t * 3 + i) : 0;
      const xx = Math.round(x + i * 10), yy = Math.round(y + i * 1);
      if (i === 0) { f.rect(xx, yy - 6, xx + 1, yy - 1, "#fff4dc"); f.rect(xx, yy - 8, xx + 1, yy - 6, "#3a6aa8"); f.put(xx + (step % 2), yy, "#2a2420"); continue; }
      f.ellipse(xx, yy - 6, 4, 2, "#5a3a28"); f.ellipse(xx, yy - 8, 2, 1.4, "#5a3a28");
      f.line(xx - 3, yy - 6, xx - 6, yy - 10, "#5a3a28", 1); f.rect(xx - 8, yy - 11, xx - 5, yy - 10, "#5a3a28");
      for (const [lx, ph] of [[-3, 0], [-1, 1], [2, 1], [3, 0]]) f.line(xx + lx, yy - 5, xx + lx + ((step + ph) % 2 ? 1 : -1), yy, "#5a3a28", 1);
    }
    // a hawk circling high
    const ha = t * 0.4, hx = 60 + Math.cos(ha) * 30, hy = 14 + Math.sin(ha) * 5;
    f.put(hx, hy, "#2a2420"); f.put(hx - 1, hy, "#2a2420"); f.put(hx + 1, hy, "#2a2420"); f.put(hx - 2, hy - 1, "#2a2420"); f.put(hx + 2, hy - 1, "#2a2420");
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"elephants-at-waterhole":()=>{
/* elephants-at-waterhole: a herd of elephants walking down to a waterhole on the golden savanna, flat-topped acacias behind, hand-built.
 * Painted once: the warm late-afternoon sky, the far blue hills, the long grass plain with its acacias,
 * the waterhole holding the sky, and the bank of trampled earth. Each frame walks the herd across behind
 * the water, swings their trunks, has one at the edge drink and another spray water over its back,
 * drifts clouds and flies birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, puffs, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, PLAIN = 3, TREE = 4, WATER = 5, BANK = 6;
const HOR = 56;

const base = new Canvas();
base.sky([[0, "#6a9ad0"], [0.6, "#e8d0b0"], [1, "#ffe0a8"]], SKY, 0, HOR + 1);
base.ridge({ base: 0.5, amp: 0.05, f: 2, seed: 6, top: "#9aa0b8", bot: "#8a90a8", depth: 8, m: HILL });
// the grass plain, golden, streaked
base.rect(0, HOR, W, H, (x, y) => mix(hex("#f0d090"), hex("#c8a060"), clamp((y - HOR) / 50 + (Math.sin(x * 0.8 + y * 3) > 0.7 ? 0.12 : 0) + fbm(x / 8, y / 3, 2, 5) * 0.2)), PLAIN);
// acacias: thin trunks, flat spreading crowns
for (const [x, y, r] of [[22, HOR + 2, 14], [150, HOR + 1, 10], [178, HOR + 3, 16], [70, HOR, 7]]) {
  base.line(x, y, x - 2, y - r * 0.9, "#3a2e26", 1, TREE); base.line(x, y - r * 0.5, x + r * 0.4, y - r * 0.9, "#3a2e26", 1, TREE);
  for (let k = 0; k < 3; k++) base.ellipse(x - r * 0.3 + k * r * 0.35, y - r * 0.95 - (k === 1 ? 1 : 0), r * 0.55, 1.8, mix(hex("#5a7a3a"), hex("#3a5a2a"), k / 2), TREE);
}
// the waterhole: an oval of sky-blue water, a ring of dark mud around it
for (let y = 74; y < 100; y++) for (let x = 40; x < 170; x++) {
  const d = Math.hypot((x - 104) / 60, (y - 86) / 10) + fbm(x / 10, y / 4, 2, 3) * 0.15;
  if (d < 1.12) base.put(x, y, d < 1 ? mix(hex("#c8dcec"), hex("#8ab0d0"), clamp((y - 76) / 20)) : hex("#8a6a4a"), d < 1 ? WATER : BANK);
}

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#a8a09c", "#7a706c", "#5a5250", "#eef6ff", "#2a2420"] });

const meta = {
  slug: "elephants-at-waterhole",
  name: "Elephants At Waterhole",
  category: "landscapes",
  note: "Elephants gather at a waterhole on the golden savanna, one drinking and one spraying water over its back, as the rest of the herd walks past under the flat-topped acacias.",
  tags: ["elephants", "savanna", "waterhole", "safari", "acacia", "wildlife", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// an elephant side-on, facing right: body, head, big ear, trunk swinging, four legs stepping
function elephant(f, x, y, s, step, swing, spray, t) {
  const c = "#a8a09c", d = "#7a706c";
  f.ellipse(x, y - 9 * s, 9 * s, 6 * s, c);
  f.ellipse(x - 2 * s, y - 12 * s, 6 * s, 3 * s, "#b8b0aa");
  f.ellipse(x + 9 * s, y - 11 * s, 4 * s, 4.5 * s, c);
  f.ellipse(x + 7 * s, y - 10 * s, 3 * s, 4.5 * s, d);
  const tx = x + 12 * s + swing * s, ty = y - 2 * s;
  f.line(x + 12 * s, y - 9 * s, tx, ty, c, Math.max(1, Math.round(2 * s)));
  f.put(x + 10 * s, y - 12 * s, "#2a2420");
  for (const [lx, ph] of [[-6, 0], [-3, 1], [3, 1], [6, 0]]) { const lift = (step + ph) % 2 ? 1 : 0; f.rect(x + lx * s - s, y - 5 * s, x + lx * s + s, y - lift, lx % 2 ? d : c); }
  f.line(x - 9 * s, y - 9 * s, x - 11 * s, y - 4 * s, d, 1);
  if (spray) for (let k = 0; k < 18; k++) { const a = -1.2 - (k / 18) * 1.8, r = (t * 6 + k * 1.7) % 14; f.add(tx + Math.cos(a) * r, ty - 2 + Math.sin(a) * r * 1.2 + r * r * 0.03, "#eef6ff", 0.8 * (1 - r / 14)); }
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.3, 0.12, 5, "#ffffff", 0.5, "#e8d8d0"], [0.8, 0.2, 4, "#ffffff", 0.4, "#e8d8d0"]], SKY);
    // the herd crossing the plain behind the water, one after another, wrapping round (50 s)
    for (const [i, s, yy] of [[0, 0.8, 76], [1, 0.75, 75], [2, 0.45, 77], [3, 0.8, 76]]) {
      const x = ((t * 4 + i * 26 + 40) % (W + 80)) - 40;
      elephant(f, Math.round(x), yy, s, Math.floor(t * 2 + i), Math.sin(t * 1.6 + i) * 2, false, t);
    }
    // two standing at the water's edge: one dipping its trunk to drink, the other spraying its back (8 s)
    const sp = (t % 8) / 8;
    elephant(f, 60, 92, 1.2, 0, sp < 0.5 ? 1 : 3, sp > 0.55 && sp < 0.95, t);
    elephant(f, 136, 96, 1.1, 0, Math.sin(t * 0.8) * 2 + 2, false, t);
    // ripples spreading from the drinking trunk
    for (let k = 0; k < 20; k++) { const r = ((t * 4) % 12) + 2, a = (k / 20) * Math.PI * 2; f.add(152 + Math.cos(a) * r * 1.8, 92 + Math.sin(a) * r * 0.4, "#ffffff", 0.5 * (1 - r / 14), WATER); }
    birds(f, t, { n: 6, y: 22, period: 17, c: "#2a2420", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"fjord-ferry-passage":()=>{
/* fjord-ferry-passage: a ferry sailing up a deep fjord between vertical cliffs, waterfalls ribboning down and a red farmhouse on a ledge, hand-built.
 * Painted once: the bright sky, cliff walls plunging on both sides fading into blue distance, ribbon
 * waterfalls, a green ledge with a red farmhouse, and the dark still fjord mirroring the walls. Each
 * frame sails the ferry up the fjord with its wake, pours the waterfalls and flies gulls. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, falls, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CLIFF = 2, FALL = 3, LEDGE = 4, FJORD = 5;
const WL = 70;

const base = new Canvas();
base.sky([[0, "#4a8ad8"], [0.7, "#a8cce8"], [1, "#e4ecf0"]], SKY, 0, 40);
// the far end of the fjord: hazy mountains closing it, snow on top
base.ridge({ base: 0.34, amp: 0.08, f: 4, seed: 11, top: "#e8eef4", bot: "#b8c4d8", depth: 10, m: CLIFF });
base.rect(0, 52, W, WL, (x, y) => mix(hex("#b8c4d8"), hex("#9aa8c0"), (y - 52) / 18), CLIFF);
// cliff walls: near ones dark and steep, far ones blue in the haze, meeting toward the middle
for (const [side, depth] of [[-1, 2], [1, 2], [-1, 1], [1, 1], [-1, 0], [1, 0]]) {
  const edge = side < 0 ? [40, 66, 80][2 - depth] : [152, 126, 112][2 - depth], top = [6, 18, 30][2 - depth];
  const c1 = ["#5a6a5a", "#7a8a9a", "#a8b4c8"][2 - depth], c2 = ["#2e3e32", "#5a6a7a", "#8a98b0"][2 - depth];
  for (let x = 0; x < W; x++) {
    const inside = side < 0 ? x < edge + (WL - 20) * 0.1 : x > edge;
    if (!inside) continue;
    const d = side < 0 ? edge - x : x - edge;
    const t0 = top + Math.max(0, 10 - d) * 3 + fbm(x / 7, depth, 3, 4 + depth) * 6;
    for (let y = Math.floor(t0); y < WL; y++) base.put(x, y, mix(mix(hex(c1), hex(c2), clamp((y - t0) / 50)), hex("#ffffff"), y < t0 + 3 && depth === 2 ? 0 : 0), CLIFF);
  }
}
// two ribbon waterfalls down the near walls
for (const x of [24, 168]) base.rect(x, 12, x + 2, WL, "#3a4a42", FALL);
// a green ledge with a red farmhouse partway up the left wall
base.ellipse(30, 40, 12, 2.5, "#7aa85a", LEDGE);
base.rect(26, 33, 34, 39, "#c83a2a", LEDGE); base.poly([[25, 33], [35, 33], [30, 29]], "#4a3a32", LEDGE); base.rect(29, 35, 31, 37, "#ffffff", LEDGE);
// the fjord: dark green-blue, the walls mirrored
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1 + Math.round(Math.sin(y * 0.7 + x * 0.04) * 0.6)), hex("#1e3a4a"), clamp(0.4 + (y - WL) / 60)), FJORD);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#eef6ff", "#a9c8dc", "#c83a2a", "#1e1e2a", "#f4f0e8"] });

const meta = {
  slug: "fjord-ferry-passage",
  name: "Fjord Ferry Passage",
  category: "landscapes",
  note: "A ferry sails up a deep fjord between plunging cliff walls as ribbon waterfalls pour down them and a red farmhouse clings to a green ledge high above.",
  tags: ["norway", "fjord", "ferry", "cliffs", "waterfall", "nature", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    for (const x of [24, 168]) falls(f, t, x, x + 2, 12, WL + 1, { c: "#ffffff", c2: "#a9c8dc", speed: 24, only: FALL });
    // the ferry coming up the fjord toward the far end, shrinking (24 s)
    const p = (t % 24) / 24, s = lerp(1.3, 0.35, p), x = lerp(70, 98, p), y = lerp(100, 74, p);
    for (let k = 1; k < 16; k++) { const a = (1 - k / 16) * 0.5; f.add(x - k * 0.8 * s, y + k * 1.2 * s, "#f4f0e8", a, FJORD); f.add(x + 12 * s + k * 0.8 * s, y + k * 1.2 * s, "#f4f0e8", a, FJORD); }
    f.rect(x, y - 4 * s, x + 12 * s, y, "#ffffff"); f.rect(x, y - 1 * s, x + 12 * s, y, "#c83a2a");
    f.rect(x + 2 * s, y - 8 * s, x + 9 * s, y - 4 * s, "#f4f0e8"); f.rect(x + 7 * s, y - 11 * s, x + 9 * s, y - 8 * s, "#1e1e2a");
    birds(f, t, { n: 5, y: 26, period: 14, c: "#ffffff", only: [SKY, CLIFF], spread: 1.3 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"floating-islands":()=>{
/* floating-islands: grassy islands drifting above a sea of cloud, waterfalls spilling off their edges. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#2a6ac8", "#4a8ee0", "#7ab4f0", "#b4d8fa", "#e4f2ff"], 12));
const CLOUD = add(gradient(["#9ab4d8", "#c8daf0", "#eef6ff", "#ffffff"], 5));
const GRASS = add(["#2a7a2a", "#4aa83a", "#8ad25a", "#c4f07a"]);
const ROCK = add(gradient(["#1e1a24", "#3a2e34", "#6a5040", "#9a7652", "#c4a070"], 8));
const TREE = add(["#1a5a2a", "#2e8a3a", "#5ac04a", "#5a3a22"]);
const FALLS = add(["#8ac8f0", "#d0eeff", "#ffffff"]);
const FAR = add(["#7a9ac8", "#9ab8e0"]);

const meta = {
  slug: "floating-islands",
  name: "Floating Islands",
  category: "landscapes",
  note: "Grassy islands drift above a sea of cloud, waterfalls pouring off their edges into the mist below.",
  tags: ["fantasy", "sky", "islands", "waterfall", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(44);
  const seaY = 28;
  const islands = [
    { cx: 26, y: 13, w: 17, d: 13, ph: 0, falls: [1], trees: [-9, -3, 4] },
    { cx: 72, y: 8, w: 13, d: 10, ph: 2, falls: [-1], trees: [-4, 3, 7] },
    { cx: 86, y: 20, w: 7, d: 6, ph: 4, falls: [], trees: [0] },
    { cx: 50, y: 22, w: 6, d: 5, ph: 1, falls: [1], trees: [-1] },
  ].map((isl) => {
    const top = [], bot = [];
    for (let i = -isl.w; i <= isl.w; i++) {
      const u = Math.abs(i) / isl.w;
      top.push(Math.round((noise2(i * 0.3, isl.cx, 3) - 0.5) * 1.4 + u * u * 1.5));
      bot.push(Math.max(1, Math.round(isl.d * (1 - u ** 1.4) * (0.7 + 0.5 * noise2(i * 0.4, isl.cx, 9)))));
    }
    return { ...isl, top, bot };
  });
  const far = Array.from({ length: 3 }, () => [r() * cols, 4 + r() * 14, 2 + r() * 3]);
  return (t) => {
    g.clear();
    // open sky with drifting wisps
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.035 + t * 0.05, y * 0.18, 4, 2);
      const v = clamp(y / rows * 0.9 + (c > 0.6 ? (c - 0.6) * 2 : 0) + 0.05);
      g.set(x, y, c > 0.62 ? "█" : "▓", KEYS[SKY + clamp(Math.floor(v * 12), 0, 11)]);
    }
    // tiny distant islands in the haze
    for (const [fx, fy, fw] of far) {
      const yy = Math.round(fy + Math.sin(t * 0.4 + fx) * 0.5);
      for (let i = -fw * 2; i <= fw * 2; i++) {
        const dd = Math.round((1 - Math.abs(i) / (fw * 2)) * fw);
        for (let j = 0; j <= dd; j++) g.set(fx + i, yy + j, j === 0 ? "▄" : "▓", KEYS[FAR + (j === 0 ? 1 : 0)]);
      }
    }
    // islands: rocky undersides, grass caps, trees and waterfalls
    for (const isl of islands) {
      const by = Math.round(isl.y + Math.sin(t * 0.6 + isl.ph) * 1.2);
      for (let k = 0; k < isl.top.length; k++) {
        const x = isl.cx - isl.w + k;
        const ty = by + isl.top[k];
        const depth = isl.bot[k];
        const u = (k - isl.w) / isl.w;
        for (let j = 0; j <= depth + 1; j++) {
          const y = ty + j;
          if (j === 0) { g.set(x, y, "▄", KEYS[GRASS + 2 + (noise2(x * 0.5, 1, 4) > 0.5 ? 1 : 0)]); continue; }
          if (j === 1) { g.set(x, y, "█", KEYS[GRASS + (k % 3 === 0 ? 0 : 1)]); continue; }
          if (j === 2 && noise2(x * 0.7, 2, 5) > 0.45) { g.set(x, y, "▀", KEYS[GRASS]); continue; }
          const n = noise2(x * 0.5, y * 0.8, 7);
          const lit = clamp(0.75 - (j / (depth + 1)) * 0.6 - u * 0.25 + (n - 0.5) * 0.4);
          g.set(x, y, j === depth + 1 ? "▀" : lit > 0.55 ? "▓" : lit > 0.3 ? "▒" : "█", KEYS[ROCK + clamp(Math.floor(lit * 8), 0, 7)]);
        }
      }
      // trees
      for (const dx of isl.trees) {
        const x = isl.cx + dx, ty = by + isl.top[dx + isl.w] - 1;
        const sway = Math.sin(t * 1.2 + x) > 0.6 ? 1 : 0;
        g.set(x, ty, "█", KEYS[TREE + 3]);
        g.text(x - 2 + sway, ty - 1, "▄███▄", KEYS[TREE + 1]);
        g.text(x - 1 + sway, ty - 2, "▄█▄", KEYS[TREE + 2]);
        g.set(x - 2 + sway, ty - 1, "▄", KEYS[TREE]);
      }
      // waterfalls pouring off the edge into the cloud sea
      for (const side of isl.falls) {
        const fx = isl.cx + side * (isl.w - 1);
        const fy = by + isl.top[side > 0 ? isl.top.length - 1 : 0];
        for (let y = fy; y < seaY + 2; y++) {
          const spread = (y - fy) * 0.08;
          for (let x = Math.floor(fx + side * 0.5 - spread); x <= Math.ceil(fx + side * 1.5 + spread); x++) {
            const s = noise2(x * 1.7, y * 0.3 - t * 6, 11);
            if (s > 0.3) g.set(x, y, s > 0.7 ? "█" : s > 0.5 ? "│" : "▒", KEYS[FALLS + (s > 0.7 ? 2 : s > 0.5 ? 1 : 0)]);
          }
        }
      }
    }
    // the sea of clouds, billowing slowly
    for (let y = seaY - 3; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.06 + t * 0.12, y * 0.3 - t * 0.05, 4, 15);
      const top = seaY + (n - 0.5) * 6;
      if (y < top) continue;
      const v = clamp(0.95 - (y - top) * 0.07 + (n - 0.5) * 0.5);
      g.set(x, y, v > 0.75 ? "█" : v > 0.5 ? "▓" : "▒", KEYS[CLOUD + clamp(Math.floor(v * 5), 0, 4)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fuji-dawn-lake":()=>{
/* fuji-dawn-lake: a snow capped volcano at dawn over a still lake, hand-built.
 * A static scene (dawn sky, the mountain and its snow, far hills, the pine point,
 * the lake with its mirrored reflection) is painted once; each frame adds the sun,
 * drifting mist, cranes flying, a boat poling across, moving ripple lines and reeds. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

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
function buildPalette(anchors) {
  const pal = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); pal.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return pal;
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
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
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
  return { out, add, begin, finish };
}

const ANCHORS = [
  ["#3c4a86", "#4f5a9a", "#5e5c9e", "#8a74b0", "#b884b4", "#e59bb0", "#ffbf96", "#ffdca0", 13],
  ["#fff8e0", "#ffeab0", 2],
  ["#7a6aa0", "#5c5490", "#4a4678", 4],
  ["#3e4280", "#4b4f8a", "#565a98", "#6b64a0", "#8a76ae", "#9a86b8", 7],
  ["#c7c3e6", "#e6dcf0", "#fff2ea", 4],
  ["#1f2348", "#2b2f5c", "#3c3f72", "#5a5288", "#8a6c98", "#c48aa0", "#e8a890", 10],
  ["#ffd48a", "#f0b080", 2],
  ["#110f22", "#1c1a33", "#2a2440", 3],
  ["#1e2a3a", "#2c3a48", 2],
  ["#f0c0c8", "#d8b0c8", 2],
];
const PAL = buildPalette(ANCHORS);

const meta = {
  slug: "fuji-dawn-lake", name: "Fuji Dawn Lake", category: "landscapes",
  note: "A snow capped volcano glows pink at dawn over a mirror lake, with cranes flying past and a small boat poling across.",
  tags: ["mountain", "japan", "dawn", "lake", "reflection", "cranes", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, HILL = 1, MTN = 2, LAKE = 3, POINT = 4, FORE = 5;
const HOR = 66;

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  const SUN = [150, 50], SUNR = 7;
  const sky = (x, y) => {
    let c = ramp([[0, "#4f5a9a"], [0.3, "#6a64a6"], [0.52, "#8a74b0"], [0.68, "#b884b4"], [0.82, "#e59bb0"], [0.93, "#ffbf96"], [1, "#ffdca0"]], y / HOR);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.4);
    return mix(c, hex("#ffdca0"), clamp(1 - d / 48) * 0.6);
  };
  // 1. sky
  for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) put(x, y, sky(x, y), SKY);
  // 2. far hills either side of the mountain, hazy lavender
  const farTop = (x) => 57 + 3 * Math.sin(x / 13 + 1) + 2.5 * fbm(x / 18, 2, 3, 4);
  const nearTop = (x) => 62 + 2 * Math.sin(x / 9 + 3) + 2 * fbm(x / 10, 5, 3, 8);
  for (let x = 0; x < W; x++) {
    for (let y = Math.floor(farTop(x)); y < HOR; y++) put(x, y, mix(hex("#7a6aa0"), hex("#5c5490"), clamp((y - farTop(x)) / 8)), HILL);
  }
  // 3. the mountain: concave slopes, a notched crater rim, snow fingers
  const CX = 88, PEAK = 16;
  const top = (x) => {
    const d = Math.abs(x - CX);
    if (d < 6) return PEAK + (d < 2 ? 1 : 0);
    const s = clamp((d - 6) / 82);
    return PEAK + (HOR - PEAK) * (1 - Math.pow(1 - s, 1.75)) + (x < CX ? 0.6 : 0);
  };
  const snowLine = (x) => 31 + 6 * fbm(x / 2.2, 9, 3, 21) + 4 * Math.sin(x * 0.9) * Math.sin(x * 0.23) + Math.abs(x - CX) * 0.05;
  for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.floor(top(x))); y < HOR; y++) {
    const lit = clamp((x - CX + 8) / 50), sl = snowLine(x);
    if (y < sl) {
      const n = noise2(x / 1.5, y / 3, 5);
      const ridge = Math.sin((x - CX) * 0.55 + y * 0.05) > 0.55 && x < CX + 30 ? 0.25 : 0;
      put(x, y, mix(mix(hex("#c7c3e6"), hex("#fff2ea"), clamp(lit * 1.3 - ridge + (n - 0.5) * 0.3)), hex("#e6dcf0"), 0.15), MTN);
    } else {
      const k = clamp((y - sl) / 26), n = fbm(x / 4, y / 4, 3, 13);
      let c = mix(hex("#565a98"), hex("#8a76ae"), clamp(lit * 0.9 + (n - 0.5) * 0.4));
      c = mix(c, hex("#857ab4"), clamp(k * 0.5) * (1 - lit * 0.5)); // haze near the foot
      put(x, y, c, MTN);
    }
  }
  // nearer low hills over the mountain foot
  for (let x = 0; x < W; x++) for (let y = Math.floor(nearTop(x)); y < HOR; y++) put(x, y, mix(hex("#4a4678"), hex("#3e4280"), clamp((y - nearTop(x)) / 4)), HILL);
  // 4. lake: the scene mirrored, darker with depth, plus a broken sun path
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const sy = Math.max(0, Math.round(HOR - 1 - (y - HOR) * 1.5)), i = (sy * W + x) * 3, k = (y - HOR) / (H - HOR);
    let c = [rgb[i], rgb[i + 1], rgb[i + 2]];
    c = mix(c, hex("#2b2f5c"), 0.12 + 0.3 * k);
    const sd = Math.abs(x - SUN[0]) / (3 + k * 10), band = noise2(x / 6, y * 0.8, 3);
    if (sd < 1 && band > 0.45) c = mix(c, hex("#ffd48a"), (1 - sd) * 0.75);
    put(x, y, c, LAKE);
  }
  // 5. the pine point on the left shore
  const pointTop = (x) => 64 - 3 * clamp(1 - x / 60) + 0.5 * noise2(x / 3, 1);
  for (let x = 0; x < 62; x++) for (let y = Math.floor(pointTop(x)); y < 69 - x / 30; y++) put(x, y, hex("#1c1a33"), POINT);
  const pines = [[4, 22], [10, 26], [16, 19], [23, 24], [29, 15], [35, 18], [41, 12], [47, 9], [53, 7]];
  for (const [px, h] of pines) {
    const base = pointTop(px);
    for (let j = 0; j < h; j++) {
      const y = Math.round(base - j), w = Math.max(0, Math.round((h - j) * 0.28 + (j % 3 === 0 ? 1 : 0)));
      for (let x = px - w; x <= px + w; x++) put(x, y, (x > px + w - 1 && w > 1) ? hex("#2c3a48") : hex("#1e2a3a"), POINT);
    }
  }
  // its reflection
  for (let x = 0; x < 62; x++) for (let y = HOR; y < H; y++) {
    const sy = Math.round(HOR - 1 - (y - HOR) * 1.5) + 2;
    if (sy >= 0 && layer[sy * W + x] === POINT) { const i = (y * W + x) * 3; const c = mix([rgb[i], rgb[i + 1], rgb[i + 2]], hex("#110f22"), 0.75); put(x, y, c, LAKE); }
  }
  // 6. near shore at the bottom
  const shore = (x) => 101 + 2 * Math.sin(x / 17) + 1.5 * fbm(x / 6, 7, 3, 2) - clamp((x - 150) / 40) * 6;
  for (let x = 0; x < W; x++) for (let y = Math.floor(shore(x)); y < H; y++) put(x, y, fbm(x / 3, y / 3, 2, 31) > 0.55 ? hex("#2a2440") : hex("#110f22"), FORE);

  const F = makeFrame(rgb, layer, PAL);
  const { add } = F;
  const reeds = Array.from({ length: 20 }, (_, i) => ({ x: 150 + i * 2.1 + Math.sin(i * 7.1) * 1.5, h: 5 + ((i * 37) % 9) + clamp((i - 6) / 14) * 6, ph: i * 0.61 }));
  const ripples = Array.from({ length: 30 }, (_, i) => ({ u: ((i * 73) % 97) / 97, ph: ((i * 41) % 53) / 53 }));
  const cranes = [[0, 0], [11, 4], [21, -2]];
  const DARK = hex("#2a2440"), INK = hex("#110f22");

  return (t) => {
    F.begin();
    // sun rising behind the hills on the right
    for (let y = SUN[1] - SUNR - 1; y <= SUN[1] + SUNR; y++) for (let x = SUN[0] - SUNR - 1; x <= SUN[0] + SUNR + 1; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SUNR) add(x, y, d < SUNR - 1.5 ? hex("#fff8e0") : hex("#ffeab0"), 1, SKY);
    }
    // mist drifting along the mountain foot
    for (let y = 50; y < HOR; y++) for (let x = 0; x < W; x++) {
      const n = fbm(x / 26 - t * 0.05, y / 3.5, 3, 7);
      const a = clamp((n - 0.45) * 2.4) * 0.55 * Math.sin(((y - 50) / 16) * Math.PI);
      if (a > 0.03) add(x, y, hex("#f0c0c8"), a, MTN);
    }
    // cranes: three birds crossing left to right, long necks out, slow wingbeats
    const ct = ((t + 8) % 34) / 34, cx0 = lerp(W + 30, -30, ct), cy0 = 9 + Math.sin(ct * 5) * 2;
    cranes.forEach(([ox, oy], k) => {
      const x = Math.round(cx0 + ox), y = Math.round(cy0 + oy + Math.sin(t * 0.9 + k) * 0.8), f = Math.sin(t * 3.2 + k * 1.3);
      const WH = hex("#fff2ea");
      for (let j = -2; j <= 3; j++) add(x + j, y, WH, 1);        // body
      for (let j = 3; j <= 6; j++) add(x - j, y - (j > 5 ? 1 : 0), WH, 1); // neck and head
      add(x - 7, y - 1, hex("#ffd48a"), 1);
      add(x + 4, y + 1, DARK, 1); add(x + 5, y + 1, DARK, 0.8); // trailing legs
      const tip = Math.round(-5 * f);
      for (let j = 0; j <= 4; j++) add(x + j * 0.5, y + Math.round((tip * j) / 4), j > 2 ? DARK : WH, 1);
      add(x - 1, y + Math.round(tip / 3), WH, 1);
    });
    // ripple lines moving toward the shore, longer as they come near
    for (const r of ripples) {
      const p = (r.ph + t * 0.035) % 1, y = Math.round(HOR + 2 + (H - HOR - 6) * Math.pow(p, 1.5));
      const len = 3 + 22 * p, x0 = r.u * (W + 30) - 15 + Math.sin(t * 0.2 + r.u * 9) * 4;
      const nearSun = Math.abs(x0 - SUN[0]) < 14 + p * 10;
      const lc = nearSun ? hex("#ffd48a") : hex("#8a6c98");
      for (let x = Math.round(x0 - len / 2); x < x0 + len / 2; x++) { add(x, y, lc, 0.6, LAKE); add(x, y + 1, hex("#1f2348"), 0.45, LAKE); }
    }
    // a small boat poling across, with its reflection and wake
    const bx = Math.round(lerp(-24, W + 24, ((t + 30) % 70) / 70)), by = 86;
    for (let j = 1; j < 14; j++) { add(bx - 12 - j * 1.6, by + 1 + Math.floor(j / 3), hex("#8a6c98"), 0.7 - j * 0.04, LAKE); add(bx - 12 - j * 1.6, by - 0 - Math.floor(j / 4), hex("#8a6c98"), 0.5 - j * 0.03, LAKE); }
    for (let x = -11; x <= 11; x++) { add(bx + x, by, INK, 1); if (Math.abs(x) < 10) add(bx + x, by + 1, INK, 1); if (Math.abs(x) < 8) add(bx + x, by + 2, INK, 1); add(bx + x, by + 4, INK, 0.45, LAKE); }
    add(bx - 12, by - 1, INK, 1); add(bx + 12, by - 1, INK, 1); add(bx - 13, by - 2, INK, 1);
    for (let x = -6; x <= -1; x++) for (let y = 1; y <= 3; y++) add(bx + x, by - y, INK, 1); // cabin
    for (let j = 1; j <= 7; j++) { add(bx + 3, by - j, INK, 1); if (j < 5) add(bx + 4, by - j, INK, 1); } // boatman
    for (let x = 1; x <= 6; x++) add(bx + x, by - 8, INK, 1); add(bx + 3, by - 9, INK, 1); add(bx + 4, by - 9, INK, 1); // hat
    const lean = Math.sin(t * 0.8) * 2;
    for (let j = 0; j < 16; j++) add(bx + 5 + lean * (j / 12) - j * 0.35, by - 4 + j, INK, 0.9); // pole
    for (let j = 1; j <= 6; j++) add(bx + 2, by + 3 + j, INK, 0.35, LAKE);
    // reeds on the right shore swaying in the breeze
    for (const r of reeds) {
      const base = shore(r.x) + 1, sway = Math.sin(t * 1.1 + r.ph) * 1.6 + Math.sin(t * 0.37 + r.x * 0.1) * 1.2;
      for (let j = 0; j < r.h; j++) { const k = j / r.h; add(r.x + sway * k * k, base - j, k > 0.8 ? DARK : INK, 1); }
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"ganges-dawn":()=>{
/* ganges-dawn: dawn over river ghats, stone steps, wooden boats and floating lamps on the water. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#2a1c4e", "#6a2e6a", "#c04a6a", "#f0805a", "#ffc070", "#ffe6a8"], 14));
const SUN = grp(["#ffd27a", "#fff4d0"]);
const WATER = grp(gradient(["#1e1838", "#4a2a52", "#9a4a5e", "#e07a5a", "#ffb870"], 12));
const BLD = grp(gradient(["#3a1e2a", "#6a3a3a", "#a8604a", "#e09a6a", "#f8c890"], 10));
const STEP = grp(["#4a3030", "#8a5a48", "#c89068"]);
const WIN = grp(["#1e1018", "#ffb040"]);
const FLAG = grp(["#ff7a1a"]);
const BOAT = grp(["#1a0e10", "#4a2a1e", "#7a4a2a"]);
const LAMP = grp(["#ff9a2a", "#ffe08a", "#fffbe0"]);
const BANK = grp(["#c09078", "#e0b090"]);
const BIRD = grp(["#2a1a2a"]);

const meta = {
  slug: "ganges-dawn",
  name: "Ganges Dawn",
  category: "landscapes",
  note: "Dawn breaks over riverside ghats as wooden boats drift past and floating lamps flicker on the water.",
  tags: ["river", "dawn", "india", "boats", "lamps", "wallpaper"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const HZ = 15;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(13);
  const bankY = (x) => HZ + 1 + Math.max(0, (56 - x) * 0.3);   // waterline of the ghats
  // static ghat buildings above the steps
  const bch = new Array(cols * rows).fill(null), bco = new Array(cols * rows).fill(null);
  let x = 0;
  while (x < 58) {
    const w = 4 + Math.floor(r() * 6), temple = r() < 0.28;
    const baseY = Math.floor(bankY(x + w / 2)) - 5;
    const h = Math.max(3, Math.floor((7 + r() * 8) * (1 - x / 90)));
    const lit = 0.35 + r() * 0.4;
    for (let i = 0; i < w && x + i < 60; i++) {
      const xi = x + i, side = i / (w - 1);
      for (let y = baseY - h; y < baseY + 1; y++) {
        if (y < 0) continue;
        const win = i % 2 === 1 && i < w - 1 && (y - baseY) % 2 === 0 && y > baseY - h + 1 && y < baseY;
        bch[xi + y * cols] = win ? "▪" : "█";
        bco[xi + y * cols] = win ? WIN(r() < 0.2 ? 1 : 0) : BLD(clamp(lit + side * 0.3));
      }
      if (temple) {
        const sp = Math.floor((w / 2 - Math.abs(i - (w - 1) / 2)) * 1.6) + 1;
        for (let j = 1; j <= sp; j++) { const y = baseY - h - j; if (y >= 0) { bch[xi + y * cols] = "█"; bco[xi + y * cols] = BLD(clamp(lit + side * 0.35 + 0.1)); } }
        if (Math.abs(i - (w - 1) / 2) < 0.6) {
          const y = baseY - h - sp - 1;
          if (y >= 1) { bch[xi + y * cols] = "│"; bco[xi + y * cols] = BLD(0.9); bch[xi + 1 + (y - 1) * cols] = "▶"; bco[xi + 1 + (y - 1) * cols] = FLAG(0); }
        }
      }
    }
    x += w;
  }
  const boats = [[0.1, 20, 0.9, 1.0], [0.55, 24, 1.3, 1.2], [0.3, 30, 1.8, 1.6], [0.8, 18, 0.6, 0.8]];
  const lamps = Array.from({ length: 46 }, () => [r(), HZ + 2 + r() * (rows - HZ - 3), 0.6 + r() * 1.2, r() * TAU]);
  const birds = Array.from({ length: 6 }, () => [r() * 120, 2 + r() * 8, 2 + r() * 2, r() * TAU]);
  const sx = 74, sy = HZ - 1;

  return (t) => {
    g.clear();
    const rise = 0.5 + 0.5 * Math.sin(t * 0.15);
    // dawn sky, the sun just clearing the far bank
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - sx) / 2, y - sy);
      const haze = fbm(x * 0.03 + t * 0.03, y * 0.35, 3, 2);
      const v = clamp(Math.pow(y / HZ, 1.2) * 0.75 + Math.exp(-d / 12) * (0.4 + rise * 0.15) + (haze - 0.5) * 0.3);
      if (d < 4.5) g.set(x, y, "█", SUN(d < 3 ? 1 : 0));
      else g.set(x, y, v > 0.3 ? "█" : "▓", SKY(v));
    }
    // far bank
    for (let x = 0; x < cols; x++) g.set(x, HZ, x % 7 === 3 ? "▄" : "▀", BANK(x > 60 ? 1 : 0));
    // river: mirrored dawn colours, a broken sun path and slow swell
    for (let y = HZ + 1; y < rows; y++) {
      const d = (y - HZ) / (rows - HZ);
      for (let x = 0; x < cols; x++) {
        const w = fbm(x * 0.06 - t * 0.15, y * 0.6 + t * 0.1, 3, 5);
        const path = Math.exp(-(((x - sx) / (3 + d * 10)) ** 2)) * (0.5 + 0.5 * Math.sin(t * 2.4 + x * 0.7 + y * 1.4));
        if (path > 0.45 && w > 0.4) { g.set(x, y, path > 0.75 ? "█" : "▓", SUN(path > 0.75 ? 1 : 0)); continue; }
        const v = clamp(0.85 - d * 0.8 + (w - 0.5) * 0.6 + Math.exp(-Math.abs(x - sx) / 20) * 0.15);
        g.set(x, y, w > 0.58 ? "▓" : "█", WATER(v));
      }
    }
    // ghats: stepped stone banks with buildings and temples above
    for (let x = 0; x < 62; x++) {
      const wl = bankY(x);
      for (let y = Math.max(0, Math.floor(wl) - 5); y < Math.min(rows, Math.ceil(wl)); y++) {
        const k = Math.floor(wl) - y;
        g.set(x, y, k % 2 ? "▀" : "█", STEP(k % 2 ? 1 : x > 40 ? 2 : 1 + (k % 3 === 0 ? 1 : 0)));
      }
    }
    for (let i = 0; i < bch.length; i++) if (bch[i]) g.set(i % cols, Math.floor(i / cols), bch[i], bco[i]);
    // reflections of the ghats in the water
    for (let x = 0; x < 58; x++) {
      const wl = Math.ceil(bankY(x));
      for (let k = 0; k < 4; k++) {
        const y = wl + k;
        if (y < rows && Math.sin(x * 0.8 + y * 2 + t * 3) > -0.2) g.set(x, y, "▒", BLD(0.2));
      }
    }
    // floating lamps drifting downstream
    for (const [p, ly, sp, ph] of lamps) {
      const x = ((p * 140 + t * sp) % 140) - 20 + (ly - HZ) * 0.4;
      if (x < bankY(0) && ly < bankY(Math.max(0, x)) + 1) continue;
      if (ly < bankY(Math.max(0, Math.min(cols - 1, x))) + 0.5) continue;
      const fl = 0.5 + 0.5 * Math.sin(t * 9 + ph);
      g.set(x, ly, "●", LAMP(fl > 0.5 ? 2 : 1));
      g.set(x, ly + 1, "▒", LAMP(0));
    }
    // boats with a rower, gliding across
    for (const [p, by, sp, scale] of boats) {
      const len = Math.round(7 * scale);
      const bx = ((p * 150 + t * sp) % 150) - 25;
      if (by < bankY(Math.max(0, Math.min(cols - 1, bx + len / 2))) + 1) continue;
      g.set(bx, by - 1, "▄", BOAT(2));
      for (let i = 1; i < len - 1; i++) g.set(bx + i, by - 1, "█", BOAT(i % 3 ? 1 : 2));
      g.set(bx + len - 1, by - 1, "▄", BOAT(2));
      for (let i = 1; i < len - 1; i++) g.set(bx + i, by, "▀", BOAT(0));
      const mid = bx + Math.floor(len / 2);
      g.set(mid, by - 2, "▲", BOAT(0)); g.set(mid, by - 3, "●", BOAT(0));
      g.set(mid + 2 + Math.round(Math.sin(t * 2 + p * 9)), by, "╲", BOAT(1));
      for (let i = 0; i < len; i++) if ((i + Math.floor(t * 3)) % 2) g.set(bx + i, by + 1, "░", BOAT(0));
    }
    for (const [bx0, by, sp, ph] of birds) {
      const bx = ((bx0 + t * sp) % 120) - 10, y = by + Math.sin(t * 0.8 + ph);
      const up = Math.sin(t * 9 + ph) > 0;
      g.set(bx, y, up ? "v" : "-", BIRD(0)); g.set(bx + 1, y, up ? "v" : "-", BIRD(0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"giraffes-below-peak":()=>{
/* giraffes-below-peak: giraffes browsing the acacias on the savanna below the snow-capped volcano at sunrise, hand-built.
 * Painted once: the sunrise sky, the great flat-topped volcano with its snow cap floating above a band of
 * cloud, the golden grassland and flat-topped acacias. Each frame walks giraffes across browsing, sways
 * their necks, drifts the cloud band and flies a flock of birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, GRASS = 3, TREE = 4;
const HOR = 72;

const base = new Canvas();
base.sky([[0, "#6a7ab8"], [0.5, "#e8a8a0"], [0.85, "#ffc888"], [1, "#ffe0a8"]], SKY, 0, HOR + 1);
// the volcano: broad flanks, flat summit, the snow cap catching the sunrise
for (let x = 0; x < W; x++) {
  const d = Math.abs(x - 110), top = d < 24 ? 26 + fbm(x / 4, 1, 2, 3) * 2 : 26 + Math.pow((d - 24) / 70, 0.85) * 46;
  const snowLine = 34 + fbm(x / 3, 2, 3, 5) * 6; // per column: the snow's lower edge
  for (let y = Math.floor(top); y < HOR; y++) {
    const snow = y < snowLine && d < 40;
    base.put(x, y, snow ? mix(hex("#fff4f0"), hex("#e0c8d8"), clamp((x - 100) / 40)) : mix(hex("#c8a8c0"), hex("#8a7aa0"), clamp((y - top) / 40 + (x - 110) / 300)), MTN);
  }
}
// the grassland: gold, with a darker band of bush in the middle distance
base.rect(0, HOR, W, H, (x, y) => {
  const u = (y - HOR) / (H - HOR), n = fbm(x / 4, y / 2, 3, 6);
  return mix(mix(hex("#e8c070"), hex("#a87a3a"), clamp(u)), hex("#6a6a3a"), y < HOR + 5 ? 0.5 : n > 0.6 ? 0.35 : 0);
}, GRASS);
// flat-topped acacias
const acacia = (x, y, s) => {
  base.line(x, y, x - 1 * s, y - 10 * s, "#2a1e18", Math.max(1, s), TREE);
  base.line(x - 1 * s, y - 10 * s, x - 6 * s, y - 14 * s, "#2a1e18", 1, TREE); base.line(x - 1 * s, y - 10 * s, x + 5 * s, y - 15 * s, "#2a1e18", 1, TREE);
  base.ellipse(x, y - 15 * s, 13 * s, 2.6 * s, (xx, yy) => mix(hex("#4a5a2a"), hex("#2a361a"), clamp((yy - (y - 15 * s)) / (3 * s) + 0.3)), TREE);
};
acacia(22, 98, 1.3); acacia(184, 88, 0.8); acacia(150, 80, 0.5);

balance(base);
const PAL = fitPalette(base, { n: 48, extras: ["#f0b860", "#d89a4a", "#5a3a22", "#1e1612", "#fff4f0", "#f0d8a8"] });

const meta = {
  slug: "giraffes-below-peak",
  name: "Giraffes Below The Peak",
  category: "landscapes",
  note: "Giraffes browse the flat-topped acacias on the golden savanna below the snow-capped volcano at sunrise as a band of cloud drifts across its flanks.",
  tags: ["kilimanjaro", "savanna", "giraffe", "africa", "sunrise", "wildlife", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a giraffe: patterned body, long legs, a neck that sways up and down as it browses
function giraffe(f, x, y, s, ph, dir) {
  const c = "#f0b860", spot = "#5a3a22", bob = Math.sin(ph) * 2 * s;
  f.rect(x - 5 * s, y - 16 * s, x + 5 * s, y - 11 * s, c);
  for (let k = 0; k < 6; k++) f.put(x - 4 * s + k * 1.7 * s, y - 14 * s + (k % 2) * s, spot);
  for (const lx of [-4, -2, 2, 4]) f.rect(x + lx * s, y - 11 * s, x + lx * s + Math.max(1, s * 0.8), y, c);
  const nx = x + dir * 4 * s, ny = y - 16 * s;
  f.line(nx, ny, nx + dir * 4 * s, ny - 12 * s + bob, c, Math.max(1, Math.round(s * 1.2)));
  f.rect(nx + dir * 3 * s, ny - 14 * s + bob, nx + dir * 7 * s, ny - 11 * s + bob, c);
  f.put(nx + dir * 4 * s, ny - 15 * s + bob, spot); f.line(x - dir * 5 * s, y - 15 * s, x - dir * 7 * s, y - 10 * s, spot, 1);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 46, y1: 62, c: "#f0d8a8", a: 0.6, speed: 0.04, scale: 28, cut: 0.42 });
    giraffe(f, 66 + Math.sin(t * 0.05) * 16, 104, 2.2, t * 0.6, 1);
    giraffe(f, 124 + Math.sin(t * 0.04 + 2) * 12, 96, 1.6, t * 0.7 + 1, -1);
    giraffe(f, 100 + Math.sin(t * 0.06 + 4) * 8, 88, 1, t * 0.5 + 2, 1);
    birds(f, t, { n: 7, y: 20, period: 15, c: "#1e1612", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"glacier-calving-front":()=>{
/* glacier-calving-front: the towering blue-white front of a glacier where it meets the lake, a block breaking off and crashing in, hand-built.
 * Painted once: the cool sky, the mountains, the glacier's surface running back to them, the great ice
 * cliff with its blue seracs and crevasses, and the grey-green lake with floating bergs. Each frame calves
 * a slab off the front on a long cycle with its splash and wave, drifts the bergs and sails a tour boat. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, ICE = 3, LAKE = 4;
const WL = 78;

const base = new Canvas();
base.sky([[0, "#6a90c8"], [0.7, "#b8d0e4"], [1, "#e4ecf2"]], SKY, 0, 40);
base.ridge({ base: 0.34, amp: 0.12, f: 3, seed: 7, top: "#e8eef4", bot: "#8a98b0", depth: 14, m: MTN });
// the glacier surface sweeping back to the mountains, streaked with moraine
for (let x = 0; x < W; x++) for (let y = 40; y < 50; y++) base.put(x, y, mix(hex("#f0f4f8"), hex("#a8b4c4"), clamp((y - 40) / 12 + (Math.sin(x * 0.15 + y) > 0.85 ? 0.3 : 0))), ICE);
// the ice cliff: jagged top, vertical blue fissures, white pinnacles
for (let x = 0; x < W; x++) {
  const top = 46 + Math.abs(Math.sin(x * 0.35) * 3) + fbm(x / 5, 2, 3, 4) * 6;
  for (let y = Math.floor(top); y < WL; y++) {
    const fissure = Math.sin(x * 0.8 + noise2(x / 4, y / 10, 5) * 3) > 0.7, deep = (y - top) / (WL - top);
    base.put(x, y, mix(mix(hex("#ffffff"), hex("#8ac8e8"), clamp(deep * 0.8 + (fissure ? 0.35 : 0))), hex("#2a6a9a"), fissure && deep > 0.3 ? 0.4 : 0), ICE);
  }
}
// the lake: grey-green, small bergs floating in it
base.rect(0, WL, W, H, (x, y) => mix(hex("#9ab8b4"), hex("#4a6a72"), clamp((y - WL) / 30)), LAKE);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#e8f4ff", "#8ac8e8", "#e84a3a", "#1e2a3a", "#f4f8fc"] });

const meta = {
  slug: "glacier-calving-front",
  name: "Glacier Calving Front",
  category: "landscapes",
  note: "The towering blue-white front of a glacier meets the lake, and every so often a slab of ice breaks away and crashes in with a great splash as bergs drift and a tour boat watches.",
  tags: ["glacier", "perito-moreno", "patagonia", "ice", "lake", "calving", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const LOOP = 16, CX = 112;

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // drifting bergs
    for (const [x0, y, w, sp] of [[20, 86, 9, 0.6], [70, 96, 6, 0.4], [150, 90, 12, 0.5], [120, 104, 5, 0.7]]) {
      const x = ((x0 + t * sp) % (W + 20)) - 10;
      f.poly([[x, y], [x + w, y], [x + w - 2, y - 4], [x + 2, y - 5]], (xx, yy) => (yy > y - 2 ? hex("#8ac8e8") : hex("#f4f8fc")));
    }
    // the calving: a slab leans out, drops, splashes, and the wave rings out (every 16 s)
    const ph = t % LOOP;
    if (ph > 4 && ph < 9) {
      const p = clamp((ph - 4) / 2.2), drop = p * p * 34, lean = p * 4;
      for (let y = 50; y < 70; y++) for (let x = CX; x < CX + 12; x++) f.put(x + lean * (70 - y) / 20, Math.min(WL - 1, y + drop), (x + y) % 5 ? "#f4f8fc" : "#8ac8e8");
      for (let y = 50; y < 70; y++) for (let x = CX; x < CX + 12; x++) if (p > 0.05) f.add(x, y, "#2a6a9a", 0.5, ICE);
    }
    if (ph > 6 && ph < 11) {
      const s = (ph - 6) / 5;
      for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI, r = s * 26; f.add(CX + 6 + Math.cos(a) * r, WL - Math.sin(a) * r * 0.7 * (1 - s), "#ffffff", (1 - s) * 0.9); }
      for (let x = 0; x < W; x++) { const d = Math.abs(x - CX - 6); if (Math.abs(d - s * 60) < 2) f.add(x, WL + 2 + s * 6, "#ffffff", (1 - s) * 0.7, LAKE); }
    }
    // a red tour boat holding off the front
    const bx = 40 + Math.sin(t * 0.1) * 6;
    f.rect(bx, 100, bx + 20, 104, "#e84a3a"); f.rect(bx + 4, 96, bx + 15, 100, "#ffffff"); for (let k = 0; k < 4; k++) f.put(bx + 6 + k * 2, 98, "#1e2a3a");
    birds(f, t, { n: 4, y: 20, period: 16, c: "#1e2a3a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"glacier-lagoon-ice":()=>{
/* glacier-lagoon-ice: icebergs drifting in a glacier lagoon at midnight-sun dusk, the glacier and peaks behind, seals in the water, hand-built.
 * Painted once: the pastel sky, the dark peaks and the white glacier flowing down to the lagoon, and the
 * still water. Each frame drifts the icebergs, white and blue and striped with ash, rolls a seal through
 * the water and flies terns. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, GLACIER = 3, WATER = 4;
const WL = 58;

const base = new Canvas();
base.sky([[0, "#7a8ac0"], [0.5, "#e8b8c8"], [1, "#ffe0c8"]], SKY, 0, 50);
base.ridge({ base: 0.36, amp: 0.12, f: 3, seed: 3, top: "#5a5a72", bot: "#3a3a52", depth: 20, m: MTN });
// the glacier: a broad, low tongue of white ice filling the valley floor between the peaks, its front a wall at the water
for (let x = 20; x < 176; x++) {
  const top = 46 + Math.abs(x - 98) * 0.06 + fbm(x / 6, 2, 3, 5) * 2;
  for (let y = Math.floor(top); y < WL; y++) base.put(x, y, mix(hex("#ffffff"), hex("#9ab8d4"), clamp((y - top) / 12 + (Math.sin(x * 0.9 + y) > 0.8 ? 0.35 : 0))), GLACIER);
}
// the lagoon: pastel sky mirrored, darker toward us
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1), hex("#3a4a6a"), clamp(0.35 + (y - WL) / 70)), WATER);

balance(base);
const PAL = fitPalette(base, { n: 46, extras: ["#ffffff", "#f4f8fc", "#8ad0f0", "#4a9ad0", "#2a2a2e", "#5a5a62", "#1e1e24", "#c8d8e8"] });

const meta = {
  slug: "glacier-lagoon-ice",
  name: "Glacier Lagoon Ice",
  category: "landscapes",
  note: "Icebergs of white and glacial blue, some striped with ash, drift across a still lagoon under the pastel midnight sun as a seal rolls through the water and terns fly over.",
  tags: ["iceland", "glacier", "lagoon", "icebergs", "seal", "midnight-sun", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const BERGS = [
  [10, 70, 22, 12, 0.5, "w"], [64, 66, 14, 8, 0.35, "b"], [110, 74, 28, 14, 0.42, "s"], [160, 64, 12, 7, 0.3, "w"], [36, 88, 18, 10, 0.55, "b"], [140, 92, 24, 11, 0.48, "w"],
];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    for (const [x0, y, w, h, sp, kind] of BERGS) {
      const x = ((x0 + t * sp) % (W + w + 20)) - w - 10;
      // the berg: an irregular block, faceted, with its reflection
      for (let yy = 0; yy < h; yy++) {
        const rowW = w * (0.6 + 0.4 * Math.sin((yy / h) * Math.PI)) + Math.sin(yy * 1.7 + x0) * 2;
        for (let xx = 0; xx < rowW; xx++) {
          const px = x + (w - rowW) / 2 + xx, py = y - h + yy, lit = xx / rowW;
          let c = kind === "b" ? mix(hex("#8ad0f0"), hex("#4a9ad0"), lit) : mix(hex("#ffffff"), hex("#c8d8e8"), lit);
          if (kind === "s" && Math.floor(yy / 2.5) % 2 === 0) c = mix(c, hex("#2a2a2e"), 0.55);
          f.put(px, py, c);
          f.add(px, y + (h - yy) * 0.7, c, 0.35, WATER);
        }
      }
    }
    // a seal surfacing, rolling and diving (12 s)
    const sp2 = (t % 12) / 12;
    if (sp2 < 0.5) { const sx = 90 + sp2 * 20, sy = 100; f.ellipse(sx, sy, 4, 1.6, "#5a5a62"); f.ellipse(sx + 3, sy - 1, 1.6, 1.4, "#5a5a62"); for (let k = 0; k < 10; k++) f.add(sx + Math.cos(k) * 7, sy + Math.sin(k) * 1.5, "#ffffff", 0.3, WATER); }
    // terns flickering over the water
    for (let i = 0; i < 4; i++) { const x = ((t * 14 + i * 50) % (W + 20)) - 10, y = 40 + i * 3 + Math.sin(t * 3 + i) * 3, up = Math.sin(t * 10 + i) > 0; f.put(x, y, "#ffffff"); f.put(x - 1, y - (up ? 1 : 0), "#ffffff"); f.put(x + 1, y - (up ? 1 : 0), "#ffffff"); }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"golden-gate-fog":()=>{
/* golden-gate-fog: a red suspension bridge with thick fog rolling in beneath the deck. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#2a4a7a", "#5a7aa8", "#c8a8a8", "#f8c890", "#ffe4b8"], 12));
const HILL = grp(["#2a3448", "#3e4a60", "#5a6478"]);
const SEA = grp(gradient(["#0e1e30", "#1e3450", "#34506e"], 5));
const RED = grp(["#5a1408", "#8e2412", "#c4381a", "#e8582a"]);
const FOG = grp(gradient(["#8a90a0", "#b4b8c4", "#dcdee4", "#f6f6f8"], 8));
const LIGHT = grp(["#ffd88a"]);

const meta = {
  slug: "golden-gate-fog",
  name: "Bridge in the Fog",
  category: "landscapes",
  note: "A red suspension bridge stands over the bay as thick fog rolls in beneath its deck.",
  tags: ["bridge", "fog", "city", "bay", "architecture", "wallpaper"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const DECK = 21, T1 = 27, T2 = 73, TOP = 3, HZ = 23;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // main cable height along x: hangs between towers, falls to the anchorages
  const cable = Float32Array.from({ length: cols }, (_, x) => {
    if (x < T1) { const u = x / T1; return DECK - 3 - (DECK - 3 - TOP - 1) * u * u; }
    if (x > T2) { const u = (cols - 1 - x) / (cols - 1 - T2); return DECK - 3 - (DECK - 3 - TOP - 1) * u * u; }
    const u = (x - (T1 + T2) / 2) / ((T2 - T1) / 2);
    return DECK - 2 - (DECK - 2 - TOP - 1) * u * u;
  });
  const hill = Float32Array.from({ length: cols }, (_, x) => HZ - 1 - Math.max(0, 6 * Math.exp(-(((x - 90) / 14) ** 2)) + 4 * Math.exp(-(((x - 6) / 12) ** 2))) - fbm(x * 0.1, 1, 2, 3) * 1.5);

  const tower = (tx, below) => {
    for (let y = TOP; y < rows; y++) {
      if (below ? y <= DECK + 1 : y > DECK + 1) continue;
      for (const lx of [tx - 2, tx + 2]) { g.set(lx, y, "█", RED(lx > tx ? 1 : 2)); g.set(lx + (lx > tx ? 1 : -1), y, "▌", RED(0)); }
      if (!below && (y === TOP || y === TOP + 5 || y === TOP + 10 || y === TOP + 14)) for (let x = tx - 1; x <= tx + 1; x++) g.set(x, y, y === TOP ? "█" : "▀", RED(2));
    }
    if (!below) { g.set(tx - 2, TOP - 1, "▄", RED(2)); g.set(tx + 2, TOP - 1, "▄", RED(2)); }
  };

  return (t) => {
    g.clear();
    // warm evening sky
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(Math.pow(y / HZ, 1.2) + (fbm(x * 0.03 - t * 0.03, y * 0.3, 3, 2) - 0.5) * 0.3 + Math.exp(-Math.hypot((x - 50) / 30, y - HZ) / 3) * 0.1);
      g.set(x, y, v > 0.35 ? "█" : "▓", SKY(v));
    }
    for (let x = 0; x < cols; x++) for (let y = Math.ceil(hill[x]); y < HZ; y++) g.set(x, y, "█", HILL(y - hill[x] < 1 ? 2 : 1));
    for (let y = HZ; y < rows; y++) for (let x = 0; x < cols; x++) {
      const w = noise2(x * 0.2 - t * 0.3, y * 0.9, 4);
      g.set(x, y, w > 0.6 ? "▓" : "█", SEA(clamp((y - HZ) / 12 + (w - 0.5) * 0.6)));
    }
    tower(T1, true); tower(T2, true);
    // fog bank rolling under the deck, thick low, wispy higher up
    for (let y = 12; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.05 - t * 0.35, y * 0.22 + Math.sin(t * 0.2) * 0.3, 4, 7);
      const body = y > DECK ? 0.9 - (y - DECK) * 0.02 : 0.9 - (DECK - y) * 0.11;
      const roll = Math.sin(x * 0.09 - t * 0.6 + y * 0.2) * 0.12;
      const f = n * body * 1.6 + roll - 0.62;
      if (f > 0) g.set(x, y, f > 0.24 ? "█" : f > 0.12 ? "▓" : "▒", FOG(clamp(0.2 + f * 2.2)));
    }
    // deck, towers, main cables and suspenders above the fog
    tower(T1, false); tower(T2, false);
    for (let x = 0; x < cols; x++) {
      const cy = cable[x];
      g.set(x, cy, "█", RED(2));
      if (x % 2 === 0 && Math.abs(x - T1) > 2 && Math.abs(x - T2) > 2) for (let y = Math.floor(cy) + 1; y < DECK; y++) g.set(x, y, "│", RED(1));
      g.set(x, DECK, "▀", RED(3)); g.set(x, DECK + 1, "█", RED(0));
      if (x % 6 === Math.floor(t * 8) % 6) g.set(x, DECK, "▀", LIGHT(0));
    }
    for (const tx of [T1, T2]) g.set(tx, TOP - 2, "•", LIGHT(0));
    // wisps that drift over the deck
    for (let y = DECK - 3; y < DECK + 3; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.07 - t * 0.5, y * 0.4 + 9, 3, 11);
      if (n > 0.66) g.set(x, y, n > 0.72 ? "▓" : "▒", FOG(clamp((n - 0.6) * 5)));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"grand-canyon-rim":()=>{
/* grand-canyon-rim: the great canyon from its rim at sunset, layered buttes and the river far below, hand-built.
 * Painted once: the sunset sky, ridge after ridge of banded red rock fading into the distance, the side
 * canyons, the thin river at the bottom, the dark rim and a gnarled juniper in front. Each frame adds
 * shadows lengthening across the rock, ravens riding the updraft and cloud. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, clouds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, RIVER = 3, RIM = 4;

const base = new Canvas();
base.sky([[0, "#3a5a9a"], [0.6, "#8aa8d0"], [1, "#f0e4c8"]], SKY, 0, 40);
// ridge after ridge: each crest stepped (flat mesa tops, sheer drops), a bright sunlit rim along the top
// falling into shadow at the foot where the next ridge stands in front. Far ridges pale and violet, near
// ones deep red: aerial perspective does the depth.
const LAYERS = [
  { base: 0.38, amp: 0.05, f: 5, seed: 3, lit: "#f4d8dc", dark: "#b8a0b8" },
  { base: 0.47, amp: 0.08, f: 4, seed: 7, lit: "#ffd0b8", dark: "#a8788c" },
  { base: 0.57, amp: 0.1, f: 3.4, seed: 13, lit: "#ffc090", dark: "#8a4e58" },
  { base: 0.68, amp: 0.12, f: 3, seed: 21, lit: "#ffb070", dark: "#6a3438" },
  { base: 0.8, amp: 0.1, f: 2.6, seed: 29, lit: "#f49860", dark: "#4a2428" },
];
for (const L of LAYERS) {
  const crest = new Float32Array(W);
  for (let x = 0; x < W; x++) crest[x] = (L.base - L.amp * (Math.round(fbm((x / W) * L.f, L.seed, 4, L.seed) * 5) / 5 * 1.8 - 0.5)) * H;
  for (let x = 0; x < W; x++) for (let y = Math.floor(crest[x]); y < H; y++) {
    const d = y - crest[x], strata = d > 3 && Math.floor(d / 3) % 3 === 0 ? 0.12 : 0;
    base.put(x, y, mix(mix(hex(L.lit), hex(L.dark), clamp(d / 14)), hex("#2a1418"), strata), ROCK);
  }
}
// the river, a thin green thread in the deepest gorge

// the rim in front: dark rock, and a gnarled juniper
for (let x = 0; x < W; x++) { const top = 98 + fbm(x / 8, 3, 3, 9) * 6 - (x < 50 ? (50 - x) * 0.2 : 0); for (let y = Math.floor(top); y < H; y++) base.put(x, y, mix(hex("#a8684e"), hex("#5a3430"), clamp((y - top) / 12 + noise2(x / 2, y / 2, 5) * 0.2)), RIM); }
const branch = (x, y, a, len, w) => {
  if (len < 2) return;
  const x1 = x + Math.cos(a) * len, y1 = y - Math.sin(a) * len;
  base.line(x, y, x1, y1, "#2a1e1e", w, RIM);
  if (len < 7) base.ellipse(x1, y1, 3.5, 2.2, "#3a4a32", RIM);
  branch(x1, y1, a + 0.5, len * 0.68, Math.max(1, w - 1));
  branch(x1, y1, a - 0.6, len * 0.62, Math.max(1, w - 1));
};
branch(22, 96, 1.3, 10, 2);

balance(base);
const PAL = fitPalette(base, { n: 54, extras: ["#1a1214", "#fff0d8"] });

const meta = {
  slug: "grand-canyon-rim",
  name: "Grand Canyon Rim",
  category: "landscapes",
  note: "Ridge after ridge of banded red rock fades into the sunset from the canyon rim, the river a thin thread far below as ravens ride the updraft past a gnarled juniper.",
  tags: ["grand-canyon", "arizona", "canyon", "sunset", "wonder", "desert", "halftone", "national-park"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.32, 0.14, 1.2, "#f4b090", 0.4], [0.7, 0.26, 0.24, 1, "#c890a8", 0.35]], SKY, 0.7);
    // ravens riding the updraft: slow circles over the gorge
    for (let i = 0; i < 2; i++) {
      const a = t * 0.35 + i * 3, x = 110 + Math.cos(a) * (26 + i * 10), y = 50 + Math.sin(a) * 6;
      const tip = Math.sin(t * 2 + i) > 0.7 ? -1 : 0;
      f.put(x, y, "#1a1214"); for (const s of [-1, 1]) { f.put(x + s, y - 1 - (tip ? 0 : 0), "#1a1214"); f.put(x + 2 * s, y - 1 + tip, "#1a1214"); f.put(x + 3 * s, y + tip, "#1a1214"); }
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"granite-towers-lake":()=>{
/* granite-towers-lake: three sheer granite towers rising over a glacial lake in Patagonia at sunrise, guanacos on the shore, hand-built.
 * Painted once: the sunrise sky, the three needle towers glowing orange on their east faces, the
 * moraine and glacier below them, the milky turquoise lake and the windswept scrub. Each frame streams
 * cloud off the summits in the wind, ruffles the lake, walks guanacos along the shore and flies a condor. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, ICE = 3, LAKE = 4, SCRUB = 5;
const WL = 76;

const base = new Canvas();
base.sky([[0, "#4a6aa8"], [0.5, "#c8a0b8"], [0.85, "#ffc8a0"], [1, "#ffe0c0"]], SKY, 0, 60);
// three needle towers, the sun striking their right faces
for (const [cx, hw, top] of [[66, 9, 12], [96, 11, 6], [128, 9, 14]]) {
  for (let y = top; y < 64; y++) {
    // a needle: a sharp, jagged summit flaring into a broad base
    const u = (y - top) / (64 - top), w = hw * Math.min(1.15, 0.12 + Math.pow(u, 0.55) * 1.05) + noise2(y / 2.5, cx, 4) * 1.6;
    for (let x = Math.floor(cx - w); x <= cx + w; x++) {
      const lit = (x - (cx - w)) / (2 * w);
      base.put(x, y, mix(hex("#5a4a6a"), hex("#ffa86a"), clamp(lit * 1.1 - 0.15 + noise2(x / 1.5, y / 2, 7) * 0.15)), ROCK);
    }
  }
}
// the cirque below: dark rock ridges and the glacier tongue
base.ridge({ base: 0.62, amp: 0.06, f: 3, seed: 5, top: "#7a6a80", bot: "#4a4058", depth: 10, m: ROCK });
base.poly([[78, 62], [118, 62], [124, 72], [110, 76], [86, 76], [72, 72]], (x, y) => mix(hex("#f4f8ff"), hex("#a8c0d8"), clamp((y - 62) / 14 + noise2(x / 3, y, 2) * 0.2)), ICE);
// the lake, milky turquoise
base.rect(0, WL, W, 94, (x, y) => mix(hex("#7ad0c8"), hex("#3a9a9a"), clamp((y - WL) / 18)), LAKE);
const snap = new Canvas().copy(base);
for (let x = 0; x < W; x++) for (let y = WL; y < 92; y++) { const s = snap.get(x, 2 * WL - y - 1); if (snap.maskAt(x, 2 * WL - y - 1) === ROCK) base.put(x, y, mix(s, snap.get(x, y), 0.55), LAKE); }
// windswept scrub on the near shore
base.rect(0, 92, W, H, (x, y) => mix(hex("#a89a5a"), hex("#5a5a32"), clamp((y - 92) / 16 + fbm(x / 3, y / 2, 3, 8) * 0.5)), SCRUB);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#f4ece4", "#c8885a", "#3a2a22", "#1e1a1e"] });

const meta = {
  slug: "granite-towers-lake",
  name: "Granite Towers Lake",
  category: "landscapes",
  note: "Three sheer granite towers glow orange at sunrise over a milky turquoise glacial lake as cloud streams off their summits and guanacos walk the windswept shore.",
  tags: ["patagonia", "torres-del-paine", "chile", "mountains", "lake", "sunrise", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // cloud banners streaming off the summits in the west wind
    for (const [cx, top] of [[66, 12], [96, 6], [128, 14]]) for (let k = 0; k < 30; k++) {
      const p = ((t * 0.12 + k / 30) % 1), x = cx + p * 46, y = top + 2 + Math.sin(p * 5 + cx) * 2 + p * 4;
      for (let r = -1; r <= 1; r++) f.add(x, y + r, "#f4ece4", (1 - p) * 0.55 * (r ? 0.5 : 1), SKY);
    }
    // wind ruffling the lake in patches
    for (let y = WL + 2; y < 92; y++) for (let x = 0; x < W; x++) if (fbm(x / 10 - t * 0.3, y / 2, 2, 3) > 0.62) f.add(x, y, "#ffffff", 0.2, LAKE);
    // guanacos walking the shore
    for (let i = 0; i < 3; i++) {
      const x = ((t * 3 + i * 18) % (W + 40)) - 20, y = 100 + i, step = Math.floor(t * 3 + i) % 2;
      f.rect(x, y - 5, x + 6, y - 3, "#c8885a"); f.rect(x + 5, y - 9, x + 6, y - 5, "#c8885a"); f.put(x + 7, y - 9, "#c8885a");
      for (const l of [0, 5]) f.rect(x + l, y - 3, x + l + 1, y - step, "#3a2a22");
    }
    // a condor gliding wide circles
    const a = t * 0.25, cx = 150 + Math.cos(a) * 30, cy = 26 + Math.sin(a) * 6;
    for (let k = -5; k <= 5; k++) f.add(cx + k, cy + (Math.abs(k) > 3 ? -1 : 0), "#1e1a1e", 1, SKY);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"granite-valley-falls":()=>{
/* granite-valley-falls: a glacier-carved valley with a sheer granite dome and a ribbon waterfall leaping from the rim, evening, hand-built.
 * Painted once: the evening sky, the great half-dome glowing orange, the long sheer wall with the
 * waterfall's notch, the pine forest on the valley floor and the meadow with its river. Each frame drops
 * the ribbon fall with its drifting spray, moves the evening light up the dome and flies birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, falls, mist, pine, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, FALL = 3, FOREST = 4, MEADOW = 5;
const FX = 54;

const base = new Canvas();
base.sky([[0, "#4a6aa8"], [0.6, "#c8a8c0"], [1, "#f8d0b0"]], SKY, 0, 70);
// the half dome on the right: rounded back, sheer cut face toward us
for (let x = 110; x < 186; x++) {
  const u = (x - 110) / 76, top = u < 0.62 ? 22 - Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.62) / 0.62, 2))) * 14 + 14 : 22 + Math.pow((u - 0.62) / 0.38, 3) * 60;
  for (let y = Math.floor(top); y < 76; y++) {
    const face = u > 0.6, streak = Math.sin(x * 0.9 + noise2(x / 3, y / 8, 4) * 2) > 0.6 ? 0.15 : 0;
    base.put(x, y, face ? mix(hex("#ffb07a"), hex("#a86a5a"), clamp(streak + (y - top) / 90)) : mix(hex("#e8b8a0"), hex("#8a7080"), clamp((y - top) / 60 + streak)), ROCK);
  }
}
// the long sheer wall on the left, the notch the fall pours from
for (let x = 0; x < 110; x++) {
  const top = 30 + fbm(x / 9, 2, 3, 5) * 6 + (Math.abs(x - FX) < 4 ? 3 : 0);
  for (let y = Math.floor(top); y < 76; y++) {
    const streak = Math.sin(x * 1.1 + noise2(x / 3, y / 8, 6) * 2.5) > 0.55 ? 0.2 : 0;
    base.put(x, y, mix(mix(hex("#d8b8a8"), hex("#7a6a74"), clamp((y - top) / 50)), hex("#5a5060"), streak), ROCK);
  }
}
base.rect(FX - 2, 30, FX + 3, 76, "#5a5060", FALL);
// the pine forest on the valley floor, and the meadow with its river
for (let i = 0; i < 70; i++) pine(base, (i * 13) % W + (i % 4), 82 + (i % 3) * 2, 10 + (i % 5) * 3, i % 2 ? "#1e3a2a" : "#2a4a32", FOREST);
base.rect(0, 84, W, H, (x, y) => mix(hex("#b8b86a"), hex("#6a7a3a"), clamp((y - 84) / 24 + fbm(x / 4, y / 2, 2, 7) * 0.3)), MEADOW);
for (let y = 88; y < H; y++) { const x = 96 + Math.sin(y / 5) * 12 + (y - 88) * 0.8; base.rect(x - 2, y, x + 3 + (y - 88) * 0.15, y + 1, "#8ab8d0", MEADOW); }

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#eef6ff", "#a9c8dc", "#1e1a24", "#ffd8b0"] });

const meta = {
  slug: "granite-valley-falls",
  name: "Granite Valley Falls",
  category: "landscapes",
  note: "A ribbon waterfall leaps from the rim of a glacier-carved granite valley as the great half-dome glows orange in the evening light above the pines and the meadow river.",
  tags: ["yosemite", "half-dome", "waterfall", "granite", "valley", "evening", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    falls(f, t, FX - 1, FX + 3, 32, 78, { c: "#ffffff", c2: "#a9c8dc", speed: 28 });
    mist(f, t, { y0: 66, y1: 86, c: "#eef6ff", a: 0.55, speed: -0.06, scale: 10, cut: 0.4 });
    // the last light climbing the dome's face as the sun sets (30 s)
    const line = 76 - ((t % 30) / 30) * 50;
    for (let y = Math.floor(line); y < 76; y++) for (let x = 156; x < 186; x++) if (f.maskAt(x, y) === ROCK) f.add(x, y, "#5a4a6a", 0.35);
    birds(f, t, { n: 4, y: 14, period: 16, c: "#1e1a24", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"great-wall-sunset":()=>{
/* great-wall-sunset: the Great Wall winding over layered ridges at sunset, hand-built.
 * A static scene (sky, five ridge layers, the wall and its towers, the gate tower,
 * the walkway) is painted once; each frame adds drifting cloud, mist between the
 * ridges, the sun's glow, lit windows and birds. */
const { fbm, noise2, clamp, lerp, smooth, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};

// Palette: hand-picked anchors from the reference, filled in with steps between.
const ANCHORS = [
  ["#f4a466", "#f6923f", "#f47a45", "#ee6a52", "#e8786e", 6],
  ["#fff6cc", "#ffe39a", "#ffc46a", 4],
  ["#e9735a", "#d65e55", "#ffd7a0", 3],
  ["#d88a90", "#b56f8f", "#8e6091", "#6b5593", 6],
  ["#575592", "#46467f", "#3a3c6c", "#2e325a", 6],
  ["#262c4b", "#1f2541", "#1a1f37", "#141a2d", 5],
  ["#2b3a48", "#22303d", 2],
  ["#ffbe7c", "#f3a26a", "#e2895a", "#c9714f", "#a85d50", 6],
  ["#8a5662", "#6e4a5d", "#574058", 3],
  ["#7a6f8e", "#6a6082", "#5a5274", "#4a4565", 4],
  ["#2a1d28", "#ffd27a", "#ffe9b0", 3],
  ["#c98aa0", "#e0a0a8", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "great-wall-sunset", name: "Great Wall Sunset", category: "landscapes",
  note: "The Great Wall winds over layered blue ridges as the sun sets, with drifting cloud, rising mist and birds.",
  tags: ["sunset", "great-wall", "mountains", "china", "landmark", "halftone", "birds", "mist"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: {"tone": {"gamma": 0.62, "floor": 0.03, "sat": 0.82}},
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";

function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// Sky ids for the mask, so cloud and birds only cover sky.
const SKY = 1, RIDGE = 2, HILL = 3, WALL = 4, TOWER = 5, FORE = 6;

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H), depth = new Float32Array(W * H);
  const put = (x, y, c, m) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };
  const SUN = [0.835 * W, 0.42 * H], SUNR = 9.5;

  // 1. sky with the sun's warm glow
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / H;
    let c = ramp([[0, "#f4a466"], [0.18, "#f6943f"], [0.36, "#f47e44"], [0.48, "#ef6d50"], [0.6, "#e8786e"]], v / 0.6);
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    c = mix(c, hex("#ffc46a"), clamp(1 - d / 40) * 0.55);
    put(x, y, c, SKY);
  }
  // 2. ridges, far to near: each gets lighter (hazier) at its crest
  const ridges = [
    { base: 0.43, amp: 0.07, f: 3.2, s: 11, top: "#d88a90", bot: "#b56f8f" },
    { base: 0.48, amp: 0.08, f: 2.6, s: 23, top: "#b56f8f", bot: "#8e6091" },
    { base: 0.53, amp: 0.09, f: 2.2, s: 37, top: "#8e6091", bot: "#575592" },
    { base: 0.58, amp: 0.08, f: 2.9, s: 51, top: "#575592", bot: "#3a3c6c" },
    { base: 0.64, amp: 0.06, f: 3.5, s: 67, top: "#3a3c6c", bot: "#262c4b" },
  ];
  const crest = ridges.map((r) => Float32Array.from({ length: W }, (_, x) => (r.base - r.amp * (fbm((x / W) * r.f, r.s, 4, r.s) * 1.6 + Math.sin((x / W) * 9 + r.s) * 0.25)) * H));
  ridges.forEach((r, k) => {
    for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.floor(crest[k][x])); y < H; y++) {
      const t = clamp((y - crest[k][x]) / 18);
      put(x, y, mix(hex(r.top), hex(r.bot), t), RIDGE);
      depth[y * W + x] = k;
    }
  });
  // 3. the near hill the wall runs along: dark foliage with texture, right of the gate
  const hillTop = (x) => (0.6 + 0.05 * Math.sin((x / W) * 7.5 + 0.6) + 0.02 * noise2(x / 9, 3)) * H;
  for (let x = Math.floor(0.3 * W); x < W; x++) for (let y = Math.floor(hillTop(x)); y < H; y++) {
    const n = fbm(x / 6, y / 6, 3, 5), t = clamp((y - hillTop(x)) / 30);
    put(x, y, mix(mix(hex("#262c4b"), hex("#141a2d"), t), hex("#2b3a48"), n > 0.55 ? 0.6 : 0), HILL);
  }
  // 4. the wall winding along the crests, with watchtowers
  const PATH = [[0.36, 0.665], [0.44, 0.672], [0.52, 0.64], [0.6, 0.6], [0.655, 0.572], [0.7, 0.62], [0.76, 0.655], [0.84, 0.655], [0.9, 0.62], [0.965, 0.6], [1.02, 0.6]].map(([u, v]) => [u * W, v * H]);
  const pathPts = [];
  for (let i = 1; i < PATH.length; i++) {
    const [ax, ay] = PATH[i - 1], [bx, by] = PATH[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let j = 0; j < n; j++) pathPts.push([lerp(ax, bx, j / n), lerp(ay, by, j / n)]);
  }
  pathPts.forEach(([px, py], i) => {
    const x = Math.round(px), y = Math.round(py);
    put(x, y, hex("#f3a26a"), WALL); put(x, y + 1, hex("#c9714f"), WALL); put(x, y + 2, hex("#8a5662"), WALL);
    if (i % 4 === 0) put(x, y - 1, hex("#e2895a"), WALL); // battlements
  });
  const towers = [[0.6, 0.6, 3, 4], [0.655, 0.572, 3, 4], [0.84, 0.655, 2, 3], [0.965, 0.6, 2, 3]];
  for (const [u, v, w, h] of towers) {
    const cx = Math.round(u * W), by = Math.round(v * H);
    for (let y = by - h; y <= by + 1; y++) for (let x = cx - w; x <= cx + w; x++) put(x, y, x > cx ? hex("#ffbe7c") : hex("#c9714f"), TOWER);
    for (let x = cx - w; x <= cx + w; x += 2) put(x, by - h - 1, hex("#e2895a"), TOWER);
    put(cx, by - 1, hex("#2a1d28"), TOWER);
  }
  // 5. the gate tower on the left
  const T = { x0: 0.18 * W, x1: 0.37 * W, y0: 0.52 * H, y1: 0.7 * H };
  for (let y = Math.floor(T.y0); y < T.y1; y++) for (let x = Math.floor(T.x0); x < T.x1; x++) {
    const lit = (x - T.x0) / (T.x1 - T.x0), n = noise2(x / 2.5, y / 2.5, 9) * 0.12;
    put(x, y, mix(hex("#a85d50"), hex("#ffbe7c"), clamp(lit * 1.15 - 0.1 + n)), TOWER);
  }
  for (let x = Math.floor(T.x0); x < T.x1; x += 3) { put(x, Math.floor(T.y0) - 1, hex("#e2895a"), TOWER); put(x + 1, Math.floor(T.y0) - 1, hex("#e2895a"), TOWER); }
  // pavilion and its swept roof
  const P0 = 0.235 * W, P1 = 0.33 * W;
  for (let y = Math.floor(0.47 * H); y < T.y0 - 1; y++) for (let x = Math.floor(P0); x < P1; x++) put(x, y, mix(hex("#c9714f"), hex("#ffbe7c"), (x - P0) / (P1 - P0)), TOWER);
  const roof = [[P0 - 5, 0.475 * H], [P1 + 5, 0.475 * H], [P1 - 2, 0.435 * H], [(P0 + P1) / 2, 0.42 * H], [P0 + 2, 0.435 * H]];
  for (let y = Math.floor(0.41 * H); y < 0.48 * H; y++) for (let x = Math.floor(P0 - 6); x < P1 + 6; x++) if (inPoly(x + 0.5, y + 0.5, roof)) put(x, y, (y - 0.42 * H) / (0.055 * H) > 0.75 ? hex("#574058") : hex("#2a1d28"), TOWER);
  // door
  for (let y = Math.floor(0.6 * H); y < T.y1; y++) for (let x = Math.floor(0.235 * W); x < 0.258 * W; x++) if (!(y < 0.615 * H && (x < 0.239 * W || x > 0.254 * W))) put(x, y, hex("#141a2d"), TOWER);
  const windows = [[0.295, 0.6], [0.315, 0.6], [0.335, 0.6], [0.265, 0.495], [0.3, 0.495]].map(([u, v]) => [Math.round(u * W), Math.round(v * H)]);
  // 6. foreground: walkway between two parapets, running out of the bottom left
  const leftPar = [[0, 0.79 * H], [0.2 * W, 0.66 * H], [0.21 * W, 0.71 * H], [0, 0.93 * H]];
  const walk = [[0, 0.93 * H], [0.21 * W, 0.71 * H], [0.24 * W, 0.71 * H], [0.33 * W, H], [0, H]];
  const rightPar = [[0.24 * W, 0.68 * H], [0.28 * W, 0.68 * H], [0.5 * W, H], [0.33 * W, H], [0.24 * W, 0.73 * H]];
  for (let y = Math.floor(0.6 * H); y < H; y++) for (let x = 0; x < 0.52 * W; x++) {
    const px = x + 0.5, py = y + 0.5, near = clamp((y - 0.66 * H) / (0.34 * H));
    if (inPoly(px, py, walk)) put(x, y, mix(hex("#7a6f8e"), hex("#4a4565"), clamp(near * 0.7 + (noise2(x / 3, y / 3, 4) - 0.5) * 0.15)), FORE);
    else if (inPoly(px, py, leftPar) || inPoly(px, py, rightPar)) {
      const face = inPoly(px, py, rightPar) ? (x - 0.24 * W) / (0.26 * W) : 0.6;
      put(x, y, mix(hex("#c9714f"), hex("#ffbe7c"), clamp(face * 0.8 + 0.1)), FORE);
    }
  }
  // merlons: blocks on top of both parapets, lit tops and shaded sides
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const lx = Math.round(lerp(1, 0.19 * W, t)), ly = Math.round(lerp(0.79 * H, 0.66 * H, t)), ls = Math.round(lerp(5, 2, t));
    for (let y = ly - ls; y < ly; y++) for (let x = lx; x < lx + ls; x++) put(x, y, y === ly - ls ? hex("#ffbe7c") : hex("#e2895a"), FORE);
    const rx = Math.round(lerp(0.26 * W, 0.47 * W, t)), ry = Math.round(lerp(0.68 * H, 0.98 * H, t)), rs = Math.round(lerp(2, 8, t));
    for (let y = ry - rs; y < ry; y++) for (let x = rx; x < rx + rs * 1.6; x++) put(x, y, y < ry - rs + Math.max(1, rs / 3) ? hex("#ffbe7c") : hex("#a85d50"), FORE);
  }
  // 7. foliage on the hillside in front of the far wall
  for (let y = Math.floor(0.62 * H); y < H; y++) for (let x = Math.floor(0.37 * W); x < W; x++) {
    const i = y * W + x;
    if (mask[i] === FORE || mask[i] === TOWER) continue;
    const n = fbm(x / 5, y / 5, 4, 77);
    if (y > hillTop(x) + 2 && n > 0.52) put(x, y, n > 0.62 ? hex("#2b3a48") : hex("#1f2541"), HILL);
  }

  // per-frame
  const out = new Float32Array(W * H * 3), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };
  const birds = Array.from({ length: 7 }, (_, i) => ({ dx: (i % 4) * 5 + (i > 3 ? 2 : 0), dy: Math.floor(i / 2) * 2 + (i % 2), ph: i * 0.7 }));

  return (t) => {
    out.set(rgb);
    const add = (x, y, c, a, only) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (only && mask[i] !== only) return;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
    };
    // sun: disk with a breathing glow, a thin cloud across its lower half
    const glow = 1; // steady: no breathing brightness
    for (let y = Math.floor(SUN[1] - 22); y < SUN[1] + 22; y++) for (let x = Math.floor(SUN[0] - 30); x < SUN[0] + 30; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SUNR) add(x, y, d < SUNR - 2 ? hex("#fff6cc") : hex("#ffe39a"), 1, SKY);
      else add(x, y, hex("#ffc46a"), clamp(1 - (d - SUNR) / 20) * 0.45 * glow, SKY);
    }
    // clouds: long thin streaks drifting left, wrapping
    const clouds = [[0.2, 0.42, 0.21, 2.2, "#e9735a", 0.6], [0.78, 0.5, 0.11, 1.1, "#d65e55", 0.7], [0.82, 0.28, 0.17, 1.3, "#ffd7a0", 0.8], [0.4, 0.3, 0.26, 1, "#e9735a", 0.5], [0.95, 0.22, 0.45, 0.9, "#d65e55", 0.9], [0.1, 0.25, 0.3, 0.8, "#ffd7a0", 0.6]];
    for (const [u, len, v, thick, col, speed] of clouds) {
      const cx = ((((u * W - t * speed * 1.6) % (W * 1.5)) + W * 1.5) % (W * 1.5)) - W * 0.25, cy = v * H, L = len * W;
      for (let y = Math.floor(cy - thick * 3); y <= cy + thick * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.11 + v * 40) * thick;
        const a = clamp(along * 2) * clamp(1 - Math.abs(y - cy - wob) / (thick * 1.6 * (0.4 + along)));
        if (a > 0.05) add(x, y, hex(col), a * 0.9, SKY);
      }
    }
    // mist rising between the far ridges
    for (let k = 1; k < 4; k++) for (let x = 0; x < W; x++) {
      const y0 = Math.floor(crest[k][x]);
      for (let y = y0 - 2; y < y0 + 6; y++) {
        const n = fbm(x / 22 - t * 0.12 * k, y / 4 + k * 7, 3, k);
        const a = clamp((n - 0.48) * 2.2) * 0.45 * (1 - Math.abs(y - y0 - 1) / 6);
        if (a > 0.02 && mask[y * W + x] === RIDGE) add(x, y, hex("#e0a0a8"), a);
      }
    }
    // lantern windows flicker
    windows.forEach(([x, y], i) => {
      const f = 0.55 + 0.45 * Math.sin(t * (3 + i) + i * 2.1) * Math.sin(t * 1.3 + i);
      for (let yy = y; yy < y + 3; yy++) for (let xx = x; xx < x + 2; xx++) add(xx, yy, mix(hex("#2a1d28"), hex("#ffd27a"), clamp(0.55 + f * 0.45)), 1);
    });
    // birds: a small flock crossing the sky every 18 s, flapping
    const bt = (t % 18) / 18, fx = lerp(W + 10, -40, bt), fy = 0.2 * H + Math.sin(bt * 6) * 4;
    for (const b of birds) {
      const x = Math.round(fx + b.dx), y = Math.round(fy + b.dy + Math.sin(t * 2 + b.ph)), up = Math.sin(t * 9 + b.ph) > 0;
      add(x, y, hex("#2a1d28"), 1, SKY);
      add(x - 1, y + (up ? -1 : 0), hex("#2a1d28"), 1, SKY); add(x + 1, y + (up ? -1 : 0), hex("#2a1d28"), 1, SKY);
    }

    // to text: palette key + level (brightness against the palette colour)
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"harbour-neon-skyline":()=>{
/* harbour-neon-skyline: a neon city skyline over a night harbour, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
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
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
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
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, put, add, get };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };

const PAL = buildPal([
  ["#1c2060", "#2c2e7c", "#5038a0", "#8a48b0", "#d060a8", "#ff8c96", "#ffb09a", "#ffd4a8", 15],
  ["#8a60b0", "#a476c0", "#c090cc", 3],
  ["#06070f", "#0c0e1e", "#14172e", "#1e2140", 4],
  ["#f0bc68", "#e09a50", "#c87e46", "#7a4a3a", 4],
  ["#ff3fa4", "#ff9ad4", "#3fe6ff", "#b0f6ff", 4],
  ["#fffbea", "#fff0c4", "#e6d2b8", "#a87a9a", 4],
  ["#04060f", "#090d26", "#111843", "#1c2258", 5],
  ["#5a2a68", "#8a3f74", "#c6a7a0", 3],
  ["#262840", "#3a3c5a", "#ff3a3a", "#ff8a6a", "#fff4dc", 5],
  ["#e8e8f2", "#9aa0c0", 2],
]);

const meta = {
  slug: "harbour-neon-skyline", name: "Neon Harbour Ferry", category: "landscapes",
  note: "A neon city skyline over a night harbour under a full moon, with office windows switching on and off, a ferry crossing and cars streaming over the bridge.",
  tags: ["city", "night", "harbour", "skyline", "neon", "ferry", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put } = C, R = rng(7);
  const HZ = 74, MOON = [50, 24], MR = 8;
  const isSky = new Uint8Array(W * H);
  // 1. sky: deep navy to a magenta city glow at the horizon, moon halo
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#1c2060"], [0.25, "#2c2e7c"], [0.45, "#5038a0"], [0.6, "#8a48b0"], [0.74, "#d060a8"], [0.86, "#ff8c96"], [0.95, "#ffb09a"], [1, "#ffd4a8"]], y / HZ);
    const d = Math.hypot(x - MOON[0], y - MOON[1]);
    c = mix(c, hex("#a87a9a"), clamp(1 - (d - MR) / 26) * 0.5);
    if (d < MR) c = d < MR - 1.5 ? hex("#fffbea") : hex("#fff0c4");
    put(x, y, c); isSky[y * W + x] = 1;
  }
  // moon craters, faint
  for (const [dx, dy, r] of []) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) < r) put(MOON[0] + dx + x, MOON[1] + dy + y, hex("#e6d2b8"));
  // 2. far skyline: hazy violet blocks
  for (let x = 0; x < W;) {
    const w = 3 + Math.floor(R() * 7), h = 4 + Math.floor(R() * 9 * (0.6 + 0.6 * Math.sin(x / 30)));
    for (let xx = x; xx < x + w && xx < W; xx++) for (let y = HZ - h; y < HZ; y++) { put(xx, y, mix(hex("#c090cc"), hex("#a476c0"), (y - (HZ - h)) / h)); isSky[y * W + xx] = 0; }
    x += w + (R() < 0.3 ? 1 : 0);
  }
  // 3. mid skyline: dark towers with window grids and neon
  const windows = [];
  const towers = [];
  let x = -2;
  while (x < 128) {
    const w = 6 + Math.floor(R() * 9);
    let h = 14 + Math.floor(R() * 26);
    if (x > 78 && x < 92) h = 58; // the tall one
    towers.push([x, w, h]);
    x += w + 1;
  }
  for (const [x0, w, h] of towers) {
    const top = HZ - h;
    for (let xx = x0; xx < x0 + w; xx++) for (let y = top; y < HZ; y++) put(xx, y, xx === x0 ? hex("#1e2140") : hex("#0c0e1e"));
    if (h === 58) { // stepped crown and spire
      for (let y = top - 6; y < top; y++) for (let xx = x0 + 2 + Math.floor((top - y) / 3); xx < x0 + w - 2 - Math.floor((top - y) / 3); xx++) put(xx, y, hex("#0c0e1e"));
      for (let y = top - 16; y < top - 6; y++) put(x0 + (w >> 1), y, hex("#14172e"));
    }
    for (let y = top + 2; y < HZ - 2; y += 3) for (let xx = x0 + 1; xx < x0 + w - 1; xx += 2) windows.push([xx, y, windows.length]);
  }
  // neon signs: pink and cyan bars on three towers
  const neon = [[towers[3], "#ff3fa4"], [towers[7], "#3fe6ff"], [towers[11], "#ff3fa4"], [towers[14], "#3fe6ff"]].filter((n) => n[0]);
  for (const [[x0, w, h], col] of neon) {
    const y0 = HZ - h + 3;
    for (let xx = x0 + 1; xx < x0 + w - 1; xx++) for (let k = 0; k < 3; k++) put(xx, y0 + k, hex(col));
  }
  // 4. the bridge on the right: deck rising toward the viewer, two towers, cables
  const deckY = (x) => lerp(70, 61, (x - 118) / 74);
  for (let bx = 118; bx < W; bx++) {
    const y = Math.round(deckY(bx));
    for (let yy = y; yy < y + 3; yy++) put(bx, yy, yy === y ? hex("#3a3c5a") : hex("#262840"));
    for (let yy = y + 3; yy < HZ + 1; yy++) if (bx % 22 === 0 || bx % 22 === 1) put(bx, yy, hex("#262840"));
  }
  const btow = [140, 176];
  for (const tx of btow) {
    const dy = Math.round(deckY(tx)), top = dy - (tx > 160 ? 34 : 26);
    for (let y = top; y < HZ; y++) for (let xx = tx - 2; xx <= tx + 1; xx++) put(xx, y, hex("#262840"));
  }
  const cable = (xa, ya, xb, yb, sag) => { for (let s = 0; s <= 1; s += 0.004) put(lerp(xa, xb, s), lerp(ya, yb, s) + sag * 4 * s * (1 - s), hex("#3a3c5a")); };
  const tt = btow.map((tx) => [tx, Math.round(deckY(tx)) - (tx > 160 ? 34 : 26)]);
  cable(tt[0][0], tt[0][1], tt[1][0], tt[1][1], 22);
  for (let sx = tt[0][0] + 4; sx < tt[1][0] - 2; sx += 4) { const s = (sx - tt[0][0]) / (tt[1][0] - tt[0][0]), cy = lerp(tt[0][1], tt[1][1], s) + 22 * 4 * s * (1 - s); for (let y = Math.round(cy); y < deckY(sx); y++) put(sx, y, hex("#262840")); }
  for (const [tx, ty] of tt) for (let xx = tx - 2; xx <= tx + 2; xx++) { put(xx, ty + 4, hex("#262840")); put(xx, ty + 12, hex("#262840")); }
  cable(118, deckY(118), tt[0][0], tt[0][1], 3);
  cable(tt[1][0], tt[1][1], W + 10, deckY(W) - 30, 8);
  for (let lx = 122; lx < W; lx += 9) put(lx, Math.round(deckY(lx)) - 1, hex("#f0bc68"));
  // 5. harbour water with mirrored, broken reflections
  for (let y = HZ; y < H; y++) for (let xx = 0; xx < W; xx++) {
    const v = (y - HZ) / (H - HZ);
    let c = ramp([[0, "#ffb09a"], [0.12, "#ff8c96"], [0.35, "#d060a8"], [0.7, "#5038a0"], [1, "#2c2e7c"]], v);
    const band = fbm(xx / 26, y * 0.9, 3, 4);
    const src = C.get(xx, 2 * HZ - y - 1), Ls = (src[0] + src[1] + src[2]) / 765;
    const a = clamp((band - 0.35) * 2.5) * (0.8 - v * 0.4);
    c = mix(c, mix(src, hex("#06070f"), 0.3), a * 1.2);
    if (Math.abs(xx - MOON[0]) < 6 - v * 3 && noise2(xx / 3, y * 1.3, 8) > 0.38) c = mix(c, hex("#ffd4a8"), 0.9 - v * 0.5);
    put(xx, y, c);
  }
  // shoreline quay
  for (let xx = 0; xx < 124; xx++) put(xx, HZ, hex("#06070f"));

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const WIN = [hex("#f0bc68"), hex("#e09a50"), hex("#c87e46")], OFF = hex("#14172e");
  const HULL = hex("#06070f"), WHITE = hex("#e8e8f2"), GREY = hex("#9aa0c0"), LAMP = hex("#f0bc68"), RED = hex("#ff3a3a"), HEAD = hex("#fff4dc"), DARK = hex("#090d26"), WAKE = hex("#ffc49a");
  const cars = Array.from({ length: 9 }, (_, i) => ({ ph: hash(i, 3), sp: 0.05 + hash(i, 9) * 0.03, dir: i % 2 }));

  return (t) => {
    out.set(base);
    // windows switch on and off on their own slow clocks
    for (const [wx, wy, i] of windows) {
      const per = 4 + (i % 7) * 1.7, k = Math.floor(t / per + hash(i, 1) * 9);
      const on = hash(i, k) < 0.42;
      put(wx, wy, on ? WIN[i % 3] : OFF);
    }
    // slow ripple lines drifting across the water
    for (let r = 0; r < 14; r++) {
      const y = HZ + 3 + Math.floor(hash(r, 5) * 30), len = 6 + hash(r, 6) * 14;
      const x0 = ((hash(r, 7) * W - t * (2 + hash(r, 8) * 3)) % (W + 30) + W + 30) % (W + 30) - 15;
      for (let xx = 0; xx < len; xx++) C.add(x0 + xx, y, DARK, 0.6);
    }
    // ferry crossing left to right, with a wake
    const fx = ((t * 4 + 70) % (W + 70)) - 35, fy = 84;
    for (let k = 1; k < 34; k++) { const sx = fx - k, spread = Math.floor(k / 6); C.add(sx, fy + 1 + spread, WAKE, 0.7 - k / 50); C.add(sx, fy + 1 - Math.min(spread, 1), WAKE, 0.4 - k / 90); }
    for (let xx = 0; xx < 26; xx++) for (let yy = 0; yy < 3; yy++) if (xx > yy && xx < 25 - (yy === 2 ? 1 : 0)) put(fx + xx, fy - yy + 1, HULL);
    for (let xx = 4; xx < 21; xx++) { put(fx + xx, fy - 2, WHITE); put(fx + xx, fy - 3, xx % 2 ? LAMP : WHITE); }
    for (let xx = 7; xx < 18; xx++) { put(fx + xx, fy - 4, GREY); put(fx + xx, fy - 5, xx % 2 ? LAMP : WHITE); }
    for (let yy = 6; yy < 9; yy++) { put(fx + 12, fy - yy, RED); put(fx + 13, fy - yy, HULL); }
    // cars on the bridge as moving lights
    for (const c of cars) {
      const u = (c.ph + t * c.sp) % 1, bx = c.dir ? lerp(W + 4, 118, u) : lerp(118, W + 4, u);
      const by = Math.round(deckY(bx)) - 1;
      if (bx < 119 || bx >= W) continue;
      if (c.dir) { put(bx, by + 1, HEAD); put(bx + 1, by + 1, LAMP); } else { put(bx, by + 2, RED); put(bx - 1, by + 2, RED); }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"hawa-mahal-morning":()=>{
/* hawa-mahal-morning: a pink honeycomb palace facade of tiny windows in morning light, pigeons wheeling past. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#3a7ac8", "#6aa4e0", "#a8cef0", "#f4e4c8"], 10));
const SUN = grp(["#fff0c0", "#ffffff"]);
const PINK = grp(gradient(["#7a2e3a", "#a8464e", "#d0686a", "#ea8c80", "#ffb8a0", "#ffd8c0"], 12));
const JALI = grp(["#3a141e", "#6a2a34"]);
const TRIM = grp(["#e8c8b8", "#fff4ea"]);
const STREET = grp(gradient(["#6a5040", "#a88870", "#d0b498"], 5));
const BIRD = grp(["#5a5a68", "#c8ccd8"]);

const meta = {
  slug: "hawa-mahal-morning",
  name: "Hawa Mahal Morning",
  category: "landscapes",
  note: "A pink palace facade of countless small latticed windows catches the morning sun as pigeons wheel past.",
  tags: ["india", "palace", "architecture", "morning", "travel", "wallpaper"],
  cols: 96, rows: 38, fps: 20,
  palette: palette(P),
};

const CX = 48, BASE = 33;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(29);
  // storeys from the ground up: [halfWidth, height]
  const storeys = [[42, 6], [38, 6], [32, 5], [25, 5], [17, 4]];
  const fch = new Array(cols * rows).fill(null), fco = new Array(cols * rows).fill(null), fv = new Float32Array(cols * rows);
  const put = (x, y, ch, kind, v) => { if (x < 0 || x >= cols || y < 0 || y >= rows) return; const i = x + y * cols; fch[i] = ch; fco[i] = kind; fv[i] = v; };
  let y1 = BASE;
  storeys.forEach(([hw, h], s) => {
    const y0 = y1 - h;
    for (let y = y0; y < y1; y++) for (let x = CX - hw; x <= CX + hw; x++) {
      const lx = x - (CX - hw);
      const bay = Math.floor(lx / 4), bx = lx % 4, by = (y - y0) % 3;
      const bulge = bay % 2 === 0 ? 0.08 : -0.04;         // alternating projecting bays
      const lit = 0.45 + (1 - (x - CX + hw) / (2 * hw)) * 0.25 + bulge - s * 0.02;
      if (y === y0) { put(x, y, "▄", "trim", 0); continue; }
      if (bx === 3) { put(x, y, "█", "pink", lit - 0.18); continue; }
      if (by === 1) put(x, y, bx === 1 ? "▀" : "▄", "pink", lit + (bx === 0 ? 0.15 : -0.05));
      else if (by === 2) put(x, y, bx === 1 ? "▒" : "█", bx === 1 ? "jali" : "pink", bx === 1 ? 0 : lit + (bx === 0 ? 0.1 : -0.1));
      else put(x, y, bx === 1 ? "▓" : "█", bx === 1 ? "jali" : "pink", bx === 1 ? 1 : lit);
    }
    // little domed kiosks along the top edge of each storey
    for (let x = CX - hw + 1; x <= CX + hw - 1; x += 4) {
      put(x, y0 - 1, "▄", "pink", 0.7); put(x + 1, y0 - 1, "█", "pink", 0.8); put(x + 2, y0 - 1, "▄", "pink", 0.55);
      put(x + 1, y0 - 2, "▲", "pink", 0.75);
    }
    y1 = y0 - 1;
  });
  // crowning arch
  for (let j = 0; j < 4; j++) for (let x = CX - 7 + j * 2; x <= CX + 7 - j * 2; x++) put(x, y1 - j, j === 3 ? "▲" : "█", "pink", 0.65 + (CX - x) * 0.03);
  put(CX - 3, y1 - 1, "▒", "jali", 0); put(CX + 3, y1 - 1, "▒", "jali", 0);
  // ground arcade
  for (let y = BASE; y < BASE + 2; y++) for (let x = CX - 44; x <= CX + 44; x++) {
    const arch = (x - CX + 44) % 6;
    put(x, y, arch > 1 && arch < 5 && y > BASE ? "█" : "█", arch > 1 && arch < 5 && y > BASE ? "jali" : "pink", arch > 1 && arch < 5 ? 1 : 0.4);
  }
  const flock = Array.from({ length: 16 }, () => [r() * TAU, (r() - 0.5) * 8, (r() - 0.5) * 4, r() * TAU]);
  const sx = 12, sy = 3;

  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - sx) / 2, y - sy);
      if (y >= BASE + 2) {
        const v = clamp(0.4 + (y - BASE) * 0.08 + noise2(x * 0.3, y, 3) * 0.3 - (x / cols) * 0.2);
        g.set(x, y, "█", STREET(v));
        continue;
      }
      const v = clamp(y / BASE * 0.7 + Math.exp(-d / 10) * 0.6 + (fbm(x * 0.04 - t * 0.04, y * 0.3, 3, 2) - 0.5) * 0.2);
      if (d < 3) g.set(x, y, "█", SUN(d < 2 ? 1 : 0));
      else g.set(x, y, v > 0.4 ? "█" : "▓", SKY(v));
    }
    // facade, with a slow brightening of the morning light
    const morning = 0.06 * Math.sin(t * 0.3);
    for (let i = 0; i < fch.length; i++) {
      if (!fch[i]) continue;
      const k = fco[i], x = i % cols, y = Math.floor(i / cols);
      const shine = Math.exp(-(((x - ((t * 6) % 140) + 20) / 8) ** 2)) * 0.12;   // a slow glint across the facade
      g.set(x, y, fch[i], k === "pink" ? PINK(clamp(fv[i] + morning + shine)) : k === "jali" ? JALI(fv[i]) : TRIM(1));
    }
    // pigeons wheeling in a loose flock
    const fx = CX + Math.sin(t * 0.25) * 30, fy = 9 + Math.sin(t * 0.4) * 4;
    for (const [a0, ox, oy, ph] of flock) {
      const a = a0 + t * 0.6;
      const x = fx + Math.cos(a) * 9 + ox, y = fy + Math.sin(a) * 3 + oy;
      const up = Math.sin(t * 10 + ph) > 0;
      g.set(x, y, up ? "╲" : "╱", BIRD(1)); g.set(x + 1, y, up ? "╱" : "╲", BIRD(1));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"himalaya-peaks":()=>{
/* himalaya-peaks: high snow peaks above drifting cloud, prayer flags fluttering in the foreground. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#0a2460", "#1c4a9a", "#4a82cc", "#9cc4ec"], 10));
const SNOW = grp(gradient(["#34446e", "#6a80b0", "#b4c6e4", "#ffffff"], 10));
const ROCK = grp(gradient(["#1a1e2e", "#2e3448", "#4a5068"], 5));
const FARM = grp(["#7a92c0", "#a8bcdc"]);
const CLOUD = grp(gradient(["#c0cce0", "#e8eef8", "#ffffff"], 4));
const GROUND = grp(gradient(["#1a120e", "#3a2a1e", "#5a4430"], 5));
const POLE = grp(["#4a3424", "#8a6a48"]);
const STRING = grp(["#c8b8a0"]);
const FLAGS = [grp(["#1a5ad8", "#3a7aff"]), grp(["#d8dce4", "#ffffff"]), grp(["#c82020", "#ff3a3a"]), grp(["#1a9a3a", "#3ad05a"]), grp(["#e8b800", "#ffdc3a"])];

const meta = {
  slug: "himalaya-peaks",
  name: "Himalaya Peaks",
  category: "landscapes",
  note: "Sharp snow peaks rise above drifting cloud while strings of prayer flags flutter in the wind.",
  tags: ["mountains", "snow", "prayer flags", "himalaya", "landscape", "wallpaper"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const ridged = (x, s, f) => { let v = 0, a = 0.6, fr = f; for (let o = 0; o < 4; o++) { v += a * (1 - Math.abs(2 * noise2(x * fr, o * 3, s + o) - 1)); a *= 0.5; fr *= 2; } return v; };
  const main = Float32Array.from({ length: cols + 2 }, (_, i) => {
    const x = i - 1;
    return 33 - Math.pow(ridged(x, 3, 0.035), 1.8) * 24 - 7 * Math.exp(-(((x - 58) / 16) ** 2)) - 3 * Math.exp(-(((x - 22) / 10) ** 2));
  });
  const far = Float32Array.from({ length: cols }, (_, x) => 18 - ridged(x + 40, 9, 0.05) * 10);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = noise2(x * 0.5, y * 0.12, 5) * 0.6 + noise2(x * 0.15, y * 0.3, 6) * 0.4;
  const groundTop = (x) => 30 + 2.5 * Math.sin(x * 0.05) + noise2(x * 0.2, 2, 9) * 2;

  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / 22 + (fbm(x * 0.03, y * 0.2 - t * 0.02, 2, 1) - 0.5) * 0.15);
      g.set(x, y, "█", SKY(v));
      if (y >= far[x]) g.set(x, y, y - far[x] < 2 ? "▓" : "█", FARM(y - far[x] < 2 ? 1 : 0));
    }
    // main range: sunlit faces white, shadow faces blue, rock showing low down
    for (let x = 0; x < cols; x++) {
      const top = main[x + 1];
      const s = main[x + 2] - main[x];           // > 0 falls away to the right; sun is to the left
      for (let y = Math.ceil(top); y < rows; y++) {
        const depth = y - top, tx = tex[x + y * cols];
        const snowline = 21 + tx * 6;
        if (y > snowline) { g.set(x, y, tx > 0.55 ? "▓" : "█", ROCK(clamp(tx * 0.9 - depth * 0.01))); continue; }
        const lit = clamp(0.5 - s * 0.7 + (tx - 0.5) * 0.6 - depth * 0.03);
        g.set(x, y, sh(0.5 + lit), SNOW(lit));
      }
    }
    // cloud drifting through the valleys
    for (let y = 14; y < 32; y++) {
      const lane = Math.exp(-(((y - 23) / 4.5) ** 2));
      for (let x = 0; x < cols; x++) {
        const n = fbm(x * 0.04 - t * 0.22, y * 0.25 + t * 0.03, 4, 12);
        const c = n * lane * 1.8 - 0.5;
        if (c > 0.04) g.set(x, y, c > 0.18 ? "█" : "▓", CLOUD(clamp(c * 2.5)));
      }
    }
    // foreground ridge
    for (let x = 0; x < cols; x++) for (let y = Math.floor(groundTop(x)); y < rows; y++)
      g.set(x, y, noise2(x * 0.4, y * 0.8, 3) > 0.6 ? "▓" : "█", GROUND(clamp(0.3 + noise2(x * 0.2, y * 0.5, 4) * 0.6 - (y - 30) * 0.05)));
    // pole and two strings of flags
    for (let y = 13; y < 33; y++) { g.set(7, y, "█", POLE(1)); g.set(8, y, "▌", POLE(0)); }
    g.set(7, 12, "▲", POLE(1));
    const lines = [[8, 15, cols, 21, 3], [8, 20, cols, 29, 2.5]];
    lines.forEach(([x0, y0, x1, y1, sag], li) => {
      let k = 0;
      for (let x = x0; x < x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const sagNow = sag * (1 + 0.1 * Math.sin(t * 1.3 + li));
        const y = y0 + (y1 - y0) * u + sagNow * 4 * u * (1 - u);
        g.set(x, y, "─", STRING(0));
        if ((x - x0) % 4 === 1 && x + 2 < cols) {
          const fl = FLAGS[k % 5];
          const flap = Math.sin(t * 7 + x * 0.5 + li * 2);
          const fy = Math.floor(y) + 1;
          g.set(x, fy, "█", fl(1)); g.set(x + 1, fy, flap > -0.4 ? "█" : "▓", fl(flap > 0 ? 1 : 0)); if (flap > 0.3) g.set(x + 2, fy, "▌", fl(0));
          g.set(x + (flap > 0 ? 1 : 0), fy + 1, "█", fl(0)); g.set(x + 1 + (flap > 0 ? 1 : 0), fy + 1, flap > 0.5 ? "▀" : "▓", fl(0));
          k++;
        }
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"kerala-backwaters":()=>{
/* kerala-backwaters: a thatched houseboat gliding along palm-lined backwaters. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#3a78b8", "#78aad8", "#c8dce4", "#f8e4b0"], 10));
const FAR = grp(["#123018", "#1e4a24", "#2e6a30"]);
const WATER = grp(gradient(["#0e2e2a", "#1e4e44", "#3a7a68", "#7aaea0", "#c8dcc8"], 12));
const LEAF = grp(gradient(["#0a3214", "#1a5a22", "#3a8a2e", "#7cc048"], 6));
const TRUNK = grp(["#3a2a1a", "#6a5030"]);
const STRAW = grp(gradient(["#8a5a20", "#c08a38", "#e8b860", "#ffe09a"], 6));
const WOOD = grp(["#1e0e06", "#3e2010", "#6a3a1a"]);
const WIN = grp(["#120a06", "#ffc860"]);
const BANK = grp(["#1a3a14", "#2e5a1e", "#4a7a2a"]);
const FOAM = grp(["#a8c8c0", "#e8f4f0"]);

const meta = {
  slug: "kerala-backwaters",
  name: "Kerala Backwaters",
  category: "landscapes",
  note: "A thatched houseboat glides along calm green backwaters lined with leaning coconut palms.",
  tags: ["india", "river", "boat", "palms", "tropical", "wallpaper"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const HZ = 13;
const BOAT = [
  "     ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄       ",
  "   ▄███████████████████▄     ",
  " ▄██▓█▓█▓█▓█▓█▓█▓█▓█▓███▄    ",
  "▐█ ▪ █ ▪ █ ▪ █ ▪ █ ▪ █ ▪ ██▌  ",
  "▀▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▀",
];

function palm(g, bx, by, lean, h, ph, t) {
  const sway = Math.sin(t * 1.1 + ph) * 0.5;
  let tx = bx, ty = by;
  for (let j = 0; j < h; j++) {
    const f = j / h;
    tx = bx + lean * j * (0.6 + f) + f * f * sway; ty = by - j * 0.8;
    g.set(tx, ty, "█", TRUNK(j % 2)); g.set(tx + Math.sign(lean), ty, "▓", TRUNK(0));
  }
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + 0.3 + Math.sin(t * 1.4 + k + ph) * 0.07;
    const len = 8 + (k % 3);
    for (let s = 1; s <= len; s++) {
      const fx = tx + Math.cos(a) * s * 1.7 + sway * s * 0.08, fy = ty + Math.sin(a) * s * 0.45 + 0.04 * s * s;
      g.set(fx, fy, "█", LEAF(clamp(0.2 + (1 - s / len) * 0.5 + (Math.sin(a) < 0 ? 0.3 : 0))));
      if (s > 2 && s < len - 1) g.set(fx, fy + 1, "▓", LEAF(0.15));
    }
  }
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(8);
  const farTop = Float32Array.from({ length: cols }, (_, x) => HZ - 2 - 2.5 * fbm(x * 0.12, 1, 3, 4));
  const crowns = Array.from({ length: 14 }, () => [Math.floor(r() * cols), HZ - 5 - Math.floor(r() * 3)]);
  const weeds = Array.from({ length: 14 }, () => [r() * 140, HZ + 4 + r() * 18, 0.5 + r()]);

  return (t) => {
    g.clear();
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / HZ * 0.9 + (fbm(x * 0.04 - t * 0.03, y * 0.3, 3, 2) - 0.5) * 0.3);
      g.set(x, y, v > 0.4 ? "█" : "▓", SKY(v));
    }
    // far bank: a dense wall of palms
    for (let x = 0; x < cols; x++) for (let y = Math.ceil(farTop[x]); y <= HZ; y++) g.set(x, y, noise2(x * 0.5, y, 2) > 0.6 ? "▓" : "█", FAR(y === Math.ceil(farTop[x]) ? 2 : 1));
    for (const [cx, cy] of crowns) {
      for (let j = cy; j < farTop[cx]; j++) g.set(cx, j, "│", TRUNK(0));
      g.text(cx - 2, cy, "╲▄█▄╱", FAR(2)); g.text(cx - 3, cy + 1, "╱ ", FAR(1)); g.text(cx + 2, cy + 1, " ╲", FAR(1));
    }
    // water: reflections of the bank and sky, slow ripples
    for (let y = HZ + 1; y < rows; y++) {
      const d = (y - HZ) / (rows - HZ);
      for (let x = 0; x < cols; x++) {
        const w = fbm(x * 0.06 + t * 0.08, y * 0.7, 3, 6);
        const rip = Math.sin(x * 0.25 + y * 1.6 - t * 1.2 + w * 3);
        let v;
        if (y < HZ + 5) v = clamp(0.1 + (w - 0.5) * 0.4 + (y - HZ) * 0.03);
        else v = clamp(0.35 + d * 0.35 + (w - 0.5) * 0.5);
        g.set(x, y, rip > 0.85 ? "▀" : w > 0.6 ? "▓" : "█", WATER(rip > 0.85 ? v + 0.25 : v));
      }
    }
    for (const [p, wy, sp] of weeds) {
      const wx = ((p + t * sp * 0.6) % 140) - 20;
      g.text(wx, wy, "▄█▄", LEAF(0.5)); g.set(wx + 1, wy - 1, "•", LEAF(0.9));
    }
    // the houseboat
    const bx = ((t * 3.2 + 46) % (cols + 40)) - 34, by = 25;
    for (let k = 0; k < 18; k++) {
      const wx = bx - 2 - k * 1.6, wy = by + 4 + (k % 2 ? 0.6 : -0.3) * (k / 6);
      g.set(wx, wy, "≈", FOAM(k < 6 ? 1 : 0)); g.set(wx, wy + k / 7 + 1, "~", FOAM(0));
    }
    BOAT.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === " " && !(j === 3 && i > 0 && i < 26)) continue;
        let col;
        if (j <= 2) col = ch === "▓" ? STRAW(0.3) : STRAW(clamp(0.5 + (2 - j) * 0.2 - i * 0.01));
        else if (j === 3) col = ch === "▪" ? WIN((Math.floor(t * 0.5) + i) % 3 === 0 ? 1 : 0) : ch === " " ? WOOD(0) : WOOD(2);
        else col = WOOD(1);
        g.set(bx + i, by + j, ch === " " ? "█" : ch, col);
      }
      // reflection of the hull
      if (j === 4) for (let i = 1; i < line.length - 1; i++) if (Math.sin(i * 0.9 + t * 3) > -0.3) g.set(bx + i, by + 5, "▒", WOOD(1));
    });
    // near banks with palms leaning over the water
    for (let x = 0; x < 18; x++) for (let y = Math.floor(33 - x * 0.35); y < rows; y++) g.set(x, y, "█", BANK(clamp(0.3 + noise2(x * 0.4, y, 7) * 0.7)));
    for (let x = 84; x < cols; x++) for (let y = Math.floor(33 - (x - 84) * 0.3); y < rows; y++) g.set(x, y, "█", BANK(clamp(0.3 + noise2(x * 0.4, y, 7) * 0.7)));
    palm(g, 3, 35, 0.45, 30, 0, t);
    palm(g, 13, 34, 0.8, 24, 2, t);
    palm(g, 96, 34, -0.6, 28, 4, t);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lagoon-overwater-huts":()=>{
/* lagoon-overwater-huts: thatched huts on stilts curving out over a turquoise lagoon below a green volcanic peak, hand-built.
 * Painted once: the bright sky, the jagged green peak and the island's palm-fringed shore, the reef line
 * where the deep water breaks, the lagoon from clear turquoise to pale over the sand, and the curve of
 * overwater huts on their stilts along the boardwalk. Each frame paddles an outrigger canoe across,
 * drifts clouds over the peak, breaks surf on the reef, sways the palms and glides a ray under the water. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, palm, birds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PEAK = 2, SHORE = 3, REEF = 4, LAGOON = 5, HUT = 6;
const HOR = 50;

const base = new Canvas();
base.sky([[0, "#5a98d8"], [0.7, "#a8d0ec"], [1, "#e4f2f8"]], SKY, 0, HOR + 1);
// the volcanic peak: a sheer dark-green block with a flat crown, lower ridges falling away from it
base.ridge({ base: 0.46, amp: 0.22, f: 2, seed: 3, top: "#5a8a5a", bot: "#3a6a46", depth: 30, m: PEAK, shape: (u) => Math.max(0, 1 - Math.abs(u - 0.38) * 3.2) ** 0.7 * 1.6 + Math.max(0, 1 - Math.abs(u - 0.62) * 5) * 0.5 - 0.1 });
for (let x = 0; x < W; x++) for (let y = 0; y < HOR; y++) if (base.maskAt(x, y) === PEAK && noise2(x / 2, y / 4, 4) > 0.62) base.put(x, y, "#8aa878", PEAK);
// the island's shore: a thin band of sand and palms at the water
base.rect(0, HOR - 2, W, HOR + 1, "#f0e4c8", SHORE);
// the reef line, then the lagoon: deep blue outside, turquoise, pale over the sand
base.rect(0, HOR + 1, W, HOR + 4, "#4a88b8", REEF);
base.rect(0, HOR + 4, W, H, (x, y) => mix(mix(hex("#4ac0c8"), hex("#8ae0d8"), clamp((y - HOR - 4) / 30)), hex("#d8f4ec"), clamp((y - 86) / 22)), LAGOON);
// the boardwalk curving out over the lagoon, huts on stilts along it
const HUTS = [];
for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(18, 176, u), y = 64 + Math.sin(u * Math.PI) * -6 + u * 18; HUTS.push([x, y, 5 + u * 5]); }
for (let i = 0; i < HUTS.length - 1; i++) base.line(HUTS[i][0], HUTS[i][1] + 2, HUTS[i + 1][0], HUTS[i + 1][1] + 2, "#b89a70", 1, HUT);
for (const [x, y, s] of HUTS) {
  for (const dx of [-s * 0.6, 0, s * 0.6]) base.rect(x + dx, y, x + dx + 1, y + s * 0.6, "#4a3a2e", HUT);
  base.rect(x - s * 0.7, y - s * 0.5, x + s * 0.7, y + 1, "#f4ead8", HUT);
  base.rect(x - s * 0.2, y - s * 0.3, x + s * 0.2, y + 1, "#6a5040", HUT);
  base.poly([[x - s, y - s * 0.45], [x + s, y - s * 0.45], [x, y - s * 1.3]], (xx, yy) => mix(hex("#e8c890"), hex("#b08a5a"), clamp((xx - x + s) / (2 * s))), HUT);
}

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f4fcfa", "#2a2a2a", "#f2c84a", "#e86a4a", "#3a6a8a", "#1e3a24"] });

const meta = {
  slug: "lagoon-overwater-huts",
  name: "Lagoon Overwater Huts",
  category: "landscapes",
  note: "Thatched huts on stilts curve out over a turquoise lagoon below a sheer green volcanic peak, an outrigger canoe paddling past and a ray gliding beneath.",
  tags: ["bora-bora", "lagoon", "overwater", "tropical", "island", "turquoise", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.3, 0.1, 6, "#ffffff", 0.7, "#dce8f0"], [0.75, 0.2, 5, "#ffffff", 0.5, "#dce8f0"]], SKY);
    // surf breaking along the reef, a line of white running along it
    for (let x = 0; x < W; x++) { const a = 0.5 + 0.5 * Math.sin(x * 0.15 - t * 1.4); f.add(x, HOR + 2, "#ffffff", a * 0.9, REEF); }
    // palms along the shore, swaying
    for (const [x, h] of [[8, 12], [150, 10], [176, 13], [186, 9]]) palm(f, x, HOR - 1, h, { c: "#1e3a24", sway: Math.sin(t * 0.8 + x) * 1.2, lean: 0.2 });
    // a ray gliding under the lagoon, wings rippling
    const rx = ((t * 3) % (W + 30)) - 15, ry = 96 + Math.sin(t * 0.4) * 2, flap = Math.sin(t * 2);
    for (let k = -5; k <= 5; k++) f.add(rx + k, ry + Math.abs(k) * 0.3 * flap, "#3a6a8a", 0.5, LAGOON);
    f.add(rx, ry - 1, "#3a6a8a", 0.5, LAGOON); for (let k = 1; k < 6; k++) f.add(rx - 5 - k, ry, "#3a6a8a", 0.35, LAGOON);
    // an outrigger canoe paddling across the lagoon
    const cx = W + 12 - ((t * 5) % (W + 30)), cy = 80, dip = Math.sin(t * 6);
    for (let k = 1; k < 12; k++) f.add(cx + 7 + k * 1.4, cy + 1, "#ffffff", (1 - k / 12) * 0.6, LAGOON);
    f.rect(cx - 7, cy - 1, cx + 7, cy + 1, "#e86a4a"); f.line(cx - 3, cy - 2, cx - 3, cy - 5, "#2a2a2a", 1); f.rect(cx - 6, cy - 5, cx + 6, cy - 4, "#2a2a2a");
    for (const [px, c] of [[-3, "#f2c84a"], [3, "#ffffff"]]) { f.rect(cx + px, cy - 4, cx + px + 1, cy - 1, c); f.put(cx + px, cy - 5, "#6a5040"); f.line(cx + px + 1, cy - 3, cx + px + 3, cy + 1 + dip, "#2a2a2a", 1); }
    birds(f, t, { n: 3, y: 14, period: 18, c: "#2a2a2a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"lava-meets-ocean":()=>{
/* lava-meets-ocean: glowing lava pouring off a black coast into the sea at dusk, steam billowing up where it hits, hand-built.
 * Painted once: the dusk sky with the volcano's long slope, the black lava fields, the sea, and the
 * channels of lava running down the slope to the cliff edge. Each frame pulses the molten flow down the
 * channels, pours it over the edge, boils the water white, billows steam lit orange from below, breaks
 * waves on the black rock and flies a seabird past. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, smoke, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SLOPE = 2, ROCK = 3, LAVA = 4, SEA = 5;
const EDGE = 76;

const base = new Canvas();
base.sky([[0, "#4a5a88"], [0.55, "#b88aa0"], [1, "#f8b890"]], SKY, 0, 50);
// the volcano's long shield slope, hazy, and the black lava field coming down to the cliff
for (let x = 0; x < W; x++) { const top = 36 - x * 0.12 + fbm(x / 20, 1, 2, 3) * 3; for (let y = Math.floor(top); y < EDGE; y++) base.put(x, y, mix(hex("#7a6a7a"), hex("#4a3e48"), clamp((y - top) / 40)), SLOPE); }
// the sea, catching the glow
base.rect(0, EDGE, W, H, (x, y) => mix(mix(hex("#b8a0b8"), hex("#6a7090"), clamp((y - EDGE) / 30)), hex("#f8a070"), clamp(Math.exp(-((x - 120) ** 2) / 600) * (1 - (y - EDGE) / 40) * 0.6)), SEA);
for (let x = 0; x < 150; x++) { const top = 50 + x * 0.1 + fbm(x / 8, 2, 2, 5) * 4; for (let y = Math.floor(top); y < EDGE + 3; y++) base.put(x, y, noise2(x / 2, y / 2, 3) > 0.6 ? hex("#5a5058") : mix(hex("#3a3238"), hex("#2a2428"), noise2(x / 4, y / 3, 6)), ROCK); }
// the cliff face down to the sea, ledged
for (let x = 0; x < 150; x++) { const bot = EDGE + 6 + Math.sin(x * 0.3) * 1.5; for (let y = EDGE + 3; y < bot; y++) base.put(x, y, mix(hex("#4a4048"), hex("#2a2428"), (y - EDGE) / 8), ROCK); }
// the lava: two braided flows meandering down the field, splitting and rejoining, cooling crust at their edges
const flow = (k, y) => [42, 104][k % 2] + (k > 1 ? 9 : 0) * Math.sin((y - 50) / 9) + fbm(y / 9, k * 3, 2, k + 2) * 18 - 9 + (y - 50) * [0.5, -0.3, 0.7, -0.5][k];
const width = (k, y) => 1 + clamp(noise2(y / 5, k * 7, 4)) * 2.5;
const CH = [0, 1, 2, 3];
for (const k of CH) for (let y = 50; y < EDGE + 3; y++) { const x = flow(k, y), w = width(k, y); base.rect(x - w - 1, y, x + w + 1, y + 1, "#5a3a34", LAVA); base.rect(x - w, y, x + w, y + 1, "#d8703a", LAVA); }
balance(base, 0.35);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#fff4c8", "#ffd27a", "#ffa04a", "#f86a3a", "#f8d8c8", "#e8c8b8"] });

const meta = {
  slug: "lava-meets-ocean",
  name: "Lava Meets Ocean",
  category: "landscapes",
  note: "Glowing lava runs down a black volcanic coast and pours off the cliff into the sea at dusk, the water boiling white and steam billowing up lit orange from below.",
  tags: ["lava", "volcano", "hawaii", "ocean", "steam", "coast", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // molten pulses running down each flow, white-hot at their heads, glowing on the rock around
    for (const k of CH) for (let y = 50; y < EDGE + 3; y++) {
      const x = flow(k, y), w = width(k, y), s = Math.sin((y - t * 7) * 0.45 + k * 2) * 0.5 + 0.5;
      f.rect(x - w, y, x + w, y + 1, s > 0.78 ? "#fff4c8" : s > 0.42 ? "#ffd27a" : "#ffa04a");
      if (y % 3 === 0) f.glow(x, y, 0, 4, "#f86a3a", 0.2, ROCK);
    }
    // pouring over the cliff into the sea, the water boiling white where it lands
    for (const k of [0, 1]) {
      const x = flow(k, EDGE + 2);
      for (let y = EDGE + 3; y < EDGE + 9; y++) f.rect(x - 1, y, x + 2, y + 1, Math.sin((y - t * 14) * 0.9) > 0 ? "#fff4c8" : "#ffa04a");
      for (let j = 0; j < 16; j++) { const a = (j / 16) * Math.PI * 2 + t * 2, r = 3 + Math.sin(t * 5 + j) * 1.5; f.add(x + Math.cos(a) * r * 1.6, EDGE + 10 + Math.sin(a) * r * 0.5, "#ffffff", 0.75, SEA); }
    }
    // the steam plume: billows boiling up from where the lava meets the water, lit orange underneath, pink above
    for (const k of [0, 1]) {
      const x0 = flow(k, EDGE + 2);
      for (let i = 0; i < 9; i++) {
        const age = ((t / 7) + i / 9 + k * 0.37) % 1, r = 3 + age * 9, x = x0 + age * 22 + Math.sin(i * 2.3 + t * 0.3) * 4, y = EDGE + 6 - age * 52;
        const c = age < 0.3 ? "#ffd8b0" : "#f8e0e4";
        for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r * 1.3); xx <= x + r * 1.3; xx++) { const d = Math.hypot((xx - x) / 1.3, yy - y) / r; if (d < 1) f.add(xx, yy, c, (1 - d) * (1 - age) * 0.6); }
      }
    }
    // waves breaking on the black rock below the cliff
    const ph = (t % 5) / 5;
    for (let x = 0; x < 150; x++) { const y = lerp(H - 4, EDGE + 7, ph) + Math.sin(x * 0.2) * 1; f.add(x, y, "#ffffff", (ph < 0.8 ? 0.7 : (1 - ph) * 3.5), SEA); }
    birds(f, t, { n: 2, y: 20, period: 17, c: "#2a2428", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"lavender-fields":()=>{
/* lavender-fields: purple rows of lavender running to the horizon, a farmhouse, wind rippling through. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#6a7ac0", "#a89ad0", "#e8b4c4", "#fcd4a8", "#fff0c8"], 12));
const SUN = add(["#fff4d0", "#ffe0a0"]);
const HILL = add(["#5a5a9a", "#7a74b0", "#9a8cc0"]);
const LAV = add(gradient(["#2a1650", "#4a2a8a", "#7048b8", "#9a6ad8", "#c49af0", "#e6ccff"], 12));
const SOIL = add(["#2e3a1e", "#4a5a2a", "#6a7a3a"]);
const HOUSE = add(["#f2e8d8", "#c8b8a8", "#a03a2a", "#6a2418", "#ffd27a", "#1e3a1e", "#3a6a2a", "#5a3a22"]);

const meta = {
  slug: "lavender-fields",
  name: "Lavender Fields",
  category: "landscapes",
  note: "Rows of purple lavender run to a farmhouse on the horizon as the wind ripples through them at sunset.",
  tags: ["nature", "fields", "summer", "flowers", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hz = 14, vx = 46, sx = 30, sy = 6;
  const hill = Array.from({ length: cols }, (_, x) => hz - Math.round(fbm(x * 0.04, 3, 3, 8) * 5 + Math.sin(x * 0.05) * 1.5));
  return (t) => {
    g.clear();
    // warm sunset sky with soft cloud streaks
    for (let y = 0; y <= hz; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.03 + t * 0.03, y * 0.3, 3, 4);
      const glow = Math.exp(-Math.hypot((x - sx) / 2, y - sy) / 8);
      const v = clamp(y / hz * 0.75 + glow * 0.4 + (c - 0.5) * 0.25);
      g.set(x, y, c > 0.62 ? "▓" : v > 0.75 ? "█" : "▒", KEYS[SKY + clamp(Math.floor(v * 12), 0, 11)]);
    }
    for (let y = sy - 2; y <= sy + 2; y++) for (let x = sx - 5; x <= sx + 5; x++) {
      const d = Math.hypot((x - sx) / 5, (y - sy) / 2.5);
      if (d < 1) g.set(x, y, "█", KEYS[SUN + (d > 0.7 ? 1 : 0)]);
    }
    // distant hills
    for (let x = 0; x < cols; x++) for (let y = hill[x]; y <= hz; y++) g.set(x, y, y === hill[x] ? "▄" : "█", KEYS[HILL + (y === hill[x] ? 2 : y < hz - 1 ? 1 : 0)]);
    // farmhouse and its tree
    const hx = 64, hy = hz;
    g.text(hx - 4, hy - 7, "  ▄███▄", KEYS[HOUSE + 5]);
    g.text(hx - 4, hy - 6, " ███████", KEYS[HOUSE + 6]);
    g.text(hx - 4, hy - 5, " ▀█████▀", KEYS[HOUSE + 5]);
    g.text(hx - 1, hy - 4, "█", KEYS[HOUSE + 7]); g.text(hx - 1, hy - 3, "█", KEYS[HOUSE + 7]);
    g.text(hx + 3, hy - 4, "  ▄▄▄▄▄▄", KEYS[HOUSE + 2]);
    g.text(hx + 3, hy - 3, " ▄██████▄", KEYS[HOUSE + 3]);
    g.text(hx + 3, hy - 2, "  █▀▀█▀█", KEYS[HOUSE]);
    g.text(hx + 3, hy - 1, "  █▪▌█▪█", KEYS[HOUSE + 1]);
    const lit = Math.sin(t * 0.5) > -0.4;
    g.set(hx + 6, hy - 1, "▪", KEYS[HOUSE + (lit ? 4 : 1)]);
    g.set(hx + 9, hy - 1, "▪", KEYS[HOUSE + (lit ? 4 : 1)]);
    g.set(hx + 9, hy - 5, "▄", KEYS[HOUSE + 3]);
    // lavender rows converging on the vanishing point, rippled by wind
    for (let y = hz + 1; y < rows; y++) {
      const dy = y - hz, depth = 1 / dy;
      for (let x = 0; x < cols; x++) {
        const X = (x - vx) / dy;
        const s = X * 1.6;
        const f = s - Math.floor(s);
        const near = dy / (rows - hz);
        const wave = Math.sin(depth * 40 - t * 2.4 + X * 0.6) * 0.5 + 0.5;
        const gust = fbm(X * 0.6 - t * 0.3, depth * 8 - t * 0.6, 2, 5);
        if (f < 0.68 - near * 0.12) {
          const edge = Math.min(f, 0.68 - near * 0.12 - f) < 0.12;
          const v = clamp(0.25 + near * 0.3 + wave * 0.25 + (gust - 0.5) * 0.5 + (edge ? -0.12 : 0));
          const ch = near > 0.55 ? (wave > 0.6 ? "╿" : (x + y) % 2 ? "▓" : "▒") : near > 0.2 ? "▓" : "█";
          g.set(x, y, ch, KEYS[LAV + clamp(Math.floor(v * 12), 0, 11)]);
        } else g.set(x, y, near > 0.4 ? "▒" : "▓", KEYS[SOIL + clamp(Math.floor(near * 3), 0, 2)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lighthouse-storm":()=>{
/* lighthouse-storm: a lighthouse on the rocks in a storm, its beam sweeping as waves crash below. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#06080e", "#121a26", "#24303e", "#3e4c5c", "#6a7a8a"], 10));
const BEAM = grp(gradient(["#6a6a50", "#c8c080", "#fff2b0", "#fffbe8"], 6));
const SEA = grp(gradient(["#04101a", "#0e2432", "#1c4252", "#36687a"], 8));
const FOAM = grp(gradient(["#7a9aa8", "#c8dce4", "#ffffff"], 3));
const ROCK = grp(gradient(["#121216", "#26262e", "#3e3e48", "#62626e"], 6));
const RED = grp(["#7a1414", "#c42a24"]);
const WHITE = grp(["#9aa0a8", "#e8ecf0"]);
const DARK = grp(["#14181e", "#2a3038"]);
const BOLT = grp(["#c8d8ff", "#ffffff"]);
const RAIN = grp(["#5a6a7a", "#8a9aaa"]);

const meta = {
  slug: "lighthouse-storm",
  name: "Lighthouse Storm",
  category: "landscapes",
  note: "A lighthouse stands on the rocks through a storm, its beam sweeping the rain as waves crash below.",
  tags: ["lighthouse", "storm", "ocean", "rain", "lightning", "wallpaper"],
  cols: 96, rows: 36, fps: 24,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const HZ = 22, LX = 70, LY = 6;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(41);
  const rockTop = Float32Array.from({ length: cols }, (_, x) => {
    const d = Math.abs(x - LX - 2);
    return d < 18 ? 25 + d * d * 0.03 + (noise2(x * 0.4, 0, 3) - 0.5) * 3 : 99;
  });
  const bolt = [];
  { let x = 24, y = 0; while (y < HZ) { bolt.push([Math.round(x), y]); x += (r() - 0.5) * 3; y += 1; } }
  const drops = Array.from({ length: 180 }, () => [r() * cols, r() * rows, 26 + r() * 14, r() < 0.3 ? 1 : 0]);
  const spray = Array.from({ length: 60 }, () => [(r() - 0.5) * 2, 6 + r() * 10, r() * 0.6]);

  return (t) => {
    g.clear();
    const ang = t * 1.2;
    const dirX = Math.cos(ang), toward = Math.sin(ang);
    const flashT = t % 7, flash = flashT < 0.12 || (flashT > 0.22 && flashT < 0.3) ? 1 : 0;
    const len = 80 * Math.abs(dirX);
    // churning storm sky, lit by the beam
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.05 - t * 0.35, y * 0.18 + t * 0.05, 4, 2);
      let v = clamp(0.05 + (n - 0.3) * 1.4 + y / HZ * 0.2 + flash * 0.4);
      const dx = x - LX, dy = y - LY;
      let b = 0;
      if (Math.sign(dx) === Math.sign(dirX) && Math.abs(dx) < len) {
        const spread = 0.6 + Math.abs(dx) * 0.13;
        b = Math.exp(-((dy / spread) ** 2)) * (1 - Math.abs(dx) / (len + 1)) * (0.45 + 0.55 * Math.abs(dirX));
      }
      const glare = Math.exp(-Math.hypot(dx / 2, dy) / 3) * Math.max(0, toward) * 1.2;
      b = Math.max(b, glare);
      if (b > 0.18) g.set(x, y, sh(0.3 + b), BEAM(clamp(b * 0.8 + n * 0.3)));
      else g.set(x, y, sh(0.4 + v * 0.6), SKY(v));
    }
    if (flash) for (const [x, y] of bolt) { g.set(x, y, "█", BOLT(1)); g.set(x + 1, y, "▓", BOLT(0)); }
    // heaving sea with whitecaps
    for (let y = HZ; y < rows; y++) {
      const d = (y - HZ) / (rows - HZ);
      for (let x = 0; x < cols; x++) {
        const w = fbm(x * 0.07 + t * 0.4, y * 0.45 - t * 0.3, 4, 7);
        const sw = Math.sin(x * 0.18 - t * 2.2 + y * 0.9);
        if (w > 0.6 && sw > 0.2) { g.set(x, y, w > 0.68 ? "█" : "▓", FOAM(clamp((w - 0.6) * 10))); continue; }
        const lit = Math.max(0, -dirX) * Math.exp(-Math.abs(x - LX + 20) / 25) * 0.25;
        g.set(x, y, sh(0.5 + w * 0.5), SEA(clamp(0.2 + d * 0.3 + (w - 0.5) * 0.9 + flash * 0.3 + lit)));
      }
    }
    // rocks
    for (let x = 0; x < cols; x++) for (let y = Math.ceil(rockTop[x]); y < rows; y++) {
      const n = noise2(x * 0.35, y * 0.6, 12);
      g.set(x, y, n > 0.55 ? "▓" : "█", ROCK(clamp(n * 0.8 + (y === Math.ceil(rockTop[x]) ? 0.3 : 0) + flash * 0.3)));
    }
    // the tower, striped and tapering
    for (let y = LY + 3; y < 26; y++) {
      const hw = 2 + (y - LY) * 0.09;
      for (let x = Math.round(LX - hw); x <= Math.round(LX + hw); x++) {
        const band = Math.floor((y - LY - 3) / 3) % 2;
        const side = x > LX ? 1 : 0;
        g.set(x, y, "█", band ? RED(side) : WHITE(side));
      }
    }
    g.text(LX - 3, LY + 2, "╤═════╤", DARK(1));
    g.text(LX - 2, LY - 1, "▄███▄", DARK(0));
    g.set(LX, LY - 2, "▲", DARK(1));
    const lamp = 0.6 + 0.4 * Math.max(Math.abs(dirX), toward);
    g.text(LX - 2, LY, "│", DARK(1)); g.text(LX + 2, LY, "│", DARK(1));
    g.text(LX - 2, LY + 1, "│", DARK(1)); g.text(LX + 2, LY + 1, "│", DARK(1));
    for (let x = LX - 1; x <= LX + 1; x++) { g.set(x, LY, "█", BEAM(lamp)); g.set(x, LY + 1, "█", BEAM(lamp * 0.85)); }
    g.set(LX + 1, 23, "▀", BEAM(0.5)); g.set(LX - 1, 18, "▄", DARK(0));
    // waves bursting against the rocks
    for (let k = 0; k < 2; k++) {
      const cyc = (t * 0.45 + k * 0.5) % 1;
      const bx = k ? LX + 17 : LX - 15;
      for (const [vx, vy, d] of spray) {
        const a = cyc * 2.2 - d;
        if (a < 0 || a > 1.6) continue;
        const x = bx + vx * a * 6 * (k ? 1 : -1) + vx * 2, y = 26 - vy * a + 8 * a * a;
        if (y > 27) continue;
        g.set(x, y, a < 0.8 ? "█" : "▓", FOAM(clamp(1.2 - a)));
      }
    }
    // rain
    for (const [x0, y0, sp, b] of drops) {
      const y = ((y0 + t * sp) % (rows + 2)) - 1;
      const x = (((x0 - y * 0.45 - t * 6) % cols) + cols) % cols;
      g.set(x, y, "/", RAIN(b));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"limestone-bay-junks":()=>{
/* limestone-bay-junks: a bay of tall limestone islands fading into morning haze, junk boats with ribbed sails crossing the jade water, hand-built.
 * Painted once: the pale hazy sky, rank after rank of steep forested limestone islands, the far ones
 * blue and faint and the near ones green and undercut at the waterline, and the jade water mirroring
 * them. Each frame sails the junks with their wakes, paddles a kayak past, drifts the mist between the
 * islands and flies birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, KARST = 2, SEA = 3;
const WL = 64;

const base = new Canvas();
base.sky([[0, "#a8bcd0"], [0.7, "#dce4e4"], [1, "#eef0e8"]], SKY, 0, WL + 1);
base.glow(150, 22, 6, 30, "#fff8e8", 0.5, SKY);
// the islands, rank by rank from the haze: each a cluster of steep-sided, round-topped humps,
// forest-green and lit from the left, pale cliff showing where the rock breaks through, notched at the waterline
function rank(far, list, seed) {
  const lit = mix(hex("#7a9884"), hex("#d0d8de"), far), sh = mix(hex("#4a6a5c"), hex("#bcc6d0"), far);
  const top = new Float32Array(W).fill(WL), lo = new Float32Array(W).fill(W), hi = new Float32Array(W).fill(-1);
  for (const [cx, w, h] of list) for (let x = Math.floor(cx - w / 2); x <= cx + w / 2; x++) {
    if (x < 0 || x >= W) continue;
    const u = (x - cx) / (w / 2), y = WL - h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3)), 0.4) - fbm(x / 3, seed, 2, seed) * 2;
    if (y < top[x]) { top[x] = y; lo[x] = cx - w / 2; hi[x] = cx + w / 2; }
  }
  for (let x = 0; x < W; x++) {
    if (top[x] >= WL - 1) continue;
    const u = (x - lo[x]) / (hi[x] - lo[x] + 0.01), streak = Math.sin(x * 1.9 + seed) > 0.7 ? 0.12 : 0;
    for (let y = Math.floor(top[x]); y < WL; y++) {
      if (y > WL - 3 && (u < 0.12 || u > 0.88)) continue;
      base.put(x, y, mix(mix(lit, sh, clamp(u * 0.8 + streak + (y - top[x]) / 120)), hex("#eef0ec"), clamp((y - WL + 14) / 20) * 0.5), KARST);
    }
  }
}
rank(0.85, [[18, 26, 20], [44, 14, 26], [86, 34, 18], [128, 18, 24], [160, 30, 21], [186, 16, 25]], 1);
rank(0.55, [[4, 22, 30], [62, 20, 32], [74, 12, 24], [118, 28, 28], [140, 14, 34]], 2);
rank(0.25, [[36, 34, 40], [52, 16, 46], [172, 30, 44], [188, 18, 52]], 3);
// the jade bay, bright with the sky, the islands' reflections soft in it
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => { const src = snap.get(x, 2 * WL - y - 1), isl = snap.maskAt(x, 2 * WL - y - 1) === KARST; const water = mix(hex("#dce6e2"), hex("#9ab8b2"), clamp((y - WL) / 44)); return isl ? mix(water, src, clamp(0.45 - (y - WL) / 60)) : water; }, SEA);

balance(base, 0.4);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#f4f4ee", "#e89a72", "#d8805a", "#3a2a22", "#f2c84a", "#e86a4a"] });

const meta = {
  slug: "limestone-bay-junks",
  name: "Limestone Bay Junks",
  category: "landscapes",
  note: "Junk boats with ribbed orange sails cross a jade bay between tall limestone islands that fade rank after rank into the morning haze, a kayak paddling past.",
  tags: ["ha-long-bay", "vietnam", "limestone", "islands", "junk-boats", "bay", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a junk under sail: dark hull with a raised stern, three battened sails
function junk(f, x, y, s) {
  f.rect(x - 9 * s, y - 2 * s, x + 9 * s, y, "#3a2a22"); f.rect(x + 6 * s, y - 4 * s, x + 10 * s, y - 2 * s, "#3a2a22");
  for (const [dx, hh] of [[-5, 12], [1, 16], [6, 10]]) {
    const sx = x + dx * s, top = y - 2 * s - hh * s;
    f.rect(sx, top, sx + 1, y - 2 * s, "#3a2a22");
    for (let yy = Math.floor(top); yy < y - 3 * s; yy++) {
      const w = 3 * s + (yy - top) * 0.25, rib = Math.floor((yy - top) / (2.4 * s)) % 2 === 0 && (yy - top) % (2.4 * s) < 1;
      f.rect(sx - w * 0.3, yy, sx + w, yy + 1, rib ? "#d8805a" : "#e89a72");
    }
  }
  for (let k = 1; k < 18; k++) f.add(x - 9 * s - k * 1.4, y + (k % 3 === 0 ? 1 : 0), "#f4f4ee", (1 - k / 18) * 0.5, SEA);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 46, y1: 66, c: "#f4f4ee", a: 0.55, speed: 0.05, scale: 26, cut: 0.42, only: KARST });
    // junks sailing: a far one small, a near one large, at their own speeds
    junk(f, ((t * 1.2 + 60) % (W + 50)) - 25, 70, 0.6);
    junk(f, ((t * 2.2 + 110) % (W + 70)) - 35, 92, 1.1);
    // a kayak paddling the other way, paddle blades dipping
    const kx = W + 10 - ((t * 4) % (W + 20)), ky = 80, dip = Math.sin(t * 5);
    f.rect(kx - 4, ky, kx + 4, ky + 1, "#f2c84a"); f.put(kx, ky - 1, "#e86a4a"); f.put(kx, ky - 2, "#e8c8a0");
    f.line(kx - 3, ky - 1 + dip, kx + 3, ky - 1 - dip, "#3a2a22", 1);
    birds(f, t, { n: 4, y: 20, period: 16, c: "#4a5a5a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"lunar-base":()=>{
/* lunar-base: domes on the grey lunar plain, Earth hanging in a black sky, a rover rolling past. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SPACE = add(["#04050a", "#0a0c16", "#141828"]);
const STAR = add(["#5a6080", "#b8c0e0", "#ffffff"]);
const OCEAN = add(gradient(["#0b2350", "#1f5aa8", "#4f9be0"], 4));
const LAND = add(["#3f7a3a", "#8a8a4a"]);
const CLOUD = add(["#cfd8e6", "#ffffff"]);
const GROUND = add(gradient(["#1c1c22", "#3a3a42", "#6a6a74", "#a4a4ae", "#d6d6de"], 12));
const DOME = add(gradient(["#3a4252", "#7a8698", "#c4ccd8", "#f0f4fa"], 6));
const LIGHT = add(["#ffd36e", "#fff2c0", "#ff4a4a", "#5ad1ff"]);
const ROVER = add(["#e8e8ee", "#8a8a96", "#f2b84a"]);

const meta = {
  slug: "lunar-base",
  name: "Lunar Base",
  category: "landscapes",
  note: "Habitat domes on the grey lunar plain with Earth hanging in a black sky and a rover rolling past.",
  tags: ["space", "moon", "sci-fi", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(12);
  const stars = Array.from({ length: 160 }, () => [Math.floor(r() * cols), Math.floor(r() * 20), r(), r() * 6.28]);
  const hz = (x) => 19 + Math.round(fbm(x * 0.05, 0.5, 3, 4) * 4 - 1.5 + Math.sin(x * 0.03) * 1.2);
  const H = Array.from({ length: cols }, (_, x) => hz(x));
  const craters = Array.from({ length: 9 }, () => [r() * cols, 23 + r() * 12, 2 + r() * 5]);
  const domes = [[24, 26, 12], [44, 25, 8], [72, 27, 14], [57, 24, 6]];
  const ex = 22, ey = 8, er = 10;
  return (t) => {
    g.clear();
    // space background, a dense faint dust of stars
    for (let y = 0; y < 24; y++) for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.5, y * 0.9, 3);
      g.set(x, y, n > 0.82 ? "·" : n > 0.55 ? "░" : " ", KEYS[SPACE + (n > 0.82 ? 2 : n > 0.55 ? 1 : 0)]);
      if (n <= 0.55) g.set(x, y, "░", KEYS[SPACE]);
    }
    for (const [sx, sy, b, ph] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + ph);
      const v = b * 0.7 + tw * 0.3;
      g.set(sx, sy, v > 0.85 ? "*" : v > 0.5 ? "•" : "·", KEYS[STAR + (v > 0.8 ? 2 : v > 0.45 ? 1 : 0)]);
    }
    // Earth with slowly turning continents and clouds, lit from the right
    for (let y = ey - 6; y <= ey + 6; y++) for (let x = ex - 12; x <= ex + 12; x++) {
      const dx = (x - ex) / er, dy = (y - ey) / (er * 0.5);
      const d2 = dx * dx + dy * dy;
      if (d2 > 1) { if (d2 < 1.25) g.set(x, y, "░", KEYS[OCEAN + 1]); continue; }
      const z = Math.sqrt(1 - d2);
      const lon = Math.atan2(dx, z) + t * 0.25, lat = dy;
      const light = clamp(dx * 0.45 + z * 0.7 + 0.15);
      const land = fbm(lon * 2.2 + 10, lat * 2.5, 3, 8);
      const cloud = fbm(lon * 3 + t * 0.1, lat * 5, 3, 21);
      let ch, co;
      if (cloud > 0.64) { ch = light > 0.5 ? "█" : "▓"; co = KEYS[CLOUD + (light > 0.6 ? 1 : 0)]; }
      else if (land > 0.55) { ch = light > 0.5 ? "▓" : "▒"; co = KEYS[LAND + (land > 0.66 ? 1 : 0)]; }
      else { ch = light > 0.6 ? "▓" : "▒"; co = KEYS[OCEAN + clamp(Math.floor(light * 4), 0, 3)]; }
      if (light < 0.18) { ch = "░"; co = KEYS[OCEAN]; }
      g.set(x, y, ch, co);
    }
    // the lunar plain, lit from the right, with craters and a far ridge
    for (let x = 0; x < cols; x++) for (let y = H[x]; y < rows; y++) {
      const d = (y - H[x]) / (rows - H[x]);
      const n = fbm(x * 0.12, y * 0.35, 4, 2);
      let v = 0.28 + d * 0.22 + (n - 0.5) * 0.45;
      for (const [cx, cy, cr] of craters) {
        const q = Math.hypot((x - cx) / cr, (y - cy) / (cr * 0.4));
        if (q < 1) v += (x - cx) > 0 ? 0.12 * (1 - q) : -0.22 * (1 - q);
        else if (q < 1.25) v += 0.08;
      }
      if (y === H[x]) v = 0.62;
      v = clamp(v);
      g.set(x, y, v > 0.8 ? "█" : v > 0.55 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[GROUND + clamp(Math.floor(v * 12), 0, 11)]);
    }
    // corridor tubes linking domes
    for (let x = 22; x <= 70; x++) { g.set(x, 27, "▄", KEYS[DOME + 2]); g.set(x, 28, "▀", KEYS[DOME + 1]); }
    // domes: lit geodesic hemispheres with warm windows
    for (const [cx, by, rad] of domes) {
      for (let y = by - Math.ceil(rad / 2); y <= by; y++) for (let x = cx - rad; x <= cx + rad; x++) {
        const dx = (x - cx) / rad, dy = (by - y) / (rad * 0.5);
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = clamp(dx * 0.6 + dy * 0.3 + z * 0.4);
        const facet = ((x - cx + 40) % 3 === 0) || ((y + x) % 4 === 0);
        g.set(x, y, facet ? (l > 0.5 ? "▓" : "▒") : l > 0.55 ? "█" : "▓", KEYS[DOME + clamp(Math.floor(l * 6) - (facet ? 1 : 0), 0, 5)]);
      }
      for (let x = cx - rad + 2; x <= cx + rad - 2; x += 3) {
        const on = Math.sin(t * 0.7 + x * 1.3) > -0.7;
        g.set(x, by, on ? "▪" : "·", KEYS[LIGHT + (on ? 0 : 1)]);
      }
      g.hline(cx - rad - 1, cx + rad + 1, by + 1, "▀", KEYS[DOME]);
    }
    // antenna mast with a blinking beacon and a dish
    for (let y = 14; y < 25; y++) g.set(86, y, y % 2 ? "╫" : "║", KEYS[DOME + 2]);
    g.set(86, 13, Math.sin(t * 3.5) > 0 ? "●" : "•", KEYS[LIGHT + 2]);
    g.text(83, 18, "◄█", KEYS[DOME + 4]);
    // rover: crosses the foreground and loops, leaving tracks
    const span = cols + 30, rx = ((t * 6 + 45) % span) - 15, ry = 31;
    for (let x = -15; x < Math.floor(rx) - 8; x++) if (x % 2 === 0) g.set(x, ry + 2, "=", KEYS[GROUND + 3]);
    const bob = Math.sin(t * 9) > 0.6 ? -1 : 0;
    g.text(rx - 7, ry - 1 + bob, "  ▄▄█▀▀█▄", KEYS[ROVER]);
    g.text(rx - 7, ry + bob, "▄████████▄", KEYS[ROVER]);
    g.set(rx + 2, ry - 1 + bob, "▪", KEYS[ROVER + 2]);
    g.set(rx + 3, ry + bob, "►", KEYS[LIGHT + 1]);
    g.set(rx + 4, ry + bob, "─", KEYS[LIGHT]);
    g.set(rx + 5, ry + bob, "─", KEYS[LIGHT]);
    const sp = Math.floor(t * 8) % 2;
    for (const wx of [-6, -3, 0]) g.text(rx + wx, ry + 1, sp ? "◆" : "◇", KEYS[ROVER + 1]);
    // dust kicked up behind it
    for (let i = 0; i < 6; i++) g.set(rx - 9 - i, ry + 1 - (i % 2), i < 3 ? "▒" : "░", KEYS[GROUND + 6]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mars-colony":()=>{
/* mars-colony: habitat domes on a red desert under two small moons while a dust storm drifts through. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#2a1410", "#5a2a1e", "#a0523a", "#d88a5e", "#eab48a"], 12));
const MOON = add(["#8a7a6a", "#d8c8b0", "#f4e8d4"]);
const MESA = add(gradient(["#4a1e16", "#7a3020", "#a04a2c"], 4));
const SAND = add(gradient(["#3a140c", "#6e2a16", "#a84422", "#d26a36", "#f0a060"], 12));
const DOME = add(gradient(["#5a5a64", "#a4a8b4", "#e8ecf2"], 5));
const GLOW = add(["#ffd27a", "#9ef0ff", "#ff5a4a"]);
const DUST = add(gradient(["#d88a5a", "#eab088", "#f8d8b4"], 4));

const meta = {
  slug: "mars-colony",
  name: "Mars Colony",
  category: "landscapes",
  note: "Habitat domes on a rust red desert under two small moons, with a dust storm drifting across.",
  tags: ["space", "mars", "sci-fi", "desert", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(4);
  const hz = 18;
  const mesa = Array.from({ length: cols }, (_, x) => {
    const m = fbm(x * 0.045, 1, 3, 13);
    return hz - Math.max(0, Math.round((m - 0.36) * 24));
  });
  const domes = [[28, 28, 11, 0], [48, 26, 7, 1], [68, 29, 13, 0], [85, 26, 6, 1]];
  const lights = Array.from({ length: 30 }, () => [r(), r() * 6.28]);
  return (t) => {
    g.clear();
    // dusty butterscotch sky, brighter toward the horizon
    for (let y = 0; y < hz + 1; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.025 + t * 0.05, y * 0.18, 3, 5);
      const v = clamp(0.05 + (y / hz) ** 1.3 * 0.85 + (c - 0.5) * 0.3);
      g.set(x, y, v > 0.6 ? "▓" : v > 0.35 ? "▒" : "░", KEYS[SKY + clamp(Math.floor(v * 12), 0, 11)]);
    }
    // two small moons drifting slowly
    const m1x = 22 + 14 * Math.sin(t * 0.06), m2x = 62 - 18 * Math.sin(t * 0.09 + 1);
    for (const [mx, my, mr] of [[m1x, 4, 2.4], [m2x, 8, 1.4]]) {
      for (let y = Math.floor(my - mr); y <= my + mr; y++) for (let x = Math.floor(mx - mr * 2); x <= mx + mr * 2; x++) {
        const d = Math.hypot((x - mx) / (mr * 2), (y - my) / mr);
        if (d < 1) g.set(x, y, d < 0.5 ? "█" : "▓", KEYS[MOON + (d < 0.5 ? 2 : (x < mx ? 0 : 1))]);
      }
    }
    // mesas on the horizon
    for (let x = 0; x < cols; x++) for (let y = mesa[x]; y <= hz; y++) {
      const lit = x > 0 && mesa[x - 1] > mesa[x] ? 3 : (y - mesa[x]) % 3 === 0 ? 2 : 1;
      g.set(x, y, (y - mesa[x]) % 3 === 0 ? "▓" : "█", KEYS[MESA + lit]);
    }
    // rolling dunes, lit from the left, rippled
    for (let y = hz + 1; y < rows; y++) {
      const d = (y - hz) / (rows - hz);
      for (let x = 0; x < cols; x++) {
        const n = fbm(x * 0.03 + y * 0.01, y * 0.1, 3, 2);
        const dune = Math.sin(x * 0.07 + n * 7 + y * 0.25 / (0.3 + d));
        const v = clamp(0.42 + d * 0.2 + dune * 0.22 + (n - 0.5) * 0.25);
        g.set(x, y, v > 0.75 ? "█" : v > 0.5 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[SAND + clamp(Math.floor(v * 12), 0, 11)]);
      }
    }
    // tube corridors and domes
    for (let x = 28; x <= 85; x++) { g.set(x, 27, "▄", KEYS[DOME + 2]); g.set(x, 28, "▀", KEYS[DOME + 1]); }
    for (const [cx, by, rad, kind] of domes) {
      for (let y = by - Math.ceil(rad / 2); y <= by; y++) for (let x = cx - rad; x <= cx + rad; x++) {
        const dx = (x - cx) / rad, dy = (by - y) / (rad * 0.5);
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = clamp(-dx * 0.55 + dy * 0.3 + z * 0.45);
        const rib = kind ? (y - by) % 2 === 0 : (x - cx) % 3 === 0;
        g.set(x, y, rib ? "▒" : l > 0.55 ? "█" : "▓", KEYS[DOME + clamp(Math.floor(l * 5) - (rib ? 1 : 0), 0, 4)]);
      }
      for (let x = cx - rad + 2; x <= cx + rad - 2; x += 3) {
        const [hv, ph] = lights[(x + by) % lights.length];
        g.set(x, by - 1, Math.sin(t * 0.9 + ph) > -0.5 ? "▪" : "·", KEYS[GLOW + (hv < 0.3 ? 1 : 0)]);
      }
    }
    // landing beacon
    g.set(12, 31, Math.sin(t * 4) > 0 ? "●" : "•", KEYS[GLOW + 2]);
    g.text(9, 32, "▀▀▀▀▀▀▀", KEYS[DOME + 1]);
    // the dust storm: a band of drifting dust that thickens and thins
    const storm = 0.5 + 0.5 * Math.sin(t * 0.35);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.05 - t * 0.9, y * 0.12 + Math.sin(x * 0.03 + t * 0.2) * 0.5, 3, 31);
      const band = Math.exp(-(((y - 21) / 9) ** 2));
      const a = (n - 0.45) * 2.2 * band * (0.4 + storm * 0.8);
      if (a > 0.4) g.set(x, y, a > 0.9 ? "▒" : "░", KEYS[DUST + clamp(Math.floor(a * 3), 0, 3)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"moonlit-mausoleum":()=>{
/* moonlit-mausoleum: a domed white marble mausoleum under a full moon, with a long reflecting pool, hand-built.
 * A static scene (night sky, moon, tree lines, the mausoleum with its dome and
 * four minarets, cypress rows, the pool and its mirrored image) is painted once;
 * each frame adds ripple lines rolling down the pool, drifting cloud and birds. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ANCHORS = [
  ["#0a1024", "#1a2850", "#22346a", "#2e4680", "#3e5a94", "#5a78b0", 8],
  ["#6a88b8", "#8ea6c8", "#b0c2dc", 4],
  ["#dfe6f2", "#f4f6fb", "#fffdf2", 3],
  ["#b7c3d8", "#c9d3e4", "#dbe3ef", "#e9eef6", 6],
  ["#6d7c99", "#7f8eab", "#94a2bd", "#a5b2ca", 5],
  ["#1e2740", "#2b3756", "#3c4a6b", 3],
  ["#03050a", "#0a0f1c", "#24344e", "#2e4260", "#3a5070", 5],
  ["#6a7898", "#8492b0", 2],
  ["#1e3058", "#2a3e70", "#34497c", "#3e5688", 5],
  ["#56657f", "#6f7f9a", "#8c9bb4", 4],
  ["#4a6098", "#5e74a8", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "moonlit-mausoleum", name: "Moonlit Mausoleum", category: "landscapes",
  note: "A white marble mausoleum with a great dome and four minarets glows under a full moon, mirrored in a long rippling pool.",
  tags: ["moon", "night", "mausoleum", "landmark", "india", "reflection", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";
const SKY = 1, TREE = 2, BUILD = 3, GROUND = 4, POOL = 5;

const C = Object.fromEntries(Object.entries({
  lit: "#e9eef6", lit2: "#dbe3ef", mid: "#c9d3e4", soft: "#b7c3d8", sh: "#94a2bd", sh2: "#7f8eab", sh3: "#6d7c99",
  arch: "#1e2740", arch2: "#2b3756", arch3: "#3c4a6b", black: "#03050a", tree: "#03050a", tree2: "#0a0f1c", lawn: "#0a0f1c", lawn2: "#24344e",
  path: "#6a7898", path2: "#a5b2ca", water: "#2a3e70", water2: "#34497c", moon: "#fffdf2", moon2: "#f4f6fb", halo: "#8ea6c8", cloud: "#4a6098", cloud2: "#5e74a8", bird: "#0a1024",
}).map(([k, v]) => [k, hex(v)]));

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H);
  const put = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };
  const MOON = [150, 19], MR = 8.5, CX = 96, BASE = 62;

  // 1. sky: deep navy at the top, lifting toward the horizon, with the moon's halo
  for (let y = 0; y < BASE; y++) for (let x = 0; x < W; x++) {
    const v = y / BASE;
    let c = v < 0.5 ? mix(hex("#1a2850"), hex("#2e4680"), v / 0.5) : mix(hex("#2e4680"), hex("#5a78b0"), (v - 0.5) / 0.5);
    const d = Math.hypot(x - MOON[0], y - MOON[1]);
    c = mix(c, C.halo, clamp(1 - (d - MR) / 30) ** 2 * 0.55);
    put(x, y, d < MR ? (d < MR - 1.5 ? C.moon : C.moon2) : c, SKY);
  }
  // 2. distant tree lines either side
  for (let x = 0; x < W; x++) {
    const top = 50 + 3 * fbm(x / 7, 1, 3, 4) + (Math.abs(x - CX) < 50 ? 6 : 0);
    for (let y = Math.floor(top); y < BASE; y++) put(x, y, y < top + 2 ? C.tree2 : C.tree, TREE);
  }
  // 3. the mausoleum
  const shade = (x, x0, x1) => clamp((x - x0) / (x1 - x0));
  const marble = (u, n = 0) => { const v = clamp(u + n); return v < 0.5 ? mix(C.sh3, C.soft, v / 0.5) : mix(C.soft, C.lit, (v - 0.5) / 0.5); };
  // plinth
  for (let y = 56; y < BASE; y++) for (let x = 50; x <= 142; x++) put(x, y, y === 56 ? C.lit2 : mix(C.sh2, C.mid, 0.3 + 0.5 * shade(x, 50, 142)), BUILD);
  // main body with chamfered corner bays
  for (let y = 33; y < 56; y++) for (let x = 66; x <= 126; x++) {
    const corner = x < 75 || x > 117;
    const u = corner ? (x < 75 ? 0.45 : 0.9) : 0.55 + 0.3 * shade(x, 75, 117);
    put(x, y, marble(u, (noise2(x / 3, y / 3, 2) - 0.5) * 0.06), BUILD);
  }
  for (let x = 66; x <= 126; x += 3) put(x, 32, C.lit2, BUILD);
  // pointed arch shape helper
  const arch = (x0, x1, y0, y1, col, rim) => {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, ah = hw * 1.1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dy = y - y0;
      if (dy < ah) { const k = 1 - dy / ah; if (Math.abs(x - cx) > hw * Math.sqrt(1 - k * k) * 1.02 - 0.2) continue; }
      put(x, y, col, BUILD);
    }
    if (rim) for (let y = y0 + Math.round(ah); y <= y1; y++) { put(x0 - 1, y, rim, BUILD); put(x1 + 1, y, rim, BUILD); }
  };
  // great central iwan
  for (let y = 34; y < 56; y++) for (let x = 84; x <= 108; x++) put(x, y, marble(0.68 + 0.25 * shade(x, 84, 108)), BUILD);
  arch(87, 105, 37, 55, C.arch2, null);
  arch(91, 101, 45, 55, C.arch, null);
  // side niches, two storeys
  for (const [x0, x1] of [[68, 73], [77, 82], [110, 115], [119, 124]]) { arch(x0, x1, 37, 44, C.arch3, null); arch(x0, x1, 47, 55, C.arch2, null); }
  // drum and the onion dome
  for (let y = 27; y < 33; y++) for (let x = 82; x <= 110; x++) put(x, y, marble(0.45 + 0.45 * shade(x, 82, 110)), BUILD);
  const R = 16, DB = 27, DH = 23;
  for (let y = DB - DH; y <= DB; y++) {
    const v = (DB - y) / DH;
    let w = v < 0.35 ? R * (0.84 + 0.16 * Math.sin((v / 0.35) * Math.PI / 2)) : R * Math.sqrt(Math.max(0, 1 - ((v - 0.35) / 0.65) ** 2));
    if (v > 0.8) w *= 1 - (v - 0.8) * 1.6;
    for (let x = Math.floor(CX - w); x <= CX + w; x++) {
      const u = (x - (CX - w)) / (2 * w + 0.001);
      const lit = 0.42 + 0.5 * u - 0.12 * (1 - Math.sin(Math.PI * u)) + 0.08 * v;
      put(x, y, marble(lit), BUILD);
    }
  }
  for (let y = 0; y < DB - DH; y++) put(CX, y, C.mid, BUILD);
  put(CX - 1, 2, C.sh, BUILD); put(CX + 1, 2, C.lit2, BUILD);
  // corner cupolas on the roof
  const cupola = (cx, base, r, h) => {
    for (let y = base; y < base + 3; y++) { put(cx - r + 1, y, C.sh, BUILD); put(cx + r - 1, y, C.lit2, BUILD); }
    for (let y = base - h; y < base; y++) {
      const v = (base - y) / h, w = r * Math.sqrt(Math.max(0, 1 - v * v)) * (v > 0.7 ? 1 - (v - 0.7) * 1.5 : 1);
      for (let x = Math.floor(cx - w); x <= cx + w; x++) put(x, y, marble(0.3 + 0.7 * (x - cx + w) / (2 * w + 0.01)), BUILD);
    }
    put(cx, base - h - 1, C.mid, BUILD);
  };
  cupola(73, 30, 4, 6); cupola(119, 30, 4, 6);
  // four minarets (two pairs, front pair taller and further out)
  const minaret = (cx, top, bottom, w) => {
    for (let y = top; y < bottom; y++) {
      const ww = w - (bottom - y) / (bottom - top) * 0 + (y - top) / (bottom - top) * 0.6;
      for (let x = Math.floor(cx - ww); x <= cx + ww; x++) put(x, y, x < cx ? C.sh : x === Math.floor(cx) ? C.mid : C.lit2, BUILD);
    }
    for (const f of [0.28, 0.55, 0.8]) {
      const y = Math.round(lerp(top, bottom, f));
      for (let x = Math.floor(cx - w - 1.5); x <= cx + w + 1.5; x++) { put(x, y, C.lit, BUILD); put(x, y + 1, C.sh3, BUILD); }
    }
    cupola(Math.round(cx), top, Math.round(w + 1.5), 4);
  };
  minaret(58.5, 20, 56, 1.6); minaret(133.5, 20, 56, 1.6);
  // 4. the terrace and gardens in front, with the pool narrowing into the distance
  const hw = (y) => lerp(9, 42, (y - 64) / (H - 64));
  for (let y = BASE; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.abs(x + 0.5 - CX), h = y >= 64 ? hw(y) : -1;
    if (y < 64) put(x, y, y === BASE ? C.path2 : C.path, GROUND);
    else if (d < h) put(x, y, C.water, POOL);
    else if (d < h + 1.5 + (y - 64) * 0.08) put(x, y, C.path2, GROUND);
    else if (d < h + 3 + (y - 64) * 0.18) put(x, y, C.path, GROUND);
    else put(x, y, mix(C.lawn, C.lawn2, clamp(fbm(x / 6, y / 4, 3, 8) * 1.6 - 0.75) * 0.6), GROUND);
  }
  const CYP = hex("#3a5070");
  // cypress rows flanking the pool, tall dark cones growing toward the viewer
  for (let k = 1; k < 6; k++) {
    const y = 62 + k * k * 0.8 + k * 2, h = 3 + (y - 62) * 0.62, w = h * 0.22;
    for (const side of [-1, 1]) {
      const cx = CX + side * (hw(Math.max(64, y)) + 8 + (y - 64) * 0.4);
      for (let yy = Math.floor(y - h); yy <= y; yy++) {
        const v = (y - yy) / h, ww = w * Math.sin(Math.PI * Math.min(1, (1 - v) * 0.9 + 0.1)) * (v > 0.85 ? (1 - v) / 0.15 : 1);
        for (let x = Math.floor(cx - ww); x <= cx + ww; x++) put(x, yy, x > cx ? CYP : C.black, TREE);
      }
    }
  }
  // 5. the mirrored image in the pool
  const refl = new Float32Array(W * H * 3);
  for (let y = 64; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (mask[i] !== POOL) continue;
    const sy = 2 * BASE - 1 - y + 6;
    let c = mix(C.water, C.water2, (y - 64) / (H - 64));
    if (sy >= 0) {
      const j = sy * W + x;
      if (mask[j] === BUILD) c = mix([rgb[j * 3], rgb[j * 3 + 1], rgb[j * 3 + 2]], C.water, 0.3);
      else if (mask[j] === TREE) c = C.tree;
      else if (mask[j] === SKY) c = mix([rgb[j * 3], rgb[j * 3 + 1], rgb[j * 3 + 2]], C.water, 0.4);
    }
    refl[i * 3] = c[0]; refl[i * 3 + 1] = c[1]; refl[i * 3 + 2] = c[2];
    put(x, y, c, POOL);
  }

  const adj = new Int8Array(W * H);
  const out = new Float32Array(W * H * 3), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };
  const birds = [[0, 0, 0], [6, 2, 1.1], [11, -1, 2.3], [17, 3, 0.6], [23, 1, 1.7]];

  return (t) => {
    out.set(rgb); adj.fill(0);
    const add = (x, y, c, a, only) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (only && mask[i] !== only) return;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
    };
    // ripple lines rolling down the pool toward the viewer, bending the mirrored image
    for (let y = 64; y < H; y++) {
      const ph = 70 / (y - 58) - t * 0.9;
      const s = Math.sin(ph * 6.28);
      const dx = Math.round(s * (0.4 + (y - 64) * 0.035));
      const dark = s > 0.8 ? 0.45 : 0;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (mask[i] !== POOL) continue;
        let sx = x + dx; if (mask[y * W + sx] !== POOL) sx = x;
        const j = (y * W + sx) * 3;
        if (dark) adj[i] = -2;
        out[i * 3] = lerp(refl[j], C.water[0], dark); out[i * 3 + 1] = lerp(refl[j + 1], C.water[1], dark); out[i * 3 + 2] = lerp(refl[j + 2], C.water[2], dark);
      }
    }
    // thin cloud drifting across the sky, passing over the moon
    const clouds = [[0.1, 50, 14, 1.4, C.cloud2, 0.9], [0.6, 70, 34, 1.1, C.cloud, 0.6], [0.35, 40, 8, 0.9, C.cloud, 0.5]];
    for (const [u, L, cy, th, col, sp] of clouds) {
      const cx = ((((u * W + t * sp * 1.4) % (W + L * 2)) + W + L * 2) % (W + L * 2)) - L;
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.13 + cy) * th;
        const a = clamp(along * 2) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, col, a * 0.75, SKY);
      }
    }
    // a few birds crossing in front of the moon every 20 s
    const bt = (t % 20) / 20, fx = lerp(-30, W + 10, bt), fy = 24 - bt * 10;
    for (const [dx, dy, ph] of birds) {
      const x = Math.round(fx + dx), y = Math.round(fy + dy + Math.sin(t * 1.6 + ph) * 0.8), up = Math.sin(t * 8 + ph) > 0;
      add(x, y, C.bird, 1, SKY); add(x - 1, y + (up ? -1 : 0), C.bird, 1, SKY); add(x + 1, y + (up ? -1 : 0), C.bird, 1, SKY);
    }

    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12) + adj[y * W + x], 2, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"mountain-sunrise":()=>{
/* mountain-sunrise: the sun rising behind layered mountain ranges, mist pooling in the valleys. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#1b1f4d", "#3f3a7a", "#8a4f86", "#d9637a", "#f59a5f", "#ffd27f"], 14));
const SUN = grp(gradient(["#ffc15e", "#fff6cf"], 4));
const RANGE = [
  grp(gradient(["#b08aae", "#e7b9c0", "#ffd9c4"], 5)),
  grp(gradient(["#7a5f99", "#b98aae", "#f2b8a8"], 5)),
  grp(gradient(["#4a3c78", "#7d5f98", "#d9928e"], 5)),
  grp(gradient(["#272452", "#473e70", "#a8687a"], 5)),
  grp(gradient(["#0d0f26", "#211f42", "#6e4660"], 5)),
];
const MIST = grp(gradient(["#c9a3bd", "#f6dcd6"], 4));
const BIRD = grp(["#1c1530"]);

const meta = {
  slug: "mountain-sunrise",
  name: "Mountain Sunrise",
  category: "landscapes",
  note: "The sun climbs behind five layered mountain ranges while mist drifts through the valleys.",
  tags: ["mountains", "sunrise", "landscape", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // five static ridgelines, far to near
  const base = [17, 21, 25, 29, 33], amp = [12, 11, 10, 8, 6], freq = [0.04, 0.05, 0.06, 0.075, 0.09];
  const ridge = base.map((b, i) => {
    const out = new Float32Array(cols);
    for (let x = 0; x < cols; x++) {
      const n = fbm(x * freq[i] + i * 31, i * 7.3, 4, i);
      const sharp = 1 - Math.abs(2 * noise2(x * freq[i] * 0.7 + 9 * i, i, 50 + i) - 1);
      out[x] = b - amp[i] * (0.35 * n + 0.65 * sharp * sharp);
    }
    return out;
  });
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.18, y * 0.35, 3, 3);
  const layerAt = new Int8Array(cols * rows).fill(-1);
  for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
    for (let i = 4; i >= 0; i--) if (y >= ridge[i][x]) { layerAt[x + y * cols] = i; break; }
  }
  const r = rng(11);
  const birds = Array.from({ length: 5 }, () => [r() * cols, 3 + r() * 9, 2 + r() * 2, r() * TAU]);

  return (t) => {
    g.clear();
    const ph = (t / 40) * TAU;
    const sx = cols * 0.58, sy = 11 - 6 * Math.sin(ph);
    const lift = clamp((16 - sy) / 10);
    // sky with sun glow and slow rays
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (layerAt[x + y * cols] >= 0) continue;
      const dx = (x - sx) / 2, dy = y - sy, d = Math.hypot(dx, dy);
      const ray = 0.5 + 0.5 * Math.sin(Math.atan2(dy, dx) * 14 + t * 0.25);
      const cloud = fbm(x * 0.03 + t * 0.03, y * 0.2, 3, 5);
      let v = 0.15 + (y / 22) * 0.55 + Math.exp(-d / 12) * (0.4 + lift * 0.3) + ray * Math.exp(-d / 26) * 0.12 + (cloud - 0.5) * 0.35 + lift * 0.1;
      v = clamp(v);
      if (d < 5) g.set(x, y, "█", SUN(1.2 - d / 5));
      else g.set(x, y, sh(0.35 + v * 0.65), SKY(v));
    }
    // ranges with sun-facing light
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
      const i = layerAt[x + y * cols];
      if (i < 0) continue;
      const R = ridge[i];
      const s = (R[Math.min(cols - 1, x + 1)] - R[Math.max(0, x - 1)]) * (sx > x ? 1 : -1);
      const depth = y - R[x];
      let v = 0.35 + s * 0.25 + (tex[x + y * cols] - 0.5) * 0.5 - depth * 0.03 + lift * 0.1;
      if (depth < 1 && s > 0) v = 0.92 + lift * 0.1;
      v = clamp(v);
      g.set(x, y, sh(0.4 + v * 0.6), RANGE[i](v));
      // valley mist: thicker low in each band, rolling slowly
      if (i < 4) {
        const m = clamp((depth - 2) / 6) * fbm(x * 0.06 - t * 0.12 * (i + 1), y * 0.4 + i * 3, 3, 9);
        if (m > 0.34) g.set(x, y, m > 0.52 ? "▓" : m > 0.42 ? "▒" : "░", MIST(m * 1.6 - 0.4 + lift * 0.2));
      }
    }
    // a few birds crossing
    for (const [bx, by, sp, p] of birds) {
      const x = ((bx + t * sp) % (cols + 10)) - 5;
      const y = by + Math.sin(t * 0.7 + p) * 0.8;
      const up = Math.sin(t * 8 + p) > 0;
      g.set(x, y, up ? "v" : "-", BIRD(0));
      g.set(x + 1, y, up ? "v" : "-", BIRD(0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"neon-city-rain":()=>{
/* neon-city-rain: a night street of neon signs in the rain, colours smeared across the wet ground. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#07061a", "#1a0f36", "#3b1748", "#5c2050"], 8));
const BACK = grp(gradient(["#121634", "#232a52"], 3));
const FRONT = grp(gradient(["#0a0b1c", "#181a32", "#262844"], 3));
const WIN = grp(["#5a4a28", "#ffcf6e", "#9fe8ff"]);
const NEON = [
  grp(["#4a1a46", "#c23aa8", "#ff6fe0", "#ffd6f6"]),
  grp(["#0f3a48", "#1fb6d0", "#55f4ff", "#d8fdff"]),
  grp(["#4a2a10", "#d07a20", "#ffad45", "#ffe6c0"]),
  grp(["#163e1c", "#38b84a", "#7dff8a", "#e0ffe2"]),
  grp(["#4a1018", "#c8283c", "#ff5a6e", "#ffd2d8"]),
];
const STREET = grp(gradient(["#06070f", "#0e1122", "#1a1e36", "#2a3050"], 6));
const RAIN = grp(["#5d6a94", "#a9b8e0"]);
const CURB = grp(["#3a3f5c", "#6a7092"]);

const meta = {
  slug: "neon-city-rain",
  name: "Neon City Rain",
  category: "landscapes",
  note: "Neon signs buzz over a rain-soaked night street, their colours smeared across the wet ground.",
  tags: ["city", "neon", "rain", "night", "cyberpunk", "wallpaper"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(P),
};

const H = 23;
const hash = (a, b) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(23);
  // static city: kind 0 sky, 1 back block, 2 front block, 3 window, 4 neon
  const kind = new Int8Array(cols * H), sub = new Int16Array(cols * H), chs = new Array(cols * H).fill(" ");
  for (let x = 0; x < cols;) {
    const w = 5 + Math.floor(r() * 9), top = 2 + Math.floor(r() * 8);
    for (let i = x; i < Math.min(cols, x + w); i++) for (let y = top; y < H; y++) {
      kind[i + y * cols] = 1;
      if ((i - x) % 3 === 1 && y % 2 === 0 && y > top) { kind[i + y * cols] = 3; sub[i + y * cols] = 100 + Math.floor(r() * 1000); }
    }
    x += w;
  }
  for (let x = 0; x < cols;) {
    const w = 8 + Math.floor(r() * 12), top = 6 + Math.floor(r() * 9);
    if (r() < 0.25) { x += 3; continue; }
    for (let i = x; i < Math.min(cols, x + w); i++) for (let y = top; y < H; y++) {
      kind[i + y * cols] = 2;
      if ((i - x) % 3 !== 0 && y % 3 !== 0 && y > top && i - x > 0 && i - x < w - 1) { kind[i + y * cols] = 3; sub[i + y * cols] = Math.floor(r() * 1000); }
    }
    x += w;
  }
  const signs = [
    { x: 4, y: 7, s: "BAR", v: true, c: 0 },
    { x: 14, y: 14, s: "NOODLES", v: false, c: 1 },
    { x: 33, y: 9, s: "HOTEL", v: true, c: 2 },
    { x: 44, y: 16, s: "OPEN 24H", v: false, c: 4 },
    { x: 60, y: 6, s: "KARAOKE", v: true, c: 3 },
    { x: 70, y: 12, s: "CAFE", v: false, c: 0 },
    { x: 88, y: 8, s: "RAMEN", v: true, c: 1 },
    { x: 78, y: 18, s: "PARKING", v: false, c: 2 },
  ];
  const signCells = signs.map((sg, id) => {
    const cells = [];
    const w = sg.v ? 3 : sg.s.length + 4, h = sg.v ? sg.s.length + 2 : 3;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const edgeX = i === 0 || i === w - 1, edgeY = j === 0 || j === h - 1;
      let ch = " ";
      if (edgeX && edgeY) ch = ["╭", "╮", "╰", "╯"][(i ? 1 : 0) + (j ? 2 : 0)];
      else if (edgeY) ch = "─"; else if (edgeX) ch = "│";
      else ch = sg.v ? sg.s[j - 1] : (sg.s[i - 2] || " ");
      cells.push([sg.x + i, sg.y + j, ch, edgeX || edgeY]);
    }
    return { id, cells, x0: sg.x, y0: sg.y, w, h };
  });
  const drops = Array.from({ length: 170 }, () => [r() * cols, r() * rows, 22 + r() * 14, r() < 0.3 ? 1 : 0]);
  const splash = Array.from({ length: 40 }, () => [Math.floor(r() * cols), H + 1 + Math.floor(r() * (rows - H - 1)), r()]);
  const litK = new Array(cols * H), litC = new Array(cols * H);
  const signMask = new Uint8Array(cols * rows);
  for (const sc of signCells) for (const [x, y] of sc.cells) if (x >= 0 && x < cols && y >= 0 && y < rows) signMask[x + y * cols] = 1;
  const onSign = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); return xi >= 0 && xi < cols && yi >= 0 && yi < rows && signMask[xi + yi * cols]; };

  return (t) => {
    g.clear();
    const tick = Math.floor(t * 6);
    // upper city
    for (let y = 0; y < H; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols, k = kind[i];
      litK[i] = null;
      if (k === 0) {
        const v = clamp(y / H + (fbm(x * 0.04 + t * 0.05, y * 0.2, 3, 2) - 0.5) * 0.5);
        g.set(x, y, v > 0.55 ? "▒" : "░", SKY(v));
      } else if (k === 1) g.set(x, y, "▓", BACK((x * 7 + y) % 5 === 0 ? 1 : 0));
      else if (k === 2) g.set(x, y, "█", FRONT(0));
      else {
        const s = sub[i], on = hash(s, Math.floor(t * 0.4 + s * 0.01)) > 0.45;
        const c = on ? (s % 4 === 0 ? 2 : 1) : 0;
        g.set(x, y, on ? "█" : "▪", WIN(c / 2 + 0.01));
        if (on) { litK[i] = WIN(c / 2 + 0.01); litC[i] = "░"; }
      }
    }
    // neon signs with glow and the odd flicker
    for (const sc of signCells) {
      const sg = signs[sc.id];
      const flick = hash(sc.id + 7, tick) < 0.06 ? 0 : 1;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2 + sc.id);
      const col = NEON[sg.c];
      for (let j = -2; j < sc.h + 2; j++) for (let i = -3; i < sc.w + 3; i++) {
        const x = sc.x0 + i, y = sc.y0 + j;
        if (x < 0 || x >= cols || y < 0 || y >= H) continue;
        if (flick && (i < 0 || j < 0 || i >= sc.w || j >= sc.h)) { g.set(x, y, "▒", col(0)); litK[x + y * cols] = col(0); litC[x + y * cols] = "░"; }
      }
      for (const [x, y, ch, edge] of sc.cells) {
        if (x >= cols || y >= H) continue;
        const key = flick ? col(edge ? 0.5 + pulse * 0.25 : 0.99) : col(0);
        g.set(x, y, ch === " " ? "█" : ch, ch === " " ? col(0) : key);
        if (ch === " ") continue;
        litK[x + y * cols] = flick ? col(0.6) : col(0); litC[x + y * cols] = "▒";
      }
    }
    // curb
    for (let x = 0; x < cols; x++) g.set(x, H, x % 6 === 0 ? "┴" : "─", CURB(1));
    // wet street mirrors the lights above
    for (let y = H + 1; y < rows; y++) {
      const d = (y - H) / (rows - H);
      for (let x = 0; x < cols; x++) {
        const wob = Math.round(Math.sin(y * 1.9 + t * 4 + x * 0.15) * (0.5 + d * 1.5));
        const sy = 2 * H - y + Math.floor(d * 2), sx = x + wob;
        const n = noise2(x * 0.15, y * 0.9 + t * 2, 4);
        let key = null;
        if (sy >= 0 && sy < H && sx >= 0 && sx < cols) key = litK[sx + sy * cols];
        if (key && n > 0.25) g.set(x, y, n > 0.6 ? litC[sx + sy * cols] === "▒" ? "▓" : "▒" : "░", key);
        else {
          const v = clamp(0.2 + d * 0.5 + (n - 0.5) * 0.6);
          g.set(x, y, v > 0.5 ? "▓" : "▒", STREET(v));
        }
      }
    }
    // rain
    for (const [x0, y0, sp, b] of drops) {
      const y = ((y0 + t * sp) % (rows + 4)) - 2;
      const x = ((x0 + y * 0.35) % cols + cols) % cols;
      if (onSign(x, y)) continue;
      g.set(x, y, "/", RAIN(b));
      if (b && !onSign(x - 0.35, y - 1)) g.set(x - 0.35, y - 1, "/", RAIN(0));
    }
    for (const [x, y, p] of splash) {
      const f = (t * 1.3 + p) % 1;
      if (f < 0.25) g.set(x, y, f < 0.12 ? "°" : "·", RAIN(1));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"northern-lights":()=>{
/* northern-lights: aurora curtains rippling over a snowy pine forest and a frozen lake. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#030614", "#0a1630", "#14385a", "#2a6a72"], 8));
const AUR = grp(gradient(["#0c3b3a", "#139a6a", "#3cf08e", "#b4ffd2"], 8));
const AURTOP = grp(gradient(["#1c2350", "#5a3a8c", "#c06ad0"], 5));
const STAR = grp(["#8fa6c8", "#f2f6ff"]);
const SNOW = grp(gradient(["#3a4a6a", "#7d93b8", "#c8d8f0", "#f4f8ff"], 6));
const PINE = grp(["#02070c", "#08141e", "#3a5a6a"]);
const ICE = grp(gradient(["#08142a", "#14284a", "#2a4870"], 5));
const ICEAUR = grp(["#0f4a44", "#1f8a66", "#4cc89a"]);

const meta = {
  slug: "northern-lights",
  name: "Northern Lights",
  category: "landscapes",
  note: "Green and violet aurora curtains ripple above a snowy pine forest and a frozen lake.",
  tags: ["aurora", "night", "snow", "winter", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const SHORE = 24, LAKE = 27;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(5);
  const stars = Array.from({ length: 70 }, () => [Math.floor(r() * cols), Math.floor(r() * 20), r() * TAU]);
  // pines along the far shore, tallest in the middle distance
  const pines = [];
  for (let x = -2; x < cols + 2; x += 5 + Math.floor(r() * 5)) pines.push([x, 6 + Math.floor(r() * 9) + (Math.abs(x - 48) < 14 ? -2 : 0)]);
  const treeMask = new Int8Array(cols * rows);    // 1 body, 2 snowy edge
  for (const [px, h] of pines) for (let j = 0; j < h; j++) {
    const y = SHORE - j, half = Math.floor((h - j) * 0.38);
    for (let i = -half; i <= half; i++) {
      const x = px + i;
      if (x < 0 || x >= cols || y < 0) continue;
      const tier = (h - j) % 3 === 1;
      const snowy = (tier && Math.abs(i) === half && half > 0) || j === h - 1;
      if (treeMask[x + y * cols] !== 1) treeMask[x + y * cols] = snowy ? 2 : 1;
    }
  }
  const aur = new Float32Array(cols * rows), aurH = new Float32Array(cols * rows);

  return (t) => {
    g.clear();
    aur.fill(0);
    // three curtains with vertical rays, folding slowly
    for (let c = 0; c < 3; c++) for (let x = 0; x < cols; x++) {
      const base = 9 + c * 4 + 5 * (fbm(x * 0.022 + t * 0.05 + c * 9, c * 3 + t * 0.03, 3, c) - 0.5) * 2 + Math.sin(x * 0.07 + t * 0.4 + c * 2) * 2;
      const rays = Math.pow(fbm(x * 0.3 + t * 0.6 * (c % 2 ? -1 : 1), t * 0.25 + c * 7, 2, 11 + c), 1.6) * 2.2;
      const str = (0.6 + 0.4 * Math.sin(x * 0.04 - t * 0.3 + c)) * (c === 1 ? 1 : 0.75);
      for (let y = 0; y < SHORE; y++) {
        const up = base - y;
        const f = up >= 0 ? Math.exp(-up / (5 + c * 1.5)) : Math.exp(up * 1.3);
        const v = f * rays * str;
        const i = x + y * cols;
        if (v > aur[i]) { aur[i] = v; aurH[i] = clamp(up / 10); }
      }
    }
    // sky, stars, aurora
    for (let y = 0; y < SHORE + 1; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols, a = aur[i];
      if (a > 0.18) {
        if (aurH[i] > 0.55) g.set(x, y, sh(a), AURTOP(clamp(a * 0.9 + 0.1)));
        else g.set(x, y, sh(a), AUR(clamp(a * 0.85)));
      } else {
        const v = clamp(Math.pow(y / SHORE, 2.2) * 1.05 + a * 2);
        g.set(x, y, v > 0.55 ? "▒" : "░", a > 0.08 ? AUR(0) : SKY(v));
      }
    }
    for (const [x, y, ph] of stars) {
      if (aur[x + y * cols] > 0.25) continue;
      const tw = Math.sin(t * 2 + ph);
      g.set(x, y, tw > 0.6 ? "+" : tw > -0.2 ? "·" : ".", STAR(tw > 0.6 ? 1 : 0));
    }
    // snowy shore band
    for (let y = SHORE - 1; y < LAKE; y++) for (let x = 0; x < cols; x++) {
      if (y < SHORE) continue;
      const v = clamp(0.55 + (noise2(x * 0.2, y, 2) - 0.5) * 0.5 - (y - SHORE) * 0.08);
      g.set(x, y, sh(0.5 + v * 0.5), SNOW(v));
    }
    // snowy hills behind the forest, catching the aurora light
    for (let x = 0; x < cols; x++) {
      const top = SHORE - 3 - 4 * fbm(x * 0.04, 2, 3, 12);
      for (let y = Math.ceil(top); y < SHORE; y++) {
        const a = aur[x + Math.max(0, Math.floor(top) - 4) * cols];
        g.set(x, y, "█", SNOW(clamp(0.35 + (y - top) * 0.05 + a * 0.4 + (noise2(x * 0.3, y, 6) - 0.5) * 0.3)));
      }
    }
    // forest
    for (let y = 0; y <= SHORE; y++) for (let x = 0; x < cols; x++) {
      const m = treeMask[x + y * cols];
      if (!m) continue;
      if (m === 2) g.set(x, y, "▓", PINE(2));
      else g.set(x, y, "█", PINE((x + y) % 4 === 0 ? 0.5 : 0));
    }
    // frozen lake: dim mirror of the sky with ice cracks
    for (let y = LAKE; y < rows; y++) {
      const d = (y - LAKE) / (rows - LAKE);
      for (let x = 0; x < cols; x++) {
        const sy = 2 * LAKE - y - 4;
        const a = sy >= 0 ? aur[x + sy * cols] : 0;
        const crack = Math.abs(noise2(x * 0.12, y * 0.5, 31) - 0.5) < 0.03;
        if (crack) { g.set(x, y, "─", SNOW(0.6)); continue; }
        if (a > 0.25 && noise2(x * 0.5, y * 2 + t * 0.5, 8) > 0.3) g.set(x, y, a > 0.6 ? "▓" : "▒", ICEAUR(clamp(a * 0.8)));
        else {
          const v = clamp(0.3 + d * 0.5 + (noise2(x * 0.08, y * 0.6, 17) - 0.5) * 0.6);
          g.set(x, y, v > 0.6 ? "▒" : "▓", ICE(v));
        }
      }
    }
    // snow drift in the foreground corners
    for (let x = 0; x < cols; x++) {
      const top = rows - 2 - Math.max(0, 5 - x * 0.25) - Math.max(0, (x - cols + 20) * 0.25) + noise2(x * 0.2, 1, 3);
      for (let y = Math.floor(top); y < rows; y++) g.set(x, y, "█", SNOW(clamp(0.95 - (y - top) * 0.12)));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"nyc-skyline-night":()=>{
/* nyc-skyline-night: a dense skyscraper skyline at night, windows flicking on and off over a river. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#05071a", "#0d1638", "#1f2a5c", "#4a3a6e", "#8a4e6a"], 12));
const BLD = add(["#0c1022", "#18203e", "#232d54", "#30396a"]);
const WIN = add(["#f9d77e", "#ffeeb0", "#bfe3ff", "#ffb35c", "#7fd0ff"]);
const RED = add(["#ff3b3b", "#7a1a2a"]);
const RIV = add(gradient(["#03050f", "#0b1330", "#1a2650"], 5));
const STAR = add(["#d9e2ff"]);

const meta = {
  slug: "nyc-skyline-night",
  name: "City Skyline Night",
  category: "landscapes",
  note: "A dense skyscraper skyline at night, its windows flicking on and off above a dark river.",
  tags: ["city", "night", "skyline", "wallpaper", "hero", "header"],
  cols: 104, rows: 36, fps: 15,
  palette: palette(P),
};

function hash(a, b, c) {
  let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(77);
  const water = 29;
  const stars = Array.from({ length: 40 }, () => [Math.floor(r() * cols), Math.floor(r() * 10), r() * 6.28]);
  // layered towers: back, mid, front
  const layers = [];
  const spec = [[4, 9, 6, 18, 1, 0.45], [6, 12, 9, 22, 2, 0.55], [7, 13, 15, 25, 3, 0.6]];
  spec.forEach(([wmin, wvar, tmin, tvar, shade, dens], li) => {
    const list = [];
    for (let x = -2 - li * 3; x < cols;) {
      const w = wmin + Math.floor(r() * wvar);
      const top = tmin + Math.floor(r() * (tvar - tmin));
      const style = r();
      list.push({ x, w, top, style, shade, dens, id: li * 1000 + list.length, win: Math.floor(r() * 3) });
      x += w + (r() < 0.3 ? 1 : 0) - (li === 0 ? 1 : 0);
    }
    layers.push(list);
  });
  // heightmap of the skyline for reflections
  const sky = new Int16Array(cols * rows);
  return (t) => {
    g.clear();
    for (let y = 0; y < water; y++) {
      for (let x = 0; x < cols; x++) {
        const c = fbm(x * 0.04 + t * 0.02, y * 0.2, 3, 9);
        const v = clamp((y / water) ** 1.25 + (c - 0.5) * 0.3);
        g.set(x, y, v > 0.55 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[SKY + clamp(Math.floor(v * 12), 0, 11)]);
      }
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.3 + ph) > 0.1) g.set(sx, sy, "·", KEYS[STAR]);
    sky.fill(0);
    const slot = Math.floor(t * 1.5);
    for (const list of layers) for (const b of list) {
      const { x: bx, w, top, style, shade } = b;
      // crown
      const cx = bx + Math.floor(w / 2);
      if (style > 0.8) { // spire with beacon
        for (let y = top - 6; y < top; y++) g.set(cx, y, "│", KEYS[BLD + shade]);
        g.set(cx, top - 7, Math.sin(t * 4 + b.id) > 0 ? "●" : "•", KEYS[RED + (Math.sin(t * 4 + b.id) > 0 ? 0 : 1)]);
      } else if (style > 0.6) { // stepped crown
        for (let s = 1; s <= 3; s++) for (let x = bx + s * 1; x < bx + w - s; x++) g.set(x, top - s, "█", KEYS[BLD + shade]);
      } else if (style > 0.45) { // antenna
        g.set(cx - 1, top - 1, "▄", KEYS[BLD + shade]); g.set(cx, top - 2, "╽", KEYS[BLD + shade]);
        g.set(cx, top - 3, Math.sin(t * 2.5 + b.id) > 0.3 ? "•" : "·", KEYS[RED]);
      }
      for (let y = top; y < water; y++) for (let x = bx; x < bx + w; x++) {
        if (x < 0 || x >= cols) continue;
        const lx = x - bx, ly = y - top;
        const edge = lx === 0 || lx === w - 1;
        let ch = edge ? "█" : "▓", co = KEYS[BLD + (edge ? shade - 1 : shade)];
        const pattern = b.win === 0 ? (lx % 2 === 1 && ly % 2 === 1) : b.win === 1 ? (lx % 3 !== 0 && ly % 2 === 1) : (lx % 2 === 1 && ly % 3 !== 2);
        if (!edge && ly > 0 && pattern) {
          const h = hash(x, y, b.id);
          const period = 3 + Math.floor(h * 9);
          const on = hash(x, y, Math.floor((slot + h * 40) / period)) < b.dens;
          if (on) {
            const hue = h < 0.55 ? 0 : h < 0.75 ? 3 : h < 0.92 ? 2 : 4;
            ch = shade === 3 ? "█" : shade === 2 ? "▪" : "·";
            co = KEYS[WIN + (hash(x, y, 7) < 0.15 ? 1 : hue)];
          } else { ch = "▒"; co = KEYS[BLD + Math.max(0, shade - 1)]; }
        }
        g.set(x, y, ch, co);
      }
    }
    // river: reflections of the skyline, broken by ripples
    for (let y = water; y < rows; y++) {
      const d = (y - water) / (rows - water);
      for (let x = 0; x < cols; x++) {
        const wob = Math.round(Math.sin(y * 1.7 + t * 2 + x * 0.15) * (1 + d * 2));
        const sy = water - 1 - (y - water) * 2;
        const w = fbm(x * 0.12 - t * 0.4, y * 0.8, 2, 3);
        const srcIdx = (x + wob) + sy * cols;
        const sc = sy >= 0 && x + wob >= 0 && x + wob < cols ? g.co[srcIdx] : " ";
        const ki = KEYS.indexOf(sc), isLight = ki >= WIN && ki < WIN + 5;
        if (isLight && w > 0.3) g.set(x, y, w > 0.6 ? "═" : "─", sc);
        else g.set(x, y, w > 0.6 ? "▒" : "░", KEYS[RIV + clamp(Math.floor((1 - d) * 3 + w * 2), 0, 4)]);
      }
    }
    g.hline(0, cols - 1, water, "▀", KEYS[RIV + 4]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ocean-sunset":()=>{
/* ocean-sunset: The sun slips into a calm sea under burning orange cloud. Made from a photo with scripts/from-image.py.
 * Photo: César Couto, Unsplash (unsplash.com/photos/ZGx6vRlEySY) */
const { imagePiece }=lib_image;

const meta = {"slug": "ocean-sunset", "name": "Ocean Sunset", "category": "landscapes", "note": "The sun slips into a calm sea under burning orange cloud.", "tags": ["sunset", "ocean", "sea", "sun", "clouds", "halftone", "photo"], "cols": 192, "rows": 108, "fps": 15, "cell": "square", "look": "dots", "dots": {"tone": {"gamma": 0.62, "floor": 0.03, "sat": 0.82}}, "palette": {"0": "#fffd1b", "1": "#ffdb06", "2": "#ffbe0d", "3": "#ffae0f", "4": "#ffa014", "5": "#ff9514", "6": "#ff8924", "7": "#ff8902", "8": "#ff7d0d", "9": "#ff7306", "a": "#ff6b03", "b": "#ff6301", "c": "#f86e1a", "d": "#d86b27", "e": "#ff5d01", "f": "#ff5900", "g": "#ff5400", "h": "#ff5000", "i": "#ff4a00", "j": "#ff4500", "k": "#ff4000", "l": "#ff3900", "m": "#f25504", "n": "#d65610", "o": "#ee4100", "p": "#d44001", "q": "#b45117", "r": "#b13e07", "s": "#924118", "t": "#733f2e", "u": "#fe3100", "v": "#d93100", "w": "#e32900", "x": "#db1e00", "y": "#b12c01", "z": "#952c06", "A": "#a01f04", "B": "#9c1401", "C": "#7a2e0e", "D": "#77200a", "E": "#572a28", "F": "#541e1c", "G": "#721005", "H": "#5a0d08", "I": "#4b1312", "J": "#4a0604", "K": "#361f25", "L": "#30161c", "M": "#331116", "N": "#201017", "O": "#35090b", "P": "#210a11", "Q": "#180911", "R": "#0e070f", "S": "#350102", "T": "#240103", "U": "#170105", "V": "#100106", "W": "#090106", "X": "#030104", "Y": "#000205", "Z": "#000002"}};

const data = {
  color: ["CCCCssssssqqqqqqddsssszqqdddddddddddddddc6666666666666666666666666666664464444444433333322222222222222026nqzzzyyrvm66666666666666666c6ccccddc6nGGGGHHJJJJOSSSSSSSSSTTTTTTTTTTTTUUUUUUVUVVVVUUTOI", "CCsssssssqqsCDCssGJGCzzqrqdddddddddddddddddddddcdc666666666666666666666644464444444433332222222222223233cDCzsryyyoc46666666666666666666666ccccpBDDHHHHJJOOSSSSSSSSSTTTTTTTTTTTTUUUUUUUUUUUUUTUTI", "CsssssssqsDCDGCCGHJJGDDzqqddddddddddddddcc6666666666666666666666666666666644444444444332222012222202ccnpGHGDzrvhecca6666666666666666666666c6ccpyAGHHHJJJJJSSSSSSSSSSSSTTTTTTTTTUUVUUUUTTTTTTTUSD", "CCssssssCHJJSSHDDDDHJHHHzqdddqndddddddc6666666666666666666666666666664444444443333332222210430000029cyyBGGBywhhg66glc64666666666666666666666ccnpyGHHHJJJJSSSSSSSSSSSSSSSTTTTTTTTTTTTSIFIIOSOOOHF", "CCCCCsssDHJHHJJGDszDDDszzrzzzrqdddddddcccc66666666666666666666666664444443333222222222110048520013huomlulg9588864346444446446666666666666ccdccnrzBDDGJJOSSSSSSSSSSSSSSSSSSSTSSJJJJIHDsCCCHIHDDDD", "CCCCCCssCCzzCDDDzzzzqqnqqqrrrqndddddddnnncc6666666666666666666666464444444433322222221100aumu5c838ug66hja454334443333444466666666666666cccnppppyrnrBGGHJSSSSSSSSTTSSSSSSSSSOJICsCCCHsqsssDHDCCCC", "CCCCCssssssssqrqqqqqqnqqnnnnnnnndddddcccccc6666666666666666666666644444444333322222220039uxwojiecg8323fjicgu6223444444455566656666666666cemmmnnnccnyrrzGHHHHJJJJJJJJJSSSJOSSSIsCssCHHCCCsssCCCCC", "CCCsssssssssqqqqqqqnqnnnnddddddddccccccccccc6666666666666666646666444444443333222222203ixvpoea66fe22baciucjue2334444444666666666666666666ccc66cnnncmmnpyrrryzzzzzDHJJJJJIISOJHzssssDHDDCssssCCCC", "CCssssssssqqqqqqqqqqdnnndndddddddddcdcccccccccc666666666666665666666444444333222221037kjkoxwgb88a848ijeceeb64444444455666666666666666688ccccccccccccnnccdnqqrqnnqrzDHJOIIIJDssssssssssssssCCCCCC", "CCCCCssssssssssqqqqqqqqqqqqnnnddddddddddcccccccc666666666666666666665544444443332235aeaeeluh898545eiac53443234444455556666666666888866cccccccccccdnnndnnnnnqqqrqqnnqrrzCzrqqqqqqqqsssssssCCCCCCC", "CCCCCCCsssssssssqqqqqqqqqqqqqnnddddddddddddccdcccc666666666666666666666665444444346984338e9774322237732222334555555555666666656666666666cccccccccccccccddddddnnnnqnnnnqqqqqqqqqqsssssssssCCCCCCC", "CCCCCCCCsssssssssqqqqqqqqqqqqnnnddddddddddccccccccccccccc6866666666666666666555555654444443333347422333344445555555556656666666666668ccccccccccccccccccddndnnqqqqqqqqqqqqrrsssssssszCCCCCCCCCCCC", "DDCCCCCCCCssssssssqqqqqqqqqqnnnnnddddddddcccccccccccccc6666666666666666666666666665555554444344444444455556866888cccccccc9cccccccccccccccccccccccccccccdnnnnnnqqqqqqqrqrqssssssssszCCCCCCDDDDDDD", "DDDCDCCCCCCsssssssssqqqqqqqqqqqqqnnnnnndddddddccccccccc66666666666666666666666666665555544444444444555588888cc8cccc8cccccaccccccccccccmmmccccccnccddnnnnnnnnqqqqqqqqqrrqrsssssssszzCCCCCCCCDDDDD", "DDDCCCCCCCCCssssssssqqqqqqqqqqqqqqnnnnnnnnnnnnndddccccccccccccc8c6686668666666666655555554444444444555588888888c88cc99ccccccccccccccccccccccccccnnnnnnnnqqqqqqqqqqqqqrrqrsrsssssssszzCCCCCCCCDDD", "DCDCCCCCCCCCsssssssssrqqqqqqqqqqqqnnnnnnnnnnnnnnndcccdccccccccccc888888888888885655555554444333333344445555588888cccccccccccccccccc8866558ccccccnnnnnnnnnqqqqqqqqqrrrrrrrssssssssszzzCCCCzCCCCCD", "DCDCCCCCCCCCCzsssssssrrqqqqqqqqqqnnnnnnnnnndnncccccccccccccccccc8888888ccc8c8888888888855555444444455555888888889cc99cccacccccaacc855559bbmccmmnnnnnnnnnnnnnnqqqqqqrrrrrrrrrzzszzzCCCCCCCCCDDDDD", "DDDCCCCCCCCCCzsssssssrrrrrqqqqqnnnnnnnnnnnnccccccccccccccccccccc98888888888888899989c8888888887788888888c9cc99aaababbaaaabccaaaa9999ccgmcacmcmmccccccccnnccnnnnnnqqqqqqrrrrrrrrzzzzCCCCCCCDDDDDD", "DDDCCCCCCCzzzzzzssssssrrrrqqqqnnnnnnnnnnnnnnnnmmcccccaaccccaaaaca999a9988888888888888888888887777888888999cc9aaaaaaaaaacbbbbbbaaaaabbebbbmmmmmcamnyByppGBppnpBAnnqqrrrrrrrrrrzzzzzzzzzCCCCDDDDDD", "CCDDCCCCCCCzzzzzzszzzrrrrrrrrqqnnnnnnnnnnnnnnnnnmmmmccccccaaaaa9aaacaaaaaa99988988898888888888888888899999aaaaaaaccaabbbbbbeccebaaaaaaaammmmmccoyBAyBGBDGGHDGGGrnnqrrrrrrrzrrzzzzzzzzzCCCDDDDDDD", "HzCCCCCCCCCzzzzrrrrrrsrrrrrrrrrqqnnnnnnnnnnnnnnnnnnnnnnmmmmmmmmmmbbbbbbbbbbbaaaa999999999999888888889999aaaabbbbeebeeeemmmmmmmmeba99aabbbmmfbivvyGBDDGHHHHHJHDGGDzrnnrrrrrrrrzzzzzzzzzzzCDDDDDDD", "THzzzCCCCCCzzzzzzzrrrqrypnrrrrrrrrnnnnnnnnnnnnnnnnnmnnnnnnmmmmmmmmmmmmmeeeeeebbbbbaaaa9999999888889999999aaabbeeeeemmmmmhmmmmmeebebejooiikiegxAAGGGHHHHHHHHHHHJJJSHqnnqrrrrrrrrrzzzzzzzCDDDDDDDG", "TTTHDzzzzzzzzzDJJJGzzDHHDrnnrrnnnnnpnpnnnnnnnnnnnmmmmmmmmmmmmmmmmmmmmmffemeeeffeeeffebbaaaaa99a999aaaaabbbbbeeeeeefmmmegfffffeefffgiuwuwwyAvvGGGHHHHHHHHHHHHHJJJJJSJDzrrrrrrrzzzzzzzzCCDDDDDDDDD", "UTUTSDrzrrrrrrDHJSSSSSSSSJGrmnrDDyrnnpnnnnnnnnmmmmmmmmmmmmmmmmmmmmmfffffeefffffffeeeeebbbbaaaaaaaaaaabbbeeeeffgfggmmgfgeffgggggmgbhkgfhowyAABGGGHHHHHHHHHHHHHHHJJJJSSSDrrzzzzzzzzzzzzCDDDDDDDDDG", "UTTTSGCDzzrrqyDHSSSSSSSJJOJHzDHJJSJpnppnnnnnmmmmmmmmmmmmmmmeeeeeeefgfefffeffffgggffffeebebbbbbaaaaaabbbeeeffgghmommmmooooopoooppmmiigfjkkvBBBBBBGHHHHJHJJJHJJJHHJJJJJSJzzzzzzzzzzzzzCzDDDDDDGHHH", "UUUTTSSSHHJHHJHHJJJJJJJJJJJJJJJHHHGvmnnnnnnnmmmmmmmmmmfgfeffffffffffeeffffffffghghggffffffghgfeefffeffefffggghhmmmmooooooooooopoppiiiijkllyxuuuluyBGHHHHJJJJJJJJJSSJJHGzyzzzzzzzzzzDDDDDDDDDGHHH", "UTTTSSSSJJJJSSSSSJJJJJSJJHHJJJJHHGGyimmmmmmmmeeeeefefeebbbbbbbbbbbbbbbbbbbbbbbbbeeeefffeeeebbbbbbbbeeeeffggghhhmmhioooopoooppoooooijoohgiighfggggjuwxxxwxyBGGJSJJHGBBBAyyyzzzzzzDDDDDDDDDDDGGHHH", "GGGGGGGGHHHJJSSSSSSSSJSJJJJJJJOJJHGyuigfeeeebbbbabbbaaaaaaaa999aa9aaaa999999999aaabbeeeeeeeebeebbbbeefffgghhhhimmooooooopoopppppoooprpoklkoppppojiiiiiiiijkluuxxxwuwvxyyyyzzzzzzDDDDDDDDDDDGGGGH", "HJJJHHHJJJSSSSSSSSTTSTTSSSSSSJJSSJGxlebebbbbbaaaaaaaaa9999999999999999aaaaaaaaaaaabefffgghgfeebbbbeefggggghihhhhimmooooooooooooooppppojjjpppppppppppprrrrrpvooooppyyyyyyzzzzzzzzzzDDDDDDDDDGGGGG", "GHHJJJHHHHHHJHHGGBBBBBBGHGBBxwuwxxxkibabbbaaaaaaa99999999999999999999999aaaaabbaaabbbeeeeeebbbbbfffhhghhhihiiiiihhhhhhhhhhhhhihmooooooooppppppppppppprrpprrrrryyyyyyyyyyyzzzzzzzzzzDDDDDDDDGGGGG", "AAAzAAyyyyyyyvvvojiighghkihhhbbbbeeegebbbaaaaa99999999999999779777799999aaabbbbbeebbbbbbbbbbbeeeefgfffffggffffghhhhggggghhgghhhhmmoopooopooppppppppppppppprrrrrryppvvvvyyyzzzzzzzAAzzzDDDDDDGGGG", "zzrrrrrrppppppmmmmnmmmmmeeeeeffeeeeebbbbaaaa999999777777777777777777777777799aaaaaaaabbabbebbaaaaaaaaabbbbbbbbbfeefffgghhhffhihhhmoooooopooppppppppppppppppppppppryyyyyyzyyyyzzzzzzzzzzzzDDDDGGG", "zzzzyyyrrrrpppppppppoommmmmmgffffbbabaaaaa9999999777777777777777773777777777477777777777797999999999999aaaaaaaaa99aaabbbeeeefffggghhhhmhiioooooooooppoppppppppppprrryyryyyyyyzzzzzzzzzzzzDDDDDGG", "zzyyyrrrrrpppppppppppppmmmmmgfffeeebbbaa9999999999777777777799999777777777777799999999977777777777777799aa99a999999999aaaabbabeeeffffgggggghhmmmmooooooooopppppppppprrrryyyyyyzzzzzzzzzzzzDDDDDD", "zzyyrrrrrppppppppommmmmmmmmgggggghhihhfebba9997999bebba99999971100012223223332223223377799977777777777777777777797999999aaaabbbeeeeeeffffggggfggfghhhghhmmmoooppppppppprryyyyyyyyzzzzzzzzzDDDDDD", "zzyyrrrrrpppppppmmmmmmmggffeebbbbaaaaa9999999abbbbb99977721000000112222111111111100000011122222233333447744334777777799999aabbbbebeeeeeeeffggfgggggggggghhhmmoooppppppppppyyyyyyyyyAzzzzzzzzDDDD", "zzyyrrrppppppoommmmmmgfffeeeba99777777777777777774331110000012337333333223333333333332211111111111122223333333344777777779999a9bbabbbbeeefffggggghihgihhhiihiooopppppppppppyyyyyyyyyzzzzzzzzzDDD", "zyyyrrypppppoommmgfffffeebbbbbbbbbeebbbbaaaaaa777322223779ba9977777777777443333333322222111110000011111222222233333377777777777799999aaabbebefeeeefffefgghgghggghhiiioooppppryyyyyyyzzzzzzzzDDDD", "yyrpppppppoommmgffeeebbaaaa9999999999999999997733211377777777777777774744333333332222211111100000000111112222233333334337777777777777999999a9a99aaaaaa9aaabbbbbefggghmooppppppryyyyyyzyAzzzzDDDD", "ppppooommmgggeebbbbaa999999977777999aa999974221113777777777773433332222222333322222222211111110000000000111111111223221111122222233233334777777779999aaaabbbbfeefhhghmoooopppppprrryyyyyyzzzzzDD", "rpppppmmmmggeefeeeeeggggggfffeeebbb9777732122779bbaaa9999979777777777743333332221211111111100000000000000000000000000111111111112333334777777777777779999aaaaabbbeffghhoopppppppyryyryyyyyyyyAAz", "pppppommgggfeeeebbbbaba999999777773433777779fggghhgffeebaababbaa9aabbba977211112221110000000011111111111100000000112223333333331111001011111222222337779aaaaa99aaaabbeffgghiiooooooppppppppppppy", "pppoooommmmooomihhfbbbbebbbabaaaabbefijjkkklkjiiihhhhihhhiijjjjkjkllklllkl3a777733321122222232212221233477774332111112232322211111122322222323333333333377777aabbbehhfeegfffgioooooooppppppyyyyy", "yyyyyyyyyyrryvpvpyypyyyyvvwwvvwowwwoookkiiiihhiighgfggfhhiiiijkkjjiig9773727212111111100000000000000000000000001111000000101139juuuuuuuuuuuuuuuullkkgaaa9aaaa9aa99bbbbbgghhhhhhooooooppppyyyyzAA", "zzzzzyyyyyyryyyrppppppoooooimoooooiiihggghgfggffffggffffebbbb999774321110000000000000000000001111111000001112122222379777aakulkga979ebfghiggiiihggijljiiffefgffebeebabbfffgighhhhoooooopppvpppyy", "zzzAzzzyyyyyyppppppooooiiiiiihghhggggggfffffgeeeeffffffeffeeaa9999bbeebbbefeb9a999997777777777733779agjj77uuuuuuuluulkhgkkkjjjiiiiifbabgghhghgfbbbffffgjjkkooooooooovoooooiiikkoovvvvvyyyyyyyyyy", "yyyrppppppppooooooihggghhighhfffebbbbbabaabbbabbaaaa999999777779977777777777777732222221111111111000001111112222212122223432223334799afgiikkkkkluuullluuuwwvvvvyyyyyyyyyyyyyyyyyyyyyyyyAAAAzzDDB", "vpppoooooihhhihghghjkkiihhhhhhhgffffeefeebaa999777777433332222222333334433233333334774311111000000000000111033323337779aafbaa99977977gfggigggggghgfggggfffeiiijjoooovpvvyyyyyyyAAAAAAAAAzzzzzDDD", "AyyyyyyyAAAAAyyyAyyyyyvvovvoollooljjkllkjiiffffbeab97777779773743222222211111100000100000011112221237779ae99ae99bbheeklkjkuuuuuuuuuukhffbfaaa9a999779aabbbbefffghhghiiijovvvvvvvvyyyyyyyyAAAAABz", "zzzAAAAAyyyyyyyyyyvyrpjiihhihghhiihghhgbehgeeefgebb99979b77797777777977773744734732111212221132122223221111111117799ab9aeeb7ab9b9bbaehjkjjijillkihgfffaaabbbeghhhhijjjkkkooovvvvvvvvvvvvvvyAAAzz", "AAyyyyyvvvvvvvvvvpvvooooojjiihhhgfebbbaaaaaaabbaaffbfbaa997afa79klliugbea997743477777999977777777777779977a79aaaeefeeeeeefb9bfbfaea977799abebbeeefikkjjjighhfgghghiiikkkkllkkkjkoooowvvvyyAABBDD", "AAyyyyyyypvvvvvvvoookokjjjjjjkihhhhiiiiiiikkklkjuuukijjjlljbabb9aafgfhikjkljhggebeeeeba99797733323377999abefeeffebfgghgggggjijkkkkluuuuuljifefbeebaefbaegihijjjjkkkkjijkkklklooooovvyyyyAAyAAAAB", "Ayyyyyyvvvvvvvvvvoooookkkjjjiiiiiiihhgffefgefgffeeb999b9743773777777737777799aaaaaaa97977777333222237777799aaabebbbeeefgghiihiiiiihgegea9abggihhifhiliiluuowwwvvvvvvvvvvvyvvyyyyyyyyyAAAAAAAAzBB", "yyvvpvvvvvvvvoookkjkkkkjiiiiiijiiijiiijjjijiigffeeeegefebgbggfkuuulllkjgfeffeeffggfhieeeea73321111233777799999abbebbbbefefgghhhhigefbaaabbbebffhhhhgfhhikkoovvvvvvvvvvvvvvyyyyyyyyyyAAAAAzzABBBB", "yyyyyyyvvvvvvvvvvvvvvwoouolllllkkkkjjiiiigffeebefffiihhgghebbfea97bgju7u77uluke77331001100000000000000112247777999aeeffggghhhihiiikkllluuuluuuuuuuuuuuullouooooovvvvvvvvvvvvvyyyyyyyyAAAAAzABBBB", "Ayyyyyyyyyyyvvvvvvvvwvvoowwvvwowolulkkjkkjihggfebaa9777443332222111100000000000111332112111000000000011110001223437bfgfggihhiiiiijjijjjjjjjjkkkkkkkklllllloooouoovvvvvvvvvvyyyyyyyyyyyAAAABBBBBB", "yyyyyyyyyyyyyyvvvvvvvvvvwwwooouuullkkjjjjkkjjjigeba7779a977473221111111121111011111222122332111002237abfhffefigeggfefeeffgghhiiiijjjjjjjkkkkkkkklllllllllooooowwvvvvvvvvvvyyyyyyyyyyAAAAAABBBBBB", "yyyyyyyyvvvvvvvwwwwululllklkkjjjihhggggffbbaa99977999fkllllluuuulluuuuuulljjike9973211100000000000001113779a99999aa9aaabbbgiijjjjkkkkkkkkkllllllllllllluooowwwwvvvvvvvvvvvyyyyyyyyyAAAAAAABBBBBB", "vywuwvvxvvvvvvvvvvwwwlllllulllklllkkkkkjjjjjjiiijjluuuuuulllllllulllklkkklllkkklklkkjijia2111111122377979999ababbfeebfgggghiiijjjjjkkklkllllllllllllluuuuowwwwwvvvvvvvvvvvyyyyyyyyyAAAABBBBBBBDG", "TUJGyvwuuwwwxwwwwwwwlkkkkkjkllllllllljlluuuuuuuuuuuuuululkklkkkjjjjjjiiiiiiihhgfffeeebabbba7732212233777799aabbeeffgiiiihjiiijjjjjkkkklklllllllluuuuuwuuwwwwwwvvvvvvvvvvxxyyyyyyyAAAAABBBBBBBGGG", "ZZZZZZUJGAywulllllkjuGJGHGyuihiluuuuuuuuuuwuuuuuullllllllllllkkkkkkkjjjiiiihhhgffffebb999774321111123777799abbeeffggghhhiijijjjjjkkkkklllllllllluuuuuuuwwwwwwwwvvvvvxvxxyyyyyyAyAAAAABBBBBBBBGGG", "VVUUVXZZZZZZTTTVUTHHXZVVVXXTJBwlluuwwwwuuuuuuuuuuullllllllllllllllkkkjkjijiihhggffebbaa97773211000123477799aaabebbefghhhijjjjkjjkkklllllluuuuuuuuuuuuuwwwwwwwwwvvxxxxyxyyyyyyAAAAAAAABBBBBBBBGGG", "VUUUUUTUUUUVWWWVVVXWTSSJJJSSTVUGyllkkkluuuuuuuuuuullllllllllllllllkkkkkkjkkjiiiiiffffeba97721000000124799aeefghhiiijkkjjjjjjkkkkllllllulluuuuuuuuuuuuuwwwwwwwwwwxxxxxxxxyyyyyyAAAAABBBBBBBBBBGGG", "VVUUUUTTTTTTTTTTSSSSSSSSSJJJJJSTUTTGyBujjjjjklulllllllllllllllllkkkkkjjjjjjigggfebb9997773211001101247aeefgghiiijjkjjkkkkkkkkkkklkllllllluuuuuuuuuuuuuwwwwwwwwwwxxxxxxxxyyyyyyyAAAAABBBBBBBBBGGG", "VWVUUUUUUTTTTTTTTSSSSSSSSSSJSJJJJJSTTUSGAyxuijiklllllllllllllllkkkkkjjjjjjjiiighhghggfeba9773211112379abfgghiiijjjjjjjkkkkkkklllluuuuuuluuuuuuuuuuuuuuwwwwwwwwwxxxxxxxxyyyyyyyyAAAAABBBBBBBBBBBG", "VVVUUUUUUUUUTTTTTTTSSSSSSSSSSJJJJJJJJJJSTUTSJGuggghjlkkllllllllkklllkkkkkjjjjkiiihhgfeba9773322223379beghhiiiijjjjjjjjkkkkklllllllluuuuuuuuuuuuuuuuuuuwwwwwwwwwxxxxxxxxxyyyyyyAAAAAABBBBBBBBBBBG", "WWVUUUUUUUUUUTUTTTTTTTSSSSSSSSSSJJJJJJJJHHHJSSSByywfegffgikkkkkkkkkkkkkjjjjjjjjiiiihghgeba97777777779abfgfihiiijjjjjjjkjjkkkkkllllllluuuuuuuuuuuuuuuuuuuwwwwwwwxxxxxxxxxxyyyyyyyAAAAABBBBBBBBBBB", "WWWVVVVVUUUUUTTTTTTTTTTSSSSSSSSSJJJJJJJJJJHHHHJJSSSByxxywiefjjkkkjjjkjjjjjjjjjjiiiihihhggea773211237779abfgghhiiiijjjjjjjkkkkkkkkkllllllluuuuuuuuuuuuuuuuwwwwwwwwxxxxxxxxyyyyyyyyAAAABBBBBBBBBBG", "XXWWVVVVVUUUUTTTTTTTTTTTTSSSSSSSSSJJJJJJJJJJHHHHHHHJJSSSJJBufikkkjjjjjjjijjjjiiihhhihghihb77200000037799abefggghhhiiiiijijjjjjjkkkkkkklllllluuuuuuuuuuuuuuwwwwwwwwxxxxxxxxxyyyyyyAAAABBBBBBBBBBB", "XXWWWVVVVUUUUUUUTTTTTTTTTSSSSSSSSJSSJJJJJJJJHHHHHGGGGGGGGHJJxeijjjjjjjjjiiiiiiiiiiijjllj9772000000007779aabefffgghhhhhiiiiijjjjjjjkkkkkllkllllluuuuuuuuuuuuwwwwwwwwxxxxxxxxyyyyyyyyAAABBBBBBBBBB", "XXXWWWWVVVVVUUUUUUTTTTTTTTTSSSSSSSSSSJJJJJJJJJHHHHHHGGGGGGGHJlfjjjjjjjjjiihiihggfgggg9100020000000002999abbeeeeefgggghgghhiijjjjjjjjjkjkkklllluuuuuuuuuuuuuuuuuwwwwwwwxxxxxxxxxyyxyAAAABBBBBBBBB", "XXXXWWWWWVVVUUUUUUUUTTTTTTTSSSSSSSSSSSJJJJJJJJJHHHHHGGGGGGGGHBabbbbbbaaaaa9997777732100000000000000001123347777779999aaaabbbeeeffffgfghgfiiiijjjkkkkkkklluululluuuuuuuuuuuuuuuuuuwwwwwxxxxxxxxyy", "ZZXXWWWWWWWWVVUUUUUUUUTTTTTTSTSSSSSSSSSJJJJJJJJHHHHHHHHHHHGGGHukuuuowlluuuuuulklgifaa9110100000000000379bijuuuuuuuuwwwwwwxuwwwwvyyvxxyBAyyxByAAByABDDBGDyyGHDHDGBGGGGGBGGJJHHGHGHOJHGGJGGGGHHHHJ", "XXWWWWWVVVVVUUUUUUUTPPTPPPTPPPPMMMOOMOMMOMMMLMOIMOMOOIOOIOOOMMTTUTTTTSSSSSJJJGGGGBBxxxxxxxuj97777779juuxxxxBBBGGHJJJSSTTTUUUVVVWYWWRWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZZZYZYYZZZZZZZZZZ", "VVWWVRRRQRRQPNQPQQNNPPPNNNNNLNPPMMMMLMLLMMMMMMLKLIMMOMMIIIIIIIIFIIIIFIHHHHHHGDDBBBBBxxuuulkheaa999abhkluuuxxAABBBDGGHHGGHHIIIIIIIIIIOOMMMMMMOMPPMNPTPNPPPPPPUQPQQQQQQQRQQQQRRRWYZXXWXZYYYYYYXZYZ", "WWWVRVRQQQQQQQQQQQQQPPPPPNNMMPPMMMLLMMMMKMOMMOMMMMIIFIIFIFEFIIIFFFFEFDDDDCDDCDzAzyyyxxuuuljheaaaaaabikuuuwxxyABBzDDDDDDDDFFFFFFIFIIFEIIIIMOMMMMMLMLMMMMMMMMPNQQPPPPPPNQQNQQQQRRQRRRVVWWRWWWWWWWX", "WWWVVVVQQRQQQQQQQPPPNLPPNNNKNNLLNMMMMKLPMMLKKKKMLMFFEMMFFFIFIIFFFIIFFFFHDDDCDGDzAAyyxxwuuulkiggfffhikluuuwvxyAAzzDDDDDDFFFIIFFEFIIIIIIKIFKMKKKKMKLMLKKLKLLNNNLPPPNNNNPRRQQQNQQRRRRRRRRWRRWWWWRWW", "WWYWVVVVVWVQQQRQUQQPNNQRQNPPPPNMMPPNMPPPMLKLLMOTOTPTMOPMOSOIIIIIJFIFFHHFGJGDGDGGGBBAyxxwuuuulkjjkjkluuuuxxyAAAAzGGGDDGHHJJJIIIJIOIFIIMIMMMMMMOPTPPPNPLMLNPNPNNQPPQNQPURQQPPQRRRRRRRRRRRRRWWWWXXW", "WWWWWWVVWRQQVRWQQQRQQQRQQPPQPPPLLNNLMMPMLMPPLLMMLMMOMMMIIOFIOSSIIFFIFHFHFDGDDDGGBAAAyxxxuuuuuulllluuuuuuxxyABAzDGGGGDDFHHFFFFJIMIIIIIMMMMOOOTMMMPPPPUPNUQPPMPUPNNNNNNPQQQQQRRRRRWRRRRYYWWWZXWWXW", "XWXXWWVQRQQQRQQQQRQPPURRQPUPNNUPNLLPNLKLLLMMLKKKKKKKLKEFIFIOIIFFIIIIIFFFDDGDDDDDzzzAyyxxxuuuuuuuuuuuuuwwvyyAADzDDDDDDGHFEFIIFIFEFIIEEIEKKMMMMMMMKKLMLMNQNNPNKMNNRNNKLNNNQQQNQQRPQRRQQRRRRWWWRWXX", "RQQVQPRQNQQNQNNQRQPQQPPNLNNLLLLNPLLKLKKKKLLLLLKMMEKMKEFMMIJJIIIFFIFEFFFIHHHHGDDDzzAzAyyvxxwwuuuuuuuuuwxxyyyAzzzzsCDtCDttFFIFFEFEIIIFEIKEEKFEEKKKKEEKKKKLLNNLLPNNNNNLLLLNQNPNNQQQWZWWRRWRRRRRWWXZ", "WRWWRRRQPQQQQQQQQQNNQNKLLKLNNLKLLLKKLKPLLKEKMKKKEKEKKLMIKMIFFIFFEtEEFFFECGDDDtsssszAzAByyxxxwwxxxwwwxxyyyyAzzDssDDDDHHHHJJSIFOSITSMOOOPTUTTTUUMKPVUUUPPQUPPLNNVVVWVVRVZZWXZVWZZZZZZZZZZZYZZZZXXZ", "ZZZZZZXVWVQXZZRQNNQNLLKLKKKPVRNLLNPNLMLPVPPNKMFEELKFKKMKMTMIFEEIFEFtFEFCFDttDDDGCssszAAAAyyyvxxxxvxBBBBAAABDzDDDDDGGHJJJFFIIIIIOIIPTMKMMPUUVULNNLVVQNPPNKLNQVQQNQQQVRQQZWWVXYYYXRWXWWXXXXXYZZZZZ", "RRQQRQRNLNNNNQNNLNNNNQVPPWQQVQNPNLNLLKKKKKPPLPMFEKEEIEEKFFIIFtEFFEEFIIFIJFDDDGDDCzszzzAByyyyyyyxAyBByyyBABAzGDCCDHGDFJIJIFFIFEIMIILIKMMLLLKKKLNPLKKKKKLPLLQVXRQQQNQQNQQRQNRRRRRRWZRRRRWXZXYZZYXX", "WWWWWRRQPQWQRXRRVVNNNRRYRPNNKKKEKEKPKKPKKLLLKKMMMTMMLKEEEEFFIOIIIIIEEEttttFDDCDCCDCDzzzzAyyryyyryyyyrryAzBzzDGGHDCHHFFIEISIISSMKOIOOIPVTMMPTPNPTUUVWPPPRWUPVQNNQQQQNNQQNQQRRRXZWRYZYWXXXZZYYZYZZ", "WXZRQRWWVQNLLQQQQQNNNKLWRNNNLQUNNKQQPVWWVVQNMPTMPVUTOOOMOMLKMOOIOIJOIIFFFFHDHHHHHGCCDDsszzBAAABByyAAABBGGDGGGHGHGDHJHHFIJSIISTTTUUTVUUVUVUVWVMPVUQQWUWZWXZZVVVNNVLLNLQQQQQQRRRRWRRRWZRRWRRWWXXXR", "WRVWWRQQVQQNLLPPNQNNQLNLLKLUNNQWRVWNNPPNQNVTUTVUPPTMKKMMMMSOMMMSSTSSJIJSJJSJJJJHHHJGGGGGDGGBAzABBBBBGGzDGGDGGGHHGHFIJJJJEFSSOMTTTTTVUTPLPLLNMPWWVVWVWVRWPPNLNQLKKKQVQQRXXQQRQLRQNQQRRQQRRQNRXRRX", "WWXZXRRQPNQVRRRRQQQQVRQLPQPUNLXVNNUNKLKKKEKEEKKEEKMMTMMMLKEEEFEEFOMItFFEFFEEECttCHCGHGDGDzBDGGzszBGGDszDGDDsCGCHHHEtFFEtEFFFFEFEFEFEEEEEKKKMPLPNNNKEKKEKNNNKKVQNNQUURQNNKNNNLPRRNNRRRRRRRRRRXXXX", "XZZWNNVQNQVQQNNQQQQQNVXWUPNNQKNNKKKKLQKKLPKELPOMEEtEKFEKOEKOPOOIOOISJIIEtFFtFCtsDJDGGCsCszzDDDGBzGGDDszGDDsCDCtCFFtEEFtFFOIFIIKTTMOTMTUUUVUUPPQPVUNPUVKKPUPNQVQQZQNRZZYXRRYRZZXZZWXXXRWYYZYZXXWZ", "WWWZWRPRQQNQVQNQQQNNLLNKNLKNQNLNXVNPUVQWZZUUWUUVQTPPMOUVUTUVTMKFOtEFFIFEFIIIIFEJJHGCCtsCCDzCDDDDssssDCDDDGCDHDDHtEIIFIFHIISSSTMMMKOTTMTPPPMNPUXZZWWZZXWVNNQNQWZXZZYRRYZYYZZYYZZZYYZZZZZZZZZZZZZZ", "QRRWYRRZXQQPVNLNLKKNNRNKKKKLLLNNNUPLLKLNNKKMLKKLLPMLMPTPLKFKEEMFMEFFISFSSSSSJSSJJJJGGHJHDGHHHHDGGGCsDGCCDstCHFFFFHIFFEISOFIIEEFEEEEtEKttEKLKKKKLLKKKKNVNLNQQNQRQQRRRNNRRRRRRRWWWYZRYZWRRXXXXXXYX", "WXRQQQRRRQRQLPQNLQNLNQNNQNKKNNNLPKNKLUKKLKLKKKKMKPMMMKEFKKKMTOIOSOIOIIIFIIFFFJFIJFHHHJJJJGHJHJHGDHJHCCGDDHJHHJJHHFJFFFFSIEIIFFIEEEEtEMEFKELPLLEEELLLKKLKKKNNNQQNNVXVVQNRXNQRQNNKRRRRQNNRRRRWXYZZ", "RXRQRWRWRRVRRRWVUWZWRQQQRVPPKKLKKKKLKLKKKLKKLUMNNUPUTTUTTTTTUUTMMIMIIIFEEEEFFFFFFtEHHDCDttHDCDtCGHJJDDDDtDFHHFtEHEEFtFEEttISMMTTMKMMKOEUTMUUPPVZVUPLNLKNUUVVRNPNQWQQVXWNRRRQRVZZXRRRRWXZZWWYZZZZ", "XWQXZZZWWWRZZZZZZZVNNPPNLQRURWQKNNQVPQUPNMKKKMLKNUUUPPPMLPLKEEEKKEEEIMIEtttttEFHttttttttDttDDDDDHHJJHHHDFDtCEtFFIEEEIFFFEEEEMIFKMVTMMMMPMTLKPPLLPVLLMLKPNNLNQNLNNKKNQNNNRQVQNRWQRRRRRRRRRWXYWXZZ", "ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXRVVWXVQPKKEKKEEEtttttEMEEKEEFSUTTTSJIFFSSJSSJHDCFHHDtsttttsttstGDCssttFFttttttFIEFEEtttttEEttttEtEEtEELEtEKLLKKKKNNKEEKKNNNKKLEKKLQQWQNQQRRNNLRWRRXXXRQXX", "ZZZZZZZZZZZZZZZZZZZZZZZZZZZZXWWWZZZXZZZZZZZZZZZZVUUTOLLEFOMMUVMKMSOFIIOSUTTUTJSSJJJTSSSJFHJFCttDttHDCCCCttttttttttttEIOJOMIFEEEEEtEKOOTMMKMFtEKKtELEKZNKNUQNKLLLUWNKQQQQPNLNLKKNXWXRQRRRXZZZZXXX", "ZZZZZZZZZZZZZZZZZZZXXXXZZZZZWZZZXZZXXXXWWWXZZZZZZZZWPUVZUXZWWWUTTWSMMMSOMTTSIOOSSSSSJJIIIFEEHHJIHFtDCEFDtFIFtttEEEEFEtIOTOOKMMTUTKSUVLKUKKKLKKUUEEKKNVXZWVUPLLLKNQNZZWZZYYYRNNNNRVZZZWWXXZZZZZZX", "ZZZZZZZZZZZZZZZZZZZZZZZZZZZWVZYWWWRRQRQNKNPQQPVQLMNNPPUQQLKKKFFTVUTTUUVMMKFFIIFEEEFFFEIIIHDFJFFttFFDtEECJSSSJIOSOIOMFFOOOMOLMTVWWUUVQLLPMEKPMNQRZZXVKKLQQQLKKKKLLKKNKKLNRQNNKKNNNQRXYWXYXXRRWXXZ", "ZZZZZZZZZYYYYYYYYYYRYWRRRRQRRQQNNNNRRKLKLKEEtELKEEEEMEtttttttttttttttttttttEEFEtttttttttttttFHFHHJJJJSTTTTTTTTTSTTTTTUTTTTTPTUUUVUWZXZXXWUUVWZZZZZXRWWQKPNVQKNVPLNKKKKKKKKKKNQWXVVQNNWZYXZZXRRQW", "ZZZXVWWRQNQRNNKKKLKKKKKKKLKKKKLKEttIKEFEEtttttEEttttEEEUMKKIMEFEtEEtttqstEFFJIFIIEEtEIIIJJSSSJJSSSSSSSSSSSSJOOSSSIIIIMOOMPMMMLKFKKKPPPPVZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZYRQNRZZXWWRRWQRWRRXXYZZZXY", "VRNNRRNPPQRQNNLEKKKLPKKIELKttFFtKPUTMPPQNMQNMUVNMFEtIEttEtKPKNLEEKMPZYZZZTLEEEKOTOMIOOTOOOIIEFFFFISSOIFEttFFEtEEEEIOIIFEEFKKMMMPPLLNPUUWZZZXWRRRQVRPPNNNNQNNRRNNQXRQQRRRVWNWRVZZYRRZZYXWYXXYZZXX", "WRRRYXRQPQKNLKNNQULNNNLEEEKNQNPKTMMEEEtttsttttttsttttttqdddstEEttttttEEEttsstttdtttttttttttttEttttttstttIOOISTUVPPKFEEtEEEEMEEKMVXWUPLKLLKKKKKKEEKKEEKEENQKKKKKKKQVRRWLKKKLKKNRQZZZZZZYZZZZZZZZZ", "KMTUUTMKEFFFEELMIMKEFEtEEtqqqdqtttttKLKLLLPMLLLPTMEtttttq666666dqd66666666666666ddqddd6ddd6dddddddddddqqqqssqstqddddqtttttqttttttttttttttttttttttttEEEEEEKKKKKLNNPNNNQNVWZZZZZWPQRQXZRRRRNRRRYRW", "PUTSJFOTKEEFIFEIIFEIEttttEKOTVQMKKKKKKEEEMOUPPNRWPKttqddqsqqsdd6ddqqssdddqd66dqqqssqdd6666666666666666ddddddddsCssCsqsqtFJJISMFCIUVMIEFOOMKFTTTTUUPUXQMKLVRPKKKKKKEtttKLNRVWVPMKLKKKLLMNQNNNPVQR", "UUOKFEFLVTMNZYZYQUVULKLLMLLKKNNLPPMVWXVXVUVXZVQQNPQQPLLNEKEEVWQLLMTVTOIssttqqqqqsq6dqsDIFIOOJIIOIttIIIOTVXZZXXZWVZUMUZWXZZZZZZZZWVVUUZZZZZZVQQPWWZZZZZZZZZZQPQQNMKMKLEKEEEEttttEEKKLKLKLPNLLNNQW", "UWVYZTPQURQQWZYYVKKMLNQNKLNRPRZZZYRZWWZZWWRQWWWUVVVPUWVWRRKKPPPWLKKEtqqdsFIFOMPVVMMVVXZZZXUUTTUTTTTOTTTTUTTTTOTOMOMUVUVVVUWVUUPLLMKPVWVPUVUWVRUVRWWWXZZZWWWVRZZZZZZZZZZZZZZYZZZWVUNQPPRVVRPWVNNL", "VZZZZZZZZRRYRRWZZRQRVZZYWXWRQRNKEEEEtttttEEEKLKEIKKLKNTMMOTUOKMTOTUTTTWXXWWXZPPTTIOSMEFFEFFIOTSFIFIFEEtEIEEIFMTTTTUUTVVUPPMPPQPPUQQUUVVWZWWVUWWVWWXXXXXZWVXZZZZZZZZZZZYYZYRRZZZZZZZZZZZZZZZZXZZX", "YZZZZYWWRRRRWRNKNNQRQQNLFEFEtEEEEKVPPQVPPKNKEKMtttEEEFFMFFMPTMMMMPMKMPPMKEtEPFEKOIIOSEEttHFtttttEEtEIJEFtFMOOOOSOMMMTOTMKUOLLPUZWVWUVVVWVQUQVQRWWXZZZXVWWWXXWWWXXRQRYXXXXYWRQQXXZZZZZZZZZZZZZZZZ"],
  level: ["556655555555555655555565655555555555555654455555555555555555555566666665565556666655555555555555555555465555555555565555555555555554545555655555555555555555555555555555555000000000000000005055", "565555555555555555555556555555555555555565555665654555555555555555566666555655555556555555555555555655565555555555566555555555555555555554555555555555555555555555555555555500000000000000055055", "555555555555555555555555555555555555556655445555555555555555555566666666665555555566655555645666664555555555555555555555555555555555555555555555555555555555555555555555555555000000005555555055", "555555555555555555555555554555556555655555555555555555555555555666666555555556555555555555455444456575555554555555555556665555555555555555555555555555555555555555555555555555505555555555555555", "555665555555555555555555555455555555555555455555555555555555555666655555555555555556565544555545555555555555555565555555565565555555555555554455555555555555555555555555555555555555555556565555", "555566555555555555555555555555555555555555555555555555555555556665655555566555555555655555555755555555555555555565555655566556555555555554555555555555555555555555555555555555555556555555655555", "555565555555556555555555555555565555555555555555555555555555556666555555565555555555645555555555555555555555565555555555555555555555555555555555555555455555555555555555555555555555655555555555", "555555555555555555655555555555555555555555555555555555555556656666555555555555555566645555555555555555555554555555555556555555555555555555555445554555555555555555555555555556555555555555555555", "555555555655555555564555455555555555555555555555555555555555555566665555565555555654555555555555555555555555555555555555555555555555555555555555555455555555555555555555555555555555555555555555", "555665555555555555555555556555555555555555555555455555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555556555555555555555555555555655555555555555555555", "555555655555555555555555555555555555555555555555554555555555555555555556655555555555555555566555555555555555555555555555555555555555555455555555555555455555555555555555555555555555555555565555", "555555555555555555555555555565555555555555555555555555555455555555555555555555555555555555555555655555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555545455555555555555555555555", "555555555555555555555555555555555555555455555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554555556555555555555555555555554555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554655555555555555555555554555555555555555555555555", "555555555555555555555555555555555555555555555556555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555454555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555656644455555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554555565555555555555555555555555566555555555555555555", "555555555555555555555555555555555555555555545445555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554555555555556555555555555555555555565555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554555555555555555555555555556655555555555555555", "555555555555555565666555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555544555555555555555555555555555555555555555555556556555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555556655555555555555555", "555555555555555555556555555555555645555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555556555555555555555555555555555", "005555555555665555545555555566555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "050055565555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "005555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555556555665555555555555555555555555555555555555555655555555555555555555665", "000055555555655555555555555555655545555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555545555555555555555555555555555555555555555555665", "005555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555455455555555555555555555555555555555665", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555545555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555455555455554545555455555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554555555555555555555555555555555", "555555555555565555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555655555555555555555554545555555", "555555555555555555555555555555555555555555555555555555555555555555565655566656555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555545555555", "555555555555555555555665555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555544555555", "555555555555555555555555555555555555555555555555555555555555564555565555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555655555555555555555555555555555555555555556555555555555554555555666555555555555555555555566555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555545655555555565555555555555555555555555556665554555555555555556555555555555555555555555555555555555555555555555555555555555555555555555554555", "555555555555555555555555555555555555555555555555555555565555555555555555555555555555555555556555556555455555555555556555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555455555555555555566565555555555555554555565555555565554555555555555555655555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555556555555566655555555555555555555555555555556655555555555565555545555544554555555555555556655555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555655555555555555555555555555555555555555555555555555555555555555555555555555555655555555545555555665555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555655556655555555555555555555555555555555555555555555655555555666666655665555555556555555555555555665565666555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555557556555555555555555555555555555555555545555555555554555555555555555555555555556555555555555555555555555555555555555555", "555555555555554555555555555555555555555555555555555555555555555555555555565654555555565555555555555555555555555555655555565655555444444445555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555556555555555555555555555666666655555565555555555556555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555545555555555555555555555555555555555555555555555555555555555555555555555555555555665565555557744555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555556555555565555555555565566655555665554555554555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555565555555555555555555555555555555555555565555555555556565555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555656555555555555556555556555555555555555565555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554", "555555555555555555555555555555555555555555555555555555555555555565555555556555555555555455555555555555555556655455555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555565555565555555555666655555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555556655556656555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555455", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555574775555556555556655555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555655555555555565555555555565555545556555555555555556555655555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555565555555555655555555565555555555555665555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555556555555555555565555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555655555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "005545555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555455555555555555555555555555555555555555555555555555555555555555555555554555555555555555555555555", "000000055555555555555554555555555555555555555555555555555555555555555555555555555555555555555555554556555555555555555555555555555555555555555555555555555555555555555455555555555555555555555555", "000000000000000005550000000055555555555555555555555555555555555555555555555555555555555555655565555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "000000000000000000000555555550055555555555555555555555555555555555555555555555555555555555655555555555555555555555555555555555555555555555555555555555555555555555555555555554555555555555555555", "000000000055555555555555555555550555555555555555555555555555555555555555555555555555555555555556656555555555555555555555555555555555555555555555555555555555555555555555555545455555555555555555", "000000000000055555555555555555555555005555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555455555555555555555", "000000000000005555555555555555555555555550055555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "000000000000000555555555555555555555555555555555455555555555555555555555555555555555555555555665555555555555555555555555555555555555555555555555555555555555555555555555555554445555555555555555", "000000000000000055555555555555555555555555555555555454555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555444555555555555555", "000000000000000000055555555555555555555555555555555555555545555555555555555555555555555555555566665555555555555555555555555555555555555555555555555555555555555555555555555555554555555555555555", "000000000000000000055555555555555555555555555555555555555555555555555555555555555555555555556666666565555555555555555555555555555555555555555555555555555555555555555555555555554445555555555555", "000000000000000000000555555555555555555555555555555555555555555555555555555555555555555555556666666655555555555555555555555555555555555555555555555555555555555555555555555555554545555555555555", "000000000000000000000005555555555555555555555555555554455555545555555555555555555655555555566666666666555555555555555555555555555555555555555555555555555555555555555555555555554555555555555544", "000000000000000000000000555555555555555555555555555555555555555555555554455555555555557775556666666655555555555455455555555555555555445555555555555555555455555555555555555555555565555555555555", "000000000000555000555555555555555555555555555555555555555555555005555555555554455444444445455555555554444445445455555555000000000000000000000000000000000000000000000000000000000000000000000000", "000005555555555555555555555555555555555555555555555555555555555555555555555555555555554455555555555555554444555555555555555555555555555555555555555555555555555555555555555550000000000000000000", "000000555555555555555555555555555555555555555555555555555555555555555555555555455554554555555555555555554555555555555555555555555555555555555555555555555555555555555555555555550050000500000000", "000000055555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555554555555555555555555555555555555555555555555555555555555555555555555555055550000500000000", "000000000005555505555555555555555555555555555555555555555555555555555555555555555555555544555555555555545555555455555555555555555555555555555555555555555555555555555055555555500000500000000000", "000000000555050555555555555555555555555555555555555555555555555555555555555555555555555545455555555555445445555555555555555555555555555555555555555505555555505555555555555555550550000000000000", "000000055555555555555055555555055555555555555555555555555555555555555555555555555545555555545555555545555555555555555555555555555555555555555555555555555555555555555555555555555555555000000000", "555055555555555555505555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555545545544555555555555555555555555555555555555555555555555555555550000000050000000", "050000555555555555555555555555555565555555555555555555555555555555555555555555444455555554455555555555555555554455555555555555555555555500550555500005550555550000000000000000000000000000000000", "000000000000000555555555555500555555555505555555555555555555555555545555555555555555555555555545555555555555455555555555555555555555555550000555500555555555055555500550000000000000000000000000", "555555555555555555555505505505555555555555555555556655555555555555555555555555555555555555555445555555555554555555555555555555555555555555555555555555555550055555555550555550050005500000000000", "000000055505505500555000555555665555555555555555555555555555555555555544455555555555555555555555555554555555555555555555555555555555550555505555000055550550555555555555550550000000000000000000", "000050000555555555555550555555055555500000555555500555555555555555555555555555555555555555555555555555555554555555555555555555550000000000000550055050000000005505555555555555005050000000000005", "000000550555555555555555555055500005555555050505555555555555555555555555555555555555555555555455555555455555555555555555555555500500055555555500000000005555555555505550055055055555555555500000", "000000555500555555550555555055005555555555655555555555555555555555554555555555455655545455555555555555555554555555545554555555555555545555555555555555655555505555000555555555005550555505500000", "000055055005555555555000555555555655555555555555555555555555555555555555455455555555555545555555555555455545555555455545555555550555550050005555005550555555505505550000500500000000000000000000", "000005555555055555555555556555550055005000050000055555000000555555555555555555555555555555555555555555555555555645555555555555555555555555555000000000005505500000000000000000000000000000000000", "505000500555055555555055555555555055555555555555555555555555555555555555555555555555555555555555555555555545555555555555555555555565555555555555555555055555555550055555555500000000005000000000", "005555505555555555555555555555555555555555555555555555555555055555555555555555555555555555555555555555555555555555555555555555555555555555555555655555555555555550000550055555555055555555000000", "005500005005500000005555005555555555555555555555505505055550005555555555555555555455555545555555555555554555555555554555555555055555555055505500055555550000055550550005555550000555500000000000", "000000000000000000055555555050555550555555555555500055555555555555555555554565555555555554455555555555555545555555555555555555555055555555555555505555555555555555555555500550055555550550000000", "000000000000000000000000000000000000000500000555555566655555555555555050555555555555555555555565554565555555555554466555555555555556656555555555555555555555555555555556555055555555550550005500", "000000000000000000000000000000000000000000000000000555555555005555555555000055555555555555555545545555555555554555545555555555555555655555555555555550555555555550555555555555650005555500000000", "000000000000000000000000000000000000000000000000000050000000000000555555555555555555555555555555554555554555555555555555555555500550055055555500556550000055555555500000000555555000000000000000", "000000000000000000000000000000000000505555505505555555005555555500550005555555555555555555555554455545555555555555555555555550000000555055555500000055555555655555555555555555555500000000000000", "000000000000000000000050555005555550055555565655665555665566666666565555555555555465665665545555555555505555555550055005555550000000000000000000000500555505550555556565555555500055500000000550", "000000005555555555555555555565555556565555656555566465505555555555555656555555555555555555555555555555555555555555555555555555555555555000000000000000000000000000000000555000005005505000000000", "055505555555555555555555555555555505555555555505556555545555555565550000005555555555555555555555555555554455555555555555555555555555500000000000500555555555505550555005005050000500000000000000", "055000555555555555555555555555555555555555665566665556655646665566556555555665656665566555555555566666655555500005555555555555550000555555555555555555555555555555005055555555550000000000000000", "555505555555555555565656666555666665555555555555555666556566665555566665556656556565564556565555555545655565566655556666666666666666666666655566555665555555555555555550000000055550005555550000", "505555555565565555455665555550055555565655555550055566545565555554656546554555565555554555556555555555655546656655555655555555555055555555550550005500555055555555655555555055555555555555555050", "055555550555000000005555555655555550000000000050555555555555000555505545655555655554655555555555554555500000000000050000000000000000000000000050000000000000555555555555655555555555555555555555", "505005555555000006555505555555000000000000050000000500000555555055554555555555500550000000005500550555000000555555500000000005555555500550000000000000000000000000000000000000000055555005505555", "000000000000050000550000000050555555555546555555555555555550555055050500000005500555555555555555555555555555555055000000555555555555000000000000000000000000000000000000005500000000000000000000", "000000000055055555505555555545555505550555555555555555555555555555555555555555555555555555555545565555554555555555555555505555500000000000050500000000000000000000500000000555000000000000000000"],
};

const makeArtwork = imagePiece(meta, data, {"palms": true, "birds": 9});

return {meta,create:makeArtwork};
},
"paddy-buffalo-sunrise":()=>{
/* paddy-buffalo-sunrise: rice paddies with a farmer and water buffalo at sunrise, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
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
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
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
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, put, add, get };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };

const PAL = buildPal([
  ["#8ea4d0", "#a8b4d8", "#c8b8d0", "#e8b8b0", "#f8c8a0", "#ffd8a8", 10],
  ["#fff6dc", "#ffe8b8", 2],
  ["#b0a4c4", "#9890b4", "#8288a8", 3],
  ["#5a6880", "#6e7c92", 2],
  ["#1c2224", "#2a3436", "#3a4844", 3],
  ["#3c5a2c", "#56783a", "#78964c", "#9ab460", 6],
  ["#7894b8", "#98a8cc", "#d0b4b8", "#f0c4a0", "#ffd4a4", 8],
  ["#f2eee6", "#c8c4bc", 2],
]);

const meta = {
  slug: "paddy-buffalo-sunrise", name: "Paddy Buffalo Sunrise", category: "landscapes",
  note: "Flooded rice paddies mirror a soft sunrise as a farmer leads a water buffalo along the dikes and egrets fly low over the fields.",
  tags: ["rice", "paddy", "sunrise", "farm", "asia", "halftone", "nature", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put } = C;
  const HZ = 54, SUN = [124, 30], SUNR = 8.5;
  const kind = new Uint8Array(W * H); // 1 sky, 2 water
  const skyAt = (y) => ramp([[0, "#8ea4d0"], [0.3, "#a8b4d8"], [0.55, "#c8b8d0"], [0.75, "#e8b8b0"], [0.9, "#f8c8a0"], [1, "#ffd8a8"]], y / HZ);
  // 1. sky with the sun's warm halo
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = skyAt(y);
    c = mix(c, hex("#ffd8a8"), clamp(1 - Math.hypot(x - SUN[0], y - SUN[1]) / 22) * 0.45);
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SUNR) c = d < SUNR - 1.5 ? hex("#fff6dc") : hex("#ffe8b8");
    put(x, y, c); kind[y * W + x] = 1;
  }
  // 2. far misty hills, then a nearer darker ridge
  const h1 = (x) => 38 + 7 * fbm(x / 30, 2, 3, 4) - 6 * Math.max(0, 1 - Math.abs(x - 40) / 34);
  const h2 = (x) => 45 + 5 * fbm(x / 18, 5, 3, 8) - 4 * Math.max(0, 1 - Math.abs(x - 168) / 26);
  for (let x = 0; x < W; x++) {
    for (let y = Math.floor(h1(x)); y < HZ; y++) { put(x, y, mix(hex("#b0a4c4"), hex("#9890b4"), clamp((y - h1(x)) / 10))); kind[y * W + x] = 0; }
    for (let y = Math.floor(h2(x)); y < HZ; y++) put(x, y, mix(hex("#8288a8"), hex("#6e7c92"), clamp((y - h2(x)) / 8)));
  }
  // 3. the village tree line: bushes and palms along the horizon
  for (let x = 0; x < W; x++) { const top = HZ - 2 - 3 * fbm(x / 4, 1, 3, 12); for (let y = Math.floor(top); y < HZ + 1; y++) put(x, y, hex("#2a3436")); }
  const palm = (bx, h, lean) => {
    let x = bx, y = HZ;
    for (let k = 0; k < h; k++) { x += lean * (k / h) * 0.6; y -= 1; put(x, y, hex("#1c2224")); }
    for (let f = 0; f < 7; f++) {
      const a = -Math.PI / 2 + (f - 3) * 0.5;
      for (let r = 1; r < 7; r++) put(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 0.5 + r * r * 0.12, hex("#1c2224"));
    }
  };
  for (const [bx, h, l] of [[14, 20, 1], [22, 15, -1], [62, 18, 1.2], [92, 22, -0.6], [150, 19, 1], [158, 14, -1.2], [178, 21, 0.4]]) palm(bx, h, l);
  // 4. the paddies: terraced fields of sky-coloured water between curving dikes
  const dikes = [56, 60, 65, 71, 79, 89, 102].map((b, k) => ({ b, amp: 0.6 + k * 0.5, f: 40 + k * 9, ph: k * 1.7, th: 0.7 + k * 0.45 }));
  const dy = (d, x) => d.b + Math.sin(x / d.f + d.ph) * d.amp + Math.sin(x / (d.f * 0.37) + d.ph * 2) * d.amp * 0.3;
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    // field index: which dike is just above this pixel
    let k = -1; for (let i = 0; i < dikes.length; i++) if (y >= dy(dikes[i], x)) k = i;
    const v = (y - HZ) / (H - HZ);
    // reflection of the sky: far fields show the bright horizon, near ones the higher sky
    let c = ramp([[0, "#ffd4a4"], [0.25, "#f0c4a0"], [0.5, "#d0b4b8"], [0.8, "#98a8cc"], [1, "#7894b8"]], v * 1.1);
    if (Math.abs(x - SUN[0]) < 4 - v * 2 && noise2(x / 2, y * 1.6, 3) > 0.35 && v < 0.7) c = mix(c, hex("#fff6dc"), 0.8 - v);
    put(x, y, c); kind[y * W + x] = 2;
    // rice seedlings in rows in every other field
    if (k >= 0 && k % 2 === 1 && k < dikes.length - 1) {
      const top = dy(dikes[k], x), bot = dy(dikes[k + 1], x), u = (y - top) / (bot - top);
      const rowStep = 1 / (2 + k);
      if (u > 0.12 && (u % rowStep) < rowStep * 0.45 && (x + Math.floor(u / rowStep)) % 3 === 0) { put(x, y, k > 3 ? hex("#78964c") : hex("#56783a")); kind[y * W + x] = 0; }
    }
  }
  // the dikes on top: grass with a darker edge
  for (const d of dikes) for (let x = 0; x < W; x++) {
    const y0 = dy(d, x);
    for (let y = Math.floor(y0 - d.th); y <= y0; y++) { put(x, y, y < y0 - d.th * 0.5 ? hex("#9ab460") : hex("#56783a")); kind[y * W + x] = 0; }
    put(x, Math.floor(y0) + 1, hex("#3c5a2c"));
  }
  // a little path dike running toward us, to give depth
  for (let y = 60; y < H; y++) { const x0 = 40 - (y - 60) * 0.55, w = 0.5 + (y - 60) * 0.05; for (let x = Math.floor(x0 - w); x <= x0 + w; x++) { put(x, y, x < x0 ? hex("#78964c") : hex("#56783a")); kind[y * W + x] = 0; } }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const INK = hex("#1c2224"), INK2 = hex("#2a3436"), REF = hex("#5a6880"), EGRET = hex("#f2eee6"), EGRET2 = hex("#c8c4bc");
  const WALK = dikes[4];
  // a figure painter that can draw upright on the dike or flipped as a reflection in the field below
  const draw = (x0, y0, flip, col, t) => {
    const P = (x, y) => { const yy = flip ? y0 + (y0 - y) + 2 : y; const xi = Math.floor(x), yi = Math.floor(yy); if (yi < 0 || yi >= H || xi < 0 || xi >= W) return; if (flip && kind[yi * W + xi] !== 2) return; put(xi, yi, col); };
    const step = Math.sin(t * 3);
    // buffalo, walking right ahead of the farmer
    const bx = x0 + 16, by = y0;
    for (let x = -9; x <= 9; x++) { const hump = x < -3 ? 1 : 0; for (let y = 0; y < 6 + hump - Math.abs(x) * 0.08; y++) P(bx + x, by - 4 - y); }
    for (let x = 9; x < 14; x++) for (let y = 0; y < 4; y++) if (!(x > 12 && y > 2)) P(bx + x, by - 6 - y + Math.floor((x - 9) / 3));
    for (let k = 0; k < 4; k++) { P(bx + 10 - k, by - 11 - (k > 1 ? 1 : 0)); P(bx + 12 + k * 0.5, by - 11 - k * 0.6); }
    for (const [lx, ph] of [[-7, 0], [-4, Math.PI], [5, Math.PI], [8, 0]]) { const sw = Math.sin(t * 3 + ph) * 1.2; for (let y = 0; y < 4; y++) P(bx + lx + sw * (y / 4), by - y); }
    for (let y = 0; y < 5; y++) P(bx - 10 - y * 0.2, by - 8 + y);
    // farmer: conical hat, body, walking legs, a rope to the buffalo
    const fx = x0, fy = y0;
    for (let y = 0; y < 3; y++) for (let x = -3 + y; x <= 3 - y; x++) P(fx + x, fy - 13 - (2 - y));
    for (let y = 0; y < 7; y++) { P(fx, fy - 12 + y); P(fx + 1, fy - 12 + y); }
    P(fx + 2, fy - 9); P(fx + 3, fy - 8);
    for (let y = 0; y < 5; y++) { P(fx + step * (y / 5) * 1.5, fy - 5 + y); P(fx + 1 - step * (y / 5) * 1.5, fy - 5 + y); }
    for (let x = 4; x < 7; x++) P(fx + x, fy - 8 + (x - 4) * 0.3);
  };

  return (t) => {
    out.set(base);
    // farmer and buffalo walk slowly along the fourth dike, with their reflection below
    const span = W + 80, x = ((t * 2.4 + 60) % span) - 40, y = Math.round(dy(WALK, x)) - 1;
    draw(x, y, true, REF, t);
    draw(x, y, false, INK, t);
    // egrets: a small line of white birds flying slowly, wings beating
    for (let i = 0; i < 4; i++) {
      const ex = W + 20 - ((t * 5 + i * 9) % (W + 60)), ey = 40 + i * 2 + Math.sin(t * 0.6 + i) * 1.5, up = Math.sin(t * 4 + i * 1.3);
      const xi = Math.round(ex), yi = Math.round(ey), wy = up > 0 ? -2 : 1;
      put(xi, yi, EGRET); put(xi + 1, yi, EGRET); put(xi - 1, yi, EGRET); put(xi - 2, yi - 1, EGRET2);
      for (let w = 1; w < 4; w++) { put(xi - w + 1, yi + Math.round(wy * w / 3) - (w > 1 ? 0 : 0), EGRET); put(xi + w - 1, yi + Math.round(wy * w / 3), EGRET2); }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"paris-rooftops":()=>{
/* paris-rooftops: zinc rooftops and chimneys at twilight, an iron tower far off. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#121638", "#2a2c66", "#5b3f80", "#a85a80", "#e9876a", "#f8c47c"], 16));
const FAR = add(gradient(["#2a2148", "#3d2f5c"], 3));
const TOW = add(["#1a1330", "#33284c", "#ffdf8a", "#fff6d0"]);
const ZINC = add(gradient(["#343e5a", "#5d6886", "#8e9ab8"], 6));
const STONE = add(gradient(["#3e3552", "#6b5d78", "#8e7f96"], 4));
const WIN = add(["#221c36", "#e09a42", "#ffcf72", "#fff0b8"]);
const CHIM = add(["#4c3a52", "#7a5662", "#b8664a"]);
const SMOKE = add(gradient(["#4a4566", "#8a84a4", "#b3aec6"], 4));
const STAR = add(["#e8e6ff"]);

const meta = {
  slug: "paris-rooftops",
  name: "Paris Rooftops",
  category: "landscapes",
  note: "Zinc rooftops, chimney smoke and lit windows at twilight, with an iron tower on the far skyline.",
  tags: ["city", "twilight", "rooftops", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█";
const k = (o, n, v) => KEYS[o + clamp(Math.floor(v * n), 0, n - 1)];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(31);
  const horizon = 23;
  const stars = Array.from({ length: 30 }, () => [Math.floor(r() * cols), Math.floor(r() * 8), r() * 6.28]);
  // far skyline height per column
  const far = Array.from({ length: cols }, (_, x) => 20 + Math.floor(fbm(x * 0.09, 3, 3, 5) * 4) - (Math.floor(x / 5) % 3 === 0 ? 1 : 0));
  // near buildings
  const bld = [];
  for (let x = 0; x < cols;) {
    const w = 11 + Math.floor(r() * 8), top = 22 + Math.floor(r() * 5);
    const ch = [];
    const nc = 1 + Math.floor(r() * 3);
    for (let i = 0; i < nc; i++) ch.push({ x: x + 2 + Math.floor(r() * (w - 5)), h: 2 + Math.floor(r() * 2), smoke: r() < 0.6, ph: r() * 10 });
    bld.push({ x, w, top, ch, seed: Math.floor(r() * 1e6) });
    x += w;
  }
  const winRand = Array.from({ length: cols * rows }, () => [r(), r() * 20 + 6, r() * 50]);
  return (t) => {
    g.clear();
    // twilight sky with drifting cloud streaks
    for (let y = 0; y < horizon + 4; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.03 + t * 0.03, y * 0.3, 4, 2);
      const sun = Math.exp(-(((x - 30) / 40) ** 2)) * 0.12;
      const v = clamp(y / (horizon + 2) + (c - 0.5) * 0.35 + sun);
      const ch = c > 0.62 ? "▓" : c > 0.48 ? "▒" : "░";
      g.set(x, y, v > 0.7 ? (c > 0.55 ? "█" : "▓") : ch, k(SKY, 16, v + (c > 0.62 ? 0.08 : 0)));
    }
    for (const [sx, sy, ph] of stars) { const tw = Math.sin(t * 1.4 + ph); if (tw > 0.2) g.set(sx, sy, tw > 0.8 ? "*" : "·", KEYS[STAR]); }
    // iron tower silhouette
    const tx = 76, ty = 2, tb = 22;
    for (let y = ty; y <= tb; y++) {
      const s = (y - ty) / (tb - ty), w = 0.4 + 8 * Math.pow(s, 2.3);
      const l = Math.round(tx - w), rr = Math.round(tx + w);
      for (let x = l; x <= rr; x++) {
        const edge = x === l || x === rr;
        const arch = s > 0.78 && Math.abs(x - tx) < (s - 0.78) * 22 && Math.abs(x - tx) < w - 1.5;
        if (arch) continue;
        const lat = (x + y) % 2 === 0 ? "╳" : "▓";
        g.set(x, y, edge ? (w > 2 ? (x === l ? "/" : "\\") : "█") : w < 1.5 ? "█" : lat, KEYS[TOW + (edge || w < 1.5 ? 0 : 1)]);
      }
      if (Math.abs(s - 0.42) < 0.03 || Math.abs(s - 0.72) < 0.03) for (let x = l - 1; x <= rr + 1; x++) g.set(x, y, "▀", KEYS[TOW]);
    }
    g.set(tx, ty - 1, "│", KEYS[TOW]);
    if (Math.sin(t * 3) > 0) g.set(tx, ty - 2, "●", KEYS[TOW + 3]);
    else g.set(tx, ty - 2, "•", KEYS[TOW + 2]);
    // far rooftops
    for (let x = 0; x < cols; x++) for (let y = far[x]; y < rows; y++) {
      const lit = (x * 7 + y * 13) % 17 === 0 && Math.sin(t * 0.3 + x) > -0.3;
      g.set(x, y, lit ? "▪" : "▓", lit ? KEYS[WIN + 1] : KEYS[FAR + ((x + y) % 3 === 0 ? 1 : 0)]);
    }
    // near buildings with mansard roofs
    for (const b of bld) {
      const roofH = 4;
      for (const c of b.ch) for (let y = b.top - c.h; y < b.top + 1; y++) {
        g.set(c.x, y, "█", KEYS[CHIM]); g.set(c.x + 1, y, "▓", KEYS[CHIM + 1]);
        if (y === b.top - c.h) { g.set(c.x, y - 1, "▄", KEYS[CHIM + 2]); g.set(c.x + 1, y - 1, "▄", KEYS[CHIM + 2]); }
      }
      for (let j = 0; j < roofH; j++) {
        const y = b.top + j, inset = roofH - 1 - j;
        for (let x = b.x + inset; x < b.x + b.w - inset; x++) {
          const seam = (x - b.x) % 2 === 0;
          const v = 1 - j / roofH * 0.8 + (seam ? 0.1 : -0.1);
          g.set(x, y, j === 0 ? "▄" : seam ? "▓" : "▒", k(ZINC, 6, v * 0.95));
        }
        if (inset > 0) { g.set(b.x + inset - 1, y, "▗", k(ZINC, 6, 0.3)); g.set(b.x + b.w - inset, y, "▖", k(ZINC, 6, 0.3)); }
      }
      // dormers
      for (let x = b.x + 3; x < b.x + b.w - 3; x += 4) {
        const wr = winRand[x + b.top * cols];
        const on = wr[0] < 0.55 && Math.sin(t / wr[1] * 6.28 + wr[2]) > -0.6;
        g.set(x, b.top + 1, "▄", k(ZINC, 6, 0.9));
        g.set(x, b.top + 2, on ? "█" : "▓", KEYS[WIN + (on ? 2 : 0)]);
      }
      // facade
      g.hline(b.x, b.x + b.w - 1, b.top + roofH, "▀", KEYS[STONE + 3]);
      for (let y = b.top + roofH + 1; y < rows; y++) for (let x = b.x; x < b.x + b.w; x++) {
        const lx = x - b.x, ly = y - (b.top + roofH + 1);
        const isWin = lx % 4 >= 2 && lx < b.w - 1 && ly % 3 < 2;
        if (isWin) {
          const wr = winRand[(b.x + Math.floor(lx / 4) * 4) + (b.top + Math.floor(ly / 3) * 3) * cols];
          const on = wr[0] < 0.62 && Math.sin(t / wr[1] * 6.28 + wr[2]) > -0.5;
          g.set(x, y, on ? (ly % 3 === 0 ? "█" : "▓") : "█", KEYS[WIN + (on ? (wr[0] < 0.2 ? 3 : 2 - (ly % 3)) : 0)]);
        } else g.set(x, y, lx === 0 ? "▌" : ly % 3 === 2 ? "▄" : "▓", KEYS[STONE + (lx === 0 ? 0 : ly % 3 === 2 ? 2 : 1)]);
      }
      // smoke
      for (const c of b.ch) if (c.smoke) for (let i = 0; i < 9; i++) {
        const age = ((t * 0.8 + c.ph + i * 0.45) % 4) / 4;
        const sx = c.x + 0.5 + age * 9 + Math.sin(t + i) * 0.8, sy = b.top - c.h - 1.5 - age * 7;
        const d = 1 - age;
        g.set(sx, sy, d > 0.6 ? "▓" : d > 0.3 ? "▒" : "░", k(SMOKE, 4, 0.3 + age * 0.7));
        if (age > 0.3) g.set(sx + 1, sy, "░", k(SMOKE, 4, age));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rainforest-falls-mist":()=>{
/* rainforest-falls-mist: a rainforest waterfall with mist and ferns, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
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
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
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
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, put, add, get };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };

const PAL = buildPal([
  ["#a0b87c", "#b4c88e", "#c4d49c", 5],
  ["#5a8462", "#6c9470", "#80a47c", 3],
  ["#1e2a20", "#2a3a2a", "#34482e", 4],
  ["#5a8040", "#74a04c", "#8cb85a", 4],
  ["#bcdcd8", "#a8d0cc", "#88b8b4", "#6a9c98", 7],
  ["#30706a", "#4a9890", "#58a49c", 4],
  ["#2c5a2c", "#4a8238", "#68a844", "#8cc454", "#a8d860", 8],
  ["#2a1e16", "#4a3626", 2],
  ["#d84a2a", "#f0c040", 2],
]);

const meta = {
  slug: "rainforest-falls-mist", name: "Rainforest Falls Mist", category: "landscapes",
  note: "A tall waterfall pours down a mossy cliff into a jungle pool, with mist rolling off the water, ferns swaying in front and birds crossing the canopy light.",
  tags: ["waterfall", "rainforest", "jungle", "nature", "mist", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put } = C;
  const LIP = 20, POOL = 84, FX0 = 84, FX1 = 104;
  const fallL = (y) => FX0 - (y - LIP) * 0.1, fallR = (y) => FX1 + (y - LIP) * 0.1;
  const kind = new Uint8Array(W * H); // 1 sky, 2 fall, 3 pool
  // 1. canopy light: pale sky glowing through, softly
  for (let y = 0; y < 40; y++) for (let x = 0; x < W; x++) { put(x, y, ramp([[0, "#c4d49c"], [0.5, "#b4c88e"], [1, "#a0b87c"]], y / 40)); kind[y * W + x] = 1; }
  // 2. far jungle: hazy layered tree crowns
  const crown = (x, base, amp, s) => base - amp * fbm(x / 10, s, 3, s) - Math.abs(Math.sin(x / (7 + s % 5) + s)) * amp * 0.5;
  for (let x = 0; x < W; x++) {
    const c1 = crown(x, 30, 14, 3), c2 = crown(x, 40, 12, 8);
    for (let y = Math.floor(c1); y < H; y++) { put(x, y, mix(hex("#80a47c"), hex("#6c9470"), clamp((y - c1) / 20))); kind[y * W + x] = 0; }
    for (let y = Math.floor(c2); y < H; y++) put(x, y, mix(hex("#6c9470"), hex("#5a8462"), clamp((y - c2) / 20)));
  }
  // 3. the cliff: dark mossy rock, a wide amphitheatre around the falls
  const cliffTop = (x) => LIP - 2 + Math.pow(Math.abs(x - 94) / 60, 2) * 22 + (noise2(x / 5, 4, 2) - 0.5) * 4;
  for (let x = 20; x < 172; x++) for (let y = Math.floor(cliffTop(x)); y < POOL + 2; y++) {
    if (Math.abs(x - 94) > 62 + (y - 30) * 0.4) continue;
    const n = fbm(x / 6, y / 5, 4, 11), m = fbm(x / 9, y / 9, 3, 21);
    let c = ramp([[0, "#16201a"], [0.4, "#1e2a20"], [0.7, "#2a3a2a"], [1, "#34482e"]], n);
    if (m > 0.55) c = ramp([[0, "#5a8040"], [0.5, "#74a04c"], [1, "#8cb85a"]], (m - 0.55) * 4);
    if (y - cliffTop(x) < 2 && m > 0.4) c = hex("#8cb85a");
    put(x, y, c); kind[y * W + x] = 0;
  }
  // 4. the pool
  for (let y = POOL; y < H; y++) for (let x = 0; x < W; x++) { put(x, y, ramp([[0, "#4a9890"], [0.5, "#58a49c"], [1, "#4a9890"]], (y - POOL) / (H - POOL))); kind[y * W + x] = 3; }
  // 5. side jungle: big leafy masses and trunks framing the falls
  const sideEdge = (y, side) => side ? 160 - 18 * fbm(y / 8, 1, 3, 5) + (y < 40 ? (40 - y) * 0.6 : 0) : 30 + 18 * fbm(y / 8, 2, 3, 6) - (y < 40 ? (40 - y) * 0.6 : 0);
  for (let y = 0; y < POOL + 4; y++) for (let x = 0; x < W; x++) {
    const left = x < sideEdge(y, 0), right = x > sideEdge(y, 1);
    if (!left && !right) continue;
    const n = fbm(x / 5, y / 5, 4, left ? 31 : 41);
    put(x, y, ramp([[0, "#2c5a2c"], [0.35, "#4a8238"], [0.6, "#68a844"], [0.8, "#8cc454"], [1, "#a8d860"]], n * 1.15 - 0.05)); kind[y * W + x] = 0;
  }
  for (const [tx, w] of [[12, 4], [176, 5], [40, 2]]) for (let y = 0; y < POOL + 6; y++) for (let x = tx; x < tx + w; x++) put(x, y, x === tx ? hex("#4a3626") : hex("#2a1e16"));
  // 6. foreground: dark boulders at the pool edge
  for (const [bx, by, rx, ry] of [[20, 104, 30, 12], [178, 102, 28, 14], [140, 108, 22, 8]]) for (let y = by - ry; y < H; y++) for (let x = bx - rx; x < bx + rx; x++) {
    if (((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 < 1) { const n = fbm(x / 4, y / 4, 3, 9); put(x, y, n > 0.58 ? hex("#8cb85a") : n > 0.45 ? hex("#74a04c") : hex("#5a8040")); kind[y * W + x] = 0; }
  }
  for (let y = LIP; y < POOL + 1; y++) for (let x = Math.floor(fallL(y)); x <= fallR(y); x++) kind[y * W + x] = 2;
  // 7. the canopy overhead: leaves hanging into the light
  for (let y = 0; y < 16; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 7, y / 3.5, 4, 61), edge = 0.42 + y * 0.028 + (1 - Math.abs(x - 96) / 96) * 0.1;
    if (n > edge) put(x, y, n > edge + 0.08 ? hex("#4a8238") : hex("#2c5a2c"));
  }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const WHITE = hex("#bcdcd8"), PALE = hex("#a8d0cc"), WSH = hex("#88b8b4"), WDK = hex("#6a9c98"), MIST = hex("#a8d0cc"), RING = hex("#6a9c98");
  const FERN = hex("#1e2a20"), FERN2 = hex("#2a3a2a"), FERNDK = hex("#1e2a20"), BIRD = hex("#1e2a20"), RED = hex("#d84a2a"), YEL = hex("#f0c040");
  const ferns = [[2, 112, -1.35, 44, 0], [6, 112, -0.95, 52, 1], [12, 112, -0.6, 50, 2], [20, 112, -0.3, 40, 3], [190, 112, -1.8, 44, 4], [186, 112, -2.2, 52, 5], [180, 112, -2.55, 48, 6], [172, 112, -2.85, 38, 7]];

  return (t) => {
    out.set(base);
    // falling water: vertical streaks that scroll downward, faster near the bottom
    for (let y = LIP; y < POOL + 1; y++) {
      const xl = Math.floor(fallL(y)), xr = Math.floor(fallR(y)), fall = (y - LIP) / (POOL - LIP);
      for (let x = xl; x <= xr; x++) {
        const edge = Math.min(x - xl, xr - x);
        const n = noise2(x * 0.6, y * 0.16 - t * (2.6 + fall * 1.5), 5) * 0.65 + noise2(x * 0.3, y * 0.07 - t * 1.8, 6) * 0.35;
        let c = n > 0.62 ? WHITE : n > 0.45 ? PALE : n > 0.3 ? WSH : WDK;
        if (edge < 1 && n < 0.5) c = WDK;
        put(x, y, c);
      }
      if (y === LIP) for (let x = xl - 1; x <= xr + 1; x++) put(x, y, WHITE);
    }
    // ripples spreading out from the plunge
    for (let k = 0; k < 4; k++) {
      const r = ((t * 5 + k * 11) % 44) + 12, a = 0.8 * (1 - r / 56);
      for (let s = 0; s < 120; s++) {
        const ang = Math.PI * (s / 119), x = 94 + Math.cos(ang) * r, y = POOL + 1 + Math.sin(ang) * r * 0.25;
        const xi = Math.floor(x), yi = Math.floor(y);
        if (yi < H && kind[yi * W + xi] === 3) C.add(xi, yi, RING, a);
      }
    }
    // mist rolling off the base of the falls
    for (let y = POOL - 20; y < POOL + 12; y++) for (let x = 40; x < 150; x++) {
      const d = Math.hypot((x - 94) / 54, (y - POOL + 2) / 16);
      if (d > 1) continue;
      const n = fbm(x / 14 - t * 0.25, y / 6 + t * 0.15, 3, 3);
      const a = clamp((n - 0.3) * 2.6) * (1 - d * d) * 0.9;
      if (a > 0.03) C.add(x, y, MIST, a);
    }
    // birds crossing the canopy light
    const bx = ((t * 9) % (W + 60)) - 30;
    for (const [dx, by, ph, col] of [[0, 9, 0, RED], [9, 13, 1.7, YEL], [-10, 15, 0.8, RED]]) {
      const x = Math.round(bx + dx), y = Math.round(by + Math.sin(t * 1.4 + ph) * 1.5), up = Math.sin(t * 10 + ph) > 0;
      put(x, y, col); put(x + 1, y, col); put(x - 1, y - (up ? 1 : -1), BIRD); put(x + 2, y - (up ? 1 : -1), BIRD); put(x - 2, y - (up ? 2 : 0), BIRD); put(x + 3, y - (up ? 2 : 0), BIRD);
    }
    // ferns in the foreground, each frond swaying on its own beat
    for (const [fx, fy, ang0, len, ph] of ferns) {
      const sway = Math.sin(t * 1.1 + ph * 1.3) * 0.12;
      let x = fx, y = fy, a = ang0 + sway;
      for (let s = 0; s < len; s++) {
        const bend = (s / len) * (s / len) * 1.3 * (Math.cos(ang0) < 0 ? -1 : 1);
        const aa = a + bend + Math.sin(t * 1.1 + ph * 1.3 + s * 0.08) * 0.05 * s / len * 4;
        x += Math.cos(aa); y += Math.sin(aa);
        put(x, y, FERNDK);
        if (s % 3) continue;
        const leaf = Math.round((1 - s / len) * 5 + 1), nx = -Math.sin(aa), ny = Math.cos(aa);
        for (let k = 1; k <= leaf; k++) {
          const fx2 = Math.cos(aa) * k * 0.6, fy2 = Math.sin(aa) * k * 0.6;
          put(x + nx * k + fx2, y + ny * k + fy2, k > leaf - 2 ? FERN2 : FERN);
          put(x - nx * k + fx2, y - ny * k + fy2, k > leaf - 2 ? FERN2 : FERN);
        }
      }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"rainforest-river-canoe":()=>{
/* rainforest-river-canoe: a dugout canoe gliding down a wide jungle river at morning, giant trees and hanging vines on the banks, macaws flying over, hand-built.
 * Painted once: the bright hazy sky, the walls of rainforest on both banks with emergent giants rising
 * above the canopy, vines hanging to the water, and the broad tea-brown river mirroring it all. Each
 * frame paddles the canoe downstream with its wake, flies a pair of macaws across, drifts the morning
 * mist off the water and swings a monkey on a vine. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, JUNGLE = 2, RIVER = 3;
const WL = 66, VX = 100;

const base = new Canvas();
base.sky([[0, "#8ab4d8"], [0.7, "#d8e4e4"], [1, "#eef2e8"]], SKY, 0, WL + 1);
// the forest walls: rounded crowns heaped on each other, lighter and bluer into the distance
const canopy = (x) => { const d = Math.abs(x - VX) / VX; return WL - 6 - d * 42 - fbm(x / 6, 1, 3, 3) * 6 - Math.abs(Math.sin(x / 5.5)) * 4 * d; };
for (let x = 0; x < W; x++) {
  const top = canopy(x), d = Math.abs(x - VX) / VX;
  for (let y = Math.floor(top); y < WL + 1; y++) {
    const n = noise2(x / 2.5, y / 2.5, 4), crown = fbm(x / 4, y / 4, 3, 6);
    base.put(x, y, mix(mix(hex("#a8cc78"), hex("#4a7a44"), clamp(crown * 1.2 + (n > 0.62 ? 0.4 : 0))), hex("#c8dcd0"), clamp(0.6 - d)), JUNGLE);
  }
}
// emergent giants: tall pale trunks with umbrella crowns above the canopy
for (const [x, top] of [[18, 6], [44, 16], [168, 10], [186, 4]]) {
  base.rect(x, top + 4, x + 2, canopy(x) + 6, "#d8ccb8", JUNGLE);
  for (let k = 0; k < 4; k++) base.ellipse(x - 6 + k * 4, top + 2 + (k % 2), 5, 3, k % 2 ? "#6a9a4a" : "#8ab860", JUNGLE);
}
// vines hanging to the water from the near crowns
for (const x of [8, 26, 34, 58, 150, 162, 178]) { const top = canopy(x) + 4; for (let y = top; y < WL + 2; y++) base.put(x + Math.sin(y / 4) * 0.8, y, "#3a5a32", JUNGLE); }
// the river, tea-brown, mirroring the forest
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1), hex("#b89a74"), clamp(0.45 + (y - WL) / 60)), RIVER);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#2a2420", "#5a3a28", "#e85a4a", "#3a7ad8", "#f2c84a", "#e8c8a0", "#f4f0e8"] });

const meta = {
  slug: "rainforest-river-canoe",
  name: "Rainforest River Canoe",
  category: "landscapes",
  note: "A dugout canoe glides down a wide tea-brown river between walls of rainforest at morning as macaws fly over, the mist lifts off the water and a monkey swings on a vine.",
  tags: ["amazon", "rainforest", "river", "canoe", "macaws", "jungle", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: WL - 8, y1: WL + 10, c: "#f4f0e8", a: 0.6, speed: 0.05, scale: 22, cut: 0.38 });
    // the canoe coming down the river toward us, two paddlers stroking (30 s)
    const p = ((t + 8) % 30) / 30, s = lerp(0.5, 1.6, p), x = lerp(VX + 6, 60, p), y = lerp(WL + 4, 100, p), dip = Math.sin(t * 4);
    for (let k = 1; k < 16; k++) { f.add(x - 10 * s - k * 0.6, y - k * 0.8 * s * 0.4, "#f4f0e8", (1 - k / 16) * 0.5, RIVER); f.add(x + 10 * s + k * 0.6, y - k * 0.8 * s * 0.4, "#f4f0e8", (1 - k / 16) * 0.5, RIVER); }
    f.rect(x - 10 * s, y - 1.5 * s, x + 10 * s, y, "#5a3a28");
    for (const [dx, c] of [[-4, "#e85a4a"], [4, "#f2c84a"]]) {
      f.rect(x + dx * s - s, y - 5 * s, x + dx * s + s, y - 1.5 * s, c); f.rect(x + dx * s - s * 0.8, y - 7 * s, x + dx * s + s * 0.8, y - 5 * s, "#e8c8a0");
      f.line(x + dx * s + s, y - 4 * s, x + dx * s + 3 * s, y + dip * 2 * s, "#2a2420", 1);
    }
    // a pair of macaws flying across, long tails, red and blue (14 s)
    for (let i = 0; i < 2; i++) {
      const mx = lerp(-10, W + 10, ((t / 14) + i * 0.04) % 1), my = 16 + i * 4 + Math.sin(t * 2 + i) * 2, up = Math.sin(t * 10 + i) > 0;
      const c = i ? "#3a7ad8" : "#e85a4a";
      f.rect(mx, my, mx + 3, my + 1, c); f.line(mx - 1, my + 1, mx - 5, my + 3, c, 1); f.put(mx + 3, my - 1, "#f2c84a");
      f.line(mx + 1, my, mx - 1, my + (up ? -4 : 3), c, 1);
    }
    // a monkey swinging on a vine from the left bank
    const sw = Math.sin(t * 1.4) * 0.6, vx = 26 + Math.sin(sw) * 16, vy = canopy(26) + 4 + Math.cos(sw) * 16;
    f.line(26, canopy(26) + 4, vx, vy, "#3a5a32", 1); f.ellipse(vx, vy + 2, 1.6, 2, "#5a3a28"); f.put(vx, vy, "#5a3a28"); f.line(vx, vy + 3, vx + 3, vy + 5, "#5a3a28", 1);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"rainy-window":()=>{
/* rainy-window: rain running down a window pane over the soft bokeh lights of a city at night. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const BG = add(gradient(["#06070f", "#0e1226", "#1a1e3a", "#2a2a4e"], 6));
const HUES = [["#3a2410", "#a0601e", "#ffb24a", "#ffe2a8"], ["#3a0e18", "#a02838", "#ff5a6a", "#ffc0c8"],
  ["#0a2a30", "#1a7a82", "#4ae0e0", "#c0fff8"], ["#22183a", "#6a4aa8", "#b48aff", "#ecdcff"], ["#2a2a2a", "#8a8a8a", "#e8e8e8", "#ffffff"]];
const BOK = HUES.map((h) => add(h));
const DROP = add(["#9ab4d0", "#d8ecff", "#ffffff", "#5a6e8a"]);
const FRAME = add(["#140c08", "#2e1c12", "#4a3020", "#6a4a32"]);

const meta = {
  slug: "rainy-window",
  name: "Rainy Window",
  category: "landscapes",
  note: "Raindrops slide down a window pane in front of the blurred, glowing lights of a city at night.",
  tags: ["rain", "city", "night", "cozy", "wallpaper", "lofi"],
  cols: 96, rows: 36, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(5);
  const bokeh = Array.from({ length: 36 }, () => ({ x: r() * cols, y: 3 + r() * (rows - 6), rad: 1.3 + r() * 3, h: Math.floor(r() * HUES.length), ph: r() * 6.28, sp: 0.3 + r() * 0.8 }));
  const beads = Array.from({ length: 130 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r()]);
  const runners = Array.from({ length: 16 }, () => ({ x: 2 + Math.floor(r() * (cols - 4)), off: r() * 50, sp: 4 + r() * 6, len: 4 + Math.floor(r() * 8) }));
  const I = new Float32Array(cols * rows), H = new Int8Array(cols * rows);
  return (t) => {
    g.clear();
    I.fill(0); H.fill(-1);
    // soft lights: each cell takes the brightest disc that reaches it
    for (const b of bokeh) {
      const bx = b.x + Math.sin(t * 0.1 + b.ph) * 1.5;
      const pulse = 0.9 + 0.1 * Math.sin(t * b.sp + b.ph);
      const x0 = Math.max(0, Math.floor(bx - b.rad * 2 - 2)), x1 = Math.min(cols - 1, Math.ceil(bx + b.rad * 2 + 2));
      const y0 = Math.max(0, Math.floor(b.y - b.rad - 1)), y1 = Math.min(rows - 1, Math.ceil(b.y + b.rad + 1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.hypot((x - bx) / 2, y - b.y) / b.rad;
        const v = (d < 0.7 ? 0.82 : d < 1 ? 0.62 : d < 1.45 ? 0.34 : 0) * pulse;
        const i = x + y * cols;
        if (v > I[i]) { I[i] = v; H[i] = b.h; }
      }
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      const n = fbm(x * 0.05, y * 0.1 + t * 0.02, 3, 4);
      const base = clamp(0.15 + (1 - y / rows) * 0.2 + (n - 0.5) * 0.5 + (x > 30 && x < 70 && y > 22 ? 0.2 : 0));
      if (I[i] > 0.25) {
        const v = I[i];
        g.set(x, y, v > 0.7 ? "▓" : v > 0.5 ? "▒" : "░", KEYS[BOK[H[i]] + (v > 0.7 ? 3 : v > 0.5 ? 2 : 1)]);
      } else g.set(x, y, base > 0.4 ? "▒" : "░", KEYS[BG + clamp(Math.floor(base * 6), 0, 5)]);
    }
    // beads of water clinging to the glass
    for (const [bx, by, s] of beads) g.set(bx, by, s > 0.85 ? "o" : s > 0.5 ? "°" : "·", KEYS[DROP + (s > 0.85 ? 1 : s > 0.5 ? 0 : 3)]);
    // drops running down, stick and slip, leaving a wet trail
    for (const d of runners) {
      const p = t * d.sp + d.off;
      const y = ((p + Math.sin(p * 0.7) * 2) % (rows + d.len + 6)) - 2;
      const wig = Math.round(Math.sin(p * 0.3 + d.x) * 0.7);
      for (let k = 1; k <= d.len; k++) g.set(d.x + wig * (k > d.len / 2 ? 0 : 1), y - k, k < 4 ? "│" : "╎", KEYS[DROP + (k < 4 ? 1 : 0)]);
      g.set(d.x + wig, y, "●", KEYS[DROP + 2]);
      g.set(d.x + wig, y + 1, "▀", KEYS[DROP + 1]);
    }
    // window frame and mullions
    const mx = Math.floor(cols / 2), my = 15;
    for (let y = 0; y < rows; y++) { g.set(mx - 1, y, "▐", KEYS[FRAME + 2]); g.set(mx, y, "█", KEYS[FRAME + 1]); g.set(mx + 1, y, "▌", KEYS[FRAME]); }
    for (let x = 0; x < cols; x++) { g.set(x, my, "▄", KEYS[FRAME + 3]); g.set(x, my + 1, "▀", KEYS[FRAME + 1]); }
    for (let y = 0; y < rows; y++) { g.set(0, y, "█", KEYS[FRAME]); g.set(1, y, "▌", KEYS[FRAME + 2]); g.set(cols - 1, y, "█", KEYS[FRAME]); g.set(cols - 2, y, "▐", KEYS[FRAME + 2]); }
    for (let x = 0; x < cols; x++) { g.set(x, 0, "▀", KEYS[FRAME + 1]); g.set(x, rows - 2, "▄", KEYS[FRAME + 3]); g.set(x, rows - 1, "█", KEYS[FRAME + 2]); }
    g.set(mx, my, "█", KEYS[FRAME + 2]); g.set(mx, my + 1, "█", KEYS[FRAME + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"red-rock-outback-dusk":()=>{
/* red-rock-outback-dusk: the great red monolith glowing at dusk on the flat outback, kangaroos crossing the spinifex, hand-built.
 * Painted once: the dusk sky, the huge rounded monolith with its ribbed flanks and caves, burning red
 * in the last light, the flat red plain with spinifex and desert oaks. Each frame hops kangaroos across
 * the plain, raises a little dust behind them and adds a wedge-tailed eagle and the first stars. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, stars, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, PLAIN = 3;
const HOR = 74, RX = 100;

const base = new Canvas();
base.sky([[0, "#2a3a6a"], [0.45, "#7a5a8a"], [0.8, "#e8907a"], [1, "#ffc08a"]], SKY, 0, HOR + 1);
stars(base, { n: 30, y1: 24, only: SKY, seed: 3 });
// the monolith: a long loaf with steep sides, ribbed with gullies, caves near the base
const rockTop = (x) => {
  const u = (x - RX) / 64;
  if (Math.abs(u) > 1) return 999;
  return HOR - 40 * Math.pow(1 - Math.pow(Math.abs(u), 6), 0.35) + fbm(x / 7, 2, 3, 5) * 2;
};
for (let x = RX - 66; x < RX + 66; x++) {
  const top = rockTop(x);
  for (let y = Math.floor(top); y <= HOR; y++) {
    const rib = Math.sin(x * 0.5 + (y - top) * 0.1) > 0.55 ? 0.22 : 0, d = (y - top) / 40;
    const glow = clamp(0.9 - d * 0.6 - (x - RX) / 220);
    base.put(x, y, mix(mix(hex("#6a2a2a"), hex("#ff8a4a"), glow), hex("#3a1418"), rib), ROCK);
  }
}
for (const [x, y, r] of [[RX - 30, HOR - 6, 3], [RX + 8, HOR - 4, 2.5], [RX + 40, HOR - 8, 2]]) base.ellipse(x, y, r * 1.5, r, "#3a1418", ROCK);
// the plain: red earth with spinifex tussocks and a few desert oaks
base.rect(0, HOR, W, H, (x, y) => {
  const n = fbm(x / 3, y / 2, 3, 8), u = (y - HOR) / (H - HOR);
  return mix(mix(hex("#d06a42"), hex("#8a3a28"), clamp(u)), hex("#8a9a5a"), n > 0.58 ? 0.55 : 0);
}, PLAIN);
for (const [x, h] of [[20, 14], [164, 18], [186, 11]]) {
  base.line(x, HOR + 4, x, HOR + 4 - h, "#2a1a14", 1, PLAIN);
  for (let k = 0; k < 6; k++) base.line(x, HOR + 4 - h * 0.4 - k * 1.5, x + (k % 2 ? 4 : -4), HOR + 4 - h - k, "#3a3a24", 1, PLAIN);
}

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#1e1210", "#e8b080", "#fff4e0", "#5a3a2a"] });

const meta = {
  slug: "red-rock-outback-dusk",
  name: "Red Rock Outback Dusk",
  category: "landscapes",
  note: "The great red monolith burns in the last light on the flat outback as kangaroos bound across the spinifex, kicking dust, under the first evening stars.",
  tags: ["uluru", "australia", "outback", "kangaroo", "monolith", "dusk", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a kangaroo mid-bound: body leaning forward, long tail, a hop arc
function roo(f, x, y, ph, s) {
  const hop = Math.abs(Math.sin(ph)) * 5 * s, yy = y - hop, c = "#5a3a2a";
  f.ellipse(x, yy - 4 * s, 3 * s, 2.2 * s, c);
  f.rect(x + 2 * s, yy - 8 * s, x + 3.5 * s, yy - 5 * s, c); f.put(x + 3 * s, yy - 9 * s, c);
  f.line(x - 2 * s, yy - 3 * s, x - 7 * s, yy - 1 * s + hop * 0.2, c, 1);
  f.line(x, yy - 2 * s, x + 1 * s, yy, c, 1); f.line(x + 1 * s, yy, x + 3 * s, yy, c, 1);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    for (let i = 0; i < 3; i++) {
      const x = ((t * 12 + i * 22) % (W + 60)) - 30, y = 96 + i * 4, ph = t * 5 + i;
      for (let k = 1; k < 8; k++) f.add(x - 4 - k * 2, y - Math.abs(Math.sin(ph - k * 0.3)) * 2, "#e8b080", (1 - k / 8) * 0.4);
      roo(f, x, y, ph, 1 + i * 0.15);
    }
    // a wedge-tailed eagle circling high
    const a = t * 0.3, ex = 150 + Math.cos(a) * 24, ey = 18 + Math.sin(a) * 5;
    for (let k = -4; k <= 4; k++) f.add(ex + k, ey - (Math.abs(k) > 2 ? 1 : 0), "#1e1210", 1, SKY);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"redwood-forest-light":()=>{
/* redwood-forest-light: giant redwood trunks rising out of a fern floor, beams of morning sun slanting through the mist, a walker for scale, hand-built.
 * Painted once: the misty green-gold air of the forest, ranks of trunks from faint and far to massive and
 * near with their furrowed bark lit on one side, the bright fern floor and the trail winding through
 * it. Each frame shifts the beams of light as the mist moves through them, walks a hiker along the trail,
 * drifts motes in the beams and flies a bird between the trunks. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, mist, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const AIR = 1, TRUNK = 2, FLOOR = 3, TRAIL = 4;
const GROUND = 84;

const base = new Canvas();
base.sky([[0, "#e8eed8"], [0.6, "#c8d4b0"], [1, "#a8bc94"]], AIR, 0, GROUND + 2);
const R = rng(21);
// trunks far to near: faint and thin in the haze, massive and warm up close, bark furrowed and lit from the right
for (const [far, n, wmin, wmax] of [[0.8, 7, 3, 5], [0.55, 5, 5, 7], [0.25, 3, 8, 12], [0, 2, 16, 22]]) {
  const lit = mix(hex("#e8a07a"), hex("#c8d0b0"), far), sh = mix(hex("#7a3e32"), hex("#a0ac8c"), far);
  for (let i = 0; i < n; i++) {
    const cx = ((i + 0.2 + R() * 0.6) / n) * W, w = wmin + R() * (wmax - wmin), base0 = GROUND + (1 - far) * 10;
    for (let y = 0; y < Math.min(H, base0); y++) {
      const flare = y > base0 - 10 ? (y - base0 + 10) * 0.25 * (1 - far) : 0;
      for (let x = Math.floor(cx - w / 2 - flare); x <= cx + w / 2 + flare; x++) {
        const u = (x - cx + w / 2 + flare) / (w + 2 * flare), furrow = Math.sin(x * (2.6 - far) + noise2(x / 2, y / 10, i) * 2) > 0.55;
        base.put(x, y, mix(mix(sh, lit, clamp(u * 1.2 - 0.1)), sh, furrow ? 0.45 : 0), TRUNK);
      }
    }
  }
}
// the fern floor, bright where the sun reaches, and the trail winding through it
for (let y = GROUND; y < H; y++) for (let x = 0; x < W; x++) {
  if (base.maskAt(x, y) === TRUNK && y < GROUND + 4) continue;
  const n = fbm(x / 4, y / 2.5, 3, 5), frond = noise2(x / 1.6, y / 1.2, 7) > 0.45 - n * 0.3;
  base.put(x, y, mix(frond ? hex("#b8dc80") : hex("#6a9a50"), hex("#3a5a32"), clamp((y - GROUND) / 50)), FLOOR);
}
const trail = (y) => 96 + Math.sin(y / 6) * 10 - (y - GROUND) * 1.4;
for (let y = GROUND; y < H; y++) { const w = 1 + (y - GROUND) * 0.18; base.rect(trail(y) - w, y, trail(y) + w, y + 1, "#d8c4a0", TRAIL); }

balance(base, 0.45);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#fff8e0", "#2a2420", "#3a6aa8", "#e86a4a", "#e8c8a0"] });

const meta = {
  slug: "redwood-forest-light",
  name: "Redwood Forest Light",
  category: "landscapes",
  note: "Beams of morning sun slant through the mist between giant redwood trunks rising out of a bright fern floor, a hiker small on the winding trail below.",
  tags: ["redwoods", "forest", "sunbeams", "mist", "giant-trees", "hiking", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the beams: slanting shafts of light, their brightness moving with the mist drifting through them
    for (let b = 0; b < 4; b++) {
      const x0 = 40 + b * 38, slope = 0.55;
      for (let y = 0; y < GROUND + 6; y++) for (let dx = -4; dx <= 4; dx++) {
        const x = x0 + y * slope + dx, n = fbm(x / 10 - t * 0.12, y / 8, 2, b + 3), a = (1 - Math.abs(dx) / 5) * clamp(n * 1.5 - 0.15) * 0.75;
        if (a > 0.02) f.add(x, y, "#fff8e0", a);
      }
    }
    mist(f, t, { y0: 60, y1: 92, c: "#f4f4e4", a: 0.4, speed: 0.06, scale: 24, cut: 0.45 });
    // motes drifting in the light
    for (let k = 0; k < 20; k++) { const x = (k * 37 + t * 2) % W, y = (k * 23 + Math.sin(t * 0.5 + k) * 4) % 80; f.add(x, y, "#fff8e0", 0.6); }
    // a hiker walking the trail toward the trees (30 s)
    const p = (t % 30) / 30, y = Math.round(lerp(H - 4, GROUND + 4, p)), x = trail(y);
    person(f, x, y, { body: "#e86a4a", head: "#e8c8a0", legs: "#2a2420", step: Math.floor(t * 3) }); f.rect(x - 1, y - 2, x, y - 1, "#3a6aa8");
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"retro-synth-sunset":()=>{
/* retro-synth-sunset: a striped retro sun sinking behind neon mountains over a scrolling perspective grid. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#0a0420", "#1e0a44", "#4a0e6a", "#8a1a7a", "#d0307a", "#ff6a6a"], 14));
const SUN = add(gradient(["#ffe85a", "#ffb03a", "#ff6a4a", "#ff2a7a", "#d0108a"], 10));
const MTN = add(["#0e0420", "#1a0834", "#2a0c4a", "#ff4ad0", "#4af0ff"]);
const FLOOR = add(gradient(["#0c0220", "#1c0638", "#2c0a50", "#3a0e60"], 4));
const GRID = add(gradient(["#6a1a8a", "#c02ad0", "#ff4af0", "#ffb0ff"], 5));
const CYAN = add(["#2ab8e0", "#8af6ff"]);
const STAR = add(["#ffd0ff", "#ffffff"]);

const meta = {
  slug: "retro-synth-sunset",
  name: "Retro Synth Sunset",
  category: "landscapes",
  note: "A striped retro sun sinks behind neon wireframe mountains while a perspective grid scrolls toward you.",
  tags: ["retro", "synthwave", "80s", "neon", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(80);
  const hz = 21, vx = 50, sx = 50, sy = 13, sr = 11;
  const stars = Array.from({ length: 45 }, () => [Math.floor(r() * cols), Math.floor(r() * 12), r() * 6.28]);
  const mtn = Array.from({ length: cols }, (_, x) => {
    const d = Math.abs(x - vx);
    const ridge = fbm(x * 0.07, 2, 3, 6) * 9 + (d > 18 ? (d - 18) * 0.12 : 0);
    return Math.round(hz - Math.max(0, ridge - (d < 20 ? (20 - d) * 0.45 : 0)));
  });
  return (t) => {
    g.clear();
    // twilight sky with a soft haze toward the horizon
    for (let y = 0; y < hz; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.04 + t * 0.02, y * 0.2, 2, 3);
      const v = clamp((y / hz) ** 1.3 + (n - 0.5) * 0.15);
      g.set(x, y, v > 0.6 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[SKY + clamp(Math.floor(v * 14), 0, 13)]);
    }
    for (const [x, y, ph] of stars) if (Math.sin(t * 2 + ph) > -0.2) g.set(x, y, Math.sin(t * 2 + ph) > 0.8 ? "+" : "·", KEYS[STAR + (Math.sin(t * 2 + ph) > 0.8 ? 1 : 0)]);
    // the striped sun: bars widen toward its base and scroll downward
    for (let y = sy - sr; y < hz; y++) for (let x = sx - sr * 2; x <= sx + sr * 2; x++) {
      const d = Math.hypot((x - sx) / 2, (y - sy) * 1.0) / sr;
      if (d > 1) {
        if (d < 1.25) { const gl = (1.25 - d) * 4; if (gl > 0.3) g.set(x, y, "░", KEYS[SUN + 3]); }
        continue;
      }
      const u = (y - (sy - sr)) / (sr * 2);
      if (u > 0.3) {
        const phase = (y + t * 1.2) % 3.2;
        const gap = (u - 0.3) * 4.2;
        if (phase < gap) continue;
      }
      g.set(x, y, d > 0.95 ? "▓" : "█", KEYS[SUN + clamp(Math.floor(u * 10), 0, 9)]);
    }
    // neon wireframe mountains
    for (let x = 0; x < cols; x++) {
      for (let y = mtn[x]; y < hz; y++) {
        const wire = Math.abs(((x * 0.25 + (hz - y) * (x < vx ? 0.5 : -0.5)) % 2)) < 0.25;
        g.set(x, y, wire ? "·" : "█", KEYS[MTN + (wire ? 4 : (y - mtn[x] < 2 ? 2 : 1))]);
      }
      const a = mtn[Math.max(0, x - 1)], b = mtn[x];
      g.set(x, b, a < b ? "\\" : a > b ? "/" : "_", KEYS[MTN + 3]);
    }
    // the floor grid scrolling toward the viewer
    const speed = 1.6;
    for (let y = hz; y < rows; y++) {
      const dy = y - hz + 0.5;
      const z = 18 / dy;
      const zf = ((z + t * speed) % 1 + 1) % 1;
      const hline = zf < 0.06 * (1 + dy * 0.2);
      const near = (y - hz) / (rows - hz);
      for (let x = 0; x < cols; x++) {
        const X = (x - vx) / dy;
        const xf = ((X * 0.9 + 0.5) % 1 + 1) % 1;
        const vw = 0.45 / dy;
        const vline = xf < vw || xf > 1 - vw;
        const glow = Math.exp(-(y - hz) * 0.35);
        const sheen = Math.exp(-(((x - vx) / 14) ** 2)) * glow;
        if (hline && vline) g.set(x, y, "┼", KEYS[GRID + 4]);
        else if (hline) g.set(x, y, "─", KEYS[GRID + clamp(Math.floor(2 + near * 3), 0, 4)]);
        else if (vline) g.set(x, y, Math.abs(x - vx) < 2 ? "│" : (x < vx ? "/" : "\\"), KEYS[GRID + clamp(Math.floor(1 + near * 3), 0, 4)]);
        else g.set(x, y, sheen > 0.35 ? "▒" : "▓", sheen > 0.35 ? KEYS[SUN + 4] : KEYS[FLOOR + clamp(Math.floor(glow * 3 + near * 1.5), 0, 3)]);
      }
    }
    for (let x = 0; x < cols; x++) g.set(x, hz, "▀", KEYS[CYAN + (Math.abs(x - vx) < 30 ? 1 : 0)]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rice-terraces":()=>{
/* rice-terraces: green stepped rice terraces wrapping the hills, clouds drifting through. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#5a9ad8", "#8cbce8", "#cfe4f4"], 6));
const MTN = grp(gradient(["#5a7e94", "#86a6b4", "#b4ccd4"], 5));
const PADDY = grp(gradient(["#3e7a1e", "#5ea226", "#8cc83a", "#c4e866"], 10));
const RISER = grp(gradient(["#1a3810", "#2c5418", "#4a6e24"], 4));
const WATER = grp(gradient(["#6a9aa8", "#a8d0d8", "#e0f4f4"], 4));
const SHOOT = grp(["#4a8a2a", "#86c040"]);
const CLOUD = grp(gradient(["#c8d8e0", "#ecf4f8", "#ffffff"], 4));
const HUT = grp(["#4a3020", "#8a6a3a", "#c8a058"]);

const meta = {
  slug: "rice-terraces",
  name: "Rice Terraces",
  category: "landscapes",
  note: "Bright green rice terraces step down the hillsides while soft clouds drift across the valley.",
  tags: ["rice", "terraces", "hills", "green", "landscape", "wallpaper"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // elevation field in screen space: contours become the terrace edges
  const band = new Int16Array(cols * rows), wet = new Uint8Array(cols * 16);
  const N = 14;
  const edge = (x, k) => 9 + 2.4 * k + 0.1 * k * k
    - (1 - k / 16) * (7 * Math.exp(-(((x - 22) / 17) ** 2)) + 6 * Math.exp(-(((x - 74) / 15) ** 2)) - 2 * Math.exp(-(((x - 49) / 8) ** 2)))
    + 1.2 * Math.sin(x * 0.07 + k * 0.6);
  for (let x = 0; x < cols; x++) {
    for (let k = 0; k < 16; k++) wet[x + k * cols] = k % 3 === 2 && noise2(x * 0.06, k * 3, 4) > 0.45 ? 1 : 0;
    for (let y = 0; y < rows; y++) {
      let b = -1;
      for (let k = 0; k < N; k++) if (y >= edge(x, k)) b = k;
      band[x + y * cols] = b;
    }
  }
  const huts = [[30, 0], [66, 0]];
  return (t) => {
    g.clear();
    // sky and distant ranges
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (band[x + y * cols] >= 0) continue;
      const m1 = 3 + 3 * fbm(x * 0.04, 1, 3, 4), m2 = 5 + 2.5 * fbm(x * 0.06 + 5, 2, 3, 5);
      if (y >= m2) g.set(x, y, "█", MTN(0.1 + (y - m2) * 0.1));
      else if (y >= m1) g.set(x, y, "▓", MTN(0.6));
      else g.set(x, y, y < 2 ? "█" : "▓", SKY(y / 5 + fbm(x * 0.05 - t * 0.05, y * 0.4, 2, 1) * 0.3));
    }
    // terraces: flat paddy, a dark riser at each step, some flooded fields
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const b = band[x + y * cols];
      if (b < 0) continue;
      const below = y + 1 < rows ? band[x + (y + 1) * cols] : b;
      const aboveB = y > 0 ? band[x + (y - 1) * cols] : b;
      const haze = clamp(1 - y / 18) * 0.35;
      if (below !== b) {
        g.set(x, y, "█", RISER(clamp(0.2 + haze * 2)));
      } else if (wet[x + b * cols]) {
        const ripple = Math.sin(x * 0.4 + t * 1.2 + y) * 0.5 + 0.5;
        const shoot = (x + b * 3) % 3 === 0 && aboveB === b;
        g.set(x, y, shoot ? "▓" : "█", shoot ? SHOOT(1) : WATER(clamp(0.2 + haze + ripple * 0.4)));
      } else {
        const wave = Math.sin(x * 0.3 - t * 1.5 + y * 0.8 + b) * 0.5 + 0.5;
        const v = clamp(0.3 + haze + (b % 2) * 0.18 + wave * 0.1 + (aboveB !== b ? 0.3 : 0));
        g.set(x, y, "█", PADDY(v));
      }
    }
    // two little field huts
    for (const [hx] of huts) {
      let hy = 0;
      while (hy < rows - 1 && band[hx + hy * cols] < 0) hy++;
      hy += 4;
      g.text(hx - 2, hy - 2, "▄███▄", HUT(2));
      g.text(hx - 3, hy - 1, "▀▀▀▀▀▀▀", HUT(1));
      g.text(hx - 1, hy, "█▌█", HUT(0));
    }
    // clouds drifting low through the valley
    for (let y = 6; y < rows - 4; y++) {
      const lane = Math.exp(-(((y - 13) / 4) ** 2)) * 0.7 + Math.exp(-(((y - 24) / 3) ** 2)) * 0.55;
      for (let x = 0; x < cols; x++) {
        const n = fbm(x * 0.045 + t * (y < 18 ? 0.25 : -0.18), y * 0.22, 4, 9);
        const c = n * lane * 1.7 - 0.45;
        if (c > 0.06) g.set(x, y, c > 0.2 ? "█" : "▓", CLOUD(clamp(c * 2.5)));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"river-lantern-festival":()=>{
/* river-lantern-festival: sky lanterns rising over a river at night from a crowded arched bridge, hand-built.
 * A static scene (night sky, far town with lit windows and a pagoda, the river,
 * the humpback bridge and its reflection) is painted once; each frame adds paper
 * lanterns rising and drifting, their reflections, people on the bridge, two
 * walkers crossing and small lanterns floating down the river. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ANCHORS = [
  ["#1c2258", "#2c3470", "#463c7c", "#62487e", "#7e5880", 8],
  ["#a8607a", "#c87870", 2],
  ["#0a0a18", "#141428", "#20203a", 3],
  ["#1a2650", "#24325e", "#30406e", "#3e4e7c", 4],
  ["#c04a20", "#e07030", "#f89a40", "#ffc060", "#ffe4a0", "#fff6dc", 7],
  ["#7a4448", "#a85a44", 2],
  ["#4a3a78", "#5c4a8a", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "river-lantern-festival", name: "River Lantern Festival", category: "landscapes",
  note: "Paper lanterns rise slowly into the night from a crowded arched bridge, glowing over the river and the lit town beyond.",
  tags: ["lanterns", "festival", "night", "river", "bridge", "halftone", "hero", "celebration"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";
const SKY = 1, TOWN = 2, WATER = 3, BRIDGE = 4;

const C = Object.fromEntries(Object.entries({
  s0: "#1c2258", s1: "#2c3470", s2: "#463c7c", s3: "#62487e", s4: "#7e5880", warm: "#a8607a", warm2: "#c87870",
  ink: "#0a0a18", ink2: "#141428", ink3: "#20203a", w0: "#1a2650", w1: "#24325e", w2: "#30406e", w3: "#3e4e7c",
  l0: "#c04a20", l1: "#e07030", l2: "#f89a40", l3: "#ffc060", l4: "#ffe4a0", l5: "#fff6dc", r0: "#7a4448", r1: "#a85a44", town: "#4a3a78", town2: "#5c4a8a",
}).map(([k, v]) => [k, hex(v)]));

const HOR = 60;
const deckY = (x) => 66 - 22 * Math.sin(Math.PI * clamp((x - 14) / 164));

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H);
  const put = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };

  // 1. night sky, warmed toward the horizon by the town and the lanterns
  for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) {
    const v = y / HOR;
    const c = v < 0.5 ? mix(C.s0, C.s2, v / 0.5) : mix(C.s2, C.s4, (v - 0.5) / 0.5);
    put(x, y, mix(c, C.warm, clamp(1 - Math.hypot(x - 96, (y - 46) * 1.6) / 70) * 0.35), SKY);
  }
  // 2. far town: rooftops, a pagoda, lit windows
  const R = rng(9), windows = [];
  for (let x = 0; x < W;) {
    const w = 6 + Math.floor(R() * 10), h = 3 + Math.floor(R() * 6);
    for (let y = HOR - h; y < HOR; y++) for (let xx = x; xx < x + w; xx++) put(xx, y, C.town, TOWN);
    for (let xx = x - 1; xx <= x + w; xx++) put(xx, HOR - h - 1, C.town2, TOWN);
    for (let k = 0; k < 3; k++) if (R() > 0.4) { const wx = x + 1 + Math.floor(R() * (w - 2)), wy = HOR - h + 1 + Math.floor(R() * (h - 2)); put(wx, wy, C.l3, TOWN); windows.push([wx, wy]); }
    x += w + Math.floor(R() * 3);
  }
  for (let y = HOR - 5; y < HOR; y++) for (let x = 0; x < W; x++) put(x, y, C.town, TOWN);
  // pagoda on the left bank, five tiers with upturned eaves
  const PX = 34;
  for (let k = 0; k < 5; k++) {
    const base = HOR - 6 - k * 6, hw = 9 - k * 1.5;
    for (let y = base - 3; y < base; y++) for (let x = Math.floor(PX - hw + 2); x <= PX + hw - 2; x++) put(x, y, C.town, TOWN);
    for (let x = Math.floor(PX - hw - 1); x <= PX + hw + 1; x++) put(x, base, C.town2, TOWN);
    put(PX - hw - 2, base - 1, C.town2, TOWN); put(PX + hw + 2, base - 1, C.town2, TOWN);
    put(PX, base - 2, C.l3, TOWN);
  }
  for (let y = HOR - 6 - 4 * 6 - 9; y < HOR - 6 - 4 * 6 - 3; y++) put(PX, y, C.town2, TOWN);
  for (let y = HOR - 6; y < HOR; y++) for (let x = PX - 8; x <= PX + 8; x++) put(x, y, C.town, TOWN);
  // 3. river with reflected town lights as short vertical streaks
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HOR) / (H - HOR);
    put(x, y, mix(C.w2, C.w0, v), WATER);
  }
  for (const [wx, wy] of windows) for (let y = HOR + (HOR - wy); y < HOR + (HOR - wy) + 6; y++) if (noise2(wx, y / 2, 4) > 0.35) put(wx, y, C.r1, WATER);
  // 4. the humpback bridge, its arch opening and its reflection
  const archY = (x) => 70 - 18 * Math.sqrt(Math.max(0, 1 - ((x - 96) / 52) ** 2));
  for (let x = 6; x < 186; x++) {
    const top = deckY(x);
    for (let y = Math.floor(top); y < H; y++) {
      if (Math.abs(x - 96) < 52 && y >= archY(x)) break;
      if (y > 74) break;
      put(x, y, y < top + 1.5 ? C.ink3 : C.ink, BRIDGE);
    }
    for (let y = Math.floor(top) - 2; y < top; y++) put(x, y, C.ink, BRIDGE);
  }
  for (let x = 44; x <= 148; x++) {
    const ay = archY(x), ry = 2 * 70 - ay;
    for (let y = 71; y <= Math.min(H - 1, ry); y++) if (mask[y * W + x] === WATER) put(x, y, mix(C.w0, C.ink, 0.4), WATER);
    for (let y = 71; y <= 74; y++) put(x, y, mix(C.w0, C.ink, 0.4), WATER);
  }
  for (let x = 6; x < 186; x++) for (let y = 74; y < 82 - Math.abs(x - 96) * 0.0; y++) if (Math.abs(x - 96) >= 52) put(x, y, mix(C.w0, C.ink, 0.4), WATER);
  // the crowd standing along the deck
  const people = [];
  const PR = rng(31);
  for (let x = 20; x < 176; x += 5 + Math.floor(PR() * 5)) people.push([x, 5 + Math.floor(PR() * 3), PR() > 0.6]);
  for (const [x, h, holds] of people) {
    const top = Math.round(deckY(x)) - 1;
    for (let y = top - h; y <= top; y++) { put(x, y, C.ink, BRIDGE); put(x + 1, y, C.ink, BRIDGE); }
    put(x, top - h - 1, C.ink, BRIDGE); put(x + 1, top - h - 1, C.ink, BRIDGE);
    if (holds) { put(x + 2, top - h + 1, C.ink, BRIDGE); put(x + 3, top - h - 1, C.l2, BRIDGE); put(x + 3, top - h - 2, C.l3, BRIDGE); }
  }

  const out = new Float32Array(W * H * 3), adj = new Int8Array(W * H), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };
  const LR = rng(77);
  const lanterns = Array.from({ length: 26 }, (_, i) => ({ x0: 30 + LR() * 132, P: 24 + LR() * 14, ph: LR() * 40, size: 2.2 + LR() * 2.2, drift: 8 + LR() * 14, sway: LR() * 6 }));
  lanterns.push({ x0: 98, P: 30, ph: 21, size: 5.5, drift: 6, sway: 1, hero: true });
  const floats = Array.from({ length: 8 }, () => ({ y: HOR + 16 + LR() * 30, ph: LR() * 400, sp: 1.2 + LR() * 1.5 }));

  return (t) => {
    out.set(rgb); adj.fill(0);
    const add = (x, y, c, a, only, lv) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (only && mask[i] !== only) return;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
      if (lv) adj[i] = lv;
    };
    // ripple lines drifting toward the viewer
    for (let y = HOR + 1; y < H; y++) {
      const s = Math.sin((30 / (y - HOR + 3) - t * 0.4) * 6.28);
      if (s < 0.85) continue;
      for (let x = 0; x < W; x++) if (noise2(x / 7 + y * 3, 1, 8) > 0.5) add(x, y, C.w3, 0.5, WATER, 1);
    }
    // two walkers crossing the bridge in opposite directions
    for (const [sp, off, dir] of [[2.4, 0, 1], [1.8, 70, -1]]) {
      const u = ((t * sp + off) % 170) / 170, x = Math.round(dir > 0 ? lerp(10, 180, u) : lerp(180, 10, u)), top = Math.round(deckY(x)) - 1;
      const step = Math.sin(t * 6 + off) > 0;
      for (let y = top - 6; y <= top - 1; y++) { add(x, y, C.ink, 1); add(x + 1, y, C.ink, 1); }
      add(x + (step ? -1 : 0), top, C.ink, 1); add(x + (step ? 2 : 1), top, C.ink, 1);
      add(x, top - 7, C.ink, 1); add(x + 1, top - 7, C.ink, 1);
    }
    // small lanterns floating down the river
    for (const f of floats) {
      const x = ((t * f.sp + f.ph) % (W + 20)) - 10, sc = 1 + (f.y - HOR) / 30;
      add(x, f.y, C.l3, 1, WATER); if (sc > 1.6) add(x + 1, f.y, C.l2, 1, WATER);
      add(x, f.y + 1, C.r1, 0.6, WATER);
    }
    // sky lanterns rising, drifting with the wind, shrinking as they climb
    for (const L of lanterns) {
      const a = ((t + L.ph) % L.P) / L.P;
      const startY = deckY(L.x0) - 9;
      const y = startY - a * (startY + 16), x = L.x0 + a * L.drift + Math.sin(a * 6 + L.ph) * L.sway;
      const s = L.size * (1 - a * 0.62), fade = clamp(a * 25) * clamp((1 - a) * 6);
      if (fade <= 0) continue;
      const w = Math.max(1, Math.round(s)), h = Math.max(1, Math.round(s * 1.3));
      // soft halo
      const hr = s * 2.4;
      for (let yy = Math.floor(y - hr); yy <= y + hr; yy++) for (let xx = Math.floor(x - hr); xx <= x + hr; xx++) {
        const d = Math.hypot(xx - x, yy - y);
        if (d < hr) add(xx, yy, C.warm2, (1 - d / hr) * 0.45 * fade, SKY);
      }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const xx = Math.round(x - w / 2 + i), yy = Math.round(y - h / 2 + j);
        const v = j / Math.max(1, h - 1), edge = (i === 0 || i === w - 1) && w > 2;
        const col = L.hero ? (edge ? C.l3 : v > 0.55 ? C.l5 : C.l4) : edge ? C.l0 : v > 0.6 ? C.l3 : C.l2;
        add(xx, yy, col, fade, 0, 1);
      }
      // reflection in the river for lanterns still low over the water
      const ry = HOR + (HOR - y) * 0.8;
      if (ry < H - 1) for (let k = 0; k < Math.max(2, s * 2); k++) add(x, ry + k, C.r1, fade * 0.6 * (1 - k / (s * 2 + 2)), WATER);
    }

    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12) + adj[y * W + x], 2, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"salt-flat-mirror":()=>{
/* salt-flat-mirror: a vast salt flat under a thin layer of water mirroring the sky perfectly at sunset, a jeep and walkers on it, hand-built.
 * Painted once: the sunset sky with towering clouds, the far mountains, and the flat itself, a perfect
 * mirror with the hexagonal salt crust showing at the edges. Each frame drives a jeep along the horizon
 * with its reflection, walks figures out on the mirror and drifts the clouds above and below. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, FLAT = 3;
const HOR = 54;

const base = new Canvas();
base.sky([[0, "#3a4a8a"], [0.5, "#c88aa8"], [0.85, "#f8a878"], [1, "#ffd8a0"]], SKY, 0, HOR + 1);
base.glow(130, 50, 4, 30, "#fff0c4", 0.6, SKY);
base.ridge({ base: 0.47, amp: 0.025, f: 4, seed: 6, top: "#8a6a8a", bot: "#6a5a7a", depth: 6, m: MTN });
// the flat: the sky mirrored (redrawn every frame so the jeep and clouds reflect too)
base.rect(0, HOR, W, H, (x, y) => mix(base.get(x, 2 * HOR - y - 1), hex("#6a5a8a"), clamp((y - HOR) / 260)), FLAT);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#f4e8f0", "#1e1820", "#e8c8a8", "#e84a3a", "#c8a0b8", "#ffe0c8"] });

const meta = {
  slug: "salt-flat-mirror",
  name: "Salt Flat Mirror",
  category: "landscapes",
  note: "A vast salt flat under a thin sheet of water mirrors the sunset sky perfectly, clouds above and below, as a jeep crosses the horizon and walkers stride out on the reflection.",
  tags: ["uyuni", "bolivia", "salt-flat", "mirror", "reflection", "sunset", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.15, 0.22, 8, "#ffe0c8", 1, "#c8a0b8"], [0.55, 0.14, 10, "#ffe8d8", 0.7, "#c8a0b8"], [0.85, 0.3, 6, "#ffe0c8", 1.3, "#c8a0b8"]], SKY);
    // the jeep crossing along the horizon
    const jx = (t * 7) % (W + 30) - 15;
    f.rect(jx, HOR - 4, jx + 8, HOR - 1, "#e84a3a"); f.rect(jx + 1, HOR - 6, jx + 6, HOR - 4, "#1e1820");
    // walkers far out on the flat
    for (const [ph, x0] of [[0, 40], [1.3, 150]]) { const x = x0 + Math.sin(t * 0.1 + ph) * 10; f.rect(x, HOR - 6, x + 1, HOR - 1, "#1e1820"); f.put(x, HOR - 7, "#e8c8a8"); }
    // the mirror: everything above the horizon reflected below, the faintest crust lines showing near the front
    for (let y = HOR; y < H; y++) {
      const sy = 2 * HOR - y - 1;
      for (let x = 0; x < W; x++) {
        const s = sy >= 0 ? f.get(x, sy) : hex("#3a4a8a");
        const crust = y > 88 && (Math.abs(Math.sin(x * 0.3 + y * 0.52)) < 0.08 || Math.abs(Math.sin(x * 0.3 - y * 0.52)) < 0.08);
        f.put(x, y, crust ? mix(s, hex("#ffffff"), 0.35) : mix(s, hex("#6a5a8a"), clamp((y - HOR) / 260)));
      }
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"savanna-sunset":()=>{
/* savanna-sunset: acacia trees silhouetted on a huge setting sun while giraffes and elephants walk past. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#2a0a20", "#6a1420", "#b42a18", "#e8581a", "#f8902a", "#ffc24a"], 16));
const SUN = add(gradient(["#ff9a2a", "#ffc850", "#ffe890", "#fff8d0"], 5));
const DARK = add(["#140606", "#2a0c08", "#4a1a0c", "#6a2a10"]);
const BIRD = add(["#3a0c0c"]);

const meta = {
  slug: "savanna-sunset",
  name: "Savanna Sunset",
  category: "landscapes",
  note: "Acacia trees stand black against a huge orange sun while giraffes and elephants walk across the plain.",
  tags: ["nature", "sunset", "africa", "animals", "wallpaper", "hero"],
  cols: 104, rows: 36, fps: 15,
  palette: palette(P),
};

const GIRAFFE = [
`          ▄█▄
          ██▀
         ██
        ██
  ▄▄▄▄▄██
 ████████
 ▐█▀▀▀▀█▌
 █ ▌   █▐
 ▌ ▐   ▌ ▌`,
`          ▄█▄
          ██▀
         ██
        ██
  ▄▄▄▄▄██
 ████████
 ▐█▀▀▀▀█▌
 ▐▌ █ ▐▌█
  ▌ ▌ ▌ ▌`];
const ELEPHANT = [
`  ▄▄████▄▄
 ██████████▄
▐██████████▀█
▐█████████ ▐▌
 █▌█▌  █▌█ ▐
 ▌ ▐   ▌ ▐`,
`  ▄▄████▄▄
 ██████████▄
▐██████████▀█
▐█████████ ▐▌
 ▐█ █▌ ▐█ █▐
  ▌ ▐   ▌ ▐`];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(8);
  const hz = 26, sx = 54, sy = 22, sr = 15;
  const ground = Array.from({ length: cols }, (_, x) => hz + Math.round(fbm(x * 0.05, 1, 2, 3) * 2 - 1));
  const trees = [[18, 1.0], [80, 1.3], [94, 0.7], [40, 0.6]];
  const birds = Array.from({ length: 7 }, (_, i) => [i * 3 - (i % 2) * 1.5, Math.abs(i - 3) * 1.0, r() * 6]);
  const drawTree = (tx, s) => {
    const by = ground[Math.max(0, Math.min(cols - 1, tx))];
    const th = Math.round(9 * s), top = by - th;
    for (let y = top; y < by; y++) g.set(tx, y, "█", KEYS[DARK]);
    // forked branches
    const bw = Math.round(6 * s);
    g.line(tx, top + 3, tx - bw, top, "▀", KEYS[DARK]);
    g.line(tx, top + 2, tx + bw, top - 1, "▀", KEYS[DARK]);
    g.line(tx, top + 1, tx + 2, top - 1, "█", KEYS[DARK]);
    // flat, wide canopy
    const cw = Math.round(14 * s), cy = top - 1;
    for (let y = cy - Math.max(1, Math.round(2 * s)); y <= cy; y++) for (let x = tx - cw; x <= tx + cw; x++) {
      const e = Math.abs(x - tx) / cw + (cy - y) * 0.35 / s;
      const n = fbm(x * 0.4, y * 0.8, 2, tx);
      if (e < 0.85 + n * 0.35) g.set(x, y, e > 0.9 ? "▄" : "█", KEYS[DARK]);
    }
  };
  return (t) => {
    g.clear();
    // fiery sky, banded with thin haze
    for (let y = 0; y <= hz; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.02 + t * 0.03, y * 0.35, 3, 2);
      const glow = Math.exp(-Math.hypot((x - sx) / 2, y - sy) / 16);
      const v = clamp(0.1 + (y / hz) * 0.55 + glow * 0.45 + (c - 0.5) * 0.25);
      g.set(x, y, c > 0.6 ? "▓" : v > 0.7 ? "█" : "▒", KEYS[SKY + clamp(Math.floor(v * 16), 0, 15)]);
    }
    // the huge sun, crossed by drifting haze bands
    for (let y = sy - sr; y <= hz; y++) for (let x = sx - sr * 2; x <= sx + sr * 2; x++) {
      const d = Math.hypot((x - sx) / (sr * 2), (y - sy) / sr);
      if (d > 1) continue;
      const band = Math.sin(y * 1.3 - t * 0.6 + fbm(x * 0.05 + t * 0.1, y * 0.2, 2, 9) * 2);
      if (band > 0.82 && y > sy - sr * 0.4) { g.set(x, y, "▒", KEYS[SKY + 12]); continue; }
      const v = clamp(1 - d * 0.8 + (y - sy) * 0.01);
      g.set(x, y, d > 0.94 ? "▓" : "█", KEYS[SUN + clamp(Math.floor(v * 5), 0, 4)]);
    }
    // birds in a loose V crossing the sun
    const bx = ((t * 3) % (cols + 30)) - 15, by = 7 + Math.sin(t * 0.3) * 2;
    for (const [ox, oy, ph] of birds) g.text(bx + ox, by + oy, Math.sin(t * 6 + ph) > 0 ? "v" : "-", KEYS[BIRD]);
    // ground and grass silhouette
    for (let x = 0; x < cols; x++) for (let y = ground[x]; y < rows; y++) {
      const d = (y - ground[x]) / (rows - ground[x]);
      const n = fbm(x * 0.1, y * 0.4, 2, 6);
      const glow = Math.exp(-(((x - sx) / 40) ** 2)) * (1 - d);
      const v = clamp(glow * 0.8 + (n - 0.5) * 0.4 + (Math.sin(x * 0.3 + y * 2.1) > 0.7 ? 0.15 : 0));
      g.set(x, y, v > 0.5 ? "▓" : v > 0.25 ? "▒" : "█", KEYS[DARK + clamp(Math.floor(v * 4), 0, 3)]);
    }
    for (let x = 0; x < cols; x++) {
      const h = fbm(x * 0.6, 3, 2, 4);
      const sway = Math.sin(t * 2 + x * 0.3) > 0.5;
      if (h > 0.45) g.set(x, ground[x] - 1, sway ? "/" : "|", KEYS[DARK]);
      if (h > 0.62) g.set(x + (sway ? 1 : 0), ground[x] - 2, "'", KEYS[DARK]);
    }
    for (const [tx, s] of trees) drawTree(tx, s);
    // animals: two giraffes and a pair of elephants on a slow walk
    const step = Math.floor(t * 3) % 2;
    const span = cols + 40;
    const gx = ((t * 2.2) % span) - 20;
    g.block(Math.round(gx), hz - 9, GIRAFFE[step], KEYS[DARK]);
    g.block(Math.round(gx) - 14, hz - 8, GIRAFFE[1 - step], KEYS[DARK]);
    const ex = ((t * 1.6 + 60) % span) - 20;
    g.block(Math.round(ex), hz - 5, ELEPHANT[step], KEYS[DARK]);
    g.block(Math.round(ex) - 15, hz - 5, ELEPHANT[1 - step], KEYS[DARK]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sea-cliff-puffins":()=>{
/* sea-cliff-puffins: puffins on a grassy clifftop above the sea with their bright beaks, more whirring in from the waves, hand-built.
 * Painted once: the bright sky, the sea far below with a sea stack, the sheer cliff face streaked white,
 * and the green clifftop with sea pinks. Each frame waddles and turns the puffins on the edge, flies others
 * in fast whirring arcs, breaks surf around the stack and drifts cloud. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, surf, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SEA = 2, CLIFF = 3, TOP = 4;
const HOR = 40, EDGE = 74;

const base = new Canvas();
base.sky([[0, "#4a8ad0"], [0.7, "#9ac4e4"], [1, "#e0ecf4"]], SKY, 0, HOR + 1);
base.rect(0, HOR, W, EDGE, (x, y) => mix(hex("#5a9ac0"), hex("#2a5a8a"), clamp((y - HOR) / 40)), SEA);
// a sea stack far out, streaked with birds' white
for (let y = 44; y < 66; y++) { const w = 6 + (y - 44) * 0.25; base.rect(150 - w, y, 150 + w, y + 1, (x) => mix(hex("#8a8478"), hex("#4a463e"), clamp((x - 150 + w) / (2 * w) + (Math.sin(x * 2 + y) > 0.7 ? -0.3 : 0))), CLIFF); }
base.ellipse(150, 44, 6, 2, "#6a9a4a", CLIFF);
// the cliff face falling away on the right, the grassy top in front
for (let x = 70; x < W; x++) for (let y = 66; y < EDGE + 4; y++) base.put(x, y, mix(hex("#9a9488"), hex("#4a463e"), clamp((y - 66) / 12 + (Math.sin(x * 0.7) > 0.6 ? 0.3 : 0))), CLIFF);
base.rect(0, EDGE, W, H, (x, y) => mix(hex("#8ac05a"), hex("#4a7a32"), clamp((y - EDGE) / 34 + fbm(x / 3, y / 2, 3, 8) * 0.4)), TOP);
for (let x = 0; x < W; x++) { const y = EDGE + Math.sin(x * 0.12) * 1.5; base.rect(x, y - 1, x + 1, y + 1, "#a8d070", TOP); }
for (let i = 0; i < 60; i++) { const x = (i * 37) % W, y = EDGE + 4 + ((i * 13) % 28); base.put(x, y, "#f4a0c0", TOP); base.put(x + 1, y, "#f4a0c0", TOP); }

balance(base, 0.5);
const PAL = fitPalette(base, { n: 46, extras: ["#ffffff", "#141418", "#ff7a2a", "#f2c84a", "#f4f8f8", "#e8eef4", "#c8c8d0"] });

const meta = {
  slug: "sea-cliff-puffins",
  name: "Sea Cliff Puffins",
  category: "landscapes",
  note: "Puffins with bright orange beaks stand and turn on a grassy clifftop above the sea, more whirring in from the waves past a sea stack ringed with surf.",
  tags: ["puffins", "sea-cliff", "seabirds", "coast", "scotland", "iceland", "wildlife", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a puffin standing: black back, white face and belly, the triangular orange beak
function puffin(f, x, y, s, facing) {
  f.ellipse(x, y - 5 * s, 3 * s, 4.5 * s, "#141418");
  f.ellipse(x + facing * 0.8 * s, y - 4 * s, 1.8 * s, 3.4 * s, "#ffffff");
  f.ellipse(x + facing * 0.6 * s, y - 9 * s, 2.4 * s, 2.2 * s, "#ffffff");
  f.rect(x - 1 * s, y - 11.2 * s, x + 1.2 * s, y - 10.4 * s, "#141418");
  f.put(x + facing * 1.2 * s, y - 9.2 * s, "#141418");
  f.poly([[x + facing * 2 * s, y - 10 * s], [x + facing * 5 * s, y - 9 * s], [x + facing * 2 * s, y - 7.6 * s]], "#ff7a2a");
  f.rect(x - 1.5 * s, y, x - 0.5 * s, y + 0.8 * s, "#ff7a2a"); f.rect(x + 0.5 * s, y, x + 1.5 * s, y + 0.8 * s, "#ff7a2a");
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.2, 0.18, 6, "#ffffff", 1, "#e8eef4"], [0.7, 0.12, 5, "#ffffff", 0.8, "#e8eef4"]], SKY);
    surf(f, t, 56, 66, { foam: "#f4f8f8", n: 3, period: 4.5, only: SEA, wob: 2 });
    // puffins on the clifftop, turning their heads and shuffling
    for (const [x0, y, s, ph] of [[34, 98, 2.4, 0], [62, 92, 1.8, 1.7], [92, 102, 2.8, 3.1], [128, 90, 1.6, 4.4]]) {
      const facing = Math.sin(t * 0.6 + ph) > 0 ? 1 : -1, x = x0 + Math.round(Math.sin(t * 0.2 + ph) * 3);
      puffin(f, x, y, s, facing);
    }
    // more puffins whirring in on fast wingbeats
    for (let i = 0; i < 4; i++) {
      const p = ((t / 6 + i / 4) % 1), x = lerp(W + 10, 20, p), y = 50 + Math.sin(p * Math.PI) * -14 + i * 4, up = Math.sin(t * 24 + i) > 0;
      f.rect(x, y, x + 3, y + 2, "#141418"); f.put(x - 1, y + 1, "#ff7a2a"); f.put(x + 1, y + (up ? -2 : 3), "#141418"); f.put(x + 2, y + (up ? -2 : 3), "#141418");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"sea-torii-sunset":()=>{
/* sea-torii-sunset: a shrine gate standing in the sea as the sun sets through it, hand-built.
 * A static scene (sunset sky, far islands, the gate, the sea with the sun's path and
 * the gate's reflection, shore rocks) is painted once; each frame adds the sun, waves
 * rolling in as moving crest lines, foam at the posts and a flock of gulls. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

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
function buildPalette(anchors) {
  const pal = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); pal.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return pal;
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
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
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
  return { out, add, begin, finish };
}

const ANCHORS = [
  ["#7a3e72", "#a85a80", "#b85e80", "#c25a7a", "#e0707a", "#f5886c", "#ff9c64", "#ffb060", "#ffc470", "#ffd488", 16],
  ["#fff6d8", "#ffe6a0", "#ffd27a", 3],
  ["#5a2a52", "#6e3258", "#84405e", 3],
  ["#2a0c12", "#3e1218", "#5a1a1c", "#7a2420", "#a03224", 6],
  ["#ffbe7a", "#f59a6c", "#e07a6a", "#c0606a", "#9a4a64", "#74385a", "#52284a", 12],
  ["#ffcf7a", "#f8b060", "#f0a070", 3],
  ["#1a0a14", "#24101c", 2],
  ["#ffe8d0", "#f8c8b0", 2],
  ["#9a4a6a", "#b85a70", 2],
];
const PAL = buildPalette(ANCHORS);

const meta = {
  slug: "sea-torii-sunset", name: "Sea Torii Sunset", category: "landscapes",
  note: "A shrine gate stands in the sea as the sun sets between its posts, with waves rolling in and gulls crossing the sky.",
  tags: ["sunset", "japan", "torii", "sea", "waves", "birds", "halftone", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, ISLE = 1, SEA = 2, GATE = 3, ROCK = 4;
const HOR = 58, CX = 96, BASE = 88;

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  const SUN = [CX, 51], SUNR = 9;
  // 1. sky: purple overhead to gold at the horizon, warm glow round the sun
  for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#a85a80"], [0.2, "#b85e80"], [0.38, "#c25a7a"], [0.55, "#e0707a"], [0.7, "#f5886c"], [0.84, "#ff9c64"], [1, "#ffb060"]], y / HOR);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.6);
    c = mix(c, hex("#ffc470"), clamp(1 - d / 64) * 0.6);
    put(x, y, c, SKY);
  }
  // thin static cloud bars catching the light
  const bars = [[40, 30, 46], [150, 24, 38], [118, 38, 30], [20, 44, 34], [170, 46, 26]];
  for (const [cx, cy, L] of bars) for (let x = cx - L / 2; x < cx + L / 2; x++) {
    const a = clamp(1 - Math.abs(x - cx) / (L / 2)) * 1.6, w = Math.round(1 + a);
    for (let y = cy; y < cy + w; y++) { const i = (y * W + Math.round(x)) * 3; if (x >= 0 && x < W) put(x, y, mix([rgb[i], rgb[i + 1], rgb[i + 2]], Math.abs(cx - CX) < 40 ? hex("#ffd488") : hex("#9a4a6a"), clamp(a) * 0.6), SKY); }
  }
  // 2. far islands on the horizon
  const isle = (x) => {
    const l = 50 + (x / 52) ** 2 * 7 - 2 * fbm(x / 9, 3, 3, 5), r = 52 + ((W - x) / 46) ** 2 * 6 - 2 * fbm(x / 8, 7, 3, 9);
    return Math.min(x < 60 ? l : 99, x > 140 ? r : 99);
  };
  for (let x = 0; x < W; x++) for (let y = Math.floor(isle(x)); y < HOR; y++) put(x, y, mix(hex("#84405e"), hex("#5a2a52"), clamp((y - isle(x)) / 5)), ISLE);
  // 3. sea, warm near the horizon and dark close in, with the sun's path
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y - HOR) / (H - HOR);
    let c = ramp([[0, "#ffbe7a"], [0.12, "#f59a6c"], [0.3, "#e07a6a"], [0.55, "#c0606a"], [0.8, "#9a4a64"], [1, "#74385a"]], k);
    const sd = Math.abs(x - CX) / (6 + k * 26), band = noise2(x / 7, y * 0.9, 3);
    if (sd < 1) c = mix(c, hex("#ffcf7a"), (1 - sd * sd) * (band > 0.4 ? 0.8 : 0.35) * (1 - k * 0.4));
    put(x, y, c, SEA);
  }
  // 4. the gate: two posts, the lower beam, the centre strut and the curved top beams
  const gateCol = (x, y) => (noise2(x / 2, y / 2, 4) > 0.75 ? hex("#3e1218") : hex("#2a0c12"));
  const rect = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, gateCol(x, y), GATE); };
  for (const px of [76, 116]) for (let y = 22; y <= BASE; y++) { const w = 3 + (y - 22) / 60; for (let x = Math.round(px - w); x <= Math.round(px + w - 1); x++) put(x, y, gateCol(x, y), GATE); }
  rect(62, 33, 130, 36);      // lower beam
  rect(94, 22, 98, 33);       // centre strut
  for (let x = 54; x <= 138; x++) {
    const u = Math.abs(x - CX) / 42, lift = Math.pow(u, 3) * 5;
    for (let y = Math.round(15 - lift); y <= Math.round(19 - lift * 0.8); y++) put(x, y, gateCol(x, y), GATE);  // top beam
    if (u < 0.88) for (let y = 20; y <= 22; y++) put(x, y, gateCol(x, y), GATE);                                  // second beam
  }
  // red rim light on the sun-facing edges
  for (let y = 14; y <= BASE; y++) for (let x = 54; x <= 138; x++) {
    const i = y * W + x;
    if (layer[i] === GATE && (layer[i - 1] !== GATE || layer[i + 1] !== GATE) && Math.hypot(x - SUN[0], y - SUN[1]) < 46) put(x, y, hex("#7a2420"), GATE);
  }
  // reflection of the posts below the waterline, wavering
  for (let y = BASE + 1; y < H; y++) for (const px of [76, 116]) {
    const wob = Math.round(Math.sin(y * 1.3) * 1.2);
    for (let x = px - 3; x <= px + 3; x++) { const i = (y * W + x + wob) * 3; put(x + wob, y, mix([rgb[i], rgb[i + 1], rgb[i + 2]], hex("#24101c"), 0.65), SEA); }
  }
  // 5. shore rocks in the bottom corners
  const rockL = [[0, 84], [10, 82], [22, 88], [34, 92], [46, 100], [52, H], [0, H]];
  const rockR = [[W, 92], [182, 90], [172, 96], [160, 102], [154, H], [W, H]];
  for (let y = 80; y < H; y++) for (let x = 0; x < W; x++) if (inPoly(x + 0.5, y + 0.5, rockL) || inPoly(x + 0.5, y + 0.5, rockR)) {
    const n = fbm(x / 4, y / 4, 3, 11);
    put(x, y, n > 0.58 ? hex("#3e1218") : hex("#1a0a14"), ROCK);
  }

  const F = makeFrame(rgb, layer, PAL);
  const { add } = F;
  const waves = Array.from({ length: 11 }, (_, i) => ({ ph: i / 11, s: i * 3.7 }));
  const gulls = Array.from({ length: 6 }, (_, i) => ({ dx: i * 7 + (i % 2) * 3, dy: (i % 3) * 3 - i, ph: i * 1.1 }));
  const DARK = hex("#24101c"), TROUGH = hex("#74385a");

  return (t) => {
    F.begin();
    // the sun, cut by the horizon
    for (let y = SUN[1] - SUNR; y <= SUN[1] + SUNR; y++) for (let x = SUN[0] - SUNR; x <= SUN[0] + SUNR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SUNR) add(x, y, d < SUNR - 2 ? hex("#fff6d8") : hex("#ffe6a0"), 1, SKY);
    }
    // waves rolling in: crest lines move down the sea, spreading as they come near
    for (const wv of waves) {
      const p = (wv.ph + t * 0.045) % 1, yb = HOR + 1 + (H - HOR) * Math.pow(p, 1.7);
      const amp = 0.3 + p * 2.2, thick = p > 0.55 ? 2 : 1;
      for (let x = 0; x < W; x++) {
        const y = Math.round(yb + Math.sin(x * (0.16 - p * 0.1) + wv.s + t * 0.4) * amp);
        const brk = noise2(x / (4 + p * 10), wv.s, 7);
        if (brk < 0.3) continue;
        const sun = clamp(1 - Math.abs(x - CX) / (10 + p * 30));
        const lc = mix(hex("#ffc89a"), hex("#ffe6a0"), sun);
        for (let k = 0; k < thick; k++) add(x, y - k, lc, 0.55 + p * 0.35, SEA);
        add(x, y + 1, TROUGH, 0.45 + p * 0.3, SEA);
        if (p > 0.6) add(x, y + 2, TROUGH, 0.4, SEA);
      }
    }
    // foam rings at the posts and along the rocks
    for (const px of [76, 116]) for (let k = 0; k < 2; k++) {
      const p = (t * 0.5 + k * 0.5) % 1, r = 4 + p * 9;
      for (let x = Math.round(px - r); x <= px + r; x++) add(x, BASE + 1 + Math.round(p * 2), hex("#ffe8d0"), (1 - p) * 0.8, SEA);
    }
    for (let x = 0; x < W; x++) {
      const surf = 0.5 + 0.5 * Math.sin(t * 0.9 + x * 0.05);
      for (let y = 80; y < H; y++) { const i = y * W + x; if (layer[i] === ROCK) { if (layer[i - W] !== ROCK && surf > 0.45) add(x, y - 1, hex("#f8c8b0"), surf * 0.7, SEA); break; } }
    }
    // gulls crossing right to left
    const gt = ((t + 1) % 26) / 26, gx = lerp(W + 20, -50, gt), gy = 22 + Math.sin(gt * 7) * 3;
    for (const b of gulls) {
      const x = Math.round(gx + b.dx), y = Math.round(gy + b.dy + Math.sin(t * 1.5 + b.ph)), f = Math.sin(t * 7 + b.ph);
      const up = f > 0.3 ? -1 : f < -0.3 ? 1 : 0;
      add(x, y, DARK, 1, SKY); add(x - 1, y + Math.min(0, up), DARK, 1, SKY); add(x + 1, y + Math.min(0, up), DARK, 1, SKY);
      add(x - 2, y + up, DARK, 1, SKY); add(x + 2, y + up, DARK, 1, SKY);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"slot-canyon-light":()=>{
/* slot-canyon-light: inside a narrow sandstone slot canyon, swirling walls lit orange and violet, a shaft of sunlight with dust falling through it, hand-built.
 * Painted once: the sliver of sky far above, the flowing sandstone walls in waves of orange, pink and
 * violet, darker in the depths, and the sand floor. Each frame moves the light beam slowly across, sifts
 * sand falling through it and floats dust in the air. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, WALL = 2, FLOOR = 3;

const base = new Canvas();
// the walls: flowing bands that swirl, glowing where reflected light hits, dark in the deepest folds
base.fill((x, y) => {
  const u = x / W, v = y / H;
  const flow = Math.sin(u * 9 + Math.sin(v * 5 + u * 3) * 2.2 + fbm(u * 3, v * 3, 3, 4) * 3);
  const depth = Math.abs(u - 0.5 - Math.sin(v * 4) * 0.06) * 2; // the open slot runs down the middle
  const glow = clamp(1 - depth * 1.1) * clamp(1.2 - v * 0.8);
  let c = mix(hex("#ff9a5a"), hex("#c85a6a"), clamp(flow * 0.5 + 0.5));
  c = mix(c, hex("#ffd8a0"), clamp(glow * 0.75));
  c = mix(c, hex("#3a1a2e"), clamp(depth - 0.5) * 1.2 * (0.6 + 0.4 * (flow * 0.5 + 0.5)));
  return c;
}, WALL);
// the sliver of sky at the top of the slot
for (let y = 0; y < 18; y++) { const cx = 96 + Math.sin(y * 0.3) * 6, w = 6 - y * 0.3; if (w > 0) base.rect(cx - w, y, cx + w, y + 1, mix(hex("#ffffff"), hex("#8ac8f0"), y / 18), SKY); }
// the sand floor
base.rect(0, 94, W, H, (x, y) => mix(hex("#e8a070"), hex("#8a4a3a"), clamp((y - 94) / 14 + Math.abs(x - 96) / 200 + noise2(x / 4, y, 3) * 0.2)), FLOOR);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 54, extras: ["#fff4d8", "#ffe8c0"] });

const meta = {
  slug: "slot-canyon-light",
  name: "Slot Canyon Light",
  category: "landscapes",
  note: "Inside a narrow sandstone slot canyon the swirling walls glow orange and violet as a shaft of sunlight slides across with sand sifting down through it.",
  tags: ["antelope-canyon", "slot-canyon", "arizona", "light-beam", "sandstone", "wonder", "halftone", "desert"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the beam: a slanted shaft from the slot to the floor, sliding slowly with the sun (40 s)
    const p = (t % 40) / 40, bx = lerp(80, 112, 0.5 - 0.5 * Math.cos(p * Math.PI * 2));
    for (let y = 10; y < 100; y++) {
      const cx = bx + (y - 10) * 0.12, w = 2.2 + (y - 10) * 0.04;
      for (let x = Math.floor(cx - w); x <= cx + w; x++) f.add(x, y, "#fff4d8", (1 - Math.abs(x - cx) / (w + 1)) * 0.6);
    }
    f.ellipse(bx + 11, 98, 7, 1.6, "#ffe8c0");
    // sand sifting down through the beam, catching the light
    for (let i = 0; i < 40; i++) {
      const r = Math.sin(i * 12.9898) * 43758.5453, u = r - Math.floor(r);
      const y = ((u * 90 + t * (10 + (i % 5) * 3)) % 90) + 10, x = bx + (y - 10) * 0.12 + Math.sin(i * 7.7) * 2;
      f.add(x, y, "#ffffff", 0.8);
    }
    // dust motes drifting in the shade
    for (let i = 0; i < 24; i++) { const x = (i * 37 + t * 2) % W, y = 20 + ((i * 53) % 70) + Math.sin(t * 0.5 + i) * 2; f.add(x, y, "#ffe8c0", 0.35); }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"snowy-cabin":()=>{
/* snowy-cabin: a log cabin in snowy woods at dusk, warm window, chimney smoke and falling snow. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#121638", "#2c2c62", "#5a4280", "#a8608a", "#f0967a"], 10));
const SNOW = grp(gradient(["#3a4878", "#6a7cb0", "#a8b8e0", "#e4ecff"], 8));
const WARM = grp(gradient(["#a8708a", "#e8a070", "#ffd08a"], 4));
const PINE = grp(["#07121a", "#10242a", "#1c3a38"]);
const LOG = grp(gradient(["#2a140c", "#4a2614", "#6e3a1c", "#8a5028"], 5));
const ROOF = grp(["#22141a", "#3a2024"]);
const WIN = grp(gradient(["#d87a20", "#ffb040", "#ffe08a"], 4));
const STONE = grp(["#3a3a48", "#5a5a6a"]);
const SMOKE = grp(gradient(["#5a5878", "#8a86a8", "#b8b4cc"], 5));
const FLAKE = grp(["#c8d4f0", "#ffffff"]);

const meta = {
  slug: "snowy-cabin",
  name: "Snowy Cabin",
  category: "landscapes",
  note: "A log cabin glows in snowy woods at dusk while chimney smoke curls up and snow keeps falling.",
  tags: ["winter", "snow", "cabin", "cozy", "christmas", "wallpaper"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const GROUND = 20;

function pine(g, px, base, h, shade) {
  for (let j = 0; j < h; j++) {
    const y = base - j, rel = (h - j) / h;
    const half = Math.floor(rel * h * 0.42 * (0.75 + 0.25 * ((h - j) % 3) / 2));
    for (let i = -half; i <= half; i++) {
      const snowy = ((h - j) % 3 === 0 && i < half - 1) || j === h - 1;
      g.set(px + i, y, snowy ? "▓" : "█", snowy ? SNOW(0.55 + shade * 0.3) : PINE(i < 0 ? 0 : 1));
    }
  }
  g.set(px, base + 1, "█", LOG(0)); g.set(px, base, "█", LOG(0));
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(17);
  const stars = Array.from({ length: 25 }, () => [Math.floor(r() * cols), Math.floor(r() * 7), r() * TAU]);
  const backPines = [];
  for (let x = 1; x < cols; x += 3 + Math.floor(r() * 4)) if (x < 30 || x > 66) backPines.push([x, 4 + Math.floor(r() * 4)]);
  const flakes = Array.from({ length: 150 }, () => [r() * cols, r() * rows, 1.5 + r() * 2.5, r() * TAU, r() < 0.35 ? 1 : 0]);
  const CX0 = 34, CX1 = 62, WALL = 23, FLOOR = 31;
  const winX = 39, winW = 8, winY = 25, doorX = 51;

  return (t) => {
    g.clear();
    const flick = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 2.3);
    // dusk sky
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(Math.pow(y / GROUND, 1.3) + (fbm(x * 0.04 - t * 0.03, y * 0.25, 3, 2) - 0.5) * 0.3);
      g.set(x, y, v > 0.35 ? "█" : "▓", SKY(v));
    }
    for (const [x, y, p] of stars) if (Math.sin(t * 1.5 + p) > -0.2) g.set(x, y, "·", FLAKE(1));
    // far snowy hill line
    for (let x = 0; x < cols; x++) {
      const top = GROUND - 3 - 3 * fbm(x * 0.05, 1, 3, 8);
      for (let y = Math.ceil(top); y < GROUND; y++) g.set(x, y, "█", SNOW(0.35 + (y - top) * 0.06));
    }
    for (const [x, h] of backPines) pine(g, x, GROUND, h, 0.2);
    // snowy ground with a warm pool of light under the window
    for (let y = GROUND; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.08, y * 0.3, 3, 4);
      const spill = Math.exp(-(((x - winX - winW / 2) / 10) ** 2) - ((y - 33) / 3) ** 2) * flick;
      if (spill > 0.3 && y > FLOOR) g.set(x, y, spill > 0.6 ? "█" : "▓", WARM(spill));
      else g.set(x, y, n > 0.55 ? "▓" : "█", SNOW(clamp(0.45 + (y - GROUND) * 0.03 + (n - 0.5) * 0.7)));
    }
    // cabin walls of stacked logs
    for (let y = WALL; y <= FLOOR; y++) for (let x = CX0; x <= CX1; x++) {
      const end = x === CX0 || x === CX1;
      const v = ((y - WALL) % 2 ? 0.3 : 0.65) + noise2(x * 0.4, y, 5) * 0.3;
      g.set(x, y, end ? "●" : (y - WALL) % 2 ? "═" : "█", LOG(end ? 0.9 : v));
    }
    // roof with a thick snow load
    for (let j = 0; j < 8; j++) {
      const y = WALL - 1 - j, inset = j * 2;
      for (let x = CX0 - 3 + inset; x <= CX1 + 3 - inset; x++) {
        const snowDepth = j >= 5 || x < CX0 - 1 + inset || x > CX1 + 1 - inset || j === 0;
        if (j === 0) g.set(x, y, "▀", ROOF(1));
        else g.set(x, y, snowDepth || noise2(x * 0.5, j, 3) > 0.35 ? "█" : "▓", snowDepth || noise2(x * 0.5, j, 3) > 0.35 ? SNOW(0.7 + j * 0.04) : ROOF(0));
      }
    }
    // icicles along the eave
    for (let x = CX0 - 2; x <= CX1 + 2; x += 3) g.set(x, WALL, "▼", SNOW(0.9));
    // chimney
    for (let y = WALL - 9; y < WALL - 3; y++) for (let x = 55; x <= 57; x++) g.set(x, y, (x + y) % 2 ? "▓" : "█", STONE((x + y) % 2));
    g.text(55, WALL - 10, "▄▄▄", SNOW(1));
    // window and door
    for (let y = winY; y < winY + 4; y++) for (let x = winX; x < winX + winW; x++) {
      const bar = x === winX + winW / 2 || y === winY + 2;
      g.set(x, y, bar ? (x === winX + winW / 2 && y === winY + 2 ? "┼" : x === winX + winW / 2 ? "│" : "─") : "█", bar ? LOG(0) : WIN(clamp(flick * 0.8 + noise2(x, y + t * 3, 2) * 0.3)));
    }
    for (let y = winY - 1; y < FLOOR + 1; y++) for (let x = doorX; x < doorX + 6; x++) g.set(x, y, x === doorX + 4 && y === winY + 3 ? "•" : "▓", x === doorX + 4 && y === winY + 3 ? WIN(1) : LOG(0.1));
    // smoke drifting from the chimney
    for (let y = 0; y < WALL - 10; y++) {
      const up = WALL - 11 - y, cx = 56 + up * 0.9 + Math.sin(t * 0.8 + y * 0.4) * (0.5 + up * 0.15), w = 1 + up * 0.35;
      for (let x = Math.floor(cx - w * 2); x <= cx + w * 2; x++) {
        const n = fbm(x * 0.2 - t * 0.3, y * 0.4 + t * 0.9, 3, 9);
        const dd = n * 1.2 - Math.abs(x - cx) / (w * 2) - up * 0.025;
        if (dd > 0.1) g.set(x, y, sh(0.3 + dd * 1.5), SMOKE(clamp(dd * 1.4)));
      }
    }
    // foreground pines frame the cabin
    pine(g, 6, rows - 3, 22, 0.4); pine(g, 18, rows - 1, 15, 0.3); pine(g, 86, rows - 2, 24, 0.4); pine(g, 74, rows - 4, 13, 0.3);
    // snowfall
    for (const [x0, y0, sp, ph, big] of flakes) {
      const y = (y0 + t * sp) % rows;
      const x = (((x0 + Math.sin(t * 0.9 + ph) * 1.5 + t * 0.6) % cols) + cols) % cols;
      g.set(x, y, big ? "●" : "•", FLAKE(big));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"stilt-village-sunset":()=>{
/* stilt-village-sunset: a fishing village of thatched huts on stilts over still water at sunset, hand-built.
 * A static scene (sky, low sun, hills, the water with its reflected sky and sun
 * path, huts, stilts, boardwalk and a palm) is painted once; each frame adds
 * ripple lines, two boats rowing home with their wakes, cooking smoke and birds. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ANCHORS = [
  ["#b84e48", "#d86a4e", "#ec8a56", "#f6a862", "#ffc884", 9],
  ["#ffe0a0", "#fff0c8", "#fffbe8", 3],
  ["#8e4466", "#ac5468", "#cc726c", 3],
  ["#6a3e60", "#7a4a6a", "#8e5a76", 3],
  ["#4e2a48", "#6e3854", "#944a5c", "#bc6460", "#d88262", "#f0a070", 9],
  ["#f2b46a", "#ffd48c", 2],
  ["#1a0c16", "#2a1420", "#3c2030", 3],
  ["#9a7a8e", "#b494a0", "#caa8aa", 3],
  ["#ffb050", 1],
  ["#e09078", "#f2b48a", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "stilt-village-sunset", name: "Stilt Village Sunset", category: "landscapes",
  note: "Thatched huts stand on stilts over calm water as the sun sets, while two fishing boats row home, smoke rises and birds fly over.",
  tags: ["sunset", "village", "fishing", "boats", "water", "halftone", "wallpaper", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";
const SKY = 1, HILL = 2, WATER = 3, HUT = 4;

const C = Object.fromEntries(Object.entries({
  sun: "#fffbe8", sun2: "#fff0c8", glow: "#ffe0a0", cl: "#8e4466", cl2: "#ac5468", cl3: "#cc726c", hill: "#7a4a6a", hill2: "#6a3e60",
  w0: "#4e2a48", w1: "#6e3854", w2: "#944a5c", path: "#f2b46a", path2: "#ffd48c", sil: "#1a0c16", sil2: "#2a1420", sil3: "#3c2030",
  smoke: "#9a7a8e", smoke2: "#b494a0", win: "#ffb050",
}).map(([k, v]) => [k, hex(v)]));

const HOR = 60;

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H);
  const put = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };
  const SUN = [132, 52], SR = 8;
  const skyAt = (x, y) => {
    const v = y / HOR;
    let c = v < 0.55 ? mix(hex("#b84e48"), hex("#ec8a56"), v / 0.55) : mix(hex("#ec8a56"), hex("#ffc884"), (v - 0.55) / 0.45);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    return mix(c, C.glow, clamp(1 - (d - SR) / 36) ** 1.6 * 0.7);
  };
  // 1. sky, sun, long cloud bands
  for (let y = 0; y < HOR; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    put(x, y, d < SR ? (d < SR - 1.5 ? C.sun : C.sun2) : skyAt(x, y), SKY);
  }
  // 2. low hills on the horizon, left and far right
  for (let x = 0; x < W; x++) {
    const top = HOR - Math.max(0, 7 * Math.sin((x - 10) / 34) + 3 * fbm(x / 9, 1, 3, 5) - 1) - (x > 160 ? (x - 160) * 0.12 : 0);
    for (let y = Math.floor(top); y < HOR; y++) put(x, y, y < top + 2 ? C.hill : C.hill2, HILL);
  }
  // 3. water: reflected sky, darker and deeper toward the viewer, with a sun path
  const base = new Float32Array(W * H * 3);
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HOR) / (H - HOR);
    let c = mix(skyAt(x, HOR - 1 - (y - HOR) * 0.9), C.w1, 0.15 + v * 0.45);
    const pw = 5 + v * 14, dx = Math.abs(x - SUN[0]);
    const streak = dx < pw && noise2(x / 6, y * 1.7, 3) > 0.35 + dx / pw * 0.5;
    if (streak) c = v < 0.35 ? C.path2 : C.path;
    put(x, y, c, WATER);
    const i = (y * W + x) * 3; base[i] = c[0]; base[i + 1] = c[1]; base[i + 2] = c[2];
  }
  // 4. the village: huts on stilts, boardwalk, a palm
  const hutShapes = [];
  const hut = (x0, x1, floor, wallH, roofH, stiltTo, winX) => {
    const cx = (x0 + x1) / 2, roofBase = floor - wallH;
    for (let y = roofBase; y < floor; y++) for (let x = x0; x <= x1; x++) put(x, y, x < x0 + 2 ? C.sil3 : C.sil2, HUT);
    for (let y = roofBase - roofH; y <= roofBase; y++) {
      const v = (roofBase - y) / roofH, hw = (x1 - x0) / 2 + 3 - v * ((x1 - x0) / 2 + 2);
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) put(x, y, C.sil, HUT);
    }
    for (let x = x0 - 2; x <= x1 + 2; x++) put(x, floor, C.sil, HUT);
    for (let x = x0; x <= x1; x += 4) for (let y = floor; y <= stiltTo; y++) put(x, y, C.sil, HUT);
    if (winX !== undefined) for (let y = floor - wallH + 2; y < floor - 1; y++) for (let x = winX; x < winX + 3; x++) put(x, y, C.win, HUT);
    hutShapes.push([cx, roofBase - roofH]);
  };
  hut(4, 36, 76, 12, 15, 92, 24);
  hut(46, 66, 68, 8, 10, 79, 57);
  hut(72, 88, 66, 7, 8, 75);
  hut(94, 106, 64, 5, 6, 70, 99);
  // boardwalk joining them
  for (let x = 36; x <= 96; x++) {
    const y = Math.round(x < 46 ? lerp(76, 70, (x - 36) / 10) : x < 72 ? 70 : lerp(68, 65, (x - 72) / 24));
    put(x, y, C.sil, HUT);
    if (x % 5 === 0) for (let yy = y; yy < y + 7 - (x - 36) * 0.05; yy++) put(x, yy, C.sil, HUT);
  }
  // palm leaning over the near hut
  const px = (s) => lerp(40, 30, s) + Math.sin(s * 2.4) * 4, py = (s) => lerp(92, 22, s);
  for (let s = 0; s <= 1; s += 0.01) for (let k = -1; k <= 0; k++) put(px(s) + k, py(s), C.sil, HUT);
  const TX = px(1), TY = py(1);
  for (const [ang, len] of [[-2.7, 20], [-2.2, 17], [-0.5, 21], [-0.1, 18], [-1.6, 9], [0.4, 15], [2.7, 15]]) {
    for (let s = 0; s <= 1; s += 0.02) {
      const x = TX + Math.cos(ang) * len * s, y = TY + Math.sin(ang) * len * s * 0.8 + s * s * len * 0.45;
      put(x, y, C.sil, HUT); if (s < 0.75) put(x, y + 1, C.sil, HUT);
    }
  }
  // reflections of huts and stilts in the water below them
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (mask[i] !== WATER) continue;
    for (let k = 1; k < 20; k++) {
      const sy = y - k * 2; if (sy < HOR) break;
      const j = sy * W + x;
      if (mask[j] === HUT && mask[(sy + 1) * W + x] === WATER && y - sy < 22) {
        const c = mix(base.subarray(i * 3, i * 3 + 3), C.sil2, 0.65);
        put(x, y, c, WATER); base[i * 3] = c[0]; base[i * 3 + 1] = c[1]; base[i * 3 + 2] = c[2];
        break;
      }
    }
  }

  const out = new Float32Array(W * H * 3), adj = new Int8Array(W * H), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };
  const birds = [[0, 0, 0], [-4, -2, 1], [-4, 2, 2], [-8, -4, 0.5], [-8, 4, 1.5], [-12, 6, 2.5]];
  const chimneys = [[20, 46], [56, 49]];

  return (t) => {
    out.set(rgb); adj.fill(0);
    const add = (x, y, c, a, only, lv) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (only && mask[i] !== only) return;
      if (!only && mask[i] === HUT) return;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
      if (lv) adj[i] = lv;
    };
    // drifting cloud bands
    const clouds = [[0.15, 70, 14, 1.2, C.cl, 0.5], [0.7, 90, 24, 1.6, C.cl2, 0.8], [0.45, 60, 36, 1, C.cl3, 0.65], [0.95, 50, 8, 0.9, C.cl, 0.4]];
    for (const [u, L, cy, th, col, sp] of clouds) {
      const span = W + L * 2, cx = ((((u * W - t * sp) % span) + span) % span) - L;
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.12 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.4 * (0.4 + along)));
        if (a > 0.05) add(x, y, col, a * 0.85, SKY);
      }
    }
    // ripple lines sliding toward the viewer, darker troughs on the water
    for (let y = HOR + 1; y < H; y++) {
      const ph = 40 / (y - HOR + 4) - t * 0.5, s = Math.sin(ph * 6.28 + noise2(0, y, 2) * 2);
      if (s < 0.82) continue;
      for (let x = 0; x < W; x++) {
        if (noise2(x / 9 + y, t * 0.4, 6) < 0.45) continue;
        add(x, y, C.w1, 0.4, WATER, -1);
      }
    }
    // two boats rowing home toward the village, the near one larger, each with a V wake
    const boats = [[40, 92, 1.0, 0], [60, 72, 0.55, 22]];
    for (const [period, by, sc, off] of boats) {
      const u = ((t + off) % period) / period, bx = lerp(W + 30, 60, u);
      const L = Math.round(22 * sc);
      for (let k = 1; k < 30 * sc; k++) {
        const wy = Math.round(by + 1 + k * 0.12 * sc * 3), spread = k * 0.9;
        if (wy >= H) break;
        add(bx + L / 2 + k * 1.6, wy - Math.round(k * 0.25 * sc), C.w2, 0.6 * (1 - k / (30 * sc)), WATER, 1);
        add(bx + L / 2 + k * 1.6, by + 1 + Math.round(k * 0.12 * sc), C.w1, 0.5 * (1 - k / (30 * sc)), WATER);
      }
      for (let x = 0; x < L; x++) {
        const curve = Math.round(((x - L / 2) / (L / 2)) ** 2 * 2 * sc);
        for (let y = by - Math.round(2 * sc) + curve; y <= by; y++) add(bx + x, y, C.sil, 1);
      }
      // rower standing at the stern, pole sweeping
      const rx = bx + L - 4 * sc, hgt = Math.round(9 * sc);
      for (let y = by - hgt; y < by - 1; y++) add(rx, y, C.sil, 1);
      add(rx, by - hgt - 1, C.sil, 1); add(rx + 1, by - hgt, C.sil, 1); add(rx - 1, by - hgt, C.sil, 1);
      const sw = Math.sin(t * 1.6 + off) * 0.5;
      for (let s = 0; s < 14 * sc; s++) add(rx + 1 + s * (0.5 + sw * 0.3), by - hgt + 2 + s, C.sil, 1);
      // seated fisher at the bow
      for (let y = by - Math.round(4 * sc); y < by - 1; y++) add(bx + 5 * sc, y, C.sil, 1);
    }
    // cooking smoke from two roofs, rising and leaning with the breeze
    for (const [cx, cy] of chimneys) for (let k = 0; k < 16; k++) {
      const a = ((t * 0.5 + k / 16) % 1), y = cy - a * 30, x = cx + a * a * 18 + Math.sin(a * 6 + t * 0.7) * 1.5;
      const r = 1 + a * 3.5, al = (1 - a) * 0.55;
      for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
        const d = Math.hypot(xx - x, yy - y);
        if (d < r) add(xx, yy, a < 0.4 ? C.smoke : C.smoke2, al * clamp(r - d), SKY);
      }
    }
    // birds flying home in a loose V
    const bt = (t % 24) / 24, fx = lerp(-20, W + 30, bt), fy = 18 + Math.sin(bt * 5) * 3;
    for (const [dx, dy, ph] of birds) {
      const x = Math.round(fx + dx), y = Math.round(fy + dy), up = Math.sin(t * 8 + ph) > 0;
      add(x, y, C.sil, 1, SKY); add(x - 1, y + (up ? -1 : 0), C.sil, 1, SKY); add(x + 1, y + (up ? -1 : 0), C.sil, 1, SKY);
    }

    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12) + adj[y * W + x], 2, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"stone-pillar-forest":()=>{
/* stone-pillar-forest: towering sandstone pillars crowned with pines rising out of a sea of cloud, a cable car crossing, hand-built.
 * Painted once: the bright sky, ranks of pillars from faint and far to tall and near, striated and
 * cracked, pines clinging to their tops and ledges, and the sea of cloud filling the gorges. Each frame
 * flows the clouds between the pillars, runs a cable car along its line and flies birds through the gaps. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, pine, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PILLAR = 2, CLOUD = 3, PINE = 4;

const base = new Canvas();
base.sky([[0, "#7aaad8"], [0.6, "#c8dcec"], [1, "#eef4f4"]], SKY, 0, H);
const R = rng(12);
// the pillars, far to near: tall columns, lit on the left, vertical striations, crack bands, pines on top
for (const [far, n, top0, bottom] of [[0.85, 16, 30, 80], [0.6, 10, 18, 92], [0.3, 7, 8, 108], [0, 4, -4, 108]]) {
  const lit = mix(hex("#e0c8a8"), hex("#c8d4e0"), far), sh = mix(hex("#8a7a6a"), hex("#a8b4c4"), far);
  for (let i = 0; i < n; i++) {
    const cx = ((i + R()) / n) * W, w = (4 + R() * 6) * (1.6 - far), top = top0 + R() * 20 * (1 - far * 0.3);
    for (let x = Math.floor(cx - w / 2); x <= cx + w / 2; x++) {
      const u = (x - cx + w / 2) / w, t0 = top + Math.abs(u - 0.5) * 4 + fbm(x / 2, i, 2, i) * 3;
      for (let y = Math.floor(t0); y < bottom; y++) {
        const crack = Math.abs(Math.sin(y * 0.35 + i * 2)) < 0.08 || noise2(x / 1.5, y / 8, i) > 0.7;
        base.put(x, y, mix(mix(lit, sh, clamp(u * 0.9 + Math.sin(x * 2.1) * 0.08)), sh, crack ? 0.6 : 0), PILLAR);
      }
    }
    // pines along the crown
    for (let k = 0; k < w; k += 2) pine(base, cx - w / 2 + k, top + Math.abs(k / w - 0.5) * 4 + 2, 3 + ((k + i) % 3) * (2 - far), far > 0.5 ? "#8aa494" : "#3a6a3a", PINE);
  }
  // cloud filling the gorges in front of this rank
  for (let y = bottom - 18; y < H; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 14, y / 5 + far * 9, 3, 7 + far * 10), a = clamp((y - bottom + 18) / 14) * clamp((n - 0.32) * 2.6);
    if (a > 0.02) base.add(x, y, "#f8fafc", a, undefined);
  }
}
for (let i = 0; i < W * H; i++) if (base.mask[i] === 0) base.mask[i] = CLOUD;

balance(base, 0.45);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#2a2a2a", "#e86a4a", "#f2c84a", "#4a4a4a"] });

const meta = {
  slug: "stone-pillar-forest",
  name: "Stone Pillar Forest",
  category: "landscapes",
  note: "Towering sandstone pillars crowned with pines rise out of a sea of cloud that flows between them, a cable car gliding across the gorge and birds threading the gaps.",
  tags: ["zhangjiajie", "pillars", "sandstone", "sea-of-clouds", "cable-car", "mountains", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 58, y1: 96, c: "#ffffff", a: 0.7, speed: 0.08, scale: 30, cut: 0.4 });
    mist(f, t, { y0: 84, y1: H, c: "#ffffff", a: 0.6, speed: 0.12, scale: 24, cut: 0.38, seed: 8 });
    // the cable car's line across the gorge, the cabin running along it (20 s each way)
    f.line(0, 22, W, 40, "#4a4a4a", 1);
    const p = (t % 40) / 20, u = p < 1 ? p : 2 - p, x = lerp(10, W - 14, u), y = lerp(22, 40, x / W);
    f.line(x + 2, y, x + 2, y + 4, "#4a4a4a", 1); f.rect(x - 1, y + 4, x + 6, y + 9, "#e86a4a"); f.rect(x, y + 5, x + 5, y + 7, "#f2c84a");
    birds(f, t, { n: 5, y: 48, period: 15, c: "#2a2a2a", spread: 1.2 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"summit-cloud-sea":()=>{
/* summit-cloud-sea: a snowy peak standing above a sea of cloud at sunrise, with a rope of climbers on a ridge, hand-built.
 * A static scene (dawn sky, rising sun, far peaks, the great peak with lit and
 * shadowed faces, the near snow ridge) is painted once; each frame adds the cloud
 * sea drifting below and the climbers walking the ridge into the cloud. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ANCHORS = [
  ["#3a5a9e", "#5470b0", "#8a88c4", "#d098b0", "#f4b098", "#ffd490", 10],
  ["#ffe8b0", "#fff6d8", "#fffdf0", 3],
  ["#e8a490", "#f0b8a0", "#f6c8b0", "#f8d2bc", 5],
  ["#3a4880", "#52609a", "#6c7ab0", "#8a94c4", 5],
  ["#1a1a30", "#2a2840", 2],
  ["#6a6aa0", "#8a86b8", "#a8a0cc", "#c8b4d4", "#e8c4c4", "#f8d4bc", 8],
  ["#0e0c1a", "#c03030", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "summit-cloud-sea", name: "Summit Above Clouds", category: "landscapes",
  note: "A snowy peak glows pink above a drifting sea of cloud at sunrise while a roped line of climbers walks the ridge below.",
  tags: ["mountain", "sunrise", "snow", "clouds", "climbers", "halftone", "hero", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";
const SKY = 1, FAR = 2, PEAK = 3, FORE = 4;

const C = Object.fromEntries(Object.entries({
  sun: "#fffdf0", sun2: "#fff6d8", glow: "#ffd08c", lit: "#f8d2bc", lit2: "#f0b8a0", lit3: "#e8a490", sh: "#8a94c4", sh2: "#6c7ab0", sh3: "#52609a", sh4: "#3a4880",
  rock: "#1a1a30", rock2: "#2a2840", c0: "#6a6aa0", c1: "#8a86b8", c2: "#a8a0cc", c3: "#c8b4d4", c4: "#e8c4c4", c5: "#f8d4bc", ink: "#0e0c1a", red: "#c03030",
}).map(([k, v]) => [k, hex(v)]));

const CLOUD_TOP = 64, TEXW = W * 3, TEXH = H - CLOUD_TOP + 4;

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H);
  const put = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };
  const SUN = [156, 60], SR = 8;

  // 1. dawn sky: deep blue overhead, rose then gold toward the horizon
  const stops = [[0, "#3a5a9e"], [0.3, "#5470b0"], [0.55, "#8a88c4"], [0.75, "#d098b0"], [0.9, "#f4b098"], [1, "#ffd490"]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = clamp(y / 66);
    let k = 1; while (k < stops.length - 1 && v > stops[k][0]) k++;
    let c = mix(hex(stops[k - 1][1]), hex(stops[k][1]), (v - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]));
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.4);
    c = mix(c, C.glow, clamp(1 - (d - SR) / 46) ** 1.6 * 0.75);
    put(x, y, d < SR ? (d < SR - 1.5 ? C.sun : C.sun2) : c, SKY);
  }
  // 2. far peaks poking through the cloud on the horizon
  for (const [px, ph, pw] of [[18, 50, 16], [40, 55, 12], [176, 54, 14], [120, 57, 10]]) {
    for (let y = ph; y < CLOUD_TOP + 4; y++) {
      const hw = (y - ph) * pw / 12;
      for (let x = Math.floor(px - hw); x <= px + hw; x++) put(x, y, x > px ? C.c4 : C.c1, FAR);
    }
  }
  // 3. the great peak: summit high left of centre, lit face right, shadow face left
  const S = [70, 12];
  const leftEdge = (y) => S[0] - (y - S[1]) * 1.1 - 6 * fbm(y / 6, 1, 3, 3) - Math.max(0, y - 40) * 0.5;
  const rightEdge = (y) => S[0] + (y - S[1]) * 1.0 + 5 * fbm(y / 5, 2, 3, 4) + Math.max(0, y - 40) * 0.3;
  const ridge = (y) => S[0] - (y - S[1]) * 0.25 + 3 * Math.sin(y / 7) + 2 * noise2(y / 3, 5, 6);
  for (let y = S[1]; y < H; y++) for (let x = Math.floor(leftEdge(y)); x <= rightEdge(y); x++) {
    if (x < 0 || x >= W) continue;
    let c;
    if (x > ridge(y)) {
      const u = (x - ridge(y)) / Math.max(1, rightEdge(y) - ridge(y));
      c = u < 0.5 ? mix(C.lit, C.lit2, u * 2) : mix(C.lit2, C.lit3, (u - 0.5) * 2);
      const gully = fbm(x / 4 + y / 9, y / 3, 3, 11);
      if (gully > 0.68) c = C.sh;
      else if (gully > 0.63) c = C.lit3;
    } else {
      const u = (ridge(y) - x) / Math.max(1, ridge(y) - leftEdge(y));
      c = mix(C.sh, C.sh3, u);
      const rk = fbm(x / 3 - y / 6, y / 4, 3, 13);
      if (rk > 0.66) c = C.rock2; else if (rk > 0.6) c = C.sh4;
    }
    put(x, y, c, PEAK);
  }
  // 4. the near snow ridge in the lower right, its crest rising then dropping into the cloud
  const crest = (x) => (x > 132 ? lerp(74, 98, (x - 132) / 60) : lerp(92, 74, (x - 96) / 36)) + 1.2 * noise2(x / 4, 9, 2);
  const FX = (x) => x;
  for (let x = 92; x < W; x++) {
    const top = crest(x);
    for (let y = Math.floor(top); y < H; y++) {
      const depth = y - top, n = noise2(x / 5, y / 3, 17);
      let c = depth < 2 ? C.lit : depth < 4 ? C.lit2 : mix(C.sh, C.sh3, clamp(depth / 26 + (n - 0.5) * 0.3));
      if (n > 0.86 && depth > 6) c = C.sh3;
      put(FX(x), y, c, FORE);
    }
  }
  // the climbers' path along the crest
  const path = [];
  for (let x = W + 8; x >= 92; x -= 0.5) path.push([x, crest(Math.min(W - 1, x))]);
  const plen = path.length;

  // cloud texture, wide and seamlessly wrapping, scrolled each frame
  const tex = new Float32Array(TEXW * TEXH);
  const f = (x, y) => fbm(x / 26, y / 13, 3, 71) * 0.82 + fbm(x / 8, y / 6, 2, 73) * 0.18;
  for (let y = 0; y < TEXH; y++) for (let x = 0; x < TEXW; x++) tex[y * TEXW + x] = ((TEXW - x) * f(x, y) + x * f(x - TEXW, y)) / TEXW;

  const out = new Float32Array(W * H * 3), adj = new Int8Array(W * H), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };
  const CL = [C.c0, C.c1, C.c2, C.c3, C.c4, C.c5];

  return (t) => {
    out.set(rgb); adj.fill(0);
    const add = (x, y, c, a, lv) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
      if (lv) adj[i] = lv;
    };
    // roped climbers walking the crest from the right, over the top and down into the cloud
    const P = 48, u = (t % P) / P;
    for (let k = 0; k < 5; k++) {
      const s = Math.floor((u * 1.3 - k * 0.036) * plen);
      if (s < 0 || s >= plen) continue;
      const [x, y] = path[s], bob = Math.sin(t * 4 + k * 1.3) > 0 ? 0 : 1;
      const cx = Math.round(x), by = Math.round(y) - 1;
      const jacket = k % 2 === 0 ? C.red : C.ink;
      add(cx, by, C.ink, 1, -1); add(cx + 1 + bob, by, C.ink, 1, -1); add(cx, by - 1, C.ink, 1, -1); add(cx + 1, by - 1, C.ink, 1, -1);
      for (let j = 2; j <= 5; j++) { add(cx, by - j, jacket, 1, -1); add(cx + 1, by - j, jacket, 1, -1); }
      for (let j = 3; j <= 5; j++) add(cx + 2, by - j, C.ink, 1, -1);
      for (let j = 6; j <= 7; j++) { add(cx, by - j, C.ink, 1, -1); add(cx + 1, by - j, C.ink, 1, -1); }
      add(cx - 1, by - 3 - bob, C.ink, 1, -1); add(cx - 2, by - 2 - bob, C.ink, 1, -1);
      if (k < 4) { const s2 = Math.floor((u * 1.3 - (k + 1) * 0.036) * plen); if (s2 >= 0 && s2 < plen) { const [x2, y2] = path[s2]; for (let q = 1; q < 4; q++) add(lerp(cx + 2, x2, q / 4), lerp(by - 3, y2 - 4, q / 4) + 0.5, C.ink, 0.7); } }
    }
    // the cloud sea, drifting left; lit pink-gold where it billows up, lavender in the hollows
    const off = Math.floor(t * 2.2);
    for (let y = CLOUD_TOP - 6; y < H; y++) {
      const ty = y - CLOUD_TOP + 4, row = Math.max(0, Math.min(TEXH - 1, ty)) * TEXW;
      const thr = 0.6 - (y - (CLOUD_TOP - 6)) * 0.016;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, m = mask[i];
        if (m === FORE && x > 112) continue;
        const tx = (x + off) % TEXW, d = tex[row + tx];
        const dUp = tex[Math.max(0, ty - 2) * TEXW + tx];
        const a = clamp((d - thr) * 9);
        if (a <= 0) continue;
        const light = clamp(0.62 + (d - dUp) * 9 - (y - CLOUD_TOP) / 110 + clamp(1 - Math.abs(x - SUN[0]) / 60) * 0.25);
        const c = CL[Math.min(5, 2 + Math.floor(light * 4))];
        const fa = m === FORE ? a * clamp((112 - x) / 14) : a;
        out[i * 3] = lerp(out[i * 3], c[0], fa); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], fa); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], fa);
      }
    }

    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12) + adj[y * W + x], 2, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"switchback-dusk-drive":()=>{
/* switchback-dusk-drive: cars on a switchback mountain road at dusk, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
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
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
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
  const put = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; rgb[i] = c[0]; rgb[i + 1] = c[1]; rgb[i + 2] = c[2]; };
  const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const get = (x, y) => { x = clamp(x | 0, 0, W - 1); y = clamp(y | 0, 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, put, add, get };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };

const PAL = buildPal([
  ["#1c2258", "#2c2c70", "#4a3a88", "#7a4a90", "#b05a88", "#e07a70", "#f8a060", "#ffc478", 14],
  ["#4a3c78", "#5e4a8a", "#7a5e9a", 3],
  ["#221c40", "#2c2450", "#382e60", 3],
  ["#544874", "#706294", "#a89098", 3],
  ["#0c0a16", "#141022", 2],
  ["#fff6dc", "#ffe0a0", "#ffb860", "#ff3a30", "#a02a30", 5],
  ["#c8c8e8", "#e8e8f8", 2],
]);

const meta = {
  slug: "switchback-dusk-drive", name: "Switchback Dusk Drive", category: "landscapes",
  note: "Cars wind down a switchback mountain road at dusk, headlights sweeping the bends under an orange afterglow while the first stars come out.",
  tags: ["mountains", "road", "dusk", "cars", "stars", "halftone", "travel", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const makeArtwork = function create() {
  const C = canvas(), { put } = C;
  const kind = new Uint8Array(W * H);
  // 1. dusk sky: deep blue overhead to an orange glow on the horizon
  const GLOW = [70, 46];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#1c2258"], [0.25, "#2c2c70"], [0.45, "#4a3a88"], [0.62, "#7a4a90"], [0.75, "#b05a88"], [0.86, "#e07a70"], [0.95, "#f8a060"], [1, "#ffc478"]], y / 50);
    c = mix(c, hex("#ffc478"), clamp(1 - Math.hypot((x - GLOW[0]) / 2.2, y - GLOW[1]) / 30) * 0.6);
    put(x, y, c); kind[y * W + x] = 1;
  }
  // 2. far range: jagged violet peaks, lit rim
  const far = (x) => 40 + 9 * fbm(x / 26, 1, 4, 3) - 10 * Math.max(0, 1 - Math.abs(x - 150) / 30) - 6 * Math.max(0, 1 - Math.abs(x - 24) / 22) + Math.abs(((x * 0.13) % 2) - 1) * 2;
  for (let x = 0; x < W; x++) for (let y = Math.floor(far(x)); y < H; y++) { put(x, y, y - far(x) < 1.5 ? hex("#7a5e9a") : mix(hex("#5e4a8a"), hex("#4a3c78"), clamp((y - far(x)) / 14))); kind[y * W + x] = 2; }
  // 3. the near mountain the road climbs: big dark slope from right to left
  const near = (x) => 50 + (x < 120 ? (120 - x) * 0.05 : (x - 120) * 0.22) + 3 * fbm(x / 12, 4, 3, 5);
  for (let x = 0; x < W; x++) for (let y = Math.floor(near(x)); y < H; y++) {
    const n = fbm(x / 8, y / 6, 3, 9);
    put(x, y, n > 0.6 ? hex("#382e60") : n > 0.42 ? hex("#2c2450") : hex("#221c40")); kind[y * W + x] = 3;
  }
  // 4. the switchback road: a polyline, wider as it comes toward us
  const R = [[124, 52], [92, 55], [138, 59], [78, 64], [150, 71], [60, 80], [168, 92], [40, 108], [-10, 118]];
  const path = [];
  for (let i = 1; i < R.length; i++) {
    const [ax, ay] = R[i - 1], [bx, by] = R[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let j = 0; j < n; j++) {
      const s = j / n, cx = lerp(ax, bx, s), cy = lerp(ay, by, s);
      path.push([cx, cy]);
    }
  }
  // round the hairpins a little by smoothing
  for (let pass = 0; pass < 6; pass++) for (let i = 1; i < path.length - 1; i++) { path[i][0] = (path[i - 1][0] + path[i][0] * 2 + path[i + 1][0]) / 4; path[i][1] = (path[i - 1][1] + path[i][1] * 2 + path[i + 1][1]) / 4; }
  for (const [px, py] of path) {
    const w = 0.6 + (py - 50) / 22;
    for (let dy = -w * 0.6; dy <= w * 0.6; dy += 0.5) for (let dx = -w; dx <= w; dx += 0.5) {
      const x = Math.floor(px + dx), y = Math.floor(py + dy);
      if (x >= 0 && y >= 0 && x < W && y < H && kind[y * W + x] === 3) put(x, y, Math.abs(dy) > w * 0.45 ? hex("#544874") : hex("#706294"));
    }
  }
  // 5. foreground pines, dark against the slope
  const pine = (cx, by, h, w) => { for (let y = by - h; y < by; y++) { const k = (y - (by - h)) / h, half = w * k * (0.5 + 0.5 * ((k * 7) % 1)); for (let x = Math.floor(cx - half); x <= cx + half; x++) put(x, y, hex("#0c0a16")); } for (let y = by; y < H; y++) put(cx, y, hex("#0c0a16")); };
  for (const [cx, by, h, w] of [[8, 110, 72, 11], [22, 112, 46, 8], [184, 110, 80, 12], [170, 112, 52, 8], [158, 112, 30, 5], [34, 112, 26, 5]]) pine(cx, by, h, w);
  // stars: each comes out at its own moment as the dusk deepens
  const S = rng(4), stars = [];
  for (let i = 0; i < 60; i++) { const x = Math.floor(S() * W), y = Math.floor(S() * 30); if (kind[y * W + x] === 1) stars.push([x, y, 2 + S() * 20, S() < 0.2]); }
  // arc-length table for the cars
  const len = [0];
  for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = len[len.length - 1];
  const at = (s) => { s = clamp(s, 0, total - 0.01); let lo = 0, hi = len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; } return [path[lo], path[Math.min(path.length - 1, lo + 3)]]; };

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const HEAD = hex("#fff6dc"), BEAM = hex("#ffe0a0"), AMB = hex("#ffb860"), RED = hex("#ff3a30"), RED2 = hex("#a02a30"), STAR = hex("#e8e8f8"), STAR2 = hex("#c8c8e8");
  const CYCLE = 30;
  const cars = [[0, 1], [0.37, 1], [0.7, -1], [0.15, -1]];

  return (t) => {
    out.set(base);
    // stars come out one by one, then the cycle starts again with a slow fade
    const ct = t % CYCLE, fadeAll = clamp((CYCLE - ct) / 3);
    for (const [x, y, t0, big] of stars) {
      const a = clamp((ct - t0) / 2) * fadeAll;
      if (a <= 0) continue;
      C.add(x, y, big ? STAR : STAR2, a);
      if (big) { C.add(x + 1, y, STAR2, a * 0.6); C.add(x, y + 1, STAR2, a * 0.6); }
    }
    // cars: downhill ones show headlights leading, uphill ones show tail lights
    for (const [ph, dir] of cars) {
      const u = (ph + t / 40) % 1, s = (dir > 0 ? u : 1 - u) * total;
      const [p, q] = at(s);
      const fx = (q[0] - p[0]) * dir, fy = (q[1] - p[1]) * dir, fl = Math.hypot(fx, fy) || 1, nx = fx / fl, ny = fy / fl;
      const scale = 0.6 + (p[1] - 50) / 30;
      const x = p[0], y = p[1] - 0.5;
      if (dir > 0) {
        // headlights: a beam fanning out ahead of the car
        for (let r = 1; r < 6 + scale * 6; r++) for (let w = -r * 0.35; w <= r * 0.35; w += 0.5) {
          const bx = Math.floor(x + nx * r - ny * w), by = Math.floor(y + ny * r + nx * w);
          if (by >= 0 && by < H && bx >= 0 && bx < W && kind[by * W + bx] === 3) C.add(bx, by, BEAM, 0.55 * (1 - r / (7 + scale * 6)));
        }
        put(x, y, HEAD); put(x + nx, y + ny, HEAD); if (scale > 1.4) put(x - ny, y + nx, HEAD);
        put(x - nx * 2, y - ny * 2, RED2);
      } else {
        put(x, y, RED); put(x - ny, y + nx, RED); put(x + nx * 2, y + ny * 2, AMB);
        for (let k = 1; k < 5; k++) C.add(Math.floor(x - nx * k), Math.floor(y - ny * k), RED2, 0.5 - k * 0.1);
      }
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"taj-mahal-sunset":()=>{
/* taj-mahal-sunset: a white domed mausoleum with four minarets and a long reflecting pool at sunset. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#2a2058", "#5a2e70", "#a8406e", "#e8705a", "#ffaa5a", "#ffe0a0"], 14));
const SUN = grp(["#ffd080", "#fff4d8"]);
const MARBLE = grp(gradient(["#5a4a6a", "#8a7090", "#c8a0a8", "#f0c8b0", "#fff0e0"], 10));
const ARCH = grp(["#2a1e34", "#4a3450"]);
const CYP = grp(["#0c1a14", "#1a3020"]);
const LAWN = grp(gradient(["#14281a", "#24442a", "#3a5e34"], 4));
const PATH = grp(["#8a7070", "#b89488"]);
const POOL = grp(gradient(["#2a2a58", "#5a3a70", "#c06a70", "#ffb070"], 6));
const BIRD = grp(["#1a1020"]);

const meta = {
  slug: "taj-mahal-sunset",
  name: "Taj Mahal Sunset",
  category: "landscapes",
  note: "A white domed mausoleum with four minarets glows at sunset above its long reflecting pool.",
  tags: ["india", "monument", "sunset", "architecture", "travel", "wallpaper"],
  cols: 96, rows: 40, fps: 20,
  palette: palette(P),
};

const CX = 48, GROUND = 27;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(3);
  // static monument: char + shade value (0..1) per cell, null where sky shows
  const mch = new Array(cols * GROUND).fill(null), mv = new Float32Array(cols * GROUND), mk = new Uint8Array(cols * GROUND);
  const put = (x, y, ch, v, kind = 0) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || x >= cols || y < 0 || y >= GROUND) return;
    mch[x + y * cols] = ch; mv[x + y * cols] = v; mk[x + y * cols] = kind;
  };
  const lightAt = (x, half) => clamp(0.55 + ((x - CX) / half) * 0.35);
  // plinth
  for (let y = 24; y < GROUND; y++) for (let x = 16; x <= 80; x++) put(x, y, y === 24 ? "▀" : "█", 0.45 + (x - 16) / 64 * 0.35);
  // main hall with chamfered corners
  for (let y = 14; y < 24; y++) for (let x = 31; x <= 65; x++) {
    const ch = (x < 34 || x > 62) && y < 16 ? null : "█";
    if (ch) put(x, y, ch, lightAt(x, 18) - ((x < 34 || x > 62) ? 0.12 : 0));
  }
  // great central arch frame and recessed pointed arch
  for (let y = 12; y < 24; y++) for (let x = 41; x <= 55; x++) put(x, y, "█", lightAt(x, 18) + 0.06);
  for (let y = 15; y < 24; y++) {
    const hw = y < 18 ? (y - 15) * 1.4 + 0.5 : 4.5;
    for (let x = CX - hw; x <= CX + hw; x++) put(x, y, y === 15 ? "▄" : "█", 0, 1);
  }
  // side arches, two storeys
  for (const ax of [35, 59]) for (const ay of [15, 19]) for (let y = ay; y < ay + 4; y++) {
    const hw = y === ay ? 0.5 : 1.6;
    for (let x = ax - hw; x <= ax + hw + 0.5; x++) put(x, y, y === ay ? "▄" : "█", 0, 1);
  }
  // drum and onion dome
  for (let y = 10; y < 12; y++) for (let x = 40; x <= 56; x++) put(x, y, "█", lightAt(x, 9) - 0.05);
  for (let y = 0; y < 10; y++) {
    const s = (y + 0.5) / 10;             // 0 at the tip, 1 at the base
    const hw = s < 0.18 ? s / 0.18 * 2.2 : s < 0.75 ? 2.2 + Math.sin(((s - 0.18) / 0.57) * Math.PI * 0.5) * 8 : 10.2 - (s - 0.75) * 10;
    for (let x = CX - hw; x <= CX + hw; x++) {
      const nx = (x - CX) / (hw + 0.01);
      put(x, y + 1, "█", clamp(0.5 + nx * 0.38 + (1 - Math.abs(nx)) * 0.15 - (1 - s) * 0.05));
    }
  }
  put(CX, 0, "│", 0.9);
  // corner kiosks with small domes
  for (const kx of [36, 60]) {
    for (let y = 11; y < 14; y++) for (let x = kx - 2; x <= kx + 2; x++) put(x, y, (x - kx) % 2 ? "█" : "▌", lightAt(x, 20));
    put(kx - 1, 10, "▄", 0.6); put(kx, 10, "█", 0.75); put(kx + 1, 10, "▄", 0.8); put(kx, 9, "▲", 0.8);
  }
  // four minarets with balconies
  for (const mx of [20, 76, 27, 69]) {
    const near = mx === 20 || mx === 76;
    const topY = near ? 8 : 10;
    for (let y = topY; y < 24; y++) {
      const balcony = y === topY + 4 || y === topY + 9 || y === topY + 13;
      for (let x = mx - (balcony ? 2 : 1); x <= mx + (balcony ? 2 : 1); x++) put(x, y, balcony ? "▀" : "█", lightAt(x, 40) + (balcony ? 0.1 : 0) - (near ? 0 : 0.08));
    }
    put(mx - 1, topY - 1, "▄", 0.6); put(mx, topY - 1, "█", 0.75); put(mx + 1, topY - 1, "▄", 0.8); put(mx, topY - 2, "▲", 0.8);
  }
  const cyp = [];
  for (let k = 0; k < 6; k++) { const y = GROUND + 2 + k * 2; const off = 5 + k * 2.6; cyp.push([CX - off - 3, y, 2 + k * 0.6], [CX + off + 3, y, 2 + k * 0.6]); }
  const birds = Array.from({ length: 6 }, () => [r() * 120, 2 + r() * 8, 1.5 + r() * 2, r() * TAU]);
  const sx = 82, sy = 21;

  return (t) => {
    g.clear();
    // sunset sky with lit cloud streaks
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - sx) / 2, y - sy);
      const streak = fbm(x * 0.025 - t * 0.04, y * 0.5, 4, 2);
      const v = clamp(Math.pow(y / GROUND, 1.1) * 0.85 + Math.exp(-d / 10) * 0.4 + (streak - 0.5) * 0.45);
      if (d < 3.5) g.set(x, y, "█", SUN(d < 2.2 ? 1 : 0));
      else g.set(x, y, streak > 0.6 ? "▓" : "█", SKY(v));
    }
    const glow = 0.04 * Math.sin(t * 0.5);
    for (let i = 0; i < mch.length; i++) {
      if (!mch[i]) continue;
      g.set(i % cols, Math.floor(i / cols), mch[i], mk[i] ? ARCH(mk[i] && mv[i] > 0.5 ? 1 : 0) : MARBLE(clamp(mv[i] + glow)));
    }
    // gardens, paths and the reflecting pool
    for (let y = GROUND; y < rows; y++) {
      const d = (y - GROUND) / (rows - GROUND);
      const hw = 2 + d * 9, pw = hw + 2 + d * 3;
      for (let x = 0; x < cols; x++) {
        const dx = Math.abs(x - CX);
        if (dx < hw) {
          const sy2 = Math.round(GROUND - 1 - (y - GROUND) * 2.1);
          const wob = Math.round(Math.sin(y * 1.7 + t * 2.5) * 0.7 * (0.4 + d));
          const sxx = x + wob, i = sxx + sy2 * cols;
          const rip = noise2(x * 0.3, y * 1.4 - t * 1.5, 6);
          if (sy2 >= 0 && mch[i] && rip > 0.25) g.set(x, y, rip > 0.6 ? "▓" : "▒", mk[i] ? ARCH(0) : MARBLE(clamp(mv[i] - 0.15)));
          else g.set(x, y, rip > 0.55 ? "▓" : "█", POOL(clamp(0.75 - d * 0.6 + (rip - 0.5) * 0.4)));
        } else if (dx < pw) g.set(x, y, "█", PATH(dx < hw + 1 ? 1 : 0));
        else g.set(x, y, noise2(x * 0.3, y, 4) > 0.6 ? "▓" : "█", LAWN(clamp(0.2 + d * 0.5 + noise2(x * 0.2, y * 0.6, 8) * 0.3)));
      }
    }
    for (const [x0, y0, h] of cyp) for (let j = 0; j < h * 2; j++) {
      const w = Math.max(0, Math.floor((1 - Math.abs(j - h * 0.7) / (h * 1.3)) * h * 0.45));
      for (let i = -w; i <= w; i++) g.set(x0 + i, y0 - j, "█", CYP(i > 0 ? 1 : 0));
    }
    for (const [bx0, by, sp, ph] of birds) {
      const bx = ((bx0 + t * sp) % 120) - 10, y = by + Math.sin(t * 0.8 + ph);
      const up = Math.sin(t * 8 + ph) > 0;
      g.set(bx, y, up ? "v" : "-", BIRD(0)); g.set(bx + 1, y, up ? "v" : "-", BIRD(0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"temple-sunset":()=>{
/* temple-sunset: A cliff-top temple in bougainvillea above a calm sea at sunset. Made from a photo with scripts/from-image.py. */
const { imagePiece }=lib_image;

const meta = {"slug": "temple-sunset", "name": "Temple Sunset", "category": "landscapes", "note": "A cliff-top temple in bougainvillea above a calm sea at sunset.", "tags": ["sunset", "temple", "ocean", "cliff", "flowers", "bali", "halftone", "photo"], "cols": 192, "rows": 108, "fps": 15, "cell": "square", "look": "dots", "dots": {"tone": {"gamma": 0.62, "floor": 0.03, "sat": 0.82}}, "palette": {"0": "#fffa95", "1": "#ffdf80", "2": "#fffb0f", "3": "#ffe012", "4": "#fdc98f", "5": "#ffc755", "6": "#ffce13", "7": "#ffc317", "8": "#d3cc13", "9": "#ffb56a", "a": "#ff9e6a", "b": "#ffb410", "c": "#ff9f0f", "d": "#d6a29e", "e": "#ff8e66", "f": "#ff815e", "g": "#ff8e19", "h": "#ff821e", "i": "#ff744f", "j": "#fe6745", "k": "#ff7216", "l": "#ff651c", "m": "#e18687", "n": "#e47f50", "o": "#dd6c67", "p": "#e6693c", "q": "#c07c72", "r": "#c0675a", "s": "#ac736c", "t": "#807162", "u": "#f25d44", "v": "#f65243", "w": "#fd5b1c", "x": "#fc4e13", "y": "#c25b5a", "z": "#c55528", "A": "#945837", "B": "#924b24", "C": "#ee381b", "D": "#f1111f", "E": "#ff0048", "F": "#e0001f", "G": "#a33b14", "H": "#843a0f", "I": "#902705", "J": "#980507", "K": "#674624", "L": "#672d09", "M": "#384227", "N": "#372a13", "O": "#5a1903", "P": "#3e1704", "Q": "#2a160b", "R": "#0f150b", "S": "#4f0301", "T": "#290401", "U": "#170202", "V": "#090102", "W": "#000506", "X": "#000008", "Y": "#010000", "Z": "#000000"}};

const data = {
  color: ["ddddddddddddddddddddddddddddqddddmmmmmsmmmfhemqmmmmoooffiiiioyo4444400004444444444a4444ea44eoeafyyyvi095vl507vvh54evuyyyuuuuupuuujjjuuuuuuvvjjvvvvvvvvvvjjjjjvvwc6444444413ckljjhjvjjjffe4afa449", "dddddddddddddddddddddddddddtZmddddddmmqmeefcffmd4mmmmmmeeoyyooomyyyyyoofifeefaaa444444440aeyyeea4uueeavzvv90uzzj915fjjjvvvjuppuuujjjvvjjjjjvvvlcchvvjjlhljjjlwlccca944449513cghhhlkhieeiffff949a", "sdddddddddddddddddddddddddddZddddddddmmmmmmmmmsmdqsqmmam4aa44aryyssyyyAyvf00014444411000efAyyyAo9eiaafuvvi4ivva4ivijujjjjjvvuuuuvvjjvwlvjvvjvvwkkckkklkkwlhhji51044444449415hhjlh77aehhhjvvvjgij", "m04dddddddddddddddddddddd4dqZd4dddddddmdqqdqssstssqssssssqm40aqoooryyyyooa4a400000000000eBAyyAAyyi911ejfi9fCvf4uGzzyyuvv91vvvvvvvvvjihhjjvvwwkglwkcbblwwhhjwwwe9e5144499444949a404aaihckkgcccglj", "00AddddddddddddddddddddddtdZZZo4ddddddqqqqqqqqsssssqqqssssyyessqqmme4ea4444e449eof99101ffyoaeyffAve09jf9444a99ivvuiuuuv91ehjjjvvwvvvvvfgvllkcbgxl500ixi11ejieafjClg55g5445bghji5fje510153552bk77", "94Zza44ddddddddddddddd4sdZZRZZZdddddddmqqqqqqqqqqqqqqqqqqmmsymossqqm40aomoooyeaoAAyyf9eofof9ea4evvj99101110001a9119jvvjivCcblkg32kwwwxkck33337kwj9004000115115gehvwwxxl7b53kxxkkxbgcc75100057511", "ZHZCkfmddddddddddddddddZZZUVYXZZmm4dmmmmqqqqqssqqqqqqqqqqqmqqemssssssssssyryroeaaoqyyyyyyyyooa9i900000010001111001Cvvkkwvxggwlc7hCCxxxkkxb7141001hja01ig37llwxlg7b5ihbbgc5362333b313b57511111001", "ZWZRzZilddddddddmmmdddZZVVRRRWZTVZqddmmmmqqqqqqqqqqqqqqqqqqqqqqqqqrssssssrrrrryaeyyyyyyyyrrryyyyneae11119991111119ivj55hwviavwfa95fia5fe994415g5gDCxkbCxxxwkkkckkkbck63b351000000001111115511111", "ZZZUSixemddddddddmamdmZZZZZZZZZZTVZtdmmmmmqqqqqqqqqqqsssqqssssrqqorryyyyyyyrrooiooryyyyyyyyyyyyyyyyyyv9fefv9i995af10001e51101911110111100115bgkbbcccgxkkxxxxxk6bgc253110011111111111011111111111", "HIZxCVek004f44dddmaam4dyTZZZZUCZZZZmdmmmmmmmqqqqqqqqqqrsssssrsrrrryyyyyyyyyyooooooooyyyyyyyyyyyyyyyyyyyyyiauvvfivvi5100001111111111511155155111111553623bb3bc62655000111111111111119141114114111", "RIOLSk004e04e4444aa9444mmJZTUZCxxrmddmmmmmmmmooooooooorrrryyyrryyyyyyyyyyyyyyrrryyyuuujjuyyupyyyyyyyppupyvffi91ej515111111111115575C5hlCxj5j5594144410000000100000111111111111111111191111944444", "ZZTGV904pJ4khad4ddd44piZZZZZZZXbcf00dmmmmmmmmmoooooorroryyyyyyyyyyyyyyyyyyyyyyyyyyyyypujluyupppppppppuuuiiiuuiiffii51155f155555lhcxCxxxxxxcc6cc6ggckgbcc7755155555555555555555999999999999949944", "TGI80nkxZZZcf4dddd4mqZZZZZYVVRRXZZmf4dmmmmmmmmoooooooooooooooyyyyyyyyyyyyyyyyyyyyyyyuuuuuuuupuuuuppppppppppppvzvvvvvjijv55555559955e737bbbbkc36cc336336b3325555555555555555555999999999999999994", "TNzLKzQ8ZZTPIndm4ddZZVUQQQQNQRWXOIZZm4dmmmmmmmooooooooooooooooyyyyyoooyyyyyyyyyyyyppppppppppuuuuujuuuuuuuppppppuuvvvvvvvvvChhhg5551115555bcc3222555555555555555555555555555555999999999999991111", "6RLLQRWZVZUTxik44ddZZZZZZZZZZZZZZTOTZmddmmmmeeeoooffoooooyyooooyyyyyouoooyyyyyppppuppppppppuuppuuuuuuvvuuuuuuuvvvvvvvvvvvvvCCwCxwx5kb75555555555555555555555555555555555555555599999999999991119", "RRVNLNZZIZZSSGad440ddoZZZZZZZZSJZZZZZZmdmmmmmmooooooffioooyyyyojjooyyyyuouupuuuuuuuuuuuuuuuuuuuuupppppuuuvvvvvvvvvwwwwwwwwwwwllwxxxxb35555555555555555555511555555555555555555555999999999999999", "ZZZZUzNZVOIxwYm4d44000CFYTUTSZxCxGSUemodmmmoooooooffofiiiiijjujlkluuuuujljjjjjjjjuuuuppuuuuuuuuuvvvuvvvuvvvvvwwwwwwwwwwwwlkllwlkkc63215275555533355575555555555555555555555555555555559999999999", "ZZULZGzPUIIxa4i4e00mdZVJZVTTUZZZDck40044aaaafoooooooooooooijiiijhjjiijjhhjjjuuujuuuuuuuuuuuuujjjwwjwwwwvvvwwwwwwwwwwwwwlkkkxxkkxCxkcb3c633110000010000155555555555555555555555555555555559999999", "TZTGZZTLkZTge0000edZZZZZZZZZZYRWTJZen44mmma49aeffoooooooooooyooooiiiiifiijjjjjjvvujvvuvvvujjjjjlllllllllllllllwllkkkkkkklxwgkkkbbb26c33610000000000000000111115555555555555555555555555555555999", "TgZVT3Zc2ZV6k0004ZZZVYYVVVVUUUVRWXTZZae4aeffifee9fiiiiiiiijuvvvuuuuujjijjjjjjjjjjjjwjvwwljvvvvjvvvvwwjllllkkkklllllkkwlkkccb3bc22622222153533333366666667666777777777755555555555555555555555555", "T5QJk7kb5kxkc7niZZVVRQQQQQNMMNQNQRHOVZZa11aefffiffifaejvvvjlhhhjvvvvvvvvvvjhkhhkgkwkkkkxxxwxxvvCCCvvvvvvvvwkllwwxxwwkb6klhkllgbghghgccccccgccccccbb777666633353357777755555555555555555555555555", "45xxg6Cc0h4995ZZZVUQNQQQQNMMQQVZZZSGOUZZa90199999955555gffgg7555ghhhhjjllwwlkgkkbbbbbbbccbbcccggckkxkxxxxxCxwwlkcccb662clxwwwxllxxxcbkb6666cg237666363366666777777777775555555555555555555555555", "0l9kb5kg0004kaakZZZZZZZZZZZZZZZZZZZZJIOTZii19999999a99555555595555555557677ggghg7775555535533333333333363bgkxxxkc3b6bgkgkkxxxxxxxxxbb36222232266633366777bb7777777777777755555555555555555555555", "Zi005axc90091004wfzZZZZZZZZZZZZZJSZZZZUVZZh99aaaaaaaaaaaa5555555555555555555555555775577ggb55ggb7777777776333366776777cb63bbbccckbb666666b66bbb7666666666777777777777777777755555555555555555555", "c50005g440404144005JcYZVVZVUUVZJkkCCSUUT9l9999955aaeaaaa55555555555555555555555577hvg77bbccbcccbbbb777b7777777777bbbbb77bb666333333636666633366333336666666777bb77777777777777755555555555555555", "k57k0051504mm4009f9JckUOIOLJOSZTTDkxbb30001555555555555555ej75555555555ggg55g555hyyvCc7777bccccccccbb7777777777777777777bb7777633333222223222666666666666666677bb77b7777777777775555555555555555", "SIgT4000044md499ZZZZZZZVUVVVVZZZZZxx5555005559555555555555yvg5555555555555ghjgguhAAyywgblg77bccccccggggccbbcbbbbbbbbb7633222222222223336666bb6666666666666666bb77b7bbb777777777737755557jvi55555", "UZZ100054044omZZZZZZZZZZZZZZZZZUQRXUYZZZai019559aafefufayasyouvi35555557bgjjjijvAAAAAyvvvCwgbhggbbcccccccgcggccb77633336633336666bbbbbbb6666666666666666666666666666633332222225g735537jvuvgv555", "TTc1f40e44aaZZZUVYZYYYYYVVUVUUVRNNRQITUZZZ9a19aafiiiiiijyttsAyyvjgiggggggghhhhhjvvvzzzCvvCCxgccwwccccccbbb62363633367b7bccccccccccbbbbb663223333333333332333233333666677666b775vv77227jjjjhhjvj3", "bxa4d4aaZZZZZVRRRUUUUUUUUUURQQQURQQXOGTTTZZZaa4555555555iooorouvvjh77g7gggggbbb77bcchghgcccgccccggggggccbbbbbb7bbbbbbbbb67bb6666666336bbbb6b3222222222233366666bbbbbbbb6bbxxxvvjjvh27vvjuighjvv7", "Pxgkg74uZZZVVVRQRRRRRRRRURRQQQQRUYRQXQOPPPUZZiw19e5555525feeeeeef76gjvh3777bbbbb7777gb667667bccccgggggggcccbbbb7bb666676663222222222222223636663222222222333333323333232cCwllljjjjjjvjjjpooijvl6", "QHHG11ZZZVVUQQRURQRRQQQQQNQQQQMNVZNNQWOLPQPUVZZee4aa9559ffeefeffefijijj37777777bcbbhwhhkcgh666667bbbbbbb7667bccccccccccccccccccbbb633222211155222222232222223322b2336b223xlllljjjjjjjjjuuunui777", "PzhZZZZPOZXWXRQQQQQQQQQQNNNMNMQQRQMNNNQGLUPPTTZZZ944mfmeeeeeeffffffffijghj767777c77ggghlchDlkc7cc6666bbbbbbbbccccbbbccbcccccccccccbbbb636323222222336666bb66b336kk3cbccbcxllllljjjjjjjuuuuuyi277", "QzOZGCkzYxXQwRNNNNMMMMMNNNNMMNQMMQRUUUVOxLUPPTUVZZaa4aemeeeeeeeefffffffiivibjc6hgb77bbbbb7ccccccgbb7666633cc36b6bkgb6bccbbccbbbbbbb6666b66666663332223332222222cbxgxxxxxxwkglwlljjjjjjuuuuuovg77", "QBRZZZCOZkLxcXRRQUUUURUUUUVUUUUUVZZZZZZZTGIIOOPTVZZom4aaaeeeaaaeffffoofiijvjvvbhvjwgbcggghghgb777bbccbbb6gvk2633lvxkbbbbbbbbbbb6b6bcbb666663322222222222222222222233cxxxxxxkllwwljjjjuuuuuupvh6b", "GzRPCZZCZZkGUZZZZZZZZZZZZZZZZZZZZZZZZZZZZZUOSOLIOVZZe4maeeee4oeaefffffiijjjjjjhhjcghcggcbghvvlcbbcgccccckvvwwwhlwlkk6bbbbbb66366666bbb6633222222200001222223223gb32226gkccgwkkllwljjjuuuuupppuib", "NLRxxGUZOZILIJZZZZZZZZZZZZZZVYZUUUTZJDFJTZZZZZZZZZl9g499aaa91fh9aeeeeeeei77777bjib7bgccbgbcjjjjghvjggcbblvjjvjvwlllb3bcccb663b636663333222222222012222222223366gbkkc333cxc3clllllwvvuuuuuupppyug", "QPkkGHzHZIkZZUTUUSSSSSSTSSSSSTTSSPTZkcxCxxJSFDFJa490449aaa91hZl49aaaeeeef77ef7ijiiiijh7gjihhjjjjjjjjvhggbcjjjlllllwkcbckxcbbwCb3222222222222222100000122222222223cxcb666xxcblwllwwvvvvuuuupppuuj", "LQxHBBHHTHzccxUSZZZTUUTSSTTVUYTUZOZSDTVTDDDDxCD4000444aaaa4eTZji9aeeeeeeeffffiiiiiiiiiijjiiiiiijjjjjjhhwjhjjjllllllwwgbkxwlkxwxbb66cb6b666632222200012222222623cck6ccb6ckklwlllwwwvvvvuuuuuppuuj", "bXGxcxGPzNc3ccPHLPYUUZVTUUTZSSOSZFSDxxS000aZ004a00004444444eZZZa4aea9aaeeeaaffiiiiiiiiiiiiiiijjjjjjjjjlljjjjllllllllwwkklwwwwwwxxxxxxc6bxc33bc2220222b2222kkxkxxkxb6cgkxkkwwwwwwwvvvvvuvuuuupppu", "8ZkxccLQHQb26ccZTLTSOTOITOITOIILUJDDxDD4004k404eJi0np400404aZVJa0449i94444ae9eeaefa99afiiiiijjjjjjjjjjjjjjjjjvvvvwwwwwwwwwwwwxxxxxxxxxkxxxkkxx2b6163b6x22xxxxxxxxxxkkxxxxxwwwwwwvCvvvvvvvvvvvvvv", "QXKwg3cZKkT26kbQPPPGGPIzGGzOIxzOJDJDCUxNpHNZp44OL44aV9apjifgZOVZj00pZfhe1ijll11hj1hiil5aaiiiijjjjjhjjhhhhllllllkklkkkggkkkkkwkkkkkkkkkkkkkkkccb33222223ccccgggckcgkkcckkkkkkkkkgggkkkkllwllllkhj", "NVTlkzkMzcZb6ZxgLSHGGOHzGGzHLzzBQJDDxUCGLBKSJLzGzHLKKHOOOGZZZPPOLIIOQhgSIOOxihkghhlJZkh5k5555ggggggghhhgccccccccccccccccccccccccccbcccbbb633222220002222223336666bbcccccccccccccccccccccgggggggg", "KMB5hg3bbcZckZZGxxzBHHAqBBqLIrArNJFDxSxDKzNJDRQzYHGGzKLHBHVZUKTZHLLHHPPLOLLLLOOOPPPLOIkzxxjgl5557cbgghhhhgggggggggggggggccccccccccbbbbbb6b33222200000222233666bbbbbbbbbbcccccccccccgggggghhhhhhh", "TVO7wC82xSPZZZZZUGBrVOAqsrqOIqrsMCJFxJkGRQQJxZZTZTVGkHHHhTZYQHVZGBLLHHLLLHHLLHBBLLLHLOPPPSJJOxkgkxhg5gghhhhhhhhhhhhhgggggcccccccccbbbbbbb6322222000002222222666bbbbbbbbbcccccccgggggghhhhhhhhhhh", "TTNGZZkkZOTZZZZZPPAsZZAdAAmLLqmAQGODcJkzHPWJxRZZTUUVZCzGLLZZZVSZOzHLHzBLOLHLLOLHHOOLILLLLLOOOSSSOSkggih555ggggghhhhggggggggcccccccccbbb6666322221000522223366bbbbbcccccccccccccggggghhhhhhhhhhhh", "ZZZJZxxZZkcUZZZGzGrMZOrttttKBsqAQGkDcxxCBHNTIWxkZQOTZLHlZTVUQBTPpzzGHLGzGILHLOOHALOLLLLHLLLLLHHLOOOSJIJhChw5hh7gghggggggggggcccccccccbbbbb66332222222222366bbbccccccccccccccgggggghhhhhhhhhhhhhh", "TTP5xxZZZkzPZVYGHNNZZTOLNTTQKOOLVLlw3xe5cxHYGBckUPOLTLkgPZZZULPTzHHzHLLHGzAAGLLHBHHHHHLBHHHHLHIIIIILLIIIIJJGxxxgcggcccccccccccbbbbbbbb6663322222222222222333666bbbbbbbbbbcccccccccgggggghhhhhhhh", "AMsafPQZURhOZZZSIVZQMIxTUUZNHOSPOrRLckhggkHZCHLLBHLGGHBzpZZUTLOZLzBzzzzGABBAHHHLLLHHLHHHHHHHHLHIIIIIILIGGGGIIIJl5hhhhhhhhhghghggkggcgccccccccbbbb33336bbcccccccccccgggggghhhhhhhhhljhhjjjjiiijjj", "MMRXGhhPXn5OZZZPGLPZZTJLAtAAArrtnrZp5hhfRKLZxzNkbIHNLHLZAVTTKnzQzzzHHTGxkGHHBHLHHLHHLHHHILLLIIIILIIIIIIGGGGGGGICejjjvvvvvvvvvvvvwwwwwxxxxxxxxxxxxkkkxxxxxxxxxxxwwwwwvvvvvvvvvvvvvvvvvvvvvyyvyyyu", "QZZZhwSxhkhVZYZTHRPPYPITOUQMMVVVTLXf5ChggzTZkgzkccbHLBBZZYUTNALQzHHHOZZGHVGHHHLLHHHHHHHLHHHBHHHIIIIIGIIGGGGGGGICaijjjjjjjjjjwwwwwwwwwwwwwllkkkkkkkkkkkkkklllwwwwwwwjjvjvjjujuuuuuuupppyyyyyyyyyy", "AKTRPzZOSk5ZZYZZKKZYZTIZRQNNPQRURMMiipfbkkxZxkZOHLzczKALZZQQZBKZPHQOVUVQZZIGLHHHLHHHHHHHBLHAHHHIIyBGyGIGzGGGGGIC9iiijjjjjjjjjjjjwwwwwllwlwwlkkkkkkkkkkkklllllllwwljjjjuuuuuuppppyyyyyyyyyyyyyyyy", "PNUXLIUSOkhZZZUYNTQMNAxPIZQTZQMKNUUZZPczckkcxzVSTCkczRZHZZLUNKAUTQVTPQLPZTkGBHHHAsLHHHHBLLBBLHIIIrHzrGIGGzGGGzGlaeiiijjjjjjjjjjjjjlwlwwllllwwlwwkkkkklwllllllllwwjjuuuuuuppppppyyyyyyyyyyyyyyyyy", "ZZZZxxkxIZZZVZZZZUANPPzzTZZZVVZZVZZZZUSSTPkgkZSGLIQkbbcZVROUZUBUZZLOGgSZYUHzzBHHHHHAHLHAHHHHHHIIIzzzzIIGGGGGGIGIw9fiiiiiijjjjjjjjjjjjllllllllllwlkkkkwllllllljjjjjuuuuuuppppppyyyyyyyyyyyyyyyyyy", "STZkx75JZWZZTZZZZVqNMACIZYVVLHPZZZTZZGTxLUxkzZILPGxHkgckZYNKZPPVTBHPLHYZYZPzzGBHHHqAHLHyHHHHHHHIIGozGGHGzGGzGGGIkaaffiiiijjjjjjjjjjjjjjlllllllllkkggkllllljjjjjjjuuuuppppppyyyyyyyyyyyyryyyyryyr", "LLVOghihxVYYUYZBKZMHgcHQXABQTOOKGzAKKkNPklcckZLkPzQQcGVkKRNBZLnUKazLSIZZTUPzBBzBBBzHHHHHHHHHHHHBGIIIzyGzGGIGGGGGIC9fipppppujjppujjjjjjjjjjhhhllkggcgklllljjjjjjjjuuuppppppppyrrrrrrrrrrryrrrrrrr", "VZZhxklkZZZZZZZAqKyyhcMTVBMZZWVKKzNNQgbLbGzkIZwxZHZZkxZZPPZKUKnZOLKAVSYVBVLzBBzzHHBHHHHHHHHHHIHBGGIIzyGzGGGGzGGGGIaafffiiiiiiiujjjjjvvjjjjjjlwllkkkgkllljjjjjjjjjjjjujippooryrryyrrrrrrrrrrrrssr", "QTZih11xZZZZZZZZssGSEc3OTIYZZZZZYRVZUIZZkxGckGCSZGZLckZZZTZQPAPZZzxGZZZVBVLzAKBzBHBBLHHHBHHHHHGGBGGIIGGIzzzGzzGGGICaffivujiiiiiiiiiiiiiiiihhhlhhhgkkgkljjjjjjjjjjjpjppnoonooooooorrrrrorrrrrsqqr", "UNRl991lZZZZZZZZKKKHUkkUUVSCxUZYYZNNZUZZJOTHbxTZJkWLGkTZOQZKKKUNXGkHVZUPPUzpGBBBzHHBBHHHHBHBBGGHzGHGGGBIGpzzzzzzzGC04999aaaafeefiiiifiiiihggghhb3223bcghiiiiiffiiiiiffffifffnnnnoorrrrrrrrqqrsrr", "ZZZi190eOLOLIOKAUZZkYTFZZTOCkZZZZYLNVTZZPUZZxIXZDbLOGGQWKOYPKNHqMOkIHZVPTOGOGGzBBAABzBBHHHHBBBBHzzHGGGGIIryzzzzGGGJpaa4aaefeeefffeffeaeigihhjjlhghcbcghhiiiiiiiiifffefffeeffffoooooooorrrrqqqrrs", "zQZi11fBIPzjjzNBKKMQIBkgcVOCVZZVVZYZYUZZISPTxKMXXQZZZQVQQOLPKKstKxcZUVZVLUZQhBBAAzzGGxzBBBHBBBBBBzHGGGHIIGzGGGGGGIGzmadmmeafiijjjiiiifiiiihhhhgggcccghghjjjjjjujjupnoroooryyroorrrrrrrrrrrroqqoq", "zHZUzjCOTOHpznzTHlNRVRmmaZJTZkUZVZRPTZZZOOSzMRQQZZZZZTZZZPTTQTKLUUxZZZZVLVZHgABzpzYZOSUGABHBBHBBGBGGGGGGGGyzzzAsdmm4449aaaeeiifiijpyzvujjjiihggc326bbcchjjjjjjpjippnrpnoyrrrrrrryrrsrrsssssrrsrr", "FFEFOVxLULVVZSTZZDFJZEEEolUJkxkZZZLcTZZkkzGPZVZZZUTUUZTUZLSZZZSAsZZZZUUZITLzcpHLHPYTLPHzzBBAAAABBHzBBBBGBIroyyqd4444dsrnijiiifffiiffjjuuvjvujlljhhkkghhljjjiiiiiiifiiinnnnoorrrrrryrrrsrssssstts", "EEEZZTOOITSZODIUEEEEFKGCEDWBbgVHQBLBLIZzkckhXUQPQNNUVNsNKrKPQZPqqAPZUOTTzNHGxxOPQYOILGTZOzrBpzzyrBzrBAAABIr004dmaoeeopofffffffiiiiifffafiiiiihc337bgggljuuujjpppppnninoryroroorrrrrrrrrsrrrrqsqq", "JDEFzlPTkOPRLxxLEJFDELxzwxMKBHHHBBKKMRTTckZkZZRRQQRUZKAsqt4AKZQKQOLUZQYPrKHHPHITPGGSLHBHzpLPHOHLBzyrABBBBId00dmmonnpifeeaaaaeaeeffiiijiiiiiijillgg6337ghiifiiiiiiuurryonyyoryyrryrssyssrrrqqqqmq", "JDETzhUZJxEGLRHBROFDFkztAMMRWMBKPZLKKHPPBzzZZZZZZZZZZZSSULGZZZZSTTZZZUULanOPLPVPGHLPLHzhGTZZZVUYZOzABHHHHIOddddd4ddstsyyuiiiffaafffffafiiiijhjvvwbgxlwlghjfiiiiifeeeefeeeoonororrryyAyyssstAsrst", "DEEEEOGPSxDEJEOFFQJCHxKABIRZgNRQNQQNQUZgcnzZZZYVYYVYZZPPPSTZZZUhaBOPVLPPeAZPOTUHxPLGGOZQZVKOPTYPOVOzBBBHHHsmddd440444dqdsjAyuijjiiiffiii5gggb772522bgwhhvjijijuifnufffffefnffffeofefnoooqrrstsss", "SJEEEHIDFPMJJCGFLMLRkccgEEEJDCSZWZcxZZkGgfNZKKVUUUUVVVVZZUOTAUYa0rArLAQT4qWRPPQUHOLCzLOOLnAGLPLLLPTAsAAsKd4044meaeee9a44mmqsstKKAAAyzujlhhg7cb63222126bgggiiiiiiiiiffijnnfnnnornyyrofqroqoooorqs", "OFDEINRJFSRRSRROVQQWLxCEDDvzFDDPHkkbSTkkhnHZMRZVTQVYVZUAPLqPLZVTiLrrLBTQ4zkQZPHOPPLPLIPGkLTOrHHOVPOrmBLsdd444444aaaaaaa9999aeefnrAAAMMMKKBBzphgb6333bccbbgiifaiiiffaefiifefrnorrrrsrryrsssssssss", "DEEJWNNRZUNLSWTCRZFEFJJJSDDvGkDVNLxgPzgzkkHSTDSZUYUUUZKdKt4NZZYZZPCTTNZUBUxxJDRZUPGLLLLGkzUZrPULOYVqdqAddd44444dddddmmmmaeeffeeaaeaeffnpyAAjpKJllhcbckwwhhjjjjijiiiiiiifonnnefnooforrrrsqqssssss", "CEEETRJJDLQSVZJIQSEEEETZNbgSJxxNWRZZROOzCFHkUxCRRZZUUVNNNKAPVZYKLVPVUYZZGNTcxCTIGZDQLGLNLLOTUVUULHTZqsdddmmssqddddddddddddmffffiiiffffiiiefijjvvvghhhClGCzCGAyBpAyrrynooryooroooroyrroooooosrrsr", "DEEEEDEEEQWRRTURTTFJFESTCNR8RLCxkDTzxDCxxGLXSDSZQLgZZMTTTUQTZZZPPVZTTUVZKMKBwlCxZVDIRNPDxLRQTPPIYLdsZddqa444asttsqmaaaa9a9aaaaaaefffeijihgcb7bc32327hhjvyytAAKMAKMMKKAAyrrrorornrroorrrrsoqqoomq", "DJJDEEEEESWkDDTTJSSJFEZJDRJDEOMDDkzzSLSDCHHKzxEFDzcZZVZUUZUYZZVNMttsqm4dNKRXDvxkCDxCRGODDNRQQPOITn4ddq4d44aa44mstttteezviffeeeee99fa55577bc7bbg32212226cc75afiifoyAAAKKMMMMKAAKAAAArsAyrsrrqrooq", "STJEDJJDEEEOZZEEEJZUSDTZSFJSEJRLJOCkkWVFDvGJGGGxROPNMQQMNtttsqdqssdrBBrsZTZSkGxzzHxkxGJIDFEDRRTOPz40044444mmdaa4aottsXXRRizuieiiioypvjhhgbc72212210222bhbcjihjjiiijfiirrrrrrtttAAKKKAAAtttAAttss", "JSJDFSODEEDLZTEEvEZJJEDWSJZWJDOWRJDDkDDKDvxDCBLHNxqtsttdqqqseaHGnHLPSTSZUTQNLNIOFNICDDDxxxDDWJDLSk00044444444mma444aamsttMRRRujzpifijjivvvvkcb22251126cccchghiaijfaiiifnfefoonnorrrAAKMMKttAtKKK", "IQZJLFJFEEkaFFEEmEFEEEEJSWTTJDSZSLOFRLZRLDDDCKNBLznuaqmqABBGHLGIIHOHPTrVQrNJDDKLJLRNHIRGxDCxDDCDUZ19440444d44444444444444aostMRRXRyyzjijjjjjxx27bc36bb6cb7gcchiffjiinniiiffeeoonrrrrrrqssrsttttK", "ZWNCxbDCxDDEEEEDEEEEEEESZZDERVJJZVRWSJFYZHDDZUZAAYSJGzGLSOLGGHGzArArLKAZLAQINJPRRRWTHRZJJFCxzCDSRTh0044d4mddmd4444a4aaaa99aeoorstMRXXXROwzwl3cg23222ccbkwvvvvuzzruznfffffiifonnofnfonfmoorssomqy", "TTxGJkFI88kCFEJSDEEEEjEJSNUOPZSSZVTSJJDDJMkxNIILIVVCDLLIHGzznnSA4ATKrqsZTKsLSORRBLZURPLTQLDJRGxIJDD04Zk000044dddddmmmmmmeaaoo99eaerttKMMRXXQ7722b322ck7jhghhjinyuoryyyAAAAAAsrryyqnrsroooqqoemrt", "JJONTTZSJ8BKzFFFEvEJDvEEEEFZUDOZZZUUSJJDJZONkCCLZZGGHBLzrrognrPKAKAdtqmZTBAWSFZRLPZYZLKZRLORRHDCCJDDZZ004i4444444444ammmmmeeaaa9a9eeeomfnrtKMRRMSgbkg37bgkkghjaijfeeffifnrrrrrAtAytttAttysryssrq", "LxQRUFFCFBLH8cxDEEFFEEEEEESZZRPZZZZZTSDDZWRKxCLLZIGHzmnqtKKHzzsqAAsATTAZIKNOZZZNZQLVZZZTNRZTFDLRWJDFWZ8ITZa04444amp44aaaemmmqearnae95aphaeeffoyyKNRQh33qttffg5iaanrnuzznorroorrsyrsssqrttAtttAAq", "NLLLQJJxCRNkbckEFkkEFFDEEFZZRIxbcgzOZYJQzLSNKHGzQLrKKABqKZLHkHrAqsKTQKHIzNKISNRQZZQZZZZZYORSDORJFFDDDTZVPO9a044mhZZa44aaeaaa9amrsaeeyzjsy53g5555efyAnXXRtttttiOfiepzufiiifinffonooorrssrqrtttstt", "IOLHHNPLNHkckDxJD72JSDEEEEZZZJVcbkkxZZQQDCJRBGDvSPzOLKUqPZKkGBkrtsAUQAHUPOOHNNZZZPZZHVZZZSZSDWWDFRBDDFRQTQT44n44rTZa4aaaaaaaaaaaa99eeoMMttof9955555ffuArQMMNTVVWRpaiiafiiffeifenoorAsrryrqqqrAtt", "GxzKHHPOOHgGSDJJFDDJJDEEJDkckZZZ6bczcZZbkTQZxwGDZULxhsOBZZNgzbGrAKKNULORZKPLGZZWLNZZTOUZTUZVWWNCYkxGxJWPPTTUZi0ezVraa444aaaeaeeaaaaaeaaMMttttsyyf10175efArQQTPQMKMMyQAryfnpiffoeeaefeenoqqrssqrq", "QcbDGNRGCDxGOUZSYODEDDEEDA8cbcZZxkz26kzZZxCDIANGUWVzwAABVRZRZZzGsAssUVZLQLUBLZZLKZYWWDFZSZZZZUHxPPGkxCWOLQUVP990nd4dm4aaaaaaaeaaa999959foqeMtttto140555aaaerANNtrKXXRRRMtMMttromeeeffeeeeqqosqnr", "WNDEDNHgzJSHxDJSSFJJEEEEDUNHHcZCCZZz3zSCWLFFHAMUDOQHLHBPZQZRZNzAKKANTHZZVHHHHRLDRNIJJJONZZUPCTLDJIxzkIZPHUPHTVade404aeeeaaaaeeeaaaaaa59a99artMttttyyya555aaaaormosrtKMXRtttMRXRMKAAorofoomqqmooo", "RSEEEEzzMZxFDkDEDEDJJEDxGQZLLHkccczZzcICINLTxzKZVCZZHGBPYZYQILHLBKLTVLZVRZQLzRCCZQMLVRZHZZIIGTPHRVZRHHGPILSLUYaYzmddsqqsyroeeefeefeefffoffaa9ffMtttstyo955fifnnefeaeqsttMXXXXXRRXXRMrKKsooqsoorn", "OEEEEEDMRUxDDFJEEEEDCg888ckNNGxOHcbzZxZIJQzHLHZOKBVBHHKKVZVNkNLLHPQUZZQLLZZWRRxkZNQNZQQUZTOTPZZOGZZPgkLGLHKneUVUZa0Adddqsssssssomofeeeaa99aafaafeoMttMMeoa5gjjizyniifnqssAMMttKQXXXXXXXMttqyyqrq", "EEEEEEEJJEEEFJJSFDEEIRRLBBHzOxzHTL6GZTSQkZkxZQZRLRGgBLOPZZZWZQLLTSNPZZNBZVNRQCxSQHTTTOOHTPxOTVVIZTIHkxRHHPPPzzTUZGaZd0dd444ammmmmqqqsoofefe55559aeoeMMtmstsmfihhjpjiffffenrttstKMMMMMMRXRRKKAsst", "EEEEEEEEEEEEJDFJFDEEJRGOWHgkxTZHzZckZJSOxFSDZRQHZZNQQOPZPHUQRxLNOSLBPZZNNVUZRGLJPNOOTHLOUTkITHSGTxUkxTVQGzLZQOO8TxT00m4dddmmmmmameeaaaeefooof5afifaefrqttsqssqmaeiiiiiifffonorrsttttKKKKMRXRXRRR", "EEEEovEEEEEFTFDDDDDEDHBkHNzIGkIQkkHkgxZGQSTZZZQKNZOHPzLZZOTYLL3VHQUVZZZUNOZZHLLDLOLLPTOOOTLkIIGUOkZTPVTOPGkPTVPBPGk00m4dddmmddmmmmoeeoeea55555551aifeiMMqssqmmstsdqffeaffnnnffoooqssttsstKMMRRMK", "EEFEEvEEEEEFJFDDEDFJxHNkxGOIkGBHHkHLbGxQWIGZZZZWRHHLLUYZZUQPQN8ZYPZULLZZZUVRPWZGGPHHHUYHGJUkIOIZIJTOTPPPQPGkOZUTPTLZZzd4ddd44ma44aaaammffemme01111515eyKtttttmmqqsddddda99aaaeorqnnrqqrqqqsssttM", "EFJFEEEEvvEEEEEEEJRRRkGLJPIgzLLGzLHBcZDOZPPZRJSZZKKRKZZZZZRKNZzzZZVUPPQZVRZRHGUUOPHzLHHHZSZLkVGxIPPQUTPPPTZTgGYQLPHzsZe444dmmmmmma4aa99aaaaae595a55525afttMtttttmmdddsssddmaaaaaeeffnnooqqmaosyt", "FFJJFEEEvvEEEEEEEDRRRbcOZVGkkTLHGGSGBLEDFZZZZDEJRRNKRZZPUZURPLLcxOPUZZJZUKIZHcUZVLkIZLzHYZZkIzTzkTPTOPQPPQPPPgPUHPTHsZZsttsqmammmmmee9eeaaaee59f55111259dmsttttttsqmmdddddsddddaeoneoqooqqoomeaq", "FJJJFEFFEEEEEEEEDDNNOxgPSGzzcgGBBLNKBDEEEFZZSEEECFEDGNZHLZZUPLZxKQULZZGZZUckkz3ZUOSITTIIOTUIZkcTPQOOOTTTOLPPVLLULHZLHHZsdmdMmtyomeemeefeeeaeefeeoooy95meoqddstMttttttsdddddddd4dmaaaeeeeoqqqmqmq", "FJJJFJJFEEEEEEEEJDIxCYZSIzKNRHckLHOz8EEEEEFHzCEvCEEEGMRNBVZOZZLBHLLkGGzZZZkcCPkUZUZIkVOGLVZUIGGPOOOPPUUPPOPQPHGZUHTULLc4044mtqsMMMtsmeeefeaa9991559emmffommdddqstMttttttsdqqsddddmqqqmmqmmqmaaem", "JJJJJJFFFFFEEEEDZTOIPGJxcRCGBUQzkDEDDEEEvExKKckkDDEEUMSZMRZZPZZZKLzGGkITIOZPxGCgZZTPLOTPHUZSOGGPLLOPPTVTPPTPPTGGZPHPUPT9404444dmstMMMMtqqffooffeeffmeaf99emdddddddtttMttttqddddsddqsqmaaaaamqqee", "JJJJJFEEEEEEEDCcgIPRWxxPKDEwkRWxxEmEEEFDEEMNLLNLDzxEJFEDWRUVPxZZLHcxWMIZVxUTOZZ2gZYPOPQULLSCOzzPLOOPPLTUTPQPHPUkLYLOPOPUY4444aaa4ddstMMMMottofiifaeeaefamqsmmqdddddqstttMtttsddddddddqsorqmeamaq", "JFJJFFDEEEEDFOLOc5zLLxkWSEEEDMKKMkEEEEJFEDMNNLNLDFDEEEEDMKLZZkVZPHOLxkxZSPgkIGc6PYUNLPOULIPITLOUOHOOOTTUUTPTQQUHPZUPTPOVZq4ddmmmmdmmmmqstMMMMtssoeffemaefemmmmmdqddddddstttttttsdddddddsttttsmaa", "SJFFEFJJDDDxHRRQx59AHCDLEEEEEOIFzCEFCDJFEDMNNNMJDDDEEEEDKKRZOGOZZOHLPPIxDZSgkUxGZTTTUHLUSGzOTLHOLzOSLSVTTPPTTTTGGTPPQPOTVZm4mammeaeemamqmmqsKMMMMtsmomefmmaemmmdmdddddddddstttttttttdqddddddsttm", "JJFFEFRRLQNHGOTPk21mtxDxDDxEEEEEDEJJJCOJDDINNNGDDEEEEaEFRMZVHTZZZUGRkQkkZTJkkVTkTUPUUHBUZzpLPGITPGBTOUZUUTPTPPPLHOPPTPGOUZm0adaammaaemsssqmmoqstMMRMMtosmffemmmmd4dmdddddddddtsttttttttddddsdddm", "JFFEEHRWRPNNHGGLTc1AAGLHBLIDEEDGIFJJFDDNRJINNDDDDEEEDkEEDxHZZZZWQVOPGzckZLkSCLZIPZTUUPIOYLHLPSSPPLOOIUUUVVUTPPHHOGTOPVGHPTmrqtsossfffaafoyyooooqqstMRRMMttsssqqmmqmmmddddddddddddtttttttttttdddd", "FEEEFNRRPPPONGkHRHzPPNLKHTODLRRNNNLDDccLWWGLJDJJFDFFFDEEEExMWJDJRWZOBczZxHkZTxUNPZZTLKZHOHGIUILUIHLOPOLPPPUTPPPHBGTPPVTIHLVZ4qsttMKKypiggaiiiuooooomssKRXRMttqmmmmddsdddddddddddddddtttttttttttt", "JEEELRRRPPOLLGkKNNUTOIGxzJFORNRRNNRRTzGFFSJISSFDDDJJFEEEEEDzREEEJJZUxILKbCCZUbcQPUPOHHSLBBTLTOLOOOLGOUOHLPUUPLTPHGUPLTVTHLPe4aairrAKtttyyrje5a555efefoortKNRXMMttsdmddqsdddddddddddd0dddtdtttttt", "SJDbBRRRPPLLLGkzNQPLUVFDILJFDEDJRRLJJDJJDJSIJJDxxFJFFEEEEFOEEEEEEDZUVHzDkkZkgkcPPNOVZUPZGTkzTPUGOOPGIZUPPLPUUPPPTkzTOLQUPLOa0499aaifiiiifojvvvvj2a55fffeemqsAMQXRRttssqqsttsdddddsddsqdddddddtdt", "SZI2hRRQQQNLHGHPPPUQGDFDFGDEEEEEFFEEEDSRFJHCJOGGLQJDDEDDCGSEEFFDEJQHQRIEEDZHcZFEDYZPLNIkPLckUSzGILLTZUTPLLPTPUPPPHGHTPPLOPOTe4m44999efiiaaf55655275755ffofoqqqstKQQRXMttssqsssdsdddddddddddddddd", "JZT67NRQQQNLHLZZLzHLxxDFOLQPODvvEEEEEEFPSUkxLPDDLKBNxHMMLkxFJJJDEEDK8WFEEEDHkCEEEJZLrKCDUkIIZIkOPUlIZVPOLPVPOTPTPLGGPUPHPTOLo4dmyeaa59afffff55f53e5555aiiusqsqqmmstAKMMtttsddddtqddddddddddddddd", "USSk7LRQQNLHzTZZTLBIJEEORRRRRQDEEEEEEEEYWJCLLPTFDCCJDDHKMQILFIDEDJDEDJEEEvEFJEEEEESZKjzUZSzhZzLUSGzTYTPPTLPTQPLUPLzLOPULPVTIPmmAdsyin9f5ijii995j15115fiuvjpooonoemmqqsKMMMMMddqddddddddddddddddd", "ZZYOkBRQNLLHCIUZTSNFEJJRRRQQRRFEEEEEEEEJNTJLLLQNJDEEEEDzHNxkJJDERWDoEEEEEvEEEEEEvEEEDjHZTzjkkpVShCBgTTTTPHLTPTTPOLPGHOUPLTPHSTZn4qsfojun55avij75515555555i955iffyissrqoqsAKQMMttddqsdddddddddddd"],
  level: ["655554455555544444444444455656555666655555565455544555544554555565554555545555555554554555545555445555575555555555555555555554555555555555555555555555555555555545545555555555555555555555555565", "755555444444444444444444456405544444555555556545565555555555555554445555555557754555555645554555555555444455544555555555555544555555555555555555555555555555555555555555555545555555555555555655", "564665544444444444444444456707644444455555444455555555564555555444444443455555555565545557445445555555545545455655555555555555555555555555555555545555555555565546555555555555555555555555556655", "454745555555444444444444566707654444445455355545455544445455555555554455555555555555555554555555455555555555455554455455555555555555565555555555554555555555555556566655555555554555655545555555", "745747465555555544444456647000566444445555555555555454544445554455554555555555555555554555555444555555555555555445545555555555555555555655555555555565555555555565654645555555546555555556655555", "570756566555555555555655700500076644445555555555544455555554555555555456545555544445565456555555555555455545555555555556565555555555555455555555555455555455546555555554565555445754555555565666", "050455556555555555556670005500007555555555555555544554555555554545444444455555555545444455555555655555554555555555545555555555555555555565545544555556665455555555465555565555555565566655555545", "050570777655555566656700055550050046555545555544444444455555445544544444455555555554555555555555555545555555555556555555555555655566556556555466565557555555555555555555555555555556666656655555", "000057555666555556565700000000005004655554555554444445554455555455555555555555555555555555554554444444755557555555555555555455555655555555455555554555555555555555565665555555555555455555555555", "640540555545555556556554500000400007655555445555544444555544555555555555555555555555555555555555555545445555555555546555565555555555565555665555566655555555555566555555555555555546455545445444", "544557565557575545554565750000556545555554544555555555555555555555555555555555555555555555555555555555555555555554565556655556545575765555755556566655555555655555555555555555544444464444655555", "005507577575776555555470000000077454566655555455555555555555555555555555555555555555555555555554444455555555555665556665656554455555554455455555555555555555555555555556555555666666666666656655", "566457750007745666577000000005500075666665555455555555555555555555555555555555555555555555555555544455444544455455555554744555565555555555555555555555555556666555555555555555666666666666666665", "556655570055577756700055555555005400756655555555555555555555545555555455555555555544555555555555555555555444444555555555546555556555555565555555666666666655555555555555555555556666666666664555", "755655000005775656700000000000000555075555555546554455455554554555554554455555444454444444455445555555555555555555555555555564555575555555666655555566566666665555555555555555555555666666664446", "550566005005557755557700000000560000007555555455555544555555555555555555455555555555555555555555544444555555555555555555555555555556555556555555555555666655666555555555555555555555555666666555", "000006500555505775556456050550755550775555555555555455555555555555555455555555555555554555555555555555555555555555555555555555555555566556666655566655555555544445555555555555555555555555555555", "005505650555575554557005005500005555555455555555555555555555555555556655555555555555555555555555555555555555555555555555555555545557774566665555565555666555555666666665555555555555555555555555", "505500557057565555700000000000505507565666545555555555555545555555555555555555555555555555555555555555555555555555555555555555555555577565555555555555555666666666555655555555555555555555555555", "570057075007545570000000000055555000075555545555554445555555555455555555555555555555555555555555555555555555555555555555555555555555555666656555555555555555555555555544444444455555555555555555", "565575776777746700055555555445555555000755555655666655555555555555555555555555555555555655555446554445555555555555555555555555555555555555545555555555555555565556655555555555555555555555555555", "767777475577770000554555554455500054550075546655555554466655555565555555555555555555555555555555455645555555555555555555555555555555557755775555555555555555555555555555555555555555555555555555", "777577755557557700000000000000000000545507555555555555445544454445555555554665565565555656655555555555555555555555555555545555445555555555555555555555555555555555555555555555555555555555555555", "066555775555554557700000000000005500000000755555555555555444444445555555555555555565545466544665445555555555555555555555555555545555555555555555555555555555555555555555555555555555555555555555", "555565777554655655557000000000055554500575555554455555554455544444444444555555555555554555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "777555555555555565755705455555055555575555555556655555555555555444444446664464446444655555555555555555555555555555555555555555555655555555555555555555555555555555555555555555555555555665665555", "547575555646655700000000000000000057777655654544555666666445565655544444446656657455555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555565555555554565555", "500756577566570000000000000000055500000076555445555565455745455655555445565565544445544545555555555555555555555555555555555555555555555555555555555555555555555555555555555555556555555555565765", "557557577557000000000000000000054555550000755555565555554444544455556665555555555444445455555555555555555555555555555555555555555555555555555555555555555555555555555555555575454755555555555455", "757557570000005555555555555555555550555550007556555555546555555555555646666655555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555575555555555555555555555", "556567770000005555555555555555555055055555000755555666655555555554555555555555555555555555555555555555555555555555555555555455555555555555555555555555555555555555555555555555555555555555555555", "554647000005555555555555545555450055555555500007555555555555555556655555555555555555555555555555555555555555555555555555555555555555555556666655555545555555555555555555565555555555555555455555", "555000055005055555555555555454555545555555555500075455555555555555555555555555555555555555655555555555555555555555555555555555555555555555554555555555555555555775557745565555555555555555555555", "555055550705555555554545555445545550050555555550007555565555555555555555655555556555555555555555555555555555555555555555555555555555555555555555555555555555555475554555555555555555555555555555", "565000550555705555555555555550550000000054445555000755555555555555555545555555554555555555555555555555555545455555555555555555555555555555555555555555555554555555555555555555555555555555555555", "655540050046000000000000000000000000000000045545500075655555457555555455555555555555555555555555555555555555555555555555555555555555555555455555555556555555555555555555455555555555555555555555", "555755605055550000000000000000000050555550000000007765555555577555555555655555555555555555555555555555555555555555555555555555555555555555555555565555555555555574555554655555555555555555555555", "557765650570005005555555555555555550554545655455775554555555607555555555545555655555555555555555555555555555555555555555555555755555555555555556555556555555555555575555554555555555555555445555", "555666665664570500050055555000500405550045554547654554555555507655555555555556655555555555555555555555555555555555555555555555575555555555555555555565555555555555545555555555555555555555544555", "405545555655555555000005005055550555475766505665544555544457000755555555555555655555555555555555555555555555555555555555555555555665455555555555555555755745555555555555555555555555555555554555", "707575656575744055555555555556550545654765476667556577555567005545655555455555555555555555555555555555555555555555555555555555555555554655556475565757577455555555555555555555545655555555555555", "505545705555575555555555555555565654505575607775577707557677050055540755557755555567754556555655555555555555555555555555555555545454555555554555555545555555554545554555555555555555555555555555", "505745566505505555555555556555665544505566656656565555555500045555555775555775577574075654444555566555555555555555555555555555555555555555555555556555555555555555555555555555555555555555555555", "444477555707700555556555555545655654455566645655056655556600055055555565555555555455557475565554455655555555555555555555555555555555555555555555556555555555555555555555555555555555555555555555", "505555355550000005650556556555654455555565654005050555555500550065565555555555555555555555554456577646655555555555555555544555555555555555555555666665555555555555555555555555555555555555555555", "555500540550000055650065655555565445555565555500555005665500005055555555555555555555555555655555557566544466555555555555555444555555555555555555666665555555555555555555555555555555555555555555", "000605500550000566540555455455555474555566554557055505550500555555565555555555554555555555555555555555575555755555555555555545555555555555555555555555545555555555555555555555555555555555555555", "555455000765000555500555555555550675567556505654055555555000555555655555655555555555555555555455555555654555754656555555555555555555555555555555555555555555555555555555555555555555555555555555", "557555500555000550055555000555555755577575505556656546655005555056555556556555555555555555554555555655555555544545555555555555555555555544555555555555555555555545555555555555555555555566555555", "556056550745000565500555655565545505677556506557555556505005555566555555455555565555544555555555555555555555554455555555555555555555555555555555555565555555555555555555555555555555554444545554", "500075557550000555550565505550005507557575507564575665500055555556565005505555555555545555555555555555555555554555555555555555555555555555545555555555555555555555555555555555555555445555555555", "555655055550000044000550554555555557756555707505555556650055055055550005005555555545555555554555555555554555555555555555555555555555555555555554555554555555555555555555555555545555555555555555", "456055055770000055555555505505555550054645555405547565050050555055555555055655555555555555555565555556555455545755555555555555555555555555555555555555555555555555555555555555555555555555555555", "000045545000000000555555500000000000005555555056565755700565055000566450006555555555555555555555555555555555565455555555555555555555555555555555555555555555555555555555555555555555555555555555", "550756450000500000555555000055500050055745555055554654470054055055655500004556555655555555555555655555554554555575555555555555555555555555555555555555555555555555555555555555555555555555555555", "555565655000000540454755056555555654555555557054555556074555055055665500506665555555555555555555555655545555555555555555555555555555555555555555555555555555555555555555555555555555555555555555", "000755570000000564455745055000045655557556755074050045005505055055660500505655555555556555555555555555556555555555555555555555555555555555555555555555555555555555555555555555555555555555555445", "550765550000000055455575550000000500550056655555050557000505655005560000505555566555555555555555555655555545445565655555555555565656666655555555555555555555555555555545545555555555555555555555", "055755550000000055550550055440000055050055555550555565505504550506550005505565555555555555555555555555555555455555556555555555556556656656555655555555556655555555555555555555555555555555555555", "000755555555555500070550055570000055000055004500555556505505455655565005556566665556555555555555455555555555554555557755555555566566555656555555555555555655566555555555555555556555555555555555", "550755555545555545555554404400000000000055555550050005055655555545405000500555565556655555555555555555565655566555557755555555555555556566555555555555555555555555545555555555555555555555555555", "650057555545556555650546505507000055500055555555000005000555555500500000600555555500555655555555555555555555445445555655555555555555545555555555555555555555555555545555555555555554554545545555", "555550550500055005550655475575700054500455560500000000550550005550000000555655565505555655555555554555555556555555445555555555555655555555555555555555555555555555555544555555555555555545445444", "555005554050564555555654555657065766540647550555555505555655505665500555556656555055555056555665555555555565455656555555555555555555655656655555555555555555555555554555555555555555555555555554", "555555455555654555555546556566556666655545070055555005556546405555500505555555555665555565555555555555555575566554555555555555555555555565556555555555555555555555555555555555544544545555555555", "555565005554565664545766655605665066565666700000000000550660000550000505555555066555556565000000055555555557777575455455555555555555555555555555577555565555665655555555565555555555555554454544", "555555555555554556546556655076565555500755500000000000555550000555550555550565555555550500555505505555555555565554555657775555555555565646555555655555555555555555555555556555556555556655545454", "555555555555554556665445555565505075007645504405000000000055500555555555455555555555555556565555550545545754646555555544655544544445555555655555555655555565655555555555555555655555555556665555", "455556555566566606555545545655556755557455504500550000555565500075555555457506555556565655554555055555556655444455555555555555555544545444455555555555555655555565555555555555555555555544545555", "555566660555555550555555545454506657547655655450500500555545000005555500505555505555555545507555500755546654444555545565555555555555555544477457777775555555555565555554554555555555555555544555", "555555555655005455555550577566550500655656570556600500555555000455500000555555555056566665555000555076655555454566665555555545555555565555555555577774745455544454555555555555555555565556555555", "555555555556555655555555556356545656555546505550457005555555000550055500555655450055655555555555055707655444554556555555555555555555565666555555555555555444444454555455555545555555555555555555", "554555555554545555555505555555655565555546655555567000050050000545566555545054555455555555655555575675454455555543457745555555555565444545555555556555555445655555554455555545545555455545555565", "505555555555005555005450555555655455760654554555555555555765464654565667050555555555565455566556575645544466555455547005574555555554556555555565565555555555555555555555555444454555554444554455", "555555455555055545055550550555555555555544555666554666645565555655555550055655555555555555560565575656555555466544455554345557745555555555555555566655545555565655555555555655555555554554544555", "550555555555555545555555505555505555650655444665556555555555555555555550555555655455646546555554007577654464454555555554456544550555555555655575555555555555555555554565555555545555554545554445", "066555555556555455555555005555450055555006440005505556655556556565555560545555555555650555555555507557755655554444545555555555544450005575555557575555555554555555555555555555555556555565456555", "555657555555555555555555555550550055554456546555600455555665555655055660055555656500556556556645554770756544465555555555555555555554455555057777555455755555554555554555444555655555555555565554", "555655056366555565554455556005500000555550655555005665565555575555555550546655055600066055555555454400754555444555545555555555555555565554444554577555555555655665555555555555545554445544554455", "555555645666444655555555555005500000555405655455055655565555675555555060655500060560000066055555054550755075545477554555555557755555555555555554545477754356656555555554555555555555555545444555", "555556545565557557555546550055557775005555556545555555565055565555555555554556560050000005555565556655005575564770074455555555555777555455564454555470054444475755555555555555555565555555554554", "555666566545754545555456650005055557005555666554556554065067665554555665665655000500500005055064556555555557756755076555555555555555555534555544544655475454505055555555555555555545455555555544", "546666655656556555555555555470005546700775505555056555550057676555650565055550056500540050050555075545555550056550775444555555555555557553344455565654554755555555475545544655655555555555555555", "545665564456500504455455563455005765577005546655005556555505005655455006555660066005045050000065555455555550577667575455555555555555555564753345575565455555554555005554454455555555555555555555", "565556555555665555555555556664055007565405554550555565540605056455555600065655555655555600554555555655065056505555555555555555555555555555564544443455665555565554545405444550544556655555555665", "655555566045555555445565650666555570644556554540040056650005556555550600506555450555050600555555500566655555507077554455455555555555554555555575344444555455555555555554450000550054755566566555", "555555566045455555554534457665556557050555555505665655550055755556500055500565570565055005555005400557665565750007465645545555555555555555555555775435475566554555655555445534550000055544545655", "555555555555554555655566666665555556055550750505655565550000056655660056005554455655555555555004055555565555565006707465444555555554455555566555555745554455455555555555555455555555545055554454", "555555555555555554555665564455066045045555550556005556505655555555565005500065555555555500455555550750056550555755577745556556655555555545555755555554553555555556565565555556554444555555055565", "555555555555555455555664566565655565750555500056606655600550557065000005550065545555505555645550550550555654505756777755455555655555555555556666555555465555545554555556555555656554455545556654", "555565555555555554564665455576666565565555500000566550000055567006055500065555056566500555545550565555555564500555500755555446544555555555555756666645553355555555344555555555655556555555455544", "555555554555555555666565546455666656405505506550056650000056505600005550050655005565656505055055555555555505560555557074445655556545555555555777555655555463555544554556445555555555556555556444", "555555554555555555665555006445666556665550000555566650055005565555500050065064000555055500046755755055565555655055557005544565555555455555555554555665655554344355545454446455555655656655665556", "554555555555555555665456566655666656665655005555455565065000550566050040055775700555556650050545555555555555065065055505577574455555555555555555444477555555655344445555556555466555555566555556", "555555555555555555555005566655555657355665566555555546666005006666654550005554500005505550005555555550555555556055505576554547744545545555555554555555456454445545355555545554444655656655555555", "555555555555555505546645554666555565555645466455566505506500600055566555550555570055555555055555555555055555556505550555545444555355454545555455545455555555444454553646665444454565565555566555", "555555555555555556555555545555576545555655665665454555550655550065575650050550057005555555555545555555505555550550555550075545554555454457456454554555555555554455456553545553445545455555555556", "555555555555555655555555555555656555555554565566455555555560055056555570555555775055555556555550555555505555550660055550075545555555665545345354554556555555555454445545454435554455554555445555", "555555555445655556656455555655567555565555565656555655555650565005665565505570550555055055655555565555055555555665555555007565655555655655545444435554545555556554554444556545555566455655545447", "555555555556655575656555555655555554644455565654555655656600550000657555055750545550055005554555565550000555555555555555007555555555555455565544545554555455566654565445445546657455555445565656", "555555655655565555465656656555555555545565556545555555654560000050555647054555055050055505555555555555000005556665565055557555555555555555455565554555555555554456555456554654564654356556654556", "555556555566565555555555654556666555555565556455555555555556555556055550554055555005550554555555555555555505555566555055550045453555555565665555555554555543455555446455654455445553665544454554", "555566555665565555555555555565665566555555555555545555555556555555007565554005755555555565555555555655555500555566055505455745555555434555554555555555554555045356454456555655555566465457444445", "555555555656665555555054555555555555555545555556455555555555555555000565550577755650005055745505555550055550055555655550555754555555455545554555555555555555445055345555555544554545565566554646", "505555555555565555555555554555655555555555555555565455555555555455665655550640555005554755750555555500555555505556655555545555544555555555554556556644555565555455550555555555464665566665566665", "505555555555650055555555455555445555555650455545666656556545555455553555655555555505654505550555555400555505555555655055555575654555555556555455655575555545555555445547465355465445655565664566", "055556556555550005655554555555555555555005555555455556665645555556555655656556556550555005550550555500555555555555555505505557756555555455555555777745555555565555555454454645544445554564566555", "000555555566550055555555655565555555555555555555545555566655555556546555645555564555456057557505555755555665555555565505555555074555455644555556666664544555455555555556554544454455444445556655"],
};

const makeArtwork = imagePiece(meta, data, {"birds": 8});

return {meta,create:makeArtwork};
},
"terraced-lakes-falls":()=>{
/* terraced-lakes-falls: a wall of waterfalls pouring from one turquoise lake into the next through an autumn forest, hand-built.
 * Painted once: the sky, hills of autumn forest in orange, gold and green, the upper lake's turquoise
 * band, the cliff of moss and travertine below it hung with curtains of falls, the lower lake, and a
 * wooden boardwalk across the foreground. Each frame pours the falls, churns white water where they
 * land, walks people along the boardwalk, paddles ducks across and drops leaves. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, falls, snow, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FOREST = 2, LAKE = 3, CLIFF = 4, FALL = 5, WALK = 6;
const UP = 32, LIP = 42, LO = 60;

const base = new Canvas();
base.sky([[0, "#88b4e0"], [1, "#e4eef4"]], SKY, 0, 30);
// the autumn forest on the hills behind: a mottle of green, gold, orange and rust
const crest = base.ridge({ base: 0.2, amp: 0.08, f: 3, seed: 2, top: "#c0cc9c", bot: "#a8b888", depth: 20, m: FOREST });
const AUT = ["#b4cc80", "#f8dc84", "#f8c090", "#ecac80", "#d4e094"].map(hex);
const autumn = (x, y) => { const n = fbm(x / 4, y / 3, 3, 5), k = Math.floor(clamp(n * 1.2 - 0.1) * 4.99); return mix(AUT[k], hex("#5a6a44"), noise2(x / 2, y / 2, 9) > 0.56 ? 0.55 : 0); };
for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.floor(crest[x])); y < UP + 2; y++) base.put(x, y, autumn(x, y), FOREST);
// the upper lake: a turquoise band, pale where it shallows at the lip
const upTop = (x) => UP + fbm(x / 10, 1, 2, 4) * 3, lip = (x) => LIP + Math.sin(x / 11) * 1.2 + fbm(x / 6, 2, 2, 6) * 2;
for (let x = 0; x < W; x++) for (let y = Math.floor(upTop(x)); y < lip(x); y++) base.put(x, y, mix(hex("#7ad0cc"), hex("#c8f4e8"), clamp((y - upTop(x)) / (lip(x) - upTop(x)))), LAKE);
// the sunlit moss and travertine slope the water spills down
for (let x = 0; x < W; x++) for (let y = Math.floor(lip(x)); y < LO + 2; y++) base.put(x, y, noise2(x / 2, y / 2, 3) > 0.66 ? hex("#6a8a5a") : mix(hex("#cce098"), hex("#a0bc78"), clamp((y - lip(x)) / 18 + fbm(x / 3, y / 3, 2, 8) * 0.4)), CLIFF);
// the falls: short spills of many widths, some starting below the lip where the water finds a channel
const FALLS = [[6, 3, 0], [18, 6, 2], [33, 2, 5], [42, 8, 0], [60, 4, 4], [72, 2, 1], [82, 10, 0], [100, 3, 6], [110, 6, 1], [126, 2, 3], [136, 9, 0], [154, 4, 5], [166, 6, 2], [182, 3, 0]];
for (const [x, w, d] of FALLS) for (let xx = x; xx < x + w; xx++) base.rect(xx, lip(xx) - 1 + d, xx + 1, LO + 1, "#d8f0ec", FALL);
// autumn trees standing on the slope between the falls, some in front of them
for (let i = 0; i < 22; i++) { const x = 2 + i * 9 + (i % 3) * 2, y = LIP + 6 + ((i * 7) % 12); base.ellipse(x, y, 3 + (i % 3), 3, AUT[(i * 3) % 5], CLIFF); base.ellipse(x + 1, y + 1, 2, 1.6, mix(AUT[(i * 3) % 5], hex("#8a7a5a"), 0.3), CLIFF); }
// the lower lake mirroring the falls and the slope, deepening to turquoise toward us
const snap = new Canvas().copy(base);
base.rect(0, LO, W, H, (x, y) => mix(snap.get(x, 2 * LO - y - 1), hex("#6ac8c4"), clamp(0.35 + (y - LO) / 50)), LAKE);
// the boardwalk across the foreground, on posts
const BW = [[0, 92], [62, 84], [120, 96], [192, 88]];
for (let i = 0; i < BW.length - 1; i++) { base.line(BW[i][0], BW[i][1] + 1, BW[i + 1][0], BW[i + 1][1] + 1, "#8a6a4a", 1, WALK); base.line(BW[i][0], BW[i][1], BW[i + 1][0], BW[i + 1][1], "#e8cca0", 1, WALK); }
for (let x = 4; x < W; x += 8) { const i = Math.min(2, Math.floor(x / 64)), u = (x - BW[i][0]) / (BW[i + 1][0] - BW[i][0]), y = lerp(BW[i][1], BW[i + 1][1], u); base.rect(x, y + 2, x + 1, y + 4, "#8a6a4a", WALK); }

balance(base, 0.35);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#eef8f8", "#a9d8dc", "#2a2a2a", "#3a6a4a", "#f2c84a", "#e86a4a", "#3a6aa8"] });

const meta = {
  slug: "terraced-lakes-falls",
  name: "Terraced Lakes Falls",
  category: "landscapes",
  note: "Turquoise lakes step down through an autumn forest, waterfalls pouring over the mossy lips between them, as walkers cross the wooden boardwalk and leaves drift down.",
  tags: ["plitvice", "lakes", "waterfalls", "autumn", "forest", "boardwalk", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const along = (p) => { const i = Math.min(2, Math.floor(p * 3)), u = p * 3 - i; return [lerp(BW[i][0], BW[i + 1][0], u), lerp(BW[i][1], BW[i + 1][1], u)]; };

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    for (const [x, w, d] of FALLS) falls(f, t, x, x + w, LIP - 1 + d, LO + 1, { c: "#ffffff", c2: "#a9d8dc", speed: 20, only: FALL });
    // white water where the falls land
    for (const [x, w] of FALLS) for (let k = -1; k < w + 2; k++) { f.add(x + k, LO + 1 + Math.round(Math.sin(t * 6 + k) * 0.6), "#ffffff", 0.8, LAKE); f.add(x + k, LO + 2, "#eef8f8", 0.5, LAKE); }
    // walkers along the boardwalk
    for (let i = 0; i < 4; i++) { const [x, y] = along(((t / 40) + i * 0.09) % 1); person(f, x, y - 1, { body: ["#e86a4a", "#3a6aa8", "#f2c84a", "#ffffff"][i], head: "#e8c8a0", step: Math.floor(t * 3 + i) }); }
    // ducks paddling across the lowest lake, a small wake behind each
    for (let i = 0; i < 2; i++) { const x = ((t * 1.6 + i * 70) % (W + 20)) - 10, y = 102 + i * 3; f.rect(x, y - 1, x + 3, y + 1, "#3a6a4a"); f.put(x + 3, y - 2, "#3a6a4a"); f.put(x + 4, y - 2, "#f2c84a"); for (let k = 1; k < 7; k++) f.add(x - k, y + 1 + (k % 2), "#eef8f8", 0.5 * (1 - k / 7), LAKE); }
    // leaves drifting down
    snow(f, t, { n: 40, c: "#f0a068", speed: 4, sway: 3, seed: 3, a: 1 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"thundering-falls-rainbow":()=>{
/* thundering-falls-rainbow: a mile-wide curtain of water pouring into a gorge, spray rising and a rainbow in it, hand-built.
 * Painted once: the sky, the lip of the falls running across the frame, the dark basalt gorge, the
 * rainforest on the near edge and a standing rainbow in the spray. Each frame pours the water down the
 * face, boils the spray up out of the gorge and sends a pair of birds through. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, falls, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, LIP = 2, FACE = 3, GORGE = 4, FOREST = 5;
const LIPY = 40, FOOT = 86;

const base = new Canvas();
base.sky([[0, "#5a8ac8"], [0.7, "#a8c8e4"], [1, "#e4ecf0"]], SKY, 0, LIPY);
// the far side: the plateau and the lip of the falls running right across
base.rect(0, LIPY - 6, W, LIPY, (x, y) => mix(hex("#7a9a6a"), hex("#4a6a4a"), (y - LIPY + 6) / 6), LIP);
// the face the water falls down (painted dark; the water is drawn every frame)
base.rect(0, LIPY, W, FOOT, (x, y) => mix(hex("#4a4a52"), hex("#2a2a32"), clamp((y - LIPY) / 46)), FACE);
// the gorge below: dark basalt walls and the boiling pool
base.rect(0, FOOT, W, H, (x, y) => mix(hex("#5a5a62"), hex("#2a2a30"), clamp((y - FOOT) / 22 + noise2(x / 4, y / 3, 3) * 0.3)), GORGE);
// rainforest crowding the near edge at the bottom left and right
for (let x = 0; x < W; x++) {
  const top = (x < 50 ? 74 + x * 0.3 : x > 150 ? 74 + (W - x) * 0.3 : 200) + fbm(x / 5, 2, 3, 6) * 6;
  for (let y = Math.floor(top); y < H; y++) base.put(x, y, mix(hex("#5a8a4a"), hex("#1e3a24"), clamp((y - top) / 24 + fbm(x / 3, y / 3, 3, 8) * 0.4)), FOREST);
}

balance(base, 0.45);
const PAL = fitPalette(base, { n: 46, extras: ["#ffffff", "#eef6ff", "#a9c8dc", "#e84a4a", "#f8a83a", "#f8e84a", "#4ac84a", "#4a8ae8", "#8a5ae8", "#1e1e28"] });

const meta = {
  slug: "thundering-falls-rainbow",
  name: "Thundering Falls Rainbow",
  category: "landscapes",
  note: "A mile-wide curtain of water pours into a basalt gorge, spray boiling up out of it with a rainbow standing in the mist and the rainforest dripping at its edge.",
  tags: ["victoria-falls", "waterfall", "zambia", "zimbabwe", "rainbow", "wonder", "halftone", "spray"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const RAINBOW = ["#e84a4a", "#f8a83a", "#f8e84a", "#4ac84a", "#4a8ae8", "#8a5ae8"];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the water: streaks pouring down the whole face, gaps where rock shows through
    falls(f, t, 0, W, LIPY, FOOT, { c: "#ffffff", c2: "#a9c8dc", speed: 26, only: FACE });
    for (const gx of [34, 92, 150]) for (let y = LIPY + 4; y < FOOT; y++) for (let x = gx; x < gx + 3; x++) f.add(x, y, "#2a2a32", 0.6, FACE);
    // spray boiling up out of the gorge and hiding the foot of the falls
    mist(f, t, { y0: 56, y1: 104, c: "#eef6ff", a: 0.95, speed: -0.12, scale: 18, cut: 0.32, seed: 7 });
    // the rainbow standing in the spray
    for (let k = 0; k < RAINBOW.length; k++) {
      const r = 64 - k * 1.6;
      for (let a = 0.15; a < Math.PI - 0.15; a += 0.012) {
        const x = 96 + Math.cos(a) * r * 1.4, y = 112 - Math.sin(a) * r;
        if (y > 52) f.add(x, y, RAINBOW[k], 0.45);
      }
    }
    birds(f, t, { n: 2, y: 22, period: 12, c: "#1e1e28", only: SKY, spread: 2 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"tokyo-crossing":()=>{
/* tokyo-crossing: a busy night scramble crossing, crowds streaming under glowing billboards. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#06061a", "#1a1236", "#341a48"], 4));
const BLDG = grp(["#0c0e1c", "#161a2c", "#22263c"]);
const WIN = grp(["#2a2a3a", "#ffd58a", "#9ae0ff"]);
const ADS = [
  grp(gradient(["#3a0a3a", "#d02aa0", "#ff7ae0"], 4)),
  grp(gradient(["#06303a", "#10b0d0", "#7af4ff"], 4)),
  grp(gradient(["#3a2000", "#e08a10", "#ffd060"], 4)),
  grp(gradient(["#3a0612", "#e0283c", "#ff8a96"], 4)),
  grp(gradient(["#0a3010", "#2ac040", "#a0ff9a"], 4)),
];
const ASPH = grp(gradient(["#0a0b14", "#141624", "#1e2234"], 4));
const STRIPE = grp(["#8a8ea4", "#d8dae4"]);
const WALK = grp(["#5a5e74", "#9a9eb4"]);
const HEAD = grp(["#1a1414", "#e0b090"]);
const CLOTH = grp(["#ff4a5a", "#ffd23a", "#f4f4f8", "#3a8aff", "#2a2a36", "#ff8a2a", "#7ae07a", "#c86ae0"]);
const SIG = grp(["#3aff8a", "#ff3a3a"]);

const meta = {
  slug: "tokyo-crossing",
  name: "Tokyo Crossing",
  category: "landscapes",
  note: "Crowds stream across a scramble crossing at night beneath walls of glowing, flickering billboards.",
  tags: ["city", "night", "crowd", "neon", "street", "wallpaper"],
  cols: 100, rows: 38, fps: 24,
  palette: palette(P),
};

const STREET = 15;
const words = ["SALE", "NEW", "LIVE", "OPEN", "24H", "MUSIC", "GAMES", "CAFE"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(77);
  // building blocks and their windows
  const bmask = new Int8Array(cols * STREET);
  for (let x = 0; x < cols;) {
    const w = 6 + Math.floor(r() * 10), top = Math.floor(r() * 5);
    for (let i = x; i < Math.min(cols, x + w); i++) for (let y = top; y < STREET; y++) bmask[i + y * cols] = (i - x) % 3 === 1 && y % 2 === 1 ? 2 : 1;
    x += w;
  }
  const ads = [
    { x: 2, y: 2, w: 16, h: 6, c: 0, kind: "bars" },
    { x: 22, y: 1, w: 14, h: 5, c: 2, kind: "word" },
    { x: 40, y: 2, w: 20, h: 6, c: 1, kind: "wave" },
    { x: 64, y: 1, w: 12, h: 5, c: 3, kind: "word" },
    { x: 80, y: 3, w: 18, h: 6, c: 4, kind: "bars" },
    { x: 24, y: 8, w: 30, h: 3, c: 2, kind: "ticker" },
    { x: 62, y: 8, w: 14, h: 4, c: 0, kind: "word" },
  ];
  const ticker = "  NEW ARRIVALS  *  LIVE TONIGHT  *  OPEN LATE  *  FREE WIFI  *";
  // walking routes across the crossing: [x0, y0, x1, y1]
  const routes = [
    [-3, 20, 103, 20], [103, 21, -3, 21], [-3, 32, 103, 32], [103, 33, -3, 33],
    [10, 16, 10, 37], [12, 37, 12, 16], [88, 16, 88, 37], [90, 37, 90, 16],
    [8, 17, 92, 36], [92, 17, 8, 36], [90, 36, 10, 17],
  ];
  const people = Array.from({ length: 120 }, () => {
    const rt = routes[Math.floor(r() * routes.length)];
    const len = Math.hypot(rt[2] - rt[0], (rt[3] - rt[1]) * 2);
    return { rt, sp: (3 + r() * 3) / len, p: r(), off: (r() - 0.5) * 2.5, c: Math.floor(r() * 8) / 7, hair: r() < 0.8 ? 0 : 1 };
  });

  return (t) => {
    g.clear();
    // skyline, windows
    for (let y = 0; y < STREET; y++) for (let x = 0; x < cols; x++) {
      const m = bmask[x + y * cols];
      if (!m) g.set(x, y, "▓", SKY(y / STREET));
      else if (m === 2) {
        const on = noise2(x * 0.7, y * 0.9 + Math.floor(t * 0.3), 5) > 0.45;
        g.set(x, y, on ? "▪" : "·", WIN(on ? ((x + y) % 5 === 0 ? 1 : 0.5) : 0));
      } else g.set(x, y, "█", BLDG((x * 3 + y) % 7 === 0 ? 1 : 0));
    }
    // billboards, each with its own animation
    ads.forEach((a, ai) => {
      const C = ADS[a.c];
      g.box(a.x, a.y, a.w, a.h, "light", C(0.4));
      for (let j = 1; j < a.h - 1; j++) for (let i = 1; i < a.w - 1; i++) {
        const x = a.x + i, y = a.y + j;
        let v = 0;
        if (a.kind === "bars") v = 0.5 + 0.5 * Math.sin(i * 0.6 - t * 4 + j * 0.8 + ai);
        else if (a.kind === "wave") v = 0.5 + 0.5 * Math.sin(Math.hypot(i - a.w / 2, (j - a.h / 2) * 2) * 0.9 - t * 5);
        else v = 0.15;
        g.set(x, y, v > 0.66 ? "█" : v > 0.33 ? "▓" : "▒", C(v));
      }
      if (a.kind === "word") {
        const wd = words[(Math.floor(t * 0.5) + ai) % words.length];
        const flash = Math.floor(t * 2 + ai) % 4 !== 0;
        g.text(a.x + Math.floor((a.w - wd.length) / 2), a.y + Math.floor(a.h / 2), wd, C(flash ? 1 : 0.5));
      }
      if (a.kind === "ticker") {
        const off = Math.floor(t * 8);
        for (let i = 1; i < a.w - 1; i++) g.set(a.x + i, a.y + 1, ticker[(i + off) % ticker.length], C(1));
      }
    });
    // street, sidewalks, crossings
    for (let y = STREET; y < rows; y++) for (let x = 0; x < cols; x++) {
      const glow = Math.exp(-(y - STREET) / 4) * 0.6;
      const side = y < STREET + 2 || y > rows - 2;
      let ch = "█", col = ASPH(clamp(0.2 + glow + noise2(x * 0.3, y * 0.7, 3) * 0.3));
      if (side) { ch = "▓"; col = WALK(y === STREET ? 1 : 0); }
      else if ((y >= 19 && y <= 22) || (y >= 31 && y <= 34)) { if (x % 4 < 2) { ch = "█"; col = STRIPE(1); } }
      else if ((x >= 7 && x <= 14) || (x >= 85 && x <= 92)) { if (y % 2 === 0) { ch = "█"; col = STRIPE(0); } }
      else {
        // diagonal scramble stripes
        const d1 = (x - 8) * 0.5 - (y - 17) * 1.05, d2 = (92 - x) * 0.5 - (y - 17) * 1.05;
        if ((Math.abs(d1) < 1.6 || Math.abs(d2) < 1.6) && Math.floor((x + y * 2) / 2) % 2 === 0) { ch = "▓"; col = STRIPE(0); }
      }
      g.set(x, y, ch, col);
    }
    // walk signals
    const walk = 1;
    for (const [sx, sy] of [[5, STREET - 3], [94, STREET - 3]]) { g.set(sx, sy, "█", BLDG(2)); g.set(sx, sy + 1, "■", SIG(walk ? 0 : 1)); g.set(sx, sy + 2, "│", WALK(1)); }
    // the crowd, sorted top to bottom so nearer walkers overlap farther ones
    const pos = people.map((pp) => {
      const [x0, y0, x1, y1] = pp.rt;
      const u = (t * pp.sp + pp.p) % 1;
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      return [x0 + dx * u + (-dy / l) * pp.off * 1.5, y0 + dy * u + (dx / l) * pp.off * 0.6, pp, u];
    }).sort((a, b) => a[1] - b[1]);
    for (const [x, y, pp, u] of pos) {
      if (y < STREET + 1) continue;
      const step = Math.floor(u * 400 + pp.p * 10) % 2;
      g.set(x, y - 1, "●", HEAD(pp.hair));
      g.set(x, y, step ? "▙" : "▟", CLOTH(pp.c));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tropical-island":()=>{
/* tropical-island: a palm island in a turquoise sea, waves lapping at the sand under a high sun. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#1c64c8", "#3c8ee0", "#78bdf0", "#c4e8ff"], 10));
const SUN = grp(["#fff6c8", "#ffffff"]);
const CLOUD = grp(gradient(["#b0cce8", "#e4f0fc", "#ffffff"], 4));
const SEA = grp(gradient(["#06407e", "#0a6aa8", "#10a0c4", "#38d0d0", "#8cf0e0"], 12));
const FOAM = grp(["#d8fff8", "#ffffff"]);
const SAND = grp(gradient(["#c89a58", "#ecc888", "#fff0c8"], 6));
const TRUNK = grp(["#5a3a1e", "#8a6034"]);
const LEAF = grp(gradient(["#0e4a1e", "#1e7a2a", "#48b03a", "#8ad84a"], 6));
const NUT = grp(["#3a2410"]);

const meta = {
  slug: "tropical-island",
  name: "Tropical Island",
  category: "landscapes",
  note: "Swaying palms on a small island ringed by turquoise water, waves lapping under a high sun.",
  tags: ["island", "beach", "ocean", "summer", "tropical", "wallpaper"],
  cols: 96, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const HZ = 14, IX = 54, IY = 26;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const palms = [[47, IY - 1, -0.35, 13, 0], [56, IY - 2, 0.15, 16, 2], [64, IY - 1, 0.45, 11, 4]];
  const sx = 22, sy = 4;

  return (t) => {
    g.clear();
    // sky with sun and drifting cumulus
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - sx) / 2, y - sy);
      const v = clamp(y / HZ * 0.9 + Math.exp(-d / 7) * 0.6);
      const c = fbm(x * 0.06 - t * 0.08, y * 0.3, 4, 3) * (1 - Math.abs(y - 8) / 6);
      if (d < 2.6) g.set(x, y, "█", SUN(d < 1.6 ? 1 : 0));
      else if (c > 0.36) g.set(x, y, c > 0.48 ? "█" : c > 0.42 ? "▓" : "▒", CLOUD(clamp((c - 0.36) * 5 + (8 - y) * 0.08)));
      else g.set(x, y, v > 0.5 ? "█" : "▓", SKY(v));
    }
    // sea: deep at the horizon, turquoise near the island, sun glitter
    for (let y = HZ; y < rows; y++) {
      const d = (y - HZ) / (rows - HZ);
      for (let x = 0; x < cols; x++) {
        const isl = Math.hypot((x - IX) / 26, (y - IY) / 7);
        const shallow = clamp(1.4 - isl);
        const w = fbm(x * 0.08 - t * 0.25, y * 0.5 + t * 0.12, 3, 5);
        const glit = Math.exp(-(((x - sx) / (3 + d * 6)) ** 2)) * (0.5 + 0.5 * Math.sin(t * 3 + x * 0.9 + y * 2.1));
        if (glit > 0.7 && w > 0.45) { g.set(x, y, "▓", FOAM(1)); continue; }
        const v = clamp(0.15 + d * 0.35 + shallow * 0.55 + (w - 0.5) * 0.5);
        const crest = Math.sin(x * 0.12 + y * 1.3 - t * 1.6 + w * 4) > 0.975;
        g.set(x, y, crest ? "▀" : w > 0.6 ? "▓" : "█", crest ? FOAM(0) : SEA(v));
      }
    }
    // island sand, with foam lapping at the edge
    for (let y = IY - 4; y < IY + 5; y++) for (let x = IX - 22; x <= IX + 22; x++) {
      const a = Math.atan2(y - IY, (x - IX) / 3);
      const lap = 0.08 * Math.sin(t * 2.2 + a * 3) + 0.04 * Math.sin(t * 3.7 - a * 5);
      const rr = Math.hypot((x - IX) / 19, (y - IY) / 3.6);
      if (rr < 1 - 0.12 + lap) {
        const v = clamp(0.4 + (IY - y) * 0.12 + noise2(x * 0.4, y, 9) * 0.3);
        g.set(x, y, "█", SAND(v));
      } else if (rr < 1.08 + lap) g.set(x, y, "▓", FOAM(rr < 1 + lap ? 1 : 0));
      else if (rr < 1.18 + lap * 1.5 && Math.sin(a * 9 + t * 2) > 0) g.set(x, y, "▒", FOAM(0));
    }
    // palms: curved trunks and drooping fronds that sway
    for (const [bx, by, lean, h, ph] of palms) {
      const sway = Math.sin(t * 1.3 + ph) * 0.6;
      let tx = bx, ty = by;
      for (let j = 0; j < h; j++) {
        const f = j / h;
        tx = bx + lean * j + f * f * (lean * 6 + sway);
        ty = by - j;
        g.set(tx, ty, j % 2 ? "▓" : "█", TRUNK(j % 2));
        g.set(tx + 1, ty, j % 2 ? "▒" : "▓", TRUNK(0));
      }
      const top = [tx + 0.5, ty - 0.5];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU + 0.2 + Math.sin(t * 1.6 + k + ph) * 0.08;
        const dx = Math.cos(a), dir = Math.sin(a);
        const len = 9 + (k % 3);
        for (let s = 0; s <= len; s++) {
          const fx = top[0] + dx * s * 1.7 + sway * s * 0.1;
          const fy = top[1] + dir * s * 0.45 + 0.022 * s * s * 1.6 - (dir < 0 ? 0 : 0);
          const v = clamp(0.25 + (1 - s / len) * 0.4 + (dir < 0 ? 0.3 : 0));
          g.set(fx, fy, s === len ? "▒" : "█", LEAF(v));
          if (s > 2 && s < len - 1) g.set(fx, fy + 1, "▒", LEAF(v * 0.6));
        }
      }
      g.set(top[0] - 1, top[1] + 1, "●", NUT(0)); g.set(top[0] + 1, top[1] + 1, "●", NUT(0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tulip-fields-windmill":()=>{
/* tulip-fields-windmill: stripes of tulips in every colour running to a windmill whose sails turn against a big sky, hand-built.
 * Painted once: the wide sky, the flat horizon with its tree line and farm, the windmill's tapering body
 * and cap, and the bands of tulips in pink, yellow, white, coral and lilac converging on it, green
 * leaves between the rows. Each frame turns the sails, drifts the clouds, rides a cyclist along the
 * path, and flies birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, puffs, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FAR = 2, MILL = 3, FIELD = 4, PATH = 5;
const HOR = 54, MX = 128, VX = 118;

const base = new Canvas();
base.sky([[0, "#5a94d4"], [0.7, "#a8cce8"], [1, "#e4eef4"]], SKY, 0, HOR + 1);
// the flat horizon: a tree line, a farmhouse, a far church spire
for (let x = 0; x < W; x++) { const top = HOR - 3 - Math.max(0, fbm(x / 5, 1, 2, 3) * 4 - 1); for (let y = Math.floor(top); y < HOR + 1; y++) base.put(x, y, "#4a6a4a", FAR); }
base.rect(30, HOR - 7, 42, HOR, "#c87a6a", FAR); base.poly([[29, HOR - 7], [43, HOR - 7], [36, HOR - 12]], "#5a4a48", FAR); base.rect(166, HOR - 14, 168, HOR, "#5a5a68", FAR);
// the windmill: tapering octagonal body, the gallery around its waist, the thatched cap
for (let y = 22; y < HOR + 2; y++) { const w = lerp(5, 10, (y - 22) / 32); base.rect(MX - w, y, MX + w, y + 1, (x) => mix(hex("#6a5a52"), hex("#3a302c"), clamp((x - MX + w) / (2 * w))), MILL); }
base.rect(MX - 11, 40, MX + 11, 41, "#2a2420", MILL);
base.ellipse(MX, 22, 6, 3.5, "#4a3a32", MILL);
base.rect(MX - 2, HOR - 6, MX + 2, HOR + 2, "#f4ead8", MILL); base.rect(MX - 3, 30, MX - 1, 33, "#f4ead8", MILL);
// the tulip fields: coloured bands radiating from the vanishing point, leaves between
const COLS = ["#f8a8c8", "#f8e070", "#ffffff", "#f8a088", "#d0b0f0", "#f8c8a0", "#f890a8"].map(hex);
base.rect(0, HOR + 1, W, H, (x, y) => {
  const d = (y - HOR) / (H - HOR), a = (x - VX) / Math.max(0.5, y - HOR + 1), band = Math.floor(a * 2.2 + 50), within = (a * 2.2 + 50) % 1;
  if (within < 0.2 + 0.1 * (1 - d)) return mix(hex("#5a8a4a"), hex("#3a6a3a"), d);
  return mix(COLS[band % COLS.length], hex("#ffffff"), clamp((1 - d) * 0.25));
}, FIELD);
// a farm path running toward the mill
for (let y = HOR + 1; y < H; y++) { const w = 0.5 + (y - HOR) * 0.08, x = VX - 2 - (y - HOR) * 0.9; base.rect(x - w, y, x + w, y + 1, "#d8c8a8", PATH); }

balance(base, 0.4);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#2a2420", "#f4ead8", "#3a6aa8", "#e86a4a", "#e8c8a0"] });

const meta = {
  slug: "tulip-fields-windmill",
  name: "Tulip Fields Windmill",
  category: "landscapes",
  note: "Stripes of tulips in pink, yellow, white, coral and lilac run to a windmill whose sails turn against a big sky as a cyclist rides the farm path.",
  tags: ["tulips", "windmill", "netherlands", "fields", "spring", "flowers", "nature", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.15, 0.12, 6, "#ffffff", 0.8, "#dce6f0"], [0.55, 0.08, 5, "#ffffff", 0.6, "#dce6f0"], [0.85, 0.22, 4, "#ffffff", 0.7, "#dce6f0"]], SKY);
    // the sails: four lattice blades turning around the hub (one turn every 8 s)
    const a0 = (t / 8) * Math.PI * 2, hx = MX, hy = 24;
    for (let k = 0; k < 4; k++) {
      const a = a0 + (k * Math.PI) / 2, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      for (let r = 2; r < 24; r++) {
        f.put(hx + ca * r, hy + sa * r, "#2a2420");
        if (r > 5) for (let w = 1; w < 5; w++) f.put(hx + ca * r + px * w, hy + sa * r + py * w, (r + w) % 3 === 0 ? "#2a2420" : "#f4ead8");
      }
    }
    f.rect(hx - 1, hy - 1, hx + 2, hy + 2, "#2a2420");
    // a cyclist riding the path toward the mill and shrinking into the distance (20 s)
    const p = (t % 20) / 20, y = lerp(H - 2, HOR + 4, p), s = lerp(1.6, 0.5, p), x = VX - 2 - (y - HOR) * 0.9, sp = Math.floor(t * 6) % 2;
    f.rect(x - 1 * s, y - 6 * s, x + 1 * s, y - 3 * s, "#e86a4a"); f.rect(x - 0.5 * s, y - 7.5 * s, x + 1 * s, y - 6 * s, "#e8c8a0");
    for (const dx of [-2.5, 2.5]) { f.put(x + dx * s - 1, y - 1, "#2a2420"); f.put(x + dx * s + 1, y - 1, "#2a2420"); f.put(x + dx * s, y - 2 + sp, "#2a2420"); f.put(x + dx * s, y, "#2a2420"); }
    f.line(x - 2.5 * s, y - 1, x + 2.5 * s, y - 1, "#2a2420", 1);
    birds(f, t, { n: 5, y: 12, period: 16, c: "#2a2420", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"turquoise-lake-canoe":()=>{
/* turquoise-lake-canoe: a red canoe gliding across an impossibly turquoise lake ringed by ten jagged peaks and pines, morning, hand-built.
 * Painted once: the clear sky, the wall of jagged grey peaks with snow in their gullies, the scree slopes,
 * the dark pine shores and the vivid turquoise lake mirroring the peaks. Each frame paddles the canoe
 * across with its ripples, drifts morning mist over the water and flies birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, pine, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PEAK = 2, SHORE = 3, LAKE = 4;
const WL = 72;

const base = new Canvas();
base.sky([[0, "#3a7ad8"], [0.7, "#8ab8e8"], [1, "#d4e4f4"]], SKY, 0, 40);
// the wall of peaks: jagged, steep, grey with snow in the gullies, lit from the left
for (let x = 0; x < W; x++) {
  // ten peaks of different heights and widths, not a regular saw
  const peaks = [[8, 30], [26, 20], [46, 28], [66, 16], [88, 24], [106, 12], [126, 22], [146, 18], [166, 26], [186, 20]];
  let top = 64;
  for (const [px, ph] of peaks) top = Math.min(top, ph + Math.abs(x - px) * (1.3 + (px % 3) * 0.25));
  top += fbm(x / 4, 2, 3, 4) * 5;
  for (let y = Math.floor(top); y < 64; y++) {
    const gully = Math.sin(x * 0.6 + y * 0.3 + noise2(x / 4, y / 6, 3) * 3) > 0.75, d = (y - top) / 46;
    base.put(x, y, gully && d < 0.6 ? hex("#f4f8fc") : mix(hex("#c8ccd4"), hex("#6a6e7a"), clamp(d * 0.8 + (Math.sin(x * 0.35) > 0 ? 0.15 : 0))), PEAK);
  }
}
// scree fans and the pine shore
for (let x = 0; x < W; x++) for (let y = 56; y < WL; y++) if (base.maskAt(x, y) === PEAK || y > 62) base.put(x, y, mix(hex("#a8a49c"), hex("#7a7670"), (y - 56) / 16), SHORE);
for (let i = 0; i < 40; i++) { const x = (i * 23) % W + (i % 3), h = 10 + (i % 5) * 3; pine(base, x, WL, h, i % 2 ? "#1e3a2a" : "#2a4a32", SHORE); }
// the lake: vivid turquoise, the peaks mirrored, deeper colour toward us
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(mix(snap.get(x, 2 * WL - y - 1), hex("#3ac8d0"), 0.55), hex("#1a8a9a"), clamp((y - WL) / 40)), LAKE);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 50, extras: ["#e83a2a", "#ffffff", "#1e1a1e", "#f4ece4", "#ffd23a"] });

const meta = {
  slug: "turquoise-lake-canoe",
  name: "Turquoise Lake Canoe",
  category: "landscapes",
  note: "A red canoe glides across an impossibly turquoise lake ringed by jagged peaks and dark pines, morning mist lifting off the water around it.",
  tags: ["moraine-lake", "canada", "rockies", "lake", "canoe", "mountains", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: WL - 4, y1: WL + 14, c: "#f4ece4", a: 0.45, speed: 0.05, scale: 24, cut: 0.48 });
    // the canoe: long red hull, two paddlers, paddles dipping alternately, a V of ripples
    const x = across(t, 4, 0.2), y = 94, st = Math.sin(t * 2.2);
    for (let k = 2; k < 22; k++) { const a = (1 - k / 22) * 0.45; f.add(x - k, y + 1 + k * 0.2, "#ffffff", a, LAKE); f.add(x - k, y - k * 0.12, "#ffffff", a * 0.6, LAKE); }
    for (let i = -9; i <= 9; i++) { const lift = Math.pow(Math.abs(i) / 9, 3) * 2; f.put(x + i, y - lift, "#e83a2a"); f.put(x + i, y + 1 - lift * 0.5, "#e83a2a"); }
    for (const [px, ph, c] of [[-4, 0, "#ffd23a"], [4, Math.PI, "#1e1a1e"]]) {
      f.rect(x + px, y - 5, x + px + 1, y - 1, c); f.put(x + px, y - 6, "#f4ece4");
      const s = Math.sin(t * 2.2 + ph);
      f.line(x + px, y - 3, x + px + (s > 0 ? 3 : -3), y + 2, "#1e1a1e", 1);
    }
    birds(f, t, { n: 4, y: 12, period: 17, c: "#1e1a1e", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"underwater-reef":()=>{
/* underwater-reef: a coral reef with fish swimming, light rays from the surface and rising bubbles. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SEA = add(gradient(["#031432", "#06305e", "#0a5a8a", "#1a8eb4", "#5cc8dc"], 14));
const RAY = add(["#7adcea", "#b8f0f6"]);
const SAND = add(gradient(["#4a4a52", "#8a7c62", "#c8b080", "#e8d4a4"], 6));
const CORAL = add(["#ff5a7a", "#ff8a5a", "#ffb84a", "#c84ac8", "#8a5aff", "#ff7ab8", "#e0405a"]);
const WEED = add(["#1a6a3a", "#2ea05a", "#6ad07a"]);
const FISH = add(["#ffa040", "#ffffff", "#ffe04a", "#4ac8ff", "#ff5a5a", "#b06aff", "#5affc8"]);
const BUB = add(["#c8f4ff", "#ffffff"]);

const meta = {
  slug: "underwater-reef",
  name: "Underwater Reef",
  category: "landscapes",
  note: "A coral reef where fish swim through shafts of light falling from the surface as bubbles rise.",
  tags: ["ocean", "underwater", "fish", "coral", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(P),
};

const FR = ["><(((°>", "><>", "▶█▌█▌◀".split("").reverse().join(""), "><((°>", "><=>"];
const flip = (s) => s.split("").reverse().map((c) => ({ ">": "<", "<": ">", "(": ")", ")": "(", "▶": "◀", "◀": "▶", "▌": "▐", "▐": "▌" }[c] || c)).join("");

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(21);
  // static reef: build once into arrays
  const rch = new Array(cols * rows).fill(null), rco = new Array(cols * rows).fill(null);
  const put = (x, y, ch, co) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < cols && y < rows) { rch[x + y * cols] = ch; rco[x + y * cols] = co; } };
  const bed = Array.from({ length: cols }, (_, x) => 30 + Math.round(fbm(x * 0.08, 2, 3, 6) * 4 - 1));
  for (let x = 0; x < cols; x++) for (let y = bed[x]; y < rows; y++) {
    const v = clamp(0.7 - (y - bed[x]) * 0.08 + (fbm(x * 0.3, y * 0.6, 2, 1) - 0.5) * 0.6);
    put(x, y, v > 0.6 ? "▓" : v > 0.35 ? "▒" : "░", KEYS[SAND + clamp(Math.floor(v * 6), 0, 5)]);
  }
  // brain corals: lumpy domes
  for (const [cx, rad, c] of [[12, 6, 0], [44, 5, 2], [78, 7, 1], [93, 4, 5]]) {
    const by = bed[cx];
    for (let y = by - rad; y <= by; y++) for (let x = cx - rad * 1.6; x <= cx + rad * 1.6; x++) {
      const d = Math.hypot((x - cx) / (rad * 1.6), (y - by) / rad);
      if (d < 1) { const groove = Math.sin(x * 1.1 + y * 2.3 + Math.sin(y * 1.7) * 2) > 0.3; put(x, y, groove ? "▒" : d < 0.7 ? "█" : "▓", KEYS[CORAL + (groove && d < 0.8 ? 6 : c)]); }
    }
  }
  // branching corals: recursive limbs
  const branch = (x, y, a, len, depth, c) => {
    for (let i = 0; i < len; i++) { x += Math.cos(a); y -= Math.sin(a) * 0.6; put(x, y, depth > 1 ? "█" : "▓", KEYS[CORAL + c]); }
    put(x, y - 1, "●", KEYS[CORAL + (c === 3 ? 5 : 2)]);
    if (depth > 0) { branch(x, y, a + 0.5 + r() * 0.3, len * 0.7, depth - 1, c); branch(x, y, a - 0.5 - r() * 0.3, len * 0.7, depth - 1, c); }
  };
  for (const [x, c] of [[26, 3], [58, 0], [68, 4], [35, 5]]) branch(x, bed[x], Math.PI / 2, 4 + r() * 2, 3, c);
  // fan coral lattice
  for (const fx of [86, 4]) for (let y = bed[fx] - 10; y < bed[fx]; y++) {
    const w = Math.round(Math.sin(((y - (bed[fx] - 10)) / 10) * Math.PI) * 5);
    for (let x = fx - w; x <= fx + w; x++) put(x, y, (x + y) % 2 ? "╳" : "┼", KEYS[CORAL + 3]);
  }
  const weeds = [[20, 12], [52, 14], [64, 10], [72, 9], [97, 11], [8, 8], [40, 9]];
  const fish = Array.from({ length: 9 }, (_, i) => ({ y: 4 + Math.floor(r() * 22), sp: 3 + r() * 6, off: r() * 200, dir: r() < 0.5 ? 1 : -1, f: FR[i % FR.length], c: i % 7 }));
  const school = Array.from({ length: 22 }, () => [r() * 10, r() * 4, r() * 6.28]);
  const bubbles = Array.from({ length: 26 }, () => [Math.floor(r() * cols), r() * 40, 2 + r() * 3, r() * 6.28]);
  return (t) => {
    g.clear();
    // water: depth gradient with drifting caustics and slanted light rays
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const depth = y / rows;
      const n = fbm(x * 0.06 + t * 0.08, y * 0.15 - t * 0.05, 3, 4);
      const ray = Math.max(0, Math.sin((x + y * 0.55) * 0.22 + Math.sin(t * 0.4 + x * 0.02) * 1.5)) ** 6 * (1 - depth) * (0.6 + 0.4 * Math.sin(t * 0.7 + x * 0.05));
      const v = clamp(1 - depth * 1.05 + (n - 0.5) * 0.35 + ray * 0.25);
      if (ray > 0.35) g.set(x, y, ray > 0.6 ? "▓" : "▒", KEYS[RAY + (ray > 0.6 ? 1 : 0)]);
      else g.set(x, y, v > 0.65 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[SEA + clamp(Math.floor(v * 14), 0, 13)]);
    }
    // surface shimmer
    for (let x = 0; x < cols; x++) g.set(x, 0, Math.sin(x * 0.5 + t * 3) > 0 ? "≈" : "~", KEYS[RAY + 1]);
    // the reef
    for (let i = 0; i < cols * rows; i++) if (rch[i]) { g.ch[i] = rch[i]; g.co[i] = rco[i]; }
    // swaying weed
    for (const [wx, h] of weeds) for (let j = 0; j < h; j++) {
      const sx = wx + Math.sin(t * 1.5 + j * 0.35 + wx) * j * 0.18;
      g.set(sx, bed[wx] - j, j % 2 ? ")" : "(", KEYS[WEED + (j > h - 3 ? 2 : j % 2)]);
    }
    // fish
    for (const f of fish) {
      const span = cols + 20;
      let x = ((t * f.sp + f.off) % span) - 10;
      if (f.dir < 0) x = cols - x;
      const y = f.y + Math.sin(t * 1.2 + f.off) * 1.2;
      const s = f.dir > 0 ? f.f : flip(f.f);
      for (let i = 0; i < s.length; i++) {
        const c = s[i] === "°" ? 1 : f.c === 0 && (s[i] === "(" || s[i] === ")") && i % 2 ? 1 : f.c;
        g.set(x + i, y, s[i], KEYS[FISH + c]);
      }
    }
    // a school of tiny fish wheeling together
    const scx = 50 + Math.sin(t * 0.3) * 30, scy = 13 + Math.sin(t * 0.5) * 4, dirS = Math.cos(t * 0.3) > 0;
    for (const [ox, oy, ph] of school) g.set(scx + ox + Math.sin(t * 2 + ph) * 0.6, scy + oy, dirS ? ">" : "<", KEYS[FISH + 3]);
    // bubbles
    for (const [bx, off, sp, ph] of bubbles) {
      const y = rows - 3 - ((t * sp + off) % (rows + 2));
      const x = bx + Math.sin(t * 2 + ph) * 0.8;
      g.set(x, y, y < 8 ? "○" : y < 20 ? "o" : "°", KEYS[BUB + (y < 10 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"viaduct-steam-train":()=>{
/* viaduct-steam-train: an old steam train crossing a tall stone viaduct in the mountains, hand-built.
 * A static scene (afternoon sky and low sun, two mountain ranges, the arched
 * viaduct, valley forest and foreground pines) is painted once; each frame adds
 * the train rolling across, steam puffs drifting back from its chimney and mist
 * moving through the valley. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const ANCHORS = [
  ["#3e6c9a", "#5a88b0", "#7fa3c0", "#b8b4a8", "#e0b890", 8],
  ["#f0c890", "#fff1c8", "#fffbea", 3],
  ["#8490b6", "#7480a8", "#66729c", 4],
  ["#6f8f8a", "#587a76", "#446563", "#34514f", 5],
  ["#0f1a17", "#16241f", "#4a6a54", "#5e8066", 5],
  ["#ecc89c", "#d8b086", "#c0976e", 4],
  ["#9c7656", "#7e5e45", "#5f4636", 4],
  ["#15131a", "#2a2630", "#6e2622", "#9a3e2e", 4],
  ["#f0c878", 1],
  ["#e0dcd4", "#c8c6c4", "#aeb0b6", 4],
  ["#d6dde0", "#c2ccd2", 2],
];
const PAL = [];
for (const a of ANCHORS) {
  const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
  for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); PAL.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
}
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

const meta = {
  slug: "viaduct-steam-train", name: "Viaduct Steam Train", category: "landscapes",
  note: "An old steam train crosses a tall arched stone viaduct between the mountains, puffing steam as mist drifts through the valley.",
  tags: ["train", "steam", "viaduct", "mountains", "railway", "halftone", "hero", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
const LEVELS = "▁▂▃▄▅▆▇█";
const SKY = 1, FAR = 2, MID = 3, VALLEY = 4, BRIDGE = 5, FORE = 6;

const C = Object.fromEntries(Object.entries({
  sun: "#fffbea", sun2: "#fff1c8", glow: "#f0c890", lit: "#ecc89c", lit2: "#d8b086", lit3: "#c0976e", sh: "#9c7656", sh2: "#7e5e45", sh3: "#5f4636",
  pine: "#0f1a17", pine2: "#16241f", fo: "#4a6a54", fo2: "#5e8066", body: "#15131a", body2: "#2a2630", red: "#6e2622", red2: "#9a3e2e", win: "#f0c878",
  steam: "#e0dcd4", steam2: "#c8c6c4", steam3: "#aeb0b6", mist: "#d6dde0",
}).map(([k, v]) => [k, hex(v)]));

const SPEED = 12, LOOP = W + 140, DECK = 57;
const headX = (t) => (((t * SPEED + 120) % LOOP) + LOOP) % LOOP;

const makeArtwork = function create() {
  const rgb = new Float32Array(W * H * 3), mask = new Uint8Array(W * H);
  const put = (x, y, c, m) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; mask[i] = m; };
  const SUN = [34, 30], SR = 7;

  // 1. sky: cool blue above, warm near the horizon, glowing round the low sun
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / 62;
    let c = v < 0.5 ? mix(hex("#3e6c9a"), hex("#7fa3c0"), v / 0.5) : mix(hex("#7fa3c0"), hex("#e0b890"), clamp((v - 0.5) / 0.5));
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.1);
    c = mix(c, C.glow, clamp(1 - (d - SR) / 30) ** 1.5 * 0.55);
    put(x, y, d < SR ? (d < SR - 1.5 ? C.sun : C.sun2) : c, SKY);
  }
  // 2. far range, pale and hazy
  for (let x = 0; x < W; x++) {
    const top = 40 - 9 * fbm(x / 30, 2, 4, 3) - 6 * Math.max(0, Math.sin(x / 26 + 1)) + 4;
    for (let y = Math.floor(top); y < H; y++) put(x, y, mix(hex("#8490b6"), hex("#66729c"), clamp((y - top) / 16)), FAR);
  }
  // 3. mid range, green-blue, with a big shoulder on the right
  for (let x = 0; x < W; x++) {
    const top = 58 - 10 * fbm(x / 22, 5, 4, 9) - 12 * clamp((x - 110) / 70) * (1 - clamp((x - 175) / 30)) + 2;
    for (let y = Math.floor(top); y < H; y++) {
      const ridge = fbm(x / 7, y / 5, 3, 21) > 0.58 ? 0.25 : 0;
      put(x, y, mix(mix(hex("#6f8f8a"), hex("#34514f"), clamp((y - top) / 20)), hex("#4a6a54"), ridge), MID);
    }
  }
  // 4. valley forest far below the deck
  for (let x = 0; x < W; x++) {
    const top = 82 + 3 * noise2(x / 3, 1, 4) + 2 * Math.sin(x / 9);
    for (let y = Math.floor(top); y < H; y++) put(x, y, (x + y * 3) % 7 === 0 ? C.fo2 : C.fo, VALLEY);
  }
  // 5. the viaduct: deck, parapet and tall piers with round arches
  const PERIOD = 21, PIER = 6, OFF = 3, CROWN = 64, R = (PERIOD - PIER) / 2;
  for (let y = DECK; y < H; y++) for (let x = 0; x < W; x++) {
    let inArch = false;
    if (y > CROWN) {
      const p = (((x - OFF) % PERIOD) + PERIOD) % PERIOD;
      if (p >= PIER) {
        const cx = PIER + R - 0.5, spring = CROWN + R;
        inArch = y >= spring || Math.hypot(p - cx, (y - spring) * 1.0) < R;
      }
    }
    if (inArch) continue;
    let c;
    if (y === DECK) c = C.lit;
    else if (y < CROWN - 2) c = y === DECK + 4 ? C.sh : C.lit2;
    else {
      const p = (((x - OFF) % PERIOD) + PERIOD) % PERIOD;
      const face = p < PIER ? p / PIER : 0.4;
      c = face > 0.7 ? C.sh : mix(C.lit, C.lit3, clamp((y - CROWN) / 60));
      if ((y - CROWN) % 5 === 0) c = mix(c, C.sh3, 0.4);
    }
    put(x, y, mix(c, C.sh, (noise2(x / 2, y / 2, 7) - 0.5) * 0.25), BRIDGE);
  }
  // 6. foreground pines: a jagged row along the bottom and two big trees framing the sides
  const pine = (cx, base, h, w) => {
    for (let y = Math.floor(base - h); y < H; y++) {
      const v = (y - (base - h)) / h;
      const tier = (v * 7) % 1;
      const ww = w * Math.min(1, v) * (0.55 + 0.45 * tier);
      for (let x = Math.floor(cx - ww); x <= cx + ww; x++) put(x, y, x < cx - ww * 0.5 ? C.pine2 : C.pine, FORE);
    }
  };
  const R2 = [3, 9, 15, 22, 30, 37, 158, 165, 171, 178, 185, 190];
  for (let x = 0; x < W; x++) { const top = 101 + 2 * noise2(x / 2.5, 3, 12) + Math.abs(Math.sin(x * 0.9)) * 1.5; for (let y = Math.floor(top); y < H; y++) put(x, y, C.pine, FORE); }
  R2.forEach((cx, i) => pine(cx, 104 - (i % 3) * 2, 12 + ((i * 7) % 9), 4 + (i % 3)));
  pine(8, 104, 52, 15); pine(184, 106, 46, 13);

  const out = new Float32Array(W * H * 3), adj = new Int8Array(W * H), keyCache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = keyCache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    keyCache.set(k, best);
    return best;
  };

  return (t) => {
    out.set(rgb); adj.fill(0);
    const add = (x, y, c, a, lv) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (mask[i] === FORE) return;
      out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
      if (lv) adj[i] = lv;
    };
    const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) add(x, y, c, 1); };
    // mist drifting through the valley, behind the viaduct
    for (let y = 60; y < 90; y++) {
      const band = 1 - Math.abs(y - 74) / 16;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, m = mask[i];
        if (m !== MID && m !== VALLEY) continue;
        const n = fbm(x / 26 - t * 0.09, y / 5, 3, 31);
        const a = clamp((n - 0.5) * 2.4) * band * 0.6;
        if (a > 0.03) { out[i * 3] = lerp(out[i * 3], C.mist[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], C.mist[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], C.mist[2], a); }
      }
    }
    // the train: locomotive in front, tender, four carriages
    const hx = headX(t), Y = DECK - 1;
    const wheels = (x0, x1, r) => { for (let x = x0 + 2; x <= x1 - 2; x += r) { add(x, Y, C.body, 1); add(x + 1, Y, ((x + Math.floor(t * 8)) & 1) ? C.red2 : C.body2, 1); } };
    // carriages
    for (let k = 0; k < 4; k++) {
      const x1 = hx - 36 - k * 20, x0 = x1 - 18;
      rect(x0, Y - 9, x1, Y - 1, C.red);
      rect(x0 + 1, Y - 10, x1 - 1, Y - 10, C.body2);
      rect(x0, Y - 3, x1, Y - 3, C.body2);
      for (let wx = x0 + 2; wx < x1 - 2; wx += 4) rect(wx, Y - 7, wx + 1, Y - 5, C.win);
      wheels(x0, x1, 5);
      rect(x1 + 1, Y - 4, x1 + 1, Y - 3, C.body);
    }
    // tender
    rect(hx - 34, Y - 7, hx - 24, Y - 1, C.body2); rect(hx - 34, Y - 8, hx - 24, Y - 8, C.body);
    wheels(hx - 34, hx - 24, 4);
    // locomotive: cab, boiler, smokebox, chimney, dome, cowcatcher
    rect(hx - 23, Y - 12, hx - 16, Y - 1, C.body); rect(hx - 24, Y - 13, hx - 15, Y - 13, C.body2);
    rect(hx - 22, Y - 10, hx - 19, Y - 8, C.win);
    rect(hx - 16, Y - 8, hx - 2, Y - 2, C.body); rect(hx - 16, Y - 6, hx - 2, Y - 6, C.red2);
    rect(hx - 2, Y - 8, hx, Y - 1, C.body2);
    rect(hx - 6, Y - 13, hx - 4, Y - 9, C.body); rect(hx - 7, Y - 14, hx - 3, Y - 14, C.body);
    rect(hx - 12, Y - 10, hx - 10, Y - 9, C.body2);
    for (let j = 0; j < 3; j++) rect(hx + 1 + j, Y - 2 + j, hx + 1 + j, Y - 2 + j, C.body);
    for (let x = hx - 15; x <= hx - 3; x += 4) { add(x, Y, C.body, 1); add(x + 1, Y, C.body, 1); add(x + 2, Y - 1, C.red2, 1); }
    wheels(hx - 23, hx - 16, 4);
    // steam: puffs leave the chimney every 0.3 s, rise, swell, drift back and thin out
    const EVERY = 0.3, LIFE = 6.5;
    for (let n = Math.floor((t - LIFE) / EVERY); n <= t / EVERY; n++) {
      const te = n * EVERY, a = t - te;
      if (a < 0 || a > LIFE) continue;
      const cxp = headX(te) - 5 - a * 3.2, cyp = Y - 15 - a * 4.2 + a * a * 0.28, r = 1.6 + a * 1.25;
      const fade = (1 - a / LIFE) * (a < 0.3 ? a / 0.3 : 1);
      const col = a < 1.5 ? C.steam : a < 3.5 ? C.steam2 : C.steam3;
      for (let y = Math.floor(cyp - r); y <= cyp + r; y++) for (let x = Math.floor(cxp - r * 1.3); x <= cxp + r * 1.3; x++) {
        const d = Math.hypot((x - cxp) / 1.3, y - cyp);
        const al = clamp((r - d) / 1.6) * fade * 0.85;
        if (al > 0.04) add(x, y, col, al, al > 0.5 ? 1 : 0);
      }
    }

    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Yl = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Yl > 0.86 ? 7 : clamp(Math.round(5 + (Yl - LUM[k]) * 12) + adj[y * W + x], 2, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}

return {meta,create:makeArtwork};
},
"volcano-eruption":()=>{
/* volcano-eruption: a volcano erupting at night, lava fountaining and pouring down its flanks. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#04030a", "#120714", "#2c0c14", "#5a1612"], 8));
const ASH = grp(gradient(["#140c10", "#2e1e20", "#4a3230", "#8a3a22", "#e0622a"], 10));
const ROCK = grp(gradient(["#080406", "#1c0a0a", "#3a1410", "#702a16", "#b4461c"], 10));
const LAVA = grp(gradient(["#a8200c", "#f05a12", "#ffa020", "#ffe070", "#fff8d0"], 10));
const STAR = grp(["#6a5a70"]);

const meta = {
  slug: "volcano-eruption",
  name: "Volcano Eruption",
  category: "landscapes",
  note: "A volcano erupts into the night, throwing up lava bombs while glowing rivers run down its sides.",
  tags: ["volcano", "lava", "night", "fire", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 24,
  palette: palette(P),
};

const SH = "░▒▓█";
const sh = (v) => SH[v <= 0 ? 0 : v >= 1 ? 3 : Math.floor(v * 4)];
const CX = 48, TOP = 13, FOOT = 31;
const half = (y) => 4.5 + (y - TOP) * 1.25 + ((y - TOP) / 18) ** 2 * 15;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(9);
  const chans = [[-0.95, 0], [0.15, 2], [1.05, 4], [-0.35, 6]];
  const chanX = chans.map(([k, p]) => Float32Array.from({ length: rows }, (_, y) => CX + k * (y - TOP) * 1.4 + Math.sin(y * 0.45 + p) * 2.2 + (noise2(y * 0.2, p, 3) - 0.5) * 4));
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.15, y * 0.3, 3, 2);
  const bombs = Array.from({ length: 70 }, () => [(r() - 0.5) * 16, 9 + r() * 9, 1.4 + r() * 1.2, r() * 5]);
  const sparks = Array.from({ length: 50 }, () => [r(), r() * 20, r() * TAU]);
  const stars = Array.from({ length: 30 }, () => [Math.floor(r() * cols), Math.floor(r() * 12)]);

  return (t) => {
    g.clear();
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.3) * Math.sin(t * 0.9);
    // sky with a red glow around the summit
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - CX) / 2, y - TOP);
      const v = clamp(0.2 + y / rows * 0.35 + Math.exp(-d / 20) * 0.65 * pulse);
      g.set(x, y, v > 0.5 ? "▒" : "░", SKY(v));
    }
    for (const [x, y] of stars) if (Math.exp(-Math.hypot((x - CX) / 2, y - TOP) / 14) < 0.2) g.set(x, y, "·", STAR(0));
    // ash plume, rising and leaning with the wind, lit from below
    for (let y = 0; y < TOP + 1; y++) {
      const up = TOP - y, cx = CX + up * 0.7 + Math.sin(t * 0.3 + y * 0.2) * 2, w = 3 + up * 1.6;
      for (let x = Math.max(0, Math.floor(cx - w * 1.5)); x < Math.min(cols, cx + w * 1.5); x++) {
        const e = Math.abs(x - cx) / w;
        const n = fbm(x * 0.09 - t * 0.1, y * 0.22 + t * 0.5, 4, 6);
        const dns = n * 1.4 - e * 0.6;
        if (dns > 0.15) {
          const lit = clamp(Math.exp(-up / 4) * pulse + (1 - e) * 0.15);
          g.set(x, y, sh(0.3 + dns * 1.4), ASH(clamp(0.3 + dns * 0.4 + lit * 0.6)));
        }
      }
    }
    // the cone
    for (let y = TOP; y < rows; y++) {
      const h = half(Math.min(y, FOOT + 2));
      for (let x = 0; x < cols; x++) {
        const inCone = Math.abs(x - CX) < h + (noise2(x * 0.3, y, 1) - 0.5) * 2;
        if (!inCone && y < FOOT) continue;
        let lava = 0;
        for (let c = 0; c < chanX.length; c++) {
          if (y < TOP + 1 + c) continue;
          const w = 0.7 + (y - TOP) * 0.05;
          const dd = Math.abs(x - chanX[c][y]);
          if (dd < w) lava = Math.max(lava, 1 - dd / (w + 0.5));
          else if (dd < w + 3) lava = Math.max(lava, -(1 - (dd - w) / 3));
        }
        if (y === TOP && Math.abs(x - CX) < 5) lava = 1;
        if (y >= FOOT) {
          for (let c = 0; c < chanX.length; c++) {
            const pd = Math.hypot((x - chanX[c][FOOT]) / 5, y - FOOT - 1.5);
            if (pd < 1) lava = Math.max(lava, 1 - pd * 0.6);
          }
        }
        if (lava > 0) {
          const flow = fbm(x * 0.4, y * 0.6 - t * 2.2, 3, 4);
          const v = clamp(0.25 + lava * 0.3 + flow * 0.6 * pulse);
          g.set(x, y, flow > 0.55 ? "█" : "▓", LAVA(v));
        } else {
          const glow = lava < 0 ? -lava * 0.5 : 0;
          const crest = Math.exp(-(y - TOP) / 3) * 0.4 * pulse;
          const rim = Math.abs(x - CX) > half(Math.min(y, FOOT + 2)) - 2 ? 0.12 : 0;
          const v = clamp(tex[x + y * cols] * 0.6 + 0.12 + glow + crest + rim + (y - TOP) / 60);
          g.set(x, y, sh(0.55 + v), ROCK(v));
        }
      }
    }
    // embers drifting up in the plume
    for (const [p, off, ph] of sparks) {
      const a = (t * 0.25 + p) % 1, up = a * 18;
      const x = CX + up * 0.7 + Math.sin(t * 2 + ph) * (1 + up * 0.5), y = TOP - up;
      g.set(x, y, a < 0.5 ? "•" : "·", LAVA(clamp(0.9 - a)));
    }
    // lava bombs thrown from the crater
    for (const [vx, vy, life, p] of bombs) {
      const a = (t + p) % life;
      const x = CX + vx * a, y = TOP - 1 - vy * a + 9 * a * a;
      if (y > TOP + (Math.abs(x - CX) > 5 ? (Math.abs(x - CX) - 4) * 0.7 : 0) + 1) continue;
      const v = clamp(1 - a / life);
      g.set(x, y, v > 0.6 ? "●" : v > 0.3 ? "•" : "·", LAVA(0.35 + v * 0.65));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"waterfall-canyon":()=>{
/* waterfall-canyon: a tall waterfall plunging into a canyon pool, throwing up spray and mist. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#3a7ac8", "#7ab4e8", "#cfe6f6"], 6));
const ROCK = add(gradient(["#2a120c", "#5a2616", "#8e4424", "#c06a38", "#e09a5c", "#f2c48a"], 14));
const GREEN = add(["#1a3a1c", "#2e5e2a", "#4a8038"]);
const FALL = add(gradient(["#3a7aa8", "#8ac8ea", "#dff4ff", "#ffffff"], 6));
const POOL = add(gradient(["#06283a", "#0e4a5e", "#1e7a8a", "#5ab0b8"], 6));
const MIST = add(["#b8d8e4", "#e8f6fa"]);

const meta = {
  slug: "waterfall-canyon",
  name: "Waterfall Canyon",
  category: "landscapes",
  note: "A tall waterfall drops between striped canyon walls into a green pool, throwing up spray and mist.",
  tags: ["nature", "waterfall", "canyon", "water", "wallpaper", "hero"],
  cols: 96, rows: 38, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(9);
  const cx = 48, lip = 7, poolY = 29;
  // canyon wall profiles: the open gap narrows toward the bottom
  const leftEdge = Array.from({ length: rows }, (_, y) => Math.round(32 + y * 0.22 + (fbm(y * 0.2, 1, 3, 3) - 0.5) * 8));
  const rightEdge = Array.from({ length: rows }, (_, y) => Math.round(64 - y * 0.22 + (fbm(y * 0.2, 7, 3, 3) - 0.5) * 8));
  const fallW = 5;
  const drops = Array.from({ length: 40 }, () => [r() * 2 - 1, r() * 6.28, 0.5 + r()]);
  return (t) => {
    g.clear();
    // sky through the gap
    for (let y = 0; y < lip + 2; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.05 + t * 0.04, y * 0.3, 3, 2);
      const v = clamp(y / 10 + (c - 0.5) * 0.8);
      g.set(x, y, c > 0.6 ? "█" : c > 0.5 ? "▓" : "▒", KEYS[SKY + clamp(Math.floor((v + (c > 0.55 ? 0.4 : 0)) * 6), 0, 5)]);
    }
    // far canyon back wall behind the falls
    for (let y = lip; y < poolY; y++) for (let x = leftEdge[y]; x <= rightEdge[y]; x++) {
      const v = 0.25 + (fbm(x * 0.15, y * 0.4, 2, 8) - 0.5) * 0.4 + ((y % 4) === 0 ? -0.08 : 0);
      g.set(x, y, "▓", KEYS[ROCK + clamp(Math.floor(v * 14), 0, 13)]);
    }
    // stratified canyon walls, lit from the upper left
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const inL = x < leftEdge[y], inR = x > rightEdge[y];
      if (!inL && !inR) continue;
      const strata = Math.sin(y * 1.1 + fbm(x * 0.06, y * 0.1, 2, 5) * 5) * 0.12;
      const face = inL ? (leftEdge[y] - x) : (x - rightEdge[y]);
      const lit = inL ? 0.15 : -0.05;
      const n = fbm(x * 0.1, y * 0.35, 3, 11);
      const v = clamp(0.35 + strata + lit + (n - 0.5) * 0.5 - (face < 2 ? 0.15 : 0) - y * 0.008);
      g.set(x, y, v > 0.7 ? "█" : v > 0.45 ? "▓" : v > 0.25 ? "▒" : "░", KEYS[ROCK + clamp(Math.floor(v * 14), 0, 13)]);
      // greenery clinging to ledges
      if (fbm(x * 0.25, y * 0.8, 2, 40) > 0.7 && y > 4) g.set(x, y, n > 0.5 ? "▓" : "▒", KEYS[GREEN + (n > 0.55 ? 2 : 1)]);
    }
    // the sky edge of the cliffs: grass tops
    for (let x = 0; x < cols; x++) if (x < leftEdge[2] || x > rightEdge[2]) {
      const top = 2 + Math.round(noise2(x * 0.15, 0, 2) * 2);
      g.set(x, top, "▄", KEYS[GREEN + 1]);
      for (let y = 0; y < top; y++) {
        const c = fbm(x * 0.05 + t * 0.04, y * 0.3, 3, 2);
        g.set(x, y, "▒", KEYS[SKY + clamp(Math.floor((y / 10 + (c - 0.5) * 0.8) * 6 + 1), 0, 5)]);
      }
    }
    // river lip and the falling column
    for (let x = cx - fallW - 2; x <= cx + fallW + 2; x++) g.set(x, lip, "▀", KEYS[FALL + 1]);
    for (let y = lip + 1; y < poolY; y++) {
      const spread = fallW + (y - lip) * 0.12;
      for (let x = Math.floor(cx - spread); x <= Math.ceil(cx + spread); x++) {
        const u = (x - cx) / spread;
        if (Math.abs(u) > 1) continue;
        const streak = noise2(x * 1.3, y * 0.25 - t * 7, 5);
        const edge = 1 - Math.abs(u);
        const v = clamp(streak * 0.7 + edge * 0.5);
        g.set(x, y, v > 0.75 ? "█" : v > 0.55 ? "▓" : v > 0.35 ? "│" : "▒", KEYS[FALL + clamp(Math.floor(v * 6), 0, 5)]);
      }
    }
    // pool with rings spreading out from the falls
    for (let y = poolY; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (x < leftEdge[y] - 6 || x > rightEdge[y] + 6) continue;
      const dx = (x - cx) / 2, dy = y - poolY;
      const d = Math.hypot(dx, dy * 1.5);
      const ring = Math.sin(d * 0.9 - t * 4);
      const n = fbm(x * 0.1 - t * 0.2, y * 0.4, 2, 6);
      const v = clamp(0.35 + ring * 0.15 + (n - 0.5) * 0.5 + Math.exp(-d / 8) * 0.5 - dy * 0.03);
      g.set(x, y, ring > 0.75 ? "~" : v > 0.6 ? "▓" : v > 0.35 ? "▒" : "░", KEYS[POOL + clamp(Math.floor(v * 6), 0, 5)]);
    }
    // spray droplets and a soft mist cloud at the base
    for (const [ox, ph, sp] of drops) {
      const life = ((t * sp + ph) % 1.6) / 1.6;
      const x = cx + ox * (fallW + 6) * (0.5 + life), y = poolY - Math.sin(life * Math.PI) * 5;
      g.set(x, y, life < 0.5 ? "°" : "·", KEYS[MIST + 1]);
    }
    for (let y = poolY - 7; y < poolY + 3; y++) for (let x = cx - 22; x <= cx + 22; x++) {
      const m = fbm(x * 0.12 + t * 0.3, y * 0.4 - t * 0.5, 3, 17);
      const fall = Math.exp(-(((x - cx) / 14) ** 2) - (((y - poolY) / 4) ** 2));
      const a = m * fall * 1.6;
      if (a > 0.45) g.set(x, y, a > 0.85 ? "▓" : a > 0.6 ? "▒" : "░", KEYS[MIST + (a > 0.7 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"white-travertine-pools":()=>{
/* white-travertine-pools: white mineral terraces cascading down a hillside, every pool holding the sky, paragliders drifting over at sunset, hand-built.
 * Painted once: the warm evening sky, the plain far below with its town, and the terraces: rows of
 * scalloped white pools, each holding pale blue water, their walls hung with mineral drips. Each frame
 * trickles water over the lips, wades people through the pools and drifts paragliders across the sky. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, falls, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, PLAIN = 2, WALL = 3, POOL = 4;

const base = new Canvas();
base.sky([[0, "#a0bce0"], [0.6, "#e8c0b8"], [1, "#ffd8a8"]], SKY, 0, 34);
base.glow(40, 28, 4, 24, "#fff4d8", 0.6, SKY);
// the plain far below, hazy, with the town's white specks
base.ridge({ base: 0.24, amp: 0.05, f: 3, seed: 4, top: "#7a6a84", bot: "#5e5270", depth: 6, m: PLAIN });
base.rect(0, 32, W, H, (x, y) => mix(hex("#c8b4a8"), hex("#a8a288"), clamp((y - 32) / 30 + fbm(x / 6, y / 2, 2, 3) * 0.3)), PLAIN);
for (let i = 0; i < 40; i++) base.put((i * 47) % W, 33 + ((i * 7) % 9), "#fff4e8", PLAIN);
// the terraces fill a wedge that widens toward us, falling away to the plain on the left
const edge = (y) => 96 - (y - 36) * 1.2;
const R = rng(7), ROWS = [];
for (let i = 0, y = 38; y < H + 6; i++) { ROWS.push(y); y += 4 + i * 1.5; }
for (let r = 0; r < ROWS.length; r++) {
  const y1n = ROWS[r + 1] ?? H + 10;
  for (let x = Math.floor(edge(ROWS[r])) - 6 - Math.floor(R() * 8); x < W; ) {
    const w = 8 + Math.floor(R() * 26) + r * 3, sag = 1 + R() * 2.5 + r * 0.5, y0 = ROWS[r] + Math.round((R() - 0.5) * 3), depth = Math.max(2, (y1n - y0) * 0.35);
    for (let xx = x; xx < x + w; xx++) {
      const u = (xx - x) / w, lip = y0 + Math.sin(u * Math.PI) * sag;
      for (let y = Math.floor(y0 - depth); y < lip; y++) base.put(xx, y, mix(hex("#d8f2fa"), hex("#9ad4ec"), clamp((y - y0 + depth) / depth)), POOL);
      base.put(xx, lip, "#ffffff", WALL);
      for (let y = Math.floor(lip) + 1; y < y1n + 3; y++) {
        const k = (y - lip) / (y1n + 3 - lip), drip = Math.sin(xx * 1.7 + Math.floor(y / 3) * 0.3) * 0.5 + noise2(xx / 1.5, y / 6, 3) * 0.6;
        base.put(xx, y, y - lip < 1.4 ? hex("#9a8494") : mix(hex("#fff6ec"), hex("#e0ccc0"), clamp(drip * 0.5 + k * 0.5)), WALL);
      }
    }
    x += w;
  }
}
// green scrub and rocks along the terraces' edge
for (let y = 38; y < H; y++) { const x = edge(y); for (let k = -6; k < 2; k++) if (noise2((x + k) / 2, y / 2, 5) > 0.35) base.put(x + k - 6, y, mix(hex("#a8b484"), hex("#8a9a6a"), noise2(x, y, 2)), PLAIN); }

balance(base, 0.35);
const PAL = fitPalette(base, { n: 48, extras: ["#ffffff", "#2a2a2a", "#f08a5a", "#f2c84a", "#e86a7a", "#3a6aa8", "#e8c8a0", "#c8e8f8"] });

const meta = {
  slug: "white-travertine-pools",
  name: "White Travertine Pools",
  category: "landscapes",
  note: "White mineral terraces cascade down a hillside, each scalloped pool holding the evening sky, as water trickles over the lips, people wade the pools and paragliders drift overhead.",
  tags: ["pamukkale", "travertine", "terraces", "pools", "turkey", "paragliders", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const TRICKLES = [[82, 2], [104, 3], [126, 2], [150, 3], [172, 2]];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // water trickling over the lips down the white walls
    for (const [x, w] of TRICKLES) for (let r = 2; r < ROWS.length - 1; r += 2) falls(f, t + r, x + r * 3, x + r * 3 + w, ROWS[r] + 1, ROWS[r + 1] - 2, { c: "#ffffff", c2: "#c8e8f8", speed: 10, only: WALL });
    // people wading through the pools, stepping slowly
    for (const [x0, r, c, ph] of [[96, 5, "#f08a5a", 0], [120, 6, "#3a6aa8", 2], [160, 4, "#e86a7a", 4], [140, 7, "#f2c84a", 1]]) {
      const x = x0 + Math.round(Math.sin(t * 0.15 + ph) * 8), y = ROWS[r] - 1;
      if (y > H) continue;
      person(f, x, y, { body: c, head: "#e8c8a0", legs: "#bce4f4", step: Math.floor(t * 1.5 + ph) });
    }
    // paragliders drifting down across the sky, canopies curved over their pilots
    for (let i = 0; i < 3; i++) {
      const p = ((t / 50) + i / 3) % 1, x = lerp(-20, W + 20, p), y = 8 + i * 6 + p * 10 + Math.sin(t * 0.8 + i) * 1;
      const c = ["#f08a5a", "#f2c84a", "#e86a7a"][i];
      for (let k = -4; k <= 4; k++) { f.put(x + k, y - 3 + Math.round((k * k) / 8), c); f.put(x + k, y - 2 + Math.round((k * k) / 8), c); }
      f.line(x - 4, y - 1, x, y + 4, "#2a2a2a", 1); f.line(x + 4, y - 1, x, y + 4, "#2a2a2a", 1); f.rect(x - 1, y + 4, x + 1, y + 6, "#2a2a2a");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
}
};
