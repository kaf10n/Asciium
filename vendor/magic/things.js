// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"analog-clock":()=>{
/* analog-clock: a wall clock with a brass bezel, its hands sweeping in real proportion. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const WALL = gradient(["#141b26", "#22303f", "#2f4152"], 6);        // 0-5
const FACE = gradient(["#0f1d3a", "#1d3566", "#2e4f8c"], 6);        // 6-b
const BRASS = gradient(["#6b4a17", "#b8862f", "#f3d27a", "#fff1c2"], 8); // c-j
const pal = palette([...WALL, ...FACE, ...BRASS, "#f4efe1", "#ff5a4f", "#9fb4d8"]); // k cream, l red, m tick

const meta = {
  slug: "analog-clock",
  name: "Analog Wall Clock",
  category: "things",
  note: "A brass wall clock on a dark wall, hour, minute and second hands sweeping in proportion.",
  tags: ["clock", "time", "hero", "wallpaper", "loader"],
  cols: 64, rows: 32, fps: 24,
  palette: pal,
};

function dirChar(dx, dy) {
  let a = Math.atan2(-dy * 2, dx);
  a = ((a % Math.PI) + Math.PI) % Math.PI;
  if (a < Math.PI / 8 || a > (7 * Math.PI) / 8) return "-";
  if (a < (3 * Math.PI) / 8) return "/";
  if (a < (5 * Math.PI) / 8) return "|";
  return "\\";
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2 - 0.5, cy = rows / 2 - 0.5, R = 29;
  // static background and dial, computed once
  const baseCh = [], baseCo = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const dx = (x - cx) / R, dy = (y - cy) / (R * 0.5);
    const d = Math.hypot(dx, dy);
    let ch, co;
    if (d > 1.06) {
      const n = fbm(x * 0.12, y * 0.25, 3);
      const shadow = d < 1.2 && dx + dy > 0 ? 0.35 : 0;
      const v = clamp(n * 0.9 + 0.1 - shadow);
      ch = v > 0.55 ? "▒" : "░"; co = KEYS[Math.min(5, Math.floor(v * 6))];
    } else if (d > 0.92) {
      const light = clamp(0.55 - (dx + dy) * 0.35 + (1 - Math.abs(d - 0.99) / 0.07) * 0.3);
      ch = "█"; co = KEYS[12 + Math.min(7, Math.floor(light * 8))];
    } else {
      const v = clamp(0.75 - (dx + dy) * 0.25 - d * 0.35);
      ch = v > 0.5 ? "▒" : "░"; co = KEYS[6 + Math.min(5, Math.floor(v * 6))];
    }
    baseCh.push(ch); baseCo.push(co);
  }
  const putBase = () => { for (let i = 0; i < baseCh.length; i++) { g.ch[i] = baseCh[i]; g.co[i] = baseCo[i]; } };
  const at = (a, r) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r * 0.5];
  const hand = (a, len, tail, ch, co, thick) => {
    for (let s = -tail; s <= len; s += 0.25) {
      const [x, y] = at(a, s);
      g.set(Math.round(x), Math.round(y), ch || dirChar(Math.sin(a), -Math.cos(a) * 0.5), co);
      if (thick && s > 0 && s < len - 1) {
        const px = Math.cos(a) * 0.6, py = Math.sin(a) * 0.3;
        g.set(Math.round(x + px), Math.round(y + py), ch, co);
        g.set(Math.round(x - px), Math.round(y - py), ch, co);
      }
    }
  };
  return (t) => {
    putBase();
    // minute ticks and hour marks
    for (let m = 0; m < 60; m++) {
      const a = (m / 60) * TAU;
      if (m % 5) { const [x, y] = at(a, R * 0.86); g.set(Math.round(x), Math.round(y), "·", "m"); }
      else { const [x, y] = at(a, R * 0.86); g.set(Math.round(x), Math.round(y), "█", "j"); }
    }
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * TAU;
      const [x, y] = at(a, R * 0.7);
      const s = String(h);
      g.text(Math.round(x - (s.length - 1) / 2), Math.round(y), s, "k");
    }
    const secs = 10 * 3600 + 9 * 60 + 30 + t * 20;
    const as = ((secs % 60) / 60) * TAU;
    const am = ((secs % 3600) / 3600) * TAU;
    const ah = ((secs % 43200) / 43200) * TAU;
    hand(ah, R * 0.45, 0, "█", "h", true);
    hand(am, R * 0.74, 0, "█", "k", false);
    hand(as, R * 0.82, R * 0.16, null, "l", false);
    g.set(Math.round(cx), Math.round(cy), "●", "j");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"candle-flame":()=>{
/* candle-flame: a lit candle in a dark room, its flame flickering and wax slowly dripping. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const GLOW = gradient(["#0a0604", "#24120a", "#4a2410", "#7a3e14", "#a8601e"], 10); // 0-9
const WAX = gradient(["#6e5a48", "#b49a7c", "#e8d6b8", "#fff4de"], 8);              // a-h
const FLAME = gradient(["#b3240e", "#f06a12", "#ffb12e", "#ffe48a", "#fffbe8"], 8); // i-p
const pal = palette([...GLOW, ...WAX, ...FLAME, "#4f8cff", "#2a1a10", "#c99a3a", "#7d5a1c"]); // q blue, r wick, s brass, t brass dark

const meta = {
  slug: "candle-flame",
  name: "Candle Flame",
  category: "things",
  note: "A single candle in a dark room, its flame flickering and wax dripping slowly down the side.",
  tags: ["candle", "fire", "cozy", "wallpaper", "hero"],
  cols: 56, rows: 36, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 28, top = 17, bot = 31, half = 6;
  const drips = [
    { x: cx - half - 1, ph: 0.0, per: 7, max: 9 },
    { x: cx + half + 1, ph: 3.1, per: 9, max: 11 },
    { x: cx - half - 1, ph: 4.4, per: 10, max: 5 },
  ];
  return (t) => {
    const flick = 0.82 + 0.18 * noise2(t * 6, 0.5, 3) + 0.06 * Math.sin(t * 23);
    const sway = (noise2(t * 0.9, 7.1, 5) - 0.5) * 3.2;
    const fy = top - 6;
    // room glow
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx - sway * 0.3) / 2, y - fy);
      let v = Math.exp(-d / (9 * flick)) * flick + fbm(x * 0.1, y * 0.2, 2) * 0.12;
      if (y >= bot + 1) v = v * 0.8 + 0.08 + ((x * 7 + y * 3) % 5 === 0 ? 0.04 : 0);
      v = clamp(v);
      g.set(x, y, v > 0.62 ? "▓" : v > 0.32 ? "▒" : "░", KEYS[Math.min(9, Math.floor(v * 10))]);
    }
    // candle body: lit cylinder
    for (let y = top; y <= bot; y++) for (let x = cx - half; x <= cx + half; x++) {
      const u = (x - cx) / half;
      const lit = Math.sqrt(Math.max(0, 1 - u * u)) * 0.75 + 0.25 - (y - top) / (bot - top) * 0.35 - u * 0.12;
      g.set(x, y, "█", KEYS[10 + Math.min(7, Math.max(0, Math.floor(clamp(lit) * 8)))]);
    }
    // top rim, a shallow pool of melted wax
    for (let x = cx - half; x <= cx + half; x++) g.set(x, top, Math.abs(x - cx) < half - 1 ? "▀" : "█", KEYS[17]);
    for (let x = cx - half + 2; x <= cx + half - 2; x++) g.set(x, top, "▄", KEYS[16]);
    // drips
    for (const d of drips) {
      const k = ((t + d.ph) % d.per) / d.per;
      const len = Math.floor(Math.min(1, k * 1.4) * d.max);
      for (let j = 0; j <= len; j++) g.set(d.x, top + j, j === len ? "▀" : "█", KEYS[j < 2 ? 17 : 16]);
    }
    // brass holder
    for (let y = bot + 1; y <= bot + 3; y++) {
      const w = y === bot + 1 ? half + 3 : y === bot + 2 ? half + 6 : half + 8;
      for (let x = cx - w; x <= cx + w; x++) {
        const l = (x - cx) / w;
        g.set(x, y, y === bot + 3 ? "▀" : "█", Math.abs(l + 0.3) < 0.35 ? "s" : "t");
      }
    }
    // wick
    g.set(cx, top - 1, "|", "r");
    g.set(cx, top - 2, "'", "i");
    // flame, a teardrop that bends with the draught
    const h = 9.5 * flick;
    for (let y = 0; y < top; y++) {
      const s = (top - 1.5 - y) / h;
      if (s < -0.12 || s > 1) continue;
      const ss = Math.max(0, s);
      const w = 3.6 * Math.pow(1 - ss, 1.2) * Math.sqrt(Math.min(1, (ss + 0.12) * 3.2));
      const xc = cx + sway * ss * ss;
      for (let x = Math.floor(xc - w - 1); x <= Math.ceil(xc + w + 1); x++) {
        const dx = Math.abs(x - xc) / Math.max(0.4, w);
        if (dx > 1) continue;
        const heat = clamp((1 - dx) * 1.15 - ss * 0.55 + 0.25);
        if (ss < 0.14 && dx < 0.45) { g.set(x, y, ss < 0.1 ? "▓" : "█", "q"); continue; }
        g.set(x, y, heat > 0.25 ? "█" : "▓", KEYS[18 + Math.min(7, Math.floor(heat * 8))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"clockwork-gears":()=>{
/* clockwork-gears: a train of interlocking brass and steel gears turning at their true ratios. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const PLATE = gradient(["#0e0c0a", "#1e1a16", "#2e2822", "#3e362c"], 6);    // 0-5
const BRASS = gradient(["#4a3010", "#8a6020", "#c8962e", "#f0c860", "#fff0b0"], 10); // 6-f
const COPPER = gradient(["#3a1608", "#7a3418", "#b85a30", "#e8905a", "#ffd0b0"], 10); // g-p
const STEEL = gradient(["#202630", "#4a5260", "#8a94a4", "#c8d0dc", "#f4f8ff"], 10);  // q-z
const pal = palette([...PLATE, ...BRASS, ...COPPER, ...STEEL, "#0a0806"]); // A hole shadow

const meta = {
  slug: "clockwork-gears",
  name: "Clockwork Gears",
  category: "things",
  note: "A train of brass, copper and steel gears meshing tooth to gap and turning at their true ratios.",
  tags: ["gears", "machine", "steampunk", "loader", "wallpaper"],
  cols: 96, rows: 38, fps: 24,
  palette: pal,
};

const M = 1.7; // module: pitch radius = teeth * M / 2, in column units (rows count double)
// [teeth, parent index, direction from parent, metal base key index, spokes]
const SPEC = [
  [24, -1, 0, 6, 5],
  [12, 0, -0.35, 26, 0],
  [18, 1, 0.75, 16, 4],
  [10, 0, 2.7, 26, 0],
  [14, 2, -1.25, 6, 0],
  [16, 0, 1.75, 16, 4],
  [9, 2, 1.25, 26, 0],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // lay out the train: each gear sits at the sum of pitch radii from its parent
  const gears = [];
  for (const [n, parent, dir, base, spokes] of SPEC) {
    const r = (n * M) / 2;
    let x = 28, y = 34;
    if (parent >= 0) { const p = gears[parent]; x = p.x + Math.cos(dir) * (p.r + r); y = p.y + Math.sin(dir) * (p.r + r); }
    gears.push({ n, r, x, y, parent, dir, base, spokes });
  }
  const plate = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(fbm(x * 0.05, y * 0.12, 4) * 0.8 + 0.1);
    const rivet = (x % 16 === 3 && y % 8 === 2);
    plate.push(rivet ? ["●", "3"] : [v > 0.55 ? "▒" : "░", KEYS[Math.min(5, Math.floor(v * 6))]]);
  }
  return (t) => {
    // angles: the driver turns steadily, every other gear follows tooth for gap
    gears[0].th = t * 0.45;
    for (let i = 1; i < gears.length; i++) {
      const G = gears[i], P = gears[G.parent];
      G.th = G.dir + Math.PI + (P.n * (G.dir - P.th) - Math.PI) / G.n;
    }
    for (let i = 0; i < plate.length; i++) { g.ch[i] = plate[i][0]; g.co[i] = plate[i][1]; }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const sy = y * 2 + 1;
      for (const G of gears) {
        const dx = x + 0.5 - G.x, dy = sy - G.y;
        const d = Math.hypot(dx, dy);
        if (d > G.r + M * 0.6) continue;
        const a = Math.atan2(dy, dx);
        const tooth = Math.cos(G.n * (a - G.th));
        const edge = G.r + (tooth > 0 ? M * 0.55 : -M * 0.6);
        if (d > edge) continue;
        const rr = d / G.r;
        // spoke windows
        if (G.spokes && rr > 0.36 && rr < 0.72 && Math.cos(G.spokes * (a - G.th)) > -0.1) { g.set(x, y, "▓", "A"); break; }
        let l = 0.62 - (dx + dy * 0.6) / G.r * 0.3;
        if (d > G.r - M * 0.8) l -= 0.18;
        if (rr > 0.72 && rr < 0.8) l += 0.18;
        if (rr < 0.22) l = rr < 0.1 ? 0.95 : 0.3 + (0.22 - rr) * 2;
        l += (noise2(x * 0.5, y, 4) - 0.5) * 0.12;
        g.set(x, y, "█", KEYS[G.base + Math.min(9, Math.max(0, Math.floor(clamp(l) * 10)))]);
        break;
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"coffee-steam":()=>{
/* coffee-steam: a mug of coffee on a wooden table, steam curling up from it. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const WALL = gradient(["#1b130f", "#33241b", "#4d382a", "#6a4f3a"], 8);   // 0-7
const TABLE = gradient(["#2a1508", "#5a3013", "#8a4f22", "#b77236"], 8);  // 8-f
const MUG = gradient(["#4a1418", "#8f2a2c", "#cf4a3f", "#f08a6e"], 8);    // g-n
const STEAM = gradient(["#5d5552", "#9a928c", "#d8d2cc", "#ffffff"], 6);  // o-t
const pal = palette([...WALL, ...TABLE, ...MUG, ...STEAM, "#2a140a", "#6b3a1a", "#c08a55", "#e8e2da", "#a9a39c"]);
// u coffee dark, v coffee, w crema, x saucer light, y saucer shade

const meta = {
  slug: "coffee-steam",
  name: "Coffee Mug",
  category: "things",
  note: "A red mug of coffee on a wooden table, wisps of steam curling up into the warm room.",
  tags: ["coffee", "cozy", "morning", "hero", "wallpaper"],
  cols: 64, rows: 34, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 29, top = 16, bot = 28, half = 10, tableY = 25;
  return (t) => {
    // wall and table
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < tableY) {
        const glow = Math.exp(-Math.hypot((x - 50) / 26, (y - 4) / 12));
        const v = clamp(0.15 + glow * 0.55 + fbm(x * 0.07, y * 0.15, 3) * 0.3);
        g.set(x, y, v > 0.55 ? "▒" : "░", KEYS[Math.min(7, Math.floor(v * 8))]);
      } else {
        const grain = fbm(x * 0.05, y * 1.4, 3) + Math.sin(x * 0.15 + y * 0.8) * 0.05;
        const v = clamp(0.25 + grain * 0.55 + (y - tableY) * 0.03);
        g.set(x, y, v > 0.5 ? "▓" : "▒", KEYS[8 + Math.min(7, Math.floor(v * 8))]);
      }
    }
    // saucer
    for (let y = bot - 1; y <= bot + 2; y++) for (let x = cx - 17; x <= cx + 17; x++) {
      const d = Math.hypot((x - cx) / 17, (y - bot - 0.4) / 2.2);
      if (d < 1) g.set(x, y, d > 0.82 || y > bot ? "█" : "▓", y > bot ? "y" : "x");
    }
    // handle (a ring in square space)
    for (let y = top + 1; y <= bot - 2; y++) for (let x = cx + half - 1; x <= cx + half + 8; x++) {
      const d = Math.hypot((x - (cx + half)) / 6.5, (y - (top + 5.5)) / 4.3);
      if (d > 0.62 && d < 1) g.set(x, y, "█", KEYS[16 + Math.floor(clamp(0.6 - (y - top) * 0.04) * 8)]);
    }
    // mug body, a lit cylinder
    for (let y = top; y <= bot; y++) for (let x = cx - half; x <= cx + half; x++) {
      const u = (x - cx) / half;
      let lit = Math.sqrt(Math.max(0, 1 - u * u)) * 0.7 + 0.15 + u * 0.18;
      if (Math.abs(u - 0.45) < 0.08) lit += 0.35;
      if (y === bot) lit *= 0.6;
      g.set(x, y, "█", KEYS[16 + Math.min(7, Math.floor(clamp(lit) * 8))]);
    }
    // rim and coffee surface with a turning swirl of crema
    for (let x = cx - half; x <= cx + half; x++) g.set(x, top - 1, "▄", "n");
    for (let x = cx - half + 1; x <= cx + half - 1; x++) {
      const u = (x - cx) / half;
      const a = Math.atan2(0, u) + t * 0.6;
      const cr = Math.sin(u * 7 - t * 1.2 + Math.cos(a) * 1.5) > 0.55;
      g.set(x, top, cr ? "▀" : "█", cr ? "w" : Math.abs(u) > 0.8 ? "u" : "v");
    }
    // steam: three wisps rising and curling
    for (let y = 0; y < top - 1; y++) {
      const hgt = (top - 1 - y) / (top - 1);
      for (let x = 0; x < cols; x++) {
        let dens = 0;
        for (let k = 0; k < 3; k++) {
          const off = (k - 1) * 5;
          const ph = y * 0.35 + t * 1.6 + k * 2.1;
          const xc = cx + off + Math.sin(ph) * (1 + hgt * 5) + (noise2(y * 0.15 + t * 0.6, k * 3, 2) - 0.5) * 6 * hgt + hgt * 4;
          const w = 1.2 + hgt * 3;
          const puff = 0.55 + 0.45 * noise2(x * 0.25, y * 0.5 + t * 2.2, k + 11);
          dens += Math.exp(-(((x - xc) / w) ** 2)) * puff * (1 - hgt) ** 0.9;
        }
        if (dens > 0.18) {
          const v = clamp(dens);
          g.set(x, y, v > 0.7 ? "▓" : v > 0.4 ? "▒" : "░", KEYS[24 + Math.min(5, Math.floor(v * 6))]);
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cuckoo-clock":()=>{
/* cuckoo-clock: a carved wooden cuckoo clock whose bird pops out to call each time the hour comes round. */
const { Grid, palette, gradient, KEYS, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(["#3a2a1e", "#4a3626", "#5a4430", "#6e5640", "#8a6e4e"]);
const WOOD = add(gradient(["#2a1408", "#4a2410", "#6a3818", "#8e5226", "#b4703a", "#d4945a"], 10));
const ROOF = add(["#3a1a0c", "#5a2a14", "#7a3c1e"]);
const LEAF = add(["#2a4a1a", "#3e6a26", "#5a8a36"]);
const FACE = add(["#f4e8cc", "#d8c8a4", "#1a1008", "#a8842a"]);
const BRASS = add(gradient(["#5a3e10", "#9a7020", "#d4a838", "#ffe08a"], 6));
const BIRD = add(["#e8d4a0", "#c84a2a", "#ffd23a", "#3a2a1a"]);
const TXT = add(["#fff4d4"]);

const meta = {
  slug: "cuckoo-clock",
  name: "Cuckoo Clock",
  category: "things",
  note: "A carved wooden cuckoo clock ticks on a warm wall, pendulum swinging and pinecone weights on their chains, and the little bird pops out to call on the hour.",
  tags: ["clock", "cuckoo", "wood", "time", "cozy", "loader"],
  cols: 64, rows: 38, fps: 24,
  palette: palette(P),
};

const PER = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 32;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const stripe = x % 8 < 4;
      const motif = x % 8 === 6 && y % 4 === 1;
      g.set(x, y, motif ? "◆" : stripe ? "█" : "▓", KEYS[WALL + (motif ? 4 : stripe ? 1 : 2)]);
    }
    const p = ((t % PER) + PER) % PER;
    // roof with shingles and carved leaves
    for (let y = 3; y <= 10; y++) {
      const w = 6 + (y - 3) * 3.1;
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const sh = (x + (y % 2) * 2) % 4 === 0;
        g.set(x, y, y === 10 ? "▀" : sh ? "▓" : "█", KEYS[ROOF + (y === 10 ? 2 : sh ? 0 : 1 + (y % 2))]);
      }
    }
    for (let k = -3; k <= 3; k++) {
      const x = cx + k * 3, y = 2 + Math.abs(k) * 0.9;
      g.text(x - 1, y, "▄█▄", KEYS[LEAF + (k % 2 ? 1 : 2)]);
    }
    g.text(cx - 2, 1, "▄██▄", KEYS[WOOD + 7]); g.set(cx + 2, 1, "►", KEYS[BIRD + 2]);
    // house body
    for (let y = 11; y <= 27; y++) for (let x = cx - 17; x <= cx + 17; x++) {
      const n = noise2(x * 0.3, y * 0.9, 4);
      const grain = Math.sin(y * 1.7 + n * 3) > 0.6;
      const edge = x === cx - 17 || x === cx + 17 || y === 27;
      g.set(x, y, grain ? "▓" : "█", KEYS[WOOD + (edge ? 1 : Math.min(9, 3 + Math.floor(n * 4) - (grain ? 1 : 0)))]);
    }
    // carved side scrolls and ledge
    for (const s of [-1, 1]) for (let y = 13; y <= 25; y += 3) g.text(cx + s * 15 - 1, y, "(@)", KEYS[WOOD + 7]);
    g.hline(cx - 19, cx + 19, 27, "▀", KEYS[WOOD + 8]);
    // door and the bird
    const open = p < 2 ? Math.min(1, p / 0.25, (2 - p) / 0.3) : 0;
    g.fill(cx - 3, 11, 6, 3, "█", KEYS[WOOD]);
    if (open > 0) {
      g.fill(cx - 3, 11, 6, 3, " ", KEYS[WOOD]);
      g.text(cx - 6 - Math.round(open * 2), 11, "▐▓", KEYS[WOOD + 5]); g.text(cx - 6 - Math.round(open * 2), 12, "▐▓", KEYS[WOOD + 5]);
      g.text(cx + 4 + Math.round(open * 2), 11, "▓▌", KEYS[WOOD + 5]); g.text(cx + 4 + Math.round(open * 2), 12, "▓▌", KEYS[WOOD + 5]);
      const out = Math.round(open * 2);
      const beak = Math.floor(p * 4) % 2 === 0;
      const by = 12 - out;
      g.text(cx - 2, by, "▄██▄", KEYS[BIRD]);
      g.text(cx - 3, by + 1, "◄███▀", KEYS[BIRD + 1]);
      g.set(cx - 1, by, "●", KEYS[BIRD + 3]);
      g.set(cx - 4, by + (beak ? 0 : 1), beak ? "<" : "◄", KEYS[BIRD + 2]);
      if (open > 0.8) {
        const call = Math.floor(p / 0.5) % 2 === 0 ? "CUCKOO!" : "       ";
        g.text(cx - 18, 7, call, KEYS[TXT]);
        g.text(cx + 12, 7, call, KEYS[TXT]);
      }
    } else {
      g.text(cx - 3, 11, "▐▀▀▀▀▌", KEYS[WOOD + 6]);
      g.set(cx + 1, 12, "●", KEYS[BRASS + 3]);
    }
    // clock face
    const fy = 19.5, fr = 8;
    for (let y = Math.floor(fy - fr / 2) - 1; y <= fy + fr / 2 + 1; y++) for (let x = cx - fr - 1; x <= cx + fr + 1; x++) {
      const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - fy) * 2);
      if (d <= fr) g.set(x, y, "█", KEYS[FACE + (d > fr - 1.2 ? 1 : 0)]);
      else if (d <= fr + 1.2) g.set(x, y, "█", KEYS[BRASS + 2]);
    }
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * TAU - Math.PI / 2;
      g.set(cx + Math.cos(a) * (fr - 1.6), fy + Math.sin(a) * (fr - 1.6) / 2, h % 3 === 0 ? "■" : "·", KEYS[FACE + 2]);
    }
    const mins = p / PER;
    const hour = Math.floor(t / PER);
    const ma = mins * TAU - Math.PI / 2, ha = ((hour % 12) + mins) / 12 * TAU - Math.PI / 2;
    g.line(cx, fy, cx + Math.cos(ha) * 4, fy + Math.sin(ha) * 2, "█", KEYS[FACE + 2]);
    g.line(cx, fy, cx + Math.cos(ma) * 6.2, fy + Math.sin(ma) * 3.1, "▓", KEYS[FACE + 3]);
    g.set(cx, fy, "●", KEYS[BRASS + 1]);
    // pendulum
    const sw = Math.sin(t * TAU / 1.4) * 0.38;
    const px = cx + Math.sin(sw) * 9, py = 28 + Math.cos(sw) * 4.5;
    g.line(cx, 28, px, py, (x) => (sw > 0.1 ? "\\" : sw < -0.1 ? "/" : "│"), KEYS[BRASS + 2]);
    g.text(Math.round(px) - 2, Math.round(py), "▄██▄", KEYS[BRASS + 3]);
    g.text(Math.round(px) - 2, Math.round(py) + 1, "▀██▀", KEYS[BRASS + 1]);
    g.text(Math.round(px) - 1, Math.round(py), "▓▓", KEYS[LEAF + 1]);
    // chains and pinecone weights, one lowering while the other is wound up
    const wl = 31 + Math.sin(t * 0.25) * 2.5, wr = 31 - Math.sin(t * 0.25) * 2.5;
    for (const [x, wy] of [[cx - 11, wl], [cx + 11, wr]]) {
      for (let y = 28; y < wy; y++) g.set(x, y, (y + Math.floor(wy * 2)) % 2 ? "o" : "8", KEYS[BRASS + 2]);
      for (let k = 0; k < 5; k++) g.text(x - (k < 4 ? 1 : 0), wy + k, k < 4 ? "▓█▓" : "▀", KEYS[WOOD + (k % 2 ? 3 : 5)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"desk-fan":()=>{
/* desk-fan: an electric desk fan, blades spinning behind the guard while the head sweeps side to side. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const ROOM = gradient(["#0e1a22", "#18303a", "#24464f", "#2f5a60"], 6);    // 0-5
const BLADE = gradient(["#1f6f8b", "#2fa3b8", "#7fe0e8", "#d8fbff"], 6);   // 6-b
const BODY = gradient(["#3a4048", "#6e7682", "#aab2bc", "#eef2f6"], 8);    // c-j
const pal = palette([...ROOM, ...BLADE, ...BODY, "#ff6a4a", "#1a2228"]);    // k red badge, l shadow

const meta = {
  slug: "desk-fan",
  name: "Desk Fan",
  category: "things",
  note: "An electric desk fan with spinning blades behind a wire guard, its head slowly sweeping left and right.",
  tags: ["fan", "summer", "loader", "cool", "hero"],
  cols: 60, rows: 38, fps: 30,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 30, cy = 14, R = 22;
  return (t) => {
    const yaw = 0.55 * Math.sin(t * 0.6);
    const sx = Math.cos(yaw), shift = Math.sin(yaw) * 4;
    const spin = t * 9;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(fbm(x * 0.06, y * 0.14, 3) * 0.6 + (1 - y / rows) * 0.2 + Math.sin(x * 0.4) * 0.03);
      g.set(x, y, y > 32 ? "▓" : v > 0.5 ? "▒" : "░", y > 32 ? "1" : KEYS[Math.min(5, Math.floor(v * 6))]);
    }
    // base and neck
    for (let y = 32; y <= 35; y++) for (let x = cx - 12; x <= cx + 12; x++) {
      const d = Math.hypot((x - cx) / 12, (y - 33.5) / 2.2);
      if (d <= 1) g.set(x, y, "█", KEYS[12 + Math.min(7, Math.floor(clamp(0.8 - (x - cx) / 24 - (y - 32) * 0.12) * 8))]);
    }
    g.set(cx + 6, 33, "●", "k");
    for (let y = 22; y <= 32; y++) for (let x = cx - 1; x <= cx + 1; x++) g.set(x, y, "█", x === cx - 1 ? "i" : x === cx ? "g" : "e");
    // motor housing, peeking out behind the guard on the far side
    const mx = cx + shift - Math.sin(yaw) * 11;
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = Math.floor(mx - 8); x <= Math.ceil(mx + 8); x++) {
      if (Math.hypot((x - mx) / 8, (y - cy) / 4) <= 1) g.set(x, y, "█", KEYS[12 + 3 + (x < mx ? 1 : 0)]);
    }
    // the head: guard rings, radial wires, blades and hub
    const hx = cx + shift;
    for (let y = cy - 12; y <= cy + 12; y++) for (let x = 0; x < cols; x++) {
      const u = (x - hx) / (R * sx), v = (y - cy) / (R * 0.5);
      const d = Math.hypot(u, v);
      if (d > 1.04) continue;
      const a = Math.atan2(v, u);
      let ch = null, co;
      if (d > 0.96) { ch = "█"; co = KEYS[12 + Math.min(7, Math.floor(clamp(0.7 - u * 0.3 - v * 0.2) * 8))]; }
      else if (d < 0.17) { ch = "█"; co = KEYS[12 + Math.min(7, Math.floor(clamp(0.9 - (u + v) * 1.5) * 8))]; if (d < 0.07) { ch = "●"; co = "k"; } }
      else {
        // three blades with a soft trailing blur
        let best = 0;
        for (let k = 0; k < 3; k++) {
          let da = a - spin - (k * TAU) / 3;
          da = ((da % TAU) + TAU + Math.PI) % TAU - Math.PI;
          const width = 0.55 + d * 0.25;
          const core = da > -width && da < width * 0.6 ? 1 : 0;
          const trail = da < -width && da > -width - 0.7 ? 1 - (-width - da) / 0.7 : 0;
          if (d < 0.9) best = Math.max(best, core ? 0.6 + (1 - Math.abs(da) / width) * 0.4 : trail * 0.45);
        }
        const ring = [0.35, 0.6, 0.82].some((r) => Math.abs(d - r) < 0.025);
        const wire = Math.abs(Math.sin(a * 8)) < 0.08 && d > 0.2;
        if (best > 0.5) { ch = best > 0.8 ? "█" : "▓"; co = KEYS[6 + Math.min(5, Math.floor(best * 6 - 0.5))]; }
        else if (best > 0.08) { ch = "▒"; co = KEYS[6 + 1]; }
        if (ring || wire) { ch = ring ? "─" : "·"; co = "g"; if (ring && Math.abs(v) > Math.abs(u) * 2.2) ch = "·"; }
      }
      if (ch) g.set(x, y, ch, co);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"espresso-pour":()=>{
/* espresso-pour: a chrome espresso machine pulling a double shot into a glass cup, crema rising and steam drifting. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TILE = add(["#2e6a6a", "#286060", "#163a3c", "#3a7a78"]);
const COUNTER = add(gradient(["#1a1a1e", "#2a2a30", "#3a3a42"], 3));
const CHROME = add(gradient(["#3a3e46", "#5e646e", "#8a909c", "#b8bec8", "#e4e8ee", "#ffffff"], 8));
const RED = add(["#8a1a1a", "#c42a2a", "#e85a4a"]);
const COFFEE = add(["#1e0c04", "#3a1a08", "#5a2e10", "#8a5428", "#c4884a", "#e8b47a"]);
const GLASS = add(["#8aa4b4", "#c4d8e4", "#ffffff"]);
const STEAM = add(["#e4e8ec", "#c4c8cc", "#a4a8ac"]);
const GAUGE = add(["#f4f0e4", "#1a1a1a", "#e83a3a", "#3ab44a"]);
const CUP = add(["#f4f0ea", "#d4d0c8", "#a8a49c"]);

const meta = {
  slug: "espresso-pour",
  name: "Espresso Machine Pour",
  category: "things",
  note: "A chrome espresso machine pulls a double shot into a glass cup, twin streams pouring, crema rising, the pressure gauge climbing and steam drifting from the wand.",
  tags: ["coffee", "espresso", "cafe", "kitchen", "morning", "loader"],
  cols: 72, rows: 34, fps: 24,
  palette: palette(P),
};

const PER = 11;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(5);
  const puffs = Array.from({ length: 18 }, () => [R(), R() * TAU, 0.6 + R() * 0.8]);
  return (t) => {
    g.clear();
    const p = ((t % PER) + PER) % PER;
    const pour = p > 1.2 && p < 7.5 ? 1 : 0;
    const level = clamp((p - 1.6) / 6);
    const slide = p > 9.2 ? smooth((p - 9.2) / 1.8) : 0;
    // subway tile wall
    for (let y = 0; y < 29; y++) for (let x = 0; x < cols; x++) {
      const row = Math.floor(y / 2), off = row % 2 ? 3 : 0;
      const grout = y % 2 === 1 || (x + off) % 6 === 0;
      g.set(x, y, grout ? "▒" : "█", KEYS[TILE + (grout ? 2 : (x + row) % 5 === 0 ? 3 : (row % 3 === 0 ? 1 : 0))]);
    }
    for (let y = 29; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === 29 ? "▀" : "█", KEYS[COUNTER + (y === 29 ? 2 : y > 31 ? 0 : 1)]);
    // machine body
    const L = 8, Rr = 62;
    for (let y = 5; y < 29; y++) for (let x = L; x <= Rr; x++) {
      const u = (x - L) / (Rr - L);
      const v = clamp(0.42 + Math.cos(u * Math.PI * 2.2) * 0.2 - (y > 15 && y < 27 ? 0.25 : 0));
      g.set(x, y, "█", KEYS[CHROME + Math.min(7, Math.floor(v * 8))]);
    }
    // red side panels and top rail
    for (let y = 5; y < 15; y++) { g.text(L, y, "██", KEYS[RED + 1]); g.text(Rr - 1, y, "██", KEYS[RED + 1]); }
    g.hline(L - 1, Rr + 1, 4, "▄", KEYS[CHROME + 6]);
    for (let x = L; x <= Rr; x += 2) g.set(x, 3, "╥", KEYS[CHROME + 4]);
    // cups warming on top
    for (const cx of [14, 22, 46, 54]) { g.text(cx, 1, "▄▄▄", KEYS[CUP]); g.text(cx, 2, "███", KEYS[CUP + 1]); g.set(cx + 3, 2, ")", KEYS[CUP + 2]); }
    // pressure gauge
    const gx = 18, gy = 10;
    for (let y = gy - 3; y <= gy + 3; y++) for (let x = gx - 6; x <= gx + 6; x++) {
      const d = Math.hypot(x + 0.5 - gx, (y + 0.5 - gy) * 2);
      if (d < 5.2) g.set(x, y, "█", KEYS[GAUGE]);
      else if (d < 6.4) g.set(x, y, "█", KEYS[CHROME + 6]);
    }
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.8 + k * 0.175); g.set(gx + Math.cos(a) * 4.3, gy + Math.sin(a) * 2.2, "█", KEYS[k > 6 ? GAUGE + 2 : k > 3 ? GAUGE + 3 : GAUGE + 1]); }
    const pr = pour ? clamp((p - 1.2) * 1.5) * 0.85 + Math.sin(t * 9) * 0.02 : clamp(1 - (p - 7.5) * 0.7) * 0.85 * (p > 7.5 ? 1 : 0);
    const na = Math.PI * (0.8 + pr * 1.4);
    g.line(gx, gy, gx + Math.cos(na) * 3.6, gy + Math.sin(na) * 1.8, "█", KEYS[GAUGE + 2]);
    g.set(gx, gy, "●", KEYS[GAUGE + 1]);
    
    // buttons
    ["●", "●", "●"].forEach((b, i) => g.set(46 + i * 4, 9, b, KEYS[i === 1 && pour ? GAUGE + 3 : RED + 2]));
    g.text(44, 11, "1x  2x  HOT", KEYS[CHROME + 1]);
    // group head and portafilter
    const hx = 35;
    g.text(hx - 6, 15, "▀█████████████▀", KEYS[CHROME + 6]);
    g.text(hx - 4, 16, "█████████", KEYS[CHROME + 3]);
    g.text(hx - 5, 17, "▀▀▀▀▀▀▀▀▀▀▀", KEYS[CHROME + 5]);
    g.text(hx - 22, 16, "▄▄▄▄▄▄▄▄▄▄▄▄█", KEYS[COFFEE]);
    g.text(hx - 24, 16, "◄■", KEYS[COFFEE + 1]);
    g.text(hx - 2, 18, "▀▄ ▄▀", KEYS[CHROME + 4]);
    // drip tray
    for (let x = 18; x <= 52; x++) { g.set(x, 27, x % 2 ? "▄" : "█", KEYS[CHROME + 5]); g.set(x, 28, "▀", KEYS[CHROME + 2]); }
    // the cup on the tray (slides out and a fresh one slides in)
    const cupX = Math.round(hx - 6 + (p > 9.2 ? slide * 40 : 0)) - (p < 1.2 ? Math.round((1 - smooth(p / 1.2)) * 30) : 0);
    const lvl = p > 9.2 ? 1 : level;
    for (let y = 21; y <= 26; y++) for (let x = cupX; x < cupX + 12; x++) {
      const wall = x === cupX || x === cupX + 11 || y === 26;
      const fillTop = 26 - lvl * 4.6;
      let ch = "░", co = KEYS[GLASS];
      if (wall) { ch = "█"; co = KEYS[GLASS + (x === cupX ? 2 : 1)]; }
      else if (y >= fillTop) {
        const top = y < fillTop + 1;
        ch = "█"; co = KEYS[COFFEE + (top ? 5 : y < fillTop + 2 ? 4 : 1 + ((x + y) % 2))];
      }
      g.set(x, y, ch, co);
    }
    g.text(cupX + 12, 22, "▀▄", KEYS[GLASS + 1]); g.text(cupX + 12, 24, "▄▀", KEYS[GLASS + 1]);
    // twin streams
    if (pour || (p > 7.5 && p < 8.2)) {
      const thin = p > 7.5;
      for (const sx of [hx - 1, hx + 1]) for (let y = 19; y < 26 - lvl * 4.6; y++) {
        const wob = Math.sin(y * 1.3 + t * 18 + sx) > 0.6 ? 1 : 0;
        if (thin && (y + Math.floor(t * 20)) % 3) continue;
        g.set(sx, y, thin ? "·" : "│", KEYS[COFFEE + 2 + wob]);
      }
    }
    // steam wand and drifting steam
    g.line(58, 16, 60, 25, "█", KEYS[CHROME + 4]);
    g.set(60, 26, "▼", KEYS[CHROME + 3]);
    for (const [ph, sp, s] of puffs) {
      const a = (t * 0.25 * s + ph) % 1;
      const x = 63 + a * 6 + Math.sin(a * 6 + sp) * 2, y = 25 - a * 22;
      g.set(x, y, a < 0.3 ? "▓" : a < 0.6 ? "▒" : "░", KEYS[STEAM + (a < 0.4 ? 0 : a < 0.7 ? 1 : 2)]);
      g.set(x + 1, y, "░", KEYS[STEAM + 2]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ferris-wheel":()=>{
/* ferris-wheel: a lit observation wheel turning at dusk, its gondolas hanging upright. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const SKY = gradient(["#140d2e", "#2e1b52", "#5a2a6e", "#a8406a", "#f07a5a", "#ffb36b"], 12); // 0-b (0..11)
const pal = palette([
  ...SKY,
  "#0a0814", "#1a1428", "#2a2238",          // c d e  ground and city
  "#c8ccd8", "#7c8296",                     // f g    steel light, steel dark
  "#ff4f6d", "#ffd23f", "#3fd0ff", "#7dff8a", "#ff8f3f", "#c77dff", // h i j k l m gondolas
  "#fff6c8", "#ffe08a",                     // n o    bulbs
]);

const meta = {
  slug: "ferris-wheel",
  name: "Ferris Wheel",
  category: "things",
  note: "A big wheel turning against a dusk sky, its rim lights chasing and its gondolas hanging level.",
  tags: ["fair", "carnival", "night", "wallpaper", "hero"],
  cols: 92, rows: 40, fps: 24,
  palette: pal,
};

const GCOL = "hijklm";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 46, cy = 17, R = 30, N = 12;
  const r = rng(5);
  const city = Array.from({ length: cols }, (_, x) => 35 - Math.floor(r() * 4 + (Math.sin(x * 0.3) > 0.6 ? 2 : 0)));
  const stars = Array.from({ length: 30 }, () => [Math.floor(r() * cols), Math.floor(r() * 12), r() * 6]);
  const at = (a, rr) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.5];
  return (t) => {
    const rot = t * 0.18;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / 34 + (fbm(x * 0.05 + t * 0.03, y * 0.2, 3) - 0.5) * 0.25);
      g.set(x, y, v > 0.55 ? "▓" : v > 0.25 ? "▒" : "░", KEYS[Math.min(11, Math.floor(v * 12))]);
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 2 + ph) > 0.2) g.set(sx, sy, "·", "n");
    // city and ground
    for (let x = 0; x < cols; x++) {
      for (let y = city[x]; y < rows; y++) g.set(x, y, y >= 37 ? "▓" : "█", y >= 37 ? "e" : "d");
      if ((x * 7) % 5 === 0) g.set(x, city[x] + 1, "▪", "o");
    }
    // A-frame legs
    for (const side of [-1, 1]) {
      g.line(cx, cy, cx + side * 15, 37, "█", "g");
      g.line(cx + side * 1, cy, cx + side * 16, 37, "▓", "g");
    }
    g.line(cx - 9, 30, cx + 9, 30, "═", "g");
    // spokes and rims
    for (let k = 0; k < N; k++) {
      const a = rot + (k * TAU) / N;
      for (let s = 2; s < R; s += 0.5) { const [x, y] = at(a, s); g.set(Math.round(x), Math.round(y), "·", "f"); }
    }
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * TAU;
      const [x1, y1] = at(a, R); g.set(Math.round(x1), Math.round(y1), "█", "f");
      const [x2, y2] = at(a, R - 3); g.set(Math.round(x2), Math.round(y2), "▓", "g");
    }
    // chasing rim lights
    for (let i = 0; i < 48; i++) {
      const a = rot + (i / 48) * TAU;
      const [x, y] = at(a, R);
      const on = (i + Math.floor(t * 6)) % 4 === 0;
      g.set(Math.round(x), Math.round(y), on ? "●" : "•", on ? "n" : (i % 2 ? "h" : "i"));
    }
    // hub
    g.set(cx - 1, cy, "█", "f"); g.set(cx, cy, "●", "n"); g.set(cx + 1, cy, "█", "f");
    // gondolas, hanging below their pins, always level
    for (let k = 0; k < N; k++) {
      const a = rot + (k * TAU) / N + TAU / (N * 2);
      const [px, py] = at(a, R);
      const swing = Math.sin(t * 1.3 + k) * 0.4;
      const gx = Math.round(px + swing), gy = Math.round(py);
      const c = GCOL[k % GCOL.length];
      g.set(gx, gy, "┬", "f");
      g.text(gx - 2, gy + 1, "▐███▌", c);
      g.set(gx - 1, gy + 1, "▀", "n"); g.set(gx + 1, gy + 1, "▀", "n");
      g.text(gx - 2, gy + 2, "▝▀▀▀▘", c);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"film-projector":()=>{
/* film-projector: a reel-to-reel film projector in a dark room, beam full of dust throwing a countdown leader on the screen. */
const { Grid, palette, gradient, KEYS, noise2, rng, bigText, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const ROOM = add(gradient(["#050408", "#0a0810", "#120e18", "#1a1422"], 5));
const BEAM = add(gradient(["#2a2418", "#4a3e26", "#6e5c36", "#9a844e"], 5));
const DUST = add(["#fff4c4", "#d8c890"]);
const BODY = add(gradient(["#1a1c22", "#2c3038", "#454a56", "#6a7080", "#9aa0b0"], 6));
const REEL = add(["#8a8f9a", "#c8ccd4", "#3a3e46", "#e8ecf2"]);
const FILM = add(["#3a2010", "#6a3a1a"]);
const LENS = add(["#fff8dc", "#ffe08a", "#5a5e6a"]);
const SCREEN = add(gradient(["#3a362e", "#7a7466", "#b4ac98", "#e4dcc4", "#fffaea"], 8));
const INK = add(["#1a1814", "#4a463c"]);
const RED = add(["#e84a3a"]);

const meta = {
  slug: "film-projector",
  name: "Film Projector",
  category: "things",
  note: "A reel-to-reel film projector whirs in a dark room, reels turning and dust drifting through its beam as a countdown leader plays on the screen.",
  tags: ["film", "cinema", "projector", "retro", "movie", "loader"],
  cols: 90, rows: 32, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LX = 33, LY = 18;            // lens
  const S0 = 64, S1 = 88, ST = 3, SB = 27; // screen
  const R = rng(31);
  const dust = Array.from({ length: 60 }, () => [R(), R(), 0.2 + R() * 0.6, R() * TAU]);
  const inBeam = (x, y) => {
    if (x <= LX || x >= S0) return false;
    const u = (x - LX) / (S0 - LX);
    const top = LY - u * (LY - ST), bot = LY + u * (SB - LY);
    return y >= top - 0.2 && y <= bot + 0.2 ? u : false;
  };
  const reel = (cx, cy, r, ang) => {
    for (let y = Math.floor(cy - r / 2) - 1; y <= cy + r / 2 + 1; y++) for (let x = Math.floor(cx - r) - 1; x <= cx + r + 1; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2, d = Math.hypot(dx, dy);
      if (d > r) continue;
      const a = Math.atan2(dy, dx) + ang;
      const rim = d > r - 1.2;
      const hole = d > r * 0.32 && d < r * 0.8 && Math.cos(a * 3) > 0.45;
      const film = d > r * 0.8 && !rim;
      g.set(x, y, hole ? "▒" : "█", KEYS[rim ? REEL + 1 : hole ? ROOM + 1 : film ? FILM + ((Math.floor(d * 2)) % 2) : d < 1.4 ? REEL + 3 : REEL]);
    }
  };
  return (t) => {
    // room and beam
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = inBeam(x, y);
      if (u !== false) {
        const edge = Math.min(y - (LY - u * (LY - ST)), (LY + u * (SB - LY)) - y);
        const v = clamp(0.9 - u * 0.5 - (edge < 1 ? 0.3 : 0) + (noise2(x * 0.2 - t * 0.6, y * 0.4, 3) - 0.5) * 0.25);
        g.set(x, y, v > 0.55 ? "▒" : "░", KEYS[BEAM + Math.min(4, Math.floor(v * 5))]);
      } else {
        const v = clamp(0.3 + (y > 26 ? 0.2 : 0) + noise2(x * 0.1, y * 0.2, 1) * 0.3);
        g.set(x, y, y > 27 ? "▓" : "█", KEYS[ROOM + Math.min(4, Math.floor(v * 4))]);
      }
    }
    for (const [dx, dy, sp, ph] of dust) {
      const u = (dx + t * sp * 0.05) % 1;
      const x = LX + 2 + u * (S0 - LX - 3);
      const top = LY - u * (LY - ST), bot = LY + u * (SB - LY);
      const y = top + ((dy + Math.sin(t * sp + ph) * 0.05 + t * 0.01) % 1) * (bot - top);
      g.set(x, y, sp > 0.6 ? "•" : "·", KEYS[DUST + (sp > 0.5 ? 0 : 1)]);
    }
    // screen with countdown leader
    const n = 8 - (Math.floor(t) % 8);
    const sweep = (t % 1) * TAU;
    const scx = (S0 + S1) / 2, scy = (ST + SB) / 2;
    const flick = 0;
    for (let y = ST; y <= SB; y++) for (let x = S0; x <= S1; x++) {
      const dx = x + 0.5 - scx, dy = (y + 0.5 - scy) * 2;
      const d = Math.hypot(dx, dy);
      let k = 6 - Math.floor(d / 6) - flick;
      const a = (Math.atan2(dx, -dy) + TAU) % TAU;
      if (d < 18 && a < sweep) k -= 2;
      let ch = "█";
      if (Math.abs(d - 9) < 0.7 || Math.abs(d - 16) < 0.7) { k = 1; }
      if (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.8) k = Math.min(k, 2);
      g.set(x, y, ch, KEYS[SCREEN + clamp(k, 0, 7)]);
    }
    bigText(g, Math.round(scx) - 1, Math.round(scy) - 2, String(n), KEYS[INK]);
    for (let y = ST - 1; y <= SB + 1; y++) { g.set(S0 - 1, y, "▐", KEYS[BODY + 1]); g.set(S1 + 1, y, "▌", KEYS[BODY + 1]); }
    // projector body on a stand
    for (let y = 15; y <= 22; y++) for (let x = 8; x <= 30; x++) {
      const edge = y === 15 || y === 22 || x === 8 || x === 30;
      g.set(x, y, edge ? "█" : (x + y) % 6 === 0 ? "▓" : "█", KEYS[BODY + (edge ? 3 : y < 17 ? 4 : 2)]);
    }
    for (let x = 12; x <= 26; x += 3) g.set(x, 20, "─", KEYS[BODY]);
    g.text(10, 17, "◆", KEYS[RED]);
    g.text(26, 17, "●", KEYS[LENS + 1]);
    // lens barrel
    g.text(30, 17, "▄▄▄", KEYS[BODY + 3]); g.text(30, 18, "███", KEYS[BODY + 2]); g.text(30, 19, "▀▀▀", KEYS[BODY + 3]);
    g.set(33, 18, "█", KEYS[LENS]); g.set(32, 18, "▓", KEYS[LENS + 1]);
    // stand
    g.line(19, 23, 13, 31, "█", KEYS[BODY + 2]); g.line(19, 23, 25, 31, "█", KEYS[BODY + 2]); g.line(19, 23, 19, 31, "█", KEYS[BODY + 1]);
    // reels on arms
    g.line(12, 15, 10, 8, "█", KEYS[BODY + 3]); g.line(26, 15, 28, 8, "█", KEYS[BODY + 3]);
    const ang = t * 3;
    reel(10, 7, 7, ang);
    reel(28, 7, 6, ang * 1.2);
    // film path from reels into the gate
    g.line(16, 9, 22, 15, "\\", KEYS[FILM + 1]);
    g.line(22, 10, 18, 15, "/", KEYS[FILM + 1]);
    for (let k = 0; k < 4; k++) g.set(18 + ((k + Math.floor(t * 12)) % 4), 14, "▪", KEYS[FILM]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"hourglass":()=>{
/* hourglass: sand runs through a wooden hourglass, which flips over when the top is empty. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const ROOM = gradient(["#120c0a", "#2a1a12", "#3d2618"], 6);           // 0-5
const WOOD = gradient(["#3a200f", "#6e3f1c", "#a8652d", "#d99a55"], 8);  // 6-d
const SAND = gradient(["#a8641e", "#e3a447", "#ffd88a", "#fff2c9"], 8);  // e-l
const GLASS = gradient(["#1a2a33", "#3d6474", "#8fc3d4", "#e2f6ff"], 6); // m-r
const pal = palette([...ROOM, ...WOOD, ...SAND, ...GLASS]);

const meta = {
  slug: "hourglass",
  name: "Hourglass",
  category: "things",
  note: "Sand pours through a wooden hourglass, which turns over as soon as the top runs empty.",
  tags: ["time", "loader", "waiting", "sand", "hero"],
  cols: 70, rows: 36, fps: 24,
  palette: pal,
};

const FLOW = 7.5, FLIP = 1.5, PERIOD = FLOW + FLIP;
const H = 13.5, NECK = 0.8, WMAX = 10.5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2 - 0.5, cy = rows / 2 - 0.5;
  const hw = (v) => {
    const s = Math.min(1, Math.abs(v) / H);
    return NECK + WMAX * Math.sin(s * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) * (1 - 0.06 * s);
  };
  const bump = (u) => Math.exp(-((u / 5) ** 2));
  const LMAX = H * 0.62;
  const room = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const glow = Math.exp(-Math.hypot((x - cx) / 30, (y - cy) / 16));
    const v = clamp(fbm(x * 0.08, y * 0.18, 3) * 0.6 + glow * 0.5);
    room.push([v > 0.6 ? "▒" : "░", KEYS[Math.min(5, Math.floor(v * 6))]]);
  }
  return (t) => {
    const c = t % PERIOD;
    let p, ang, e = 0;
    if (c < FLOW) { p = c / FLOW; ang = 0; }
    else { p = 1; const f = (c - FLOW) / FLIP; ang = Math.PI * smooth(f); e = smooth(clamp((f - 0.35) / 0.65)); }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const q = 1 - p;
    const Ltop = LMAX * Math.pow(q, 0.6);
    const Lbot = LMAX * Math.pow(p, 0.75);
    const mound = 2.5 * p;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      const px = x - cx, py = (y - cy) * 2;
      const u = px * ca + py * sa;
      const v = (-px * sa + py * ca) / 2;
      const av = Math.abs(v);
      let ch = room[i][0], co = room[i][1];
      const w = hw(v);
      if (av > H && av <= H + 1.7 && Math.abs(u) <= WMAX + 3.5) {
        const k = clamp(0.75 - (av - H) * 0.25 + noise2(u * 0.3, v * 3, 4) * 0.25 - Math.abs(u) * 0.015);
        ch = "█"; co = KEYS[6 + Math.min(7, Math.floor(k * 8))];
      } else if (av <= H && Math.abs(Math.abs(u) - (WMAX + 2.3)) < 0.75) {
        const k = clamp(0.35 + noise2(u, v * 0.7, 9) * 0.35 + (u < 0 ? 0.2 : 0));
        ch = "█"; co = KEYS[6 + Math.min(7, Math.floor(k * 8))];
      } else if (av <= H && Math.abs(u) < w + 0.9) {
        const au = Math.abs(u);
        if (au > w - 0.1) {
          ch = u < 0 ? "▓" : "▒"; co = KEYS[22 + (u < 0 ? 4 : 2)];
        } else {
          let sand = false, depth = 0;
          if (v < 0) {
            const d = 2.5 * bump(u) * Math.min(1, Ltop / 3);
            const top = -Ltop + d;
            if (Ltop > 0.2 && v > top) { sand = true; depth = (v - top) / (Ltop + 1); }
          } else if (c < FLOW) {
            const top = H - Lbot - mound * bump(u);
            if (p > 0.01 && v > top) { sand = true; depth = (v - top) / (Lbot + 3); }
            else if (au < 0.7 && p < 0.995 && v < H - Lbot - mound) {
              ch = (Math.floor(v * 2 - t * 18) & 1) ? ":" : "|"; co = KEYS[14 + 6];
              g.ch[i] = ch; g.co[i] = co; continue;
            }
          } else {
            const lo = (1 - e) * (H - LMAX - 2.5 * bump(u)) + e * 0;
            const hi = (1 - e) * H + e * (LMAX - 2.5 * bump(u));
            if (v > lo && v < hi) { sand = true; depth = (v - lo) / (hi - lo + 1); }
          }
          if (sand) {
            const k = clamp(0.85 - depth * 0.5 + (noise2(u * 0.9, v * 1.6, 2) - 0.5) * 0.5 - au * 0.02);
            ch = k > 0.35 ? "█" : "▓"; co = KEYS[14 + Math.min(7, Math.floor(k * 8))];
            g.ch[i] = ch; g.co[i] = co; continue;
          }
          ch = (u < -w * 0.55 && u > -w * 0.75) ? "▒" : "░"; co = KEYS[22 + (u < -w * 0.55 && u > -w * 0.75 ? 3 : 2)];
        }
      }
      g.ch[i] = ch; g.co[i] = co;
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lava-lamp":()=>{
/* lava-lamp: warm wax blobs rising, merging and sinking inside a glowing lamp. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const ROOM = gradient(["#0b0612", "#1c0f2a", "#341a45", "#4f2558"], 6);   // 0-5
const LIQ = gradient(["#2a0a4a", "#4c1478", "#7a24a0", "#a63cba"], 6);    // 6-b
const WAX = gradient(["#c2280f", "#ff5a1a", "#ff9a2e", "#ffd25a", "#fff1b0"], 8); // c-j
const METAL = gradient(["#2a2d36", "#5c6270", "#a6adbb", "#eef2f8"], 8);  // k-r
const pal = palette([...ROOM, ...LIQ, ...WAX, ...METAL]);

const meta = {
  slug: "lava-lamp",
  name: "Lava Lamp",
  category: "things",
  note: "A glowing lamp where blobs of warm wax rise, merge, split and sink through violet liquid.",
  tags: ["retro", "lamp", "groovy", "wallpaper", "hero"],
  cols: 48, rows: 40, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2 - 0.5, gTop = 7, gBot = 31;
  const hw = (y) => { const s = clamp((y - gTop) / (gBot - gTop)); return 3.6 + 7.2 * Math.pow(s, 0.8) * (1 - 0.35 * s ** 4); };
  const blobs = [
    { r: 4.2, per: 17, ph: 0.0, sx: 2.0 },
    { r: 3.4, per: 13, ph: 0.35, sx: 3.0 },
    { r: 3.8, per: 21, ph: 0.6, sx: 2.5 },
    { r: 2.8, per: 11, ph: 0.8, sx: 1.5 },
    { r: 3.5, per: 19, ph: 0.15, sx: 3.5 },
    { r: 2.6, per: 9, ph: 0.5, sx: 2.0 },
    { r: 3.0, per: 15, ph: 0.92, sx: 2.5 },
  ];
  return (t) => {
    const pos = blobs.map((b, i) => {
      const k = (t / b.per + b.ph) % 1;
      // rise slowly, hang near the top, sink back: a smooth periodic path
      const yv = 0.5 - 0.5 * Math.cos(k * TAU);
      const y = gBot - 2 - yv * (gBot - gTop - 6);
      const x = cx + Math.sin(k * TAU * 2 + i) * b.sx * (0.4 + yv);
      return [x, y * 2, b.r * (1 - 0.15 * yv)];
    });
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let ch, co;
      const dl = Math.hypot((x - cx) / 2.2, y - (gTop + gBot) / 2);
      const rv = clamp(Math.exp(-dl / 11) * 0.8 + fbm(x * 0.1, y * 0.2, 2) * 0.15);
      ch = rv > 0.5 ? "▒" : "░"; co = KEYS[Math.min(5, Math.floor(rv * 6))];
      if (y >= gTop && y <= gBot) {
        const w = hw(y), dx = x - cx;
        if (Math.abs(dx) <= w) {
          // metaball field in square space, plus a resting pool at the bottom
          let f = 0;
          for (const [bx, by, r] of pos) { const ddx = x - bx, ddy = y * 2 - by; f += (r * r) / (ddx * ddx + ddy * ddy + 0.01); }
          f += 9 / (((gBot + 1.5 - y) * 2) ** 2 + 0.5) * (1 + 0.3 * Math.sin(x * 0.5 + t));
          if (f > 1) {
            const edge = clamp((f - 1) * 0.9);
            const lit = clamp(0.35 + edge * 0.5 - dx / w * 0.25);
            ch = "█"; co = KEYS[12 + Math.min(7, Math.floor(lit * 8))];
          } else {
            const halo = clamp(f * 0.9);
            const v = clamp(0.25 + halo * 0.6 - Math.abs(dx) / w * 0.2);
            ch = halo > 0.55 ? "▓" : "▒"; co = KEYS[6 + Math.min(5, Math.floor(v * 6))];
            if (halo > 0.75) co = "c";
          }
          if (Math.abs(dx + w * 0.6) < 0.5 && f < 1) { ch = "▒"; co = "q"; }
        } else if (Math.abs(dx) <= w + 1) { ch = "█"; co = dx < 0 ? "o" : "m"; }
      } else if (y < gTop && y >= 1) {
        const w = 2.2 + (y - 1) * 0.3;
        const dx = x - cx;
        if (Math.abs(dx) <= w) { const l = clamp(0.7 - dx / w * 0.4 - (gTop - y) * 0.04); ch = "█"; co = KEYS[20 + Math.floor(l * 7)]; }
      } else if (y > gBot && y < rows - 1) {
        const s = (y - gBot) / (rows - 2 - gBot);
        const w = 6 + s * 7 - (s < 0.25 ? (0.25 - s) * 6 : 0);
        const dx = x - cx;
        if (Math.abs(dx) <= w) { const l = clamp(0.75 - dx / w * 0.45 - s * 0.2); ch = "█"; co = KEYS[20 + Math.floor(l * 7)]; }
      } else if (y === rows - 1) { ch = "▀"; co = "l"; if (Math.abs(x - cx) > 14) { ch = "░"; co = "1"; } }
      g.set(x, y, ch, co);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lighthouse-beam":()=>{
/* lighthouse-beam: close up on a lighthouse lamp room, the great lens turning and throwing beams into the night. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const SKY = gradient(["#050914", "#0b1630", "#14244a", "#1e3462"], 8);    // 0-7
const BEAM = gradient(["#2a3a5a", "#6a7a7a", "#c8c08a", "#fff0b0", "#fffbe8"], 8); // 8-f
const LENS = gradient(["#3a3010", "#8a6a20", "#e0b040", "#ffe48a", "#ffffff"], 10); // g-p
const pal = palette([
  ...SKY, ...BEAM, ...LENS,
  "#a8202a", "#5a1016", "#e04048",   // q roof red, r roof dark, s roof light
  "#1a1e24", "#3a424e", "#8a96a6",   // t iron dark, u iron, v iron light
  "#e8e4da", "#a8a49a", "#dfe8ff",   // w tower white, x tower shade, y star
]);

const meta = {
  slug: "lighthouse-beam",
  name: "Lighthouse Lamp Room",
  category: "things",
  note: "A close view of a lighthouse lamp room at night, the faceted lens turning and sweeping its beams across the sky.",
  tags: ["lighthouse", "night", "sea", "wallpaper", "hero"],
  cols: 96, rows: 40, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 47.5, top = 11, bot = 29, RC = 15, RL = 9.5;
  const r = rng(3);
  const stars = Array.from({ length: 50 }, () => [Math.floor(r() * cols), Math.floor(r() * 30), r() * 6]);
  return (t) => {
    const rot = t * 0.9;
    const panels = [0, 1, 2, 3].map((k) => rot + (k * TAU) / 4);
    const front = Math.max(...panels.map((a) => Math.max(0, Math.cos(a)) ** 8));
    // sky with a glow that swells when a panel faces us
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const gl = Math.exp(-Math.hypot((x - cx) / 2, y - 20) / (10 + front * 10)) * (0.4 + front * 0.6);
      const v = clamp(0.2 + y / 60 + fbm(x * 0.05 + t * 0.03, y * 0.15, 3) * 0.35 + gl * 0.6);
      g.set(x, y, v > 0.6 ? "▓" : v > 0.35 ? "▒" : "░", KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    for (const [sx, sy, ph] of stars) if (Math.sin(t * 1.4 + ph) > 0.3) g.set(sx, sy, "·", "y");
    // beams from panels that face sideways
    for (const a of panels) {
      const side = Math.sin(a), toward = Math.cos(a);
      const k = Math.abs(side) ** 1.5 * (toward > 0 ? 1 : 0.55);
      if (k < 0.05) continue;
      const dir = side > 0 ? 1 : -1;
      for (let x = 0; x < cols; x++) {
        const dist = (x - cx) * dir - RC;
        if (dist < 0) continue;
        const w = 1.6 + dist * 0.09;
        for (let y = Math.max(0, Math.floor(20 - w * 2)); y <= Math.min(rows - 1, Math.ceil(20 + w * 2)); y++) {
          const b = Math.exp(-(((y - 20) / w) ** 2)) * k * (1 - dist / 70);
          if (b > 0.12) g.set(x, y, b > 0.6 ? "█" : b > 0.35 ? "▓" : "▒", KEYS[8 + Math.min(7, Math.floor(b * 8 + 1))]);
        }
      }
    }
    // tower below the gallery
    for (let y = 33; y < rows; y++) {
      const half = 13 + (y - 33) * 0.8;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / half;
        g.set(x, y, "█", Math.abs(u) > 0.6 ? "x" : "w");
      }
    }
    // lamp room interior and the lens
    for (let y = top; y <= bot; y++) for (let x = Math.floor(cx - RC); x <= Math.ceil(cx + RC); x++) {
      const u = (x - cx) / RC;
      if (Math.abs(u) > 1) continue;
      let ch = "▒", co = KEYS[3];
      const ul = (x - cx) / RL;
      if (Math.abs(ul) <= 1 && y >= top + 2 && y <= bot - 2) {
        const phi = Math.asin(ul);
        let best = 0;
        for (const a of panels) {
          let da = phi - a; da = ((da % TAU) + TAU + Math.PI) % TAU - Math.PI;
          const bull = Math.max(0, Math.cos(da * 2)) ** 2;
          const ring = Math.cos(Math.hypot(da * 9, (y - 20) * 0.9) * 2.2) > 0.2 ? 1 : 0.55;
          best = Math.max(best, bull * ring);
        }
        const prism = (y - top) % 2 === 0 ? 0.85 : 1;
        const v = clamp((0.25 + best * 0.75 + front * 0.2) * prism - Math.abs(ul) * 0.15);
        ch = "█"; co = KEYS[16 + Math.min(9, Math.floor(v * 10))];
      } else {
        const v = clamp(0.3 + front * 0.4 - Math.abs(u) * 0.2);
        ch = "▒"; co = KEYS[8 + Math.min(4, Math.floor(v * 5))];
      }
      g.set(x, y, ch, co);
    }
    // glazing bars: vertical mullions and two diagonal astragals
    for (let m = 0; m < 12; m++) {
      const ph = (m / 12) * TAU;
      if (Math.cos(ph) < 0) continue;
      const x = Math.round(cx + Math.sin(ph) * RC);
      for (let y = top; y <= bot; y++) g.set(x, y, "█", "u");
    }
    for (let x = Math.floor(cx - RC); x <= Math.ceil(cx + RC); x++) { g.set(x, top + 6, "─", "v"); g.set(x, top + 12, "─", "v"); }
    // roof: a red dome with a vent ball
    for (let y = 3; y < top; y++) {
      const s = (y - 3) / (top - 3);
      const half = 3 + Math.sqrt(s) * (RC + 2);
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / half;
        g.set(x, y, y === top - 1 ? "▀" : "█", u < -0.3 ? "s" : u > 0.4 ? "r" : "q");
      }
    }
    g.text(Math.round(cx) - 1, 1, "▄█▄", "t"); g.set(Math.round(cx), 2, "█", "u"); g.set(Math.round(cx), 0, "│", "u");
    // gallery deck and railing
    for (let x = Math.floor(cx - 22); x <= Math.ceil(cx + 22); x++) {
      g.set(x, bot + 1, "█", "t");
      g.set(x, bot + 2, "─", "v");
      g.set(x, bot + 4, "▀", "u");
      if (x % 3 === 0) { g.set(x, bot + 2, "┼", "v"); g.set(x, bot + 3, "│", "v"); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"metronome":()=>{
/* metronome: a wooden pyramid metronome, its weighted arm swinging and ticking on the beat. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const ROOM = gradient(["#0d0f14", "#1a1e28", "#262c3a"], 5);            // 0-4
const WOOD = gradient(["#2e140a", "#5a2a12", "#8a461e", "#b8682e", "#e09a55"], 10); // 5-e
const pal = palette([...ROOM, ...WOOD, "#f2e6c8", "#d8c8a0", "#c8ccd4", "#7a808c", "#ffd84a", "#ff7a5a", "#3a2a1a"]);
// f cream face, g face shade, h chrome, i chrome dark, j tick, k tock, l slot

const meta = {
  slug: "metronome",
  name: "Metronome",
  category: "things",
  note: "A wooden pyramid metronome, its weighted arm swinging side to side and ticking on every beat.",
  tags: ["music", "tempo", "rhythm", "loader", "hero"],
  cols: 52, rows: 36, fps: 30,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 26, topY = 3, botY = 32, pivY = 28;
  const half = (y) => 3 + ((y - topY) / (botY - topY)) * 15;
  return (t) => {
    // room
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(fbm(x * 0.08, y * 0.16, 3) * 0.7 + Math.exp(-Math.hypot((x - cx) / 30, (y - 14) / 14)) * 0.4);
      g.set(x, y, y > botY ? "▓" : v > 0.55 ? "▒" : "░", y > botY ? "1" : KEYS[Math.min(4, Math.floor(v * 5))]);
    }
    // pyramid body with lit left face and darker right face
    for (let y = topY; y <= botY; y++) {
      const h = half(y);
      for (let x = Math.floor(cx - h); x <= Math.ceil(cx + h); x++) {
        const u = (x - cx) / h;
        if (Math.abs(u) > 1) continue;
        const grain = fbm(x * 0.3, y * 0.06, 2);
        const l = clamp((u < 0 ? 0.7 : 0.35) - Math.abs(u) * 0.15 + (grain - 0.5) * 0.3 + (Math.abs(u) > 0.93 ? -0.2 : 0));
        g.set(x, y, "█", KEYS[5 + Math.min(9, Math.floor(l * 10))]);
      }
    }
    // front panel: cream scale with tempo marks, and the slot for the arm
    for (let y = 7; y <= 25; y++) {
      const h = half(y) * 0.42;
      for (let x = Math.floor(cx - h); x <= Math.ceil(cx + h); x++) g.set(x, y, Math.abs(x - cx) <= 0 ? "█" : "█", Math.abs(x - cx) < 1 ? "l" : (x < cx ? "f" : "g"));
      if (y % 2 === 1) { g.set(Math.floor(cx - h) + 1, y, "-", "e"); g.set(Math.ceil(cx + h) - 1, y, "-", "e"); }
    }
    g.text(cx - 6, 9, "60", "7"); g.text(cx + 5, 13, "96", "7"); g.text(cx - 7, 18, "120", "7"); g.text(cx + 4, 22, "160", "7");
    // base plinth
    for (let x = cx - 20; x <= cx + 20; x++) { g.set(x, botY + 1, "█", "6"); g.set(x, botY + 2, "▀", "5"); }
    // the arm: one beat per second, a pendulum swing
    const th = 0.42 * Math.sin(Math.PI * t);
    const s = Math.sin(th), c = Math.cos(th);
    for (let r = -2; r <= 46; r += 0.3) {
      const x = cx + s * r, y = pivY - c * r * 0.5;
      g.set(Math.round(x), Math.round(y), "█", "h");
    }
    // sliding weight
    for (let r = 26; r <= 33; r += 0.3) for (let w = -3.2; w <= 3.2; w += 0.5) {
      const x = cx + s * r + c * w, y = pivY - c * r * 0.5 + s * w * 0.5;
      g.set(Math.round(x), Math.round(y), "█", w < 0 ? "j" : "e");
    }
    g.set(cx, pivY, "●", "h");
    // tick and tock flashes at each end of the swing
    const beat = Math.floor(t + 0.5);
    const ph = ((t - 0.5) % 1 + 1) % 1;
    if (ph < 0.22) {
      const word = beat % 2 ? "TOCK" : "TICK";
      const xx = beat % 2 ? cx + 13 : cx - 17;
      g.text(xx, 4, word, beat % 2 ? "k" : "j");
      g.text(xx - 1, 3, "\\  /", "j"); g.text(xx - 1, 5, "/  \\", "j");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"neon-jukebox":()=>{
/* neon-jukebox: an arched diner jukebox with bubbling neon tubes, a spinning record and a pulsing speaker. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const ROOM = add(gradient(["#140a20", "#221236", "#341a4e", "#4a2466"], 6));
const FLOOR = add(["#1a1020", "#2a1830", "#3a2240", "#ffffff"]);
const WOOD = add(gradient(["#3a1608", "#5a2a12", "#7e401e", "#a4582a"], 6));
const CHROME = add(gradient(["#3a3e48", "#6a707e", "#a8b0bc", "#e8eef4"], 6));
const NEON = add(["#ff3a8a", "#ff9a3a", "#ffe04a", "#3af0c0", "#3aa8ff"]);
const NEOND = add(["#8a1a4a", "#8a4a1a", "#8a7a1a", "#1a7a62", "#1a5a8a"]);
const BUB = add(["#ffffff", "#fff4d0"]);
const GLASS = add(gradient(["#1a0a24", "#2e1440", "#4a2060"], 4));
const DISC = add(["#0a0a0e", "#24242c", "#3a3a46", "#e84a4a", "#ffd23a"]);
const LIT = add(["#ffd23a", "#ff6a3a", "#5a4a2a", "#e6edf3"]);
const GRILL = add(["#2a1018", "#5a2a2a", "#ff6a5a", "#ffb07a"]);

const meta = {
  slug: "neon-jukebox",
  name: "Neon Jukebox",
  category: "things",
  note: "An arched diner jukebox glows in a dark room, bubbles rising through its neon tubes while a record spins behind the glass and the speaker pulses.",
  tags: ["jukebox", "retro", "music", "diner", "neon", "hero"],
  cols: 64, rows: 36, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 32, AY = 15, R = 24;
  const halfW = (y) => (y < AY ? Math.sqrt(Math.max(0, R * R - ((AY - y) * 2) ** 2)) : R);
  // the neon tube path: an arch then two straight legs, parameter 0..1
  const tube = (u) => {
    const legs = 13, arcLen = Math.PI * 21, tot = legs * 2 + arcLen;
    let d = u * tot;
    if (d < legs) return [cx - 21, 29 - d];
    d -= legs;
    if (d < arcLen) { const a = Math.PI - d / 21; return [cx + Math.cos(a) * 21, AY - (Math.sin(a) * 21) / 2]; }
    d -= arcLen;
    return [cx + 21, AY + d];
  };
  return (t) => {
    g.clear();
    const beat = Math.max(0, Math.sin(t * TAU * 1.9)) ** 3;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y >= 32) { const refl = Math.abs(x - cx) < 20 && (x + y) % 2 === 0; g.set(x, y, refl ? "▒" : "█", KEYS[FLOOR + (refl ? 2 : y === 32 ? 1 : 0)]); continue; }
      const d = Math.hypot((x - cx) / 2, y - 16);
      const v = clamp(0.8 - d / 22 + (fbm(x * 0.1, y * 0.2, 2, 3) - 0.5) * 0.2);
      g.set(x, y, v > 0.5 ? "▓" : "▒", KEYS[ROOM + Math.min(5, Math.floor(v * 6))]);
    }
    // cabinet
    for (let y = 2; y < 32; y++) {
      const w = halfW(y);
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const dx = Math.abs(x - cx), edge = w - dx;
        let ch = "█", co = KEYS[WOOD + Math.min(5, Math.floor(clamp(0.7 - (x - cx) / w * 0.3 - y / 80) * 6))];
        if (edge < 1.2) { co = KEYS[CHROME + 2]; }
        if (y >= 29) co = KEYS[CHROME + (y === 29 ? 4 : 1 + ((x + y) % 2))];
        g.set(x, y, ch, co);
      }
    }
    // neon tube with rising bubbles
    for (let i = 0; i <= 400; i++) {
      const u = i / 400, [x, y] = tube(u);
      const ci = Math.min(4, Math.floor(u * 5));
      g.set(x, y, "█", KEYS[NEON + ci]);
      g.set(x + (x < cx ? -1 : x > cx ? 1 : 0), y, "▓", KEYS[NEOND + ci]);
    }
    for (let k = 0; k < 14; k++) {
      const side = k % 2;
      const u0 = ((t * 0.07 + k / 14) % 0.5);
      const u = side ? 1 - u0 : u0;
      const [x, y] = tube(u);
      g.set(x, y, k % 3 ? "●" : "○", KEYS[BUB + (k % 2)]);
    }
    // glass window with the record
    for (let y = 4; y < 16; y++) {
      const w = Math.min(halfW(y) - 6, 15);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) g.set(x, y, "█", KEYS[GLASS + Math.min(3, Math.floor((y - 4) / 3.5))]);
    }
    const rx = cx, ry = 11.5, rot = t * 3.5;
    for (let y = 8; y <= 15; y++) for (let x = cx - 13; x <= cx + 13; x++) {
      const dx = (x + 0.5 - rx) / 12, dy = (y + 0.5 - ry) / 3.4, d = Math.hypot(dx, dy);
      if (d > 1) continue;
      const a = Math.atan2(dy, dx * 0.9) - rot;
      let co = KEYS[DISC + (Math.floor(d * 9) % 2 ? 1 : 0)];
      if (d > 0.55 && Math.cos(a) > 0.92) co = KEYS[DISC + 2];
      if (d < 0.3) co = KEYS[DISC + (Math.cos(a * 1) > 0.3 ? 4 : 3)];
      g.set(x, y, "█", co);
    }
    g.set(rx, ry, "●", KEYS[CHROME + 5]);
    // stacked records waiting and the tone arm
    for (let k = 0; k < 4; k++) g.text(cx - 14 + k, 6 + k * 0.5, "▄▄", KEYS[DISC + 2]);
    g.line(cx + 14, 6, cx + 6, ry - 0.5, "█", KEYS[CHROME + 3]);
    g.set(cx + 14, 6, "●", KEYS[CHROME + 5]);
    // selector panel
    g.hline(cx - 18, cx + 18, 17, "▀", KEYS[CHROME + 4]);
    const sel = Math.floor(t / 3) % 10;
    for (let i = 0; i < 10; i++) {
      const x = cx - 17 + i * 3.6;
      g.text(x, 18, "▐█▌", KEYS[i === sel ? LIT : LIT + 2]);
      g.text(x, 19, String.fromCharCode(65 + (i % 5)) + (1 + Math.floor(i / 5)), KEYS[LIT + 3]);
    }
    g.text(cx - 9, 20, " NOW PLAYING " + String.fromCharCode(65 + (sel % 5)) + (1 + Math.floor(sel / 5)) + " ", KEYS[LIT]);
    // speaker grille pulses with the beat
    for (let y = 21; y < 29; y++) for (let x = cx - 16; x <= cx + 16; x++) {
      const slat = (x - cx + 16) % 3 === 0;
      const d = Math.hypot((x - cx) / 2, y - 25);
      const v = clamp(0.5 + beat * 0.5 - d / 16);
      g.set(x, y, slat ? "█" : "▒", slat ? KEYS[CHROME + 2] : KEYS[GRILL + Math.min(3, Math.floor(v * 4) + (d < 3 ? 1 : 0))]);
    }
    g.text(cx - 2, 25, "◆◆◆◆◆", KEYS[CHROME + 4]);
    // sound waves to the sides
    for (let k = 0; k < 3; k++) {
      const r = ((t * 1.9 + k / 3) % 1) * 8;
      for (const sd of [-1, 1]) for (let j = -2; j <= 2; j++) g.set(cx + sd * (R + 2 + r), 24 + j * (1 + r * 0.1), "│", KEYS[NEON + (k + 2) % 5]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pendulum-wall-clock":()=>{
/* pendulum-wall-clock: a tall wooden regulator clock, brass pendulum swinging behind glass and chiming on the hour. */
const { Grid, palette, gradient, KEYS, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(["#1e2a3a", "#26364a", "#30425a", "#3c5070"]);
const WOOD = add(gradient(["#1e0c04", "#3a1a0a", "#5a2c14", "#7a4020", "#9a5630", "#c07a48"], 10));
const FACE = add(["#f4ecd8", "#dcd0b4", "#1a120a", "#8a6a3a"]);
const BRASS = add(gradient(["#5a3e10", "#9a7020", "#d4a838", "#ffe8a0"], 6));
const GLASS = add(["#2a1a12", "#3a2618", "#4a3420"]);
const RED = add(["#c83a2a"]);
const SOUND = add(["#ffe8a0", "#d4a838", "#8a6a3a"]);

const meta = {
  slug: "pendulum-wall-clock",
  name: "Pendulum Wall Clock",
  category: "things",
  note: "A tall wooden regulator clock hangs on a dark blue wall, its brass pendulum swinging behind the glass, second hand ticking and chimes ringing out on the hour.",
  tags: ["clock", "pendulum", "time", "vintage", "chime", "loader"],
  cols: 60, rows: 42, fps: 24,
  palette: palette(P),
};

const HOUR = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 30;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const mx = ((x % 12) + 12) % 12 - 6, my = ((y % 8) + 8) % 8 - 4 + (Math.floor(x / 12) % 2) * 0;
      const dam = Math.abs(mx) * 0.5 + Math.abs(my) < 3 && Math.abs(mx) * 0.5 + Math.abs(my) > 1.8;
      g.set(x, y, dam ? "▓" : "█", KEYS[WALL + (dam ? 3 : (y + Math.floor(x / 3)) % 7 === 0 ? 1 : 0)]);
    }
    const p = ((t % HOUR) + HOUR) % HOUR;
    // crown
    for (let y = 1; y <= 5; y++) {
      const w = 6 + (y - 1) * 3.2;
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) g.set(x, y, y === 5 ? "▀" : "█", KEYS[WOOD + (y === 5 ? 8 : 4 + ((x + y) % 3 === 0 ? 1 : 0))]);
    }
    g.text(cx - 1, 0, "▄█▄", KEYS[BRASS + 3]);
    // case
    for (let y = 6; y <= 38; y++) for (let x = cx - 15; x <= cx + 15; x++) {
      const edge = Math.abs(x - cx) > 13 || y === 6 || y === 38 || y === 21;
      const n = noise2(x * 0.4, y * 0.15, 3);
      g.set(x, y, edge ? "█" : Math.sin(y * 0.9 + n * 4) > 0.75 ? "▓" : "█", KEYS[WOOD + (edge ? 6 : 2 + Math.floor(n * 4))]);
    }
    for (let x = cx - 16; x <= cx + 16; x++) { g.set(x, 39, "▀", KEYS[WOOD + 7]); g.set(x, 21, "▄", KEYS[WOOD + 8]); }
    g.text(cx - 3, 40, "▀▄▄▄▀", KEYS[WOOD + 5]);
    // face with roman-style ticks
    const fy = 13.5, fr = 11.5;
    for (let y = 7; y <= 20; y++) for (let x = cx - 13; x <= cx + 13; x++) {
      const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - fy) * 2);
      if (d <= fr) g.set(x, y, "█", KEYS[FACE + (d > fr - 1 ? 1 : 0)]);
      else if (d <= fr + 1.3) g.set(x, y, "█", KEYS[BRASS + 3 - (y > fy ? 1 : 0)]);
    }
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * TAU - Math.PI / 2;
      g.set(cx + Math.cos(a) * (fr - 2), fy + Math.sin(a) * (fr - 2) / 2, "█", KEYS[FACE + (h % 3 === 0 ? 2 : 3)]);
    }
    g.text(cx - 1, fy - 4, "XII", KEYS[FACE + 2]);
    g.text(cx - 2, fy + 3, "VI", KEYS[FACE + 2]);
    // hands: seconds tick once per second, the minute hand sweeps to the hour
    const sec = Math.floor(t) % 60;
    const mins = p / HOUR;
    const hr = Math.floor(t / HOUR);
    const sa = (sec / 60) * TAU - Math.PI / 2, ma = mins * TAU - Math.PI / 2, ha = (((hr + 2) % 12) + mins) / 12 * TAU - Math.PI / 2;
    g.line(cx, fy, cx + Math.cos(ha) * 5, fy + Math.sin(ha) * 2.5, "█", KEYS[FACE + 2]);
    g.line(cx, fy, cx + Math.cos(ma) * 8.5, fy + Math.sin(ma) * 4.2, "▓", KEYS[FACE + 2]);
    g.line(cx, fy, cx + Math.cos(sa) * 9, fy + Math.sin(sa) * 4.5, "·", KEYS[RED]);
    g.set(cx, fy, "●", KEYS[BRASS + 2]);
    // glass door and pendulum
    for (let y = 23; y <= 36; y++) for (let x = cx - 11; x <= cx + 11; x++) {
      const frame = Math.abs(x - cx) === 11 || y === 23 || y === 36;
      g.set(x, y, frame ? "█" : "▓", KEYS[frame ? BRASS + 1 : GLASS + ((x + y) % 5 === 0 ? 2 : (x - y) % 9 === 0 ? 1 : 0)]);
    }
    const sw = Math.sin(t * Math.PI / 1.0) * 0.16;
    const L = 22;
    const bx = cx + Math.sin(sw) * L, by = 21 + Math.cos(sw) * L * 0.5;
    g.line(cx, 21, bx, by - 1, sw > 0.05 ? "\\" : sw < -0.05 ? "/" : "│", KEYS[BRASS + 2]);
    g.line(cx + 1, 21, bx + 1, by - 1, sw > 0.05 ? "\\" : sw < -0.05 ? "/" : "│", KEYS[BRASS + 1]);
    for (let y = -2; y <= 2; y++) for (let x = -4; x <= 4; x++) {
      const d = Math.hypot(x / 4.4, y / 2.4);
      if (d > 1) continue;
      g.set(bx + x, by + y, "█", KEYS[BRASS + Math.min(5, Math.floor(clamp(0.9 - (x + y * 2) * 0.08 - d * 0.3) * 6))]);
    }
    // chimes: on the hour the hammer rings and sound rings spread out
    if (p < 2.4) {
      for (let k = 0; k < 3; k++) {
        const a = ((p * 1.6 + k / 3) % 1);
        const r = 17 + a * 10;
        for (const s of [-1, 1]) for (let j = -3; j <= 3; j++) {
          const yy = 12 + j * 1.6 * (1 + a * 0.4);
          const xx = cx + s * (r - Math.abs(j) * 0.6);
          if (xx >= 0 && xx < cols) g.set(xx, yy, s > 0 ? ")" : "(", KEYS[SOUND + Math.min(2, Math.floor(a * 3))]);
        }
      }
      const strike = Math.floor(p * 2.5) % 2;
      g.text(cx - 3, 22, strike ? "▄█▄█▄" : "▀█▀█▀", KEYS[BRASS + 3]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"porch-wind-chimes":()=>{
/* porch-wind-chimes: copper wind chimes swinging under a porch roof as gusts blow leaves across the garden. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#3a4a7a", "#6a6a9a", "#b47a8a", "#f4a47a", "#ffd09a"], 10));
const HILL = add(["#1a2a24", "#24382e", "#30483a"]);
const GARDEN = add(gradient(["#0e1e14", "#1a3020", "#28482c", "#3a6038"], 6));
const ROOF = add(gradient(["#1e120a", "#3a2214", "#5a361e", "#7a4c2a"], 5));
const COPPER = add(gradient(["#4a1e0a", "#8a3e1a", "#c4683a", "#f0a070", "#ffd8b4"], 8));
const STRING = add(["#c8b48a"]);
const WOODK = add(["#6a4220", "#9a6432"]);
const LEAF = add(["#e8a03a", "#c86a2a", "#a8c04a", "#f4d06a"]);
const RING = add(["#ffd8b4", "#f4a070"]);

const meta = {
  slug: "porch-wind-chimes",
  name: "Porch Wind Chimes",
  category: "things",
  note: "Copper wind chimes hang from a porch roof at sunset, swinging and knocking together in the gusts while leaves blow across the garden behind.",
  tags: ["wind chimes", "porch", "breeze", "garden", "calm", "wallpaper"],
  cols: 72, rows: 36, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(8);
  const leaves = Array.from({ length: 22 }, () => [R() * cols, R() * rows, 0.6 + R() * 0.8, R() * TAU, Math.floor(R() * 4)]);
  const tubes = [
    { dx: -14, len: 9, ph: 0.0 }, { dx: -9, len: 12, ph: 1.3 }, { dx: -4, len: 14, ph: 2.1 },
    { dx: 3, len: 13, ph: 0.7 }, { dx: 8, len: 11, ph: 2.9 }, { dx: 13, len: 8, ph: 1.8 },
  ];
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = y / 24;
    let ch = "█", co = KEYS[SKY + Math.min(9, Math.floor(v * 10))];
    const hill = 22 + Math.sin(x * 0.08) * 2 + fbm(x * 0.05, 1, 3, 2) * 4;
    if (y > hill) { ch = "█"; co = KEYS[HILL + Math.min(2, Math.floor((y - hill) / 3))]; }
    const bush = 28 + fbm(x * 0.12, 3, 3, 5) * 5;
    if (y > bush) { const n = noise2(x * 0.4, y * 0.6, 7); ch = n > 0.5 ? "▓" : "█"; co = KEYS[GARDEN + Math.min(5, Math.floor(n * 4 + (y - bush) * 0.3))]; }
    bg.push([ch, co]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const gust = 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.45) * 0.7 + Math.sin(t * 1.3) * 0.3);
    // leaves blown by the wind
    for (const [lx, ly, sp, ph, k] of leaves) {
      const x = ((lx + t * sp * 9 * (0.5 + gust)) % (cols + 10) + cols + 10) % (cols + 10) - 5;
      const y = ly + Math.sin(t * 1.5 + ph) * 2 + t * sp * 0.6 % rows;
      g.set(x, ((y % rows) + rows) % rows, Math.floor(t * 6 + ph) % 2 ? "◆" : "▲", KEYS[LEAF + k]);
    }
    // porch roof and beam
    for (let y = 0; y < 4; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === 3 ? "▀" : (x + y * 3) % 9 === 0 ? "▓" : "█", KEYS[ROOF + (y === 3 ? 4 : 1 + (y % 2))]);
    for (let x = 0; x < cols; x += 12) g.text(x, 4, "▐▌", KEYS[ROOF + 2]);
    // chime: hook, top disc, tubes, clapper and sail
    const cx = 36, topY = 8;
    const sway = Math.sin(t * 1.1) * 0.06 * gust;
    g.line(cx, 4, cx + sway * 30, topY - 1, "│", KEYS[STRING]);
    const ox = cx + sway * 40;
    g.text(Math.round(ox) - 16, topY, "▄".repeat(33), KEYS[WOODK + 1]);
    g.text(Math.round(ox) - 16, topY + 1, "▀".repeat(33), KEYS[WOODK]);
    const clapA = Math.sin(t * 1.9 + 0.4) * 0.22 * gust;
    const cpx = ox + Math.sin(clapA) * 16, cpy = topY + 12;
    const hits = [];
    tubes.forEach((tb, i) => {
      const a = Math.sin(t * (1.6 + i * 0.13) + tb.ph) * 0.1 * gust + sway;
      const ax = ox + tb.dx, ay = topY + 2;
      const sl = 3;
      const sx = ax + Math.sin(a) * sl * 2, sy = ay + sl;
      g.line(ax, ay, sx, sy, "│", KEYS[STRING]);
      for (let k = 0; k < tb.len; k++) {
        const x = sx + Math.sin(a) * k * 2, y = sy + k;
        for (let w = 0; w < 2; w++) g.set(x + w, y, "█", KEYS[COPPER + Math.min(7, (w ? 2 : 5) - (k > tb.len - 2 ? 1 : 0) + (k < 2 ? 1 : 0))]);
        g.set(x - 1, y, "▐", KEYS[COPPER + 1]);
        if (Math.abs(x + 0.5 - cpx) < 2.6 && Math.abs(x + 0.5 - cpx) > 1.6 && Math.abs(y - cpy) < 1) hits.push([x, y]);
      }
    });
    g.line(ox, topY + 2, cpx, cpy, "│", KEYS[STRING]);
    g.text(Math.round(cpx) - 2, Math.round(cpy), "▄██▄", KEYS[WOODK + 1]);
    g.text(Math.round(cpx) - 2, Math.round(cpy) + 1, "▀██▀", KEYS[WOODK]);
    const sx = cpx + Math.sin(clapA * 1.4) * 6, sy = cpy + 7;
    g.line(cpx, cpy + 2, sx, sy, "│", KEYS[STRING]);
    for (let y = 0; y < 5; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) <= 2 - Math.abs(y - 2) * 0.6) g.set(sx + x + Math.sin(t * 2) * (y / 4), sy + y, "█", KEYS[WOODK + (x < 0 ? 0 : 1)]);
    // ring marks when the clapper touches a tube
    for (const [hx, hy] of hits.slice(0, 2)) for (let k = 1; k <= 3; k++) {
      g.set(hx - k * 2 - 1, hy - k * 0.6, "(", KEYS[RING + (k > 1 ? 1 : 0)]);
      g.set(hx + k * 2 + 2, hy - k * 0.6, ")", KEYS[RING + (k > 1 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"record-player":()=>{
/* record-player: a turntable seen from above, the vinyl spinning under the tonearm while notes drift up. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const WOOD = gradient(["#3a1e0c", "#6a3a18", "#9a5a28", "#c58440"], 8);     // 0-7
const VINYL = gradient(["#08080a", "#1a1a20", "#33333d", "#5a5a68", "#9a9aae"], 8); // 8-f
const pal = palette([
  ...WOOD, ...VINYL,
  "#d8342e", "#ff6a4a", "#f2e6c8",   // g h i  label red, label light, label cream
  "#c8ccd4", "#7a808c", "#3a3e48",   // j k l  chrome light, chrome mid, chrome dark
  "#7dffb0", "#ff7ad9", "#ffd84a", "#6ad4ff", // m n o p  notes
  "#5aff6a",                          // q power led
]);

const meta = {
  slug: "record-player",
  name: "Record Player",
  category: "things",
  note: "A wooden turntable seen from above, the record spinning under the tonearm while music notes drift up.",
  tags: ["music", "vinyl", "retro", "turntable", "hero"],
  cols: 84, rows: 36, fps: 24,
  palette: pal,
};

const NOTE = ["  █▄", "  █ ", "███ ", "▀▀  "];
const NOTE2 = [" ▄▄▄▄", " █  █", "██ ██", "▀▀ ▀▀"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 31, cy = 18, R = 27;
  const px = 68, py = 7; // tonearm pivot
  const base = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const edge = x < 2 || x > cols - 3 || y < 1 || y > rows - 2;
    const grain = fbm(x * 0.04, y * 0.9, 3) + Math.sin(x * 0.2 + fbm(x * 0.1, y * 0.3) * 6) * 0.08;
    const v = clamp(grain * 0.8 + 0.2 - (edge ? 0.35 : 0) - (y / rows) * 0.15);
    base.push([edge ? "█" : v > 0.5 ? "▓" : "▒", KEYS[Math.min(7, Math.floor(v * 8))]]);
  }
  return (t) => {
    for (let i = 0; i < base.length; i++) { g.ch[i] = base[i][0]; g.co[i] = base[i][1]; }
    const rot = t * TAU * (33.3 / 60);
    // platter rim and record
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / (R * 0.5);
      const d = Math.hypot(dx, dy);
      if (d > 1.06) continue;
      if (d > 1.0) { g.set(x, y, "█", d > 1.03 ? "l" : "k"); continue; }
      const a = Math.atan2(dy, dx);
      if (d < 0.3) {
        const la = (((a - rot) % TAU) + TAU) % TAU;
        let co = "g";
        if (la < 0.9) co = "i";
        else if (Math.abs(d - 0.2) < 0.03) co = "h";
        g.set(x, y, "█", co);
        continue;
      }
      // grooves, with track gaps, a fixed sheen and a little turning texture
      const gap = [0.46, 0.62, 0.78, 0.9].some((r) => Math.abs(d - r) < 0.012);
      const sheen = Math.pow(Math.max(0, Math.cos(a * 2 - 0.9)), 6) * (0.4 + d * 0.5);
      const tex = noise2(Math.cos(a - rot) * d * 8 + 5, Math.sin(a - rot) * d * 8 + 5, 4);
      const v = clamp(0.12 + sheen * 0.75 + (tex - 0.5) * 0.18 + (Math.sin(d * 140) > 0.6 ? 0.08 : 0) + (gap ? 0.3 : 0));
      g.set(x, y, v > 0.5 ? "▓" : v > 0.25 ? "▒" : "█", KEYS[8 + Math.min(7, Math.floor(v * 8))]);
    }
    g.set(cx, cy, "●", "j");
    // tonearm: pivot, counterweight, arm and headshell, slowly tracking inward
    const k = (t % 60) / 60;
    const sr = 0.85 - k * 0.35;
    const sa = -0.35 + k * 0.25;
    const sx = cx + Math.cos(sa) * sr * R, sy = cy + Math.sin(sa) * sr * R * 0.5;
    const ang = Math.atan2((sy - py) * 2, sx - px);
    const cwx = px - Math.cos(ang) * 6, cwy = py - Math.sin(ang) * 3;
    for (let y = py - 2; y <= py + 2; y++) for (let x = px - 4; x <= px + 4; x++)
      if (Math.hypot((x - px) / 4, (y - py) / 2) <= 1) g.set(x, y, "█", Math.hypot((x - px) / 4, (y - py) / 2) < 0.5 ? "j" : "l");
    g.line(px, py, cwx, cwy, "█", "k");
    g.set(Math.round(cwx), Math.round(cwy), "█", "j"); g.set(Math.round(cwx) - 1, Math.round(cwy), "█", "j");
    g.line(px, py, sx, sy, "▓", "j");
    g.set(Math.round(sx), Math.round(sy), "█", "k"); g.set(Math.round(sx) + 1, Math.round(sy), "█", "k");
    g.set(Math.round(sx), Math.round(sy) + 1, "▀", "j");
    // controls
    g.text(66, 30, "33", "i"); g.text(71, 30, "45", "k");
    g.set(66, 31, "▀", "q"); g.set(67, 31, "▀", "q");
    g.set(78, 30, "●", Math.sin(t * 3) > -0.6 ? "q" : "l");
    for (let y = 26; y <= 28; y++) for (let x = 74; x <= 80; x++) if (Math.hypot((x - 77) / 3, (y - 27) / 1.4) <= 1) g.set(x, y, "█", x < 77 ? "j" : "k");
    // notes drifting up and fading
    for (let n = 0; n < 6; n++) {
      const per = 4.5, ph = (t / per + n / 6) % 1;
      const nx = Math.round(48 + n * 3.5 + Math.sin(ph * TAU + n) * 3);
      const ny = Math.round(30 - ph * 30);
      const spr = n % 2 ? NOTE2 : NOTE;
      const c = "mnop"[n % 4];
      if (ph < 0.92) spr.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") g.set(nx + i, ny + j, row[i], c); });
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rotary-phone":()=>{
/* rotary-phone: an old desk telephone whose finger wheel turns and springs back as a number is dialled. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const WALL = gradient(["#1c1410", "#2e2018", "#40302a"], 5);              // 0-4
const SHELL = gradient(["#3a0a0e", "#6e1418", "#a8222a", "#e05050", "#ff9a90"], 10); // 5-e
const pal = palette([
  ...WALL, ...SHELL,
  "#f2ead6", "#c8bc9e", "#2a2a2a",            // f plate cream, g plate shade, h digits
  "#c8ccd4", "#7a808c", "#3a3e48", "#eef2f8", // i chrome, j chrome mid, k chrome dark, l chrome light
  "#ffd84a", "#5a3a20", "#8a5a30",            // m highlight, n desk, o desk light
]);

const meta = {
  slug: "rotary-phone",
  name: "Rotary Phone",
  category: "things",
  note: "A red desk telephone whose finger wheel turns to the stop and springs back as a number is dialled.",
  tags: ["retro", "phone", "vintage", "contact", "hero"],
  cols: 76, rows: 38, fps: 30,
  palette: pal,
};

const NUMBER = "5550147";
const DEG = Math.PI / 180;
const STOP = 60 * DEG;
// hole k (1..10, where 10 is the 0) rests at this angle; dialling turns it clockwise to the stop
const holeAngle = (k) => STOP - (60 + (k - 1) * 30) * DEG;
const sweep = (k) => (60 + (k - 1) * 30) * DEG;

// a timeline of dialling: turn forward, spring back, short pause
const STEPS = [];
let T0 = 1.2;
for (const ch of NUMBER) {
  const k = ch === "0" ? 10 : +ch;
  const fwd = sweep(k) / (260 * DEG), back = sweep(k) / (420 * DEG);
  STEPS.push({ k, ch, start: T0, fwd, back });
  T0 += fwd + 0.15 + back + 0.35;
}
const PERIOD = T0 + 3;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 38, cy = 22, RD = 22, RH = 16.5, HR = 3.1;
  return (t) => {
    const c = t % PERIOD;
    let rot = 0, active = -1, dialled = 0;
    for (let i = 0; i < STEPS.length; i++) {
      const s = STEPS[i];
      const e = c - s.start;
      if (e < 0) break;
      if (e < s.fwd) { rot = sweep(s.k) * (e / s.fwd); active = s.k; }
      else if (e < s.fwd + 0.15) { rot = sweep(s.k); active = s.k; }
      else if (e < s.fwd + 0.15 + s.back) { rot = sweep(s.k) * (1 - (e - s.fwd - 0.15) / s.back); dialled = i + 1; }
      else dialled = i + 1;
    }
    // wall and desk
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y >= 34) { g.set(x, y, "▓", (x + y * 3) % 7 === 0 ? "o" : "n"); continue; }
      const v = clamp(fbm(x * 0.06, y * 0.14, 3) * 0.7 + Math.exp(-Math.hypot((x - cx) / 40, (y - 14) / 16)) * 0.3);
      g.set(x, y, v > 0.5 ? "▒" : "░", KEYS[Math.min(4, Math.floor(v * 5))]);
    }
    // body: a wide shell that rises to the cradle
    for (let y = 6; y <= 34; y++) {
      const s = (y - 6) / 28;
      const half = 18 + Math.sqrt(s) * 17;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / half;
        if (Math.abs(u) > 1) continue;
        const l = clamp(0.55 - u * 0.3 + (1 - s) * 0.25 - Math.abs(u) ** 6 * 0.4 + (y === 34 ? -0.4 : 0));
        g.set(x, y, "█", KEYS[5 + Math.min(9, Math.floor(l * 10))]);
      }
    }
    // handset resting on the cradle
    for (let x = cx - 26; x <= cx + 26; x++) {
      const u = Math.abs(x - cx) / 26;
      const top = u > 0.72 ? 1 : 3;
      for (let y = top; y <= 5; y++) {
        const l = clamp(0.75 - (y - top) * 0.12 - (x - cx) / 80);
        g.set(x, y, "█", KEYS[5 + Math.min(9, Math.floor(l * 10))]);
      }
    }
    // dial plate, finger wheel with holes, number card in the middle
    for (let y = cy - 12; y <= cy + 12; y++) for (let x = cx - RD - 1; x <= cx + RD + 1; x++) {
      const dx = x - cx, dy = (y - cy) * 2;
      const d = Math.hypot(dx, dy);
      if (d > RD + 0.8) continue;
      const a = Math.atan2(dy, dx);
      if (d > RD - 0.6) { g.set(x, y, "█", "k"); continue; }
      let inHole = false;
      for (let k = 1; k <= 10; k++) {
        const ha = holeAngle(k) + rot;
        const hx = Math.cos(ha) * RH, hy = Math.sin(ha) * RH;
        const hd = Math.hypot(dx - hx, dy - hy);
        if (hd < HR) { inHole = true; g.set(x, y, "█", active === k ? "m" : hd > HR - 0.9 ? "g" : "f"); break; }
      }
      if (inHole) continue;
      if (d < 7.5) { g.set(x, y, "█", "f"); continue; }
      if (d < 8.5) { g.set(x, y, "█", "j"); continue; }
      const l = clamp(0.55 - Math.cos(a + 0.8) * 0.3 + (d > RD - 2 ? 0.2 : 0));
      g.set(x, y, "█", l > 0.7 ? "l" : l > 0.45 ? "i" : "j");
    }
    // digits printed on the plate, visible through the holes at rest
    for (let k = 1; k <= 10; k++) {
      const ha = holeAngle(k);
      const hx = cx + Math.cos(ha) * RH, hy = cy + (Math.sin(ha) * RH) / 2;
      const ix = Math.round(hx), iy = Math.round(hy);
      const ch = g.co[ix + iy * cols];
      if (ch === "f" || ch === "m") g.set(ix, iy, String(k % 10), "h");
    }
    // finger stop
    const fx = cx + Math.cos(STOP) * (RD - 1), fy = cy + (Math.sin(STOP) * (RD - 1)) / 2;
    g.text(Math.round(fx) - 1, Math.round(fy), "▄█▀", "l");
    // number card
    const shown = NUMBER.slice(0, dialled);
    const label = (shown.slice(0, 3) + (shown.length > 3 ? "-" + shown.slice(3) : "")).padEnd(8, "_");
    g.text(cx - 4, cy, label, "h");
    g.text(cx - 3, cy - 1, "DIAL", "g");
    if (dialled === NUMBER.length && c > T0 + 0.6 && Math.floor(c * 3) % 2 === 0) {
      g.text(cx - 32, 12, "RING", "m"); g.text(cx + 29, 12, "RING", "m");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sewing-machine":()=>{
/* sewing-machine: a vintage black and gold sewing machine stitching a seam into gingham fabric. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#6a8a7e", "#7a9a8c", "#8aaa9a", "#9ab8a8"], 6));
const TABLE = add(gradient(["#3a200e", "#5a3418", "#7a4a24", "#9a6232"], 6));
const BODY = add(gradient(["#0c0c10", "#1a1a20", "#2a2a34", "#424250", "#7a7a8e"], 6));
const GOLD = add(["#8a6a1a", "#d4a838", "#ffe08a"]);
const STEEL = add(gradient(["#4a4e58", "#8a909c", "#c8ced8", "#f4f8ff"], 5));
const FAB = add(["#e84a5a", "#f4a0a8", "#fff0f0", "#b42a3a"]);
const THREAD = add(["#3a8aff", "#8ac4ff"]);
const LAMP = add(["#fff4c4", "#ffd88a"]);

const meta = {
  slug: "sewing-machine",
  name: "Vintage Sewing Machine",
  category: "things",
  note: "A black and gold vintage sewing machine whirs away, needle bobbing and handwheel turning as gingham fabric feeds through and a blue seam appears.",
  tags: ["sewing", "machine", "vintage", "craft", "workshop", "loader"],
  cols: 84, rows: 30, fps: 30,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NX = 22;
  return (t) => {
    g.clear();
    const spm = 6;                         // stitches per second
    const ph = t * spm;
    const feed = Math.floor(ph); // fabric advances one cell per stitch
    const nd = Math.max(0, Math.cos(ph * TAU)) ** 0.6; // needle depth 0..1
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < 22) { const n = fbm(x * 0.06, y * 0.12, 3, 2); g.set(x, y, n > 0.55 ? "▓" : "█", KEYS[WALL + Math.min(5, Math.floor(n * 5 + y / 12))]); }
      else { const n = noise2(x * 0.08, y * 1.5, 4); g.set(x, y, Math.sin(x * 0.3 + n * 4) > 0.7 ? "▓" : "█", KEYS[TABLE + Math.min(5, 1 + Math.floor(n * 4) + (y === 22 ? 2 : 0))]); }
    }
    // lamp glow from the head
    for (let y = 17; y < 22; y++) for (let x = 12; x < 34; x++) if (Math.hypot((x - NX) / 2, y - 20) < 5 && g.get(x, y) === "█") g.co[x + y * cols] = KEYS[WALL + 5];
    // fabric under the needle, sliding left
    for (let y = 20; y < 25; y++) for (let x = 0; x < 64; x++) {
      const wx = x + feed;
      const check = (Math.floor(wx / 3) + Math.floor(y / 1)) % 2;
      const k = y === 20 ? 3 : check ? 0 : (Math.floor(wx / 3) % 2 ? 1 : 2);
      g.set(x, y, y === 20 ? "▄" : "█", KEYS[FAB + k]);
    }
    for (let x = 0; x < NX; x++) if ((x + feed) % 2 === 0) g.set(x, 22, "─", KEYS[THREAD]);
    for (let x = NX + 1; x < 64; x++) if ((x + feed) % 4 === 0) g.set(x, 22, "·", KEYS[FAB + 3]);
    // bed plate
    for (let x = 8; x < 74; x++) { g.set(x, 25, "█", KEYS[BODY + 2]); g.set(x, 26, "▀", KEYS[BODY + 1]); }
    g.text(18, 25, "▄▄▄▄▄▄▄▄", KEYS[STEEL + 2]);
    // pillar and arm
    for (let y = 8; y < 25; y++) for (let x = 56; x < 66; x++) g.set(x, y, "█", KEYS[BODY + (x === 56 ? 3 : x > 63 ? 0 : 1)]);
    for (let y = 5; y < 12; y++) for (let x = 16; x < 66; x++) {
      const r = y === 5 || y === 11;
      g.set(x, y, r ? (y === 5 ? "▄" : "▀") : "█", KEYS[BODY + (y === 6 ? 4 : y < 8 ? 3 : 1)]);
    }
    // gold decals
    for (let x = 30; x < 52; x += 2) g.set(x, 8, (x / 2) % 2 ? "◆" : "·", KEYS[GOLD + (x % 4 ? 1 : 0)]);
    g.text(32, 9, "S T I T C H", KEYS[GOLD + 2]);
    for (let y = 13; y < 23; y += 2) g.set(60, y, "◆", KEYS[GOLD]);
    // head
    for (let y = 5; y < 18; y++) for (let x = 15; x < 28; x++) {
      const round = (y === 5 && (x === 15 || x === 27)) || (y === 17 && (x === 15 || x === 27));
      if (round) continue;
      g.set(x, y, "█", KEYS[BODY + (x === 15 ? 3 : x > 25 ? 0 : 2)]);
    }
    g.text(16, 7, "◆◆◆◆◆◆◆◆◆◆◆", KEYS[GOLD]);
    g.set(25, 14, "●", KEYS[STEEL + 2]);
    g.text(14, 15, "▐█", KEYS[LAMP]);
    // needle bar, needle and presser foot
    const ny = 16 + nd * 4;
    for (let y = 17; y <= ny; y++) g.set(NX, y, y > ny - 2 ? "│" : "█", KEYS[STEEL + (y > ny - 2 ? 4 : 3)]);
    g.text(NX - 2, 19, "▄▄▄", KEYS[STEEL + 2]);
    g.set(NX + 2, 18, "│", KEYS[STEEL]);
    // spool, thread path and tension disc
    g.text(38, 2, "▄███▄", KEYS[THREAD]); g.text(38, 3, "▀███▀", KEYS[THREAD + 1]);
    g.set(40, 4, "│", KEYS[STEEL + 2]);
    g.line(41, 3, 27, 7, "─", KEYS[THREAD + 1]);
    g.set(27, 7, "●", KEYS[STEEL + 3]);
    g.line(27, 7, NX + 1, 12 - nd * 2, "·", KEYS[THREAD]);
    g.line(NX + 1, 12 - nd * 2, NX + 1, ny, "│", KEYS[THREAD]);
    // handwheel turning
    const wx = 72, wy = 10, wr = 8;
    for (let y = wy - 5; y <= wy + 5; y++) for (let x = wx - 9; x <= wx + 9; x++) {
      const d = Math.hypot(x + 0.5 - wx, (y + 0.5 - wy) * 2);
      if (d > wr + 0.5) continue;
      const a = Math.atan2((y + 0.5 - wy) * 2, x + 0.5 - wx) + ph * TAU;
      const rim = d > wr - 1.5;
      const spoke = !rim && Math.cos(a * 3) > 0.85 && d > 1.5;
      if (rim) g.set(x, y, "█", KEYS[STEEL + (Math.cos(a) > 0 ? 2 : 1)]);
      else if (spoke) g.set(x, y, "█", KEYS[STEEL + 1]);
      else if (d < 1.5) g.set(x, y, "●", KEYS[STEEL + 3]);
      else g.set(x, y, "▒", KEYS[BODY + 2]);
    }
    // stitch counter on the bed
    g.text(8, 28, "SPEED ■■■■□", KEYS[GOLD + 1]);
    g.text(24, 28, "STITCHES " + String(Math.floor(ph) % 100000).padStart(5, "0"), KEYS[GOLD + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"traffic-light":()=>{
/* traffic-light: a street crossing where the signal cycles and cars stop, queue and pull away. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp }=lib_kit;

const SKY = gradient(["#1a2a52", "#3a5a96", "#7aa6d6", "#b8d6ee"], 8);   // 0-7
const BLD = gradient(["#20263a", "#323a54", "#46506e"], 4);              // 8-b
const pal = palette([
  ...SKY, ...BLD,
  "#ffe08a", "#3a3f4a", "#2a2d34", "#4a4f5a", "#e8e8e8", "#ffd23f", // c window, d road, e road dark, f kerb, g paint white, h paint yellow
  "#ff3b3b", "#ffb21e", "#3bff7a", "#4a1414", "#4a3a10", "#103a1e", // i red on, j amber on, k green on, l red off, m amber off, n green off
  "#1a1c22", "#5a5e68",                                             // o housing, p pole
  "#e8443a", "#3a8cff", "#ffd23f", "#f2f2f2", "#38c172", "#ff8a3a", // q-v car bodies
  "#9ad4ff", "#111111", "#fff6c8", "#ff4040",                       // w glass, x tyre, y headlight, z tail
  "#6a7080",                                                        // A pavement
]);

const meta = {
  slug: "traffic-light",
  name: "Traffic Light",
  category: "things",
  note: "A street crossing where the signal cycles green, amber and red while cars stop, queue and pull away.",
  tags: ["city", "street", "cars", "traffic", "hero"],
  cols: 92, rows: 34, fps: 24,
  palette: pal,
};

const P = 12, GREEN = 5, AMBER = 7;
const lightAt = (tt) => { const c = ((tt % P) + P) % P; return c < GREEN ? 2 : c < AMBER ? 1 : 0; };
const CAR = ["   ▄▄▄▄▄▄   ", "  ▐▓▓█▓▓▌▄▄ ", " ██████████▌", "  ●▀▀▀▀▀●   "];
const MASK = ["   bbbbbb   ", "  bwwbwwbbb ", " bbbbbbbbbbh", "  xbbbbbx   "];
const mirror = (s) => [...s].reverse().map((c) => ({ "▐": "▌", "▌": "▐" }[c] || c)).join("");
const CARL = CAR.map(mirror), MASKL = MASK.map((m) => [...m].reverse().join(""));
const BODY = "qrstuv";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(11);
  // buildings
  const bld = [];
  for (let x = 0; x < cols;) { const w = 6 + Math.floor(r() * 9); bld.push([x, w, 3 + Math.floor(r() * 9), Math.floor(r() * 3)]); x += w + 1; }
  const lit = Array.from({ length: cols * 20 }, () => r() > 0.55);
  const lanes = [
    { dir: 1, y: 25, stop: 67, spawns: [0.4, 2.3, 3.9, 7.6, 8.8, 10.4], len: 12 },
    { dir: -1, y: 19, stop: cols + 13 - 65, spawns: [1.2, 3.1, 6.4, 8.1, 9.7], len: 12 },
  ];
  const simulate = (t) => {
    const out = [];
    for (const L of lanes) {
      const t0 = (Math.floor(t / P) - 2) * P;
      const cars = [];
      const dt = 0.05;
      let si = 0;
      const sp = [];
      for (let c = t0; c <= t; c += P) for (const s of L.spawns) if (c + s <= t) sp.push(c + s);
      sp.sort((a, b) => a - b);
      for (let tt = t0; tt <= t + 1e-6; tt += dt) {
        while (si < sp.length && sp[si] <= tt) { cars.push({ s: 0, v: 12, id: Math.round(sp[si] * 10) }); si++; }
        const light = lightAt(tt);
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          let allowed = 1e9;
          if (i > 0) allowed = cars[i - 1].s - L.len - 2;
          if (light !== 2 && c.s <= L.stop + 0.01) {
            const dist = L.stop - c.s;
            if (!(light === 1 && dist < 2.5)) allowed = Math.min(allowed, L.stop);
          }
          const room = Math.max(0, allowed - c.s);
          c.v = Math.min(14, c.v + 20 * dt, Math.sqrt(2 * 28 * room));
          c.s = Math.min(c.s + c.v * dt, Math.max(c.s, allowed));
        }
        while (cars.length && cars[0].s > cols + 30) cars.shift();
      }
      for (const c of cars) out.push([L, c]);
    }
    return out;
  };
  return (t) => {
    // sky and buildings
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / 16 + (fbm(x * 0.05 + t * 0.02, y * 0.3, 3) - 0.5) * 0.3);
      g.set(x, y, v > 0.5 ? "▒" : "░", KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    for (const [bx, bw, top, shade] of bld) for (let y = top; y < 17; y++) for (let x = bx; x < bx + bw && x < cols; x++) {
      const win = (x - bx) % 3 === 1 && (y - top) % 2 === 1 && x < bx + bw - 1;
      g.set(x, y, win ? "▪" : "█", win ? (lit[x + y * cols] ? "c" : "8") : KEYS[8 + shade]);
    }
    // pavement, road, markings
    for (let x = 0; x < cols; x++) {
      for (let y = 17; y <= 18; y++) g.set(x, y, y === 18 ? "▄" : "▓", y === 18 ? "f" : "A");
      for (let y = 19; y <= 29; y++) g.set(x, y, "▓", (x * 3 + y * 5) % 11 === 0 ? "e" : "d");
      if (Math.floor(x / 4) % 2 === 0) g.set(x, 24, "─", "h");
      for (let y = 30; y < rows; y++) g.set(x, y, y === 30 ? "▀" : "▒", y === 30 ? "f" : "A");
    }
    for (let x = 55; x <= 63; x++) if (x % 2 === 1) for (let y = 19; y <= 29; y++) if (y !== 24) g.set(x, y, "▒", "g");
    for (let y = 25; y <= 29; y++) g.set(54, y, "█", "g");
    for (let y = 19; y <= 23; y++) g.set(64, y, "█", "g");
    // cars
    for (const [L, c] of simulate(t)) {
      const front = L.dir > 0 ? Math.round(c.s - 14) : Math.round(cols + 13 - c.s);
      const spr = L.dir > 0 ? CAR : CARL, msk = L.dir > 0 ? MASK : MASKL;
      const x0 = L.dir > 0 ? front - 11 : front;
      const body = BODY[((c.id % BODY.length) + BODY.length) % BODY.length];
      const braking = c.v < 10;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) {
        const ch = spr[j][i];
        if (ch === " ") continue;
        const m = msk[j][i];
        let co = m === "w" ? "w" : m === "x" ? "x" : m === "h" ? "y" : body;
        if (j === 2 && ((L.dir > 0 && i === 1) || (L.dir < 0 && i === 10)) && braking) co = "z";
        g.set(x0 + i, L.y + j, ch, co);
      }
    }
    // the signal on its pole
    const light = lightAt(t);
    const px = 70;
    for (let y = 13; y <= 31; y++) g.set(px, y, "█", "p");
    g.text(px - 1, 31, "▄█▄", "p");
    for (let y = 1; y <= 13; y++) for (let x = px - 4; x <= px + 4; x++) g.set(x, y, "█", "o");
    const lamp = (y, on, cOn, cOff) => {
      g.text(px - 2, y - 1, "▄▄▄▄▄", "p");
      g.text(px - 2, y, "▐███▌", on ? cOn : cOff);
      g.text(px - 2, y + 1, " ▀▀▀ ", on ? cOn : cOff);
    };
    lamp(3, light === 0, "i", "l");
    lamp(7, light === 1, "j", "m");
    lamp(11, light === 2, "k", "n");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"typebar-strike":()=>{
/* typebar-strike: a close-up of a typewriter, typebars swinging up from the basket to strike the paper letter by letter. */
const { Grid, palette, gradient, KEYS, noise2, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const DARK = add(gradient(["#08090c", "#121418", "#1c1f26", "#282c36"], 5));
const PAPER = add(["#f4f0e4", "#e4dcc8", "#c8bea4"]);
const INK = add(["#1a1a24", "#3a3a4a"]);
const PLATEN = add(["#0c0c0e", "#26262c", "#4a4a54", "#8a8a96"]);
const STEEL = add(gradient(["#3a3e48", "#646a78", "#9aa2b0", "#d4dae4", "#ffffff"], 6));
const RIB = add(["#c42a2a", "#1a1a1a", "#7a1a1a"]);
const KEY = add(["#1e2a24", "#2e3e34", "#e8e0c8", "#8a7a5a", "#4a5a4e"]);
const BODY = add(gradient(["#123024", "#1e4836", "#2a5e48"], 4));

const meta = {
  slug: "typebar-strike",
  name: "Typebar Close-Up",
  category: "things",
  note: "A close-up inside a typewriter: one typebar after another swings up from the fanned basket to strike the ribbon, and letters appear on the paper as the carriage steps along.",
  tags: ["typewriter", "writing", "vintage", "mechanical", "type", "hero"],
  cols: 86, rows: 32, fps: 30,
  palette: palette(P),
};

const TEXT = "the quick brown fox jumps over the lazy dog. ";
const STEP = 0.2;
const NB = 25;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SX = 43, SY = 9;           // strike point
  const PX = 43, PY = 30;          // centre of the basket arc
  const bars = [];
  for (let i = 0; i < NB; i++) {
    const a = Math.PI * (1.1 + (i / (NB - 1)) * 0.8);
    const pivot = [PX + Math.cos(a) * 38, PY + 2 + Math.sin(a) * 10];
    const rest = [pivot[0] + (SX - pivot[0]) * 0.22, pivot[1] + (SY + 1 - pivot[1]) * 0.22];
    bars.push({ pivot, rest });
  }
  const letterBar = (c) => (c.charCodeAt(0) * 7) % NB;
  return (t) => {
    g.clear();
    const n = Math.floor(t / STEP), f = (t % STEP) / STEP;
    const idx = n % (TEXT.length * 3);
    const line = Math.floor(idx / TEXT.length) % 3;
    const col = idx % TEXT.length;
    const ch = TEXT[col];
    // background body
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.2 + noise2(x * 0.08, y * 0.2, 2) * 0.3 + (y > 18 ? 0.3 : 0));
      g.set(x, y, y > 18 ? "█" : "▓", y > 18 ? KEYS[BODY + Math.min(2, Math.floor(v * 3))] : KEYS[DARK + Math.min(4, Math.floor(v * 5))]);
    }
    // paper with typed text, carriage moves so the strike point stays fixed
    const carriage = col + (f > 0.6 ? smooth((f - 0.6) / 0.4) : 0);
    const px0 = SX - carriage;
    for (let y = 0; y <= SY; y++) for (let x = 0; x < cols; x++) {
      const pxl = x - px0;
      if (pxl < -4 || pxl > TEXT.length + 4) continue;
      g.set(x, y, "█", KEYS[PAPER + (pxl < -3 || pxl > TEXT.length + 3 ? 1 : 0)]);
    }
    const lines = [];
    for (let l = 0; l <= line; l++) lines.push(l < line ? TEXT : TEXT.slice(0, col + (f > 0.45 ? 1 : 0)));
    lines.forEach((s, k) => {
      const y = SY - (line - k) * 2;
      for (let i = 0; i < s.length; i++) if (s[i] !== " ") g.set(px0 + i, y, s[i], KEYS[INK + ((i * 7 + k) % 5 === 0 ? 1 : 0)]);
    });
    // platen roller below the paper line
    for (let y = SY + 1; y <= SY + 3; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", KEYS[PLATEN + (y === SY + 1 ? 2 : y === SY + 2 ? 1 : 0)]);
    for (let x = 0; x < cols; x += 6) g.set(x + (n % 6), SY + 2, "─", KEYS[PLATEN + 3]);
    // ribbon guide lifts at the strike
    const lift = f < 0.5 ? smooth(f / 0.5) : smooth((1 - f) / 0.5);
    const ry = Math.round(SY + 2 - lift * 1.6);
    g.text(SX - 4, ry, "▄▄▄▄▄▄▄▄▄", KEYS[RIB]);
    g.text(SX - 4, ry + 1, "▀▀▀▀▀▀▀▀▀", KEYS[RIB + 1]);
    g.text(SX - 5, ry, "▐", KEYS[STEEL + 3]); g.text(SX + 5, ry, "▌", KEYS[STEEL + 3]);
    // segment ring
    for (let x = SX - 10; x <= SX + 10; x++) g.set(x, SY + 5, "▀", KEYS[STEEL + 2]);
    // typebars
    const active = ch === " " ? -1 : letterBar(ch);
    const swing = f < 0.45 ? smooth(f / 0.45) : smooth(1 - (f - 0.45) / 0.55);
    for (let i = 0; i < NB; i++) {
      const b = bars[i];
      let [tx, ty] = b.rest;
      if (i === active) {
        const u = 0.22 + swing * 0.78;
        const bow = Math.sin(swing * Math.PI) * 3;
        tx = b.pivot[0] + (SX - b.pivot[0]) * u; ty = b.pivot[1] + (SY + 1 - b.pivot[1]) * u - bow;
      }
      const hot = i === active;
      g.line(b.pivot[0], b.pivot[1], tx, ty, (x, y) => (hot ? "█" : "▓"), KEYS[STEEL + (hot ? 4 : 1 + (i % 2))]);
      g.text(Math.round(tx) - 1, Math.round(ty), "▄█▄", KEYS[STEEL + (hot ? 5 : 3)]);
      g.set(b.pivot[0], b.pivot[1], "●", KEYS[STEEL + 2]);
    }
    if (active >= 0 && f > 0.4 && f < 0.55) {
      g.text(SX - 2, SY - 1, "\\ | /", KEYS[PAPER]);
    }
    // a row of keys at the bottom, the pressed key dips
    const keysRow = "qwertyuiopasdfghjklzxcvbnm";
    for (let i = 0; i < 13; i++) {
      const slot = ch === " " ? -1 : letterBar(ch) % 13;
      const k = i === slot ? ch : keysRow[(i * 2 + 1) % 26];
      const down = i === slot && f < 0.6;
      const x = 4 + i * 6.3, y = 29 + (down ? 1 : 0);
      g.text(x, y - 1, "▄▄▄▄", KEYS[KEY + 4]);
      g.text(x, y, "█" + k.toUpperCase() + "██", KEYS[KEY + 2]);
      g.set(x + 1, y, k.toUpperCase(), KEYS[KEY + 3]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"washing-machine":()=>{
/* washing-machine: a front loader tumbling a load of clothes, then draining and spinning hard. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const WALL = gradient(["#0f1a24", "#1c2c3a", "#2a4050"], 5);             // 0-4
const BODY = gradient(["#7d8794", "#b8c0ca", "#e4e9ef", "#ffffff"], 8);  // 5-c
const CHROME = gradient(["#30363e", "#6a727e", "#c4cad2", "#f2f6fa"], 6); // d-i
const pal = palette([
  ...WALL, ...BODY, ...CHROME,
  "#0d1822", "#163a5a", "#2f78b0", "#7cc8f0", // j drum dark, k water deep, l water, m foam blue
  "#ff4a5a", "#ffd23f", "#3a8cff", "#4ad07a", "#ff8ad0", "#f4f4f4", // n-s clothes
  "#5aff8a", "#2a3038",                       // t display, u panel dark
]);

const meta = {
  slug: "washing-machine",
  name: "Washing Machine",
  category: "things",
  note: "A front loading washer tumbling a colourful load through soapy water, then draining and spinning fast.",
  tags: ["laundry", "home", "loader", "spin", "hero"],
  cols: 58, rows: 38, fps: 30,
  palette: pal,
};

const WASH = 9, DRAIN = 1.5, SPIN = 4.5, P = WASH + DRAIN + SPIN;
const omega = (c) => {
  if (c < WASH) { const k = c % 3; return (Math.floor(c / 3) % 2 ? -1 : 1) * (k < 2.4 ? 2.6 : 0); }
  if (c < WASH + DRAIN) return 0.8;
  const s = (c - WASH - DRAIN) / SPIN;
  return 22 * Math.min(1, s * 3) * Math.min(1, (1 - s) * 5);
};
const integrate = (a, b) => { let s = 0; for (let x = a; x < b; x += 0.02) s += omega(x) * Math.min(0.02, b - x); return s; };
const FULL = integrate(0, P);
const CLOTHES = "nopqrs";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  return (t) => {
    const c = t % P;
    const ang = FULL * Math.floor(t / P) + integrate(0, c);
    const w = omega(c);
    const spin = c >= WASH + DRAIN;
    const shake = spin && w > 12 ? (Math.sin(t * 47) > 0 ? 1 : 0) : 0;
    const water = c < WASH ? 0.45 : c < WASH + DRAIN ? 0.45 * (1 - (c - WASH) / DRAIN) : 0;
    // wall and floor
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(fbm(x * 0.07, y * 0.15, 3) * 0.7 + 0.1);
      g.set(x, y, y > 35 ? "▓" : v > 0.5 ? "▒" : "░", y > 35 ? "1" : KEYS[Math.min(4, Math.floor(v * 5))]);
    }
    const ox = 6 + shake;
    // cabinet
    for (let y = 1; y <= 35; y++) for (let x = ox; x <= ox + 45; x++) {
      const u = (x - ox) / 45;
      const l = clamp(0.85 - u * 0.35 - (y > 33 ? 0.4 : 0) + (x === ox ? 0.15 : 0) - (x === ox + 45 ? 0.3 : 0));
      g.set(x, y, "█", KEYS[5 + Math.min(7, Math.floor(l * 8))]);
    }
    // control panel
    for (let x = ox + 1; x <= ox + 44; x++) g.set(x, 8, "▄", "7");
    for (let y = 3; y <= 6; y++) for (let x = ox + 3; x <= ox + 10; x++) {
      if (Math.hypot((x - ox - 6.5) / 3.6, (y - 4.5) / 1.8) <= 1) g.set(x, y, "█", x < ox + 6 ? "h" : "f");
    }
    const knob = ang * 0.02;
    g.set(Math.round(ox + 6.5 + Math.cos(knob) * 2), Math.round(4.5 + Math.sin(knob)), "●", "u");
    for (let x = ox + 14; x <= ox + 25; x++) for (let y = 3; y <= 6; y++) g.set(x, y, "█", "u");
    const left = Math.max(0, Math.ceil((P - c) * 4));
    g.text(ox + 16, 4, `0:${String(left).padStart(2, "0")}`, "t");
    g.text(ox + 16, 5, spin ? "SPIN" : c < WASH ? "WASH" : "RINSE", "m");
    for (let k = 0; k < 4; k++) g.text(ox + 29 + k * 4, 4, "▄▄", k === (spin ? 3 : c < WASH ? 1 : 2) ? "t" : "e");
    // door: chrome ring, glass, drum, water and clothes
    const dx0 = ox + 22.5, dy0 = 22, R = 19;
    for (let y = 11; y <= 33; y++) for (let x = ox; x <= ox + 45; x++) {
      const u = (x - dx0) / R, v = (y - dy0) / (R * 0.5);
      const d = Math.hypot(u, v);
      if (d > 1) continue;
      if (d > 0.84) { g.set(x, y, "█", KEYS[13 + Math.min(5, Math.floor(clamp(0.6 - (u + v) * 0.35) * 6))]); continue; }
      if (d > 0.79) { g.set(x, y, "█", "e"); continue; }
      const a = Math.atan2(v, u);
      // drum with perforations that turn
      const holes = (Math.floor(((a - ang) / TAU) * 24 + 100) + Math.floor(d * 9)) % 2 === 0 && d > 0.5;
      let ch = holes ? "▒" : "░", co = holes ? "e" : "j";
      // water, sloshing with the drum
      const wl = 1 - water * 2 + Math.sin(u * 4 + t * 3) * 0.05 + w * 0.01 * u;
      if (water > 0 && v > wl) {
        const foam = Math.abs(v - wl) < 0.08;
        ch = foam ? "▓" : "▒"; co = foam ? "m" : (noise2(x * 0.3, y * 0.6 + t * 2, 3) > 0.55 ? "l" : "k");
      }
      g.set(x, y, ch, co);
    }
    // clothes
    const n = 7;
    for (let i = 0; i < n; i++) {
      let px, py;
      if (spin) {
        const a = ang + (i / n) * TAU;
        const rr = 0.62;
        px = Math.cos(a) * rr; py = Math.sin(a) * rr;
      } else {
        const dir = w >= 0 ? 1 : -1;
        const u = (((ang / TAU) * 0.9 + i / n) % 1 + 1) % 1;
        if (u < 0.6) {
          const a = (u / 0.6) * 2.0;
          px = Math.sin(a) * 0.58 * dir; py = Math.cos(a) * 0.58;
        } else {
          const f = (u - 0.6) / 0.4;
          const sx = Math.sin(2.0) * 0.58 * dir, sy = Math.cos(2.0) * 0.58;
          px = sx * (1 - f) + 0.05 * dir * f; py = sy + (0.6 - sy) * f * f;
        }
      }
      const bx = dx0 + px * R, by = dy0 + py * R * 0.5;
      const col = CLOTHES[i % CLOTHES.length];
      const sw = spin && w > 8 ? 3.6 : 2.6, sh = spin && w > 8 ? 1.1 : 1.5;
      for (let y = Math.floor(by - sh); y <= Math.ceil(by + sh); y++) for (let x = Math.floor(bx - sw); x <= Math.ceil(bx + sw); x++) {
        const q = Math.hypot((x - bx) / sw, (y - by) / sh);
        if (q <= 1 && Math.hypot((x - dx0) / R, (y - dy0) / (R * 0.5)) < 0.78) g.set(x, y, q < 0.6 ? "█" : "▓", col);
      }
    }
    // bubbles while washing
    if (water > 0.2) for (let b = 0; b < 8; b++) {
      const k = ((t * 0.7 + b * 0.37) % 1);
      const x = Math.round(dx0 - 9 + ((b * 5) % 18) + Math.sin(t * 2 + b) * 1.5);
      const y = Math.round(dy0 + 6 - k * 6);
      g.set(x, y, k > 0.5 ? "°" : "o", "m");
    }
    // glass glint and handle
    g.set(Math.round(dx0 - 8), dy0 - 5, "▀", "i"); g.set(Math.round(dx0 - 9), dy0 - 4, "▀", "i");
    for (let y = 19; y <= 25; y++) g.set(ox + 42, y, "█", "g");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"windmill":()=>{
/* windmill: an old windmill on a green hill, sails turning over a tulip field at sunset. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const SKY = gradient(["#1d2b5a", "#3d4f8c", "#8a6fa8", "#e88a6a", "#ffc27a"], 10); // 0-9
const HILL = gradient(["#0f2a17", "#1f4d24", "#3a7a2e", "#6aa83a", "#a8cf55"], 10); // a-j
const FAR = gradient(["#3a4a78", "#5a6a98"], 3);                                   // k-m
const MILL = gradient(["#3a2418", "#6b4630", "#9c6c4a", "#c99a70"], 6);           // n-s
const SAIL = gradient(["#b8a890", "#e8dcc4", "#fff6e6"], 4);                       // t-w
const pal = palette([...SKY, ...HILL, ...FAR, ...MILL, ...SAIL, "#e8344a", "#ffd23a", "#ff7ab6", "#fff3c4", "#2a1a12"]);
// x red, y yellow, z pink, A sun, B dark

const meta = {
  slug: "windmill",
  name: "Windmill on a Hill",
  category: "things",
  note: "An old windmill on a green hill, its lattice sails turning above a striped tulip field at sunset.",
  tags: ["windmill", "countryside", "sunset", "wallpaper", "hero"],
  cols: 92, rows: 36, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const mx = 46, hubY = 10, baseY = 25;
  const hill = (x) => 25 - 4.5 * Math.exp(-(((x - mx) / 26) ** 2)) + Math.sin(x * 0.05) * 0.8 + 3;
  const far = (x) => 21 + Math.sin(x * 0.09 + 1) * 1.6 + Math.sin(x * 0.23) * 0.7;
  const L = 21, W = 4.2;
  return (t) => {
    const rot = t * 0.7;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let ch, co;
      const hy = hill(x);
      if (y < far(x)) {
        const sd = Math.hypot((x - 74) / 2, y - 15);
        if (sd < 3.2) { ch = "█"; co = "A"; }
        else {
          const cl = fbm(x * 0.04 - t * 0.05, y * 0.18, 4);
          const v = clamp(y / 20 + Math.exp(-sd / 10) * 0.35 + (cl - 0.5) * 0.5);
          ch = cl > 0.62 ? "▓" : v > 0.5 ? "▒" : "░"; co = KEYS[Math.min(9, Math.floor(v * 10))];
        }
      } else if (y < hy) {
        ch = "▓"; co = KEYS[20 + (y - far(x) > 1.5 ? 2 : 1)];
      } else {
        const depth = (y - hy) / (rows - hy + 1);
        const field = y > 29;
        if (field) {
          const stripe = Math.floor((x + (y - 29) * 2.2) / 7) % 4;
          const sway = noise2(x * 0.3 + t * 0.8, y, 3);
          ch = sway > 0.5 ? "▓" : "█";
          co = stripe === 0 ? "x" : stripe === 1 ? "y" : stripe === 2 ? "z" : KEYS[10 + 4 + Math.floor(sway * 3)];
        } else {
          const w = noise2(x * 0.15 - t * 1.2, y * 0.6, 7);
          const v = clamp(0.75 - depth * 0.6 + (w - 0.5) * 0.5 - Math.abs(x - mx) * 0.004);
          ch = w > 0.6 ? "▓" : "▒"; co = KEYS[10 + Math.min(9, Math.floor(v * 10))];
        }
      }
      g.set(x, y, ch, co);
    }
    // tower: a tapered body with a door and a window
    for (let y = hubY + 1; y <= baseY + 2; y++) {
      const s = (y - hubY - 1) / (baseY + 1 - hubY);
      const half = 3.5 + s * 4;
      for (let x = Math.floor(mx - half); x <= Math.ceil(mx + half); x++) {
        const u = (x - mx) / half;
        if (Math.abs(u) > 1) continue;
        const l = clamp(0.65 - u * 0.4 + (Math.abs(u) > 0.9 ? -0.3 : 0));
        g.set(x, y, (y % 3 === 0) ? "▓" : "█", KEYS[23 + Math.min(5, Math.floor(l * 6))]);
      }
    }
    for (let y = baseY - 1; y <= baseY + 2; y++) for (let x = mx - 1; x <= mx + 1; x++) g.set(x, y, "█", "B");
    g.set(mx, 17, "█", "A"); g.set(mx + 1, 17, "█", "A");
    // cap
    for (let y = hubY - 2; y <= hubY + 1; y++) {
      const half = 2 + (y - hubY + 2) * 1.4;
      for (let x = Math.floor(mx - half); x <= Math.ceil(mx + half); x++) g.set(x, y, y === hubY - 2 ? "▄" : "█", KEYS[23 + (x < mx ? 4 : 2)]);
    }
    // sails: four lattice blades on stocks
    const R = L + 1;
    for (let y = Math.max(0, hubY - 12); y <= Math.min(rows - 1, hubY + 12); y++) for (let x = mx - R - 1; x <= mx + R + 1; x++) {
      const dx = x - mx, dy = (y - hubY) * 2;
      const r = Math.hypot(dx, dy);
      if (r > R || r < 1) continue;
      for (let k = 0; k < 4; k++) {
        const a = rot + (k * TAU) / 4;
        const ca = Math.cos(a), sa = Math.sin(a);
        const along = dx * ca + dy * sa, across = -dx * sa + dy * ca;
        if (along < 0 || along > L) continue;
        if (Math.abs(across) < 0.75) { g.set(x, y, "█", "o"); break; }
        if (along > 3 && across > 0.75 && across < W) {
          const lat = (along % 2.6) < 0.8 || across > W - 0.9;
          g.set(x, y, lat ? "█" : "▓", lat ? "p" : KEYS[29 + Math.min(3, Math.floor(clamp(0.5 + ca * 0.4) * 4))]);
          break;
        }
      }
    }
    g.set(mx, hubY, "●", "A");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
