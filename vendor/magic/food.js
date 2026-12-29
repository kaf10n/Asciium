// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"boiling-pasta-pot":()=>{
/* boiling-pasta-pot: a big pot at a rolling boil, spaghetti swirling as a wooden spoon stirs, bubbles bursting and steam pouring up. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#1a1e22", "#262c32", "#343c44", "#46505a"], 5));
const POT = add(gradient(["#22262c", "#3e444c", "#646c78", "#98a2ae", "#d0d8e2", "#ffffff"], 8));
const WATER = add(gradient(["#3a5a64", "#5a8088", "#86aab0", "#b8d4d8", "#eef8fa"], 6));
const PASTA = add(["#c8a040", "#ecca6a", "#fff0b0"]);
const SPOON = add(["#5a3014", "#9a5e2a", "#d0965a"]);
const STOVE = add(["#08080a", "#18181c", "#2a2a30"]);
const FLAME = add(["#1a3aa8", "#3a7aff", "#a8d8ff"]);
const STEAM = add(gradient(["#4a5458", "#7e8a8e", "#b8c2c4", "#eef2f2"], 5));

const meta = {
  slug: "boiling-pasta-pot",
  name: "Boiling Pasta Pot",
  category: "food",
  note: "A big steel pot at a rolling boil, spaghetti swirling as a wooden spoon stirs, bubbles bursting across the surface and steam pouring up.",
  tags: ["pasta", "cooking", "kitchen", "steam", "dinner", "food"],
  cols: 76, rows: 38, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(13);
  const cx = 38, sy = 17, rx = 26, ry = 6.2, potBot = 31, stoveY = 32;
  const bubbles = Array.from({ length: 30 }, () => ({ a: R() * TAU, r: Math.sqrt(R()) * 0.85, per: 0.6 + R() * 1.1, ph: R() }));
  const strands = Array.from({ length: 9 }, (_, i) => ({ r: 0.2 + (i / 9) * 0.65, a: R() * TAU, len: 1.4 + R() * 1.2, w: R() * 3 }));
  const dens = new Float32Array(cols * sy);
  return (t) => {
    const swirl = t * 0.9;
    // dark tiled kitchen wall
    for (let y = 0; y < stoveY; y++) for (let x = 0; x < cols; x++) {
      const grout = y % 4 === 3 || x % 8 === 0;
      const v = clamp(0.3 + fbm(x * 0.05, y * 0.1, 2) * 0.4 - (grout ? 0.2 : 0));
      g.set(x, y, grout ? "▒" : "█", KEYS[WALL + Math.min(4, Math.floor(v * 5))]);
    }
    for (let y = stoveY; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === stoveY ? "▀" : "█", KEYS[STOVE + (y === stoveY ? 2 : y === stoveY + 1 ? 1 : 0)]);
    for (let x = cx - 18; x <= cx + 18; x++) {
      const f = noise2(x * 0.6, t * 6, 2);
      g.set(x, stoveY - 1, f > 0.55 ? "▲" : "█", KEYS[FLAME + (f > 0.6 ? 2 : f > 0.35 ? 1 : 0)]);
    }
    // pot body
    for (let y = sy; y < potBot; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const u = (x - cx) / rx;
      let v = clamp(Math.sqrt(1 - u * u) * 0.55 + 0.25 - u * 0.25 - (y - sy) * 0.005);
      if (Math.abs(u + 0.55) < 0.05) v = 1;
      g.set(x, y, "█", KEYS[POT + Math.min(7, Math.floor(v * 8))]);
    }
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) g.set(cx + s * (rx + 1 + k), sy + 3, "█", KEYS[POT + 1]);
    // the water surface: rolling boil with swirling spaghetti
    for (let y = Math.floor(sy - ry); y <= Math.ceil(sy + ry); y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - sy) / ry;
      const e = nx * nx + ny * ny;
      if (e > 1) continue;
      if (e > 0.84) { g.set(x, y, "█", KEYS[POT + (y < sy ? 3 : 6)]); continue; }
      const a = Math.atan2(ny, nx), r = Math.sqrt(e);
      const churn = fbm(nx * 4 + t * 0.6, ny * 4 - t * 0.9, 2);
      let k = WATER + Math.min(5, Math.floor(clamp(0.3 + churn * 0.5 - ny * 0.15) * 6));
      // spaghetti: arcs sweeping round with the swirl
      for (const s of strands) {
        let da = ((a - s.a - swirl + Math.PI) % TAU + TAU) % TAU - Math.PI;
        if (da > 0 && da < s.len && Math.abs(r - s.r - Math.sin(da * 3 + s.w + t) * 0.05) < 0.035) { k = PASTA + (da < 0.3 ? 2 : 1); break; }
      }
      g.set(x, y, "█", KEYS[k]);
    }
    // bubbles swelling and bursting
    for (const b of bubbles) {
      const ph = ((t / b.per + b.ph) % 1);
      const x = Math.round(cx + Math.cos(b.a + swirl * 0.5) * b.r * rx * 0.92), y = Math.round(sy + Math.sin(b.a + swirl * 0.5) * b.r * ry * 0.92);
      if (ph < 0.8) {
        g.set(x, y, "█", KEYS[WATER + 5]);
        if (ph > 0.3) { g.set(x + 1, y, "█", KEYS[WATER + 4]); g.set(x - 1, y, "█", KEYS[WATER + 3]); }
      } else g.set(x, y - 1, "°", KEYS[WATER + 5]);
    }
    // wooden spoon circling the pot
    const sa = swirl, tipX = cx + Math.cos(sa) * rx * 0.45, tipY = sy + Math.sin(sa) * ry * 0.45;
    const hx = tipX + 14 + Math.cos(sa) * 4, hy = tipY - 14;
    g.line(tipX, tipY, hx, hy, "█", KEYS[SPOON + 1]);
    g.line(tipX + 1, tipY, hx + 1, hy, "▓", KEYS[SPOON + 2]);
    for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) < 3) g.set(Math.round(tipX) + x, Math.round(tipY) + y, "█", KEYS[SPOON + (x < 0 ? 2 : 0)]);
    // heavy steam pouring up and drifting
    dens.fill(0);
    const sb = Math.floor(sy - ry) + 1;
    for (let y = 0; y < sb; y++) {
      const hgt = (sb - y) / sb;
      for (let k = 0; k < 5; k++) {
        const xc = cx - 18 + k * 9 + Math.sin(y * 0.3 + t * 1.4 + k * 1.7) * (1 + hgt * 4) + (noise2(y * 0.15 + t * 0.5, k * 2, 6) - 0.5) * 9 * hgt + hgt * 5;
        const w = 2 + hgt * 4;
        for (let x = Math.max(0, Math.floor(xc - w * 2.2)); x <= Math.min(cols - 1, xc + w * 2.2); x++)
          dens[x + y * cols] += Math.exp(-(((x - xc) / w) ** 2)) * (0.5 + 0.5 * noise2(x * 0.22, y * 0.45 + t * 2.4, k)) * (1 - hgt * 0.75);
      }
    }
    for (let i = 0; i < cols * sb; i++) if (dens[i] > 0.2) {
      const v = clamp(dens[i] * 0.9);
      g.set(i % cols, (i / cols) | 0, v > 0.65 ? "▓" : v > 0.4 ? "▒" : "░", KEYS[STEAM + Math.min(4, Math.floor(v * 5))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bubble-tea-pearls":()=>{
/* bubble-tea-pearls: a tall cup of milk tea, tapioca pearls being sucked up a fat straw while ice bobs and condensation runs down. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#1e3a3e", "#2a5054", "#3a6a6a", "#4e8a82", "#6aa898"], 7));
const TEA = add(gradient(["#7a4a28", "#a06a40", "#c4905e", "#dcb084", "#eed0a8"], 8));
const PEARL = add(["#0e0604", "#24120a", "#4a2a18", "#8a6048"]);
const CUP = add(["#a8c4c8", "#d8eef0", "#ffffff"]);
const STRAW = add(["#8a1a4a", "#d03a7a", "#ff7ab0", "#ffc0dc"]);
const ICE = add(["#b8dce4", "#e4f6fa", "#ffffff"]);
const LID = add(["#c8d8dc", "#eef8fa"]);
const TABLE = add(gradient(["#3a2418", "#5e3c26", "#845a3a"], 4));

const meta = {
  slug: "bubble-tea-pearls",
  name: "Bubble Tea Pearls",
  category: "food",
  note: "A tall cup of brown sugar milk tea, tapioca pearls sucked one by one up a fat pink straw while ice bobs and condensation runs down the cup.",
  tags: ["bubble tea", "boba", "drink", "cafe", "cute", "loader"],
  cols: 58, rows: 40, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(9);
  const cx = 29, top = 9, bot = 35, tableY = 36;
  const pearls = [];
  for (let i = 0; i < 46; i++) pearls.push([R(), R(), R() * 6.28]);
  const drops = Array.from({ length: 7 }, () => [R() < 0.5 ? -1 : 1, R() * 0.8, 3 + R() * 5, R()]);
  const halfW = (y) => 11 - (y - top) * 0.12;
  // straw path: tilts in from upper right, down to the pearls
  const straw = (f) => [cx + 12 - f * 13, 0 + f * (bot - 3)];
  return (t) => {
    // teal cafe backdrop and table
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < tableY) {
        const stripe = Math.floor(x / 4) % 2;
        const v = clamp(0.3 + stripe * 0.18 + Math.exp(-Math.hypot((x - 12) / 22, (y - 6) / 14)) * 0.4 + (fbm(x * 0.2, y * 0.2, 2) - 0.5) * 0.1);
        g.set(x, y, "█", KEYS[BG + Math.min(6, Math.floor(v * 7))]);
      } else g.set(x, y, y === tableY ? "▀" : "█", KEYS[TABLE + (y === tableY ? 3 : y > tableY + 1 ? 0 : 1)]);
    }
    // cup body with tea, a brown sugar streak and pearls at the bottom
    const level = top + 3;
    for (let y = top; y <= bot; y++) {
      const w = halfW(y);
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        if (Math.abs(u) > 0.92 || y === bot) { g.set(x, y, "█", KEYS[CUP + (u < 0 ? 2 : 1)]); continue; }
        if (y < level) { g.set(x, y, "▒", KEYS[CUP]); continue; }
        const streak = Math.sin(x * 0.5 + y * 0.35 + Math.sin(y * 0.2 + t * 0.4) * 2) > 0.7 && y > level + 6;
        let v = clamp(0.55 + (1 - Math.abs(u)) * 0.2 - u * 0.15 - (y - level) * 0.008 + (fbm(x * 0.2, y * 0.2 + t * 0.1, 2) - 0.5) * 0.3);
        if (streak) v -= 0.4;
        if (Math.abs(u + 0.7) < 0.06) v = 1;
        g.set(x, y, "█", KEYS[TEA + Math.min(7, Math.max(0, Math.floor(v * 8)))]);
      }
    }
    // pearls jostling at the bottom
    for (const [a, b, ph] of pearls) {
      const y = bot - 1 - Math.floor(b * 5) + Math.round(Math.sin(t * 1.5 + ph) * 0.4);
      const w = halfW(y) - 1.5;
      const x = Math.round(cx - w + a * w * 2 + Math.sin(t * 1.1 + ph) * 0.6);
      g.set(x, y, "█", KEYS[PEARL + (Math.sin(ph + t) > 0.3 ? 1 : 0)]);
      g.set(x + 1, y, "█", KEYS[PEARL + (Math.sin(ph) > 0.5 ? 3 : 2)]);
    }
    // ice cubes bobbing near the top
    for (const [ix, ph] of [[cx - 7, 0], [cx + 1, 2], [cx + 6, 4.1]]) {
      const iy = level + Math.round(1 + Math.sin(t * 1.3 + ph) * 0.8);
      const ixx = ix + Math.round(Math.sin(t * 0.7 + ph) * 1);
      for (let y = iy; y < iy + 3; y++) for (let x = ixx; x < ixx + 5; x++) g.set(x, y, "█", KEYS[ICE + (y === iy || x === ixx ? 2 : (x + y) % 2)]);
    }
    // domed lid
    for (let y = top - 4; y <= top; y++) for (let x = cx - 13; x <= cx + 13; x++) {
      const d = Math.hypot((x - cx) / 12.5, (y - top) / 4.5);
      if (y === top && Math.abs(x - cx) <= 12) { g.set(x, y, "█", KEYS[LID + 1]); continue; }
      if (d < 1 && d > 0.85) g.set(x, y, "█", KEYS[LID + (x < cx ? 1 : 0)]);
      else if (d < 0.85) g.set(x, y, "▓", KEYS[LID]);
    }
    // straw with pearls racing up it
    const sp = [];
    for (let i = 0; i <= 80; i++) { const f = i / 80; const [x, y] = straw(f); if (y < bot - 1) sp.push([x, y, f]); }
    for (const [x, y] of sp) {
      g.set(x - 1, y, "█", KEYS[STRAW + 1]);
      g.set(x, y, "█", KEYS[STRAW + 2]);
      g.set(x + 1, y, "█", KEYS[STRAW + 0]);
    }
    for (let k = 0; k < 4; k++) {
      const a = ((t * 0.55 + k / 4) % 1);
      const [x, y] = straw(1 - a);
      if (y < bot - 1 && y >= 0) { g.set(x, y, "█", KEYS[PEARL + 1]); g.set(x - 1, y, "▓", KEYS[PEARL + 3]); }
    }
    // condensation drops sliding down the outside
    for (const [side, h, per, ph] of drops) {
      const a = ((t / per + ph) % 1);
      const y = Math.round(top + 2 + h * 6 + a * (bot - top - 6));
      const x = Math.round(cx + side * (halfW(y) - 0.2));
      g.set(x, y, "█", KEYS[CUP + 2]);
      if (y - 1 > top) g.set(x, y - 1, "▓", KEYS[CUP + 1]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"burger-assembly":()=>{
/* burger-assembly: a burger builds itself layer by layer, patty, cheese, lettuce, tomato and a sesame bun dropping onto the stack. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#3a0e0a", "#5e1a10", "#862a14", "#b0421c"], 6));
const BOARD = add(gradient(["#3a1e0a", "#6a3a18", "#9a5e2c", "#c4884a"], 5));
const BUN = add(gradient(["#7a3a0e", "#b4641e", "#dc9234", "#f2bc5a", "#fce0a0"], 8));
const SEED = add(["#fff6dc", "#e8d8b0"]);
const PATTY = add(gradient(["#1e0a04", "#3e1a0a", "#6a2e14", "#8e4420"], 5));
const CHEESE = add(["#e88a10", "#ffb42a", "#ffd65a"]);
const LETTUCE = add(["#2a6a1a", "#4ea42a", "#8ad84a"]);
const TOMATO = add(["#8a1210", "#d42a1e", "#ff6a4a"]);
const ONION = add(["#a86a9a", "#e8c8e0"]);
const STEAM = add(["#8a6a62", "#c8b4ac", "#f4ece8"]);

const meta = {
  slug: "burger-assembly",
  name: "Burger Stack Build",
  category: "food",
  note: "A burger builds itself on a wooden board, patty, melting cheese, lettuce, tomato, onion and a sesame bun dropping onto the stack one by one.",
  tags: ["burger", "fast food", "diner", "food", "loader", "hero"],
  cols: 72, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 11;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(5);
  const seeds = Array.from({ length: 16 }, () => [R() * 1.6 - 0.8, R() * 0.7 + 0.1]);
  const boardY = 33, cx0 = 36, W = 20;
  // layers bottom to top: kind, thickness, start time
  const layers = [
    ["bottom", 3, 0.3], ["patty", 3, 1.1], ["cheese", 1, 1.9], ["lettuce", 1, 2.6],
    ["tomato", 2, 3.3], ["onion", 1, 4.0], ["top", 7, 4.8],
  ];
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const slide = p > 9.6 ? smooth((p - 9.6) / 1.4) : 0;
    const cx = Math.round(cx0 - slide * 62);
    // diner backdrop and board
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < boardY - 2) {
        const chk = (Math.floor(x / 4) + Math.floor(y / 2)) % 2;
        const v = clamp(0.15 + chk * 0.35 + Math.exp(-Math.hypot((x - 36) / 34, (y - 14) / 16)) * 0.4);
        g.set(x, y, y === 9 ? "▀" : "█", KEYS[y === 9 ? BOARD + 4 : BG + Math.min(5, Math.floor(v * 6))]);
      } else {
        const v = clamp(0.35 + fbm(x * 0.04, y * 1.1, 2) * 0.5 - (y - boardY) * 0.06);
        g.set(x, y, y === boardY - 2 ? "▄" : "█", KEYS[BOARD + Math.min(4, Math.floor(v * 5))]);
      }
    }
    let base = boardY - 2;
    for (const [kind, th, t0] of layers) {
      if (p < t0) break;
      const f = clamp((p - t0) / 0.4);
      const settle = f >= 1 ? Math.max(0, Math.sin((p - t0 - 0.4) * 16) * Math.exp(-(p - t0 - 0.4) * 7) * 1.2) : 0;
      const yb = Math.round(f < 1 ? base - (1 - f * f) * 26 : base - settle);
      const draw = (x, y, k, ch = "█") => g.set(x, y, ch, KEYS[k]);
      for (let j = 0; j < th; j++) {
        const y = yb - j;
        let w = W;
        if (kind === "bottom") w = W - (j === 0 ? 2 : 0);
        if (kind === "patty") w = W + 1 - (j === 0 || j === th - 1 ? 1 : 0);
        if (kind === "top") w = Math.round(W * Math.sqrt(Math.max(0, 1 - (j / th) ** 2)) + (j === 0 ? 0 : 0.5));
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / Math.max(1, w);
          if (kind === "bottom") draw(x, y, BUN + (j === th - 1 ? 7 : clamp(0.6 - u * 0.25 - (j === 0 ? 0.3 : 0)) * 6 | 0));
          else if (kind === "patty") {
            const n = noise2(x * 0.7, y * 1.3, 4);
            draw(x, y, PATTY + Math.min(4, Math.floor(clamp(n * 0.9 + (j === th - 1 ? 0.25 : 0) - u * 0.1) * 5)));
          } else if (kind === "cheese") draw(x, y, CHEESE + (u < -0.3 ? 2 : 1));
          else if (kind === "lettuce") draw(x - 1 + Math.round(Math.sin(x * 0.9) * 1), y + (Math.sin(x * 1.3) > 0.4 ? 1 : 0), LETTUCE + (Math.sin(x * 0.7) > 0 ? 2 : 1));
          else if (kind === "tomato") draw(x, y, TOMATO + (j === th - 1 ? 2 : (x % 7 === 0 ? 0 : 1)));
          else if (kind === "onion") { if (x % 5 !== 0) draw(x, y, ONION + ((x % 5) % 2)); }
          else if (kind === "top") {
            const lit = clamp(Math.sqrt(Math.max(0, 1 - u * u)) * 0.5 + (j / th) * 0.3 - u * 0.25 + 0.25);
            draw(x, y, BUN + Math.min(7, Math.floor(lit * 8)));
          }
        }
        // cheese drapes over the patty edge as it melts
        if (kind === "cheese" && f >= 1) {
          const m = clamp((p - t0 - 0.4) / 1.6);
          for (const [dx, len] of [[-W + 1, 2], [-W + 6, 3], [W - 4, 2], [W - 1, 3], [-4, 2], [6, 2]]) {
            for (let k = 1; k <= Math.round(m * len); k++) draw(cx + dx, y + k, CHEESE + (k === Math.round(m * len) ? 0 : 1));
          }
        }
      }
      if (kind === "top") {
        for (const [u, v] of seeds) {
          const y = yb - Math.round(v * (th - 1));
          const lim = Math.sqrt(Math.max(0, 1 - (v * v))) * 0.85;
          if (Math.abs(u) < lim) draw(Math.round(cx + u * W), y, SEED + (u > 0.3 ? 1 : 0));
        }
      }
      if (f >= 1) base = (f >= 1 ? base : yb) - th;
    }
    // steam rising off the hot patty
    if (p > 1.5 && p < 9.6) for (let k = 0; k < 12; k++) {
      const a = (t * 0.4 + k / 12) % 1;
      const x = cx - 15 + (k * 11) % 31 + Math.sin(a * 6 + k) * 2;
      const y = base - 1 - a * 12;
      if (y > 0) g.set(x, y, a < 0.35 ? "▒" : "░", KEYS[STEAM + (a < 0.4 ? 2 : a < 0.7 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cake-icing-turntable":()=>{
/* cake-icing-turntable: a layer cake spins on a turntable as a spatula smooths pink icing round its side, then rosettes are piped along the top. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#7ac0b0", "#94d0c0", "#b0e0d2", "#ccefe4"], 5));
const TABLE = add(gradient(["#c89a6a", "#e0b88a", "#f2d4ac"], 3));
const STAND = add(["#a8b0b8", "#d8e0e8", "#ffffff", "#7a8490"]);
const SPONGE = add(gradient(["#a8641e", "#d0903a", "#ecbc66", "#f8dc96"], 5));
const ICING = add(gradient(["#d0507a", "#ee7a9e", "#ffa4c0", "#ffcadc", "#fff0f6"], 7));
const CREAM = add(["#f4e8dc", "#fffaf4", "#ffffff"]);
const BERRY = add(["#8a0a1a", "#e02a3a", "#ff7a7a"]);
const STEEL = add(["#6a7280", "#b4bcc8", "#f0f4f8"]);
const HANDLE = add(["#2a1a10", "#5a3a22"]);

const meta = {
  slug: "cake-icing-turntable",
  name: "Cake Icing Turntable",
  category: "food",
  note: "A layer cake turns on a cake stand as a steel spatula smooths pink icing around its side, then cream rosettes and berries appear along the top.",
  tags: ["cake", "baking", "dessert", "birthday", "food", "loader"],
  cols: 66, rows: 36, fps: 24,
  palette: palette(P),
};

const PER = 15, W = 1.0;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = 16, topY = 12, ry = 3.4, baseY = 26, tableY = 32;
  const thS = 1.15;            // spatula angle on screen (front right)
  const T0 = 1.2;              // icing starts
  const NR = 14;               // rosettes
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const slideIn = p < 1 ? 1 - smooth(p) : 0, slideOut = p > 14 ? smooth(p - 14) : 0;
    const cx = Math.round(33 - slideIn * 50 + slideOut * 50);
    const rot = W * t;
    const cover = clamp(W * (p - T0) / TAU) * TAU;
    const lamS0 = thS - W * (t - (p - T0));            // spatula longitude when icing began
    const piping = p > 7.8 && p < 13;
    const nRos = p < 7.8 ? 0 : Math.min(NR, Math.floor((p - 7.8) / 0.35));
    const iced = (lam) => cover > 0 && ((((lamS0 - lam) % TAU) + TAU) % TAU) <= cover;
    // mint kitchen and a wooden table
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < tableY) {
        const v = clamp(0.35 + Math.exp(-Math.hypot((x - 33) / 30, (y - 12) / 14)) * 0.5 + (fbm(x * 0.06, y * 0.12, 2) - 0.5) * 0.25);
        g.set(x, y, v > 0.6 ? "█" : "▓", KEYS[WALL + Math.min(4, Math.floor(v * 5))]);
      } else g.set(x, y, y === tableY ? "▀" : "█", KEYS[TABLE + (y === tableY ? 2 : (x + y * 3) % 11 === 0 ? 0 : 1)]);
    }
    // turntable: pedestal and a spinning plate with tick marks
    for (let y = baseY + 2; y < tableY; y++) { const w = y === tableY - 1 ? 9 : 3; for (let x = cx - w; x <= cx + w; x++) g.set(x, y, "█", KEYS[STAND + (x < cx ? 1 : 0)]); }
    for (let y = baseY; y <= baseY + 2; y++) for (let x = cx - R - 4; x <= cx + R + 4; x++) {
      const u = (x - cx) / (R + 4);
      if (Math.abs(u) > 1) continue;
      const th = Math.asin(u), lam = th - rot;
      const tick = y === baseY + 1 && Math.abs(Math.sin(lam * 6)) < 0.18;
      g.set(x, y, "█", KEYS[tick ? STAND + 3 : STAND + (y === baseY + 2 ? 0 : u < 0 ? 2 : 1)]);
    }
    // cake side: sponge with crumb, pink icing where the spatula has passed
    for (let y = topY; y < baseY; y++) for (let x = cx - R; x <= cx + R; x++) {
      const u = (x - cx) / R;
      const th = Math.asin(clamp(u, -1, 1)), lam = th - rot;
      const below = y - topY > ry * Math.sqrt(Math.max(0, 1 - u * u)) - 0.5;
      if (!below) continue;
      const shade = Math.sqrt(1 - u * u) * 0.5 + 0.3 - u * 0.25;
      if (iced(lam)) {
        const streak = Math.sin(lam * 9 + y * 0.2) * 0.06;
        g.set(x, y, "█", KEYS[ICING + Math.min(6, Math.floor(clamp(shade + streak) * 7))]);
      } else {
        const layer = (y - topY) % 5 === 4;
        const crumb = Math.sin(lam * 23 + y * 3.1) > 0.7;
        g.set(x, y, "█", KEYS[layer ? CREAM : SPONGE + Math.min(4, Math.floor(clamp(shade + (crumb ? 0.25 : 0)) * 5))]);
      }
    }
    // iced top
    for (let y = Math.floor(topY - ry); y <= Math.ceil(topY + ry); y++) for (let x = cx - R; x <= cx + R; x++) {
      const e = ((x - cx) / R) ** 2 + ((y - topY) / ry) ** 2;
      if (e <= 1) g.set(x, y, "█", KEYS[ICING + (e > 0.75 ? 4 : 5 + (x < cx ? 1 : 0))]);
    }
    // rosettes piped round the rim, turning with the cake
    for (let k = 0; k < nRos; k++) {
      const lam = -k * (TAU / NR) + 0.4;
      const th = lam + rot;
      const s = Math.sin(th), c = Math.cos(th);
      const x = Math.round(cx + s * (R - 2)), y = Math.round(topY + c * (ry - 0.6));
      g.set(x, y - 1, "█", KEYS[CREAM + 2]); g.set(x - 1, y, "█", KEYS[CREAM + 1]); g.set(x, y, "█", KEYS[CREAM + 2]); g.set(x + 1, y, "█", KEYS[CREAM]);
      if (k % 2 === 0) g.set(x, y - 2, "█", KEYS[BERRY + (c > 0 ? 2 : 1)]);
    }
    // spatula pressed against the side
    if (p > T0 - 0.4 && p < 7.6) {
      const sx = Math.round(cx + Math.sin(thS) * R) + 1;
      for (let y = topY + 2; y < baseY; y++) g.set(sx, y, "█", KEYS[STEEL + (y % 3 === 0 ? 2 : 1)]);
      g.line(sx, topY + 2, sx + 8, topY - 7, "█", KEYS[STEEL + 0]);
      g.line(sx + 8, topY - 7, sx + 13, topY - 12, "█", KEYS[HANDLE + 1]);
      g.line(sx + 9, topY - 7, sx + 14, topY - 12, "▓", KEYS[HANDLE]);
    }
    // piping bag over the rim
    if (piping) {
      const lam = -Math.min(NR - 1, nRos) * (TAU / NR) + 0.4, th = lam + rot;
      const bx = Math.round(cx + Math.sin(th) * (R - 2)), by = Math.round(topY + Math.cos(th) * (ry - 0.6)) - 3;
      for (let j = 0; j < 8; j++) {
        const w = Math.floor(j / 2.2);
        for (let x = -w; x <= w; x++) g.set(bx + x + Math.floor(j * 0.6), by - j, "█", KEYS[j === 0 ? STEEL + 2 : CREAM + (x < 0 ? 2 : 0)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"chocolate-fountain":()=>{
/* chocolate-fountain: a three tier fountain with sheets of melted chocolate cascading down, a strawberry on a skewer dipped in and pulled out coated. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#140806", "#24100a", "#38180e", "#4e2414"], 5));
const CHOC = add(gradient(["#1e0a04", "#3a1608", "#5a260e", "#7e3a18", "#a85a2a", "#d08a50"], 8));
const STEEL = add(gradient(["#3a3e44", "#6a7078", "#a0a8b2", "#d8dee6", "#ffffff"], 6));
const BERRY = add(["#7a0a14", "#d0202e", "#ff5a5a", "#3a7a1a", "#fff0c0"]);
const STICK = add(["#a8865a", "#e0c08a"]);
const CLOTH = add(gradient(["#3a0a14", "#5a1420", "#7a1e2c"], 3));

const meta = {
  slug: "chocolate-fountain",
  name: "Chocolate Fountain",
  category: "food",
  note: "Sheets of melted chocolate cascade down a three tier steel fountain into a swirling basin while a strawberry on a skewer is dipped in and pulled out coated.",
  tags: ["chocolate", "dessert", "party", "fondue", "food", "wallpaper"],
  cols: 66, rows: 40, fps: 24,
  palette: palette(P),
};

const PER = 7;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 30;
  const tiers = [{ y: 9, r: 6 }, { y: 17, r: 11 }, { y: 25, r: 16 }];
  const basin = { y: 33, r: 24 };
  const sheet = (x, y, t) => {
    const s = Math.sin(x * 1.1 + Math.sin(x * 0.37) * 2) * 0.5 + Math.sin((y - t * 11) * 0.7 + x * 1.9) * 0.5;
    return CHOC + Math.min(7, Math.max(0, Math.floor(3 + s * 3)));
  };
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    // warm dim room, tablecloth
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < 34) {
        const v = clamp(0.2 + Math.exp(-Math.hypot((x - cx) / 28, (y - 18) / 18)) * 0.6 + fbm(x * 0.07, y * 0.12, 2) * 0.15);
        g.set(x, y, v > 0.55 ? "▓" : "▒", KEYS[BG + Math.min(4, Math.floor(v * 5))]);
      } else g.set(x, y, "█", KEYS[CLOTH + ((x + y) % 4 === 0 ? 0 : y === 34 ? 2 : 1)]);
    }
    // basin with a swirling pool
    for (let y = basin.y - 3; y <= basin.y + 3; y++) for (let x = cx - basin.r; x <= cx + basin.r; x++) {
      const nx = (x - cx) / basin.r, ny = (y - basin.y) / 3;
      const e = nx * nx + ny * ny;
      if (e > 1) continue;
      if (e > 0.8 || y > basin.y + 1) { g.set(x, y, "█", KEYS[STEEL + (x < cx ? 3 : 2)]); continue; }
      const sw = Math.sin(Math.atan2(ny, nx) * 3 - t * 2 + Math.sqrt(e) * 6);
      g.set(x, y, "█", KEYS[CHOC + (sw > 0.6 ? 5 : sw > 0 ? 3 : 2)]);
    }
    for (let y = basin.y + 4; y <= basin.y + 5; y++) for (let x = cx - 7; x <= cx + 7; x++) g.set(x, y, "█", KEYS[STEEL + (x < cx ? 3 : 1)]);
    // central column
    for (let y = 2; y < basin.y - 2; y++) for (let x = cx - 1; x <= cx + 1; x++) g.set(x, y, "█", KEYS[STEEL + (x === cx - 1 ? 4 : x === cx ? 2 : 1)]);
    // tiers and falling sheets beneath them
    tiers.forEach((tr, i) => {
      const next = i < 2 ? tiers[i + 1].y - 1 : basin.y - 2;
      for (let y = tr.y + 1; y <= next; y++) {
        const w = tr.r + 1 + (y - tr.y) * 0.35;
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
          const u = (x - cx) / w;
          if (Math.abs(u) > 1) continue;
          const k = sheet(x, y, t);
          g.set(x, y, "█", KEYS[Math.abs(u) > 0.92 ? CHOC + 1 : k]);
        }
      }
      // the tier dish, chocolate brimming over its lip
      for (let y = tr.y - 1; y <= tr.y; y++) for (let x = cx - tr.r - 1; x <= cx + tr.r + 1; x++) {
        const u = (x - cx) / (tr.r + 1);
        g.set(x, y, "█", KEYS[y === tr.y ? STEEL + (u < 0 ? 4 : 2) : CHOC + (Math.sin(x * 0.8 - t * 3) > 0.3 ? 5 : 4)]);
      }
    });
    // crown at the top, chocolate welling out
    for (let y = 2; y <= 7; y++) {
      const w = y < 4 ? 2 : 3 + (y - 4) * 0.4;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) g.set(x, y, "█", KEYS[y < 4 ? CHOC + 5 : sheet(x, y, t)]);
    }
    g.set(cx, 1, "▄", KEYS[CHOC + 6]);
    // strawberry on a skewer: dipped into the lower curtain and pulled back out coated
    const dip = smooth(clamp(p / 1.6)) * (1 - smooth(clamp((p - 3.2) / 1.6)));
    const coated = p > 2.2;
    const drip = coated ? clamp((p - 3.2) / 3.8) : 0;
    const bx = Math.round(lerp(cols + 4, cx + 15, dip)), by = 21 + Math.round(Math.sin(p * 1.4) * 0.6);
    g.line(bx + 3, by, cols, by - 6, "█", KEYS[STICK]);
    for (let y = by - 2; y <= by + 2; y++) for (let x = bx - 4; x <= bx + 4; x++) {
      const d = Math.hypot((x - bx) / 4.2, (y - by) / 2.4) + Math.max(0, (bx - x) / 4.2) * 0.3;
      if (d > 1) continue;
      const left = x < bx + 1 - 0;
      if (coated && left) g.set(x, y, "█", KEYS[CHOC + (y < by ? 5 : 3)]);
      else g.set(x, y, "█", KEYS[(x + y) % 3 === 0 ? BERRY + 4 : BERRY + (y < by ? 2 : 1)]);
    }
    g.text(bx + 3, by - 2, "▄▄", KEYS[BERRY + 3]);
    if (coated && dip < 0.6) for (let k = 0; k < 2; k++) {
      const a = (drip * 3 + k * 0.5) % 1;
      g.set(bx - 2 + k * 2, by + 3 + Math.floor(a * 8), "•", KEYS[CHOC + 4]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cocktail-shake-pour":()=>{
/* cocktail-shake-pour: a steel shaker rattles hard, tips over and pours a coral cocktail into a coupe, then a lime wheel lands on the rim. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BAR = add(gradient(["#0a0608", "#1a0e12", "#2a161c", "#3e2028"], 5));
const SHELF = add(["#4a2a14", "#7a4a24"]);
const BOTTLES = add(["#1e6a3a", "#c8761e", "#8a1e2a", "#e8d8b0", "#2a4a8a", "#5a2a6a"]);
const STEEL = add(gradient(["#2e3238", "#58606a", "#8e96a2", "#c8d0da", "#f4f8fc"], 7));
const DRINK = add(gradient(["#a8203a", "#e04a50", "#ff7a6a", "#ffb49a", "#ffe0d0"], 6));
const GLASS = add(["#5a6a74", "#a8bcc8", "#eaf6fc"]);
const LIME = add(["#3a7a14", "#8ad03a", "#e4f8b0"]);
const COUNTER = add(gradient(["#140c08", "#2a1a10", "#46301e", "#6a4a2e"], 4));

const meta = {
  slug: "cocktail-shake-pour",
  name: "Cocktail Shaker Pour",
  category: "food",
  note: "A frosted steel shaker rattles hard, tips over and pours a coral cocktail into a coupe glass, then a lime wheel lands on the rim.",
  tags: ["cocktail", "bar", "drink", "nightlife", "food", "hero"],
  cols: 70, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const counterY = 34;
  const bottles = [];
  for (const [sy, n] of [[9, 11], [18, 10]]) for (let i = 0; i < n; i++) bottles.push([3 + i * 6 + (sy === 18 ? 3 : 0), sy, 4 + ((i * 7 + sy) % 4), (i + sy) % 6]);
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    // choreography
    const shake = p < 4.2;
    const tipA = smooth(clamp((p - 4.2) / 0.8)) * (1 - smooth(clamp((p - 8.2) / 0.8)));
    const pouring = p > 4.9 && p < 8.2;
    const fill = clamp((p - 5) / 3.1);
    const slide = p > 10.8 ? smooth((p - 10.8) / 1.2) : 0;
    const inn = p < 0.7 ? 1 - smooth(p / 0.7) : 0;
    const gx = Math.round(40 + slide * 40 - inn * 40);
    // back bar with bottles on shelves
    for (let y = 0; y < counterY; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.25 + Math.exp(-Math.hypot((x - 40) / 30, (y - 14) / 14)) * 0.5 + fbm(x * 0.08, y * 0.2, 2) * 0.15);
      g.set(x, y, v > 0.5 ? "▓" : "▒", KEYS[BAR + Math.min(4, Math.floor(v * 5))]);
    }
    for (const sy of [9, 18]) for (let x = 0; x < cols; x++) g.set(x, sy + 1, "▀", KEYS[SHELF + 1]);
    for (const [bx, by, h, c] of bottles) {
      for (let y = by - h; y <= by; y++) {
        const neck = y < by - h + 2;
        for (let x = bx; x < bx + 4; x++) {
          if (neck && (x === bx || x === bx + 3)) continue;
          g.set(x, y, "█", KEYS[y === by - 1 && !neck ? BOTTLES + 3 : BOTTLES + c]);
        }
      }
    }
    // counter
    for (let y = counterY; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === counterY ? "▀" : "█", KEYS[COUNTER + (y === counterY ? 3 : y === counterY + 1 ? 2 : 1)]);
    // coupe glass
    const bowlTop = 24, bowlBot = 28;
    for (let y = bowlTop; y <= bowlBot; y++) {
      const f = (y - bowlTop) / (bowlBot - bowlTop);
      const w = 10 * Math.sqrt(1 - f * f * 0.85);
      const level = bowlBot - fill * (bowlBot - bowlTop - 0.5);
      for (let x = Math.floor(gx - w); x <= Math.ceil(gx + w); x++) {
        const u = (x - gx) / w;
        if (Math.abs(u) > 1) continue;
        const rim = Math.abs(u) > 0.88 || y === bowlBot;
        if (y >= level && !rim && fill > 0) g.set(x, y, "█", KEYS[DRINK + Math.min(5, Math.floor(clamp(0.55 - u * 0.3 + (y < level + 1 ? 0.35 : 0)) * 6))]);
        else g.set(x, y, rim ? "█" : "░", KEYS[GLASS + (rim ? (u < 0 ? 2 : 1) : 0)]);
      }
    }
    for (let y = bowlBot + 1; y < counterY - 1; y++) g.set(gx, y, "█", KEYS[GLASS + 1]);
    for (let x = gx - 5; x <= gx + 5; x++) g.set(x, counterY - 1, "▄", KEYS[GLASS + 2]);
    // lime wheel drops onto the rim
    if (p > 8.6) {
      const f = clamp((p - 8.6) / 0.5);
      const ly = Math.round(lerp(-3, bowlTop - 2, f * f)), lx = gx + 8;
      for (let y = ly; y < ly + 3; y++) for (let x = lx - 2; x <= lx + 2; x++) {
        const d = Math.hypot((x - lx) / 2.6, (y - ly - 1) / 1.4);
        if (d < 1) g.set(x, y, "█", KEYS[LIME + (d > 0.7 ? 0 : d < 0.3 ? 2 : 1)]);
      }
    }
    // shaker: a rotated tapered cylinder
    const sx = shake ? 26 + Math.sin(t * 17) * 1.5 : lerp(26, 30, tipA);
    const sy = shake ? 14 + Math.sin(t * 17 + 1.2) * 2.5 : lerp(14, 13, tipA);
    const ang = shake ? Math.sin(t * 17) * 0.18 : tipA * 2.25;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 0; y < counterY; y++) for (let x = Math.max(0, Math.floor(sx - 16)); x <= Math.min(cols - 1, sx + 16); x++) {
      const dx = x - sx, dy = (y - sy) * 2;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (v < -17 || v > 13) continue;
      let w = 5 - (13 - v) * 0.04;
      if (v < -9) w = v < -15 ? 1.6 : 3.6 - (v + 9) * -0.15;
      if (Math.abs(u) > w) continue;
      let lit = clamp(Math.sqrt(1 - (u / w) ** 2) * 0.55 + 0.25 - (u / w) * 0.3);
      if (Math.abs(v + 9) < 1) lit -= 0.35;
      if (Math.abs(u / w + 0.45) < 0.15) lit = 1;
      g.set(x, y, "█", KEYS[STEEL + Math.min(6, Math.max(0, Math.floor(lit * 7)))]);
    }
    // stream from the mouth of the shaker into the glass
    if (pouring) {
      const mx = sx + (-(-17) * sa) * 1, my = sy + (-17 * ca) / 2;
      const ex = gx - 2, ey = bowlBot - fill * 3;
      for (let i = 0; i <= 30; i++) {
        const f = i / 30;
        const x = Math.round(lerp(mx, ex, Math.sqrt(f))), y = Math.round(lerp(my, ey, f));
        g.set(x, y, "█", KEYS[DRINK + ((i + Math.floor(t * 20)) % 4 === 0 ? 4 : 2)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cotton-candy-spin":()=>{
/* cotton-candy-spin: pink sugar threads whirl round a carnival spinner tub as a paper cone turns and gathers a growing cloud of floss. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, lerp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const NIGHT = add(gradient(["#140a24", "#22123a", "#341c50", "#4a2866"], 5));
const BULB = add(["#ffd84a", "#ff6a8a", "#6ae0ff", "#3a2a1a"]);
const TENT = add(["#c81e3a", "#f4ece0"]);
const FLOSS = add(gradient(["#c84a8a", "#ea6aa8", "#ff94c4", "#ffbedc", "#ffe4f0"], 7));
const STEEL = add(gradient(["#3a3e46", "#626a74", "#98a0ac", "#ccd4de", "#f4f8fc"], 6));
const CART = add(["#2a6ab0", "#4a94e0", "#f4f4f8"]);
const CONE = add(["#d8c8a8", "#f8f0e0"]);

const meta = {
  slug: "cotton-candy-spin",
  name: "Cotton Candy Spinner",
  category: "food",
  note: "Pink sugar threads whirl around a carnival spinner tub while a paper cone turns and gathers a growing cloud of cotton candy.",
  tags: ["cotton candy", "carnival", "fair", "sweet", "food", "cute"],
  cols: 70, rows: 40, fps: 24,
  palette: palette(P),
};

const PER = 10;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 35, tubY = 27, trx = 22, tryy = 4.5;
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const grow = smooth(clamp(p / 7.5));
    const lift = smooth(clamp((p - 8) / 1.2));
    const drop = p < 0.8 ? 1 - smooth(p / 0.8) : 0;
    // carnival night with a striped tent and a string of bulbs
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.2 + fbm(x * 0.05, y * 0.1, 2) * 0.3 + y / rows * 0.2);
      g.set(x, y, v > 0.4 ? "▓" : "▒", KEYS[NIGHT + Math.min(4, Math.floor(v * 5))]);
    }
    for (let y = 0; y < 5; y++) for (let x = 0; x < cols; x++) {
      const scallop = y === 4 && Math.sin(x * 0.52) < 0;
      if (!scallop) g.set(x, y, "█", KEYS[TENT + (Math.floor((x + y) / 5) % 2)]);
    }
    for (let x = 0; x < cols; x++) {
      const y = 7 + Math.round(Math.sin((x / cols) * Math.PI) * 2);
      g.set(x, y, "─", KEYS[BULB + 3]);
      if (x % 6 === 3) g.set(x, y + 1, "●", KEYS[BULB + (x / 6 | 0) % 3]);
    }
    // cart body below the tub
    for (let y = tubY + 3; y < rows; y++) for (let x = cx - 24; x <= cx + 24; x++) {
      const stripe = y === tubY + 6;
      g.set(x, y, "█", KEYS[stripe ? CART + 2 : CART + (x < cx - 12 ? 1 : 0)]);
    }
    // tub: back rim, inside, spinner head
    for (let y = tubY - 5; y <= tubY + 3; y++) for (let x = cx - trx; x <= cx + trx; x++) {
      const nx = (x - cx) / trx, ny = (y - tubY) / tryy;
      const e = nx * nx + ny * ny;
      if (y > tubY && Math.abs(nx) <= 1) {
        const v = clamp(Math.sqrt(1 - nx * nx) * 0.5 + 0.3 - nx * 0.25);
        g.set(x, y, "█", KEYS[STEEL + Math.min(5, Math.floor(v * 6))]);
        continue;
      }
      if (e > 1) continue;
      if (e > 0.82) { g.set(x, y, "█", KEYS[STEEL + (y < tubY ? 2 : 4)]); continue; }
      g.set(x, y, "█", KEYS[STEEL + (ny < 0 ? 0 : 1)]);
    }
    for (let y = tubY - 1; y <= tubY + 1; y++) for (let x = cx - 3; x <= cx + 3; x++) g.set(x, y, "█", KEYS[STEEL + (y === tubY - 1 ? 5 : 3)]);
    // floss threads whirling around inside the tub
    for (let k = 0; k < 9; k++) {
      const r = 0.35 + (k % 5) * 0.12;
      for (let s = 0; s < 1.3; s += 0.04) {
        const a = t * 4 + k * 0.7 - s;
        const x = Math.round(cx + Math.cos(a) * r * trx), y = Math.round(tubY + Math.sin(a) * r * tryy * 0.9 - (k % 3) * 0.6);
        if (Math.sin(a) < -0.2 || (y < tubY + 3)) g.set(x, y, "█", KEYS[FLOSS + (s < 0.3 ? 4 : s < 0.8 ? 2 : 1)]);
      }
    }
    // the cone and its growing cloud, turning as it gathers floss
    const sy = Math.round(lerp(tubY - 2, -14, lift) - drop * 30);
    const R = 3 + grow * 11, H = 2 + grow * 6.5;
    const ccx = cx, ccy = sy - 3 - H * 0.6;
    for (let y = Math.floor(ccy - H - 1); y <= ccy + H + 1; y++) for (let x = Math.floor(ccx - R - 3); x <= ccx + R + 3; x++) {
      if (y < 0 || y >= rows) continue;
      const dx = (x - ccx) / R, dy = (y - ccy) / H;
      const ang = Math.atan2(dy, dx);
      const lump = (noise2(Math.cos(ang) * 2 + t * 1.6, Math.sin(ang) * 2, 4) - 0.5) * 0.35;
      const d = Math.hypot(dx, dy) - lump;
      if (d > 1) continue;
      const tex = fbm(x * 0.35 + t * 2.5, y * 0.6, 2);
      const lit = clamp(0.55 - dx * 0.25 - dy * 0.3 + (tex - 0.5) * 0.7);
      g.set(x, y, d > 0.85 ? "▓" : "█", KEYS[FLOSS + Math.min(6, Math.floor(lit * 7))]);
    }
    // paper cone stick below the cloud
    for (let y = Math.round(ccy + H * 0.6); y <= sy + 4; y++) {
      if (y < 0 || y >= rows) continue;
      const w = Math.max(0, Math.round((sy + 4 - y) * 0.15));
      for (let x = cx - w; x <= cx + w; x++) g.set(x, y, "█", KEYS[CONE + (x <= cx ? 1 : 0)]);
    }
    // a strand trailing from the tub onto the cone
    if (lift < 0.2 && drop === 0) for (let s = 0; s <= 1; s += 0.06) {
      const a = t * 4;
      const x0 = cx + Math.cos(a) * trx * 0.6, y0 = tubY + Math.sin(a) * tryy * 0.5;
      g.set(Math.round(lerp(x0, ccx + R * Math.cos(a) * 0.8, s)), Math.round(lerp(y0, ccy + H * 0.5, s)), "░", KEYS[FLOSS + 3]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"doughnut-glazing-line":()=>{
/* doughnut-glazing-line: plain doughnuts ride a bakery conveyor under a curtain of pink glaze and come out shiny and sprinkled. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#2a1e2a", "#3a2a3a", "#4e384c", "#664a60"], 5));
const STEEL = add(gradient(["#2a2e34", "#4e545e", "#7a828e", "#b0b8c4", "#e4eaf0"], 6));
const DOUGH = add(gradient(["#7a4214", "#b0681e", "#d8963e", "#f0c070"], 5));
const GLAZE = add(gradient(["#b0306a", "#e0508e", "#ff86b4", "#ffc4dc", "#fff2f8"], 6));
const SPR = add(["#3ad0ff", "#ffe04a", "#7aff6a", "#ffffff", "#ff6a3a"]);
const BELT = add(["#1a1a1e", "#2a2a30", "#3e3e46"]);
const LAMP = add(["#ffd88a", "#fff4d8"]);

const meta = {
  slug: "doughnut-glazing-line",
  name: "Doughnut Glazing Line",
  category: "food",
  note: "Plain ring doughnuts ride a bakery conveyor under a falling curtain of pink glaze and roll out shiny, dripping and covered in sprinkles.",
  tags: ["doughnuts", "bakery", "factory", "conveyor", "dessert", "banner"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(P),
};

const SPACING = 16;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(8);
  const beltY = 21, curtainX = 46, cw = 8;
  const sprinkles = Array.from({ length: 16 }, () => [R() * 2 - 1, R() * 2 - 1, Math.floor(R() * 5)]);
  const N = Math.ceil((cols + 30) / SPACING);
  const L = N * SPACING;
  return (t) => {
    const shift = t * 6;
    // bakery wall with hanging lamps
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let v = clamp(0.25 + fbm(x * 0.05, y * 0.12, 2) * 0.3);
      for (const lx of [16, 50, 84]) v += Math.exp(-Math.hypot((x - lx) / 14, (y - 4) / 6)) * 0.4;
      g.set(x, y, v > 0.55 ? "▓" : "▒", KEYS[WALL + Math.min(4, Math.floor(clamp(v) * 5))]);
    }
    for (const lx of [16, 84]) { g.set(lx, 0, "│", KEYS[STEEL + 2]); g.text(lx - 2, 1, "▄███▄", KEYS[STEEL + 1]); g.text(lx - 1, 2, "▀▀▀", KEYS[LAMP + 1]); }
    // belt
    for (let y = beltY; y <= beltY + 2; y++) for (let x = 0; x < cols; x++) {
      const seg = ((x - Math.floor(shift)) % 4 + 4) % 4 === 0;
      g.set(x, y, y === beltY ? "▀" : "█", KEYS[y === beltY ? STEEL + 3 : BELT + (seg ? 0 : 1)]);
    }
    for (let y = beltY + 3; y < rows; y++) for (let x = 0; x < cols; x++) {
      const leg = x % 24 === 4 || x % 24 === 5;
      g.set(x, y, "█", KEYS[y === beltY + 3 ? STEEL + 4 : leg ? STEEL + 2 : STEEL + (y === rows - 1 ? 0 : 1)]);
    }
    // glazer: a steel hood with a nozzle bar
    for (let y = 3; y <= 9; y++) for (let x = curtainX - cw - 4; x <= curtainX + cw + 4; x++) {
      const u = (x - curtainX) / (cw + 4);
      g.set(x, y, "█", KEYS[STEEL + Math.min(5, Math.floor(clamp(0.6 - u * 0.3 - (y === 9 ? 0.3 : 0) + (y === 3 ? 0.3 : 0)) * 6))]);
    }
    for (let y = 3; y < beltY; y++) { g.set(curtainX - cw - 5, y, "█", KEYS[STEEL + 2]); g.set(curtainX + cw + 5, y, "█", KEYS[STEEL + 0]); }
    // doughnuts riding the belt
    for (let i = 0; i < N; i++) {
      const dx = ((i * SPACING + shift) % L) - 22;
      const px = Math.round(dx);
      if (px < -10 || px > cols + 9) continue;
      // glaze coverage: 0 before the curtain, 1 after
      const cover = clamp((dx - (curtainX - cw)) / (cw * 2));
      const dy = beltY - 3;
      for (let y = dy - 2; y <= dy + 2; y++) for (let x = px - 8; x <= px + 8; x++) {
        const ex = (x - px) / 7.5, ey = (y - dy) / 2.6;
        const d = Math.hypot(ex, ey), hole = Math.hypot(ex / 0.32, ey / 0.38);
        if (d > 1 || hole < 1) continue;
        const glazed = x < px + 8 - (1 - cover) * 16 + 0 && cover > 0 && y < dy + 2;
        const lit = clamp(0.55 - ex * 0.25 - ey * 0.35);
        if (glazed) g.set(x, y, "█", KEYS[GLAZE + Math.min(5, Math.floor(lit * 6))]);
        else g.set(x, y, "█", KEYS[DOUGH + Math.min(4, Math.floor(clamp(lit + (y === dy + 2 ? -0.3 : 0)) * 5))]);
      }
      if (cover >= 1) {
        for (const [a, b, k] of sprinkles) {
          const x = Math.round(px + a * 6.5), y = Math.round(dy + b * 1.8);
          if (Math.hypot(a / 0.36, b / 0.42) > 1 && Math.hypot(a, b) < 0.9) g.set(x, y, "█", KEYS[SPR + k]);
        }
        // a drip or two running off the edge
        const dl = Math.min(2, Math.floor(((dx - curtainX - cw) / 6) % 3));
        for (let k = 0; k < dl; k++) { g.set(px - 4, dy + 2 + k, "█", KEYS[GLAZE + 2]); g.set(px + 5, dy + 2 + (k ? 0 : 0), "█", KEYS[GLAZE + 1]); }
      }
    }
    // falling curtain of glaze
    for (let y = 10; y < beltY; y++) for (let x = curtainX - cw; x <= curtainX + cw; x++) {
      const streak = Math.sin(x * 1.7 + 3) * 0.5 + Math.sin((y - t * 14) * 0.9 + x * 2.1) * 0.5;
      g.set(x, y, "█", KEYS[GLAZE + (streak > 0.6 ? 4 : streak > 0 ? 3 : 2)]);
    }
    // glaze splashing where the curtain hits the belt
    for (let x = curtainX - cw; x <= curtainX + cw; x++) g.set(x, beltY - 1 + (Math.sin(x * 2 + t * 9) > 0.5 ? 0 : 0), Math.sin(x * 2 + t * 9) > 0.5 ? "▄" : "█", KEYS[GLAZE + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fruit-bowl-apple-roll":()=>{
/* fruit-bowl-apple-roll: a heaped fruit bowl on a sunny table; an apple is set on top, wobbles, tumbles off and rolls away. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#3a4a2a", "#56683a", "#748a4c", "#94aa62", "#b8c880"], 6));
const TABLE = add(gradient(["#4a2a12", "#7a4a22", "#a8703a", "#cc9a5a"], 5));
const BOWL = add(gradient(["#1a3a6a", "#2a5aa0", "#4a84d0", "#8ab8f0", "#d4ecff"], 6));
const APPLE = add(["#5a0a0a", "#a01414", "#d42a20", "#ff6a4a", "#ffd0c0"]);
const ORANGE = add(["#a84a08", "#e07a10", "#ffa830", "#ffd27a"]);
const BANANA = add(["#a8840a", "#e8c420", "#fff070", "#5a4010"]);
const GRAPE = add(["#2a0a3a", "#5a1a6a", "#8a3aa0", "#c48ad8"]);
const PEAR = add(["#6a8a14", "#a8c430", "#dcec7a"]);
const STEM = add(["#3a2410", "#4a8a2a"]);
const SUN = add(["#fff4c8", "#ffe8a0"]);

const meta = {
  slug: "fruit-bowl-apple-roll",
  name: "Fruit Bowl Apple Roll",
  category: "food",
  note: "A heaped blue fruit bowl of oranges, bananas, grapes and a pear on a sunny table; an apple is set on top, wobbles, tumbles off and rolls away.",
  tags: ["fruit", "still life", "kitchen", "healthy", "food", "cute"],
  cols: 78, rows: 34, fps: 24,
  palette: palette(P),
};

const PER = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 30, rimY = 19, bowlBot = 27, tableY = 27;
  const ball = (x0, y0, r, base, n, lx = -0.4, ly = -0.5) => {
    for (let y = Math.floor(y0 - r / 2 - 1); y <= y0 + r / 2 + 1; y++) for (let x = Math.floor(x0 - r - 1); x <= x0 + r + 1; x++) {
      const dx = (x - x0) / r, dy = (y - y0) / (r / 2);
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      const lit = clamp(nz * 0.55 - dx * lx * 0.5 - dy * ly * 0.5 + 0.1);
      g.set(x, y, "█", KEYS[base + Math.min(n - 1, Math.floor(lit * n))]);
    }
  };
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    // olive wall with a patch of window sun, wooden table
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < tableY - 6) {
        const sun = x > 44 && x < 70 && y > 2 && y < 18 && (x - 44) % 9 !== 0 && (y - 2) % 6 !== 0;
        const v = clamp(0.3 + fbm(x * 0.05, y * 0.1, 2) * 0.35 + (sun ? 0.35 : 0));
        g.set(x, y, sun ? "▓" : "▒", KEYS[sun ? SUN + ((x + y) % 2) : WALL + Math.min(5, Math.floor(v * 6))]);
      } else {
        const v = clamp(0.35 + fbm(x * 0.03, y * 1.1, 2) * 0.55 - (y - tableY + 6) * 0.03);
        g.set(x, y, y === tableY - 6 ? "▄" : "█", KEYS[TABLE + Math.min(4, Math.floor(v * 5))]);
      }
    }
    // fruit heaped above the rim (behind the bowl front)
    ball(cx + 9, 16, 5, ORANGE, 4);
    ball(cx - 9, 16.5, 5, ORANGE, 4);
    // grapes
    for (let i = 0; i < 14; i++) {
      const gx = cx + 14 + (i % 4) * 2 - Math.floor(i / 4), gy = 13 + Math.floor(i / 4);
      g.set(gx, gy, "█", KEYS[GRAPE + (i % 3 === 0 ? 3 : i % 2 ? 2 : 1)]); g.set(gx + 1, gy, "█", KEYS[GRAPE + 1]);
    }
    g.set(cx + 18, 12, "▄", KEYS[STEM + 1]);
    ball(cx - 2, 15, 6, ORANGE, 4);
    // pear leaning on the left
    for (let y = 9; y <= 18; y++) {
      const f = (y - 9) / 9;
      const w = f < 0.35 ? 1.5 + f * 4 : 3 + Math.sin((f - 0.35) / 0.65 * Math.PI * 0.8) * 2.4;
      for (let x = Math.floor(cx - 16 - w); x <= cx - 16 + w; x++) g.set(x, y, "█", KEYS[PEAR + (x < cx - 16 - w / 3 ? 2 : x < cx - 16 + w / 2 ? 1 : 0)]);
    }
    g.set(cx - 16, 8, "▌", KEYS[STEM]);
    // banana curve across the front of the heap
    for (let i = 0; i <= 30; i++) {
      const f = i / 30, x = cx - 14 + f * 28, y = 18 - Math.sin(f * Math.PI) * 2.2;
      const th = Math.sin(f * Math.PI) * 1.4 + 0.4;
      for (let k = 0; k <= th; k++) g.set(Math.round(x), Math.round(y) + k, "█", KEYS[BANANA + (k === 0 ? 2 : 1)]);
    }
    g.set(cx - 15, 18, "█", KEYS[BANANA + 3]); g.set(cx + 15, 18, "█", KEYS[BANANA + 3]);
    // bowl
    for (let y = rimY - 1; y <= bowlBot; y++) {
      const f = (y - rimY + 1) / (bowlBot - rimY + 1);
      const w = 22 * Math.sqrt(Math.max(0, 1 - f * f * 0.8));
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        let lit = clamp(Math.sqrt(1 - u * u) * 0.5 + 0.3 - u * 0.3 - f * 0.2);
        if (y === rimY - 1) lit = 0.95;
        if (y === rimY + 2 && (x % 4 < 2)) lit = 0.85;
        g.set(x, y, "█", KEYS[BOWL + Math.min(5, Math.floor(lit * 6))]);
      }
    }
    // the apple: dropped onto the heap, wobbles, tumbles off and rolls away
    let ax, ay, spin;
    if (p < 0.6) { const f = p / 0.6; ax = cx + 4; ay = lerp(-4, 9, f * f); spin = 0; }
    else if (p < 2.6) { const w = Math.sin((p - 0.6) * 9) * Math.exp(-(p - 0.6) * 0.4) * 0.8 + (p - 0.6) * 0.5; ax = cx + 4 + w; ay = 9; spin = w * 0.4; }
    else if (p < 3.4) { const f = (p - 2.6) / 0.8; ax = lerp(cx + 5, cx + 26, f); ay = 9 + (f * f) * (tableY - 9 - 3.5) - Math.sin(f * Math.PI) * 2; spin = f * 3; }
    else { const f = clamp((p - 3.4) / 5.6); const d = 1 - (1 - f) * (1 - f); ax = cx + 26 + d * 32; ay = tableY - 3.5 + (f < 0.1 ? -Math.sin(f / 0.1 * Math.PI) * 1.2 : 0); spin = 3 + d * 9; }
    // shadow on the table
    if (ay > tableY - 6) for (let x = Math.round(ax) - 4; x <= Math.round(ax) + 4; x++) g.set(x, tableY - 1, "█", KEYS[TABLE]);
    ball(ax, ay, 4.5, APPLE, 5, -0.5, -0.6);
    // stem and leaf turn with the roll
    const sxp = Math.round(ax + Math.sin(spin) * 3), syp = Math.round(ay - Math.cos(spin) * 2.2);
    if (Math.cos(spin) > -0.3) {
      g.set(sxp, syp, "█", KEYS[STEM]);
      g.set(sxp + (Math.cos(spin) > 0 ? 1 : -1), syp - (Math.cos(spin) > 0.5 ? 1 : 0), "▀", KEYS[STEM + 1]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lemonade-stand-pour":()=>{
/* lemonade-stand-pour: a striped lemonade stand on a sunny lawn, a pitcher tipping to fill a cup with ice and lemon slices. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#4aa8f0", "#6ec0f8", "#98d6ff", "#c8ecff"], 6));
const CLOUD = add(["#e8f4ff", "#ffffff"]);
const GRASS = add(gradient(["#2a7a1e", "#46a02a", "#6ac03a", "#94dc52"], 5));
const AWN = add(["#ffd22a", "#fff8e4", "#c89a10", "#e8e0c8"]);
const WOOD = add(gradient(["#6a3a14", "#9a5e28", "#c4864a", "#e4b07a"], 5));
const LEMONADE = add(gradient(["#e8c020", "#f8dc4a", "#fff07a", "#fffab8"], 5));
const GLASS = add(["#9ac0d0", "#d8f0f8", "#ffffff"]);
const LEMON = add(["#d4a80a", "#ffe03a", "#fff6b0", "#5a9a1a"]);
const SIGN = add(["#fff8e8", "#c81e2a", "#1a1a1a"]);
const ICE = add(["#d0eef8", "#ffffff"]);

const meta = {
  slug: "lemonade-stand-pour",
  name: "Lemonade Stand Pour",
  category: "food",
  note: "A striped lemonade stand on a sunny lawn, a glass pitcher tipping to pour fresh lemonade over ice into a cup that is handed away and replaced.",
  tags: ["lemonade", "summer", "drink", "kids", "food", "hero"],
  cols: 84, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const groundY = 30, counterY = 21, sx0 = 12, sx1 = 72;
  const basket = [[17, 18], [21, 18], [25, 18], [19, 17], [23, 17]];
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const tilt = smooth(clamp((p - 0.9) / 0.7)) * (1 - smooth(clamp((p - 5) / 0.7)));
    const pouring = tilt > 0.7;
    const fill = clamp((p - 1.5) / 3.6);
    const away = p > 6.6 ? smooth((p - 6.6) / 1.2) : 0;
    const inn = p < 0.8 ? 1 - smooth(p / 0.8) : 0;
    const cupX = Math.round(50 + away * 40 + inn * 40);
    // sky with drifting clouds, lawn
    for (let y = 0; y < groundY; y++) for (let x = 0; x < cols; x++) {
      const cl = fbm(x * 0.05 - t * 0.15, y * 0.2, 3) - y * 0.012;
      const v = clamp(y / groundY);
      if (cl > 0.55) g.set(x, y, cl > 0.62 ? "█" : "▓", KEYS[CLOUD + (cl > 0.62 ? 1 : 0)]);
      else g.set(x, y, "█", KEYS[SKY + Math.min(5, Math.floor(v * 6))]);
    }
    for (let y = groundY; y < rows; y++) for (let x = 0; x < cols; x++) {
      const blade = Math.sin(x * 1.7 + y * 3.1) > 0.6;
      g.set(x, y, blade ? "▓" : "█", KEYS[GRASS + Math.min(4, Math.floor(clamp(0.5 - (y - groundY) * 0.08 + (blade ? 0.3 : 0)) * 5))]);
    }
    // stand: posts, striped awning with scalloped edge
    for (const px of [sx0 + 1, sx1 - 2]) for (let y = 6; y < groundY; y++) { g.set(px, y, "█", KEYS[WOOD + 2]); g.set(px + 1, y, "█", KEYS[WOOD + 1]); }
    for (let y = 2; y <= 7; y++) {
      const inset = 7 - y;
      for (let x = sx0 - 2 + inset; x <= sx1 + 1 - inset; x++) {
        const stripe = Math.floor((x - sx0) / 5) % 2;
        const scal = y === 7 && Math.sin((x - sx0) * 0.63) < 0;
        if (!scal) g.set(x, y, "█", KEYS[AWN + (stripe ? 1 : 0) + (y === 7 ? 2 : 0)]);
      }
    }
    // counter and front panel with a sign
    for (let y = counterY; y < groundY; y++) for (let x = sx0; x <= sx1; x++) {
      const plank = (y - counterY) % 3 === 2;
      g.set(x, y, "█", KEYS[y === counterY ? WOOD + 4 : WOOD + (plank ? 0 : 1 + ((x * 7 + y) % 9 === 0 ? 1 : 0))]);
    }
    const msg = "FRESH LEMONADE", mx = Math.round((sx0 + sx1) / 2 - msg.length / 2) - 2;
    for (let y = counterY + 2; y <= counterY + 4; y++) for (let x = mx - 2; x < mx + msg.length + 6; x++) g.set(x, y, "█", KEYS[SIGN]);
    g.text(mx, counterY + 3, msg, KEYS[SIGN + 1]);
    g.text(mx + msg.length + 1, counterY + 3, "50c", KEYS[SIGN + 2]);
    // basket of lemons
    for (let x = 15; x <= 28; x++) { g.set(x, 19, "█", KEYS[WOOD + 3]); g.set(x, 20, "█", KEYS[WOOD + 2]); }
    for (const [lx, ly] of basket) { g.text(lx - 1, ly, "███", KEYS[LEMON + 1]); g.set(lx + 1, ly, "█", KEYS[LEMON]); g.set(lx - 1, ly, "█", KEYS[LEMON + 2]); }
    // the cup: glass, ice, lemonade rising
    const ct = 14, cb = counterY - 1;
    const level = cb - fill * (cb - ct - 1);
    for (let y = ct; y <= cb; y++) {
      const w = 4 - (y - ct) * 0.12;
      for (let x = Math.floor(cupX - w); x <= Math.ceil(cupX + w); x++) {
        const u = (x - cupX) / w;
        if (Math.abs(u) > 1) continue;
        if (Math.abs(u) > 0.8 || y === cb) { g.set(x, y, "█", KEYS[GLASS + (u < 0 ? 2 : 1)]); continue; }
        const ice = (y === cb - 3 || y === cb - 4) && Math.abs(u) < 0.6 && (x + y) % 3 !== 0;
        if (ice) { g.set(x, y, "█", KEYS[ICE + ((x + y) % 2)]); continue; }
        if (y >= level) g.set(x, y, "█", KEYS[LEMONADE + Math.min(4, Math.floor(clamp(0.5 - u * 0.3 + (y < level + 1 ? 0.35 : 0)) * 5))]);

      }
    }
    if (fill > 0.9) { g.text(cupX + 2, ct - 1, "▄▄", KEYS[LEMON + 1]); g.set(cupX + 3, ct, "█", KEYS[LEMON + 2]); }
    // pitcher, tipping toward the cup
    const px = 33, py = 12;
    const ca = Math.cos(tilt * 0.9), sa = Math.sin(tilt * 0.9);
    let mouth = [px + 7, py - 8];
    for (let y = py - 12; y <= py + 10; y++) for (let x = px - 13; x <= px + 19; x++) {
      const dx = x - px, dy = (y - py) * 2;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;   // pitcher frame, v down
      if (v < -16 || v > 14) continue;
      const w = 7 + (v + 16) * 0.05;
      if (Math.abs(u) > w) {
        if (u < -w && u > -w - 3 && v > -10 && v < 6 && (u < -w - 2 || v < -8 || v > 4)) g.set(x, y, "█", KEYS[GLASS + 1]);
        continue;
      }
      const edge = Math.abs(u) > w - 1.1 || v > 12.5;
      const liq = dy > -12 + tilt * 9;
      let k;
      if (edge) k = GLASS + (u < 0 ? 2 : 1);
      else if (liq) k = LEMONADE + Math.min(4, Math.floor(clamp(0.45 - u / w * 0.3) * 5));
      else k = GLASS;
      if (edge || liq) g.set(x, y, "█", KEYS[k]);
      if (v < -14 && u > w - 2) mouth = [x, y];
    }
    // lemon slices floating in the pitcher
    for (const [a, b] of [[-3, 2], [2, -2]]) {
      const dx = a * ca - b * 2 * sa, dy = (a * sa + b * 2 * ca) / 2;
      g.set(Math.round(px + dx), Math.round(py + dy), "█", KEYS[LEMON + 2]); g.set(Math.round(px + dx) + 1, Math.round(py + dy), "█", KEYS[LEMON + 1]);
    }
    // stream into the cup
    if (pouring && Math.abs(cupX - 50) < 2) {
      const [mx0, my0] = mouth;
      for (let y = my0 + 1; y < level; y++) {
        const f = (y - my0) / Math.max(1, level - my0);
        g.set(Math.round(lerp(mx0 + 1, cupX, Math.sqrt(f))), y, "█", KEYS[LEMONADE + ((y + Math.floor(t * 18)) % 3 === 0 ? 3 : 1)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"melting-ice-cream-cone":()=>{
/* melting-ice-cream-cone: a two-scoop waffle cone in the sun, drips running down the cone and falling into a puddle. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#ff9a6a", "#ffb47e", "#ffcf96", "#ffe4b4", "#fff2d8"], 8));
const STRAW = add(gradient(["#a82a50", "#e0507a", "#ff86a6", "#ffc0d2", "#fff0f4"], 7));
const MINT = add(gradient(["#2a8a6e", "#4cbf98", "#82e0bc", "#c4f6e0", "#f0fff8"], 7));
const CONE = add(gradient(["#6a3410", "#a8601e", "#d8923e", "#f2c070"], 6));
const SPRINK = add(["#3a7aff", "#ffd23a", "#8a3aff", "#ff4a3a", "#ffffff"]);
const CHERRY = add(["#6a0a10", "#c81a28", "#ff6a6a", "#3a5a1a"]);
const GROUND = add(gradient(["#c87a58", "#e09a72", "#f2b892"], 4));

const meta = {
  slug: "melting-ice-cream-cone",
  name: "Melting Ice Cream Cone",
  category: "food",
  note: "A strawberry and mint waffle cone melting in the afternoon sun, drips running down the cone and falling into a pink puddle.",
  tags: ["ice cream", "summer", "dessert", "cute", "food", "sticker"],
  cols: 60, rows: 38, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(3);
  const cx = 30, coneTop = 21, coneTip = 33;
  const sprinkles = Array.from({ length: 22 }, () => [R() * 2 - 1, R() * 1.2 - 0.9, Math.floor(R() * 5)]);
  // drips: from the mint scoop down the cone, from the strawberry scoop down over the mint
  const drips = [
    { x: cx - 8, y0: 22, max: 6, per: 5.5, ph: 0, k: MINT },
    { x: cx - 3, y0: 23, max: 9, per: 7, ph: 2.1, k: MINT },
    { x: cx + 4, y0: 23, max: 8, per: 6.2, ph: 4.3, k: MINT },
    { x: cx + 9, y0: 22, max: 4, per: 4.8, ph: 1.2, k: MINT },
    { x: cx - 6, y0: 14, max: 4, per: 5, ph: 3.3, k: STRAW },
    { x: cx + 2, y0: 15, max: 5, per: 6.4, ph: 0.7, k: STRAW },
    { x: cx + 7, y0: 14, max: 3, per: 4.4, ph: 2.6, k: STRAW },
  ];
  const groundY = 35;
  return (t) => {
    // warm sunny backdrop with drifting soft clouds
    for (let y = 0; y < groundY; y++) for (let x = 0; x < cols; x++) {
      const sun = Math.exp(-Math.hypot((x - 50) / 14, (y - 5) / 7));
      const cl = fbm(x * 0.06 - t * 0.12, y * 0.18, 3);
      const v = clamp(0.25 + y / groundY * -0.1 + sun * 0.7 + (cl > 0.58 ? 0.25 : 0));
      g.set(x, y, cl > 0.58 ? "▓" : v > 0.6 ? "█" : "▓", KEYS[SKY + Math.min(7, Math.floor(v * 8))]);
    }
    for (let y = groundY; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", KEYS[GROUND + (y === groundY ? 2 : (x + y) % 5 === 0 ? 0 : 1)]);
    // waffle cone with a criss-cross grid
    for (let y = coneTop; y <= coneTip; y++) {
      const f = (y - coneTop) / (coneTip - coneTop);
      const w = 11 * (1 - f) + 0.6;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        const grid = ((x + y * 2) % 6 === 0) || ((x - y * 2 + 60) % 6 === 0);
        const lit = clamp(Math.sqrt(1 - u * u) * 0.5 + 0.35 - u * 0.25);
        g.set(x, y, "█", KEYS[CONE + (grid ? Math.max(0, Math.floor(lit * 3) - 1) : Math.min(5, 2 + Math.floor(lit * 4)))]);
      }
    }
    // puddle below the tip, rings spreading where drops land
    for (let y = groundY; y <= groundY + 2; y++) for (let x = cx - 12; x <= cx + 12; x++) {
      const d = Math.hypot((x - cx) / 11, (y - groundY - 1) / 1.6);
      if (d < 1) g.set(x, y, "█", KEYS[STRAW + (d < 0.4 ? 3 : d < 0.75 ? 2 : 1)]);
    }
    // scoops: lumpy spheres lit from the upper right
    const scoop = (sx, sy, rxx, ryy, base, seed) => {
      for (let y = Math.floor(sy - ryy - 1); y <= sy + ryy + 1; y++) for (let x = Math.floor(sx - rxx - 2); x <= sx + rxx + 2; x++) {
        const dx = (x - sx) / rxx, dy = (y - sy) / ryy;
        const lump = y > sy ? 0.13 * Math.sin(x * 1.3 + seed) : 0.05 * noise2(x * 0.5, y, seed);
        const d = Math.hypot(dx, dy) - lump;
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const lit = clamp(nz * 0.55 + dx * 0.2 - dy * 0.25 + 0.2 + (noise2(x * 0.4, y * 0.8, seed + 3) - 0.5) * 0.15);
        g.set(x, y, "█", KEYS[base + Math.min(6, Math.floor(lit * 7))]);
      }
    };
    scoop(cx, 18.5, 13, 5.2, MINT, 1);
    scoop(cx, 10.5, 11, 5.2, STRAW, 4);
    for (const [u, v, k] of sprinkles) {
      const x = Math.round(cx + u * 9), y = Math.round(10.5 + v * 4.5);
      if (Math.hypot(u, v) < 1) g.set(x, y, "█", KEYS[SPRINK + k]);
    }
    // cherry on top
    for (let y = 3; y <= 5; y++) for (let x = cx - 3; x <= cx + 3; x++) {
      const d = Math.hypot((x - cx) / 3, (y - 4.2) / 1.5);
      if (d < 1) g.set(x, y, "█", KEYS[CHERRY + (x > cx && y < 4 ? 2 : d > 0.7 ? 0 : 1)]);
    }
    g.set(cx + 1, 2, "/", KEYS[CHERRY + 3]); g.set(cx + 2, 1, "/", KEYS[CHERRY + 3]);
    // drips grow slowly, a drop breaks off and falls
    for (const d of drips) {
      const a = ((t + d.ph) % d.per) / d.per;
      const len = Math.floor(Math.min(1, a / 0.8) * d.max);
      for (let j = 0; j <= len; j++) g.set(d.x, d.y0 + j, "█", KEYS[d.k + (j === len ? 2 : 3 + (j % 2))]);
      g.set(d.x, d.y0 + len + 1, "▀", KEYS[d.k + 2]);
      if (a > 0.8) {
        const f = (a - 0.8) / 0.2;
        const y = d.y0 + d.max + 2 + f * f * (groundY - d.y0 - d.max);
        g.set(d.x, y, "●", KEYS[d.k + 3]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"oven-bread-rise":()=>{
/* oven-bread-rise: a loaf rises and browns behind a glowing oven window while the timer counts down and steam curls inside. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BODY = add(gradient(["#14141a", "#24242c", "#3a3a46", "#5a5a68", "#8a8a9a", "#c4c4d0"], 6));
const GLOW = add(gradient(["#2a0c04", "#5a1e08", "#8a3810", "#b85a1a", "#e08a2e", "#f8b85a"], 8));
const ELEM = add(["#6a0a04", "#d4300c", "#ff7a2a"]);
const DOUGH = add(gradient(["#e8d4b0", "#f2e2c4", "#fff4e0"], 3));
const CRUST = add(gradient(["#5a2a0c", "#8a4414", "#b8682a", "#dc9444", "#f2c070"], 6));
const TRAY = add(["#2a2a30", "#5a5a64"]);
const LED = add(["#3aff6a", "#0a2a12"]);
const STEAM = add(["#a8806a", "#d8c0a8", "#f4e8dc"]);
const WALL = add(gradient(["#d8d0c4", "#ece6dc", "#f8f4ee"], 3));

const meta = {
  slug: "oven-bread-rise",
  name: "Oven Bread Rising",
  category: "food",
  note: "Through a glowing oven window a scored loaf rises and turns golden while the timer counts down and steam curls up inside.",
  tags: ["bread", "baking", "oven", "kitchen", "food", "loader"],
  cols: 80, rows: 36, fps: 20,
  palette: palette(P),
};

const PER = 14;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const ox = 8, oy = 3, ow = 64, oh = 31;      // oven front
  const wx = 15, wy = 11, ww = 50, wh = 15;    // window
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const bake = smooth(clamp((p - 0.6) / 11));
    const fog = Math.max(clamp((p - 12.6) / 0.9), 1 - clamp(p / 0.9));
    // kitchen wall tiles
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const grout = y % 3 === 2 || x % 8 === 0;
      g.set(x, y, grout ? "▒" : "█", KEYS[WALL + (grout ? 0 : (x + y) % 5 === 0 ? 2 : 1)]);
    }
    // oven body
    for (let y = oy; y < oy + oh; y++) for (let x = ox; x < ox + ow; x++) {
      const u = (x - ox) / ow;
      let v = clamp(0.35 + Math.cos(u * Math.PI * 1.2) * 0.1 - (y - oy) * 0.006);
      if (y === oy || x === ox || x === ox + ow - 1) v = 0.15;
      if (y === oy + 7) v = 0.75;
      g.set(x, y, "█", KEYS[BODY + Math.min(5, Math.floor(v * 6))]);
    }
    // control strip: dials and a timer
    const dial = (dx, a) => {
      for (let y = oy + 2; y <= oy + 5; y++) for (let x = dx - 3; x <= dx + 3; x++) {
        const d = Math.hypot((x - dx) / 3.2, (y - oy - 3.5) / 1.8);
        if (d < 1) g.set(x, y, "█", KEYS[BODY + (d > 0.7 ? 4 : 3)]);
      }
      g.set(Math.round(dx + Math.cos(a) * 2), Math.round(oy + 3.5 + Math.sin(a) * 1.1), "█", KEYS[ELEM + 1]);
    };
    dial(ox + 7, -2.4 + bake * 0.2); dial(ox + 16, -1.2);
    const secs = Math.max(0, Math.ceil((PER - 1.4 - p) * 10));
    const mm = String(Math.floor(secs / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
    for (let x = ox + 42; x <= ox + 57; x++) for (let y = oy + 2; y <= oy + 5; y++) g.set(x, y, "█", KEYS[LED + 1]);
    g.text(ox + 45, oy + 3, `${mm}:${ss}`, KEYS[LED]);
    g.text(ox + 52, oy + 3, "BAKE", KEYS[LED]);
    // door handle
    for (let x = wx + 2; x < wx + ww - 2; x++) g.set(x, oy + 9, "▄", KEYS[BODY + 5]);
    // window: glowing interior
    for (let y = wy; y < wy + wh; y++) for (let x = wx; x < wx + ww; x++) {
      const frame = y === wy || y === wy + wh - 1 || x === wx || x === wx + ww - 1;
      if (frame) { g.set(x, y, "█", KEYS[BODY + 1]); continue; }
      const heat = Math.exp(-Math.hypot((x - wx - ww / 2) / 30, (y - wy - wh / 2) / 10));
      const v = clamp(heat * 0.7 + 0.15 + (fbm(x * 0.1, y * 0.3, 2) - 0.5) * 0.15);
      g.set(x, y, "█", KEYS[GLOW + Math.min(7, Math.floor(v * 8))]);
    }
    // heating elements, top and bottom
    for (let x = wx + 2; x < wx + ww - 2; x++) {
      const k = ELEM + (x % 4 === 0 ? 1 : 2);
      g.set(x, wy + 1, "▀", KEYS[k]);
      g.set(x, wy + wh - 2, "▄", KEYS[k]);
    }
    // tray and loaf rising
    const tray = wy + wh - 4;
    for (let x = wx + 6; x < wx + ww - 6; x++) g.set(x, tray, "▀", KEYS[TRAY + 1]);
    const lc = wx + ww / 2, lw = 15 + bake * 3, lh = 2 + bake * 5.5;
    for (let y = Math.floor(tray - lh - 1); y < tray; y++) for (let x = Math.floor(lc - lw - 1); x <= lc + lw + 1; x++) {
      const u = (x - lc) / lw, h = (tray - 0.5 - y) / lh;
      const shape = Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.4), 0.5);
      if (h > shape || Math.abs(u) > 1) continue;
      const score = Math.abs(u * 3 - Math.round(u * 3)) < 0.07 * (1 + bake) && h > 0.5 && Math.abs(u) < 0.8;
      const lit = clamp(shape * 0.5 + 0.35 - u * 0.25 + h * 0.2);
      let k;
      if (score) k = bake > 0.4 ? DOUGH + 1 : DOUGH;
      else if (bake < 0.3) k = DOUGH + Math.min(2, Math.floor(lit * 3));
      else k = CRUST + Math.min(5, Math.floor(clamp(lit * 0.9 + (bake - 0.3) * 0.6 - 0.15) * 6));
      g.set(x, y, "█", KEYS[k]);
    }
    // steam wisps curling up inside the oven
    for (let k = 0; k < 9; k++) {
      const a = (t * 0.35 + k / 9) % 1;
      const x = lc - 12 + (k * 7) % 25 + Math.sin(a * 6 + k) * 2;
      const y = tray - lh - 1 - a * (tray - lh - wy - 2);
      if (y > wy + 1) g.set(x, y, a < 0.5 ? "▒" : "░", KEYS[STEAM + (a < 0.4 ? 2 : 1)]);
    }
    // window fogs over at the end of the bake and clears for the next loaf
    if (fog > 0.01) for (let y = wy + 1; y < wy + wh - 1; y++) for (let x = wx + 1; x < wx + ww - 1; x++) {
      const n = noise2(x * 0.15, y * 0.3 - t * 0.5, 5);
      if (n < fog * 1.2) g.set(x, y, n < fog * 0.7 ? "▓" : "▒", KEYS[STEAM + (n < fog * 0.6 ? 2 : 1)]);
    }
    // feet
    for (const fx of [ox + 3, ox + ow - 5]) g.text(fx, oy + oh, "██", KEYS[BODY]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pancake-stack-syrup":()=>{
/* pancake-stack-syrup: pancakes drop one by one onto a plate, butter lands on top and maple syrup pours and runs down the stack. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#f2d8a8", "#f8e4c0", "#fff0d8"], 4));
const CLOTH = add(["#c8283a", "#f4ece4", "#a01e2e", "#dcd2c8"]);
const PLATE = add(["#9aa4ae", "#d4dce4", "#ffffff"]);
const CAKE = add(gradient(["#7a3a10", "#a85a1e", "#d08834", "#ecb45a", "#f8d88a"], 8));
const SYRUP = add(gradient(["#3a1404", "#6a2a08", "#a04a10", "#d47a24", "#f4b048"], 6));
const BUTTER = add(["#e8c840", "#fff09a", "#fffbe0"]);
const BERRY = add(["#1a1a5a", "#3a3aa8", "#c81a3a", "#ff5a6a"]);
const JUG = add(["#5a6a7a", "#9aaabb", "#dde6ee"]);

const meta = {
  slug: "pancake-stack-syrup",
  name: "Pancake Stack Syrup",
  category: "food",
  note: "Golden pancakes drop one by one onto a plate, a pat of butter lands on top and maple syrup pours over and runs down the stack.",
  tags: ["pancakes", "breakfast", "syrup", "brunch", "food", "hero"],
  cols: 72, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(17);
  const cx0 = 34, plateY = 32, N = 6, rx = 17, ry = 2.2, th = 2.4;
  const runs = Array.from({ length: 9 }, (_, i) => ({ u: -0.85 + i * 0.21 + (R() - 0.5) * 0.08, max: 3 + R() * 11, sp: 0.6 + R() * 0.8 }));
  const berries = [[-24, 1, 2], [-21, 0, 0], [22, 1, 2], [25, 0, 0], [19, 0, 2]];
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const slide = p > 10.6 ? smooth((p - 10.6) / 1.4) : 0;
    const inn = p < 0.8 ? 1 - smooth(p / 0.8) : 0;
    const cx = Math.round(cx0 + slide * 60 - inn * 60);
    // warm kitchen wall and gingham tablecloth
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < 27) {
        const v = clamp(0.3 + fbm(x * 0.05, y * 0.1, 3) * 0.5);
        g.set(x, y, "█", KEYS[WALL + Math.min(3, Math.floor(v * 4))]);
      } else {
        const a = Math.floor(x / 4) % 2, b = Math.floor((y - 27) / 2) % 2;
        g.set(x, y, "█", KEYS[CLOTH + (a && b ? 2 : a || b ? 0 : 1)]);
      }
    }
    // plate
    for (let y = plateY - 2; y <= plateY + 2; y++) for (let x = cx - 26; x <= cx + 26; x++) {
      const d = Math.hypot((x - cx) / 26, (y - plateY) / 2.6);
      if (d < 1) g.set(x, y, "█", KEYS[PLATE + (d > 0.85 ? 0 : d > 0.7 ? 2 : 1)]);
    }
    for (const [dx, dy, k] of berries) { g.set(cx + dx, plateY + dy, "█", KEYS[BERRY + k + (dx % 2 ? 1 : 0)]); g.set(cx + dx + 1, plateY + dy, "█", KEYS[BERRY + k + 1]); }
    // pancakes fall in and stack
    let stackTop = plateY - 1;
    for (let i = 0; i < N; i++) {
      const t0 = 0.6 + i * 0.6;
      if (p < t0) break;
      const f = clamp((p - t0) / 0.45);
      const rest = plateY - 1 - i * th;
      const bounce = f >= 1 ? Math.max(0, Math.sin((p - t0 - 0.45) * 18) * Math.exp(-(p - t0 - 0.45) * 8) * 0.8) : 0;
      const y = f < 1 ? rest - (1 - f * f) * 30 : rest - bounce;
      const sq = i * 0.6;
      for (let yy = Math.floor(y - ry - 1); yy <= y + 1; yy++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
        const ux = (x - cx) / (rx + (i % 2) - sq * 0.3);
        if (Math.abs(ux) > 1) continue;
        const e = Math.sqrt(1 - ux * ux);
        const topEdge = y - ry * e - 0.6, sideBot = y + 0.8;
        if (yy < topEdge || yy > sideBot) continue;
        const isTop = yy < y - 0.5;
        const v = isTop ? clamp(0.5 + fbm(x * 0.3, yy + i * 7, 2) * 0.35) : clamp(0.55 + e * 0.25 - ux * 0.2 - (yy === Math.round(sideBot) ? 0.35 : 0));
        g.set(x, yy, "█", KEYS[CAKE + Math.min(7, Math.floor(v * 8))]);
      }
      if (f >= 1) stackTop = rest;
    }
    const full = p > 0.6 + (N - 1) * 0.6 + 0.45;
    const topY = plateY - 1 - (N - 1) * th;
    // butter drops on, then softens
    if (p > 4.4) {
      const f = clamp((p - 4.4) / 0.35);
      const by = f < 1 ? topY - 2 - (1 - f * f) * 16 : topY - 2;
      const melt = clamp((p - 6) / 4);
      const w = 4 + Math.round(melt * 2), h = melt > 0.6 ? 1 : 2;
      for (let y = 0; y < h; y++) for (let x = -w; x <= w; x++) g.set(cx + x, Math.round(by) + y + (h === 1 ? 1 : 0), "█", KEYS[BUTTER + (y === 0 ? 2 : 1)]);
    }
    // syrup pours from a jug, pools on top and runs down the sides
    const pourOn = p > 5.2 && p < 9.4;
    const syr = clamp((p - 5.4) / 4.5);
    if (full && p > 5.2) {
      // a glass syrup jug, tilted, amber inside
      const jx = cx + 3, jy = 3, tilt = pourOn ? 1 : 0;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
        const edge = x === 0 || x === 8 || y === 7;
        const yy = jy - 3 + y - (x > 4 ? tilt : 0);
        if (y === 0 && (x < 1 || x > 7)) continue;
        g.set(jx + x, yy, "█", KEYS[edge ? JUG + (x === 0 ? 2 : 1) : y < 3 ? JUG : SYRUP + (x < 3 ? 4 : 3)]);
      }
      for (let y = 0; y < 4; y++) g.set(jx + 9, jy - 1 + y, "▌", KEYS[JUG + 1]);
      g.set(jx - 1, jy + 2, "█", KEYS[JUG + 2]); g.set(jx - 2, jy + 3, "█", KEYS[JUG + 2]);
      if (pourOn) for (let y = jy + 4; y < topY - 1; y++) {
        const xx = jx - 2 + Math.round(Math.sin(y * 0.6 + t * 6) * 0.3);
        g.set(xx, y, "█", KEYS[SYRUP + 3 + ((y + Math.floor(t * 12)) % 3 === 0 ? 1 : 0)]);
        g.set(xx + 1, y, "▌", KEYS[SYRUP + 2]);
      }
      // glossy pool spreading across the top
      const pw = 3 + syr * (rx - 3);
      for (let y = topY - 3; y <= topY; y++) {
        const fy = (y - (topY - 1.5)) / 1.8;
        const hw = pw * Math.sqrt(Math.max(0, 1 - fy * fy));
        for (let x = Math.ceil(cx - 2 - hw); x <= cx - 2 + hw; x++) g.set(x, y, "█", KEYS[SYRUP + (y === topY - 3 ? 4 : x < cx - 2 - hw / 2 ? 4 : 3)]);
      }
      // runs down the stack edge
      for (const r of runs) {
        const len = Math.floor(clamp((syr - 0.25) * r.sp * 2) * r.max);
        const x = Math.round(cx + r.u * rx);
        for (let j = 0; j < len; j++) g.set(x, topY + j, "█", KEYS[SYRUP + (j === len - 1 ? 4 : 2 + (j % 2))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pizza-cheese-pull":()=>{
/* pizza-cheese-pull: a cutter wheel rolls through a hot pie, then a slice lifts away trailing strings of melted cheese. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, rng, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TABLE = add(gradient(["#0e0c10", "#1e1a22", "#2e2832"], 4));
const BOARD = add(gradient(["#2a1406", "#5a3214", "#8a5628", "#b47c44"], 6));
const CRUST = add(gradient(["#6a3410", "#a85c1e", "#d8913a", "#f2c070"], 6));
const CHEESE = add(gradient(["#c8781e", "#eaa83a", "#f8d064", "#fff0a8", "#fffbe4"], 8));
const SAUCE = add(["#6a0e08", "#a81e10", "#d8361c"]);
const PEP = add(["#5a0a08", "#a01a14", "#d43a28", "#f07050"]);
const BASIL = add(["#1e5a1a", "#46a032"]);
const STEEL = add(gradient(["#4a505a", "#8a929e", "#d4dae2", "#ffffff"], 5));
const HANDLE = add(["#3a0a0a", "#8a1a1a", "#c83a2a"]);
const STEAM = add(gradient(["#6a625e", "#b4aca6", "#f0eae4"], 4));

const meta = {
  slug: "pizza-cheese-pull",
  name: "Pizza Cheese Pull",
  category: "food",
  note: "A cutter wheel rolls through a hot pepperoni pizza, then a slice is lifted high, trailing long strings of melted cheese.",
  tags: ["pizza", "cheese", "food", "dinner", "hero", "wallpaper"],
  cols: 84, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 10;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 42, cy = 27, rx = 36, ry = 8.5;
  const R = rng(7);
  const peps = [];
  while (peps.length < 14) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 0.74;
    const p = [Math.cos(a) * d, Math.sin(a) * d];
    if (peps.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.27)) peps.push(p);
  }
  peps.push([0.05, 0.55], [-0.1, 0.3]);
  const leaves = Array.from({ length: 7 }, () => { const a = R() * 6.28, d = 0.2 + R() * 0.55; return [Math.cos(a) * d, Math.sin(a) * d]; });
  const A0 = Math.PI / 2 - 0.5, A1 = Math.PI / 2 + 0.5;
  const inWedge = (nx, ny) => { const a = Math.atan2(ny, nx); return a > A0 && a < A1; };
  const pizza = (nx, ny, bright) => {
    const e = nx * nx + ny * ny;
    if (e > 1) return null;
    if (e > 0.78) return CRUST + Math.min(5, Math.floor(clamp(0.8 - ny * 0.35 + bright) * 6));
    for (const [px, py] of peps) {
      const d = Math.hypot(nx - px, (ny - py) * 0.75);
      if (d < 0.1) return PEP + (d > 0.078 ? 0 : (nx - px) + (ny - py) < -0.02 ? 3 : 2);
    }
    for (const [lx, ly] of leaves) if (Math.hypot((nx - lx) * 1.6, ny - ly) < 0.07) return BASIL + (nx > lx ? 0 : 1);
    const n = fbm(nx * 6 + 9, ny * 6, 3);
    if (n < 0.27) return SAUCE + (n < 0.23 ? 1 : 2);
    return CHEESE + Math.min(7, Math.floor(clamp(0.45 + (n - 0.5) * 1.1 - ny * 0.1 + bright) * 8));
  };
  const edge = (a, f) => [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f];
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const cut1 = clamp(p / 1.7), cut2 = clamp((p - 1.9) / 1.7);
    const lift = smooth(clamp((p - 4.2) / 2.2)) * (1 - smooth(clamp((p - 8.4) / 1.4)));
    const sway = Math.sin(t * 2.1) * 1.2 * lift;
    // slice pose: crust edge rises from the front rim to high above, tip pulls up from the centre
    const crustY = lerp(cy + ry, 3, lift), tipY = lerp(cy, 19, lift * lift);
    const W = lerp(rx * Math.cos(A0) * 2, 26, lift), sx = cx + sway;
    // table, board, pie
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const be = ((x - cx) / (rx + 5)) ** 2 + ((y - cy - 0.5) / (ry + 2.5)) ** 2;
      if (be < 1) {
        const v = clamp(0.35 + fbm(x * 0.03, y * 0.6, 2) * 0.5 + (be > 0.85 ? -0.2 : 0));
        g.set(x, y, "█", KEYS[BOARD + Math.min(5, Math.floor(v * 6))]);
      } else if (y > cy && y <= cy + ry + 4 && be < 1.25) g.set(x, y, "█", KEYS[BOARD]);
      else {
        const v = clamp(fbm(x * 0.05, y * 0.3, 3) * 0.5 + Math.exp(-Math.hypot((x - cx) / 40, (y - 8) / 12)) * 0.35);
        g.set(x, y, (x + y * 3) % 7 === 0 ? "▓" : "▒", KEYS[TABLE + Math.min(3, Math.floor(v * 4))]);
      }
    }
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx;
      if (Math.abs(nx) < 1) g.set(x, Math.round(cy + ry * Math.sqrt(1 - nx * nx)) + 1, "▀", KEYS[CRUST]);
    }
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      if (lift > 0.01 && inWedge(nx, ny)) { g.set(x, y, "█", KEYS[(x * 3 + y) % 7 === 0 ? CHEESE + 1 : BOARD + 1]); continue; }
      g.set(x, y, "█", KEYS[pizza(nx, ny, 0)]);
    }
    // cut lines appear behind the rolling wheel
    if (lift <= 0.01) for (const [a, c] of [[A0, cut1], [A1, cut2]]) for (let s = 0; s <= c; s += 0.02) {
      const [x, y] = edge(a, s * 1.02);
      g.set(Math.round(x), Math.round(y), "█", KEYS[SAUCE]);
    }
    if (lift > 0.01) {
      const sliceAt = (side, s) => [sx + side * (W / 2) * s, tipY + (crustY - tipY) * s];
      // cheese strings from the pie up to the slice edges and tip
      for (const [side, a] of [[-1, A1], [1, A0]]) for (let s = 0.05; s < 0.9; s += 0.14) {
        const [bx, by] = edge(a, s);
        const [qx, qy] = sliceAt(side, s);
        const n = Math.max(1, Math.round(Math.abs(by - qy)));
        for (let i = 0; i <= n; i++) {
          const f = i / n;
          const bow = Math.sin(f * Math.PI) * (1.5 * side + Math.sin(t * 3 + s * 7) * 0.8) * lift;
          const thin = f > 0.15 && f < 0.85 && lift > 0.35;
          g.set(Math.round(lerp(bx, qx, f) + bow), Math.round(lerp(by, qy, f)), thin ? "│" : "█", KEYS[CHEESE + (thin ? 6 : 4)]);
        }
      }
      // the slice itself, toppings mapped from its place in the pie
      const y0 = Math.floor(Math.min(crustY, tipY)), y1 = Math.ceil(Math.max(crustY, tipY));
      for (let y = y0; y <= y1; y++) {
        const s = Math.abs(crustY - tipY) < 0.5 ? 1 : clamp((y - tipY) / (crustY - tipY));
        const hw = (W / 2) * s;
        for (let x = Math.floor(sx - hw); x <= Math.ceil(sx + hw); x++) {
          const u = hw < 0.5 ? 0.5 : clamp((x - (sx - hw)) / (2 * hw));
          const a = lerp(A1, A0, u);
          let k = s > 0.88 ? CRUST + 2 + (u < 0.5 ? 2 : 1) : pizza(Math.cos(a) * s * 0.97, Math.sin(a) * s * 0.97, 0.1);
          if (k === null) k = CRUST + 3;
          g.set(x, y, "█", KEYS[k]);
        }
      }
      // steam off the hot slice
      for (let k = 0; k < 12; k++) {
        const a = (t * 0.45 + k / 12) % 1;
        const x = sx - 10 + (k % 6) * 4 + Math.sin(a * 7 + k) * 2, y = Math.min(crustY, tipY) - 1 - a * 9;
        if (y >= 0) g.set(x, y, a < 0.4 ? "▒" : "░", KEYS[STEAM + (a < 0.5 ? 2 : 1)]);
      }
    }
    // pizza cutter wheel
    let wa = null;
    if (p < 1.8) wa = [A0, cut1]; else if (p < 3.8) wa = [A1, cut2];
    if (wa) {
      const [hx, hy] = edge(wa[0], wa[1] * 1.02);
      const wx = hx, wy = hy - 2;
      const spin = -wa[1] * 14;
      g.line(wx, wy, wx + 16, wy - 12, "█", KEYS[HANDLE + 1]);
      g.line(wx + 1, wy, wx + 17, wy - 12, "▓", KEYS[HANDLE + 2]);
      for (let y = Math.floor(wy - 3); y <= wy + 3; y++) for (let x = Math.floor(wx - 5); x <= wx + 5; x++) {
        const d = Math.hypot((x - wx) / 4.6, (y - wy) / 2.4);
        if (d > 1) continue;
        const ang = Math.atan2((y - wy) * 2, x - wx) + spin;
        const spoke = Math.abs(Math.sin(ang * 2)) < 0.25;
        g.set(x, y, "█", KEYS[STEEL + (d > 0.78 ? 3 : d < 0.3 ? 4 : spoke ? 0 : 1 + (x < wx ? 1 : 0))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"popcorn-pot-pop":()=>{
/* popcorn-pot-pop: a steel pot on a gas flame, the lid rattling as popcorn bursts out and piles up on the stovetop. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TILE = add(gradient(["#3a1e14", "#5e3020", "#80452c", "#a65e3a"], 5));
const STEEL = add(gradient(["#24282e", "#454b55", "#6e7682", "#a2aab6", "#d8dee6", "#ffffff"], 8));
const STOVE = add(["#08080a", "#16161a", "#26262c", "#3c3c44"]);
const FLAME = add(["#1a3aa8", "#3a7aff", "#9ad0ff"]);
const CORN = add(["#c89a3a", "#f2d27a", "#fff4d6", "#ffffff"]);
const HANDLE = add(["#0c0c0e", "#26262c"]);
const STEAM = add(["#7a6a62", "#b8aca4", "#ece4dc"]);

const meta = {
  slug: "popcorn-pot-pop",
  name: "Popcorn Pot",
  category: "food",
  note: "A steel pot sits on a blue gas flame, the lid rattling as fluffy popcorn bursts out in arcs and piles up across the stovetop.",
  tags: ["popcorn", "movie night", "snack", "kitchen", "food", "loader"],
  cols: 76, rows: 36, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(4);
  const cx = 38, rimY = 17, potW = 15, groundY = 29, GR = 46;
  const corn = [];
  while (corn.length < 46) {
    const x0 = cx + (R() - 0.5) * 18, y0 = rimY - 1;
    const vy = 16 + R() * 10, vx = (R() < 0.5 ? -1 : 1) * (7 + R() * 14);
    const tl = (vy + Math.sqrt(vy * vy + 2 * GR * (groundY - y0))) / GR;
    const lx = x0 + vx * tl;
    if (Math.abs(lx - cx) < potW + 4 || lx < 1 || lx > cols - 3) continue;
    corn.push({ x0, y0, vx, vy, tl, lx: Math.round(lx), per: 4 + R() * 5, ph: R(), sh: R() < 0.5 });
  }
  const heights = new Int8Array(cols);
  return (t) => {
    // warm tiled wall
    for (let y = 0; y < groundY; y++) for (let x = 0; x < cols; x++) {
      const grout = y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0;
      const v = clamp(0.35 + fbm(x * 0.05, y * 0.1, 2) * 0.4 - (grout ? 0.25 : 0) + Math.exp(-Math.hypot((x - cx) / 30, (y - 10) / 12)) * 0.25);
      g.set(x, y, grout ? "▒" : "█", KEYS[TILE + Math.min(4, Math.floor(v * 5))]);
    }
    // stovetop
    for (let y = groundY; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === groundY ? "▀" : "█", KEYS[STOVE + (y === groundY ? 3 : y < groundY + 3 ? 1 : 0)]);
    // gas flame ring under the pot
    for (let x = cx - 12; x <= cx + 12; x++) {
      const f = noise2(x * 0.6, t * 6, 2);
      g.set(x, groundY - 1, f > 0.55 ? "▲" : "█", KEYS[FLAME + (f > 0.6 ? 2 : f > 0.35 ? 1 : 0)]);
    }
    for (let x = cx - 14; x <= cx + 14; x++) g.set(x, groundY, "█", KEYS[STOVE + 2]);
    // steam puffs escaping the lid
    for (let k = 0; k < 10; k++) {
      const a = (t * 0.35 + k / 10) % 1;
      const x = cx - 10 + (k * 7) % 21 + Math.sin(a * 6 + k) * 2, y = rimY - 5 - a * 11;
      g.set(x, y, a < 0.4 ? "▓" : a < 0.7 ? "▒" : "░", KEYS[STEAM + (a < 0.4 ? 2 : a < 0.7 ? 1 : 0)]);
    }
    // pot body
    for (let y = rimY; y < groundY - 1; y++) for (let x = cx - potW; x <= cx + potW; x++) {
      const u = (x - cx) / potW;
      let v = clamp(Math.sqrt(1 - u * u) * 0.55 + 0.25 - u * 0.25);
      if (Math.abs(u + 0.5) < 0.07) v = 1;
      if (y === rimY) v = 0.9;
      g.set(x, y, y === rimY ? "▄" : "█", KEYS[STEEL + Math.min(7, Math.floor(v * 8))]);
    }
    for (const s of [-1, 1]) { g.text(s < 0 ? cx - potW - 6 : cx + potW + 1, rimY + 2, "██████", KEYS[HANDLE + 1]); }
    // popcorn mound bubbling up in the open pot
    for (let x = cx - potW + 1; x <= cx + potW - 1; x++) {
      const hgt = 1 + Math.floor(noise2(x * 0.4, t * 3, 5) * 3 * (1 - Math.abs(x - cx) / potW * 0.6));
      for (let k = 0; k < hgt; k++) g.set(x, rimY - k, "█", KEYS[CORN + ((x + k + Math.floor(t * 4)) % 3 === 0 ? 1 : 2)]);
    }
    // lid, lifted and rattling
    const jig = Math.sin(t * 23) * 0.5 + Math.sin(t * 37) * 0.5;
    const ly = rimY - 4 + Math.round(jig * 0.6), tilt = jig > 0 ? 1 : 0;
    for (let x = cx - potW - 1; x <= cx + potW + 1; x++) {
      const yy = ly + (x > cx ? -tilt : 0) + (Math.abs(x - cx) > potW - 2 ? 1 : 0);
      g.set(x, yy, "█", KEYS[STEEL + (x < cx - 6 ? 6 : x < cx + 4 ? 5 : 3)]);
    }
    g.text(cx - 2, ly - 1 - (tilt ? 0 : 0), "▄██▄", KEYS[HANDLE + 1]);
    // popcorn: flying arcs out of the pot, then resting in piles
    heights.fill(0);
    for (const c of corn) {
      const a = ((t / c.per + c.ph) % 1) * c.per;
      if (a < c.tl) {
        const x = c.x0 + c.vx * a, y = c.y0 - c.vy * a + 0.5 * GR * a * a;
        g.set(x, y, "█", KEYS[CORN + 3]); g.set(x + 1, y, c.sh ? "▓" : "█", KEYS[CORN + 1]);
      } else {
        const h = Math.max(heights[c.lx], heights[c.lx + 1] || 0);
        heights[c.lx] = h + 1; heights[c.lx + 1] = h + 1;
        g.set(c.lx, groundY - 1 - h, "█", KEYS[CORN + (h % 2 ? 2 : 3)]); g.set(c.lx + 1, groundY - 1 - h, "█", KEYS[CORN + (c.sh ? 1 : 2)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pour-over-drip":()=>{
/* pour-over-drip: a gooseneck kettle spirals water onto a ceramic pour-over cone, coffee dripping into a glass carafe. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#16120e", "#2a221a", "#3e3226", "#564634", "#74604a"], 7));
const WOOD = add(gradient(["#2c160a", "#5a3218", "#8a5428", "#b47a40"], 5));
const CERAMIC = add(gradient(["#8a8680", "#c4c0b8", "#ece8e0", "#ffffff"], 6));
const KETTLE = add(gradient(["#1e1e24", "#3e3e48", "#6a6a76", "#9c9caa", "#d0d0da", "#ffffff"], 6));
const GLASS = add(["#4a5a62", "#7a929e", "#b4ccd6", "#e8f6fc"]);
const COFFEE = add(gradient(["#1a0a04", "#3a1a08", "#5e2e10", "#8a4c1e", "#c4823e", "#eab878"], 8));
const WATER = add(["#9ab4c0", "#d4ecf4", "#ffffff"]);
const COLLAR = add(["#4a2410", "#7a4420", "#a8642e"]);
const STEAM = add(gradient(["#5a6a64", "#9aa8a2", "#dce4e0", "#ffffff"], 5));

const meta = {
  slug: "pour-over-drip",
  name: "Pour Over Drip",
  category: "food",
  note: "A gooseneck kettle spirals hot water over blooming grounds in a ceramic cone while coffee drips steadily into a glass carafe.",
  tags: ["coffee", "pour-over", "cafe", "morning", "loader", "wallpaper"],
  cols: 72, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 40, rimY = 13, tipY = 22, tableY = 34;
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const pouring = p < 8;
    const level = p < 11 ? 0.12 + 0.68 * smooth(p / 11) : 0.8 - 0.68 * smooth((p - 11));
    // wall with window light, wooden counter
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < tableY) {
        const light = Math.exp(-Math.hypot((x - 58) / 22, (y - 6) / 12));
        const v = clamp(0.15 + light * 0.6 + fbm(x * 0.07, y * 0.14, 3) * 0.3);
        g.set(x, y, v > 0.55 ? "▓" : v > 0.3 ? "▒" : "░", KEYS[WALL + Math.min(6, Math.floor(v * 7))]);
      } else {
        const v = clamp(0.3 + fbm(x * 0.04, y * 1.2, 2) * 0.6 - (y - tableY) * 0.05);
        g.set(x, y, y === tableY ? "▄" : "█", KEYS[WOOD + Math.min(4, Math.floor(v * 5))]);
      }
    }
    // steam above the coffee bed
    for (let k = 0; k < 3; k++) for (let y = 1; y < rimY - 1; y++) {
      const hgt = (rimY - 1 - y) / (rimY - 2);
      const xc = cx - 5 + k * 5 + Math.sin(y * 0.4 + t * 1.6 + k * 2) * (1 + hgt * 3) + (noise2(y * 0.2 + t * 0.5, k, 3) - 0.5) * 5 * hgt;
      for (let x = Math.floor(xc - 2); x <= xc + 2; x++) {
        const d = Math.exp(-(((x - xc) / (1 + hgt * 1.5)) ** 2)) * (1 - hgt) * (0.5 + 0.5 * noise2(x * 0.3, y * 0.6 + t * 2, k));
        if (d > 0.2) g.set(x, y, d > 0.5 ? "▒" : "░", KEYS[STEAM + Math.min(4, Math.floor(d * 6))]);
      }
    }
    // carafe: a glass bulb with a wooden collar
    const by = 29, brx = 14, bry = 5;
    const liqTop = Math.round(by + bry - level * (bry * 2 + 1));
    for (let y = 23; y < tableY; y++) for (let x = cx - brx - 1; x <= cx + brx + 1; x++) {
      let w;
      if (y < 25) w = 5; else { const dy = (y - by) / bry; w = brx * Math.sqrt(Math.max(0, 1 - Math.min(1, dy * dy) * (dy < 0 ? 0.75 : 0.55))); }
      const dx = x - cx;
      if (Math.abs(dx) > w) continue;
      const rim = Math.abs(dx) > w - 1.2;
      if (y >= liqTop && !rim) {
        const u = dx / w;
        let v = clamp(0.25 + (1 - Math.abs(u)) * 0.25 - u * 0.15 + (y === liqTop ? 0.45 : 0));
        if (Math.abs(u + 0.6) < 0.08) v = 0.8;
        g.set(x, y, "█", KEYS[COFFEE + Math.min(7, Math.floor(v * 8))]);
      } else if (rim) g.set(x, y, "█", KEYS[GLASS + (dx < 0 ? 2 : 1)]);
      else g.set(x, y, Math.abs(dx + w * 0.55) < 0.8 ? "▒" : "░", KEYS[GLASS + (Math.abs(dx + w * 0.55) < 0.8 ? 3 : 0)]);
    }
    for (let x = cx - 6; x <= cx + 6; x++) for (let y = 23; y <= 24; y++) g.set(x, y, "█", KEYS[COLLAR + ((x + y) % 3 === 0 ? 2 : y === 23 ? 1 : 0)]);
    // drips from the cone tip into the carafe
    if (pouring || p < 9.5) {
      const steady = pouring && p > 1;
      for (let y = tipY + 1; y < liqTop; y++) {
        if (steady) g.set(cx, y, (y + Math.floor(t * 20)) % 4 === 0 ? "•" : "│", KEYS[COFFEE + 4]);
        else if ((y + Math.floor(t * 14)) % 5 === 0) g.set(cx, y, "•", KEYS[COFFEE + 4]);
      }
      for (let k = -1; k <= 1; k++) if (Math.sin(t * 9 + k * 2) > 0.3) g.set(cx + k * 2, liqTop - 1, "°", KEYS[COFFEE + 6]);
    }
    // ceramic cone with a paper filter edge
    for (let y = rimY; y <= tipY; y++) {
      const f = (y - rimY) / (tipY - rimY);
      const w = 13 - f * 9.5;
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        let v = clamp(Math.sqrt(1 - u * u) * 0.6 + 0.3 - u * 0.25 - f * 0.1);
        if (y % 3 === 1 && Math.abs(u) < 0.85) v -= 0.12;
        g.set(x, y, "█", KEYS[CERAMIC + Math.min(5, Math.max(0, Math.floor(v * 6)))]);
      }
    }
    for (let x = cx - 2; x <= cx + 2; x++) g.set(x, tipY, "█", KEYS[CERAMIC + 1]);
    for (let x = cx - 15; x <= cx + 15; x++) g.set(x, rimY - 1, "▄", KEYS[CERAMIC + 4]);
    // the bed of grounds, blooming where the water lands
    const sx = cx + Math.cos(t * 2.2) * 7, bloom = pouring ? smooth(clamp(p / 2)) : 1 - smooth(clamp((p - 8) / 3));
    for (let y = rimY - 3; y <= rimY - 1; y++) for (let x = cx - 13; x <= cx + 13; x++) {
      const e = ((x - cx) / 13) ** 2 + ((y - rimY + 1.5) / 1.6) ** 2;
      const dome = bloom * 0.6 * Math.exp(-(((x - cx) / 9) ** 2));
      if (e > 1 + dome || (y === rimY - 3 && e > 0.5 + dome)) continue;
      const near = Math.exp(-(((x - sx) / 3) ** 2));
      const bub = noise2(x * 0.8 + t * 1.5, y * 2 - t * 0.8, 5) > 0.68 && pouring;
      const v = clamp(0.35 + fbm(x * 0.3, y, 2) * 0.3 + near * 0.35 * bloom);
      g.set(x, y, "█", KEYS[COFFEE + (bub ? 7 : Math.min(6, Math.floor(v * 7)))]);
    }
    // gooseneck kettle
    for (let y = 3; y <= 14; y++) for (let x = 1; x <= 25; x++) {
      const d = Math.hypot((x - 13) / 11.5, (y - 9.5) / 5.2);
      if (d > 1 || y < 4) continue;
      let v = clamp(0.62 - (x - 13) * 0.035 - (y - 7) * 0.05);
      if (Math.abs(x - 8) < 1.2 && y > 5 && y < 13) v = 1;
      g.set(x, y, "█", KEYS[KETTLE + Math.min(5, Math.floor(v * 6))]);
    }
    g.text(6, 3, "▄▄▄▄▄▄▄▄▄▄▄▄▄▄", KEYS[KETTLE + 3]);
    g.text(11, 2, "▄██▄", KEYS[KETTLE + 1]);
    for (let y = 5; y <= 12; y++) g.set(0, y, "█", KEYS[KETTLE + 1]);
    g.set(1, 4, "▄", KEYS[KETTLE + 1]); g.set(1, 13, "▀", KEYS[KETTLE + 1]);
    // spout: up from the base then out over the cone
    const tilt = pouring ? 1 : 0;
    const spout = [[23, 13], [26, 11], [28, 8], [30, 6], [33, 5], [35, 5 + tilt]];
    for (let i = 0; i < spout.length - 1; i++) {
      g.line(spout[i][0], spout[i][1], spout[i + 1][0], spout[i + 1][1], "█", KEYS[KETTLE + 2]);
      g.line(spout[i][0], spout[i][1] - 1, spout[i + 1][0], spout[i + 1][1] - 1, "▄", KEYS[KETTLE + 4]);
    }
    // water stream arcing to the moving pour point
    if (pouring && p > 0.3) {
      const [tx, ty] = spout[spout.length - 1];
      const ex = sx, ey = rimY - 2;
      for (let i = 1; i <= 24; i++) {
        const f = i / 24;
        const x = tx + (ex - tx) * f + Math.sin(f * Math.PI) * 1.2, y = ty + (ey - ty) * f * f * 0.3 + (ey - ty) * f * 0.7;
        g.set(Math.round(x), Math.round(y), f < 0.5 ? "█" : "▓", KEYS[WATER + (Math.sin(f * 20 - t * 30) > 0.5 ? 2 : 1)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ramen-noodle-lift":()=>{
/* ramen-noodle-lift: a steaming bowl of ramen, chopsticks lifting a tangle of noodles out of the broth. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#120806", "#26140e", "#3e2418", "#5a3422"], 6));
const WOOD = add(gradient(["#2e170a", "#5a3216", "#8a5426", "#b8783a"], 6));
const BOWL = add(gradient(["#1a0505", "#4a0d0c", "#8a1a15", "#c8342a", "#ee6a50"], 8));
const BROTH = add(gradient(["#6a300c", "#a85a18", "#d88e30", "#f2bc5e", "#fff0b8"], 8));
const NOODLE = add(["#b88a30", "#e8c25c", "#fff0a8"]);
const EGG = add(["#e6dfd2", "#ffffff", "#f07e14", "#ffb43a"]);
const PORK = add(["#6a3220", "#b06448", "#e49c84", "#f6cdb8"]);
const NORI = add(["#0c160e", "#1c2e1e"]);
const ONION = add(["#2e7a24", "#86dc52"]);
const NARUTO = add(["#fff6f0", "#ff4f86"]);
const STICK = add(["#5a2e12", "#a8682c", "#e8b070"]);
const STEAM = add(gradient(["#5e504a", "#9c8e86", "#dcd4cc", "#ffffff"], 6));

const meta = {
  slug: "ramen-noodle-lift",
  name: "Ramen Noodle Lift",
  category: "food",
  note: "A deep red bowl of ramen with egg, pork and nori, chopsticks lifting a tangle of noodles out of the steaming broth.",
  tags: ["ramen", "noodles", "food", "steam", "cozy", "hero"],
  cols: 84, rows: 36, fps: 24,
  palette: palette(P),
};

const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 40, rimY = 16, rx = 31, ry = 6, tableY = 29;
  const dens = new Float32Array(cols * rows);
  const onions = [];
  for (let i = 0; i < 26; i++) onions.push([cx - 24 + ((i * 37) % 48), rimY - 4 + ((i * 13) % 9)]);
  return (t) => {
    // back wall and counter
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < tableY) {
        const glow = Math.exp(-Math.hypot((x - cx) / 34, (y - 10) / 14));
        const v = clamp(0.1 + glow * 0.6 + fbm(x * 0.08, y * 0.16, 3) * 0.25);
        g.set(x, y, v > 0.5 ? "▒" : "░", KEYS[WALL + Math.min(5, Math.floor(v * 6))]);
      } else {
        const grain = fbm(x * 0.04, y * 1.3, 3) + Math.sin(x * 0.2 + y) * 0.04;
        const v = clamp(0.2 + grain * 0.6 + (y - tableY) * 0.04);
        g.set(x, y, y === tableY ? "▄" : v > 0.5 ? "▓" : "█", KEYS[WOOD + Math.min(5, Math.floor(v * 6))]);
      }
    }
    // steam rising behind the bowl
    dens.fill(0);
    for (let y = 0; y < rimY; y++) {
      const hgt = (rimY - y) / rimY;
      for (let k = 0; k < 4; k++) {
        const ph = y * 0.33 + t * 1.5 + k * 1.9;
        const xc = cx - 15 + k * 10 + Math.sin(ph) * (1 + hgt * 4) + (noise2(y * 0.12 + t * 0.5, k * 3, 4) - 0.5) * 8 * hgt;
        const w = 1.5 + hgt * 3;
        for (let x = Math.max(0, Math.floor(xc - w * 2.5)); x <= Math.min(cols - 1, xc + w * 2.5); x++) {
          const puff = 0.5 + 0.5 * noise2(x * 0.25, y * 0.5 + t * 2.2, k + 9);
          dens[x + y * cols] += Math.exp(-(((x - xc) / w) ** 2)) * puff * Math.pow(1 - hgt, 0.8);
        }
      }
    }
    for (let i = 0; i < cols * rimY; i++) if (dens[i] > 0.16) {
      const v = clamp(dens[i]);
      g.set(i % cols, (i / cols) | 0, v > 0.65 ? "▓" : v > 0.38 ? "▒" : "░", KEYS[STEAM + Math.min(5, Math.floor(v * 6))]);
    }
    // nori sheet standing up at the back
    for (let y = rimY - 11; y <= rimY - 2; y++) for (let x = cx + 11; x <= cx + 19; x++) {
      const tilt = Math.floor((rimY - y) * 0.3);
      g.set(x + tilt, y, (x + y) % 3 ? "█" : "▓", KEYS[NORI + ((x + y) % 4 === 0 ? 1 : 0)]);
    }
    // bowl body: a deep round bowl lit from the left
    for (let y = rimY; y <= tableY + 3; y++) {
      const fy = (y - rimY) / (tableY + 4 - rimY);
      const w = rx * Math.sqrt(Math.max(0, 1 - fy * fy * 0.92));
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        let lit = Math.sqrt(Math.max(0, 1 - u * u)) * 0.6 + 0.2 - u * 0.25 - fy * 0.25;
        if (Math.abs(u + 0.45) < 0.06) lit += 0.3;
        const band = y === rimY + ry + 2 || y === rimY + ry + 3;
        const ch = band ? ((x + (y === rimY + ry + 2 ? 0 : 2)) % 4 < 2 ? "▀" : "▄") : "█";
        g.set(x, y, ch, KEYS[BOWL + Math.min(7, Math.max(0, Math.floor(clamp(band ? lit + 0.35 : lit) * 8)))]);
      }
    }
    if (tableY + 4 < rows) for (let x = cx - 12; x <= cx + 12; x++) g.set(x, tableY + 4, "▀", KEYS[BOWL + 1]);
    // the opening: rim ring and broth with drifting oil spots
    for (let y = rimY - ry; y <= rimY + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const e = ((x - cx) / rx) ** 2 + ((y - rimY) / ry) ** 2;
      if (e > 1) continue;
      if (e > 0.78) { g.set(x, y, "█", KEYS[BOWL + (y < rimY ? 3 : 6)]); continue; }
      const oil = noise2(x * 0.3 + t * 0.4, y * 0.7 - t * 0.2, 3);
      let v = 0.35 + fbm(x * 0.1 - t * 0.15, y * 0.3, 2) * 0.35 - (y - rimY) * 0.03;
      if (oil > 0.78) v = 0.95;
      g.set(x, y, "█", KEYS[BROTH + Math.min(7, Math.floor(clamp(v) * 8))]);
    }
    // noodle nest in the broth
    for (let y = rimY - 3; y <= rimY + 3; y++) for (let x = cx - 9; x <= cx + 7; x++) {
      const e = ((x - cx + 1) / 9) ** 2 + ((y - rimY) / 3.4) ** 2;
      if (e > 1) continue;
      const s = Math.sin(x * 0.9 + Math.sin(y * 2.1) * 2 + t * 0.6);
      g.set(x, y, s > -0.3 ? "█" : "▓", KEYS[s > 0.5 ? NOODLE + 2 : s > -0.3 ? NOODLE + 1 : NOODLE]);
    }
    // egg halves
    for (const [ex, ey] of [[cx - 19, rimY - 1], [cx - 13, rimY + 2]]) {
      for (let y = ey - 2; y <= ey + 2; y++) for (let x = ex - 5; x <= ex + 5; x++) {
        const d = Math.hypot((x - ex) / 5, (y - ey) / 2.2);
        if (d > 1) continue;
        g.set(x, y, "█", KEYS[d < 0.45 ? EGG + (d < 0.25 ? 3 : 2) : EGG + (x < ex ? 1 : 0)]);
      }
    }
    // pork slices
    for (const [px, py] of [[cx + 9, rimY + 1], [cx + 17, rimY - 1]]) {
      for (let y = py - 2; y <= py + 2; y++) for (let x = px - 5; x <= px + 5; x++) {
        const d = Math.hypot((x - px) / 5, (y - py) / 2.3);
        if (d > 1) continue;
        const sw = Math.sin(Math.atan2(y - py, (x - px) / 2) * 1 + d * 9);
        g.set(x, y, "█", KEYS[PORK + (d > 0.82 ? 0 : sw > 0.5 ? 3 : x < px ? 2 : 1)]);
      }
    }
    // fish cake with its pink swirl
    for (let y = rimY + 2; y <= rimY + 4; y++) for (let x = cx - 5; x <= cx + 1; x++) {
      const d = Math.hypot((x - cx + 2) / 3.2, (y - rimY - 3) / 1.4);
      if (d > 1) continue;
      g.set(x, y, "█", KEYS[NARUTO + (Math.abs(d - 0.5) < 0.2 ? 1 : 0)]);
    }
    for (const [ox, oy] of onions) {
      const e = ((ox - cx) / rx) ** 2 + ((oy - rimY) / ry) ** 2;
      if (e < 0.7) g.set(ox, oy, "█", KEYS[ONION + ((ox + oy) % 2)]);
    }
    // chopsticks lift the noodles, hold, and lower them back
    const p = (t % 6) / 6;
    const h = smooth(clamp(p / 0.35)) * (1 - smooth(clamp((p - 0.7) / 0.3)));
    const bob = Math.sin(t * 5) * 0.4 * h;
    const tipY = Math.round(rimY - 2 - h * 11 + bob), tipX = cx + 1;
    // hanging noodles, swaying, fanning into the nest
    for (let k = 0; k < 7; k++) {
      const x0 = tipX - 2 + k * 0.75;
      const span = rimY - tipY;
      for (let y = tipY + 1; y <= rimY; y++) {
        const f = (y - tipY) / Math.max(1, span);
        const x = x0 + Math.sin(y * 0.8 + k * 1.7 + t * 3) * 0.6 * f + (k - 3) * f * 1.1 + Math.sin(t * 1.7) * f * 0.8;
        g.set(Math.round(x), y, k % 3 === 0 ? "▓" : "█", KEYS[NOODLE + (k % 2 ? 1 : 2)]);
      }
    }
    // drips falling from the lifted noodles
    if (h > 0.6) for (let d = 0; d < 3; d++) {
      const a = (t * 1.3 + d * 0.33) % 1;
      const y = Math.round(tipY + 2 + a * (rimY - tipY - 2));
      g.set(tipX - 3 + d * 3, y, "•", KEYS[BROTH + 5]);
    }
    for (const [sx, sy, dx] of [[cx + 32, -3, 0], [cx + 36, -1, 3]]) {
      g.line(sx, sy, tipX + dx, tipY + (dx ? 1 : 0), "█", KEYS[STICK + 1]);
      g.line(sx + 1, sy, tipX + dx + 1, tipY + (dx ? 1 : 0), "▓", KEYS[STICK + 2]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sizzling-skewer-grill":()=>{
/* sizzling-skewer-grill: kebab skewers turning over glowing charcoal, flames licking up, fat spitting and smoke rolling off. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const NIGHT = add(gradient(["#0a0606", "#1a0e0a", "#2e1810", "#48240e"], 5));
const FIRE = add(gradient(["#3a0804", "#8a1a06", "#d8400c", "#ff8a1e", "#ffd04a", "#fff6c0"], 10));
const IRON = add(gradient(["#121216", "#2a2a32", "#464652", "#6e6e7c", "#a8a8b6"], 5));
const MEAT = add(gradient(["#2a0e06", "#5a220e", "#8e3e1a", "#c06a34", "#e09a5a"], 6));
const RED = add(["#6a0a08", "#b81e14", "#f04a2c"]);
const GREEN = add(["#1a4a10", "#3a8a1e", "#78c83a"]);
const ONION = add(["#a89870", "#e4d8b8", "#fff8e8"]);
const STEEL = add(["#7a808a", "#c4cad2", "#ffffff"]);
const SMOKE = add(gradient(["#3a3532", "#66605c", "#9a9490", "#d0cac4"], 5));

const meta = {
  slug: "sizzling-skewer-grill",
  name: "Sizzling Skewer Grill",
  category: "food",
  note: "Three kebab skewers of meat, peppers and onion turn over glowing charcoal while flames lick up, fat spits and smoke rolls away.",
  tags: ["grill", "barbecue", "kebab", "fire", "summer", "food"],
  cols: 90, rows: 34, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(11);
  const kinds = ["meat", "red", "meat", "onion", "meat", "green", "meat", "red", "meat"];
  const skewers = [0, 1, 2].map((i) => ({ y: 9 + i * 5, x0: 12 + i * 2, ph: i * 1.3, sp: 0.9 + i * 0.25, order: kinds.slice(i % 3).concat(kinds.slice(0, i % 3)) }));
  const spits = Array.from({ length: 34 }, () => ({ x: 14 + R() * 62, ph: R(), per: 0.8 + R() * 1.4, vx: (R() - 0.5) * 10, vy: 8 + R() * 9 }));
  const top = 23;
  return (t) => {
    // night backyard with drifting smoke
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const glow = Math.exp(-Math.hypot((x - 45) / 40, (y - 22) / 10));
      const v = clamp(0.08 + glow * 0.75 + fbm(x * 0.06, y * 0.15, 2) * 0.15);
      g.set(x, y, v > 0.45 ? "▒" : "░", KEYS[NIGHT + Math.min(4, Math.floor(v * 5))]);
      if (y < 12) {
        let s = 0;
        for (let k = 0; k < 3; k++) {
          const hgt = (12 - y) / 12;
          const xc = 22 + k * 23 + Math.sin(y * 0.3 + t * 1.2 + k * 2) * (1 + hgt * 4) + hgt * 10;
          s += Math.exp(-(((x - xc) / (2 + hgt * 6)) ** 2)) * fbm(x * 0.12, y * 0.25 + t * 0.9, 2, k) * (1.2 - hgt * 0.6);
        }
        if (s > 0.18) g.set(x, y, s > 0.5 ? "▓" : s > 0.32 ? "▒" : "░", KEYS[SMOKE + Math.min(4, Math.floor(s * 5))]);
      }
    }
    // flames licking up from the coals, behind the skewers
    for (let x = 8; x <= 82; x++) {
      const hgt = Math.max(0, fbm(x * 0.16, t * 2.4, 3) - 0.3) * 44 * (0.6 + 0.4 * Math.sin(x * 0.3 + t * 3));
      for (let k = 0; k < hgt; k++) {
        const y = top - 1 - k;
        if (y < 4) break;
        const heat = 1 - k / Math.max(1, hgt);
        g.set(x, y, heat > 0.5 ? "█" : heat > 0.25 ? "▓" : "▒", KEYS[FIRE + 2 + Math.min(7, Math.floor(heat * 7))]);
      }
    }
    // grill box with glowing coals in the top
    for (let y = top; y < rows - 2; y++) for (let x = 6; x <= 84; x++) {
      if (y <= top + 3) {
        const n = fbm(x * 0.25, y * 0.7 + t * 0.4, 3) + 0.15 * noise2(x * 0.5, t * 3, 7);
        const v = clamp((n - 0.25) * 1.6);
        g.set(x, y, "█", KEYS[FIRE + Math.min(9, Math.floor(v * 10))]);
      } else {
        let v = clamp(0.45 - (y - top) * 0.03 + (Math.abs(x - 14) < 2 ? 0.4 : 0) - (x > 70 ? 0.15 : 0));
        if (y === top + 4) v = 0.8;
        if (y > top + 5 && y < top + 8 && x > 30 && x < 60 && x % 3 === 0) v = 0;
        g.set(x, y, "█", KEYS[IRON + Math.min(4, Math.floor(v * 5))]);
      }
    }
    for (const lx of [10, 80]) for (let y = rows - 2; y < rows; y++) g.set(lx, y, "█", KEYS[IRON + 2]);
    // grate bars
    for (let x = 6; x <= 84; x++) if (x % 3 === 0) for (let y = top - 1; y <= top; y++) g.set(x, y, "▓", KEYS[IRON + 1]);
    g.hline(5, 85, top, "▀", KEYS[IRON + 3]);
    // skewers, each chunk turning so its char stripes and lit face roll round
    skewers.forEach((s, si) => {
      const rot = t * s.sp + s.ph;
      g.hline(s.x0 - 6, s.x0 + 72, s.y, "─", KEYS[STEEL + 1]);
      const hc = "│/─\\"[Math.floor(rot * 4 / TAU * 2) & 3];
      g.set(s.x0 + 73, s.y - 1, hc, KEYS[STEEL + 2]); g.set(s.x0 + 73, s.y, "●", KEYS[STEEL]); g.set(s.x0 + 73, s.y + 1, hc, KEYS[STEEL + 2]);
      s.order.forEach((kind, ci) => {
        const cx0 = s.x0 + ci * 7 + (kind === "meat" ? 0 : 1), w = kind === "meat" ? 7 : 5;
        for (let dy = -1; dy <= 1; dy++) for (let dx = 0; dx < w; dx++) {
          const x = cx0 + dx, y = s.y + dy;
          const face = (dy + 1) / 2;
          const turn = Math.sin(rot * 2 + face * 2.4 + ci);
          const lit = clamp(0.5 + turn * 0.3 - dy * 0.15 + (dx === 0 || dx === w - 1 ? -0.2 : 0));
          const charred = Math.sin((dx + ci) * 1.7 + rot * 3 + dy * 2) > 0.75;
          let k;
          if (kind === "meat") k = MEAT + (charred ? 0 : Math.min(5, 1 + Math.floor(lit * 5)));
          else if (kind === "red") k = RED + (charred ? 0 : lit > 0.55 ? 2 : 1);
          else if (kind === "green") k = GREEN + (charred ? 0 : lit > 0.55 ? 2 : 1);
          else k = ONION + (charred ? 0 : lit > 0.5 ? 2 : 1);
          g.set(x, y, "█", KEYS[k]);
        }
      });
    });
    // spitting fat: sparks flying up in arcs and falling back
    for (const sp of spits) {
      const a = ((t / sp.per + sp.ph) % 1) * sp.per;
      const x = sp.x + sp.vx * a, y = top - 3 - sp.vy * a + 14 * a * a;
      if (y < top - 1 && y > 0) g.set(x, y, a < sp.per * 0.3 ? "•" : a < sp.per * 0.6 ? "·" : "'", KEYS[FIRE + (a < sp.per * 0.4 ? 9 : 7)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"soup-ladle-bowls":()=>{
/* soup-ladle-bowls: a ladle dips into a steaming pot of tomato soup and fills a row of bowls one after another. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#3a2a1e", "#4e3a2a", "#665038", "#7e6648"], 5));
const COUNTER = add(gradient(["#1a1410", "#2e241c", "#463828"], 3));
const POT = add(gradient(["#4a0c0a", "#7a1612", "#b0241a", "#e0442e", "#ff7a5a"], 7));
const SOUP = add(gradient(["#8a1e08", "#b8360e", "#e05a1a", "#f8862e", "#ffb45a"], 6));
const CREAM = add(["#f4e4d0", "#fff8ee"]);
const HERB = add(["#2a6a1a", "#5aa83a"]);
const BOWL = add(gradient(["#8a8e96", "#c4c8d0", "#eef2f6", "#ffffff"], 5));
const LADLE = add(["#5a626c", "#9aa2ac", "#dce2e8"]);
const STEAM = add(gradient(["#6a5e56", "#a49890", "#dcd4cc", "#ffffff"], 4));

const meta = {
  slug: "soup-ladle-bowls",
  name: "Soup Ladle Service",
  category: "food",
  note: "A steel ladle dips into a steaming red pot of tomato soup and swings over to fill a row of white bowls one after another.",
  tags: ["soup", "dinner", "kitchen", "cozy", "food", "loader"],
  cols: 84, rows: 36, fps: 24,
  palette: palette(P),
};

const TRIP = 4, PER = 3 * TRIP + 1.6;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const pcx = 18, pry = 4, prx = 15, pTop = 15, pBot = 30, counterY = 31;
  const bowls = [42, 58, 74];
  const bowlTop = 26;
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const trip = Math.min(2, Math.floor(p / TRIP)), q = p - trip * TRIP;
    const done = p >= 3 * TRIP;
    const slide = done ? smooth((p - 3 * TRIP) / 1.6) : 0;
    // ladle path: dip (0-0.8), lift (0.8-1.4), swing (1.4-2.2), pour (2.2-3.2), return (3.2-4)
    const bx = bowls[trip];
    let lx, ly, tilt = 0;
    if (done) { lx = pcx + 4; ly = pTop - 6; }
    else if (q < 0.8) { lx = pcx + 4; ly = lerp(pTop - 6, pTop + 1, smooth(q / 0.8)); }
    else if (q < 1.4) { lx = pcx + 4; ly = lerp(pTop + 1, pTop - 8, smooth((q - 0.8) / 0.6)); }
    else if (q < 2.2) { const f = smooth((q - 1.4) / 0.8); lx = lerp(pcx + 4, bx - 2, f); ly = pTop - 8 + Math.sin(f * Math.PI) * -2 + f * 2; }
    else if (q < 3.2) { lx = bx - 2; ly = pTop - 6; tilt = smooth(clamp((q - 2.2) / 0.3)) * (1 - smooth(clamp((q - 2.95) / 0.25))); }
    else { const f = smooth((q - 3.2) / 0.8); lx = lerp(bx - 2, pcx + 4, f); ly = pTop - 6; }
    const fillOf = (i) => (i < trip ? 1 : i > trip ? 0 : clamp((q - 2.3) / 0.8));
    // wall and counter
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < counterY) {
        const grout = y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0;
        const v = clamp(0.45 + fbm(x * 0.05, y * 0.12, 2) * 0.3 + Math.exp(-Math.hypot((x - 40) / 30, (y - 10) / 12)) * 0.25 - (grout ? 0.35 : 0));
        g.set(x, y, grout ? "▒" : "█", KEYS[WALL + Math.min(4, Math.floor(v * 5))]);
      } else g.set(x, y, y === counterY ? "▀" : "█", KEYS[COUNTER + (y === counterY ? 2 : 1)]);
    }
    // steam from the pot
    for (let k = 0; k < 16; k++) {
      const a = (t * 0.32 + k / 16) % 1;
      const x = pcx - 10 + (k * 7) % 21 + Math.sin(a * 5 + k) * 2.5 + a * 3, y = pTop - 3 - a * 13;
      if (y >= 0) g.set(x, y, a < 0.3 ? "▓" : a < 0.6 ? "▒" : "░", KEYS[STEAM + (a < 0.3 ? 3 : a < 0.6 ? 2 : 1)]);
    }
    // enamel pot
    for (let y = pTop; y < pBot; y++) for (let x = pcx - prx; x <= pcx + prx; x++) {
      const u = (x - pcx) / prx;
      let v = clamp(Math.sqrt(1 - u * u) * 0.55 + 0.25 - u * 0.25);
      if (Math.abs(u + 0.5) < 0.06) v = 1;
      g.set(x, y, "█", KEYS[POT + Math.min(6, Math.floor(v * 7))]);
    }
    for (let y = pTop - pry; y <= pTop + pry; y++) for (let x = pcx - prx; x <= pcx + prx; x++) {
      const e = ((x - pcx) / prx) ** 2 + ((y - pTop) / pry) ** 2;
      if (e > 1) continue;
      if (e > 0.75) { g.set(x, y, "█", KEYS[POT + (y < pTop ? 3 : 5)]); continue; }
      const sw = fbm(x * 0.2 + t * 0.3, y * 0.5, 2);
      const herb = noise2(x * 0.9 + t * 0.4, y * 1.3, 8) > 0.8;
      g.set(x, y, "█", KEYS[herb ? HERB + ((x + y) % 2) : SOUP + Math.min(5, Math.floor(clamp(0.3 + sw * 0.6) * 6))]);
    }
    for (const s of [-1, 1]) g.text(s < 0 ? pcx - prx - 3 : pcx + prx + 1, pTop + 2, "███", KEYS[POT + 1]);
    // bowls, filling in turn, then the row slides away and fresh bowls arrive
    bowls.forEach((bx0, i) => {
      const bxx = Math.round(bx0 + slide * 50);
      const f = done ? 1 : fillOf(i);
      for (let y = bowlTop - 2; y <= bowlTop + 4; y++) for (let x = bxx - 7; x <= bxx + 7; x++) {
        const nx = (x - bxx) / 7;
        if (Math.abs(nx) > 1) continue;
        if (y <= bowlTop + 1) {
          const e = nx * nx + ((y - bowlTop + 0.5) / 2) ** 2;
          if (e > 1) continue;
          if (e > 0.7) g.set(x, y, "█", KEYS[BOWL + (y < bowlTop ? 2 : 3)]);
          else g.set(x, y, "█", KEYS[f > 0.05 ? SOUP + Math.min(5, Math.floor((0.35 + f * 0.4 + (nx < 0 ? 0.15 : 0)) * 6)) : BOWL + 0]);
        } else {
          const w = 7 - (y - bowlTop - 1) * 1.1;
          if (Math.abs(x - bxx) > w) continue;
          g.set(x, y, "█", KEYS[BOWL + Math.min(4, Math.floor(clamp(0.6 - nx * 0.35) * 5))]);
        }
      }
      if (f >= 1) { g.set(bxx - 1, bowlTop - 1, "█", KEYS[CREAM + 1]); g.set(bxx, bowlTop - 1, "█", KEYS[CREAM]); g.set(bxx + 2, bowlTop, "█", KEYS[HERB + 1]); }
    });
    if (slide > 0) bowls.forEach((bx0) => {
      const bxx = Math.round(bx0 + slide * 50 - 50);
      for (let y = bowlTop - 1; y <= bowlTop + 4; y++) for (let x = bxx - 7; x <= bxx + 7; x++) {
        const nx = (x - bxx) / 7;
        if (y <= bowlTop + 1) { if (nx * nx + ((y - bowlTop + 0.5) / 2) ** 2 <= 1) g.set(x, y, "█", KEYS[BOWL + 1]); }
        else if (Math.abs(x - bxx) <= 7 - (y - bowlTop - 1) * 1.1) g.set(x, y, "█", KEYS[BOWL + 2]);
      }
    });
    // pour stream
    if (tilt > 0.6) for (let y = Math.round(ly) + 3; y < bowlTop; y++) g.set(Math.round(lx) + 4, y, "█", KEYS[SOUP + 3 + ((y + Math.floor(t * 16)) % 3 === 0 ? 1 : 0)]);
    // ladle: bowl and long handle
    const lxR = Math.round(lx), lyR = Math.round(ly);
    for (let y = lyR - 1; y <= lyR + 2; y++) for (let x = lxR - 5; x <= lxR + 5; x++) {
      const dy = y - lyR - (tilt > 0.5 && x > lxR ? 1 : 0);
      if (Math.abs(x - lxR) + Math.max(0, dy) * 2.2 > 5.5 || dy < -1) continue;
      g.set(x, y + (tilt > 0.5 && x > lxR ? 1 : 0), "█", KEYS[dy === -1 ? (q > 0.8 && q < 2.4 && !done ? SOUP + 4 : LADLE + 2) : LADLE + (x < lxR ? 2 : 1)]);
    }
    g.line(lxR - 5, lyR - 1, lxR - 12, lyR - 13, "█", KEYS[LADLE + 1]);
    g.line(lxR - 4, lyR - 1, lxR - 11, lyR - 13, "█", KEYS[LADLE + 2]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sushi-conveyor":()=>{
/* sushi-conveyor: plates of nigiri and maki glide past on a steel conveyor belt below a swaying indigo curtain. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WOOD = add(gradient(["#2a1408", "#4a2a14", "#6e4424", "#966236", "#bc8650"], 6));
const NOREN = add(["#141e4a", "#22306e", "#3a4c9a", "#e8ecf4"]);
const STEEL = add(gradient(["#2a2e34", "#4e545e", "#7a828e", "#b0b8c4", "#e4eaf0"], 6));
const PLATES = add(["#1e5aa8", "#c82a2a", "#e8b030", "#2a9a5a", "#8a3aa8"]);
const PLATEW = add(["#c8ccd0", "#f4f6f8"]);
const RICE = add(["#d8d4c8", "#f4f2ea", "#ffffff"]);
const SALMON = add(["#e85a2a", "#ff8a4a", "#ffd0b0"]);
const TUNA = add(["#8a0e1e", "#c8203a", "#e8506a"]);
const EGG = add(["#e8b020", "#ffd84a"]);
const NORI = add(["#0a120c", "#1a2a1e"]);
const PRAWN = add(["#ff6a3a", "#fff0e0"]);
const CUC = add(["#3a9a3a", "#8ae06a"]);
const STEAM = add(["#7a6a5e", "#c4b8ae"]);

const meta = {
  slug: "sushi-conveyor",
  name: "Sushi Conveyor Belt",
  category: "food",
  note: "Colour rimmed plates of salmon, tuna, egg and prawn nigiri and cucumber maki glide past on a steel belt below a swaying indigo curtain.",
  tags: ["sushi", "japanese", "restaurant", "conveyor", "food", "banner"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(P),
};

const SPACING = 17, KINDS = ["salmon", "maki", "tuna", "egg", "prawn", "maki", "salmon"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const L = SPACING * KINDS.length;
  const beltY = 20;
  return (t) => {
    const shift = t * 5;
    // wood slat wall
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const slat = x % 5 === 0;
      const v = clamp(0.3 + fbm(x * 0.4, y * 0.05, 2) * 0.4 - (slat ? 0.25 : 0) + Math.exp(-Math.hypot((x - 50) / 50, (y - 8) / 10)) * 0.25);
      g.set(x, y, slat ? "▒" : "█", KEYS[WOOD + Math.min(5, Math.floor(v * 6))]);
    }
    // noren curtain panels sway in a draught
    for (let pnl = 0; pnl < 5; pnl++) {
      const x0 = 4 + pnl * 19, sw = Math.sin(t * 1.3 + pnl * 0.9) * 1.2;
      for (let y = 0; y < 8; y++) {
        const off = Math.round(sw * (y / 8) ** 2);
        for (let x = 0; x < 17; x++) {
          const wave = y > 3 && Math.sin((x + pnl * 3) * 0.7 + y * 1.6) > 0.75;
          g.set(x0 + x + off, y, y === 0 ? "▀" : "█", KEYS[NOREN + (y === 0 ? 0 : wave ? 3 : y < 3 ? 1 : 2)]);
        }
      }
    }
    // back counter ledge
    for (let x = 0; x < cols; x++) { g.set(x, 11, "▄", KEYS[WOOD + 4]); g.set(x, 12, "█", KEYS[WOOD + 1]); }
    // belt: moving slats and a steel rail
    for (let y = beltY - 2; y <= beltY + 2; y++) for (let x = 0; x < cols; x++) {
      const seg = ((x - Math.floor(shift)) % 6 + 6) % 6 === 0;
      g.set(x, y, "█", KEYS[STEEL + (seg ? 1 : y === beltY - 2 ? 4 : 2 + (y < beltY ? 1 : 0))]);
    }
    for (let y = beltY + 3; y <= beltY + 4; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", KEYS[STEEL + (y === beltY + 3 ? 5 : 0)]);
    for (let y = 13; y < beltY - 2; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", KEYS[WOOD + (y === 13 ? 0 : 1)]);
    // plates with sushi riding the belt
    KINDS.forEach((kind, i) => {
      const px = Math.round(((i * SPACING + shift) % L) - 12);
      if (px < -14 || px > cols + 2) return;
      const pc = PLATES + (i % 5);
      // plate
      for (let y = beltY - 2; y <= beltY + 1; y++) for (let x = px - 7; x <= px + 7; x++) {
        const d = Math.hypot((x - px) / 7, (y - beltY + 0.5) / 1.7);
        if (d < 1) g.set(x, y, "█", KEYS[d > 0.75 ? pc : PLATEW + (x < px ? 1 : 0)]);
      }
      const set = (x, y, k) => g.set(x, y, "█", KEYS[k]);
      if (kind === "maki") {
        for (const mx of [px - 5, px - 1, px + 3]) for (let y = beltY - 5; y <= beltY - 2; y++) for (let x = mx; x < mx + 3; x++) {
          if (y === beltY - 5) set(x, y, x === mx + 1 ? CUC + 1 : RICE + 2);
          else set(x, y, NORI + (x === mx ? 1 : 0));
        }
        for (const mx of [px - 5, px - 1, px + 3]) { g.set(mx, beltY - 5, "█", KEYS[RICE + 1]); g.set(mx + 2, beltY - 5, "█", KEYS[RICE + 1]); }
      } else {
        for (const nx of [px - 5, px + 1]) {
          for (let y = beltY - 3; y <= beltY - 2; y++) for (let x = nx; x < nx + 5; x++) set(x, y, RICE + (x === nx ? 0 : 1));
          for (let x = nx - 1; x < nx + 6; x++) {
            const y = beltY - 4 - (x > nx && x < nx + 4 ? 1 : 0);
            let k;
            if (kind === "salmon") k = (x + i) % 3 === 0 ? SALMON + 2 : SALMON + (x < nx + 2 ? 1 : 0);
            else if (kind === "tuna") k = TUNA + (x < nx + 1 ? 2 : x < nx + 3 ? 1 : 0);
            else if (kind === "egg") k = x === nx + 2 ? NORI : EGG + (x < nx + 2 ? 1 : 0);
            else k = (x % 2 === 0) ? PRAWN : PRAWN + 1;
            set(x, y, k);
            if (y === beltY - 5) set(x, beltY - 4, kind === "egg" && x === nx + 2 ? NORI : k);
          }
          if (kind === "egg") { set(nx + 2, beltY - 3, NORI); set(nx + 2, beltY - 2, NORI); }
          if (kind === "prawn") set(nx + 6, beltY - 5, PRAWN);
        }
      }
    });
    // front counter with a tea cup and a soy dish
    for (let y = beltY + 5; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.45 + fbm(x * 0.03, y * 1.2, 2) * 0.45 - (y - beltY - 5) * 0.05);
      g.set(x, y, y === beltY + 5 ? "▀" : "█", KEYS[WOOD + Math.min(5, Math.floor(v * 6))]);
    }
    for (let y = rows - 4; y < rows - 1; y++) for (let x = 78; x < 85; x++) g.set(x, y, "█", KEYS[y === rows - 4 ? NOREN + 3 : NOREN + 1 + (x < 81 ? 1 : 0)]);
    for (let x = 64; x < 72; x++) g.set(x, rows - 2, "█", KEYS[x === 64 || x === 71 ? PLATEW : NORI + 1]);
    for (let k = 0; k < 5; k++) {
      const a = (t * 0.4 + k / 5) % 1;
      const x = 81 + Math.sin(a * 6 + k * 2) * 1.5, y = rows - 5 - a * 4;
      g.set(x, y, a < 0.5 ? "▒" : "░", KEYS[STEAM + (a < 0.5 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tea-pour-height":()=>{
/* tea-pour-height: a silver teapot is raised high as it pours a long amber stream into a small glass, foam rising and steam curling. */
const { Grid, palette, gradient, KEYS, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TILE = add(["#0c2a36", "#14404c", "#1c5058", "#e8dcc0", "#7a6a3a", "#0a2430"]);
const SILVER = add(gradient(["#3a3e44", "#6a7078", "#9ea6b0", "#d0d8e0", "#ffffff"], 7));
const TEA = add(gradient(["#5a2008", "#8a3a10", "#b8621c", "#e0922e", "#f8c46a"], 6));
const FOAM = add(["#e8c890", "#fff0d0"]);
const GLASS = add(["#7a9aa8", "#c4dce4", "#ffffff"]);
const GOLD = add(["#8a5a14", "#d49a2a", "#f8d06a"]);
const TRAY = add(gradient(["#5a4a2a", "#9a8250", "#d4bc80", "#f4e4b0"], 4));
const MINT = add(["#2a7a2a", "#6ac04a"]);
const STEAM = add(["#7a8a8a", "#b8c4c4", "#eef4f4"]);

const meta = {
  slug: "tea-pour-height",
  name: "Tea Poured From Height",
  category: "food",
  note: "A silver teapot is lifted high as it pours a long amber stream of mint tea into a small gold-rimmed glass, foam rising and steam curling.",
  tags: ["tea", "mint tea", "pour", "drink", "cafe", "food"],
  cols: 60, rows: 40, fps: 24,
  palette: palette(P),
};

const PER = 11;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const trayY = 35;
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const tilt = smooth(clamp((p - 0.6) / 0.6)) * (1 - smooth(clamp((p - 7.4) / 0.6)));
    const rise = smooth(clamp((p - 1.2) / 2.5)) * (1 - smooth(clamp((p - 6.4) / 1.2)));
    const pouring = tilt > 0.8;
    const fill = clamp((p - 1.3) / 6.3);
    const slide = p > 9.8 ? smooth((p - 9.8) / 1.2) : 0;
    const inn = p < 0.6 ? 1 - smooth(p / 0.6) : 0;
    const gx = Math.round(38 + slide * 30 - inn * 30);
    // patterned tiles: an eight point star lattice
    for (let y = 0; y < trayY; y++) for (let x = 0; x < cols; x++) {
      const cx = ((x % 12) + 12) % 12 - 6, cy = (((y * 2) % 12) + 12) % 12 - 6;
      const star = Math.max(Math.abs(cx), Math.abs(cy)) < 3.2 || Math.abs(cx) + Math.abs(cy) < 4.6;
      const ring = Math.abs(Math.max(Math.abs(cx), Math.abs(cy)) - 3.6) < 0.6 && !star;
      g.set(x, y, "█", KEYS[TILE + (star ? ((x / 12 | 0) + (y / 6 | 0)) % 2 ? 2 : 1 : ring ? 4 : 0)]);
    }
    // brass tray
    for (let y = trayY; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", KEYS[TRAY + (y === trayY ? 3 : y === trayY + 1 ? 2 : (x + y) % 9 === 0 ? 0 : 1)]);
    // tea glass with gold band, filling, a foam cap and mint inside
    const top = 25, bot = trayY - 1, level = bot - fill * (bot - top - 1.2);
    for (let y = top; y <= bot; y++) {
      const w = 4.2 - (y - top) * 0.12;
      for (let x = Math.floor(gx - w); x <= Math.ceil(gx + w); x++) {
        const u = (x - gx) / w;
        if (Math.abs(u) > 1) continue;
        const wall = Math.abs(u) > 0.8;
        if (y === top + 2 || y === bot - 1) { g.set(x, y, "█", KEYS[GOLD + (u < 0 ? 2 : 1)]); continue; }
        if (y >= level && !wall) {
          const surf = y < level + 1 && fill > 0.25;
          g.set(x, y, "█", KEYS[surf ? FOAM + (u < 0 ? 1 : 0) : TEA + Math.min(5, Math.floor(clamp(0.5 - u * 0.25 + (y - level) * -0.02) * 6))]);
        } else g.set(x, y, wall ? "█" : "░", KEYS[GLASS + (wall ? (u < 0 ? 2 : 1) : 0)]);
      }
    }
    if (fill > 0.3) { g.set(gx + 1, Math.max(top, Math.round(level) - 1), "█", KEYS[MINT + 1]); g.set(gx + 2, Math.max(top, Math.round(level) - 2), "▀", KEYS[MINT]); }
    // teapot: high and to the left, lifted as it pours
    const px = 15, py = Math.round(lerp(17, 7, rise)), lean = tilt;
    for (let y = py - 6; y <= py + 6; y++) for (let x = px - 11; x <= px + 11; x++) {
      const yy = y - Math.round((x - px) * lean * 0.12);
      const d = Math.hypot((x - px) / 10, (yy - py - 0.5) / 5.4);
      if (d < 1) {
        const lit = clamp(Math.sqrt(1 - d * d) * 0.6 + 0.2 - (x - px) * 0.04 - (yy - py) * 0.04);
        g.set(x, y, "█", KEYS[SILVER + Math.min(6, Math.floor(lit * 7))]);
      }
    }
    // lid dome and finial
    for (let x = px - 5; x <= px + 5; x++) g.set(x, py - 5 - Math.round((x - px) * lean * 0.12), "▄", KEYS[SILVER + 4]);
    for (let x = px - 3; x <= px + 3; x++) g.set(x, py - 6 - Math.round((x - px) * lean * 0.12), "▄", KEYS[SILVER + 5]);
    g.set(px, py - 7, "●", KEYS[SILVER + 6]);
    // handle on the left
    for (let y = py - 3; y <= py + 4; y++) g.set(px - 12 - (Math.abs(y - py) < 2 ? 1 : 0), y, "█", KEYS[SILVER + 2]);
    // long curved spout reaching right, dipping as the pot tilts
    let spx = px + 9, spy = py + 3;
    for (let i = 0; i < 9; i++) {
      spx += 1; spy += i < 4 ? -0.7 : -0.15 + lean * 0.55;
      g.set(Math.round(spx), Math.round(spy), "█", KEYS[SILVER + 3]);
      g.set(Math.round(spx), Math.round(spy) + 1, "▀", KEYS[SILVER + 1]);
    }
    // the long amber stream from spout to glass
    if (pouring) {
      const ex = gx, ey = level - 0.5;
      const sx = Math.round(spx) + 1, sy = Math.round(spy);
      for (let y = sy; y <= ey; y++) {
        const f = (y - sy) / Math.max(1, ey - sy);
        const x = Math.round(lerp(sx, ex, Math.sqrt(f)) + Math.sin(y * 0.5 + t * 5) * 0.3);
        g.set(x, y, "█", KEYS[TEA + 3 + ((y + Math.floor(t * 24)) % 5 === 0 ? 2 : 1)]);
      }
      for (let k = -1; k <= 1; k++) if (Math.sin(t * 13 + k * 2) > 0.2) g.set(gx + k * 2, Math.round(level) - 1, "°", KEYS[FOAM + 1]);
    }
    // steam rising off the glass
    for (let k = 0; k < 7; k++) {
      const a = (t * 0.45 + k / 7) % 1;
      const x = gx - 3 + (k * 3) % 7 + Math.sin(a * 6 + k) * 1.5, y = top - 1 - a * 9;
      if (fill > 0.2) g.set(x, y, a < 0.4 ? "▒" : "░", KEYS[STEAM + (a < 0.4 ? 2 : 1)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"waffle-iron-open":()=>{
/* waffle-iron-open: a round waffle iron puffs steam, its lid swings open on a golden grid waffle, and it is lifted out before the lid closes again. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#2a3442", "#364456", "#46566a", "#5a6c82"], 5));
const COUNTER = add(gradient(["#d8d2c8", "#ece6dc", "#fbf7f0"], 3));
const IRON = add(gradient(["#08080a", "#16161a", "#26262c", "#3a3a44", "#5a5a66", "#8a8a96"], 6));
const PLATE = add(["#1c1c20", "#2e2e34", "#46464e"]);
const WAFFLE = add(gradient(["#7a3a0c", "#a85a18", "#d08a2e", "#eab454", "#f8d88a"], 7));
const LIGHT = add(["#ff3a2a", "#3aff6a", "#401010"]);
const STEAM = add(gradient(["#6a7280", "#a4acb6", "#dce2e8", "#ffffff"], 4));
const FORK = add(["#9aa2ac", "#e4e8ee"]);

const meta = {
  slug: "waffle-iron-open",
  name: "Waffle Iron Opening",
  category: "food",
  note: "A round waffle iron puffs steam, its lid swings open on a golden grid waffle, the waffle is lifted out and the lid closes on the next batch.",
  tags: ["waffle", "breakfast", "kitchen", "brunch", "food", "loader"],
  cols: 76, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 11;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 36, cy = 27, Rw = 20, ry = 5.5, counterY = 31;
  const waffleCol = (wx, wz, bright) => {
    const gx = ((wx + 40) % 4 + 4) % 4, gz = ((wz * 1.6 + 40) % 4 + 4) % 4;
    const ridge = gx < 1.2 || gz < 1.3;
    return WAFFLE + Math.min(6, Math.max(0, Math.floor((ridge ? 4.5 : 1.5) + bright * 2)));
  };
  return (t) => {
    const p = ((t % PER) + PER) % PER;
    const open = smooth(clamp((p - 3) / 1.3)) * (1 - smooth(clamp((p - 9.2) / 1.3)));
    const ang = open * 1.85;
    const lift = smooth(clamp((p - 6.2) / 1.6));
    const hasWaffle = p > 0.5 && p < 9.2;      // after lift it is gone, before the next batch
    const out = p > 7.8;
    // blue grey wall, pale counter
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < counterY - 4) {
        const grout = y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 4) % 8 === 0;
        const v = clamp(0.5 + fbm(x * 0.05, y * 0.12, 2) * 0.3 + Math.exp(-Math.hypot((x - 36) / 30, (y - 12) / 12)) * 0.2 - (grout ? 0.35 : 0));
        g.set(x, y, grout ? "▒" : "█", KEYS[WALL + Math.min(4, Math.floor(v * 5))]);
      } else g.set(x, y, y === counterY - 4 ? "▄" : "█", KEYS[COUNTER + (y === counterY - 4 ? 2 : (x + y) % 13 === 0 ? 0 : 1)]);
    }
    // base: dark body with a front face
    for (let y = cy - Math.ceil(ry); y <= cy + Math.ceil(ry) + 4; y++) for (let x = cx - Rw - 1; x <= cx + Rw + 1; x++) {
      const nx = (x - cx) / (Rw + 1);
      if (Math.abs(nx) > 1) continue;
      const edge = cy + ry * Math.sqrt(1 - nx * nx);
      const top = cy - ry * Math.sqrt(1 - nx * nx);
      if (y < top) continue;
      if (y <= edge) {
        const nz = (y - cy) / ry;
        const inner = nx * nx + nz * nz < 0.78;
        if (inner && hasWaffle && !(out && lift > 0.2)) g.set(x, y, "█", KEYS[waffleCol((x - cx), (y - cy) * (Rw / ry) * 0.5, 0.3 - nx * 0.3)]);
        else g.set(x, y, "█", KEYS[inner ? PLATE + (((x + 40) % 4 < 1) || ((y + 40) % 2 < 1) ? 2 : 0) : IRON + 4]);
      } else if (y <= edge + 4) {
        const v = clamp(Math.sqrt(1 - nx * nx) * 0.5 + 0.2 - nx * 0.25 - (y - edge) * 0.04);
        g.set(x, y, "█", KEYS[IRON + Math.min(5, Math.floor(v * 6))]);
      }
    }
    // indicator light: red while baking, green when ready
    g.text(cx - 2, cy + ry + 2, "●", KEYS[p > 2.4 && p < 9 ? LIGHT + 1 : LIGHT]);
    g.text(cx + 1, cy + ry + 2, "READY", KEYS[p > 2.4 && p < 9 ? LIGHT + 1 : LIGHT + 2]);
    // lid: a disc hinged at the back edge, splatted in 3D
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const step = 0.5;
    for (let wz = -Rw; wz <= Rw; wz += step * 0.6) for (let wx = -Rw - 1; wx <= Rw + 1; wx += step) {
      const rr = Math.hypot(wx, wz);
      if (rr > Rw + 1) continue;
      const along = wz + Rw;                      // distance from the hinge
      const zz = -Rw + along * ca, hh = along * sa;
      const X = Math.round(cx + wx), Y = Math.round(cy + zz * (ry / Rw) - hh * 0.5 - 2.2);
      const under = ang > 0.25;
      let k;
      if (rr > Rw - 1.2) k = IRON + (under ? 2 : 3);
      else if (under) k = (((wx + 40) % 4 < 1) || ((wz * 1.6 + 40) % 4 < 1.2)) ? PLATE + 2 : PLATE + (hasWaffle && !out ? 1 : 0);
      else { const nx = wx / Rw, nz = wz / Rw; k = IRON + Math.min(5, Math.floor(clamp(0.45 - nx * 0.25 - nz * 0.2 + (Math.abs(nx + 0.4) < 0.08 ? 0.4 : 0)) * 6)); }
      g.set(X, Y, "█", KEYS[k]);
    }
    // handle on the front of the lid
    {
      const along = 2 * Rw + 3, zz = -Rw + along * ca, hh = along * sa;
      const Y = Math.round(cy + zz * (ry / Rw) - hh * 0.5 - 2.2);
      for (let x = cx - 4; x <= cx + 4; x++) g.set(x, Y, "█", KEYS[IRON + 3]);
      g.set(cx - 4, Y + 1, "█", KEYS[IRON + 2]); g.set(cx + 4, Y + 1, "█", KEYS[IRON + 2]);
    }
    // waffle lifted out on a fork
    if (out && lift > 0.2 && p < 9.2) {
      const wy = Math.round(lerp(cy, 6, smooth(clamp((p - 7.8) / 1.2)))), wxo = Math.round(lerp(0, 34, smooth(clamp((p - 8.3) / 0.9))));
      for (let y = wy - 3; y <= wy + 3; y++) for (let x = cx + wxo - 16; x <= cx + wxo + 16; x++) {
        const nx = (x - cx - wxo) / 16, nz = (y - wy) / 3.4;
        if (nx * nx + nz * nz > 1) continue;
        g.set(x, y, "█", KEYS[waffleCol(x - cx - wxo, (y - wy) * 3, 0.4 - nx * 0.3)]);
      }
      g.line(cx + wxo + 10, wy, cx + wxo + 24, wy - 6, "█", KEYS[FORK + 1]);
    }
    // steam: leaking from the seam while closed, a big puff when it opens
    const puff = open > 0.05 ? 1 : 0.45;
    for (let k = 0; k < 22; k++) {
      const a = (t * (0.35 + (k % 3) * 0.08) + k / 22) % 1;
      const ex = cx - Rw + ((k * 13) % (2 * Rw));
      const x = ex + Math.sin(a * 5 + k) * 3 + a * 4, y = cy - 3 - a * 22 - open * 4;
      if (a > puff) continue;
      if (y >= 0) g.set(x, y, a < 0.3 ? "▓" : a < 0.6 ? "▒" : "░", KEYS[STEAM + (a < 0.3 ? 3 : a < 0.6 ? 2 : 1)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
