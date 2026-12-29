// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"autumn-harvest":()=>{
/* autumn-harvest: pumpkins and a hay bale before a swaying wheat field at sunset, leaves tumbling down. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#3a1a4a", "#7a2a4a", "#c84a3a", "#f08a3a", "#ffc860", "#fff0b0"], 12); // 0..11
const WHEAT = gradient(["#6a4a12", "#a8781e", "#d8a832", "#f4d060", "#fff0a0"], 6);        // 12..17
const LEAF = ["#c8281e", "#e8601a", "#f0a01e", "#8a3a14", "#ffd040"];                       // 18..22
const PUMP = gradient(["#5a1e04", "#a03a08", "#e0600e", "#ff8a24", "#ffb860"], 6);         // 23..28
const SOIL = gradient(["#1e1008", "#3a2010", "#5a3418", "#7a4a22"], 4);                      // 29..32
const NAMED = ["#2a1a10", "#4a2a14", "#3a5a1a", "#5a7a24", "#c8a050", "#e8c870", "#8a6a2a", "#2a0e1a"];
// 33 trunk dark, 34 trunk, 35 stem dark, 36 stem, 37 hay, 38 hay lit, 39 hay dark, 40 far trees
const pal = palette([...SKY, ...WHEAT, ...LEAF, ...PUMP, ...SOIL, ...NAMED]);

const meta = {
  slug: "autumn-harvest",
  name: "Autumn Harvest",
  category: "occasions",
  note: "Pumpkins and a hay bale sit before a wheat field swaying in the sunset while autumn leaves tumble down.",
  tags: ["autumn", "fall", "harvest", "pumpkin", "thanksgiving", "wallpaper"],
  cols: 96, rows: 34, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const TUMBLE = "◆►▼◄▲";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(31);
  const HZ = 14, FIELD = 24;
  const leaves = Array.from({ length: 46 }, () => [r() * cols, r(), 0.05 + r() * 0.06, r() * 6.28, Math.floor(r() * 5)]);
  const pumpkins = [[30, 30, 6, 3], [44, 31, 9, 4], [58, 30, 5, 2.6], [14, 31, 4, 2.2]];
  return (t) => {
    g.clear();
    // sunset sky
    for (let y = 0; y < HZ + 2; y++) for (let x = 0; x < cols; x++) {
      const sun = Math.exp(-Math.hypot((x - 60) * 0.5, y - 12) / 4);
      const n = fbm(x * 0.04 + t * 0.03, y * 0.25, 3);
      const v = clamp(y / (HZ + 2) * 0.8 + (n - 0.5) * 0.25 + sun * 0.5);
      g.set(x, y, n > 0.6 ? "▓" : "█", KEYS[Math.min(11, Math.floor(v * 12))]);
    }
    for (let y = 8; y < HZ + 1; y++) for (let x = 52; x < 69; x++) if (Math.hypot((x - 60) * 0.5, y - 12) < 3.4) g.set(x, y, "█", KEYS[11]);
    // far tree line in autumn colours
    for (let x = 0; x < cols; x++) {
      const top = Math.round(HZ - 1 - 2.5 * fbm(x * 0.15, 1, 3));
      for (let y = top; y < HZ + 2; y++) {
        const n = fbm(x * 0.3, y * 0.6, 2);
        g.set(x, y, y === top ? "▄" : "█", n > 0.6 ? KEYS[18] : n > 0.45 ? KEYS[40] : KEYS[21]);
      }
    }
    // wheat field, swaying in waves
    for (let y = HZ + 1; y < FIELD + 2; y++) for (let x = 0; x < cols; x++) {
      const sway = Math.sin(x * 0.18 - t * 2 + y * 0.3) + 0.5 * Math.sin(x * 0.07 + t);
      const depth = (y - HZ) / (FIELD - HZ);
      const v = clamp(0.3 + depth * 0.25 + sway * 0.22 + (fbm(x * 0.2, y * 0.5, 2) - 0.5) * 0.25);
      const head = (x * 3 + y * 7) % 11 === 0;
      let ch = head ? (sway > 0.5 ? "╱" : sway < -0.5 ? "╲" : "│") : sway > 0.6 ? "▓" : "█";
      if (y === HZ + 1) ch = sway > 0 ? "▲" : "▄";
      g.set(x, y, ch, KEYS[12 + Math.min(5, Math.max(0, Math.floor(v * 6) + (head ? 2 : -1)))]);
    }
    // soil
    for (let y = FIELD + 2; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.2, y * 0.5, 2);
      g.set(x, y, SH[2 + Math.min(2, Math.floor(n * 3))], KEYS[29 + Math.min(3, Math.floor(n * 4))]);
    }
    // big tree on the right, shedding leaves
    for (let y = 10; y < rows; y++) for (let x = 84; x < 89; x++) g.set(x, y, x === 84 ? "▓" : "█", KEYS[x > 86 ? 33 : 34]);
    for (let y = 0; y < 16; y++) for (let x = 70; x < cols; x++) {
      const d = Math.hypot((x - 86) * 0.5, (y - 5) * 1.0);
      const n = fbm(x * 0.2 + t * 0.1, y * 0.35, 3);
      if (d + (n - 0.5) * 6 < 7.5) g.set(x, y, n > 0.55 ? "▓" : "█", KEYS[n > 0.62 ? 22 : n > 0.5 ? 20 : n > 0.4 ? 18 : 21]);
    }
    // hay bale
    for (let y = 25; y < 32; y++) for (let x = 66; x < 82; x++) {
      const end = x < 69;
      const tex = (x + y * 3) % 4 === 0;
      g.set(x, y, end ? (Math.hypot((x - 67) * 0.5, y - 28.5) < 1.2 ? "●" : "▓") : tex ? "≡" : "█", KEYS[end ? 39 : tex ? 38 : 37]);
    }
    // pumpkins, ribbed and lit from the sunset side
    for (const [cx, cy, rx, ry] of pumpkins) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, w = (y - cy) / ry;
        const d = Math.hypot(u, w);
        if (d >= 1) continue;
        const rib = Math.abs(Math.cos(Math.asin(clamp(u, -0.999, 0.999)) * (rx > 6 ? 3.5 : 2.5)));
        const v = clamp(Math.sqrt(1 - d * d) * 0.7 + rib * 0.3 + u * 0.15 - w * 0.1);
        g.set(x, y, rib < 0.22 ? "▓" : "█", KEYS[23 + Math.min(5, Math.floor(v * 6))]);
      }
      g.set(cx, Math.floor(cy - ry) - 1, "█", KEYS[36]); g.set(cx + 1, Math.floor(cy - ry) - 1, "▄", KEYS[35]);
    }
    // tumbling leaves
    for (const [x0, ph, sp, sw, c] of leaves) {
      const p = (t * sp + ph) % 1;
      const y = p * (rows + 2) - 1;
      const x = (x0 - p * 18 + Math.sin(t * 1.4 + sw) * 2.5 + cols * 2) % cols;
      g.set(x, y, TUMBLE[Math.floor(t * 4 + sw * 3) % 5], KEYS[18 + c]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"birthday-cake":()=>{
/* birthday-cake: a two-tier cake whose candles flicker, are blown out in a puff of smoke, then relit. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const ROOM = gradient(["#2a1030", "#401a44", "#5a2650", "#7a3456", "#a04a5e"], 8);       // 0..7
const WARM = gradient(["#7a3a2a", "#b0602a", "#e09040"], 3);                           // 8..10
const PINK = gradient(["#8a2a5a", "#c8467e", "#f07aa8", "#ffb0cc"], 4);                 // 11..14
const CREAM = gradient(["#c8a880", "#ecd8b8", "#fff4e4", "#ffffff"], 4);                // 15..18
const NAMED = ["#5a2a14", "#8a4a22", "#b06a32", "#ff8a1a", "#ffd23a", "#fff6c8", "#9a9aa8", "#5a5a6a",
  "#ff3a5a", "#3ab0ff", "#6ae05a", "#ffd23a", "#c86aff", "#2a1418", "#e0206a"];
// 19 wood dark, 20 wood, 21 wood lit, 22 flame, 23 flame yellow, 24 flame white, 25 smoke, 26 smoke dim,
// 27-31 bright colours (sprinkles, candles, flags), 32 wick, 33 icing text
const pal = palette([...ROOM, ...WARM, ...PINK, ...CREAM, ...NAMED]);

const meta = {
  slug: "birthday-cake",
  name: "Birthday Cake",
  category: "occasions",
  note: "A two-tier birthday cake with dripping frosting and sprinkles; its candles flicker, blow out in a puff of smoke and relight.",
  tags: ["birthday", "cake", "candles", "party", "celebration", "cute"],
  cols: 80, rows: 36, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const LOOP = 10;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(21);
  const CX = 40;
  const candles = [29, 34, 40, 46, 51].map((x, i) => ({ x, c: 27 + i, ph: r() * 6 }));
  const tiers = [{ x0: 17, x1: 63, y0: 21, y1: 29 }, { x0: 25, x1: 55, y0: 14, y1: 20 }];
  tiers.forEach((tr) => { tr.drip = []; for (let x = tr.x0; x <= tr.x1; x++) tr.drip.push(r() < 0.4 ? 1 + Math.floor(r() * 3) : 0); });
  const sprinkles = Array.from({ length: 40 }, () => [r(), r(), 27 + Math.floor(r() * 5), r() < 0.5 ? "▪" : "•"]);
  return (t) => {
    g.clear();
    const lt = ((t % LOOP) + LOOP) % LOOP;
    // candle state: 1 lit, 0 out; lean while blowing
    const state = candles.map((c, i) => {
      if (lt < 5) return 1;
      if (lt < 5.6) return 1 - (lt - 5) / 0.6;
      if (lt < 7.8 + i * 0.35) return 0;
      return 1;
    });
    const blowing = lt >= 5 && lt < 5.6;
    const lightAmt = state.reduce((a, b) => a + b, 0) / candles.length;
    // warm room with soft bokeh, glow from the candles
    for (let y = 0; y < 31; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.07 + t * 0.03, y * 0.15, 3);
      const glow = Math.exp(-Math.hypot((x - CX) * 0.45, y - 9) / 6) * lightAmt;
      const v = clamp(0.2 + (n - 0.5) * 0.6 + y / 31 * 0.2);
      if (glow > 0.3) g.set(x, y, SH[1 + Math.min(3, Math.floor(glow * 3))], KEYS[8 + Math.min(2, Math.floor(glow * 2.5))]);
      else g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    // bunting
    for (let x = 0; x < cols; x++) {
      const y = Math.round(1 + 2 * Math.sin((x / cols) * Math.PI));
      g.set(x, y, "─", KEYS[18]);
      if (x % 6 === 2) {
        const k = KEYS[27 + (x / 6 | 0) % 5];
        g.text(x - 1, y + 1, "███", k); g.set(x, y + 2, "▀", k);
        if (Math.sin(t * 2 + x) > 0.6) g.set(x, y + 1, "▓", k);
      }
    }
    // table
    for (let y = 30; y < rows; y++) for (let x = 0; x < cols; x++) {
      const grain = fbm(x * 0.05, y * 1.3, 2);
      g.set(x, y, y === 30 ? "▄" : grain > 0.55 ? "▓" : "█", KEYS[19 + (y === 30 ? 2 : grain > 0.45 ? 1 : 0)]);
    }
    // plate
    for (let x = 13; x <= 67; x++) g.set(x, 30, "▀", KEYS[x < 20 || x > 60 ? 16 : 17]);
    // tiers
    for (const tr of tiers) {
      for (let y = tr.y0; y <= tr.y1; y++) for (let x = tr.x0; x <= tr.x1; x++) {
        const u = (x - tr.x0) / (tr.x1 - tr.x0);
        const lit = clamp(0.9 - u * 0.6);
        const row = y - tr.y0;
        const d = tr.drip[x - tr.x0];
        if (row === 0) g.set(x, y, "▄", KEYS[17 + (u < 0.5 ? 1 : 0)]);
        else if (row <= 1 + d) g.set(x, y, "█", KEYS[16 + Math.floor(lit * 2)]);
        else if ((tr.y1 - y) % 3 === 0) g.set(x, y, "█", KEYS[15 + Math.floor(lit * 2)]);   // filling layer
        else g.set(x, y, "█", KEYS[11 + Math.min(3, Math.floor(lit * 4))]);
      }
      for (const [a, b, k, ch] of sprinkles) {
        const sx = Math.round(tr.x0 + 1 + a * (tr.x1 - tr.x0 - 2)), sy = tr.y0 + (b < 0.5 ? 1 : 0);
        g.set(sx, sy, ch === "▪" ? "█" : "▓", KEYS[k]);
      }
    }
    // piped message on the bottom tier
    const msg = "HAPPY  BIRTHDAY";
    const mx0 = Math.round(CX - msg.length / 2);
    for (let i = -3; i < msg.length + 3; i++) g.set(mx0 + i, 25, "█", KEYS[17]);
    for (let i = 0; i < msg.length; i++) if (msg[i] !== " ") g.set(mx0 + i, 25, msg[i], KEYS[33]);
    g.set(mx0 - 2, 25, "♥", KEYS[27]); g.set(mx0 + msg.length + 1, 25, "♥", KEYS[27]);
    // candles, flames and smoke
    candles.forEach((c, i) => {
      for (let y = 10; y < 14; y++) g.set(c.x, y, (y + i) % 2 ? "█" : "▓", KEYS[(y + i) % 2 ? c.c : 18]);
      g.set(c.x, 9, "│", KEYS[32]);
      const s = state[i];
      if (s > 0.05) {
        const f = 0.7 + 0.3 * Math.sin(t * 13 + c.ph) * Math.sin(t * 7 + c.ph * 2);
        const lean = blowing ? 1 : 0;
        if (s > 0.5) g.set(c.x + lean, 7, f > 0.75 ? "▲" : "◆", KEYS[22]);
        g.set(c.x + lean, 8, "█", KEYS[s > 0.6 && f > 0.6 ? 24 : 23]);
        if (s > 0.8 && f > 0.85) g.set(c.x + lean, 6, "'", KEYS[23]);
      } else if (lt < 7.8 + i * 0.35) {
        const a = lt - 5.6;
        for (let k = 0; k < 4; k++) {
          const yy = 8 - Math.floor(a * 3) + k;
          if (yy > 8 || yy < 0) continue;
          g.set(c.x + Math.round(Math.sin(a * 3 + k + i) * 1.2), yy, k % 2 ? "~" : "░", KEYS[k < 2 ? 25 : 26]);
        }
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"christmas-tree":()=>{
/* christmas-tree: a decorated fir with twinkling lights, a shining star and presents in the snow. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract }=lib_kit;

const SKY = gradient(["#040a18", "#0c1a36", "#1a2f5a", "#2c4a80"], 8);            // 0..7
const TREE = gradient(["#04200f", "#0b3a1a", "#145a28", "#1f7a36", "#3a9a4a", "#6cc46a"], 8); // 8..15
const SNOW = gradient(["#5a7096", "#9db2d4", "#d8e4f4", "#ffffff"], 6);            // 16..21
const NAMED = ["#ff3b3b", "#ffd23a", "#3ba0ff", "#4ae06a", "#ff6fd0", // 22..26 lights on
  "#5a1a1a", "#5a4a14", "#163a5a", "#164a22", "#5a1a4a",                     // 27..31 lights off
  "#fff4b0", "#ffe066", "#e0a020", "#5a3418", "#8a5a2a",                     // 32..36 star white, star, gold, trunk dark, trunk
  "#c41e2e", "#1e5ac4", "#1e8a3a", "#ffcf4a", "#e6edf3"];                    // 37..41 boxes, ribbon, flake
const pal = palette([...SKY, ...TREE, ...SNOW, ...NAMED]);

const meta = {
  slug: "christmas-tree",
  name: "Christmas Tree",
  category: "occasions",
  note: "A decorated fir tree with twinkling coloured lights, gold garlands and a shining star, presents waiting in the snow.",
  tags: ["christmas", "holiday", "winter", "tree", "snow", "hero"],
  cols: 80, rows: 38, fps: 15,
  palette: pal,
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 40, GROUND = 31;
  const tiers = [[7, 12, 1, 7], [10, 17, 3, 12], [15, 23, 5, 17], [21, 30, 7, 23]];
  const halfW = (y) => {
    let w = -1;
    for (const [ty, by, w0, w1] of tiers) if (y >= ty && y <= by) w = Math.max(w, w0 + (y - ty) / (by - ty) * (w1 - w0));
    return w;
  };
  const r = rng(3);
  const lights = [], baubles = [];
  while (lights.length < 46) {
    const y = 8 + Math.floor(r() * 22), x = cx + Math.round((r() * 2 - 1) * 24);
    const w = halfW(y);
    if (w > 1 && Math.abs(x - cx) < w - 0.5) lights.push([x, y, Math.floor(r() * 5), r() * 6.28, 1 + r() * 2]);
  }
  while (baubles.length < 14) {
    const y = 10 + Math.floor(r() * 20), x = cx + Math.round((r() * 2 - 1) * 22);
    const w = halfW(y);
    if (w > 2 && Math.abs(x - cx) < w - 1.5) baubles.push([x, y, r() < 0.5 ? 37 : 34]);
  }
  const flakes = Array.from({ length: 70 }, () => [r() * cols, r() * rows, 0.6 + r() * 1.4, r() * 6.28]);
  const presents = [[19, 27, 9, 4, 37], [29, 28, 7, 3, 38], [50, 28, 8, 3, 39], [59, 26, 10, 5, 38]];
  return (t) => {
    g.clear();
    // sky with a halo around the star
    for (let y = 0; y < GROUND; y++) for (let x = 0; x < cols; x++) {
      const halo = Math.exp(-Math.hypot((x - cx) * 0.5, y - 4) / 5) * (0.8 + 0.2 * Math.sin(t * 3));
      const n = fbm(x * 0.05, y * 0.12 + t * 0.02, 3);
      const v = clamp(0.2 + y / GROUND * 0.35 + (n - 0.5) * 0.4 + halo * 0.6);
      g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    // snowy ground with drifts
    for (let y = GROUND; y < rows; y++) for (let x = 0; x < cols; x++) {
      const drift = fbm(x * 0.08, y * 0.3, 3);
      const v = clamp(0.35 + (y - GROUND) * 0.06 + (drift - 0.5) * 0.8);
      g.set(x, y, SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[16 + Math.min(5, Math.floor(v * 6))]);
    }
    for (let x = 0; x < cols; x++) if (fbm(x * 0.15, 3) > 0.5) g.set(x, GROUND - 1, "▄", KEYS[19]);
    // trunk
    for (let y = 30; y < 33; y++) for (let x = cx - 2; x <= cx + 2; x++) g.set(x, y, x === cx - 2 ? "▓" : "█", KEYS[x === cx + 2 ? 35 : 36]);
    // the tree, lit from the upper left
    for (let y = 7; y <= 30; y++) {
      const w = halfW(y);
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / Math.max(1, w);
        const n = fbm(x * 0.35, y * 0.7, 2);
        const v = clamp(0.55 - u * 0.3 + (n - 0.5) * 0.7 - (y % 6 === 0 ? 0.1 : 0));
        const edge = Math.abs(x - cx) > w - 1;
        g.set(x, y, edge ? "▒" : SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[8 + Math.min(7, Math.floor(v * 8))]);
      }
    }
    // snow on the tips of each tier
    for (const [, by, , w1] of tiers) for (let x = cx - w1; x <= cx + w1; x++) if ((x * 7) % 5 < 2) g.set(x, by, "▀", KEYS[20]);
    // gold bead garlands drooping across each tier
    for (const [ty, by] of tiers.slice(1)) {
      const yy0 = ty + (by - ty) * 0.45;
      for (let x = cx - 24; x <= cx + 24; x++) {
        const w = halfW(Math.round(yy0));
        const u = (x - cx) / w;
        if (Math.abs(u) > 0.95) continue;
        const y = Math.round(yy0 + 1.6 * (1 - u * u) - u * 1.2);
        if (Math.abs(x - cx) < halfW(y) - 0.5) g.set(x, y, (x + Math.floor(t * 4)) % 2 ? "•" : "·", KEYS[34]);
      }
    }
    for (const [x, y, k] of baubles) { g.set(x, y, "●", KEYS[k]); }
    // twinkling lights, colours chasing
    for (const [x, y, c, ph, sp] of lights) {
      const on = Math.sin(t * sp + ph) > -0.2;
      const cc = (c + Math.floor(t * 0.7)) % 5;
      g.set(x, y, on ? (Math.sin(t * sp + ph) > 0.7 ? "◆" : "•") : "·", KEYS[(on ? 22 : 27) + cc]);
    }
    // the star
    const L = 2 + Math.round(1.5 + 1.5 * Math.sin(t * 2.5));
    g.set(cx, 3, "▲", KEYS[33]); g.set(cx - 1, 4, "◀", KEYS[33]); g.set(cx, 4, "█", KEYS[32]); g.set(cx + 1, 4, "▶", KEYS[33]);
    g.set(cx - 1, 5, "╱", KEYS[33]); g.set(cx + 1, 5, "╲", KEYS[33]); g.set(cx, 5, "▼", KEYS[34]);
    for (let i = 2; i <= L + 2; i++) { g.set(cx - i, 4, i > L ? "·" : "─", KEYS[i > L ? 34 : 33]); g.set(cx + i, 4, i > L ? "·" : "─", KEYS[i > L ? 34 : 33]); }
    if (L > 2) { g.set(cx, 2, "│", KEYS[33]); g.set(cx - 2, 2, "╲", KEYS[34]); g.set(cx + 2, 2, "╱", KEYS[34]); g.set(cx - 2, 6, "╱", KEYS[34]); g.set(cx + 2, 6, "╲", KEYS[34]); }
    if (L > 3) g.set(cx, 1, "·", KEYS[32]);
    // presents
    for (const [x, y, w, h, k] of presents) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(x + i, y + j, i === 0 ? "▓" : "█", KEYS[k]);
      const mx = x + Math.floor(w / 2);
      for (let j = 0; j < h; j++) g.set(mx, y + j, "█", KEYS[40]);
      for (let i = 0; i < w; i++) g.set(x + i, y + 1, i === mx - x ? "┼" : "━", KEYS[40]);
      g.set(mx - 1, y - 1, "◆", KEYS[40]); g.set(mx + 1, y - 1, "◆", KEYS[40]); g.set(mx, y - 1, "●", KEYS[34]);
    }
    // falling snow
    for (const [x0, y0, sp, ph] of flakes) {
      const y = (y0 + t * sp * 2) % rows;
      const x = (x0 + Math.sin(t * 0.8 + ph) * 1.5 + cols) % cols;
      g.set(x, y, sp > 1.4 ? "*" : sp > 1 ? "•" : "·", KEYS[sp > 1 ? 41 : 18]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"contributors-wall":()=>{
/* contributors-wall: little pixel avatars fill a wall one by one, each a different face, with a thank-you. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "contributors-wall",
  name: "Contributors Wall",
  category: "occasions",
  note: "Tiny pixel avatars pop onto a wall one by one, every face different, until the contributor count lands and a thank-you appears.",
  tags: ["contributors", "open-source", "thank-you", "readme", "community", "avatars", "github", "team"],
  cols: 90, rows: 28, fps: 20,
  loop: 12,
  palette: palette([
    "#0d1117", "#e6edf3", "#8b949e", "#30363d",
    "#f2c9a0", "#d9a27a", "#a8704a", "#6e4630",          // skin 4-7
    "#2b1d14", "#7a4a2a", "#e0b04a", "#b24a2a", "#9aa0a6", // hair 8-c
    "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#ff7b72", "#f778ba", "#ffd75e", // backgrounds d-j
  ]),
};

const LOOP = 12, COLS = 9, ROWS = 3, AW = 8, AH = 6;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows), W = meta.cols;
  const r = rng(42);
  // one avatar per slot: background, skin, hair style and colour, glasses
  const people = Array.from({ length: COLS * ROWS }, () => ({
    bg: "dfghij"[Math.floor(r() * 7)] || "d", skin: "4567"[Math.floor(r() * 4)], hair: "89abc"[Math.floor(r() * 5)],
    style: Math.floor(r() * 4), glasses: r() < 0.3, smile: r() < 0.7,
  }));
  const order = people.map((_, i) => i).sort((a, b) => ((a * 7919) % 31) - ((b * 7919) % 31));
  const X0 = Math.round((W - COLS * (AW + 1) + 1) / 2), Y0 = 2;

  const avatar = (x, y, p, s) => {
    // s: 0..1 pop-in scale (shown as growing from the centre)
    const sh = Math.max(1, Math.round(AH * s)), sw = Math.max(1, Math.round(AW * s));
    const ox = x + Math.floor((AW - sw) / 2), oy = y + Math.floor((AH - sh) / 2);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) g.set(ox + i, oy + j, "█", p.bg);
    if (s < 0.95) return;
    // face, rows 1..5 of the 6, cols 2..5 of 8
    for (let j = 2; j < 6; j++) for (let i = 2; i < 6; i++) g.set(x + i, y + j, "█", p.skin);
    // hair
    const hair = [[1, 2, 6], [2, 1, 2], [2, 6, 7]];
    if (p.style === 0) hair.push([2, 2, 6]);
    if (p.style === 1) hair.push([3, 1, 2], [3, 6, 7], [4, 1, 2], [4, 6, 7]);
    if (p.style === 2) hair.push([0, 3, 5]);
    for (const [row, a, b] of hair) for (let i = a; i < b; i++) g.set(x + i, y + row, row === 1 || row === 0 ? "▄" : "█", p.hair);
    if (p.style === 3) for (let i = 2; i < 6; i++) g.set(x + i, y + 1, "▀", p.hair);
    // eyes, glasses, mouth
    g.set(x + 3, y + 3, p.glasses ? "o" : "▪", "0"); g.set(x + 4, y + 3, p.glasses ? "o" : "▪", "0");
    if (p.glasses) g.set(x + 2, y + 3, "-", "0"), g.set(x + 5, y + 3, "-", "0");
    g.set(x + 3, y + 5, p.smile ? "▀" : "▄", "7"); g.set(x + 4, y + 5, p.smile ? "▀" : "▄", "7");
  };

  return (t) => {
    g.clear();
    // opens on the full wall, then clears and fills again
    const ph = (((t + 7) % LOOP) + LOOP) % LOOP;
    const per = 0.22, start = 0.5;
    order.forEach((idx, k) => {
      const a = ph - (start + k * per);
      if (a <= 0) return;
      const s = Math.min(1, a / 0.25);
      const col = idx % COLS, row = Math.floor(idx / COLS);
      avatar(X0 + col * (AW + 1), Y0 + row * (AH + 1), people[idx], s);
    });
    const shown = order.filter((_, k) => ph > start + k * per).length;
    const line = `${shown} contributors`;
    g.text(Math.round((W - line.length) / 2), Y0 + ROWS * (AH + 1) + 1, line, "1");
    if (shown === order.length) {
      const msg = "thank you for building this with us";
      g.text(Math.round((W - msg.length) / 2), Y0 + ROWS * (AH + 1) + 3, msg, "j");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"diwali-diyas":()=>{
/* diwali-diyas: a row of clay oil lamps flickering on a ledge above a turning rangoli, under a marigold garland. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract, TAU }=lib_kit;

const SKY = gradient(["#0a0518", "#1e0b33", "#3f1238", "#6e1f30", "#b4472a", "#f29a3c"], 12);   // 0..11
const FLOOR = gradient(["#1a0806", "#3a120a", "#5e1f10", "#8a3416", "#c25a24"], 6);              // 12..17
const NAMED = {
  bowlD: "#5a1e0a", bowl: "#a8441a", bowlL: "#e07a34", bowlH: "#ffb066",
  flD: "#e0461a", fl: "#ff8c1a", flY: "#ffd23a", flW: "#fff6c8",
  mari: "#ff8a00", mariY: "#ffc61a", leaf: "#2f9a3a", leafD: "#1c5e24",
  magenta: "#e0218a", pink: "#ff6fb5", red: "#e0302a", orange: "#ff8c1a", yellow: "#ffd23a",
  green: "#2fc24a", blue: "#2a7fff", teal: "#1fc2b4", white: "#fff4e0", purple: "#9a3ad8",
  blueD: "#163a7a", magD: "#6a1044", stone: "#4a2a20", stoneL: "#7a4a34",
};
const NK = Object.keys(NAMED);
const pal = palette([...SKY, ...FLOOR, ...Object.values(NAMED)]);
const K = {}; NK.forEach((n, i) => (K[n] = KEYS[18 + i]));

const meta = {
  slug: "diwali-diyas",
  name: "Diwali Diyas",
  category: "occasions",
  note: "A row of clay oil lamps flickering on a ledge above a slowly turning rangoli, under a marigold garland.",
  tags: ["diwali", "festival", "lamps", "rangoli", "hero", "wallpaper"],
  cols: 96, rows: 38, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const RCOL = ["magenta", "orange", "yellow", "green", "blue", "pink", "teal", "red"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LEDGE = 17;
  const ledgeDiyas = [6, 18, 30, 42, 54, 66, 78, 90].map((x, i) => ({ x, by: LEDGE - 1, s: i * 1.7 + 0.3 }));
  const floorDiyas = [{ x: 7, by: 28, s: 9.1 }, { x: 89, by: 28, s: 4.4 }, { x: 15, by: 35, s: 2.2 }, { x: 81, by: 35, s: 6.6 }];
  const diyas = [...ledgeDiyas, ...floorDiyas];
  const cx = 48, cy = 27.5, R = 27;
  const flick = (t, s) => 0.75 + 0.25 * Math.sin(t * 11 + s * 3) * Math.sin(t * 6.7 + s);

  function drawDiya(d, t) {
    const { x, by, s } = d;
    const f = flick(t, s);
    const tip = Math.sin(t * 9 + s * 2);
    // flame
    g.set(x + (tip > 0.6 ? 1 : tip < -0.6 ? -1 : 0), by - 4, f > 0.8 ? "'" : "`", K.flY);
    g.set(x, by - 3, f > 0.7 ? "▲" : "◆", f > 0.85 ? K.flW : K.flY);
    g.set(x - 1, by - 2, "▄", K.fl); g.set(x, by - 2, "█", f > 0.8 ? K.flW : K.flY); g.set(x + 1, by - 2, "▄", K.fl);
    // bowl with a spout to the right
    for (let i = -4; i <= 4; i++) g.set(x + i, by - 1, i === -4 || i === 4 ? "▄" : "▓", Math.abs(i) < 2 ? K.bowlH : K.bowlL);
    g.set(x + 5, by - 1, "▄", K.bowl);
    for (let i = -3; i <= 3; i++) g.set(x + i, by, i % 2 ? "▓" : "█", i % 2 ? K.bowlD : K.bowl);
    g.set(x - 4, by, "▀", K.bowl); g.set(x + 4, by, "▀", K.bowl);
  }

  return (t) => {
    g.clear();
    const flames = diyas.map((d) => [d.x, d.by - 3, flick(t, d.s)]);
    // night sky warmed by lamp glow
    for (let y = 0; y < LEDGE; y++) for (let x = 0; x < cols; x++) {
      let glow = 0;
      for (const [fx, fy, f] of flames) {
        const dx = (x - fx) * 0.5, dy = y - fy;
        const d2 = dx * dx + dy * dy;
        if (d2 < 100) glow += Math.exp(-Math.sqrt(d2) / 3.2) * f;
      }
      const n = fbm(x * 0.05 + t * 0.03, y * 0.12, 3);
      const v = clamp(0.12 + (y / LEDGE) * 0.2 + (n - 0.5) * 0.3 + glow * 0.75);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(11, Math.floor(v * 12))]);
    }
    // stone ledge
    for (let x = 0; x < cols; x++) {
      g.set(x, LEDGE, "▀", K.stoneL);
      g.set(x, LEDGE + 1, x % 8 === 0 ? "│" : "▓", K.stone);
    }
    // floor with rangoli
    const rot = t * 0.18, rot2 = -t * 0.12, rot3 = t * 0.06;
    for (let y = LEDGE + 2; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x - cx, dy = (y - cy) * 2.75;
      const r = Math.hypot(dx, dy) / R, th = Math.atan2(dy, dx);
      if (r > 1.02) {
        let glow = 0;
        for (const [fx, fy, f] of flames) {
          const ex = (x - fx) * 0.5, ey = y - fy;
          const d2 = ex * ex + ey * ey;
          if (d2 < 64) glow += Math.exp(-Math.sqrt(d2) / 2.6) * f;
        }
        const n = fbm(x * 0.2, y * 0.4, 2);
        const v = clamp(0.25 + (n - 0.5) * 0.5 + glow * 0.6);
        g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[12 + Math.min(5, Math.floor(v * 6))]);
        continue;
      }
      let ch = "▓", co = K.yellow;
      if (r < 0.1) { ch = "●"; co = K.flW; }
      else if (r < 0.3) {
        const petal = r < 0.3 * (0.45 + 0.55 * Math.abs(Math.cos(4 * th + rot)));
        ch = petal ? "▓" : "▒"; co = petal ? K.magenta : K.orange;
      } else if (r < 0.35) {
        ch = Math.floor((th + rot2) * 7) % 2 ? "•" : "●"; co = K.white;
      } else if (r < 0.63) {
        const rho = (r - 0.35) / 0.28;
        const a = (th / TAU) * 12 + rot2 * 2;
        const idx = ((Math.floor(a) % 12) + 12) % 12;
        const w = Math.abs(fract(a) - 0.5) * 2;           // 0 at petal middle
        const petal = w < (1 - rho) * 0.95 + 0.05;
        ch = petal ? (w < 0.3 ? "█" : "▓") : "▒";
        co = petal ? K[RCOL[idx % RCOL.length]] : K.blueD;
      } else if (r < 0.7) {
        ch = "◆"; co = Math.floor((th / TAU) * 40 + t * 2) % 2 ? K.yellow : K.white;
      } else {
        const a = (th / TAU) * 16 + rot3 * 3;
        const bump = 1 - Math.abs(fract(a) - 0.5) * 2;
        const edge = 0.7 + 0.3 * (0.35 + 0.65 * bump);
        if (r > edge) {
          ch = "░"; co = KEYS[13];
        } else {
          const band = (r - 0.7) / (edge - 0.7);
          ch = band > 0.8 ? "▒" : "▓";
          co = band > 0.8 ? K.white : Math.floor(a) % 2 ? K.pink : K.purple;
        }
      }
      g.set(x, y, ch, co);
    }
    // marigold garland in scallops across the top
    for (let x = 0; x < cols; x++) {
      const u = fract(x / 16);
      const yy = Math.round(0.4 + 3.2 * (1 - ((u - 0.5) * 2) ** 2));
      const fl = Math.sin(x * 1.7 + t * 2) > 0;
      g.set(x, yy, "●", fl ? K.mari : K.mariY);
      g.set(x, yy - 1, "▄", (x % 3) ? K.mari : K.mariY);
      if (x % 16 === 0) {
        g.set(x, 1, "●", K.mariY); g.set(x, 2, "│", K.leafD); g.set(x, 3, "◆", K.leaf); g.set(x, 4, "▼", K.leaf);
      }
    }
    for (const d of diyas) drawDiya(d, t);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"easter-eggs":()=>{
/* easter-eggs: five painted eggs wobbling in spring grass under a soft blue sky. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#4aa8e0", "#7ec4ee", "#b0dcf6", "#dcf0fc"], 6);          // 0..5
const CLOUD = ["#e8f4fc", "#ffffff", "#c8dcec"];                                // 6..8
const HILL = gradient(["#4a9a4a", "#6ab85a", "#8ad06a"], 3);                    // 9..11
const GRASS = gradient(["#1a4a1a", "#2a6a24", "#3a8a2e", "#58aa3a", "#7cc84a", "#a8e070"], 6); // 12..17
const FLOW = ["#ffe24a", "#ff8ac8", "#ffffff"];                                 // 18..20
const EGG = [];
for (const h of ["#ff3a7a", "#ffc400", "#2a9cff", "#7a4aff", "#22c25a", "#ff7a1a"]) EGG.push(...gradient(["#2a1a2a", h, "#ffffff"], 5).slice(1, 4)); // 21..38
const pal = palette([...SKY, ...CLOUD, ...HILL, ...GRASS, ...FLOW, ...EGG]);

const meta = {
  slug: "easter-eggs",
  name: "Easter Eggs",
  category: "occasions",
  note: "Five painted eggs with dots, zigzags and stripes wobble in turn in spring grass beneath drifting clouds.",
  tags: ["easter", "spring", "eggs", "pastel", "holiday", "cute"],
  cols: 80, rows: 30, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const ek = (hue, lv) => KEYS[21 + hue * 3 + Math.max(0, Math.min(2, lv))];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(4);
  const HZ = 15;
  const eggs = [[11, 0, 2, 4], [26, 2, 5, 1], [40, 3, 0, 2], [54, 4, 1, 3], [68, 5, 3, 0]].map(([x, a, b, c], i) => ({ x, by: 25 + (i % 2), cols3: [a, b, c], ph: i * 1.25, A: 6, B: 10.5 }));
  const flowers = Array.from({ length: 26 }, () => [Math.floor(r() * cols), 19 + Math.floor(r() * 11), Math.floor(r() * 3), r() * 6]);
  return (t) => {
    g.clear();
    // sky and clouds
    for (let y = 0; y < HZ + 3; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / (HZ + 3));
      const c = fbm(x * 0.06 - t * 0.15, y * 0.22, 4);
      if (c > 0.56) g.set(x, y, c > 0.64 ? "█" : "▓", KEYS[c > 0.62 ? 7 : c > 0.59 ? 6 : 8]);
      else g.set(x, y, v > 0.5 ? "█" : "▓", KEYS[Math.min(5, Math.floor(v * 6))]);
    }
    // rolling hills
    for (let x = 0; x < cols; x++) {
      const h = Math.round(HZ + 1.8 * Math.sin(x * 0.09 + 1) + 1.2 * Math.sin(x * 0.21));
      for (let y = h; y < 20; y++) g.set(x, y, y === h ? "▄" : "█", KEYS[9 + Math.min(2, Math.floor((y - h) / 2))]);
    }
    // grass, with blades swaying
    for (let y = 19; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.15, y * 0.4, 2);
      const sway = Math.sin(t * 2 + x * 0.3 - y * 0.2);
      const v = clamp(0.35 + (y - 19) * 0.04 + (n - 0.5) * 0.7);
      const blade = (x * 7 + y * 3) % 5 === 0;
      g.set(x, y, blade ? (sway > 0.35 ? "╱" : sway < -0.35 ? "╲" : "│") : SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[12 + Math.min(5, Math.floor(v * 6) + (blade ? 1 : 0))]);
    }
    for (const [x, y, c, ph] of flowers) g.set(x, y, Math.sin(t + ph) > 0.8 ? "*" : "●", KEYS[18 + c]);
    // eggs
    for (const e of eggs) {
      const env = Math.max(0, Math.sin(t * 0.9 + e.ph)) ** 4;
      const th = env * 0.32 * Math.sin(t * 9 + e.ph);
      const cs = Math.cos(th), sn = Math.sin(th);
      // shadow
      for (let x = e.x - 8; x <= e.x + 8; x++) g.set(x, e.by + 1, "▀", KEYS[12]);
      for (let y = e.by - 12; y <= e.by; y++) for (let x = e.x - 9; x <= e.x + 9; x++) {
        const px = x - e.x, py = (y - e.by + 0.5) * 2;
        const qx = px * cs + py * sn, qy = -px * sn + py * cs;
        const u = qx / e.A, w = (qy + e.B) / e.B;
        if (w < -1 || w > 1) continue;
        const half = Math.sqrt(1 - w * w) * (1 + 0.16 * w);
        if (Math.abs(u) > half) continue;
        const uu = u / Math.max(0.01, half);
        const lit = clamp(0.42 - uu * 0.4 - w * 0.12 + Math.sqrt(Math.max(0, 1 - uu * uu)) * 0.3);
        let lv = Math.floor(lit * 2.99), hue = e.cols3[0], ch = "█";
        // painted bands, measured along the egg's own axis
        if (w < -0.55) { if ((Math.round(qx) + Math.round(qy)) % 4 === 0) { hue = e.cols3[1]; ch = "●"; lv = 2; } }
        else if (w < -0.2) { const z = Math.abs(((qx + 40) % 4) - 2) - 1; if (Math.abs((w + 0.37) * 10 - z) < 0.8) { hue = e.cols3[2]; } }
        else if (w < 0.12) { hue = e.cols3[1]; }
        else if (w < 0.45) { const z = Math.abs(((qx + 40) % 4) - 2) - 1; if (Math.abs((w - 0.28) * 10 + z) < 0.8) { hue = e.cols3[2]; } }
        else if ((Math.round(qx / 2) + Math.round(qy / 2)) % 2 === 0) hue = e.cols3[2];
        g.set(x, y, Math.abs(uu) > 0.92 ? "▓" : ch, ek(hue, lv));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"eid-moon":()=>{
/* eid-moon: a new crescent moon and twinkling stars over domes and minarets with warmly lit windows. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#040820", "#0a1a44", "#1a2e66", "#3a3a80", "#7a4a8a", "#c86a7a", "#f0a070"], 12);  // 0..11
const MOON = gradient(["#c89a3a", "#f2cf6a", "#fff0b8", "#fffbe8"], 4);                       // 12..15
const CITY = gradient(["#05060f", "#0b0d1e", "#14172e", "#20243e"], 4);                       // 16..19
const NAMED = ["#ffcf6a", "#ffa83a", "#7a5a2a", "#d8b45a", "#e8eef8", "#8a94b8", "#4a5a8a", "#ffe9a8"];
// 20 window, 21 window warm, 22 window dim, 23 gold finial, 24 star, 25 star dim, 26 rim light, 27 fairy light
const pal = palette([...SKY, ...MOON, ...CITY, ...NAMED]);

const meta = {
  slug: "eid-moon",
  name: "Eid Crescent",
  category: "occasions",
  note: "A slim new crescent and twinkling stars rise over a skyline of domes and minarets with warmly lit windows.",
  tags: ["eid", "crescent", "moon", "night", "skyline", "hero"],
  cols: 100, rows: 36, fps: 15,
  palette: pal,
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(1447);
  const mx = 76, my = 9, MR = 9;
  const stars = Array.from({ length: 90 }, () => [Math.floor(r() * cols), Math.floor(r() * 22), r() * 6.28, 0.8 + r() * 1.6]);
  // build the skyline once into a mask: 0 sky, 1 building, 2 window, 3 finial, 4 rim
  const mask = new Uint8Array(cols * rows), wph = new Float32Array(cols * rows);
  const put = (x, y, v) => { if (x >= 0 && y >= 0 && x < cols && y < rows) mask[x + y * cols] = v; };
  // low buildings
  let x = 0;
  while (x < cols) {
    const w = 6 + Math.floor(r() * 8), top = 27 + Math.floor(r() * 4);
    for (let i = 0; i < w; i++) for (let y = top; y < rows; y++) put(x + i, y, 1);
    for (let i = 2; i < w - 1; i += 3) for (let y = top + 2; y < rows - 1; y += 3) if (r() < 0.55) { put(x + i, y, 2); put(x + i, y + 1, 2); }
    x += w;
  }
  // domes: [cx, base, rx, ry]
  const domes = [[22, 24, 9, 7], [50, 22, 12, 9], [70, 25, 7, 6], [8, 27, 5, 4], [90, 26, 6, 5]];
  for (const [cx, base, rx, ry] of domes) {
    for (let y = base - ry; y <= base; y++) {
      const dy = (base - y) / ry;
      const w = rx * Math.sqrt(Math.max(0, 1 - dy * dy)) * (1 + 0.25 * Math.sin(dy * Math.PI) * (1 - dy));
      for (let i = Math.ceil(cx - w); i <= Math.floor(cx + w); i++) put(i, y, i > cx + w - 1.5 ? 4 : 1);
    }
    for (let y = base + 1; y < rows; y++) for (let i = cx - rx; i <= cx + rx; i++) put(i, y, 1);   // drum and hall
    for (let i = cx - rx + 2; i <= cx + rx - 2; i += 3) { put(i, base + 3, 2); put(i, base + 4, 2); put(i, base + 5, 2); }
    put(cx, base - ry - 1, 1); put(cx, base - ry - 2, 3);
  }
  // minarets: [x, top]
  for (const [mxx, top] of [[34, 8], [66, 11], [4, 15], [96, 14]]) {
    for (let y = top; y < rows; y++) for (let i = -1; i <= 1; i++) put(mxx + i, y, i === 1 ? 4 : 1);
    for (const by of [top + 5, top + 11]) for (let i = -2; i <= 2; i++) put(mxx + i, by, 1);
    put(mxx, top - 1, 1); put(mxx, top - 2, 3);
    put(mxx, top + 3, 2); put(mxx, top + 8, 2);
  }
  for (let i = 0; i < wph.length; i++) wph[i] = r() * 6.28;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let xx = 0; xx < cols; xx++) {
      const m = mask[xx + y * cols];
      if (m === 0) {
        const glow = Math.exp(-Math.hypot((xx - mx) * 0.5, y - my) / 6);
        const n = fbm(xx * 0.04 + t * 0.02, y * 0.13, 3);
        const v = clamp(0.05 + (y / 30) ** 1.4 * 0.95 + (n - 0.5) * 0.25 + glow * 0.3);
        g.set(xx, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(11, Math.floor(v * 12))]);
      } else if (m === 1) g.set(xx, y, "█", KEYS[16 + (y < 26 ? 1 : 0) + ((xx + y) % 7 === 0 ? 1 : 0)]);
      else if (m === 4) g.set(xx, y, "▓", KEYS[19]);
      else if (m === 2) { const b = Math.sin(t * 0.6 + wph[xx + y * cols]); g.set(xx, y, "█", KEYS[b > -0.6 ? (b > 0.5 ? 20 : 21) : 22]); }
      else if (m === 3) g.set(xx, y, "◆", KEYS[23]);
    }
    for (const [sx, sy, ph, sp] of stars) {
      if (mask[sx + sy * cols]) continue;
      const b = Math.sin(t * sp + ph);
      if (b > -0.2) g.set(sx, sy, b > 0.85 ? "*" : b > 0.4 ? "+" : "·", KEYS[b > 0.4 ? 24 : 25]);
    }
    // the crescent
    for (let y = 0; y < 20; y++) for (let xx = mx - 20; xx <= mx + 20; xx++) {
      const d1 = Math.hypot((xx - mx) / MR, (y - my) / (MR * 0.5));
      const d2 = Math.hypot((xx - mx + 3.6) / (MR * 0.92), (y - my + 1.2) / (MR * 0.46));
      if (d1 < 1 && d2 > 1) g.set(xx, y, "█", KEYS[12 + Math.min(3, Math.floor((d2 - 1) * 5 + 1))]);
    }
    // a bright star beside the moon
    const s = 0.5 + 0.5 * Math.sin(t * 1.7);
    g.set(mx - 8, my - 1, "*", KEYS[15]);
    if (s > 0.3) { g.set(mx - 9, my - 1, "─", KEYS[14]); g.set(mx - 7, my - 1, "─", KEYS[14]); }
    if (s > 0.6) { g.set(mx - 8, my - 2, "│", KEYS[14]); g.set(mx - 8, my, "│", KEYS[14]); }
    // a festive string of lights drooping across the rooftops
    for (let xx = 0; xx < cols; xx++) {
      const y = Math.round(29 + 1.5 * Math.sin((xx % 25) / 25 * Math.PI));
      if (xx % 2 === 0) g.set(xx, y, (xx / 2 + Math.floor(t * 3)) % 3 === 0 ? "●" : "•", KEYS[(xx / 2 + Math.floor(t * 3)) % 3 === 0 ? 27 : 21]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"halloween-pumpkin":()=>{
/* halloween-pumpkin: a carved pumpkin glowing on a hill under a big moon, bats flapping across the sky. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#0a0414", "#1e0a33", "#3a1250", "#6a1f5a", "#a8344a", "#e0602a"], 12); // 0..11
const PUMP = gradient(["#3a1004", "#6e2206", "#a83a08", "#e05a0a", "#ff8a1e", "#ffb050"], 8); // 12..19
const GLOW = gradient(["#ffb000", "#ffd23a", "#ffe98a", "#fffbe0"], 4);                     // 20..23
const MOON = gradient(["#c8b88a", "#efe2b0", "#fff8dc"], 3);                                // 24..26
const NAMED = ["#08030c", "#160a1c", "#2a1630", "#2f5a1a", "#4a7a24", "#000000", "#3a2a3a", "#5a4a5a"];
// 27 silhouette, 28 hill, 29 hill lit, 30 stem dark, 31 stem, 32 bat, 33 stone, 34 stone lit
const pal = palette([...SKY, ...PUMP, ...GLOW, ...MOON, ...NAMED]);

const meta = {
  slug: "halloween-pumpkin",
  name: "Jack O Lantern",
  category: "occasions",
  note: "A carved pumpkin flickers on a hill beneath a huge moon while bats flap across a purple night sky.",
  tags: ["halloween", "pumpkin", "spooky", "autumn", "bats", "hero"],
  cols: 90, rows: 36, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const mx = 68, my = 9, MR = 7.5;
  const cx = 45, cy = 26, RX = 19, RY = 8;
  const r = rng(13);
  const bats = Array.from({ length: 7 }, (_, i) => ({ sp: 6 + r() * 6, y: 3 + r() * 12, ph: r() * 100, amp: 1 + r() * 2, f: 5 + r() * 4, dir: i % 3 === 0 ? -1 : 1 }));
  const hill = (x) => 22 + 2.5 * Math.sin(x * 0.06 + 0.5) + 1.2 * Math.sin(x * 0.17);
  const inEye = (x, y, ex, ey) => { const dy = y - ey; return dy >= -2 && dy <= 1 && Math.abs(x - ex) <= (dy + 2) * 1.3 + 0.5; };
  const carved = (x, y) => {
    if (inEye(x, y, cx - 8, cy - 3) || inEye(x, y, cx + 8, cy - 3)) return true;
    const ny = y - (cy); if (ny >= -1 && ny <= 0 && Math.abs(x - cx) <= (ny + 1) * 1.2 + 0.5) return true;
    const u = (x - cx) / 13;
    if (Math.abs(u) > 1) return false;
    const yt = cy + 3 - 2.2 * u * u, yb = cy + 5.6 - 1.4 * u * u;
    if (y < yt - 0.5 || y > yb) return false;
    if ((Math.abs(x - cx - 5) <= 1 || Math.abs(x - cx + 5) <= 1) && y < yt + 0.6) return false; // top teeth
    if (Math.abs(x - cx) <= 1 && y > yb - 1.2) return false;                                     // bottom tooth
    return true;
  };
  return (t) => {
    g.clear();
    const fl = 0.78 + 0.22 * Math.sin(t * 12) * Math.sin(t * 7.7 + 1);
    // sky with moon glow
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dm = Math.hypot((x - mx) / 2, y - my);
      const n = fbm(x * 0.04 + t * 0.05, y * 0.12, 3);
      const v = clamp(0.22 + y / rows * 0.5 + (n - 0.5) * 0.4 + Math.exp(-dm / 7) * 0.35);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(11, Math.floor(v * 12))]);
    }
    // moon
    for (let y = 0; y < 20; y++) for (let x = mx - 18; x < mx + 18; x++) {
      const d = Math.hypot((x - mx) / MR, (y - my) / (MR * 0.5));
      if (d < 1) {
        const cr = fbm(x * 0.3, y * 0.6, 2) > 0.6;
        g.set(x, y, cr ? "▓" : "█", KEYS[24 + (cr ? 0 : d < 0.6 ? 2 : 1)]);
      }
    }
    // a bare tree on the left
    g.line(9, 22, 10, 9, "█", KEYS[27]); g.line(10, 22, 11, 10, "▌", KEYS[27]);
    g.line(10, 14, 3, 9, "▄", KEYS[27]); g.line(10, 12, 17, 7, "▀", KEYS[27]); g.line(10, 17, 18, 13, "▄", KEYS[27]);
    g.line(4, 9, 2, 6, "╲", KEYS[27]); g.line(16, 8, 19, 5, "╱", KEYS[27]); g.line(13, 10, 14, 6, "│", KEYS[27]);
    // hills, lit by the lantern
    for (let x = 0; x < cols; x++) for (let y = Math.floor(hill(x)); y < rows; y++) {
      const lit = Math.exp(-Math.hypot((x - cx) / 2.2, y - cy) / 6) * fl;
      const n = fbm(x * 0.2, y * 0.4, 2);
      const v = clamp(0.2 + (n - 0.5) * 0.5 + lit);
      g.set(x, y, y === Math.floor(hill(x)) ? (x % 3 ? "▄" : "▲") : SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[v > 0.55 ? 29 : 28]);
    }
    // tombstones
    for (const [tx, w] of [[72, 5], [80, 4], [20, 4]]) {
      const ty = Math.floor(hill(tx)) - 3;
      g.text(tx, ty, "▄" + "█".repeat(w - 2) + "▄", KEYS[33]);
      for (let j = 1; j < 4; j++) g.text(tx, ty + j, "█".repeat(w), KEYS[j === 1 ? 34 : 33]);
      g.set(tx + Math.floor(w / 2), ty + 1, "┼", KEYS[27]);
    }
    // pumpkin glow on the ground
    for (let y = cy - RY - 3; y < rows; y++) for (let x = cx - RX - 8; x <= cx + RX + 8; x++) {
      const d = Math.hypot((x - cx) / RX, (y - cy) / RY);
      if (d > 1 && d < 1.35 && y > cy) g.set(x, y, "▒", KEYS[d < 1.15 ? 14 : 13]);
    }
    // the pumpkin: ribbed sphere shading
    for (let y = cy - RY; y <= cy + RY; y++) for (let x = cx - RX; x <= cx + RX; x++) {
      const u = (x - cx) / RX, w = (y - cy) / RY;
      const d = Math.hypot(u, w * (1 - 0.1 * Math.cos(u * 3)));
      if (d >= 1) continue;
      if (carved(x, y)) {
        const inner = clamp(0.35 + 0.65 * fl - Math.abs(u) * 0.25 + (fbm(x * 0.5, y + t * 3, 2) - 0.5) * 0.4);
        g.set(x, y, "█", KEYS[20 + Math.min(3, Math.max(1, Math.floor(inner * 4)))]);
        continue;
      }
      const rib = Math.abs(Math.cos(Math.asin(clamp(u, -0.999, 0.999)) * 3.5));
      const nz = Math.sqrt(1 - d * d);
      const edge = carved(x - 1, y) || carved(x + 1, y) || carved(x, y - 1) || carved(x, y + 1);
      if (edge) { g.set(x, y, "▓", KEYS[13]); continue; }
      const v = clamp(nz * 0.7 + rib * 0.25 - u * 0.15 - w * 0.12);
      g.set(x, y, rib < 0.25 ? "▓" : "█", KEYS[12 + Math.min(6, Math.floor(v * 7.5))]);
    }
    // stem
    g.text(cx - 1, cy - RY - 1, "▄█▄", KEYS[31]); g.text(cx, cy - RY - 2, "█▄", KEYS[30]); g.set(cx + 2, cy - RY - 3, "▄", KEYS[31]);
    g.set(cx - 1, cy - RY - 2, "▄", KEYS[30]);
    // bats
    for (const b of bats) {
      const span = cols + 20;
      let x = ((t * b.sp * b.dir + b.ph) % span + span) % span - 10;
      const y = b.y + Math.sin(t * 1.5 + b.ph) * b.amp;
      const up = Math.sin(t * b.f + b.ph) > 0;
      if (up) { g.block(x, y, "▄     ▄", KEYS[32]); g.block(x + 1, y + 1, "▀▄█▄▀", KEYS[32]); }
      else { g.block(x + 2, y, "▄█▄", KEYS[32]); g.block(x, y + 1, "▄▀▀ ▀▀▄", KEYS[32]); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"holi-colors":()=>{
/* holi-colors: clouds of coloured powder bursting over a dancing crowd. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract, rng }=lib_kit;

const BG = gradient(["#fff1dc", "#ffd9c2", "#ffc2c8", "#f7b0d6"], 8);             // 0..7
const HUES = ["#ff1f8e", "#ffd400", "#19c46a", "#1e88ff", "#ff6a00", "#9b3df0"];
const HK = [];
for (const h of HUES) HK.push(...gradient(["#ffe8f0", h], 6).slice(1));       // 6 hues x 5 levels: 8..37
const pal = palette([...BG, ...HK, "#2a1530", "#140a18", "#3e2440", "#fdf6ec", "#d9cfc4"]); // 38 dark, 39 hair, 40 silhouette, 41 white, 42 white shade

const meta = {
  slug: "holi-colors",
  name: "Holi Colours",
  category: "occasions",
  note: "Clouds of pink, yellow, green, blue, orange and violet powder burst and drift over a dancing crowd in white.",
  tags: ["holi", "festival", "colour", "spring", "hero", "wallpaper"],
  cols: 96, rows: 34, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const hk = (h, lv) => KEYS[8 + h * 5 + Math.max(0, Math.min(4, lv))];
const hash = (n) => fract(Math.sin(n * 12.9898 + 4.1) * 43758.5453);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const P = 6, NB = 9;
  const r = rng(5);
  const people = [];
  for (let x = 5; x < cols - 3; x += 10 + Math.floor(r() * 3)) people.push({ x, h: 25 + Math.floor(r() * 3), ph: r() * 6.28, sp: 2 + r() * 2, c1: Math.floor(r() * 6), c2: Math.floor(r() * 6) });
  const dirs = Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 6.283), Math.sin(i / 14 * 6.283), 0.6 + r() * 0.8]);
  return (t) => {
    g.clear();
    // warm sky
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.04 + t * 0.05, y * 0.1, 2);
      const v = clamp(y / rows * 0.8 + (n - 0.5) * 0.5);
      g.set(x, y, n > 0.58 ? "▓" : "█", KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    // powder bursts
    const bursts = [];
    for (let i = 0; i < NB; i++) {
      const tt = t + i * (P / NB);
      const n = Math.floor(tt / P), a = tt - n * P;
      const s = n * 7 + i;
      bursts.push({
        cx: 10 + hash(s) * (cols - 20), cy: 8 + hash(s + 0.5) * 12 - a * 1.2, a, h: (i + n) % 6,
        rad: 4 + 18 * (1 - Math.exp(-a * 1.3)),
        fade: clamp(a / 0.25) * (1 - clamp((a - 2.6) / 2.6)), seed: s % 50,
      });
    }
    const best = new Float32Array(cols * rows), bh = new Int8Array(cols * rows).fill(-1);
    for (const b of bursts) {
      if (b.fade <= 0) continue;
      const x0 = Math.max(0, Math.floor(b.cx - b.rad * 1.4)), x1 = Math.min(cols - 1, Math.ceil(b.cx + b.rad * 1.4));
      const y0 = Math.max(0, Math.floor(b.cy - b.rad * 0.75)), y1 = Math.min(rows - 1, Math.ceil(b.cy + b.rad * 0.75));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const d = Math.hypot((x - b.cx) / 1.2, (y - b.cy) * 2) / b.rad;
        if (d > 1.35) continue;
        const n = fbm(x * 0.13 + b.seed, y * 0.26 - b.a * 0.4, 2);
        const v = ((1 - d) * 1.3 + (n - 0.5) * 1.4) * b.fade;
        const i = x + y * cols;
        if (v > best[i]) { best[i] = v; bh[i] = b.h; }
      }
    }
    for (let i = 0; i < cols * rows; i++) {
      const v = best[i];
      if (v < 0.08) continue;
      g.set(i % cols, Math.floor(i / cols), SH[1 + Math.min(3, Math.floor(v * 3.2))], hk(bh[i], Math.floor(v * 5)));
    }
    // flying specks
    for (const b of bursts) {
      if (b.fade <= 0.1) continue;
      for (const [dx, dy, sp] of dirs) {
        const d = (b.rad + 2) * sp * 1.15;
        g.set(b.cx + dx * d * 1.2, b.cy + dy * d * 0.5 + b.a * 0.8, b.a < 1.5 ? "•" : "·", hk(b.h, 4));
      }
    }
    // the crowd, seen from behind, arms up, splashed with colour
    for (const p of people) {
      const bob = Math.sin(t * p.sp + p.ph) > 0 ? 0 : 1;
      const hy = p.h + bob;
      const wave = Math.sin(t * p.sp * 1.3 + p.ph);
      const lx = p.x - 4 - (wave > 0 ? 1 : 0), rx = p.x + 4 + (wave < 0 ? 1 : 0);
      g.line(p.x - 3, hy + 2, lx, hy - 3, "█", KEYS[40]);
      g.line(p.x + 3, hy + 2, rx, hy - 3, "█", KEYS[40]);
      g.set(lx, hy - 4, "●", hk(p.c1, 4));
      g.set(rx, hy - 4, "●", hk(p.c2, 4));
      g.text(p.x - 1, hy - 2, "▄█▄", KEYS[39]);
      g.text(p.x - 2, hy - 1, "█████", KEYS[39]);
      g.text(p.x - 1, hy, "▀█▀", KEYS[39]);
      for (let y = hy + 1; y < rows; y++) for (let x = p.x - 3; x <= p.x + 3; x++) {
        if (y === hy + 1 && (x === p.x - 3 || x === p.x + 3)) { g.set(x, y, "▄", KEYS[40]); continue; }
        if (y > hy + 3 && (x === p.x - 3 || x === p.x + 3)) continue;
        const n = fbm(x * 0.5 + p.ph * 3, y * 0.8, 2);
        const splash = n > 0.6 ? hk(p.c1, 3) : n < 0.3 ? hk(p.c2, 3) : null;
        g.set(x, y, splash ? "▓" : "█", splash || KEYS[40]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"kite-festival":()=>{
/* kite-festival: a sky full of bright paper kites bobbing on their strings above crowded flat rooftops. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#1f5fc8", "#3a82e0", "#6aa8ee", "#a8ccf2", "#f2dcb8", "#ffcf90"], 12); // 0..11
const KC = ["#ff2e5a", "#ffc800", "#18b45a", "#2a6aff", "#ff7a00", "#b03adf", "#00b8c8", "#ffffff"]; // 12..19
const DIM = ["#c86a84", "#d8b86a", "#5aa878", "#6a8ad8", "#d89a5a", "#a87ac8", "#5ab0b8", "#e8eef8"];  // 20..27
const WALLS = ["#f2a0b0", "#f6d26a", "#7ad0c8", "#f4ece0", "#e8a070", "#b8a8e8"];                     // 28..33
const WSH = ["#b06878", "#b8963a", "#3a9088", "#b8ae9e", "#a86838", "#7a6aa8"];                       // 34..39
const NAMED = ["#2a2030", "#5a4a5a", "#3a2a24", "#ffe9a8", "#e8e4f0"];                                // 40 window, 41 tank, 42 person, 43 sun, 44 string
const pal = palette([...SKY, ...KC, ...DIM, ...WALLS, ...WSH, ...NAMED]);

const meta = {
  slug: "kite-festival",
  name: "Kite Festival",
  category: "occasions",
  note: "Dozens of bright paper kites with fluttering tails bob on their strings above crowded, colourful flat rooftops.",
  tags: ["kite", "festival", "sky", "rooftops", "spring", "hero"],
  cols: 100, rows: 36, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(77);
  // rooftops
  const houses = [];
  let x = 0;
  while (x < cols) {
    const w = 8 + Math.floor(r() * 9), top = 23 + Math.floor(r() * 6);
    houses.push({ x, w, top, c: Math.floor(r() * 6), tank: r() < 0.5, person: r() < 0.55 });
    x += w;
  }
  const kites = Array.from({ length: 16 }, (_, i) => {
    const far = i < 7;
    return { x: ((i * 7) % 16 + 0.5) / 16 * cols + (r() - 0.5) * 4, y: (far ? 3 : 6) + r() * (far ? 8 : 12), h: far ? 2 : 3 + Math.floor(r() * 2), c1: Math.floor(r() * 7), c2: Math.floor(r() * 7), ph: r() * 6.28, far };
  });
  kites.forEach((k) => { if (k.c2 === k.c1) k.c2 = (k.c1 + 3) % 7; });
  return (t) => {
    g.clear();
    // morning sky with a low sun and wisps
    for (let y = 0; y < rows; y++) for (let xx = 0; xx < cols; xx++) {
      const sun = Math.exp(-Math.hypot((xx - 82) * 0.5, y - 20) / 5);
      const n = fbm(xx * 0.04 - t * 0.04, y * 0.25, 3);
      const v = clamp(y / 30 + (n - 0.5) * 0.25 + sun * 0.4);
      g.set(xx, y, n > 0.62 ? "▓" : "█", KEYS[Math.min(11, Math.floor(v * 12))]);
    }
    for (let y = 16; y < 24; y++) for (let xx = 74; xx < 91; xx++) if (Math.hypot((xx - 82) * 0.5, (y - 20)) < 3.2) g.set(xx, y, "█", KEYS[43]);
    // kites, far ones first
    const anchors = [];
    for (const k of kites) {
      const kx = k.x + Math.sin(t * 0.5 + k.ph) * 3 + Math.sin(t * 1.7 + k.ph) * 0.8;
      const ky = k.y + Math.sin(t * 1.1 + k.ph * 2) * 1.2;
      const cx = Math.round(kx), cy = Math.round(ky);
      const h = k.h, w = h * 2;
      const base = k.far ? 20 : 12;
      // tail first so the kite sits over it
      for (let i = 1; i <= h * 3; i++) {
        const tx = cx + Math.round(Math.sin(t * 4 + i * 0.7 + k.ph) * 1.5), ty = cy + h + i;
        g.set(tx, ty, i % 3 === 0 ? "█" : "▌", KEYS[base + (i % 3 === 0 ? k.c2 : k.c1)]);
      }
      for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) {
        const dy = j < 0 ? -j / h : j / (h * 1.0);
        if (Math.abs(i) / w + dy > 1.0001) continue;
        const left = i < 0, up = j < 0;
        const col = (left === up) ? k.c1 : k.c2;
        const spar = i === 0 || j === 0;
        g.set(cx + i, cy + j, spar && !k.far && i === 0 ? "▌" : "█", spar && !k.far && i === 0 ? KEYS[42] : KEYS[base + col]);
      }
      if (!k.far) anchors.push([cx, cy + 1]);
    }
    // houses with parapets, windows and water tanks
    for (const hs of houses) {
      for (let y = hs.top; y < rows; y++) for (let i = 0; i < hs.w; i++) {
        const xx = hs.x + i;
        const shade = i === hs.w - 1 || i === hs.w - 2;
        const win = y > hs.top + 1 && (y - hs.top) % 3 !== 1 && i % 4 === 2;
        let ch = "█", k = KEYS[(shade ? 34 : 28) + hs.c];
        if (y === hs.top) { ch = i % 2 ? "▄" : "█"; k = KEYS[34 + hs.c]; }
        if (win) { ch = "█"; k = KEYS[40]; }
        g.set(xx, y, ch, k);
      }
      if (hs.tank) { g.text(hs.x + 1, hs.top - 2, "▄██▄", KEYS[41]); g.text(hs.x + 1, hs.top - 1, "████", KEYS[41]); }
      if (hs.person) {
        const px = hs.x + hs.w - 4, py = hs.top - 1;
        g.set(px, py - 2, "●", KEYS[42]); g.set(px, py - 1, "█", KEYS[42]); g.set(px, py, "▌", KEYS[42]);
        const arm = Math.sin(t * 3 + hs.x) > 0 ? "╱" : "│";
        g.set(px + 1, py - 2, arm, KEYS[42]);
        // the string up to the nearest kite
        let best = null, bd = 1e9;
        for (const a of anchors) { const d = Math.abs(a[0] - px); if (d < bd) { bd = d; best = a; } }
        if (best && bd < 30) g.line(px + 1, py - 3, best[0], best[1], (lx, ly) => g.get(lx, ly), KEYS[44]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lunar-new-year":()=>{
/* lunar-new-year: a red and gold dragon dance weaving down a street under rows of red lanterns. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#14020a", "#2e0612", "#4a0c1a", "#6a1424", "#8a2230"], 10);   // 0..9
const RED = gradient(["#4a0608", "#8a0e12", "#c81e1e", "#f0402a", "#ff7a4a"], 6);   // 10..15
const GOLD = gradient(["#6a4a08", "#b8860e", "#f0c020", "#ffe46a", "#fff6c8"], 6);  // 16..21
const NAMED = ["#1f7a3a", "#3ab05a", "#f4ead0", "#101010", "#2a0a0a", "#3a1410", "#5a2418", "#ffd84a", "#c8a050", "#1a1a2a"];
// 22 green dark, 23 green, 24 cream, 25 black, 26 street dark, 27 street, 28 street lit, 29 glow, 30 pole, 31 pants
const pal = palette([...SKY, ...RED, ...GOLD, ...NAMED]);

const meta = {
  slug: "lunar-new-year",
  name: "Dragon Dance",
  category: "occasions",
  note: "A red and gold dragon weaves down a lantern-lit street on its dancers' poles to celebrate the lunar new year.",
  tags: ["lunar new year", "dragon", "lanterns", "festival", "hero", "celebration"],
  cols: 100, rows: 34, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const HEAD = [
  ["   ▄▲  ▄▲      ", "   GG  GG      "],
  [" ▄▄█████▄▄     ", " MMRRRRRMM     "],
  ["▄███●█████▄▄   ", "MRRRERRRRRRR   "],
  ["███████████████", "RRRRRRRRRRRRRRR"],
  ["███▀▀▀▀▀▀▀▀▀▀▀ ", "RRRRRRRRRRRRRR "],
  ["████▄▄▄▄▄▄▄▄▄▄ ", "RRRRWWWWWWWWGG "],
  [" ▀███████████▀ ", " GGGGGGGGGGGGG "],
  ["  ▀▀ ▀ ▀▀ ▀    ", "  MM M MM M    "],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(8);
  const lanterns = [6, 19, 32, 45, 58, 71, 84, 95].map((x, i) => ({ x, ph: r() * 6, drop: 3 + (i % 2) * 2 }));
  const sparks = Array.from({ length: 40 }, () => [r() * cols, r() * 18, r() * 6.28]);
  const STREET = 30, HX = 82;
  return (t) => {
    g.clear();
    const yc = (x) => 20 + 3.2 * Math.sin(x * 0.12 - t * 2.6) + 0.8 * Math.sin(x * 0.05 + t);
    // crimson night with drifting clouds
    for (let y = 0; y < STREET; y++) for (let x = 0; x < cols; x++) {
      let glow = 0;
      for (const l of lanterns) { const d = Math.hypot((x - l.x) * 0.5, y - l.drop - 2); if (d < 8) glow += Math.exp(-d / 2.5); }
      const n = fbm(x * 0.05 - t * 0.05, y * 0.14, 3);
      const swirl = Math.abs(Math.sin(n * 18)) < 0.12 && n > 0.55;
      const v = clamp(0.18 + y / STREET * 0.4 + (n - 0.5) * 0.45 + glow * 0.35);
      g.set(x, y, swirl ? "~" : SH[1 + Math.min(3, Math.floor(v * 4))], swirl ? KEYS[17] : KEYS[Math.min(9, Math.floor(v * 10))]);
    }
    for (const [x, y, ph] of sparks) { const b = Math.sin(t * 2 + ph); if (b > 0.4) g.set(x, y, b > 0.9 ? "*" : "·", KEYS[19]); }
    // street, lit warm in the middle
    for (let y = STREET; y < rows; y++) for (let x = 0; x < cols; x++) {
      const brick = (x + (y % 2) * 3) % 6 === 0;
      g.set(x, y, brick ? "▌" : "█", KEYS[brick ? 26 : y === STREET ? 28 : 27]);
    }
    // the string of lanterns
    for (let x = 0; x < cols; x++) g.set(x, Math.round(1 + 0.6 * Math.sin(x * 0.25)), "─", KEYS[17]);
    for (const l of lanterns) {
      const sw = Math.round(Math.sin(t * 1.1 + l.ph) * 0.8);
      const x = l.x + sw, y = l.drop;
      g.line(l.x, 1, x, y - 1, "│", KEYS[17]);
      g.text(x - 2, y, "▄███▄", KEYS[18]);
      for (let j = 1; j <= 4; j++) {
        const w = j === 1 || j === 4 ? 3 : 4;
        for (let i = -w; i <= w; i++) {
          const rib = i === 0 || Math.abs(i) === 2;
          const lit = 1 - Math.abs(i) / (w + 1);
          g.set(x + i, y + j, rib ? "│" : "█", rib ? KEYS[18] : KEYS[10 + Math.min(5, Math.floor(1 + lit * 4.5 + 0.3 * Math.sin(t * 6 + l.ph)))]);
        }
      }
      g.text(x - 2, y + 5, "▀███▀", KEYS[18]);
      g.set(x, y + 6, "│", KEYS[19]); g.set(x, y + 7, "▼", KEYS[13]);
    }
    // dancers' legs and poles
    for (let px = 8; px < HX; px += 10) {
      const by = Math.round(yc(px)) + 3;
      g.line(px, by, px, STREET - 3, "║", KEYS[30]);
      const step = Math.sin(t * 6 + px) > 0;
      g.text(px - 1, STREET - 3, "▄█▄", KEYS[13]);
      g.text(px - 1, STREET - 2, step ? "▌ ▐" : "▐ ▌", KEYS[31]);
      g.text(px - 1, STREET - 1, step ? "▀ ▀" : " ▀▀", KEYS[25]);
    }
    // the dragon's body, a weaving tube of scales with gold belly and green spines
    for (let x = 1; x < HX + 1; x++) {
      const c = yc(x);
      const taper = Math.min(1, x / 14);
      const half = 1.2 + 1.4 * taper;
      for (let y = Math.floor(c - half - 1); y <= Math.ceil(c + half); y++) {
        const v = (y - c) / half;
        if (v < -1.35 || v > 1) continue;
        if (v < -1) {                                   // spines along the back
          if (x % 3 === 0) g.set(x, y, "▲", KEYS[x % 6 === 0 ? 23 : 20]);
          continue;
        }
        const hoop = x % 9 === 0;
        if (hoop) { g.set(x, y, "█", KEYS[18 + (v < 0 ? 1 : 0)]); continue; }
        if (v > 0.45) { g.set(x, y, (x + y) % 2 ? "▓" : "█", KEYS[v > 0.75 ? 17 : 18]); continue; }
        const scale = ((x + Math.round(y) * 2) % 4) === 0;
        const lit = clamp(0.75 - Math.abs(v + 0.3) * 0.6);
        g.set(x, y, scale ? "◆" : "█", scale ? KEYS[19] : KEYS[10 + Math.min(5, Math.floor(lit * 6))]);
      }
    }
    // tail tuft
    const tc = Math.round(yc(1));
    g.text(0, tc - 2, "▓▒", KEYS[23]); g.text(0, tc + 1, "▓▒", KEYS[22]);
    // the head, bobbing with the body
    const hy = Math.round(yc(HX)) - 4;
    const jaw = Math.sin(t * 4) > 0.3 ? 1 : 0;
    HEAD.forEach(([chs, cos], j) => {
      const yy = hy + j + (j >= 5 ? jaw : 0);
      for (let i = 0; i < chs.length; i++) {
        if (chs[i] === " ") continue;
        const k = { G: 19, R: 12 + (j < 3 ? 1 : 0), M: 23, E: 21, W: 24 }[cos[i]];
        g.set(HX + i - 2, yy, chs[i], KEYS[k]);
      }
    });
    // mane flowing behind the head and whiskers in front
    for (let j = -3; j <= 3; j++) for (let i = 0; i < 6; i++) {
      const n = fbm(i * 0.5 - t * 2, j * 0.6 + t, 2);
      if (n > 0.45) g.set(HX - 4 - i, hy + 3 + j, n > 0.6 ? "▓" : "▒", KEYS[n > 0.55 ? 23 : 22]);
    }
    for (let i = 0; i < 6; i++) {
      const wy = hy + 4 + Math.round(Math.sin(t * 3 + i * 0.7) * 1.2 + i * 0.4);
      g.set(HX + 13 + Math.min(i, 4), wy, i % 2 ? "~" : "≈", KEYS[20]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"new-year-countdown":()=>{
/* new-year-countdown: a big golden countdown from 5 to 0 over a city, then fireworks and HAPPY NEW YEAR. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract, TAU }=lib_kit;

const SKY = gradient(["#03040e", "#0a0f2a", "#161c48", "#2a2a66", "#4a3a80"], 8);   // 0..7
const CITY = gradient(["#05060c", "#0c0f1e", "#151a30", "#1f2642"], 4);             // 8..11
const WIN = ["#ffd56a", "#7a6a3a"];                                                 // 12, 13
const GOLD = gradient(["#8a5a12", "#d8961e", "#ffd04a", "#fff2b0", "#ffffff"], 6);  // 14..19
const FW = [];
for (const h of ["#ff3b6b", "#ffd23a", "#3bd1ff", "#7dff6a", "#d07dff", "#ff8a2a"]) FW.push(...gradient(["#2a1a3a", h, "#ffffff"], 4).slice(1)); // 20..37
const RAIN = gradient(["#ff5a7a", "#ffb03a", "#ffe94a", "#6aff8a", "#4ad8ff", "#a87dff", "#ff5a7a"], 12);     // 38..49
const pal = palette([...SKY, ...CITY, ...WIN, ...GOLD, ...FW, ...RAIN]);

const meta = {
  slug: "new-year-countdown",
  name: "New Year Countdown",
  category: "occasions",
  note: "A big golden countdown from five to zero over a sleeping city, then fireworks burst and HAPPY NEW YEAR lights up.",
  tags: ["new year", "countdown", "fireworks", "celebration", "hero", "holiday"],
  cols: 100, rows: 34, fps: 24,
  palette: pal,
};

const DIG = {
  0: ["███", "█ █", "█ █", "█ █", "███"], 1: [" █ ", "██ ", " █ ", " █ ", "███"], 2: ["███", "  █", "███", "█  ", "███"],
  3: ["███", "  █", "███", "  █", "███"], 4: ["█ █", "█ █", "███", "  █", "  █"], 5: ["███", "█  ", "███", "  █", "███"],
};
const LET = {
  H: ["█   █", "█   █", "█████", "█   █", "█   █"], A: [" ███ ", "█   █", "█████", "█   █", "█   █"],
  P: ["████ ", "█   █", "████ ", "█    ", "█    "], Y: ["█   █", " █ █ ", "  █  ", "  █  ", "  █  "],
  N: ["█   █", "██  █", "█ █ █", "█  ██", "█   █"], E: ["█████", "█    ", "████ ", "█    ", "█████"],
  W: ["█   █", "█   █", "█ █ █", "██ ██", "█   █"], R: ["████ ", "█   █", "████ ", "█  █ ", "█   █"],
  " ": ["     ", "     ", "     ", "     ", "     "],
};
const SH = " ░▒▓█";
const LOOP = 14, COUNT = 6;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(2026);
  const skyline = [];
  let x = 0;
  while (x < cols) { const w = 5 + Math.floor(r() * 9), h = 3 + Math.floor(r() * 7); skyline.push([x, w, h, Math.floor(r() * 3)]); x += w; }
  const windows = [];
  for (const [bx, w, h] of skyline) for (let j = 1; j < h; j++) for (let i = 1; i < w - 1; i += 2) if (r() < 0.45) windows.push([bx + i, rows - h + j, r() * 6.28]);
  const bursts = Array.from({ length: 18 }, (_, i) => ({
    t0: COUNT - 0.4 + i * 0.4, x: 10 + r() * (cols - 20), y: 4 + r() * 12, h: Math.floor(r() * 6), n: 22 + Math.floor(r() * 10), sp: 0.8 + r() * 0.5, s: r() * 6,
  }));
  const glyph = (pat, x0, y0, sx, sy, key) => {
    for (let j = 0; j < pat.length * sy; j++) for (let i = 0; i < pat[0].length * sx; i++) {
      if (pat[Math.floor(j / sy)][Math.floor(i / sx)] !== " ") g.set(x0 + i, y0 + j, "█", key(i, j));
    }
  };
  return (t) => {
    g.clear();
    const lt = ((t % LOOP) + LOOP) % LOOP;
    const party = lt >= COUNT;
    // night sky, flashing with the fireworks
    let flash = 0;
    if (party) for (const b of bursts) { const a = lt - b.t0 - 0.6; if (a > 0 && a < 0.25) flash = Math.max(flash, 1 - a / 0.25); }
    for (let y = 0; y < rows; y++) for (let xx = 0; xx < cols; xx++) {
      const n = fbm(xx * 0.05 + t * 0.03, y * 0.14, 3);
      const v = clamp(0.3 + y / rows * 0.45 + (n - 0.5) * 0.45 + flash * 0.25);
      g.set(xx, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[Math.min(7, Math.floor(v * 8))]);
    }
    // city skyline with twinkling windows
    for (const [bx, w, h, tone] of skyline) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(bx + i, rows - h + j, j === 0 ? "▄" : "█", KEYS[8 + tone + (j === 0 ? 1 : 0)]);
    for (const [wx, wy, ph] of windows) g.set(wx, wy, "▪", KEYS[Math.sin(t * 0.7 + ph) > -0.3 ? 12 : 13]);
    if (!party) {
      // the countdown: a big digit that pops in each second
      const k = Math.floor(lt), f = lt - k;
      const d = DIG[5 - k];
      const pop = f < 0.12 ? 1 : 0;
      const sx = 6 + pop, sy = 3 + pop;
      const x0 = Math.round(cols / 2 - (3 * sx) / 2), y0 = Math.round(11 - (5 * sy) / 2);
      glyph(d, x0, y0, sx, sy, (i, j) => KEYS[14 + Math.min(5, Math.max(0, Math.floor(5 - j / sy * 1.1 + (Math.sin(i * 0.4 - t * 6) > 0.85 ? 1 : 0))))]);
      // ticking ring of dots around the digit, emptying as the second runs
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * TAU - Math.PI / 2;
        if (i / 40 > 1 - f) continue;
        g.set(cols / 2 + Math.cos(a) * 18, 11 + Math.sin(a) * 9, "•", KEYS[16]);
      }
    } else {
      // fireworks
      for (const b of bursts) {
        const a = lt - b.t0;
        if (a < 0) continue;
        if (a < 0.6) {                                                  // rocket rising
          const y = rows - 1 - (rows - 1 - b.y) * (a / 0.6);
          g.set(b.x, y, "│", KEYS[17]); g.set(b.x, y + 1, "·", KEYS[15]);
          continue;
        }
        const e = a - 0.6;
        if (e > 2.4) continue;
        const fade = 1 - e / 2.4;
        for (let i = 0; i < b.n; i++) {
          const ang = i / b.n * TAU + b.s;
          const v = b.sp * (0.85 + 0.15 * Math.sin(i * 3.7));
          for (let tr = 0; tr < 5; tr++) {
            const tt = Math.max(0, e - tr * 0.08);
            const px = b.x + Math.cos(ang) * v * 20 * (1 - Math.exp(-tt * 2.2));
            const py = b.y + Math.sin(ang) * v * 9.5 * (1 - Math.exp(-tt * 2.2)) + tt * tt * 1.6;
            const lv = Math.min(2, Math.floor(fade * 3.4) - (tr > 2 ? 1 : 0));
            if (lv < 0) continue;
            g.set(px, py, tr === 0 ? (fade > 0.5 ? "*" : "•") : tr < 3 ? "•" : "·", KEYS[20 + b.h * 3 + lv]);
          }
        }
      }
      // HAPPY / NEW YEAR, revealed letter by letter, rainbow shimmer
      const lines = [["HAPPY", 6], ["NEW YEAR", 13]];
      let idx = 0;
      for (const [word, y0] of lines) {
        const w = word.length * 12 - 2;
        let x0 = Math.round((cols - w) / 2);
        for (const c of word) {
          const show = lt - COUNT + 0.01 - idx * 0.06;
          if (show > 0 && c !== " ") {
            const lift = show < 0.15 ? -1 : 0;
            glyph(LET[c], x0, y0 + lift, 2, 1, (i, j) => KEYS[38 + Math.floor(fract((x0 + i) / 60 - t * 0.4 + j * 0.02) * 12) % 12]);
          }
          x0 += 12; idx++;
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ramadan-lanterns":()=>{
/* ramadan-lanterns: brass lanterns glowing on long chains beneath a crescent moon, over a lit arcade. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const SKY = gradient(["#030816", "#071a33", "#0d2a4a", "#14405e", "#1d5670"], 10);     // 0..9
const WARM = gradient(["#2a2016", "#5a3a1a", "#8a5a22", "#b8802e"], 4);                  // 10..13
const MOON = gradient(["#c8a24a", "#f2d27a", "#fff2c0"], 3);                             // 14..16
const BRASS = gradient(["#4a3010", "#8a6420", "#d4a440", "#ffe08a"], 4);                 // 17..20
const GLASS = [];
for (const h of ["#ffb030", "#ff4a5a", "#3ad08a", "#3ac8e0"]) GLASS.push(...gradient(["#3a1a08", h, "#fff8e0"], 5).slice(1)); // 21..36
const NAMED = ["#0a1620", "#12222e", "#ffcf6a", "#ffe9b0", "#c8a24a", "#e8edf8"];         // 37 wall, 38 wall lit, 39 arch light, 40 arch hot, 41 trim, 42 star
const pal = palette([...SKY, ...WARM, ...MOON, ...BRASS, ...GLASS, ...NAMED]);

const meta = {
  slug: "ramadan-lanterns",
  name: "Ramadan Lanterns",
  category: "occasions",
  note: "Brass lanterns with coloured glass glow and sway on long chains beneath a crescent moon, above a softly lit arcade.",
  tags: ["ramadan", "lanterns", "crescent", "night", "festival", "hero"],
  cols: 90, rows: 36, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";
const SPRITE = [
  "    o    ",
  "   ▄█▄   ",
  "  ▄███▄  ",
  " ▄█████▄ ",
  " █GGGGG█ ",
  " █GGGGG█ ",
  " █GGGGG█ ",
  " █GGGGG█ ",
  " █GGGGG█ ",
  " ▀█▀█▀█▀ ",
  "   ▀█▀   ",
  "    ▼    ",
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(30);
  const L = [[5, 9], [15, 15], [25, 6], [33, 17], [59, 16], [67, 7], [76, 14], [85, 9]].map(([x, len], i) => ({ x, len, ph: r() * 6, fam: i % 4, s: r() * 9 }));
  const stars = Array.from({ length: 60 }, () => [Math.floor(r() * cols), Math.floor(r() * 26), r() * 6.28]);
  const mx = 46, my = 7, MR = 7;
  const WALL = 29;
  return (t) => {
    g.clear();
    const pos = L.map((l) => ({ ...l, cx: l.x + Math.round(Math.sin(t * 0.8 + l.ph) * 1.2), f: 0.8 + 0.2 * Math.sin(t * 9 + l.s) * Math.sin(t * 5.3 + l.s * 2) }));
    // sky, warmed around each lantern
    for (let y = 0; y < WALL; y++) for (let x = 0; x < cols; x++) {
      let glow = 0;
      for (const p of pos) { const d = Math.hypot((x - p.cx) * 0.5, y - (p.len + 6)); if (d < 9) glow += Math.exp(-d / 3) * p.f; }
      const dm = Math.hypot((x - mx) * 0.5, y - my);
      const n = fbm(x * 0.05 + t * 0.03, y * 0.12, 3);
      const v = clamp(0.15 + y / WALL * 0.45 + (n - 0.5) * 0.35 + Math.exp(-dm / 6) * 0.4);
      if (glow > 0.3) g.set(x, y, SH[1 + Math.min(3, Math.floor(glow * 2.5))], KEYS[10 + Math.min(3, Math.floor(glow * 2.2))]);
      else g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(9, Math.floor(v * 10))]);
    }
    for (const [x, y, ph] of stars) {
      const b = Math.sin(t * 1.4 + ph);
      if (b > 0.2) g.set(x, y, b > 0.85 ? "*" : "·", KEYS[42]);
    }
    // crescent moon
    for (let y = 0; y < 16; y++) for (let x = mx - 14; x <= mx + 14; x++) {
      const d1 = Math.hypot((x - mx) / MR, (y - my) / (MR * 0.5));
      const d2 = Math.hypot((x - mx - 3) / (MR * 0.95), (y - my + 0.6) / (MR * 0.48));
      if (d1 < 1 && d2 > 1) g.set(x, y, "█", KEYS[14 + Math.min(2, Math.floor((d2 - 1) * 3 + 1))]);
    }
    g.set(mx + 7, my - 1, "*", KEYS[16]); g.set(mx + 6, my - 1, "─", KEYS[15]); g.set(mx + 8, my - 1, "─", KEYS[15]);
    // lanterns on chains
    for (const p of pos) {
      const top = p.len;
      g.line(p.x, 0, p.cx + 4, top - 1, (x, y) => (y % 2 ? "│" : "┆"), KEYS[18]);
      SPRITE.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          if (c === " ") continue;
          const x = p.cx + i, y = top + j;
          if (c === "G") {
            const gi = i - 2, gj = j - 4;
            const d = Math.abs(gi - 2) + Math.abs(gj - 2);
            if (d === 2) { g.set(x, y, "▒", KEYS[18]); continue; }
            const lv = Math.min(3, Math.floor(p.f * (d === 0 ? 4 : d === 1 ? 3.4 : 2.6)));
            g.set(x, y, d < 2 ? "█" : "▓", KEYS[21 + p.fam * 4 + lv]);
          } else if (c === "o") g.set(x, y, "○", KEYS[19]);
          else if (c === "▼") g.set(x, y, "▼", KEYS[21 + p.fam * 4 + 1]);
          else g.set(x, y, c, KEYS[17 + (i < 4 ? 2 : 1) + (j < 3 && i === 4 ? 1 : 0)]);
        }
      });
    }
    // arcade wall with glowing arches and a gold trim
    for (let y = WALL; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = (x % 12) - 5.5;
      const spring = 33.2 - Math.sqrt(Math.max(0, 16 - u * u)) * 0.85;
      const open = Math.abs(u) < 4 && y > spring;
      if (y === WALL) { g.set(x, y, x % 2 ? "◆" : "─", KEYS[41]); continue; }
      if (open) {
        const v = clamp(0.45 + (y - 31) * 0.1 + (fbm(x * 0.3, y * 0.5 + t * 0.4, 2) - 0.5) * 0.4);
        g.set(x, y, v > 0.6 ? "█" : "▓", KEYS[v > 0.75 ? 40 : 39]);
      } else g.set(x, y, Math.abs(Math.abs(u) - 4.5) < 0.6 ? "▓" : "█", KEYS[Math.abs(u) < 5 ? 38 : 37]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"snow-globe":()=>{
/* snow-globe: a glass globe with a tiny lit cottage and a fir tree, snow swirling around inside. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, TAU }=lib_kit;

const ROOM = gradient(["#0c0614", "#1e0f26", "#33182e", "#4a2434"], 6);          // 0..5
const GSKY = gradient(["#0b1f4a", "#1d3f7a", "#3a67a8", "#7aa2d4"], 8);           // 6..13
const SNOW = gradient(["#8aa0c4", "#c6d6ec", "#eef4ff", "#ffffff"], 5);           // 14..18
const WOOD = gradient(["#2a130a", "#4f2612", "#7a3e1c", "#a65a2a", "#d08a4a"], 6); // 19..24
const NAMED = ["#e6c35a", "#fff1a8", "#a8302a", "#d8463a", "#6a3a22", "#e8d8b8", "#ffd45a", "#ffb02a",
  "#1c5a2a", "#2f8a3e", "#cfe4ff", "#ffffff", "#8a8a9a", "#5a3a2a"];
// 25 gold, 26 pale gold, 27 roof dark, 28 roof, 29 wall dark, 30 wall, 31 window, 32 window warm,
// 33 fir dark, 34 fir, 35 glass, 36 glint, 37 smoke, 38 door
const pal = palette([...ROOM, ...GSKY, ...SNOW, ...WOOD, ...NAMED]);

const meta = {
  slug: "snow-globe",
  name: "Snow Globe",
  category: "occasions",
  note: "A glass snow globe on a wooden base, holding a tiny lit cottage and a fir tree while snow swirls around them.",
  tags: ["snow", "winter", "christmas", "globe", "holiday", "cozy"],
  cols: 72, rows: 38, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 36, cy = 16, RX = 24, RY = 13;
  const r = rng(9);
  const flakes = Array.from({ length: 150 }, () => [Math.sqrt(r()) * 0.95, r() * TAU, 0.3 + r() * 0.9, r() * TAU, r()]);
  const HOUSE = [
    "      ▄▄█▄      ",
    "     ▄█████▄    ",
    "   ▄█████████▄  ",
    " ▄█████████████▄",
    "  ▓▓▓▓▓▓▓▓▓▓▓▓  ",
    "  ▓WW▓▓▓▓▓▓WW▓  ",
    "  ▓WW▓▓DD▓▓WW▓  ",
    "  ▓▓▓▓▓DD▓▓▓▓▓  ",
  ];
  return (t) => {
    g.clear();
    // the room: dark warm gradient with soft bokeh
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.08 + t * 0.02, y * 0.15, 3);
      const v = clamp(0.25 + (n - 0.5) * 0.9 + (y > 33 ? 0.3 : 0));
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(5, Math.floor(v * 6))]);
    }
    // the globe interior
    const groundY = (x) => cy + 5 + 1.6 * Math.sin(x * 0.17 + 1) + 0.8 * Math.sin(x * 0.41);
    for (let y = cy - RY; y <= cy + RY; y++) for (let x = cx - RX; x <= cx + RX; x++) {
      const d = Math.hypot((x - cx) / RX, (y - cy) / RY);
      if (d >= 1) continue;
      if (y >= groundY(x)) {
        const n = fbm(x * 0.2, y * 0.5, 2);
        const v = clamp(0.55 + (n - 0.5) * 0.7 - (x - cx) / RX * 0.2);
        g.set(x, y, v > 0.5 ? "█" : "▓", KEYS[14 + Math.min(4, Math.floor(v * 5))]);
      } else {
        const v = clamp((y - (cy - RY)) / (2 * RY) * 0.9 + (fbm(x * 0.1, y * 0.2, 2) - 0.5) * 0.3);
        g.set(x, y, SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[6 + Math.min(7, Math.floor(v * 8))]);
      }
    }
    // cottage
    const hx = cx - 15, hy = cy - 1;
    HOUSE.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === " ") continue;
        let co = KEYS[28], ch = c;
        if (j === 0 && i === 9) { co = KEYS[38]; ch = "█"; }        // chimney
        else if (j < 4) co = KEYS[(i + j) % 5 ? 28 : 27];
        if (j === 3 || (j === 2 && i % 3 === 0)) { co = KEYS[17]; ch = j === 3 ? "▀" : "▄"; }  // snow on the roof edge
        if (j >= 4) { co = KEYS[i < 4 ? 29 : 30]; ch = c === "▓" ? "█" : c; }
        if (c === "W") { ch = "█"; co = KEYS[(Math.sin(t * 3 + i) > 0.6) ? 31 : 32]; }
        if (c === "D") { ch = "█"; co = KEYS[38]; }
        g.set(hx + i, hy + j, ch, co);
      }
    });
    g.set(hx + 7, hy + 7, "▀", KEYS[17]);
    // chimney smoke
    for (let k = 0; k < 5; k++) {
      const a = (t * 0.8 + k * 0.2) % 1;
      const sx = hx + 9 + Math.round(Math.sin(a * 6 + t) * 1 + a * 4), sy = hy - 1 - Math.round(a * 6);
      if (Math.hypot((sx - cx) / RX, (sy - cy) / RY) < 0.95) g.set(sx, sy, a < 0.5 ? "▒" : "░", KEYS[37]);
    }
    // fir tree
    const tx = cx + 10, tTop = cy - 6;
    for (let j = 0; j < 11; j++) {
      const w = Math.floor(j * 0.55 + (j % 3) * 0.5);
      for (let i = -w; i <= w; i++) g.set(tx + i, tTop + j, (j % 3 === 2 && Math.abs(i) === w) ? "▀" : "█", KEYS[(j % 3 === 2 && Math.abs(i) === w) ? 16 : i < 0 ? 34 : 33]);
    }
    g.set(tx, tTop - 1, "▲", KEYS[34]); g.set(tx, tTop + 11, "█", KEYS[19]);
    // swirling snow
    for (const [rho, th0, w, ph, s] of flakes) {
      const th = th0 + t * w * (s < 0.5 ? 1 : -0.6);
      const rr = rho * (0.85 + 0.15 * Math.sin(t * 0.7 + ph));
      const x = cx + Math.cos(th) * rr * RX, y = cy + Math.sin(th) * rr * RY * 0.95 + Math.sin(t * 1.3 + ph) * 0.8;
      if (Math.hypot((x - cx) / RX, (y - cy) / RY) >= 0.96 || y >= groundY(Math.floor(x)) - 0.5) continue;
      g.set(x, y, s > 0.8 ? "*" : s > 0.45 ? "•" : "·", KEYS[s > 0.45 ? 36 : 35]);
    }
    // glass rim and highlight
    for (let y = cy - RY - 1; y <= cy + RY; y++) for (let x = cx - RX - 1; x <= cx + RX + 1; x++) {
      const d = Math.hypot((x - cx) / RX, (y - cy) / RY);
      const a = Math.atan2((y - cy) / RY, (x - cx) / RX);
      if (d >= 0.96 && d < 1.06) g.set(x, y, d < 1 ? "▒" : "░", KEYS[35]);
      else if (d > 0.72 && d < 0.84 && a > -2.6 && a < -1.9) g.set(x, y, "░", KEYS[36]);
    }
    // wooden base with a gold band
    for (let y = cy + RY - 1; y < 36; y++) {
      const j = y - (cy + RY - 1);
      const w = 17 + j * 1.3;
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        if (j < 1 && Math.hypot((x - cx) / RX, (y - cy) / RY) < 0.98) continue;
        const u = (x - cx) / w;
        const grain = fbm(x * 0.2, y * 1.5, 2);
        const v = clamp(0.6 - u * 0.35 + (grain - 0.5) * 0.4);
        if (j === 2) g.set(x, y, "▄", KEYS[Math.abs(Math.round((x - cx) - ((t * 14) % 60 - 30))) < 3 ? 26 : 25]);
        else if (j === 3) g.set(x, y, "▀", KEYS[25]);
        else g.set(x, y, SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[19 + Math.min(5, Math.floor(v * 6))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"star-milestone":()=>{
/* star-milestone: a repo star milestone, made to post: a gold star spins in, the count rolls up to it, confetti falls. Your repo, your number. */
const { Grid, palette, clamp, TAU }=lib_kit;

