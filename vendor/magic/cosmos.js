// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"asteroid-belt":()=>{
/* asteroid-belt: lumpy cratered asteroids tumbling past at different depths, lit by a distant sun. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#030308", "#0a0a1c", "#161430", "#261c40", "#3a2448"], 8));
add("star", ["#8a90c0", "#ffffff"]);
add("rock", gradient(["#141010", "#2e2620", "#4e4236", "#76644e", "#a08a6c", "#c8b494", "#ece0c4"], 14));
add("far", ["#3a3440", "#5a5260", "#8a8090"]);
add("sun", gradient(["#4a2a20", "#a86a3a", "#f0b870", "#fff0d0"], 6));

const meta = {
  slug: "asteroid-belt",
  name: "Asteroid Belt",
  category: "cosmos",
  note: "Lumpy, cratered asteroids tumble past at different depths, lit warm from one side by a distant sun.",
  tags: ["asteroids", "rocks", "parallax", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(83);
  const L = (() => { const v = [-0.75, -0.35, 0.55]; const l = Math.hypot(...v); return v.map((a) => a / l); })();
  const stars = Array.from({ length: 140 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const span = cols + 40;
  const rocks = Array.from({ length: 20 }, (_, i) => {
    const d = 0.25 + (i / 19) * 0.75 + r() * 0.05;
    return { d, x0: r() * span, y: 3 + r() * (rows - 6), R: 1.6 + d * d * 10, spin: (r() - 0.5) * 1.6, ph: r() * TAU, seed: i * 7 + 1, bob: r() * TAU };
  }).sort((a, b) => a.d - b.d);
  const dust = Array.from({ length: 60 }, () => [r() * span, r() * rows, 0.1 + r() * 0.2]);
  const bgn = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bgn[x + y * cols] = fbm(x * 0.035, y * 0.08, 4, 40);

  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const sd = Math.hypot(x + 3, (y + 2) * 2);
      const sunG = Math.exp(-sd / 12) * 1.1;
      const v = clamp(bgn[x + y * cols] * 0.9 - 0.12 + sunG * 0.5);
      if (sd < 4) g.set(x, y, "█", K("sun", 5 - Math.min(5, Math.floor(sd * 1.2))));
      else if (sunG > 0.35) g.set(x, y, sunG > 0.55 ? "▓" : "▒", K("sun", Math.min(5, Math.floor(sunG * 6))));
      else g.set(x, y, v > 0.5 ? "▒" : "░", K("bg", Math.min(7, Math.floor(v * 8))));
    }
    for (const [sx, sy, ph, b] of stars) {
      if (g.get(sx, sy) !== "░") continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + ph);
      g.set(sx, sy, b > 0.85 && tw > 0.5 ? "+" : tw > 0.35 ? "·" : ".", K("star", b > 0.5 ? 1 : 0));
    }
    for (const [dx, dy, sp] of dust) {
      const x = ((dx - t * sp * 20) % span + span) % span - 20;
      g.set(x, dy, sp > 0.2 ? "•" : "·", K("far", sp > 0.22 ? 2 : 1));
    }
    for (const k of rocks) {
      const sp = k.d * 9;
      const px = ((k.x0 - t * sp) % span + span) % span - 20;
      const py = k.y + Math.sin(t * 0.3 + k.bob) * 1.2 * k.d;
      const a = k.ph + t * k.spin, ca = Math.cos(a), sa = Math.sin(a);
      const ry = k.R * 0.5;
      const dim = 0.45 + 0.55 * k.d;
      for (let y = Math.floor(py - ry * 1.35); y <= py + ry * 1.35; y++)
        for (let x = Math.floor(px - k.R * 1.35); x <= px + k.R * 1.35; x++) {
          const ux = (x + 0.5 - px) / k.R, uy = ((y + 0.5 - py) * 2) / k.R;
          // rotate into the rock's own frame so the outline and craters tumble
          const lx = ux * ca + uy * sa, ly = -ux * sa + uy * ca;
          const ang = Math.atan2(ly, lx);
          const lump = 1 + 0.3 * (noise2(Math.cos(ang) * 1.5 + k.seed, Math.sin(ang) * 1.5, k.seed) - 0.5) * 2 + 0.12 * Math.cos(ang * 2);
          const q = (lx * lx + ly * ly) / (lump * lump);
          if (q >= 1) continue;
          const nz = Math.sqrt(1 - q);
          const nx = ux / lump, ny = uy / lump;
          const crater = fbm(lx * 2.4 + k.seed, ly * 2.4, 3, k.seed);
          const bump = (crater - 0.5) * 0.9;
          const lum = clamp((nx * L[0] + ny * L[1] + nz * L[2]) * 0.95 + bump * 0.6 + 0.05);
          const v = clamp(lum * dim);
          g.set(x, y, v > 0.5 ? "█" : v > 0.3 ? "▓" : v > 0.12 ? "▒" : "░", K("rock", Math.min(13, Math.floor(v * 14))));
        }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"comet":()=>{
/* comet: a bright comet crossing the night sky above dark hills, dust and ion tails streaming away from the sun. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#03050f", "#081030", "#101c4a", "#1c2a62", "#2c3a74"], 10));
add("milky", gradient(["#1c2050", "#383c78", "#6066a0"], 4));
add("star", ["#8a98d8", "#ffffff"]);
add("dust", gradient(["#2a2a44", "#6a5a5a", "#b0906a", "#e8c890", "#fff0c8", "#ffffff"], 12));
add("ion", gradient(["#10285a", "#2050a8", "#4a8ae0", "#8ac8ff", "#d8f0ff"], 8));
add("hill", ["#04050a", "#0a0d18", "#151c30"]);

const meta = {
  slug: "comet",
  name: "Comet Crossing",
  category: "cosmos",
  note: "A bright comet glides across a starry sky above dark hills, its curved dust tail and straight blue ion tail streaming behind.",
  tags: ["comet", "night-sky", "stars", "wallpaper", "hero"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(53);
  const stars = Array.from({ length: 170 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const hills = Array.from({ length: cols }, (_, x) => Math.round(rows - 3 - 4 * fbm(x * 0.045, 1, 3, 3)));
  const trees = Array.from({ length: 14 }, () => [Math.floor(r() * cols), 2 + Math.floor(r() * 3)]);
  const base = new Float32Array(cols * rows), milk = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    base[x + y * cols] = fbm(x * 0.04, y * 0.1, 3, 2);
    const band = Math.exp(-(((y - 6 - x * 0.18) / 5) ** 2));
    milk[x + y * cols] = band * fbm(x * 0.09, y * 0.2, 4, 7);
  }
  const PER = 16;
  const D = [0.94, -0.34];               // tails point up-right, away from a sun low on the left
  return (t) => {
    g.clear();
    const f = (t % PER) / PER;
    const hx = cols + 6 - f * (cols + 82), hy = 21 - f * 6 + Math.sin(f * Math.PI) * -3;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      const v = clamp(base[i] * 0.55 + (y / rows) * 0.35 - 0.05);
      g.set(x, y, v > 0.45 ? "▒" : "░", K("sky", Math.min(9, Math.floor(v * 10))));
      if (milk[i] > 0.32) g.set(x, y, milk[i] > 0.5 ? "▒" : "░", K("milky", Math.min(3, Math.floor((milk[i] - 0.3) * 8))));
    }
    for (const [sx, sy, ph, b] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 3) + ph);
      if (tw > 0.25) g.set(sx, sy, b > 0.88 && tw > 0.6 ? "+" : b > 0.5 ? "·" : ".", K("star", b > 0.6 ? 1 : 0));
    }
    // the comet: coma, curved dust tail, straight ion tail
    const x0 = Math.max(0, Math.floor(hx - 6)), y0 = 0;
    for (let y = y0; y < rows; y++) for (let x = x0; x < cols; x++) {
      const dx = x + 0.5 - hx, dy = (y + 0.5 - hy) * 2;
      const s = dx * D[0] + dy * D[1], p = -dx * D[1] + dy * D[0];
      const rr = Math.hypot(dx, dy);
      const coma = Math.exp(-rr / 3.2) * 1.8;
      let dust = 0, ion = 0;
      if (s > -1) {
        const sp = Math.max(0, s);
        const pc = p - 0.006 * sp * sp;
        const w = 1.8 + sp * 0.26;
        const streak = fbm(sp * 0.05 - t * 0.4, (pc / w) * 2.5, 3, 4);
        dust = Math.exp(-((pc / w) ** 2)) * Math.exp(-sp / 42) * (0.6 + 0.9 * streak);
        const wi = 0.9 + sp * 0.06;
        const knot = fbm(sp * 0.12 - t * 1.6, p * 0.6, 2, 9);
        ion = Math.exp(-(((p + 1.2) / wi) ** 2)) * Math.exp(-sp / 40) * (0.4 + 0.9 * knot);
      }
      const I = Math.max(coma, dust);
      if (I > 0.1 && I >= ion * 0.8) g.set(x, y, SH[Math.min(3, Math.floor(I * 4))], K("dust", Math.min(11, Math.floor(I * 11))));
      else if (ion > 0.14) g.set(x, y, SH[Math.min(3, Math.floor(ion * 3.6))], K("ion", Math.min(7, Math.floor(ion * 9))));
    }
    if (hx > -2 && hx < cols + 2) g.set(hx, hy, "●", K("dust", 11));
    // hills and pines in silhouette
    for (let x = 0; x < cols; x++) for (let y = hills[x]; y < rows; y++) g.set(x, y, y === hills[x] ? "▄" : "█", K("hill", y === hills[x] ? 2 : 1));
    for (const [tx, th] of trees) for (let k = 0; k <= th; k++) {
      const y = hills[tx] - k;
      g.set(tx, y, k === th ? "▲" : "█", K("hill", 0));
      if (k < th - 1) { g.set(tx - 1, y, "▟", K("hill", 0)); g.set(tx + 1, y, "▙", K("hill", 0)); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"earth-rotating":()=>{
/* earth-rotating: a tilted globe turning in sunlight, continents, clouds and ice, city lights on the night side. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#020308", "#060a1c", "#0c1230", "#141a40"], 6));
add("star", ["#8090d0", "#ffffff"]);
add("sea", gradient(["#041030", "#0a2a6a", "#1450a8", "#2a7ad0", "#62a8ec"], 8));
add("land", gradient(["#0c2a10", "#1e5a22", "#3a8a34", "#6aac48", "#a8c870"], 8));
add("sand", gradient(["#4a3418", "#9a7840", "#d8b878", "#f0dca8"], 5));
add("ice", ["#a8b8cc", "#e4ecf6", "#ffffff"]);
add("cloud", gradient(["#6a7890", "#b8c4d4", "#ffffff"], 4));
add("night", ["#070c1e", "#0e1a3a", "#16261c"]);
add("city", ["#c08a30", "#ffd270"]);
add("dusk", ["#5a2a1a", "#c8642a"]);
add("atmo", gradient(["#0a2a6a", "#2a6ad8", "#7ab8ff"], 4));

const meta = {
  slug: "earth-rotating",
  name: "Rotating Earth",
  category: "cosmos",
  note: "The earth turns on its tilted axis, continents and clouds sliding from daylight across the terminator into city-lit night.",
  tags: ["earth", "globe", "planet", "world", "hero", "wallpaper"],
  cols: 96, rows: 40, fps: 20,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2, R = 34;
  const L = (() => { const v = [-0.78, -0.25, 0.58]; const l = Math.hypot(...v); return v.map((a) => a / l); })();
  const TILT = 0.41, ct = Math.cos(TILT), st = Math.sin(TILT);
  const r = rng(23);
  const stars = Array.from({ length: 140 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const bgn = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bgn[x + y * cols] = fbm(x * 0.04, y * 0.09, 3, 12);

  return (t) => {
    g.clear();
    const spin = t * 0.35, cs = Math.cos(spin), ss = Math.sin(spin);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const d = Math.hypot(dx, dy) / R;
      if (d >= 1) {
        // space, with a thin atmosphere glow at the limb
        const glow = d < 1.09 ? (1.09 - d) / 0.09 : 0;
        const lit = clamp(0.4 + ((dx * L[0] + dy * L[1]) / (R * d)) * 0.8);
        if (glow > 0 && lit > 0.15) { g.set(x, y, glow > 0.5 ? "▒" : "░", K("atmo", Math.min(3, Math.floor(glow * lit * 4)))); continue; }
        const v = clamp(bgn[x + y * cols] * 0.8 - 0.1);
        g.set(x, y, v > 0.45 ? "▒" : "░", K("bg", Math.min(5, Math.floor(v * 6))));
        continue;
      }
      const nx = dx / R, ny = dy / R, nz = Math.sqrt(1 - d * d);
      const lum = nx * L[0] + ny * L[1] + nz * L[2];
      // into the body frame: undo axial tilt, then spin about the pole
      const ax = nx * ct + ny * st, ay = -nx * st + ny * ct;
      const bx = ax * cs + nz * ss, bz = -ax * ss + nz * cs, by = ay;
      const h = 0.5 * (fbm(bx * 1.3 + bz * 0.6 + 5, by * 1.6 + 2, 4, 1) + fbm(bz * 1.3 - bx * 0.6 + 9, by * 1.6 - bx * 0.4, 4, 2));
      const land = h > 0.53;
      const lat = Math.abs(by);
      const ice = lat > 0.86 || (lat > 0.74 && land);
      const dry = land && fbm(bx * 2 + 3, bz * 2 + by, 2, 3) > 0.55 && lat < 0.5;
      const cl = fbm(bx * 2.2 - bz * 0.7 + t * 0.04, by * 3.2 + bz * 0.9, 3, 4);
      const cloud = clamp((cl - 0.55) * 4);
      if (lum < -0.06) {
        // night side
        if (land && !ice && fbm(bx * 9, by * 9 + bz * 9, 2, 7) > 0.6) g.set(x, y, lum < -0.25 ? "•" : "·", K("city", h > 0.6 ? 1 : 0));
        else g.set(x, y, land ? "▒" : "░", K("night", land ? 2 : 1));
        continue;
      }
      const s = clamp(lum * 1.15 + 0.12);
      if (lum < 0.08) {
        g.set(x, y, "▒", K("dusk", lum > 0.01 ? 1 : 0));
        continue;
      }
      if (cloud > 0.35) { g.set(x, y, cloud > 0.75 ? "█" : "▓", K("cloud", Math.min(3, Math.floor(s * cloud * 4.4)))); continue; }
      if (ice) g.set(x, y, "█", K("ice", Math.min(2, Math.floor(s * 3))));
      else if (dry) g.set(x, y, "█", K("sand", Math.min(4, Math.floor(s * 5))));
      else if (land) g.set(x, y, "█", K("land", Math.min(7, Math.floor(s * (0.6 + h) * 7))));
      else {
        const spec = Math.pow(clamp(lum), 10);
        g.set(x, y, spec > 0.5 ? "▓" : "█", K("sea", Math.min(7, Math.floor(s * 6 + spec * 3))));
      }
    }
    for (const [sx, sy, ph, b] of stars) {
      if (g.get(sx, sy) !== "░") continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + ph);
      g.set(sx, sy, b > 0.85 && tw > 0.5 ? "+" : tw > 0.35 ? "·" : ".", K("star", b > 0.5 ? 1 : 0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"eclipse":()=>{
/* eclipse: the moon slides across the sun, the sky darkens and the corona flares out at totality. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, smooth, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#03050e", "#0a1230", "#16285a", "#24488a", "#3a6ab8", "#5a8ad8", "#86b0ee"], 14));
add("hor", gradient(["#1a1a3a", "#6a3a4a", "#c86a3a", "#f0a050"], 6));
add("sun", gradient(["#ffb040", "#ffd878", "#fff0c0", "#ffffff"], 6));
add("corona", gradient(["#1a2048", "#4a5a98", "#9aa8d8", "#dfe6ff", "#ffffff"], 10));
add("prom", ["#c8304a", "#ff6a7a"]);
add("moon", ["#020204", "#08080e"]);
add("land", ["#020308", "#060914", "#0c1222"]);
add("star", ["#c0caff"]);

const meta = {
  slug: "eclipse",
  name: "Solar Eclipse",
  category: "cosmos",
  note: "The moon slides across the sun as the sky darkens, and at totality the pale corona flares out around the black disc.",
  tags: ["eclipse", "sun", "moon", "corona", "hero", "wallpaper"],
  cols: 96, rows: 38, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = 15, RS = 12, RM = 13.4;
  const r = rng(61);
  const stars = Array.from({ length: 70 }, () => [Math.floor(r() * cols), Math.floor(r() * 28), r() * TAU]);
  const land = Array.from({ length: cols }, (_, x) => Math.round(rows - 3 - 7 * fbm(x * 0.07, 2, 3, 8)));
  const PER = 16;
  return (t) => {
    g.clear();
    const u = 1 - 2 * ((t % PER) / PER);
    const off = 34 * Math.sign(u) * Math.pow(Math.abs(u), 1.7);
    const mx = cx + off, my = cy + off * 0.06;
    const sep = Math.abs(off) / (RS + RM);
    const cover = clamp(1 - sep);
    const dark = smooth(clamp((cover - 0.45) / 0.55)) ** 1.4;
    const total = Math.abs(off) < RM - RS ? 1 : 0;
    const corona = smooth(clamp((cover - 0.9) / 0.1)) * (0.4 + 0.6 * total);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const rs = Math.hypot(dx, dy);
      const rm = Math.hypot(x + 0.5 - mx, (y + 0.5 - my) * 2);
      // sky brightens toward the horizon, dims with the eclipse, warm 360 degree sunset at totality
      const h = y / rows;
      const day = clamp(0.62 + h * 0.35 - dark * 0.68 + Math.exp(-rs / 22) * 0.25 * (1 - dark));
      const n = fbm(x * 0.05 + t * 0.03, y * 0.15, 3, 4);
      let v = clamp(day + (n - 0.5) * 0.12);
      g.set(x, y, v > 0.32 ? "▓" : v > 0.16 ? "▒" : "░", K("sky", Math.min(13, Math.floor(v * 14))));
      if (dark > 0.4 && y > rows - 12) {
        const hz = clamp((y - (rows - 12)) / 9) * dark;
        if (hz > 0.25) g.set(x, y, hz > 0.6 ? "▓" : "▒", K("hor", Math.min(5, Math.floor(hz * 6))));
      }
      // corona streamers
      if (corona > 0 && rs > RS * 0.95 && rm >= RM) {
        const a = Math.atan2(dy, dx);
        const str = fbm(Math.cos(a) * 3.2 + 7, Math.sin(a) * 3.2 + t * 0.05, 3, 11);
        const ray = Math.pow(str, 1.6) * 2.2;
        const I = corona * (Math.pow(RS / rs, 2.6) * (0.6 + ray) + Math.exp(-(rs - RS) / 1.6) * 0.5);
        if (I > 0.1) g.set(x, y, SH[Math.min(3, Math.floor(I * 4))], K("corona", Math.min(9, Math.floor(I * 10))));
      }
      // the sun's visible part, then the moon over it
      if (rs < RS && rm >= RM) {
        const limb = Math.sqrt(1 - (rs / RS) ** 2);
        const s = clamp(0.35 + limb * 0.7);
        const edge = RM - rm > -1.2 ? 1 : 0;
        g.set(x, y, "█", K("sun", Math.min(5, Math.floor(s * 6) + (cover > 0.92 && edge ? 2 : 0))));
      }
      if (rm < RM && (rs < RS + 0.3 || dark > 0.5)) {
        g.set(x, y, "█", K("moon", rm > RM - 1 ? 1 : 0));
        // prominences peeking past the limb at totality
        if (total && rs > RS - 0.6 && rs < RS + 1.2 && rm > RM - 1.3) {
          const a = Math.atan2(dy, dx);
          if (fbm(Math.cos(a) * 5, Math.sin(a) * 5, 2, 13) > 0.6) g.set(x, y, "▓", K("prom", 1));
        }
      }
    }
    // the diamond ring flash just before and after totality
    if (cover > 0.94 && !total) {
      const a = Math.atan2(cy - my, cx - mx);
      const fx = cx + Math.cos(a) * RS, fy = cy + (Math.sin(a) * RS) / 2;
      for (let k = -6; k <= 6; k++) {
        const b = 1 - Math.abs(k) / 7;
        g.set(fx + k, fy, b > 0.6 ? "█" : "─", K("sun", Math.min(5, Math.floor(b * 6))));
        if (Math.abs(k) < 3) g.set(fx, fy + k, "│", K("sun", 4));
      }
      g.set(fx, fy, "●", K("sun", 5));
    }
    if (dark > 0.55) for (const [sx, sy, ph] of stars) {
      if (Math.sin(t * 1.5 + ph) < 0 || g.get(sx, sy) === "█") continue;
      const dx = sx - cx, dy = (sy - cy) * 2;
      if (Math.hypot(dx, dy) < RS * 2.4) continue;
      g.set(sx, sy, "·", K("star", 0));
    }
    for (let x = 0; x < cols; x++) for (let y = land[x]; y < rows; y++) g.set(x, y, y === land[x] ? "▄" : "█", K("land", y === land[x] ? 2 - Math.round(dark) : Math.round(1 - dark)));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"moon-phases":()=>{
/* moon-phases: the moon cycling from new to full and back, the terminator sweeping across its craters. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#020308", "#070b1e", "#0e1432", "#161c44"], 6));
add("star", ["#8090d0", "#ffffff"]);
add("moon", gradient(["#2a2a30", "#55555e", "#86868e", "#b4b2b0", "#d8d4cc", "#f2eee4", "#fffdf6"], 12));
add("earthshine", ["#0c1222", "#141c32", "#1e2840"]);
add("text", ["#8b949e", "#e6edf3"]);

const meta = {
  slug: "moon-phases",
  name: "Moon Phases",
  category: "cosmos",
  note: "The moon waxes from new to full and wanes back again, its terminator sweeping slowly across the craters.",
  tags: ["moon", "lunar", "phases", "night", "wallpaper", "readme"],
  cols: 90, rows: 38, fps: 20,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const NAMES = ["NEW MOON", "WAXING CRESCENT", "FIRST QUARTER", "WAXING GIBBOUS", "FULL MOON", "WANING GIBBOUS", "LAST QUARTER", "WANING CRESCENT"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = 16.5, R = 30;
  const r = rng(29);
  const stars = Array.from({ length: 120 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const craters = Array.from({ length: 26 }, () => {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.9;
    return [Math.cos(a) * d, Math.sin(a) * d, 0.05 + r() * r() * 0.16];
  });
  // the moon's face never changes, so bake its albedo once
  const W = cols, H = rows;
  const alb = new Float32Array(W * H), nzs = new Float32Array(W * H), nxs = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = (x + 0.5 - cx) / R, ny = ((y + 0.5 - cy) * 2) / R;
    const q = nx * nx + ny * ny;
    const i = x + y * W;
    if (q >= 1) { nzs[i] = -1; continue; }
    const nz = Math.sqrt(1 - q);
    let a = 0.78 - 0.32 * clamp((fbm(nx * 2.2 + 4, ny * 2.2 + 1, 4, 6) - 0.42) * 3);
    for (const [ccx, ccy, cr] of craters) {
      const d = Math.hypot(nx - ccx, ny - ccy) / cr;
      if (d < 0.8) a *= 0.86; else if (d < 1.1) a *= 1.12;
    }
    alb[i] = clamp(a * (0.75 + 0.25 * nz));
    nzs[i] = nz; nxs[i] = nx;
  }
  const PER = 18;
  return (t) => {
    g.clear();
    const ph = ((t / PER) % 1) * TAU;     // 0 new, PI full
    const Lx = Math.sin(ph), Lz = -Math.cos(ph);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * W;
      if (nzs[i] < 0) {
        const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
        const glow = Math.exp(-(Math.hypot(dx, dy) - R) / 9) * (0.5 - 0.5 * Math.cos(ph)) * 0.55;
        const v = clamp(fbm(x * 0.04, y * 0.1 + t * 0.01, 3, 4) * 0.7 - 0.12 + glow);
        g.set(x, y, v > 0.45 ? "▒" : "░", K("bg", Math.min(5, Math.floor(v * 6))));
        continue;
      }
      const lum = nxs[i] * Lx + nzs[i] * Lz;
      if (lum > 0) {
        const v = clamp(alb[i] * (0.35 + 0.75 * Math.pow(lum, 0.6)));
        g.set(x, y, v > 0.35 ? "█" : "▓", K("moon", Math.min(11, Math.floor(v * 12))));
      } else {
        const e = alb[i] > 0.6 ? 2 : alb[i] > 0.45 ? 1 : 0;
        g.set(x, y, lum > -0.08 ? "▒" : "░", K("earthshine", e));
      }
    }
    for (const [sx, sy, p, b] of stars) {
      if (g.get(sx, sy) !== "░" || nzs[sx + sy * W] >= 0) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + p);
      g.set(sx, sy, b > 0.85 && tw > 0.5 ? "+" : tw > 0.35 ? "·" : ".", K("star", b > 0.5 ? 1 : 0));
    }
    const idx = Math.floor(((ph / TAU) * 8 + 0.5)) % 8;
    const lit = Math.round(((1 - Math.cos(ph)) / 2) * 100);
    const label = `${NAMES[idx]}  ·  ${String(lit).padStart(3)}% lit`;
    const lx = Math.floor((cols - label.length) / 2);
    g.text(lx - 2, 35, " ".repeat(label.length + 4));
    g.text(lx, 35, NAMES[idx], K("text", 1));
    g.text(lx + NAMES[idx].length, 35, label.slice(NAMES[idx].length), K("text", 0));
    // eight-step phase track
    for (let k = 0; k < 8; k++) {
      const x = Math.floor(cx - 16 + k * 4.5);
      g.text(x - 1, 33, "   ");
      g.set(x, 33, k === idx ? "●" : "○", K("text", k === idx ? 1 : 0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"nebula-drift":()=>{
/* nebula-drift: a colourful gas cloud slowly swirling, bright young stars glowing inside it. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("teal", gradient(["#03060e", "#06223a", "#0a4a5a", "#1a8a8a", "#5ad0c0", "#c8fff0"], 10));
add("mag", gradient(["#06030e", "#2a0a3a", "#6a1a6a", "#b8307a", "#f07a9a", "#ffd8e0"], 10));
add("gold", gradient(["#0a0604", "#3a1a0a", "#8a3a14", "#d8702a", "#ffb860", "#fff0c8"], 10));
add("star", ["#a8b8ff", "#ffffff"]);

const meta = {
  slug: "nebula-drift",
  name: "Nebula Drift",
  category: "cosmos",
  note: "A teal, magenta and gold nebula swirls slowly in deep space while young stars twinkle inside it.",
  tags: ["nebula", "space", "stars", "wallpaper", "hero", "background"],
  cols: 100, rows: 38, fps: 20,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";
const HUES = ["teal", "mag", "gold"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2;
  const r = rng(97);
  const stars = Array.from({ length: 150 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const big = Array.from({ length: 6 }, () => [4 + Math.floor(r() * (cols - 8)), 3 + Math.floor(r() * (rows - 6)), r() * TAU]);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      // a gentle swirl around the centre, faster near the middle
      const dx = (x - cx) / cols, dy = ((y - cy) * 2) / cols;
      const rr = Math.hypot(dx, dy);
      const a = t * 0.02 + (0.5 * Math.sin(t * 0.09)) / (0.3 + rr);
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = (dx * ca - dy * sa) * 5 + t * 0.03, py = (dx * sa + dy * ca) * 5;
      const qx = fbm(px, py, 3, 1), qy = fbm(px + 5.2, py + 1.3, 3, 2);
      const d = fbm(px + 3 * qx, py + 3 * qy, 4, 3);
      const h = fbm(px * 0.6 + qx * 1.5 + 9, py * 0.6 + 4, 2, 4);
      const dens = clamp((d - 0.3) * 2.1);
      const hue = h < 0.42 ? 0 : h < 0.56 ? 1 : 2;
      const v = clamp(dens * (0.8 + qy * 0.5));
      g.set(x, y, SH[Math.min(3, Math.floor(v * 4.4))], K(HUES[hue], Math.min(9, Math.floor(0.6 + v * 9.5))));
    }
    for (const [sx, sy, ph, b] of stars) {
      if (g.get(sx, sy) === "█" || g.get(sx, sy) === "▓") continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + b * 2) + ph);
      if (tw > 0.3) g.set(sx, sy, b > 0.8 && tw > 0.7 ? "*" : tw > 0.6 ? "·" : ".", K("star", b > 0.5 ? 1 : 0));
    }
    for (const [sx, sy, ph] of big) {
      const p = 0.6 + 0.4 * Math.sin(t * 1.1 + ph);
      g.set(sx, sy, "●", K("star", 1));
      if (p > 0.45) {
        g.set(sx - 1, sy, "─", K("star", 0)); g.set(sx + 1, sy, "─", K("star", 0));
        g.set(sx, sy - 1, "│", K("star", 0)); g.set(sx, sy + 1, "│", K("star", 0));
      }
      if (p > 0.8) { g.set(sx - 2, sy, "·", K("star", 0)); g.set(sx + 2, sy, "·", K("star", 0)); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"orbiting-planets":()=>{
/* orbiting-planets: a small solar system, seven planets on tilted elliptical orbits around a boiling sun. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#05061a", "#0e1542", "#1d2468", "#3a2c82", "#6c3c92"], 10));
add("star", ["#8fa3ff", "#ffffff"]);
add("sun", gradient(["#9a2a07", "#e8590c", "#f99a1c", "#fcd34d", "#fff3c4"], 8));
add("orbit", ["#2c3a78", "#4a60b4"]);
const PL = [
  { a: 10.5, r: 2.0, e: 0.2, c: ["#3f3f46", "#71717a", "#a1a1aa", "#e4e4e7"] },
  { a: 15, r: 2.7, e: 0.03, c: ["#6b4a22", "#b98a4a", "#e2c48a", "#fbf0d2"] },
  { a: 20.5, r: 3.1, e: 0.05, c: ["#0b2a5a", "#1e5bb8", "#3fa34d", "#d6eeff"], earth: true },
  { a: 26, r: 2.4, e: 0.12, c: ["#5a1a0e", "#a8381c", "#dc6b3c", "#f8b48a"] },
  { a: 34, r: 5.0, e: 0.05, c: ["#5b3a1e", "#a0652e", "#d9a066", "#f6e2bd"], bands: true },
  { a: 43, r: 3.9, e: 0.06, c: ["#5e4b2a", "#a68b54", "#d8c08a", "#f6ebcc"], bands: true, ring: true },
  { a: 50, r: 3.1, e: 0.02, c: ["#0c1d5e", "#2546b0", "#4f7ee6", "#b6ceff"] },
];
PL.forEach((p, i) => add("p" + i, p.c));

const meta = {
  slug: "orbiting-planets",
  name: "Orbiting Planets",
  category: "cosmos",
  note: "Seven lit planets sweep along tilted elliptical orbits around a boiling sun, inner worlds racing the outer ones.",
  tags: ["solar-system", "orbit", "planets", "hero", "wallpaper"],
  cols: 110, rows: 38, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const TILT = 0.62;

function kepler(M, e) {
  let E = M;
  for (let i = 0; i < 5; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2, sunR = 5.6;
  const r = rng(11);
  const stars = Array.from({ length: 130 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const phase0 = PL.map(() => r() * TAU);
  // static background noise, computed once
  const bgn = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bgn[x + y * cols] = fbm(x * 0.035, y * 0.08, 4, 3);

  const drawPlanet = (p, i, px, py, L, t) => {
    const rad = p.r, ry = rad * 0.5;
    const k = "p" + i;
    for (let y = Math.floor(py - ry - 1); y <= Math.ceil(py + ry + 1); y++)
      for (let x = Math.floor(px - rad - 1); x <= Math.ceil(px + rad + 1); x++) {
        const nx = (x + 0.5 - px) / rad, ny = (y + 0.5 - py) / ry;
        const q = nx * nx + ny * ny;
        if (q > 1) continue;
        const nz = Math.sqrt(1 - q);
        let lum = clamp(0.22 + 0.85 * (nx * L[0] + ny * L[1] + nz * L[2]));
        let idx = lum < 0.2 ? 0 : 1 + Math.min(2, Math.floor(lum * 3));
        if (p.bands && idx > 0 && Math.sin(ny * 7 + nx * 0.6) > 0.35) idx = Math.max(1, idx - 1);
        if (p.earth && idx > 0) {
          const land = fbm(nx * 2.2 + t * 0.4 + i, ny * 2.2, 2) > 0.52;
          idx = lum > 0.85 ? 3 : land ? 2 : 1;
        }
        g.set(x, y, lum > 0.55 ? "█" : lum > 0.25 ? "▓" : "▒", K(k, idx));
      }
    g.set(px, py, "█", K(k, 3));
  };
  const ring = (p, i, px, py, front) => {
    for (let s = 0; s < 120; s++) {
      const a = (s / 120) * TAU;
      if ((Math.sin(a) > 0) !== front) continue;
      for (const f of [1.55, 1.95, 2.35]) {
        const rx = p.r * f;
        g.set(px + Math.cos(a) * rx, py + Math.sin(a) * rx * 0.5 * 0.42, f === 1.95 ? "═" : "─", K("p" + i, f === 1.55 ? 2 : 3));
      }
    }
  };

  return (t) => {
    g.clear();
    // background nebula, sun glow, corona and surface
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const d = Math.hypot(dx, dy);
      if (d < sunR) {
        const boil = fbm(x * 0.32 + t * 0.7, y * 0.65 - t * 0.5, 3);
        const v = clamp(1.05 - (d / sunR) * 0.55 + (boil - 0.5) * 0.9);
        g.set(x, y, v > 0.45 ? "█" : "▓", K("sun", Math.min(7, Math.floor(v * 8))));
      } else if (d < sunR + 4.5) {
        const a = Math.atan2(dy, dx);
        const c = (1 - (d - sunR) / 4.5) * (0.55 + 0.6 * fbm(a * 2.5 + 10, t * 0.8, 2));
        g.set(x, y, c > 0.6 ? "▓" : c > 0.35 ? "▒" : "░", K("sun", Math.min(4, Math.floor(c * 5))));
      } else {
        const glow = Math.exp(-d / 16);
        const v = clamp(bgn[x + y * cols] * 1.15 - 0.15 + glow * 0.6);
        g.set(x, y, v > 0.5 ? "▒" : "░", K("bg", Math.min(9, Math.floor(v * 10))));
      }
    }
    for (const [sx, sy, ph, b] of stars) {
      const d = Math.hypot(sx - cx, (sy - cy) * 2);
      if (d < sunR + 5) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + ph);
      g.set(sx, sy, b > 0.85 && tw > 0.6 ? "+" : tw > 0.5 ? "·" : ".", K("star", b > 0.6 && tw > 0.5 ? 1 : 0));
    }
    // orbits
    PL.forEach((p) => {
      const b = p.a * Math.sqrt(1 - p.e * p.e);
      const n = Math.round(p.a * 7);
      for (let s = 0; s < n; s++) {
        const E = (s / n) * TAU;
        const X = p.a * (Math.cos(E) - p.e), Z = b * Math.sin(E);
        const x = cx + X, y = cy + Z * 0.5 * TILT;
        if (Math.hypot(x - cx, (y - cy) * 2) < sunR + 1) continue;
        g.set(x, y, "·", K("orbit", Z > 0 ? 1 : 0));
      }
    });
    // planets, far ones before the sun is repainted over them
    const pos = PL.map((p, i) => {
      const T = 3.6 * Math.pow(p.a / 10.5, 1.5);
      const E = kepler(phase0[i] + (t / T) * TAU, p.e);
      const b = p.a * Math.sqrt(1 - p.e * p.e);
      const X = p.a * (Math.cos(E) - p.e), Z = b * Math.sin(E);
      const d = Math.hypot(X, Z) || 1;
      let L = [-X / d, -(Z / d) * 0.55, -(Z / d) * 0.8 + 0.12];
      const l = Math.hypot(L[0], L[1], L[2]);
      L = L.map((v) => v / l);
      return { p, i, X, Z, L, x: cx + X, y: cy + Z * 0.5 * TILT };
    });
    pos.sort((a, b) => a.Z - b.Z);
    const paint = (o) => {
      if (o.p.ring) ring(o.p, o.i, o.x, o.y, false);
      drawPlanet(o.p, o.i, o.x, o.y, o.L, t);
      if (o.p.ring) ring(o.p, o.i, o.x, o.y, true);
    };
    for (const o of pos) if (o.Z < 0) paint(o);
    // repaint the sun disc over far planets
    for (let y = Math.floor(cy - sunR / 2 - 1); y <= Math.ceil(cy + sunR / 2 + 1); y++)
      for (let x = Math.floor(cx - sunR - 1); x <= Math.ceil(cx + sunR + 1); x++) {
        const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 2);
        if (d >= sunR) continue;
        const boil = fbm(x * 0.32 + t * 0.7, y * 0.65 - t * 0.5, 3);
        const v = clamp(1.05 - (d / sunR) * 0.55 + (boil - 0.5) * 0.9);
        const near = pos.some((o) => o.Z < 0 && Math.abs(o.x - x) <= o.p.r + 1 && Math.abs(o.y - y) <= o.p.r * 0.5 + 1);
        if (near) g.set(x, y, v > 0.45 ? "█" : "▓", K("sun", Math.min(7, Math.floor(v * 8))));
      }
    for (const o of pos) if (o.Z >= 0) paint(o);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ring-shadow-closeup":()=>{
/* ring-shadow-closeup: a close view of a ringed planet, its shadow sliding across the rings while the rings shade its banded clouds. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#010104", "#05060e", "#0a0c1a"], 4));
add("star", ["#8a90b0", "#e0e4ff"]);
add("body", gradient(["#120a04", "#3a2410", "#6e4a24", "#a87a44", "#d4aa70", "#ecd2a0", "#fff2d8"], 18));
add("ring", gradient(["#141210", "#3a3428", "#6e6450", "#a8987a", "#d6c8a8", "#f6eedc"], 14));
add("moon", gradient(["#1a1a1e", "#5a5a64", "#b8b8c4", "#f4f4fa"], 6));
const meta = {
  slug: "ring-shadow-closeup",
  name: "Saturn Ring Shadow",
  category: "cosmos",
  note: "A close view of a ringed planet as the shadow of its globe slides across the rings, the rings throw thin bands of shade on its clouds and a small moon crosses.",
  tags: ["planet", "rings", "shadow", "space", "wallpaper", "hero"],
  cols: 104, rows: 38, fps: 24,
  palette: palette(all),
};
const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const S = 29, cx = 36, cy = 25;      // one planet radius is S columns; centre lower left
  const tilt = 0.46, roll = -0.24;
  const cT = Math.cos(tilt), sT = Math.sin(tilt), cR = Math.cos(roll), sR = Math.sin(roll);
  // ring plane normal in view space (camera looks along +z)
  const N = [-sR * cT, cR * cT, -sT];
  const n0 = Math.hypot(N[0], N[1], N[2]); N[0] /= n0; N[1] /= n0; N[2] /= n0;
  // in-plane axes
  const U = [cR, sR, 0];
  const W = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
  const prof = new Float32Array(400);
  for (let i = 0; i < 400; i++) {
    const f = i / 399;
    let d = 0.55 + 0.35 * noise2(f * 40, 0.5, 3) + 0.15 * Math.sin(f * 160);
    if (f > 0.5 && f < 0.56) d *= 0.06;
    if (f > 0.83 && f < 0.85) d *= 0.2;
    if (f < 0.04) d *= f / 0.04;
    if (f > 0.97) d *= (1 - f) / 0.03;
    prof[i] = clamp(d);
  }
  const R1 = 1.28, R2 = 2.35;
  const ringAt = (q, t) => {
    const r = Math.hypot(q[0], q[1], q[2]);
    if (r < R1 || r > R2) return 0;
    const f = (r - R1) / (R2 - R1);
    // clumps orbit faster nearer the planet
    const a = Math.atan2(q[0] * W[0] + q[1] * W[1] + q[2] * W[2], q[0] * U[0] + q[1] * U[1] + q[2] * U[2]);
    const clump = 0.85 + 0.15 * noise2((a + t * 0.25 / Math.pow(r, 1.5)) * 18, r * 30, 5);
    return prof[Math.floor(f * 399)] * clump;
  };
  const r = rng(9);
  const stars = new Uint8Array(cols * rows);
  for (let i = 0; i < 90; i++) stars[Math.floor(r() * cols) + Math.floor(r() * rows) * cols] = 1 + (r() < 0.25 ? 1 : 0);
  const PER = 16;
  return (t) => {
    g.clear();
    // the sun swings slowly so the globe's shadow sweeps along the rings and back
    const sa = 0.35 + 0.6 * Math.sin((t / PER) * TAU);
    let L = [Math.cos(sa) * 0.8, 0.3, -0.5 - 0.3 * Math.sin(sa)];
    const ln = Math.hypot(L[0], L[1], L[2]); L = [L[0] / ln, L[1] / ln, L[2] / ln];
    // moon on an orbit in the ring plane, just outside the rings
    const ma = (t / PER) * TAU * 2 + 1;
    const mo = [(U[0] * Math.cos(ma) + W[0] * Math.sin(ma)) * 2.7, (U[1] * Math.cos(ma) + W[1] * Math.sin(ma)) * 2.7, (U[2] * Math.cos(ma) + W[2] * Math.sin(ma)) * 2.7];
    const MR = 0.09;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const px = (x + 0.5 - cx) / S, py = -((y + 0.5 - cy) * 2) / S;
      let best = Infinity, ch = "░", co = K("bg", Math.min(3, Math.floor((1 - y / rows) * 2 + (x / cols) * 2)));
      if (stars[x + y * cols]) { ch = "·"; co = K("star", stars[x + y * cols] - 1); }
      // globe
      const p2 = px * px + py * py;
      if (p2 < 1) {
        const pz = -Math.sqrt(1 - p2);
        const P = [px, py, pz];
        best = pz;
        let lam = Math.max(0, P[0] * L[0] + P[1] * L[1] + P[2] * L[2]);
        // shade from the rings: march toward the sun to the ring plane
        const den = L[0] * N[0] + L[1] * N[1] + L[2] * N[2];
        if (Math.abs(den) > 1e-3) {
          const s = -(P[0] * N[0] + P[1] * N[1] + P[2] * N[2]) / den;
          if (s > 0) lam *= 1 - 0.85 * ringAt([P[0] + L[0] * s, P[1] + L[1] * s, P[2] + L[2] * s], t);
        }
        // moon shadow on the clouds
        const mdx = P[0] - mo[0], mdy = P[1] - mo[1], mdz = P[2] - mo[2];
        const md = mdx * L[0] + mdy * L[1] + mdz * L[2];
        if (md < 0 && mdx * mdx + mdy * mdy + mdz * mdz - md * md < MR * MR) lam *= 0.1;
        // latitude from the ring-plane normal, bands drift at different speeds
        const lat = P[0] * N[0] + P[1] * N[1] + P[2] * N[2];
        const lon = Math.atan2(P[0] * W[0] + P[1] * W[1] + P[2] * W[2], P[0] * U[0] + P[1] * U[1] + P[2] * U[2]);
        const sp = 0.05 * Math.sin(lat * 9);
        const band = 0.5 + 0.28 * Math.sin(lat * 26 + 2 * fbm(lon * 3 + t * sp, lat * 8, 3, 2)) + 0.12 * Math.sin(lat * 61);
        const v = clamp((0.1 + lam * 0.9) * (0.6 + band * 0.6));
        ch = SH[Math.min(3, Math.floor(0.6 + v * 3.6))];
        co = K("body", Math.min(17, Math.floor(v * 18)));
      }
      // rings: intersect the view ray (x = px, y = py, z free) with the ring plane
      if (Math.abs(N[2]) > 1e-4) {
        const rz = -(px * N[0] + py * N[1]) / N[2];
        if (rz < best) {
          const Q = [px, py, rz];
          const dens = ringAt(Q, t);
          if (dens > 0.04) {
            let lam = 0.35 + 0.65 * Math.abs(L[0] * N[0] + L[1] * N[1] + L[2] * N[2]) * 1.6;
            // globe shadow: does the ray toward the sun hit the planet?
            const b = Q[0] * L[0] + Q[1] * L[1] + Q[2] * L[2];
            const c = Q[0] * Q[0] + Q[1] * Q[1] + Q[2] * Q[2] - 1;
            if (b < 0 && b * b - c > 0) lam *= 0.06;
            const v = clamp(dens * lam);
            const prev = ch;
            ch = SH[Math.min(3, Math.floor(dens * 4.2))];
            co = K("ring", Math.min(13, Math.floor(v * 14)));
            if (dens < 0.3 && p2 < 1) { ch = prev === "█" ? "▓" : prev; }   // thin ring lets the globe show
          }
        }
      }
      // the moon
      const mx = px - mo[0], my = py - mo[1];
      if (mx * mx + my * my < MR * MR && mo[2] < best) {
        const mz = -Math.sqrt(Math.max(0, MR * MR - mx * mx - my * my));
        const v = clamp(0.15 + ((mx * L[0] + my * L[1] + mz * L[2]) / MR) * 0.85);
        ch = "█"; co = K("moon", Math.min(5, Math.floor(v * 6)));
      }
      g.set(x, y, ch, co);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ringed-planet":()=>{
/* ringed-planet: a banded gas giant turning inside tilted rings, two moons passing in front and behind. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#03040c", "#0a1030", "#17194a", "#2b2160"], 8));
add("star", ["#9aaeff", "#ffffff"]);
add("body", gradient(["#1a0f08", "#4a2c14", "#8a5a2a", "#c08a4a", "#e2b878", "#f5ddb0", "#fff6e2"], 16));
add("band", gradient(["#2a140a", "#6e3a1a", "#b0602c", "#d88a4c", "#f0b880"], 10));
add("ring", gradient(["#2a2418", "#5c4e34", "#9c8a62", "#cfc098", "#f4ead0"], 10));
add("moon", gradient(["#2a2a30", "#6a6a74", "#b4b4bc", "#f0f0f4"], 6));

const meta = {
  slug: "ringed-planet",
  name: "Ringed Gas Giant",
  category: "cosmos",
  note: "A banded gas giant turns inside its tilted rings while two small moons slip in front and behind.",
  tags: ["planet", "rings", "moons", "wallpaper", "hero"],
  cols: 100, rows: 38, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2, R = 17.5, S = 0.36, ROT = -0.22;
  const R1 = R * 1.3, R2 = R * 2.25;
  const cr = Math.cos(ROT), sr = Math.sin(ROT);
  const L = [-0.62, -0.42, 0.66];
  const r = rng(5);
  const stars = Array.from({ length: 110 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  // ring density profile with gaps
  const prof = new Float32Array(200);
  for (let i = 0; i < 200; i++) {
    const f = i / 199;
    let d = 0.55 + 0.45 * noise2(f * 26, 0.5, 9) + 0.2 * Math.sin(f * 90);
    if (f > 0.52 && f < 0.58) d *= 0.08;   // the big gap
    if (f > 0.86 && f < 0.88) d *= 0.3;
    if (f < 0.06) d *= f / 0.06;
    prof[i] = clamp(d);
  }
  const bgn = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bgn[x + y * cols] = fbm(x * 0.04, y * 0.09, 4, 21);
  const moons = [{ a: 46, sp: 0.21, ph: 1.2, inc: 0.0, rad: 2.4 }, { a: 33, sp: 0.37, ph: 4.0, inc: 5.5, rad: 1.6 }];

  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const u = dx * cr + dy * sr, w = -dx * sr + dy * cr;
      const i = x + y * cols;
      const v = clamp(bgn[i] * 1.1 - 0.2 + Math.exp(-Math.hypot(dx, dy) / 30) * 0.25);
      g.setZ(x, y, -1e9, v > 0.45 ? "▒" : "░", K("bg", Math.min(7, Math.floor(v * 8))));
      // planet
      const q = (u * u + w * w) / (R * R);
      if (q < 1) {
        const nz = Math.sqrt(1 - q), nx = u / R, ny = w / R;
        const lum = clamp(nx * L[0] + ny * L[1] + nz * L[2]);
        const lon = Math.atan2(nx, nz) + t * 0.25;
        const swirl = fbm(Math.cos(lon) * 2 + ny * 0.5, ny * 9 + Math.sin(lon) * 0.8, 3, 4);
        const band = 0.5 + 0.5 * Math.sin(ny * 13 + (swirl - 0.5) * 4);
        let k = clamp(lum * 1.05 + 0.04);
        // ring shadow across the planet (just above the equator on the lit side)
        const sh = Math.abs(ny + 0.1 + nx * 0.05);
        if (sh < 0.06) k *= 0.35;
        const spot = Math.hypot((nx + 0.25 - Math.sin(t * 0.25) * 0.1) * 2, (ny - 0.32) * 5) < 0.6 ? 1 : 0;
        const col = band > 0.55 && !spot
          ? K("band", Math.min(9, Math.floor(k * 10)))
          : spot ? K("band", Math.min(9, Math.floor(k * 6) + 2)) : K("body", Math.min(15, Math.floor(k * 16)));
        g.setZ(x, y, nz * R, k > 0.4 ? "█" : k > 0.2 ? "▓" : k > 0.08 ? "▒" : "░", col);
      }
      // rings
      const rz = w / S, rd = Math.hypot(u, rz);
      if (rd > R1 && rd < R2) {
        const f = (rd - R1) / (R2 - R1);
        const dens = prof[Math.floor(f * 199)];
        if (dens > 0.12) {
          // planet shadow falls on the far ring behind the planet's lit side
          let lit = 0.2 + 0.8 * dens * (0.8 + 0.2 * Math.sin(rd * 1.7));
          if (rz < 0 && Math.abs(u - rz * 0.25) < R * 0.95 && u > -R * 0.4) lit *= 0.3;
          const ch = SH[Math.min(3, Math.floor(dens * 4))];
          g.setZ(x, y, rz * 2, ch, K("ring", Math.min(9, Math.floor(lit * 10))));
        }
      }
    }
    for (const [sx, sy, ph, b] of stars) {
      const i = sx + sy * cols;
      if (g.z[i] > -1e9) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + ph);
      g.set(sx, sy, b > 0.8 && tw > 0.6 ? "+" : tw > 0.4 ? "·" : ".", K("star", b > 0.55 ? 1 : 0));
    }
    // moons on their own orbits, depth tested against planet and rings
    for (const m of moons) {
      const a = m.ph + t * m.sp;
      const mu = Math.cos(a) * m.a, mz = Math.sin(a) * m.a;
      const mw = mz * S - m.inc * Math.cos(a);
      const mx = cx + mu * cr - mw * sr, my = cy + (mu * sr + mw * cr) / 2;
      const ry = m.rad / 2;
      for (let y = Math.floor(my - ry - 1); y <= my + ry + 1; y++)
        for (let x = Math.floor(mx - m.rad - 1); x <= mx + m.rad + 1; x++) {
          const nx = (x + 0.5 - mx) / m.rad, ny = (y + 0.5 - my) / Math.max(0.8, ry);
          const q = nx * nx + ny * ny;
          if (q > 1) continue;
          const lum = clamp(nx * L[0] + ny * L[1] + Math.sqrt(1 - q) * L[2]);
          g.setZ(x, y, mz * 2, lum > 0.4 ? "█" : "▓", K("moon", Math.min(5, 1 + Math.floor(lum * 5))));
        }
      g.setZ(mx, my, mz * 2, "█", K("moon", 4));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rocket-launch":()=>{
/* rocket-launch: a rocket ignites at dusk and climbs out of a billowing cloud of smoke and flame. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#070b22", "#161d4a", "#33306e", "#6a3c78", "#b0546a", "#ec8a52", "#ffc070"], 14));
add("star", ["#c0c8ff"]);
add("ground", gradient(["#05060c", "#0e1018", "#1a1a26", "#2a2630"], 4));
add("hull", gradient(["#4a5060", "#8a92a2", "#c8ced8", "#f2f4f8"], 6));
add("red", ["#7a1a14", "#c83a28", "#ff6a4a"]);
add("fire", gradient(["#8a1a04", "#e0500a", "#ff9a20", "#ffd860", "#fff8e0"], 8));
add("smoke", gradient(["#2a2a34", "#56545e", "#8a8690", "#bcb6b8", "#e6e0dc"], 8));
add("lit", gradient(["#6a3a24", "#b8682e", "#f0a050", "#ffd8a0"], 6));
add("tower", ["#2a2e3a", "#4a5060", "#c8302a"]);

const meta = {
  slug: "rocket-launch",
  name: "Rocket Launch",
  category: "cosmos",
  note: "A rocket ignites on the pad at dusk and climbs away on a column of flame, leaving a billowing cloud behind.",
  tags: ["rocket", "launch", "liftoff", "hero", "startup", "loader"],
  cols: 96, rows: 40, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";
const PER = 13;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const GY = 34, RX = 52, RH = 20;
  const r = rng(31);
  const stars = Array.from({ length: 60 }, () => [Math.floor(r() * cols), Math.floor(r() * 14), r() * TAU]);
  // half-width of the rocket by row from the nose
  const hw = (i) => (i < 6 ? 0.4 + i * 0.5 : i >= RH - 4 ? 3 + (i - (RH - 4)) * 0.9 : 3);
  const hills = Array.from({ length: cols }, (_, x) => Math.round(GY - 2 - 2.5 * fbm(x * 0.05, 3, 3, 6)));

  return (t) => {
    g.clear();
    const lt = t % PER;
    const ign = clamp((lt - 1.2) / 0.6);
    const rise = lt > 2.4 ? 0.95 * (lt - 2.4) ** 2 : 0;
    const base = GY - 1 - rise;              // row of the rocket's tail
    const fade = clamp((PER - lt) / 2.2);
    const smokeR = (lt < 1.2 ? 0 : Math.min(34, 2 + 6.5 * (lt - 1.2))) * fade;
    const flick = 0.5 + 0.5 * Math.sin(t * 37) * Math.sin(t * 23);
    const glow = ign * (base > -6 ? 1 : 0.4) * fade;
    // sky
    for (let y = 0; y < GY; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / GY + (fbm(x * 0.04 + t * 0.02, y * 0.2, 3, 2) - 0.5) * 0.25);
      const fl = glow * Math.exp(-Math.hypot((x - RX) / 2, y - Math.max(base + 3, 4)) / 10) * 0.6;
      g.set(x, y, v + fl > 0.55 ? "▓" : v > 0.25 ? "▒" : "░", K("sky", Math.min(13, Math.floor(clamp(v + fl) * 14))));
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.3 + ph) > -0.2) g.set(sx, sy, "·", K("star", 0));
    // ground and distant hills
    for (let x = 0; x < cols; x++) {
      for (let y = hills[x]; y < rows; y++) {
        const lit = glow * Math.exp(-Math.hypot((x - RX) / 2.5, y - GY) / 4) * (y >= GY ? 0.9 : 0.4);
        if (lit > 0.2) g.set(x, y, "▒", K("lit", Math.min(5, Math.floor(lit * 6))));
        else g.set(x, y, y >= GY ? "█" : "▓", K("ground", y >= GY ? Math.min(3, 1 + Math.floor((y - GY) / 2)) : 0));
      }
    }
    // launch tower with cross bracing and a swing arm
    for (let y = 9; y < GY; y++) {
      g.set(41, y, "║", K("tower", 1)); g.set(45, y, "║", K("tower", 1));
      g.text(42, y, (y % 2 ? "╲ ╱" : " ╳ "), K("tower", 0));
    }
    g.text(41, 8, "╔═══╗", K("tower", 1));
    g.set(43, 7, "●", K("tower", Math.floor(t * 2) % 2 ? 2 : 0));
    if (lt < 2.2) g.text(46, 16, "════", K("tower", 1));
    // exhaust column: smoke left along the flight path
    if (lt > 2.4) {
      for (let y = Math.max(0, Math.floor(base + 3)); y < GY; y++) {
        const age = Math.max(0, lt - 2.4 - Math.sqrt(Math.max(0, GY - 1 - y) / 0.95));
        const w = 0.8 + age * 1.6;
        for (let x = Math.floor(RX - w - 2); x <= RX + w + 2; x++) {
          const n = fbm(x * 0.25, y * 0.3 + t * 0.6, 3, 4);
          const d = Math.abs(x + 0.5 - RX) / w;
          const D = (1 - d) * (0.6 + n * 0.8) * fade * clamp(1.3 - age * 0.12);
          if (D > 0.15) {
            const hot = Math.exp(-(y - base - 3) / 4) * ign;
            g.set(x, y, SH[Math.min(3, Math.floor(D * 4))], hot > 0.35 ? K("fire", Math.min(7, Math.floor(hot * 7))) : K("smoke", Math.min(7, Math.floor(2 + D * 5))));
          }
        }
      }
    }
    // ground cloud rolling out both ways
    if (smokeR > 0) {
      for (let y = Math.floor(GY - smokeR * 0.45 - 2); y < GY + 2; y++) for (let x = Math.floor(RX - smokeR - 3); x <= RX + smokeR + 3; x++) {
        if (y < 0 || y >= rows) continue;
        const side = x < RX ? -1 : 1;
        const n = fbm(x * 0.13 - side * lt * 0.25, y * 0.28 - lt * 0.15, 4, 9);
        const d = Math.hypot((x - RX) / smokeR, (GY - y) / (smokeR * 0.42 + 2));
        const D = (1 - d) * 1.6 + (n - 0.5) * 1.3;
        if (D > 0.2) {
          const warm = glow * Math.exp(-Math.hypot((x - RX) / 3, (y - GY) * 1.5) / 6);
          g.set(x, y, SH[Math.min(3, Math.floor(D * 3))], warm > 0.3 ? K("lit", Math.min(5, Math.floor(warm * 7))) : K("smoke", Math.min(7, Math.floor(1 + n * 7))));
        }
      }
    }
    // the rocket
    const top = Math.floor(base - RH + 1);
    for (let i = 0; i < RH; i++) {
      const y = top + i;
      if (y < 0 || y >= rows) continue;
      const w = hw(i);
      for (let x = Math.floor(RX - w); x <= Math.ceil(RX + w - 1); x++) {
        const u = (x + 0.5 - RX) / Math.max(1, w);
        if (Math.abs(u) > 1.05) continue;
        const shade = clamp(0.75 - u * 0.55 + (i < 6 ? 0.1 : 0));
        const fin = i >= RH - 4 && Math.abs(x + 0.5 - RX) > 3;
        let col = K("hull", Math.min(5, Math.floor(shade * 6)));
        if (fin || (i >= 6 && i <= 7) || (i >= RH - 6 && i <= RH - 5)) col = K("red", Math.min(2, Math.floor(shade * 3)));
        let ch = i === 0 ? "▲" : "█";
        if (fin && (x === Math.floor(RX - w) || x === Math.ceil(RX + w - 1))) ch = x < RX ? "▟" : "▙";
        if (i === 9 && Math.abs(x + 0.5 - RX) < 1) { ch = "●"; col = K("red", 2); }
        g.set(x, y, ch, col);
      }
    }
    // flame
    if (ign > 0) {
      const len = (3 + ign * 5 + flick * 2) * (lt > 2.4 ? 1.25 : 1);
      for (let j = 0; j < len; j++) {
        const y = Math.floor(base + 1 + j);
        if (y < 0 || y >= rows) continue;
        const f = j / len;
        const w = 2.6 * (1 - f * 0.8) + flick * 0.5;
        for (let x = Math.floor(RX - w); x <= RX + w; x++) {
          const d = Math.abs(x + 0.5 - RX) / w;
          const v = clamp((1 - f) * (1.15 - d) + (fbm(x * 0.6, y * 0.6 - t * 9, 2, 3) - 0.5) * 0.5);
          if (v > 0.12) g.set(x, y, SH[Math.min(3, Math.floor(v * 4.5))], K("fire", Math.min(7, Math.floor(v * 9))));
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rover-dunes":()=>{
/* rover-dunes: a six-wheeled rover rolling over rippled red dunes, leaving tracks and dust under a butterscotch sky. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#5a3a2e", "#9a6248", "#c8916a", "#e2b48a", "#f0cfa6"], 8));
add("far", gradient(["#6a3a2a", "#8a4e34", "#a46242"], 3));
add("mid", gradient(["#5a2a16", "#8a4222", "#b05a2e", "#cc7440"], 4));
add("near", gradient(["#2e1208", "#5a2410", "#8a3a1a", "#b45626", "#d87a3e", "#f0a066"], 10));
add("rov", gradient(["#1a1a1e", "#4a4a52", "#8a8a94", "#c8c8d0", "#f2f2f6"], 5));
add("gold", ["#7a5a10", "#d8a830", "#ffe080"]);
add("panel", ["#0e1a3a", "#1e3a7a", "#4a7ad0"]);
add("dust", gradient(["#a06a48", "#d8a47a"], 2));
add("sun", ["#f6e6cc", "#ffffff"]);
const meta = {
  slug: "rover-dunes",
  name: "Rover on Red Dunes",
  category: "cosmos",
  note: "A six-wheeled rover rolls across rippled red dunes, wheels turning and mast camera scanning, leaving twin tracks and a trail of dust under a butterscotch sky.",
  tags: ["mars", "rover", "desert", "space", "hero", "wallpaper"],
  cols: 100, rows: 34, fps: 20,
  palette: palette(all),
};
const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const farH = (x) => 13 - 4 * fbm(x * 0.02, 1, 3, 2) - (x > 60 && x < 78 ? 3 * clamp(1 - Math.abs(x - 69) / 9) : 0);
  const midH = (x) => 18 - 3.5 * fbm(x * 0.03, 5, 3, 7);
  const nearH = (x) => 26 - 3 * Math.sin(x * 0.045) - 1.5 * fbm(x * 0.05, 9, 3, 11);
  const RX = 40;
  return (t) => {
    g.clear();
    const sp = 4.5;   // ground speed, columns per second
    const off = t * sp;
    // sky
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / 16);
      g.set(x, y, v > 0.6 ? "▓" : v > 0.3 ? "▒" : "░", K("sky", Math.min(7, Math.floor(v * 8))));
    }
    // small pale sun
    for (let y = 2; y < 6; y++) for (let x = 78; x < 86; x++) {
      const d = Math.hypot((x - 82) / 2.4, (y - 3.5) / 1.2);
      if (d < 1) g.set(x, y, d < 0.5 ? "█" : "▓", K("sun", d < 0.5 ? 1 : 0));
    }
    // far mesas, mid dunes and near ground, each scrolling at its own speed
    for (let x = 0; x < cols; x++) {
      const fh = farH(x + off * 0.1);
      for (let y = Math.floor(fh); y < rows; y++) g.set(x, y, y === Math.floor(fh) ? "▄" : "█", K("far", y < fh + 2 ? 2 : y < fh + 4 ? 1 : 0));
      const mh = midH(x + off * 0.35);
      for (let y = Math.floor(mh); y < rows; y++) {
        const lit = clamp(0.5 + (midH(x + off * 0.35 + 1) - mh) * -1.2);
        g.set(x, y, y === Math.floor(mh) ? "▄" : lit > 0.55 ? "█" : "▓", K("mid", Math.min(3, Math.floor(lit * 4))));
      }
      const wx = x + off;
      const nh = nearH(wx);
      for (let y = Math.floor(nh); y < rows; y++) {
        const depth = (y - nh) / (rows - nh + 1);
        const slope = nearH(wx + 1) - nh;
        // wind ripples running across the sand
        const rip = Math.sin(wx * 0.9 + y * 2.2 + noise2(wx * 0.1, y * 0.3, 3) * 3);
        let li = Math.floor(clamp(0.55 - slope * 1.4 + depth * 0.25) * 9);
        let ch = rip > 0.55 ? "▓" : "█";
        if (rip > 0.55) li = Math.max(0, li - 2);
        g.set(x, y, ch, K("near", Math.min(9, li)));
      }
    }
    // tracks: two dotted lines behind the rover in the sand (they scroll with the ground)
    for (let x = 0; x < RX - 2; x++) {
      const wx = x + off, y = Math.floor(nearH(wx)) + 2;
      if (Math.floor(wx * 1.5) % 2 === 0) { g.set(x, y, "▒", K("near", 3)); g.set(x, y + 2, "▒", K("near", 4)); }
    }
    // rover: body rides on the ground under its wheels
    const yL = nearH(RX - 8 + off), yR = nearH(RX + 8 + off);
    const base = Math.round((yL + yR) / 2) - 1;
    const tilt = (yR - yL) / 16;
    const yAt = (dx) => Math.round(base + dx * tilt);
    // wheels with turning spokes
    const spin = "|/-\\"[Math.floor(t * 8) % 4];
    for (const dx of [-8, -1, 6]) {
      const wy = Math.round(nearH(RX + dx + off)) - 1;
      g.text(RX + dx - 1, wy, "(" + spin + ")", K("rov", 3));
      g.set(RX + dx, wy, spin, K("rov", 4));
      g.set(RX + dx - 1, wy, "(", K("rov", 1)); g.set(RX + dx + 1, wy, ")", K("rov", 1));
      // rocker-bogie legs up to the body
      g.set(RX + dx, wy - 1, "│", K("rov", 2));
    }
    for (let dx = -9; dx <= 8; dx++) g.set(RX + dx, yAt(dx) - 2, "═", K("rov", 2));
    // body box
    for (let dx = -7; dx <= 6; dx++) for (let dy = 3; dy <= 4; dy++) g.set(RX + dx, yAt(dx) - dy, dy === 4 ? "▀" : "█", K(dy === 4 ? "gold" : "rov", dy === 4 ? 1 : 3));
    // solar deck on top
    for (let dx = -9; dx <= 8; dx++) g.set(RX + dx, yAt(dx) - 5, "▄", K("panel", (dx & 1) ? 1 : 2));
    // mast with a camera head that pans
    const mx = RX + 4;
    for (let dy = 6; dy <= 9; dy++) g.set(mx, yAt(4) - dy, "│", K("rov", 3));
    const look = Math.sin(t * 0.6) > 0 ? 1 : -1;
    g.text(mx - 1, yAt(4) - 10, look > 0 ? "[▪█" : "█▪]", K("rov", 4));
    g.set(mx + look * 1, yAt(4) - 10, "▪", K("rov", 0));
    // antenna and arm
    g.set(RX - 6, yAt(-6) - 6, "╿", K("rov", 3)); g.set(RX - 6, yAt(-6) - 7, "•", K("rov", 4));
    g.set(RX + 9, yAt(8) - 3, "╲", K("rov", 2)); g.set(RX + 10, yAt(8) - 2, "▪", K("rov", 3));
    // dust kicked up from the wheels, drifting back and thinning
    for (let i = 0; i < 18; i++) {
      const age = ((t * 1.3 + i * 0.37) % 2.2);
      const x = RX - 9 - age * 7 - (i % 3);
      const y = Math.round(nearH(RX - 8 + off)) - 1 - age * 1.6 - (i % 2);
      if (age < 2.2) g.set(x, y, age < 0.7 ? "▓" : age < 1.4 ? "▒" : "░", K("dust", age < 1 ? 1 : 0));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"satellite-orbit":()=>{
/* satellite-orbit: a satellite with solar panel wings circling a blue planet, passing behind it and out again. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#020308", "#060a1c", "#0c1230", "#151a42"], 6));
add("star", ["#8090d0", "#ffffff"]);
add("sea", gradient(["#030a22", "#0a2260", "#16469e", "#2a6ed0", "#5aa0ec", "#a8d4ff"], 10));
add("land", gradient(["#0e2a14", "#2a5a26", "#5a8a3a", "#a0b870"], 5));
add("cloud", gradient(["#5a6a88", "#a8b8d0", "#ffffff"], 4));
add("atmo", gradient(["#0a2a6a", "#3a7ae0", "#8ac8ff"], 4));
add("panel", ["#0c1e4a", "#1e4aa8", "#4a8ae8", "#bfe0ff"]);
add("gold", ["#7a5a14", "#d8a830", "#ffe08a"]);
add("ui", ["#ff4a4a", "#5a6478", "#a8b0c0", "#7ee787"]);

const meta = {
  slug: "satellite-orbit",
  name: "Satellite Orbit",
  category: "cosmos",
  note: "A satellite with glinting solar panel wings circles a cloudy blue planet, slipping behind it and back into the light.",
  tags: ["satellite", "orbit", "planet", "hero", "dashboard"],
  cols: 96, rows: 38, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2 + 1, R = 24, A = 42, S = 0.34, ROT = -0.16;
  const cr = Math.cos(ROT), sr = Math.sin(ROT);
  const L = (() => { const v = [0.65, -0.45, 0.6]; const l = Math.hypot(...v); return v.map((a) => a / l); })();
  const r = rng(71);
  const stars = Array.from({ length: 130 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), r() * TAU, r()]);
  const bgn = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bgn[x + y * cols] = fbm(x * 0.04, y * 0.09, 3, 14);
  const pos = (a) => {
    const u = Math.cos(a) * A, z = Math.sin(a) * A, w = z * S;
    return [cx + u * cr - w * sr, cy + (u * sr + w * cr) / 2, z];
  };
  const PER = 14;
  return (t) => {
    g.clear();
    const spin = t * 0.12, cs = Math.cos(spin), ss = Math.sin(spin);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const d = Math.hypot(dx, dy) / R;
      if (d >= 1) {
        const lit = clamp(0.35 + ((dx * L[0] + dy * L[1]) / (R * d)) * 0.9);
        if (d < 1.1 && lit > 0.2) { g.setZ(x, y, -1e9, d < 1.05 ? "▒" : "░", K("atmo", Math.min(3, Math.floor(((1.1 - d) / 0.1) * lit * 4)))); continue; }
        const v = clamp(bgn[x + y * cols] * 0.8 - 0.1);
        g.setZ(x, y, -1e9, v > 0.45 ? "▒" : "░", K("bg", Math.min(5, Math.floor(v * 6))));
        continue;
      }
      const nx = dx / R, ny = dy / R, nz = Math.sqrt(1 - d * d);
      const lum = nx * L[0] + ny * L[1] + nz * L[2];
      const bx = nx * cs + nz * ss, bz = -nx * ss + nz * cs;
      const h = fbm(bx * 1.6 + 3, ny * 1.8 + bz * 0.9, 4, 31);
      const cl = clamp((fbm(bx * 2.4 + t * 0.05, ny * 3.4 - bz, 3, 32) - 0.52) * 3.5);
      const s = clamp(lum * 1.1 + 0.08);
      let ch = "█", col;
      if (lum < 0) { ch = lum > -0.12 ? "▒" : "░"; col = K("sea", 0); }
      else if (cl > 0.4) { ch = cl > 0.8 ? "█" : "▓"; col = K("cloud", Math.min(3, Math.floor(s * 4))); }
      else if (h > 0.56) col = K("land", Math.min(4, Math.floor(s * 5)));
      else col = K("sea", Math.min(9, 1 + Math.floor(s * 7 + Math.pow(Math.max(0, lum), 12) * 3)));
      g.setZ(x, y, nz * R * 0.5, ch, col);
    }
    for (const [sx, sy, ph, b] of stars) {
      if (g.get(sx, sy) !== "░" || g.z[sx + sy * cols] > -1e9) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + ph);
      g.set(sx, sy, b > 0.85 && tw > 0.5 ? "+" : tw > 0.35 ? "·" : ".", K("star", b > 0.5 ? 1 : 0));
    }
    // dotted orbit path
    for (let k = 0; k < 220; k++) {
      const [x, y, z] = pos((k / 220) * TAU);
      if (Math.floor(k) % 2) continue;
      g.setZ(x, y, z * 0.5 - 0.5, "·", K("ui", z > 0 ? 2 : 1));
    }
    // the satellite
    const a = (t / PER) * TAU;
    const [sx, sy, sz] = pos(a);
    const z = sz * 0.5;
    const glint = Math.pow(0.5 + 0.5 * Math.sin(t * 3.1), 6);
    const wing = (x0, y0) => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
        const c = (i + j + Math.floor(t * 4)) % 9 === 0 && glint > 0.4 ? 3 : (i % 2 ? 1 : 2);
        g.setZ(x0 + i, y0 + j, z, i % 2 ? "▓" : "█", K("panel", c));
      }
    };
    const X = Math.round(sx), Y = Math.round(sy);
    wing(X - 10, Y - 1);
    wing(X + 5, Y - 1);
    g.setZ(X - 4, Y, z, "═", K("ui", 2)); g.setZ(X + 4, Y, z, "═", K("ui", 2));
    g.setZ(X - 3, Y - 1, z, "▄", K("gold", 1)); g.setZ(X + 3, Y - 1, z, "▄", K("gold", 1));
    for (let i = -3; i <= 3; i++) {
      g.setZ(X + i, Y - 1, z, "▄", K("gold", 1));
      g.setZ(X + i, Y, z, "█", K("gold", i < 0 ? 2 : 1));
      g.setZ(X + i, Y + 1, z, "▀", K("gold", 0));
    }
    g.setZ(X, Y - 2, z, "┴", K("ui", 2));
    g.setZ(X, Y - 3, z, Math.floor(t * 2) % 2 ? "●" : "○", K("ui", 0));
    // a downlink pulse when the satellite is in front of the planet
    if (sz > 6) {
      const p = (t * 1.5) % 1;
      const ty = Y + 2 + p * 7;
      for (let k = -2; k <= 2; k++) g.setZ(X + k * (1 + p), ty, z, "~", K("ui", 3));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"solar-flare":()=>{
/* solar-flare: the churning limb of the sun with a plasma loop arching off it and a flare blasting matter into space. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("space", gradient(["#030104", "#0c0408", "#1e060a", "#3a0c0c", "#5a1a0e"], 8));
add("sun", gradient(["#3a0602", "#7a1604", "#b83008", "#e8580c", "#ff8a1c", "#ffb840", "#ffe080", "#fff6d0", "#ffffff"], 20));
const meta = {
  slug: "solar-flare",
  name: "Solar Flare Eruption",
  category: "cosmos",
  note: "The boiling edge of the sun fills the frame while plasma runs along a glowing magnetic loop and a flare erupts, flinging bright matter into space.",
  tags: ["sun", "flare", "plasma", "space", "hero", "wallpaper"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(all),
};
const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 50, cyw = 186, R = 136;     // sun centre and radius in (x, 2y) units, far below the frame
  const field = new Float32Array(cols * rows);
  const PER = 9;
  // loop footpoints along the limb (angles from straight up)
  const loopA = -0.3, loopB = -0.1, loopH = 15;
  const limb = (a, h = 0) => [cx + Math.sin(a) * (R + h), (cyw - Math.cos(a) * (R + h)) / 2];
  const loopPt = (s, wob) => {
    const a = loopA + (loopB - loopA) * s;
    const h = Math.sin(s * Math.PI) * loopH * (1 + wob);
    return limb(a, h);
  };
  return (t) => {
    field.fill(0);
    const ph = (t % PER) / PER;
    // flare: a bright burst then an expanding ejection
    const flareA = 0.12, rise = smooth(clamp((ph - 0.08) / 0.75));
    const glow = Math.exp(-(((ph - 0.12) / 0.06) ** 2)) + 0.25 * Math.exp(-(((ph - 0.3) / 0.2) ** 2));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5) * 2 - cyw;
      const r = Math.hypot(dx, dy), a = Math.atan2(dx, -dy);
      if (r < R) {
        // surface: granulation that drifts and churns, darker toward the limb
        const mu = Math.sqrt(1 - Math.min(1, (r / R) ** 2));
        const gran = fbm(x * 0.32 + t * 0.15, y * 0.64 - t * 0.06, 2, 4) * 0.55 + fbm(x * 0.07 - t * 0.04, y * 0.14, 2, 9) * 0.45;
        const spot = Math.exp(-(((x - 70) / 4) ** 2 + ((y - 31) / 1.6) ** 2)) * 0.7 + Math.exp(-(((x - 76) / 2.4) ** 2 + ((y - 32) / 1.2) ** 2)) * 0.5;
        const near = Math.exp(-(((a - flareA) / 0.05) ** 2) - ((R - r) / 6) ** 2) * glow;
        const v = 0.36 + 0.2 * Math.pow(mu, 0.6) + (gran - 0.5) * 0.45 - spot * 0.5 + near * 0.35;
        field[x + y * cols] = clamp(v);
      } else {
        const h = r - R;
        // corona: soft glow with streamers that slowly rotate outward
        const str = 0.6 + 0.4 * noise2(a * 9, h * 0.03 - t * 0.15, 3);
        let v = Math.exp(-h / 9) * 0.5 * str + Math.exp(-h / 40) * 0.13;
        // spicules: short jets dancing along the limb
        const sp = noise2(a * 70, t * 0.8, 7);
        if (h < 4 * sp) v = Math.max(v, 0.5 * (1 - h / (4 * sp + 0.01)));
        // ejection: a ragged expanding shell rising from the flare site
        if (ph > 0.08) {
          const ex = cx + Math.sin(flareA) * (R + rise * 70), ey = cyw - Math.cos(flareA) * (R + rise * 70);
          const rd = Math.hypot(dx - (ex - cx), dy - (ey - cyw));
          const shell = 8 + rise * 26;
          const ring = Math.exp(-(((rd - shell) / (3 + rise * 4)) ** 2)) * (1 - rise) * 1.1;
          const core = Math.exp(-((rd / (5 + rise * 10)) ** 2)) * (1 - rise * 0.9);
          const tex = 0.5 + fbm(dx * 0.08 - t * 0.3, dy * 0.08, 3, 11);
          // a thin column connecting the blob back to the surface
          const along = Math.sin(a - flareA) * r;
          const col = Math.exp(-((along / 3) ** 2)) * clamp(1 - h / (rise * 70 + 1)) * 0.7 * (1 - rise);
          v = Math.max(v, (ring + core) * tex, col);
        }
        field[x + y * cols] = clamp(v);
      }
    }
    // plasma loop: a fuzzy arch with knots of plasma sliding down both legs
    const wob = 0.06 * Math.sin(t * 0.7);
    for (let i = 0; i <= 400; i++) {
      const s = i / 400;
      const [px, py] = loopPt(s, wob);
      for (let k = -2; k <= 2; k++) for (let j = -1; j <= 1; j++) {
        const xx = Math.round(px + k), yy = Math.round(py + j * 0.5);
        if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue;
        const dd = Math.hypot(px + k - xx, (py - yy) * 2) / 3;
        const flow = 0.5 + 0.5 * Math.sin((s < 0.5 ? s : 1 - s) * 40 + t * 6);
        const v = (0.42 + 0.5 * flow * flow) * Math.max(0, 1 - dd);
        const id = xx + yy * cols;
        field[id] = Math.max(field[id], v);
      }
    }
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = field[x + y * cols];
      const dx = x + 0.5 - cx, dy = (y + 0.5) * 2 - cyw;
      const inside = Math.hypot(dx, dy) < R;
      if (!inside && v < 0.12) { g.set(x, y, v > 0.05 ? "▒" : "░", K("space", Math.min(7, Math.floor(v * 40 + (y > rows * 0.6 ? 2 : 1))))); continue; }
      const li = Math.min(19, Math.floor(v * 20));
      g.set(x, y, inside ? (v > 0.4 ? "█" : "▓") : SH[Math.min(3, Math.floor(v * 4.4))], K("sun", li));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"starfield-warp":()=>{
/* starfield-warp: stars streaking past the viewer at warp speed through a glowing tunnel of light. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#03030c", "#0a0a26", "#16124a", "#2a1a6a", "#40248a", "#5a3aa8"], 10));
add("star", gradient(["#2a3a8a", "#4a6ad0", "#8aa8ff", "#c8d8ff", "#ffffff"], 8));
add("core", gradient(["#8a6ad8", "#c8b8ff", "#ffffff"], 4));

const meta = {
  slug: "starfield-warp",
  name: "Starfield Warp",
  category: "cosmos",
  note: "Hundreds of stars streak outward from the centre as the view punches through space at warp speed.",
  tags: ["warp", "stars", "hyperspace", "loader", "hero", "404"],
  cols: 96, rows: 36, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2;
  const r = rng(41);
  const N = 420;
  const stars = Array.from({ length: N }, () => {
    const a = r() * TAU, d = 0.08 + Math.sqrt(r()) * 1.2;
    return [Math.cos(a) * d, Math.sin(a) * d, r(), 0.7 + r() * 0.6];
  });
  const scale = cols * 0.22;
  const proj = (x, y, z) => [cx + (x / z) * scale, cy + (y / z) * scale * 0.5];
  const glyph = (dx, dy) => {
    const a = Math.atan2(dy * 2, dx);
    const o = Math.round(((a + Math.PI) / Math.PI) * 4) % 4;
    return "─╲│╱"[o];
  };
  return (t) => {
    g.clear();
    // tunnel glow: radial bands rushing outward
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = (x + 0.5 - cx) / cols, dy = ((y + 0.5 - cy) * 2) / cols;
      const d = Math.hypot(dx, dy) + 0.02;
      const a = Math.atan2(dy, dx);
      const n = fbm(Math.cos(a) * 3 + 10, Math.sin(a) * 3 + 0.5 / d - t * 2.2, 3, 5);
      const v = clamp(0.12 + n * 0.7 * clamp(d * 3.2) + Math.exp(-d * 9) * 0.9);
      if (d < 0.06) g.set(x, y, "█", K("core", Math.min(3, Math.floor((0.06 - d) * 60))));
      else g.set(x, y, v > 0.62 ? "▓" : v > 0.36 ? "▒" : "░", K("bg", Math.min(9, Math.floor(v * 10))));
    }
    for (const [sx, sy, z0, sp] of stars) {
      const z = 0.05 + ((((z0 - t * 0.32 * sp) % 1) + 1) % 1) * 1.4;
      const [x1, y1] = proj(sx, sy, z);
      const [x0, y0] = proj(sx, sy, z + 0.05 + 0.1 * (1 - z / 1.45));
      if (x1 < -20 || x1 > cols + 20 || y1 < -20 || y1 > rows + 20) continue;
      const b = clamp(1.3 - z * 0.85);
      const col = K("star", Math.min(7, Math.floor(b * 8)));
      if (b > 0.35) g.line(x0, y0, x1, y1, glyph(x1 - x0, y1 - y0), col);
      g.set(x1, y1, b > 0.85 ? "●" : b > 0.55 ? "•" : "·", col);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tethered-astronaut":()=>{
/* tethered-astronaut: an astronaut drifting on a tether beside a station hull, the earth turning slowly below. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#010104", "#04061a", "#081032"], 4));
add("star", ["#7a84b0", "#dce4ff"]);
add("sea", gradient(["#020a1e", "#062a5a", "#0c4a8c", "#2a7ac0", "#5aa8e0"], 8));
add("land", gradient(["#1a2a10", "#3a5a20", "#6a7a3a", "#a89a60"], 4));
add("cloud", gradient(["#6a7a90", "#b8c8dc", "#f4f8ff"], 4));
add("air", gradient(["#0a2a6a", "#3a7ae0", "#9ad0ff"], 3));
add("hull", gradient(["#16181e", "#2e323c", "#4e5462", "#7e8696", "#b8c0cc", "#e8eef4"], 8));
add("suit", gradient(["#2a2e36", "#6a707c", "#b4bac4", "#e8ecf0", "#ffffff"], 6));
add("visor", ["#3a2400", "#a06a10", "#ffc850"]);
add("accent", ["#c8402a", "#2a6ad0", "#ffd860"]);
const meta = {
  slug: "tethered-astronaut",
  name: "Tethered Spacewalk",
  category: "cosmos",
  note: "An astronaut drifts on a curling tether beside a station hull, waving now and then, while the cloudy blue earth turns slowly far below.",
  tags: ["astronaut", "spacewalk", "earth", "space", "hero", "404"],
  cols: 100, rows: 36, fps: 20,
  palette: palette(all),
};
const K = (n, i) => KEYS[G[n] + i];

// astronaut sprite: each letter is a colour role, space is transparent
const BODY = [
  "      BBwwwww       ",
  "     BwWWWWWWw      ",
  "    BwWVVvvvvWw     ",
  "    BwWVvvvvvWw     ",
  "    BwWvvvvvvWw     ",
  "     BwWWWWWWw      ",
  "   sBBwWWWWWWWws    ",
  "  sw BwWRRbbWWWws   ",
  " sw  BwWWWWWWWw sw  ",
  " Ww  BwWWWWWWWw  Ww ",
  "     swWWWWWWWs     ",
  "     swWWs sWWs     ",
  "     swWW   sWWs    ",
  "     sBBB   sBBBs   ",
];
const WAVE = [
  "                 Ww ",
  "                sw  ",
  "               sw   ",
];
const ROLE = { W: ["█", "suit", 4], w: ["▓", "suit", 3], s: ["▒", "suit", 1], V: ["▓", "visor", 2], v: ["█", "visor", 0],
  B: ["▓", "hull", 4], R: ["█", "accent", 0], b: ["█", "accent", 1] };
const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(4);
  const stars = [];
  for (let i = 0; i < 70; i++) stars.push([Math.floor(r() * cols), Math.floor(r() * rows * 0.75), r() < 0.3 ? 1 : 0]);
  const ex = 64, ey = 196, ER = 146;    // earth centre and radius in (x, 2y) units
  // hull panels: fixed geometry on the left
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "░", K("bg", Math.min(2, Math.floor((y / rows) * 3))));
    for (const [x, y, b] of stars) g.set(x, y, b ? "+" : "·", K("star", b));
    // earth: oceans, land and clouds that drift as it turns
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x + 0.5 - ex, dy = (y + 0.5) * 2 - ey;
      const d = Math.hypot(dx, dy);
      if (d < ER) {
        const mu = Math.sqrt(1 - (d / ER) ** 2);
        const u = dx / (ER * (0.4 + mu * 0.6)), v = dy / ER;
        const lit = clamp(0.25 + 0.75 * (0.6 - u * 0.5 - v * 0.2) * Math.pow(mu, 0.3));
        const lnd = fbm(u * 5 + t * 0.02, v * 6, 4, 3);
        const cl = fbm(u * 7 + t * 0.035, v * 10, 4, 8);
        if (cl > 0.56) g.set(x, y, cl > 0.64 ? "█" : "▓", K("cloud", Math.min(2, Math.floor(lit * 3))));
        else if (lnd > 0.58) g.set(x, y, "▓", K("land", Math.min(3, Math.floor(lit * 4))));
        else g.set(x, y, lnd > 0.5 ? "▓" : "█", K("sea", Math.min(7, Math.floor(lit * 8))));
      } else if (d < ER + 3) {
        const v = 1 - (d - ER) / 3;
        g.set(x, y, v > 0.6 ? "▓" : v > 0.3 ? "▒" : "░", K("air", Math.min(2, Math.floor(v * 3))));
      }
    }
    // station hull: a big panelled cylinder entering from the left
    for (let y = 0; y < rows; y++) for (let x = 0; x < 26; x++) {
      const edge = 18 + Math.round(3 * Math.sin(y * 0.09 + 0.4)) - (y > 26 ? (y - 26) * 2 : 0);
      if (x > edge) continue;
      const shade = clamp(0.25 + 0.7 * (x / edge) - 0.15 * Math.abs(y - 12) / 12);
      let ch = shade > 0.6 ? "█" : shade > 0.4 ? "▓" : "▒";
      let co = K("hull", Math.min(7, Math.floor(shade * 8)));
      if (x === edge) { ch = "█"; co = K("hull", 6); }
      if (y % 7 === 0 && x < edge) { ch = "─"; co = K("hull", 1); }
      if (x % 9 === 4 && x < edge) { ch = "│"; co = K("hull", 1); }
      if ((y % 7 === 3) && (x % 9 === 1)) { ch = "•"; co = K("hull", 5); }
      g.set(x, y, ch, co);
    }
    // hatch with a warm light, the tether anchor
    g.block(11, 9, "╔════╗\n║▓▓▓▓║\n║▓▓▓▓║\n╚════╝", K("hull", 7));
    for (let y = 10; y < 12; y++) for (let x = 12; x < 16; x++) g.set(x, y, "▓", K("accent", 2));
    // astronaut drifts in a slow figure eight
    const ax = 50 + 9 * Math.sin(t * 0.21), ay = 5 + 3 * Math.sin(t * 0.33 + 1);
    const hx = 17, hy = 10.5;
    // tether: a sagging curve with a slow travelling wave
    const tx = ax + 6, ty = ay + 10;
    const midx = (hx + tx) / 2 + 3 * Math.sin(t * 0.5), midy = Math.max(hy, ty) + 7 + 2 * Math.sin(t * 0.4);
    let px = hx, py = hy;
    for (let i = 1; i <= 80; i++) {
      const s = i / 80;
      const wave = Math.sin(s * 9 - t * 1.6) * 0.9 * Math.sin(s * Math.PI);
      const x = (1 - s) * (1 - s) * hx + 2 * s * (1 - s) * midx + s * s * tx;
      const y = (1 - s) * (1 - s) * hy + 2 * s * (1 - s) * midy + s * s * ty + wave;
      const dx = x - px, dy = y - py;
      const ch = Math.abs(dy) * 2 < Math.abs(dx) * 0.5 ? "─" : Math.abs(dx) < Math.abs(dy) * 0.6 ? "│" : (dx > 0) === (dy > 0) ? "╲" : "╱";
      g.set(x, y, ch, K("suit", 3));
      px = x; py = y;
    }
    // sprite, with an arm that waves now and then
    const waving = Math.sin(t * 0.9) > 0.5;
    const X = Math.round(ax), Y = Math.round(ay);
    const put = (row, j, skipArm) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === " ") continue;
        if (skipArm && i >= 15) continue;
        const [ch, grp, k] = ROLE[c];
        g.set(X + i, Y + j, ch, K(grp, k));
      }
    };
    BODY.forEach((row, j) => put(row, j, waving && j >= 8 && j <= 9));
    if (waving) WAVE.forEach((row, j) => put(row, j + 5, false));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
