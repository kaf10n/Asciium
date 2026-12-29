// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"bonsai-tree":()=>{
/* bonsai-tree: a twisted bonsai in a glazed pot, its foliage pads rustling in a soft breeze. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#2a2420", "#3e342c", "#54463a", "#6a5a48", "#80705a"], 10));
const TABLE = add(gradient(["#1e140c", "#3a2614", "#5a3c20", "#7a5430"], 6));
const POT = add(gradient(["#123048", "#1c4a6a", "#2c6a8e", "#5a98b8"], 6));
const SOIL = add(["#2a1c10", "#4a3420"]);
const BARK = add(gradient(["#2a1a10", "#4a3220", "#6e4e32", "#94704a"], 6));
const LEAF = add(gradient(["#14401c", "#1e5a24", "#2e7a2c", "#4a9a36", "#78bc48", "#a8d860"], 12));
const MOSS = add(["#3a6a24", "#5a8a2c"]);

const meta = {
  slug: "bonsai-tree",
  name: "Bonsai Tree",
  category: "weather",
  note: "A twisted bonsai in a glazed blue pot, its cloud-shaped foliage pads rustling in a soft breeze.",
  tags: ["bonsai", "tree", "zen", "calm", "plant", "wallpaper"],
  cols: 84, rows: 36, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 42, potTop = 25;
  const r = rng(88);
  const trunk = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    trunk.push([cx + Math.sin(u * 4.2) * 8 * (0.4 + u) - u * 4, potTop - u * 15, 2.8 - u * 2]);
  }
  const branches = [
    [trunk[22], [cx - 20, potTop - 11], 0.9],
    [trunk[30], [cx + 18, potTop - 14], 0.8],
    [trunk[40], [cx - 6, potTop - 19], 0.7],
    [trunk[16], [cx + 16, potTop - 6], 0.7],
  ];
  const pads = [[cx - 22, potTop - 13, 10, 3.2], [cx + 19, potTop - 16, 10, 3], [cx - 5, potTop - 21, 12, 3.6], [cx + 18, potTop - 8, 8, 2.6], [cx - 10, potTop - 16, 6, 2.2]];
  const falls = Array.from({ length: 6 }, () => [r() * 40 + cx - 20, r(), 4 + r() * 4]);
  const thick = (x0, y0, x1, y1, w0, w1) => {
    const n = Math.ceil(Math.hypot(x1 - x0, (y1 - y0) * 2)) * 2 + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, w = w0 + (w1 - w0) * u;
      const rw = Math.max(0, Math.round(w * 2));
      for (let dx = -rw; dx <= rw; dx++) {
        const lit = clamp(0.55 - dx / (rw + 1) * 0.5 + noise2((x + dx) * 0.8, y * 1.3, 3) * 0.25);
        g.set(x + dx, y, rw === 0 ? "/" : Math.abs(dx) === rw ? "▓" : "█", KEYS[BARK + Math.min(5, Math.floor(lit * 6))]);
      }
    }
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < 30; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx) / 2.2, y - 14);
      const v = clamp(0.75 - d / 28 + (fbm(x * 0.05, y * 0.1, 3, 2) - 0.5) * 0.3);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[WALL + Math.min(9, Math.floor(v * 10))]);
    }
    for (let y = 30; y < rows; y++) for (let x = 0; x < cols; x++) {
      const grain = noise2(x * 0.08, y * 2.5, 5);
      g.set(x, y, y === 30 ? "▀" : grain > 0.55 ? "▓" : "█", KEYS[TABLE + Math.min(5, (y === 30 ? 5 : Math.floor(grain * 4)))]);
    }
    for (let y = potTop; y < 31; y++) {
      const u = (y - potTop) / 6;
      const hw = y === potTop ? 22 : 20 - u * 3;
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
        const a = (x - cx) / hw;
        const lit = clamp(0.6 - a * 0.35 - u * 0.2);
        let ch = y === potTop ? "▄" : Math.abs(a) > 0.95 ? "▓" : "█";
        if (y === potTop + 2 && Math.abs(a) < 0.85 && (x % 6 === 0)) ch = "◆";
        g.set(x, y, ch, KEYS[POT + Math.min(5, Math.floor(lit * 6) + (y === potTop ? 1 : 0))]);
      }
    }
    for (let x = cx - 20; x <= cx + 20; x++) g.set(x, potTop - 1, noise2(x * 0.5, 1) > 0.55 ? "▄" : "_", KEYS[noise2(x * 0.5, 1) > 0.55 ? MOSS : SOIL + 1]);
    for (let i = 0; i < trunk.length - 1; i++) thick(trunk[i][0], trunk[i][1], trunk[i + 1][0], trunk[i + 1][1], trunk[i][2], trunk[i + 1][2]);
    for (const [[x0, y0], [x1, y1], w] of branches) thick(x0, y0, (x0 + x1) / 2, y1 + (y0 - y1) * 0.3, w, w * 0.6), thick((x0 + x1) / 2, y1 + (y0 - y1) * 0.3, x1, y1, w * 0.6, 0.2);
    for (const [px, py, rx, ry] of pads) {
      const sway = Math.sin(t * 1.3 + px * 0.1) * 0.6;
      for (let y = Math.floor(py - ry - 1); y <= py + ry; y++) for (let x = Math.floor(px - rx * 2 - 2); x <= px + rx * 2 + 2; x++) {
        const yy = y - py;
        const flat = yy > 0 ? yy * 1.8 : yy;
        const d = Math.hypot((x - px - sway * (-yy + ry) / ry) / (rx * 2), flat / ry);
        const n = fbm(x * 0.35 + t * 0.6, y * 0.6 - t * 0.2, 2, 6);
        if (d + (0.5 - n) * 0.45 > 1) continue;
        const lit = clamp(0.75 - (yy + ry) / (2 * ry) * 0.6 + (n - 0.5) * 0.9 + Math.sin(t * 2.5 + x * 0.4 + y) * 0.08);
        g.set(x, y, n > 0.68 ? "*" : n > 0.52 ? "▓" : n > 0.36 ? "%" : "&", KEYS[LEAF + Math.min(11, Math.floor(lit * 12))]);
      }
    }
    for (const [fx, ph, per] of falls) {
      const a = (t / per + ph) % 1;
      if (a > 0.85) continue;
      const y = potTop - 16 + a * 22;
      g.set(fx + Math.sin(t * 2 + ph * 9) * 2, y, Math.sin(t * 6 + ph * 5) > 0 ? "◆" : "-", KEYS[LEAF + 9]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"campfire":()=>{
/* campfire: a crackling campfire in a stone ring, flames licking up and sparks drifting into the night. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#05070f", "#0d1124", "#22162a", "#4a2218", "#7a3a16"], 12));
const GND = add(gradient(["#0a0806", "#22150c", "#4a2a14", "#7a4a22"], 8));
const STONE = add(gradient(["#1c1c22", "#3e3a40", "#7a6458", "#b08a6a"], 6));
const LOG = add(gradient(["#2a1408", "#5a3018", "#8a5430", "#c08850"], 6));
const FIRE = add(gradient(["#4a0a04", "#a01c06", "#e04a0a", "#ff8a1a", "#ffc84a", "#fff4c0"], 14));
const STAR = add(["#cfd8ff"]);

const meta = {
  slug: "campfire",
  name: "Campfire",
  category: "weather",
  note: "A campfire in a ring of stones, flames licking over crossed logs and sparks drifting up into the night.",
  tags: ["fire", "camping", "night", "cozy", "hero", "wallpaper"],
  cols: 80, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const FR = " .:*+▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 40, base = 26, H = 19;
  const r = rng(5);
  const stars = Array.from({ length: 40 }, () => [Math.floor(r() * cols), Math.floor(r() * 9), r() * TAU]);
  const sparks = Array.from({ length: 46 }, () => ({ x: (r() - 0.5) * 14, life: 1.6 + r() * 1.6, ph: r(), sp: 6 + r() * 6, sw: r() * TAU }));
  const stones = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.2;
    stones.push([cx + Math.cos(a) * 17, base + 1.5 + Math.sin(a) * 3.2, 2.4 + r() * 1.2, Math.sin(a)]);
  }
  stones.sort((a, b) => a[3] - b[3]);
  const logs = [[cx - 15, base + 2, cx + 6, base - 3, 1.4], [cx + 15, base + 2, cx - 6, base - 3, 1.4], [cx - 9, base + 3, cx + 10, base + 3, 1.2]];
  const capsule = (x0, y0, x1, y1, rad, near) => {
    const minx = Math.floor(Math.min(x0, x1) - rad * 2), maxx = Math.ceil(Math.max(x0, x1) + rad * 2);
    const miny = Math.floor(Math.min(y0, y1) - rad), maxy = Math.ceil(Math.max(y0, y1) + rad);
    const dx = x1 - x0, dy = (y1 - y0) * 2, L2 = dx * dx + dy * dy;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const px = x - x0, py = (y - y0) * 2;
      const u = clamp((px * dx + py * dy) / L2);
      const ex = px - u * dx, ey = py - u * dy;
      const d = Math.hypot(ex, ey) / (rad * 2);
      if (d < 1) {
        const lit = clamp(0.9 - (ey / (rad * 2)) * 0.5 - d * 0.4 + near);
        const end = u < 0.04 || u > 0.96;
        g.set(x, y, end ? "@" : d > 0.7 ? "▓" : "█", KEYS[LOG + Math.min(5, Math.floor(lit * 6) + (end ? 1 : 0))]);
      }
    }
  };
  return (t) => {
    g.clear();
    const flick = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3);
    for (let y = 0; y < base - 2; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx) / 2, (y - base + 6) * 1.1);
      const glow = Math.exp(-d / 13) * flick;
      const n = fbm(x * 0.06, y * 0.12 - t * 0.2, 3, 2);
      const v = clamp(glow * 1.1 + (n - 0.5) * 0.25 + 0.08);
      g.set(x, y, SH[1 + Math.min(3, Math.floor((v + n * 0.3) * 3.5))], KEYS[BG + Math.min(11, Math.floor(v * 12))]);
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.3 + ph) > -0.2) g.set(sx, sy, "·", KEYS[STAR]);
    for (let y = base - 2; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx) / 2.6, (y - base) * 1.4);
      const glow = Math.exp(-d / 9) * flick;
      const n = noise2(x * 0.5, y * 0.9, 4);
      const v = clamp(glow + n * 0.25);
      g.set(x, y, n > 0.7 ? "▒" : n > 0.35 ? "▓" : "░", KEYS[GND + Math.min(7, Math.floor(v * 8))]);
    }
    const drawStones = (back) => {
      for (const [sx, sy, sr, side] of stones) {
        if ((side < 0) !== back) continue;
        for (let y = Math.floor(sy - sr * 0.5); y <= sy + sr * 0.5; y++) for (let x = Math.floor(sx - sr); x <= sx + sr; x++) {
          const d = Math.hypot((x - sx) / sr, (y - sy) / (sr * 0.5));
          if (d < 1) {
            const lit = clamp(0.8 - (y - sy + sr * 0.5) / sr * 0.6 + (back ? 0.2 : 0) - d * 0.2);
            g.set(x, y, d > 0.8 ? "▓" : "█", KEYS[STONE + Math.min(5, Math.floor(lit * 6))]);
          }
        }
      }
    };
    drawStones(true);
    for (let y = base - H; y <= base + 1; y++) {
      const hy = (base + 1 - y) / (H + 1);
      const sway = Math.sin(t * 2.1 + y * 0.25) * hy * 3;
      const w = Math.pow(1 - hy, 0.7) * 12 + 1;
      for (let x = Math.floor(cx - 16); x <= cx + 16; x++) {
        const dx = (x - cx - sway) / w;
        if (Math.abs(dx) > 1.4) continue;
        const n = fbm(x * 0.17, y * 0.22 + t * 4.2, 3, 3);
        const I = (1 - dx * dx) * (1.3 - hy * 1.05) + (n - 0.5) * 1.3 - hy * 0.25;
        if (I < 0.1) continue;
        const v = clamp(I);
        g.set(x, y, FR[Math.min(7, 1 + Math.floor(v * 7))], KEYS[FIRE + Math.min(13, Math.floor(v * 14))]);
      }
    }
    for (const L of logs) capsule(L[0], L[1], L[2], L[3], L[4], 0.15 * flick);
    drawStones(false);
    for (const s of sparks) {
      const a = (t / s.life + s.ph) % 1;
      const y = base - 4 - a * s.sp * s.life * 1.4;
      const x = cx + s.x * (1 + a) + Math.sin(t * 3 + s.sw) * a * 4;
      if (y < 0) continue;
      g.set(x, y, a < 0.4 ? "*" : a < 0.75 ? "·" : ".", KEYS[FIRE + Math.max(4, 13 - Math.floor(a * 10))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cloud-drift":()=>{
/* cloud-drift: puffy white clouds drifting in layers across a deep blue summer sky. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#1458b0", "#2a74c8", "#4a92da", "#78b2e6", "#b0d2f0"], 12));
const CL = add(gradient(["#6a7a94", "#94a2b8", "#bcc6d4", "#dfe6ee", "#f6f9fc", "#ffffff"], 10));
const HILL = add(gradient(["#1e5a2a", "#2e7a32", "#4a9a3a"], 4));
const SUN = add(["#fff4c0", "#ffffff"]);

const meta = {
  slug: "cloud-drift",
  name: "Cloud Drift",
  category: "weather",
  note: "Puffy white clouds drift in slow layers across a deep blue summer sky above distant hills.",
  tags: ["clouds", "sky", "summer", "calm", "wallpaper", "hero"],
  cols: 100, rows: 32, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(14);
  const span = cols + 60;
  const clouds = Array.from({ length: 9 }, (_, i) => {
    const layer = i % 3;
    const size = 0.42 + layer * 0.22 + r() * 0.2;
    const puffs = Array.from({ length: 5 + Math.floor(r() * 4) }, (_, j, arr) => [(j - 3) * 4.2 * size + (r() - 0.5) * 3, -r() * 2.2 * size, (3 + r() * 3.2) * size]);
    return { x: (i / 9) * span + r() * 10, y: 5 + layer * 7 + r() * 3, sp: 0.8 + layer * 0.9, puffs, layer };
  }).sort((a, b) => a.layer - b.layer);
  const field = new Float32Array(cols * rows), top = new Float32Array(cols * rows);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const sd = Math.hypot((x - 84) / 2, y - 5);
      const v = clamp(0.1 + (y / rows) * 0.75 + Math.exp(-sd / 6) * 0.5 + (noise2(x * 0.05, y * 0.2, 1) - 0.5) * 0.1);
      g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(11, Math.floor(v * 12))]);
    }
    for (let y = 3; y <= 7; y++) for (let x = 79; x <= 89; x++) if (Math.hypot((x - 84) / 2, y - 5) < 2.3) g.set(x, y, "█", KEYS[SUN + 1]);
    for (const c of clouds) {
      let cx = (c.x + t * c.sp) % span - 30;
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (const [px, py, pr] of c.puffs) { minx = Math.min(minx, cx + px * 2 - pr * 2); maxx = Math.max(maxx, cx + px * 2 + pr * 2); miny = Math.min(miny, c.y + py - pr); maxy = Math.max(maxy, c.y + py + pr); }
      for (let y = Math.max(0, Math.floor(miny)); y <= Math.min(rows - 1, maxy); y++) for (let x = Math.max(0, Math.floor(minx)); x <= Math.min(cols - 1, maxx); x++) {
        let f = 0, hi = -1e9;
        for (const [px, py, pr] of c.puffs) {
          const dx = (x - cx - px * 2) / 2, dy = Math.max(y - c.y - py, (y - c.y - py) * 1.0);
          const yflat = y > c.y + 0.5 ? (y - c.y - 0.5) * 2.2 : dy;
          const d = Math.hypot(dx, yflat) / pr;
          if (d < 1) { f = Math.max(f, 1 - d); hi = Math.max(hi, (c.y + py - pr * 0.4 - y) / pr); }
        }
        if (f <= 0) continue;
        const n = noise2(x * 0.35 + t * 0.1, y * 0.6, 4);
        if (f + (n - 0.5) * 0.25 < 0.05) continue;
        const shade = clamp(0.55 + hi * 0.5 + f * 0.3 + (n - 0.5) * 0.2 - (c.layer === 0 ? 0.15 : 0));
        g.set(x, y, f < 0.12 ? "▒" : f < 0.22 ? "▓" : "█", KEYS[CL + Math.min(9, Math.floor(shade * 10))]);
      }
    }
    for (let x = 0; x < cols; x++) {
      const h = rows - 2 - Math.floor(fbm(x * 0.04, 2, 3, 5) * 3);
      for (let y = h; y < rows; y++) g.set(x, y, y === h ? "▄" : "█", KEYS[HILL + Math.min(3, y - h)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"falling-leaves":()=>{
/* falling-leaves: autumn leaves tumbling and drifting down from a golden tree onto a carpet of fallen leaves. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#f0c48a", "#f4d8a8", "#f8e8c8", "#e8d8c0"], 8));
const HAZE = add(gradient(["#d8a878", "#c48e60", "#a87448"], 3));
const CANOPY = add(gradient(["#7a2a10", "#b4401a", "#d8661e", "#eea030", "#f6c84a"], 10));
const BARK = add(gradient(["#2a1a10", "#4a2e1a", "#6a4628"], 3));
const LITTER = add(gradient(["#4a2010", "#7a3418", "#a8501e", "#c8762a", "#d8a03a"], 10));
const LEAF = add(["#d83a1a", "#ee6a1e", "#f6a02a", "#f6d040", "#a8401a", "#c88a2a"]);

const meta = {
  slug: "falling-leaves",
  name: "Falling Leaves",
  category: "weather",
  note: "Autumn leaves tumble and drift down from a golden tree in a warm haze onto a carpet of fallen leaves.",
  tags: ["autumn", "leaves", "fall", "seasonal", "calm", "wallpaper"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const SPIN = ["◆", "►", "-", "◄", "◆", "/", "|", "\\"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const ground = 28;
  const r = rng(51);
  const far = Array.from({ length: cols }, (_, x) => 14 + Math.floor(fbm(x * 0.06, 2, 3, 4) * 8));
  const leaves = Array.from({ length: 64 }, () => ({ x: r() * cols * 1.2 - 10, ph: r(), fall: 5 + r() * 6, sw: 2 + r() * 5, f: 0.6 + r() * 1.2, spin: 4 + r() * 8, k: Math.floor(r() * 6), big: r() < 0.55 }));
  return (t) => {
    g.clear();
    for (let y = 0; y < ground; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.04 + t * 0.03, y * 0.15, 3, 1);
      const v = clamp(0.2 + (y / ground) * 0.6 + (c - 0.5) * 0.4);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(c * 4))], KEYS[SKY + Math.min(7, Math.floor(v * 8))]);
    }
    for (let x = 0; x < cols; x++) for (let y = far[x]; y < ground; y++) {
      g.set(x, y, y === far[x] ? "▄" : "█", KEYS[HAZE + Math.min(2, Math.floor((y - far[x]) / 5))]);
      if (y === far[x] && x % 9 === 3) g.set(x, y - 1, "▲", KEYS[HAZE]);
    }
    for (let y = 8; y < ground; y++) for (let x = 10; x <= 15; x++) g.set(x + Math.floor((ground - y) * 0.05), y, x === 10 ? "▓" : "█", KEYS[BARK + (x > 13 ? 2 : x > 11 ? 1 : 0)]);
    for (let k = 0; k < 14; k++) g.set(16 + k, 9 - Math.floor(k * 0.35), "▀", KEYS[BARK + 1]);
    for (let y = 0; y < 14; y++) for (let x = 0; x < 52; x++) {
      const d = Math.hypot((x - 14) / 2.4, (y - 3) * 1.1);
      const n = fbm(x * 0.18 + Math.sin(t * 0.8) * 0.15, y * 0.35, 3, 9);
      if (d / 11 + (0.5 - n) * 0.9 < 1) {
        const v = clamp(n * 1.2 - y * 0.02 + 0.1);
        g.set(x, y, n > 0.62 ? "@" : n > 0.5 ? "%" : n > 0.4 ? "▓" : "&", KEYS[CANOPY + Math.min(9, Math.floor(v * 10))]);
      }
    }
    for (let y = ground; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.8, y * 1.5, 6);
      const m = noise2(x * 0.15, y * 0.4, 7);
      const v = clamp(m * 0.8 + (y - ground) * -0.05 + 0.2);
      g.set(x, y, n > 0.7 ? "◆" : n > 0.45 ? "▓" : n > 0.25 ? "▒" : "%", KEYS[LITTER + Math.min(9, Math.floor((v + n * 0.3) * 8))]);
    }
    for (const L of leaves) {
      const a = (t / L.fall + L.ph) % 1;
      const y = -2 + a * (ground + 3);
      const x = L.x + a * 18 + Math.sin(t * L.f + L.ph * TAU) * L.sw;
      const s = SPIN[Math.floor(t * L.spin + L.ph * 8) & 7];
      g.set(x, y, s, KEYS[LEAF + L.k]);
      if (L.big) g.set(x + 1, y, s === "◆" ? "◄" : s === "►" ? "◆" : s, KEYS[LEAF + L.k]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fern-fractal":()=>{
/* fern-fractal: self-similar fern fronds unrolling from tight fiddleheads on the forest floor. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#030c09", "#071812", "#0d261b", "#153424", "#1f4430", "#2c563e"], 10));
const FERN = add(gradient(["#1e6a22", "#2f8a2a", "#4aa832", "#72c63e", "#a4e05a", "#d8f890"], 12));
const STEM = add(gradient(["#2a4a16", "#4a6a1e", "#7a8a2a"], 3));
const FLOOR = add(gradient(["#0c0a06", "#241a0e", "#3a2c16", "#4e4020"], 5));

const meta = {
  slug: "fern-fractal",
  name: "Fern Fractal",
  category: "weather",
  note: "Self-similar fern fronds unroll from tight fiddleheads on the forest floor, leaflet by leaflet, and sway in the damp air.",
  tags: ["fern", "fractal", "plant", "growth", "generative", "wallpaper"],
  cols: 90, rows: 38, fps: 20,
  palette: palette(P),
};

const CYCLE = 15;
const dirCh = (c, s) => { const ac = Math.abs(c), as = Math.abs(s); return ac < 0.38 ? "|" : as < 0.33 ? "-" : c * s > 0 ? "/" : "\\"; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const baseY = rows - 3;
  const fronds = [
    { x: 46, ang: 1.6, len: 31, lag: 0, side: 1 },
    { x: 18, ang: 1.85, len: 21, lag: 5, side: 1 },
    { x: 72, ang: 1.3, len: 22, lag: 10, side: -1 },
  ];
  const put = (wx, wy, ch, k) => g.set(Math.round(wx * 2), Math.round(baseY - wy), ch, KEYS[k]);
  const walk = (x, y, ang, len, curl, side, depth, G, tipBoost) => {
    const steps = Math.max(3, Math.floor(len * (depth ? 1.6 : 1.9)));
    const ds = len / steps;
    let alt = 1;
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      ang += side * curl * Math.pow(u, 3) * 4 * ds / len;
      const c = Math.cos(ang), s = Math.sin(ang);
      x += c * ds; y += s * ds;
      const tip = u > 0.8 && curl > 1;
      if (depth === 0) {
        put(x, y, dirCh(c, s), STEM + (u > 0.7 ? 2 : 1));
        if (u > 0.06 && u < 0.97 && i % 2 === 0) {
          alt = -alt;
          const pl = len * 0.46 * Math.min(1, 0.45 + u * 2.2) * Math.pow(1 - u, 0.9);
          if (pl > 0.6) walk(x, y, ang + alt * 1.3, pl, curl * 0.9, alt * side * -1 * -1 * (alt > 0 ? -1 : 1), 1, G, u);
        }
      } else {
        const w = Math.max(0, (1 - u) * Math.min(1.4, len * 0.22));
        const lum = clamp(0.35 + tipBoost * 0.35 + (1 - u) * 0.15 + (tip ? 0.3 : 0) + (1 - G) * 0.3);
        const k = FERN + Math.min(11, Math.floor(lum * 12));
        put(x, y, dirCh(c, s), k);
        if (w > 0.25) {
          const nx = -s, ny = c;
          for (let q = 1; q <= Math.ceil(w * 2); q++) {
            const d = (q / 2);
            if (d > w + 0.2) break;
            const ch = d < w * 0.6 ? "▓" : "▒";
            put(x + nx * d * 0.6 + c * d * 0.25, y + ny * d * 0.6 + s * d * 0.25, ch, k);
            put(x - nx * d * 0.6 + c * d * 0.25, y - ny * d * 0.6 + s * d * 0.25, ch, k);
          }
        }
      }
    }
  };
  return (t) => {
    g.clear();
    for (let yy = 0; yy < rows; yy++) for (let xx = 0; xx < cols; xx++) {
      const m = fbm(xx * 0.05 + t * 0.04, yy * 0.1, 3, 4);
      const v = clamp(0.25 + (1 - yy / rows) * 0.3 + (m - 0.4) * 0.9);
      g.set(xx, yy, v > 0.6 ? "▓" : v > 0.4 ? "▒" : "░", KEYS[BG + Math.min(9, Math.floor(v * 10))]);
    }
    for (let yy = 0; yy < rows; yy++) {
      const sh = fbm(yy * 0.2, t * 0.1, 2, 6);
      if (sh > 0.6) for (let xx = 0; xx < cols; xx++) if ((xx + yy * 3) % 5 === 0) g.set(xx, yy, "/", KEYS[BG + 7]);
    }
    for (const f of fronds) {
      const p = (t + 7 + f.lag) % CYCLE;
      const G = p < 9 ? 1 - Math.pow(1 - p / 9, 2) : p < 13 ? 1 : 1 - (p - 13) / 2;
      const len = f.len * (0.2 + 0.8 * G);
      const curl = 9 * Math.pow(1 - G, 1.3) + 0.5;
      const sway = Math.sin(t * 0.9 + f.lag) * 0.05;
      walk(f.x / 2, 0, f.ang + sway, len, curl, f.side, 0, G, 0);
    }
    for (let xx = 0; xx < cols; xx++) for (let yy = baseY + 1; yy < rows; yy++) {
      const n = noise2(xx * 0.6, yy, 2);
      g.set(xx, yy, n > 0.6 ? "▓" : "▒", KEYS[FLOOR + Math.min(4, Math.floor(n * 5))]);
    }
    for (let xx = 0; xx < cols; xx++) if (noise2(xx * 0.8, 9, 3) > 0.45) g.set(xx, baseY, noise2(xx, 2) > 0.5 ? "," : "'", KEYS[STEM]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fireflies":()=>{
/* fireflies: a dusk meadow below a treeline, dozens of fireflies drifting and blinking. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#0c0c2e", "#24184a", "#4c2a62", "#8a3e66", "#d06a52", "#f0a85a"], 14));
const TREE = add(gradient(["#030606", "#071210", "#0d1c16"], 3));
const MEAD = add(gradient(["#050c08", "#0a1a10", "#123018", "#1e4622", "#2e5e2a"], 10));
const GLOW = add(gradient(["#3a5a1a", "#7a9a20", "#c8e040", "#f4ff9a", "#ffffe0"], 5));
const STAR = add(["#e6e0ff"]);

const meta = {
  slug: "fireflies",
  name: "Firefly Meadow",
  category: "weather",
  note: "Fireflies drift and blink over a dusk meadow beneath a dark treeline and a fading sunset.",
  tags: ["fireflies", "dusk", "summer", "night", "calm", "wallpaper"],
  cols: 96, rows: 34, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█";
const GR = "\"',|/\\";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(77);
  const treeTop = Array.from({ length: cols }, (_, x) => 9 + Math.floor(fbm(x * 0.09, 3, 4, 8) * 7 - Math.max(0, Math.sin(x * 0.21) * 2)));
  const meadow = 17;
  const stars = Array.from({ length: 30 }, () => [Math.floor(r() * cols), Math.floor(r() * 7), r() * TAU]);
  const flies = Array.from({ length: 48 }, () => ({ x: r() * cols, y: meadow - 6 + r() * (rows - meadow + 5), ph: r() * TAU, sp: 0.6 + r() * 0.9, ax: 3 + r() * 6, ay: 1 + r() * 2, bl: 1.2 + r() * 1.6, bp: r() * TAU }));
  return (t) => {
    g.clear();
    for (let y = 0; y < meadow + 2; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.03 + t * 0.02, y * 0.2, 3, 1);
      const v = clamp((y / (meadow + 2)) * 0.9 + (c - 0.5) * 0.35);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(c * 3.5 + 0.5))], KEYS[SKY + Math.min(13, Math.floor(v * 14))]);
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.1 + ph) > 0) g.set(sx, sy, "·", KEYS[STAR]);
    for (let x = 0; x < cols; x++) for (let y = treeTop[x]; y < meadow + 2; y++) {
      const n = noise2(x * 0.4, y * 0.6, 2);
      g.set(x, y, y === treeTop[x] ? (n > 0.5 ? "▲" : "▄") : n > 0.7 ? "▓" : "█", KEYS[TREE + Math.min(2, Math.floor(n * 3))]);
    }
    for (let y = meadow; y < rows; y++) {
      const d = (y - meadow) / (rows - meadow);
      for (let x = 0; x < cols; x++) {
        const n = fbm(x * 0.08 - t * 0.05, y * 0.3, 3, 4);
        const sway = noise2(x * 0.15 + t * 0.4, y * 0.3, 6);
        const v = clamp(0.15 + d * 0.5 + (n - 0.5) * 0.8);
        const ch = n > 0.58 ? GR[Math.floor(sway * 6) % 6] : v > 0.5 ? "▓" : "▒";
        g.set(x, y, ch, KEYS[MEAD + Math.min(9, Math.floor(v * 10))]);
      }
    }
    for (const f of flies) {
      const x = f.x + Math.sin(t * f.sp * 0.5 + f.ph) * f.ax + Math.sin(t * f.sp * 1.3 + f.ph * 2) * 1.5;
      const y = f.y + Math.cos(t * f.sp * 0.7 + f.ph) * f.ay;
      const b = Math.sin(t * f.bl + f.bp);
      const on = clamp((b - 0.1) / 0.6);
      const xi = Math.round(x), yi = Math.round(y);
      if (on > 0.15) {
        const R = 0.8 + on * 1.3;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx / 2, dy) / R;
          if (d < 1 && (dx || dy) && g.inside(xi + dx, yi + dy)) {
            const lvl = Math.floor((1 - d) * on * 2.4);
            if (lvl > 0) g.set(xi + dx, yi + dy, g.get(xi + dx, yi + dy), KEYS[GLOW + Math.min(2, lvl - 1)]);
          }
        }
        g.set(xi, yi, on > 0.6 ? "●" : "•", KEYS[GLOW + (on > 0.6 ? 4 : 3)]);
      } else g.set(xi, yi, "·", KEYS[GLOW]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"growing-tree":()=>{
/* growing-tree: a seed sprouts, branches, leafs out, turns gold and drops its leaves, then starts again. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#3a6fb0", "#6a9ad0", "#a8c8e8", "#e2eef4"], 10));
const SOIL = add(gradient(["#1e120a", "#3a2414", "#5c3a20", "#7c5430"], 6));
const GRASS = add(gradient(["#2a5a1e", "#4a8a2a", "#7ab840"], 3));
const BARK = add(gradient(["#2a1a0e", "#4e321c", "#76502e", "#9a7046"], 6));
const LEAF = add(gradient(["#1f5a1c", "#2f7a26", "#4e9e34", "#86c04a", "#c8c03a", "#e89a2a", "#d0581e", "#a8301a"], 16));
const SUN = add(["#fff2b0"]);

const meta = {
  slug: "growing-tree",
  name: "Growing Tree",
  category: "weather",
  note: "A seed sprouts and grows into a branching tree, leafs out, turns gold, drops its leaves and starts again.",
  tags: ["tree", "growth", "seasons", "loader", "hero", "plant"],
  cols: 90, rows: 36, fps: 24,
  palette: palette(P),
};

const CYCLE = 18;
const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const gy = 29, cx = 45;
  const r = rng(42);
  const segs = [], tips = [];
  const grow = (x, y, ang, len, depth, t0, root) => {
    const x1 = x + Math.cos(ang) * len, y1 = y + Math.sin(ang) * len;
    const t1 = t0 + len;
    segs.push({ x, y, x1, y1, depth, t0, t1, root });
    const maxD = root ? 3 : 6;
    if (depth >= maxD) { if (!root) tips.push({ x: x1, y: y1, t: t1, s: r() }); return; }
    const n = depth < 1 ? 2 : r() < 0.35 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const spread = (n === 2 ? (i ? 1 : -1) * (0.35 + r() * 0.25) : (i - 1) * 0.55) + (r() - 0.5) * 0.2;
      grow(x1, y1, ang + spread, len * (0.68 + r() * 0.12), depth + 1, t1, root);
    }
  };
  grow(0, 0, Math.PI / 2, 6.3, 0, 0, false);
  grow(0, 0, -Math.PI / 2, 2.5, 1, 0, true);
  let maxT = 0;
  for (const s of segs) maxT = Math.max(maxT, s.t1);
  const falls = Array.from({ length: 60 }, (_, i) => ({ tip: tips[i % tips.length], ph: r(), sw: r() * TAU, dx: (r() - 0.5) * 10 }));
  const toScreen = (wx, wy) => [cx + wx * 2, gy - wy];
  return (t) => {
    g.clear();
    const p = (t + 10) % CYCLE;
    const G = clamp((p - 1.2) / 7.5);
    const L = clamp((p - 6.5) / 3.5);
    const autumn = clamp((p - 12) / 2.5);
    const drop = clamp((p - 14) / 2.6);
    const fadeOut = clamp((p - 17) / 0.9);
    for (let y = 0; y < gy; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.04 + t * 0.03, y * 0.15, 3, 2);
      const sd = Math.hypot((x - 76) / 2, y - 5);
      const v = clamp(0.15 + (y / gy) * 0.55 + (c - 0.5) * 0.5 + Math.exp(-sd / 5) * 0.6);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 3.6))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]);
    }
    for (let y = 3; y <= 7; y++) for (let x = 70; x <= 82; x++) if (Math.hypot((x - 76) / 2, y - 5) < 2.4) g.set(x, y, "█", KEYS[SUN]);
    for (let y = gy; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.15, y * 0.4, 2, 5);
      g.set(x, y, n > 0.62 ? "▒" : n > 0.38 ? "▓" : "█", KEYS[SOIL + Math.min(5, Math.floor((1 - (y - gy) / (rows - gy)) * 3 + n * 3))]);
      if (noise2(x * 0.9, y * 1.3, 7) > 0.85) g.set(x, y, "o", KEYS[SOIL + 5]);
    }
    for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.7, t * 0.5, 3);
      g.set(x, gy - 1, n > 0.6 ? "/" : n > 0.3 ? "|" : "\\", KEYS[GRASS + (x % 3 ? 1 : 2)]);
      g.set(x, gy, "▀", KEYS[GRASS]);
    }
    if (p < 2.2) {
      g.text(cx - 1, gy + 2, "(●)", KEYS[BARK + 3]);
      if (p > 0.6) g.set(cx, gy + 1, "|", KEYS[GRASS + 1]);
      if (p > 1.0) g.text(cx - 1, gy - 1, "\\|/", KEYS[GRASS + 2]);
    }
    const shown = G * maxT;
    for (const s of segs) {
      if (shown <= s.t0 && !s.root) continue;
      const span = s.root ? clamp(G * 2) : clamp((shown - s.t0) / (s.t1 - s.t0));
      if (span <= 0) continue;
      const wx = s.x + (s.x1 - s.x) * span, wy = s.y + (s.y1 - s.y) * span;
      const thick = s.root ? 0.4 : Math.max(0.2, (1.9 - s.depth * 0.33) * (0.4 + 0.6 * G));
      const steps = Math.ceil(Math.hypot(wx - s.x, wy - s.y) * 3) + 1;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const [sx, sy] = toScreen(s.x + (wx - s.x) * u, s.y + (wy - s.y) * u);
        if (thick < 0.45) {
          const ang = Math.atan2(s.y1 - s.y, s.x1 - s.x);
          const a = Math.abs(Math.cos(ang));
          const ch = a < 0.38 ? "|" : a > 0.92 ? "_" : (Math.cos(ang) * Math.sin(ang) > 0 ? "/" : "\\");
          g.set(sx, sy, fadeOut > 0.5 ? "░" : ch, KEYS[BARK + (s.root ? 4 : 2)]);
        } else {
          const rw = Math.round(thick * 2);
          for (let dx = -rw; dx <= rw; dx++) {
            const lit = clamp(0.5 - dx / (rw + 1) * 0.45);
            g.set(sx + dx, sy, fadeOut > 0.5 ? "░" : Math.abs(dx) === rw ? "▓" : "█", KEYS[BARK + Math.min(5, Math.floor(lit * 6))]);
          }
        }
      }
    }
    const leafAmt = L * (1 - drop * 0.95) * (1 - fadeOut);
    if (leafAmt > 0.02) for (const tip of tips) {
      if (shown < tip.t) continue;
      const rad = 3.2 * leafAmt * (0.8 + tip.s * 0.4);
      const [tx, ty] = toScreen(tip.x, tip.y);
      const rx = Math.ceil(rad * 2), ry = Math.ceil(rad);
      for (let y = Math.floor(ty - ry); y <= ty + ry; y++) for (let x = Math.floor(tx - rx); x <= tx + rx; x++) {
        const d = Math.hypot((x - tx) / 2, y - ty) / rad;
        const n = noise2(x * 0.45 + Math.sin(t * 1.3) * 0.3, y * 0.8, 11);
        if (d + (n - 0.5) * 0.7 > 1) continue;
        const shade = clamp(0.7 - (y - ty) / (ry + 1) * 0.35 + (n - 0.5) * 0.6);
        const k = Math.min(15, Math.floor(shade * 4) + Math.floor(autumn * 9 + tip.s * autumn * 3));
        g.set(x, y, n > 0.66 ? "@" : n > 0.5 ? "%" : n > 0.3 ? "▓" : "&", KEYS[LEAF + k]);
      }
    }
    if (drop > 0 && fadeOut < 1) for (const f of falls) {
      const a = clamp(drop * 1.6 - f.ph * 0.6);
      if (a <= 0 || a >= 1) continue;
      const [tx, ty] = toScreen(f.tip.x, f.tip.y);
      const y = ty + (gy - 1 - ty) * a;
      const x = tx + f.dx * a + Math.sin(t * 3 + f.sw) * 2;
      g.set(x, y, Math.sin(t * 5 + f.sw) > 0 ? "◆" : "-", KEYS[LEAF + 10 + Math.floor(f.ph * 5)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lightning-storm":()=>{
/* lightning-storm: rolling storm clouds over dark hills, slanting rain and branching bolts that light the sky. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#07060f", "#151325", "#2a2742", "#4a4568", "#7f78a2", "#c9c2e8", "#f4f0ff"], 18));
const HILL = add(gradient(["#030508", "#0b1218", "#1b2a33", "#3e5868"], 6));
const RAIN = add(gradient(["#4c5878", "#8f9cc0", "#d0d8f0"], 3));
const BOLT = add(["#b49cff", "#e8e0ff", "#ffffff", "#fff6c8"]);

const meta = {
  slug: "lightning-storm",
  name: "Lightning Storm",
  category: "weather",
  note: "Storm clouds churn over dark hills while branching bolts crack down and flash the whole sky.",
  tags: ["storm", "lightning", "weather", "rain", "dramatic", "wallpaper"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const PERIOD = 2.0;

function bolt(idx, cols, top, ground) {
  const r = rng(idx * 7919 + 13);
  const segs = [];
  const x0 = 12 + r() * (cols - 24);
  const walk = (x, y, len, bias, main) => {
    for (let s = 0; s < len && y < ground; s++) {
      const step = Math.round((r() - 0.5) * 3.4 + bias);
      const nx = x + step;
      segs.push([Math.round(x), y, step, main]);
      if (main && r() < 0.2) walk(nx, y + 1, 3 + Math.floor(r() * 7), r() < 0.5 ? -1.2 : 1.2, false);
      x = nx; y += 1;
    }
    return x;
  };
  walk(x0, top, 99, (r() - 0.5) * 0.6, true);
  return { segs, x0 };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const top = 11, ground = 28;
  const r = rng(3);
  const hill = Array.from({ length: cols }, (_, x) => ground - Math.floor(fbm(x * 0.035, 4, 4, 6) * 5));
  const drops = Array.from({ length: 340 }, () => [r() * (cols + 30), r(), 0.45 + r() * 0.35, r()]);
  const cache = new Map();
  const getBolt = (i) => { if (!cache.has(i)) { if (cache.size > 8) cache.clear(); cache.set(i, bolt(i, cols, top, ground)); } return cache.get(i); };
  return (t) => {
    g.clear();
    const idx = Math.floor(t / PERIOD), lt = t - idx * PERIOD;
    const b = getBolt(idx);
    const on = (lt < 0.07) || (lt > 0.13 && lt < 0.2) || (lt > 0.27 && lt < 0.4);
    const F = on ? 1 : Math.exp(-(lt - 0.4) * 5) * 0.4 * (lt > 0.4 ? 1 : 0);
    for (let y = 0; y < ground; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.035 + t * 0.07, y * 0.15 - t * 0.03, 4, 1);
      const cloud = clamp((c - 0.35) * 1.6 + (1 - y / (top + 3)) * 0.5);
      const near = Math.exp(-Math.abs(x - b.x0) / 30);
      let v = y < top + 3 ? 0.2 + cloud * 0.42 : 0.26 + (y - top) / ground * 0.1 + (c - 0.5) * 0.2;
      v = clamp(v + F * (0.25 + 0.4 * near) * (y < top + 3 ? cloud + 0.3 : 0.12));
      g.set(x, y, SH[1 + Math.min(3, Math.floor((y < top + 3 ? cloud : v) * 4))], KEYS[SKY + Math.min(17, Math.floor(v * 18))]);
    }
    for (let x = 0; x < cols; x++) for (let y = hill[x]; y < rows; y++) {
      const n = noise2(x * 0.5, y * 0.8, 2);
      const v = clamp((y - hill[x] < 1 ? 0.3 : 0.1) + n * 0.25 + F * 0.4);
      g.set(x, y, n > 0.6 ? "▓" : "█", KEYS[HILL + Math.min(5, Math.floor(v * 6))]);
      if (y === hill[x] && n > 0.5) g.set(x, y - 1, n > 0.75 ? "|" : ",", KEYS[HILL + 1 + Math.floor(F * 3)]);
    }
    for (const [dx, dy, sp, ph] of drops) {
      const y = ((dy + t * sp * 3.3) % 1) * (ground + 4) + 2;
      const x = Math.round(dx - y * 0.45);
      for (let k = 0; k < 2; k++) {
        const yy = Math.floor(y - k);
        if (yy < top || yy >= hill[Math.max(0, Math.min(cols - 1, x))]) continue;
        g.set(Math.round(dx - yy * 0.45), yy, "/", KEYS[RAIN + (k ? 0 : 1) + (F > 0.5 ? 1 : 0)]);
      }
    }
    if (on || lt < 0.5) {
      const fade = on ? 0 : 1;
      for (const [x, y, step, main] of b.segs) {
        const ch = step < 0 ? "/" : step > 0 ? "\\" : "|";
        g.set(x, y, ch, KEYS[BOLT + (main ? (on ? 2 : 1) : fade ? 0 : 1)]);
        if (main && on) { g.set(x - 1, y, "▒", KEYS[BOLT]); g.set(x + 1, y, "▒", KEYS[BOLT]); g.set(x, y, "█", KEYS[BOLT + 2]); }
        else if (main) g.set(x, y, "▓", KEYS[BOLT + 1]);
      }
      if (on) { const last = b.segs.filter((s) => s[3]).pop(); if (last) g.text(last[0] - 2, last[1], "\\*|*/", KEYS[BOLT + 3]); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ocean-waves":()=>{
/* ocean-waves: side view of swells rolling toward the shore, cresting, curling over and breaking into foam. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#3a7cc4", "#64a2dc", "#9cc8ea", "#d0e6f4"], 10));
const CLOUD = add(gradient(["#d4e4f0", "#ffffff"], 2));
const FAR = add(gradient(["#3a6a94", "#2e5a84", "#244a72"], 4));
const SEA = add(gradient(["#03182e", "#082c52", "#0e4a78", "#1a6c98", "#2a92b4", "#4ab8cc", "#86dcdc"], 14));
const FOAM = add(gradient(["#9ad0dc", "#d4f0f4", "#ffffff"], 3));
const SAND = add(gradient(["#7a5a30", "#b49058", "#dcc08a"], 4));

const meta = {
  slug: "ocean-waves",
  name: "Breaking Waves",
  category: "weather",
  note: "A side view of ocean swells rolling toward shore, steepening, curling over and breaking into white foam.",
  tags: ["ocean", "waves", "sea", "surf", "wallpaper", "hero"],
  cols: 100, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const WL = 50, SPEED = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hz = 11, still = 22;
  const r = rng(4);
  const spray = Array.from({ length: 50 }, () => [r(), r(), r()]);
  const surf = new Float32Array(cols), phase = new Float32Array(cols), amp = new Float32Array(cols);
  return (t) => {
    g.clear();
    for (let y = 0; y < hz; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.04 + t * 0.04, y * 0.3, 3, 6);
      const v = clamp(0.15 + (y / hz) * 0.8);
      if (c > 0.6 && y < hz - 2) g.set(x, y, c > 0.67 ? "█" : "▓", KEYS[CLOUD + (c > 0.65 ? 1 : 0)]);
      else g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]);
    }
    for (let x = 0; x < cols; x++) {
      const shoal = clamp((x - 4) / (cols - 30));
      const A = 1.6 + shoal * 5.2;
      const Q = 0.25 + shoal * 0.55;
      let best = -1e9, bestPh = 0;
      for (let s = -1; s <= 1; s += 0.02) {
        const th = ((x - t * SPEED) / WL + s * 0.5) * TAU;
        const X = x + s * WL * 0.5 - Q * (WL / TAU) * Math.sin(th);
        if (Math.abs(X - x) < 0.6) { const h = A * Math.cos(th); if (h > best) { best = h; bestPh = th; } }
      }
      if (best === -1e9) best = 0;
      surf[x] = still - best - 2 * shoal;
      phase[x] = ((bestPh / TAU) % 1 + 1) % 1;
      amp[x] = shoal;
    }
    for (let y = hz; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y >= surf[x]) continue;
      const n = noise2(x * 0.3 - t, y * 2, 3);
      g.set(x, y, n > 0.8 ? "~" : y === hz ? "▄" : n > 0.4 ? "▓" : "█", KEYS[FAR + Math.min(3, Math.floor((y - hz) / 3))]);
    }
    for (let x = 0; x < cols; x++) {
      const s = surf[x];
      const front = phase[x] > 0.5 && phase[x] < 0.98;
      for (let y = Math.max(hz, Math.floor(s)); y < rows; y++) {
        const depth = y - s;
        const n = fbm(x * 0.09 - t * 0.6, y * 0.4, 3, 2);
        const v = clamp(0.92 - depth * 0.045 + (n - 0.5) * 0.35 + (front && depth < 5 ? 0.12 * amp[x] : 0));
        g.set(x, y, depth < 0.8 ? "▄" : n > 0.6 ? "≈" : n > 0.45 ? "~" : "▓", KEYS[SEA + Math.min(13, Math.floor(v * 14))]);
      }
      const ph = phase[x], sh = amp[x];
      if (sh > 0.5 && (ph > 0.78 || ph < 0.1)) {
        const wash = Math.round(1 + sh * 4);
        for (let k = 0; k < wash; k++) {
          const nn = noise2(x * 0.6 + t * 3, k * 0.8 + t * 5, 9);
          if (nn > 0.2) g.set(x, Math.floor(s) + k, nn > 0.55 ? "█" : "▓", KEYS[FOAM + (k < 2 ? 2 : 1)]);
        }
      } else if (ph > 0.05 && ph < 0.4 && sh > 0.4 && noise2(x * 0.5 - t, 3, 3) < (0.4 - ph) * 2) {
        g.set(x, Math.floor(s), "~", KEYS[FOAM + 1]);
        g.set(x, Math.floor(s) + 1, "-", KEYS[FOAM]);
      }
    }
    for (let x = 1; x < cols - 1; x++) {
      if (!(surf[x] <= surf[x - 1] && surf[x] < surf[x + 1])) continue;
      const sh = amp[x];
      if (sh < 0.45) continue;
      const Rr = 1 + sh * 2.8;
      const ccx = x + Rr * 2, ccy = surf[x] + Rr;
      for (let th = Math.PI; th > -0.6; th -= 0.08) {
        const lx = ccx + Math.cos(th) * Rr * 2, ly = ccy - Math.sin(th) * Rr;
        g.set(lx, ly, "█", KEYS[th < 0.6 ? FOAM + 2 : SEA + 12]);
        g.set(lx, ly + 1, "▓", KEYS[th < 0.6 ? FOAM + 1 : SEA + 10]);
      }
      for (let yy = Math.ceil(ccy - Rr + 1.5); yy < ccy + Rr; yy++) for (let xx = Math.ceil(ccx - Rr * 2 + 2); xx < ccx + Rr * 2 - 1; xx++) {
        if (Math.hypot((xx - ccx) / 2, yy - ccy) < Rr - 1.2) g.set(xx, yy, "▓", KEYS[SEA + 2]);
      }
      for (const [a0, b0, c0] of spray) {
        const a = (t * (1 + c0) + a0) % 1;
        if (b0 > sh) continue;
        g.set(ccx + Rr * 2 + a * 6 * (0.5 + b0), ccy - Rr - Math.sin(a * Math.PI) * 3 * (0.5 + c0), a < 0.5 ? "▒" : "░", KEYS[FOAM + 2]);
      }
    }
    for (let x = cols - 16; x < cols; x++) {
      const top = rows - 1 - Math.floor((x - (cols - 16)) * 0.4);
      for (let y = top; y < rows; y++) if (y > surf[x] + 2 || y >= rows - 1) g.set(x, y, noise2(x, y, 5) > 0.5 ? "▓" : "█", KEYS[SAND + Math.min(3, rows - y)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rain-shower":()=>{
/* rain-shower: a heavy shower over a dark meadow, streaks slanting and puddles rippling. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#151c28", "#27344a", "#43577a", "#6f86a8", "#9fb2cc"], 14));
const HILL = add(gradient(["#0b1512", "#173026", "#24483a"], 5));
const GND = add(gradient(["#0a1114", "#152229", "#22394a", "#3a5a72"], 8));
const PUD = add(gradient(["#24405e", "#3f6488", "#6e94bc", "#a8c4e0"], 6));
const RAIN = add(gradient(["#5f7ea6", "#9bb8de", "#e6f0ff"], 5));

const meta = {
  slug: "rain-shower",
  name: "Rain Shower",
  category: "weather",
  note: "A heavy shower slanting over a dark meadow, drops splashing into rippling puddles.",
  tags: ["rain", "weather", "storm", "wallpaper", "hero", "calm"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const horizon = 21;
  const r = rng(11);
  const puddle = new Float32Array(cols * rows);
  for (let y = horizon; y < rows; y++) for (let x = 0; x < cols; x++) {
    const d = (y - horizon) / (rows - horizon);
    puddle[x + y * cols] = fbm(x * 0.06 / (0.4 + d), y * 0.35, 3, 5);
  }
  const hill = Array.from({ length: cols }, (_, x) => horizon - 1 - Math.floor(fbm(x * 0.04, 2, 3, 9) * 5));
  const drops = Array.from({ length: 300 }, () => {
    const landY = horizon + Math.floor(Math.pow(r(), 0.8) * (rows - horizon));
    const near = (landY - horizon) / (rows - horizon);
    return { x: r() * (cols + 20) - 10, landY, near, ph: r(), period: 0.6 + r() * 0.5 - near * 0.2 };
  });
  return (t) => {
    g.clear();
    for (let y = 0; y < horizon; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.03 + t * 0.06, y * 0.14 - t * 0.02, 4, 1);
      const v = clamp(0.15 + (y / horizon) * 0.5 + (c - 0.5) * 1.1);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[SKY + Math.min(13, Math.floor(v * 14))]);
    }
    for (let x = 0; x < cols; x++) for (let y = hill[x]; y < horizon; y++) {
      const v = fbm(x * 0.2, y * 0.5, 2, 4);
      g.set(x, y, v > 0.55 ? "▓" : "█", KEYS[HILL + Math.min(4, Math.floor((y - hill[x]) * 0.8 + v * 2))]);
    }
    for (let y = horizon; y < rows; y++) {
      const d = (y - horizon) / (rows - horizon);
      for (let x = 0; x < cols; x++) {
        const p = puddle[x + y * cols];
        if (p > 0.56) {
          const s = noise2(x * 0.5 - t * 1.5, y * 1.3 + t, 3);
          const v = clamp((p - 0.56) * 3 + s * 0.5 + d * 0.15);
          g.set(x, y, s > 0.6 ? "≈" : s > 0.35 ? "~" : "▒", KEYS[PUD + Math.min(5, Math.floor(v * 6))]);
        } else {
          const v = clamp(p * 0.9 + d * 0.3 + noise2(x * 0.7, y * 1.1, 8) * 0.2);
          g.set(x, y, v > 0.62 ? "▓" : v > 0.42 ? "▒" : "░", KEYS[GND + Math.min(7, Math.floor(v * 8))]);
          if (y > horizon + 1 && noise2(x * 1.7, y * 2.1, 6) > 0.8) g.set(x, y, x % 2 ? "," : "'", KEYS[HILL + 4]);
        }
      }
    }
    for (const dr of drops) {
      const f = (t / dr.period + dr.ph) % 1;
      const span = dr.landY + 3;
      const lx = Math.round(dr.x + dr.landY * 0.35);
      if (f < 0.8) {
        const yh = (f / 0.8) * span - 3;
        const len = 1 + Math.floor(dr.near * 3);
        for (let k = 0; k < len; k++) {
          const y = Math.floor(yh - k);
          if (y < 0 || y > dr.landY) continue;
          const x = Math.round(dr.x + y * 0.35);
          g.set(x, y, dr.near > 0.4 ? "\\" : k ? "'" : "\\", KEYS[RAIN + Math.min(4, 1 + Math.floor(dr.near * 3) - (k ? 1 : 0))]);
        }
      } else {
        const a = (f - 0.8) / 0.2;
        const wet = puddle[Math.max(0, Math.min(cols - 1, lx)) + dr.landY * cols] > 0.56;
        const key = KEYS[RAIN + (a < 0.5 ? 4 : 2)];
        if (wet) {
          const rr = Math.round(a * (1 + dr.near * 3));
          if (rr === 0) g.set(lx, dr.landY, "o", key);
          else { g.set(lx - rr, dr.landY, "(", key); g.set(lx + rr, dr.landY, ")", key); }
        } else if (a < 0.6) {
          g.set(lx - 1, dr.landY - 1, "'", key); g.set(lx + 1, dr.landY - 1, "'", key); g.set(lx, dr.landY, ".", key);
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rainbow-arc":()=>{
/* rainbow-arc: a shower passes over green hills, the clouds part and a rainbow arcs across the sky. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const GREY = add(gradient(["#3a4250", "#5a6474", "#848e9c", "#b0b8c2"], 8));
const BLUE = add(gradient(["#2e72c4", "#5a9ade", "#8ec0ec", "#cce4f6"], 8));
const CLOUD = add(gradient(["#6a7280", "#a8b0bc", "#e8eef4", "#ffffff"], 6));
const HILL = add(gradient(["#1a4a1e", "#2e6a26", "#4a8c30", "#76b040"], 8));
const RAIN = add(["#8aa0c0", "#c8d8ec"]);
const BOW = ["#e8403a", "#f48a2e", "#f6d23a", "#5cc048", "#3a8ae0", "#4a4ab8", "#8a4ac0"];
const BOWK = add(BOW);
const BOWD = add(BOW.map((h) => gradient(["#8090a8", h], 3)[1]));
const SUN = add(["#ffe680", "#fff6c8"]);

const meta = {
  slug: "rainbow-arc",
  name: "Rainbow After Rain",
  category: "weather",
  note: "A rain shower drifts past over green hills, the clouds part and a full rainbow arcs across the clearing sky.",
  tags: ["rainbow", "rain", "weather", "sky", "hero", "wallpaper"],
  cols: 96, rows: 34, fps: 20,
  palette: palette(P),
};

const CYCLE = 18;
const SH = " ░▒▓█";
const h01 = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263, 1274126177); h ^= h >>> 15; return ((h >>> 0) % 1000) / 1000; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(12);
  const drops = Array.from({ length: 220 }, () => [r() * (cols + 20), r(), 0.8 + r() * 0.5]);
  const hill = Array.from({ length: cols }, (_, x) => 24 - Math.floor(fbm(x * 0.03, 1, 3, 2) * 6) + Math.floor(Math.max(0, Math.sin(x * 0.05)) * 2));
  const cx = 48, cy = 31, R0 = 26;
  return (t) => {
    g.clear();
    const p = (t + 7) % CYCLE;
    const clear = clamp((p - 3.5) / 3) * (1 - clamp((p - 15.5) / 2.5));
    const rain = 1 - clamp((p - 2.5) / 3) + clamp((p - 15) / 2.5);
    const bow = clamp((p - 5.5) / 3) * (1 - clamp((p - 13.5) / 2));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.25 + (y / rows) * 0.7);
      const blue = h01(x, y) < clear;
      g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[(blue ? BLUE : GREY) + Math.min(7, Math.floor(v * 8))]);
    }
    if (clear > 0.3) {
      for (let y = 1; y < 8; y++) for (let x = 74; x < 92; x++) {
        const d = Math.hypot((x - 83) / 2, y - 4);
        if (d < 2.6) g.set(x, y, "█", KEYS[SUN + 1]);
        else if (d < 3.6 && clear > 0.6) g.set(x, y, "▒", KEYS[SUN]);
      }
    }
    if (bow > 0) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx) / 2, (y - cy) * 1.0) * 1.0;
      const band = (R0 - d) / 1.1;
      if (band < 0 || band >= 7) continue;
      const b = Math.floor(band);
      const ang = Math.atan2(cy - y, (x - cx) / 2);
      const reveal = clamp(bow * 1.6 - Math.abs(ang - Math.PI / 2) / (Math.PI / 2) * 0.6);
      if (reveal <= 0) continue;
      const strong = reveal > 0.6;
      g.set(x, y, strong ? "█" : reveal > 0.3 ? "▓" : "▒", KEYS[(strong ? BOWK : BOWD) + b]);
    }
    for (let y = 0; y < 12; y++) for (let x = 0; x < cols; x++) {
      const drift = t * 1.2;
      const c = fbm(x * 0.05 - drift * 0.05 * (1 + clear * 3), y * 0.2, 4, 7);
      const thr = 0.42 + clear * 0.2 + (y / 12) * 0.12;
      if (c > thr) {
        const v = clamp((c - thr) * 4 + clear * 0.5 - y * 0.03);
        g.set(x, y, v > 0.6 ? "█" : v > 0.3 ? "▓" : "▒", KEYS[CLOUD + Math.min(5, Math.floor(v * 4 + clear * 2))]);
      }
    }
    if (rain > 0.02) for (const [dx, ph, sp] of drops) {
      if (ph > rain) continue;
      const y = ((ph * 7 + t * sp * 1.5) % 1) * 26 + 6;
      const x = Math.round(dx - y * 0.2 - t * 2) % (cols + 20);
      const xx = x < 0 ? x + cols + 20 : x;
      if (y < hill[Math.min(cols - 1, Math.max(0, xx))]) { g.set(xx, y, "/", KEYS[RAIN + 1]); g.set(xx + 1, y - 1, "'", KEYS[RAIN]); }
    }
    for (let x = 0; x < cols; x++) for (let y = hill[x]; y < rows; y++) {
      const n = fbm(x * 0.1, y * 0.4, 2, 5);
      const v = clamp(0.4 + clear * 0.35 - (y - hill[x]) * 0.03 + (n - 0.5) * 0.6);
      g.set(x, y, y === hill[x] ? "▄" : n > 0.55 ? "▓" : "█", KEYS[HILL + Math.min(7, Math.floor(v * 8))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"snowfall":()=>{
/* snowfall: layered snow drifting over a pine valley at night, drifts slowly piling up. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#0a1230", "#1b2a5a", "#36508a", "#5f7cb2"], 12));
const MTN = add(gradient(["#3b4f7a", "#6d84b0", "#a8bad8"], 6));
const PINE = add(gradient(["#06140f", "#103024", "#1d4a36"], 4));
const SNOW = add(gradient(["#7f97c2", "#b4c6e4", "#e3ecfa", "#ffffff"], 8));
const FLAKE = add(["#6f85b5", "#b9c9ea", "#ffffff"]);

const meta = {
  slug: "snowfall",
  name: "Snowfall Valley",
  category: "weather",
  note: "Three layers of snow falling over a pine valley at night while the drifts slowly pile up.",
  tags: ["snow", "winter", "night", "wallpaper", "hero", "seasonal"],
  cols: 96, rows: 34, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█", LOW = " ▁▂▃▄▅▆▇█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(23);
  const mtn = Array.from({ length: cols }, (_, x) => 10 + Math.floor(fbm(x * 0.03, 1, 4, 3) * 9));
  const pines = Array.from({ length: 16 }, (_, i) => ({ x: Math.floor((i + 0.5) * cols / 16 + (r() - 0.5) * 4), h: 5 + Math.floor(r() * 7) }));
  const layers = [
    { n: 140, sp: 2.2, sway: 0.6, ch: ["·", "."], key: FLAKE },
    { n: 70, sp: 4.5, sway: 1.4, ch: ["•", "*"], key: FLAKE + 1 },
    { n: 32, sp: 8, sway: 2.4, ch: ["●", "*"], key: FLAKE + 2 },
  ].map((L) => ({ ...L, f: Array.from({ length: L.n }, () => [r() * cols, r() * (rows + 2), r() * TAU, 0.5 + r()]) }));
  const base = Array.from({ length: cols }, (_, x) => 3.2 + fbm(x * 0.05, 7, 3, 2) * 3);
  const pileShape = Array.from({ length: cols }, (_, x) => 1 + 3 * fbm(x * 0.07, 3, 3, 4));
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.03 + t * 0.03, y * 0.12, 3, 1);
      const v = clamp(0.2 + (y / rows) * 0.55 + (c - 0.5) * 0.7);
      g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3.2))], KEYS[SKY + Math.min(11, Math.floor(v * 12))]);
    }
    for (let x = 0; x < cols; x++) for (let y = mtn[x]; y < rows; y++) {
      const cap = y - mtn[x] < 2 + noise2(x * 0.3, 1) * 2;
      g.set(x, y, cap ? "█" : "▓", KEYS[MTN + (cap ? 5 : Math.min(4, Math.floor(noise2(x * 0.2, y * 0.4, 2) * 4)))]);
    }
    const pile = 0.5 - 0.5 * Math.cos((TAU * t) / 40);
    const hgt = base.map((b, x) => b + pile * pileShape[x]);
    const sy = rows - 4;
    for (const p of pines) for (let k = 0; k < p.h + 1; k++) {
      const y = sy - p.h + k;
      const hw = Math.floor(k * 0.6 - (k % 3) * 0.4);
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = dx === -hw || dx === hw;
        const snowy = edge && k % 3 === 2;
        g.set(p.x + dx, y, k === 0 ? "▲" : snowy ? "▀" : edge ? (dx < 0 ? "/" : "\\") : "▓", KEYS[snowy ? SNOW + 6 : PINE + Math.min(3, 1 + (dx > 0 ? 1 : 0) + (k % 3 === 0 ? 1 : 0))]);
      }
    }
    for (let x = 0; x < cols; x++) {
      const h = hgt[x];
      const top = rows - h;
      const ty = Math.floor(top);
      const frac = 1 - (top - ty);
      for (let y = ty + 1; y < rows; y++) {
        const dd = y - top;
        const v = clamp(0.95 - dd * 0.1 + (noise2(x * 0.4, y * 0.9, 5) - 0.5) * 0.4);
        g.set(x, y, v > 0.5 ? "█" : "▓", KEYS[SNOW + Math.min(7, Math.floor(v * 8))]);
      }
      g.set(x, ty, LOW[Math.max(1, Math.min(8, Math.round(frac * 8)))], KEYS[SNOW + 7]);
      if (noise2(x * 1.3, Math.floor(t * 3), 9) > 0.86) g.set(x, ty + 1, "*", KEYS[FLAKE + 2]);
    }
    for (const L of layers) for (const [fx, fy, ph, s] of L.f) {
      const y = (fy + t * L.sp * s) % (rows + 2) - 1;
      let x = (fx + t * 1.2 * s + Math.sin(t * 0.9 * s + ph) * L.sway) % cols;
      if (x < 0) x += cols;
      const xi = Math.floor(x);
      if (y >= rows - hgt[xi] - 0.3) continue;
      g.set(xi, y, L.ch[Math.sin(ph * 7) > 0.3 ? 1 : 0], KEYS[L.key]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sunrise-horizon":()=>{
/* sunrise-horizon: the sun rises over a flat sea horizon as the sky shifts from night to dawn to day. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TOPC = ["#04061a", "#141238", "#2c2a64", "#3e4c94", "#3a6ab4", "#3a82cc", "#3a8ad8"];
const LOWC = ["#0a0c26", "#3a1a4a", "#a03a5a", "#f07a3a", "#ffb060", "#f4d8a0", "#cfe6f4"];
const SEAT = ["#05081a", "#1a1430", "#4a2a4a", "#6a4050", "#4a6a8a", "#2e6a9a", "#1e5a90"];
const SEAB = ["#02040c", "#0a0a1c", "#1a1830", "#24304a", "#1e3e64", "#1a4a7a", "#164a80"];
const SKYK = TOPC.map((c, i) => add(gradient([c, LOWC[i]], 5)));
const SEAK = SEAT.map((c, i) => add(gradient([c, SEAB[i]], 3)));
const SUN = add(gradient(["#ff7a2a", "#ffb04a", "#ffe08a", "#fff8dc"], 4));
const STAR = add(["#e0e4ff"]);
const BAYER = [[0, 0.5], [0.75, 0.25]];

const meta = {
  slug: "sunrise-horizon",
  name: "Sunrise Horizon",
  category: "weather",
  note: "The sun climbs over a flat sea horizon while the sky shifts from deep night through dawn pinks to clear day.",
  tags: ["sunrise", "dawn", "sky", "sea", "hero", "wallpaper"],
  cols: 96, rows: 34, fps: 20,
  palette: palette(P),
};

const CYCLE = 26;
const SH = " ░▒▓█";
const h01 = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263, 1274126177); h ^= h >>> 15; return ((h >>> 0) % 1000) / 1000; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hz = 21, sx = 48;
  const r = rng(8);
  const stars = Array.from({ length: 60 }, () => [Math.floor(r() * cols), Math.floor(r() * 15), r() * TAU]);
  return (t) => {
    g.clear();
    const p = ((t + CYCLE * 0.2) % CYCLE) / CYCLE;
    const e = 0.5 - 0.5 * Math.cos(p * TAU);
    const sunY = hz + 5 - e * 19;
    const light = clamp(e * 1.15);
    const tf = light * 5.999;
    for (let y = 0; y < hz; y++) {
      for (let x = 0; x < cols; x++) {
        const c = fbm(x * 0.035 + t * 0.03, y * 0.2, 3, 3);
        const d = Math.hypot((x - sx) / 2, y - sunY);
        const glow = Math.exp(-d / 10) * clamp(1.3 - Math.abs(light - 0.45) * 1.6);
        const b = BAYER[y & 1][x & 1];
        const ti = Math.min(6, Math.floor(tf + b * 0.999));
        const hj = Math.pow(y / hz, 1.4 - light * 0.5) * 4 + glow * 2 + (c - 0.5) * 1.5;
        const j = Math.max(0, Math.min(4, Math.floor(hj + b)));
        const band = c > 0.62 && y > 3 && y < hz - 3;
        g.set(x, y, band ? "▓" : SH[1 + Math.min(2, Math.floor(c * 3))], KEYS[SKYK[ti] + j]);
      }
    }
    if (light < 0.45) for (const [x, y, ph] of stars) if (Math.sin(t * 1.4 + ph) > light * 3 - 0.5) g.set(x, y, light < 0.2 ? "*" : "·", KEYS[STAR]);
    const R = 5.5;
    for (let y = Math.floor(sunY - R); y <= sunY + R; y++) {
      if (y >= hz || y < 0) continue;
      for (let x = sx - 14; x <= sx + 14; x++) {
        const d = Math.hypot((x - sx) / 2, y - sunY);
        if (d < R / 2 + 0.6) g.set(x, y, "█", KEYS[SUN + Math.min(3, Math.floor((1 - d / (R / 2 + 0.6)) * 3 + light * 1.5))]);
        else if (d < R / 2 + 2 && light > 0.05) g.set(x, y, "▒", KEYS[SUN + 1]);
      }
    }
    for (let y = hz; y < rows; y++) {
      const depth = (y - hz) / (rows - hz);
      for (let x = 0; x < cols; x++) {
        const w = fbm(x * 0.08 - t * 0.2, y * 0.7 + t * 0.15, 3, 5);
        const b = BAYER[y & 1][x & 1];
        const ti = Math.min(6, Math.floor(tf + b * 0.999));
        const k = SEAK[ti] + Math.max(0, Math.min(2, Math.floor(depth * 2.5 + (w - 0.5) * 2 + b)));
        const beam = Math.exp(-(((x - sx) / (3 + depth * 9)) ** 2)) * clamp((sunY > hz - 1 ? 0 : 1) * (0.4 + light));
        const glint = beam * (0.5 + 0.5 * Math.sin(t * 3 + x * 0.7 + y * 1.9)) * (w > 0.45 ? 1 : 0.5);
        if (glint > 0.45) g.set(x, y, glint > 0.7 ? "=" : "-", KEYS[SUN + (glint > 0.7 ? 3 : 2)]);
        else g.set(x, y, w > 0.6 ? "≈" : w > 0.4 ? "~" : "▓", KEYS[k]);
      }
    }
    for (let x = 0; x < cols; x++) g.set(x, hz, "▀", KEYS[SKYK[Math.min(6, Math.floor(tf))] + 4]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tornado":()=>{
/* tornado: a twisting funnel cloud snaking across open plains, flinging dust and debris. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#121614", "#1e2622", "#2e3a34", "#465448", "#66745e"], 12));
const FUN = add(gradient(["#4a4e4a", "#686c66", "#8a8c84", "#aaac9e", "#c8c8b8", "#e8e6d6"], 12));
const DUST = add(gradient(["#3a2e20", "#6a5232", "#9a7a4a"], 4));
const FIELD = add(gradient(["#1e2a14", "#34481e", "#4e6428", "#6e7e34", "#8a8a40"], 8));
const DEB = add(["#2a1e14", "#7a5a3a", "#c8b48a"]);

const meta = {
  slug: "tornado",
  name: "Tornado",
  category: "weather",
  note: "A twisting tornado funnel snakes across open plains under a green storm sky, flinging dust and debris around its base.",
  tags: ["tornado", "storm", "weather", "wind", "dramatic", "wallpaper"],
  cols: 96, rows: 36, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const base = 9, ground = 28;
  const r = rng(19);
  const debris = Array.from({ length: 60 }, () => [r() * TAU, 3 + r() * 9, r() * 8, 1.5 + r() * 2.5, Math.floor(r() * 3)]);
  return (t) => {
    g.clear();
    const X = cols / 2 + Math.sin(t * 0.25) * 22 + Math.sin(t * 0.61) * 5;
    for (let y = 0; y < ground; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.04 + t * 0.08, y * 0.16, 4, 1);
      const swirl = y < base + 2 ? Math.exp(-Math.abs(x - X) / 25) * 0.3 : 0;
      const v = clamp(y < base + 2 ? 0.1 + c * 0.55 - swirl * 0.4 : 0.35 + (y - base) / ground * 0.35 + (c - 0.5) * 0.3);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(c * 4.2))], KEYS[SKY + Math.min(11, Math.floor(v * 12))]);
    }
    for (let x = 0; x < cols; x++) {
      const h = ground - 1 - Math.floor(noise2(x * 0.08, 1, 2) * 2);
      for (let y = h; y < ground; y++) g.set(x, y, "▄", KEYS[FIELD + 1]);
      if (x % 17 === 5) { g.set(x, h - 1, "▲", KEYS[FIELD]); g.set(x, h - 2, "▲", KEYS[FIELD]); }
    }
    for (let y = ground; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = (y - ground) / (rows - ground);
      const row = Math.sin((x - cols / 2) * 0.12 / (0.3 + d) + y * 2) > 0.3;
      const n = noise2(x * 0.2, y * 0.6, 4);
      g.set(x, y, row ? "▓" : "▒", KEYS[FIELD + Math.min(7, Math.floor(d * 4 + n * 3 + (row ? 1 : 0)))]);
    }
    for (let y = base; y < ground; y++) {
      const u = (y - base) / (ground - base);
      const w = 2.5 + Math.pow(1 - u, 1.25) * 14;
      const cx = X + Math.sin(u * 3.2 - t * 1.4) * 4 * u + (u - 0.5) * 6;
      for (let x = Math.floor(cx - w - 1); x <= cx + w + 1; x++) {
        const a = (x - cx) / w;
        if (Math.abs(a) > 1) continue;
        const ph = Math.asin(a) * 2 + y * 0.6 - t * 9;
        const band = 0.5 + 0.5 * Math.sin(ph);
        const n = noise2(x * 0.3, y * 0.5 - t * 2, 6);
        const edge = 1 - Math.abs(a);
        const v = clamp(0.2 + band * 0.45 + edge * 0.25 + (n - 0.5) * 0.3 + a * 0.15);
        const ch = edge < 0.15 ? (n > 0.5 ? "▒" : "░") : band > 0.66 ? "█" : band > 0.3 ? "▓" : "▒";
        g.set(x, y, ch, KEYS[FUN + Math.min(11, Math.floor(v * 12))]);
      }
    }
    const bx = X + 3;
    for (let y = ground - 9; y < ground + 4; y++) for (let x = Math.floor(bx - 22); x <= bx + 22; x++) {
      const d = Math.hypot((x - bx) / 2.4, (y - ground + 1) * 1.3);
      const n = fbm(x * 0.2 + t * 1.5, y * 0.5, 2, 8);
      if (d / 8 + (0.5 - n) * 0.8 < 1) g.set(x, y, n > 0.6 ? "▓" : "▒", KEYS[DUST + Math.min(3, Math.floor(n * 4))]);
    }
    for (const [a0, rad, h, sp, k] of debris) {
      const a = a0 + t * sp;
      const y = ground - 1 - h - Math.sin(t * 0.7 + a0) * 1.5;
      const x = bx + Math.cos(a) * rad * 1.6;
      if (Math.sin(a) < -0.2 && Math.abs(x - bx) < 6) continue;
      g.set(x, y, ["▪", "-", "·", "/"][Math.floor(a * 2) & 3], KEYS[DEB + k]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"waterfall":()=>{
/* waterfall: a tall waterfall pouring between mossy cliffs into a churning pool, mist and spray rising. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const ROCK = add(gradient(["#0e1012", "#1e2226", "#30363a", "#464e52", "#62686a"], 10));
const MOSS = add(gradient(["#1a3a16", "#2a5a1e", "#3e7a26", "#5a9a32"], 6));
const WATER = add(gradient(["#1a4a6a", "#2a6a8e", "#4a90b4", "#7ab8d4", "#b4dcec", "#eaf8ff"], 14));
const POOL = add(gradient(["#062030", "#0c3448", "#164c64", "#24687e"], 8));
const MIST = add(gradient(["#8ab4c8", "#c4e0ec", "#ffffff"], 3));
const SKY = add(gradient(["#6a9ac8", "#a4c8e4"], 3));

const meta = {
  slug: "waterfall",
  name: "Waterfall",
  category: "weather",
  note: "A tall waterfall pours between dark mossy cliffs into a churning pool, throwing up spray and drifting mist.",
  tags: ["waterfall", "water", "river", "forest", "wallpaper", "hero"],
  cols: 90, rows: 38, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const pool = 29, cx = 45;
  const r = rng(6);
  const spray = Array.from({ length: 110 }, () => [(r() - 0.5) * 2, r(), 0.6 + r() * 0.9, 3 + r() * 9]);
  const leftEdge = (y) => cx - 13 + Math.floor(fbm(y * 0.15, 1, 2, 3) * 4) - (y < 4 ? 3 - y : 0);
  const rightEdge = (y) => cx + 13 - Math.floor(fbm(y * 0.15, 5, 2, 3) * 4) + (y < 4 ? 3 - y : 0);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.12, y * 0.25, 4, 2);
      const crack = noise2(x * 0.5, y * 0.3, 7) > 0.78;
      const v = clamp(0.2 + n * 0.7 - Math.abs(x - cx) * 0.004);
      const mossy = fbm(x * 0.1, y * 0.2, 3, 9) > 0.58;
      if (mossy && !crack) g.set(x, y, n > 0.5 ? "▓" : "%", KEYS[MOSS + Math.min(5, Math.floor(v * 6))]);
      else g.set(x, y, crack ? "▒" : n > 0.55 ? "█" : "▓", KEYS[ROCK + Math.min(9, Math.floor(v * 10) - (crack ? 2 : 0))]);
    }
    for (let y = 0; y < 3; y++) for (let x = cx - 18; x <= cx + 18; x++) g.set(x, y, "▒", KEYS[SKY + y % 3]);
    for (let y = 0; y < pool + 1; y++) {
      const L = leftEdge(y), R = rightEdge(y);
      for (let x = L; x <= R; x++) {
        const a = (x - L) / (R - L);
        const streak = fbm(x * 0.55, y * 0.12 - t * 2.6, 3, 4);
        const fast = noise2(x * 1.1, y * 0.3 - t * 6, 8);
        const edge = Math.min(a, 1 - a);
        const v = clamp(0.35 + streak * 0.55 + fast * 0.2 + edge * 0.4 - (y < 3 ? 0 : 0) + (y / pool) * 0.15);
        const ch = v > 0.85 ? "█" : fast > 0.6 ? "│" : v > 0.65 ? "▓" : v > 0.5 ? "▒" : "|";
        g.set(x, y, ch, KEYS[WATER + Math.min(13, Math.floor(v * 14))]);
      }
      if (y === 2) for (let x = L; x <= R; x++) g.set(x, y, "▀", KEYS[WATER + 12]);
    }
    for (let y = pool; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx) / 2.5, (y - pool) * 1.5);
      const w = fbm(x * 0.1 + Math.sign(x - cx) * -t * 0.6, y * 0.6, 3, 5);
      const foam = clamp(1 - d / 14 + (w - 0.5) * 0.8);
      if (foam > 0.35) g.set(x, y, foam > 0.75 ? "█" : foam > 0.55 ? "▓" : "▒", KEYS[MIST + Math.min(2, Math.floor((foam - 0.35) * 5))]);
      else g.set(x, y, w > 0.58 ? "≈" : w > 0.45 ? "~" : "▓", KEYS[POOL + Math.min(7, Math.floor((w + (rows - y) * 0.02) * 8))]);
    }
    for (let y = pool - 7; y < pool + 3; y++) for (let x = cx - 26; x <= cx + 26; x++) {
      const m = fbm(x * 0.12 - t * 0.3, y * 0.3 + t * 0.4, 3, 6);
      const d = Math.hypot((x - cx) / 3, (y - pool) * 1.0);
      if (m > 0.5 + d * 0.035) g.set(x, y, m > 0.7 ? "▒" : "░", KEYS[MIST + (m > 0.65 ? 2 : 1)]);
    }
    for (const [ox, ph, sp, h] of spray) {
      const a = (t * sp + ph) % 1;
      const x = cx + ox * 14 + ox * a * 22;
      const y = pool - Math.sin(a * Math.PI) * h * 0.8;
      g.set(x, y, a < 0.5 ? "▒" : "░", KEYS[MIST + 2]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wind-grass":()=>{
/* wind-grass: a field of tall grass bending and shimmering as gusts roll across it. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#2f6fb8", "#5a96d6", "#94bfe8", "#d4e8f6"], 10));
const CLOUD = add(gradient(["#b8c8dc", "#e4ecf4", "#ffffff"], 3));
const HILL = add(gradient(["#3a6a4a", "#5a8a5a", "#80a866"], 4));
const BASE = add(gradient(["#0e2a10", "#1a4016", "#2a5a1c", "#3e7424"], 6));
const BLADE = add(gradient(["#2e6a1e", "#4c8a26", "#78aa34", "#a8c84c", "#d6e48a", "#f2f6c8"], 12));

const meta = {
  slug: "wind-grass",
  name: "Wind Through Grass",
  category: "weather",
  note: "A field of tall grass bends and shimmers silver as gusts of wind roll across it under a summer sky.",
  tags: ["grass", "wind", "field", "summer", "calm", "wallpaper"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const field = 12;
  const r = rng(31);
  const jit = Array.from({ length: cols * rows }, () => r());
  const hill = Array.from({ length: cols }, (_, x) => field - 1 - Math.floor(fbm(x * 0.03, 2, 3, 3) * 4));
  const gust = (x, y, t) => fbm(x * 0.035 - t * 0.55, y * 0.06 + t * 0.05, 3, 2);
  return (t) => {
    g.clear();
    for (let y = 0; y < field; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.045 - t * 0.12, y * 0.25, 4, 7);
      const v = clamp(0.2 + (y / field) * 0.6);
      if (c > 0.56) g.set(x, y, c > 0.66 ? "█" : c > 0.6 ? "▓" : "▒", KEYS[CLOUD + Math.min(2, Math.floor((c - 0.56) * 22))]);
      else g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]);
    }
    for (let x = 0; x < cols; x++) for (let y = hill[x]; y < field + 1; y++) g.set(x, y, "▓", KEYS[HILL + Math.min(3, y - hill[x])]);
    for (let y = field; y < rows; y++) for (let x = 0; x < cols; x++) {
      const G = gust(x, y, t);
      const v = clamp(0.2 + (G - 0.4) * 1.4 + ((y - field) / (rows - field)) * 0.25);
      g.set(x, y, v > 0.55 ? "▓" : "█", KEYS[BASE + Math.min(5, Math.floor(v * 6))]);
    }
    for (let y = field; y < rows; y++) {
      const d = (y - field) / (rows - field);
      const H = 1 + Math.floor(d * 6.5);
      const step = d < 0.3 ? 1 : 1;
      for (let x = -6; x < cols; x += step) {
        const j = jit[((x + 6) % cols) + y * cols];
        if (d < 0.5 && j < 0.3) continue;
        const bx = x + j * 0.9;
        const G = gust(bx, y, t);
        const bend = (G - 0.35) * 2.6 + Math.sin(t * 2.3 + x * 0.4 + y) * 0.12;
        const h = H * (0.75 + j * 0.5);
        for (let k = 1; k <= h; k++) {
          const u = k / h;
          const off = bend * u * u * h * 0.9;
          const slope = bend * 2 * u * 0.9;
          const ch = k >= h - 0.5 && j > 0.75 ? "'" : slope > 0.55 ? "/" : slope < -0.45 ? "\\" : slope > 0.25 ? ")" : "|";
          const lum = clamp(u * 0.55 + (G - 0.4) * 1.2 + d * 0.2);
          g.set(bx + off, y - k + 1, ch, KEYS[BLADE + Math.min(11, Math.floor(lum * 12))]);
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