const meta = {
  slug: "star-milestone",
  name: "Star Milestone",
  category: "occasions",
  note: "A gold star spins in, the star count rolls up to your milestone and confetti falls, with your repo name and a thank-you line you can change.",
  tags: ["github", "stars", "milestone", "readme", "celebration", "open-source", "thank-you", "counter"],
  cols: 100, rows: 34, fps: 30,
  loop: 10,  // seconds: exports start at 0 and run the whole story
  params: {
    stars: { label: "Stars", type: "number", default: 100, min: 1, max: 9999999 },
    repo: { label: "Repo", default: "kailashsr38/ascii-magic-art", max: 40 },
    thanks: { label: "Message", default: "Thank you for every star", max: 48 },
  },
  palette: palette([
    "#5a4410", "#8a6414", "#c08a1a", "#e8b423", "#ffd75e", "#fff2b8", // 0-5 star, dark to light
    "#e6edf3", "#8b949e", "#30363d",                                // 6-8 text, muted, borders
    "#ff7b72", "#79c0ff", "#7ee787", "#d2a8ff", "#ffa657", "#f778ba", // 9-e confetti
  ]),
};

/* A bold 6x8 digit font (strokes two pixels wide, so they hold up in the halftone looks),
 * drawn two cells wide per pixel so the digits read upright. */
