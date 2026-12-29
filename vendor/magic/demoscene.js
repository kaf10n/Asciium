// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"aurora-curtains":()=>{
/* aurora-curtains: three folded ribbons of aurora sway slowly across the whole sky, rays drifting along their length. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#02040c", "#050a1c", "#0a1430", "#102040", "#163048"], 6));
add("a0", gradient(["#06261e", "#0c5a3a", "#14a060", "#3ae688", "#a8ffc8", "#f0fff4"], 10));
add("a1", gradient(["#062030", "#0a4a62", "#1290a0", "#38d8d0", "#b0fff4", "#f4ffff"], 10));
add("a2", gradient(["#200a30", "#4a1460", "#8a2a90", "#d050b8", "#ff9ad8", "#fff0fa"], 10));
add("top", gradient(["#1a0e38", "#3a1a66", "#6a2a8a", "#a03a9a"], 4));
add("star", ["#6a7a9a", "#d8e2ff"]);
add("hill", ["#010205", "#04070e", "#0a1220"]);

const meta = {
  slug: "aurora-curtains",
  name: "Aurora Curtains",
  category: "demoscene",
  note: "Three folded ribbons of aurora, green, teal and rose, sway slowly across the whole sky while their rays drift along each curtain.",
  tags: ["aurora", "night-sky", "ribbons", "calm", "wallpaper", "hero"],
  cols: 100, rows: 34, fps: 20,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = " ·:░▒▓█";
const RIB = [
  { y: 26, a: 3.2, k: 0.055, w: 0.11, b: 1.6, k2: 0.13, w2: 0.07, len: 13, d: 0.35, seed: 1 },
  { y: 18, a: 2.6, k: 0.07, w: -0.08, b: 1.2, k2: 0.17, w2: 0.1, len: 8, d: -0.25, seed: 7 },
  { y: 10, a: 2.2, k: 0.045, w: 0.06, b: 1.0, k2: 0.11, w2: -0.09, len: 6, d: 0.2, seed: 13 },
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const nr = RIB.length;
  const base = new Float32Array(nr * cols), fold = new Float32Array(nr * cols), ray = new Float32Array(nr * cols);
  const hill = new Float32Array(cols);
  for (let x = 0; x < cols; x++) hill[x] = rows - 2.2 - fbm(x * 0.05, 1.5, 3, 21) * 3.5;
  const starAt = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const h = noise2(x * 12.9898, y * 78.233, 3);
    if (h > 0.985) starAt[x + y * cols] = h > 0.995 ? 2 : 1;
  }
  return (t) => {
    for (let r = 0; r < nr; r++) {
      const R = RIB[r];
      for (let x = 0; x < cols; x++) {
        const p = x * R.k + t * R.w, q = x * R.k2 + t * R.w2;
        base[r * cols + x] = R.y + R.a * Math.sin(p) + R.b * Math.sin(q);
        const slope = R.a * R.k * Math.cos(p) + R.b * R.k2 * Math.cos(q);
        fold[r * cols + x] = 0.45 + Math.min(1.1, Math.abs(slope) * 3.5);
        // rays: vertical striations that slide sideways along the ribbon
        const fb = fbm(x * 0.42 - t * R.d, R.seed + t * 0.03, 3, R.seed);
        ray[r * cols + x] = 0.15 + 1.9 * fb * fb;
      }
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let best = 0, br = -1, hf = 0, sum = 0;
      for (let r = 0; r < nr; r++) {
        const h = base[r * cols + x] - y;
        const L = RIB[r].len;
        const v = h >= 0 ? Math.exp(-h / L) * (h < 1.6 ? 1.8 - h * 0.4 : 1.15) : Math.exp(h * 1.4);
        const rv = ray[r * cols + x];
        const I = v * fold[r * cols + x] * (h < 1.2 ? 0.7 + rv * 0.3 : rv);
        sum += I;
        if (I > best) { best = I; br = r; hf = clamp(h / (L * 1.6)); }
      }
      const i = x + y * cols;
      if (y >= hill[x]) {
        g.set(x, y, y - hill[x] < 1 ? "▄" : "█", K("hill", y - hill[x] < 1 ? 2 : y - hill[x] < 2 ? 1 : 0));
        continue;
      }
      const lv = clamp(sum * 0.6);
      if (lv > 0.12 && br >= 0) {
        const ch = SH[Math.min(6, 2 + Math.floor(lv * 5))];
        const co = hf > 0.62 && lv < 0.6 ? K("top", Math.min(3, Math.floor(lv * 5))) : K("a" + br, Math.min(9, Math.floor(lv * 10)));
        g.set(x, y, ch, co);
      } else {
        const sk = y / rows;
        if (starAt[i] && lv < 0.1) g.set(x, y, starAt[i] === 2 ? "•" : "·", K("star", starAt[i] - 1));
        else g.set(x, y, (x * 7 + y * 3) % 4 === 0 ? "·" : "░", K("sky", Math.min(5, Math.floor(sk * 4 + lv * 6))));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"crt-roll":()=>{
/* crt-roll: an old CRT television showing a test card, rolling vertically with scanlines. */
const { Grid, palette, KEYS }=lib_kit;

// bars: white yellow cyan green magenta red blue, each bright then dim (scanline)
const BARS = ["#e8e8e8", "#e8e23a", "#3ae0e0", "#3ad84a", "#d84ad8", "#e04040", "#3a4ae8"];
const DIM = ["#9a9a9a", "#9a9626", "#269494", "#268f30", "#8f308f", "#942a2a", "#26308f"];
const MISC = ["#101014", "#2a2a30", "#5a5a64", "#f4f4f4", "#1a1a1e", "#3a3530", "#58524a", "#7a7266", "#c8b89a", "#3fe07a", "#ff5a3a"];

const meta = {
  slug: "crt-roll",
  name: "CRT Test Card",
  category: "demoscene",
  note: "An old CRT television showing a colour test card, the picture rolling slowly with visible scanlines.",
  tags: ["crt", "tv", "retro", "test card", "glitch", "404"],
  cols: 90, rows: 34, fps: 24,
  palette: palette([...BARS, ...DIM, ...MISC]),
};

