// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"bouncing-slime":()=>{
/* bouncing-slime: a glossy green slime blob hops on a dungeon floor, squashing on landing and stretching as it leaps. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#0c0a16", "#16122a", "#221c3c", "#30284e", "#3e3460"], 10));
const BRICK = add(["#0a0812", "#1a1626"]);
const FLOOR = add(gradient(["#14121e", "#221e30", "#322c44", "#443c58"], 4));
const SLIME = add(gradient(["#0a4a1e", "#127028", "#1e9a32", "#36c044", "#6ade5a", "#b4f68a"], 12));
const GLOSS = add(["#e8ffd8", "#ffffff"]);
const EYE = add(["#06140a", "#ffffff"]);
const PINK = add(["#ff8aa0"]);
const TORCH = add(["#ff8a2a", "#ffc84a", "#fff2a0"]);

const meta = {
  slug: "bouncing-slime",
  name: "Bouncy Green Slime",
  category: "mascots",
  note: "A glossy green slime blob hops along a dungeon floor, squashing flat on every landing and stretching tall as it leaps.",
  tags: ["slime", "mascot", "bounce", "game", "loader", "404"],
  cols: 60, rows: 26, fps: 30,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const HOP = 1.3;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 21) { const n = noise2(x * 0.3, y, 4); bg.push([y === 21 ? "▄" : n > 0.6 ? "▓" : "█", KEYS[FLOOR + (y === 21 ? 3 : y > 23 ? 0 : 1 + (n > 0.5 ? 1 : 0))]]); continue; }
    const mortar = y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 4) % 8 === 0;
    const glow = Math.exp(-Math.hypot((x - 8) / 2, y - 6) / 9) + Math.exp(-Math.hypot((x - 52) / 2, y - 6) / 9);
    const v = clamp(0.12 + glow * 0.55 + (fbm(x * 0.1, y * 0.2, 2, 3) - 0.5) * 0.25);
    bg.push(mortar ? ["▒", KEYS[BRICK + (v > 0.4 ? 1 : 0)]] : ["█", KEYS[WALL + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // torches
    for (const tx of [8, 52]) {
      g.text(tx - 1, 8, "▀█▀", KEYS[BRICK]); g.set(tx, 9, "█", KEYS[BRICK]);
      const f = Math.floor(t * 9 + tx) % 3;
      g.text(tx - 1, 7, ["▄█▄", "▟█▖", "▗█▙"][f], KEYS[TORCH]); g.set(tx, 6, f === 1 ? "▘" : "▝", KEYS[TORCH + 1]); g.set(tx, 7, "█", KEYS[TORCH + 2]);
    }
    const n = Math.floor(t / HOP), u = (t % HOP) / HOP;
    // horizontal path: hop right then back left over a 4 hop cycle
    const lane = [22, 30, 38, 30], x0 = lane[n % 4], x1 = lane[(n + 1) % 4];
    let h = 0, sx = 1, sy = 1, cx = x0;
    if (u < 0.18) { const k = u / 0.18; sx = 1 + Math.sin(k * Math.PI) * 0.35; sy = 1 - Math.sin(k * Math.PI) * 0.35; }
    else if (u < 0.82) { const k = (u - 0.18) / 0.64; h = 4 * k * (1 - k) * 6; cx = x0 + (x1 - x0) * k; sx = 0.85 + Math.abs(k - 0.5) * 0.2; sy = 1.2 - Math.abs(k - 0.5) * 0.3; }
    else { const k = (u - 0.82) / 0.18; cx = x1; sx = 1 + Math.sin(k * Math.PI) * 0.4; sy = 1 - Math.sin(k * Math.PI) * 0.38; }
    const rx = 11 * sx, ry = 7 * sy, base = 21 - h;
    // shadow
    const sw = Math.max(3, 9 - h * 0.6);
    ell(g, cx, 21.6, sw, 0.8, (x, y) => g.set(x, y, "▓", KEYS[FLOOR]));
    // splash drops right after landing
    if (u > 0.82 || u < 0.12) {
      const k = u > 0.82 ? (u - 0.82) / 0.3 : (u + 0.18) / 0.3;
      for (const s of [-1, 1]) for (const [vx, vy] of [[7, 5], [11, 3]]) {
        const px = cx + s * (rx * 0.8 + vx * k), py = 20 - vy * k + 14 * k * k;
        if (py < 21) g.set(px, py, "●", KEYS[SLIME + 7]);
      }
    }
    // body: an ellipse sliced flat where it meets the ground, flaring at the base
    const cy = base - ry * 0.7;
    for (let y = Math.floor(cy - ry); y <= base; y++) for (let x = Math.floor(cx - rx * 1.3); x <= cx + rx * 1.3; x++) {
      if (y + 0.5 > base + 0.5) continue;
      const dy = (y + 0.5 - cy) / ry, dx = (x + 0.5 - cx) / (rx * (1 + Math.max(0, dy) * 0.3));
      const wob = Math.sin(t * 7 + dx * 3) * 0.05;
      if (dx * dx + dy * dy > 1 + wob) continue;
      const lit = clamp(0.42 - dy * 0.35 - dx * 0.3 + Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) * 0.35);
      const bub = false;
      g.set(x, y, bub ? "o" : dx * dx + dy * dy > 0.82 ? "▓" : "█", KEYS[SLIME + Math.min(11, Math.floor(lit * 12) + (bub ? 3 : 0))]);
    }
    // gloss
    g.text(Math.round(cx - rx * 0.6), Math.round(cy - ry * 0.65), "▄▄▄", KEYS[GLOSS]);
    g.set(Math.round(cx - rx * 0.7), Math.round(cy - ry * 0.65) + 1, "▀", KEYS[GLOSS]);
    // face
    const look = h > 1 ? -1 : 0;
    const bp = t % 3.3, blink = Math.abs(bp - 2.4) < 0.1 && h < 1;
    const ey = Math.round(cy - ry * 0.3 + look * 0.5);
    for (const ex of [cx - 3.6 * sx, cx + 3.6 * sx]) {
      if (blink) { g.text(Math.round(ex - 1), ey + 1, "▀▀▀", KEYS[EYE]); continue; }
      ell(g, ex, ey + 1, 2.2, 2.0, (x, y) => g.set(x, y, "█", KEYS[EYE]));
      g.text(Math.round(ex - 1), ey + look * 0.5, "▄", KEYS[EYE + 1]); g.set(Math.round(ex - 1), ey + 1, "█", KEYS[EYE + 1]);
    }
    g.text(Math.round(cx - 6 * sx - 1), ey + 2, "▄▄", KEYS[PINK]); g.text(Math.round(cx + 6 * sx), ey + 2, "▄▄", KEYS[PINK]);
    const my = ey + 3;
    if (h > 2) { g.text(Math.round(cx - 1), my, "▄▄", KEYS[EYE]); g.text(Math.round(cx - 1), my + 1, "▀▀", KEYS[EYE]); }
    else g.text(Math.round(cx - 1.5), my, "▀▄▄▀", KEYS[EYE]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cool-sun-shades":()=>{
/* cool-sun-shades: a grinning sun in sunglasses bobs over the beach with turning rays, now and then sliding its shades down to wink. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#1a6ac8", "#3a8ade", "#62a8ec", "#8ec4f4", "#bcdcf8", "#f4e4c0"], 10));
const SEA = add(gradient(["#0a4a8a", "#1268a8", "#2a88c4", "#56aada"], 4));
const SAND = add(gradient(["#c89a5a", "#dcb472", "#ecca8e", "#f8e0b0"], 4));
const SUN = add(gradient(["#e86a0a", "#f48a14", "#fcaa22", "#ffc83a", "#ffe066", "#fff4a8"], 10));
const RAY = add(["#ff9a1a", "#ffc02a", "#ffe066"]);
const SHADE = add(["#0a0a12", "#24243a", "#5a6aa0", "#ffffff"]);
const FACE = add(["#7a2a0a", "#ff6a4a", "#ffffff", "#c8341a"]);
const CLOUD = add(["#ffffff", "#e4eef8"]);

const meta = {
  slug: "cool-sun-shades",
  name: "Sun in Sunglasses",
  category: "mascots",
  note: "A grinning sun in dark sunglasses bobs over the beach as its rays turn, now and then sliding the shades down its nose to give you a wink.",
  tags: ["sun", "mascot", "summer", "beach", "cool", "hero"],
  cols: 64, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 26) { bg.push([fbm(x * 0.2, y, 2, 2) > 0.55 ? "▓" : "█", KEYS[SAND + Math.min(3, y - 26)]]); continue; }
    if (y >= 23) { bg.push(["█", KEYS[SEA + (y - 23)]]); continue; }
    const v = clamp(y / 23 + (fbm(x * 0.05, y * 0.2, 2, 5) - 0.5) * 0.15);
    bg.push(["█", KEYS[SKY + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // sea waves rolling in
    for (let x = 0; x < cols; x++) { const w = Math.sin(x * 0.4 - t * 2.5); if (w > 0.6) g.set(x, 23 + (w > 0.9 ? 0 : 1), "▀", KEYS[SEA + 3]); if (Math.sin(x * 0.3 + t * 1.5) > 0.8) g.set(x, 25, "▄", KEYS[CLOUD]); }
    // a cloud drifting by
    const kx = ((t * 2) % (cols + 24)) - 12;
    ell(g, kx, 4, 6, 1.4, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CLOUD + (dy > 0.3 ? 1 : 0)]));
    ell(g, kx + 2, 3, 3.5, 1.2, (x, y) => g.set(x, y, "█", KEYS[CLOUD]));
    const cx = 32, cy = 12.5 + Math.sin(t * 3.2) * 0.5;
    // rays: alternating long and short wedges, turning
    const rot = t * 0.5;
    for (let k = 0; k < 12; k++) {
      const a = rot + (k / 12) * TAU, len = k % 2 ? 4 : 6;
      for (let s = 0; s <= len; s += 0.5) for (let w = -1; w <= 1; w++) {
        const r = 11 + s, ww = (1 - s / len) * 1.6 * w;
        const ca = Math.cos(a), sa = Math.sin(a);
        g.set(cx + ca * r * 1.0 - sa * ww, cy + (sa * r + ca * ww) * 0.5, "█", KEYS[RAY + (s < 2 ? 2 : s < 4 ? 1 : 0)]);
      }
    }
    // sun disc
    ell(g, cx, cy, 13, 6.6, (x, y, dx, dy, d) => {
      const lit = clamp(0.55 - dy * 0.3 - dx * 0.25 + Math.sqrt(1 - d) * 0.35);
      g.set(x, y, d > 0.86 ? "▓" : "█", KEYS[SUN + Math.min(9, Math.floor(lit * 10))]);
    });
    // timeline of the wink: shades slide down 3.4-3.8, wink 4.0-4.4, back up 4.8-5.2
    const p = t % 6.5;
    const down = p < 3.4 ? 0 : p < 3.8 ? smooth((p - 3.4) / 0.4) : p < 4.8 ? 1 : p < 5.2 ? 1 - smooth((p - 4.8) / 0.4) : 0;
    const wink = p > 4 && p < 4.45;
    const ey = Math.round(cy - 1.5);
    // eyes underneath
    if (down > 0.3) {
      g.text(cx - 7, ey, "▄█▄", KEYS[FACE]); g.text(cx - 7, ey + 1, "▀█▀", KEYS[FACE]); g.set(cx - 7, ey, "▄", KEYS[FACE + 2]);
      if (wink) g.text(cx + 4, ey + 1, "▀▀▀", KEYS[FACE]);
      else { g.text(cx + 4, ey, "▄█▄", KEYS[FACE]); g.text(cx + 4, ey + 1, "▀█▀", KEYS[FACE]); g.set(cx + 4, ey, "▄", KEYS[FACE + 2]); }
    }
    // sunglasses
    const sy = ey - 1 + Math.round(down * 2);
    g.text(cx - 13, sy, "▀▄", KEYS[SHADE]); g.text(cx + 11, sy, "▄▀", KEYS[SHADE]);
    g.text(cx - 11, sy, "▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄", KEYS[SHADE]);
    for (const lx of [cx - 10, cx + 2]) {
      g.text(lx, sy + 1, "████████", KEYS[SHADE]);
      g.text(lx + 1, sy + 2, "▀████▀", KEYS[SHADE]);
      g.text(lx + 1, sy + 1, "▄", KEYS[SHADE + 3]); g.text(lx + 2, sy + 1, "▄", KEYS[SHADE + 2]);
    }
    g.text(cx - 2, sy + 1, "▀▀▀▀", KEYS[SHADE + 1]);
    // cheeks and grin
    g.text(cx - 11, Math.round(cy + 2), "▄▄", KEYS[FACE + 1]); g.text(cx + 9, Math.round(cy + 2), "▄▄", KEYS[FACE + 1]);
    const my = Math.round(cy + 3);
    g.text(cx - 5, my, "▀▄▄▄▄▄▄▄▄▀", KEYS[FACE]);
    g.text(cx - 3, my + 1, "▀▀▀▀▀▀", KEYS[wink ? FACE + 3 : FACE]);
    if (wink) g.text(cx - 1, my + 1, "▀▀", KEYS[FACE + 3]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dancing-cactus":()=>{
/* dancing-cactus: a potted cactus with a pink flower sways its hips and swings its arms to a beat at desert sunset. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#2a1240", "#5a1e52", "#9a3456", "#d85a4a", "#f49a4a", "#fcd27a"], 12));
const SUN = add(["#ffd86a", "#fff2b0"]);
const DUNE = add(gradient(["#5a2a2a", "#7a3a2e", "#9a5034", "#b8683e"], 4));
const POT = add(gradient(["#6a2a14", "#9a4020", "#c45a2e", "#e47a44", "#f49a64"], 6));
const SOIL = add(["#2a1a10", "#3e2818"]);
const CACT = add(gradient(["#0e3a1a", "#185a24", "#24782c", "#38983a", "#5ab84a", "#94dc6a"], 10));
const RIB = add(["#0e3a1a", "#145020"]);
const SPINE = add(["#f4f0c8"]);
const FLOW = add(["#d83a7a", "#ff6aa4", "#ffb0d0", "#ffd84a"]);
const FACE = add(["#0a1a0a", "#ffffff", "#ff8aa8"]);

const meta = {
  slug: "dancing-cactus",
  name: "Dancing Pot Cactus",
  category: "mascots",
  note: "A potted cactus with a pink flower on its head sways its hips and swings its arms to a beat against a desert sunset.",
  tags: ["cactus", "mascot", "dance", "plant", "desert", "404"],
  cols: 56, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const d1 = 21 + Math.sin(x * 0.12) * 1.5, d2 = 24 + Math.sin(x * 0.09 + 2) * 1.2;
    if (y >= d2) { bg.push([y - d2 < 1 ? "▄" : "█", KEYS[DUNE + (y - d2 < 1 ? 3 : 2)]]); continue; }
    if (y >= d1) { bg.push([y - d1 < 1 ? "▄" : "█", KEYS[DUNE + (y - d1 < 1 ? 1 : 0)]]); continue; }
    const sd = Math.hypot((x - 44) / 2, y - 16);
    if (sd < 4.5) { bg.push(["█", KEYS[SUN + (sd < 3 ? 1 : 0)]]); continue; }
    const v = clamp(y / 21 + (fbm(x * 0.05, y * 0.2, 3, 2) - 0.5) * 0.15 + Math.exp(-sd / 8) * 0.25);
    bg.push(["█", KEYS[SKY + Math.min(11, Math.floor(v * 12))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const beat = t * Math.PI * 1.5; // 0.75 Hz sway
    const sway = Math.sin(beat);
    const bounce = Math.abs(Math.cos(beat)) * 0.8;
    const cx = 24, baseY = 21, topY = 4 + bounce;
    const off = (y) => { const f = clamp((baseY - y) / (baseY - topY)); return sway * 3.2 * f * f; };
    // pot
    for (let y = 21; y < 29; y++) {
      const hw = y < 23 ? 10 : 9 - (y - 23) * 0.4;
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
        const dx = (x + 0.5 - cx) / hw;
        const rim = y < 23;
        const lit = clamp(0.7 - dx * 0.4 + (rim ? 0.15 : 0) - (y - 21) * 0.03);
        g.set(x, y, rim && y === 21 ? "▄" : "█", KEYS[POT + Math.min(5, Math.floor(lit * 6))]);
      }
    }
    for (let x = cx - 8; x <= cx + 8; x++) g.set(x, 21, "▀", KEYS[SOIL + (x % 3 ? 0 : 1)]);
    g.text(cx - 4, 25, "▀▄▀▄▀▄▀▄▀", KEYS[POT + 1]);
    // arms behind the trunk edge: left and right swing opposite
    const arm = (side, phase) => {
      const ay = 13 + phase * 2.5;
      const sx = cx + off(ay) + side * 5;
      const len = 4;
      for (let k = 0; k <= len; k++) for (let w = -1; w <= 1; w++) g.set(sx + side * k, ay + w, "█", KEYS[CACT + 4 + (w < 0 ? 2 : w > 0 ? -2 : 0)]);
      const ux = sx + side * len, upTop = ay - 5 - phase * 1.5;
      for (let y = Math.floor(upTop); y <= ay + 1; y++) for (let w = -1; w <= 1; w++) {
        const x = ux + w + side * (ay - y) * 0.15 * phase;
        g.set(x, y, y === Math.floor(upTop) ? "▄" : "█", KEYS[CACT + 5 + w * 2]);
      }
      g.set(ux + side * 2, ay - 2, side < 0 ? "-" : "-", KEYS[SPINE]);
    };
    arm(-1, (sway + 1) / 2);
    arm(1, (1 - sway) / 2);
    // trunk
    for (let y = Math.floor(topY); y <= baseY; y++) {
      const o = off(y), u = (y - topY) / (baseY - topY);
      const hw = y < topY + 2 ? 5.5 * Math.sqrt(clamp((y + 1 - topY) / 2.5)) : 6.5;
      for (let x = Math.floor(cx + o - hw); x <= cx + o + hw; x++) {
        const dx = (x + 0.5 - cx - o) / hw;
        if (Math.abs(dx) > 1) continue;
        const rib = Math.abs(Math.sin((dx * 1.4) * Math.PI)) < 0.22 && Math.abs(dx) > 0.2;
        const lit = clamp(0.75 - dx * 0.45 - u * 0.2);
        g.set(x, y, rib ? "▓" : "█", rib ? KEYS[RIB + (lit > 0.5 ? 1 : 0)] : KEYS[CACT + Math.min(9, Math.floor(lit * 10))]);
      }
      if (y % 3 === 1 && y > topY + 2) { g.set(cx + o - hw - 1, y, "-", KEYS[SPINE]); g.set(cx + o + hw + 1, y, "-", KEYS[SPINE]); }
    }
    // face
    const fo = off(10);
    const happy = sway > 0.55 || sway < -0.55;
    for (const ex of [cx + fo - 2.8, cx + fo + 2.8]) {
      if (happy) g.text(Math.round(ex - 1), 9, "▄▀▄", KEYS[FACE]);
      else { g.text(Math.round(ex - 1), 9, "▄█▄", KEYS[FACE]); g.text(Math.round(ex - 1), 10, "▀█▀", KEYS[FACE]); g.set(Math.round(ex - 1), 9, "▄", KEYS[FACE + 1]); }
    }
    g.text(Math.round(cx + fo - 5.5), 11, "▄▄", KEYS[FACE + 2]); g.text(Math.round(cx + fo + 4.5), 11, "▄▄", KEYS[FACE + 2]);
    g.text(Math.round(cx + fo - 1.5), 12, "▀▄▄▀", KEYS[FACE]);
    // flower
    const fx = cx + off(topY), fy = topY - 1;
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]]) g.text(Math.round(fx + dx - 1), Math.round(fy + dy), "▄█", KEYS[FLOW + (dy < 0 ? 1 : 0)]);
    g.set(Math.round(fx), Math.round(fy), "●", KEYS[FLOW + 3]);
    // dance lines and a little bounce of sand
    const s = sway > 0 ? 1 : -1;
    if (Math.abs(sway) > 0.7) { g.text(cx + s * 13, 8, s > 0 ? ")" : "(", KEYS[SPINE]); g.text(cx + s * 15, 7, s > 0 ? ")" : "(", KEYS[SPINE]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"debug-duck-bob":()=>{
/* debug-duck-bob: a yellow rubber duck bobs on rippling water, listening to your bug and thinking out loud in a speech bubble. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TILE = add(gradient(["#1c2a3e", "#24364e", "#2e4462", "#3a5476", "#48668a"], 6));
const GROUT = add(["#141e2c"]);
const WATER = add(gradient(["#0a3a5a", "#0e4e74", "#16648e", "#2280aa", "#3a9cc4", "#6ac0e0"], 8));
const FOAM = add(["#a8e0f4", "#e4f6fc"]);
const DUCK = add(gradient(["#b87a0a", "#d89a12", "#f0b81e", "#fcd23a", "#ffe46a", "#fff4b0"], 10));
const BEAK = add(["#d8601a", "#ff8a2a", "#ffb05a"]);
const EYE = add(["#0a0a0a", "#ffffff"]);
const PINK = add(["#ff9a7a"]);
const BUB = add(["#e6edf3", "#8b949e", "#ffa657", "#7ee787", "#ff7b72"]);

const meta = {
  slug: "debug-duck-bob",
  name: "Rubber Duck Debugger",
  category: "mascots",
  note: "A yellow rubber duck bobs on rippling water, listening patiently to your bug and thinking out loud in a speech bubble until it is fixed.",
  tags: ["duck", "mascot", "debugging", "developer", "readme", "terminal"],
  cols: 64, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
// speech lines with colour index, each at most 7 characters
const SAY = [["?", 0], ["hmm..", 1], ["line 42", 2], ["null!", 4], ["fixed ✓", 3], ["quack", 0]];
const STEP = 1.8;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const gr = y % 4 === 3 || x % 8 === 7;
    const v = clamp(0.25 + Math.exp(-Math.hypot((x - 26) / 2, y - 8) / 14) * 0.6 + (fbm(x * 0.1, y * 0.2, 2, 6) - 0.5) * 0.2);
    bg.push(gr ? ["▒", KEYS[GROUT]] : ["█", KEYS[TILE + Math.min(5, Math.floor(v * 6))]]);
  }
  const wl = 18;
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const cx = 24 + Math.sin(t * 0.6) * 2;
    const bob = Math.sin(t * 2.4) * 0.6, rock = Math.sin(t * 2.4 + 0.8);
    const surf = (x) => wl + Math.sin(x * 0.35 - t * 2.4) * 0.45 + Math.sin(x * 0.13 + t * 1.3) * 0.35;
    // water
    for (let x = 0; x < cols; x++) {
      const s = surf(x);
      for (let y = Math.floor(s); y < rows; y++) {
        const depth = (y - s) / (rows - wl);
        const ring = Math.abs(Math.hypot((x - cx) / 2.2, (y - wl - 1) * 1.6) - ((t * 4) % 12)) < 0.6 && y < wl + 4;
        const v = clamp(0.85 - depth * 0.9 + (fbm(x * 0.12 - t * 0.3, y * 0.4, 2, 9) - 0.5) * 0.3);
        if (y === Math.floor(s)) g.set(x, y, s - Math.floor(s) > 0.5 ? "▄" : "▆", KEYS[FOAM]);
        else g.set(x, y, "█", ring ? KEYS[WATER + 7] : KEYS[WATER + Math.min(7, Math.floor(v * 8))]);
      }
    }
    // duck below waterline gets drawn first so water covers it slightly
    const by = wl - 2.5 + bob;
    // tail
    for (let k = 0; k < 3; k++) g.text(Math.round(cx - 13 + k), Math.round(by - 3 + k - rock * 0.5), "▄█", KEYS[DUCK + 5 - k]);
    // body
    ell(g, cx - 1, by, 12, 4.4, (x, y, dx, dy, d) => {
      if (y > surf(x) + 0.6) return;
      const lit = clamp(0.62 - dy * 0.35 - dx * 0.2 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, d > 0.85 ? "▓" : "█", KEYS[DUCK + Math.min(9, Math.floor(lit * 10))]);
    });
    // wing, flaps on a quack
    const p = t % (STEP * SAY.length), si = Math.floor(p / STEP);
    const flap = si === 4 && (p % STEP) < 0.9 ? Math.round(Math.abs(Math.sin(t * 14)) * 1.5) : 0;
    ell(g, cx - 3, by - 0.5 - flap, 5.5, 2, (x, y, dx, dy) => g.set(x, y, dy < -0.3 ? "▄" : "█", KEYS[DUCK + (dy < 0 ? 4 : 2)]));
    g.text(Math.round(cx - 7), Math.round(by + 0.5 - flap), "▀▀▀", KEYS[DUCK + 1]);
    // head
    const hx = cx + 6.5 + rock * 0.4, hy = by - 6.2;
    ell(g, hx, hy, 6, 3.6, (x, y, dx, dy, d) => {
      const lit = clamp(0.65 - dy * 0.3 - dx * 0.2 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, d > 0.85 ? "▓" : "█", KEYS[DUCK + Math.min(9, Math.floor(lit * 10))]);
    });
    // beak, opens while talking
    const talk = (p % STEP) < 0.8 && Math.floor(t * 8) % 2 === 0;
    g.text(Math.round(hx + 5), Math.round(hy + 0.5), "▄▄▄▄", KEYS[BEAK + 1]);
    g.text(Math.round(hx + 5), Math.round(hy + 1.5), talk ? "▀▀▀ " : "▀▀▀▀", KEYS[BEAK]);
    if (talk) g.text(Math.round(hx + 5), Math.round(hy + 1), "    ", KEYS[BEAK]);
    // eye
    const blink = Math.abs((t % 4.2) - 3.3) < 0.12;
    const ex = Math.round(hx + 1.5), ey = Math.round(hy - 1);
    if (blink) g.text(ex, ey + 1, "▀▀", KEYS[EYE]);
    else { g.text(ex, ey, "▄▄", KEYS[EYE]); g.text(ex, ey + 1, "██", KEYS[EYE]); g.set(ex, ey, "▄", KEYS[EYE + 1]); }
    g.text(ex - 1, ey + 2, "▄▄", KEYS[PINK]);
    // speech bubble, cleared and drawn last
    const [msg, col] = SAY[si];
    const bw = 11, bx = Math.round(hx + 4), byy = 1;
    g.fill(bx + 1, byy + 1, bw - 2, 1, " ");
    g.box(bx, byy, bw, 3, "round", KEYS[BUB]);
    g.text(bx + 1 + Math.floor((bw - 2 - msg.length) / 2), byy + 1, msg, KEYS[BUB + col]);
    g.set(bx + 2, byy + 3, "╲", KEYS[BUB]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"debugging-bug":()=>{
/* debugging-bug: a little red beetle paces along a page of code with a magnifying glass, stopping to inspect the line with the error. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const ED = add(["#0d1117", "#131a24", "#1a2230"]);
const CODE = add(["#3a414a", "#525c68", "#5a6e88", "#7a64a0", "#5a8a66", "#9a7a4a"]);
const GUT = add(["#262c34", "#3a424c"]);
const ERR = add(["#ff7b72", "#ffb4ac"]);
const SHELL = add(gradient(["#6a0e12", "#981a1e", "#c42a2a", "#e44a3a", "#ff7a5a", "#ffb08a"], 8));
const SPOT = add(["#1a0606"]);
const HEAD = add(["#2a2040", "#4a3a6a", "#6e5a94"]);
const EYE = add(["#ffffff", "#0a0a0a"]);
const LEG = add(["#8a7aa8"]);
const GLASS = add(["#c8962a", "#f0c050", "#ffe08a", "#5a3a1a"]);
const LENS = add(["#cfe8ff", "#e6edf3", "#79c0ff", "#d2a8ff", "#7ee787"]);

const meta = {
  slug: "debugging-bug",
  name: "Bug With a Magnifier",
  category: "mascots",
  note: "A little red beetle paces along a page of code holding up a magnifying glass, stopping to peer at the line with the error underlined in red.",
  tags: ["bug", "mascot", "debugging", "developer", "code", "readme"],
  cols: 64, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const SRC = [
  "import { load } from './store'", "", "export function total(cart) {", "  let sum = 0", "  for (const item of cart.items) {",
  "    sum += item.price * item.qty", "  }", "  return sum", "}", "", "function shipping(order) {", "  if (order.express) {",
  "    return rate.express", "  }", "  return order.qty * rates[order.adress]", "}", "", "const cart = load('cart')", "console.log(total(cart))",
  "", "// TODO: tax per region", "export default total", "",
];
const ERR_ROW = 15, ERR_COL = 7 + SRC[14].indexOf("adress"), ERR_LEN = 6;
const INS = ERR_COL + 3 - 21;
const LOOP = 16;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bgc = [], bgk = [];
  const kw = /\b(import|from|export|function|let|const|for|of|return|if|default)\b/g;
  for (let y = 0; y < rows; y++) {
    const line = SRC[y - 1] || "";
    const colour = new Array(cols).fill(CODE + 1);
    let m; kw.lastIndex = 0;
    while ((m = kw.exec(line))) for (let i = 0; i < m[0].length; i++) colour[7 + m.index + i] = CODE + 3;
    for (let i = 0; i < line.length; i++) if (line[i] === "'" || /[0-9]/.test(line[i])) colour[7 + i] = CODE + 5;
    for (let x = 0; x < cols; x++) {
      let ch = " ", k = ED + (y === 24 ? 2 : 0);
      if (y >= 1 && y <= SRC.length && x < 4) { const s = String(y).padStart(3, " ") + " "; ch = s[x]; k = GUT; }
      else if (x === 5) { ch = "│"; k = GUT; }
      else if (x >= 7 && x - 7 < line.length) { ch = line[x - 7]; k = colour[x]; }
      if (ch === " ") { ch = "█"; k = y === ERR_ROW ? ED + 2 : ED + (y === 24 ? 2 : 1); }
      bgc.push(ch); bgk.push(KEYS[k]);
    }
  }
  return (t) => {
    for (let i = 0; i < bgc.length; i++) { g.ch[i] = bgc[i]; g.co[i] = bgk[i]; }
    // the error token and its squiggle
    const ey = ERR_ROW;
    for (let i = 0; i < ERR_LEN; i++) { g.co[ERR_COL + i + ey * cols] = KEYS[ERR]; g.set(ERR_COL + i, ey + 1, i % 2 ? "^" : "~", KEYS[ERR]); }
    // pacing: walk right, stop at the error, inspect, walk back
    const p = t % LOOP;
    let bx, dir, walking = true, inspect = false;
    if (p < 5) { bx = 14 + (p / 5) * (INS - 14); dir = 1; }
    else if (p < 9) { bx = INS; dir = 1; walking = false; inspect = true; }
    else if (p < 12.5) { bx = INS + ((p - 9) / 3.5) * (36 - INS); dir = 1; }
    else { bx = 36 - ((p - 12.5) / 3.5) * 22; dir = -1; }
    const gy = 23;
    const step = walking ? Math.floor(t * 8) % 2 : 0;
    const X = (dx) => bx + dx * dir;
    // legs
    for (let i = 0; i < 3; i++) {
      const lx = X(-5 + i * 4), lift = (i + step) % 2 === 0 && walking ? 1 : 0;
      g.set(lx, gy - 2, "█", KEYS[LEG]); g.set(lx + dir * (lift ? 1 : -1) * 0.6, gy - 1, "█", KEYS[LEG]);
      g.set(lx + dir * (lift ? 1 : -1), gy - lift, "▀", KEYS[LEG]);
    }
    // shell
    ell(g, X(-1), 18, 10, 4.8, (x, y, dx, dy, d) => {
      const lit = clamp(0.55 - dy * 0.35 + dx * dir * 0.1 + Math.sqrt(1 - d) * 0.35);
      const spot = [[-4, -1], [1, -2], [4, 1], [-2, 2], [-6, 1]].some(([sx, sy]) => Math.hypot(x + 0.5 - X(sx - 1), (y + 0.5 - 18 - sy) * 2) < 1.6);
      g.set(x, y, spot ? "█" : d > 0.85 ? "▓" : "█", spot ? KEYS[SPOT] : KEYS[SHELL + Math.min(7, Math.floor(lit * 8))]);
    });
    g.text(Math.round(X(-1)) - 4, 13, "▄▄▄▄▄▄▄▄", KEYS[SHELL + 7]);
    g.text(Math.round(X(-1 - dir * 3)) - 1, 14, "▀▀▀", KEYS[SHELL + 7]);
    // head
    const hx = X(9.5), hy = 18;
    ell(g, hx, hy, 4.4, 3, (x, y, dx, dy) => g.set(x, y, "█", KEYS[HEAD + (dy < 0 ? 2 : 1)]));
    // antennae, bobbing
    const ab = Math.sin(t * 5) * 0.6;
    g.line(hx + dir * 1, hy - 2, hx + dir * 3, hy - 5 + ab, "▪", KEYS[HEAD + 2]);
    g.set(hx + dir * 3.5, hy - 5.5 + ab, "●", KEYS[HEAD + 2]);
    g.line(hx - dir * 1, hy - 2, hx - dir * 0, hy - 5.5 - ab, "▪", KEYS[HEAD + 2]);
    g.set(hx, hy - 6 - ab, "●", KEYS[HEAD + 2]);
    // eye looking toward the lens
    const blink = Math.abs((t % 3.6) - 2.2) < 0.12;
    const ex = Math.round(hx + dir * 0.5) - 1, eyy = Math.round(hy - 1);
    if (blink) g.text(ex, eyy + 1, "▀▀▀", KEYS[EYE]);
    else { g.text(ex, eyy, "▄█▄", KEYS[EYE]); g.text(ex, eyy + 1, "▀█▀", KEYS[EYE]); g.set(ex + 1 + dir, eyy + 1, "▀", KEYS[EYE + 1]); g.set(ex + 1 + dir, eyy, "▄", KEYS[EYE + 1]); }
    g.set(hx + dir * 3, hy + 1, "▄", KEYS[ERR + 1]);
    // magnifying glass held out front; dips down over the error while inspecting
    const lcx = inspect ? ERR_COL + 3 : X(21), lcy = inspect ? ey + 0.5 + Math.sin(t * 2) * 0.3 : 17 + Math.sin(t * 3) * 0.4;
    g.line(X(12), 20, lcx - dir * 5, lcy + 2, "█", KEYS[GLASS + 3]);
    ell(g, lcx, lcy, 6, 3.2, (x, y, dx, dy, d) => {
      if (d > 0.62) { g.set(x, y, "█", KEYS[GLASS + (dy < 0 ? 2 : dx < 0 ? 1 : 0)]); return; }
      g.set(x, y, "░", KEYS[LENS + 2]);
    });
    // what the lens sees, drawn spaced out bigger
    const cxr = Math.round(lcx), cyr = Math.round(lcy);
    const src = SRC[cyr - 1] || "";
    for (let k = -1; k <= 1; k++) {
      const ch = src[cxr - 7 + k] || "·";
      const isErr = cyr === ey && cxr + k >= ERR_COL && cxr + k < ERR_COL + ERR_LEN;
      g.set(cxr + k * 2, cyr, ch, KEYS[isErr ? ERR : LENS + 1]);
    }
    g.set(cxr - 2, cyr - 1, "▗", KEYS[LENS]);
    if (inspect) { g.text(Math.round(hx) - 1, 9, "▄█▄", KEYS[ERR]); g.text(Math.round(hx) - 1, 10, " █ ", KEYS[ERR]); g.text(Math.round(hx) - 1, 11, " ▄ ", KEYS[ERR]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"friendly-ghost-float":()=>{
/* friendly-ghost-float: a round little ghost bobs over a misty graveyard, waving its stubby arms and blinking shyly. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#0a0618", "#160c2c", "#24143e", "#341e52", "#462a62"], 10));
const MIST = add(gradient(["#4a3a6a", "#6a5a8a", "#8a7aa8"], 3));
const HILL = add(gradient(["#06040c", "#0e0a18", "#181226"], 3));
const STONE = add(["#2a2638", "#3a3650", "#4a4662"]);
const MOON = add(["#d8d4b8", "#f4f0d8"]);
const GHOST = add(gradient(["#6a6a9a", "#9898c4", "#c4c4e4", "#e4e4f6", "#ffffff"], 10));
const EYE = add(["#14102a", "#ffffff"]);
const PINK = add(["#ff9ab8", "#ffc4d6"]);

const meta = {
  slug: "friendly-ghost-float",
  name: "Friendly Floating Ghost",
  category: "mascots",
  note: "A round little ghost bobs above a misty graveyard, waving its stubby arms, rippling its hem and blinking shyly.",
  tags: ["ghost", "mascot", "halloween", "cute", "404", "empty-state"],
  cols: 60, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  const r = rng(7);
  const stars = Array.from({ length: 18 }, () => [Math.floor(r() * cols), Math.floor(r() * 12)]);
  const hill = (x) => 22 + Math.sin(x * 0.11) * 1.2 + Math.sin(x * 0.27 + 1) * 0.6;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= hill(x)) { bg.push([y - hill(x) < 1 ? "▄" : "█", KEYS[HILL + (y - hill(x) < 1 ? 2 : y > 25 ? 0 : 1)]]); continue; }
    const md = Math.hypot((x - 50) / 2, y - 4);
    const v = clamp(0.3 + (y / 22) * 0.4 + Math.exp(-md / 6) * 0.5 + (fbm(x * 0.07, y * 0.15, 3, 3) - 0.5) * 0.2);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]]);
  }
  for (const [x, y] of stars) bg[x + y * cols] = ["·", KEYS[MIST + 2]];
  // moon
  for (let y = 1; y < 8; y++) for (let x = 44; x < 57; x++) {
    const dx = (x + 0.5 - 50) / 5, dy = (y + 0.5 - 4) / 2.6;
    if (dx * dx + dy * dy <= 1) bg[x + y * cols] = ["█", KEYS[MOON + (dx < 0.2 ? 1 : 0)]];
  }
  // headstones
  for (const [sx, h] of [[5, 3], [14, 2], [44, 3], [53, 2]]) {
    const top = Math.floor(hill(sx + 2)) - h;
    for (let y = top; y < top + h + 1; y++) for (let x = sx; x < sx + 4; x++) {
      const c = y === top && (x === sx || x === sx + 3) ? "▄" : "█";
      bg[x + y * cols] = [c, KEYS[STONE + (x === sx ? 2 : 1)]];
    }
    bg[sx + 1 + (top + 1) * cols] = ["┼", KEYS[STONE]];
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // drifting mist
    for (let y = 18; y < 25; y++) for (let x = 0; x < cols; x++) {
      const m = fbm(x * 0.08 - t * 0.35, y * 0.4, 3, 9);
      if (m > 0.55) g.set(x, y, m > 0.66 ? "▒" : "░", KEYS[MIST + (m > 0.66 ? 1 : 0)]);
    }
    const cx = 30 + Math.sin(t * 0.785) * 4, cy = 11 + Math.sin(t * 1.57) * 1.3;
    // shadow
    const sw = 7 - (cy - 9.7) * 0.8;
    ell(g, cx, 24.5, sw, 0.9, (x, y) => g.set(x, y, "▓", KEYS[HILL]));
    // arms
    const wave = Math.sin(t * 6.28);
    const arms = [[-1, 0.3 + Math.sin(t * 3.14) * 0.3], [1, -0.6 + wave * 0.9]];
    for (const [s, lift] of arms) {
      const ax = cx + s * 11.5, ay = cy + 2.2 + lift * -1.6;
      ell(g, ax, ay, 2.6, 1.3, (x, y, dx, dy) => g.set(x, y, "█", KEYS[GHOST + (dy < 0 ? 8 : 6)]));
    }
    // body: dome on top, wavy hem below
    const top = cy - 9, base = cy + 5.5;
    for (let y = Math.floor(top); y <= base + 2; y++) for (let x = Math.floor(cx - 12); x <= cx + 12; x++) {
      const dx = (x + 0.5 - cx) / 11;
      let ok;
      if (y + 0.5 < cy) ok = dx * dx + ((y + 0.5 - cy) / 9) ** 2 <= 1;
      else ok = Math.abs(dx) <= 1 + (y - cy) * 0.015 && y + 0.5 <= base + Math.sin((x - cx) * 0.95 - t * 6.28) * 1.3;
      if (!ok) continue;
      const vy = (y - top) / 15;
      const lit = clamp(0.95 - vy * 0.45 - dx * 0.3 - dx * dx * 0.25);
      g.set(x, y, Math.abs(dx) > 0.88 ? "▓" : "█", KEYS[GHOST + Math.min(9, Math.floor(lit * 10))]);
    }
    // face
    const bp = t % 4;
    const blink = Math.abs(bp - 3.1) < 0.14 || Math.abs(bp - 3.45) < 0.12;
    const ey = cy - 2.5, lookX = Math.sin(t * 0.785) * 0.7;
    for (const ex of [cx - 4.2, cx + 4.2]) {
      if (blink) { g.text(Math.round(ex - 1.5), Math.round(ey), "▀▀▀", KEYS[EYE]); continue; }
      ell(g, ex + lookX, ey, 1.7, 2.2, (x, y) => g.set(x, y, "█", KEYS[EYE]));
      g.set(ex + lookX - 0.6, ey - 1.2, "▀", KEYS[EYE + 1]);
    }
    for (const ex of [cx - 7.5, cx + 6.5]) g.text(Math.round(ex), Math.round(ey + 2), "▄▄", KEYS[PINK]);
    const open = Math.sin(t * 1.57) > 0.4;
    const mx = Math.round(cx - 1), my = Math.round(ey + 3);
    if (open) { g.text(mx, my, "▄▄", KEYS[EYE]); g.text(mx, my + 1, "▀▀", KEYS[EYE]); }
    else g.text(mx, my, "▀▀", KEYS[EYE]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"idea-lightbulb":()=>{
/* idea-lightbulb: a light bulb ponders in the dark, flickers, then switches on with a bright idea and a delighted grin. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const DARK = add(gradient(["#06060c", "#0c0c18", "#141426", "#1e1e36"], 6));
const WARM = add(gradient(["#2a1e10", "#4a3418", "#6e4e22", "#94682c", "#b88838"], 6));
const GLASSOFF = add(gradient(["#2a3448", "#3a4660", "#4e5c7a", "#687a98", "#8a9ab4"], 6));
const GLASSON = add(gradient(["#f4a01a", "#fcc02a", "#ffd84a", "#ffea7a", "#fff6b0", "#ffffe6"], 8));
const METAL = add(gradient(["#3a3a44", "#5a5a66", "#82828e", "#aaaab4", "#d0d0d8"], 6));
const FIL = add(["#4a3a2a", "#ff8a1a", "#fff0a0"]);
const FACE = add(["#1a1208", "#ffffff", "#ff8a8a", "#2a3040"]);
const RAY = add(["#ffb02a", "#ffd84a", "#fff4b0"]);
const DOTS = add(["#8a9ab4"]);

const meta = {
  slug: "idea-lightbulb",
  name: "Bright Idea Bulb",
  category: "mascots",
  note: "A light bulb ponders in the dark with its eyes rolled up, flickers a few times, then switches on with a bright idea and a delighted grin.",
  tags: ["lightbulb", "idea", "mascot", "success", "empty-state", "loader"],
  cols: 56, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const LOOP = 8;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const noise = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) noise.push(fbm(x * 0.07, y * 0.14, 3, 8));
  return (t) => {
    const p = t % LOOP;
    // on: 0 off, 1 on. Flicker 3.0-3.9 as a few hard switches
    let on = 0;
    if (p >= 3 && p < 3.9) on = [1, 0, 1, 0, 0, 1, 0, 1, 1][Math.floor((p - 3) * 10)] || 0;
    else if (p >= 3.9 && p < 6.8) on = 1;
    else if (p >= 6.8 && p < 7.3) on = 1 - smooth((p - 6.8) / 0.5);
    const lit = on > 0.5;
    const cx = 28, cy = 11.5 + Math.sin(t * 1.6) * 0.3;
    // room: lit warmly when the bulb is on
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cx) / 2, y - cy);
      const v = clamp(0.15 + (noise[x + y * cols] - 0.5) * 0.3 + (y > 25 ? 0.15 : 0) + on * Math.exp(-d / 12) * 0.85);
      const ch = y > 25 ? (y === 26 ? "▄" : "█") : " ░▒▓"[1 + Math.min(2, Math.floor(v * 3))];
      g.set(x, y, ch, KEYS[on > 0.2 ? WARM + Math.min(5, Math.floor(v * 6)) : DARK + Math.min(5, Math.floor(v * 6))]);
    }
    // rays when lit
    if (on > 0.9) {
      const burst = clamp((p - 3.9) / 0.4);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU + 0.15;
        if (Math.sin(a) > 0.75) continue;
        const r0 = 12.5, r1 = r0 + 2 + burst * 4 + Math.sin(t * 6 + k) * 0.6;
        for (let r = r0; r <= r1; r += 0.5) g.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.5, "█", KEYS[RAY + (r < r0 + 2 ? 2 : r < r0 + 4 ? 1 : 0)]);
      }
    }
    // screw base and neck
    for (let y = 19; y <= 24; y++) {
      const hw = y < 23 ? 5 : 4 - (y - 23);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        const ridge = y < 23 && y % 2 === 0;
        g.set(x, y, ridge ? "▄" : "█", KEYS[METAL + Math.min(5, Math.max(0, Math.floor(clamp(0.7 - u * 0.4) * 6) - (ridge ? 2 : 0)))]);
      }
    }
    g.text(cx - 1, 25, "▀█▀", KEYS[METAL]);
    // glass bulb: round top tapering into the neck
    const G = lit ? GLASSON : GLASSOFF, n = lit ? 8 : 6;
    for (let y = Math.floor(cy - 8); y <= 19; y++) for (let x = cx - 14; x <= cx + 14; x++) {
      const dy = (y + 0.5 - cy) / 8;
      let hw = y + 0.5 < cy + 3 ? 14 * Math.sqrt(Math.max(0, 1 - Math.min(1, dy * dy))) : 14 * Math.sqrt(Math.max(0, 1 - ((cy + 3 - cy) / 8) ** 2)) - (y + 0.5 - cy - 3) * 2.2;
      hw = Math.max(hw, 5.5);
      const dx = (x + 0.5 - cx) / hw;
      if (Math.abs(dx) > 1) continue;
      const v = clamp(0.6 - dx * 0.3 - dy * 0.25 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 0.25 + (lit ? 0.2 : 0));
      g.set(x, y, Math.abs(dx) > 0.92 ? "▓" : "█", KEYS[G + Math.min(n - 1, Math.floor(v * n))]);
    }
    // glint on the glass
    g.text(cx - 9, Math.round(cy - 5), "▄▄", KEYS[lit ? GLASSON + 7 : GLASSOFF + 5]); g.set(cx - 10, Math.round(cy - 4), "█", KEYS[lit ? GLASSON + 7 : GLASSOFF + 5]);
    // filament
    g.text(cx - 3, 17, "│", KEYS[FIL]); g.text(cx + 3, 17, "│", KEYS[FIL]);
    g.text(cx - 3, 16, "\\~~~~~/", KEYS[FIL + (lit ? 2 : on > 0 ? 1 : 0)]);
    // face
    const fy = Math.round(cy - 1);
    const look = Math.sin(p * 1.5);
    const blink = !lit && Math.abs(p - 1.8) < 0.1;
    for (const ex of [cx - 5, cx + 5]) {
      const X = ex - 1;
      if (lit) { g.text(X, fy - 1, "▄█▄", KEYS[FACE]); g.text(X, fy, "███", KEYS[FACE]); g.text(X, fy + 1, "▀█▀", KEYS[FACE]); g.set(X, fy - 1, "▄", KEYS[FACE + 1]); g.set(X, fy, "█", KEYS[FACE + 1]); }
      else if (blink) g.text(X, fy, "▀▀▀", KEYS[FACE + 3]);
      else { g.text(X, fy, "▄█▄", KEYS[FACE + 3]); g.text(X, fy + 1, "▀▀▀", KEYS[FACE + 3]); g.set(X + 1 + Math.round(look), fy, "▀", KEYS[FACE + 1]); }
    }
    if (lit) {
      g.text(cx - 10, fy + 2, "▄▄", KEYS[FACE + 2]); g.text(cx + 9, fy + 2, "▄▄", KEYS[FACE + 2]);
      g.text(cx - 3, fy + 3, "▀▄▄▄▄▄▀", KEYS[FACE]); g.text(cx - 2, fy + 4, "▀▀▀", KEYS[FACE + 2]);
    } else g.text(cx - 2, fy + 3, p < 3 ? "▄▀▄▀" : "▄▄▄", KEYS[FACE + 3]);
    // thinking dots before, an exclamation after
    if (p < 3) for (let k = 0; k < 3; k++) if (p * 1.2 > k * 0.8) g.text(cx + 15 + k * 3, Math.round(cy - 7 - k * 1.5), k === 2 ? "●" : "•", KEYS[DOTS]);
    if (lit && p > 4.1) { g.text(cx + 16, Math.round(cy - 9), "█", KEYS[RAY + 2]); g.text(cx + 16, Math.round(cy - 8), "█", KEYS[RAY + 2]); g.text(cx + 16, Math.round(cy - 6), "▀", KEYS[RAY + 2]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"juggling-octopus":()=>{
/* juggling-octopus: a pink octopus on the sea floor juggles three balls with two tentacles while its eyes follow them. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SEA = add(gradient(["#021024", "#04203e", "#083058", "#0e4272", "#16568a"], 10));
const SAND = add(gradient(["#3a3424", "#5a4e34", "#7a6a46", "#9a8a5a"], 4));
const WEED = add(["#0e4a2a", "#1a6a36", "#2a8a44"]);
const ROCK = add(["#1a2430", "#2a3644"]);
const OCTO = add(gradient(["#6a1a4a", "#8e2660", "#b23a76", "#d4568c", "#ee7aa6", "#ffaac8"], 12));
const SPOT = add(["#7a1e52"]);
const EYE = add(["#ffffff", "#0a0a14", "#e8f0ff"]);
const BALL = add(["#ff4a3a", "#ffd23a", "#3ad0c0", "#ffffff"]);
const BUB = add(["#6aa8d8", "#b0dcf8"]);

const meta = {
  slug: "juggling-octopus",
  name: "Juggling Octopus",
  category: "mascots",
  note: "A pink octopus sits on the sea floor juggling three bright balls with two tentacles while its big eyes follow every throw.",
  tags: ["octopus", "mascot", "ocean", "juggle", "loader", "404"],
  cols: 64, rows: 30, fps: 30,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const BEAT = 0.42;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  const floorY = (x) => 25 + Math.sin(x * 0.17) * 0.8;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= floorY(x)) { const n = noise2(x * 0.5, y * 1.2, 4); bg.push([n > 0.6 ? "▓" : "█", KEYS[SAND + Math.min(3, Math.floor(clamp(1 - (y - 25) / 5 + (n - 0.5) * 0.4) * 4))]]); continue; }
    const v = clamp(0.95 - y / 28 + (fbm(x * 0.06, y * 0.12, 3, 2) - 0.5) * 0.25);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[SEA + Math.min(9, Math.floor(v * 10))]]);
  }
  for (const [rx, rw] of [[4, 5], [55, 6]]) for (let y = 22; y < 26; y++) for (let x = rx - rw; x <= rx + rw; x++) {
    if (Math.hypot((x - rx) / rw, (y - 25) / 3) < 1) bg[x + y * cols] = ["█", KEYS[ROCK + (x < rx ? 1 : 0)]];
  }
  const r = rng(3);
  const bubbles = Array.from({ length: 10 }, () => [r() * cols, r(), 0.5 + r() * 0.6]);
  const HL = [10, 13], HR = [54, 13];
  const ballAt = (T, i) => {
    const local = (((T - i) % 3) + 3) % 3, k = Math.floor((T - i) / 3) * 3 + i;
    const from = ((k % 2) + 2) % 2 === 0 ? HL : HR, to = from === HL ? HR : HL;
    if (local < 2) {
      const u = local / 2;
      return [from[0] + (to[0] - from[0]) * u, from[1] - 4 * u * (1 - u) * 11 - 1, false];
    }
    const u = local - 2; // held, scooping inward
    return [to[0] + (to === HL ? 1 : -1) * Math.sin(u * Math.PI) * 3, to[1] + Math.sin(u * Math.PI) * 1.2 - 1, true];
  };
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // swaying seaweed
    for (const sx of [10, 15, 50, 59]) for (let k = 0; k < 9; k++) {
      const x = sx + Math.sin(t * 1.3 - k * 0.5 + sx) * k * 0.25;
      g.set(x, 25 - k, k % 2 ? "(" : ")", KEYS[WEED + (k % 3)]);
      g.set(x + 1, 25 - k, "█", KEYS[WEED + (k % 3)]);
    }
    for (const [bx, ph, sp] of bubbles) {
      const u = (t * sp * 0.15 + ph) % 1;
      g.set(bx + Math.sin(u * 12 + bx) * 0.8, 25 - u * 26, u > 0.5 ? "o" : "°", KEYS[BUB + (u > 0.5 ? 1 : 0)]);
    }
    const T = t / BEAT;
    const balls = [0, 1, 2].map((i) => ballAt(T, i));
    const cx = 32, cy = 13.5 + Math.sin(t * 1.5) * 0.4;
    // resting tentacles on the floor, curling
    for (let k = 0; k < 6; k++) {
      const side = k < 3 ? -1 : 1, j = k % 3;
      for (let s = 0; s <= 14; s++) {
        const u = s / 14;
        const x = cx + side * (1.5 + j * 2.6 + u * (5 + j * 3)) + Math.sin(t * 2 + u * 5 + k) * u * 1.4;
        const y = cy + 5 + u * (6.5 - j * 0.6) - Math.sin(u * Math.PI) * 1.5 - (u > 0.8 ? (u - 0.8) * 10 : 0);
        const th = 1.8 * (1 - u * 0.7);
        for (let w = -th; w <= th; w += 0.7) g.set(x + w, y, "█", KEYS[OCTO + Math.min(11, 5 + j + (w < 0 ? 2 : 0) - Math.round(u * 2))]);
        if (s % 3 === 1 && u > 0.2) g.set(x, y + 0.6, "▪", KEYS[OCTO + 11]);
      }
    }
    // two juggling tentacles reaching up to the hands
    for (const [hand, side] of [[HL, -1], [HR, 1]]) {
      const held = balls.find((b) => b[2] && Math.abs(b[0] - hand[0]) < 5);
      const hx = held ? held[0] : hand[0], hy = held ? held[1] + 1.2 : hand[1];
      const sx = cx + side * 8, sy = cy + 3;
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const x = sx + (hx - sx) * u, y = sy + (hy - sy) * u + Math.sin(u * Math.PI) * 3;
        const th = 1.6 * (1 - u * 0.5);
        for (let w = -th; w <= th; w += 0.7) g.set(x + w, y, "█", KEYS[OCTO + 6 + (w < 0 ? 2 : 0)]);
      }
      g.text(Math.round(hx) - 1, Math.round(hy), "▀▄▀", KEYS[OCTO + 10]);
    }
    // mantle
    ell(g, cx, cy, 10, 6.5, (x, y, dx, dy, d) => {
      const lit = clamp(0.55 - dy * 0.35 - dx * 0.2 + Math.sqrt(1 - d) * 0.3);
      const spot = noise2(x * 0.5, y * 0.9, 12) > 0.74 && dy < 0.1;
      g.set(x, y, spot ? "▓" : d > 0.85 ? "▓" : "█", spot ? KEYS[OCTO + 4] : KEYS[OCTO + Math.min(11, Math.floor(lit * 12))]);
    });
    g.text(Math.round(cx - 6), Math.round(cy - 5), "▄▄▄", KEYS[OCTO + 11]);
    // eyes follow the highest ball
    const hi = balls.reduce((a, b) => (b[1] < a[1] ? b : a));
    const lx = clamp((hi[0] - cx) / 14, -1, 1), ly = clamp((hi[1] - cy) / 10, -1, 1);
    const blink = Math.abs((t % 4.6) - 3.9) < 0.12;
    for (const ex of [cx - 4.5, cx + 4.5]) {
      if (blink) { g.text(Math.round(ex - 2), Math.round(cy + 1), "▀▀▀▀", KEYS[EYE + 1]); continue; }
      ell(g, ex, cy + 1, 3.3, 2.5, (x, y) => g.set(x, y, "█", KEYS[EYE]));
      ell(g, ex + lx * 1.2, cy + 1 + ly * 0.7, 1.4, 1.2, (x, y) => g.set(x, y, "█", KEYS[EYE + 1]));
      g.set(ex + lx * 1.2 - 1, cy + ly * 0.7 + 0.4, "▪", KEYS[EYE + 2]);
    }
    g.text(Math.round(cx - 1), Math.round(cy + 4), "▀▄▄▀", KEYS[SPOT]);
    // balls
    balls.forEach(([x, y], i) => {
      g.text(Math.round(x) - 2, Math.round(y), "▄██▄", KEYS[BALL + i]);
      g.text(Math.round(x) - 2, Math.round(y) + 1, "▀██▀", KEYS[BALL + i]);
      g.set(Math.round(x) - 1, Math.round(y), "▄", KEYS[BALL + 3]);
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"laptop-typing-cat":()=>{
/* laptop-typing-cat: a grey tabby taps away at a laptop late at night, eyes following the code it writes. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#06080e", "#0c1220", "#141e32", "#1e2c46", "#2a3c5a"], 10));
const DESK = add(gradient(["#1e120a", "#2e1c10", "#422a18", "#583a22"], 4));
const LAP = add(gradient(["#22262e", "#3a404c", "#5a6270", "#8a94a4", "#b8c2d0"], 5));
const SCR = add(["#0a1018", "#0e1622"]);
const CODE = add(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#d2a8ff", "#ff7b72"]);
const FUR = add(gradient(["#2a2a32", "#44444e", "#62626e", "#84848e", "#a8a8b2"], 10));
const STRIPE = add(["#1c1c24", "#2c2c36"]);
const WHITE = add(["#d8d8e0", "#f4f4fa"]);
const EYE = add(["#7ee06a", "#0a0a0a", "#ffffff"]);
const PINK = add(["#f0a0b0", "#ffc4cc"]);
const MUG = add(["#c84a3a", "#e86a52"]);

const meta = {
  slug: "laptop-typing-cat",
  name: "Cat at the Keyboard",
  category: "mascots",
  note: "A grey tabby sits up at a laptop late at night, tapping the keys with both paws while its eyes follow the code appearing on screen.",
  tags: ["cat", "mascot", "coding", "laptop", "readme", "empty-state"],
  cols: 64, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};

// [indent, text, colour index]
const SRC = [
  [0, "fn nap(hours) {", 5], [2, "let bed = sun()", 0], [2, "if (bed.warm)", 3], [4, "purr(hours)", 2],
  [2, "return \"zzz\"", 4], [0, "}", 0], [0, "// todo: snacks", 1], [0, "nap(16)", 2],
];
const CPS = 10;
const TOTAL = SRC.reduce((s, l) => s + l[1].length + 3, 0);
const LOOP = TOTAL / CPS + 2.5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 21) { const n = fbm(x * 0.1, y * 1.1, 2, 4); bg.push([y === 21 ? "▄" : n > 0.55 ? "▓" : "█", KEYS[DESK + (y === 21 ? 3 : n > 0.55 ? 1 : 2)]]); continue; }
    const v = clamp(0.1 + Math.exp(-Math.hypot((x - 47) / 2, y - 11) / 14) * 0.8 + (fbm(x * 0.06, y * 0.12, 3, 2) - 0.5) * 0.2);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[WALL + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const lt = t % LOOP;
    const typed = Math.min(TOTAL, Math.floor(lt * CPS));
    const typing = typed < TOTAL;
    // mug on desk
    g.text(2, 19, "▐██▌", KEYS[MUG]); g.text(2, 20, "▐██▌", KEYS[MUG + 1]); g.set(6, 19, ")", KEYS[MUG]);
    g.set(3, 18 - (Math.floor(t * 3) % 2), "~", KEYS[WHITE]);
    // laptop screen
    for (let y = 3; y <= 18; y++) for (let x = 33; x <= 62; x++) {
      const bez = y === 3 || y === 18 || x === 33 || x === 62;
      g.set(x, y, "█", KEYS[bez ? LAP + 1 : SCR + (y % 2)]);
    }
    // code on screen
    let left = typed, line = 0, cx = 0, cy = 0;
    const shown = [];
    for (const [ind, txt, col] of SRC) {
      if (left <= 0) break;
      const n = Math.min(txt.length, left);
      shown.push([ind, txt.slice(0, n), col]);
      cx = ind + n; cy = shown.length - 1;
      left -= txt.length + 3;
      line++;
    }
    const first = Math.max(0, shown.length - 7);
    for (let i = first; i < shown.length; i++) {
      const [ind, s, col] = shown[i];
      const y = 5 + (i - first) * 2;
      g.text(35, y, String(i + 1).padStart(2, " "), KEYS[CODE + 1]);
      g.text(38 + ind, y, s.slice(0, 22 - ind), KEYS[CODE + col]);
    }
    const curY = 5 + (cy - first) * 2;
    if (Math.floor(t * 3) % 2 === 0 || typing) g.set(38 + Math.min(cx, 22), shown.length ? curY : 5, "▌", KEYS[CODE]);
    // keyboard base
    for (let x = 29; x <= 63; x++) { g.set(x, 19, "▄", KEYS[LAP + 3]); g.set(x, 20, x % 2 ? "▀" : "▄", KEYS[LAP + 2]); }
    // tail
    for (let i = 0; i < 18; i++) {
      const u = i / 18;
      const a = -0.6 - u * 2.2 + Math.sin(t * 2 - u * 3) * 0.35;
      const x = 8 - 3 + Math.cos(a) * (3 + u * 6) - 2, y = 19 + Math.sin(a) * (1.5 + u * 3);
      g.set(x, y, "█", KEYS[i % 4 < 2 ? STRIPE + 1 : FUR + 4]); g.set(x + 1, y, "█", KEYS[FUR + 3]);
    }
    // body
    ell(g, 16, 16.2, 9.5, 5.3, (x, y, dx, dy, d) => {
      const stripe = Math.sin(dx * 9 + dy) > 0.7 && Math.abs(dx) > 0.35;
      const chest = Math.hypot((dx - 0.2) / 0.32, (dy + 0.2) / 0.8) < 1;
      const lit = clamp(0.6 - dx * 0.2 - dy * 0.3 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, stripe ? "▓" : "█", chest ? KEYS[WHITE + (dx > 0.2 ? 1 : 0)] : stripe ? KEYS[STRIPE] : KEYS[FUR + Math.min(9, Math.floor(lit * 10))]);
    });
    // forelegs to keyboard, tapping
    const tick = Math.floor(t * CPS * 0.5);
    for (const [k, px] of [[0, 27], [1, 33]]) {
      const up = typing && (tick + k) % 2 === 0 ? 1 : 0;
      const y1 = 19 - up;
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, x = 20 + k * 3 + (px - 20 - k * 3) * u, y = 15 + (y1 - 15) * u;
        g.text(x, y, "███", KEYS[FUR + 5 + k]);
      }
      g.text(px - 1, y1, "▄██▄", KEYS[WHITE + 1]);
      if (up) g.text(px, y1 + 1, "··", KEYS[CODE]);
    }
    // head
    const hx = 17, hy = 8.5 + Math.sin(t * 1.3) * 0.25;
    for (const [ex, dir] of [[hx - 5, -1], [hx + 5, 1]]) for (let k = 0; k < 4; k++) {
      const w = k;
      for (let d = -w; d <= w; d++) g.set(ex + d + dir * (3 - k) * 0.3, hy - 6 + k, "█", KEYS[Math.abs(d) < w - 1 && k > 1 ? PINK : FUR + 6]);
    }
    ell(g, hx, hy, 9, 5, (x, y, dx, dy, d) => {
      const lit = clamp(0.65 - dx * 0.15 - dy * 0.3 + Math.sqrt(1 - d) * 0.25);
      const brow = dy < -0.4 && Math.abs(dx) < 0.25 && x % 2 === 0;
      const muzzle = dy > 0.05 && Math.abs(dx - 0.05) < 0.4;
      g.set(x, y, brow ? "▓" : "█", brow ? KEYS[STRIPE] : muzzle ? KEYS[WHITE + 1] : KEYS[FUR + Math.min(9, Math.floor(lit * 10))]);
    });
    const look = typing ? clamp(((typed % 24) / 24) * 2 - 0.2, 0, 1) : 0.5;
    const blink = Math.abs((t % 4.4) - 3.6) < 0.12;
    for (const ex of [hx - 3.5, hx + 3.5]) {
      const X = Math.round(ex - 1), Y = Math.round(hy - 0.5);
      if (blink) { g.text(X, Y + 1, "▀▀▀", KEYS[EYE + 1]); continue; }
      g.text(X, Y, "▄▄▄", KEYS[EYE]); g.text(X, Y + 1, "▀▀▀", KEYS[EYE]);
      g.set(X + 1 + Math.round(look), Y, "█", KEYS[EYE + 1]);
    }
    g.set(hx, Math.round(hy + 2), "▼", KEYS[PINK]);
    g.text(hx - 1, Math.round(hy + 3), "▀▀▀", KEYS[STRIPE]);
    g.text(hx - 12, Math.round(hy + 2), "──", KEYS[WHITE]); g.text(hx + 11, Math.round(hy + 2), "──", KEYS[WHITE]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"paper-plane-loop":()=>{
/* paper-plane-loop: a cheerful folded paper plane with big eyes glides across the sky and flies a loop the loop, leaving a dashed trail. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#1a4a9a", "#2460b0", "#3076c4", "#4a8ed4", "#64a4de", "#86bce6"], 10));
const CLOUD = add(["#c8dcf0", "#e4eef8", "#ffffff"]);
const HILL = add(gradient(["#2a6a3a", "#3a8444", "#52a050", "#74ba60"], 4));
const PAPER = add(gradient(["#8a96aa", "#aab4c4", "#c8d0dc", "#e4e8f0", "#ffffff"], 6));
const FOLD = add(["#6a7488"]);
const EYE = add(["#0a0e1a", "#ffffff"]);
const PINK = add(["#ff8aa8"]);
const TRAIL = add(["#e4eef8", "#ffffff"]);

const meta = {
  slug: "paper-plane-loop",
  name: "Loop the Loop Plane",
  category: "mascots",
  note: "A cheerful folded paper plane with big eyes glides across a sunny sky, flies a full loop the loop and leaves a dashed trail behind it.",
  tags: ["paper-plane", "mascot", "sky", "send", "success", "loader"],
  cols: 72, rows: 28, fps: 30,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const LOOP = 7;
const LX = 38, LY = 11, LR = 7.5; // loop centre and radius (in rows; x is doubled)

// position (x, y in cells) and heading (radians, screen space, y down) at phase u in 0..1
function path(u) {
  const xStart = -10, xEnd = 84;
  const entry = 0.3, loopEnd = 0.68;
  const yb = LY + LR; // cruise height = bottom of loop
  if (u < entry) { const k = u / entry; return [xStart + (LX - xStart) * k, yb + Math.sin(k * 6) * 0.6, 0]; }
  if (u < loopEnd) {
    const k = (u - entry) / (loopEnd - entry), a = Math.PI / 2 - k * TAU; // start at bottom, go up the front side
    const x = LX + Math.cos(a) * LR * 2, y = LY + Math.sin(a) * LR;
    const hx = Math.sin(a) * 2, hy = -Math.cos(a);
    return [x + k * 0.01, y, Math.atan2(hy, hx)];
  }
  const k = (u - loopEnd) / (1 - loopEnd);
  return [LX + (xEnd - LX) * k, yb - k * 3, Math.atan2(-3, xEnd - LX) * 0.5];
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const h = 24 + Math.sin(x * 0.08) * 1.4 + Math.sin(x * 0.19 + 2) * 0.6;
    if (y >= h) { bg.push(["█", KEYS[HILL + Math.min(3, Math.floor((y - h) * 0.8))]]); continue; }
    const v = clamp(y / 24 + (fbm(x * 0.05, y * 0.15, 2, 3) - 0.5) * 0.15);
    bg.push(["█", KEYS[SKY + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    for (const [ox, cy, w, sp] of [[0, 4, 8, 1.2], [45, 7, 6, 0.8], [70, 3, 5, 1.6]]) {
      const cx = ((ox - t * sp) % (cols + 20) + cols + 20) % (cols + 20) - 10;
      ell(g, cx, cy, w, 1.5, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CLOUD + (dy < 0 ? 2 : 1)]));
      ell(g, cx - w * 0.3, cy - 1, w * 0.45, 1.2, (x, y) => g.set(x, y, "█", KEYS[CLOUD + 2]));
    }
    const u = (t % LOOP) / LOOP;
    // dashed trail from recent positions
    for (let k = 1; k <= 40; k++) {
      const v = u - k * 0.006;
      if (v < 0) break;
      if (Math.floor(k / 2) % 2) continue;
      const [x, y] = path(v);
      g.set(x, y, "█", KEYS[TRAIL + (k < 15 ? 1 : 0)]);
    }
    const [px, py, hd] = path(u);
    const ca = Math.cos(hd), sa = Math.sin(hd);
    // plane: a dart in local coords (s forward, w across); drawn as two wings split by a fold
    for (let y = Math.floor(py - 11); y <= py + 11; y++) for (let x = Math.floor(px - 18); x <= px + 18; x++) {
      const dx = x + 0.5 - px, dy = (y + 0.5 - py) * 2;
      const s = (dx * ca + dy * sa) / 1.35, w = (-dx * sa + dy * ca) / 1.35;
      if (s < -11 || s > 11) continue;
      const half = (11 - s) * 0.36;
      const keel = s > -9 && s < 6 ? Math.min(half * 0.75, (s + 9) * 0.45) : 0;
      if (w < -half || w > keel) continue;
      const top = w < 0;
      const fold = Math.abs(w) < 0.6;
      const lit = top ? 0.98 - (11 - s) * 0.012 - (w < -half + 1 ? 0.15 : 0) : 0.4 - (11 - s) * 0.008;
      g.set(x, y, "█", fold ? KEYS[FOLD] : KEYS[PAPER + Math.min(5, Math.max(0, Math.floor(lit * 6)))]);
    }
    // face on the top wing: eyes stay upright
    const at = (ls, lw) => [Math.round(px + (ls * ca - lw * sa) * 1.35), Math.round(py + (ls * sa + lw * ca) * 0.675)];
    const blink = Math.abs((t % 3.1) - 2.4) < 0.1;
    for (const [es, ew] of [[2, -3], [-3, -4.5]]) {
      const [ex, ey] = at(es, ew);
      g.set(ex, ey, blink ? "▄" : "█", KEYS[EYE]);
    }
    const [mx, my] = at(-1, -1.6);
    g.text(mx - 1, my, "▀▀", KEYS[EYE]);
    const [kx, ky] = at(-5, -2.6);
    g.set(kx, ky, "▄", KEYS[PINK]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"peekaboo-box":()=>{
/* peekaboo-box: a cardboard box wobbles, its flaps pop open, two eyes peer out, then a fuzzy critter pops up to wave and hides again. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#1e1a2e", "#2a2440", "#383054", "#483e68", "#5a4e7a"], 10));
const FLOOR = add(gradient(["#2a1e18", "#3e2c20", "#523a2a", "#684a34"], 4));
const BOX = add(gradient(["#6a4220", "#8a5a2c", "#a87238", "#c48c48", "#dcaa62", "#ecc480"], 10));
const TAPE = add(["#c8b48a", "#e4d4a8"]);
const INSIDE = add(["#0a0604", "#1a1008"]);
const PRINT = add(["#4a2a12"]);
const CRIT = add(gradient(["#c84a1a", "#e8662a", "#ff8a3a", "#ffaa5a", "#ffc888"], 6));
const EYE = add(["#ffffff", "#0a0a0a"]);
const PINK = add(["#ff8aa8"]);
const QM = add(["#ffe07a"]);

const meta = {
  slug: "peekaboo-box",
  name: "Peekaboo Box",
  category: "mascots",
  note: "A cardboard box wobbles on the floor, its flaps pop open, two eyes peer out of the dark and a fuzzy orange critter pops up to wave before hiding again.",
  tags: ["box", "mascot", "peekaboo", "empty-state", "404", "cute"],
  cols: 60, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const LOOP = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 23) { bg.push([y === 23 ? "▄" : (x + y) % 6 === 0 ? "▓" : "█", KEYS[FLOOR + (y === 23 ? 3 : y < 25 ? 2 : 1)]]); continue; }
    const v = clamp(0.35 + Math.exp(-Math.hypot((x - 30) / 2, y - 10) / 30) * 0.3 + (fbm(x * 0.06, y * 0.12, 3, 5) - 0.5) * 0.2);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[WALL + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const p = t % LOOP;
    const wob = p < 1.2 ? Math.round(Math.sin(p * 18) * (p > 0.4 ? 1 : 0)) : 0;
    const open = p < 1.2 ? 0 : p < 1.7 ? smooth((p - 1.2) / 0.5) : p < 7 ? 1 : p < 7.5 ? 1 - smooth((p - 7) / 0.5) : 0;
    const peek = p > 1.9 && p < 3.4;
    const rise = p < 3.4 ? 0 : p < 3.8 ? smooth((p - 3.4) / 0.4) : p < 6 ? 1 : p < 6.4 ? 1 - smooth((p - 6) / 0.4) : 0;
    const x0 = 16 + wob, x1 = 44 + wob, top = 13, bot = 23;
    // shadow
    for (let x = x0 - 1; x <= x1 + 3; x++) g.set(x, 23, "▄", KEYS[FLOOR]);
    // back flaps (only when open)
    const fh = Math.round(open * 6);
    if (fh > 0) {
      for (let k = 1; k <= fh; k++) for (let x = x0 + 4 + Math.round(k * 0.3); x <= x1 - 4 + Math.round(k * 0.3); x++) g.set(x, top - 2 - k, "█", KEYS[BOX + 2 + (k % 2)]);
    }
    // opening: dark interior seen from slightly above
    for (let y = top - 2; y < top; y++) for (let x = x0 + 1; x <= x1 + 2; x++) g.set(x, y, "█", KEYS[open > 0.1 ? INSIDE + (y === top - 2 ? 1 : 0) : BOX + 7 - (y - top + 2)]);
    if (open < 0.1) { g.hline(x0 + 1, x1 + 2, top - 1, "▀", KEYS[TAPE + 1]); for (let x = x0 + 1; x <= x1 + 2; x++) g.set(x, top - 2, "▄", KEYS[BOX + 8]); }
    // eyes peeking out of the dark
    if (peek) {
      const look = Math.sin((p - 1.9) * 4);
      const blink = Math.abs(p - 2.9) < 0.08;
      for (const ex of [28, 33]) g.text(Math.round(ex + look * 2), top - 2, blink ? "▄▄" : "▄█", KEYS[EYE]);
    }
    // critter rising out of the box, drawn before the front face so the box hides its lower body
    if (rise > 0) {
      const cy = top + 2 - rise * 6;
      // ear tufts
      for (const s of [-1, 1]) { g.text(30 + s * 4 - 1, Math.round(cy - 4.4), s < 0 ? "▄█" : "█▄", KEYS[CRIT + 1]); g.set(30 + s * 5, Math.round(cy - 5.2), "▲", KEYS[CRIT]); }
      ell(g, 30, cy, 8, 4.2, (x, y, dx, dy, d) => {
        if (y >= top) return;
        const lit = clamp(0.6 - dy * 0.35 - dx * 0.2 + Math.sqrt(1 - d) * 0.3);
        g.set(x, y, d > 0.8 ? "▓" : "█", KEYS[CRIT + Math.min(5, Math.floor(lit * 6))]);
      });
      const blink = Math.abs(p - 5.1) < 0.1;
      for (const ex of [27, 33]) {
        const ey = Math.round(cy - 1);
        if (blink) { g.text(ex - 1, ey + 1, "▀▀", KEYS[EYE + 1]); continue; }
        g.text(ex - 1, ey, "▄▄", KEYS[EYE + 1]); g.text(ex - 1, ey + 1, "██", KEYS[EYE + 1]); g.set(ex - 1, ey, "▄", KEYS[EYE]);
      }
      g.text(23, Math.round(cy + 1), "▄▄", KEYS[PINK]); g.text(36, Math.round(cy + 1), "▄▄", KEYS[PINK]);
      g.text(29, Math.round(cy + 1.5), "▀▄▀", KEYS[EYE + 1]);
      // waving paw over the rim
      if (rise > 0.8) {
        const w = Math.sin(t * 10);
        g.text(Math.round(40 + w), top - 4, "▄█▄", KEYS[CRIT + 3]); g.text(Math.round(40 + w * 0.5), top - 3, "█", KEYS[CRIT + 2]);
        if (Math.abs(w) > 0.7) g.set(Math.round(44 + w), top - 5, w > 0 ? ")" : "(", KEYS[QM]);
      }
    }
    // front flaps (fold out toward the viewer when open)
    if (fh > 0) for (const [hx, dir] of [[x0, -1], [x1, 1]]) for (let k = 0; k < fh; k++) {
      const y = top - 1 - k;
      const xa = hx + (dir > 0 ? 2 : 0) + dir * Math.round(k * 1.5);
      for (let i = 0; i < 6; i++) g.set(xa - dir * i, y, "█", KEYS[BOX + (i === 0 ? 7 : 4 - (dir > 0 ? 2 : 0) + (k % 2))]);
    }
    // front face
    for (let y = top; y < bot; y++) for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / (x1 - x0), v = (y - top) / (bot - top);
      g.set(x, y, "█", KEYS[BOX + Math.min(9, Math.floor(clamp(0.75 - u * 0.25 - v * 0.3) * 10))]);
    }
    // side face for depth
    for (let y = top - 1; y < bot; y++) for (let k = 1; k <= 2; k++) g.set(x1 + k, y + (k === 2 && y === top - 1 ? 1 : 0), "█", KEYS[BOX + 1]);
    // tape and print
    for (let y = top; y < top + 3; y++) g.text(29 + wob, y, "███", KEYS[TAPE]);
    g.text(x0 + 3, top + 3, "↑ ↑", KEYS[PRINT]);
    g.text(x0 + 2, top + 4, "▀▀▀▀▀", KEYS[PRINT]);
    g.text(x1 - 9, bot - 4, "▄▄▄▄▄▄▄", KEYS[TAPE + 1]); g.text(x1 - 9, bot - 3, "▀▀▀▀▀▀▀", KEYS[TAPE + 1]);
    g.text(x1 - 8, bot - 3, "─ ──", KEYS[PRINT]);
    // a question mark while it wobbles shut
    if (p < 1.2 || p > 7.6) g.text(x1 + 4, top - 4 - Math.round(Math.sin(t * 3)), "?", KEYS[QM]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pixel-knight-salute":()=>{
/* pixel-knight-salute: a small armoured knight in front of a castle wall raises its sword in a proud salute, plume bobbing. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#1a2a5a", "#2a4280", "#3e5c9e", "#5a7cba", "#86a4d4"], 6));
const STONE = add(gradient(["#2a2a36", "#3a3a48", "#4c4c5c", "#606072", "#767688"], 6));
const MORTAR = add(["#18181e"]);
const GRASS = add(["#1e4a1e", "#2a6a26", "#3a8a30"]);
const STEEL = add(gradient(["#3a4252", "#5a6474", "#7e8898", "#a4aebe", "#cad2de", "#eef2f8"], 12));
const DARK = add(["#0a0c12", "#1a1e28"]);
const GLOW = add(["#6ae0ff", "#d0f8ff"]);
const PLUME = add(["#a01a2a", "#d0283a", "#ff4a5a"]);
const TABARD = add(["#1a3a8a", "#2a52b0", "#3a6ad0"]);
const GOLD = add(["#b8861a", "#e8b030", "#ffe07a"]);
const BANNER = add(["#a01a2a", "#d0283a", "#ffe07a"]);
const LEATHER = add(["#3a2412", "#5a3a1e"]);

const meta = {
  slug: "pixel-knight-salute",
  name: "Saluting Pixel Knight",
  category: "mascots",
  note: "A small armoured knight stands before a castle wall with its shield, then raises its sword in a proud salute while its red plume bobs and banners wave.",
  tags: ["knight", "mascot", "pixel", "game", "fantasy", "404"],
  cols: 56, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const steel = (u, v) => KEYS[STEEL + Math.min(11, Math.max(0, Math.floor(clamp(0.7 - u * 0.35 - v * 0.2) * 12)))];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 27) { bg.push([noise2(x * 0.6, y, 2) > 0.6 ? "▓" : "█", KEYS[GRASS + (y === 27 ? 2 : 1)]]); continue; }
    const crenel = y < 8 && (y < 5 || Math.floor(x / 5) % 2 === 1);
    if (y < 5 || (y < 8 && Math.floor(x / 5) % 2 === 0)) { bg.push(["█", KEYS[SKY + Math.min(5, Math.floor(y / 1.6))]]); continue; }
    const row = Math.floor((y - 5) / 2), off = row % 2 ? 3 : 0;
    const mortar = (y - 5) % 2 === 1 || (x + off) % 6 === 0;
    const v = clamp(0.45 + (noise2(Math.floor((x + off) / 6), row, 3) - 0.5) * 0.5 + (fbm(x * 0.2, y * 0.3, 2, 1) - 0.5) * 0.3 - (y > 20 ? 0.1 : 0));
    bg.push(mortar ? ["▒", KEYS[MORTAR]] : [crenel ? "█" : "█", KEYS[STONE + Math.min(5, Math.floor(v * 6))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // banners hanging on the wall, rippling
    for (const bx of [5, 47]) for (let y = 9; y < 20; y++) {
      const sw = Math.round(Math.sin(t * 2.5 - y * 0.5 + bx) * 0.6 * ((y - 9) / 10));
      for (let k = 0; k < 5; k++) {
        const tail = y >= 18 && (k === 2 || (y === 19 && k !== 0 && k !== 4));
        if (y === 19 && k === 2) continue;
        if (y === 19 && (k === 1 || k === 3)) continue;
        g.set(bx + k + sw, y, "█", KEYS[BANNER + (tail ? 0 : k === 0 ? 0 : 1)]);
      }
      if (y === 12) g.set(bx + 2 + sw, y, "♥", KEYS[BANNER + 2]);
    }
    const p = t % 7;
    const sal = p < 2 ? 0 : p < 2.6 ? smooth((p - 2) / 0.6) : p < 5 ? 1 : p < 5.6 ? 1 - smooth((p - 5) / 0.6) : 0;
    const cx = 28, bob = Math.round(Math.sin(t * 2) * 0.4);
    // shadow
    ell(g, cx, 27.4, 12, 0.8, (x, y) => g.set(x, y, "▀", KEYS[GRASS]));
    // legs
    for (const lx of [cx - 4, cx + 1]) {
      for (let y = 22; y < 26; y++) g.text(lx, y, "███", KEYS[STEEL + 4 + (lx > cx ? 2 : 0) - (y % 2)]);
      g.text(lx - (lx < cx ? 1 : 0), 26, "▄███▄".slice(0, 4), KEYS[STEEL + 3]);
    }
    // torso and tabard
    const ty = 14 + bob;
    for (let y = ty; y <= 22; y++) for (let x = cx - 6; x <= cx + 6; x++) {
      const u = (x - cx) / 6, v = (y - ty) / 8;
      g.set(x, y, "█", steel(u, v));
    }
    for (let y = ty + 1; y <= 23; y++) for (let x = cx - 3; x <= cx + 3; x++) g.set(x, y, "█", KEYS[TABARD + (x < cx ? 2 : x === cx ? 1 : 0)]);
    g.text(cx - 1, ty + 2, "▄█▄", KEYS[GOLD + 1]); g.text(cx - 2, ty + 3, "▀▀█▀▀", KEYS[GOLD + 1]); g.set(cx, ty + 4, "█", KEYS[GOLD + 1]);
    for (let x = cx - 6; x <= cx + 6; x++) g.set(x, 20, "▄", KEYS[LEATHER + 1]);
    g.set(cx, 20, "■", KEYS[GOLD + 2]);
    // pauldrons
    ell(g, cx - 7, ty + 1, 3, 1.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[STEEL + (dy < 0 ? 9 : 6)]));
    ell(g, cx + 7, ty + 1, 3, 1.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[STEEL + (dy < 0 ? 7 : 4)]));
    // shield on the left arm
    for (let y = ty; y <= ty + 9; y++) {
      const v = (y - ty) / 9;
      const hw = v < 0.55 ? 5 : 5 * Math.sqrt(Math.max(0, 1 - ((v - 0.55) / 0.45) ** 2));
      for (let x = Math.floor(cx - 11 - hw); x <= cx - 11 + hw; x++) {
        const edge = Math.abs(x + 0.5 - (cx - 11)) > hw - 1 || y === ty;
        g.set(x, y, "█", edge ? KEYS[GOLD + (x < cx - 11 ? 2 : 0)] : KEYS[TABARD + (x < cx - 11 ? 2 : 1)]);
      }
    }
    g.text(cx - 13, ty + 3, "▄▀▄", KEYS[GOLD + 2]); g.text(cx - 14, ty + 4, "▀   ▀", KEYS[GOLD + 2]); g.set(cx - 12, ty + 5, "█", KEYS[GOLD + 1]);
    // helmet
    const hy = 5 + bob;
    for (let y = hy; y <= hy + 8; y++) for (let x = cx - 6; x <= cx + 6; x++) {
      const u = (x - cx) / 6, v = (y - hy) / 8;
      if (y === hy && Math.abs(u) > 0.6) continue;
      g.set(x, y, "█", steel(u, v));
    }
    // visor slit with glowing eyes
    for (let x = cx - 5; x <= cx + 5; x++) g.set(x, hy + 4, "█", KEYS[DARK]);
    for (let y = hy + 5; y <= hy + 7; y++) for (let x = cx - 1; x <= cx + 1; x += 2) g.set(x, y, "▪", KEYS[DARK + 1]);
    const blink = Math.abs((t % 3.8) - 1.4) < 0.1;
    if (!blink) for (const ex of [cx - 3, cx + 2]) g.text(ex, hy + 4, sal > 0.6 ? "▀▀" : "██", KEYS[GLOW + (sal > 0.6 ? 1 : 0)]);
    g.vline(cx, hy, hy + 3, "▐", KEYS[STEEL + 11]);
    // plume
    for (let k = 6; k >= 0; k--) {
      const sw = Math.sin(t * 3 - k * 0.6) * (k / 6) * 1.2;
      const x = cx - k * 1.6 + sw, y = hy - 1.5 - Math.sin((k / 6) * Math.PI * 0.9) * 2.5 + k * 0.5;
      ell(g, x, y, 2.2, 1.3, (xx, yy, dx, dy) => g.set(xx, yy, "█", KEYS[PLUME + (dy < 0 ? 2 : 1) - (k % 2)]));
    }
    // sword arm and sword
    const sh = [cx + 7, ty + 2];
    const hand = [cx + 9 - sal * 0.5, 21 + (ty + 3 - 21) * sal];
    g.line(sh[0], sh[1], hand[0], hand[1], "█", KEYS[STEEL + 5]);
    g.line(sh[0] + 1, sh[1], hand[0] + 1, hand[1], "█", KEYS[STEEL + 3]);
    const ang = (1 - sal) * 2.6 + sal * 0; // radians from straight up, clockwise
    const bl = 12 + sal * 8;
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    // crossguard
    for (let k = -2; k <= 2; k++) g.set(hand[0] - uy * k + ux * 1.2, hand[1] + ux * k * 0.5 + uy * 0.6, "█", KEYS[GOLD + 1]);
    for (let s = 1.5; s <= bl; s += 0.5) {
      const x = hand[0] + ux * s, y = hand[1] + uy * s * 0.5;
      g.set(x - 1, y, "▐", KEYS[DARK]);
      g.set(x, y, s > bl - 1 ? (sal > 0.5 ? "▲" : "█") : "█", KEYS[STEEL + (s > bl - 3 ? 11 : 9)]);
      if (s < bl - 1) g.set(x + 1, y, "▌", KEYS[STEEL + 6]);
    }
    g.set(hand[0] - ux * 1.2, hand[1] - uy * 0.6, "●", KEYS[GOLD + 2]);
    ell(g, hand[0], hand[1], 1.4, 0.9, (x, y) => g.set(x, y, "█", KEYS[STEEL + 6]));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"planet-astronaut-wave":()=>{
/* planet-astronaut-wave: a tiny astronaut stands on top of a slowly turning pocket planet and waves hello. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SPACE = add(gradient(["#04030c", "#0a0820", "#140e34", "#201648", "#2e1e5a"], 10));
const NEB = add(gradient(["#3a1a5a", "#5a2a7a", "#7a3a8a"], 3));
const STAR = add(["#8a8ab0", "#d8dcff", "#ffffff"]);
const PLAN = add(gradient(["#3a1a2a", "#5e2a3a", "#8a3e46", "#b45a4e", "#d87e5a", "#f0a86a"], 12));
const CRATER = add(["#2a1020", "#4a1e2e"]);
const SUIT = add(gradient(["#6a7084", "#9aa0b4", "#c8ccdc", "#eceef6", "#ffffff"], 8));
const VISOR = add(gradient(["#0a1440", "#16307a", "#2a5ab4", "#5aa0e4"], 4));
const ORANGE = add(["#ff8a2a", "#ffb45a"]);
const FACE = add(["#ffd0a8", "#1a0c06", "#ff8a8a"]);

const meta = {
  slug: "planet-astronaut-wave",
  name: "Pocket Planet Astronaut",
  category: "mascots",
  note: "A tiny astronaut stands on top of a slowly turning pocket planet, waving hello from inside a round helmet as stars drift past.",
  tags: ["astronaut", "mascot", "space", "planet", "404", "hero"],
  cols: 64, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const limb = (g, x0, y0, x1, y1, r, ch, co) => {
  const n = Math.ceil(Math.hypot(x1 - x0, (y1 - y0) * 2) * 2) + 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++)
      if (Math.hypot(xx + 0.5 - x, (yy + 0.5 - y) * 2) <= r) g.set(xx, yy, ch, co);
  }
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const n = fbm(x * 0.05, y * 0.11, 4, 8);
    const v = clamp(0.15 + (n - 0.4) * 1.1);
    bg.push(n > 0.62 ? ["▒", KEYS[NEB + Math.min(2, Math.floor((n - 0.62) * 12))]] : [" ░▒"[1 + Math.min(1, Math.floor(v * 2))], KEYS[SPACE + Math.min(9, Math.floor(v * 10))]]);
  }
  const r = rng(21);
  const stars = Array.from({ length: 40 }, () => [r() * cols, Math.floor(r() * 20), Math.floor(r() * 3)]);
  const PX = 32, PY = 35, PR = 22;
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    for (const [sx, sy, b] of stars) {
      const x = ((sx - t * (0.6 + b * 0.5)) % cols + cols) % cols;
      g.set(x, sy, b === 2 ? "+" : b ? "·" : ".", KEYS[STAR + b]);
    }
    // planet, turning: surface pattern scrolls with longitude
    const spin = t * 0.25;
    ell(g, PX, PY, PR * 1.25, PR * 0.62, (x, y, dx, dy, d) => {
      const lon = Math.asin(clamp(dx / Math.sqrt(Math.max(0.0001, 1 - dy * dy)), -1, 1)) + spin;
      const lat = dy * 2;
      const n = fbm(Math.cos(lon) * 2 + 5, lat + Math.sin(lon) * 2, 3, 3);
      const crater = noise2(lon * 4, lat * 3, 11) > 0.72;
      const lit = clamp(0.25 + Math.sqrt(1 - d) * 0.65 - dx * 0.25 + (n - 0.5) * 0.5);
      if (crater && d < 0.85) g.set(x, y, "▓", KEYS[CRATER + (lit > 0.5 ? 1 : 0)]);
      else g.set(x, y, d > 0.93 ? "▓" : "█", KEYS[PLAN + Math.min(11, Math.floor(lit * 12))]);
    });
    // astronaut standing on the top of the planet
    const top = PY - PR * 0.62; // y of surface at centre
    const ax = PX, feet = Math.floor(top) ;
    const p = t % 6;
    const wave = p < 0.4 ? smooth(p / 0.4) : p < 3.6 ? 1 : p < 4 ? 1 - smooth((p - 3.6) / 0.4) : 0;
    const hop = p > 4.4 && p < 5.2 ? Math.sin(((p - 4.4) / 0.8) * Math.PI) * 1.5 : 0;
    const by = feet - hop;
    // boots and legs
    for (const lx of [ax - 3, ax + 1]) { g.text(lx, by - 2, "██", KEYS[SUIT + 4]); g.text(lx - (lx < ax ? 1 : 0), by - 1, "▄██▄".slice(lx < ax ? 0 : 1, lx < ax ? 3 : 4), KEYS[SUIT + 1]); }
    // backpack
    for (let y = by - 9; y <= by - 4; y++) g.text(ax - 6, y, "▐█", KEYS[SUIT + 1]);
    // torso
    ell(g, ax, by - 5.5, 5, 3.4, (x, y, dx, dy) => g.set(x, y, "█", KEYS[SUIT + Math.min(7, Math.floor(clamp(0.8 - dx * 0.35 - dy * 0.2) * 8))]));
    g.text(ax - 2, by - 6, "▄▄", KEYS[ORANGE]); g.set(ax + 1, by - 6, "●", KEYS[VISOR + 3]);
    // resting arm
    limb(g, ax - 4, by - 7, ax - 6, by - 3.5, 1.1, "█", KEYS[SUIT + 3]);
    g.set(ax - 6, by - 3, "●", KEYS[SUIT + 4]);
    // waving arm
    const a1 = 0.4 + wave * 1.5, a2 = 0.3 + wave * (2.5 + Math.sin(t * 8) * 0.4);
    const sx = ax + 4, sy = by - 7;
    const ex = sx + Math.sin(a1) * 4, ey = sy + Math.cos(a1) * 2;
    const hx = ex + Math.sin(a2) * 5, hy = ey + Math.cos(a2) * 2.5;
    limb(g, sx, sy, ex, ey, 1.1, "█", KEYS[SUIT + 5]);
    limb(g, ex, ey, hx, hy, 1.1, "█", KEYS[SUIT + 6]);
    ell(g, hx, hy, 1.5, 1, (x, y) => g.set(x, y, "█", KEYS[SUIT + 7]));
    // helmet
    const hcx = ax, hcy = by - 12.5;
    ell(g, hcx, hcy, 6.5, 3.8, (x, y, dx, dy, d) => g.set(x, y, d > 0.75 ? "▓" : "█", KEYS[SUIT + Math.min(7, Math.floor(clamp(0.85 - dx * 0.3 - dy * 0.25) * 8))]));
    ell(g, hcx + 0.5, hcy + 0.3, 4.8, 2.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[VISOR + Math.min(3, Math.floor(clamp(0.4 - dy * 0.3 + dx * 0.2) * 4))]));
    // face behind visor
    ell(g, hcx + 0.5, hcy + 0.5, 3.4, 1.8, (x, y) => g.set(x, y, "█", KEYS[FACE]));
    const blink = Math.abs((t % 3.7) - 2.9) < 0.12;
    for (const ex2 of [hcx - 1, hcx + 2]) g.set(ex2, hcy + 0.3, blink ? "▄" : "█", KEYS[FACE + 1]);
    g.text(Math.round(hcx - 2), Math.round(hcy + 1.2), "▄", KEYS[FACE + 2]); g.text(Math.round(hcx + 3), Math.round(hcy + 1.2), "▄", KEYS[FACE + 2]);
    g.text(Math.round(hcx), Math.round(hcy + 1.2), wave > 0.5 ? "▀▀" : "▄▄", KEYS[FACE + 1]);
    g.text(Math.round(hcx + 2), Math.round(hcy - 2), "▄", KEYS[STAR + 2]); g.set(Math.round(hcx + 3), Math.round(hcy - 1), "▘", KEYS[STAR + 2]);
    // antenna
    g.vline(hcx - 4, Math.round(hcy - 5), Math.round(hcy - 3), "│", KEYS[SUIT + 2]);
    g.set(hcx - 4, Math.round(hcy - 6), "●", KEYS[ORANGE + (Math.floor(t * 2) % 2)]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rain-cloud-rainbow":()=>{
/* rain-cloud-rainbow: a gloomy little cloud rains on a meadow, then cheers up, turns white and pushes out a rainbow. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKYG = add(gradient(["#2a3442", "#3a4656", "#4c5a6c", "#606e80"], 6));
const SKYB = add(gradient(["#3a8ad8", "#5aa4e4", "#84c0f0", "#b4dcf8"], 6));
const HILL = add(gradient(["#1e4a22", "#2a6a2a", "#3e8a34", "#5aa840", "#80c458"], 6));
const CLOUDG = add(gradient(["#3e4450", "#585e6c", "#727a88", "#8c94a2"], 6));
const CLOUDW = add(gradient(["#b8c4d4", "#d4dce8", "#ecf0f8", "#ffffff"], 6));
const RAIN = add(["#7ab0e8", "#b4d8ff"]);
const BOW = add(["#ff4a4a", "#ff9a3a", "#ffe04a", "#5ad05a", "#4aa0ff", "#8a5aff"]);
const FACE = add(["#1a1e2a", "#ff8aa0", "#ffffff"]);
const SUN = add(["#ffd24a", "#fff0a0"]);
const FLOW = add(["#ff6aa4", "#ffd84a", "#ffffff"]);

const meta = {
  slug: "rain-cloud-rainbow",
  name: "Raincloud Cheers Up",
  category: "mascots",
  note: "A gloomy little cloud rains on a green meadow until it cheers up, turns fluffy white and pushes a rainbow out across the sky.",
  tags: ["cloud", "rainbow", "mascot", "weather", "cute", "empty-state"],
  cols: 64, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const LOOP = 12;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hill = (x) => 23 + Math.sin(x * 0.09) * 1.5 + Math.sin(x * 0.21 + 1) * 0.7;
  const sky = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) sky[x + y * cols] = clamp(y / 23 + (fbm(x * 0.07, y * 0.15, 3, 4) - 0.5) * 0.3);
  const r = rng(5);
  const drops = Array.from({ length: 26 }, () => [r() * 22 - 11, r(), 0.8 + r() * 0.4]);
  const flowers = [[6, 26], [12, 28], [50, 27], [57, 25], [44, 29], [20, 25]];
  return (t) => {
    const p = t % LOOP;
    // mood: 0 rainy grey, 1 sunny
    const mood = p < 4.5 ? 0 : p < 5.5 ? smooth(p - 4.5) : p < 10.8 ? 1 : 1 - smooth((p - 10.8) / 1.2);
    const bow = p < 5.6 ? 0 : p < 7.6 ? smooth((p - 5.6) / 2) : p < 10.4 ? 1 : 1 - smooth((p - 10.4) / 0.8);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      if (y >= hill(x)) {
        const n = noise2(x * 0.5, y * 1.1, 2);
        const v = clamp(0.25 + mood * 0.35 + (y - hill(x)) * -0.04 + (n - 0.5) * 0.4);
        g.ch[i] = n > 0.65 ? "▓" : "█"; g.co[i] = KEYS[HILL + Math.min(5, Math.floor(v * 6))];
      } else {
        const v = sky[i];
        const blue = mood > 0.5;
        g.ch[i] = v > 0.55 ? "▓" : "█";
        g.co[i] = KEYS[(blue ? SKYB : SKYG) + Math.min(5, Math.floor(v * 6))];
      }
    }
    for (const [fx, fy] of flowers) if (mood > 0.3) g.set(fx, fy, "●", KEYS[FLOW + (fx % 3)]);
    const cx = 24 + Math.sin(t * 0.5) * 2, cy = 8 + Math.sin(t * 1.1) * 0.4;
    // sun peeks out when happy
    if (mood > 0.2) {
      const sx = 54, sy = 4 + (1 - mood) * 3;
      ell(g, sx, sy, 4.5, 2.4, (x, y, dx) => g.set(x, y, "█", KEYS[SUN + (dx < 0 ? 1 : 0)]));
      for (let k = 0; k < 8; k++) { const a = k * 0.785 + t * 0.3; g.set(sx + Math.cos(a) * 7, sy + Math.sin(a) * 3.6, "▪", KEYS[SUN]); }
    }
    // rainbow arc behind the cloud, growing outward from the cloud
    if (bow > 0) {
      const ax = 44, ay = 26;
      for (let b = 0; b < 6; b++) {
        const rx = 19 - b * 1.1, ry = 15 - b;
        for (let a = Math.PI; a <= Math.PI * 2; a += 0.01) {
          const f = (a - Math.PI) / Math.PI;
          if (f > bow) continue;
          const x = ax + Math.cos(a) * rx, y = ay + Math.sin(a) * ry;
          if (y < hill(Math.round(x))) g.set(x, y, "█", KEYS[BOW + b]);
        }
      }
    }
    // rain
    if (mood < 0.6) for (const [dx, ph, sp] of drops) {
      const u = (t * sp * 1.2 + ph) % 1;
      const x = cx + dx, y = cy + 4 + u * (hill(Math.round(x)) - cy - 4);
      g.set(x, y, mood < 0.3 ? "│" : "╎", KEYS[RAIN + (u < 0.5 ? 1 : 0)]);
      if (u > 0.92) g.text(Math.round(x) - 1, Math.round(hill(Math.round(x))) - 1, "·.·", KEYS[RAIN + 1]);
    }
    // cloud body: puffs
    const C = mood > 0.5 ? CLOUDW : CLOUDG;
    const puffs = [[-9, 1.2, 6, 3.4], [9, 1.2, 6, 3.4], [-3.5, -1.6, 7, 4.2], [4.5, -1, 6.5, 3.8], [0, 1.6, 12, 3.4]];
    for (const [ox, oy, rx, ry] of puffs) ell(g, cx + ox, cy + oy, rx, ry, (x, y, dx, dy, d) => {
      const lit = clamp(0.55 - dy * 0.35 - dx * 0.15 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, d > 0.85 ? "▓" : "█", KEYS[C + Math.min(5, Math.floor(lit * 6))]);
    });
    // face
    const fy = Math.round(cy + 1);
    const blink = Math.abs((t % 3.7) - 2.5) < 0.12;
    for (const ex of [cx - 4.5, cx + 4.5]) {
      const X = Math.round(ex - 1);
      if (mood < 0.5) { g.text(X, fy - 1, ex < cx ? "▄▀▀" : "▀▀▄", KEYS[FACE]); if (!blink) g.text(X, fy, "▄█▄", KEYS[FACE]); }
      else if (blink) g.text(X, fy, "▀▀▀", KEYS[FACE]);
      else { g.text(X, fy - 1, "▄█▄", KEYS[FACE]); g.text(X, fy, "▀█▀", KEYS[FACE]); g.set(X, fy - 1, "▄", KEYS[FACE + 2]); }
    }
    if (mood < 0.5) { g.text(Math.round(cx - 1.5), fy + 2, "▄▀▀▄", KEYS[FACE]); g.set(Math.round(cx + 6), fy + 1 + (Math.floor(t * 2) % 2), "▼", KEYS[RAIN + 1]); }
    else { g.text(Math.round(cx - 7.5), fy + 1, "▄▄", KEYS[FACE + 1]); g.text(Math.round(cx + 6), fy + 1, "▄▄", KEYS[FACE + 1]); g.text(Math.round(cx - 2), fy + 2, "▀▄▄▄▀", KEYS[FACE]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"robot-wave-blink":()=>{
/* robot-wave-blink: a friendly tin robot waves hello, blinks its round screen eyes and flashes its antenna light. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#08141a", "#0e232a", "#16343c", "#20464c", "#2c5858"], 10));
const FLOOR = add(gradient(["#0e1416", "#1a2428", "#26343a", "#34464c"], 4));
const METAL = add(gradient(["#2e3a4a", "#4a5a6e", "#6e8298", "#96aabe", "#c2d2e0", "#eef6fc"], 12));
const DARK = add(["#141c26", "#222c38", "#34404e"]);
const EYE = add(["#2ab8e0", "#6ae8ff", "#d0faff", "#ffffff"]);
const RED = add(["#ff4a4a", "#ff9a9a", "#5a1a1a"]);
const ACC = add(["#ffb43a", "#7ee787", "#ffd47a"]);

const meta = {
  slug: "robot-wave-blink",
  name: "Waving Tin Robot",
  category: "mascots",
  note: "A friendly tin robot waves hello with one arm, blinks its round screen eyes and flashes the light on its antenna.",
  tags: ["robot", "mascot", "wave", "cute", "404", "empty-state"],
  cols: 64, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const limb = (cx0, cy0, cx1, cy1, r, fn) => {
  const n = Math.ceil(Math.hypot(cx1 - cx0, (cy1 - cy0) * 2) * 2) + 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = cx0 + (cx1 - cx0) * u, y = cy0 + (cy1 - cy0) * u;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++)
      if (Math.hypot(xx + 0.5 - x, (yy + 0.5 - y) * 2) <= r) fn(xx, yy, u);
  }
};
const rbox = (g, x0, y0, w, h, fn) => {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const u = ((x - x0) / (w - 1)) * 2 - 1, v = ((y - y0) / (h - 1)) * 2 - 1;
    if ((x === x0 || x === x0 + w - 1) && (y === y0 || y === y0 + h - 1)) continue;
    fn(x, y, u, v, x === x0 || x === x0 + w - 1 || y === y0 || y === y0 + h - 1);
  }
};
const metal = (u, v, edge) => [edge ? "▓" : "█", KEYS[METAL + Math.min(11, Math.max(0, Math.floor(clamp(0.62 - v * 0.3 - u * 0.22) * 12) - (edge ? 3 : 0)))]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 26) { bg.push([(x + y) % 3 ? "▓" : "▒", KEYS[FLOOR + (y === 26 ? 3 : 1 + ((x >> 3) + y) % 2)]]); continue; }
    const v = clamp(0.12 + Math.exp(-Math.hypot((x - 32) / 2, y - 12) / 12) * 0.75 + (fbm(x * 0.06, y * 0.12, 3, 4) - 0.5) * 0.2);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[BG + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const p = t % 6;
    const w = p < 0.5 ? smooth(p / 0.5) : p < 3.4 ? 1 : p < 3.9 ? 1 - smooth((p - 3.4) / 0.5) : 0;
    const bob = Math.round(Math.sin(t * 2.2) * 0.6);
    // shadow on the floor
    ell(g, 32, 27, 13, 1.2, (x, y) => g.set(x, y, "▓", KEYS[FLOOR]));
    // legs and feet
    for (const lx of [27, 35]) {
      for (let y = 23; y < 26; y++) g.text(lx, y, "▐█▌", KEYS[METAL + 4 + (y % 2)]);
      g.text(lx - 1, 26, "▄███▄", KEYS[METAL + 6]);
    }
    // body
    const by = 15 + bob;
    rbox(g, 23, by, 18, 10, (x, y, u, v, e) => { const [c, k] = metal(u, v, e); g.set(x, y, c, k); });
    rbox(g, 26, by + 2, 12, 5, (x, y) => g.set(x, y, "█", KEYS[DARK]));
    for (let i = 0; i < 4; i++) {
      const h = 1 + Math.floor((Math.sin(t * 3.1 + i * 1.7) * 0.5 + 0.5) * 3);
      for (let k = 0; k < h; k++) g.set(28 + i * 2, by + 5 - k, "▆", KEYS[ACC + 1]);
    }
    g.set(35, by + 3, "♥", KEYS[RED]);
    g.text(27, by + 8, "● ● ●", KEYS[ACC]);
    // neck
    g.text(29, by - 1, "▓▓▓▓▓▓", KEYS[DARK + 2]);
    // arms
    const sl = [22, by + 2], sr = [41, by + 2];
    const restHand = [17.5, by + 8];
    limb(sl[0], sl[1], restHand[0], restHand[1], 1.3, (x, y) => g.set(x, y, "█", KEYS[METAL + 5]));
    ell(g, restHand[0], restHand[1] + 0.4, 1.8, 1.1, (x, y, dx, dy) => g.set(x, y, "█", KEYS[METAL + (dy < 0 ? 8 : 6)]));
    const ph1 = 0.3 + w * 1.45, ph2 = 0.5 + w * (2.34 + Math.sin(t * 9) * 0.42);
    const ex = sr[0] + Math.sin(ph1) * 7, ey = sr[1] + Math.cos(ph1) * 3.5;
    const hx = ex + Math.sin(ph2) * 9, hy = ey + Math.cos(ph2) * 4.5;
    limb(sr[0], sr[1], ex, ey, 1.3, (x, y) => g.set(x, y, "█", KEYS[METAL + 7]));
    limb(ex, ey, hx, hy, 1.2, (x, y) => g.set(x, y, "█", KEYS[METAL + 8]));
    ell(g, hx, hy, 2.3, 1.5, (x, y, dx, dy) => g.set(x, y, "█", KEYS[METAL + (dy < 0 ? 10 : 8)]));
    if (w > 0.8) { const s = Math.sin(t * 9) > 0 ? 1 : -1; g.set(hx + 3 * s, hy - 1, s > 0 ? ")" : "(", KEYS[EYE + 2]); g.set(hx + 4 * s, hy - 1, s > 0 ? ")" : "(", KEYS[EYE + 1]); }
    // head
    const hy0 = 4 + bob;
    for (const sx of [18, 44]) { g.text(sx, hy0 + 4, "▐█", KEYS[METAL + 3]); g.text(sx, hy0 + 5, "▐█", KEYS[METAL + 2]); }
    rbox(g, 20, hy0, 24, 10, (x, y, u, v, e) => { const [c, k] = metal(u, v, e); g.set(x, y, c, k); });
    rbox(g, 22, hy0 + 1, 20, 7, (x, y, u, v, e) => g.set(x, y, "█", KEYS[DARK + (e ? 1 : 0)]));
    // antenna with blinking light
    g.vline(32, hy0 - 2, hy0 - 1, "│", KEYS[METAL + 6]);
    const on = Math.floor(t * 2) % 2 === 0;
    g.text(31, hy0 - 3, "▄█▄", KEYS[on ? RED : RED + 2]);
    if (on) { g.set(29, hy0 - 3, "-", KEYS[RED + 1]); g.set(35, hy0 - 3, "-", KEYS[RED + 1]); }
    // eyes
    const bp = t % 4.1;
    const one = (c) => { const d = Math.abs(bp - c); return d < 0.13 ? 1 - d / 0.13 : 0; };
    const blink = Math.max(one(2.2), Math.floor(t / 4.1) % 2 ? one(2.55) : 0);
    const look = w > 0.5 ? 0 : Math.sin(t * 0.9) * 0.8;
    for (const cx of [27, 37]) {
      const ry = 2.3 * (1 - blink), cy = hy0 + 4.2;
      if (ry < 0.7) { g.text(cx - 3, Math.round(cy), "▀▀▀▀▀▀", KEYS[EYE]); continue; }
      if (w > 0.85) { g.text(cx - 2, Math.round(cy) - 1, "▄▀▀▄", KEYS[EYE + 1]); g.text(cx - 3, Math.round(cy), "▀    ▀", KEYS[EYE + 1]); continue; }
      ell(g, cx, cy, 3.3, ry, (x, y, dx, dy, d) => g.set(x, y, "█", KEYS[EYE + (d > 0.6 ? 0 : 1)]));
      ell(g, cx + look * 1.2, cy + 0.3, 1.2, ry * 0.45, (x, y) => g.set(x, y, "█", KEYS[DARK]));
      g.set(cx + look * 1.2 - 1, cy - 1, "█", KEYS[EYE + 3]);
    }
    // mouth and cheeks
    const my = hy0 + 7;
    if (w > 0.5) g.text(29, my, "▀▄▄▄▄▀", KEYS[EYE + 1]); else g.text(29, my, "▀▀▀▀▀▀", KEYS[EYE]);
    g.text(23, my, "▄▄", KEYS[RED + 1]); g.text(39, my, "▄▄", KEYS[RED + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"scarf-penguin":()=>{
/* scarf-penguin: a round penguin in a striped red scarf stands in falling snow, flapping its flippers and hopping to keep warm. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#4a5a8e", "#5a6c9e", "#6e80b0", "#8494c0", "#9aaad0", "#b4c2de"], 10));
const HILL = add(gradient(["#7a90b4", "#98acca", "#b8c8e0", "#d8e4f2", "#f0f6fc"], 6));
const PINE = add(["#0e2a2a", "#163a36", "#e8f0f8"]);
const BODY = add(gradient(["#0a0e1a", "#141a2a", "#1e263a", "#2c364e", "#3e4a66"], 6));
const BELLY = add(gradient(["#b8c4d4", "#d4dce8", "#eef2f8", "#ffffff"], 4));
const BEAK = add(["#e0701a", "#ffa03a"]);
const SCARF = add(["#a01a28", "#d42a3a", "#ff5a5a", "#f4f0e8"]);
const EYE = add(["#ffffff", "#05060a"]);
const PINK = add(["#ff8aa0"]);
const SNOW = add(["#a8b8d0", "#ffffff"]);

const meta = {
  slug: "scarf-penguin",
  name: "Penguin in a Scarf",
  category: "mascots",
  note: "A round penguin in a striped red scarf stands in the falling snow, its scarf tail flapping in the wind as it hops and flaps to keep warm.",
  tags: ["penguin", "mascot", "winter", "snow", "cute", "seasonal"],
  cols: 56, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  const back = (x) => 15 + Math.sin(x * 0.1 + 1) * 2.2;
  const front = (x) => 25 + Math.sin(x * 0.13) * 0.8;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= front(x)) { bg.push(["█", KEYS[HILL + Math.min(5, 3 + Math.floor((y - front(x)) * 0.6))]]); continue; }
    if (y >= back(x)) { const v = clamp(0.35 + (y - back(x)) * 0.04 + (fbm(x * 0.1, y * 0.3, 2, 6) - 0.5) * 0.3); bg.push([v > 0.5 ? "█" : "▓", KEYS[HILL + Math.min(5, Math.floor(v * 4))]]); continue; }
    const v = clamp(y / 17 + (fbm(x * 0.06, y * 0.15, 3, 2) - 0.5) * 0.25);
    bg.push(["█", KEYS[SKY + Math.min(9, Math.floor(v * 10))]]);
  }
  // pine trees on the back hill
  for (const px of [6, 12, 45, 51]) {
    const base = Math.floor(back(px)) + 1;
    for (let k = 0; k < 7; k++) { const w = Math.floor(k / 2) + 1; for (let d = -w; d <= w; d++) { const x = px + d, y = base - 7 + k; if (x >= 0 && x < cols) bg[x + y * cols] = ["█", KEYS[k % 2 && Math.abs(d) === w ? PINE + 2 : PINE + (d < 0 ? 1 : 0)]]; } }
  }
  const r = rng(9);
  const flakes = Array.from({ length: 40 }, () => [r() * cols, r() * rows, 0.6 + r() * 0.8, r() * 6.28]);
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const p = t % 6;
    const hop = p > 4 && p < 4.5 ? Math.sin(((p - 4) / 0.5) * Math.PI) * 2 : p > 4.6 && p < 5.1 ? Math.sin(((p - 4.6) / 0.5) * Math.PI) * 2 : 0;
    const flap = p > 3.6 && p < 5.3 ? Math.sin(t * 16) : Math.sin(t * 1.5) * 0.15;
    const cx = 27, base = 25 - hop;
    // shadow
    ell(g, cx, 25.4, 8 - hop, 0.8, (x, y) => g.set(x, y, "▀", KEYS[HILL + 1]));
    // feet
    g.text(cx - 5, Math.round(base), "▄██▄", KEYS[BEAK]); g.text(cx + 1, Math.round(base), "▄██▄", KEYS[BEAK]);
    // flippers
    for (const s of [-1, 1]) {
      const a = 0.35 + flap * 0.5;
      for (let k = 0; k < 7; k++) {
        const x = cx + s * (8.5 + Math.sin(a) * k * 0.9), y = base - 11 + k * Math.cos(a) * 0.9;
        g.text(Math.round(x) - (s < 0 ? 1 : 0), Math.round(y), "██", KEYS[BODY + 3 - Math.floor(k / 3)]);
      }
    }
    // body
    ell(g, cx, base - 8, 9.5, 8, (x, y, dx, dy, d) => {
      const belly = Math.hypot(dx / 0.7, (dy - 0.25) / 0.78) < 1;
      const lit = clamp(0.55 - dx * 0.3 - dy * 0.2 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, "█", belly ? KEYS[BELLY + Math.min(3, Math.floor(lit * 4.5))] : KEYS[BODY + Math.min(5, Math.floor(lit * 6))]);
    });
    // head
    const hy = base - 17;
    ell(g, cx, hy, 8, 4.8, (x, y, dx, dy, d) => {
      const face = Math.hypot((Math.abs(dx) - 0.32) / 0.3, (dy - 0.2) / 0.6) < 1;
      const lit = clamp(0.6 - dx * 0.3 - dy * 0.3 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, "█", face ? KEYS[BELLY + 2 + (dx < 0 ? 1 : 0)] : KEYS[BODY + Math.min(5, Math.floor(lit * 6))]);
    });
    // eyes
    const blink = Math.abs((t % 3.4) - 1.9) < 0.12;
    for (const ex of [cx - 3, cx + 3]) {
      const X = Math.round(ex - 1), Y = Math.round(hy - 1);
      if (blink) { g.text(X, Y + 1, "▀▀", KEYS[EYE + 1]); continue; }
      g.text(X, Y, "▄▄", KEYS[EYE + 1]); g.text(X, Y + 1, "██", KEYS[EYE + 1]); g.set(X, Y, "▄", KEYS[EYE]);
    }
    g.text(cx - 6, Math.round(hy + 1.5), "▄", KEYS[PINK]); g.text(cx + 5, Math.round(hy + 1.5), "▄", KEYS[PINK]);
    g.text(cx - 1, Math.round(hy + 1), "▄▄", KEYS[BEAK + 1]); g.text(cx - 1, Math.round(hy + 2), "▀▀", KEYS[BEAK]);
    // scarf around the neck
    const sy = Math.round(hy + 4);
    for (let x = cx - 8; x <= cx + 8; x++) { g.set(x, sy, "█", KEYS[SCARF + (Math.floor((x - cx + 8) / 2) % 2 ? 3 : 1)]); g.set(x, sy + 1, "▀", KEYS[SCARF]); }
    // scarf tail flapping in the wind to the right
    for (let k = 0; k < 10; k++) {
      const u = k / 9;
      const x = cx + 5 + k * 1.3, y = sy + 1 + u * 2 + Math.sin(t * 9 - k * 0.8) * u * 1.3;
      g.text(Math.round(x), Math.round(y), "██", KEYS[SCARF + (Math.floor(k / 2) % 2 ? 3 : 2)]);
    }
    for (let k = 0; k < 3; k++) g.set(cx + 18 + k * 0.6, sy + 3 + Math.sin(t * 9 - 9) * 1.3 + k * 0.5 - 1, "▖", KEYS[SCARF + 3]);
    // snow blowing right
    for (const [fx, fy, sp, ph] of flakes) {
      const y = (fy + t * sp * 3) % rows, x = ((fx + t * sp * 2 + Math.sin(t + ph) * 1.5) % cols + cols) % cols;
      g.set(x, y, sp > 1.0 ? "█" : "▓", KEYS[SNOW + (sp > 0.9 ? 1 : 0)]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sleepy-moon":()=>{
/* sleepy-moon: a crescent moon in a striped nightcap rocks gently in the night sky, snoring little z's past drifting clouds. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#04061a", "#080e2c", "#0e1840", "#162456", "#20326a"], 10));
const STAR = add(["#6a7ab0", "#c8d4ff", "#ffffff"]);
const CLOUD = add(gradient(["#1e2a52", "#2e3c68", "#42527e"], 3));
const MOON = add(gradient(["#a88a2a", "#c8a63a", "#e4c45a", "#f4dc80", "#fff0b0", "#fffadc"], 10));
const CAP = add(["#b8263a", "#e04a5a", "#f4f0f4", "#c8c4d8"]);
const FACE = add(["#5a4010", "#ff9a8a"]);
const ZZ = add(["#8aa0e0", "#c8d8ff", "#ffffff"]);

const meta = {
  slug: "sleepy-moon",
  name: "Drowsy Crescent Moon",
  category: "mascots",
  note: "A crescent moon in a striped nightcap rocks gently in the night sky, snoring little z's as soft clouds drift past below.",
  tags: ["moon", "mascot", "sleep", "night", "404", "loader"],
  cols: 60, rows: 28, fps: 20,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const BIGZ = ["▀▀█", "▄▀ ", "█▄▄"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.2 + (y / rows) * 0.45 + Math.exp(-Math.hypot((x - 24) / 2, y - 13) / 10) * 0.35 + (fbm(x * 0.06, y * 0.14, 3, 3) - 0.5) * 0.2);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[SKY + Math.min(9, Math.floor(v * 10))]]);
  }
  const r = rng(31);
  for (let i = 0; i < 30; i++) { const x = Math.floor(r() * cols), y = Math.floor(r() * rows), b = Math.floor(r() * 3); bg[x + y * cols] = [b === 2 ? "+" : "·", KEYS[STAR + b]]; }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // clouds drifting low
    for (const [ox, cy, w, sp] of [[0, 23, 12, 1.4], [38, 25, 14, 1.0], [70, 21, 9, 1.8]]) {
      const cx = ((ox + t * sp) % (cols + 30)) - 15;
      ell(g, cx, cy, w, 2, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CLOUD + (dy < -0.2 ? 2 : 1)]));
      ell(g, cx + w * 0.25, cy - 1.4, w * 0.5, 1.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CLOUD + (dy < 0 ? 2 : 1)]));
    }
    const rock = Math.sin(t * 0.9);
    const cx = 24 + rock * 0.8, cy = 15.5 + Math.sin(t * 1.8) * 0.3;
    const ox = cx + 8 + rock * 0.6, oy = cy - 2.5;
    // crescent: outer ellipse minus an offset inner ellipse
    ell(g, cx, cy, 19, 9, (x, y, dx, dy, d) => {
      const ix = (x + 0.5 - ox) / 16, iy = (y + 0.5 - oy) / 8.5;
      if (ix * ix + iy * iy <= 1) return;
      const crater = fbm(x * 0.25, y * 0.5, 2, 7) > 0.62;
      const lit = clamp(0.55 - dx * 0.35 - dy * 0.25 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, crater ? "▓" : "█", KEYS[MOON + Math.min(9, Math.max(0, Math.floor(lit * 10) - (crater ? 2 : 0)))]);
    });
    // face on the thick part of the crescent
    const fx = Math.round(cx - 15), fy = Math.round(cy - 1);
    g.text(fx, fy, "▀▄▄▀", KEYS[FACE]);
    g.text(fx - 2, fy + 2, "▄▄", KEYS[FACE + 1]);
    const snore = (Math.sin(t * 1.8) + 1) / 2;
    if (snore > 0.6) { g.text(fx + 1, fy + 3, "▄▄", KEYS[FACE]); g.text(fx + 1, fy + 4, "▀▀", KEYS[FACE]); }
    else g.text(fx + 1, fy + 3, "▀▀", KEYS[FACE]);
    // nightcap on the top horn: a striped cone leaning right with a pom-pom
    const baseY = Math.round(cy - 8.5), baseX = cx - 10;
    for (let k = 0; k < 7; k++) {
      const w = 7 - k;
      const sway = Math.sin(t * 1.2 - k * 0.3) * (k / 7) * 1.5;
      const x0 = baseX - w + k * 2.2 + sway, y = baseY - k;
      for (let i = 0; i <= w * 2; i++) g.set(x0 + i, y, "█", KEYS[CAP + (k % 2 ? 2 : 0)]);
    }
    for (let x = baseX - 8; x <= baseX + 8; x++) g.set(x, baseY + 1, "█", KEYS[CAP + 2 + (x % 2)]);
    const tipX = baseX + 7 * 2.2 + Math.sin(t * 1.2 - 2.1) * 1.5 + 2, tipY = baseY - 6 + 1;
    for (let k = 0; k < 4; k++) g.set(tipX - 1 + k, tipY + k * 0.5, "█", KEYS[CAP + (k % 2)]);
    ell(g, tipX + 4, tipY + 2.5, 2, 1.2, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CAP + 2 + (dy > 0 ? 1 : 0)]));
    // snoring z's float up and to the right
    for (let i = 0; i < 3; i++) {
      const a = ((t / 4 + i / 3) % 1);
      const zx = Math.round(cx + 6 + a * 18 + Math.sin(a * 6 + i) * 1.2), zy = Math.round(cy + 2 - a * 12);
      const key = KEYS[ZZ + (a < 0.3 ? 2 : a < 0.7 ? 1 : 0)];
      if (a > 0.5) g.block(zx, zy - 1, BIGZ.join("\n"), key);
      else g.set(zx, zy, a > 0.2 ? "Z" : "z", key);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sprouting-plant-smile":()=>{
/* sprouting-plant-smile: a little pot plant on a sunny sill gets a drop of water, unfurls a brand new leaf and beams. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#3a2a1e", "#58402a", "#7a5a3a", "#a07a4e", "#c4a066", "#e4c890"], 10));
const WIN = add(gradient(["#7ac0ec", "#a8d8f6", "#d4ecfc"], 3));
const FRAME = add(["#e8e0d0", "#b8ae9c"]);
const SILL = add(gradient(["#6a4a2a", "#8a6238", "#a87a48", "#c8985e"], 4));
const POT = add(gradient(["#3a5a8a", "#4a72a8", "#5e8ac4", "#7aa4da", "#9cc0ec"], 6));
const SOIL = add(["#2a1a0e", "#3e2816"]);
const LEAF = add(gradient(["#1a5a1e", "#2a7a26", "#3e9a30", "#5cb83e", "#8ad45a", "#bcec88"], 10));
const STEM = add(["#2a6a22", "#3e8a2e"]);
const FACE = add(["#0a1830", "#ffffff", "#ff8aa0"]);
const DROP = add(["#4aa0e8", "#a8dcff"]);
const SPARK = add(["#ffe066", "#fff4b0"]);

const meta = {
  slug: "sprouting-plant-smile",
  name: "Sprouting Pot Plant",
  category: "mascots",
  note: "A little pot plant on a sunny window sill catches a drop of water, slowly unfurls a brand new leaf and gives a big happy smile.",
  tags: ["plant", "mascot", "growth", "cute", "empty-state", "success"],
  cols: 56, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
// a leaf: teardrop along a direction, size s (0..1)
function leaf(g, bx, by, ang, len, s, sway) {
  if (s <= 0.02) return;
  const L = len * s, W = 2.6 * s;
  const a = ang + sway;
  const ca = Math.cos(a), sa = Math.sin(a);
  for (let y = Math.floor(by - L); y <= by + L; y++) for (let x = Math.floor(bx - L * 2); x <= bx + L * 2; x++) {
    const px = x + 0.5 - bx, py = (y + 0.5 - by) * 2;
    const u = px * ca + py * sa, v = -px * sa + py * ca;
    if (u < 0 || u > L * 2) continue;
    const half = Math.sin((u / (L * 2)) * Math.PI) * W * 2 * (1 - (u / (L * 2)) * 0.3);
    if (Math.abs(v) > half) continue;
    const vein = Math.abs(v) < 0.6;
    const lit = clamp(0.55 + (v / (half + 0.01)) * -0.3 * Math.sign(sa || 1) + (u / (L * 2)) * 0.25);
    g.set(x, y, vein ? "▓" : "█", KEYS[LEAF + Math.min(9, Math.floor(lit * 10) - (vein ? 2 : 0))]);
  }
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 25) { bg.push([y === 25 ? "▄" : "█", KEYS[SILL + (y === 25 ? 3 : y === 26 ? 2 : 1)]]); continue; }
    if (x >= 8 && x <= 47 && y >= 1 && y <= 24) {
      const fr = x === 8 || x === 47 || y === 1 || x === 27 || x === 28 || y === 12;
      if (fr) { bg.push(["█", KEYS[FRAME + (x === 28 || y === 12 ? 1 : 0)]]); continue; }
      const v = clamp(y / 24 + (fbm(x * 0.1, y * 0.2, 2, 3) - 0.5) * 0.4);
      bg.push([v > 0.5 ? "▓" : "█", KEYS[WIN + Math.min(2, Math.floor(v * 3))]]);
      continue;
    }
    const v = clamp(0.3 + (fbm(x * 0.08, y * 0.15, 3, 2) - 0.5) * 0.4 + (1 - y / 25) * 0.3);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[WALL + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const p = t % 10;
    // timeline: drop falls 0-1.2, sip, leaf grows 1.4-4.4, smile + sparkle 4.4-8, leaf folds away 8.6-10 while plant dozes
    const grow = p < 1.4 ? 0 : p < 4.4 ? smooth((p - 1.4) / 3) : p < 8.6 ? 1 : 1 - smooth((p - 8.6) / 1.4);
    const happy = p > 4.2 && p < 8.6;
    const sleepy = p > 8.6 || p < 0.6;
    const cx = 28, sway = Math.sin(t * 1.4) * 0.08;
    // stem
    const stemTop = 11 - grow * 3;
    for (let y = Math.floor(stemTop); y <= 17; y++) {
      const x = cx + Math.sin((17 - y) * 0.3 + t * 1.4) * 0.4 * ((17 - y) / 8);
      g.text(Math.round(x), y, "█", KEYS[STEM + (y % 2)]);
    }
    // old leaves
    leaf(g, cx, 14.5, Math.PI + 0.35, 5.5, 1, sway);
    leaf(g, cx + 1, 13, -0.35, 5.5, 1, -sway);
    // new leaf on top
    leaf(g, cx + 0.5, stemTop + 0.5, -Math.PI / 2 - 0.25, 4.5, grow, sway * 2);
    if (grow > 0.05 && grow < 1) g.set(cx, stemTop, "▲", KEYS[LEAF + 8]);
    // pot
    for (let y = 16; y <= 25; y++) {
      const rim = y <= 17;
      const hw = rim ? 10 : 8.8 - (y - 18) * 0.35;
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
        const dx = (x + 0.5 - cx) / hw;
        const lit = clamp(0.75 - dx * 0.45 - dx * dx * 0.2 + (rim ? 0.1 : 0));
        g.set(x, y, "█", KEYS[POT + Math.min(5, Math.floor(lit * 6))]);
      }
    }
    for (let x = cx - 8; x <= cx + 8; x++) g.set(x, 16, "▄", KEYS[SOIL + (x % 3 === 0 ? 1 : 0)]);
    g.text(Math.round(cx - 0.5), 16, "█", KEYS[STEM]);
    // face on pot
    const blink = !sleepy && Math.abs((t % 3.3) - 2.1) < 0.12;
    for (const ex of [cx - 4, cx + 4]) {
      const X = Math.round(ex - 1);
      if (sleepy || blink) g.text(X, 20, "▄▄▄", KEYS[FACE]);
      else if (happy) g.text(X, 19, "▄▀▄", KEYS[FACE]);
      else { g.text(X, 19, "▄█▄", KEYS[FACE]); g.text(X, 20, "▀█▀", KEYS[FACE]); g.set(X, 19, "▄", KEYS[FACE + 1]); }
    }
    g.text(cx - 7, 21, "▄▄", KEYS[FACE + 2]); g.text(cx + 6, 21, "▄▄", KEYS[FACE + 2]);
    if (happy) { g.text(cx - 2, 21, "▀▄▄▀", KEYS[FACE]); g.text(cx - 1, 22, "▀▀", KEYS[FACE + 2]); }
    else if (p > 0.9 && p < 1.5) g.text(cx - 1, 21, "▄▄", KEYS[FACE]);
    else g.text(cx - 1, 21, "▀▀", KEYS[FACE]);
    // water drop
    if (p < 1.2) {
      const dy = 1 + p * p * 10;
      g.set(cx + 1, Math.min(dy, stemTop - 1), "●", KEYS[DROP]); g.set(cx + 1, Math.min(dy, stemTop - 1) - 1, "▲", KEYS[DROP + 1]);
    } else if (p < 1.6) { g.set(cx - 1, stemTop - 1, "·", KEYS[DROP + 1]); g.set(cx + 3, stemTop - 1, "·", KEYS[DROP + 1]); }
    // sparkles around the new leaf
    if (happy) for (let i = 0; i < 4; i++) {
      const a = t * 1.2 + i * 1.57, r = 9 + Math.sin(t * 2 + i) * 1.5;
      g.set(cx + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.45, i % 2 ? "+" : "·", KEYS[SPARK + (i % 2)]);
    }
    if (sleepy) { const zy = 13 - ((p + 1.4) % 10) * 2; g.text(cx + 10, Math.round(clamp(zy, 4, 14)), "z", KEYS[FACE + 1]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"stomping-dino":()=>{
/* stomping-dino: a chubby little green dinosaur stomps in place kicking up dust, flails its tiny arms and lets out a big roar. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#4a1a3a", "#7a2a42", "#b2443e", "#e0703a", "#f4a050", "#fcd27a"], 10));
const VOLC = add(["#2a1418", "#3e1e22", "#ff6a1a", "#ffb03a"]);
const SMOKE = add(["#5a3a44", "#7a5a62", "#9a7c84"]);
const GROUND = add(gradient(["#3a2414", "#5a3a1e", "#7a522a", "#9a6c3a"], 4));
const FERN = add(["#1a3a1a", "#2a5224"]);
const SKIN = add(gradient(["#0e4a24", "#16642e", "#228038", "#349a44", "#52b456", "#7ed070"], 12));
const BELLY = add(["#c8d87a", "#e4ec9a"]);
const PLATE = add(["#d8641a", "#ff9a3a"]);
const EYE = add(["#ffffff", "#0a0a0a"]);
const MOUTH = add(["#3a0a10", "#ff8a9a", "#ffffff"]);
const DUST = add(["#a88a6a", "#d4b894"]);

const meta = {
  slug: "stomping-dino",
  name: "Stomping Little Dino",
  category: "mascots",
  note: "A chubby little green dinosaur stomps in place under a smoking volcano, kicking up dust, flailing its tiny arms and letting out a big roar.",
  tags: ["dinosaur", "mascot", "roar", "cute", "404", "game"],
  cols: 64, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const STEP = 0.7;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 24) { const n = noise2(x * 0.4, y * 1.3, 2); bg.push([n > 0.62 ? "▓" : "█", KEYS[GROUND + Math.min(3, Math.floor(clamp(1 - (y - 24) / 4 + (n - 0.5) * 0.3) * 4))]]); continue; }
    const vh = 24 - Math.max(0, 11 - Math.abs(x - 52) * 0.8);
    if (y >= vh && y > 13) { bg.push(["█", KEYS[VOLC + (x < 52 ? 1 : 0)]]); continue; }
    const v = clamp(y / 24 + (fbm(x * 0.05, y * 0.2, 3, 2) - 0.5) * 0.15);
    bg.push(["█", KEYS[SKY + Math.min(9, Math.floor(v * 10))]]);
  }
  for (let x = 49; x <= 55; x++) bg[x + 13 * cols] = ["▄", KEYS[VOLC + 2]];
  for (const fx of [4, 9, 58]) for (let k = 0; k < 4; k++) { bg[fx - k + (23 - k) * cols] = ["▀", KEYS[FERN + 1]]; bg[fx + k + (23 - k) * cols] = ["▀", KEYS[FERN]]; bg[fx + (23 - k) * cols] = ["█", KEYS[FERN]]; }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // volcano smoke
    for (let i = 0; i < 6; i++) {
      const a = ((t * 0.18 + i / 6) % 1);
      ell(g, 52 + a * 4 + Math.sin(a * 5 + i) * 1.5, 12 - a * 12, 1.5 + a * 3, 0.8 + a * 1.4, (x, y) => g.set(x, y, a > 0.6 ? "▓" : "█", KEYS[SMOKE + Math.min(2, Math.floor(a * 3))]));
    }
    const p = t % 8;
    const roar = p > 5.2 && p < 7 ? (p < 5.5 ? smooth((p - 5.2) / 0.3) : p > 6.7 ? 1 - smooth((p - 6.7) / 0.3) : 1) : 0;
    const stomping = roar === 0;
    const sp = (t / STEP) % 2, leg = Math.floor(sp), u = sp % 1;
    const lift = stomping ? Math.sin(Math.min(1, u / 0.7) * Math.PI) * 2.2 : 0;
    const slam = stomping && u > 0.7 && u < 0.95;
    const bob = stomping ? Math.abs(Math.sin(sp * Math.PI)) * 0.8 : -roar * 0.5;
    const cx = 26, by = 15 - bob;
    // dust from the slammed foot
    const footX = [cx - 4, cx + 5];
    if (stomping && u > 0.68) {
      const k = (u - 0.68) / 0.32, fx = footX[leg];
      for (const s of [-1, 1]) { g.text(Math.round(fx + s * (3 + k * 5)) - 1, Math.round(23 - k * 1.5), k < 0.5 ? "▄█▄" : "▄▄", KEYS[DUST + (k < 0.5 ? 1 : 0)]); }
    }
    // tail
    for (let i = 0; i <= 20; i++) {
      const v = i / 20;
      const x = cx - 9 - v * 17, y = by + 1 + v * 5 - Math.sin(v * Math.PI) * 1.5 + Math.sin(t * 3 - v * 3) * v * 0.8;
      const th = 3.2 * (1 - v * 0.85);
      for (let w = -th; w <= th; w += 0.5) g.set(x, y + w * 0.5, "█", KEYS[SKIN + Math.min(11, Math.floor(clamp(0.5 - w * 0.12) * 12))]);
      if (i % 4 === 2 && i < 18) g.set(x, y - th * 0.5 - 0.6, "▲", KEYS[PLATE + (i % 8 === 2 ? 1 : 0)]);
    }
    // legs (back leg darker)
    for (const k of [0, 1]) {
      const lx = footX[k], up = leg === k ? lift : 0;
      for (let y = Math.round(by + 4); y <= Math.round(22 - up); y++) g.text(lx - 2, y, "█████", KEYS[SKIN + (k ? 5 : 3)]);
      g.text(lx - 3, Math.round(23 - up), "▀▀▀▀▀▀", KEYS[SKIN + (k ? 6 : 4)]);
      g.text(lx + 1, Math.round(23 - up), "▼▼", KEYS[BELLY + 1]);
    }
    // body
    ell(g, cx, by, 12, 6.5, (x, y, dx, dy, d) => {
      const belly = dy > 0.15 && dx > -0.4;
      const lit = clamp(0.55 - dy * 0.35 - dx * 0.1 + Math.sqrt(1 - d) * 0.3);
      const scale = noise2(x * 0.8, y * 1.4, 4) > 0.75 && !belly;
      g.set(x, y, scale ? "▓" : "█", belly ? KEYS[BELLY + (dy < 0.5 ? 1 : 0)] : KEYS[SKIN + Math.min(11, Math.floor(lit * 12) - (scale ? 2 : 0))]);
    });
    for (let i = -3; i <= 2; i++) g.set(cx + i * 3.5, by - 6.3 - Math.cos(i * 0.4) * 0.6, "▲", KEYS[PLATE + (i % 2 ? 0 : 1)]);
    // neck and head
    const hx = cx + 14, hy = by - 6 - roar * 1;
    ell(g, cx + 9, by - 3, 5, 4.5, (x, y, dx, dy) => g.set(x, y, "█", KEYS[SKIN + 6 - (dy > 0 ? 2 : 0)]));
    ell(g, hx, hy, 8, 4.4, (x, y, dx, dy, d) => {
      const lit = clamp(0.6 - dy * 0.35 - dx * 0.05 + Math.sqrt(1 - d) * 0.3);
      g.set(x, y, "█", KEYS[SKIN + Math.min(11, Math.floor(lit * 12))]);
    });
    g.set(hx - 4, hy - 4.6, "▲", KEYS[PLATE + 1]); g.set(hx - 1, hy - 4.8, "▲", KEYS[PLATE]);
    // jaw: opens wide on the roar
    const jaw = Math.round(roar * 3);
    if (jaw > 0) {
      for (let y = 1; y <= jaw; y++) g.text(Math.round(hx + 1), Math.round(hy + 1 + y), "███████", KEYS[MOUTH]);
      g.text(Math.round(hx + 3), Math.round(hy + 2 + jaw - 1), "▄▄▄", KEYS[MOUTH + 1]);
      g.text(Math.round(hx + 2), Math.round(hy + 2), "▼ ▼ ▼", KEYS[MOUTH + 2]);
      ell(g, hx + 3, hy + 3 + jaw, 5, 1.6, (x, y, dx, dy) => { if (dy > -0.2) g.set(x, y, "█", KEYS[SKIN + 5]); });
      g.text(Math.round(hx + 2), Math.round(hy + 2 + jaw), "▲ ▲ ▲", KEYS[MOUTH + 2]);
    } else {
      g.text(Math.round(hx + 1), Math.round(hy + 2), "▀▀▀▀▄▄", KEYS[SKIN]);
    }
    g.set(Math.round(hx + 6), Math.round(hy - 1), "▪", KEYS[SKIN]);
    // eye
    const blink = Math.abs((t % 3.9) - 2.6) < 0.12;
    const ex = Math.round(hx - 1), ey = Math.round(hy - 2);
    if (roar > 0.5) g.text(ex - 1, ey + 1, "▀▄▄", KEYS[EYE + 1]);
    else if (blink) g.text(ex - 1, ey + 1, "▀▀▀", KEYS[EYE + 1]);
    else { g.text(ex - 1, ey, "▄█▄", KEYS[EYE]); g.text(ex - 1, ey + 1, "▀█▀", KEYS[EYE]); g.set(ex, ey + 1, "█", KEYS[EYE + 1]); g.set(ex + 1, ey, "▄", KEYS[EYE + 1]); }
    g.text(ex - 3, ey + 2, "▄▄", KEYS[MOUTH + 1]);
    // tiny arms flailing
    const fl = Math.sin(t * (roar ? 22 : 9));
    for (const [ax, k] of [[cx + 8, 0], [cx + 10, 1]]) {
      const ay = by + 1 + Math.round(fl * (k ? 1 : -1));
      g.text(ax, ay, "▄█", KEYS[SKIN + 8 - k * 2]); g.set(ax + 2, ay + (k ? 0 : 1), "▀", KEYS[BELLY]);
    }
    // roar shake lines
    if (roar > 0.5) {
      const s = Math.floor(t * 12) % 2;
      for (const [dx, dy, ch] of [[10, -3, "/"], [11, 0, "-"], [10, 3, "\\"], [13, -4, "/"], [14, 0, "-"], [13, 4, "\\"]]) if ((dx > 12) === !!s || dx < 12) g.set(Math.round(hx + dx), Math.round(hy + 2 + dy), ch, KEYS[MOUTH + 2]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"toaster-pop":()=>{
/* toaster-pop: a chrome toaster concentrates, glows, then pops two golden slices high into the air and catches them. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const TILE = add(gradient(["#1a3a3a", "#22504e", "#2e6662", "#3e7e78", "#52968e"], 6));
const GROUT = add(["#122826"]);
const COUNTER = add(gradient(["#3a2a20", "#5a4030", "#7a5a40", "#9a7656"], 4));
const CHROME = add(gradient(["#4a5260", "#6a7484", "#8e98a8", "#b4bece", "#d8e0ec", "#f6faff"], 12));
const SLOT = add(["#14100c", "#ff5a1a", "#ffa03a"]);
const TOAST = add(gradient(["#7a4214", "#a8621e", "#cc8a34", "#e8b25a", "#f4d08a"], 6));
const CRUST = add(["#5a2e0e", "#7a3e14"]);
const FACE = add(["#10141c", "#ffffff", "#ff8aa0"]);
const LEVER = add(["#1a1a1e", "#3a3a42"]);
const HEAT = add(["#ff8a3a", "#ffd07a"]);

const meta = {
  slug: "toaster-pop",
  name: "Toaster Pops Toast",
  category: "mascots",
  note: "A chrome toaster squints and glows as it concentrates, then pops two golden slices high into the air and catches them with a grin.",
  tags: ["toaster", "mascot", "kitchen", "breakfast", "loader", "success"],
  cols: 60, rows: 30, fps: 30,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const LOOP = 6;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 25) { bg.push([y === 25 ? "▄" : "█", KEYS[COUNTER + (y === 25 ? 3 : y === 26 ? 2 : 1)]]); continue; }
    const gr = y % 4 === 3 || x % 8 === 0;
    const v = clamp(0.3 + Math.exp(-Math.hypot((x - 30) / 2, y - 12) / 12) * 0.6 + (fbm(x * 0.1, y * 0.2, 2, 2) - 0.5) * 0.2);
    bg.push(gr ? ["▒", KEYS[GROUT]] : ["█", KEYS[TILE + Math.min(5, Math.floor(v * 6))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const p = t % LOOP;
    // 0-2.6 toasting (lever down, glow), 2.6 pop, toast flies 2.6-4.2, lands in slots, 4.2-6 proud
    const toasting = p < 2.6;
    let toastY = -2; // rows above the slot
    if (p >= 2.6 && p < 4.2) { const k = (p - 2.6) / 1.6; toastY = 4 * k * (1 - k) * 11; }
    else if (p >= 4.2) toastY = 2 + Math.max(0, 1 - (p - 4.2) * 4) * 1;
    const jig = toasting && p > 1.2 ? (Math.floor(t * 20) % 2) * 0.5 : 0;
    const squash = p >= 2.6 && p < 2.8 ? 1 - (p - 2.6) / 0.2 : 0;
    const cx = 30 + jig, top = 12 + squash;
    // shadow
    ell(g, 30, 25.5, 16, 0.9, (x, y) => g.set(x, y, "▀", KEYS[COUNTER]));
    // toast slices behind the top
    const spin = p >= 2.6 && p < 4.2 ? (p - 2.6) / 1.6 : 0;
    for (const [sx, dir] of [[cx - 5, -1], [cx + 5, 1]]) {
      const ty = top + 3 - toastY - 6;
      const tilt = Math.round(Math.sin(spin * Math.PI) * dir * 2);
      for (let y = 0; y < 7; y++) {
        const row = Math.round(ty + y);
        if (row >= top + 1) continue;
        const off = Math.round(tilt * (3 - y) / 3);
        const hw = y === 0 ? 3 : 4;
        for (let x = -hw; x <= hw; x++) {
          const edge = Math.abs(x) === hw || y === 0;
          const shade = clamp(0.8 - x * 0.06 - y * 0.06 - (p < 2.6 ? 0.25 : 0));
          g.set(sx + x + off, row, y === 0 && Math.abs(x) === hw ? "▄" : "█", edge ? KEYS[CRUST + (x < 0 ? 1 : 0)] : KEYS[TOAST + Math.min(5, Math.floor(shade * 6))]);
        }
      }
    }
    // body
    for (let y = Math.floor(top); y <= 25; y++) for (let x = Math.floor(cx - 14); x <= cx + 14; x++) {
      const u = (x + 0.5 - cx) / 14, v = (y - top) / (25 - top);
      const corner = (Math.abs(u) > 0.9 && (v < 0.12 || v > 0.92));
      if (corner || Math.abs(u) > 1) continue;
      const lit = clamp(0.8 - u * 0.35 - u * u * 0.4 - v * 0.25 + (Math.abs(u - 0.55) < 0.06 ? 0.3 : 0));
      g.set(x, y, Math.abs(u) > 0.95 ? "▓" : "█", KEYS[CHROME + Math.min(11, Math.floor(lit * 12))]);
    }
    // slots
    for (const sx of [cx - 5, cx + 5]) {
      g.text(Math.round(sx - 4), Math.round(top), "▄▄▄▄▄▄▄▄▄", KEYS[toasting ? SLOT + 1 + (Math.floor(t * 6) % 2) : SLOT]);
    }
    if (toasting && p > 0.6) for (let i = 0; i < 4; i++) {
      const k = ((t * 0.9 + i * 0.25) % 1);
      g.set(cx - 7 + i * 4 + Math.sin(k * 6 + i) * 1.2, top - 1 - k * 5, k < 0.5 ? "~" : "·", KEYS[HEAT + (k < 0.5 ? 1 : 0)]);
    }
    // lever on the side
    const lev = toasting ? 20 : 15;
    g.vline(Math.round(cx + 15), 15, 21, "▌", KEYS[LEVER]);
    g.text(Math.round(cx + 15), lev, "██▌", KEYS[LEVER + 1]);
    // dial
    g.text(Math.round(cx - 11), 22, "▄█▄", KEYS[LEVER + 1]); g.set(Math.round(cx - 10), 22, toasting ? "▖" : "▗", KEYS[CHROME + 11]);
    // feet
    g.text(Math.round(cx - 12), 25, "▀▀▀", KEYS[LEVER]); g.text(Math.round(cx + 10), 25, "▀▀▀", KEYS[LEVER]);
    // face
    const fy = 17;
    const blink = !toasting && Math.abs((t % 3) - 5.4 % 3) < 0.1;
    for (const ex of [cx - 5, cx + 5]) {
      const X = Math.round(ex - 1);
      if (toasting && p > 1.2) g.text(X, fy, ex < cx ? "▀▄▄" : "▄▄▀", KEYS[FACE]);
      else if (blink) g.text(X, fy + 1, "▀▀▀", KEYS[FACE]);
      else if (!toasting) g.text(X, fy, "▄▀▄", KEYS[FACE]);
      else { g.text(X, fy, "▄█▄", KEYS[FACE]); g.text(X, fy + 1, "▀█▀", KEYS[FACE]); g.set(X, fy, "▄", KEYS[FACE + 1]); }
    }
    g.text(Math.round(cx - 9), fy + 2, "▄▄", KEYS[FACE + 2]); g.text(Math.round(cx + 8), fy + 2, "▄▄", KEYS[FACE + 2]);
    if (toasting) g.text(Math.round(cx - 1), fy + 3, p > 1.2 ? "▄▄▄" : "▀▀▀", KEYS[FACE]);
    else { g.text(Math.round(cx - 2), fy + 2, "▀▄▄▄▀", KEYS[FACE]); g.text(Math.round(cx - 1), fy + 3, "▀▀▀", KEYS[FACE + 2]); }
    // pop burst lines
    if (p >= 2.6 && p < 3.1) for (const [dx, ch] of [[-16, "\\"], [16, "/"], [-18, "-"], [18, "-"]]) g.set(Math.round(cx + dx), top - (ch === "-" ? 0 : 1), ch, KEYS[HEAT + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wagging-pup":()=>{
/* wagging-pup: a floppy eared puppy sits in a sunny park, wagging its tail, panting and tilting its head. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#5aa8e4", "#7cbcec", "#a4d2f4", "#cce6fa"], 6));
const CLOUD = add(["#e8f2fc", "#ffffff"]);
const TREE = add(gradient(["#1a4a22", "#26602a", "#347a34", "#4a9440"], 4));
const GRASS = add(gradient(["#2a6a24", "#3a8a2c", "#52a63a", "#74c04a", "#9ad45e"], 6));
const FUR = add(gradient(["#7a4a1e", "#9e6428", "#c08236", "#daa04a", "#ecbe6a", "#f8dc98"], 12));
const EAR = add(gradient(["#3a1e0c", "#5a2e14", "#7a421e"], 3));
const CREAM = add(["#f4e2c0", "#fff4dc"]);
const EYE = add(["#140a04", "#ffffff"]);
const NOSE = add(["#1a0e0a", "#4a3028"]);
const TONGUE = add(["#e05a6a", "#ff8a98"]);
const COLLAR = add(["#d83a3a", "#ffd24a"]);
const FLOWER = add(["#ffffff", "#ffd84a", "#ff8ac0"]);

const meta = {
  slug: "wagging-pup",
  name: "Happy Wagging Pup",
  category: "mascots",
  note: "A floppy eared puppy sits in a sunny park, wagging its tail, panting with its tongue out and tilting its head as if asked a question.",
  tags: ["dog", "puppy", "mascot", "pets", "cute", "404"],
  cols: 60, rows: 30, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};
const fur = (dx, dy, d, base = 0.55) => clamp(base - dx * 0.25 - dy * 0.3 + Math.sqrt(Math.max(0, 1 - d)) * 0.3);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const hz = 18 + Math.sin(x * 0.15) * 0.8;
    if (y >= hz) {
      const n = noise2(x * 0.5, y * 1.2, 3);
      const v = clamp(0.3 + (y - hz) / 14 + (n - 0.5) * 0.4);
      bg.push([n > 0.62 ? "▓" : "█", KEYS[GRASS + Math.min(5, Math.floor(v * 6))]]);
      continue;
    }
    const tr = 15 - Math.abs(Math.sin(x * 0.21)) * 4 - noise2(x * 0.4, 0, 2) * 2;
    if (y >= tr) { bg.push([noise2(x * 0.6, y * 0.8, 5) > 0.6 ? "▓" : "█", KEYS[TREE + Math.min(3, Math.floor((y - tr) / 2))]]); continue; }
    bg.push(["█", KEYS[SKY + Math.min(5, Math.floor(clamp(y / 14) * 6))]]);
  }
  const flowers = [[4, 24], [9, 27], [52, 23], [56, 27], [47, 28], [13, 22]];
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // drifting clouds
    for (const [ox, cy, w] of [[5, 3, 7], [40, 5, 9]]) {
      const cx = ((ox + t * 1.2) % (cols + 20)) - 10;
      ell(g, cx, cy, w, 1.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CLOUD + (dy < 0 ? 1 : 0)]));
      ell(g, cx - w * 0.3, cy - 1, w * 0.45, 1.3, (x, y) => g.set(x, y, "█", KEYS[CLOUD + 1]));
    }
    for (const [fx, fy] of flowers) { g.set(fx, fy, "●", KEYS[FLOWER + (fx % 3)]); g.set(fx, fy + 1, "│", KEYS[GRASS]); }
    const cx = 30;
    const wag = Math.sin(t * 14);
    const tiltP = t % 7;
    const tilt = tiltP > 3.5 && tiltP < 6 ? smooth(Math.min(1, (tiltP - 3.5) / 0.4)) * (tiltP > 5.6 ? 1 - (tiltP - 5.6) / 0.4 : 1) : 0;
    // shadow
    ell(g, cx, 27.5, 13, 1.2, (x, y) => g.set(x, y, "▓", KEYS[GRASS]));
    // tail wagging
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const a = -0.5 - u * 0.9 + wag * 0.7 * u;
      const x = cx + 9 + Math.cos(a) * u * 8, y = 24 + Math.sin(a) * u * 6;
      g.text(Math.round(x), Math.round(y), "██", KEYS[FUR + (u > 0.8 ? 10 : 6)]);
    }
    if (Math.abs(wag) > 0.8) { const s = wag > 0 ? 1 : -1; g.set(cx + 16 + s, 16, s > 0 ? ")" : "(", KEYS[CLOUD + 1]); }
    // body
    ell(g, cx, 22.5, 9, 5.5, (x, y, dx, dy, d) => g.set(x, y, "█", KEYS[FUR + Math.min(11, Math.floor(fur(dx, dy, d) * 12))]));
    ell(g, cx, 22, 4, 4, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CREAM + (dy < 0 ? 1 : 0)]));
    // front legs and paws
    for (const lx of [cx - 5, cx + 3]) {
      for (let y = 22; y <= 26; y++) g.text(lx, y, "███", KEYS[FUR + 8 - (y - 22)]);
      g.text(lx - 1, 27, "▀███▀", KEYS[CREAM + 1]);
    }
    // collar
    for (let x = cx - 6; x <= cx + 6; x++) g.set(x, 17, "▄", KEYS[COLLAR]);
    g.set(cx, 18, "●", KEYS[COLLAR + 1]);
    // head
    const hx = cx + tilt * 1.2, hy = 11 + Math.sin(t * 3) * 0.2 + tilt * 0.3;
    const pant = Math.floor(t * 4) % 2;
    // ears flop: inner ear flips up a bit during tilt
    for (const s of [-1, 1]) {
      const flop = s * (Math.sin(t * 3 + s) * 0.4 + (s > 0 ? tilt : -tilt) * 0.8);
      ell(g, hx + s * 9.5, hy + 1.5 - (s > 0 ? tilt : 0) * 1.5, 2.8, 5 + flop * 0.5, (x, y, dx, dy, d) => g.set(x, y, "█", KEYS[EAR + Math.min(2, Math.floor((1 - d) * 3 + (dy < 0 ? 0.6 : 0)))]));
    }
    ell(g, hx, hy, 9, 6, (x, y, dx, dy, d) => {
      const tl = dy - dx * tilt * 0.25;
      g.set(x, y, "█", KEYS[FUR + Math.min(11, Math.floor(fur(dx, tl, d, 0.62) * 12))]);
    });
    // muzzle
    ell(g, hx, hy + 3, 5, 2.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[CREAM + (dy < 0 ? 1 : 0)]));
    // eyes
    const blink = Math.abs((t % 3.9) - 1.7) < 0.12;
    for (const s of [-1, 1]) {
      const ex = Math.round(hx + s * 3.8 - 1), ey = Math.round(hy - 1 + (s > 0 ? -tilt * 0.6 : tilt * 0.4));
      if (blink) { g.text(ex, ey + 1, "▀▀▀", KEYS[EYE]); continue; }
      g.text(ex, ey, "▄█▄", KEYS[EYE]); g.text(ex, ey + 1, "▀█▀", KEYS[EYE]);
      g.set(ex, ey, "▄", KEYS[EYE + 1]);
    }
    // brows lift during tilt
    if (tilt > 0.3) { g.text(Math.round(hx - 5), Math.round(hy - 3), "▄▀", KEYS[EAR + 1]); g.text(Math.round(hx + 3), Math.round(hy - 3.6), "▀▄", KEYS[EAR + 1]); }
    // nose and mouth
    g.text(Math.round(hx - 1), Math.round(hy + 2), "▄█▄", KEYS[NOSE]);
    g.set(Math.round(hx), Math.round(hy + 3), "┴", KEYS[NOSE + 1]);
    g.text(Math.round(hx - 2), Math.round(hy + 4), "▀▄", KEYS[NOSE + 1]); g.text(Math.round(hx + 1), Math.round(hy + 4), "▄▀", KEYS[NOSE + 1]);
    // tongue
    const tl = 1 + pant;
    for (let k = 0; k < tl; k++) g.text(Math.round(hx), Math.round(hy + 5 + k), "██", KEYS[TONGUE + (k ? 0 : 1)]);
    g.set(Math.round(hx), Math.round(hy + 5 + tl), "▀", KEYS[TONGUE]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"yawning-coffee-cup":()=>{
/* yawning-coffee-cup: a sleepy coffee mug on a saucer gives a big yawn while curls of steam rise, then perks up wide awake. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#1e120c", "#2e1c12", "#40281a", "#543622", "#68462c"], 10));
const WOOD = add(gradient(["#2a160a", "#3e2210", "#563018", "#6e4020"], 4));
const MUG = add(gradient(["#7a5a5a", "#a88080", "#d0a8a0", "#ecccc0", "#fbe8de", "#ffffff"], 10));
const BAND = add(["#c84a3a", "#e86a52"]);
const COFFEE = add(["#1a0c06", "#3a1e0e", "#6a3a1a", "#a0683a"]);
const PLATE = add(gradient(["#6a6a74", "#9a9aa4", "#c8c8d2", "#ececf4"], 5));
const STEAM = add(["#6a5a52", "#9a8c84", "#cfc4bc", "#f4ece6"]);
const FACE = add(["#1a0a06", "#ff8a8a", "#ffffff", "#c83a4a"]);

const meta = {
  slug: "yawning-coffee-cup",
  name: "Yawning Coffee Mug",
  category: "mascots",
  note: "A sleepy coffee mug on its saucer gives a long stretchy yawn as curls of steam rise, then blinks itself wide awake.",
  tags: ["coffee", "mascot", "morning", "cute", "loader", "empty-state"],
  cols: 56, rows: 28, fps: 24,
  palette: palette(P),
};

const ell = (g, cx, cy, rx, ry, fn) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d <= 1) fn(x, y, dx, dy, d);
  }
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= 22) { const grain = fbm(x * 0.08, y * 1.3, 2, 5); bg.push([y === 22 ? "▄" : grain > 0.55 ? "▓" : "█", KEYS[WOOD + (y === 22 ? 3 : grain > 0.55 ? 1 : 2)]]); continue; }
    const v = clamp(0.2 + Math.exp(-Math.hypot((x - 27) / 2, y - 10) / 12) * 0.7 + (fbm(x * 0.06, y * 0.12, 3, 2) - 0.5) * 0.2);
    bg.push([" ░▒▓"[1 + Math.min(2, Math.floor(v * 3))], KEYS[WALL + Math.min(9, Math.floor(v * 10))]]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const p = t % 8;
    // yawn amount 0..1, peaks around 4.2 s
    const yawn = p < 3 ? 0 : p < 4 ? smooth(p - 3) : p < 4.8 ? 1 : p < 5.6 ? 1 - smooth((p - 4.8) / 0.8) : 0;
    const awake = p > 5.6 && p < 7.6 ? 1 : 0;
    const stretch = yawn * 1.0;
    const cx = 26, bot = 21, top = 9 - stretch;
    // saucer
    ell(g, cx, 21.6, 17, 1.6, (x, y, dx, dy) => g.set(x, y, dy < 0 ? "▄" : "█", KEYS[PLATE + (dy < 0 ? 3 : dx > 0.4 ? 1 : 2)]));
    // handle
    for (let a = -1.4; a <= 1.4; a += 0.08) {
      const hx = cx + 11 + Math.cos(a) * 4.2, hy = 15 + Math.sin(a) * 3.6 - stretch * 0.5;
      g.set(hx, hy, "█", KEYS[MUG + 5]); g.set(hx + 1, hy, "█", KEYS[MUG + 3]);
    }
    // mug body
    for (let y = Math.floor(top); y <= bot; y++) {
      const u = (y - top) / (bot - top);
      const hw = 11.5 - u * 1.5 - (y === bot ? 1 : 0);
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
        const dx = (x + 0.5 - cx) / hw;
        if (Math.abs(dx) > 1) continue;
        const lit = clamp(0.95 - dx * 0.35 - dx * dx * 0.45 - u * 0.15);
        const band = y >= bot - 3 && y <= bot - 2;
        g.set(x, y, Math.abs(dx) > 0.92 ? "▓" : "█", band ? KEYS[BAND + (dx < 0 ? 1 : 0)] : KEYS[MUG + Math.min(9, Math.floor(lit * 10))]);
      }
    }
    // rim and coffee
    ell(g, cx, top, 11.5, 1.4, (x, y, dx, dy) => g.set(x, y, "█", KEYS[dy < -0.2 ? MUG + 6 : MUG + 9]));
    ell(g, cx, top + 0.1, 10, 0.9, (x, y, dx) => g.set(x, y, "▄", KEYS[COFFEE + (dx < -0.4 ? 2 : 1)]));
    // steam
    for (let i = 0; i < 3; i++) for (let k = 0; k < 14; k++) {
      const a = ((t * 0.32 + i / 3 + k / 14) % 1);
      const sy = top - 1 - a * 9 * (1 + yawn * 0.2);
      const sx = cx - 5 + i * 5 + Math.sin(a * 7 + t * 1.3 + i * 2) * (1.2 + a * 2.2);
      if (sy < 0) continue;
      const lv = a < 0.3 ? 3 : a < 0.6 ? 2 : a < 0.85 ? 1 : 0;
      g.set(sx, sy, a < 0.5 ? "▓" : "▒", KEYS[STEAM + lv]);
    }
    // face
    const fy = 13 - stretch * 0.6;
    const bp = p % 2.6;
    const blink = awake && Math.abs(bp - 1.2) < 0.12;
    for (const ex of [cx - 5, cx + 5]) {
      const X = Math.round(ex - 1), Y = Math.round(fy);
      if (yawn > 0.3) g.text(X, Y, ex < cx ? ">▄" : "▄<", KEYS[FACE]);
      else if (awake && !blink) { g.text(X, Y - 1, "▄█▄", KEYS[FACE]); g.text(X, Y, "███", KEYS[FACE]); g.set(X, Y - 1, "▄", KEYS[FACE + 2]); }
      else { g.text(X, Y, "▄▄▄", KEYS[FACE]); g.text(X, Y - 1, "▄▄▄", KEYS[MUG + 4]); }
    }
    g.text(cx - 9, Math.round(fy + 1.4), "▄▄", KEYS[FACE + 1]); g.text(cx + 8, Math.round(fy + 1.4), "▄▄", KEYS[FACE + 1]);
    const my = fy + 3;
    if (yawn > 0.05) {
      ell(g, cx, my, 1 + yawn * 2.2, 0.6 + yawn * 1.6, (x, y, dx, dy) => g.set(x, y, "█", KEYS[dy > 0.3 ? FACE + 3 : FACE]));
    } else if (awake) g.text(cx - 2, Math.round(my - 0.5), "▀▄▄▀", KEYS[FACE]);
    else g.text(cx - 1, Math.round(my - 0.5), "▄▄", KEYS[FACE]);
    if (yawn > 0.6) { g.text(cx + 13, Math.round(top) - 1, "o", KEYS[STEAM + 2]); g.text(cx + 15, Math.round(top) - 3, "O", KEYS[STEAM + 3]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