const FONT = {
  "0": [" #### ", "##  ##", "##  ##", "##  ##", "##  ##", "##  ##", "##  ##", " #### "],
  "1": ["  ##  ", " ###  ", "####  ", "  ##  ", "  ##  ", "  ##  ", "  ##  ", "######"],
  "2": [" #### ", "##  ##", "    ##", "   ## ", "  ##  ", " ##   ", "##    ", "######"],
  "3": ["##### ", "    ##", "    ##", " #### ", "    ##", "    ##", "    ##", "##### "],
  "4": ["   ###", "  ####", " ## ##", "##  ##", "######", "    ##", "    ##", "    ##"],
  "5": ["######", "##    ", "##    ", "##### ", "    ##", "    ##", "##  ##", " #### "],
  "6": ["  ### ", " ##   ", "##    ", "##### ", "##  ##", "##  ##", "##  ##", " #### "],
  "7": ["######", "    ##", "   ## ", "   ## ", "  ##  ", "  ##  ", "  ##  ", "  ##  "],
  "8": [" #### ", "##  ##", "##  ##", " #### ", "##  ##", "##  ##", "##  ##", " #### "],
  "9": [" #### ", "##  ##", "##  ##", "##  ##", " #####", "    ##", "   ## ", " ###  "],
  ",": ["      ", "      ", "      ", "      ", "      ", "  ##  ", "  ##  ", " ##   "],
};
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const ease = (x) => 1 - (1 - clamp(x)) ** 3;
const hash = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