const M = (i) => KEYS[14 + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SX = 6, SY = 3, SW = 62, SH = 26;    // screen rectangle
  const hash = (x, y, s) => {
    let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // the test card as a function of picture coords (u across 0..SW, v down 0..H)
  const PH = SH + 4;   // picture height including the vertical blanking band
  const card = (u, v, t) => {
    if (v >= SH) return [" ", M(0)];                     // blanking bar
    const cx = SW / 2, cy = SH / 2;
    const dx = (u - cx) / 2, dy = v - cy;
    const r = Math.hypot(dx, dy);
    if (r > 8.6 && r < 9.6) return ["█", M(3)];          // centre circle
    if (v < 3 || v >= SH - 3) {                         // grey frame strips with ticks
      const tick = Math.floor(u) % 4 === 0;
      return [tick ? "█" : "▓", tick ? M(3) : M(2)];
    }
    if (v >= SH - 7) {                                   // lower strip: grey ramp then pluge
      const k = Math.max(0, Math.min(5, Math.floor((u / SW) * 6)));
      return [" ░▒▓██"[k], k > 3 ? M(3) : M(2)];
    }
    if (r < 8.6 && v >= cy - 1 && v <= cy) {
      const label = "  TEST  CARD  ";
      const i = Math.floor(u - cx + label.length / 2);
      if (i >= 0 && i < label.length && label[i] !== " " && v === Math.floor(cy) - 1) return [label[i], M(0)];
      return ["█", M(3)];
    }
    const bar = Math.max(0, Math.min(6, Math.floor((u / SW) * 7)));
    return ["█", KEYS[bar]];
  };
  return (t) => {
    g.clear();
    // room wall behind
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, (x + y * 3) % 7 === 0 ? "▒" : "░", M(4));
    // cabinet: wood box with a bezel
    g.fill(2, 1, 86, 31, "█", M(6));
    for (let y = 1; y < 32; y++) for (let x = 2; x < 88; x++) if ((x * 7 + y * 13) % 11 === 0) g.set(x, y, "▓", M(7));
    g.fill(4, 2, 66, 28, "█", M(1));
    g.box(4, 2, 66, 28, "round", M(2));
    // control panel
    g.fill(72, 3, 14, 26, "█", M(5));
    g.box(72, 3, 14, 26, "light", M(7));
    for (let k = 0; k < 2; k++) {
      const ky = 6 + k * 6;
      g.text(76, ky, "▄██▄", M(1)); g.text(76, ky + 1, "████", M(1)); g.text(76, ky + 2, "▀██▀", M(1));
      const a = t * (k ? -0.4 : 0.3) + k;
      g.set(77 + Math.round(Math.cos(a)), ky + 1 + Math.round(Math.sin(a) * 0.6), "●", M(3));
    }
    g.text(74, 19, "CH", M(8)); g.text(78, 19, "03", M(9));
    for (let i = 0; i < 4; i++) g.text(74, 22 + i, "══════════", M(7));
    g.set(84, 19, "●", Math.sin(t * 3) > 0 ? M(10) : M(5));
    // legs
    g.text(8, 32, "▐█▌", M(1)); g.text(80, 32, "▐█▌", M(1));
    // the picture: rolling, with scanlines and slight sideways wobble
    const roll = (t * 6) % PH;
    for (let y = 0; y < SH; y++) {
      const v = (y + roll) % PH;
      const wob = Math.round(Math.sin(t * 9 + y * 0.7) * 0.6);
      const scan = y % 2 === 1;
      for (let x = 0; x < SW; x++) {
        let [ch, co] = card(x - wob, Math.floor(v), t);
        // corners of the tube are rounded
        const ex = (x - SW / 2) / (SW / 2), ey = (y - SH / 2) / (SH / 2);
        if (ex * ex * ex * ex + ey * ey * ey * ey > 0.92) { g.set(SX + x, SY + y, " ", M(0)); continue; }
        if (scan && ch === "█") {
          const bi = KEYS.indexOf(co);
          if (bi >= 0 && bi < 7) co = KEYS[7 + bi];
          ch = "▓";
        }
        if (hash(x, y, Math.floor(t * 24)) > 0.985) { ch = "░"; co = M(3); }
        g.set(SX + x, SY + y, ch, co);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"endless-corridor":()=>{
/* endless-corridor: a ray-cast flight down an infinite lit corridor, doors and ceiling lamps rushing past. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("wall", gradient(["#05080c", "#0c1a22", "#16323c", "#245058", "#3a7476", "#6aa6a0", "#b8e0d4"], 12));
add("floor", gradient(["#06050a", "#141018", "#2a2026", "#463434", "#6a5048", "#a07c64", "#e0bc98"], 12));
add("ceil", gradient(["#06060a", "#14141c", "#262632", "#40404e", "#6a6a7a"], 6));
add("lamp", ["#ffd890", "#ffeec4", "#ffffff"]);
add("trim", gradient(["#0a2a3a", "#1a6a8a", "#2ac0e8", "#a8f0ff"], 6));
add("door", gradient(["#08040a", "#2a0e14", "#5a1a20", "#8a2a2a", "#c04a3a"], 6));

const meta = {
  slug: "endless-corridor",
  name: "Endless Corridor",
  category: "demoscene",
  note: "A ray-cast flight down an infinite corridor, ceiling lamps, red doors and a glowing trim line rushing past.",
  tags: ["raycast", "corridor", "3d", "demoscene", "hero", "wallpaper"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = " ·:░░▒▒▓▓█";
const pick = (name, n, v) => K(name, Math.max(0, Math.min(n - 1, Math.floor(v * n))));
const shd = (v) => SH[Math.max(1, Math.min(9, Math.floor(v * 10)))];
const fr = (v) => v - Math.floor(v);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = 1.25, HH = 1, F = cols * 0.42;
  return (t) => {
    const camZ = t * 3.6;
    const camX = Math.sin(t * 0.45) * 0.25, camY = Math.sin(t * 0.9) * 0.05;
    const roll = Math.sin(t * 0.31) * 0.06, cr = Math.cos(roll), sr = Math.sin(roll);
    for (let y = 0; y < rows; y++) {
      const py0 = (rows / 2 - y - 0.5) * 2;
      for (let x = 0; x < cols; x++) {
        const px0 = x + 0.5 - cols / 2;
        const px = px0 * cr - py0 * sr, py = px0 * sr + py0 * cr;
        const ax = Math.abs(px) || 1e-6, ay = Math.abs(py) || 1e-6;
        const sxw = px > 0 ? W - camX : W + camX, syw = py > 0 ? HH - camY : HH + camY;
        const tx = sxw / ax, ty = syw / ay;
        let ch, co;
        if (tx < ty) {
          // side wall
          const z = F * tx, zw = camZ + z, hy = camY + py * tx;
          const fog = Math.exp(-z * 0.055);
          const seg = fr(zw / 7);
          let lv = 0.55 + 0.25 * (1 - Math.abs(hy));
          lv *= 0.75 + 0.25 * Math.max(0, Math.cos((fr(zw / 7 + 0.5) - 0.5) * 6));
          if (seg > 0.35 && seg < 0.6 && hy < 0.62) {
            // recessed door
            const edge = seg < 0.38 || seg > 0.57 || hy > 0.56;
            const knob = seg > 0.53 && seg < 0.56 && Math.abs(hy + 0.05) < 0.06;
            ch = edge ? "█" : knob ? "●" : shd(lv * fog * 0.9);
            co = knob ? K("lamp", 0) : pick("door", 6, (edge ? 0.55 : 0.85) * lv * fog * 1.5);
          } else if (Math.abs(hy + 0.28) < 0.05) {
            ch = "━"; co = pick("trim", 6, fog * 1.3);
          } else {
            const seam = fr(zw / 1.75) < 0.07 || Math.abs(hy - 0.75) < 0.03;
            ch = seam ? (fr(zw / 1.75) < 0.07 ? "│" : "─") : shd(lv * fog * 1.25);
            co = pick("wall", 12, (seam ? 0.6 : 1) * lv * fog * 1.45);
          }
        } else if (py > 0) {
          // ceiling with lamps
          const z = F * ty, zw = camZ + z, hx = camX + px * ty;
          const fog = Math.exp(-z * 0.055);
          const lampAt = fr(zw / 7 + 0.5);
          if (lampAt < 0.12 && Math.abs(hx) < 0.45) {
            ch = fog > 0.4 ? "█" : "▓"; co = K("lamp", fog > 0.5 ? 2 : fog > 0.2 ? 1 : 0);
          } else {
            const seam = fr(zw / 1.75) < 0.08 || Math.abs(hx) > 0.95 && Math.abs(hx) < 1.0;
            const lv = (0.45 + 0.35 * Math.exp(-Math.pow((lampAt - 0.06) * 6, 2))) * fog;
            ch = seam ? "─" : shd(lv * 1.1); co = pick("ceil", 6, lv * (seam ? 0.8 : 1.3));
          }
        } else {
          // floor tiles reflecting the lamps
          const z = F * ty, zw = camZ + z, hx = camX + px * ty;
          const fog = Math.exp(-z * 0.055);
          const tile = (Math.floor(zw / 0.875) + Math.floor((hx + 2) / 0.625)) & 1;
          const glow = Math.exp(-Math.pow((fr(zw / 7 + 0.5) - 0.06) * 4, 2)) * (1 - Math.abs(hx) * 0.6);
          const lv = clamp(((tile ? 0.5 : 0.36) + glow * 0.7) * fog * 1.3);
          const grout = fr(zw / 0.875) < 0.06;
          ch = grout ? "─" : shd(lv * 1.2); co = pick("floor", 12, grout ? lv * 0.6 : lv * 1.2);
        }
        g.set(x, y, ch, co);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fireworks":()=>{
/* fireworks: rockets climbing over a night city and bursting into coloured shells. */
const { Grid, palette, gradient, KEYS, hsl, rng, clamp, TAU }=lib_kit;

const SKY = gradient(["#050818", "#0e1636", "#1c2a5c", "#34407a"], 8);            // 0-7
const HUESET = [0, 30, 50, 120, 190, 280, 320];
const SHELL = HUESET.flatMap((h) => [hsl(h, 95, 82), hsl(h, 95, 62), hsl(h, 85, 42), hsl(h, 75, 26)]); // 8.. (7x4 = 28)
const CITY = ["#05060b", "#0c0f1a", "#ffd27a", "#ffb04a", "#9fd3ff"];

const meta = {
  slug: "fireworks",
  name: "Fireworks",
  category: "demoscene",
  note: "Rockets climbing over a night city skyline and bursting into coloured, falling shells.",
  tags: ["fireworks", "celebration", "new year", "night", "hero", "wallpaper"],
  cols: 96, rows: 34, fps: 30,
  palette: palette([...SKY, ...SHELL, ...CITY]),
};

const H = (n, k) => {
  let h = (n * 374761393 + k * 668265263 + 977) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CK = 8 + 28;
  const r = rng(5);
  // skyline
  const sky = new Int8Array(cols);
  for (let x = 0; x < cols;) {
    const w = 3 + Math.floor(r() * 7), h = 3 + Math.floor(r() * 8);
    for (let i = 0; i < w && x < cols; i++, x++) sky[x] = h;
  }
  const win = Array.from({ length: cols * rows }, () => r());
  const stars = Array.from({ length: 50 }, () => [Math.floor(r() * cols), Math.floor(r() * rows * 0.6), r() * 6]);
  const EVERY = 0.38, RISE = 1.2, FADE = 2.4, G = 7;
  const glow = new Float32Array(cols * rows);
  return (t) => {
    g.clear();
    glow.fill(0);
    const shells = [];
    const i1 = Math.floor(t / EVERY);
    for (let i = i1 - 10; i <= i1; i++) {
      const t0 = i * EVERY;
      const age = t - t0;
      if (age < 0 || age > RISE + FADE) continue;
      const bx = 10 + H(i, 1) * (cols - 20), by = 4 + H(i, 2) * rows * 0.35;
      const hue = Math.floor(H(i, 3) * 7), hue2 = Math.floor(H(i, 7) * 7);
      shells.push({ i, age, bx, by, hue, hue2, sx: bx + (H(i, 4) - 0.5) * 12, n: 60 + Math.floor(H(i, 5) * 30), sp: 10 + H(i, 6) * 8 });
    }
    // light from bursts on the sky
    for (const s of shells) {
      const ba = s.age - RISE;
      if (ba < 0 || ba > 1.2) continue;
      const k = (1 - ba / 1.2) * 1.2;
      for (let y = 0; y < rows; y++) for (let x = Math.max(0, Math.floor(s.bx - 30)); x < Math.min(cols, s.bx + 30); x++) {
        const d = Math.hypot((x - s.bx) / 2, y - s.by);
        glow[x + y * cols] += k * Math.exp(-d / 8);
      }
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.25 + (y / rows) * 0.5 + glow[x + y * cols] * 0.6);
      g.set(x, y, v > 0.55 ? "▒" : "░", KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 2 + ph) > 0) g.set(sx, sy, "·", KEYS[7]);
    for (const s of shells) {
      if (s.age < RISE) {
        const f = s.age / RISE, e = 1 - (1 - f) * (1 - f);
        const x = s.sx + (s.bx - s.sx) * e, y = rows - 1 + (s.by - rows + 1) * e;
        for (let k = 1; k < 5; k++) {
          const fe = Math.max(0, f - k * 0.04), ee = 1 - (1 - fe) * (1 - fe);
          g.set(s.sx + (s.bx - s.sx) * ee, rows - 1 + (s.by - rows + 1) * ee, k < 2 ? ":" : "·", KEYS[8 + 4 * 1 + 2]);
        }
        g.set(x, y, "▲", KEYS[8 + 4 * 2]);
        continue;
      }
      const a = s.age - RISE;
      const fade = a / FADE;
      for (let p = 0; p < s.n; p++) {
        const th = (p / s.n) * TAU + H(s.i, p + 20) * 0.2;
        const sp = s.sp * (p % 2 ? 0.45 + 0.2 * H(s.i, p + 90) : 0.85 + 0.15 * H(s.i, p + 90));
        const drag = (1 - Math.exp(-2.2 * a)) / 2.2;
        const x = s.bx + Math.cos(th) * sp * drag * 2;
        const y = s.by + Math.sin(th) * sp * drag + 0.5 * G * a * a * 0.6;
        const hue = p % 3 === 0 ? s.hue2 : s.hue;
        const lvl = Math.min(3, Math.floor(fade * 4 + (H(s.i, p) > 0.7 ? 0.5 : 0)));
        const ch = fade < 0.2 ? "●" : fade < 0.45 ? "*" : fade < 0.7 ? "+" : "·";
        if (fade > 0.6 && Math.sin(t * 40 + p) > 0.3) continue;  // crackle as it dies
        // short trail behind each star
        const a2 = Math.max(0, a - 0.12), d2 = (1 - Math.exp(-2.2 * a2)) / 2.2;
        g.set(s.bx + Math.cos(th) * sp * d2 * 2, s.by + Math.sin(th) * sp * d2 + 0.5 * G * a2 * a2 * 0.6, "·", KEYS[8 + hue * 4 + Math.min(3, lvl + 1)]);
        g.set(x, y, ch, KEYS[8 + hue * 4 + lvl]);
      }
    }
    // city skyline with lit windows
    for (let x = 0; x < cols; x++) {
      const h = sky[x];
      for (let k = 0; k < h; k++) {
        const y = rows - 1 - k;
        const lit = (x % 2 === 0) && (k % 2 === 1) && win[x + y * cols] > 0.55 && k < h - 1;
        g.set(x, y, lit ? "▪" : "█", lit ? KEYS[CK + 2 + (win[x + y * cols] > 0.85 ? 2 : win[x + y * cols] > 0.7 ? 1 : 0)] : KEYS[CK + (k === h - 1 ? 1 : 0)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"holo-grid-sphere":()=>{
/* holo-grid-sphere: a see-through holographic globe of grid lines turns above a projector pad, a ring of data orbiting it. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("front", gradient(["#0a4a5a", "#128a9a", "#20c8d8", "#7af4ff", "#e0ffff"], 8));
add("back", gradient(["#1a1040", "#3a1a6a", "#6a2a9a"], 3));
add("fill", gradient(["#041018", "#06202c", "#0a3040", "#0e4256"], 4));
add("ring", gradient(["#5a2a7a", "#b04ac8", "#ff8af0", "#ffe0ff"], 4));
add("bg", ["#04060c", "#080c16", "#0c1220"]);
add("beam", gradient(["#05141c", "#082430", "#0c3444"], 3));
add("pad", ["#1a2a3a", "#3a5a6a", "#7ae0f0", "#ffffff"]);

const meta = {
  slug: "holo-grid-sphere",
  name: "Holographic Grid Sphere",
  category: "demoscene",
  note: "A see-through holographic globe of glowing grid lines turns above a projector pad while a ring of data blips orbits around it.",
  tags: ["hologram", "sphere", "sci-fi", "3d", "hero", "dashboard"],
  cols: 84, rows: 34, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const STEP = TAU / 18;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = 14, R = 26, tilt = 0.38;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const padY = rows - 4;
  const near = (v, w) => { const f = v / STEP - Math.round(v / STEP); return Math.abs(f) < w; };
  return (t) => {
    const rot = t * 0.45, cr = Math.cos(rot), sr = Math.sin(rot);
    const toObj = (x, y, z) => {
      // undo tilt about X, then spin about Y
      const y1 = y * ct + z * st, z1 = -y * st + z * ct;
      return [x * cr - z1 * sr, y1, x * sr + z1 * cr];
    };
    const gridAt = (x, y, z, w) => {
      const [ox, oy, oz] = toObj(x, y, z);
      const lat = Math.asin(clamp(oy, -1, 1)), lon = Math.atan2(oz, ox);
      return near(lat, w) || near(lon, w * (1 / Math.max(0.25, Math.cos(lat))));
    };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const sx = (x + 0.5 - cx) / R, sy = -((y + 0.5 - cy) * 2) / R;
      const d2 = sx * sx + sy * sy;
      // projector beam, a soft cone from the pad up to the globe
      const coneW = (padY - y) > 0 ? 6 + (padY - y) * 0.75 : 0;
      const inBeam = y > cy && y < padY && Math.abs(x + 0.5 - cx) < coneW;
      if (d2 < 1) {
        const z = Math.sqrt(1 - d2);
        const rim = 1 - z;
        if (gridAt(sx, sy, z, 0.05 + rim * 0.04)) {
          const lv = clamp(0.45 + z * 0.4 + rim * 0.4);
          g.set(x, y, rim > 0.55 ? "▒" : "▓", K("front", Math.min(7, Math.floor(lv * 8))));
        } else if (gridAt(sx, sy, -z, 0.06)) {
          g.set(x, y, "░", K("back", Math.min(2, Math.floor((1 - rim) * 3))));
        } else {
          const lv = clamp(rim * 1.3);
          g.set(x, y, lv > 0.6 ? "▒" : lv > 0.25 ? "░" : "·", K("fill", Math.min(3, Math.floor(lv * 4))));
        }
      } else if (inBeam) {
        const f = 1 - Math.abs(x + 0.5 - cx) / coneW;
        g.set(x, y, f > 0.5 ? "▒" : "░", K("beam", Math.min(2, Math.floor(f * 3))));
      } else if (y >= padY) {
        const ex = (x + 0.5 - cx) / 15, ey = (y - padY - 1.2) / 1.6;
        const e = ex * ex + ey * ey;
        if (e < 1) g.set(x, y, e > 0.6 ? "▓" : e > 0.25 ? "█" : "▄", K("pad", e > 0.6 ? 1 : e > 0.25 ? 0 : 2));
        else g.set(x, y, (x + y) % 2 ? "─" : "·", K("bg", 2));
      } else {
        // backdrop: faint lab grid
        const gx = x % 6 === 0, gy = y % 3 === 0;
        g.set(x, y, gx && gy ? "+" : gx || gy ? "·" : (x + y) & 1 ? "·" : " ", K("bg", gx && gy ? 2 : gx || gy ? 1 : 0));
      }
    }
    // orbiting ring of data blips
    const n = 90;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - t * 0.8;
      const rx = Math.cos(a) * 1.45, rz = Math.sin(a) * 1.45, ry = 0;
      const tl = 0.32;
      const y1 = ry * Math.cos(tl) - rz * Math.sin(tl), z1 = ry * Math.sin(tl) + rz * Math.cos(tl);
      const px = cx + rx * R, py = cy - y1 * R * 0.5;
      if (z1 < 0 && rx * rx + y1 * y1 < 1) continue;
      const blip = i % 9 === 0;
      const lv = z1 > 0 ? 3 : 1;
      g.set(px, py, blip ? "■" : z1 > 0 ? "●" : "•", K("ring", blip ? Math.min(3, lv) : lv - 1));
    }
    g.text(Math.round(cx) - 1, padY + 1, "███", K("pad", 3));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"hyperspace-jump":()=>{
/* hyperspace-jump: stars stretch into streaks, the ship drops into a swirling blue tunnel, then falls back to calm space. */
const { Grid, palette, gradient, KEYS, noise2, rng, clamp, smooth, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("tun", gradient(["#02030c", "#050a24", "#0a1a4a", "#12307a", "#1e52b0", "#3a86e0", "#7ab8ff", "#c8e4ff"], 12));
add("streak", gradient(["#1a3a8a", "#3a6ad0", "#7aa8ff", "#c8dcff", "#ffffff"], 6));
add("space", ["#04050c", "#0a0c1a"]);
add("star", ["#5a6488", "#a8b4d8", "#ffffff"]);
add("core", ["#e8f4ff", "#ffffff"]);

const meta = {
  slug: "hyperspace-jump",
  name: "Hyperspace Jump",
  category: "demoscene",
  note: "Calm stars stretch into streaks, the ship plunges into a swirling blue hyperspace tunnel and then drops back out among the stars.",
  tags: ["hyperspace", "space", "sci-fi", "tunnel", "hero", "loader"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const P = 10, NS = 240, ZM = 12;
// how deep into the jump we are, 0 calm .. 1 full hyperspace
const env = (p) => p < 1.6 ? 0 : p < 3.6 ? smooth((p - 1.6) / 2) : p < 7.8 ? 1 : p < 9.2 ? 1 - smooth((p - 7.8) / 1.4) : 0;
const DIR = ["─", "╱", "│", "╲"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(77);
  const sa = new Float32Array(NS), sz = new Float32Array(NS), sb = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { sa[i] = r() * TAU; sz[i] = r() * ZM; sb[i] = 0.3 + r() * 0.7; }
  const cx = cols / 2, cy = rows / 2, S = cols * 0.5;
  const speed = (p) => 0.4 + env(p) * 9;
  const dist = (p) => { let d = 0; const n = 60, h = p / n; for (let i = 0; i < n; i++) d += speed((i + 0.5) * h) * h; return d; };
  const per = dist(P);
  return (t) => {
    const cyc = Math.floor(t / P), p = t - cyc * P;
    const e = env(p), v = speed(p), D = dist(p) + cyc * per;
    // tunnel walls
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = (x + 0.5 - cx) / S, dy = (y + 0.5 - cy) * 2 / S;
      const rho = Math.hypot(dx, dy) + 1e-4;
      if (e < 0.02) { g.set(x, y, (x * 13 + y * 7) % 5 ? "·" : " ", K("space", (x + y) & 1)); continue; }
      const a = Math.atan2(dy, dx), depth = 0.6 / rho + D * 0.18;
      const tw = a + depth * 0.35;
      const n = noise2(Math.cos(tw) * 2.2 + 5, depth * 1.4, 4) * 0.6 + noise2(Math.sin(tw) * 2.2 + 9, depth * 3.1, 8) * 0.4;
      const band = 0.5 + 0.5 * Math.sin(tw * 6 + depth * 2);
      let lv = (n * 0.75 + band * 0.35) * clamp(rho * 1.6) * e;
      lv += clamp(0.25 - rho) * 3.2 * e;
      lv = clamp(lv);
      if (lv < 0.08) g.set(x, y, "·", K("space", 1));
      else g.set(x, y, lv > 0.78 ? "▓" : lv > 0.5 ? "▒" : lv > 0.25 ? "░" : ":", K("tun", Math.min(11, Math.floor(lv * 12))));
    }
    // star streaks
    const blur = 0.05 + v * 0.11;
    for (let i = 0; i < NS; i++) {
      let z = (((sz[i] - D) % ZM) + ZM) % ZM + 0.25;
      const z2 = z + blur * (0.5 + z * 0.3);
      const ca = Math.cos(sa[i]), sn = Math.sin(sa[i]);
      const r1 = 1.1 / z, r2 = 1.1 / z2;
      const x1 = cx + ca * r1 * S, y1 = cy + sn * r1 * S * 0.5;
      const x2 = cx + ca * r2 * S, y2 = cy + sn * r2 * S * 0.5;
      if ((x1 < -20 || x1 > cols + 20 || y1 < -10 || y1 > rows + 10) && (x2 < 0 || x2 >= cols || y2 < 0 || y2 >= rows)) continue;
      const near = clamp(1.4 - z / ZM * 1.4) * sb[i];
      const len = Math.hypot(x1 - x2, (y1 - y2) * 2);
      if (len < 1.2) {
        g.set(x1, y1, near > 0.6 ? "•" : "·", K("star", near > 0.6 ? 2 : near > 0.3 ? 1 : 0));
        continue;
      }
      const ang = Math.atan2(-(y1 - y2) * 2, x1 - x2);
      const ch = DIR[((Math.round(ang / (Math.PI / 4)) % 4) + 4) % 4];
      const steps = Math.ceil(Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)));
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const lvl = Math.min(5, Math.floor((1 - f) * near * 6 + 0.5));
        g.set(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, s === 0 && near > 0.5 ? "█" : ch, K("streak", lvl));
      }
    }
    if (e > 0.3) g.text(Math.round(cx) - 1, Math.round(cy - 0.5), "▐█▌", K("core", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ink-in-water":()=>{
/* ink-in-water: drops of coloured ink fall into clear water and bloom into curling mushroom plumes. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("water", gradient(["#d4eaee", "#bcdce4", "#a4cad6", "#8ab6c6"], 4));
add("i0", gradient(["#b8cce4", "#7a90cc", "#4a52b0", "#2a2a8a", "#141660", "#0a0a34"], 8));
add("i1", gradient(["#e8bcc8", "#d8788e", "#c03a5a", "#90183a", "#600a24", "#300410"], 8));
add("i2", gradient(["#b0e0d4", "#5ab8a4", "#1a8a7a", "#0a6058", "#063c38", "#021e1c"], 8));
add("surf", ["#ffffff", "#8ab4c4"]);

const meta = {
  slug: "ink-in-water",
  name: "Ink in Water",
  category: "demoscene",
  note: "Drops of indigo, crimson and teal ink fall into clear water and bloom into curling mushroom plumes that slowly dissolve.",
  tags: ["ink", "water", "fluid", "organic", "calm", "wallpaper"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const P = 15, ND = 5, LIFE = 14;
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H = rows * 2;
  const drops = [];
  return (t) => {
    // the active drops: each slot k re-drops every P seconds at a new place
    drops.length = 0;
    for (let k = 0; k < ND; k++) {
      const off = (k * P) / ND;
      const n = Math.floor((t + off) / P);
      const a = t + off - n * P;
      if (a > LIFE) continue;
      const r = rng(n * 131 + k * 17 + 5);
      const x0 = 10 + r() * (cols - 20);
      const depth = H * (0.5 + r() * 0.3);
      const yh = 3 + depth * (1 - Math.exp(-a / 2.4));
      const spread = 2 + Math.sqrt(a) * 3.2;
      const fade = clamp(a / 0.25) * clamp((LIFE - a) / 4);
      drops.push({ x0, yh, a, spread, fade, ink: (n + k) % 3, seed: n * 7 + k, drift: (r() - 0.5) * 0.8 });
    }
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let tot = 0, best = 0, bi = 0;
        for (const d of drops) {
          const sy = y * 2 + 1;
          if (Math.abs(x - d.x0) > d.spread * 2.6 + 8 || sy > d.yh + d.spread + 8) continue;
          // swirl the space so the plume curls
          const wx = (fbm(x * 0.07 + d.seed, sy * 0.06 - d.a * 0.12, 2, 3) - 0.5) * (6 + d.a * 1.8);
          const wy = (fbm(x * 0.07 + 40, sy * 0.06 + d.seed - d.a * 0.1, 2, 9) - 0.5) * (4 + d.a * 1.2);
          const px = x + wx - d.x0 - d.drift * d.a, py = sy + wy;
          // two rolled lobes of the vortex ring
          const ly = py - d.yh, lw = d.spread * 0.85;
          const lr = d.spread * 0.55;
          const l1 = Math.exp(-((px - lw) ** 2 + ly * ly) / (lr * lr));
          const l2 = Math.exp(-((px + lw) ** 2 + ly * ly) / (lr * lr));
          const cap = Math.exp(-(px * px) / (lr * lr * 1.6) - ((ly + lr * 0.5) ** 2) / (lr * lr * 0.5)) * 0.8;
          // the thin stem left behind the falling drop
          const stem = py < d.yh && py > 0 ? Math.exp(-(px * px) / (1.2 + d.a * 0.5)) * 0.65 * clamp(py / d.yh + 0.25) : 0;
          const v = (l1 + l2 + cap + stem) * d.fade * (1.25 - d.a / LIFE * 0.6);
          tot += v;
          if (v > best) { best = v; bi = d.ink; }
        }
        if (y === 0) { g.set(x, y, (x + Math.floor(t * 3)) % 4 ? "≈" : "~", K("surf", (x + Math.floor(t * 3)) % 4 ? 1 : 0)); continue; }
        if (tot < 0.07) {
          const wv = Math.min(3, Math.floor(y / rows * 4));
          g.set(x, y, "█", K("water", wv));
          continue;
        }
        const lv = clamp(tot * 0.7);
        g.set(x, y, lv < 0.25 ? "▓" : "█", K("i" + bi, Math.min(7, Math.floor(lv * 8))));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"kaleidoscope":()=>{
/* kaleidoscope: an eightfold mirrored pattern, shifting colour as it turns. */
const { Grid, palette, hsl, KEYS, fbm, TAU }=lib_kit;

const N = 40;
const HUE = Array.from({ length: N }, (_, i) => hsl((i / N) * 360, 90, 58 + 10 * Math.sin((i / N) * TAU * 3)));

const meta = {
  slug: "kaleidoscope",
  name: "Kaleidoscope",
  category: "demoscene",
  note: "An eightfold mirrored pattern that turns and shifts colour like a kaleidoscope.",
  tags: ["kaleidoscope", "pattern", "psychedelic", "symmetry", "wallpaper", "hero"],
  cols: 80, rows: 32, fps: 24,
  palette: palette([...HUE, "#0a0612"]),
};

const CH = " ·░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SEG = 8, W = TAU / SEG;
  return (t) => {
    g.clear();
    const cx = cols / 2, cy = rows / 2;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = (x - cx) / 2, dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy);
      let a = Math.atan2(dy, dx) + t * 0.15;
      a = ((a % W) + W) % W;
      if (a > W / 2) a = W - a;
      const u = Math.cos(a) * r * 0.12, v = Math.sin(a) * r * 0.12;
      const n = fbm(u + Math.sin(t * 0.3) * 2, v - t * 0.25, 3);
      const s = Math.sin(r * 0.4 - t * 1.5 + n * 6);
      const val = 0.5 + 0.5 * Math.sin(n * 14 + s);
      const hue = Math.floor((n * 2.2 + r * 0.02 + t * 0.06) * N);
      const k = ((hue % N) + N) % N;
      const c = Math.min(CH.length - 1, 2 + Math.floor(val * (CH.length - 2)));
      g.set(x, y, CH[c], val < 0.06 ? KEYS[N] : KEYS[k]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lava-cracks":()=>{
/* lava-cracks: plates of cooled black crust drift on a lava river, molten light glowing through the moving cracks. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("melt", gradient(["#3a0602", "#7a1004", "#c02606", "#f05410", "#ff8a20", "#ffc040", "#fff0a0"], 12));
add("crust", gradient(["#060404", "#100a0a", "#1c1412", "#2a1e1a", "#3a2a24", "#4e3a30"], 6));
add("ember", ["#2a0a06", "#4a1208", "#6a1c0a"]);

const meta = {
  slug: "lava-cracks",
  name: "Lava Crust Cracks",
  category: "demoscene",
  note: "Plates of cooled black crust drift down a lava river, molten orange light glowing up through the cracks as they pull apart.",
  tags: ["lava", "volcano", "fire", "glow", "wallpaper", "hero"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const NS = 44;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(404);
  const Wp = cols + 12, H = rows * 2;
  const s0x = new Float32Array(NS), s0y = new Float32Array(NS), sv = new Float32Array(NS), sp = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    s0x[i] = r() * Wp; s0y[i] = r() * H; sp[i] = r() * 6.28;
    sv[i] = 1.6 + 1.1 * Math.sin((s0y[i] / H) * Math.PI) + r() * 0.3;
  }
  const M = NS * 3, sx = new Float32Array(M), sy = new Float32Array(M), sid = new Int16Array(M);
  return (t) => {
    for (let i = 0; i < NS; i++) {
      const x = (((s0x[i] + sv[i] * t) % Wp) + Wp) % Wp - 6;
      const y = s0y[i] + Math.sin(t * 0.25 + sp[i]) * 2.5;
      for (let c = 0; c < 3; c++) { const j = i * 3 + c; sx[j] = x + (c - 1) * Wp; sy[j] = y; sid[j] = i; }
    }
    for (let y = 0; y < rows; y++) {
      const py = y * 2 + 1;
      for (let x = 0; x < cols; x++) {
        const px = x + 0.5;
        let d1 = 1e9, d2 = 1e9, b = 0;
        for (let j = 0; j < M; j++) {
          const dx = px - sx[j];
          if (dx > 26 || dx < -26) continue;
          const dy = py - sy[j];
          const d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; d1 = d; b = j; } else if (d < d2) d2 = d;
        }
        const e1 = Math.sqrt(d1), e2 = Math.sqrt(d2);
        const crack = (e2 - e1) * 0.5; // distance to the plate edge
        const id = sid[b];
        if (crack < 2.2) {
          const lv = clamp(1 - crack / 2.2);
          const v = Math.pow(lv, 1.6);
          const ch = v > 0.7 ? "█" : v > 0.45 ? "▓" : v > 0.22 ? "▒" : "░";
          g.set(x, y, ch, K("melt", Math.min(11, Math.floor(v * 12))));
        } else {
          // crust texture rides with its plate
          const tx = px - sx[b], ty = py - sy[b];
          const n = fbm(tx * 0.22 + id * 13.1, ty * 0.22 + id * 7.7, 3, 11);
          const edge = clamp(1 - (crack - 2.2) / 3);
          if (edge > 0.45 && n < 0.55) { g.set(x, y, n < 0.4 ? "▒" : "░", K("ember", Math.min(2, Math.floor(edge * 3)))); continue; }
          const lvl = Math.min(5, Math.floor(n * 6 + (1 - e1 / 14) * 1.2));
          const ch = n > 0.62 ? "▓" : n > 0.48 ? "▒" : n > 0.36 ? "░" : "·";
          g.set(x, y, ch, K("crust", Math.max(0, lvl)));
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"liquid-chrome":()=>{
/* liquid-chrome: mercury blobs merging and splitting, shaded with a reflected studio sky like polished chrome. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#2a3442", "#5a6e86", "#9ab4cc", "#d8e8f4", "#ffffff"], 10));
add("ground", gradient(["#0c0a0a", "#2a221e", "#54463a", "#8a7460"], 6));
add("rim", ["#05070a", "#141a22"]);
add("bg", gradient(["#0a0912", "#15122a", "#221c3e", "#322a52"], 4));
add("glint", ["#fff8e0"]);

const meta = {
  slug: "liquid-chrome",
  name: "Liquid Chrome",
  category: "demoscene",
  note: "Mercury blobs drift, merge and split apart, shaded like polished chrome reflecting a bright sky and dark ground.",
  tags: ["metaballs", "chrome", "liquid", "metal", "hero", "wallpaper"],
  cols: 88, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";
const BLOBS = [
  [0.21, 0.13, 0, 0.7, 0.62, 9.5], [0.17, 0.23, 1.3, 0.75, 0.55, 8], [0.13, 0.19, 2.6, 0.8, 0.7, 7],
  [0.27, 0.11, 3.9, 0.55, 0.6, 6.5], [0.11, 0.29, 5.1, 0.6, 0.5, 7.5], [0.23, 0.17, 0.7, 0.4, 0.75, 5.5],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const n = BLOBS.length, bx = new Float32Array(n), by = new Float32Array(n), r2 = new Float32Array(n);
  const L = [-0.45, 0.6, 0.66];
  return (t) => {
    const W = cols, H = rows * 2;
    for (let i = 0; i < n; i++) {
      const [fx, fy, ph, ax, ay, r] = BLOBS[i];
      // speeds are multiples of a base so the motion repeats every 20 s
      const w = TAU / 20;
      bx[i] = W / 2 + Math.sin(t * w * Math.round(fx * 12) + ph) * W * 0.36 * ax;
      by[i] = H / 2 + Math.cos(t * w * Math.round(fy * 12) + ph * 1.7) * H * 0.34 * ay;
      r2[i] = r * r;
    }
    for (let y = 0; y < rows; y++) {
      const sy = y * 2 + 1;
      for (let x = 0; x < cols; x++) {
        const sx = x + 0.5;
        let f = 0, gx = 0, gy = 0;
        for (let i = 0; i < n; i++) {
          const dx = sx - bx[i], dy = sy - by[i];
          const d2 = dx * dx + dy * dy + 0.5;
          const v = r2[i] / d2;
          f += v; gx += v * dx / d2; gy += v * dy / d2;
        }
        if (f < 1) {
          // dark studio backdrop with a soft contact shadow around the mercury
          const sh = clamp((f - 0.45) / 0.55);
          const lv = 0.35 + 0.5 * (1 - y / rows) * 0.6;
          const k = Math.max(0, Math.min(3, Math.floor((lv - sh * 0.5) * 4)));
          g.set(x, y, sh > 0.6 ? "·" : (x + y) & 1 ? "▒" : "░", K("bg", k));
          continue;
        }
        // surface normal from the field gradient; flatter on the top of big pools
        const h = Math.min(1, (f - 1) * 1.4);
        let nx = gx, ny = gy, nz = 0.05 + h * 0.3;
        const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        // reflect the view ray (0,0,-1) and read the environment
        const ry = -ny * 2 * nz, rx = -nx * 2 * nz, rz = 1 - 2 * nz * nz;
        const up = ry * 0.95 + rx * 0.12 + rz * 0.0 + 0.02;
        let ch, co;
        if (f < 1.08) { ch = "▓"; co = K("rim", 1); }
        else if (up > 0.06) {
          const v = clamp(up * 1.25);
          co = K("sky", Math.min(9, Math.floor(v * 10))); ch = SH[Math.min(3, 1 + Math.floor(v * 3))];
        } else if (up > -0.1) {
          ch = "█"; co = K("rim", 0);
        } else {
          const v = clamp(-up * 1.4);
          co = K("ground", Math.min(5, Math.floor(v * 6))); ch = SH[Math.min(3, 1 + Math.floor(v * 3))];
        }
        const spec = nx * L[0] - ny * L[1] + nz * L[2];
        if (spec > 0.93) { ch = "█"; co = K("glint", 0); }
        g.set(x, y, ch, co);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"matrix-rain":()=>{
/* matrix-rain: columns of green glyphs falling like digital rain. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const GREEN = gradient(["#021a08", "#04390f", "#0a6b1d", "#13a82c", "#2fe05a", "#9dffb0"], 14);

const meta = {
  slug: "matrix-rain",
  name: "Digital Rain",
  category: "demoscene",
  note: "Columns of green glyphs falling at different speeds, each led by a bright white head.",
  tags: ["code", "rain", "hacker", "terminal", "hero", "wallpaper"],
  cols: 84, rows: 30, fps: 24,
  palette: palette([...GREEN, "#f2fff4"]),
};

const GLYPHS = "01ZXCVBNMASDFGHJKLQWERTYUIOP<>=+*:;|/\\[]{}#$%&7395";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(42);
  const drops = [];
  for (let x = 0; x < cols; x++) for (let k = 0; k < 2; k++) {
    drops.push({ x, speed: 6 + r() * 14, len: 10 + Math.floor(r() * 20), off: r() * 200, gap: Math.floor(r() * 24) });
  }
  const glyph = (x, y, s) => {
    let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return GLYPHS[((h ^ (h >>> 16)) >>> 0) % GLYPHS.length];
  };
  return (t) => {
    g.clear();
    // dim background code everywhere, changing slowly
    const slow = Math.floor(t * 2);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, glyph(x, y, slow + ((x * 7) % 5)), KEYS[(x * 3 + y) % 4 === 0 ? 2 : 1]);
    for (const d of drops) {
      const span = rows + d.len + d.gap;
      const head = ((t * d.speed + d.off) % span);
      const hy = Math.floor(head);
      for (let i = 0; i < d.len; i++) {
        const y = hy - i;
        if (y < 0 || y >= rows) continue;
        const f = 1 - i / d.len;
        const s = Math.floor(t * (i === 0 ? 14 : 3)) + i;
        if (i === 0) g.set(d.x, y, glyph(d.x, y, s), "e");
        else g.set(d.x, y, glyph(d.x, y, s), KEYS[Math.max(2, Math.min(13, Math.floor(f * 13)))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"metaballs":()=>{
/* metaballs: glowing blobs drifting, merging and splitting like liquid. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const BG = gradient(["#05030f", "#140a33", "#2a1060"], 6);                          // 0-5
const BLOB = gradient(["#5a1aa8", "#c2249c", "#ff4f6a", "#ff9a3d", "#ffe27a", "#fffbe6"], 18); // 6-n

const meta = {
  slug: "metaballs",
  name: "Metaballs",
  category: "demoscene",
  note: "Glowing blobs drifting across the screen, merging and splitting like hot liquid.",
  tags: ["blobs", "liquid", "demoscene", "lava", "hero", "wallpaper"],
  cols: 88, rows: 30, fps: 30,
  palette: palette([...BG, ...BLOB]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const balls = [
    [0.31, 0.47, 0, 1.1, 7.5], [0.23, 0.37, 1.7, 0.4, 6.2], [0.41, 0.29, 3.1, 2.2, 8.5],
    [0.17, 0.53, 4.4, 5.0, 5.4], [0.37, 0.19, 2.2, 3.7, 6.8], [0.27, 0.43, 5.5, 0.9, 4.6],
  ];
  const bx = new Float32Array(balls.length), by = new Float32Array(balls.length), br = new Float32Array(balls.length);
  return (t) => {
    g.clear();
    balls.forEach(([fx, fy, px, py, r], i) => {
      bx[i] = cols / 2 + Math.sin(t * fx * 2 + px) * cols * 0.36;
      by[i] = rows + Math.sin(t * fy * 2 + py + i * 1.3) * rows * 0.8;   // y in half-cell units
      br[i] = r * (1 + 0.15 * Math.sin(t * 1.3 + i));
    });
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let f = 0;
      const yy = y * 2;
      for (let i = 0; i < 6; i++) {
        const dx = x - bx[i], dy = yy - by[i];
        f += (br[i] * br[i]) / (dx * dx + dy * dy + 0.5);
      }
      if (f >= 1) {
        const v = Math.min(1, (f - 1) / 2.6);
        const k = Math.min(17, Math.floor(v * 18));
        const edge = f < 1.18;
        g.set(x, y, edge ? "▓" : "█", KEYS[6 + k]);
      } else {
        const v = f;
        const band = Math.floor(f * 8) % 2 === 0;
        g.set(x, y, v > 0.6 ? "▒" : v > 0.12 ? "░" : band ? "·" : ":", v > 0.6 ? KEYS[6] : KEYS[Math.min(5, 1 + Math.floor(v * 6))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pixel-fire":()=>{
/* pixel-fire: the classic rising fire effect, flames climbing from a white hot base. */
const { Grid, palette, gradient, KEYS, fbm }=lib_kit;

const FIRE = gradient(["#120202", "#3a0702", "#6e0d02", "#a01402", "#d22a06", "#f0500c", "#f87816", "#fca024", "#fdc63e", "#ffe680", "#fff8d8"], 24);
const SMOKE = gradient(["#0c0a0a", "#231c1c"], 3);

const meta = {
  slug: "pixel-fire",
  name: "Pixel Fire",
  category: "demoscene",
  note: "The classic demoscene fire, heat rising from a white hot base and breaking into flickering tongues.",
  tags: ["fire", "demoscene", "retro", "hero", "wallpaper"],
  cols: 80, rows: 30, fps: 30,
  palette: palette([...FIRE, ...SMOKE]),
};

const MAX = 36;
const DECAY = [0, 1, 1, 1, 2, 2, 1, 0];
const CH = " .:;=░▒▓██";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const buf = new Uint8Array(cols * rows);
  const hash = (x, y, s) => {
    let h = (x * 73856093) ^ (y * 19349663) ^ (s * 83492791);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  return (t) => {
    g.clear();
    const step = Math.floor(t * 30);
    // the fire state is a pure function of the last `rows + 4` steps, so replay that window
    buf.fill(0);
    const w0 = step - rows - 4;
    for (let s = w0; s <= step; s++) {
      const base = (rows - 1) * cols;
      for (let x = 0; x < cols; x++) {
        const n = fbm(x * 0.09, s * 0.02, 2);
        buf[base + x] = n > 0.32 ? MAX : MAX - 8;
      }
      for (let y = 0; y < rows - 1; y++) {
        for (let x = 0; x < cols; x++) {
          const src = buf[(y + 1) * cols + x];
          const h = hash(x, y, s);
          const r = h & 3;
          const decay = DECAY[(h >>> 2) & 7];
          let dx = x - r + 1;
          if (dx < 0) dx += cols; else if (dx >= cols) dx -= cols;
          const v = src - decay;
          buf[y * cols + dx] = v > 0 ? v : 0;
        }
      }
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = buf[y * cols + x] / MAX;
      if (v < 0.04) {
        const sm = fbm(x * 0.08, y * 0.18 + t * 0.7, 3);
        g.set(x, y, sm > 0.5 ? "░" : sm > 0.38 ? ":" : ".", KEYS[24 + (sm > 0.55 ? 2 : sm > 0.45 ? 1 : 0)]);
      } else {
        g.set(x, y, CH[Math.min(CH.length - 1, Math.floor(v * CH.length))], KEYS[Math.min(23, Math.floor(Math.pow(v, 1.35) * 24))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"plasma":()=>{
/* plasma: a colourful sine plasma, rainbow bands rolling and folding into each other. */
const { Grid, palette, hsl, KEYS }=lib_kit;

const N = 36;
const HUES = Array.from({ length: N }, (_, i) => hsl((i / N) * 360, 90, 58));

const meta = {
  slug: "plasma",
  name: "Sine Plasma",
  category: "demoscene",
  note: "A classic sine plasma, rainbow bands rolling and folding into each other.",
  tags: ["plasma", "demoscene", "retro", "wallpaper", "hero"],
  cols: 88, rows: 30, fps: 30,
  palette: palette(HUES),
};

const CH = "░▒▓█▓▒";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  return (t) => {
    g.clear();
    const cx1 = Math.sin(t * 0.31) * 30, cy1 = Math.cos(t * 0.23) * 20;
    for (let y = 0; y < rows; y++) {
      const py = y * 2;
      for (let x = 0; x < cols; x++) {
        let v = Math.sin(x * 0.11 + t * 0.9);
        v += Math.sin((py * 0.09 + t * 0.6));
        v += Math.sin((x * 0.07 + py * 0.06 + t * 0.7));
        const dx = x - cols / 2 + cx1, dy = py - rows + cy1;
        v += Math.sin(Math.sqrt(dx * dx + dy * dy) * 0.12 - t * 1.3);
        const u = (v + 4) / 8;
        const hi = Math.floor((u * 2 + t * 0.08) * N) % N;
        const b = Math.floor(((Math.sin(v * Math.PI) + 1) / 2) * CH.length * 0.999);
        g.set(x, y, CH[b], KEYS[(hi + N) % N]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rainbow-warp-road":()=>{
/* rainbow-warp-road: a rainbow striped highway curves away through deep space at warp speed, stars streaking past. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const HUE = ["#ff3a4a", "#ff8a2a", "#ffd83a", "#4ae86a", "#2ac0ff", "#4a6aff", "#b04aff"];
const DARK = HUE.map((h) => gradient(["#000000", h], 5)[2]);
const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("hi", HUE); add("lo", DARK);
add("neb", gradient(["#03020a", "#0a0620", "#160a36", "#24104a", "#3a1660", "#5a2070"], 6));
add("star", ["#6a6a9a", "#c8c8ff", "#ffffff"]);
add("rail", ["#c8d8ff", "#ffffff"]);
add("under", ["#0a0418", "#1a0a30"]);

const meta = {
  slug: "rainbow-warp-road",
  name: "Rainbow Warp Road",
  category: "demoscene",
  note: "A rainbow striped highway snakes away through deep space at warp speed, its colour bands rushing underfoot as stars streak past.",
  tags: ["rainbow", "road", "space", "racing", "retro", "hero"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const NS = 140;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hz = 10, F = 13, W = 3.2;
  const r = rng(9);
  const sa = new Float32Array(NS), sz = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { sa[i] = r() * TAU; sz[i] = r(); }
  const neb = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) neb[x + y * cols] = fbm(x * 0.045, y * 0.1, 4, 3);
  return (t) => {
    const D = t * 6;
    const curv = Math.sin(t * 0.35) * 0.9 + Math.sin(t * 0.13) * 0.5;
    const vy = hz - 1 - Math.sin(t * 0.27) * 0.8;
    const vx = cols / 2 + curv * 10;
    // nebula backdrop drifting slowly sideways
    const shift = Math.floor(t * 2);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = neb[((x + shift) % cols) + y * cols];
      const v = clamp((n - 0.35) * 2.2);
      g.set(x, y, v > 0.6 ? "▒" : v > 0.3 ? "░" : (x * 7 + y * 5) % 6 ? "·" : " ", K("neb", Math.min(5, Math.floor(v * 6))));
    }
    // streaking stars flying out of the vanishing point
    for (let i = 0; i < NS; i++) {
      const z = 1 - ((sz[i] + t * 0.35) % 1);
      const rr = 0.04 / (z + 0.02);
      const ca = Math.cos(sa[i]), s = Math.sin(sa[i]);
      const x1 = vx + ca * rr * cols, y1 = vy + s * rr * cols * 0.5;
      const rr2 = rr * 0.82;
      const x2 = vx + ca * rr2 * cols, y2 = vy + s * rr2 * cols * 0.5;
      const lv = z < 0.3 ? 2 : z < 0.65 ? 1 : 0;
      g.line(x2, y2, x1, y1, lv === 2 ? "─" : "·", K("star", lv));
      g.set(x1, y1, lv ? "•" : "·", K("star", lv));
    }
    // the road, one depth per row
    for (let y = hz; y < rows; y++) {
      const dy = y - hz + 0.4;
      const z = F / dy;
      const fr = clamp(1 - (dy - 0.4) / (rows - hz)); const xc = cols / 2 + curv * 10 * fr * fr;
      const w = (W * 6.2) / z;
      const band = Math.floor(z * 1.6 + D) & 1;
      for (let x = 0; x < cols; x++) {
        const u = (x + 0.5 - xc) / w;
        if (Math.abs(u) > 1.08) continue;
        if (Math.abs(u) > 0.97) { g.set(x, y, "█", K("rail", band)); continue; }
        const hi = Math.min(6, Math.floor(((u + 0.97) / 1.94) * 7));
        const dash = (Math.floor(z * 1.6 + D) % 4 === 0) && Math.abs(((u + 0.97) / 1.94) * 7 - hi - 0.5) < 0.12;
        g.set(x, y, dash ? "▒" : band ? "█" : "▓", K(band ? "hi" : "lo", hi));
      }
      // shadow under the floating road
      if (y + 1 < rows) for (let x = Math.floor(xc - w * 0.9); x < xc + w * 0.9; x++) if (g.get(x, y + 1) !== "█" && g.get(x, y + 1) !== "▓") g.set(x, y + 1, "░", K("under", 1));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rotozoomer":()=>{
/* rotozoomer: a classic rotating, zooming XOR texture filling the screen. */
const { Grid, palette, hsl, KEYS }=lib_kit;

const N = 32;
const COLS = [...Array.from({ length: 16 }, (_, i) => hsl(330 + i * 3, 85, 25 + i * 3.6)), ...Array.from({ length: 16 }, (_, i) => hsl(195 + i * 3, 80, 18 + i * 3.6))];

const meta = {
  slug: "rotozoomer",
  name: "Rotozoomer",
  category: "demoscene",
  note: "The demoscene rotozoomer, a checkered XOR texture spinning and zooming in and out.",
  tags: ["demoscene", "retro", "pattern", "wallpaper", "hero"],
  cols: 84, rows: 30, fps: 30,
  palette: palette(COLS),
};

const CH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  return (t) => {
    g.clear();
    const a = t * 0.45;
    const zoom = 0.3 + 0.18 * Math.sin(t * 0.6);
    const ca = Math.cos(a) * zoom, sa = Math.sin(a) * zoom;
    const ox = Math.sin(t * 0.3) * 16, oy = t * 2.5;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const px = x - cols / 2, py = (y - rows / 2) * 2;
      const u = px * ca - py * sa + ox, v = px * sa + py * ca + oy;
      const iu = Math.floor(u), iv = Math.floor(v);
      const check = ((iu >> 3) + (iv >> 3)) & 1;
      const sh = ((iu ^ iv) & 7) + ((((iu & 7) === 0) || ((iv & 7) === 0)) ? 8 : 4);
      const k = Math.min(15, sh);
      g.set(x, y, CH[Math.min(3, k >> 2)], KEYS[(check ? 0 : 16) + k]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"smoke-rings":()=>{
/* smoke-rings: a chimney puffs out smoke rings that rise, widen, wobble and thin away into the dusk. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#0e0c1a", "#18162a", "#24203a", "#34284a", "#4a3456", "#6a4258"], 8));
add("haze", gradient(["#2a2a3e", "#3a3a52", "#4e4e66"], 3));
add("smoke", gradient(["#2e3044", "#4a4c62", "#6c6e84", "#9496a8", "#bcbecc", "#e4e4ec", "#ffffff"], 12));
add("brick", ["#1a0c0a", "#3a1a14", "#5a2a1e", "#7a3a26"]);
add("roof", ["#08080e", "#12121c"]);

const meta = {
  slug: "smoke-rings",
  name: "Rising Smoke Rings",
  category: "demoscene",
  note: "A brick chimney puffs out smoke rings that rise, widen, wobble and slowly thin away into a dusky sky.",
  tags: ["smoke", "rings", "vortex", "calm", "wallpaper", "hero"],
  cols: 84, rows: 36, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const P = 4.4, LIFE = 13.2, NR = 3;
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const dens = new Float32Array(N), lit = new Float32Array(N), zb = new Float32Array(N);
  const cx = cols / 2, top = rows - 6;
  const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
  const L = [0.4, -0.75, 0.5];
  return (t) => {
    dens.fill(0); lit.fill(0); zb.fill(-1e9);
    for (let k = 0; k < NR; k++) {
      const off = k * P;
      const n = Math.floor((t + off) / LIFE);
      const a = t + off - n * LIFE;
      const tau = 5.5;
      const ry = top - 2 - a * 2.05 - 3 * (1 - Math.exp(-a / tau));
      const rxc = cx + Math.sin(a * 0.4 + n * 2.1 + k) * a * 0.3;
      const Rm = 3 + a * 1.1, rm = 1.1 + a * 0.12;
      const fade = clamp(a / 0.5) * clamp(1 - a / LIFE) ** 0.8;
      const nu = Math.ceil(Rm * 13), nv = 9;
      const wob = 0.06 + a * 0.012;
      for (let i = 0; i < nu; i++) {
        const u = (i / nu) * TAU;
        const rr = Rm * (1 + wob * Math.sin(u * 3 + a * 1.3 + k) * 0.6 + wob * 0.4 * Math.sin(u * 5 - a));
        const cu = Math.cos(u), su = Math.sin(u);
        for (let j = 0; j < nv; j++) {
          const v = (j / nv) * TAU;
          const cv = Math.cos(v), sv = Math.sin(v);
          const px = (rr + rm * cv) * cu, py = rm * sv, pz = (rr + rm * cv) * su;
          const nx = cv * cu, ny = sv, nz = cv * su;
          // tilt the ring so we look at it from slightly below
          const y2 = py * ct - pz * st, z2 = py * st + pz * ct;
          const ny2 = ny * ct - nz * st, nz2 = ny * st + nz * ct;
          const sx = Math.floor(rxc + px), sy = Math.floor(ry + y2 * 0.5);
          if (sx < 0 || sy < 0 || sx >= cols || sy >= rows) continue;
          const id = sx + sy * cols;
          dens[id] += fade * 0.35;
          if (z2 > zb[id]) { zb[id] = z2; lit[id] = clamp(0.35 + 0.65 * (nx * L[0] + ny2 * L[1] + nz2 * L[2])) * fade; }
        }
      }
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      // chimney and roof line
      const ridge = rows - 2 + Math.floor(Math.abs(x - cx) / 14);
      if (y >= ridge) { g.set(x, y, y === ridge ? "▄" : "█", K("roof", y === ridge ? 1 : 0)); continue; }
      if (Math.abs(x + 0.5 - cx) < 5 && y >= top) {
        const cap = y === top;
        const mortar = !cap && ((y - top) % 2 === 0 || (x + (y & 1) * 2) % 4 === 0);
        g.set(x, y, cap ? "▀" : mortar ? "▒" : "█", K("brick", cap ? 3 : mortar ? 0 : 1 + ((x + y) % 3 === 0 ? 1 : 0)));
        continue;
      }
      const d = dens[i];
      if (d > 0.08) {
        const v = clamp(lit[i] * 0.75 + Math.min(d, 1) * 0.35);
        g.set(x, y, SH[Math.min(3, Math.floor(clamp(d * 1.1) * 4))], K("smoke", Math.min(11, Math.floor(v * 12))));
        continue;
      }
      // dusk sky with faint rising haze
      const hz = fbm(x * 0.06, y * 0.1 + t * 0.25, 3, 5);
      const sk = y / rows;
      if (hz > 0.6 && y < top) g.set(x, y, "▒", K("haze", Math.min(2, Math.floor((hz - 0.6) * 12))));
      else g.set(x, y, (x * 3 + y) % 5 === 0 ? "·" : "░", K("sky", Math.min(7, Math.floor(sk * 8))));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sparks":()=>{
/* sparks: an angle grinder cutting a steel bar on a workbench, a fan of sparks arcing and bouncing off the floor. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const WALL = grp(gradient(["#1a100a", "#3a2416", "#6a4026", "#a06636", "#d89a52", "#f4c47a"], 12));
const SPARK = grp(["#8a1e06", "#c8400c", "#f07a1a", "#ffae2e", "#ffdc6a", "#fff6d0"]);
const STEEL = grp(gradient(["#22282e", "#4a535e", "#7d8894", "#b8c2cc", "#eef2f6"], 8));
const BODY = grp(["#0e3a40", "#17666e", "#26969c", "#5ccad0"]);
const GRIP = grp(["#121214", "#2c2c32", "#4a4a52"]);
const WOOD = grp(gradient(["#2a160a", "#5a3418", "#8c5a2c", "#c08a4c"], 6));
const FLOOR = grp(gradient(["#161210", "#2e2620", "#544334", "#8a6a4c"], 6));
const LAMP = grp(["#ffe6a0", "#fffbe8"]);
const DISC = grp(["#3a3632", "#6a625a", "#9a9086"]);

const meta = {
  slug: "sparks",
  name: "Grinder Sparks",
  category: "demoscene",
  note: "An angle grinder bites into a steel bar on a workbench, throwing a bright fan of sparks that arc down and bounce across the floor.",
  tags: ["sparks", "workshop", "grinder", "particles", "fire", "hero"],
  cols: 96, rows: 36, fps: 30,
  palette: palette(P),
};

const H = (n, k) => {
  let h = (n * 374761393 + k * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const DX = 44, DY = 17, DR = 12;        // disc centre and radius (in columns)
const BAR = 23;                         // top surface of the steel bar
const FL = 32;                          // floor line
const BENCH = 26;                       // bench top
const CX = DX + 1, CY = BAR;            // where the disc meets the steel

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const RATE = 420, GRAV = 62, LIFE = 2.2;

  // spark position after age a, with up to two bounces on the floor
  const pos = (vx, vy, a, out) => {
    let x = CX, y = CY, t = a;
    for (let b = 0; b < 3; b++) {
      const disc = vy * vy + 2 * GRAV * (FL - y);
      const th = (-vy + Math.sqrt(Math.max(0, disc))) / GRAV;
      if (t < th || b === 2) {
        out[0] = x + vx * t; out[1] = Math.min(FL, y + vy * t + 0.5 * GRAV * t * t);
        out[2] = vx; out[3] = vy + GRAV * t; return b;
      }
      x += vx * th; y = FL; t -= th;
      vy = -(vy + GRAV * th) * 0.38; vx *= 0.6;
    }
    return 2;
  };
  const o = [0, 0, 0, 0];

  return (t) => {
    g.clear();
    const flick = 0.8 + 0.2 * Math.sin(t * 37) * Math.sin(t * 23 + 1);

    // workshop wall: planks, a pegboard, warm lamp light and the orange glow of the cut
    for (let y = 0; y < FL; y++) for (let x = 0; x < cols; x++) {
      const cone = y > 4 ? Math.exp(-Math.max(0, Math.abs(x - 78) * 0.5 - (y - 4) * 0.45) / 3) * Math.exp(-(y - 4) / 30) : 0;
      const lampD = Math.hypot((x - 78) * 0.5, y - 3);
      const cutD = Math.hypot((x - CX) * 0.5, y - CY);
      let v = 0.2 + cone * 0.28 + Math.exp(-lampD / 4) * 0.3 + Math.exp(-cutD / 8) * 0.45 * flick + (y / FL) * 0.08;
      const plank = x % 12 === 0;
      const peg = x > 56 && x < 92 && y > 9 && y < 22 && x % 3 === 0 && y % 2 === 0;
      v += (fbm(x * 0.4, y * 0.1, 2, 5) - 0.5) * 0.12;
      if (plank) g.set(x, y, "▌", WALL(v - 0.12));
      else if (peg) g.set(x, y, "·", WALL(v - 0.2));
      else g.set(x, y, v > 0.7 ? "█" : v > 0.38 ? "▓" : "▒", WALL(v));
    }
    // tools hanging on the pegboard: a wrench, a hammer, a saw
    const tl = WALL(0.08);
    for (let y = 11; y < 20; y++) g.set(62, y, "█", tl);
    g.text(61, 10, "▄█▄", tl); g.text(61, 20, "▀▄▀", tl);
    for (let y = 11; y < 21; y++) g.set(70, y, "▐", tl);
    g.text(67, 10, "▄████▄", tl);
    g.fill(77, 11, 9, 4, "█", tl); g.text(77, 15, "▀▀▀▀▀▀▀▀▀", tl); g.text(85, 11, "██", tl); g.text(86, 12, "█▌", tl);
    // shelf with jars above the bench
    g.hline(2, 30, 6, "▀", WOOD(0.9));
    for (let i = 0; i < 6; i++) g.text(4 + i * 4, 4, "▄▄", i % 2 ? STEEL(0.5) : WOOD(0.55)), g.text(4 + i * 4, 5, "██", i % 2 ? STEEL(0.4) : WOOD(0.5));
    // hanging lamp and its cone of light
    g.vline(78, 0, 1, "│", GRIP(1));
    g.text(74, 2, "▄█████▄", GRIP(1)); g.text(73, 3, "▀▀▀▀▀▀▀▀▀", GRIP(2)); g.text(75, 4, "▀███▀", LAMP(1));

    // floor, lit by the sparks landing on it
    for (let y = FL; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.abs(x - 66) / 26;
      const v = clamp(0.25 + (y - FL) * 0.06 + Math.exp(-d * d) * 0.5 * flick + (fbm(x * 0.2, y * 0.8, 2, 8) - 0.5) * 0.2);
      g.set(x, y, y === FL ? "▀" : v > 0.55 ? "▓" : "▒", FLOOR(y === FL ? v + 0.2 : v));
    }

    // workbench
    for (let x = 0; x < 40; x++) {
      g.set(x, BENCH, "▀", WOOD(0.95));
      g.set(x, BENCH + 1, "█", WOOD(0.65));
      g.set(x, BENCH + 2, "▀", WOOD(0.35));
    }
    for (const lx of [3, 34]) for (let y = BENCH + 3; y < FL; y++) g.text(lx, y, "██", WOOD(0.3));
    // vice holding the bar
    g.fill(28, BAR + 1, 6, 2, "█", GRIP(1)); g.text(27, BAR - 1, "▄▄▄▄▄▄▄▄", GRIP(2)); g.text(26, BENCH - 1, "▄██████▄", GRIP(1));
    g.text(30, BENCH + 1, "═╪═", STEEL(0.6));

    // the steel bar, from the vice out past the disc, with a glowing kerf
    for (let x = 6; x < 60; x++) for (let y = BAR; y <= BAR + 2; y++) {
      const v = y === BAR ? 0.92 : y === BAR + 1 ? 0.62 : 0.35;
      const heat = Math.exp(-Math.abs(x - CX) / 2.2);
      if (heat > 0.55) g.set(x, y, "█", SPARK(clamp(0.45 + heat * 0.6 - (y - BAR) * 0.15)));
      else if (heat > 0.25) g.set(x, y, "▓", SPARK(0.2 + heat * 0.4));
      else g.set(x, y, y === BAR ? "▀" : "█", STEEL(v));
    }
    g.set(60, BAR, "▌", STEEL(0.8)); g.set(60, BAR + 1, "▌", STEEL(0.5)); g.set(60, BAR + 2, "▌", STEEL(0.3));
    for (let x = 6; x < 26; x++) g.set(x, BENCH - 1, "▄", STEEL(0.25));

    // gear head, motor body with vents, rear grip, side handle and cord
    g.fill(DX - 6, DY - 7, 11, 5, "█", STEEL(0.5));
    g.text(DX - 6, DY - 7, "▄▄▄▄▄▄▄▄▄▄▄", STEEL(0.85));
    for (let y = DY - 6; y <= DY - 3; y++) g.set(DX + 4, y, "▐", STEEL(0.3));
    for (let y = DY - 9; y <= DY - 1; y++) for (let x = DX - 34; x < DX - 6; x++) {
      const top = y === DY - 9, bot = y === DY - 1;
      const vent = x > DX - 15 && x < DX - 8 && (x % 2 === 0) && y > DY - 8 && y < DY - 2;
      const stripe = y === DY - 5;
      const shade = top ? 3 : bot ? 0 : y < DY - 6 ? 2 : 1;
      if (vent) g.set(x, y, "║", GRIP(0));
      else if (stripe) g.set(x, y, "█", SPARK(0.55));
      else g.set(x, y, top ? "▄" : bot ? "▀" : "█", BODY(shade / 3));
    }
    for (let y = DY - 8; y <= DY - 2; y++) for (let x = DX - 46; x < DX - 34; x++) {
      const r = (x - (DX - 46)) / 12;
      if (y === DY - 8 || y === DY - 2) { if (r > 0.25) g.set(x, y, y === DY - 8 ? "▄" : "▀", GRIP(1)); }
      else g.set(x, y, (x + y) % 3 === 0 ? "▓" : "█", GRIP(y < DY - 5 ? 2 : 1));
    }
    for (let y = DY - 15; y <= DY - 8; y++) g.text(DX - 2, y, "██", GRIP(y < DY - 13 ? 2 : 1));
    g.text(DX - 3, DY - 16, "▄██▄", GRIP(2));
    for (let x = 0; x < DX - 46; x++) g.set(x, DY - 5 + Math.round(Math.sin(x * 0.35) * 0.6 + (DX - 46 - x) * 0.12), "─", GRIP(0));

    // the spinning disc with streaks that rotate, under a half guard
    const spin = t * 9;
    for (let y = DY - Math.ceil(DR / 2); y <= DY + Math.ceil(DR / 2); y++) for (let x = DX - DR; x <= DX + DR; x++) {
      const ex = (x - DX) / DR, ey = (y - DY) / (DR / 2);
      const d = Math.hypot(ex, ey);
      if (d > 1.02) continue;
      const ang = Math.atan2(ey, ex);
      const guard = ang < -0.9 && ang > -Math.PI + 0.2 && d > 0.62;   // a guard over the rear rim
      if (guard) { g.set(x, y, d > 0.9 ? "▀" : "█", d > 0.9 ? STEEL(1) : STEEL(0.62)); continue; }
      if (d < 0.2) { g.set(x, y, "█", STEEL(1)); continue; }
      if (d < 0.32) { g.set(x, y, "█", STEEL(0.6)); continue; }
      const streak = Math.sin(ang * 4 - spin) > 0.55;
      if (d > 0.86) g.set(x, y, "█", y >= DY + 3 ? SPARK(0.6 + 0.3 * flick) : STEEL(0.85));
      else g.set(x, y, streak ? "▓" : "█", streak ? DISC(2) : DISC(0));
    }
    // sparks: tangential spray from the contact point, falling with gravity and bouncing
    const i1 = Math.floor(t * RATE), i0 = Math.floor((t - LIFE) * RATE);
    for (let i = i0; i <= i1; i++) {
      const a = t - i / RATE;
      if (a < 0) continue;
      const r1 = H(i, 1), r2 = H(i, 2), r3 = H(i, 3);
      const life = LIFE * (0.35 + 0.65 * r3);
      if (a > life) continue;
      const ang = -0.95 + r1 * 1.25;                      // a fan from up and right to down and right
      const sp = 30 + r2 * 50;
      const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp * 0.75;
      const heat = (1 - (a / life) ** 2) * (0.55 + 0.5 * H(i, 4));
      const bounced = pos(vx, vy, a, o);
      const x = o[0], y = o[1];
      if (x >= cols + 2) continue;
      // streak behind the head along the motion direction
      const len = Math.min(5, 1 + Math.hypot(o[2], o[3] * 2) * 0.05);
      const nx = o[2], ny = o[3];
      const m = Math.hypot(nx, ny) || 1;
      const ch = Math.abs(ny / m) < 0.35 ? "─" : (ny > 0) === (nx > 0) ? "\\" : "/";
      for (let k = Math.ceil(len); k >= 0; k--) {
        const sx = x - (nx / m) * k * 1.2, sy = y - (ny / m) * k * 0.6;
        const c = clamp(heat * 1.1 - k * 0.14 - bounced * 0.1);
        if (c < 0.12) break;
        g.set(sx, sy, k === 0 ? (c > 0.5 ? "●" : "•") : ch, SPARK(0.2 + c * (k === 0 ? 0.68 : 0.55)));
      }
    }
    // white-hot core at the cut
    g.set(CX, CY - 1, "█", SPARK(1)); g.set(CX + 1, CY - 1, "█", SPARK(1)); g.set(CX + 2, CY - 1, "▓", SPARK(0.85));
    g.set(CX - 1, CY - 1, "▓", SPARK(0.8));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"starburst":()=>{
/* starburst: coloured rays bursting from the centre, rings pulsing outward. */
const { Grid, palette, hsl, KEYS, TAU }=lib_kit;

const N = 30;
const A = Array.from({ length: N }, (_, i) => hsl((i / N) * 360, 92, 60));
const D = Array.from({ length: N }, (_, i) => hsl((i / N) * 360, 70, 26));

const meta = {
  slug: "starburst",
  name: "Starburst",
  category: "demoscene",
  note: "Rainbow rays bursting from a white hot centre while rings pulse outward through them.",
  tags: ["burst", "rays", "retro", "celebration", "hero", "wallpaper"],
  cols: 88, rows: 32, fps: 30,
  palette: palette([...A, ...D, "#ffffff", "#fff3c4"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const RAYS = 18;
  return (t) => {
    g.clear();
    const cx = cols / 2, cy = rows / 2;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x - cx, dy = (y - cy) * 2.1;
      const r = Math.sqrt(dx * dx + dy * dy);
      const a = Math.atan2(dy, dx) + t * 0.35 + Math.sin(r * 0.06 - t) * 0.15;
      const ray = Math.sin(a * RAYS);
      const ring = Math.sin(r * 0.35 - t * 5);
      const hue = Math.floor(((a / TAU) * 2 + r / 90 - t * 0.1) * N);
      const hk = ((hue % N) + N) % N;
      if (r < 3.5) { g.set(x, y, "█", r < 2 ? KEYS[60] : KEYS[61]); continue; }
      if (ray > 0) {
        const b = ray * (0.75 + 0.25 * ring);
        g.set(x, y, b > 0.7 ? "█" : b > 0.4 ? "▓" : b > 0.15 ? "▒" : "░", KEYS[hk]);
      } else {
        g.set(x, y, ring > 0.6 ? "▒" : ring > -0.2 ? "░" : "·", KEYS[N + hk]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"synthwave-grid":()=>{
/* synthwave-grid: a neon grid rushing toward a striped sunset sun on the horizon. */
const { Grid, palette, gradient, KEYS, rng, clamp }=lib_kit;

const SKY = gradient(["#0b0221", "#2b0752", "#6a0f7a", "#c2217a", "#ff6a4d"], 14);   // 0-d
const SUN = gradient(["#ff2f7e", "#ff7b3d", "#ffd23f", "#fff3a0"], 8);              // e-l
const GROUND = gradient(["#160430", "#2a0a4c", "#41106a"], 4);                      // m-p
const LINE = gradient(["#6a1fb0", "#b43cff", "#ff3fd0", "#ff8ae8"], 6);             // q-v
const HILL = gradient(["#12052a", "#2a0d55"], 2);                                   // w-x

const meta = {
  slug: "synthwave-grid",
  name: "Synthwave Grid",
  category: "demoscene",
  note: "A neon grid rushing toward a striped sunset sun, with purple hills on the horizon.",
  tags: ["synthwave", "retro", "neon", "80s", "hero", "wallpaper"],
  cols: 96, rows: 34, fps: 30,
  palette: palette([...SKY, ...SUN, ...GROUND, ...LINE, ...HILL, "#ffe9ff"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hor = Math.floor(rows * 0.5);
  const cx = cols / 2, sunY = hor - 1, sunR = 15;
  const r = rng(9);
  const stars = Array.from({ length: 40 }, () => [Math.floor(r() * cols), Math.floor(r() * (hor - 8)), r() * 6.28]);
  const hill = Array.from({ length: cols }, (_, x) => {
    const d = Math.abs(x - cx) / cx;
    return Math.max(0, 1.5 + 3.2 * d * (0.6 + 0.4 * Math.sin(x * 0.31) * Math.sin(x * 0.07 + 1)));
  });
  return (t) => {
    g.clear();
    for (let y = 0; y < hor; y++) for (let x = 0; x < cols; x++) {
      const v = y / hor;
      g.set(x, y, v > 0.7 ? "▒" : "░", KEYS[Math.min(13, Math.floor(v * 14))]);
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.8 + ph) > -0.2) g.set(sx, sy, Math.sin(t * 1.8 + ph) > 0.7 ? "+" : "·", "y");
    // sun with the classic horizontal slices
    for (let y = sunY - sunR; y <= sunY; y++) for (let x = 0; x < cols; x++) {
      const dx = (x - cx) / sunR, dy = (y - sunY) / (sunR * 0.5);
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const h = (sunY - y) / (sunR * 0.5);
      const gapH = (1 - h) * 0.9;
      const band = ((y + Math.floor(t * 3)) % 3);
      if (h < 0.75 && band === 0 && gapH > 0.2) continue;
      g.set(x, y, d > 0.85 ? "▓" : "█", KEYS[14 + Math.min(7, Math.floor(h * 8))]);
    }
    // hills silhouette
    for (let x = 0; x < cols; x++) {
      const hh = Math.round(hill[x]);
      for (let k = 0; k < hh; k++) g.set(x, hor - 1 - k, k === hh - 1 ? "▄" : "█", KEYS[k === hh - 1 ? 33 : 32]);
    }
    // the grid: ground, then rows that hold a horizontal line, then lines to the vanishing point
    const camZ = t * 1.6;
    const kAt = (y) => (8 / (y - hor + 0.5)) * 20 / cols;
    for (let y = hor; y < rows; y++) {
      const depth = clamp((y - hor) / (rows - hor));
      if (y - hor < 2) { for (let x = 0; x < cols; x++) g.set(x, y, y === hor ? "▀" : "─", KEYS[y === hor ? 31 : 29]); continue; }
      const z0 = 8 / (y - hor + 0.5), z1 = 8 / (y - hor + 1.5);
      const lineZ = Math.floor(2 * (z0 + camZ)) !== Math.floor(2 * (z1 + camZ));
      for (let x = 0; x < cols; x++) {
        if (lineZ) g.set(x, y, "─", KEYS[26 + Math.min(5, Math.floor(clamp(0.3 + depth * 0.9) * 6))]);
        else g.set(x, y, depth < 0.3 ? "▒" : "░", KEYS[22 + Math.min(3, Math.floor((1 - depth) * 3.5))]);
      }
    }
    // lines toward the vanishing point, drawn row by row, dropped where they crowd
    for (let X = -24; X <= 24; X++) {
      for (let y = hor + 2; y < rows; y++) {
        const sp = 1 / kAt(y + 0.5);
        if (sp < 3 && X !== 0) continue;
        const xa = cx + X / kAt(y), xb = cx + X / kAt(y + 1);
        const lo = Math.round(Math.min(xa, xb)), hi = Math.round(Math.max(xa, xb));
        if (hi < 0 || lo >= cols) continue;
        const m = xb - xa;
        const ch = Math.abs(m) < 0.7 ? "│" : m < 0 ? "╱" : "╲";
        const depth = clamp((y - hor) / (rows - hor));
        const x = Math.round((xa + xb) / 2);
        {
          const cur = g.get(x, y);
          g.set(x, y, cur === "─" ? "┼" : ch, KEYS[26 + Math.min(5, Math.floor(clamp(0.35 + depth * 0.8) * 6))]);
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tunnel":()=>{
/* tunnel: flying down an endless textured tunnel that sways as it goes. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

const A = gradient(["#05020c", "#2a0b4a", "#7a1fa2", "#d65bd8", "#ffd2f4"], 14);
const B = gradient(["#02060c", "#08304a", "#1782a2", "#4fd8e0", "#d8fff8"], 14);

const meta = {
  slug: "tunnel",
  name: "Texture Tunnel",
  category: "demoscene",
  note: "A flight down an endless checkered tunnel that bends and twists as it goes.",
  tags: ["tunnel", "demoscene", "retro", "hero", "wallpaper"],
  cols: 88, rows: 30, fps: 30,
  palette: palette([...A, ...B]),
};

const CH = " .:░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  return (t) => {
    g.clear();
    const cx = cols / 2 + Math.sin(t * 0.7) * cols * 0.12;
    const cy = rows / 2 + Math.cos(t * 0.5) * rows * 0.14;
    const scale = cols / 2;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = (x - cx) / scale, dy = ((y - cy) * 2) / scale;
      const r = Math.sqrt(dx * dx + dy * dy) + 1e-4;
      const ang = Math.atan2(dy, dx);
      const u = (ang / TAU) * 24 + t * 1.2;
      const v = 2.6 / r + t * 4;
      const iu = Math.floor(u), iv = Math.floor(v);
      const check = (iu + iv) & 1;
      const fu = u - iu, fv = v - iv;
      const edge = Math.min(fu, 1 - fu, fv, 1 - fv) < 0.08 ? 0.75 : 1;
      const light = Math.min(0.86, Math.pow(r, 0.9) * 1.15) * edge * (check ? 1 : 0.8) * (0.72 + 0.28 * Math.sin(fv * Math.PI));
      const k = Math.min(13, Math.floor(light * 14));
      const ch = CH[Math.min(CH.length - 1, Math.floor(light * CH.length))];
      g.set(x, y, r < 0.06 ? " " : ch, KEYS[(check ? 0 : 14) + k]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tv-static":()=>{
/* tv-static: an untuned television, snowy static with a slow rolling bar. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const GREY = gradient(["#0b0b0d", "#3a3a40", "#8a8a92", "#d8d8de", "#ffffff"], 12);

const meta = {
  slug: "tv-static",
  name: "TV Static",
  category: "demoscene",
  note: "An untuned television full of snowy static, a brighter bar rolling slowly down the screen.",
  tags: ["static", "noise", "retro", "glitch", "404", "wallpaper"],
  cols: 80, rows: 28, fps: 24,
  palette: palette([...GREY, "#5cff7a"]),
};

const CH = " .:░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hash = (x, y, s) => {
    let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = Math.imul(h ^ (h >>> 15), 2654435761);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  return (t) => {
    g.clear();
    const f = Math.floor(t * 24);
    const bar = ((t * 5) % (rows + 10)) - 5;
    for (let y = 0; y < rows; y++) {
      const db = Math.abs(y - bar);
      const lift = db < 3 ? 0.32 * (1 - db / 3) : (y > bar + 3 && y < bar + 6 ? -0.3 : 0);
      const tear = hash(0, y, f >> 2) > 0.93 ? Math.floor(hash(1, y, f) * 6) : 0;
      const scan = y % 2 ? 0.92 : 1;
      for (let x = 0; x < cols; x++) {
        const n = hash(x + tear, y, f);
        const n2 = hash(x >> 1, y, f + 7);
        let v = (n * 0.7 + n2 * 0.3) * scan + lift - 0.05;
        v = Math.max(0, Math.min(0.999, v));
        g.set(x, y, CH[Math.floor(v * CH.length)], KEYS[Math.floor(v * 12)]);
      }
    }
    if (Math.floor(t * 1.2) % 2 === 0) g.text(cols - 8, 1, " CH 03 ", "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"vaporwave-sun":()=>{
/* vaporwave-sun: a striped retro sun sinking into a neon grid sea, cloud streaks drifting and a CRT roll passing over. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#07031a", "#160737", "#2e0b58", "#561272", "#8c1a80", "#c82e88", "#f2578c", "#ff8a8a"], 16));
add("sun", gradient(["#fff48a", "#ffd84e", "#ffb042", "#ff8048", "#ff5066", "#ff2f86", "#d81c8c"], 12));
add("floor", gradient(["#06021a", "#10052c", "#1c0840"], 3));
add("grid", gradient(["#3a0e6e", "#7a1eb0", "#c632d0", "#ff5ad8", "#ffb0f0"], 8));
add("refl", gradient(["#7a1a6a", "#ff3f7a", "#ff9a48", "#ffe27a"], 6));
add("mount", ["#12052a", "#1e0a44", "#3c167a", "#9a48e0", "#ff7ae0"]);
add("cloud", ["#3a0a50", "#6a1460", "#a02470"]);
add("star", ["#bfa8ff"]);

const meta = {
  slug: "vaporwave-sun",
  name: "Vaporwave Sun",
  category: "demoscene",
  note: "A striped retro sun sinks into a scrolling neon grid sea while cloud streaks drift past and a CRT roll bar slides down the screen.",
  tags: ["vaporwave", "retro", "sunset", "neon", "hero", "wallpaper"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SKYCH = " .:░░▒▒▓";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H = 19, cx = cols / 2 - 0.5, cy = H - 1.5, R = 17;
  // static mountain ridge heights per column
  const ridge = new Float32Array(cols);
  for (let x = 0; x < cols; x++) {
    const side = Math.abs(x - cx);
    const base = clamp((side - 15) / 30) * 7.5;
    ridge[x] = base * (0.55 + 0.6 * fbm(x * 0.09, 3.3, 3, 4));
  }
  const stars = [];
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(noise2(i * 3.1, 0.5, 9) * 997) % cols, y = Math.floor(noise2(i * 1.7, 4.5, 11) * 991) % 9;
    stars.push([x, y]);
  }
  const inSun = (x, sy, t) => {
    const dx = x - cx, dy = (sy - cy) * 2;
    if (dx * dx + dy * dy > R * R) return 0;
    const v = (sy - (cy - R / 2)) / (R / 2 + 1.5); // 0 top .. 1 horizon
    if (v > 0.42) {
      const w = 0.15 + (v - 0.42) * 1.6;
      const p = (((sy - t * 1.1) % 2.2) + 2.2) % 2.2;
      if (p < w) return 0;
    }
    return 1 + clamp(v) * 10.99;
  };
  return (t) => {
    g.clear();
    const roll = ((t * 5) % (rows + 10)) - 5;
    for (let y = 0; y < rows; y++) {
      const dim = Math.abs(y - roll) < 1.5;
      if (y < H) {
        for (let x = 0; x < cols; x++) {
          // sky with a glow around the sun
          const dx = x - cx, dy = (y - cy) * 2;
          const d = Math.sqrt(dx * dx + dy * dy);
          const glow = clamp(1 - (d - R) / 26);
          let lv = clamp(y / H * 0.75 + glow * 0.35);
          if (dim) lv *= 0.7;
          let ch = SKYCH[Math.min(SKYCH.length - 1, Math.floor(lv * SKYCH.length))], co = K("sky", Math.min(15, Math.floor(lv * 16)));
          // drifting stripe clouds
          const cl = fbm(x * 0.035 - t * 0.06, y * 0.55, 3, 2);
          const band = y > 4 && y < H - 3;
          const cloudy = band && cl > 0.61;
          // sun disc with moving gaps
          const a = inSun(x, y + 0.25, t), b = inSun(x, y + 0.75, t);
          if (cloudy) { ch = cl > 0.68 ? "▓" : "▒"; co = K("cloud", cl > 0.68 ? 2 : glow > 0.5 ? 1 : 0); }
          if (a || b) {
            const k = Math.floor(Math.max(a, b) - 1);
            ch = a && b ? "█" : a ? "▀" : "▄";
            co = K("sun", Math.min(11, k + (dim ? 1 : 0)));
          }
          // mountains on the flanks
          const top = H - ridge[x];
          if (y >= Math.floor(top)) {
            const edge = y === Math.floor(top);
            ch = edge ? (top - Math.floor(top) < 0.5 ? "▄" : "▁") : (x + y) % 3 ? "▓" : "█";
            co = edge ? K("mount", 3) : K("mount", y - top < 2 ? 2 : (x + y) % 3 ? 1 : 0);
            if (edge && ridge[x] > 5.5) co = K("mount", 4);
          }
          g.set(x, y, ch, co);
        }
      } else {
        // perspective floor
        const dz = y - H + 0.55;
        const Z0 = 9 / dz, Z1 = 9 / (dz + 1), s = t * 1.6;
        const hline = Math.floor(Z0 + s) !== Math.floor(Z1 + s);
        const near = (y - H) / (rows - H);
        for (let x = 0; x < cols; x++) {
          const X0 = (x - cx) / dz * 1.1, X1 = (x + 1 - cx) / dz * 1.1;
          const vline = Math.floor(X0) !== Math.floor(X1);
          let ch = (x + y) % 2 ? "░" : "▒", co = K("floor", Math.min(2, Math.floor(near * 3)));
          // broken sun reflection
          const rw = R * (0.55 + near * 0.35);
          if (Math.abs(x - cx) < rw) {
            const ph = ((Z0 * 0.9 + s * 0.9 + noise2(x * 0.15, y, 5) * 0.6) % 1 + 1) % 1;
            const edgeFade = 1 - Math.abs(x - cx) / rw;
            if (ph < 0.55 && edgeFade > 0.15) {
              const lv = clamp(edgeFade * (1 - near * 0.5));
              ch = lv > 0.6 ? "▓" : lv > 0.3 ? "▒" : "░";
              co = K("refl", Math.min(5, Math.floor(lv * 6)));
            }
          }
          const gl = Math.min(7, Math.floor(1 + near * 7));
          if (hline && vline) { ch = "┼"; co = K("grid", gl); }
          else if (hline) { ch = "─"; co = K("grid", gl); }
          else if (vline) { ch = Math.abs(x - cx) < 1 ? "│" : x < cx ? "╱" : "╲"; co = K("grid", Math.max(1, gl - 1)); }
          if (dim) co = K("grid", 0);
          g.set(x, y, ch, co);
        }
      }
    }
    for (const [x, y] of stars) if (g.get(x, y) === " " || g.get(x, y) === "." || g.get(x, y) === ":") g.set(x, y, "·", K("star", 0));
    g.hline(0, cols - 1, H, "━", K("grid", 7));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"water-caustics":()=>{
/* water-caustics: shimmering light networks dancing on the floor of a tiled pool. */
const { Grid, palette, gradient, KEYS, noise2 }=lib_kit;

const POOL = gradient(["#03314a", "#05557a", "#0a7fa6", "#29a9c8", "#7fd6e6", "#e6fbff"], 20);
const GROUT = gradient(["#022538", "#04415e"], 2);

const meta = {
  slug: "water-caustics",
  name: "Pool Caustics",
  category: "demoscene",
  note: "Shimmering networks of light dancing across the tiled floor of a swimming pool.",
  tags: ["water", "pool", "summer", "caustics", "wallpaper", "hero"],
  cols: 88, rows: 30, fps: 24,
  palette: palette([...POOL, ...GROUT]),
};

const CH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // light gathers along the ridges of two drifting, warped noise fields
  const ridge = (x, y, seed) => {
    const n = noise2(x, y, seed) * 0.65 + noise2(x * 2.1, y * 2.1, seed + 5) * 0.35;
    return Math.pow(1 - Math.abs(n - 0.5) * 2, 12);
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const wx = x * 0.09, wy = y * 0.19;
      const w1 = Math.sin(wy * 1.3 + t * 0.9) * 0.35, w2 = Math.cos(wx * 1.1 - t * 0.7) * 0.35;
      const L = ridge(wx + w1 + t * 0.12, wy + w2 - t * 0.05, 3) + ridge(wx * 1.3 - w2 - t * 0.09, wy * 1.3 + w1 + t * 0.1, 11) * 0.8;
      const base = 0.3 + 0.08 * Math.sin(wx * 0.8 + wy * 1.3 + t * 0.3);
      const v = Math.min(0.999, base + L * 0.6);
      const ripple = Math.sin(x * 0.2 + t * 1.5) * 0.35 + Math.sin(y * 0.45 - t * 1.1) * 0.35;
      const gx = x + ripple, gy = y + ripple * 0.5;
      const grout = (Math.floor(gx) % 8 === 0) || (Math.floor(gy) % 4 === 0);
      if (grout && v < 0.42) { g.set(x, y, "▒", KEYS[20 + (v > 0.3 ? 1 : 0)]); continue; }
      g.set(x, y, CH[Math.min(3, Math.floor(v * 4.2))], KEYS[Math.min(19, Math.floor(v * 20))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
