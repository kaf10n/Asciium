// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"bat-cave-dusk":()=>{
/* bat-cave-dusk: a colony of bats pouring out of a cliff cave at dusk in a long swirling ribbon. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#140c2a", "#2a1440", "#4a1e52", "#7a2e58", "#b44a5a", "#e87a52", "#ffb45a"], 14));
const MOON = add(["#fff4d4", "#e8d8b0"]);
const ROCK = add(gradient(["#0a0610", "#160e1e", "#24182c", "#34243a"], 6));
const CAVE = add(["#020104", "#0a0610"]);
const TREE = add(["#06040a", "#100a16"]);
const BAT = add(["#05030a", "#1a1020", "#3a2a40"]);

const meta = {
  slug: "bat-cave-dusk",
  name: "Bats Leaving the Cave",
  category: "animals",
  note: "At dusk a colony of bats pours from a cave in the cliff and streams into the orange sky in a long swirling ribbon.",
  tags: ["bats", "dusk", "cave", "halloween", "animals", "wallpaper"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(P),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CX = 24, CY = 20;
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(y / rows * 1.05 + (x / cols) * 0.12);
    let ch = "█", co = KEYS[SKY + Math.min(13, Math.floor(v * 14))];
    const md = Math.hypot((x - 78) / 2, y - 6);
    if (md < 3) co = KEYS[MOON + (md > 2.3 ? 1 : 0)];
    // the cliff on the left
    const cliffEdge = 40 - y * 0.25 + (fbm(y * 0.2, 1, 3, 2) - 0.5) * 8;
    const top = 9 + (fbm(x * 0.06, 3, 3, 4)) * 5;
    if (x < cliffEdge && y > top - (x < 10 ? 3 : 0)) {
      const n = fbm(x * 0.15, y * 0.3, 3, 7);
      ch = n > 0.55 ? "▓" : "█"; co = KEYS[ROCK + Math.min(5, Math.floor(n * 6 + (x / cliffEdge) * 1.5))];
      const cd = Math.hypot((x - CX) / 6.5, (y - CY) / 3.6);
      if (cd < 1 + (noise2(x * 0.4, y * 0.6, 9) - 0.5) * 0.3) { ch = "█"; co = KEYS[CAVE + (cd > 0.85 ? 1 : 0)]; }
    }
    // tree line along the bottom
    const th = 25.5 + Math.abs((x % 6) - 2.5) * 1.1 + noise2(x * 0.15, 2, 5) * 2.5;
    if (y > th && x > 20) { ch = "█"; co = KEYS[TREE + ((x + y) % 3 === 0 ? 1 : 0)]; }
    bg.push([ch, co]);
  }
  const N = 170;
  const R = rng(21);
  const bats = Array.from({ length: N }, (_, i) => ({ off: R() * 9, lane: (R() - 0.5) + (R() - 0.5) * 0.6, lane2: R() - 0.5, ph: R() * TAU, sp: 0.85 + R() * 0.3 }));
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    for (const b of bats) {
      const a = (((t * 0.11 * b.sp + b.off / 9) % 1) + 1) % 1;
      // ribbon: out of the cave, curling up and away to the upper right
      const s = a * 1.15;
      const rx = CX + 4 + s * 76 + Math.sin(s * 6 + t * 0.4) * 5 * s;
      const ry = CY - s * 13 - Math.sin(s * 3.2) * 5 + Math.cos(s * 6 + t * 0.5) * 3 * s;
      const spread = 1.2 + s * 7;
      const x = rx + b.lane * spread * 2.2 + Math.sin(t * 2 + b.ph) * 0.8;
      const y = ry + b.lane2 * spread * 1.1 + Math.cos(t * 2.3 + b.ph) * 0.5;
      if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
      const flap = Math.floor(t * 12 + b.ph * 3) % 2;
      const near = s < 0.12 && b.ph < 2.5;
      if (near) {
        g.text(Math.round(x) - 1, Math.round(y), flap ? "\\▼/" : "▄▼▄", KEYS[BAT + (s < 0.1 ? 2 : 0)]);
      } else g.set(x, y, flap ? "v" : "w", KEYS[BAT + (s > 0.9 ? 2 : s > 0.6 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bee-flight":()=>{
/* bee-flight: bumblebees buzzing from flower to flower over a sunny meadow, hovering at each bloom. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU, smooth, lerp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#3a86d4", "#6aa8e4", "#a2cef0", "#dcf0fa"], 8));
const CLOUD = add(["#ffffff", "#e8f0f8"]);
const HILL = add(gradient(["#5a9a44", "#7ab450", "#9cc864"], 3));
const GRASS = add(gradient(["#1a4a14", "#2a6a1e", "#3e8a28", "#5aa834", "#7ec448"], 8));
const PET = add(["#e8406a", "#f6a020", "#a85ae0", "#ffffff", "#ff7ab0", "#f04a3a"]);
const PETD = add(["#a82848", "#b8701a", "#7038a8", "#c8c8d8", "#c84a80", "#b02a20"]);
const CEN = add(["#f6c81a", "#6a3a10"]);
const BEE = add(["#f8c818", "#1a1208", "#e4f4ff", "#ffe680"]);
const TRAIL = add(["#fff4c0"]);

const meta = {
  slug: "bee-flight",
  name: "Busy Bees",
  category: "animals",
  note: "Bumblebees buzz from flower to flower over a sunny meadow, hovering at each bloom before zipping to the next.",
  tags: ["bees", "insects", "flowers", "spring", "garden", "hero"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const HOP = 3.2;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const gy = 22;
  const flowers = [[12, 17, 0, 3.2], [30, 13, 1, 3.8], [49, 18, 2, 3.4], [66, 12, 4, 3.9], [84, 16, 5, 3.3], [40, 22, 3, 2.6], [74, 22, 0, 2.6]];
  const r = rng(8);
  const bees = [
    { order: [0, 1, 2, 3, 4, 3, 2, 1], off: 0 },
    { order: [3, 4, 6, 2, 5, 1, 0, 1], off: 1.3 },
    { order: [5, 2, 3, 6, 4, 2, 1, 0], off: 2.4 },
  ];
  const at = (b, t) => {
    const tt = t + b.off * 3;
    const n = b.order.length;
    const i = Math.floor(tt / HOP), f = (tt / HOP) - i;
    const A = flowers[b.order[((i % n) + n) % n]], B = flowers[b.order[(((i + 1) % n) + n) % n]];
    const hover = 0.35;
    if (f < hover) return [A[0] + Math.sin(tt * 5) * 1.2, A[1] - 3.5 + Math.sin(tt * 9) * 0.4, B[0] >= A[0] ? 1 : -1];
    const u = smooth((f - hover) / (1 - hover));
    const x = lerp(A[0], B[0], u) + Math.sin(u * TAU * 2) * 2;
    const y = lerp(A[1] - 3.5, B[1] - 3.5, u) - Math.sin(u * Math.PI) * 5 + Math.sin(tt * 7) * 0.5;
    return [x, y, B[0] >= A[0] ? 1 : -1];
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < gy; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.15 + (y / gy) * 0.85);
      const c = fbm(x * 0.04 + t * 0.03, y * 0.25, 3, 5);
      if (c > 0.63 && y < 8) g.set(x, y, c > 0.68 ? "█" : "▓", KEYS[CLOUD + (c > 0.66 ? 0 : 1)]);
      else g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(7, Math.floor(v * 8))]);
    }
    for (let x = 0; x < cols; x++) {
      const h = gy - 4 - Math.floor(fbm(x * 0.04, 2, 3, 2) * 4);
      for (let y = h; y < gy; y++) g.set(x, y, "█", KEYS[HILL + Math.min(2, y - h)]);
    }
    for (let y = gy; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.6 + Math.sin(t * 1.2 + y) * 0.3, y * 0.9, 4);
      g.set(x, y, n > 0.6 ? "/" : n > 0.42 ? "|" : n > 0.28 ? "\\" : "▓", KEYS[GRASS + Math.min(7, Math.floor(n * 5 + (y - gy) * 0.3))]);
    }
    for (const [fx, fy, k, rad] of flowers) {
      const sw = Math.sin(t * 1.3 + fx) * 0.5;
      for (let y = Math.ceil(fy + rad * 0.5); y < rows; y++) g.set(fx + sw * (rows - y) / rows, y, "|", KEYS[GRASS + 3]);
      g.text(fx - 2, Math.round(fy + rad * 0.5 + 3), "\\", KEYS[GRASS + 4]); g.text(fx - 3, Math.round(fy + rad * 0.5 + 2), "▄", KEYS[GRASS + 4]);
      g.text(fx + 2, Math.round(fy + rad * 0.5 + 4), "/", KEYS[GRASS + 4]); g.text(fx + 3, Math.round(fy + rad * 0.5 + 3), "▄", KEYS[GRASS + 4]);
      const cx = fx + sw;
      for (let y = Math.floor(fy - rad * 0.6); y <= fy + rad * 0.6; y++) for (let x = Math.floor(cx - rad * 2); x <= cx + rad * 2; x++) {
        const dx = (x - cx) / 2, dy = (y - fy) * 1.7;
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const ang = Math.atan2(dy, dx);
        const petal = Math.cos(ang * 6) * 0.25 + 0.75;
        if (d < rad * 0.32) g.set(x, y, d < rad * 0.18 ? "●" : "█", KEYS[CEN + (d < rad * 0.18 ? 1 : 0)]);
        else if (d < rad * petal) g.set(x, y, "█", KEYS[(d > rad * petal * 0.8 ? PETD : PET) + k]);
      }
    }
    for (const b of bees) {
      for (let k = 1; k <= 10; k++) {
        const [px, py] = at(b, t - k * 0.07);
        if (k % 2 === 0) g.set(px, py + 1, "·", KEYS[TRAIL]);
      }
      const [x, y, d] = at(b, t);
      const xi = Math.round(x), yi = Math.round(y);
      const up = Math.floor(t * 30) % 2 === 0;
      g.text(xi - 1, yi - 1, up ? "▀▀" : "▄▄", KEYS[BEE + 2]);
      const body = d > 0 ? [[-3, "-", 1], [-2, "█", 0], [-1, "█", 1], [0, "█", 0], [1, "█", 1], [2, "●", 1]] : [[-2, "●", 1], [-1, "█", 1], [0, "█", 0], [1, "█", 1], [2, "█", 0], [3, "-", 1]];
      for (const [dx, ch, k] of body) {
        g.set(xi + dx, yi, ch, KEYS[BEE + k]);
        if (ch === "█") g.set(xi + dx, yi + 1, "▀", KEYS[BEE + k]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"butterfly":()=>{
/* butterfly: an orange and black butterfly flapping along a looping path over a flower garden. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#4a8ad4", "#7ab0e4", "#aed0f0", "#dcecf8"], 10));
const HILL = add(gradient(["#4a8a3a", "#6aa648", "#8cc05a"], 4));
const GRASS = add(gradient(["#1a4a14", "#2a6a1e", "#3e8a28", "#5aa834"], 6));
const WING = add(gradient(["#b84a08", "#e06a10", "#f68a1e", "#ffae3a", "#ffcc6a"], 8));
const INK = add(["#140c08", "#2a1a10"]);
const SPOT = add(["#fff6e0"]);
const FLOW = add(["#e84a6a", "#f6d040", "#b06ae0", "#ffffff", "#f48a3a", "#ff7ab4"]);
const TRAIL = add(["#e8f0ff"]);

const meta = {
  slug: "butterfly",
  name: "Butterfly",
  category: "animals",
  note: "An orange and black butterfly flaps its patterned wings along a looping path above a flower garden.",
  tags: ["butterfly", "insect", "garden", "spring", "summer", "hero"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(30);
  const meadow = 25;
  const flowers = Array.from({ length: 22 }, () => [Math.floor(r() * cols), meadow + 1 + Math.floor(r() * 7), Math.floor(r() * 6), r() * TAU]);
  const S = 7.6;
  const lobes = [[0.58, -0.38, 0.62, 0.46, -0.35], [0.42, 0.42, 0.44, 0.4, 0.3]];
  const pos = (t) => [48 + Math.sin(t * 0.42) * 24 + Math.sin(t * 1.1) * 4, 14 + Math.sin(t * 0.84) * 2.5 + Math.cos(t * 0.5) * 1];
  return (t) => {
    g.clear();
    for (let y = 0; y < meadow; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.04 + t * 0.04, y * 0.2, 3, 2);
      const v = clamp(0.15 + (y / meadow) * 0.8 + (c > 0.62 ? 0.25 : 0));
      g.set(x, y, c > 0.62 ? "▓" : SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]);
    }
    for (let x = 0; x < cols; x++) {
      const h = meadow - 3 - Math.floor(fbm(x * 0.04, 3, 3, 3) * 4);
      for (let y = h; y < meadow; y++) g.set(x, y, "█", KEYS[HILL + Math.min(3, y - h)]);
    }
    for (let y = meadow; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.5 + Math.sin(t + y) * 0.2, y * 0.8, 4);
      g.set(x, y, n > 0.6 ? "/" : n > 0.4 ? "|" : n > 0.25 ? "\\" : "▓", KEYS[GRASS + Math.min(5, Math.floor(n * 4 + (y - meadow) * 0.2))]);
    }
    for (const [fx, fy, k, ph] of flowers) {
      const sw = Math.round(Math.sin(t * 1.5 + ph) * 0.6);
      g.set(fx + sw, fy, "@", KEYS[FLOW + 1]);
      g.set(fx + sw - 1, fy, "(", KEYS[FLOW + k]); g.set(fx + sw + 1, fy, ")", KEYS[FLOW + k]);
      g.set(fx + sw, fy - 1, "▄", KEYS[FLOW + k]); g.set(fx + sw, fy + 1, "▀", KEYS[FLOW + k]);
      g.set(fx, fy + 2, "|", KEYS[GRASS + 4]);
    }
    for (let k = 1; k < 26; k++) {
      const [tx, ty] = pos(t - k * 0.09);
      if (k % 3 === 0) g.set(tx, ty + 3, "·", KEYS[TRAIL]);
    }
    const [bx, by0] = pos(t);
    const flapA = Math.sin(t * 9);
    const flap = 0.12 + 0.88 * Math.abs(flapA);
    const by = by0 - flapA * 0.6;
    const W = Math.ceil(S * 2.4 * 1.15);
    for (let y = Math.floor(by - S); y <= by + S; y++) for (let x = Math.floor(bx - W); x <= bx + W; x++) {
      const side = x < bx ? -1 : 1;
      const u = Math.abs(x - bx) / (2 * S * flap), v = (y - by) / S;
      if (u > 1.25) continue;
      let inside = 0, edge = 1, lobeI = 0;
      lobes.forEach(([cx, cy, rx, ry, rot], i) => {
        const dx = u - cx, dy = v - cy;
        const ca = Math.cos(rot), sa = Math.sin(rot);
        const ex = (dx * ca + dy * sa) / rx, ey = (-dx * sa + dy * ca) / ry;
        const d = Math.hypot(ex, ey);
        if (d < 1 && (!inside || d < edge)) { inside = 1; edge = d; lobeI = i; }
      });
      if (!inside) continue;
      const ang = Math.atan2(v, u);
      const vein = Math.abs(Math.sin(ang * 4.5 + lobeI)) < 0.16 && edge > 0.3;
      const border = edge > 0.7;
      const spot = border && edge > 0.76 && edge < 0.9 && noise2(x * 0.9, y * 1.7, 5) > 0.62;
      if (spot) g.set(x, y, "●", KEYS[SPOT]);
      else if (border || vein) g.set(x, y, "█", KEYS[INK + (border ? 0 : 1)]);
      else {
        const lit = clamp(0.62 - edge * 0.45 - v * 0.15 + flap * 0.1 - lobeI * 0.12);
        g.set(x, y, "█", KEYS[WING + Math.min(7, Math.floor(lit * 8))]);
      }
    }
    for (let y = Math.round(by - 3); y <= by + 4; y++) g.set(bx, y, y < by - 1 ? "●" : "█", KEYS[INK + 1]);
    g.set(bx - 1, by - 4, "\\", KEYS[INK]); g.set(bx + 1, by - 4, "/", KEYS[INK]);
    g.set(bx - 2, by - 5, "●", KEYS[INK]); g.set(bx + 2, by - 5, "●", KEYS[INK]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"chameleon-fly":()=>{
/* chameleon-fly: a chameleon on a branch tracks a buzzing fly with its turret eye, then snaps it up with its tongue. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const JUNG = add(gradient(["#04140c", "#0a2414", "#123a1e", "#1e5228", "#2e6a32", "#467e3a"], 12));
const LEAF = add(gradient(["#0e3a14", "#1a5a1e", "#2e7e2a", "#4ea23a"], 6));
const BARK = add(gradient(["#2a1608", "#4a2a12", "#6e4420", "#8e5e30"], 6));
const SKIN = add(gradient(["#0e4a1a", "#1a7a2a", "#34a83a", "#6ad04a", "#b4f06a"], 10));
const STRIPE = add(["#d4c83a", "#f4e86a", "#2a8a8a"]);
const EYE = add(["#f4d23a", "#0a0a0a", "#ffffff"]);
const TONGUE = add(["#e85a7a", "#ff9ab0"]);
const FLY = add(["#2a2a30", "#5a5a64", "#c8e4ff", "#8ab0d0"]);

const meta = {
  slug: "chameleon-fly",
  name: "Chameleon and the Fly",
  category: "animals",
  note: "A green chameleon grips a jungle branch, swivels its turret eye after a buzzing fly and catches it with one lightning flick of its tongue.",
  tags: ["chameleon", "lizard", "jungle", "insect", "animals", "funny"],
  cols: 90, rows: 30, fps: 30,
  palette: palette(P),
};

const PER = 8;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const n = fbm(x * 0.05, y * 0.1, 4, 6);
    const leaf = noise2(x * 0.18, y * 0.36, 12);
    const v = clamp(0.1 + n * 0.8 + (leaf > 0.7 ? 0.25 : 0));
    bg.push([leaf > 0.7 ? "▓" : v > 0.5 ? "▒" : "░", KEYS[JUNG + Math.min(11, Math.floor(v * 12))]]);
  }
  const branchY = (x) => 21 + (x - 45) * -0.06 + Math.sin(x * 0.15) * 0.4;
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) fn(x, y, dx, dy);
    }
  };
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const breathe = Math.sin(t * 1.4) * 0.15;
    // a hanging leaf cluster on the right swaying
    for (let k = 0; k < 5; k++) {
      const lx = 78 + k * 3 + Math.sin(t * 0.8 + k) * 1.2, ly = 3 + k * 2.2;
      ell(lx, ly, 5, 1.6, (x, y, dx, dy) => g.set(x, y, Math.abs(dy) < 0.2 ? "▒" : "█", KEYS[LEAF + Math.min(5, Math.floor(clamp(0.6 - dy * 0.4 + dx * 0.2) * 6))]));
    }
    // branch
    for (let x = 0; x < cols; x++) {
      const by = branchY(x);
      for (let j = -1; j <= 1; j++) {
        const n = noise2(x * 0.3, j, 3);
        g.set(x, by + j, j === -1 ? "▄" : n > 0.6 ? "▓" : "█", KEYS[BARK + (j === -1 ? 4 : j === 0 ? 3 + (n > 0.5 ? 1 : 0) : 1)]);
      }
      if (x % 11 === 4) g.set(x, by + 2, "▀", KEYS[BARK]);
    }
    // fly path and catch timeline
    const p = ((t % PER) + PER) % PER;
    let fx = 70 + Math.sin(t * 1.9) * 8 + Math.sin(t * 4.3) * 2, fy = 9 + Math.sin(t * 3.8) * 3 + Math.cos(t * 1.3) * 2;
    if (p > 6.6) { const u = (p - 6.6) / 1.4; fx = cols + 2 - u * (cols + 2 - fx); fy = fy - (1 - u) * 4; }
    const mx = 59, my = 15.8;
    let tongue = 0, flyOn = p < 5.25 || p > 6.6;
    if (p >= 5 && p < 5.25) tongue = smooth((p - 5) / 0.25);
    else if (p >= 5.25 && p < 5.6) tongue = 1 - smooth((p - 5.25) / 0.35);
    const tx = mx + (fx - mx) * tongue, ty = my + (fy - my) * tongue;
    // tail spiral under the branch
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const a = u * TAU * 1.6;
      const r = 6 * (1 - u * 0.85);
      const x = 22 - Math.sin(a) * r * 1.6 - u * 2, y = 21.5 + (1 - Math.cos(a)) * r * 0.55 - u * 0.5;
      const th = 1.6 * (1 - u * 0.7);
      for (let k = -th; k <= th; k += 0.6) g.set(x + k * 0.5, y + k * 0.5, "█", KEYS[SKIN + Math.min(9, Math.floor(clamp(0.6 - k * 0.2) * 8) - (Math.floor(u * 14) % 2 ? 1 : 0))]);
    }
    // legs gripping
    for (const [lx, sw] of [[27, 0.3], [33, -0.2], [43, 0.2], [48, -0.3]]) {
      const by = branchY(lx);
      g.line(lx, 18.5, lx + sw * 3, by - 1, "█", KEYS[SKIN + 2]);
      g.text(lx + sw * 3 - 1, by - 1, "▄█▄", KEYS[SKIN + 1]);
    }
    // body
    const bx = 36, byy = 15.5 + breathe;
    ell(bx, byy, 13, 4.2 + breathe, (x, y, dx, dy) => {
      const dd = dx * dx + dy * dy;
      const stripe = Math.sin(x * 0.6) > 0.75 && dy > -0.5 && dd < 0.8;
      const dots = noise2(x * 0.9, y * 1.6, 7) > 0.74;
      const v = clamp(0.55 - dy * 0.3);
      g.set(x, y, dots ? "▓" : "█", dd > 0.78 ? KEYS[SKIN + 1] : stripe ? KEYS[STRIPE + (dy < 0 ? 1 : 0)] : KEYS[SKIN + Math.min(9, Math.floor(v * 10) - (dots ? 2 : 0))]);
    });
    for (let x = bx - 11; x <= bx + 10; x += 2) g.set(x, byy - 4.2 - breathe - Math.sin((x - bx + 11) / 21 * Math.PI) * 0.5, "▲", KEYS[SKIN + 1]);
    // head: casque on top, long jaw toward the snout
    for (let x = 46; x <= 60; x++) {
      const u = (x - 46) / 14;
      const top = 10.5 + u * 4.6 - Math.sin(u * Math.PI) * 0.4, bot = 18.5 - u * 2.8;
      for (let y = Math.floor(top); y <= bot; y++) {
        const edge = y === Math.floor(top) || y >= Math.floor(bot);
        const jaw = y > bot - 1.6;
        g.set(x, y, "█", KEYS[edge ? SKIN + 1 : jaw ? SKIN + 7 : SKIN + 5 + Math.floor((1 - u) * 2)]);
      }
    }
    g.line(50, 16.8, 60, 15.6, "▀", KEYS[SKIN]);
    // turret eye follows the fly
    const ex = 53, ey = 13.6;
    ell(ex, ey, 3, 1.9, (x, y, dx, dy) => g.set(x, y, dx * dx + dy * dy > 0.55 ? "▓" : "█", KEYS[dx * dx + dy * dy > 0.55 ? SKIN + 2 : SKIN + 9]));
    const ang = Math.atan2((fy - ey) * 2, fx - ex);
    g.set(ex + Math.cos(ang) * 1.2, ey + Math.sin(ang) * 0.6, "●", KEYS[EYE + 1]);
    g.set(ex + Math.cos(ang) * 1.2 - 1, ey + Math.sin(ang) * 0.6, "▐", KEYS[EYE]);
    // tongue
    if (tongue > 0) {
      g.line(mx, my, tx, ty, "━", KEYS[TONGUE]);
      g.text(Math.round(tx) - 1, Math.round(ty), "█●", KEYS[TONGUE + 1]);
    }
    if (p >= 5.6 && p < 6.6) g.set(mx - 1, my + (Math.floor(p * 8) % 2 ? 0.6 : 0), "▄", KEYS[SKIN]);
    // the fly
    if (flyOn || tongue > 0) {
      const x = tongue > 0 && p >= 5.25 ? tx : fx, y = tongue > 0 && p >= 5.25 ? ty : fy;
      const w = Math.floor(t * 30) % 2;
      g.set(x, y, "●", KEYS[FLY]);
      g.set(x + 1, y, "▪", KEYS[FLY + 1]);
      g.text(x - 2, y - 1, w ? "\\\\ //" : "== ==", KEYS[FLY + 2]);
      if (flyOn && tongue === 0) for (let k = 1; k <= 3; k++) g.set(x - Math.cos(t * 1.9) * k * 1.5, y - Math.cos(t * 3.8) * k * 0.4, "·", KEYS[FLY + 3]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"flock-of-birds":()=>{
/* flock-of-birds: a starling murmuration folding and stretching across a sunset sky over a still lake. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const P = [];
const grp = (hexes) => {
  const o = P.length, n = hexes.length;
  P.push(...hexes);
  return (v) => KEYS[o + (v <= 0 ? 0 : v >= 1 ? n - 1 : Math.floor(v * n))];
};
const SKY = grp(gradient(["#3a2466", "#6a3080", "#a83e7c", "#de5a6c", "#f78a4e", "#ffb65a", "#ffe08e"], 16));
const WATER = grp(gradient(["#1c1438", "#3a2458", "#6e3466", "#b04e68", "#e47e56", "#ffb466"], 10));
const SUN = grp(["#ffd27a", "#fff0b8", "#fffbe8"]);
const HILL = grp(["#8a3e6e", "#9c4a72"]);
const TREE = grp(["#140a1a", "#221228"]);
const BIRD = grp(["#100810", "#2a1424"]);

const meta = {
  slug: "flock-of-birds",
  name: "Murmuration",
  category: "animals",
  note: "Hundreds of starlings fold and stretch as one across a sunset sky over a still lake, while a few birds flap past close by.",
  tags: ["birds", "flock", "sunset", "nature", "hero", "wallpaper"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(P),
};

// quadrant glyphs indexed by which quarters stay lit: 1 top left, 2 top right, 4 bottom left, 8 bottom right
const QUAD = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";
const HZ = 27;                 // horizon / water line
const SX = 72, SR = 6;         // the setting sun

// near birds as pixel art (two pixels per cell across, two down)
const SPRITES = [
  ["X...............X", ".XX...........XX.", "...XX.......XX...", ".....XX.X.XX.....", ".......XXX.......", "........X........"],
  [".................", ".................", "XXXXXX.....XXXXXX", "......XXXXX......", ".......XXX.......", "........X........"],
  [".................", ".................", ".......XXX.......", ".....XX.X.XX.....", "...XX.......XX...", ".XX...........XX."],
].map((rows) => rows.flatMap((row, y) => [...row].map((c, x) => (c === "X" ? [x, y] : null)).filter(Boolean)));
// a far bird is three pixels: wings up, level, wings down
const TINY = [[[0, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [2, 0]], [[1, 0], [0, 1], [2, 1]]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(41);
  const PW = cols * 2, PH = rows * 2;
  const ink = new Uint8Array(PW * PH);
  const dot = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < PW && y < HZ * 2) ink[x + y * PW] = 1; };

  const N = 440;
  const birds = Array.from({ length: N }, () => {
    const a = r() * TAU, d = Math.pow(r(), 0.65);
    return { u: Math.cos(a) * d, v: Math.sin(a) * d, ph: r() * TAU, fl: 5 + r() * 5 };
  });
  // a tree line of rounded crowns along the far shore
  const tree = new Float32Array(cols);
  for (let x = 0; x < cols; x++) tree[x] = 0.4 + fbm(x * 0.3, 3, 2, 12) * 0.6;
  for (let c = 0; c < 24; c++) {
    const px = r() * cols, rad = 1.5 + r() * 3, ht = 0.8 + r() * 2;
    if (Math.abs(px - SX) < 10) continue;
    for (let x = Math.floor(px - rad); x <= px + rad; x++) {
      if (x < 0 || x >= cols) continue;
      const q = 1 - ((x - px) / rad) ** 2;
      if (q > 0) tree[x] = Math.max(tree[x], ht * Math.sqrt(q) + 0.6);
    }
  }
  const hill = Array.from({ length: cols }, (_, x) => 1 + fbm(x * 0.05, 7, 3, 4) * 3 - Math.exp(-(((x - SX) / 12) ** 2)) * 1.5);
  const near = [
    { y: 3, sp: 9, off: 0, ph: 0, big: true },
    { y: 17, sp: 7, off: 30, ph: 1.7, big: true },
    { y: 6, sp: 6, off: 70, ph: 3.1 },
    { y: 9, sp: 6, off: 78, ph: 2.2 },
  ];

  return (t) => {
    g.clear();
    // sky: a smooth sunset gradient, warmest around the sun, with faint long cloud streaks
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const sd = Math.hypot((x - SX) * 0.5, (y - HZ) * 1.1);
      const glow = Math.exp(-sd / 11);
      const streak = fbm(x * 0.02 - t * 0.02, y * 0.7, 3, 31);
      const v = clamp((y / HZ) ** 1.2 * 0.88 + glow * 0.3 + (streak > 0.6 ? 0.08 : 0) + (fbm(x * 0.05, y * 0.3, 2, 2) - 0.5) * 0.06);
      g.set(x, y, "█", SKY(v));
    }
    for (let y = HZ - SR; y < HZ; y++) for (let x = SX - SR * 2; x <= SX + SR * 2; x++) {
      const d = Math.hypot((x - SX) / 2, y - HZ + 0.5) / SR;
      if (d < 1) g.set(x, y, "█", SUN(d < 0.6 ? 2 : d < 0.85 ? 1 : 0));
    }
    for (let x = 0; x < cols; x++) {
      for (let y = Math.round(HZ - hill[x]); y < HZ; y++) g.set(x, y, "█", HILL(y > HZ - 2 ? 1 : 0));
      const top = HZ - tree[x];
      for (let y = Math.floor(top); y < HZ; y++) g.set(x, y, y === Math.floor(top) && top % 1 > 0.5 ? "▄" : "█", TREE(1));
    }

    // the murmuration, drawn at two pixels per cell so each bird keeps its shape
    ink.fill(0);
    const cx = 42 + Math.sin(t * 0.19) * 14 + Math.sin(t * 0.47) * 3;
    const cy = 10.5 + Math.sin(t * 0.29 + 1) * 1.5;
    const W = 26 + Math.sin(t * 0.37) * 9;
    const Hh = 5 + Math.sin(t * 0.43 + 2) * 1.5;
    const rot = Math.sin(t * 0.23) * 0.3;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const hook = Math.sin(t * 0.31 + 0.5);
    for (let i = 0; i < N; i++) {
      const b = birds[i];
      let dx = b.u * W + Math.sin(b.v * 3 + t * 1.1) * 4;
      let dy = b.v * Hh + Math.sin(b.u * 2.6 + t * 0.8) * 2.5 - (b.u > 0 ? b.u * b.u * hook * 4 : 0);
      dx += Math.sin(t * 2.1 + b.ph) * 0.8; dy += Math.cos(t * 1.7 + b.ph * 1.3) * 0.4;
      const x = cx + dx * cr - dy * 2 * sr, y = cy + dx * sr * 0.5 + dy * cr;
      const f = Math.sin(t * b.fl + b.ph);
      const shape = TINY[f > 0.35 ? 0 : f < -0.35 ? 2 : 1];
      const px = Math.round(x * 2), py = Math.round(y * 2);
      for (const [ox, oy] of shape) dot(px + ox, py + oy);
    }
    for (const n of near) {
      const x = ((t * n.sp + n.off) % (cols + 24)) - 12;
      const y = n.y + Math.sin(t * 1.3 + n.ph) * 1.2;
      const f = Math.floor((t * 3.2 + n.ph) % 4);
      const sp = SPRITES[f === 3 ? 1 : f];
      const px = Math.round(x * 2), py = Math.round(y * 2);
      for (const [ox, oy] of sp) if (n.big || (ox % 2 === 0 && oy % 2 === 0)) dot(px + (n.big ? ox : ox / 2), py + (n.big ? oy : oy / 2));
    }
    // turn inked pixels into quadrant glyphs over the sky colour
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const p = x * 2 + y * 2 * PW;
      const m = ink[p] | (ink[p + 1] << 1) | (ink[p + PW] << 2) | (ink[p + PW + 1] << 3);
      if (!m) continue;
      const lit = 15 & ~m;
      if (lit === 0) g.set(x, y, "█", BIRD(0));
      else g.set(x, y, QUAD[lit]);
    }

    // the lake: the sky mirrored and rippled, a glittering sun path, the trees reflected dark
    for (let y = HZ; y < rows; y++) {
      const dpt = (y - HZ) / (rows - HZ);
      for (let x = 0; x < cols; x++) {
        const w = Math.sin(x * 0.3 + y * 2.1 - t * 1.4) + Math.sin(x * 0.09 - y * 1.3 + t * 0.8);
        const my = HZ - 1 - (y - HZ);
        const rx = clamp(Math.round(x + w * (0.5 + dpt)), 0, cols - 1);
        const treeRef = y - HZ < tree[rx] * 0.6 - 0.8;
        const path = Math.exp(-(((x - SX) / (4 + dpt * 8)) ** 2));
        const glit = fbm(x * 0.25, y * 1.6 - t * 0.6, 2, 5);
        if (!treeRef && path * (0.5 + glit) > 0.62) {
          g.set(x, y, "█", SUN(glit > 0.55 ? 2 : glit > 0.45 ? 1 : 0));
        } else if (treeRef) {
          g.set(x, y, "█", TREE(1));
        } else {
          const v = clamp((my / HZ) ** 1.2 * 0.85 - dpt * 0.25 + Math.exp(-Math.abs(x - SX) / 14) * 0.15);
          g.set(x, y, "█", WATER(v + (w > 1.2 ? 0.12 : w < -1.2 ? -0.1 : 0)));
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"goldfish-tank":()=>{
/* goldfish-tank: goldfish gliding through a planted aquarium, bubbles streaming up from the air stone. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#1a1614", "#2a2420", "#3a322a"], 4));
const WATER = add(gradient(["#062a3a", "#0a4058", "#125a74", "#1e7890", "#3496a8", "#5ab4bc"], 12));
const GLASS = add(["#9ac8d4", "#d4eef4"]);
const FRAME = add(gradient(["#1a1a1e", "#34343a", "#5a5a62"], 3));
const GRAVEL = add(["#a8743a", "#6a4a2a", "#d8b07a", "#8a8a7a", "#c45a3a", "#4a3a2a"]);
const PLANT = add(gradient(["#1a5a1e", "#2e7e26", "#4ea232", "#7ac448"], 6));
const FISH = add(gradient(["#b8320a", "#e0540e", "#f47a1a", "#ffa040", "#ffd08a"], 8));
const BUB = add(["#a8e0ec", "#ffffff"]);
const ROCK = add(gradient(["#2a2e34", "#4a5058", "#6a7078"], 3));
const DARK = add(["#101010"]);

const meta = {
  slug: "goldfish-tank",
  name: "Goldfish Tank",
  category: "animals",
  note: "Goldfish glide back and forth through a planted aquarium while bubbles stream up from the air stone.",
  tags: ["fish", "aquarium", "water", "pets", "calm", "wallpaper"],
  cols: 84, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 3, X1 = 80, Y0 = 3, Y1 = 28, surf = 5, bed = 25;
  const r = rng(21);
  const bubbles = Array.from({ length: 26 }, (_, i) => [i % 2 ? 66 : 67, r(), 0.18 + r() * 0.12, r() * TAU]);
  const plants = [[10, 14, 0], [15, 10, 1], [56, 12, 2], [72, 16, 3], [76, 9, 4], [30, 7, 5]];
  const fish = [
    { cx: 40, A: 24, w: 0.3, ph: 0, cy: 12, s: 1.6 },
    { cx: 42, A: 22, w: 0.24, ph: 2.3, cy: 19, s: 1.3 },
    { cx: 38, A: 20, w: 0.38, ph: 4.4, cy: 8.5, s: 1.0 },
  ];
  const gravel = Array.from({ length: (X1 - X0) * 4 }, () => Math.floor(r() * 6));
  const drawFish = (f, t) => {
    const a = t * f.w + f.ph;
    const fx = f.cx + Math.sin(a) * f.A;
    const vx = Math.cos(a);
    const d = vx >= 0 ? 1 : -1;
    const turn = Math.max(0.35, Math.pow(Math.abs(vx), 0.35));
    const fy = f.cy + Math.sin(t * 0.7 + f.ph) * 2;
    const rx = 5 * f.s * turn, ry = 2.1 * f.s;
    const wag = Math.sin(t * 9 + f.ph);
    for (let k = 1; k <= Math.round(4 * f.s); k++) {
      const tx = fx - d * (rx + k - 1);
      const hh = 0.6 + k * 0.55 * f.s;
      const off = wag * k * 0.25;
      for (let y = Math.round(fy - hh + off); y <= Math.round(fy + hh + off); y++) g.set(tx, y, k > 2 && Math.abs(y - fy - off) < 0.6 ? "▒" : "▓", KEYS[FISH + (k > 2 ? 1 : 2)]);
    }
    for (let y = Math.floor(fy - ry - 1); y <= fy + ry; y++) for (let x = Math.floor(fx - rx - 1); x <= fx + rx + 1; x++) {
      const dx = (x - fx) / rx, dy = (y - fy) / ry;
      const dd = dx * dx + dy * dy;
      if (dd > 1) continue;
      const lit = clamp(0.6 - dy * 0.35 + dx * d * 0.1 + Math.sqrt(1 - dd) * 0.3);
      g.set(x, y, dd > 0.75 ? "▓" : "█", KEYS[FISH + Math.min(7, Math.floor(lit * 8))]);
    }
    g.set(fx - d * 1, fy - ry - 0.5, "▄", KEYS[FISH + 2]);
    g.set(fx, fy - ry - 0.5, "▄", KEYS[FISH + 1]);
    g.set(fx + d * (rx - 1.6), fy - 0.6, "●", KEYS[DARK]);
    g.set(fx + d * (rx + 0.6), fy + 0.2, d > 0 ? ">" : "<", KEYS[FISH + 4]);
    g.set(fx - d * 0.5, fy + ry - 0.2, d > 0 ? "\\" : "/", KEYS[FISH + 3]);
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "▓", KEYS[WALL + Math.min(3, Math.floor(noise2(x * 0.1, y * 0.2, 1) * 4))]);
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      if (y < surf) { g.set(x, y, "░", KEYS[GLASS]); continue; }
      const depth = (y - surf) / (bed - surf);
      const caust = noise2(x * 0.25 + t * 0.4, y * 0.5 - t * 0.3, 5);
      const v = clamp(0.95 - depth * 0.7 + (caust > 0.62 ? 0.18 : 0) + (noise2(x * 0.05, y * 0.1, 2) - 0.5) * 0.2);
      g.set(x, y, caust > 0.7 && depth < 0.6 ? "▒" : "▓", KEYS[WATER + Math.min(11, Math.floor(v * 12))]);
    }
    for (let x = X0; x <= X1; x++) g.set(x, surf, noise2(x * 0.4 + t * 1.5, 1, 3) > 0.5 ? "~" : "-", KEYS[GLASS + 1]);
    for (let y = bed; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const k = gravel[(x - X0) + (y - bed) * (X1 - X0)];
      g.set(x, y, k % 2 ? "●" : "▓", KEYS[GRAVEL + k]);
    }
    for (let y = bed - 3; y <= bed; y++) for (let x = 22; x <= 36; x++) {
      const d = Math.hypot((x - 29) / 7, (y - bed) / 3.2);
      if (d < 1) g.set(x, y, d > 0.8 ? "▓" : "█", KEYS[ROCK + Math.min(2, Math.floor((1 - d) * 2 + (y < bed - 1 ? 1 : 0)))]);
    }
    g.text(64, bed, "▄▄▄▄", KEYS[ROCK + 1]);
    for (const [px, h, i] of plants) {
      for (let k = 0; k < h; k++) {
        const y = bed - k;
        const sway = Math.sin(t * 1.2 + i + k * 0.3) * (k / h) * 2.2;
        const x = px + sway;
        g.set(x, y, "|", KEYS[PLANT + 1]);
        if (k % 2 === 1) { g.set(x - 1, y, i % 2 ? "(" : "<", KEYS[PLANT + 2 + (k % 3 ? 0 : 1)]); g.set(x + 1, y - 1, i % 2 ? ")" : ">", KEYS[PLANT + 3]); }
        if (k % 3 === 0) { g.set(x - 2, y - 1, "▓", KEYS[PLANT + 2]); g.set(x + 2, y, "▓", KEYS[PLANT + 4]); }
      }
      g.set(px + Math.sin(t * 1.2 + i) * 2.2, bed - h, "*", KEYS[PLANT + 5]);
    }
    for (const f of fish) drawFish(f, t);
    for (const [bx, ph, sp, w] of bubbles) {
      const a = (t * sp + ph) % 1;
      const y = bed - 1 - a * (bed - surf - 1);
      const x = bx + Math.sin(t * 3 + w + a * 6) * 1.2;
      g.set(x, y, a > 0.6 ? "O" : a > 0.25 ? "o" : "°", KEYS[BUB + (a > 0.5 ? 1 : 0)]);
    }
    g.box(X0 - 1, Y0 - 1, X1 - X0 + 3, Y1 - Y0 + 3, "heavy", KEYS[FRAME + 2]);
    for (let y = Y0; y < Y1; y += 1) if (noise2(1, y * 0.3, 4) > 0.7) g.set(X0, y, "│", KEYS[GLASS + 1]);
    for (let y = Y1 + 2; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === Y1 + 2 ? "▀" : "█", KEYS[FRAME + (y === Y1 + 2 ? 1 : 0)]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"hummingbird-hibiscus":()=>{
/* hummingbird-hibiscus: a hummingbird with blurred wings hovering and sipping between two red hibiscus flowers. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#0a2418", "#123a26", "#1e5232", "#36703e", "#5a8e48", "#8aac5a"], 12));
const LEAF = add(gradient(["#0a2a10", "#164a1a", "#2a6a26", "#4a8a34"], 6));
const PETAL = add(gradient(["#5a0418", "#8a0a26", "#c01834", "#e83a44", "#ff6a5a", "#ff9a84"], 10));
const STAM = add(["#ffd23a", "#fff09a", "#c87a1a"]);
const BIRD = add(gradient(["#0a3a2a", "#127a4a", "#24b064", "#6ae08a"], 6));
const THROAT = add(["#a8102a", "#ff2a5a", "#ff8ab0"]);
const BELLY = add(["#9aa4a0", "#d8dcd4"]);
const BEAK = add(["#1a1410", "#3a302a"]);
const WING = add(["#4a6a5a", "#8aa89a", "#c4d8cc"]);

const meta = {
  slug: "hummingbird-hibiscus",
  name: "Hummingbird at Hibiscus",
  category: "animals",
  note: "A ruby-throated hummingbird hovers on blurred wings, sipping from one red hibiscus and then darting across to the other.",
  tags: ["hummingbird", "bird", "flowers", "garden", "nature", "hero"],
  cols: 88, rows: 32, fps: 30,
  palette: palette(P),
};

const PER = 9;
const FL = [{ x: 17, y: 18, face: 1 }, { x: 71, y: 12, face: -1 }];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const n = fbm(x * 0.035, y * 0.07, 4, 2);
    const bok = Math.max(0, 1 - Math.hypot((x % 23) - 11, ((y + (x / 23 | 0) * 7) % 15 - 7) * 2) / 7) * (noise2(x / 23 | 0, 3, 4) > 0.5 ? 0.35 : 0);
    const v = clamp(0.15 + n * 0.7 + bok - y / rows * 0.15);
    bg.push([v > 0.62 ? "█" : v > 0.4 ? "▓" : "▒", KEYS[BG + Math.min(11, Math.floor(v * 12))]]);
  }
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      if (d <= 1) fn(x, y, dx, dy, d);
    }
  };
  const flower = (f, t, i) => {
    const sx = Math.sin(t * 0.7 + i * 2) * 0.8, cx = f.x + sx, cy = f.y + Math.sin(t * 0.5 + i) * 0.3;
    // stem and leaves
    g.line(cx - f.face * 2, cy + 4, cx - f.face * 6 - sx, rows - 1, "█", KEYS[LEAF + 2]);
    g.line(cx - f.face * 3, cy + 4, cx - f.face * 7 - sx, rows - 1, "▓", KEYS[LEAF + 1]);
    for (const [lx, ly, rx, ry] of [[cx - f.face * 12, cy + 9, 9, 2.6], [cx + f.face * 2, cy + 12, 8, 2.2], [cx - f.face * 8, rows - 3, 10, 2.4]]) {
      ell(lx, ly, rx, ry, (x, y, dx, dy) => g.set(x, y, Math.abs(dy) < 0.15 ? "▒" : "█", KEYS[LEAF + Math.min(5, Math.floor(clamp(0.7 - dy * 0.5 + dx * f.face * 0.2) * 6))]));
    }
    // petals
    const R = 13;
    for (let y = Math.floor(cy - R / 2) - 1; y <= cy + R / 2 + 1; y++) for (let x = Math.floor(cx - R) - 1; x <= cx + R + 1; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + i;
      const rr = R * (0.72 + 0.28 * Math.abs(Math.cos(2.5 * a))) + Math.sin(a * 9) * 0.3;
      if (d > rr) continue;
      const u = d / rr;
      const vein = Math.abs(Math.sin(a * 2.5 + 0.0)) < 0.08 && u > 0.3;
      const v = clamp(0.15 + u * 0.75 - (dy > 0 ? 0.08 : 0) + (vein ? -0.25 : 0));
      g.set(x, y, u > 0.92 ? "▓" : "█", KEYS[PETAL + Math.min(9, Math.floor(v * 10))]);
    }
    ell(cx, cy, 2, 1, (x, y) => g.set(x, y, "█", KEYS[PETAL]));
    // stamen column reaching toward the viewer side
    for (let k = 1; k <= 7; k++) g.set(cx + f.face * k, cy - k * 0.3, k > 5 ? "●" : "─", KEYS[k > 5 ? STAM : PETAL + 6]);
    g.set(cx + f.face * 7, cy - 2.6, "•", KEYS[STAM + 1]); g.set(cx + f.face * 6, cy - 1.4, "•", KEYS[STAM]);
    g.set(cx + f.face * 8, cy - 2.0, "•", KEYS[STAM + 1]);
    return [cx, cy];
  };
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const tips = FL.map((f, i) => flower(f, t, i));
    // flight plan: sip at A, dart to B, sip, dart back
    const p = ((t % PER) + PER) % PER;
    const at = (k, back) => { const [cx, cy] = tips[k]; const f = FL[k]; return [cx + f.face * (22 + back), cy - 3]; };
    let bx, by, face;
    const sip = (k, u) => { const back = 3 - Math.max(0, Math.sin(u * TAU * 1.5)) * 3; const [x, y] = at(k, back); return [x, y + Math.sin(u * 20) * 0.25]; };
    if (p < 3.4) { [bx, by] = sip(0, p / 3.4); face = -1; }
    else if (p < 4.5) {
      const u = smooth((p - 3.4) / 1.1);
      const [x0, y0] = at(0, 3), [x1, y1] = at(1, 3);
      bx = x0 + (x1 - x0) * u; by = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 6; face = u < 0.5 ? -1 : 1;
      face = 1;
    } else if (p < 7.9) { [bx, by] = sip(1, (p - 4.5) / 3.4); face = 1; }
    else {
      const u = smooth((p - 7.9) / 1.1);
      const [x0, y0] = at(1, 3), [x1, y1] = at(0, 3);
      bx = x0 + (x1 - x0) * u; by = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 4; face = -1;
    }
    // the bird faces the flower it is feeding from: beak points along -face from the bird
    const d = face;
    const fl = Math.floor(t * 30) % 3;
    // wings behind body: blurred previous stroke, then current stroke
    const wing = (up, k, ch) => {
      const tipx = bx - d * 3.5, tipy = by + (up ? -8 : 4.5);
      for (let s = 0; s <= 1; s += 0.12) {
        const x = bx + (tipx - bx) * s, y = by - 0.8 + (tipy - by + 0.8) * s;
        const w = 2.4 * Math.sin(Math.PI * Math.min(1, s * 1.1 + 0.1));
        for (let o = -w; o <= w; o += 1) g.set(x + o - d * s, y, ch, KEYS[WING + k]);
      }
    };
    wing(fl !== 0, 0, "░");
    // tail
    for (let k = 1; k <= 7; k++) { g.set(bx - d * (5 + k), by + 0.8 + k * 0.4, k > 4 ? "▀" : "█", KEYS[BIRD + (k > 4 ? 0 : 1)]); g.set(bx - d * (5 + k), by + 1.8 + k * 0.4, "▀", KEYS[BIRD]); }
    g.set(bx - d * 12, by + 3.6, "▀", KEYS[BEAK]);
    ell(bx, by, 6, 2.4, (x, y, dx, dy) => {
      const belly = dy > 0.25;
      g.set(x, y, "█", belly ? KEYS[BELLY + (dy > 0.6 ? 0 : 1)] : KEYS[BIRD + Math.min(5, Math.floor(clamp(0.7 - dy * 0.6 + dx * d * 0.2) * 6))]);
    });
    const hx = bx + d * 5.2, hy = by - 1.9;
    ell(hx, hy, 3.2, 1.9, (x, y, dx, dy) => g.set(x, y, "█", dy > 0.3 ? KEYS[THROAT + (dx * d > 0 ? 1 : 0)] : KEYS[BIRD + 3]));
    g.set(hx + d * 1, hy - 0.6, "●", KEYS[BEAK]);
    for (let k = 1; k <= 9; k++) g.set(hx + d * (2.6 + k), hy + 0.1 + k * 0.05, "─", KEYS[BEAK + (k < 3 ? 1 : 0)]);
    // current wing in front
    wing(fl === 0, 2, fl === 0 ? "▓" : "▒");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"jellyfish":()=>{
/* jellyfish: glowing jellyfish pulsing upward through the deep, long tentacles trailing behind. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const DEEP = add(gradient(["#01030c", "#030a1e", "#061634", "#0c2450", "#16366a"], 12));
const PINK = add(gradient(["#5a1a5a", "#8a2a7a", "#c04aa0", "#ea7ac4", "#ffb4e4", "#fff0fa"], 10));
const CYAN = add(gradient(["#103a5a", "#1a6a8a", "#2aa0b4", "#5ad0d4", "#a4f0ec", "#f0fffc"], 10));
const AMBER = add(gradient(["#5a2a10", "#9a4a18", "#d47a2a", "#f4aa4a", "#ffd890", "#fff6dc"], 10));
const SNOW = add(["#4a6a8a", "#8aa8c4"]);

const meta = {
  slug: "jellyfish",
  name: "Jellyfish",
  category: "animals",
  note: "Glowing jellyfish pulse slowly upward through the deep blue, their long tentacles trailing and swaying behind them.",
  tags: ["jellyfish", "ocean", "underwater", "glow", "calm", "wallpaper"],
  cols: 84, rows: 38, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(61);
  const snow = Array.from({ length: 80 }, () => [r() * cols, r() * rows, 0.3 + r() * 0.8, r() * TAU]);
  const jellies = [
    { x: 40, S: 9, ph: 0.0, sp: 1.3, off: 10, pal: PINK, n: 9 },
    { x: 16, S: 6, ph: 0.4, sp: 1.0, off: 35, pal: CYAN, n: 7 },
    { x: 68, S: 6.5, ph: 0.7, sp: 1.15, off: 52, pal: AMBER, n: 7 },
  ];
  const span = rows + 40;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const ray = Math.max(0, Math.sin((x - y * 0.5) * 0.12 + t * 0.15)) ** 6 * (1 - y / rows) * 0.25;
      const n = fbm(x * 0.04, y * 0.08 + t * 0.05, 3, 3);
      const v = clamp(0.75 - (y / rows) * 0.55 + ray + (n - 0.5) * 0.3);
      g.set(x, y, SH[1 + Math.min(3, Math.floor((v + n * 0.3) * 3.2))], KEYS[DEEP + Math.min(11, Math.floor(v * 12))]);
    }
    for (const [sx, sy, sp, ph] of snow) {
      const y = (sy + t * sp) % rows;
      g.set(sx + Math.sin(t * 0.5 + ph) * 1.5, y, "·", KEYS[SNOW + (sp > 0.8 ? 1 : 0)]);
    }
    for (const j of jellies) {
      const p = (t * 0.55 + j.ph) % 1;
      const c = p < 0.25 ? Math.sin((p / 0.25) * Math.PI / 2) : 1 - (p - 0.25) / 0.75;
      const travel = (t * j.sp * 1.6 + j.off) % span;
      const by = rows + 14 - travel - c * 0.8;
      const bx = j.x + Math.sin(t * 0.3 + j.ph * 9) * 4;
      const W = j.S * (1 - 0.22 * c), H = j.S * 0.85 * (1 + 0.18 * c);
      for (let i = 0; i < j.n; i++) {
        const rimx = bx + ((i / (j.n - 1)) * 2 - 1) * W * 1.7;
        const len = j.S * 2.2 + (i % 3) * 3;
        let prev = rimx;
        for (let k = 1; k <= len; k++) {
          const lag = k * 0.18;
          const x = rimx + Math.sin(k * 0.32 - t * 2.4 + i * 1.3) * k * 0.12 * (1 + 0.5 * Math.sin(t * 0.7 + i)) + (rimx - bx) * (k / len) * -0.25 * (1 - c * 0.5);
          const y = by + k;
          const dx = x - prev; prev = x;
          const ch = dx > 0.25 ? "\\" : dx < -0.25 ? "/" : k % 4 === 0 ? ":" : "|";
          g.set(x, y, ch, KEYS[j.pal + Math.max(1, 4 - Math.floor(k / len * 4))]);
        }
      }
      for (let a = 0; a < 4; a++) {
        const ox = bx + (a - 1.5) * W * 0.35;
        for (let k = 1; k < j.S * 1.4; k++) {
          const x = ox + Math.sin(k * 0.5 - t * 2 + a) * (1 + k * 0.08);
          g.set(x, by + k, k % 2 ? "▓" : "▒", KEYS[j.pal + 3 + (k < 3 ? 1 : 0)]);
        }
      }
      for (let y = Math.floor(by - H); y <= by + 0.5; y++) for (let x = Math.floor(bx - W * 2); x <= bx + W * 2; x++) {
        const dx = (x - bx) / (W * 2), dy = (y - by) / H;
        const d = Math.hypot(dx, dy);
        if (d > 1 || dy > 0.15) continue;
        const rim = d > 0.82 || dy > -0.12;
        const inner = Math.hypot(dx * 1.6, (dy + 0.45) * 1.6) < 0.5;
        const v = clamp(rim ? 0.9 : inner ? 0.75 : 0.35 + (1 - d) * 0.3 + noise2(x * 0.5, y * 0.8 + t, 4) * 0.2);
        const ch = rim ? (dy > -0.12 ? "▀" : "█") : inner ? "▓" : "▒";
        g.set(x, y, ch, KEYS[j.pal + Math.min(9, Math.floor(v * 10))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"koi-pond-ripples":()=>{
/* koi-pond-ripples: a top-down koi pond, fish gliding under lily pads while rings spread across the water. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WATER = add(gradient(["#062a30", "#0a3a42", "#0e4a52", "#165c62", "#227070", "#2e8480"], 10));
const RING = add(["#3a8a8a", "#6ac0bc", "#b4ece4"]);
const STONE = add(gradient(["#2a2a2a", "#4a4844", "#6e6a62", "#9a948a", "#c4bcb0"], 8));
const MOSS = add(["#2a4a1e", "#3e6a2a"]);
const PAD = add(gradient(["#123a14", "#1e5a1e", "#2e7a28", "#4c9a3a", "#7abc5a"], 8));
const LOTUS = add(["#f4a4c4", "#ffd4e4", "#ffe87a", "#c85a8a"]);
const KOI = add(["#ff5a1a", "#ff8a3a", "#f4f0e8", "#c8c4bc", "#1a1a1e", "#ffc83a", "#ffe08a", "#d03a10"]);

const meta = {
  slug: "koi-pond-ripples",
  name: "Koi Pond Ripples",
  category: "animals",
  note: "Seen from above, orange, white and golden koi glide in slow loops beneath lily pads while rings spread across the dark pond water.",
  tags: ["koi", "fish", "pond", "zen", "calm", "wallpaper"],
  cols: 92, rows: 34, fps: 24,
  palette: palette(P),
};

const FISH = [
  { cx: 46, cy: 34, ax: 28, ay: 20, w: 0.2, ph: 0, len: 18, kind: 0 },
  { cx: 42, cy: 32, ax: 22, ay: 16, w: -0.26, ph: 2, len: 15, kind: 1 },
  { cx: 50, cy: 34, ax: 26, ay: 18, w: 0.17, ph: 4, len: 16, kind: 2 },
  { cx: 44, cy: 33, ax: 18, ay: 20, w: -0.19, ph: 1, len: 13, kind: 0 },
];
const PADS = [[14, 10, 7], [72, 9, 8], [78, 52, 7], [20, 54, 6], [56, 22, 5.5], [32, 40, 5]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2;
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const ex = Math.min(x, cols - 1 - x) / 6, ey = Math.min(y, rows - 1 - y) / 3;
    const edge = Math.min(ex, ey) + (noise2(x * 0.3, y * 0.6, 3) - 0.5) * 0.8;
    if (edge < 1) {
      const n = noise2(x * 0.45, y * 0.9, 6);
      const moss = noise2(x * 0.2, y * 0.4, 8) > 0.62;
      bg.push([n > 0.5 ? "█" : "▓", moss ? KEYS[MOSS + (n > 0.5 ? 1 : 0)] : KEYS[STONE + Math.min(7, Math.floor(n * 8))]]);
      continue;
    }
    const depth = clamp(fbm(x * 0.04, y * 0.08, 4, 2) * 0.9 + Math.min(1, edge - 1) * 0.1 - 0.05);
    bg.push([depth > 0.5 ? "▓" : "▒", KEYS[WATER + Math.min(9, Math.floor((1 - depth) * 4 + (edge < 1.6 ? 4 : 1)))], depth]);
  }
  const pos = (f, s) => [f.cx + Math.cos(f.w * s + f.ph) * f.ax, f.cy + Math.sin(f.w * 2 * s + f.ph * 1.3) * f.ay * 0.6 + Math.sin(f.w * s + f.ph) * f.ay * 0.4];
  const R = rng(9);
  const drops = Array.from({ length: 7 }, (_, i) => ({ x: 12 + R() * (W - 24), y: 8 + R() * (H - 16), per: 3 + R() * 3, off: R() * 6 }));
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // koi
    for (const f of FISH) {
      const s0 = t;
      const pts = [];
      for (let k = 0; k <= f.len; k++) {
        const [x, y] = pos(f, s0 - (k * 1.0) / (Math.abs(f.w) * f.ax));
        pts.push([x, y]);
      }
      for (let k = f.len; k >= 0; k--) {
        const u = k / f.len;
        let [x, y] = pts[k];
        const [nx, ny] = pts[Math.max(0, k - 1)], [px, py] = pts[Math.min(f.len, k + 1)];
        let tx = nx - px, ty = ny - py; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const wig = Math.sin(u * 5 - t * 7) * u * 1.4;
        x += -ty * wig; y += tx * wig;
        const w = u < 0.85 ? 3.2 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.95)) + 0.5 : 0.8;
        for (let sy = Math.floor((y - w) / 2); sy <= Math.ceil((y + w) / 2); sy++) for (let sx = Math.floor(x - w); sx <= Math.ceil(x + w); sx++) {
          const ox = sx + 0.5 - x, oy = sy * 2 + 1 - y;
          if (ox * ox + oy * oy > w * w) continue;
          const side = (-ty * ox + tx * oy) / (w || 1);
          const n = noise2(k * 0.5 + f.ph * 7, side * 1.5, 13);
          let c;
          if (f.kind === 0) c = n > 0.5 ? (side < -0.2 ? 1 : 0) : 2;
          else if (f.kind === 1) c = side < -0.3 ? 6 : 5;
          else c = n > 0.62 ? 4 : n > 0.42 ? 7 : 2;
          if (k === 0 && f.kind !== 1) c = 2;
          g.set(sx, sy, side < -0.6 ? "▓" : "█", KEYS[KOI + c]);
        }
        if (k === f.len) {
          for (const sgn of [-1, 1]) for (let q = 1; q <= 4; q++) g.set(x + tx * -q * 0.2 - ty * sgn * q * 0.9 - tx * q, (y + ty * -q * 0.2 + tx * sgn * q * 0.9 - ty * q) / 2, q > 2 ? "░" : "▒", KEYS[KOI + (f.kind === 1 ? 6 : 3)]);
        }
        if (k === 3) for (const sgn of [-1, 1]) g.set(x - ty * sgn * 3.6, (y + tx * sgn * 3.6) / 2, "▒", KEYS[KOI + 3]);
      }
      // eyes
      const [hx, hy] = pts[0], [ax2, ay2] = pts[2];
      let tx = hx - ax2, ty = hy - ay2; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      for (const sgn of [-1, 1]) g.set(hx - tx * 0.5 - ty * sgn * 1.4, (hy - ty * 0.5 + tx * sgn * 1.4) / 2, "●", KEYS[KOI + 4]);
    }
    // ripple rings
    for (const d of drops) {
      const a = ((t + d.off) % d.per) / d.per;
      if (a > 0.8) continue;
      const r = 1 + a * 14;
      const k = a < 0.25 ? 2 : a < 0.55 ? 1 : 0;
      const n = Math.ceil(r * 7);
      for (let i = 0; i < n; i++) {
        const an = (i / n) * TAU;
        const x = d.x + Math.cos(an) * r, y = (d.y + Math.sin(an) * r) / 2;
        const ci = Math.floor(x) + Math.floor(y) * cols;
        if (bg[ci] && bg[ci].length === 3) g.set(x, y, a < 0.4 ? "○" : "◦", KEYS[RING + k]);
      }
      if (r > 5 && a < 0.6) { const r2 = r - 4; for (let i = 0; i < Math.ceil(r2 * 7); i++) { const an = (i / Math.ceil(r2 * 7)) * TAU; const x = d.x + Math.cos(an) * r2, y = (d.y + Math.sin(an) * r2) / 2; const ci = Math.floor(x) + Math.floor(y) * cols; if (bg[ci] && bg[ci].length === 3) g.set(x, y, "·", KEYS[RING]); } }
    }
    // lily pads float above the fish
    PADS.forEach(([px, py, r], i) => {
      const cx = px + Math.sin(t * 0.15 + i) * 1.2, cy = py + Math.cos(t * 0.12 + i * 2) * 1.0;
      const notch = i * 1.3;
      for (let y = Math.floor((cy - r) / 2); y <= (cy + r) / 2; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = x + 0.5 - cx, dy = y * 2 + 1 - cy, d = Math.hypot(dx, dy);
        if (d > r) continue;
        let a = Math.atan2(dy, dx) - notch; a = ((a % TAU) + TAU) % TAU;
        if (a < 0.45 && d > 0.8) continue;
        const vein = Math.abs(Math.sin(Math.atan2(dy, dx) * 5)) < 0.12;
        const v = clamp(0.35 + (1 - d / r) * 0.35 - dy / r * 0.2 + (vein ? 0.2 : 0));
        g.set(x, y, d > r - 1 ? "▓" : "█", KEYS[PAD + Math.min(7, Math.floor(v * 8))]);
      }
      if (i === 1 || i === 3) {
        const lx = Math.round(cx + 1), ly = Math.round(cy / 2);
        g.text(lx - 2, ly - 1, " ▄█▄ ", KEYS[LOTUS]);
        g.text(lx - 2, ly, "▐███▌", KEYS[LOTUS]);
        g.set(lx, ly, "●", KEYS[LOTUS + 2]);
        g.text(lx - 2, ly + 1, " ▀█▀ ", KEYS[LOTUS + 3]);
        g.set(lx - 2, ly - 1, "▓", KEYS[PAD + 3]); g.set(lx + 2, ly - 1, "▓", KEYS[PAD + 3]);
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"leaping-dolphins":()=>{
/* leaping-dolphins: a pod of dolphins arcing out of a sunset sea and splashing back in. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#2a1a4a", "#5a2a6a", "#a8406a", "#e86a5a", "#ffa85a", "#ffd88a"], 12));
const SUN = add(["#fff4c4", "#ffe08a"]);
const CLOUD = add(["#7a3a6a", "#c86a7a", "#f4a08a"]);
const SEA = add(gradient(["#06142e", "#0c2448", "#163a66", "#2a5a8a", "#5a7aa0"], 10));
const GLOW = add(["#ffb46a", "#ffd890", "#e8805a"]);
const DOL = add(gradient(["#0a1018", "#16202c", "#26343e", "#4a5a68", "#8a98a4", "#c8d0d8"], 8));
const FOAM = add(["#a4c4e4", "#ffffff"]);

const meta = {
  slug: "leaping-dolphins",
  name: "Leaping Dolphins",
  category: "animals",
  note: "A pod of dolphins arcs out of a sunset sea one after another, flukes flicking, and splashes back under the rolling waves.",
  tags: ["dolphins", "ocean", "sunset", "sea", "animals", "hero"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(P),
};

const HZ = 18;
const POD = [
  { x0: 8, span: 34, h: 13, per: 4.6, off: 0, L: 19 },
  { x0: 34, span: 30, h: 11, per: 4.6, off: 1.1, L: 16 },
  { x0: 58, span: 30, h: 12, per: 4.6, off: 2.4, L: 17 },
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const surf = (x, t) => HZ + 9 + Math.sin(x * 0.18 - t * 1.6) * 0.5 + Math.sin(x * 0.07 + t * 0.9) * 0.4;
  return (t) => {
    g.clear();
    const sx = 70, sy = 11;
    for (let y = 0; y < HZ; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - sx) / 2, y - sy);
      const v = clamp(y / HZ + Math.exp(-d / 10) * 0.25);
      let ch = "█", co = KEYS[SKY + Math.min(11, Math.floor(v * 12))];
      if (d < 4.2) { ch = "█"; co = KEYS[SUN + (d > 3.2 ? 1 : 0)]; }
      const c = fbm((x + t * 1.2) * 0.04, y * 0.25, 3, 4);
      if (c > 0.6 && y < 11 && d > 4.5) { ch = c > 0.68 ? "█" : "▓"; co = KEYS[CLOUD + Math.min(2, Math.floor((y / 11) * 2.5 + (c - 0.6) * 4))]; }
      g.set(x, y, ch, co);
    }
    for (let y = HZ; y < rows; y++) for (let x = 0; x < cols; x++) {
      const k = (y - HZ) / (rows - HZ);
      const w = Math.sin(x * (0.25 - k * 0.12) + y * 1.7 - t * (1 + k)) + noise2(x * 0.15 + t * 0.3, y * 0.6, 2) - 0.5;
      const path = Math.abs(x - sx) < 3 + k * 10 && w > 0.3;
      g.set(x, y, w > 0.6 ? "▀" : w > 0 ? "▓" : "█", path ? KEYS[GLOW + (w > 0.8 ? 1 : 0)] : KEYS[SEA + Math.min(9, Math.floor((1 - k) * 6 + (w > 0.6 ? 3 : 0)))]);
    }
    for (const d of POD) {
      const p = (((t + d.off) % d.per) + d.per) % d.per / d.per;
      const u = p * 1.5 - 0.25;
      const x = d.x0 + u * d.span;
      const base = surf(x, t);
      const y = base + 1.5 - Math.sin(Math.PI * u) * d.h;
      const vx = d.span, vy = -Math.cos(Math.PI * u) * Math.PI * d.h * 2;
      const l = Math.hypot(vx, vy); const tx = vx / l, ty = vy / l;
      const nx = ty, ny = -tx;
      for (let s = -d.L / 2; s <= d.L / 2; s += 0.5) {
        const q = (s + d.L / 2) / d.L;
        const w = q > 0.92 ? 0.4 : 2.6 * Math.sin(Math.PI * Math.min(1, 0.12 + q * 0.95)) ** 0.8;
        const cx = x + tx * s, cy = y * 2 + ty * s;
        for (let o = -w; o <= w; o += 0.5) {
          const px = cx + nx * o, py = (cy + ny * o) / 2;
          if (py >= surf(px, t) - 0.3) continue;
          const top = o < -w * 0.15;
          g.set(px, py, "█", KEYS[DOL + (top ? 1 + Math.floor(q * 2) : o > w * 0.5 ? 5 : 3)]);
        }
        if (Math.abs(s - 0.5) < 0.3) for (let f = 1; f <= 3; f++) { const px = cx + nx * -(w + f * 0.9) - tx * f * 0.8, py = (cy + ny * -(w + f * 0.9) - ty * f * 0.8) / 2; if (py < surf(px, t) - 0.3) g.set(px, py, "█", KEYS[DOL]); }
      }
      const ex = x + tx * (d.L / 2 - 3) + nx * -0.6, ey = (y * 2 + ty * (d.L / 2 - 3) + ny * -0.6) / 2;
      if (ey < surf(ex, t) - 0.3) g.set(ex, ey, "●", KEYS[DOL]);
      const bx = x - tx * d.L / 2, by = y * 2 - ty * d.L / 2;
      for (const sg of [-1, 1]) for (let f = 0; f <= 3; f++) { const px = bx + nx * sg * f * 0.9 - tx * f * 0.4, py = (by + ny * sg * f * 0.9 - ty * f * 0.4) / 2; if (py < surf(px, t) - 0.3) g.set(px, py, "█", KEYS[DOL + 1]); }
      // splash where the dolphin breaks the surface
      for (const [ux, age] of [[d.x0, p * 1.5 - 0.0], [d.x0 + d.span, p * 1.5 - 1.0]]) {
        if (age < 0 || age > 0.35) continue;
        const a = age / 0.35;
        for (let k = 0; k < 10; k++) {
          const ang = Math.PI * (0.15 + 0.7 * (k / 9));
          const r = 1 + a * 6;
          const px = ux + Math.cos(ang) * r * 1.4, py = surf(ux, t) - Math.sin(ang) * r * 0.6 * (1 - a * 0.6);
          g.set(px, py, a < 0.5 ? "█" : a < 0.8 ? "▒" : "·", KEYS[FOAM + (k % 2)]);
        }
        g.text(ux - 4, surf(ux, t), "▀▀▀▀▀▀▀▀", KEYS[FOAM]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"octopus":()=>{
/* octopus: a red octopus hovering over the reef, waving and curling its eight arms. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SEA = add(gradient(["#031428", "#06223e", "#0a3456", "#104a70", "#1a6488", "#2a80a0"], 12));
const SAND = add(gradient(["#3a3424", "#5a5034", "#7a6c48", "#9a8a5e"], 6));
const ROCK = add(gradient(["#1a1e24", "#2e343c", "#464e56"], 3));
const WEED = add(gradient(["#1a4a2a", "#2a6a34", "#3e8a40"], 3));
const CORAL = add(["#e05a7a", "#f08a5a", "#c84aa0"]);
const SKIN = add(gradient(["#5a0e10", "#8a1a16", "#b8301e", "#d8502a", "#ee783c", "#f8a060"], 12));
const SUCK = add(["#f4c0a0", "#ffe0cc"]);
const EYE = add(["#fff4dc", "#0a0604"]);
const BUB = add(["#8ad0e4", "#e0f8ff"]);

const meta = {
  slug: "octopus",
  name: "Octopus",
  category: "animals",
  note: "A red octopus hovers above the reef, waving and curling its eight sucker-lined arms in the blue water.",
  tags: ["octopus", "ocean", "underwater", "reef", "hero", "wallpaper"],
  cols: 86, rows: 36, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bed = 30;
  const r = rng(29);
  const weeds = Array.from({ length: 9 }, () => [Math.floor(r() * cols), 4 + Math.floor(r() * 6), r() * TAU]);
  const bubbles = Array.from({ length: 14 }, () => [r(), 0.15 + r() * 0.2, r() * TAU]);
  const disc = (cx, cy, rad, keyFn, ch) => {
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad * 2); x <= cx + rad * 2; x++) {
      const d = Math.hypot((x - cx) / 2, y - cy) / rad;
      if (d <= 1) g.set(x, y, ch ? ch(d) : d > 0.75 ? "▓" : "█", keyFn(d, x, y));
    }
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const ray = Math.sin((x - y * 0.6) * 0.14 + t * 0.2) > 0.8 ? 0.12 * (1 - y / rows) : 0;
      const n = fbm(x * 0.05 + t * 0.05, y * 0.12, 3, 2);
      const v = clamp(0.85 - (y / rows) * 0.6 + ray + (n - 0.5) * 0.3);
      g.set(x, y, ray ? "▒" : SH[2 + Math.min(2, Math.floor(n * 3))], KEYS[SEA + Math.min(11, Math.floor(v * 12))]);
    }
    for (let y = bed; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.3, y * 0.7, 5);
      g.set(x, y, n > 0.7 ? "o" : n > 0.4 ? "▓" : "█", KEYS[SAND + Math.min(5, Math.floor(n * 4 + (rows - y) * 0.3))]);
    }
    for (const [rx, rw] of [[10, 7], [70, 9]]) for (let y = bed - 4; y <= bed; y++) for (let x = rx - rw; x <= rx + rw; x++) {
      const d = Math.hypot((x - rx) / rw, (y - bed) / 4);
      if (d < 1) g.set(x, y, d > 0.8 ? "▓" : "█", KEYS[ROCK + Math.min(2, Math.floor((1 - d) * 2 + (y < bed - 2 ? 1 : 0)))]);
    }
    for (const [cx, k] of [[18, 0], [62, 1], [78, 2]]) for (let j = 0; j < 4; j++) g.text(cx - 2 + (j % 2), bed - 1 - j, j % 2 ? "Y" : "\\|/", KEYS[CORAL + k]);
    for (const [wx, h, ph] of weeds) for (let k = 0; k < h; k++) g.set(wx + Math.sin(t * 1.3 + ph + k * 0.4) * k * 0.25, bed - k, k % 2 ? "(" : ")", KEYS[WEED + Math.min(2, k >> 1)]);
    const bob = Math.sin(t * 1.1) * 0.8;
    const mx = 43 + Math.sin(t * 0.4) * 3, my = 10 + bob;
    const breathe = 1 + Math.sin(t * 2.2) * 0.04;
    const arms = [];
    for (let i = 0; i < 8; i++) {
      const base = Math.PI * (0.06 + 0.88 * (i / 7));
      let a = base, x = mx + Math.cos(base) * 8, y = my + 5 + Math.sin(base) * 1.5;
      const pts = [];
      const N = 24;
      for (let s = 0; s < N; s++) {
        const u = s / N;
        a = base + Math.sin(u * 3.2 - t * 2.1 + i * 0.9) * 0.7 * u + (i < 4 ? -1 : 1) * Math.pow(u, 3) * 2.2 * (0.6 + 0.4 * Math.sin(t * 0.8 + i));
        x += Math.cos(a) * 1.7; y += Math.sin(a) * 0.85;
        pts.push([x, y, 1.6 * (1 - u) + 0.35, a]);
      }
      arms.push({ pts, far: i % 2 === 1 });
    }
    for (const pass of [true, false]) for (const arm of arms) {
      if (arm.far !== pass) continue;
      for (let k = arm.pts.length - 1; k >= 0; k--) {
        const [x, y, rad, a] = arm.pts[k];
        disc(x, y, rad, (d, xx, yy) => KEYS[SKIN + Math.max(0, Math.min(11, Math.floor((pass ? 0.4 : 0.7) * 12 - d * 3 - (yy - y) * 0.6)))]);
        if (k % 2 === 0 && k < arm.pts.length - 3) g.set(x - Math.sin(a) * rad * 1.2, y + Math.cos(a) * rad * 0.6, "o", KEYS[SUCK + (pass ? 0 : 1)]);
      }
    }
    for (let y = Math.floor(my - 9 * breathe); y <= my + 6; y++) for (let x = Math.floor(mx - 26); x <= mx + 26; x++) {
      const dx = (x - mx) / (12 * breathe), dy = (y - my + 1.5) / (8 * breathe);
      const dd = dx * dx + dy * dy * (dy > 0 ? 1.6 : 1);
      if (dd > 1) continue;
      const spot = noise2(x * 0.5, y * 0.9, 7) > 0.72;
      const lit = clamp(0.8 - dy * 0.35 - dx * 0.15 + Math.sqrt(1 - dd) * 0.25 - (spot ? 0.25 : 0));
      g.set(x, y, spot ? "▓" : "█", KEYS[SKIN + Math.min(11, Math.floor(lit * 12))]);
    }
    for (const ex of [mx - 6, mx + 6]) {
      for (let dx = -2; dx <= 2; dx++) g.set(ex + dx, my + 3, "█", KEYS[EYE]);
      g.set(ex - 1, my + 3, "█", KEYS[EYE + 1]); g.set(ex, my + 3, "█", KEYS[EYE + 1]); g.set(ex + 1, my + 3, "█", KEYS[EYE + 1]);
      g.text(ex - 2, my + 2, "▄▄▄▄▄", KEYS[SKIN + 9]);
    }
    for (const [bx, sp, ph] of bubbles) {
      const a = (t * sp + bx) % 1;
      const y = my - 2 - a * (my + 2);
      g.set(mx + 13 + Math.sin(t * 3 + ph) + a * 6, y, a > 0.5 ? "o" : "°", KEYS[BUB + (a > 0.5 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"owl-blink":()=>{
/* owl-blink: a horned owl perched on a moonlit branch, blinking its big eyes and turning its head. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#050818", "#0c1430", "#182850", "#2a4070"], 10));
const MOON = add(gradient(["#c8c6a8", "#e8e4c4", "#fffbe6"], 4));
const BRANCH = add(gradient(["#1a0e06", "#33200e", "#4e341a", "#6a4a26"], 4));
const LEAF = add(["#14301a", "#22502a"]);
const FEATH = add(gradient(["#2a1a0e", "#4a2e16", "#6e4622", "#946232", "#b88446", "#d8aa6a"], 12));
const FACE = add(gradient(["#a8885a", "#c8a676", "#e4caa0"], 4));
const EYE = add(["#f4b81a", "#ffd84a", "#d86a0a"]);
const PUPIL = add(["#080402"]);
const BEAK = add(["#5a4a3a", "#8a7a64"]);
const CLAW = add(["#c8a040"]);
const STAR = add(["#d8e0ff"]);

const meta = {
  slug: "owl-blink",
  name: "Night Owl",
  category: "animals",
  note: "A horned owl perched on a moonlit branch blinks its big yellow eyes and slowly turns its head to look around.",
  tags: ["owl", "bird", "night", "moon", "404", "hero"],
  cols: 76, rows: 38, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█";
const KEYF = [[0, 0], [3, 0], [3.6, -1], [5.4, -1], [6, 0], [8, 0], [8.6, 1], [10.4, 1], [11, 0], [13, 0]];

function turnAt(t) {
  const p = t % 13;
  for (let i = 0; i < KEYF.length - 1; i++) {
    const [a, va] = KEYF[i], [b, vb] = KEYF[i + 1];
    if (p >= a && p < b) return va + (vb - va) * smooth((p - a) / (b - a));
  }
  return 0;
}
function blinkAt(t) {
  const p = t % 4.3;
  const one = (c) => { const d = Math.abs(p - c); return d < 0.12 ? 1 - d / 0.12 : 0; };
  return Math.max(one(1.2), Math.floor(t / 4.3) % 3 === 1 ? one(1.55) : 0);
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(13);
  const stars = Array.from({ length: 45 }, () => [Math.floor(r() * cols), Math.floor(r() * 26), r() * TAU]);
  const cx = 38;
  const ell = (ex, ey, rx, ry, fn) => {
    for (let y = Math.floor(ey - ry); y <= ey + ry; y++) for (let x = Math.floor(ex - rx); x <= ex + rx; x++) {
      const dx = (x - ex) / rx, dy = (y - ey) / ry, d = dx * dx + dy * dy;
      if (d <= 1) fn(x, y, dx, dy, d);
    }
  };
  return (t) => {
    g.clear();
    const turn = turnAt(t), blink = blinkAt(t);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const md = Math.hypot((x - 58) / 2, y - 9);
      const v = clamp(0.15 + (y / rows) * 0.35 + Math.exp(-md / 8) * 0.55 + (fbm(x * 0.05 + t * 0.02, y * 0.15, 3, 2) - 0.5) * 0.25);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 3.5))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]);
    }
    for (const [x, y, ph] of stars) if (Math.sin(t * 1.2 + ph) > 0) g.set(x, y, "·", KEYS[STAR]);
    ell(58, 9, 14, 7, (x, y, dx, dy, d) => g.set(x, y, noise2(x * 0.3, y * 0.5, 4) > 0.65 ? "▓" : "█", KEYS[MOON + Math.min(3, Math.floor((1 - d) * 3 + 0.8 - dx * 0.4))]));
    for (let x = 0; x < cols; x++) {
      const y0 = 31 + Math.round(Math.sin(x * 0.06) * 0.8 + (x - cx) * 0.03);
      for (let k = 0; k < 3; k++) g.set(x, y0 + k, k === 0 ? "▄" : noise2(x * 0.4, k, 5) > 0.6 ? "▓" : "█", KEYS[BRANCH + (k === 0 ? 3 : 2 - k + 1)]);
      if (x % 13 === 4) { g.text(x - 1, y0 - 1, "▄█▄", KEYS[LEAF + 1]); g.text(x - 2, y0 - 2, "▄▀ ▀", KEYS[LEAF]); }
    }
    for (let y = 34; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, noise2(x * 0.3, y, 3) > 0.5 ? "▓" : "█", KEYS[LEAF]);
    const bcy = 23 + Math.sin(t * 1.1) * 0.15;
    ell(cx, bcy, 13, 8, (x, y, dx, dy, d) => {
      const wing = Math.abs(dx) > 0.62;
      const lit = clamp(0.55 - dy * 0.2 - dx * 0.2 + (1 - d) * 0.25);
      if (wing) g.set(x, y, (y + (dx > 0 ? x : -x)) % 3 === 0 ? "▓" : "█", KEYS[FEATH + Math.min(11, Math.floor(lit * 8))]);
      else {
        const chest = Math.hypot(dx / 0.62, (dy - 0.15) / 0.95) < 1;
        const chev = chest && (Math.round(y) + Math.round(Math.abs(x - cx) * 0.5)) % 2 === 0;
        g.set(x, y, chev ? "v" : "█", KEYS[chest ? FEATH + (chev ? 6 : 10) : FEATH + Math.min(11, Math.floor(lit * 10))]);
      }
    });
    for (const fx of [cx - 5, cx + 3]) g.text(fx, 30, "▼▼▼", KEYS[CLAW]);
    const hcx = cx + turn * 1.5, hcy = 11.5;
    const ftx = cx + turn * 5.5;
    for (const [ex, dir] of [[hcx - 9, -1], [hcx + 9, 1]]) for (let k = 0; k < 4; k++) {
      const w = 1 + Math.floor(k * 0.8);
      for (let dx = 0; dx < w; dx++) g.set(ex + dir * (3 - k) * 0.6 - dir * dx, hcy - 7 + k, "█", KEYS[FEATH + 3 + k]);
    }
    ell(hcx, hcy, 14, 6.6, (x, y, dx, dy, d) => {
      const lit = clamp(0.6 - dy * 0.3 + (1 - d) * 0.25 + noise2(x * 0.6, y, 8) * 0.15);
      g.set(x, y, noise2(x * 0.8, y * 1.2, 9) > 0.75 ? "▓" : "█", KEYS[FEATH + Math.min(11, Math.floor(lit * 10))]);
    });
    const eyes = [[ftx - 5.8, -1], [ftx + 5.8, 1]];
    for (const [ex, side] of eyes) {
      const far = clamp(side * -turn);
      const rx = 5.2 * (1 - far * 0.4);
      ell(ex, hcy + 0.3, rx, 3.6, (x, y, dx, dy, d) => g.set(x, y, d > 0.7 ? "▓" : "█", KEYS[FACE + Math.min(3, Math.floor((1 - d) * 3) + 1)]));
    }
    for (const [ex, side] of eyes) {
      const far = clamp(side * -turn);
      const rx = 3.6 * (1 - far * 0.45), ry = 2.1 * (1 - blink);
      if (ry < 0.45) { g.hline(Math.round(ex - rx), Math.round(ex + rx), Math.round(hcy + 0.3), "▀", KEYS[FEATH + 2]); continue; }
      ell(ex, hcy + 0.3, rx, ry, (x, y, dx, dy, d) => g.set(x, y, d > 0.65 ? "█" : "█", KEYS[EYE + (d > 0.7 ? 2 : dy < -0.3 ? 1 : 0)]));
      const px = ex + turn * 1.2;
      ell(px, hcy + 0.3, 1.5 * (1 - far * 0.4), Math.max(0.5, 1.0 * (1 - blink)), (x, y) => g.set(x, y, "█", KEYS[PUPIL]));
      g.set(px - 0.6, hcy - 0.4, "▪", KEYS[MOON + 3]);
      if (blink > 0.2) g.hline(Math.round(ex - rx), Math.round(ex + rx), Math.round(hcy + 0.3 - ry), "▄", KEYS[FEATH + 3]);
    }
    g.set(ftx, hcy + 2.6, "█", KEYS[BEAK + 1]);
    g.set(ftx, hcy + 3.6, "▼", KEYS[BEAK]);
    g.set(ftx - 1, hcy - 2.6, "\\", KEYS[FEATH + 1]); g.set(ftx + 1, hcy - 2.6, "/", KEYS[FEATH + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"penguin-waddle-slide":()=>{
/* penguin-waddle-slide: a penguin waddles across the ice, flops on its belly and slides down into the sea. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#0e2a5a", "#22488e", "#3c6ab0", "#6a92cc", "#94b4dc"], 10));
const BERG = add(gradient(["#7a9ccc", "#b4ccec", "#e4eefc", "#ffffff"], 6));
const ICE = add(gradient(["#7a94c0", "#a4bcdc", "#cadcf0", "#eef4ff"], 8));
const SEA = add(gradient(["#06203e", "#0c3460", "#164c84", "#2a6aa8"], 6));
const FOAM = add(["#c4dcf4", "#ffffff"]);
const PEN = add(["#0e1018", "#1e2230", "#343a4c", "#f4f6fa", "#c8ccd8", "#ff9a1a", "#ffd23a", "#ffffff"]);

const meta = {
  slug: "penguin-waddle-slide",
  name: "Penguin Belly Slide",
  category: "animals",
  note: "A penguin waddles across the ice shelf past its friends, flops onto its belly and toboggans down the slope into the sea with a splash.",
  tags: ["penguin", "antarctic", "ice", "animals", "funny", "loader"],
  cols: 92, rows: 32, fps: 24,
  palette: palette(P),
};

const PER = 11;
const groundY = (x) => (x < 52 ? 23 : x < 76 ? 23 + smooth((x - 52) / 24) * 5 : 28);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) fn(x, y, dx, dy);
    }
  };
  // standing penguin facing dir, feet at (x, y), tilt rocks the body
  const stand = (x, y, dir, tilt, step, flap, scale = 1, look = 0) => {
    const H = 8 * scale, W = 3.4 * scale;
    for (let j = 0; j < H; j++) {
      const yy = y - 1 - j;
      const u = j / H;
      const off = tilt * (j / H) * 2;
      const w = W * (u < 0.65 ? Math.sqrt(1 - ((u - 0.35) / 0.42) ** 2 * 0.7) : 0.62 + (0.75 - u) * 0.5);
      for (let i = Math.floor(-w); i <= Math.ceil(w); i++) {
        const xx = x + off + i;
        const front = i * dir > w * 0.05 - (u < 0.72 ? w * 0.55 : -1);
        const k = u > 0.72 ? (i * dir > w * 0.25 ? 2 : 0) : front ? 3 : i * dir < -w * 0.6 ? 0 : 1;
        g.set(xx, yy, "█", KEYS[PEN + k]);
      }
    }
    const hy = y - 1 - H * 0.83, hx = x + tilt * 1.7;
    g.set(hx + dir * (W * 0.45 + look), hy, "●", KEYS[PEN + 7]);
    g.set(hx + dir * (W * 0.62 + 1 + look), hy + 0.6, dir > 0 ? "►" : "◄", KEYS[PEN + 5]);
    g.set(hx + dir * (W * 0.62 + look), hy + 0.6, "█", KEYS[PEN + 5]);
    g.set(hx + dir * W * 0.2, hy + 1.2, "▄", KEYS[PEN + 6]);
    // flipper
    const fx = x + tilt - dir * 0.5, fy = y - H * 0.55;
    g.line(fx, fy, fx - dir * (1 + flap * 1.5), fy + 2.5 - flap * 1.5, "█", KEYS[PEN + 1]);
    // feet
    g.text(x - 1 + (step > 0 ? 1 : 0), y - 0.5, dir > 0 ? "▀▀▄" : "▄▀▀", KEYS[PEN + 5]);
  };
  const R = rng(3);
  const flakes = Array.from({ length: 50 }, () => [R() * cols, R() * rows, 0.6 + R()]);
  return (t) => {
    g.clear();
    const SEAY = 28;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", KEYS[SKY + Math.min(9, Math.floor((y / SEAY) * 10))]);
    // distant icebergs on the horizon drift slowly
    for (let x = 0; x < cols; x++) {
      const wx = x + t * 0.6;
      const h = Math.max(0, fbm(wx * 0.04, 2, 3, 4) - 0.36) * 30;
      for (let y = Math.floor(SEAY - h); y < SEAY; y++) g.set(x, y, y < SEAY - h + 1.5 ? "█" : "▓", KEYS[BERG + Math.min(5, Math.floor(clamp(0.9 - (y - (SEAY - h)) * 0.06 + noise2(wx * 0.3, y * 0.3, 1) * 0.3) * 6))]);
    }
    for (let y = SEAY; y < rows; y++) for (let x = 0; x < cols; x++) {
      const wv = Math.sin(x * 0.35 - t * 2.5 + y * 0.8);
      g.set(x, y, wv > 0.7 ? "▀" : "█", KEYS[wv > 0.7 ? FOAM : SEA + 1 + Math.floor((wv + 1) * 1.4)]);
    }
    // the ice shelf with its slope down to the water
    for (let x = 0; x < 80; x++) {
      const gy = groundY(x);
      for (let y = Math.floor(gy); y < rows; y++) {
        if (x >= 76 && y < SEAY) continue;
        const v = clamp(0.95 - (y - gy) * 0.07 - noise2(x * 0.2, y * 0.5, 2) * 0.25);
        const cliff = x > 74;
        g.set(x, y, cliff ? "▓" : "█", KEYS[ICE + (y < gy + 1 ? 7 : Math.min(7, Math.floor(v * 8)))]);
      }
    }
    // friends standing on the left, turning their heads
    stand(10, 23, 1, 0, 0, 0.1, 0.9, Math.sin(t * 0.7) > 0.3 ? -1 : 0);
    stand(19, 23.4, -1, 0, 0, 0.1 + Math.max(0, Math.sin(t * 2.2)) * 0.6, 0.8, 0);
    // the hero
    const p = ((t % PER) + PER) % PER;
    if (p < 6) {
      const x = 22 + p * 5;
      const ph = p * 7;
      stand(x, 23, 1, Math.sin(ph) * 0.5, Math.sin(ph), Math.abs(Math.sin(ph)) * 0.6);
    } else if (p < 6.6) {
      const u = (p - 6) / 0.6;
      const x = 52 + u * 3;
      ell(x, 21.5 + u * 0.8, 4 + u * 2, 3.5 - u * 1.2, (xx, yy, dx, dy) => g.set(xx, yy, "█", KEYS[PEN + (dy > 0.2 ? 3 : 0)]));
      g.set(x + 4 + u * 2, 21 + u, "►", KEYS[PEN + 5]);
    } else if (p < 8.8) {
      const u = (p - 6.6) / 2.2;
      const x = 55 + smooth(u) * 22 + u * 2;
      const y = groundY(x) - 1.2;
      const ang = (groundY(x + 1) - groundY(x - 1)) / 2;
      for (let k = -6; k <= 6; k++) for (let w = -1; w <= 0; w++) {
        const xx = x + k, yy = y + k * ang + w;
        g.set(xx, yy, "█", KEYS[PEN + (w === 0 ? 3 : k > 4 ? 0 : 1)]);
      }
      g.set(x + 6, y + 6 * ang - 1, "●", KEYS[PEN + 7]);
      g.set(x + 7, y + 7 * ang - 0.5, "►", KEYS[PEN + 5]);
      g.text(x - 8, y - 6 * ang, "▀▄", KEYS[PEN + 5]);
      g.line(x - 1, y - 1.5, x - 4, y - 2.6, "█", KEYS[PEN + 1]);
      for (let k = 1; k <= 6; k++) g.set(x - 6 - k * 1.5, groundY(x - 6 - k * 1.5) - 0.2 - (k % 2), k < 3 ? "*" : "·", KEYS[FOAM + (k < 3 ? 1 : 0)]);
    } else {
      const u = (p - 8.8) / (PER - 8.8);
      const x = 80 + u * 6;
      if (u < 0.6) {
        for (let k = 0; k < 14; k++) {
          const a = (k / 13) * Math.PI;
          const r = 2 + u * 14;
          g.set(x + Math.cos(a) * r, 28 - Math.sin(a) * r * 0.45 * (1 - u), u < 0.3 ? "█" : "▒", KEYS[FOAM + (k % 2)]);
        }
        g.text(x - 3, 28, "≈≈≈≈≈≈", KEYS[FOAM + 1]);
      } else {
        // head bobbing back up
        const hx = 82 + (u - 0.6) * 10;
        g.text(hx, 28.6, "▄█▄", KEYS[PEN]); g.set(hx + 2, 28.6, "●", KEYS[PEN + 7]); g.set(hx + 3, 29, "►", KEYS[PEN + 5]);
        g.text(hx - 2, 29.6, "≈≈≈≈≈≈", KEYS[FOAM]);
      }
    }
    for (const [fx, fy, sp] of flakes) {
      const y = (fy + t * sp * 1.8) % rows, x = (fx + Math.sin(t + fy) * 1.2 + cols) % cols;
      const i = Math.floor(x) + Math.floor(y) * cols;
      if (y < 21) g.co[i] = KEYS[FOAM + 1];
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sand-crab-scuttle":()=>{
/* sand-crab-scuttle: a red crab scuttling sideways across the beach, dodging the waves as they wash in. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#4a9ad8", "#7ab8e8", "#b4d8f4"], 4));
const SEA = add(gradient(["#0a4a7a", "#0e6a9a", "#1a8ab4", "#3aaac8", "#7accd8"], 8));
const FOAM = add(["#e8f4f8", "#ffffff", "#b4dce8"]);
const WET = add(gradient(["#6a5a3e", "#8a7650", "#a48e62"], 4));
const SAND = add(gradient(["#b49a6a", "#ccb07a", "#e0c48c", "#f0d8a4"], 8));
const BITS = add(["#f4e8dc", "#e8a4a0", "#8a7a6a", "#2a6a3a"]);
const CRAB = add(["#7a1a0a", "#b42a12", "#e04a1e", "#ff7a3a", "#ffb07a", "#1a0a06", "#ffffff"]);

const meta = {
  slug: "sand-crab-scuttle",
  name: "Sand Crab Scuttle",
  category: "animals",
  note: "A red crab scuttles sideways across a sunny beach, claws raised, darting up the sand whenever a wave washes in.",
  tags: ["crab", "beach", "summer", "sea", "animals", "loader"],
  cols: 88, rows: 28, fps: 24,
  palette: palette(P),
};

const PER = 10;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(14);
  const bits = Array.from({ length: 26 }, () => [Math.floor(R() * cols), 14 + Math.floor(R() * 14), Math.floor(R() * 4)]);
  return (t) => {
    g.clear();
    // wave cycle: wash reaches a row then drains back
    const wp = (t % 5) / 5;
    const reach = 9.5 + Math.sin(wp * Math.PI) ** 1.5 * 6;
    const wetLine = 9.5 + 6.5 * Math.max(Math.sin(Math.min(1, wp + 0.08) * Math.PI) ** 1.5, 0.75 * (wp > 0.5 ? 1 : 0) * (1 - (wp - 0.5) * 2) + 0.2);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const edge = reach + Math.sin(x * 0.12 + t * 0.4) * 1.2 + noise2(x * 0.1, t * 0.2, 3) * 1.5;
      if (y < 4) { g.set(x, y, "█", KEYS[SKY + Math.min(3, y)]); continue; }
      if (y < 9) {
        const w = Math.sin(x * 0.3 - t * 1.5 + y * 2) + noise2(x * 0.2 - t, y, 1) - 0.4;
        g.set(x, y, w > 0.7 ? "▀" : "█", w > 0.7 ? KEYS[FOAM + 2] : KEYS[SEA + Math.min(7, y - 4 + (w > 0 ? 2 : 0))]);
        continue;
      }
      if (y < edge - 0.8) {
        const w = Math.sin(x * 0.25 - t * 2 + y * 1.5) > 0.5;
        g.set(x, y, w ? "▒" : "█", KEYS[SEA + 5 + Math.min(2, Math.floor((y - 9) / 4)) + (w ? 0 : 0)]);
      } else if (y < edge + 0.4) g.set(x, y, (x + Math.floor(t * 6)) % 3 ? "▀" : "█", KEYS[FOAM + (x % 2)]);
      else if (y < wetLine + Math.sin(x * 0.12) * 1.2 + 1.5) g.set(x, y, noise2(x * 0.5, y, 4) > 0.6 ? "▓" : "█", KEYS[WET + Math.min(3, Math.floor((y - 9) / 4))]);
      else {
        const n = fbm(x * 0.15, y * 0.4, 3, 5);
        const rip = Math.sin(x * 0.5 + y * 1.2 + n * 3) > 0.8;
        g.set(x, y, rip ? "▒" : n > 0.55 ? "▓" : "█", KEYS[SAND + Math.min(7, Math.floor(n * 5 + (y - 12) * 0.18))]);
      }
    }
    for (const [x, y, k] of bits) if (y > reach + 1) g.set(x, y, ["●", "◆", "▪", "≈"][k], KEYS[BITS + k]);
    // the crab: scuttles left and right, retreats up the beach when the water reaches it
    const p = ((t % PER) + PER) % PER / PER;
    const cx = 44 + Math.sin(p * TAU) * 30;
    const vx = Math.cos(p * TAU);
    const flee = clamp((reach - 12.5) / 2.5);
    const cy = 20 + flee * 3;
    const step = Math.floor(t * 14) % 2;
    // footprints
    for (let k = 1; k < 16; k++) {
      const pk = p - k * 0.008;
      const fx = 44 + Math.sin(pk * TAU) * 30;
      if (cy + 2 > reach + 1) g.set(fx, cy + 3, k % 2 ? "·" : ":", KEYS[WET + 1]);
    }
    // legs
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const lx = cx + s * (5 + i * 1.8), up = (i + (s > 0 ? 1 : 0) + step) % 2;
      g.set(lx, cy + 1, s > 0 ? "\\" : "/", KEYS[CRAB + 1]);
      g.set(lx + s * 0.8, cy + 2 - up * 0.6, s > 0 ? "\\" : "/", KEYS[CRAB + 1]);
    }
    // body
    for (let y = -3; y <= 1; y++) for (let x = -8; x <= 8; x++) {
      const d = (x / 8.5) ** 2 + ((y + 0.8) / 2.6) ** 2;
      if (d > 1) continue;
      g.set(cx + x, cy + y, y === 1 ? "▀" : "█", KEYS[CRAB + Math.min(4, Math.floor(clamp(0.8 - (y + 1) * 0.25 - Math.abs(x) * 0.04) * 5))]);
    }
    for (let x = -3; x <= 3; x += 2) g.set(cx + x, cy - 1, "·", KEYS[CRAB + 4]);
    // eye stalks
    for (const s of [-1, 1]) { g.set(cx + s * 2, cy - 4, "│", KEYS[CRAB + 1]); g.set(cx + s * 2, cy - 5, "●", KEYS[CRAB + 5]); }
    // claws wave up and snap
    const snap = Math.sin(t * 6) > 0.4;
    for (const s of [-1, 1]) {
      const lift = Math.sin(t * 3 + s) * 0.8 + (flee > 0.3 ? -1 : 0);
      const ax = cx + s * 9, ay = cy - 1.5 + lift * 0.5;
      g.set(ax, ay, "█", KEYS[CRAB + 2]);
      g.set(ax + s, ay - 1, "█", KEYS[CRAB + 2]);
      const px = ax + s * 2, py = ay - 2 + lift * 0.5;
      g.text(Math.round(px) - 1, Math.round(py), "███", KEYS[CRAB + 3]);
      g.text(Math.round(px) - 1, Math.round(py) - 1, snap ? "▄ ▄" : "▄▄▄", KEYS[CRAB + 2]);
      g.set(Math.round(px), Math.round(py) - 1, snap ? " " : "▄", KEYS[CRAB + 2]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sleeping-cat":()=>{
/* sleeping-cat: a ginger tabby curled up asleep on a cushion, breathing slowly while z's drift up. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#1a120e", "#2a1e16", "#3e2c1e", "#544028", "#6a5232"], 10));
const LAMP = add(["#8a6a3a", "#b08a4a"]);
const CUSH = add(gradient(["#3a0e1a", "#5a1628", "#7e2038", "#a43048", "#c44a5a"], 8));
const FUR = add(gradient(["#7a3a10", "#a8521a", "#cc6e24", "#e48a34", "#f4a84e", "#fcc880"], 12));
const STRIPE = add(["#5a2a0c", "#7a3a12"]);
const PINK = add(["#e88a8a", "#f4b0a8"]);
const DARK = add(["#1a0e08"]);
const ZZ = add(["#a8b8e0", "#d0dcf4", "#ffffff"]);
const WHISK = add(["#f4e8d8"]);

const meta = {
  slug: "sleeping-cat",
  name: "Sleeping Cat",
  category: "animals",
  note: "A ginger tabby curled up asleep on a red cushion, breathing slowly as little z's drift up into the warm room.",
  tags: ["cat", "pets", "sleep", "cozy", "loader", "404"],
  cols: 80, rows: 30, fps: 20,
  palette: palette(P),
};

const SH = " ░▒▓█";
const BIGZ = ["▀▀█", "▄▀ ", "█▄▄"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  return (t) => {
    g.clear();
    const br = Math.sin(t * 1.5);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - 14) / 2, y - 3);
      const v = clamp(0.25 + Math.exp(-d / 14) * 0.6 + (fbm(x * 0.05, y * 0.1, 3, 1) - 0.5) * 0.2);
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 4))], KEYS[WALL + Math.min(9, Math.floor(v * 10))]);
    }
    for (let y = 21; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, (x + y) % 4 === 0 ? "▒" : "▓", KEYS[WALL + 2 + ((x >> 2) + y) % 2]);
    for (let y = 16; y < 29; y++) for (let x = 4; x < 76; x++) {
      const d = Math.hypot((x - 40) / 36, (y - 23.5) / 5.5);
      if (d > 1) continue;
      const tuft = Math.hypot(((x - 40) % 12 + 12) % 12 - 6, (y - 23) * 2) < 1.5;
      const lit = clamp(0.8 - (y - 18) * 0.07 - d * 0.3);
      g.set(x, y, tuft ? "●" : d > 0.9 ? "▓" : "█", KEYS[CUSH + Math.min(7, Math.floor(lit * 8) - (tuft ? 2 : 0))]);
    }
    const bcx = 44, bcy = 17.5, brx = 20, bry = 6.2 * (1 + br * 0.045);
    for (let y = Math.floor(bcy - bry - 1); y <= bcy + bry; y++) for (let x = bcx - brx - 1; x <= bcx + brx + 1; x++) {
      const dx = (x - bcx) / brx, dy = (y - bcy) / bry;
      const dd = dx * dx + dy * dy;
      if (dd > 1) continue;
      const ang = Math.atan2(dy, dx);
      const stripe = Math.sin(ang * 11 + noise2(x * 0.2, y * 0.3, 2) * 2) > 0.55 && dd > 0.25;
      const lit = clamp(0.5 - dy * 0.35 - dx * 0.1 + Math.sqrt(1 - dd) * 0.35);
      g.set(x, y, stripe ? "▓" : dd > 0.85 ? "▓" : "█", stripe ? KEYS[STRIPE + (lit > 0.5 ? 1 : 0)] : KEYS[FUR + Math.min(11, Math.floor(lit * 12))]);
    }
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const a = -0.2 + u * 2.6;
      const x = 46 + Math.cos(a) * 21 * (1 - u * 0.25);
      const y = 19.5 + Math.sin(a) * 4.2 + u * 0.5;
      const th = 1.6 - u * 0.6;
      for (let k = -1; k <= 1; k++) {
        const yy = Math.round(y + k * th * 0.5);
        const ring = Math.floor(u * 14) % 2 === 0;
        g.set(x, yy, "█", ring ? KEYS[STRIPE + 1] : KEYS[FUR + (k < 0 ? 9 : 6)]);
      }
    }
    const hx = 25, hy = 17 + br * 0.25, hrx = 9.5, hry = 5;
    for (const [ex, dir] of [[hx - 6, -1], [hx + 5, 1]]) for (let k = 0; k < 4; k++) {
      const y = Math.round(hy - hry - 2 + k);
      const half = Math.floor(k * 0.8);
      for (let dx = -half; dx <= half + 1; dx++) g.set(ex + dx + (dir > 0 ? -k * 0.3 : k * 0.3), y, k > 0 && dx >= 0 && dx <= half ? "▓" : "█", k > 0 && dx >= 0 && dx <= half ? KEYS[PINK] : KEYS[FUR + 7]);
    }
    for (let y = Math.floor(hy - hry); y <= hy + hry; y++) for (let x = hx - hrx - 1; x <= hx + hrx + 1; x++) {
      const dx = (x - hx) / hrx, dy = (y - hy) / hry;
      const dd = dx * dx + dy * dy;
      if (dd > 1) continue;
      const lit = clamp(0.55 - dy * 0.3 + Math.sqrt(1 - dd) * 0.35);
      const forehead = dy < -0.35 && Math.abs(dx) < 0.3 && Math.round(x) % 2 === 0;
      const muzzle = dy > 0.05 && Math.abs(dx) < 0.42;
      g.set(x, y, forehead ? "▓" : "█", forehead ? KEYS[STRIPE] : KEYS[muzzle ? FUR + 11 : FUR + Math.min(11, Math.floor(lit * 12))]);
    }
    g.text(hx - 5, Math.round(hy), "\\__", KEYS[DARK]);
    g.text(hx + 3, Math.round(hy), "__/", KEYS[DARK]);
    g.text(hx - 1, Math.round(hy + 1), "▼", KEYS[PINK]);
    g.set(hx - 1, Math.round(hy + 2), "w", KEYS[DARK]);
    g.text(hx - 15, Math.round(hy + 1), "───", KEYS[WHISK]); g.text(hx - 14, Math.round(hy + 2), "──", KEYS[WHISK]);
    g.text(hx + 11, Math.round(hy + 1), "───", KEYS[WHISK]);
    for (let i = 0; i < 3; i++) {
      const a = ((t / 3.6) + i / 3) % 1;
      const zx = Math.round(hx + 9 + a * 14 + Math.sin(a * 6 + i) * 1.5), zy = Math.round(hy - 6 - a * 9);
      const key = KEYS[ZZ + (a < 0.3 ? 2 : a < 0.7 ? 1 : 0)];
      if (a > 0.45) g.block(zx, zy - 1, BIGZ.join("\n"), key);
      else g.set(zx, zy, a > 0.2 ? "Z" : "z", key);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"snake-slither":()=>{
/* snake-slither: a banded snake slithering across rippled desert sand in an S curve, leaving its track behind. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SAND = add(gradient(["#8a5a2a", "#a87238", "#c48c4a", "#dca862", "#ecc282", "#f6dca8"], 12));
const TRACK = add(["#7a4e24", "#94622e"]);
const ROCK = add(gradient(["#4a3a2e", "#6e5a48", "#948070"], 3));
const GREEN = add(gradient(["#14301a", "#1e4a22", "#2e6a2a", "#4a8a34", "#6eaa44"], 8));
const BAND = add(gradient(["#6a5a10", "#a88a1a", "#e0c040", "#f4e07a"], 5));
const EYE = add(["#0a0a06", "#ffe680"]);
const TONGUE = add(["#e02a3a"]);
const SHADOW = add(["#6a4420"]);

const meta = {
  slug: "snake-slither",
  name: "Slithering Snake",
  category: "animals",
  note: "A banded green snake slithers across rippled desert sand in a smooth S curve, flicking its tongue and leaving a track.",
  tags: ["snake", "reptile", "desert", "loader", "wallpaper"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(P),
};

const N = 130, LAG = 0.03;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(71);
  const rocks = Array.from({ length: 7 }, () => [Math.floor(r() * cols), Math.floor(r() * rows), 1.5 + r() * 2.5]);
  const base = (tau) => [cols / 2 + Math.sin(tau * 0.32) * 34, rows / 2 + Math.sin(tau * 0.64) * 8];
  const path = (tau) => {
    const [x, y] = base(tau), [x2, y2] = base(tau + 0.01);
    const dx = (x2 - x), dy = (y2 - y) * 2, l = Math.hypot(dx, dy) || 1;
    const w = Math.sin(tau * 4.2) * 2.2;
    return [x - (dy / l) * w * 2, y + (dx / l) * w * 0.5];
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dune = fbm(x * 0.03, y * 0.06, 3, 3);
      const rip = Math.sin(x * 0.22 + y * 0.7 + dune * 6);
      const v = clamp(0.45 + (dune - 0.5) * 0.9 + rip * 0.1);
      g.set(x, y, v > 0.62 ? "▓" : "▒", KEYS[SAND + Math.min(11, Math.floor(v * 12))]);
    }
    for (const [rx, ry, rr] of rocks) for (let y = Math.floor(ry - rr / 2); y <= ry + rr / 2; y++) for (let x = Math.floor(rx - rr); x <= rx + rr; x++) {
      const d = Math.hypot((x - rx) / rr, (y - ry) / (rr / 2));
      if (d < 1) g.set(x, y, d > 0.8 ? "▓" : "█", KEYS[ROCK + Math.min(2, Math.floor((1 - d) * 2 + (y < ry ? 1 : 0)))]);
      else if (d < 1.3 && y > ry) g.set(x + 1, y, "▒", KEYS[SHADOW]);
    }
    for (let i = N; i < N + 260; i += 1) {
      const [x, y] = path(t - i * LAG);
      if (x < -2 || x > cols + 2) continue;
      const fade = (i - N) / 260;
      g.set(x, y, fade < 0.6 ? "▒" : "░", KEYS[TRACK + (fade < 0.5 ? 0 : 1)]);
      g.set(x, y + 1, "░", KEYS[TRACK + 1]);
    }
    for (let i = N; i >= 0; i -= 1) {
      const u = i / N;
      const [x, y] = path(t - i * LAG);
      if (x < -4 || x > cols + 4) continue;
      const [x2, y2] = path(t - (i + 1) * LAG);
      const ang = Math.atan2((y - y2) * 2, x - x2);
      const rad = i < 4 ? 1.9 : 1.65 * Math.pow(1 - u, 0.6) + 0.3;
      const banded = i > 10 && Math.floor(i / 8) % 3 === 0;
      for (let yy = Math.floor(y - rad); yy <= y + rad; yy++) for (let xx = Math.floor(x - rad * 2); xx <= x + rad * 2; xx++) {
        const dx = (xx - x) / 2, dy = yy - y;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1) continue;
        const side = -dx * Math.sin(ang) + dy * Math.cos(ang);
        const lit = clamp(0.65 - d * 0.35 - dy * 0.12 + (1 - u) * 0.1);
        if (banded) g.set(xx, yy, d > 0.75 ? "▓" : "█", KEYS[BAND + Math.min(4, Math.floor(lit * 5))]);
        else {
          const diamond = Math.abs(side) < 0.5 && (i % 5) < 3;
          g.set(xx, yy, d > 0.75 ? "▓" : "█", KEYS[GREEN + Math.min(7, Math.floor(lit * 8) - (diamond ? 2 : 0))]);
        }
      }
    }
    const [hx, hy] = path(t);
    const [px, py] = path(t - LAG);
    const a = Math.atan2((hy - py) * 2, hx - px);
    const fx = Math.cos(a), fy = Math.sin(a) * 0.5;
    for (let k = 1; k <= 2; k++) for (let yy = -1; yy <= 1; yy++) g.set(hx + fx * k * 1.5, hy + fy * k * 1.5 + yy * (k === 2 ? 0.5 : 1), "█", KEYS[GREEN + 6]);
    const nx = -Math.sin(a), ny = Math.cos(a) * 0.5;
    g.set(hx + fx * 2 + nx * 2.4, hy + fy * 2 + ny * 2.4, "●", KEYS[EYE]);
    g.set(hx + fx * 2 - nx * 2.4, hy + fy * 2 - ny * 2.4, "●", KEYS[EYE]);
    if ((t % 1.3) < 0.4) {
      for (let k = 4; k <= 6; k++) g.set(hx + fx * k, hy + fy * k, "─", KEYS[TONGUE]);
      g.set(hx + fx * 7, hy + fy * 7, fx > 0 ? "<" : ">", KEYS[TONGUE]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"snow-fox-trot":()=>{
/* snow-fox-trot: a red fox trotting through fresh snow past pine woods, leaving a line of paw prints. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#8aa4c8", "#b4c4dc", "#dcd4e0", "#f4dccc", "#ffe4c4"], 10));
const MTN = add(gradient(["#7a8aa8", "#94a2bc", "#b4c0d4"], 4));
const PINE = add(gradient(["#0e2420", "#1a3a30", "#2a5244", "#3e6a58"], 6));
const SNOW = add(gradient(["#6a7ea4", "#90a4c8", "#b8c8e4", "#dce6f4", "#f6faff"], 10));
const FOX = add(gradient(["#6a2408", "#9a3a10", "#c85418", "#e8742a", "#f89a48", "#ffbc74"], 10));
const WHITE = add(["#f4f0ea", "#d8d4cc"]);
const DARK = add(["#1a0c06", "#3a1c0e"]);
const EYE = add(["#0a0604", "#ffe08a"]);
const PRINT = add(["#5a6e96", "#7a8eb4"]);

const meta = {
  slug: "snow-fox-trot",
  name: "Fox Trotting in Snow",
  category: "animals",
  note: "A red fox trots through fresh powder past snowy pine woods, bushy tail swaying and paw prints trailing behind it as snow falls.",
  tags: ["fox", "winter", "snow", "animals", "forest", "wallpaper"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(4);
  const flakes = Array.from({ length: 140 }, () => [R() * cols, R() * rows, 0.5 + R() * 1.5, R() * TAU]);
  const GROUND = 22;
  const fill = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      if (d <= 1) fn(x, y, dx, dy, d);
    }
  };
  const pine = (x, base, h, k, dark) => {
    for (let j = 0; j < h; j++) {
      const w = (j / h) * h * 0.38 + 0.5;
      const y = base - h + j;
      for (let i = Math.floor(x - w); i <= x + w; i++) {
        const tier = (j % 3) === 0;
        const snowy = tier && Math.abs(i - x) < w - 0.5;
        g.set(i, y, snowy ? "▀" : "█", snowy ? KEYS[SNOW + 8] : KEYS[PINE + k + (i < x ? 0 : 1) - (dark ? 0 : 0)]);
      }
    }
    g.set(x, base, "█", KEYS[DARK + 1]);
  };
  return (t) => {
    const cam = t * 7;
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = y / GROUND;
      g.set(x, y, "█", KEYS[SKY + Math.min(9, Math.floor(v * 10))]);
    }
    for (let x = 0; x < cols; x++) {
      const wx = x + cam * 0.08;
      const h = 9 + fbm(wx * 0.03, 0.5, 4, 2) * 9;
      for (let y = Math.floor(GROUND - h); y < GROUND; y++) {
        const capped = y < GROUND - h + 2.5;
        g.set(x, y, capped ? "█" : "▓", KEYS[capped ? SNOW + 8 : MTN + Math.min(2, Math.floor((y - (GROUND - h)) / 3))]);
      }
    }
    // far pines then near pines
    for (let k = -2; k < 20; k++) {
      const wx = k * 7 + Math.floor(cam * 0.3 / 7) * 7;
      const x = Math.round(wx - cam * 0.3);
      const hh = 6 + Math.floor(noise2(wx * 0.3, 1, 3) * 6);
      pine(x, GROUND + 1, hh, 1, false);
    }
    for (let y = GROUND; y < rows; y++) for (let x = 0; x < cols; x++) {
      const wx = x + cam;
      const drift = fbm(wx * 0.06, y * 0.3, 3, 5);
      const v = clamp(0.95 - (y - GROUND) * 0.01 - drift * 0.35 + (y === GROUND ? 0.1 : 0));
      g.set(x, y, drift > 0.62 ? "▓" : "█", KEYS[SNOW + Math.min(9, Math.floor(v * 10))]);
    }
    for (let k = -1; k < 8; k++) {
      const wx = k * 17 + Math.floor(cam * 1.3 / 17) * 17;
      const x = Math.round(wx - cam * 1.3);
      const hh = 11 + Math.floor(noise2(wx * 0.2, 7, 3) * 6);
      if (noise2(wx * 0.13, 3, 9) > 0.58 && Math.abs(x - 50) > 22) pine(x, GROUND + 2, hh, 0, true);
    }
    // fox
    const ph = t * 7.5;
    const bx = 44, by = 24.5 + Math.sin(ph * 2) * 0.35;
    const foot = 31;
    // paw prints in world space, only behind the fox
    for (let k = Math.floor((cam - 10) / 3.5); k * 3.5 < cam + 40; k++) {
      const x = Math.round(k * 3.5 - cam + 40);
      if (x > bx - 4 || x < 0) continue;
      g.text(x, foot + 1 + (k % 2), "●", KEYS[PRINT + (k % 2)]);
    }
    fill(bx, foot + 1, 13, 1.4, (x, y) => g.set(x, y, "▓", KEYS[SNOW + 3]));
    // tail
    const sway = Math.sin(ph * 0.5) * 1.2;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const x = bx - 10 - u * 16;
      const y = by - 1 - Math.sin(u * 2.2) * 2.6 + sway * u + u * u * 1.5;
      const r = 1.2 + Math.sin(Math.PI * Math.min(1, u * 1.05)) * 2.4;
      fill(x, y, r * 1.3, r * 0.65, (cx, cy, dx, dy) => {
        const tip = u > 0.8;
        const lit = clamp(0.7 - dy * 0.4);
        g.set(cx, cy, dy > 0.6 ? "▓" : "█", tip ? KEYS[WHITE + (dy > 0.4 ? 1 : 0)] : KEYS[FOX + 3 + Math.floor(lit * 6)]);
      });
    }
    // legs (far pair first, darker)
    const legs = [[-8, 0, 0.6], [7, Math.PI, 0.6], [-6, Math.PI, 1], [9, 0, 1]];
    for (const [ox, off, near] of legs) {
      const s = Math.sin(ph + off);
      const lift = Math.max(0, Math.cos(ph + off)) * 1.2;
      const hx = bx + ox, hy = by + 1.5;
      const fx = hx + s * 2.6, fy = foot - lift;
      const kx = (hx + fx) / 2 + 0.8, ky = (hy + fy) / 2;
      for (const o of [0, 1]) {
        g.line(hx + o, hy, kx + o, ky, "█", KEYS[near > 0.8 ? FOX + 4 : FOX + 1]);
        g.line(kx + o, ky, fx + o, fy, "█", KEYS[DARK + (near > 0.8 ? 1 : 0)]);
      }
      g.text(fx, fy, "▀▀▀", KEYS[DARK]);
    }
    // body
    fill(bx, by, 11.5, 3.3, (x, y, dx, dy) => {
      const lit = clamp(0.75 - dy * 0.45 + dx * 0.1);
      const belly = dy > 0.45 && dx > -0.2;
      g.set(x, y, "█", belly ? KEYS[WHITE] : KEYS[FOX + Math.min(9, 2 + Math.floor(lit * 8))]);
    });
    // neck, head, snout, ears
    const hx = bx + 12.5, hy = by - 3.2 + Math.sin(ph * 2 + 0.5) * 0.25;
    fill(bx + 9, by - 1.5, 4, 2.6, (x, y, dx, dy) => g.set(x, y, "█", dy > 0.2 && dx > 0 ? KEYS[WHITE] : KEYS[FOX + 6]));
    fill(hx, hy, 4.6, 2.5, (x, y, dx, dy) => {
      const cheek = dy > 0.25;
      g.set(x, y, "█", cheek ? KEYS[WHITE] : KEYS[FOX + Math.min(9, 5 + Math.floor((1 - dy) * 2.5))]);
    });
    for (let x = Math.floor(hx + 3); x <= hx + 8.5; x++) {
      const u = (x - (hx + 3)) / 5.5;
      g.set(x, Math.round(hy + 0.2), "█", KEYS[FOX + 7]);
      if (u < 0.75) g.set(x, Math.round(hy + 1.2), "▀", KEYS[WHITE]);
    }
    g.set(Math.round(hx + 9), Math.round(hy + 0.2), "●", KEYS[EYE]);
    for (const ex of [-1.8, 1.0]) {
      g.set(hx + ex, hy - 4.2, "▄", KEYS[DARK]);
      g.text(Math.floor(hx + ex - 0.5), hy - 3.2, "█▌", KEYS[FOX + 3]);
      g.set(Math.floor(hx + ex - 0.5), hy - 3.2, "▐", KEYS[DARK + 1]);
      g.text(Math.floor(hx + ex - 1), hy - 2.4, "███", KEYS[FOX + 5]);
    }
    g.set(Math.round(hx + 2), Math.round(hy - 0.6), "●", KEYS[EYE]);
    // falling snow over everything
    for (const [sx, sy, sp, ph2] of flakes) {
      const y = (sy + t * sp * 2.2) % rows;
      const x = ((sx - t * 2 + Math.sin(t * 0.8 + ph2) * 1.5) % cols + cols) % cols;
      if (sp > 1.3) g.set(x, y, "█", KEYS[SNOW + 9]);
      else { const i = Math.floor(x) + Math.floor(y) * cols; if (g.ch[i] === "█" || g.ch[i] === "▓") g.co[i] = KEYS[SNOW + 9]; }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spider-web":()=>{
/* spider-web: a spider spins an orb web at dusk, spoke by spoke and then round and round, until dew glints on it. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#06060e", "#0e1020", "#1a1a34", "#2a2444", "#3e3050", "#56405a"], 12));
const LEAF = add(gradient(["#081208", "#12240e", "#1e3a16", "#2e5220"], 4));
const TWIG = add(["#2a1a10", "#4a321e"]);
const SILK = add(["#5a6478", "#9aa4bc", "#d4dcee", "#ffffff"]);
const DEW = add(["#a8f0ff", "#ffffff"]);
const SPIDER = add(["#1a0e06", "#5a3412", "#b8742a", "#f0b050"]);

const meta = {
  slug: "spider-web",
  name: "Spider Web",
  category: "animals",
  note: "A spider spins an orb web at dusk, spoke by spoke and then round and round, until dew glints along the finished threads.",
  tags: ["spider", "web", "halloween", "night", "loader", "404"],
  cols: 84, rows: 36, fps: 20,
  palette: palette(P),
};

const CYCLE = 22, NS = 16, TURNS = 9;
const SH = " ░▒▓█";
const segCh = (dx, dy) => { const a = Math.atan2(dy * 2, dx); const s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)); return s < 0.38 ? "─" : c < 0.38 ? "│" : (dx > 0) === (dy > 0) ? "\\" : "/"; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 42, cy = 17;
  const r = rng(66);
  const spokes = Array.from({ length: NS }, (_, i) => {
    const a = (i / NS) * TAU + (r() - 0.5) * 0.12;
    return { a, R: 15.5 + r() * 2.5 };
  });
  const pt = (i, rad) => { const s = spokes[((i % NS) + NS) % NS]; return [cx + Math.cos(s.a) * rad * 2.1, cy + Math.sin(s.a) * rad]; };
  const M = NS * TURNS;
  const spiral = Array.from({ length: M + 1 }, (_, k) => { const f = k / M; return pt(k, spokes[k % NS].R * (0.95 - f * 0.8)); });
  const dew = Array.from({ length: 40 }, () => [Math.floor(r() * M), r() * TAU]);
  const drawSeg = (x0, y0, x1, y1, key) => g.line(x0, y0, x1, y1, segCh(x1 - x0, y1 - y0), key);
  const spider = (x, y, t) => {
    const step = Math.floor(t * 8) % 2;
    g.text(x - 3, y - 1, step ? "╲╲ ╱╱" : "╲│ │╱", KEYS[SPIDER + 1]);
    g.text(x - 2, y, "(", KEYS[SPIDER + 1]); g.text(x + 2, y, ")", KEYS[SPIDER + 1]);
    g.set(x - 1, y, "●", KEYS[SPIDER + 2]); g.set(x, y, "●", KEYS[SPIDER + 3]); g.set(x + 1, y, "●", KEYS[SPIDER + 2]);
    g.text(x - 3, y + 1, step ? "╱╱ ╲╲" : "╱│ │╲", KEYS[SPIDER + 1]);
  };
  return (t) => {
    g.clear();
    const p = (t + 12) % CYCLE;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = fbm(x * 0.05 + t * 0.02, y * 0.1, 3, 2);
      const bok = noise2(x * 0.15, y * 0.3, 9);
      const v = clamp(0.2 + (1 - y / rows) * 0.45 + (n - 0.5) * 0.5 + (bok > 0.8 ? 0.2 : 0));
      g.set(x, y, SH[1 + Math.min(3, Math.floor(v * 3.6))], KEYS[BG + Math.min(11, Math.floor(v * 12))]);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const e = Math.min(x / 2, cols / 2 - x / 2, y, rows - y);
      const n = fbm(x * 0.12, y * 0.25, 3, 5);
      if (e + (n - 0.5) * 8 < 2.5) g.set(x, y, n > 0.55 ? "▓" : "█", KEYS[LEAF + Math.min(3, Math.floor(n * 4))]);
    }
    for (let k = 0; k < 18; k++) g.set(2 + k, 1 + Math.floor(k * 0.35), "▀", KEYS[TWIG + 1]);
    for (let k = 0; k < 18; k++) g.set(cols - 3 - k, rows - 2 - Math.floor(k * 0.3), "▄", KEYS[TWIG + 1]);
    const spokeT = 7, spiralT = 11;
    const fade = p > CYCLE - 1.2 ? (CYCLE - p) / 1.2 : 1;
    const silk = KEYS[SILK + (fade > 0.6 ? 1 : 0)];
    const spokesDone = Math.min(NS, (p / spokeT) * NS);
    let sx = cx, sy = cy;
    for (let i = 0; i < Math.ceil(spokesDone); i++) {
      const f = Math.min(1, spokesDone - i);
      const [ex, ey] = pt(i, spokes[i].R * f);
      drawSeg(cx, cy, ex, ey, silk);
      if (f < 1) { const back = f; [sx, sy] = [ex, ey]; }
    }
    if (p >= spokeT) {
      const k = Math.min(M, Math.floor(((p - spokeT) / spiralT) * M));
      for (let j = 0; j < k; j++) drawSeg(spiral[j][0], spiral[j][1], spiral[j + 1][0], spiral[j + 1][1], KEYS[SILK + (fade > 0.6 ? 2 : 0)]);
      if (k < M) [sx, sy] = spiral[k];
      else { sx = cx; sy = cy; }
      if (k >= M) for (const [d, ph] of dew) {
        const s = Math.sin(t * 2 + ph);
        g.set(spiral[d][0], spiral[d][1], s > 0.6 ? "●" : "°", KEYS[DEW + (s > 0.6 ? 1 : 0)]);
      }
    }
    for (let i = 0; i < NS; i += 4) if (i < spokesDone) { const [ex, ey] = pt(i, spokes[i].R); g.set(ex, ey, "+", KEYS[SILK + 2]); }
    g.set(cx, cy, "◆", KEYS[SILK + 3]);
    if (fade > 0.3) spider(Math.round(sx), Math.round(sy), t);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"swimming-whale":()=>{
/* swimming-whale: a humpback whale gliding beneath the waves, surfacing now and then to blow a spout. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#3a78c0", "#6aa2dc", "#a4ccec", "#d8ecf8"], 8));
const CLOUD = add(["#e4eef6", "#ffffff"]);
const SEA = add(gradient(["#0a2a50", "#104070", "#185890", "#2270a8", "#3a8cc0", "#5aa8d4", "#84c4e4"], 14));
const BACK = add(gradient(["#06080e", "#0e1420", "#182232", "#243248", "#36485e"], 8));
const BELLY = add(gradient(["#7a8ea4", "#a4b6c8", "#cad8e4"], 4));
const FOAM = add(["#bfe4f4", "#ffffff"]);
const EYE = add(["#05080e"]);

const meta = {
  slug: "swimming-whale",
  name: "Swimming Whale",
  category: "animals",
  note: "A humpback whale glides beneath the waves through shafts of light, rising now and then to blow a spout.",
  tags: ["whale", "ocean", "sea", "underwater", "hero", "wallpaper"],
  cols: 100, rows: 34, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const CYCLE = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const surf = 8;
  const r = rng(17);
  const motes = Array.from({ length: 70 }, () => [r() * cols, surf + 1 + r() * (rows - surf - 1), 0.5 + r() * 2, r() < 0.15]);
  const spout = Array.from({ length: 60 }, () => [r() - 0.5, r(), 0.6 + r() * 0.6]);
  const L = 56;
  return (t) => {
    g.clear();
    const p = (t % CYCLE) / CYCLE;
    const rise = smooth(clamp((p - 0.35) / 0.2)) * (1 - smooth(clamp((p - 0.75) / 0.2)));
    const wy = 21 - rise * 9.2 + Math.sin(t * 0.8) * 0.6;
    const hx = 72 + Math.sin(t * 0.3) * 4;
    for (let y = 0; y < surf; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.04 - t * 0.05, y * 0.3, 3, 4);
      const v = clamp(0.2 + (y / surf) * 0.75);
      if (c > 0.6 && y < surf - 2) g.set(x, y, c > 0.67 ? "█" : "▓", KEYS[CLOUD + (c > 0.65 ? 1 : 0)]);
      else g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(7, Math.floor(v * 8))]);
    }
    for (let y = surf; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = (y - surf) / (rows - surf);
      const ray = Math.sin((x + y * 0.7) * 0.16 - t * 0.25) > 0.75 ? 0.12 * (1 - d) : 0;
      const n = fbm(x * 0.05 + t * 0.15, y * 0.15, 3, 2);
      const v = clamp(0.92 - d * 0.75 + ray + (n - 0.5) * 0.25);
      g.set(x, y, ray > 0.03 ? "▒" : "▓", KEYS[SEA + Math.min(13, Math.floor(v * 14))]);
    }
    for (let x = 0; x < cols; x++) {
      const n = noise2(x * 0.3 + t * 1.2, 1, 3);
      g.set(x, surf, n > 0.6 ? "~" : n > 0.3 ? "≈" : "▀", KEYS[FOAM + (n > 0.6 ? 1 : 0)]);
    }
    for (const [mx, my, sp, big] of motes) {
      let x = (mx - t * sp * 2.2) % cols; if (x < 0) x += cols;
      g.set(x, my, big ? "o" : "·", KEYS[big ? FOAM : SEA + 12]);
    }
    const yc = (s) => wy + Math.sin(s * 3.2 - t * 2.4) * s * s * 2.2 + rise * s * 2.5;
    const half = (s) => s < 0.1 ? 1.8 + 3.4 * Math.sqrt(s / 0.1) : s < 0.42 ? 5.2 : 5.2 * Math.pow(1 - (s - 0.42) / 0.58, 1.3) + 0.45 + (s > 0.6 && s < 0.66 ? 0.8 : 0);
    const finA = Math.sin(t * 1.3) * 0.25;
    const finFront = () => { for (let k = 0; k <= 16; k++) {
      const fx = hx - L * 0.22 - k * 1.1, fy = yc(0.22) + 3.5 + k * 0.5 + Math.sin(finA) * k * 0.2;
      const w = k < 12 ? 2 : 1;
      for (let q = 0; q <= w; q++) g.set(fx + q, fy, "█", KEYS[BELLY + (q ? 2 : 1)]);
      if (k % 4 === 2) g.set(fx, fy + 1, "▀", KEYS[BELLY + 3]);
    } };
    for (let x = Math.floor(hx - L); x <= hx + 1; x++) {
      const s = (hx - x) / L;
      if (s < 0 || s > 1) continue;
      const c = yc(s), h = half(s);
      for (let y = Math.floor(c - h); y <= c + h; y++) {
        const rel = (y - c) / h;
        if (Math.abs(rel) > 1) continue;
        if (rel > 0.25) {
          const groove = s < 0.5 && Math.round(y) % 2 === 0;
          g.set(x, y, groove ? "▄" : "█", KEYS[BELLY + Math.min(3, Math.floor((rel - 0.25) * 3) + (groove ? 0 : 1))]);
        } else {
          const n = noise2(x * 0.4, y * 0.7, 6);
          const lit = clamp(0.55 - rel * 0.35 + (n - 0.5) * 0.3 - (rel < -0.8 ? 0.15 : 0) + (y < surf ? 0.3 : 0));
          g.set(x, y, n > 0.82 ? "▒" : "█", KEYS[BACK + Math.min(7, Math.floor(lit * 8))]);
        }
      }
      if (s < 0.2) g.set(x, Math.round(c + h * 0.3), "▀", KEYS[BACK]);
    }
    finFront();
    g.set(hx - L * 0.13, Math.round(yc(0.13) + 0.5), "●", KEYS[EYE]);
    for (let k = 0; k < 6; k++) g.set(hx - 1 - k * 1.6, Math.round(yc(0.02 + k * 0.03) - half(0.02 + k * 0.03) + 0.4), "▪", KEYS[BACK + 5]);
    const tx = hx - L, ty = yc(1);
    const flap = Math.sin(t * 2.4 - 3.2) * 1.5;
    for (let k = 0; k <= 11; k++) {
      const yy = ty + flap * k / 11;
      const th = k < 2 ? 1 : k < 9 ? 1.6 : 0.6;
      for (let q = -th; q <= th; q += 1) g.set(tx - k, yy + q * 0.6, Math.abs(q) >= th - 0.1 ? "▓" : "█", KEYS[BACK + (q < 0 ? 4 : 2)]);
    }
    g.set(tx - 6, ty + flap * 6 / 11, "▒", KEYS[BACK + 1]);
    if (rise > 0.6) {
      const bx = hx - L * 0.12, by = yc(0.12) - half(0.12);
      const amt = clamp((rise - 0.6) / 0.4);
      for (const [sx, ph, sp] of spout) {
        const a = (t * sp * 1.4 + ph) % 1;
        const h = a * 8 * amt;
        const x = bx + sx * (2 + a * 12) * amt;
        const y = Math.min(by, surf) - h + a * a * 3;
        if (y < -1) continue;
        g.set(x, y, a < 0.4 ? "█" : a < 0.7 ? "▓" : "░", KEYS[FOAM + (a < 0.6 ? 1 : 0)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"walking-dog":()=>{
/* walking-dog: a golden dog trotting along a park path, tail wagging and ears bouncing as the scenery rolls by. */
const { Grid, palette, gradient, KEYS, fbm, noise2, rng, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#4a8ad4", "#78aee4", "#acd0f0", "#dceef8"], 8));
const FAR = add(gradient(["#3a6a4a", "#4e8458", "#6a9e68"], 4));
const TREE = add(gradient(["#1e4a1e", "#2e6a26", "#4a8a34", "#6aa844"], 6));
const TRUNK = add(["#3a2614", "#5a3c20"]);
const GRASS = add(gradient(["#2e6a1e", "#4a8a28", "#6aa834"], 4));
const PATH = add(gradient(["#8a7458", "#a8906e", "#c4ac88", "#dcc6a2"], 6));
const FUR = add(gradient(["#7a4a1a", "#a06424", "#c48434", "#dca450", "#ecc070", "#f8dca0"], 12));
const DARK = add(["#140c06", "#2a1a0e"]);
const COLLAR = add(["#d8283a", "#f6d040"]);
const TONGUE = add(["#f07a8a"]);
const CLOUD = add(["#ffffff", "#e6eef6"]);

const meta = {
  slug: "walking-dog",
  name: "Walking Dog",
  category: "animals",
  note: "A golden dog trots happily along a park path, tail wagging and ears bouncing while the trees and clouds roll by.",
  tags: ["dog", "pets", "walk", "park", "loader", "hero"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(P),
};

const SH = " ░▒▓█";
const SPEED = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const gy = 25;
  const r = rng(91);
  const trees = Array.from({ length: 7 }, (_, i) => [i * 26 + r() * 10, 5 + r() * 3, 0.6 + r() * 0.4]);
  const blob = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
      if (d <= 1) fn(x, y, dx, dy, d);
    }
  };
  const cap = (x0, y0, x1, y1, rad, keyFn) => {
    const dx = x1 - x0, dy = (y1 - y0) * 2, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - rad); y <= Math.max(y0, y1) + rad; y++) for (let x = Math.floor(Math.min(x0, x1) - rad * 2); x <= Math.max(x0, x1) + rad * 2; x++) {
      const px = x - x0, py = (y - y0) * 2;
      const u = clamp((px * dx + py * dy) / L2);
      const d = Math.hypot(px - u * dx, py - u * dy) / (rad * 2);
      if (d <= 1) g.set(x, y, d > 0.8 ? "▓" : "█", keyFn(d, y));
    }
  };
  const furKey = (shade) => (d, y) => KEYS[FUR + Math.max(0, Math.min(11, Math.floor(shade * 12 - d * 2)))];
  return (t) => {
    g.clear();
    const scroll = t * SPEED;
    for (let y = 0; y < gy; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.15 + (y / gy) * 0.85);
      const c = fbm((x + scroll * 0.08) * 0.04, y * 0.25, 3, 5);
      if (c > 0.62 && y < 9) g.set(x, y, c > 0.68 ? "█" : "▓", KEYS[CLOUD + (c > 0.66 ? 0 : 1)]);
      else g.set(x, y, SH[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(7, Math.floor(v * 8))]);
    }
    for (let x = 0; x < cols; x++) {
      const h = 14 + Math.floor(fbm((x + scroll * 0.2) * 0.04, 1, 3, 6) * 5);
      for (let y = h; y < gy; y++) g.set(x, y, "█", KEYS[FAR + Math.min(3, Math.floor((y - h) / 2))]);
    }
    for (const [tx0, th, ts] of trees) {
      let tx = (tx0 - scroll * 0.55) % 182; if (tx < 0) tx += 182; tx -= 30;
      for (let y = gy - 7; y < gy; y++) { g.set(tx, y, "█", KEYS[TRUNK + 1]); g.set(tx + 1, y, "█", KEYS[TRUNK]); }
      blob(tx + 0.5, gy - 9 - th * 0.5, 9 * ts + 3, 5 * ts + 1.5, (x, y, dx, dy, d) => {
        const n = noise2(x * 0.5 + scroll * 0.27, y * 0.8, 4);
        if (d + (n - 0.5) * 0.5 < 1) g.set(x, y, n > 0.6 ? "&" : n > 0.4 ? "▓" : "█", KEYS[TREE + Math.min(5, Math.floor((0.6 - dy * 0.35 + n * 0.4) * 5))]);
      });
    }
    for (let x = 0; x < cols; x++) {
      const n = noise2((x + scroll) * 0.8, 2, 3);
      g.set(x, gy - 1, n > 0.6 ? "/" : n > 0.3 ? "|" : "\\", KEYS[GRASS + 2]);
      g.set(x, gy, "▀", KEYS[GRASS + 1]);
    }
    for (let y = gy + 1; y < rows; y++) for (let x = 0; x < cols; x++) {
      const n = noise2((x + scroll) * 0.35, y * 0.9, 7);
      g.set(x, y, n > 0.75 ? "o" : n > 0.5 ? "▓" : "█", KEYS[PATH + Math.min(5, Math.floor(n * 4 + (y - gy) * 0.4))]);
    }
    const ph = t * 6.5;
    const bob = Math.abs(Math.sin(ph)) * 0.4;
    const by = 16 - bob, bx0 = 34, bx1 = 52;
    const hipB = [bx0 + 1, by + 1.5], hipF = [bx1 - 1, by + 1.5];
    const leg = (hip, a, far) => {
      const L = 4.2;
      const kx = hip[0] + Math.sin(a) * L * 1.1, ky = hip[1] + Math.cos(a) * L * 0.5 + 1.5;
      const lift = Math.max(0, Math.sin(a + Math.PI / 2)) * 1.0;
      const fx = kx + Math.sin(a * 0.6) * 1.5, fy = gy - 0.5 - lift;
      const sh = far ? 0.45 : 0.75;
      cap(hip[0], hip[1], kx, ky, 1.4, furKey(sh));
      cap(kx, ky, fx, fy, 0.9, furKey(sh - 0.05));
      g.set(fx + 1, Math.round(fy), "▀", KEYS[FUR + (far ? 2 : 4)]);
    };
    leg(hipB, Math.sin(ph + Math.PI) * 0.6, true);
    leg(hipF, Math.sin(ph) * 0.6, true);
    const wag = Math.sin(t * 11) * 0.7;
    let tx = bx0 - 1, ty = by - 1;
    for (let k = 0; k < 7; k++) {
      const a = -2.2 + wag * (k / 6) - k * 0.08;
      const nx = tx + Math.cos(a) * 1.6, ny = ty + Math.sin(a) * 0.8;
      cap(tx, ty, nx, ny, 0.75 - k * 0.05, furKey(0.85));
      tx = nx; ty = ny;
    }
    cap(bx0, by, bx1, by, 3.3, (d, y) => KEYS[FUR + Math.max(0, Math.min(11, Math.floor((0.95 - (y - by + 3) * 0.1) * 12 - d * 3)))]);
    cap(bx0 - 0.5, by + 1.5, bx0 + 3, by + 2.5, 2.2, furKey(0.7));
    leg(hipB, Math.sin(ph) * 0.6, false);
    leg(hipF, Math.sin(ph + Math.PI) * 0.6, false);
    const hx = 59, hy = 11 - bob * 0.5;
    cap(bx1 - 1, by - 0.5, hx - 1, hy + 1, 2.5, furKey(0.85));
    for (let k = -2; k <= 2; k++) g.set(bx1 + 2 + k * 0.4, by - 2 + k, "█", KEYS[COLLAR]);
    g.set(bx1 + 3, by + 0.8, "●", KEYS[COLLAR + 1]);
    blob(hx, hy, 6.5, 3.4, (x, y, dx, dy, d) => g.set(x, y, d > 0.8 ? "▓" : "█", KEYS[FUR + Math.max(0, Math.min(11, Math.floor((0.95 - dy * 0.25) * 12 - d * 2)))]));
    cap(hx + 3, hy + 1, hx + 8, hy + 1.6, 1.5, furKey(0.9));
    g.set(hx + 9, hy + 1, "●", KEYS[DARK]);
    g.set(hx + 7, hy + 3, "▼", KEYS[TONGUE]);
    g.set(hx + 6, hy + 2.6, "▄", KEYS[DARK + 1]);
    g.set(hx + 2, hy - 0.8, "●", KEYS[DARK]);
    const ear = Math.sin(ph + 0.6) * 0.5;
    cap(hx - 1.5, hy - 2.5, hx - 3.5 + ear, hy + 2.5, 1.2, () => KEYS[FUR + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