const LOOP = 10;            // seconds: spin in, count up, celebrate, hold
const COUNT = [0.4, 3.0];   // the roll-up window

const makeArtwork = function create(p = {}) {
  const P = meta.params;
  const stars = Math.max(1, Math.round(p.stars ?? P.stars.default));
  const repo = String(p.repo ?? P.repo.default);
  const thanks = String(p.thanks ?? P.thanks.default);
  const g = new Grid(meta.cols, meta.rows), W = meta.cols, H = meta.rows;

  // the star: a 5-point outline in unit space, filled per cell by point-in-polygon
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.42 : 1;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const inside = (x, y, P) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  const SX = 50, SY = 8, R = 7.8; // centre and radius in rows (cells are twice as tall as wide)

  const drawStar = (t, ph) => {
    const pop = ph < 0.6 ? Math.sin(ease(ph / 0.6) * Math.PI * 0.5) * (1 + 0.25 * Math.sin(ease(ph / 0.6) * Math.PI)) : 1;
    // one full turn as it arrives, then a slow sway
    const ang = ph < 1.4 ? (1 - ease(ph / 1.4)) * TAU : Math.sin((t - 1.4) * 0.9) * 0.55;
    const cs = Math.cos(ang), r = R * pop;
    if (r < 0.5) return;
    const face = cs >= 0;
    for (let y = Math.floor(SY - r - 1); y <= SY + r + 1; y++) for (let x = Math.floor(SX - r * 2.2 - 2); x <= SX + r * 2.2 + 2; x++) {
      let hits = 0;
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const u = (x + ox - SX) / (r * 2) / (Math.abs(cs) < 0.08 ? 0.08 : Math.abs(cs)), v = (y + oy - SY) / r;
        if (inside(u, v, pts)) hits++;
      }
      if (!hits) continue;
      // light from the upper left; the back face is the darker gold
      const u = (x - SX) / (r * 2 * Math.max(0.08, Math.abs(cs))), v = (y - SY) / r;
      const lit = clamp(0.62 - u * 0.25 * (face ? 1 : -1) - v * 0.3 + (face ? 0.12 : -0.18), 0, 1);
      const k = face ? Math.round(1 + lit * 4) : Math.round(lit * 2.4);
      g.set(x, y, hits === 4 ? "█" : hits >= 2 ? "▓" : "▒", String(clamp(k, 0, 5)));
    }
  };

  const drawCount = (n) => {
    // two cells a pixel while it fits, one cell for very long counts
    const s = fmt(n), cw = s.length * 14 - 2 <= W - 4 ? 2 : 1, gap = cw + 1;
    const width = s.length * (6 * cw + gap) - gap;
    let x = Math.round((W - width) / 2);
    const y0 = 17;
    for (const ch of s) {
      (FONT[ch] || FONT["0"]).forEach((row, ry) => {
        const k = ry < 3 ? "5" : ry < 6 ? "4" : "3";
        for (let rx = 0; rx < 6; rx++) if (row[rx] === "#") for (let j = 0; j < cw; j++) g.set(x + rx * cw + j, y0 + ry, "█", k);
      });
      x += 6 * cw + gap;
    }
  };

  // the repo pill: "* Star | 100 | owner/repo", sized to its content
  const drawPill = (n) => {
    const count = fmt(n), room = W - 4 - (8 + count.length + 6);
    const name = repo.length > room ? repo.slice(0, Math.max(3, room - 2)) + ".." : repo;
    const inner = ` * Star │ ${count} │ ${name} `, w = inner.length + 2, x = Math.round((W - w) / 2), y = 28;
    g.box(x, y, w, 3, "round", "8");
    g.text(x + 1, y + 1, inner, "6");
    g.text(x + 2, y + 1, "*", "4");
    g.text(x + 9, y + 1, "│", "8"); g.text(x + 12 + count.length, y + 1, "│", "8");
    g.text(x + 11, y + 1, count, "4");
  };

  // confetti: pieces fall the whole loop, tumbling between glyphs
  const CONF = Array.from({ length: 70 }, (_, i) => ({ x: hash(i, 1) * W, v: 3 + hash(i, 2) * 5, ph: hash(i, 3) * H, sw: hash(i, 4) * TAU, c: "9abcde"[i % 6] }));
  const BITS = "▪■▫•";
  // the burst when the count lands
  const BURST = Array.from({ length: 36 }, (_, i) => ({ a: (i / 36) * TAU + hash(i, 5) * 0.2, s: 9 + hash(i, 6) * 14, c: "45abce"[i % 6] }));

  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    // confetti behind everything
    for (let i = 0; i < CONF.length; i++) {
      const c = CONF[i], y = ((c.ph + t * c.v) % (H + 4)) - 2, x = c.x + Math.sin(t * 1.3 + c.sw) * 2;
      g.set(x, y, BITS[Math.floor(t * 4 + i) % BITS.length], c.c);
    }
    drawStar(t, ph);
    // burst of sparks when the count lands
    const b = ph - COUNT[1];
    if (b > 0 && b < 1.4) {
      for (const p of BURST) {
        const d = ease(b / 1.4) * p.s, x = SX + Math.cos(p.a) * d * 2, y = SY + Math.sin(p.a) * d;
        g.set(x, y, b < 0.5 ? "*" : b < 0.95 ? "+" : "·", p.c);
      }
    }
    const n = Math.round(stars * ease((ph - COUNT[0]) / (COUNT[1] - COUNT[0])));
    drawCount(Math.max(0, n));
    const label = "S T A R S";
    g.text(Math.round((W - label.length) / 2), 26, label, "7");
    drawPill(Math.max(0, n));
    const msg = thanks.length > W - 4 ? thanks.slice(0, W - 6) + ".." : thanks;
    g.text(Math.round((W - msg.length) / 2), 32, msg, "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"valentine-hearts":()=>{
/* valentine-hearts: shaded hearts of every size floating up through a warm rose haze. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, fract }=lib_kit;

const BG = gradient(["#1e0410", "#3e0a20", "#66122f", "#8e1e40", "#b8344f"], 10);  // 0..9
const RED = gradient(["#5a0414", "#a80a2a", "#e0203e", "#ff5a6a", "#ffb0b8", "#fff0f2"], 8); // 10..17
const PINK = gradient(["#5a1438", "#a82a6a", "#e8509a", "#ff8ac0", "#ffd0e6", "#fff4fa"], 8); // 18..25
const pal = palette([...BG, ...RED, ...PINK]);

const meta = {
  slug: "valentine-hearts",
  name: "Valentine Hearts",
  category: "occasions",
  note: "Shaded red and pink hearts of every size float upwards and sway through a warm rose haze.",
  tags: ["valentine", "love", "hearts", "romantic", "wallpaper", "hero"],
  cols: 80, rows: 32, fps: 20,
  palette: pal,
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(14);
  const hearts = Array.from({ length: 13 }, (_, i) => ({
    s: 1.6 + r() * 4.8, x: 4 + r() * (cols - 8), ph: r(), sp: 0, sw: r() * 6.28, fam: r() < 0.55 ? 10 : 18,
  })).sort((a, b) => a.s - b.s);
  hearts.forEach((h) => (h.sp = 0.05 + 0.05 * (h.s / 6)));    // bigger, nearer hearts rise faster
  const tiny = Array.from({ length: 34 }, () => [r() * cols, r(), 0.04 + r() * 0.05, r() * 6.28, r() < 0.5 ? 10 : 18]);
  return (t) => {
    g.clear();
    // rose haze with soft bokeh
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.06, y * 0.13 - t * 0.12, 3);
      const v = clamp(0.2 + (1 - y / rows) * 0.25 + (n - 0.5) * 0.6);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[Math.min(9, Math.floor(v * 10))]);
    }
    for (const [x0, ph, sp, sw, fam] of tiny) {
      const y = rows + 2 - fract(t * sp + ph) * (rows + 4);
      const x = x0 + Math.sin(t * 1.3 + sw) * 2;
      g.set(x, y, Math.sin(t * 3 + sw) > 0 ? "♥" : "•", KEYS[fam + 3 + (Math.sin(t * 2 + sw) > 0.5 ? 1 : 0)]);
    }
    for (const h of hearts) {
      const travel = rows + h.s * 3;
      const cy = rows + h.s * 1.5 - fract(t * h.sp + h.ph) * travel;
      const cx = h.x + Math.sin(t * 0.9 + h.sw) * 2.5;
      const sx = h.s * 2.1, sy = h.s;
      const near = clamp(h.s / 6);
      for (let y = Math.floor(cy - sy * 1.3); y <= Math.ceil(cy + sy * 1.3); y++) {
        if (y < 0 || y >= rows) continue;
        for (let x = Math.floor(cx - sx * 1.3); x <= Math.ceil(cx + sx * 1.3); x++) {
          const u = (x - cx) / sx, w = -(y - cy) / sy + 0.15;
          const a = u * u + w * w - 1;
          const f = a * a * a - u * u * w * w * w;
          if (f > 0) continue;
          const depth = clamp(-f * 6);
          const lit = clamp(0.35 + depth * 0.35 - u * 0.25 + w * 0.2 + (Math.hypot(u + 0.45, w - 0.45) < 0.25 ? 0.4 : 0));
          const lv = Math.min(7, Math.floor(lit * 6 * (0.6 + 0.4 * near) + 1));
          g.set(x, y, depth < 0.05 ? "▓" : "█", KEYS[h.fam + lv]);
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
