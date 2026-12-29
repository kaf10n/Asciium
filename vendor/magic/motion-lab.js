// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"binary-stars":()=>{
/* binary-stars: a heavy orange star and a light blue companion swing around their shared centre of mass on Kepler ellipses, trailing their paths. */
const { Grid, palette, gradient, KEYS, noise2, fbm, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("a", gradient(["#3a1206", "#7a2a0a", "#c0520e", "#f08a20", "#ffc050", "#fff0b0", "#ffffff"], 10));
add("b", gradient(["#081a3a", "#123a7a", "#2a6ac0", "#5aa8f0", "#a8dcff", "#f0faff", "#ffffff"], 10));
add("ta", ["#4a1e0a", "#7a3a12", "#b0601e", "#e08a30"]);
add("tb", ["#102a4a", "#1a4a7a", "#2a70b0", "#5aa0e0"]);
add("sky", ["#04050c", "#080a18", "#0e1024", "#161834"]);
add("star", ["#5a6080", "#c8d0f0"]);
add("cm", ["#5a6478"]);

const meta = {
  slug: "binary-stars",
  name: "Binary Star Orbit",
  category: "motion-lab",
  note: "A heavy orange star and a lighter blue companion swing around their shared centre of mass on Kepler ellipses, speeding up at closest approach and leaving fading trails.",
  tags: ["orbit", "gravity", "kepler", "stars", "space", "hero"],
  cols: 96, rows: 34, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const P = 9, E = 0.55, M1 = 0.68, M2 = 0.32, NTR = 140;

function rel(t) {
  const M = ((t / P) % 1) * TAU;
  let e = M;
  for (let i = 0; i < 8; i++) e -= (e - E * Math.sin(e) - M) / (1 - E * Math.cos(e));
  const x = Math.cos(e) - E, y = Math.sqrt(1 - E * E) * Math.sin(e);
  return [x, y];
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2;
  const SX = 40, SY = 40 * 0.5 * 0.62, ROT = 0.35;
  const cr = Math.cos(ROT), sr = Math.sin(ROT);
  const scr = (x, y) => [cx + (x * cr - y * sr) * SX, cy + (x * sr + y * cr) * SY, x * sr + y * cr];
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const n = fbm(x * 0.05, y * 0.1, 3, 8), h = noise2(x * 9.1, y * 7.3, 2);
    if (h > 0.975) bg.push([h > 0.992 ? "•" : "·", K("star", h > 0.99 ? 1 : 0)]);
    else bg.push([n > 0.58 ? "░" : (x + y * 2) % 5 ? " " : "·", K("sky", n > 0.58 ? 3 : n > 0.5 ? 2 : 1)]);
  }
  const pos = (t) => {
    const [x, y] = rel(t);
    return [scr(-M2 * x, -M2 * y), scr(M1 * x, M1 * y)];
  };
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const [A, B] = pos(t);
    // glow halos
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const da = Math.hypot(x + 0.5 - A[0], (y + 0.5 - A[1]) * 2), db = Math.hypot(x + 0.5 - B[0], (y + 0.5 - B[1]) * 2);
      const ia = 16 / (da * da + 4), ib = 7 / (db * db + 3);
      const I = ia + ib;
      if (I < 0.06) continue;
      const lv = clamp(Math.sqrt(I) * 0.6);
      const which = ia * 1.1 > ib ? "a" : "b";
      g.set(x, y, lv > 0.55 ? "▓" : lv > 0.35 ? "▒" : lv > 0.22 ? "░" : "·", K(which, Math.min(6, Math.floor(lv * 9))));
    }
    // trails sampled from the recent past
    for (let k = NTR; k >= 1; k--) {
      const [a, b] = pos(t - (k / NTR) * P * 0.85);
      const lv = Math.min(3, Math.floor((1 - k / NTR) * 4));
      const ch = k % 2 ? "·" : "•";
      if (g.get(a[0], a[1]) !== "▓" && g.get(a[0], a[1]) !== "▒") g.set(a[0], a[1], ch, K("ta", lv));
      if (g.get(b[0], b[1]) !== "▓") g.set(b[0], b[1], ch, K("tb", lv));
    }
    g.set(cx, cy, "+", K("cm", 0));
    // star discs, the farther one first
    const disc = (S, r, name) => {
      for (let y = Math.floor(S[1] - r); y <= S[1] + r; y++) for (let x = Math.floor(S[0] - r * 2); x <= S[0] + r * 2; x++) {
        const u = (x + 0.5 - S[0]) / (r * 2), v = (y + 0.5 - S[1]) / r, d = u * u + v * v;
        if (d > 1) continue;
        const l = clamp(1 - d * 0.7 + (-u - v) * 0.15);
        g.set(x, y, "█", K(name, Math.min(9, 5 + Math.floor(l * 5))));
      }
    };
    const order = A[2] < B[2] ? [[A, 2.1, "a"], [B, 1.3, "b"]] : [[B, 1.3, "b"], [A, 2.1, "a"]];
    for (const [S, r, n] of order) disc(S, r, n);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bouncing-balls":()=>{
/* bouncing-balls: coloured balls dropped under gravity, bouncing off the walls and floor and slowly settling. */
const { Grid, palette, gradient, KEYS, rng, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#0a0c18", "#101830", "#182444", "#22325a"], 6));
add("floor", gradient(["#1a1e2a", "#2a3042", "#3a4258"], 3));
add("shadow", ["#05060a"]);
const HUES = [
  ["#5a0e14", "#b8202e", "#ff4a5a", "#ffb0b8"],
  ["#5a3404", "#c87a0a", "#ffb02a", "#ffe4a8"],
  ["#0e4a1e", "#1e9a3e", "#5ae07a", "#c8ffd4"],
  ["#0a2a6a", "#1a5ad0", "#4a9aff", "#c0e0ff"],
  ["#3a1a6a", "#7a3ad0", "#b07aff", "#e8d8ff"],
  ["#0a4a4a", "#14a0a0", "#3ae0d8", "#c8fff8"],
];
HUES.forEach((h, i) => add("b" + i, h));

const meta = {
  slug: "bouncing-balls",
  name: "Bouncing Balls",
  category: "motion-lab",
  note: "Six coloured balls fall under gravity, bounce off the floor and walls, lose energy with every hit and settle before the next drop.",
  tags: ["gravity", "bounce", "simulation", "physics", "loader", "404"],
  cols: 80, rows: 30, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const DT = 1 / 120, PER = 10, GRAV = 48;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const FLOOR = rows - 3;
  const RB = 3.4;
  let balls, n, seed = 0;
  const reset = () => {
    const r = rng(101);
    balls = HUES.map((_, i) => ({
      x: 8 + i * 12 + r() * 4, y: 3 + r() * 8,
      vx: (r() - 0.5) * 55, vy: -8 - r() * 22,
      e: 0.9 + r() * 0.06, sq: 0, trail: [],
    }));
    n = 0;
  };
  const step = () => {
    for (const b of balls) {
      b.vy += GRAV * DT;
      b.x += b.vx * DT; b.y += b.vy * DT;
      b.sq *= 0.9;
      const floorY = FLOOR - RB / 2;
      if (b.y > floorY) { b.y = floorY; if (b.vy > 0) { b.sq = Math.min(1, b.vy / 50); b.vy = -b.vy * b.e; b.vx *= 0.985; } }
      if (b.x < RB + 1) { b.x = RB + 1; b.vx = Math.abs(b.vx) * b.e; }
      if (b.x > cols - RB - 2) { b.x = cols - RB - 2; b.vx = -Math.abs(b.vx) * b.e; }
      if (Math.abs(b.vy) < 2 && b.y > floorY - 0.05) b.vy = 0;
    }
    // ball to ball collisions (equal masses, elastic along the contact normal)
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j];
      const dx = b.x - a.x, dy = (b.y - a.y) * 2, d = Math.hypot(dx, dy);
      if (d > 0 && d < RB * 2) {
        const nx = dx / d, ny = dy / d;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * 2 * ny;
        if (rel < 0) {
          const imp = -rel * 0.95;
          a.vx -= imp * nx; a.vy -= (imp * ny) / 2; b.vx += imp * nx; b.vy += (imp * ny) / 2;
        }
        const push = (RB * 2 - d) / 2;
        a.x -= nx * push; a.y -= (ny * push) / 2; b.x += nx * push; b.y += (ny * push) / 2;
      }
    }
    n++;
    if (n % 3 === 0) for (const b of balls) { b.trail.push([b.x, b.y]); if (b.trail.length > 14) b.trail.shift(); }
  };
  reset();
  return (t) => {
    const lt = t % PER;
    const want = Math.floor(lt / DT);
    if (want < n) reset();
    while (n < want) step();
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y >= FLOOR) { g.set(x, y, y === FLOOR ? "▀" : (x + y) % 4 === 0 ? "▚" : "█", K("floor", y === FLOOR ? 2 : 0)); continue; }
      const v = clamp(0.2 + (y / FLOOR) * 0.5);
      g.set(x, y, (x + y * 3) % 7 === 0 ? "·" : "░", K("bg", Math.min(5, Math.floor(v * 6))));
    }
    g.box(0, 0, cols, FLOOR + 1, "light", K("floor", 1));
    balls.forEach((b, i) => {
      // motion trail
      b.trail.forEach(([tx, ty], k) => { if (k < b.trail.length - 2) g.set(tx, ty, k > 8 ? "•" : "·", K("b" + i, k > 8 ? 1 : 0)); });
      // shadow grows sharper as the ball nears the floor
      const h = clamp((FLOOR - b.y) / FLOOR);
      const sw = Math.round(RB * (1.4 - h * 0.8));
      for (let k = -sw; k <= sw; k++) { const sx = Math.round(b.x + k); if (sx > 0 && sx < cols - 1) g.set(sx, FLOOR - 1, "▄", K("shadow", 0)); }
    });
    balls.forEach((b, i) => {
      const sq = b.sq;
      const rx = RB * (1 + sq * 0.35), ry = (RB / 2) * (1 - sq * 0.35);
      const cy = b.y + (RB / 2 - ry);
      for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++)
        for (let x = Math.floor(b.x - rx - 1); x <= b.x + rx + 1; x++) {
          const nx = (x + 0.5 - b.x) / rx, ny = (y + 0.5 - cy) / Math.max(0.7, ry);
          const q = nx * nx + ny * ny;
          if (q > 1) continue;
          const lum = clamp(-nx * 0.5 - ny * 0.5 + Math.sqrt(1 - q) * 0.7);
          g.set(x, y, "█", K("b" + i, lum > 0.85 ? 3 : lum > 0.45 ? 2 : lum > 0.15 ? 1 : 0));
        }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"chladni-figures":()=>{
/* chladni-figures: sand on a vibrating plate bouncing off the moving parts and gathering on the still nodal lines. */
const { Grid, palette, gradient, KEYS, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#06070c", "#0c0e18", "#121624"], 3));
add("plate", gradient(["#141a26", "#1c2434", "#263044", "#303c54"], 4));
add("edge", ["#4a5468", "#8a96ac"]);
add("sand", gradient(["#6a5a3a", "#a8925e", "#d8c08a", "#f2e2b4", "#fff8e4"], 8));
add("ui", ["#5a6478", "#c8d0e0", "#7ee787"]);

const meta = {
  slug: "chladni-figures",
  name: "Chladni Figures",
  category: "motion-lab",
  note: "Sand on a vibrating metal plate jumps off the moving regions and settles on the still nodal lines, redrawing a new figure each time the frequency changes.",
  tags: ["chladni", "resonance", "sound", "cymatics", "physics", "hero"],
  cols: 84, rows: 36, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const MODES = [[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [1, 5], [3, 5]];
const HOLD = 6, NG = 2600;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const PW = 64, PH = 32, PX = 2, PY = 2;              // plate in cells (square, corrected for tall cells)
  const r = rng(7);
  const f = (n, m, x, y) => Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
  // for each mode: scattered start, then gradient descent on f^2 to the nodal lines
  const start = [], target = [];
  for (const [n, m] of MODES) {
    const sx = new Float32Array(NG), sy = new Float32Array(NG), tx = new Float32Array(NG), ty = new Float32Array(NG);
    for (let i = 0; i < NG; i++) {
      let x = r() * 2 - 1, y = r() * 2 - 1;
      sx[i] = x; sy[i] = y;
      for (let k = 0; k < 40; k++) {
        const v = f(n, m, x, y), e = 1e-3;
        const gx = (f(n, m, x + e, y) - v) / e, gy = (f(n, m, x, y + e) - v) / e;
        const gg = gx * gx + gy * gy + 1e-6;
        let dx = (v * gx) / gg, dy = (v * gy) / gg;
        const l = Math.hypot(dx, dy);
        if (l > 0.05) { dx *= 0.05 / l; dy *= 0.05 / l; }
        x -= dx * 0.8; y -= dy * 0.8;
        x = clamp(x, -1, 1); y = clamp(y, -1, 1);
      }
      tx[i] = x + (r() - 0.5) * 0.012; ty[i] = y + (r() - 0.5) * 0.012;
    }
    start.push([sx, sy]); target.push([tx, ty]);
  }
  const cnt = new Uint8Array(cols * rows);
  const ease = (u) => 1 - Math.pow(1 - u, 3);
  return (t) => {
    g.clear();
    const k = Math.floor(t / HOLD) % MODES.length, prev = (k + MODES.length - 1) % MODES.length;
    const p = (t % HOLD) / HOLD;
    const [n, m] = MODES[k];
    // plate, darker where it vibrates hardest
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const inP = x >= PX && x < PX + PW && y >= PY && y < PY + PH;
      if (!inP) { g.set(x, y, "░", K("bg", (x + y) % 3 === 0 ? 1 : 0)); continue; }
      const u = ((x + 0.5 - PX) / PW) * 2 - 1, v = ((y + 0.5 - PY) / PH) * 2 - 1;
      const amp = Math.abs(f(n, m, u, v)) / 2;
      const shimmer = p < 0.75 ? Math.abs(Math.sin(t * 40 + u * 3)) * amp * 0.6 : 0;
      g.set(x, y, "░", K("plate", Math.min(3, Math.floor(1 + (amp * 0.5 + shimmer) * 3))));
    }
    g.box(PX - 1, PY - 1, PW + 2, PH + 2, "heavy", K("edge", 1));
    // grains: hop from the old figure into a scatter, then settle on the new nodal lines
    cnt.fill(0);
    const [ox, oy] = target[prev], [sx, sy] = start[k], [tx, ty] = target[k];
    const jit = p < 0.15 ? 0.06 : 0.03 * (1 - clamp((p - 0.15) / 0.55));
    for (let i = 0; i < NG; i++) {
      let x, y;
      if (p < 0.15) { const u = ease(p / 0.15); x = ox[i] + (sx[i] - ox[i]) * u; y = oy[i] + (sy[i] - oy[i]) * u; }
      else { const u = ease(clamp((p - 0.15) / 0.55)); x = sx[i] + (tx[i] - sx[i]) * u; y = sy[i] + (ty[i] - sy[i]) * u; }
      x += Math.sin(t * 31 + i * 1.7) * jit; y += Math.cos(t * 27 + i * 2.3) * jit;
      const cx = Math.floor(PX + ((x + 1) / 2) * PW), cy = Math.floor(PY + ((y + 1) / 2) * PH);
      if (cx < PX || cy < PY || cx >= PX + PW || cy >= PY + PH) continue;
      const j = cx + cy * cols;
      if (cnt[j] < 255) cnt[j]++;
    }
    for (let i = 0; i < cols * rows; i++) {
      const c = cnt[i];
      if (!c) continue;
      g.ch[i] = c > 3 ? "█" : c > 1 ? "▓" : "▒";
      g.co[i] = K("sand", Math.min(7, 2 + c));
    }
    // a little readout panel
    const hz = Math.round(110 * (n * n + m * m) / 8);
    const x0 = PX + PW + 3;
    g.text(x0, 3, "MODE", K("ui", 0));
    g.text(x0, 4, `${n},${m}`.padEnd(8), K("ui", 1));
    g.text(x0, 7, "FREQ", K("ui", 0));
    g.text(x0, 8, `${hz} Hz`.padEnd(8), K("ui", 1));
    g.text(x0, 11, "AMP", K("ui", 0));
    const bars = Math.round((p < 0.75 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9)) : 0.15) * 10);
    for (let b = 0; b < 10; b++) g.set(x0 + b, 12, b < bars ? "█" : "░", K("ui", b < bars ? 2 : 0));
    for (let s = 0; s < MODES.length; s++) g.set(x0 + s * 1, 15, s === k ? "●" : "○", K("ui", s === k ? 1 : 0));
    // a sine trace of the drive signal
    for (let x = 0; x < 12; x++) {
      const y = 19 + Math.round(Math.sin(x * (n + m) * 0.25 + t * 12) * (p < 0.75 ? 2 : 0.5));
      g.set(x0 + x, y, "•", K("ui", 2));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cloth-flag":()=>{
/* cloth-flag: a flag rippling on its pole in a gusty wind, shaded by the folds of the cloth. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#2a5aa8", "#3a74c4", "#5a94d8", "#8ab8ea", "#c0dcf6"], 10));
add("cloud", gradient(["#a8c4e4", "#dbe8f6", "#ffffff"], 4));
add("navy", gradient(["#060c24", "#0e1a48", "#1a2e74", "#2e4aa0", "#5a78cc"], 8));
add("white", gradient(["#6a7080", "#a8aeba", "#dde2ea", "#ffffff"], 8));
add("gold", gradient(["#6a4a0a", "#b8860e", "#f0c030", "#fff0a0"], 8));
add("pole", ["#5a5e68", "#a8acb6", "#e6e8ee"]);
add("ground", gradient(["#1e4a1a", "#2e6a24", "#4a8a34"], 3));

const meta = {
  slug: "cloth-flag",
  name: "Waving Flag",
  category: "motion-lab",
  note: "A flag ripples on its pole in a gusty wind, travelling waves rolling along the cloth with light and shade in every fold.",
  tags: ["flag", "cloth", "wind", "wave", "hero", "banner"],
  cols: 92, rows: 32, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const PX = 12, TOP = 4, FW = 66, FH = 17;
  // displacement toward the viewer, in cells
  const z = (u, v, t) => {
    const gust = 0.8 + 0.25 * Math.sin(t * 0.7);
    const a = u * (2.6 + 1.2 * u) * gust;
    return a * (Math.sin(u * 9.5 - t * 6.2 + v * 1.2) * 0.75 + Math.sin(u * 17 - t * 9.1 + v * 3.1) * 0.25);
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x * 0.05 - t * 0.5, y * 0.16, 4, 3);
      const v = clamp(y / rows * 0.9 + 0.05);
      if (y >= rows - 3) { g.set(x, y, y === rows - 3 ? "▄" : "█", K("ground", Math.min(2, rows - 1 - y))); continue; }
      if (c > 0.6) g.set(x, y, c > 0.7 ? "▓" : "▒", K("cloud", Math.min(3, Math.floor((c - 0.6) * 20))));
      else g.set(x, y, v > 0.5 ? "▒" : "░", K("sky", Math.min(9, Math.floor(v * 10))));
    }
    // pole
    for (let y = TOP - 1; y < rows - 3; y++) { g.set(PX - 1, y, "▐", K("pole", 2)); g.set(PX, y, "▌", K("pole", 0)); }
    g.text(PX - 1, TOP - 2, "▄▄", K("gold", 6));
    g.text(PX - 1, TOP - 3, "▗▖", K("gold", 7));
    // cloth: sample densely, project, depth test
    const NU = FW * 2, NV = FH * 2;
    for (let j = 0; j <= NV; j++) {
      const v = j / NV;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU;
        const zz = z(u, v, t);
        const du = (z(u + 0.01, v, t) - zz) / 0.01;
        // folds shorten the flag and drag the free edge a little down
        const x = PX + 1 + u * FW * (0.94 - 0.03 * Math.abs(Math.sin(t * 0.7))) - Math.abs(zz) * 0.35;
        const y = TOP + v * FH + zz * 0.22 + u * u * 1.6;
        const shade = clamp(0.6 - du * 0.045 + zz * 0.03, 0.22, 1);
        // pattern: deep blue field, a white band on the diagonal, a gold ring near the hoist
        const diag = Math.abs((v - 0.5) - (u - 0.5) * (FH / FW) * -2.2);
        const ring = Math.hypot((u - 0.2) * FW, (v - 0.5) * FH * 2) / (FH * 0.55);
        let col;
        if (ring > 0.62 && ring < 0.95) col = K("gold", Math.min(7, Math.floor(shade * 8)));
        else if (diag < 0.15 && ring > 0.95) col = K("white", Math.min(7, Math.floor(shade * 8)));
        else col = K("navy", Math.min(7, Math.floor(shade * 8)));
        g.setZ(x, y, zz, shade > 0.5 ? "█" : shade > 0.32 ? "▓" : "▒", col);
      }
    }
    // rings that tie the cloth to the pole
    g.set(PX + 1, TOP, "●", K("pole", 1)); g.set(PX + 1, TOP + FH, "●", K("pole", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"double-pendulum":()=>{
/* double-pendulum: a chaotic double pendulum integrated with RK4, its tip drawing a fading braille trail. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("trail", gradient(["#ffffff", "#a8f0ff", "#5ac8ff", "#4a8aff", "#8a6aff", "#b04ad8", "#7a3aa0"], 14));
add("grid", ["#12141e", "#1c2030", "#2a3046"]);
add("rod", ["#c8d0e0", "#ffffff"]);
add("bob", ["#ff9a3a", "#ffd27a", "#ff5a6a", "#ffb0b8"]);
add("ui", ["#5a6478", "#8b949e"]);

const meta = {
  slug: "double-pendulum",
  name: "Double Pendulum",
  category: "motion-lab",
  note: "A double pendulum swings chaotically under gravity, its lower bob tracing a fading trail that never settles into a pattern.",
  tags: ["chaos", "pendulum", "simulation", "physics", "hero", "readme"],
  cols: 72, rows: 34, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const GRAV = 9.81, DT = 1 / 240, PER = 24, TRAIL = 900;

function deriv(s) {
  const [a1, a2, w1, w2] = s;
  const d = a1 - a2, den = 3 - Math.cos(2 * d);
  const dw1 = (-GRAV * 3 * Math.sin(a1) - GRAV * Math.sin(a1 - 2 * a2) - 2 * Math.sin(d) * (w2 * w2 + w1 * w1 * Math.cos(d))) / den;
  const dw2 = (2 * Math.sin(d) * (w1 * w1 * 2 + GRAV * 2 * Math.cos(a1) + w2 * w2 * Math.cos(d))) / den;
  return [w1, w2, dw1, dw2];
}
function rk4(s) {
  const k1 = deriv(s);
  const k2 = deriv(s.map((v, i) => v + (k1[i] * DT) / 2));
  const k3 = deriv(s.map((v, i) => v + (k2[i] * DT) / 2));
  const k4 = deriv(s.map((v, i) => v + k3[i] * DT));
  return s.map((v, i) => v + (DT / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const px = cols / 2, py = rows / 2 - 1, U = 7.6;
  const toScr = (x, y) => [px + x * U * 2, py + y * U];
  let s, n;
  const hx = new Float32Array(TRAIL), hy = new Float32Array(TRAIL);
  const reset = () => { s = [2.35, 2.75, 0, 0]; n = 0; };
  const tip = () => {
    const x1 = Math.sin(s[0]), y1 = Math.cos(s[0]);
    return [x1, y1, x1 + Math.sin(s[1]), y1 + Math.cos(s[1])];
  };
  reset();
  return (t) => {
    const lt = t % PER;
    const want = Math.floor(lt / DT);
    if (want < n) reset();
    while (n < want) {
      s = rk4(s); n++;
      const [, , x2, y2] = tip();
      hx[n % TRAIL] = x2; hy[n % TRAIL] = y2;
    }
    g.clear();
    // faint lab grid
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const gx = (x - Math.round(px)) % 6 === 0, gy = (y - Math.round(py)) % 3 === 0;
      g.set(x, y, gx && gy ? "┼" : gx ? "│" : gy ? "─" : "·", K("grid", gx && gy ? 2 : gx || gy ? 1 : 0));
    }
    // trail, oldest first so the newest segments sit on top
    const len = Math.min(n, TRAIL - 1);
    for (let k = len; k >= 1; k--) {
      const i0 = (n - k) % TRAIL, i1 = (n - k + 1) % TRAIL;
      const [ax, ay] = toScr(hx[i0], hy[i0]), [bx, by] = toScr(hx[i1], hy[i1]);
      const a = k / TRAIL;
      const ch = a < 0.12 ? "█" : a < 0.3 ? "▓" : a < 0.6 ? "▒" : "░";
      const col = K("trail", Math.min(13, Math.floor(a * 14)));
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, (by - ay) * 2)));
      for (let j = 0; j < steps; j++) g.set(ax + ((bx - ax) * j) / steps, ay + ((by - ay) * j) / steps, ch, col);
    }
    // rods and bobs
    const [x1, y1, x2, y2] = tip();
    const [a1, b1] = toScr(x1, y1), [a2, b2] = toScr(x2, y2);
    const rod = (ax, ay, bx, by) => {
      const steps = Math.ceil(Math.hypot(bx - ax, (by - ay) * 2) * 1.5);
      for (let j = 0; j <= steps; j++) g.set(ax + ((bx - ax) * j) / steps, ay + ((by - ay) * j) / steps, "•", K("rod", 0));
    };
    rod(px, py, a1, b1); rod(a1, b1, a2, b2);
    const bob = (bx, by, c) => {
      const x0 = Math.round(bx) - 2, y0 = Math.round(by - 0.5);
      g.text(x0, y0, "▄██▄", K("bob", c));
      g.text(x0, y0 + 1, "▀██▀", K("bob", c));
      g.set(x0 + 1, y0, "█", K("bob", c + 1));
    };
    bob(a1, b1, 0); bob(a2, b2, 2);
    g.text(Math.round(px) - 1, Math.round(py), "▐█▌", K("rod", 1));
    g.text(1, 0, " a1 " + ((((s[0] * 180) / Math.PI) % 360 + 540) % 360 - 180).toFixed(0).padStart(4) + "°  a2 " + ((((s[1] * 180) / Math.PI) % 360 + 540) % 360 - 180).toFixed(0).padStart(4) + "° ", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"falling-sand":()=>{
/* falling-sand: coloured sand pours from moving spouts, piles into striped dunes, then drains through a trapdoor. */
const { Grid, palette, gradient, KEYS, rng, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#08090f", "#0e1220", "#141a30", "#1a2240"], 4));
add("wall", ["#3a3f52", "#5a6278", "#8a92a8"]);
const SAND = ["#e8c27a", "#d88a4a", "#c85a3a", "#f0dca8", "#b8743a", "#e8a0a0", "#f4e4c4", "#9a6a3a"];
SAND.forEach((c, i) => add("s" + i, [c]));
add("dark", SAND.map((c) => {
  const v = [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.62));
  return "#" + v.map((x) => x.toString(16).padStart(2, "0")).join("");
}));
add("ui", ["#5a6478", "#8b949e"]);

const meta = {
  slug: "falling-sand",
  name: "Falling Sand",
  category: "motion-lab",
  note: "Three moving spouts pour coloured sand that tumbles and piles into striped dunes, then a trapdoor opens and the box drains to start again.",
  tags: ["sand", "particles", "cellular-automaton", "physics", "loader", "hourglass"],
  cols: 80, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SPS = 40, PER = 24, POUR = 15.5, OPEN = 16.5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const L = 2, R = cols - 3, B = rows - 2;           // inner box: x in [L, R], y in [0, B)
  const W = cols, H = rows;
  const cell = new Uint8Array(W * H), moved = new Uint8Array(W * H);
  let n = 0, rand;
  const reset = () => { cell.fill(0); n = 0; rand = rng(4242); };
  const step = () => {
    const tt = n / SPS;
    moved.fill(0);
    const open = tt > OPEN;
    const ltr = n % 2 === 0;
    for (let y = B - 1; y >= 0; y--) {
      for (let k = L; k <= R; k++) {
        const x = ltr ? k : L + R - k;
        const i = x + y * W;
        const c = cell[i];
        if (!c || moved[i]) continue;
        const below = y + 1;
        if (below >= B) {
          // the trapdoor in the middle of the floor
          if (open && (tt > 22.6 || Math.abs(x - cols / 2) < 5)) { cell[i] = 0; }
          continue;
        }
        const d = x + below * W;
        if (!cell[d]) { cell[d] = c; cell[i] = 0; moved[d] = 1; continue; }
        const first = rand() < 0.5 ? -1 : 1;
        for (const s of [first, -first]) {
          const nx = x + s;
          if (nx < L || nx > R) continue;
          const dd = nx + below * W;
          if (!cell[dd] && !cell[nx + y * W]) { cell[dd] = c; cell[i] = 0; moved[dd] = 1; break; }
        }
      }
    }
    if (tt < POUR) {
      const band = 1 + (Math.floor(tt / 2) % SAND.length);
      for (let s = 0; s < 3; s++) {
        const sx = Math.round(cols * (0.22 + s * 0.28) + Math.sin(tt * (0.5 + s * 0.23) + s * 2) * 9);
        if (rand() < 0.85) { const i = sx + 1 * W; if (!cell[i]) cell[i] = 1 + ((band - 1 + s * 3) % SAND.length); }
      }
    }
    n++;
  };
  reset();
  return (t) => {
    const lt = t % PER;
    const want = Math.floor(lt * SPS);
    if (want < n) reset();
    while (n < want) step();
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = 0.25 + (y / rows) * 0.6;
      g.set(x, y, (x * 3 + y) % 5 === 0 ? "·" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    const tt = n / SPS;
    for (let y = 0; y < B; y++) for (let x = L; x <= R; x++) {
      const c = cell[x + y * W];
      if (!c) continue;
      const falling = moved[x + y * W] && y + 1 < B && !cell[x + (y + 1) * W];
      const top = y === 0 || !cell[x + (y - 1) * W];
      if (falling) g.set(x, y, "•", K("s" + (c - 1), 0));
      else g.set(x, y, top ? "▄" : (x + y) % 3 === 0 ? "▓" : "█", top ? K("s" + (c - 1), 0) : (x * 7 + y * 3) % 5 === 0 ? K("dark", c - 1) : K("s" + (c - 1), 0));
    }
    // box
    for (let y = 0; y <= B; y++) { g.set(L - 1, y, "█", K("wall", 1)); g.set(R + 1, y, "█", K("wall", 1)); }
    const open = tt > OPEN;
    for (let x = L - 1; x <= R + 1; x++) {
      const gap = open && (tt > 22.6 || Math.abs(x - cols / 2) < 5) && x >= L && x <= R;
      g.set(x, B, gap ? " " : "▀", K("wall", 2));
      if (!gap) g.set(x, B + 1, "▀", K("wall", 0));
    }
    // spouts
    if (tt < POUR) for (let s = 0; s < 3; s++) {
      const sx = Math.round(cols * (0.22 + s * 0.28) + Math.sin(tt * (0.5 + s * 0.23) + s * 2) * 9);
      g.text(sx - 1, 0, "▀█▀", K("wall", 2));
    }
    const label = tt < POUR ? "pouring" : open ? "draining" : "settling";
    g.text(cols - 12, rows - 1, label.padStart(10), K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fluid-smoke":()=>{
/* fluid-smoke: a thin plume of smoke rising from an incense stick, curling into turbulent eddies as it climbs. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#06060c", "#0c0c18", "#141426", "#1c1a34", "#26203e"], 8));
add("smoke", gradient(["#2a2a3e", "#4a4a64", "#72708e", "#9e9ab6", "#c8c4dc", "#ece8f6"], 14));
add("glow", gradient(["#4a1a0a", "#c8501a", "#ffa040", "#fff0c0"], 4));
add("stick", ["#3a2414", "#6a4224"]);
add("dish", gradient(["#2a2a34", "#4a4a58", "#7a7a8a"], 3));

const meta = {
  slug: "fluid-smoke",
  name: "Rising Smoke",
  category: "motion-lab",
  note: "A thin ribbon of smoke rises from a glowing incense tip, stays smooth for a moment, then breaks into curling turbulent eddies.",
  tags: ["smoke", "fluid", "turbulence", "calm", "wallpaper", "loader"],
  cols: 72, rows: 40, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SX = cols / 2 + 6, SY = rows - 9;   // the glowing tip
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.2 + 0.55 * Math.exp(-Math.hypot((x - SX) / 2, y - SY) / 18) + (fbm(x * 0.05, y * 0.08, 2, 3) - 0.5) * 0.2);
      g.set(x, y, v > 0.55 ? "▒" : "░", K("bg", Math.min(7, Math.floor(v * 8))));
    }
    for (let y = 0; y < SY; y++) {
      const h = (SY - y) / SY;                        // 0 at the tip, 1 at the top
      const rise = h * 9 - t * 1.6;                    // texture moves upward over time
      const turb = clamp((h - 0.12) * 1.6);            // laminar near the tip, turbulent above
      // the plume centre sways, more with height
      const sway = (fbm(rise * 0.35, t * 0.15, 3, 1) - 0.5) * 26 * turb + Math.sin(h * 5 - t * 0.9) * 3 * turb;
      const width = 0.7 + h * 9 * (0.4 + turb);
      for (let x = 0; x < cols; x++) {
        let dx = x + 0.5 - (SX + sway);
        // curl: displace sideways by a rotating noise field to make eddies
        const curl = (noise2(x * 0.12, rise * 0.9, 7) - 0.5) * 10 * turb;
        dx += curl;
        const core = Math.exp(-((dx / width) ** 2));
        if (core < 0.04) continue;
        const wisps = fbm(x * 0.15 + Math.sin(rise) * 0.3, rise * 1.2, 4, 2);
        const d = core * (0.45 + 0.9 * wisps) * (1 - h * 0.55) * (1 - turb * 0.25 * (1 - wisps));
        if (d < 0.12) continue;
        const v = clamp(d);
        g.set(x, y, SH[Math.min(4, 1 + Math.floor(v * 4))], K("smoke", Math.min(13, Math.floor(v * 15))));
      }
    }
    // incense stick, glowing tip, ash dish
    for (let k = 0; k < 7; k++) g.set(SX - k * 1.4, SY + 1 + k * 0.55, k ? "╱" : "▪", K("stick", k % 2));
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.3);
    g.set(SX, SY, "●", K("glow", pulse > 0.7 ? 3 : 2));
    g.set(SX - 1, SY, "░", K("glow", 1)); g.set(SX + 1, SY, "░", K("glow", 1));
    g.set(SX, SY - 1, "░", K("glow", 0));
    const dy = rows - 4;
    for (let x = SX - 22; x <= SX - 2; x++) g.set(x, dy, "▄", K("dish", 2));
    for (let x = SX - 21; x <= SX - 3; x++) g.set(x, dy + 1, "▀", K("dish", 1));
    for (let x = 0; x < cols; x++) for (let y = dy + 2; y < rows; y++) g.set(x, y, "▓", K("bg", y === dy + 2 ? 4 : 2));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"jelly-bounce":()=>{
/* jelly-bounce: a pressure soft body jelly drops, squashes, wobbles and hops around a little room. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("jelly", gradient(["#0a4a2a", "#127a3a", "#20a848", "#4ad060", "#9af08a", "#e0ffd0"], 8));
add("rim", ["#06301a", "#0a4022"]);
add("eye", ["#ffffff", "#0a0a10"]);
add("wall", gradient(["#1a1430", "#261c42", "#342656"], 3));
add("floor", ["#2a2034", "#3a2c44", "#4a3a56", "#5e4c6a"]);
add("shadow", ["#0e0a16", "#16101e"]);

const meta = {
  slug: "jelly-bounce",
  name: "Jelly Bounce",
  category: "motion-lab",
  note: "A pressure soft body jelly drops onto the floor, squashes, wobbles back into shape and hops around its little room.",
  tags: ["soft-body", "spring", "bounce", "cute", "simulation", "loader"],
  cols: 80, rows: 30, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const NP = 28, DT = 1 / 240, P = 9, GRAV = 70;
const HOPS = [[3.2, -48, 14], [5.4, -58, -18], [7.4, -42, 6]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2, FLOOR = H - 7;
  const x = new Float32Array(NP), y = new Float32Array(NP), vx = new Float32Array(NP), vy = new Float32Array(NP);
  const R0 = 10, L0 = 2 * R0 * Math.sin(Math.PI / NP), A0 = Math.PI * R0 * R0;
  let n = 0, cyc = -1, hop = 0;
  const fx = new Float32Array(NP), fy = new Float32Array(NP);
  const reset = () => {
    for (let i = 0; i < NP; i++) {
      const a = (i / NP) * TAU;
      x[i] = W * 0.3 + Math.cos(a) * R0; y[i] = 12 + Math.sin(a) * R0;
      vx[i] = 14; vy[i] = 0;
    }
    n = 0; hop = 0;
  };
  const step = () => {
    const tt = n * DT;
    if (hop < HOPS.length && tt >= HOPS[hop][0]) {
      for (let i = 0; i < NP; i++) { vy[i] += HOPS[hop][1]; vx[i] += HOPS[hop][2]; }
      hop++;
    }
    let A = 0;
    for (let i = 0; i < NP; i++) { const j = (i + 1) % NP; A += x[i] * y[j] - x[j] * y[i]; }
    A = Math.abs(A) / 2;
    const press = 3200 * (A0 / A - 1);
    fx.fill(0); fy.fill(0);
    for (let i = 0; i < NP; i++) {
      const j = (i + 1) % NP;
      const dx = x[j] - x[i], dy = y[j] - y[i], l = Math.hypot(dx, dy) || 1e-6;
      const dv = ((vx[j] - vx[i]) * dx + (vy[j] - vy[i]) * dy) / l;
      const f = 1500 * (l - L0) + 8 * dv;
      fx[i] += (f * dx) / l; fy[i] += (f * dy) / l; fx[j] -= (f * dx) / l; fy[j] -= (f * dy) / l;
      // pressure acts along the edge normal (points are counter clockwise in y-down space)
      const nx = dy, ny = -dx;
      fx[i] += press * nx * 0.5; fy[i] += press * ny * 0.5; fx[j] += press * nx * 0.5; fy[j] += press * ny * 0.5;
    }
    for (let i = 0; i < NP; i++) {
      vx[i] += fx[i] * DT; vy[i] += (fy[i] + GRAV) * DT;
      vx[i] *= 0.9995; vy[i] *= 0.9995;
      x[i] += vx[i] * DT; y[i] += vy[i] * DT;
      if (y[i] > FLOOR) { y[i] = FLOOR; vy[i] *= -0.2; vx[i] *= 0.9; }
      if (x[i] < 1) { x[i] = 1; vx[i] = Math.abs(vx[i]) * 0.5; }
      if (x[i] > W - 1) { x[i] = W - 1; vx[i] = -Math.abs(vx[i]) * 0.5; }
    }
    n++;
  };
  // the pressure normal (dy, -dx) points outward when the shoelace sum is positive
  const orient = () => { let s = 0; for (let i = 0; i < NP; i++) { const j = (i + 1) % NP; s += x[i] * y[j] - x[j] * y[i]; } return s; };
  const fixDir = () => { if (orient() < 0) { x.reverse(); y.reverse(); } };
  const xs = [];
  return (t) => {
    const c = Math.floor(t / P), want = Math.floor((t - c * P) / DT);
    if (c !== cyc || want < n) { cyc = c; reset(); fixDir(); }
    while (n < want) step();
    // room
    for (let yy = 0; yy < rows; yy++) for (let xx = 0; xx < cols; xx++) {
      if (yy * 2 >= FLOOR + 1) {
        const d = yy * 2 - FLOOR;
        const tile = (Math.floor((xx - cols / 2) / (2 + d * 0.8) + 100) + yy) & 1;
        g.set(xx, yy, tile ? "▓" : "▒", K("floor", Math.min(3, (d >> 2) + tile)));
      } else {
        const brick = (yy % 2 === 0) || ((xx + (yy & 2 ? 3 : 0)) % 6 === 0);
        g.set(xx, yy, brick ? "░" : "·", K("wall", brick ? 1 + ((xx * 7 + yy) % 5 === 0 ? 1 : 0) : 0));
      }
    }
    let cx = 0, cy = 0, minY = 1e9, maxY = -1e9, minX = 1e9, maxX = -1e9;
    for (let i = 0; i < NP; i++) { cx += x[i]; cy += y[i]; minY = Math.min(minY, y[i]); maxY = Math.max(maxY, y[i]); minX = Math.min(minX, x[i]); maxX = Math.max(maxX, x[i]); }
    cx /= NP; cy /= NP;
    // shadow
    const sw = (maxX - minX) * 0.55 * clamp(1 - (FLOOR - maxY) / 40, 0.3, 1);
    const sr = Math.floor(FLOOR / 2) + 1;
    for (let xx = Math.floor(cx - sw); xx <= cx + sw; xx++) g.set(xx, sr, "▓", K("shadow", Math.abs(xx - cx) < sw * 0.6 ? 0 : 1));
    // fill the body row by row
    for (let yy = Math.max(0, Math.floor(minY / 2)); yy <= Math.min(rows - 1, Math.floor(maxY / 2)); yy++) {
      const wy = yy * 2 + 1;
      xs.length = 0;
      for (let i = 0; i < NP; i++) {
        const j = (i + 1) % NP;
        if ((y[i] <= wy) !== (y[j] <= wy)) xs.push(x[i] + ((wy - y[i]) / (y[j] - y[i])) * (x[j] - x[i]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let xx = Math.round(xs[k]); xx < Math.round(xs[k + 1]); xx++) {
          const edge = xx === Math.round(xs[k]) || xx === Math.round(xs[k + 1]) - 1;
          const u = (xx + 0.5 - cx) / ((maxX - minX) / 2 + 0.1), v = (wy - cy) / ((maxY - minY) / 2 + 0.1);
          const l = clamp(0.7 - u * 0.35 - v * 0.45 - (u * u + v * v) * 0.25);
          const spec = Math.hypot(u + 0.42, v + 0.5) < 0.18;
          g.set(xx, yy, edge ? "█" : spec ? "█" : l > 0.55 ? "▓" : "▒", edge ? K("rim", 1) : spec ? K("jelly", 7) : K("jelly", Math.min(6, Math.floor(l * 7))));
        }
      }
    }
    // eyes follow the body
    const ey = Math.round((cy - (maxY - minY) * 0.12) / 2), ex = Math.round(cx), sp = Math.max(2, Math.round((maxX - minX) * 0.16));
    const look = vx[0] > 3 ? 1 : vx[0] < -3 ? -1 : 0;
    for (const s of [-1, 1]) {
      g.set(ex + s * sp, ey, "●", K("eye", 0));
      g.set(ex + s * sp + (look || 0), ey, look ? "•" : "●", K("eye", look ? 1 : 0));
      if (!look) g.set(ex + s * sp, ey, "•", K("eye", 1));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lissajous":()=>{
/* lissajous: an oscilloscope tracing Lissajous figures that morph as the phase drifts and the frequency ratio steps. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#020604", "#04100a", "#081a10"], 3));
add("grid", ["#0c2a18", "#164a2a", "#2a7a44"]);
add("beam", gradient(["#0a3a1a", "#1a7a34", "#2ec456", "#7aff9a", "#d8ffe0", "#ffffff"], 12));
add("ui", ["#2a7a44", "#7aff9a"]);

const meta = {
  slug: "lissajous",
  name: "Lissajous Scope",
  category: "motion-lab",
  note: "A green oscilloscope traces Lissajous figures, the curves twisting as the phase drifts and snapping to a new frequency ratio every few seconds.",
  tags: ["oscilloscope", "lissajous", "harmonics", "retro", "loader", "terminal"],
  cols: 80, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const RATIOS = [[1, 2], [3, 2], [1, 1], [3, 4], [2, 3], [1, 3], [5, 4], [4, 3]];
const HOLD = 6;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 2, Y0 = 1, W = cols - 4, H = rows - 4;
  const cx = X0 + W / 2, cy = Y0 + H / 2;
  const top = new Float32Array(cols * rows), bot = new Float32Array(cols * rows);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = 0.6 - Math.hypot((x - cx) / W, (y - cy) / H) * 0.9;
      g.set(x, y, "░", K("bg", Math.max(0, Math.min(2, Math.floor(v * 3)))));
    }
    // graticule
    for (let y = Y0; y <= Y0 + H; y++) for (let x = X0; x <= X0 + W; x++) {
      const gx = (x - X0) % 8 === 0, gy = (y - Y0) % 4 === 0;
      const axis = Math.abs(x - cx) < 0.5 || Math.abs(y - cy) < 0.5;
      if (gx && gy) g.set(x, y, "┼", K("grid", axis ? 2 : 1));
      else if (axis) g.set(x, y, Math.abs(y - cy) < 0.5 ? "─" : "│", K("grid", 1));
      else if (gx || gy) g.set(x, y, "·", K("grid", 0));
    }
    g.box(X0 - 1, Y0 - 1, W + 3, H + 3, "round", K("grid", 2));
    // beam: accumulate hits, with a dimmer echo of the curve a moment ago for phosphor persistence
    const k = Math.floor(t / HOLD) % RATIOS.length;
    const [a, b] = RATIOS[k];
    const fadeIn = clamp(((t % HOLD) / HOLD) * 8);
    top.fill(0); bot.fill(0);
    for (const [lag, wgt] of [[0.3, 0.35], [0.15, 0.6], [0, 1]]) {
      const d = (t - lag) * 0.55;
      const N = 2400;
      for (let i = 0; i < N; i++) {
        const s = (i / N) * TAU;
        const x = cx + Math.sin(a * s + d) * (W / 2 - 1), y = cy + Math.sin(b * s) * (H / 2 - 0.25);
        const xi = Math.floor(x), yi = Math.floor(y);
        if (xi < 0 || yi < 0 || xi >= cols || yi >= rows) continue;
        const j = xi + yi * cols;
        if (y - yi < 0.5) { if (wgt > top[j]) top[j] = wgt; } else if (wgt > bot[j]) bot[j] = wgt;
      }
    }
    for (let i = 0; i < cols * rows; i++) {
      const u = top[i], l = bot[i];
      if (!u && !l) continue;
      const v = Math.max(u, l) * fadeIn;
      if (v < 0.05) continue;
      g.ch[i] = u && l ? "█" : u ? "▀" : "▄";
      g.co[i] = K("beam", Math.min(11, Math.floor(1 + v * 10.9)));
    }
    g.text(X0 + 1, rows - 1, ` X:Y = ${a}:${b} `, K("ui", 1));
    g.text(cols - 20, rows - 1, ` phase ${(((t * 0.55 * 180) / Math.PI) % 360).toFixed(0).padStart(3)}° `, K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"magnet-field-lines":()=>{
/* magnet-field-lines: iron filings and traced field lines around two bar magnets, one slowly turning so the field reconnects. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("fil", gradient(["#161c2a", "#222e44", "#32445e", "#4a6280", "#6a88a6", "#98b4cc"], 6));
add("line", gradient(["#2a5a7a", "#3a8ab0", "#5ac0e0", "#a8ecff"], 4));
add("flow", ["#ffffff", "#fff0a0"]);
add("north", ["#a01e24", "#e03a3a", "#ffd0d0"]);
add("south", ["#1e3a9a", "#3a6ae0", "#d0e0ff"]);
add("bg", ["#06080e"]);

const meta = {
  slug: "magnet-field-lines",
  name: "Magnetic Field Lines",
  category: "motion-lab",
  note: "Iron filings and traced field lines wrap around two bar magnets, one slowly turning so the field lines swing, stretch and reconnect between the poles.",
  tags: ["magnetism", "field", "science", "education", "simulation", "hero"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const DIRS = ["─", "╱", "│", "╲"];
const HALF = 7, NSEED = 14, P = 24;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2;
  const q = new Float32Array(4), qx = new Float32Array(4), qy = new Float32Array(4);
  const mags = [[W * 0.3, H * 0.5, 0], [W * 0.7, H * 0.5, 0]];
  const field = (x, y) => {
    let fx = 0, fy = 0;
    for (let k = 0; k < 4; k++) {
      const dx = x - qx[k], dy = y - qy[k], d2 = dx * dx + dy * dy + 0.6;
      fx += (q[k] * dx) / d2; fy += (q[k] * dy) / d2;
    }
    return [fx, fy];
  };
  const pts = [];
  return (t) => {
    mags[1][2] = Math.PI + (t / P) * TAU; // the right magnet turns once per cycle
    mags[0][2] = Math.sin((t / P) * TAU) * 0.25;
    for (let m = 0; m < 2; m++) {
      const [cx, cy, a] = mags[m];
      const ux = Math.cos(a), uy = Math.sin(a);
      qx[m * 2] = cx + ux * HALF; qy[m * 2] = cy + uy * HALF * 0.9; q[m * 2] = 1; // north
      qx[m * 2 + 1] = cx - ux * HALF; qy[m * 2 + 1] = cy - uy * HALF * 0.9; q[m * 2 + 1] = -1; // south
    }
    // iron filings everywhere, aligned with the local field
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const [fx, fy] = field(x + 0.5, y * 2 + 1);
      const s = Math.hypot(fx, fy);
      const lv = clamp(Math.log(1 + s * 9) / 2.2);
      const ang = Math.atan2(-fy, fx);
      const ch = (x + y * 3) % 4 === 0 ? "·" : DIRS[((Math.round(ang / (Math.PI / 4)) % 4) + 4) % 4];
      g.set(x, y, lv < 0.08 ? "·" : ch, lv < 0.08 ? K("bg", 0) : K("fil", Math.min(5, Math.floor(lv * 6))));
    }
    // traced field lines from each north pole, with pulses flowing N to S
    const flowPh = (t * 8) % 14;
    for (let m = 0; m < 2; m++) {
      const nx0 = qx[m * 2], ny0 = qy[m * 2];
      for (let s = 0; s < NSEED; s++) {
        const a = (s / NSEED) * TAU + 0.11;
        let x = nx0 + Math.cos(a) * 1.4, y = ny0 + Math.sin(a) * 1.4;
        pts.length = 0;
        for (let k = 0; k < 360; k++) {
          const [fx, fy] = field(x, y);
          const l = Math.hypot(fx, fy) || 1e-6;
          x += (fx / l) * 0.7; y += (fy / l) * 0.7;
          if (x < -4 || y < -4 || x > W + 4 || y > H + 4) break;
          pts.push(x, y);
          if (Math.hypot(x - qx[1], y - qy[1]) < 1.2 || Math.hypot(x - qx[3], y - qy[3]) < 1.2) break;
        }
        const np = pts.length / 2;
        for (let k = 0; k < np; k++) {
          const px = pts[k * 2], py = pts[k * 2 + 1] / 2;
          const pulse = ((k - flowPh) % 14 + 14) % 14 < 1;
          if (pulse) { g.set(px, py, "●", K("flow", m)); continue; }
          if (k % 2) continue;
          const [fx, fy] = field(pts[k * 2], pts[k * 2 + 1]);
          const s2 = Math.hypot(fx, fy);
          g.set(px, py, "•", K("line", Math.min(3, Math.floor(clamp(Math.log(1 + s2 * 6) / 1.6) * 4))));
        }
      }
    }
    // magnet bodies
    for (let m = 0; m < 2; m++) {
      const [cx, cy, a] = mags[m];
      const ux = Math.cos(a), uy = Math.sin(a);
      for (let y = Math.floor((cy - 12) / 2); y <= (cy + 12) / 2; y++) for (let x = Math.floor(cx - 12); x <= cx + 12; x++) {
        const dx = x + 0.5 - cx, dy = y * 2 + 1 - cy;
        const along = dx * ux + dy * uy, across = -dx * uy + dy * ux;
        if (Math.abs(along) > HALF + 0.6 || Math.abs(across) > 2.6) continue;
        const pole = along > 0 ? "north" : "south";
        const edge = Math.abs(across) > 1.6;
        g.set(x, y, "█", K(pole, edge ? 0 : 1));
      }
      const lx = cx + ux * HALF * 0.55, ly = (cy + uy * HALF * 0.55) / 2;
      const sx = cx - ux * HALF * 0.55, sy = (cy - uy * HALF * 0.55) / 2;
      g.set(lx, ly, "N", K("north", 2)); g.set(sx, sy, "S", K("south", 2));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"newtons-cradle":()=>{
/* newtons-cradle: five chrome balls passing momentum down the line, one ball then two at a time. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#06070c", "#0c0f1a", "#141a2a", "#1c2438"], 6));
add("chrome", gradient(["#14161e", "#2e3444", "#5a6478", "#8e98ae", "#c4ccdc", "#eef2f8", "#ffffff"], 12));
add("frame", ["#4a5060", "#8a92a4", "#c8ced8"]);
add("wood", gradient(["#2a1608", "#5a3414", "#8a5a2a", "#b07a40"], 5));
add("str", ["#5a6274", "#8a92a6"]);
add("shadow", ["#120a04", "#1e1208"]);

const meta = {
  slug: "newtons-cradle",
  name: "Newtons Cradle",
  category: "motion-lab",
  note: "Five chrome balls on a frame pass momentum down the line, first one ball at a time and then two.",
  tags: ["momentum", "pendulum", "desk-toy", "physics", "loader", "hero"],
  cols: 92, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, top = 2, LEN = 15, RB = 5, SP = 10;
  const PER = 1.5;                   // seconds per full swing cycle
  const AMP = 0.5;
  const L = [-0.5, -0.6, 0.62];
  const ball = (bx, by) => {
    const ry = RB / 2;
    for (let y = Math.floor(by - ry - 1); y <= by + ry + 1; y++)
      for (let x = Math.floor(bx - RB - 1); x <= bx + RB + 1; x++) {
        const nx = (x + 0.5 - bx) / RB, ny = (y + 0.5 - by) / ry;
        const q = nx * nx + ny * ny;
        if (q > 1) continue;
        const nz = Math.sqrt(1 - q);
        const d = nx * L[0] + ny * L[1] + nz * L[2];
        const spec = Math.pow(clamp(d), 18);
        const env = 0.25 + 0.35 * clamp(-ny) + 0.25 * nz;    // fake environment reflection, bright above
        const v = clamp(env * 0.8 + d * 0.3 + spec * 0.9);
        g.set(x, y, v > 0.3 ? "█" : "▓", K("chrome", Math.min(11, Math.floor(v * 12))));
      }
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.3 + 0.6 * Math.exp(-Math.hypot((x - cx) / 2.5, y - 12) / 12));
      g.set(x, y, v > 0.5 ? "▒" : "░", K("bg", Math.min(5, Math.floor(v * 6))));
    }
    const ph = (t / PER) * TAU;
    const s = Math.sin(ph);
    const two = Math.floor(t / (PER * 4) + 0.75) % 2 === 1;
    const th = [0, 0, 0, 0, 0];
    if (s > 0) { th[4] = AMP * s; if (two) th[3] = AMP * s; }
    else { th[0] = AMP * s; if (two) th[1] = AMP * s; }
    // base board and frame
    const by = top + LEN + 5;
    for (let y = by; y < rows; y++) for (let x = 2; x < cols - 2; x++) {
      const edge = y === by;
      g.set(x, y, edge ? "▄" : "█", K("wood", edge ? 3 : Math.max(0, 3 - (y - by))));
    }
    for (let y = top; y < by; y++) { g.set(4, y, "║", K("frame", 1)); g.set(cols - 5, y, "║", K("frame", 1)); }
    g.hline(4, cols - 5, top, "═", K("frame", 2));
    g.set(4, top, "╔", K("frame", 2)); g.set(cols - 5, top, "╗", K("frame", 2));
    // shadows on the base
    for (let i = 0; i < 5; i++) {
      const px = cx + (i - 2) * SP;
      const sx = px + Math.sin(th[i]) * LEN * 2;
      g.text(Math.round(sx - 4), by + 1, "▀▀▀▀▀▀▀▀", K("shadow", 1));
    }
    for (let i = 0; i < 5; i++) {
      const px = cx + (i - 2) * SP;
      const bx = px + Math.sin(th[i]) * LEN * 2, byy = top + Math.cos(th[i]) * LEN;
      // two strings in a V, seen from the front they converge on the ball
      const n = Math.ceil(byy - top), slope = (bx - px) / Math.max(1, n);
      for (let j = 1; j <= n; j++) {
        const x = px + (bx - px) * (j / n);
        g.set(x, top + j, Math.abs(slope) < 0.35 ? "│" : slope > 0 ? "╲" : "╱", K("str", j > n / 2 ? 1 : 0));
      }
      g.set(px, top, "┬", K("frame", 2));
      ball(bx, byy + RB * 0.5);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"orbital-gravity":()=>{
/* orbital-gravity: three equal stars chasing each other along a figure-eight orbit over their gravity well contours. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("field", gradient(["#05060e", "#0a0e22", "#121a3a", "#1c2a56", "#2a3e74"], 8));
add("line", gradient(["#1e2a52", "#3a5294", "#6a8ad0"], 3));
add("b0", gradient(["#5a1a0a", "#c8501a", "#ffa040", "#fff0c0"], 6));
add("b1", gradient(["#0a2a5a", "#1a6ad0", "#5ab8ff", "#e0f6ff"], 6));
add("b2", gradient(["#3a0a4a", "#9a2ab0", "#e070ff", "#ffe0ff"], 6));
add("ui", ["#5a6478", "#a8b0c0"]);

const meta = {
  slug: "orbital-gravity",
  name: "Three Body Orbit",
  category: "motion-lab",
  note: "Three equal stars chase each other around the famous figure-eight solution of the three-body problem, integrated live over glowing gravity contours.",
  tags: ["gravity", "orbit", "three-body", "simulation", "physics", "hero"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const PER = 6.32591398, DT = 1 / 600, SPEED = 0.75, TR = 520;
const X0 = [[0.97000436, -0.24308753], [-0.97000436, 0.24308753], [0, 0]];
const V3 = [-0.93240737, -0.86473146];
const V0 = [[-V3[0] / 2, -V3[1] / 2], [-V3[0] / 2, -V3[1] / 2], V3];

function acc(p) {
  const a = [[0, 0], [0, 0], [0, 0]];
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
    const dx = p[j][0] - p[i][0], dy = p[j][1] - p[i][1];
    const r2 = dx * dx + dy * dy, inv = 1 / (r2 * Math.sqrt(r2));
    a[i][0] += dx * inv; a[i][1] += dy * inv; a[j][0] -= dx * inv; a[j][1] -= dy * inv;
  }
  return a;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2, S = 36;
  // integrate one full period once with velocity Verlet and keep every step; the orbit is periodic
  const NS = Math.ceil(PER / DT);
  const tab = new Float32Array(NS * 6);
  {
    const p = X0.map((q) => q.slice()), v = V0.map((q) => q.slice());
    let a = acc(p);
    for (let n = 0; n < NS; n++) {
      for (let i = 0; i < 3; i++) { tab[n * 6 + i * 2] = p[i][0]; tab[n * 6 + i * 2 + 1] = p[i][1]; }
      for (let i = 0; i < 3; i++) { v[i][0] += a[i][0] * DT / 2; v[i][1] += a[i][1] * DT / 2; p[i][0] += v[i][0] * DT; p[i][1] += v[i][1] * DT; }
      a = acc(p);
      for (let i = 0; i < 3; i++) { v[i][0] += a[i][0] * DT / 2; v[i][1] += a[i][1] * DT / 2; }
    }
  }
  const at = (n, i) => { const k = ((n % NS) + NS) % NS; return [tab[k * 6 + i * 2], tab[k * 6 + i * 2 + 1]]; };
  const scr = (x, y) => [cx + x * S, cy - y * S * 0.5 * 1.4];
  return (t) => {
    const lt = (t * SPEED) % PER;
    const n = Math.floor(lt / DT);
    const p = [0, 1, 2].map((i) => at(n, i));
    g.clear();
    // gravitational potential, shaded with contour lines
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const wx = (x + 0.5 - cx) / S, wy = -(y + 0.5 - cy) / (S * 0.7);
      let phi = 0;
      for (let i = 0; i < 3; i++) phi += 1 / Math.sqrt((wx - p[i][0]) ** 2 + (wy - p[i][1]) ** 2 + 0.004);
      const lv = Math.log(phi);
      const c = (lv * 4) % 1;
      const v = clamp((lv - 0.6) * 0.38);
      if (c < 0.12 && v > 0.1) g.set(x, y, "·", K("line", Math.min(2, Math.floor(v * 3))));
      else g.set(x, y, v > 0.62 ? "▓" : v > 0.3 ? "▒" : "░", K("field", Math.min(7, Math.floor(v * 8))));
    }
    // trails
    for (let i = 0; i < 3; i++) {
      for (let s = TR - 1; s >= 1; s--) {
        const f = s / TR;
        if (f > 0.55) continue;
        const [x, y] = scr(...at(n - s * 4, i));
        g.set(x, y, f < 0.08 ? "█" : f < 0.2 ? "▓" : f < 0.38 ? "▒" : "░", K("b" + i, Math.max(0, 4 - Math.floor(f * 9))));
      }
    }
    // the bodies
    for (let i = 0; i < 3; i++) {
      const [x, y] = scr(p[i][0], p[i][1]);
      const X = Math.round(x), Y = Math.round(y);
      g.text(X - 2, Y, "▐███▌", K("b" + i, 4));
      g.text(X - 1, Y - 1, "▄█▄", K("b" + i, 3));
      g.text(X - 1, Y + 1, "▀█▀", K("b" + i, 3));
      g.set(X, Y, "█", K("b" + i, 5));
    }
    g.text(2, rows - 1, `figure-eight · T = ${PER.toFixed(3)} · t = ${lt.toFixed(2)}`, K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pendulum-wave":()=>{
/* pendulum-wave: a row of pendulums with tuned lengths drifting in and out of phase, making snakes and waves. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#0a0c16", "#10142a", "#161c38", "#1e2646"], 4));
add("bar", ["#3a3f4e", "#8a92a4", "#d0d6e2"]);
add("str", ["#3e465e", "#6a7490"]);
add("bob", gradient(["#ff5a6a", "#ff9a3a", "#ffd23a", "#7ee787", "#3ad0c8", "#58a6ff", "#a07aff", "#ff6ad0"], 16));
add("hi", ["#ffffff"]);
add("shadow", ["#1c2030", "#262c40"]);
add("ui", ["#5a6478", "#8b949e"]);

const meta = {
  slug: "pendulum-wave",
  name: "Pendulum Wave",
  category: "motion-lab",
  note: "Fifteen pendulums with carefully tuned lengths swing in and out of phase, forming travelling waves, snakes and chaos before realigning.",
  tags: ["pendulum", "waves", "harmonics", "physics", "hero", "loader"],
  cols: 90, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const N = 15, CYCLE = 36, BASE = 24;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const top = 3, x0 = 10, dx = (cols - 20) / (N - 1);
  const EL = 0.7;                  // camera looks down 40 degrees, swings move toward and away from it
  const ce = Math.cos(EL), se = Math.sin(EL);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = (y / rows) * 0.8 + ((x * 7 + y * 13) % 5 === 0 ? 0.15 : 0);
      g.set(x, y, (x + y) % 2 ? "░" : " ", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    const lt = t % CYCLE;
    // the frame
    g.hline(x0 - 6, cols - x0 + 5, top, "═", K("bar", 1));
    g.set(x0 - 7, top, "╔", K("bar", 1)); g.set(cols - x0 + 6, top, "╗", K("bar", 1));
    for (let y = top + 1; y < rows - 2; y++) { g.set(x0 - 7, y, "║", K("bar", 0)); g.set(cols - x0 + 6, y, "║", K("bar", 0)); }
    g.hline(x0 - 9, cols - x0 + 8, rows - 2, "▀", K("bar", 0));
    const bobs = [];
    for (let i = 0; i < N; i++) {
      const f = (BASE + i) / CYCLE;          // oscillations per second
      const len = Math.pow(BASE / (BASE + i), 2);
      const L = 22 * len;                     // rows of string at rest
      const th = 0.5 * Math.cos(TAU * f * lt);
      const sx = x0 + i * dx;
      const down = L * Math.cos(th), out = L * Math.sin(th);
      const by = top + down * ce + out * se;
      const bx = sx + out * 0.12 * (sx - cols / 2) / (cols / 2);
      bobs.push([sx, bx, by, th, i, out]);
    }
    // shadows on the floor show the swing direction
    for (const [sx, , , , , out] of bobs) g.text(Math.round(sx + out * 0.1) - 1, rows - 3, "▁▁▁", K("shadow", out > 0 ? 1 : 0));
    for (const [sx, bx, by] of bobs) {
      const steps = Math.ceil(by - top);
      for (let j = 1; j < steps; j++) g.set(sx + ((bx - sx) * j) / steps, top + j, "│", K("str", j > steps - 3 ? 1 : 0));
      g.set(sx, top, "┬", K("bar", 2));
    }
    // nearer bobs drawn bigger and later
    bobs.sort((a, b) => a[5] - b[5]);
    for (const [, bx, by, , i, out] of bobs) {
      const c = K("bob", Math.min(15, Math.floor((i / (N - 1)) * 15)));
      const x0 = Math.round(bx) - 2, y0 = Math.round(by - 0.5);
      g.text(x0, y0, "▄██▄", c);
      g.text(x0, y0 + 1, "▀██▀", c);
      g.set(x0 + 1, y0, "▄", K("hi", 0));
    }
    const sec = lt.toFixed(1).padStart(4);
    g.text(cols - 22, rows - 1, `t = ${sec}s / ${CYCLE}s`, K("ui", 1));
    g.text(2, rows - 1, "pendulum wave · 15 bobs", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"projectile-arc":()=>{
/* projectile-arc: a cannon fires at four angles, each shot tracing its parabola across a field. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#16244a", "#24407a", "#3a64a8", "#6a94cc", "#a8c8e8"], 10));
add("hill", ["#1e3a3a", "#2a4e48"]);
add("grass", ["#1e5a1e", "#3a8a2a", "#6ab84a"]);
add("dirt", gradient(["#2a1a0e", "#4a3018", "#6a4628"], 3));
add("shot", ["#ffd23a", "#ff7a4a", "#ff5ab0", "#7ae0ff"]);
add("iron", ["#1a1c22", "#4a4e58", "#9aa0ae"]);
add("wheel", ["#5a3a1a", "#9a6a3a"]);
add("smoke", gradient(["#5a5e6a", "#a8acb6", "#e6e8ee"], 4));
add("ui", ["#c8d0e0", "#ffffff"]);

const meta = {
  slug: "projectile-arc",
  name: "Projectile Arcs",
  category: "motion-lab",
  note: "A cannon fires the same charge at four angles, and each ball traces its true parabola so you can compare their heights and ranges.",
  tags: ["projectile", "parabola", "gravity", "cannon", "physics", "readme"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const ANG = [25, 45, 60, 75], GRAV = 30, V0 = 47, SHOT = 3.8;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const GY = rows - 4, CX = 7, CY = GY - 1;
  const hills = Array.from({ length: cols }, (_, x) => Math.round(GY - 3 - 3 * fbm(x * 0.05, 4, 3, 2)));
  const pos = (k, tt) => {
    const a = (ANG[k] * Math.PI) / 180;
    const x = V0 * Math.cos(a) * tt, h = V0 * Math.sin(a) * tt - 0.5 * GRAV * tt * tt;
    return [CX + 3 + x, CY - h / 2, h];
  };
  const flight = (k) => (2 * V0 * Math.sin((ANG[k] * Math.PI) / 180)) / GRAV;
  return (t) => {
    g.clear();
    const lt = t % (SHOT * ANG.length);
    const cur = Math.floor(lt / SHOT), st = lt - cur * SHOT;
    for (let y = 0; y < GY; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.15 + (y / GY) * 0.8 + (fbm(x * 0.04 + t * 0.03, y * 0.15, 3, 5) - 0.5) * 0.3);
      g.set(x, y, v > 0.55 ? "▒" : "░", K("sky", Math.min(9, Math.floor(v * 10))));
      if (y >= hills[x]) g.set(x, y, "▓", K("hill", y === hills[x] ? 1 : 0));
    }
    for (let x = 0; x < cols; x++) {
      g.set(x, GY, "▀", K("grass", (x * 7) % 3));
      for (let y = GY + 1; y < rows; y++) g.set(x, y, (x + y) % 3 ? "█" : "▓", K("dirt", Math.min(2, y - GY - 1)));
    }
    // distance marks
    for (let m = 1; m * 10 + CX + 3 < cols - 1; m++) {
      const x = CX + 3 + m * 10;
      g.set(x, GY + 1, "┴", K("ui", 0));
      g.text(x - 1, GY + 2, String(m * 10).padStart(2), K("ui", 0));
    }
    // trails of every shot fired so far this round
    for (let k = 0; k <= cur; k++) {
      const T = flight(k);
      const end = k < cur ? T : Math.min(T, st);
      for (let tt = 0; tt <= end; tt += 0.02) {
        const [x, y] = pos(k, tt);
        g.set(x, y, y - Math.floor(y) < 0.5 ? "▀" : "▄", K("shot", k));
      }
      if (end >= T) {
        const [lx] = pos(k, T);
        g.text(Math.round(lx) - 1, GY - 1, `${ANG[k]}°`, K("shot", k));
        const [, ay] = pos(k, T / 2);
        g.set(Math.round(lx / 2 + (CX + 3) / 2), Math.round(ay) - 1, "▼", K("shot", k));
      }
    }
    // the current ball, and its impact puff
    const T = flight(cur);
    if (st < T) {
      const [x, y] = pos(cur, st);
      g.set(x, y, "●", K("iron", 2));
    } else if (st < T + 0.7) {
      const [lx] = pos(cur, T);
      const p = (st - T) / 0.7;
      const r = 1 + p * 4;
      for (let i = -r; i <= r; i++) g.set(lx + i, GY - 1 - Math.round((1 - Math.abs(i) / r) * 1.5 * (1 - p)), p < 0.5 ? "▒" : "░", K("smoke", Math.min(3, Math.floor((1 - p) * 4))));
    }
    // cannon: barrel at the current angle on a wheeled carriage
    const a = (ANG[cur] * Math.PI) / 180;
    for (let i = 0; i <= 5; i++) {
      const x = CX + Math.cos(a) * i * 1.1, y = CY - 1 - (Math.sin(a) * i * 1.1) / 2;
      g.set(x, y, "█", K("iron", i > 4 ? 0 : 1));
      g.set(x + 1, y, "▌", K("iron", 1));
    }
    g.text(CX - 2, CY, "▟██▙", K("wheel", 0));
    g.set(CX - 1, CY, "◆", K("wheel", 1));
    // muzzle flash and smoke right after firing
    if (st < 0.5) {
      const mx = CX + Math.cos(a) * 7, my = CY - 1 - (Math.sin(a) * 7) / 2;
      const r = 1 + st * 6;
      for (let j = -1; j <= 1; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) / r + Math.abs(j) < 1.2) g.set(mx + i, my + j, st < 0.12 ? "█" : "▒", st < 0.12 ? K("shot", 0) : K("smoke", 2));
    }
    g.text(cols - 26, 1, ` angle ${String(ANG[cur]).padStart(2)}°  v ${V0} m/s `, K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ripple-pond":()=>{
/* ripple-pond: raindrops falling into a still pond, each spreading circular ripples that cross and fade. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("water", gradient(["#021018", "#04202e", "#0a3446", "#12505e", "#1e6e78", "#3a9298", "#7ac4c4", "#d8f6f2"], 16));
add("pad", gradient(["#0a2a0e", "#1e5a1e", "#3a8a2e", "#7ab84a"], 4));
add("flower", ["#ff9ac8", "#ffe0ee"]);
add("drop", ["#bfefff", "#ffffff"]);

const meta = {
  slug: "ripple-pond",
  name: "Ripple Pond",
  category: "motion-lab",
  note: "Drops fall into a still pond between lily pads, and their circular ripples spread, cross and fade.",
  tags: ["ripples", "water", "rain", "pond", "calm", "wallpaper"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";
const hash = (i, s) => { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ s; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const GAP = 0.6, LIFE = 4.5, V = 9, KW = 1.3;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const pads = [[14, 7, 7], [80, 25, 8], [70, 6, 5], [22, 27, 6]];
  const base = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) base[x + y * cols] = fbm(x * 0.05, y * 0.12, 3, 5);
  const dropAt = (i) => [8 + hash(i, 1) * (cols - 16), (3 + hash(i, 2) * (rows - 6)) * 2, i * GAP + hash(i, 3) * 0.4, 0.6 + hash(i, 4) * 0.6];
  return (t) => {
    g.clear();
    const live = [];
    const i1 = Math.floor(t / GAP);
    for (let i = i1 - Math.ceil(LIFE / GAP) - 1; i <= i1 + 1; i++) {
      const d = dropAt(i);
      const age = t - d[2];
      if (age >= 0 && age < LIFE) live.push([d[0], d[1], age, d[3]]);
    }
    const h = (px, py) => {
      let s = 0;
      for (const [dx, dy, age, a] of live) {
        const r = Math.hypot(px - dx, py - dy);
        const front = V * age;
        const u = r - front;
        if (u > 2 || u < -14) continue;
        const env = Math.exp(-(((u + 4) / 5) ** 2)) * Math.exp(-age * 0.7) * a;
        s += env * Math.sin(u * KW) / Math.sqrt(1 + r * 0.12);
      }
      return s;
    };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const px = x + 0.5, py = (y + 0.5) * 2;
      const h0 = h(px, py), hx = h(px + 1, py), hy = h(px, py + 2);
      const slope = (h0 - hx) * 0.8 + (h0 - hy) * 1.1;
      const b = base[x + y * cols];
      const v = clamp(0.38 + (b - 0.5) * 0.35 + (y / rows) * 0.12 + slope * 0.9);
      const spec = slope > 0.45 ? 1 : 0;
      g.set(x, y, spec ? "▓" : SH[Math.min(2, Math.floor(v * 3.2))], K("water", Math.min(15, Math.floor(v * 16) + spec * 2)));
    }
    // lily pads bob on the swell
    for (const [px, py, pr] of pads) {
      const bob = h(px, py * 2) * 0.5;
      for (let y = Math.floor(py - pr / 2); y <= py + pr / 2; y++) for (let x = Math.floor(px - pr); x <= px + pr; x++) {
        const nx = (x + 0.5 - px) / pr, ny = (y + 0.5 - py - bob) / (pr / 2);
        const q = nx * nx + ny * ny;
        if (q > 1) continue;
        const notch = Math.atan2(ny, nx);
        if (notch > 0.2 && notch < 0.75 && q > 0.05) continue;
        const v = clamp(0.4 + (1 - q) * 0.5 - ny * 0.25);
        g.set(x, y, q > 0.8 ? "▓" : "█", K("pad", Math.min(3, Math.floor(v * 4))));
      }
    }
    g.set(pads[1][0] - 2, pads[1][1] - 1, "▲", K("flower", 0));
    g.set(pads[1][0] - 1, pads[1][1] - 1, "●", K("flower", 1));
    g.set(pads[1][0], pads[1][1] - 1, "▲", K("flower", 0));
    // falling drops just before they hit, and the splash
    for (let i = i1 - 1; i <= i1 + 2; i++) {
      const [dx, dy, ti] = dropAt(i);
      const pre = ti - t;
      if (pre > 0 && pre < 0.35) {
        const y = dy / 2 - pre * 30;
        g.set(dx, y, "│", K("drop", 0)); g.set(dx, y + 1, "•", K("drop", 1));
      } else if (pre <= 0 && pre > -0.18) {
        g.set(dx, dy / 2, "*", K("drop", 1)); g.set(dx - 1, dy / 2 - 1, "'", K("drop", 0)); g.set(dx + 1, dy / 2 - 1, "'", K("drop", 0));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rope-bridge":()=>{
/* rope-bridge: a plank rope bridge over a canyon sags and bounces under a hiker crossing it, simulated with Verlet ropes. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#1a2a5a", "#3a4a8a", "#7a6aa0", "#d08a8a", "#f0b07a"], 8));
add("far", ["#4a3a6a", "#5a4a7a"]);
add("rock", gradient(["#1a1010", "#2e1c16", "#4a2c20", "#6a3e2a", "#8a5638"], 5));
add("river", ["#1a4a6a", "#2a6a8a", "#8ac8e0"]);
add("plank", ["#5a3a1e", "#8a5a2e", "#b07a40"]);
add("rope", ["#c8a878", "#e8d0a0"]);
add("hiker", ["#e04a3a", "#2a2a3a", "#f0c8a0", "#3a5a8a"]);
add("grass", ["#3a5a2a", "#5a7a34"]);

const meta = {
  slug: "rope-bridge",
  name: "Rope Bridge Crossing",
  category: "motion-lab",
  note: "A hiker crosses a plank rope bridge over a canyon at dusk, the Verlet simulated deck sagging and bouncing under every step.",
  tags: ["rope", "verlet", "bridge", "simulation", "scene", "hero"],
  cols: 96, rows: 34, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const NN = 33, DT = 1 / 60, P = 14, CROSS = 11.5, GRAV = 40;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H = rows * 2;
  const LX = 17, RX = cols - 17, AY = 26;
  const rest = ((RX - LX) * 1.035) / (NN - 1);
  const x = new Float32Array(NN), y = new Float32Array(NN), ox = new Float32Array(NN), oy = new Float32Array(NN);
  let n = 0, cyc = -1;
  const reset = () => {
    for (let i = 0; i < NN; i++) {
      x[i] = ox[i] = LX + ((RX - LX) * i) / (NN - 1);
      y[i] = oy[i] = AY + Math.sin((Math.PI * i) / (NN - 1)) * 7;
    }
    n = 0;
  };
  const walker = (tt) => clamp((tt - 1) / CROSS);
  const step = () => {
    const tt = n * DT, s = walker(tt) * (NN - 1);
    const j = Math.floor(s), f = s - j;
    const walking = tt > 1 && tt < 1 + CROSS;
    const load = walking ? 55 + 30 * Math.abs(Math.sin(tt * 7.5)) : 0;
    for (let i = 1; i < NN - 1; i++) {
      let ay = GRAV;
      if (i === j) ay += load * (1 - f); else if (i === j + 1) ay += load * f;
      const vx = (x[i] - ox[i]) * 0.993, vy = (y[i] - oy[i]) * 0.993;
      ox[i] = x[i]; oy[i] = y[i];
      x[i] += vx; y[i] += vy + ay * DT * DT;
    }
    for (let it = 0; it < 24; it++) {
      for (let i = 0; i < NN - 1; i++) {
        const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.hypot(dx, dy) || 1e-6;
        const k = (d - rest) / d * 0.5;
        if (i > 0) { x[i] += dx * k; y[i] += dy * k; }
        if (i + 1 < NN - 1) { x[i + 1] -= dx * k; y[i + 1] -= dy * k; }
      }
    }
    n++;
  };
  // static scenery
  const bg = [];
  const cliffL = (yy) => LX + 1 + Math.max(0, (yy - AY / 2) * 0.12) + fbm(yy * 0.3, 1, 2, 3) * 3;
  const cliffR = (yy) => RX - 1 - Math.max(0, (yy - AY / 2) * 0.12) - fbm(yy * 0.3, 5, 2, 4) * 3;
  for (let yy = 0; yy < rows; yy++) for (let xx = 0; xx < cols; xx++) {
    const wy = yy * 2 + 1;
    const ridge = 15 + fbm(xx * 0.05, 2, 3, 9) * 6;
    if (wy >= AY && (xx < cliffL(yy) || xx > cliffR(yy))) {
      const top = wy < AY + 2;
      const n2 = fbm(xx * 0.2, yy * 0.4, 2, 6);
      bg.push(top ? ["▀", K("grass", (xx & 1))] : [n2 > 0.55 ? "▓" : n2 > 0.4 ? "▒" : "█", K("rock", Math.min(4, Math.floor(n2 * 4 + (yy - AY / 2) / 30 * 2)))]);
    } else if (yy >= rows - 3) {
      bg.push([(xx + yy) % 3 ? "≈" : "~", K("river", yy === rows - 3 ? 2 : (xx + yy) & 1)]);
    } else if (wy > AY + 8) {
      const n3 = fbm(xx * 0.15, yy * 0.3, 2, 12);
      bg.push([n3 > 0.55 ? "▒" : "▓", K("rock", n3 > 0.6 ? 1 : 0)]);
    } else if (wy > ridge + 14) {
      bg.push([wy > AY + 2 ? "▓" : "█", K("far", wy > AY ? 0 : 1)]);
    } else {
      bg.push([(xx * 3 + yy) % 4 ? "░" : "▒", K("sky", Math.min(7, Math.floor((yy / (rows * 0.6)) * 8)))]);
    }
  }
  return (t) => {
    const c = Math.floor(t / P), want = Math.floor((t - c * P) / DT);
    if (c !== cyc || want < n) { cyc = c; reset(); }
    while (n < want) step();
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    // hand ropes hang above the deck with a little more sag, tied to posts
    const rail = (i) => [x[i], (y[i] - 7 + Math.sin((Math.PI * i) / (NN - 1)) * 1.2) / 2];
    for (let i = 0; i < NN - 1; i++) {
      const [a, b] = rail(i), [c2, d] = rail(i + 1);
      g.line(a, b, c2, d, "─", K("rope", 0));
      if (i % 2 === 0) g.line(x[i], y[i] / 2 - 0.5, a, b + 0.5, "│", K("rope", 0));
    }
    for (const px of [LX, RX]) { for (let k = 0; k < 4; k++) g.set(px, AY / 2 - k, "█", K("plank", 0)); }
    // deck planks
    for (let i = 0; i < NN - 1; i++) {
      const sx = (x[i] + x[i + 1]) / 2, sy = (y[i] + y[i + 1]) / 2;
      const half = sy % 2 < 1;
      g.set(x[i], y[i] / 2, half ? "▀" : "▄", K("plank", i % 3 === 0 ? 2 : 1));
      g.set(sx, sy / 2, half ? "▀" : "▄", K("plank", 1));
    }
    // hiker
    const tt = t - c * P, w = walker(tt);
    const s = w * (NN - 1), j = Math.min(NN - 2, Math.floor(s)), f = s - j;
    const hx = x[j] + (x[j + 1] - x[j]) * f, hy = (y[j] + (y[j + 1] - y[j]) * f) / 2;
    const walking = tt > 1 && tt < 1 + CROSS, ph = Math.floor(tt * 7.5 / Math.PI) & 1;
    const fx = Math.round(hx), fy = Math.floor(hy);
    if (tt < P - 0.8) {
      g.set(fx, fy - 3, "●", K("hiker", 2));
      g.set(fx, fy - 2, "█", K("hiker", 0)); g.set(fx - 1, fy - 2, "▐", K("hiker", 1));
      g.set(fx + 1, fy - 2, walking ? (ph ? "\\" : "/") : "│", K("hiker", 2));
      g.text(fx - 1, fy - 1, walking ? (ph ? "/ \\" : " │ ") : " ║ ", K("hiker", 3));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spring-mass":()=>{
/* spring-mass: masses bouncing on coil springs, a light one, a heavy one and a coupled pair trading energy. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#0e1220", "#141a2c", "#1a2238", "#222c48"], 4));
add("bar", ["#3a4050", "#7a8294", "#c0c8d6"]);
add("coil", gradient(["#7a869e", "#b8c4d8", "#f0f4fa"], 3));
add("m0", ["#7a1a24", "#d0384a", "#ff8a96"]);
add("m1", ["#0e3a7a", "#2a72d8", "#8ac0ff"]);
add("m2", ["#0e5a3a", "#24a86a", "#8ae8b8"]);
add("m3", ["#6a4a0a", "#d89a1a", "#ffd878"]);
add("ruler", ["#3a4256", "#6a7488", "#a8b0c0"]);

const meta = {
  slug: "spring-mass",
  name: "Spring Mass",
  category: "motion-lab",
  note: "Masses bob on coil springs at their own natural frequencies, and a coupled pair passes its energy back and forth between two normal modes.",
  tags: ["spring", "oscillator", "harmonic", "physics", "loader", "readme"],
  cols: 84, rows: 34, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const TOP = 2;
  const PHI = (1 + Math.sqrt(5)) / 2;
  const spring = (x, y0, y1, turns, w, k) => {
    // one half-turn of wire per row, so the coil never aliases however far it stretches
    const ys = Math.ceil(y0), ye = Math.ceil(y1);
    for (let y = ys; y < ye; y++) {
      const odd = (y - ys) & 1;
      g.set(x - w, y, odd ? "┌" : "└", K("coil", Math.max(0, k - 1)));
      for (let i = 1 - w; i < w; i++) g.set(x + i, y, "─", K("coil", odd ? Math.max(0, k - 1) : k));
      g.set(x + w, y, odd ? "┘" : "┐", K("coil", k));
    }
  };
  const mass = (x, y, w, h, key, label) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const edge = i === 0 || j === 0;
      g.set(x - (w >> 1) + i, y + j, j === 0 ? "▄" : "█", K(key, edge ? 2 : i === w - 1 || j === h - 1 ? 0 : 1));
    }
    g.text(x - (label.length >> 1), y + (h >> 1), label, K(key, 2));
    g.set(x, y - 1, "┴", K("bar", 1));
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = 0.3 + 0.5 * Math.exp(-Math.abs(y - 14) / 14);
      g.set(x, y, (x + y) % 2 ? "░" : " ", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // ceiling bar
    g.hline(2, cols - 9, TOP - 1, "▄", K("bar", 1));
    g.hline(2, cols - 9, TOP, "▀", K("bar", 0));
    // a light mass, quick
    const y0 = 14 + 4.5 * Math.cos(t * 3.1);
    spring(12, TOP + 1, y0 - 1, 6, 3, 2);
    mass(12, y0, 11, 4, "m0", "1 kg");
    // a heavy mass, slow and deep
    const y1 = 17 + 5 * Math.cos(t * 1.9 + 1);
    spring(32, TOP + 1, y1 - 1, 7, 4, 2);
    mass(32, y1, 13, 5, "m1", "4 kg");
    // a coupled pair: two normal modes mixed, so the motion beats
    const w1 = 2.2 * Math.sqrt((3 - Math.sqrt(5)) / 2), w2 = 2.2 * Math.sqrt((3 + Math.sqrt(5)) / 2);
    const a = 2.6 * Math.cos(w1 * t), b = 1.6 * Math.cos(w2 * t + 0.4);
    const d1 = a + b, d2 = a * PHI - b / PHI;
    const ya = 10 + d1, yb = 22 + d2;
    spring(56, TOP + 1, ya - 1, 5, 3, 2);
    mass(56, ya, 11, 3, "m2", "1 kg");
    spring(56, ya + 3, yb - 1, 5, 3, 1);
    mass(56, yb, 11, 3, "m3", "1 kg");
    // ruler with centimetre ticks
    for (let y = TOP + 1; y < rows - 1; y++) {
      const major = (y - TOP) % 5 === 0;
      g.set(cols - 7, y, "│", K("ruler", 1));
      g.text(cols - 6, y, major ? "─" : "╴", K("ruler", major ? 2 : 0));
      if (major) g.text(cols - 4, y, String((y - TOP) * 2).padStart(2), K("ruler", 1));
    }
    // markers on the ruler follow each mass
    for (const [y, key] of [[y0 + 2, "m0"], [y1 + 2, "m1"], [ya + 1, "m2"], [yb + 1, "m3"]]) g.set(cols - 8, y, "▶", K(key, 2));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wave-interference":()=>{
/* wave-interference: two point sources sending out circular waves that add and cancel into an interference pattern. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("wave", gradient(["#02041a", "#081a52", "#0e3a8a", "#1a1e3e", "#147a9a", "#3ac8d8", "#bff8ff", "#ffffff"], 20));
add("src", ["#ffd23a", "#ffffff"]);
add("ui", ["#5a6478", "#c8d0e0"]);

const meta = {
  slug: "wave-interference",
  name: "Wave Interference",
  category: "motion-lab",
  note: "Two vibrating sources send out circular waves that reinforce and cancel, carving the classic fan of nodal lines as the sources drift apart.",
  tags: ["waves", "interference", "ripple", "physics", "wallpaper", "background"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2 - 2;
  const LAM = 6.5, k = TAU / LAM, W = 5.2;
  return (t) => {
    g.clear();
    const d = 11 + 6 * Math.sin(t * 0.25);
    const s1 = [cx - d, cy], s2 = [cx + d, cy];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const px = x + 0.5, py = (y + 0.5) * 2;
      const r1 = Math.hypot(px - s1[0], py - s1[1] * 2), r2 = Math.hypot(px - s2[0], py - s2[1] * 2);
      const a = Math.sin(k * r1 - W * t) / Math.sqrt(r1 * 0.15 + 1) + Math.sin(k * r2 - W * t) / Math.sqrt(r2 * 0.15 + 1);
      const v = clamp((a / 1.7 + 1) / 2);
      const m = Math.abs(a);
      g.set(x, y, SH[Math.min(3, Math.floor(m * 2.6))], K("wave", Math.min(19, Math.floor(v * 20))));
    }
    for (const [sx, sy] of [s1, s2]) {
      g.set(sx, sy, "●", K("src", 1));
      g.set(sx - 1, sy, "(", K("src", 0)); g.set(sx + 1, sy, ")", K("src", 0));
    }
    const label = ` wavelength ${LAM.toFixed(1)}  spacing ${(d * 2).toFixed(1)} `;
    g.text(cols - label.length - 1, rows - 1, label, K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
