// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"apollonian-gasket":()=>{
/* apollonian-gasket: an Apollonian gasket of shaded pearls, the camera gliding in toward a tangency point and back out. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const RAMPS = [
  ["#1a0a3a", "#3a1a7a", "#6a3ac0", "#a87af0", "#e8d8ff"],
  ["#0a2a3a", "#145a7a", "#2a9ac0", "#7ad8f0", "#e0faff"],
  ["#3a0a1a", "#7a1a3a", "#c03a6a", "#f08aa8", "#ffe0ea"],
  ["#2a2008", "#6a5014", "#b08a2a", "#f0c860", "#fff4d0"],
];
const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
RAMPS.forEach((r, i) => add("r" + i, gradient(r, 6)));
add("ring", ["#2a2a40", "#6a6a90"]);
add("gap", ["#05050a", "#0a0a14"]);

const meta = {
  slug: "apollonian-gasket",
  name: "Apollonian Gasket",
  category: "algorithms",
  note: "An Apollonian gasket of shaded pearls, every gap filled by smaller tangent circles, while the view glides in toward a tangency point and back out.",
  tags: ["fractal", "circles", "geometry", "zoom", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const SH = "░▒▓█";
const P = 24;

function gasket(minR) {
  // circles as [k, x, y, gen]; k is signed curvature, the outer circle has k = -1
  const out = [];
  const O = [-1, 0, 0, 0], A = [2, 0.5, 0, 1], B = [2, -0.5, 0, 1], C = [3, 0, 2 / 3, 2], D = [3, 0, -2 / 3, 2];
  out.push(A, B, C, D);
  const refl = (c1, c2, c3, old, gen) => {
    const k = 2 * (c1[0] + c2[0] + c3[0]) - old[0];
    const kx = 2 * (c1[0] * c1[1] + c2[0] * c2[1] + c3[0] * c3[1]) - old[0] * old[1];
    const ky = 2 * (c1[0] * c1[2] + c2[0] * c2[2] + c3[0] * c3[2]) - old[0] * old[2];
    return [k, kx / k, ky / k, gen];
  };
  const rec = (c1, c2, c3, old, depth) => {
    const n = refl(c1, c2, c3, old, depth);
    if (1 / n[0] < minR || out.length > 9000) return;
    out.push(n);
    rec(c1, c2, n, c3, depth + 1); rec(c1, c3, n, c2, depth + 1); rec(c2, c3, n, c1, depth + 1);
  };
  rec(O, A, C, B, 3); rec(O, B, C, A, 3); rec(A, B, C, O, 3);
  rec(O, A, D, B, 3); rec(O, B, D, A, 3); rec(A, B, D, O, 3);
  out.sort((a, b) => a[0] - b[0]);
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const C = gasket(0.0016);
  // zoom target: a small pearl tucked into a gap, surrounded by ever smaller ones
  let tx = 0, ty = 0, bd = 1e9;
  for (const [k, x, y] of C) {
    const r = 1 / k;
    if (r < 0.012 || r > 0.02) continue;
    const d = Math.hypot(x - 0.32, y - 0.42);
    if (d < bd) { bd = d; tx = x; ty = y; }
  }
  return (t) => {
    const ph = (1 - Math.cos((t / P) * TAU)) / 2;
    const zoom = Math.exp(ph * Math.log(26));
    const fx = tx * (1 - 1 / zoom), fy = ty * (1 - 1 / zoom);
    const rot = Math.sin((t / P) * TAU) * 0.5;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const S = rows * 0.49 * zoom; // world unit in rows (x doubles)
    g.clear(" ", " ");
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, (x + y) & 1 ? "·" : " ", K("gap", 1));
    for (let i = 0; i < C.length; i++) {
      const [k, wx, wy, gen] = C[i];
      const r = 1 / k;
      const rs = r * S;
      if (rs < 0.35) continue;
      const dx0 = wx - fx, dy0 = wy - fy;
      const sx = cols / 2 + (dx0 * cr - dy0 * sr) * S * 2, sy = rows / 2 + (dx0 * sr + dy0 * cr) * S;
      if (sx + rs * 2 < 0 || sx - rs * 2 > cols || sy + rs < 0 || sy - rs > rows) continue;
      const ramp = "r" + (gen % 4);
      const x0 = Math.max(0, Math.floor(sx - rs * 2)), x1 = Math.min(cols - 1, Math.ceil(sx + rs * 2));
      const y0 = Math.max(0, Math.floor(sy - rs)), y1 = Math.min(rows - 1, Math.ceil(sy + rs));
      if (rs < 0.8) { g.set(sx, sy, rs < 0.55 ? "•" : "●", K(ramp, 3)); continue; }
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - sx) / (rs * 2), v = (y + 0.5 - sy) / rs;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        // pearl shading lit from the upper left
        const z = Math.sqrt(1 - d2);
        const l = clamp(0.25 + 0.75 * (-u * 0.45 - v * 0.55 + z * 0.7));
        if (rs > 2 && 1 - Math.sqrt(d2) < 0.9 / rs) { g.set(x, y, "▒", K("ring", 1)); continue; }
        g.set(x, y, SH[Math.min(3, Math.floor(l * 4))], K(ramp, Math.min(5, Math.floor(l * 6))));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"boids-flock":()=>{
/* boids-flock: a top-down boids flock steering by separation, alignment and cohesion, scattering from a hunting hawk. */
const { Grid, palette, gradient, KEYS, rng, fbm, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("ground", gradient(["#08140e", "#0c1c12", "#102416", "#142c1a", "#18321e"], 5));
add("bird", ["#d8e8ff", "#ffffff", "#a8c8ff"]);
add("trail", gradient(["#2a5a6a", "#4a90a8", "#8ad0e8"], 3));
add("hawk", ["#ff5a3a", "#ffb04a"]);
add("htrail", ["#5a2a1a", "#8a3a1e"]);

const meta = {
  slug: "boids-flock",
  name: "Boids Over Meadow",
  category: "algorithms",
  note: "A top-down boids flock steers by separation, alignment and cohesion, splitting and regrouping whenever a hunting hawk dives through.",
  tags: ["boids", "flocking", "emergence", "simulation", "birds", "wallpaper"],
  cols: 96, rows: 34, fps: 30,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const NB = 110, DT = 1 / 30, PER = 60, TR = 7;
const ARW = ["→", "↗", "↑", "↖", "←", "↙", "↓", "↘"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2;
  const px = new Float32Array(NB), py = new Float32Array(NB), vx = new Float32Array(NB), vy = new Float32Array(NB);
  const tx = new Float32Array(NB * TR), ty = new Float32Array(NB * TR);
  const hx = new Float32Array(TR * 2), hy = new Float32Array(TR * 2);
  let H0 = [0, 0, 0, 0], n = 0, cyc = -1;
  const ground = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = fbm(x * 0.06, y * 0.13, 4, 2);
    ground.push([v > 0.62 ? "▒" : v > 0.48 ? "░" : (x * 3 + y * 5) % 4 ? "·" : "\"", K("ground", Math.min(4, Math.floor(v * 6)))]);
  }
  const wrap = (d, L) => (d > L / 2 ? d - L : d < -L / 2 ? d + L : d);
  const reset = (c) => {
    const r = rng(c * 37 + 3);
    for (let i = 0; i < NB; i++) {
      px[i] = r() * W; py[i] = r() * H;
      const a = r() * TAU; vx[i] = Math.cos(a) * 8; vy[i] = Math.sin(a) * 8;
      for (let k = 0; k < TR; k++) { tx[i * TR + k] = px[i]; ty[i * TR + k] = py[i]; }
    }
    H0 = [W * 0.1, H * 0.5, 6, 0]; n = 0;
    for (let k = 0; k < TR * 2; k++) { hx[k] = H0[0]; hy[k] = H0[1]; }
  };
  const step = () => {
    const [hpx, hpy] = H0;
    let mx = 0, my = 0;
    for (let i = 0; i < NB; i++) {
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, c = 0;
      for (let j = 0; j < NB; j++) {
        if (j === i) continue;
        const dx = wrap(px[j] - px[i], W), dy = wrap(py[j] - py[i], H);
        const d2 = dx * dx + dy * dy;
        if (d2 > 110) continue;
        c++; ax += vx[j]; ay += vy[j]; cx += dx; cy += dy;
        if (d2 < 6.5) { sx -= dx / (d2 + 0.1); sy -= dy / (d2 + 0.1); }
      }
      let fx = 0, fy = 0;
      if (c) { fx += (ax / c - vx[i]) * 1.1 + (cx / c) * 1.4; fy += (ay / c - vy[i]) * 1.1 + (cy / c) * 1.4; }
      fx += sx * 14; fy += sy * 14;
      const dx = wrap(px[i] - hpx, W), dy = wrap(py[i] - hpy, H), d2 = dx * dx + dy * dy;
      if (d2 < 200) { fx += (dx / Math.sqrt(d2 + 1)) * 60; fy += (dy / Math.sqrt(d2 + 1)) * 60; }
      vx[i] += fx * DT; vy[i] += fy * DT;
      const s = Math.hypot(vx[i], vy[i]), cl = clamp(s, 7, 16);
      vx[i] *= cl / (s || 1); vy[i] *= cl / (s || 1);
      px[i] = (px[i] + vx[i] * DT + W) % W; py[i] = (py[i] + vy[i] * DT + H) % H;
      mx += px[i]; my += py[i];
    }
    // the hawk drifts after the nearest bird, then breaks off and circles
    const k = (n / 30) % 12;
    let best = 1e9, bx = 0, by = 0;
    for (let i = 0; i < NB; i += 3) {
      const dx = wrap(px[i] - hpx, W), dy = wrap(py[i] - hpy, H), d = dx * dx + dy * dy;
      if (d < best) { best = d; bx = dx; by = dy; }
    }
    const hunt = k < 7;
    let [x, y, hvx, hvy] = H0;
    if (hunt) { const l = Math.hypot(bx, by) || 1; hvx += (bx / l) * 40 * DT; hvy += (by / l) * 40 * DT; }
    else { hvx += -hvy * 0.6 * DT; hvy += hvx * 0.6 * DT; }
    const s = Math.hypot(hvx, hvy), cl = clamp(s, 6, hunt ? 18 : 10);
    hvx *= cl / (s || 1); hvy *= cl / (s || 1);
    H0 = [(x + hvx * DT + W) % W, (y + hvy * DT + H) % H, hvx, hvy];
    n++;
    if (n % 3 === 0) {
      const slot = (n / 3) % TR;
      for (let i = 0; i < NB; i++) { tx[i * TR + slot] = px[i]; ty[i * TR + slot] = py[i]; }
      const hs = (n / 3) % (TR * 2);
      hx[hs] = H0[0]; hy[hs] = H0[1];
    }
  };
  return (t) => {
    const c = Math.floor(t / PER), want = Math.floor((t - c * PER) / DT);
    if (c !== cyc || want < n) { cyc = c; reset(c); }
    while (n < want) step();
    for (let i = 0; i < cols * rows; i++) { g.ch[i] = ground[i][0]; g.co[i] = ground[i][1]; }
    // trails, older first
    const head = Math.floor(n / 3);
    for (let a = TR - 1; a >= 1; a--) {
      const slot = (((head - a) % TR) + TR) % TR, lv = a < 3 ? 2 : a < 5 ? 1 : 0;
      for (let i = 0; i < NB; i++) g.set(tx[i * TR + slot], ty[i * TR + slot] / 2, lv === 2 ? "•" : "·", K("trail", lv));
      const hs = (((head - a) % (TR * 2)) + TR * 2) % (TR * 2);
      g.set(hx[hs], hy[hs] / 2, "•", K("htrail", a < 4 ? 1 : 0));
    }
    for (let i = 0; i < NB; i++) {
      const a = Math.atan2(-vy[i], vx[i]);
      const d = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
      g.set(px[i], py[i] / 2, ARW[d], K("bird", i % 7 === 0 ? 2 : i % 3 ? 0 : 1));
    }
    const [x, y] = H0;
    g.set(x, y / 2, "◆", K("hawk", 0));
    g.set(x - 1, y / 2, "◄", K("hawk", 1)); g.set(x + 1, y / 2, "►", K("hawk", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"brians-brain":()=>{
/* brians-brain: the Brian's Brain cellular automaton, firing cells dying into refractory trails that sweep across the grid. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const GLOW = gradient(["#0c1030", "#1a1c5a", "#3a1e8a", "#6a2ab0", "#a03ac8", "#e05ad0"], 6);
const all = ["#ffffff", "#a8f0ff", "#3ab0ff", ...GLOW, "#07081a"];

const meta = {
  slug: "brians-brain",
  name: "Brian's Brain",
  category: "algorithms",
  note: "The Brian's Brain cellular automaton: firing cells turn refractory then rest, so gliders and spreading wavefronts sweep endlessly across the grid.",
  tags: ["cellular-automaton", "simulation", "emergence", "neurons", "wallpaper", "terminal"],
  cols: 96, rows: 34, fps: 20,
  palette: palette(all),
};

const RATE = 10, PER = 45;
const FIRE = KEYS[0], FIRE2 = KEYS[1], DYING = KEYS[2], G0 = 3, BG = KEYS[3 + GLOW.length];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  let s = new Uint8Array(N), s2 = new Uint8Array(N);
  const last = new Int32Array(N);
  let cyc = -1, n = 0;
  const reset = (c) => {
    const r = rng(c * 53 + 11);
    s.fill(0); last.fill(-999); n = 0;
    // a few dense seed patches so wavefronts spread outward from them
    for (let k = 0; k < 7; k++) {
      const cx = Math.floor(r() * cols), cy = Math.floor(r() * rows), R = 3 + Math.floor(r() * 4);
      for (let y = -R; y <= R; y++) for (let x = -R * 2; x <= R * 2; x++) {
        if (r() < 0.45) s[((cx + x + cols) % cols) + ((cy + y + rows) % rows) * cols] = 1;
      }
    }
  };
  const step = () => {
    for (let y = 0; y < rows; y++) {
      const ym = ((y + rows - 1) % rows) * cols, y0 = y * cols, yp = ((y + 1) % rows) * cols;
      for (let x = 0; x < cols; x++) {
        const xm = x ? x - 1 : cols - 1, xp = x === cols - 1 ? 0 : x + 1, i = y0 + x;
        const v = s[i];
        if (v === 1) { s2[i] = 2; continue; }
        if (v === 2) { s2[i] = 0; continue; }
        const c = (s[ym + xm] === 1) + (s[ym + x] === 1) + (s[ym + xp] === 1) + (s[y0 + xm] === 1) +
          (s[y0 + xp] === 1) + (s[yp + xm] === 1) + (s[yp + x] === 1) + (s[yp + xp] === 1);
        s2[i] = c === 2 ? 1 : 0;
      }
    }
    const tmp = s; s = s2; s2 = tmp; n++;
    let alive = 0;
    for (let i = 0; i < N; i++) if (s[i] === 1) { last[i] = n; alive++; }
    return alive;
  };
  return (t) => {
    const c = Math.floor(t / PER), want = Math.floor((t - c * PER) * RATE);
    if (c !== cyc || want < n) { cyc = c; reset(c); }
    while (n < want) {
      const alive = step();
      if (alive < 8 || (alive < 90 && n % 20 === 0)) { // rekindle with a fresh patch when the brain goes quiet
        const r = rng(n * 31 + c * 7 + 3);
        const cx = Math.floor(r() * cols), cy = Math.floor(r() * rows), R = 3 + Math.floor(r() * 3);
        for (let y = -R; y <= R; y++) for (let x = -R * 2; x <= R * 2; x++) if (r() < 0.45) s[((cx + x + cols) % cols) + ((cy + y + rows) % rows) * cols] = 1;
      }
    }
    for (let i = 0; i < N; i++) {
      const x = i % cols, y = (i - x) / cols;
      if (s[i] === 1) g.set(x, y, "█", (x + y) & 1 ? FIRE : FIRE2);
      else if (s[i] === 2) g.set(x, y, "▓", DYING);
      else {
        const age = n - last[i];
        if (age < 24) {
          const k = Math.max(0, GLOW.length - 1 - Math.floor(age / 4));
          g.set(x, y, age < 8 ? "▒" : age < 16 ? "░" : "·", KEYS[G0 + k]);
        } else g.set(x, y, (x + y) & 1 ? "·" : " ", BG);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"clifford-attractor":()=>{
/* clifford-attractor: a Clifford strange attractor rendered as a density map, its parameters drifting so the silk folds and reshapes. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

const RAMP = gradient(["#0a0a1e", "#16205a", "#1a4a8a", "#1a8aa0", "#3ac8a0", "#a8e870", "#f8e870", "#ffb04a", "#fff4e0"], 18);
const NR = RAMP.length;
const all = [...RAMP, "#06060e"];

const meta = {
  slug: "clifford-attractor",
  name: "Clifford Attractor",
  category: "algorithms",
  note: "A Clifford strange attractor drawn as a glowing density map, its four parameters drifting so the silky folds keep reshaping themselves.",
  tags: ["attractor", "chaos", "density", "math", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 24,
  palette: palette(all),
};

const NP = 60000, P = 30;
const CH = " .·:;░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hist = new Float32Array(cols * rows);
  return (t) => {
    hist.fill(0);
    const w = (t / P) * TAU;
    // a parameter loop chosen so the orbit stays chaotic all the way round (no collapse to a few points)
    const a = -1.527 + 0.12 * Math.sin(w), b = 1.977 + 0.155 * Math.cos(w);
    const c = 1.582 + 0.08 * Math.sin(w * 2 + 1), d = 1.68 + 0.145 * Math.cos(w * 3 + 0.5);
    const xr = 1 + Math.abs(c), yr = 1 + Math.abs(d);
    const sx = (cols - 2) / (2 * xr), sy = (rows - 1) / (2 * yr);
    let x = 0.1, y = 0.1;
    for (let i = 0; i < NP; i++) {
      const nx = Math.sin(a * y) + c * Math.cos(a * x);
      const ny = Math.sin(b * x) + d * Math.cos(b * y);
      x = nx; y = ny;
      if (i < 20) continue;
      const ix = Math.floor(cols / 2 + x * sx), iy = Math.floor(rows / 2 + y * sy);
      if (ix >= 0 && iy >= 0 && ix < cols && iy < rows) hist[ix + iy * cols]++;
    }
    let mx = 1;
    for (let i = 0; i < hist.length; i++) if (hist[i] > mx) mx = hist[i];
    const lm = Math.log(mx + 1);
    for (let i = 0; i < hist.length; i++) {
      const xx = i % cols, yy = (i - xx) / cols;
      if (!hist[i]) { g.set(xx, yy, (xx * 5 + yy * 3) % 7 ? " " : "·", KEYS[NR]); continue; }
      const v = Math.log(hist[i] + 1) / lm;
      const k = Math.min(NR - 1, Math.floor(Math.pow(v, 1.15) * NR));
      g.set(xx, yy, CH[Math.min(CH.length - 1, 1 + Math.floor(v * (CH.length - 1)))], KEYS[k]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"colonising-tree":()=>{
/* colonising-tree: a tree grown by the space colonisation algorithm, branches reaching for clouds of attractor points. */
const { Grid, palette, gradient, KEYS, rng, fbm, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bark", gradient(["#3a2418", "#5a3a24", "#7a5034", "#9a6a44", "#c08a5a"], 5));
add("twig", ["#8a7a5a", "#b0a070"]);
add("leaf", gradient(["#1a5a2a", "#2a8a3a", "#5ac04a", "#a8e870", "#e8ffb0"], 5));
add("attr", ["#2a3a44", "#4a6070"]);
add("sky", gradient(["#070b14", "#0c1422", "#132034", "#1a2c44"], 4));
add("soil", ["#1a120c", "#2a1c12", "#3a2a1a", "#4a6a2a"]);

const meta = {
  slug: "colonising-tree",
  name: "Space Colonisation Tree",
  category: "algorithms",
  note: "A tree grows by the space colonisation algorithm, each branch reaching toward a cloud of attractor points that vanish as they are claimed, then bursts into leaf.",
  tags: ["tree", "growth", "algorithm", "branching", "nature", "hero"],
  cols: 90, rows: 36, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const P = 17, GROW = 11, NA = 520, INF = 15, KILL = 2.6, STEP = 1.5;
const DIRS = ["─", "╱", "│", "╲"];

function grow(cols, rows, seed) {
  const r = rng(seed);
  const W = cols, H = rows * 2;
  const ax = [], ay = [];
  while (ax.length < NA) {
    const x = r() * W, y = r() * H * 0.72;
    const ex = (x - W / 2) / (W * 0.44), ey = (y - H * 0.36) / (H * 0.31);
    const e = ex * ex + ey * ey;
    if (e < 1 && fbm(x * 0.06, y * 0.06, 2, seed) > 0.3 + e * 0.15) { ax.push(x); ay.push(y); }
  }
  const nx = [W / 2], ny = [H - 3], par = [-1], born = [0];
  const best = new Float32Array(NA).fill(1e9), bi = new Int32Array(NA).fill(-1), kill = new Int32Array(NA).fill(-1);
  const alive = () => kill.some((k) => k < 0);
  let it = 0, seen = 0;
  while (it < 260 && alive()) {
    it++;
    // update each attractor's closest node with the nodes added since last pass
    for (let a = 0; a < NA; a++) {
      if (kill[a] >= 0) continue;
      for (let n = seen; n < nx.length; n++) {
        const d = Math.hypot(ax[a] - nx[n], ay[a] - ny[n]);
        if (d < best[a]) { best[a] = d; bi[a] = n; }
      }
      if (best[a] < KILL) kill[a] = it;
    }
    seen = nx.length;
    const sx = new Map();
    for (let a = 0; a < NA; a++) {
      if (kill[a] >= 0 || best[a] > INF) continue;
      const n = bi[a], d = best[a];
      const v = sx.get(n) || [0, 0];
      v[0] += (ax[a] - nx[n]) / d; v[1] += (ay[a] - ny[n]) / d; sx.set(n, v);
    }
    if (!sx.size) {
      const n = nx.length - 1;
      nx.push(nx[n] + (r() - 0.5) * 0.3); ny.push(ny[n] - STEP); par.push(n); born.push(it);
      continue;
    }
    for (const [n, [dx, dy]] of sx) {
      const l = Math.hypot(dx, dy - 0.15) || 1;
      nx.push(nx[n] + (dx / l) * STEP); ny.push(ny[n] + ((dy - 0.15) / l) * STEP); par.push(n); born.push(it);
    }
  }
  // pipe model thickness: count tips below each node
  const N = nx.length, tips = new Float32Array(N), kids = new Int32Array(N);
  for (let i = 1; i < N; i++) kids[par[i]]++;
  for (let i = N - 1; i >= 0; i--) { if (!kids[i]) tips[i] += 1; if (par[i] >= 0) tips[par[i]] += tips[i]; }
  return { ax, ay, kill, nx, ny, par, born, tips, kids, iters: it };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const T = grow(cols, rows, 11);
  const maxTip = T.tips[0];
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y >= rows - 2) bg.push([y === rows - 2 ? "▄" : "▓", K("soil", y === rows - 2 ? 3 : (x & 1) + 1)]);
    else bg.push([(x * 5 + y * 3) % 7 ? "░" : "·", K("sky", Math.min(3, Math.floor((y / rows) * 4)))]);
  }
  return (t) => {
    const p = t % P;
    const it = p < GROW ? (p / GROW) * T.iters : p < P - 1.6 ? T.iters + 1 : T.iters * (1 - (p - (P - 1.6)) / 1.6);
    const leafT = clamp((p - GROW + 1.5) / 2.5) * (p < P - 1.6 ? 1 : 1 - (p - (P - 1.6)) / 1.6);
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    for (let a = 0; a < T.ax.length; a++) {
      if (T.kill[a] >= 0 && T.kill[a] <= it) continue;
      g.set(T.ax[a], T.ay[a] / 2, "·", K("attr", (a & 3) === 0 ? 1 : 0));
    }
    const N = T.nx.length;
    for (let i = 1; i < N; i++) {
      if (T.born[i] > it) continue;
      const q = T.par[i];
      const x0 = T.nx[q], y0 = T.ny[q] / 2, x1 = T.nx[i], y1 = T.ny[i] / 2;
      const w = Math.sqrt(T.tips[i] / maxTip) * 4.6;
      const lv = Math.min(4, Math.floor(w * 1.1));
      if (w > 0.9) {
        const ch = w > 2.2 ? "█" : "▓";
        for (let o = -w / 2; o <= w / 2; o += 0.5) g.line(x0 + o, y0, x1 + o, y1, ch, K("bark", lv));
      } else {
        const a = Math.atan2(-(y1 - y0) * 2, x1 - x0);
        g.line(x0, y0, x1, y1, DIRS[((Math.round(a / (Math.PI / 4)) % 4) + 4) % 4], K("twig", w > 0.5 ? 0 : 1));
      }
    }
    // leaves on the tips once growth settles, plus a bright growing tip while it climbs
    for (let i = 1; i < N; i++) {
      if (T.born[i] > it) continue;
      if (it - T.born[i] < 2 && p < GROW) { g.set(T.nx[i], T.ny[i] / 2, "●", K("leaf", 4)); continue; }
      if (leafT > 0 && T.tips[i] <= 4 && ((i * 2654435761) >>> 24) / 256 < leafT) {
        const k = ((i * 40503) >>> 8) & 3;
        g.set(T.nx[i] + (k & 1), T.ny[i] / 2, k ? "●" : "•", K("leaf", 1 + (k % 3)));
        if (T.kids[i] === 0) g.set(T.nx[i] - 1, T.ny[i] / 2, "•", K("leaf", 0));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"crystal-grains":()=>{
/* crystal-grains: crystals nucleate in a cooling melt and grow until they lock into a Voronoi mosaic of grains. */
const { Grid, palette, gradient, KEYS, rng, fbm, clamp }=lib_kit;

const HUES = ["#9a6ae0", "#4ac8d8", "#e8a84a", "#e06a9a", "#6ae0a0", "#8aa8d8", "#d8d06a"];
const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
HUES.forEach((h, i) => add("h" + i, gradient(["#08080e", h, "#ffffff"], 7).slice(2, 6)));
add("bound", ["#020204", "#0c0c14"]);
add("front", ["#d8f4ff", "#ffffff"]);
add("melt", gradient(["#04060e", "#0a1022", "#121c36", "#1a2a4a"], 4));

const meta = {
  slug: "crystal-grains",
  name: "Crystal Grain Growth",
  category: "algorithms",
  note: "Crystals nucleate one by one in a cooling melt and grow outward until they lock together into a mosaic of grains, each with its own lattice angle.",
  tags: ["voronoi", "crystal", "growth", "mineral", "wallpaper", "hero"],
  cols: 96, rows: 34, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const P = 15, GROW = 11, NN = 46;
const LAT = ["─", "╱", "│", "╲"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const arr = new Float32Array(N), own = new Int16Array(N), bnd = new Uint8Array(N);
  let cyc = -1;
  const nx = new Float32Array(NN), ny = new Float32Array(NN), nb = new Float32Array(NN), ns = new Float32Array(NN), na = new Float32Array(NN), nh = new Uint8Array(NN);
  const build = (c) => {
    const r = rng(c * 613 + 29);
    for (let i = 0; i < NN; i++) {
      nx[i] = r() * cols; ny[i] = r() * rows * 2; nb[i] = Math.pow(r(), 1.4) * GROW * 0.75;
      ns[i] = 3.2 + r() * 2.4; na[i] = r() * Math.PI; nh[i] = Math.floor(r() * HUES.length);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let best = 1e9, o = 0;
      for (let i = 0; i < NN; i++) {
        const v = nb[i] + Math.hypot(x + 0.5 - nx[i], y * 2 + 1 - ny[i]) / ns[i];
        if (v < best) { best = v; o = i; }
      }
      arr[x + y * cols] = best; own[x + y * cols] = o;
    }
    let mx = 0; for (let i = 0; i < N; i++) if (arr[i] > mx) mx = arr[i];
    const sc = GROW / Math.max(mx, 1e-3); for (let i = 0; i < N; i++) arr[i] *= sc;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols, o = own[i];
      bnd[i] = (x + 1 < cols && own[i + 1] !== o) || (y + 1 < rows && own[i + cols] !== o) ? 1 : 0;
    }
  };
  return (t) => {
    const c = Math.floor(t / P), p = t - c * P;
    if (c !== cyc) { cyc = c; build(c); }
    const melt = p > P - 1.2 ? (p - (P - 1.2)) / 1.2 : 0; // remelt sweeps down at the end
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      const a = arr[i];
      if (a > p || y < melt * rows * 1.05) {
        const m = fbm(x * 0.08 + t * 0.15, y * 0.16, 2, 3);
        g.set(x, y, m > 0.55 ? "▒" : "░", K("melt", Math.min(3, Math.floor(m * 4.5))));
        continue;
      }
      const o = own[i];
      const age = p - a;
      if (age < 0.3) { g.set(x, y, age < 0.15 ? "█" : "▓", K("front", age < 0.15 ? 1 : 0)); continue; }
      if (bnd[i]) { g.set(x, y, "█", K("bound", 0)); continue; }
      const ang = na[o];
      const ph = ((x + 0.5 - nx[o]) * Math.sin(ang) - (y * 2 + 1 - ny[o]) * Math.cos(ang)) / 2.2;
      const stripe = ((ph % 1) + 1) % 1 < 0.45;
      const facet = Math.cos(Math.atan2(y * 2 + 1 - ny[o], x + 0.5 - nx[o]) * 3 + ang * 2) * 0.5 + 0.5;
      const lv = Math.min(3, Math.floor(facet * 2.2 + (stripe ? 1 : 0)));
      const li = ((Math.round((-ang / Math.PI) * 4) % 4) + 4) % 4;
      g.set(x, y, stripe ? LAT[li] : lv > 1 ? "▓" : "▒", K("h" + nh[o], lv));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dla-growth":()=>{
/* dla-growth: diffusion-limited aggregation, random walkers sticking one by one into a branching frost cluster. */
const { Grid, palette, gradient, KEYS, rng, clamp, TAU }=lib_kit;

const RAMP = gradient(["#1a1a6a", "#2a3aa8", "#2a74d0", "#3ab0e0", "#6ae0e8", "#b8fff0", "#ffffff"], 14);
const all = [...RAMP, "#0a0c18", "#141a30", "#3a4a70"];
const NR = RAMP.length;

const meta = {
  slug: "dla-growth",
  name: "Diffusion Aggregation",
  category: "algorithms",
  note: "Random walkers drift in from the dark and stick on contact, building a branching frost-like cluster one particle at a time.",
  tags: ["dla", "fractal", "growth", "simulation", "frost", "wallpaper"],
  cols: 90, rows: 34, fps: 24,
  palette: palette(all),
};

const P = 22, RATE = 130;
const BG = KEYS[NR], BG2 = KEYS[NR + 1], WALK = KEYS[NR + 2];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2, cx = W >> 1, cy = H >> 1;
  const order = new Int32Array(W * H);
  let cyc = -1, lastP = 0, count = 0, rmax = 2, r = null, full = false;
  const wx = new Float32Array(6), wy = new Float32Array(6);
  const reset = (c) => {
    order.fill(0); count = 1; rmax = 2; full = false;
    order[cx + cy * W] = 1;
    r = rng(c * 101 + 7);
  };
  const stuckNear = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if (X >= 0 && Y >= 0 && X < W && Y < H && order[X + Y * W]) return true;
    }
    return false;
  };
  const addOne = () => {
    const lim = Math.min(cx, cy) - 2;
    if (rmax >= lim) { full = true; return; }
    let a = r() * TAU, x = cx + Math.cos(a) * (rmax + 3), y = cy + Math.sin(a) * (rmax + 3);
    for (let n = 0; n < 40000; n++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > rmax + 22) { a = r() * TAU; x = cx + Math.cos(a) * (rmax + 3); y = cy + Math.sin(a) * (rmax + 3); continue; }
      if (d > rmax + 5) { const j = d - rmax - 4, b = r() * TAU; x += Math.cos(b) * j; y += Math.sin(b) * j; continue; }
      const k = Math.floor(r() * 4);
      x += k === 0 ? 1 : k === 1 ? -1 : 0; y += k === 2 ? 1 : k === 3 ? -1 : 0;
      const ix = Math.round(x), iy = Math.round(y);
      if (ix < 1 || iy < 1 || ix >= W - 1 || iy >= H - 1) continue;
      if (!order[ix + iy * W] && stuckNear(ix, iy)) {
        order[ix + iy * W] = ++count;
        rmax = Math.max(rmax, Math.hypot(ix - cx, iy - cy));
        return;
      }
    }
  };
  return (t) => {
    const c = Math.floor(t / P), p = t - c * P;
    const want = Math.floor(Math.min(p, P - 3) * RATE * (1 + p * 0.06));
    if (c !== cyc || p < lastP) { cyc = c; reset(c); }
    lastP = p;
    while (count < want && !full) addOne();
    const fade = p > P - 2 ? (p - (P - 2)) / 2 : 0;
    const showMax = Math.floor(count * (1 - fade));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = order[x + y * 2 * W], b = order[x + (y * 2 + 1) * W];
      const ta = a && a <= showMax, tb = b && b <= showMax;
      if (!ta && !tb) {
        const d = Math.hypot(x - cx, (y * 2 + 1 - cy)) / (rmax + 6);
        g.set(x, y, d < 1 ? ((x + y) & 1 ? "·" : " ") : (x * 7 + y * 3) % 5 ? " " : "·", d < 1 ? BG2 : BG);
        continue;
      }
      const o = Math.max(ta ? a : 0, tb ? b : 0);
      const f = o / Math.max(1, count);
      const recent = count - o < RATE * 0.6 && !full;
      g.set(x, y, ta && tb ? "█" : ta ? "▀" : "▄", KEYS[recent ? NR - 1 : Math.min(NR - 2, Math.floor(f * (NR - 1)))]);
    }
    // a few drifting walkers for flavour
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + t * (0.3 + i * 0.05);
      const rr = Math.min(cy, rmax + 9 + Math.sin(t * 1.3 + i) * 3);
      wx[i] = cx + Math.cos(a) * rr; wy[i] = (cy + Math.sin(a) * rr) / 2;
      if (g.get(wx[i], wy[i]) === " " || g.get(wx[i], wy[i]) === "·") g.set(wx[i], wy[i], "•", WALK);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dragon-curve":()=>{
/* dragon-curve: a strip folded in half again and again, unfolding into the Heighway dragon. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const HUES = gradient(["#ffffff", "#ffe45a", "#ff9a3a", "#ff4a6a", "#d04aff", "#6a6aff", "#3ab0ff", "#3affc0", "#8aff5a", "#ffe45a", "#ff9a3a", "#ff4a6a", "#d04aff"], 13);
const pal = palette([...HUES, "#16182a"]);
const BG = KEYS[13];

const meta = {
  slug: "dragon-curve",
  name: "Dragon Curve",
  category: "algorithms",
  note: "A line folded in half over and over, each fold swinging out a new copy until the Heighway dragon appears.",
  tags: ["fractal", "folding", "math", "wallpaper"],
  cols: 84, rows: 36, fps: 30,
  palette: pal,
};

const STAGES = 12, FOLD = 1.05, HOLD = 2.5, START = 1;
const P = (STAGES - START) * FOLD + HOLD;
const QUAD = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const DW = cols * 2, DH = rows * 2; // quadrant blocks: 2x2 per cell
  const MAXN = (1 << STAGES) + 1;
  const xs = new Float64Array(MAXN), ys = new Float64Array(MAXN), gen = new Uint8Array(MAXN);
  const ax = new Float64Array(MAXN), ay = new Float64Array(MAXN);
  const mask = new Uint8Array(cols * rows), cc = new Uint8Array(cols * rows);
  const plot = (x, y, c) => {
    const ix = x | 0, iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= DW || iy >= DH) return;
    const ci = (ix >> 1) + (iy >> 1) * cols;
    mask[ci] |= 1 << ((ix & 1) + (iy & 1) * 2); cc[ci] = c;
  };
  return (t) => {
    const c = t % P;
    const k = Math.min(STAGES - 1, START + Math.floor(c / FOLD));
    const f = c >= (STAGES - START) * FOLD ? 1 : Math.min(1, ((c % FOLD) / FOLD) * 1.25);
    const ease = f * f * (3 - 2 * f);
    // build the curve up to stage k fully folded
    let n = 2;
    xs[0] = 0; ys[0] = 0; xs[1] = 1; ys[1] = 0; gen[0] = 0; gen[1] = 0;
    for (let s = 0; s < k; s++) {
      const px = xs[n - 1], py = ys[n - 1];
      for (let j = n - 2; j >= 0; j--) { const dx = xs[j] - px, dy = ys[j] - py; xs[n] = px - dy; ys[n] = py + dx; gen[n] = s + 1; n++; }
    }
    // the next fold, part way: a reversed copy swung about the end point
    let m = n;
    for (let i = 0; i < n; i++) { ax[i] = xs[i]; ay[i] = ys[i]; }
    const ang = (ease * Math.PI) / 2, ca = Math.cos(ang), sa = Math.sin(ang);
    const px = xs[n - 1], py = ys[n - 1];
    for (let j = n - 2; j >= 0; j--) { const dx = xs[j] - px, dy = ys[j] - py; ax[m] = px + dx * ca - dy * sa; ay[m] = py + dx * sa + dy * ca; gen[m] = k + 1; m++; }
    // fit to the dot canvas
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < m; i++) { if (ax[i] < x0) x0 = ax[i]; if (ax[i] > x1) x1 = ax[i]; if (ay[i] < y0) y0 = ay[i]; if (ay[i] > y1) y1 = ay[i]; }
    const CW = cols, CH = rows * 2;
    const sc = Math.min((CW - 3) / Math.max(1e-6, x1 - x0), (CH - 3) / Math.max(1e-6, y1 - y0));
    const ox = CW / 2 - ((x0 + x1) / 2) * sc, oy = CH / 2 - ((y0 + y1) / 2) * sc;
    mask.fill(0);
    for (let i = 0; i < m - 1; i++) {
      const sx = (ax[i] * sc + ox) * 2, sy = ay[i] * sc + oy, ex = (ax[i + 1] * sc + ox) * 2, ey = ay[i + 1] * sc + oy;
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(ex - sx), Math.abs(ey - sy))));
      const co = gen[Math.max(i, 1)];
      for (let q = 0; q <= steps; q++) plot(sx + ((ex - sx) * q) / steps, sy + ((ey - sy) * q) / steps, co);
    }
    g.clear();
    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) { g.ch[i] = QUAD[mask[i]]; g.co[i] = KEYS[Math.min(12, cc[i])]; }
      else if ((i % cols + ((i / cols) | 0)) % 4 === 0) { g.ch[i] = "·"; g.co[i] = BG; }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"flow-field":()=>{
/* flow-field: hundreds of particles tracing streamlines through a slowly turning noise flow field. */
const { Grid, palette, gradient, KEYS, noise2, rng, clamp, TAU }=lib_kit;

const HUES = gradient(["#ff4a8a", "#ff9a4a", "#ffe05a", "#5aff9a", "#3ad0ff", "#7a6aff", "#ff4a8a"], 12);
// each hue in 3 brightness steps
const SH = HUES.flatMap((h) => { const q = gradient(["#06070f", h, "#ffffff"], 6); return [q[1], q[2], h, q[3]]; });
const pal = palette([...SH, "#161c38", "#202a4c"]);
const NH = HUES.length;
const BG1 = KEYS[NH * 4], BG2 = KEYS[NH * 4 + 1];

const meta = {
  slug: "flow-field",
  name: "Flow Field",
  category: "algorithms",
  note: "Hundreds of particles tracing streamlines through a noise flow field, coloured by the direction they travel.",
  tags: ["particles", "noise", "generative-art", "wallpaper", "hero"],
  cols: 92, rows: 36, fps: 24,
  palette: pal,
};

const NP = 420, LIFE = 4.5, DT = 1 / 14, TRAIL = 26, SPEED = 9;
const DIRS = ["─", "╲", "│", "╱"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const field = (x, y, t) => noise2(x * 0.03 + 3, y * 0.065 + t * 0.03, 7) * TAU * 2 + t * 0.12;
  const hx = new Float32Array(TRAIL), hy = new Float32Array(TRAIL), ha = new Float32Array(TRAIL);
  const glyph = (a) => {
    const k = ((Math.round((((a % Math.PI) + Math.PI) % Math.PI) / (Math.PI / 4))) % 4);
    return DIRS[k];
  };
  const hueOf = (a) => Math.floor(((((a % TAU) + TAU) % TAU) / TAU) * NH) % NH;
  const QUAD = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";
  const mask = new Uint8Array(cols * rows), best = new Uint8Array(cols * rows), lv = new Int8Array(cols * rows);
  const plot = (x, y, key) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= cols * 2 || iy >= rows * 2) return;
    const ci = (ix >> 1) + (iy >> 1) * cols;
    mask[ci] |= 1 << ((ix & 1) + (iy & 1) * 2);
    if ((key & 3) >= lv[ci]) { lv[ci] = key & 3; best[ci] = key; }
  };
  return (t) => {
    mask.fill(0); lv.fill(-1);
    // faint streamlines of the field itself
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = field(x, y * 2, t);
      g.set(x, y, (x + y) % 2 ? glyph(a) : "·", (x * 7 + y * 3) % 5 ? BG1 : BG2);
    }
    for (let i = 0; i < NP; i++) {
      const off = (i / NP) * LIFE;
      const cyc = Math.floor((t + off) / LIFE);
      const born = cyc * LIFE - off;
      const r = rng(i * 7919 + cyc * 104729 + 1);
      let x = r() * cols, y = r() * rows * 2;
      const steps = Math.floor((t - born) / DT);
      let n = 0;
      for (let s = 0; s <= steps; s++) {
        const a = field(x, y, born + s * DT);
        hx[n % TRAIL] = x; hy[n % TRAIL] = y; ha[n % TRAIL] = a; n++;
        x += Math.cos(a) * SPEED * DT; y += Math.sin(a) * SPEED * DT;
      }
      const age = t - born;
      const fade = clamp(Math.min(age / 0.6, (LIFE - age) / 0.8));
      const m = Math.min(n, TRAIL);
      for (let j = 0; j < m - 1; j++) {
        const a = (n - 1 - j + TRAIL * 4) % TRAIL, b = (n - 2 - j + TRAIL * 4) % TRAIL;
        const br = (1 - j / m) * fade;
        if (br < 0.1) continue;
        const lvl = br > 0.55 ? 3 : br > 0.3 ? 2 : br > 0.15 ? 1 : 0;
        const key = hueOf(ha[a]) * 4 + lvl;
        const x0 = hx[a] * 2, y0 = hy[a], x1 = hx[b] * 2, y1 = hy[b];
        const st = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let q = 0; q < st; q++) plot(x0 + ((x1 - x0) * q) / st, y0 + ((y1 - y0) * q) / st, key);
      }
    }
    for (let i = 0; i < mask.length; i++) if (mask[i]) { g.ch[i] = QUAD[mask[i]]; g.co[i] = KEYS[best[i]]; }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"game-of-life":()=>{
/* game-of-life: Conway's Life on a wrapping board, coloured by cell age, reseeding when it settles. */
const { Grid, palette, rng }=lib_kit;

const pal = palette([
  "#fff6c8", "#ffd23f", "#9aff6a", "#3fe0c0", "#3fa0ff", "#5a5aff", "#8a4ad8", // 0-6 young to old
  "#1a1440", "#100c2a", "#2a2050", // 7 trail, 8 board dot, 9 trail bright
]);

const meta = {
  slug: "game-of-life",
  name: "Game of Life",
  category: "algorithms",
  note: "Conway's Game of Life on a wrapping board, cells coloured by age, starting a fresh random board every 45 seconds, or sooner if it stalls.",
  tags: ["cellular", "automaton", "conway", "terminal", "wallpaper"],
  cols: 96, rows: 36, fps: 12,
  palette: pal,
};

const RATE = 12;          // generations per second
const EPOCH = 540;        // hard reseed every 45 s so time maps to a bounded computation

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2, N = W * H;
  let cur = new Uint8Array(N), nxt = new Uint8Array(N);
  const age = new Uint16Array(N), dead = new Uint8Array(N);
  let epoch = -1, gen = -1, seeds = 0, history = [];
  const seed = (s) => {
    const r = rng(s * 7919 + 13);
    for (let i = 0; i < N; i++) { cur[i] = r() < 0.32 ? 1 : 0; age[i] = 0; dead[i] = 9; }
    history = [];
  };
  const step = () => {
    let pop = 0;
    for (let y = 0; y < H; y++) {
      const ym = ((y + H - 1) % H) * W, y0 = y * W, yp = ((y + 1) % H) * W;
      for (let x = 0; x < W; x++) {
        const xm = (x + W - 1) % W, xp = (x + 1) % W;
        const n = cur[ym + xm] + cur[ym + x] + cur[ym + xp] + cur[y0 + xm] + cur[y0 + xp] + cur[yp + xm] + cur[yp + x] + cur[yp + xp];
        const i = y0 + x;
        const alive = n === 3 || (n === 2 && cur[i]);
        nxt[i] = alive ? 1 : 0;
        if (alive) { age[i] = cur[i] ? Math.min(age[i] + 1, 999) : 0; dead[i] = 0; pop++; }
        else if (dead[i] < 9) dead[i]++;
      }
    }
    [cur, nxt] = [nxt, cur];
    history.push(pop);
    if (history.length > 40) history.shift();
    // settled: the population has not changed for 40 generations, or nearly everything died
    if ((history.length === 40 && history.every((p) => p === history[0])) || pop < 25) { seeds++; seed(epoch * 1000 + seeds); }
  };
  return (t) => {
    const total = Math.floor(t * RATE);
    const e = Math.floor(total / EPOCH), target = total % EPOCH;
    if (e !== epoch || target < gen) { epoch = e; gen = 0; seeds = 0; seed(e * 1000); }
    while (gen < target) { step(); gen++; }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = x + y * 2 * W, b = a + W;
      const ta = cur[a], tb = cur[b];
      if (ta || tb) {
        const ag = Math.min(ta ? age[a] : 999, tb ? age[b] : 999);
        const k = ag < 1 ? 0 : ag < 3 ? 1 : ag < 6 ? 2 : ag < 12 ? 3 : ag < 25 ? 4 : ag < 60 ? 5 : 6;
        g.set(x, y, ta && tb ? "█" : ta ? "▀" : "▄", String(k));
      } else {
        const d = Math.min(dead[a], dead[b]);
        if (d < 3) g.set(x, y, "▒", "9");
        else if (d < 7) g.set(x, y, "░", "7");
        else g.set(x, y, (x + y) % 2 ? "·" : " ", "8");
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"hilbert-curve":()=>{
/* hilbert-curve: a fifth-order Hilbert curve drawing itself in a rainbow, then winding back up. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const HUES = gradient(["#ff4a6a", "#ff9a3a", "#ffe04a", "#5aff8a", "#3ad0ff", "#6a7aff", "#d07aff", "#ff4a6a"], 32);
const pal = palette([...HUES, "#ffffff", "#2a2e48"]);
const HEAD = KEYS[32], GRIDK = KEYS[33];

const meta = {
  slug: "hilbert-curve",
  name: "Hilbert Curve",
  category: "algorithms",
  note: "A fifth-order Hilbert curve drawing itself corner by corner in a rainbow, then reeling back in.",
  tags: ["space-filling", "math", "fractal", "loader", "terminal"],
  cols: 68, rows: 34, fps: 30,
  palette: pal,
};

const ORDER = 5, S = 1 << ORDER, NP = S * S;
const DRAW = 9, HOLD = 1.5, ERASE = 4, P = DRAW + HOLD + ERASE;

function d2xy(d) {
  let x = 0, y = 0, t = d;
  for (let s = 1; s < S; s *= 2) {
    const rx = 1 & (t / 2), ry = 1 & (t ^ rx);
    if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } const tmp = x; x = y; y = tmp; }
    x += s * rx; y += s * ry; t = Math.floor(t / 4);
  }
  return [x, y];
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const pts = Array.from({ length: NP }, (_, i) => d2xy(i));
  const ox = 2, oy = 1;
  const glyph = (i) => {
    const [x, y] = pts[i];
    const dirs = new Set();
    for (const j of [i - 1, i + 1]) {
      if (j < 0 || j >= NP) continue;
      const [a, b] = pts[j];
      dirs.add(a > x ? "R" : a < x ? "L" : b > y ? "D" : "U");
    }
    const has = (d) => dirs.has(d);
    if (has("L") && has("R")) return "━";
    if (has("U") && has("D")) return "┃";
    if (has("D") && has("R")) return "┏";
    if (has("D") && has("L")) return "┓";
    if (has("U") && has("R")) return "┗";
    if (has("U") && has("L")) return "┛";
    return has("L") || has("R") ? "━" : "┃";
  };
  const glyphs = pts.map((_, i) => glyph(i));
  const LIGHT = { "━": "─", "┃": "│", "┏": "┌", "┓": "┐", "┗": "└", "┛": "┘" };
  const ghost = glyphs.map((c) => LIGHT[c] || c);
  return (t) => {
    const c = t % P;
    let lo = 0, hi;
    if (c < DRAW) hi = Math.floor((c / DRAW) * (NP - 1));
    else if (c < DRAW + HOLD) hi = NP - 1;
    else { hi = NP - 1; lo = Math.floor(((c - DRAW - HOLD) / ERASE) * NP); }
    g.clear();
    for (let i = 0; i < NP; i++) {
      const [x, y] = pts[i];
      g.set(ox + x * 2, oy + y, ghost[i], GRIDK);
      if (i < NP - 1 && pts[i + 1][1] === y) g.set(ox + Math.min(x, pts[i + 1][0]) * 2 + 1, oy + y, "─", GRIDK);
    }
    const shift = Math.floor(t * 6);
    for (let i = lo; i <= hi && i < NP; i++) {
      const [x, y] = pts[i];
      const co = KEYS[(Math.floor(i / 32) + shift) % 32];
      g.set(ox + x * 2, oy + y, glyphs[i], co);
      if (i < hi) {
        const [a, b] = pts[i + 1];
        if (b === y) g.set(ox + Math.min(x, a) * 2 + 1, oy + y, "━", co);
      }
    }
    const hd = c < DRAW + HOLD ? hi : lo;
    if (hd < NP) { const [x, y] = pts[hd]; g.set(ox + x * 2, oy + y, glyphs[hd], HEAD); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"julia-set":()=>{
/* julia-set: a filled Julia set that morphs as its constant c traces the edge of the Mandelbrot cardioid. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const RAMP = gradient(["#12041e", "#3a0a5a", "#8a1a8a", "#e0408a", "#ff9a5a", "#ffe08a", "#fffbe8"], 20);
const pal = palette([...RAMP, "#2a0c48", "#40186a"]); // interior shades
const NR = RAMP.length;

const meta = {
  slug: "julia-set",
  name: "Julia Set",
  category: "algorithms",
  note: "A Julia set that morphs between spirals, dendrites and dust as its constant c traces the edge of the main cardioid.",
  tags: ["fractal", "math", "morph", "wallpaper", "hero"],
  cols: 84, rows: 36, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const IN1 = KEYS[NR], IN2 = KEYS[NR + 1];
  const maxIt = 110;
  return (t) => {
    // c rides just around the edge of the main cardioid, where Julia sets are richest
    const a = 0.6 + t * 0.21;
    const rr = 1.0 + 0.045 * Math.sin(a * 2.3);
    const cr = rr * (Math.cos(a) / 2 - Math.cos(2 * a) / 4), ci = rr * (Math.sin(a) / 2 - Math.sin(2 * a) / 4);
    const step = 3.4 / cols;
    for (let y = 0; y < rows; y++) {
      const y0 = (y - rows / 2 + 0.5) * step * 2;
      for (let x = 0; x < cols; x++) {
        let zr = (x - cols / 2 + 0.5) * step, zi = y0, i = 0, zr2 = zr * zr, zi2 = zi * zi;
        while (i < maxIt && zr2 + zi2 < 64) { zi = 2 * zr * zi + ci; zr = zr2 - zi2 + cr; zr2 = zr * zr; zi2 = zi * zi; i++; }
        if (i >= maxIt) { g.set(x, y, (x + y) % 2 ? "▓" : "▒", (x + y) % 2 ? IN2 : IN1); continue; }
        const nu = i + 1 - Math.log2(Math.log2(zr2 + zi2) / 2);
        const v = clamp(Math.pow(nu / 28, 0.5));
        g.set(x, y, v < 0.18 ? "░" : v < 0.32 ? "▒" : v < 0.5 ? "▓" : "█", KEYS[Math.min(NR - 1, Math.floor(v * NR))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"l-system-plant":()=>{
/* l-system-plant: a Lindenmayer system plant growing from the soil, swaying, blossoming, then regrowing. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const STEM = gradient(["#5a3418", "#8a5a2a", "#6a8a2a", "#3aaa3a", "#6ade4a", "#b8ff7a"], 7); // 0-6 by branch depth
const pal = palette([...STEM, "#ff7ab6", "#ffd0e6", "#3a2414", "#6a4422", "#2a5a1e", "#0c1018", "#141a26"]);
// 7 blossom, 8 blossom light, 9 soil dark, a soil, b grass, c sky dark, d sky

const meta = {
  slug: "l-system-plant",
  name: "L-System Plant",
  category: "algorithms",
  note: "A Lindenmayer system plant growing branch by branch from the soil, swaying in a breeze and blossoming before it regrows.",
  tags: ["fractal", "plant", "growth", "nature", "wallpaper"],
  cols: 80, rows: 38, fps: 24,
  palette: pal,
};

const VARIANTS = [
  { axiom: "X", rules: { X: "F+[[X]-X]-F[-X]+X", F: "FF" }, iter: 5, angle: 25 },
  { axiom: "X", rules: { X: "F[+X]F[-X]+X", F: "FF" }, iter: 6, angle: 21 },
  { axiom: "X", rules: { X: "F[+X][-X]FX", F: "FF" }, iter: 6, angle: 26 },
];
const GROW = 9, BLOOM = 3.5, P = GROW + BLOOM;
const QUAD = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";

function build(v) {
  let s = v.axiom;
  for (let i = 0; i < v.iter; i++) { let o = ""; for (const c of s) o += v.rules[c] || c; s = o; }
  const segs = [], tips = [];
  const st = [];
  let x = 0, y = 0, a = -Math.PI / 2, dist = 0, depth = 0;
  const da = (v.angle * Math.PI) / 180;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "F") { const nx = x + Math.cos(a), ny = y + Math.sin(a); segs.push([x, y, nx, ny, dist, depth]); x = nx; y = ny; dist++; }
    else if (c === "+") a += da;
    else if (c === "-") a -= da;
    else if (c === "[") { st.push([x, y, a, dist, depth]); depth++; }
    else if (c === "]") { [x, y, a, dist, depth] = st.pop(); }
    else if (c === "X" && s[i + 1] === "]") tips.push([x, y, dist]);
  }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, maxD = 0, maxDepth = 0;
  for (const [ax, ay, bx, by, d, dp] of segs) {
    x0 = Math.min(x0, ax, bx); x1 = Math.max(x1, ax, bx); y0 = Math.min(y0, ay, by); y1 = Math.max(y1, ay, by);
    maxD = Math.max(maxD, d + 1); maxDepth = Math.max(maxDepth, dp);
  }
  return { segs, tips, x0, x1, y0, y1, maxD, maxDepth };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const plants = VARIANTS.map(build);
  const DW = cols * 2, DH = (rows - 3) * 2; // quadrant blocks; plant laid out in column units (W = cols, H = DH)
  const mask = new Uint8Array(cols * rows), cc = new Uint8Array(cols * rows);
  const plot = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= DW || iy >= DH) return;
    const ci = (ix >> 1) + (iy >> 1) * cols;
    mask[ci] |= 1 << ((ix & 1) + (iy & 1) * 2); if (c >= cc[ci]) cc[ci] = c;
  };
  return (t) => {
    const cyc = Math.floor(t / P), c = t - cyc * P;
    const pl = plants[cyc % plants.length];
    const sc = Math.min((cols * 0.92) / (pl.x1 - pl.x0), (DH * 0.97) / (pl.y1 - pl.y0));
    const ox = cols / 2 - ((pl.x0 + pl.x1) / 2) * sc, oy = DH - 1 - pl.y1 * sc;
    const G = Math.pow(Math.min(1, c / GROW), 0.85) * pl.maxD + (c > GROW ? 1 : 0);
    const wind = Math.sin(t * 1.1) * 0.6 + Math.sin(t * 2.7) * 0.25;
    const H = (pl.y1 - pl.y0) * sc;
    const tx = (x, y) => { const h = clamp((DH - 1 - y) / H); return x + wind * 3.5 * h * h; };
    mask.fill(0); cc.fill(0);
    for (const [ax, ay, bx, by, d, dp] of pl.segs) {
      if (d >= G) continue;
      const f = Math.min(1, G - d);
      const sx = ax * sc + ox, sy = ay * sc + oy;
      const ex = (ax + (bx - ax) * f) * sc + ox, ey = (ay + (by - ay) * f) * sc + oy;
      const n = Math.max(1, Math.ceil(Math.hypot((ex - sx) * 2, ey - sy)));
      const col = Math.min(6, Math.round((dp / Math.max(1, pl.maxDepth)) * 6));
      for (let q = 0; q <= n; q++) { const y = sy + ((ey - sy) * q) / n, xx = tx(sx + ((ex - sx) * q) / n, y) * 2; plot(xx, y, col); if (dp < 2) plot(xx + 1, y, col); }
    }
    // sky, then the plant
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      if (mask[i]) { g.ch[i] = QUAD[mask[i]]; g.co[i] = KEYS[cc[i]]; }
      else { g.ch[i] = (x * 3 + y * 7) % 11 === 0 ? "·" : " "; g.co[i] = y < rows / 2 ? "c" : "d"; }
    }
    // blossoms open on the tips once the plant is grown
    if (c > GROW * 0.8) {
      const k = clamp((c - GROW * 0.8) / 2);
      pl.tips.forEach(([x, y, d], i) => {
        if ((i * 7) % 5 > 1 || (i % 97) / 97 > k) return;
        const py = y * sc + oy, px = tx(x * sc + ox, py);
        g.set(px, py / 2, i % 3 ? "•" : "●", i % 2 ? "7" : "8");
      });
    }
    // soil and grass
    for (let x = 0; x < cols; x++) {
      g.set(x, rows - 3, (x * 5) % 3 ? "▄" : "▖", "b");
      g.set(x, rows - 2, "▓", (x * 7) % 5 ? "a" : "9");
      g.set(x, rows - 1, "▓", "9");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"langtons-ant":()=>{
/* langtons-ant: four of Langton's ants on one wrapping board, chaos giving way to diagonal highways. */
const { Grid, palette }=lib_kit;

const pal = palette([
  "#14142a",                                  // 0 board dot
  "#ff5a6a", "#ffc23f", "#3fe0a0", "#5aa0ff", // 1-4 trails per ant
  "#ffffff",                                  // 5 ant
]);

const meta = {
  slug: "langtons-ant",
  name: "Langton's Ant",
  category: "algorithms",
  note: "Four of Langton's ants share one wrapping board, each painting its own colour until order emerges from the chaos.",
  tags: ["cellular", "automaton", "emergence", "terminal", "wallpaper"],
  cols: 96, rows: 36, fps: 24,
  palette: pal,
};

const RATE = 520;      // steps per second, per ant
const EPOCH = 40;      // seconds before the board is wiped and the ants start over
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2;
  const board = new Uint8Array(W * H);
  const START = [[24, 18, 0], [72, 18, 1], [24, 54, 3], [72, 54, 2]];
  let ants, epoch = -1, steps = 0;
  const reset = () => { board.fill(0); ants = START.map(([x, y, d], i) => ({ x, y, d, c: i + 1 })); steps = 0; };
  return (t) => {
    const e = Math.floor(t / EPOCH);
    const target = Math.floor((t - e * EPOCH) * RATE);
    if (e !== epoch || target < steps) { epoch = e; reset(); }
    while (steps < target) {
      for (const a of ants) {
        const i = a.x + a.y * W;
        if (board[i] === 0) { a.d = (a.d + 1) & 3; board[i] = a.c; }
        else { a.d = (a.d + 3) & 3; board[i] = 0; }
        a.x = (a.x + DX[a.d] + W) % W; a.y = (a.y + DY[a.d] + H) % H;
      }
      steps++;
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = board[x + y * 2 * W], b = board[x + (y * 2 + 1) * W];
      if (a && b) g.set(x, y, "█", String(a));
      else if (a) g.set(x, y, "▀", String(a));
      else if (b) g.set(x, y, "▄", String(b));
      else g.set(x, y, (x + y) % 2 ? "·" : " ", "0");
    }
    for (const a of ants) g.set(a.x, a.y >> 1, "●", "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lorenz-attractor":()=>{
/* lorenz-attractor: the Lorenz butterfly turning in 3D, a glowing comet tracing its two wings in braille dots. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const TRAIL = gradient(["#3a1050", "#7a1a8a", "#c02a8a", "#f05a6a", "#ff9a4a", "#ffd27a", "#ffffff"], 14);
const FAINT = gradient(["#2c3a6a", "#3e5090", "#5a70b4", "#8098d4"], 4);
const all = [...TRAIL, ...FAINT, "#0a0c18", "#5a6478"];
const NT = TRAIL.length;

const meta = {
  slug: "lorenz-attractor",
  name: "Lorenz Butterfly",
  category: "algorithms",
  note: "The Lorenz attractor turns slowly in 3D while a glowing comet traces its two butterfly wings, the full orbit drawn faintly behind in braille dots.",
  tags: ["chaos", "attractor", "lorenz", "braille", "math", "hero"],
  cols: 84, rows: 34, fps: 30,
  palette: palette(all),
};

const N = 9000, TL = 1300, RATE = 260;
const BIT = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N);
  let x = 0.1, y = 0, z = 0;
  const dt = 0.0065;
  const d = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z];
  for (let i = -800; i < N; i++) {
    // RK2 is plenty at this step size
    const k1 = d(x, y, z);
    const k2 = d(x + k1[0] * dt / 2, y + k1[1] * dt / 2, z + k1[2] * dt / 2);
    x += k2[0] * dt; y += k2[1] * dt; z += k2[2] * dt;
    if (i >= 0) { px[i] = x; py[i] = y; pz[i] = z; }
  }
  const DW = cols * 2, DH = rows * 4;
  const mask = new Uint8Array(cols * rows), lvl = new Int16Array(cols * rows);
  const S = 2.7;
  return (t) => {
    mask.fill(0); lvl.fill(-1);
    const a = 0.25 + 0.5 * Math.sin(t * 0.21), ca = Math.cos(a), sa = Math.sin(a);
    const tilt = 0.25 * Math.sin(t * 0.13);
    const plot = (i, L) => {
      const X = px[i] * ca + py[i] * sa, Dp = -px[i] * sa + py[i] * ca;
      const dx = Math.floor(DW / 2 + X * S);
      const dy = Math.floor(DH - 6 - (pz[i] - 4 + Dp * tilt) * S * 1.08);
      if (dx < 0 || dy < 0 || dx >= DW || dy >= DH) return;
      const c = (dx >> 1) + (dy >> 2) * cols;
      mask[c] |= BIT[dy & 3][dx & 1];
      if (L > lvl[c]) lvl[c] = L;
    };
    // faint full orbit, shaded by depth
    for (let i = 0; i < N; i += 2) {
      const Dp = -px[i] * sa + py[i] * ca;
      plot(i, Math.min(3, Math.max(0, Math.floor((Dp + 22) / 11))));
    }
    // bright comet trail
    const head = Math.floor(t * RATE) % N;
    for (let k = TL; k >= 0; k--) {
      const i = (head - k + N) % N;
      plot(i, 100 + Math.floor((1 - k / TL) * (NT - 1)));
    }
    for (let yy = 0; yy < rows; yy++) for (let xx = 0; xx < cols; xx++) {
      const c = xx + yy * cols;
      if (!mask[c]) { g.set(xx, yy, (xx + yy * 3) % 9 ? " " : "·", KEYS[NT + 4]); continue; }
      const L = lvl[c];
      g.set(xx, yy, String.fromCharCode(0x2800 + mask[c]), L >= 100 ? KEYS[L - 100] : KEYS[NT + L]);
    }
    // head marker
    const i = head;
    const X = px[i] * ca + py[i] * sa, Dp = -px[i] * sa + py[i] * ca;
    g.set(Math.floor((DW / 2 + X * S) / 2), Math.floor((DH - 6 - (pz[i] - 4 + Dp * tilt) * S * 1.08) / 4), "●", KEYS[NT - 1]);
    g.text(1, 0, "dx/dt = 10(y-x)  dy/dt = x(28-z)-y  dz/dt = xy-8z/3", KEYS[NT + 5]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mandelbrot-zoom":()=>{
/* mandelbrot-zoom: a smooth colour dive into the seahorse valley of the Mandelbrot set and back out. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const CYCLE = [
  ...gradient(["#0a0a3a", "#1c3aa0", "#2fa8e0", "#bff4ff"], 8),
  ...gradient(["#fff6c0", "#ffc040", "#e0501a", "#7a1040"], 8),
  ...gradient(["#5a0a5a", "#2a0a6a", "#0a0a3a"], 8),
];
const pal = palette([...CYCLE, "#0b0b26"]); // last key = interior
const NC = CYCLE.length;
const IN = KEYS[NC];

const meta = {
  slug: "mandelbrot-zoom",
  name: "Mandelbrot Zoom",
  category: "algorithms",
  note: "A smooth colour zoom into the seahorse valley of the Mandelbrot set, diving deep and drifting back out.",
  tags: ["fractal", "math", "zoom", "wallpaper", "hero"],
  cols: 84, rows: 36, fps: 24,
  palette: pal,
};

const P = 26;
const TX = -0.7566, TY = 0.1;
const CX0 = -0.65, CY0 = 0, W0 = 1.75;
const ZMAX = Math.log(W0 / 0.014);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const L2 = Math.log(2);
  return (t) => {
    const z = ZMAX * (0.5 - 0.5 * Math.cos((TAU * t) / P));
    const w = W0 * Math.exp(-z);
    const k = w / W0;
    const ccx = TX + (CX0 - TX) * k, ccy = TY + (CY0 - TY) * k;
    const step = (2 * w) / cols;
    const maxIt = Math.floor(80 + z * 30);
    const shift = t * 0.35;
    for (let y = 0; y < rows; y++) {
      const ci = ccy + (y - rows / 2 + 0.5) * step * 2;
      for (let x = 0; x < cols; x++) {
        const cr = ccx + (x - cols / 2 + 0.5) * step;
        // skip the main cardioid and period-2 bulb
        const q = (cr - 0.25) ** 2 + ci * ci;
        if (q * (q + (cr - 0.25)) < 0.25 * ci * ci || (cr + 1) ** 2 + ci * ci < 0.0625) { g.set(x, y, "█", IN); continue; }
        let zr = 0, zi = 0, i = 0, zr2 = 0, zi2 = 0;
        while (i < maxIt && zr2 + zi2 < 256) { zi = 2 * zr * zi + ci; zr = zr2 - zi2 + cr; zr2 = zr * zr; zi2 = zi * zi; i++; }
        if (i >= maxIt) { g.set(x, y, "█", IN); continue; }
        const nu = i + 1 - Math.log(Math.log(zr2 + zi2) / 2 / L2) / L2;
        const v = Math.log(nu + 1) * 0.42 + shift;
        const ci2 = Math.floor((((v % 1) + 1) % 1) * NC);
        const dens = clamp(nu / 30);
        g.set(x, y, dens < 0.08 ? "░" : dens < 0.18 ? "▒" : dens < 0.35 ? "▓" : "█", KEYS[ci2]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"maze-builder":()=>{
/* maze-builder: a maze carved by a depth-first walker, flooded from the entrance and solved, then rebuilt. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const WALL = gradient(["#2a3a6a", "#4a3a8a", "#6a3a8a"], 6);           // 0-5
const FLOOD = gradient(["#0e4a5a", "#147a7a", "#1aa88a", "#2ad0a0"], 8); // 6-d
const pal = palette([...WALL, ...FLOOD, "#161a2e", "#7dff8a", "#2a8a4a", "#ffd23f", "#ff8a3a", "#0a0c18"]);
// e unexplored, f head, g stack, h path, i path head, j floor

const meta = {
  slug: "maze-builder",
  name: "Maze Builder",
  category: "algorithms",
  note: "A maze carved cell by cell by a backtracking walker, flooded from the entrance, solved, then carved anew.",
  tags: ["maze", "algorithm", "pathfinding", "loader", "terminal"],
  cols: 82, rows: 35, fps: 30,
  palette: pal,
};

const MW = 20, MH = 17;
const CARVE = 10, FLOODT = 3, PATHT = 1.6, HOLD = 2;
const P = CARVE + FLOODT + PATHT + HOLD;

function build(seed) {
  const r = rng(seed);
  const GW = MW * 2 + 1, GH = MH * 2 + 1;
  const at = new Float32Array(GW * GH).fill(Infinity); // step at which each grid cell opens
  const parent = new Int32Array(MW * MH).fill(-1);
  const seen = new Uint8Array(MW * MH);
  const heads = [];
  const stack = [0];
  seen[0] = 1;
  at[1 + 1 * GW] = 0;
  heads.push(0);
  while (stack.length) {
    const c = stack[stack.length - 1];
    const cx = c % MW, cy = (c / MW) | 0;
    const nb = [];
    if (cx > 0 && !seen[c - 1]) nb.push(c - 1);
    if (cx < MW - 1 && !seen[c + 1]) nb.push(c + 1);
    if (cy > 0 && !seen[c - MW]) nb.push(c - MW);
    if (cy < MH - 1 && !seen[c + MW]) nb.push(c + MW);
    if (nb.length) {
      const n = nb[Math.floor(r() * nb.length)];
      seen[n] = 1; parent[n] = c; stack.push(n);
      const nx = n % MW, ny = (n / MW) | 0, s = heads.length;
      at[(cx + nx + 1) + (cy + ny + 1) * GW] = s;
      at[(nx * 2 + 1) + (ny * 2 + 1) * GW] = s;
      heads.push(n);
    } else { stack.pop(); if (stack.length) heads.push(stack[stack.length - 1]); }
  }
  // breadth-first flood from the entrance
  const dist = new Int32Array(MW * MH).fill(-1);
  const q = [0]; dist[0] = 0;
  const open = (a, b) => { const ax = a % MW, ay = (a / MW) | 0, bx = b % MW, by = (b / MW) | 0; return at[(ax + bx + 1) + (ay + by + 1) * GW] < Infinity; };
  for (let qi = 0; qi < q.length; qi++) {
    const c = q[qi], cx = c % MW, cy = (c / MW) | 0;
    for (const n of [cx > 0 ? c - 1 : -1, cx < MW - 1 ? c + 1 : -1, cy > 0 ? c - MW : -1, cy < MH - 1 ? c + MW : -1])
      if (n >= 0 && dist[n] < 0 && open(c, n)) { dist[n] = dist[c] + 1; q.push(n); }
  }
  const path = [];
  for (let c = MW * MH - 1; c !== -1; c = parent[c]) path.push(c);
  path.reverse();
  return { at, parent, heads, dist, maxDist: Math.max(...dist), path, GW, GH };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  let cache = { k: -1, m: null };
  return (t) => {
    const k = Math.floor(t / P), c = t - k * P;
    if (cache.k !== k) cache = { k, m: build(k * 31 + 7) };
    const m = cache.m, GW = m.GW;
    const step = c < CARVE ? Math.floor((c / CARVE) * (m.heads.length - 1)) : m.heads.length - 1;
    const head = m.heads[step];
    const stackSet = new Set();
    if (c < CARVE) for (let h = head; h !== -1; h = m.parent[h]) stackSet.add(h);
    const fl = c < CARVE ? -1 : c < CARVE + FLOODT ? ((c - CARVE) / FLOODT) * m.maxDist : m.maxDist;
    const pathN = c < CARVE + FLOODT ? 0 : Math.ceil(Math.min(1, (c - CARVE - FLOODT) / PATHT) * m.path.length);
    const onPath = new Map();
    for (let i = 0; i < pathN; i++) onPath.set(m.path[i], i);
    for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < GW; gx++) {
      const s = m.at[gx + gy * GW];
      let ch = "█", co = KEYS[Math.min(5, Math.floor(((gx + gy * 0.6) / (GW + rows * 0.6)) * 6))];
      const isCell = gx % 2 === 1 && gy % 2 === 1;
      if (s <= step) {
        ch = " "; co = "j";
        // the maze cells this grid cell joins (one for a cell, two for a passage)
        const ax = (gx - 1) >> 1, ay = (gy - 1) >> 1;
        const a = ax + ay * MW;
        const b = gx % 2 === 0 ? a + 1 : gy % 2 === 0 ? a + MW : a;
        const cell = b;
        if (stackSet.has(a) && stackSet.has(b)) { ch = "▓"; co = "g"; }
        const dd = Math.max(m.dist[a], m.dist[b]);
        if (fl >= 0 && dd >= 0 && dd <= fl) { ch = "▒"; co = KEYS[6 + Math.min(7, Math.floor((dd / m.maxDist) * 8))]; }
        if (onPath.has(a) && onPath.has(b) && Math.abs(onPath.get(a) - onPath.get(b)) <= 1) {
          ch = "█"; co = Math.max(onPath.get(a), onPath.get(b)) === pathN - 1 && pathN < m.path.length ? "i" : "h";
        }
        if (isCell && cell === head && c < CARVE) { ch = "█"; co = "f"; }
      } else if (isCell) { ch = "▒"; co = "e"; }
      g.set(gx * 2, gy, ch, co); g.set(gx * 2 + 1, gy, ch, co);
    }
    // entrance and exit gaps
    g.set(0, 1, " ", "j"); g.set(1, 1, " ", "j");
    g.set(cols - 2, rows - 2, " ", "j"); g.set(cols - 1, rows - 2, " ", "j");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"penrose-growth":()=>{
/* penrose-growth: a Penrose rhombus tiling assembles itself tile by tile outward from a moving seed point. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("thick", gradient(["#1a2a5a", "#2a4a9a", "#3a6ad0", "#6a9af0"], 4));
add("thin", gradient(["#5a1a3a", "#9a2a5a", "#d04a7a", "#f08aa8"], 4));
add("edge", ["#3a4060", "#8a90b0", "#e8ecff"]);
add("front", ["#ffe08a", "#fff6d0"]);
add("void", ["#05060c", "#0c0e1a"]);

const meta = {
  slug: "penrose-growth",
  name: "Penrose Growth",
  category: "algorithms",
  note: "A Penrose tiling of thick and thin rhombuses assembles itself tile by tile, spreading outward from a seed point that moves each round.",
  tags: ["penrose", "tiling", "aperiodic", "geometry", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 24,
  palette: palette(all),
};

const K = (n, i) => KEYS[G[n] + i];
const PHI = (1 + Math.sqrt(5)) / 2;
const P = 13, GROW = 9.5;

function tiles(levels) {
  let tri = [];
  for (let i = 0; i < 10; i++) {
    let b = [Math.cos(((2 * i - 1) * Math.PI) / 10), Math.sin(((2 * i - 1) * Math.PI) / 10)];
    let c = [Math.cos(((2 * i + 1) * Math.PI) / 10), Math.sin(((2 * i + 1) * Math.PI) / 10)];
    if (i % 2 === 0) [b, c] = [c, b];
    tri.push([0, [0, 0], b, c]);
  }
  const mix = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  for (let l = 0; l < levels; l++) {
    const out = [];
    for (const [k, A, B, C] of tri) {
      if (k === 0) {
        const Pp = mix(A, B, 1 / PHI);
        out.push([0, C, Pp, B], [1, Pp, C, A]);
      } else {
        const Q = mix(B, A, 1 / PHI), R = mix(B, C, 1 / PHI);
        out.push([1, R, C, A], [1, Q, R, B], [0, R, Q, A]);
      }
    }
    tri = out;
  }
  return tri;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const N = cols * rows;
  const S = Math.hypot(cols / 2, rows) * 1.02;
  const tri = tiles(4);
  const segs = [];
  const kind = new Int8Array(N).fill(-1), edge = new Uint8Array(N);
  const keyX = new Float32Array(N), keyY = new Float32Array(N), shade = new Float32Array(N);
  const toW = (x, y) => [(x + 0.5 - cols / 2) / S, ((y + 0.5 - rows / 2) * 2) / S];
  const segD = (p, a, b) => {
    const vx = b[0] - a[0], vy = b[1] - a[1];
    const f = clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (vx * vx + vy * vy));
    return Math.hypot(p[0] - a[0] - vx * f, p[1] - a[1] - vy * f);
  };
  const ew = 0.55 / S;
  for (const [k, A, B, C] of tri) {
    const xs = [A, B, C].map((p) => p[0] * S + cols / 2), ys = [A, B, C].map((p) => (p[1] * S) / 2 + rows / 2);
    const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 1), x1 = Math.min(cols - 1, Math.ceil(Math.max(...xs)));
    const y0 = Math.max(0, Math.floor(Math.min(...ys)) - 1), y1 = Math.min(rows - 1, Math.ceil(Math.max(...ys)));
    // the rhombus is keyed by the middle of its shared base BC, so both halves appear together
    const mx = (B[0] + C[0]) / 2, my = (B[1] + C[1]) / 2;
    const sc = (p) => [p[0] * S + cols / 2, (p[1] * S) / 2 + rows / 2];
    segs.push([mx, my, ...sc(C), ...sc(A)], [mx, my, ...sc(A), ...sc(B)]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const p = toW(x, y);
      const d1 = (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
      const d2 = (C[0] - B[0]) * (p[1] - B[1]) - (C[1] - B[1]) * (p[0] - B[0]);
      const d3 = (A[0] - C[0]) * (p[1] - C[1]) - (A[1] - C[1]) * (p[0] - C[0]);
      const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
      if (neg && pos) continue;
      const i = x + y * cols;
      kind[i] = k; keyX[i] = mx; keyY[i] = my;
      const e = Math.min(segD(p, C, A), segD(p, A, B));
      edge[i] = e < ew ? 2 : e < ew * 2.2 ? 1 : 0;
      const oa = Math.atan2(C[1] - B[1], C[0] - B[0]);
      shade[i] = (((Math.round(oa / (Math.PI / 5)) % 5) + 5) % 5) / 4;
    }
  }
  return (t) => {
    const cyc = Math.floor(t / P), p = t - cyc * P;
    const sa = cyc * 2.39996;
    const ox = Math.cos(sa) * 0.35, oy = Math.sin(sa) * 0.25;
    const R = p < GROW ? (p / GROW) * 1.5 : p < P - 1 ? 9 : 1.5 * (1 - (p - (P - 1)));
    for (let i = 0; i < N; i++) {
      const x = i % cols, y = (i - x) / cols;
      if (kind[i] < 0) { g.set(x, y, "·", K("void", 0)); continue; }
      const d = Math.hypot(keyX[i] - ox, keyY[i] - oy);
      const age = (R - d) * 6;
      if (age < 0) { g.set(x, y, (x + y) & 1 ? "·" : " ", K("void", 1)); continue; }
      if (age < 0.35) { g.set(x, y, "▓", K("front", 0)); continue; }
      const lv = Math.min(3, Math.floor(shade[i] * 3.99));
      g.set(x, y, lv > 1 ? "▓" : "▒", K(kind[i] ? "thick" : "thin", lv));
    }
    for (const [mx, my, x0, y0, x1, y1] of segs) {
      const age = (R - Math.hypot(mx - ox, my - oy)) * 6;
      if (age < 0) continue;
      const a = Math.atan2(-(y1 - y0) * 2, x1 - x0);
      const ch = DIRS[((Math.round(a / (Math.PI / 4)) % 4) + 4) % 4];
      g.line(x0, y0, x1, y1, ch, age < 0.35 ? K("front", 1) : K("edge", age < 1.2 ? 2 : 1));
    }
    return g.frame();
  };
}
const DIRS = ["─", "╱", "│", "╲"];

return {meta,create:makeArtwork};
},
"reaction-diffusion":()=>{
/* reaction-diffusion: Gray-Scott chemistry growing coral, spots and mazes from a few seeds. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const RAMP = gradient(["#05101e", "#0a2a4a", "#0e5a7a", "#1aa0a0", "#6ae0b0", "#e0ffd0", "#ffffff"], 16);
const pal = palette(RAMP);
const NR = RAMP.length;

const meta = {
  slug: "reaction-diffusion",
  name: "Reaction Diffusion",
  category: "algorithms",
  note: "Gray-Scott reaction diffusion growing coral, spots and mazes outward from a handful of seeds.",
  tags: ["simulation", "organic", "turing-pattern", "wallpaper", "hero"],
  cols: 80, rows: 30, fps: 24,
  palette: pal,
};

const RATE = 520;   // iterations per second
const EPOCH = 26;   // seconds per pattern before reseeding with the next recipe
const PRESETS = [[0.0545, 0.062], [0.035, 0.065], [0.04, 0.06], [0.026, 0.055]];
const SHADE = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols, H = rows * 2, N = W * H;
  let U = new Float32Array(N), V = new Float32Array(N), U2 = new Float32Array(N), V2 = new Float32Array(N);
  let epoch = -1, it = 0, F = 0, K = 0;
  const seed = (e) => {
    U.fill(1); V.fill(0);
    const r = rng(e * 977 + 3);
    const n = 14;
    for (let s = 0; s < n; s++) {
      const cx = 4 + Math.floor(r() * (W - 8)), cy = 4 + Math.floor(r() * (H - 8));
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
        const i = (cx + x) + (cy + y) * W;
        U[i] = 0.5 + r() * 0.1; V[i] = 0.25 + r() * 0.1;
      }
    }
    [F, K] = PRESETS[((e % PRESETS.length) + PRESETS.length) % PRESETS.length];
  };
  const step = () => {
    for (let y = 0; y < H; y++) {
      const ym = ((y + H - 1) % H) * W, y0 = y * W, yp = ((y + 1) % H) * W;
      for (let x = 0; x < W; x++) {
        const xm = x === 0 ? W - 1 : x - 1, xp = x === W - 1 ? 0 : x + 1;
        const i = y0 + x;
        const u = U[i], v = V[i];
        const lu = U[y0 + xm] + U[y0 + xp] + U[ym + x] + U[yp + x] - 4 * u;
        const lv = V[y0 + xm] + V[y0 + xp] + V[ym + x] + V[yp + x] - 4 * v;
        const uvv = u * v * v;
        U2[i] = u + 0.2 * lu - uvv + F * (1 - u);
        V2[i] = v + 0.1 * lv + uvv - (F + K) * v;
      }
    }
    let tmp = U; U = U2; U2 = tmp; tmp = V; V = V2; V2 = tmp;
  };
  return (t) => {
    const e = Math.floor(t / EPOCH);
    const target = Math.floor((t - e * EPOCH) * RATE);
    if (e !== epoch || target < it) { epoch = e; it = 0; seed(e); }
    while (it < target) { step(); it++; }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = (V[x + y * 2 * W] + V[x + (y * 2 + 1) * W]) * 0.5;
      const k = Math.min(1, v * 2.6);
      const si = Math.min(4, Math.floor(k * 5.5));
      g.set(x, y, k < 0.04 ? "·" : SHADE[Math.max(1, si)], KEYS[Math.min(NR - 1, Math.floor(k * NR))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rule-30":()=>{
/* rule-30: Wolfram's rule 30 elementary automaton, its chaotic triangles scrolling up the screen. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const HUE = gradient(["#ff5a7a", "#ffb03a", "#ffe45a", "#5aff9a", "#3ad0ff", "#8a6aff", "#ff5a7a"], 12);
const DIM = gradient(["#3a1a2a", "#3a2a14", "#3a3418", "#163a24", "#12303a", "#221a3a", "#3a1a2a"], 12);
const MID = HUE.map((h, i) => gradient([DIM[i], h], 3)[1]);
const pal = palette([...DIM, ...MID, ...HUE, "#0e0e1a"]);
const NH = 12, BG = KEYS[36];

const meta = {
  slug: "rule-30",
  name: "Rule 30",
  category: "algorithms",
  note: "The rule 30 elementary cellular automaton growing from a single cell, its chaotic triangles scrolling upward.",
  tags: ["cellular", "automaton", "chaos", "terminal", "loader"],
  cols: 96, rows: 36, fps: 24,
  palette: pal,
};

const RATE = 14, EPOCH = 520, PRE = 24;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const VIS = rows * 2, PAD = EPOCH + 4, BW = cols + PAD * 2;
  // a wide strip so the edges never wrap: the left side stays orderly, the right turns chaotic
  const ring = Array.from({ length: VIS }, () => new Uint8Array(BW));
  let epoch = -1, gen = -1;
  const reset = () => { for (const r of ring) r.fill(0); ring[0][PAD + (cols >> 1)] = 1; gen = 0; };
  const step = () => {
    const a = ring[gen % VIS], b = ring[(gen + 1) % VIS];
    b[0] = 0; b[BW - 1] = 0;
    for (let x = 1; x < BW - 1; x++) b[x] = (30 >> ((a[x - 1] << 2) | (a[x] << 1) | a[x + 1])) & 1;
    gen++;
  };
  return (t) => {
    const total = PRE + Math.floor(t * RATE);
    const e = Math.floor(total / EPOCH), target = Math.max(PRE, total % EPOCH);
    if (e !== epoch || target < gen) { epoch = e; reset(); }
    while (gen < target) step();
    // until the screen fills the apex sits at the top; after that the newest row is at the bottom
    const first = Math.max(0, gen - (VIS - 1));
    for (let y = 0; y < rows; y++) {
      const g1 = first + y * 2, g2 = g1 + 1;
      const r1 = g1 <= gen ? ring[g1 % VIS] : null, r2 = g2 <= gen ? ring[g2 % VIS] : null;
      const age = (gen - g1) / VIS;
      const tier = age < 0.3 ? 2 : age < 0.65 ? 1 : 0;
      for (let x = 0; x < cols; x++) {
        const a = r1 ? r1[PAD + x] : 0, b = r2 ? r2[PAD + x] : 0;
        const hue = Math.floor((x / cols) * NH + g1 * 0.02) % NH;
        if (a || b) g.set(x, y, a && b ? "█" : a ? "▀" : "▄", KEYS[tier * NH + hue]);
        else g.set(x, y, (x + y) % 3 ? " " : "·", BG);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sierpinski":()=>{
/* sierpinski: the chaos game filling in a Sierpinski triangle one dot at a time. */
const { Grid, palette, rng }=lib_kit;

const pal = palette([
  "#ff5a7a", "#ff8a5a", "#ffc23f",   // 0-2 top corner family
  "#3fe0a0", "#3fd0e0", "#5aa0ff",   // 3-5 left corner family
  "#b07aff", "#e07aff", "#ff7ad0",   // 6-8 right corner family
  "#ffffff", "#5a5a7a",              // 9 marker, a guide
]);

const meta = {
  slug: "sierpinski",
  name: "Sierpinski Triangle",
  category: "algorithms",
  note: "The chaos game at work: a point hops halfway to random corners and a Sierpinski triangle appears out of the noise.",
  tags: ["fractal", "chaos-game", "math", "wallpaper"],
  cols: 80, rows: 36, fps: 24,
  palette: pal,
};

const N = 40000, BUILD = 11, HOLD = 2.5, P = BUILD + HOLD;
const QUAD = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const DW = cols * 2, DH = rows * 2;
  const V = [[DW / 2, 1], [6, DH - 2], [DW - 6, DH - 2]];
  const r = rng(42);
  const cell = new Int32Array(N), bit = new Uint8Array(N), col = new Uint8Array(N);
  const px = new Float32Array(N), py = new Float32Array(N), vk = new Uint8Array(N);
  let x = DW / 2, y = DH / 2, prev = 0;
  for (let i = 0; i < N; i++) {
    const k = Math.floor(r() * 3);
    x = (x + V[k][0]) / 2; y = (y + V[k][1]) / 2;
    const cx = Math.floor(x / 2), cy = Math.floor(y / 2);
    cell[i] = cx + cy * cols; bit[i] = 1 << ((Math.floor(x) & 1) + (Math.floor(y) & 1) * 2);
    col[i] = k * 3 + prev; prev = k; px[i] = x; py[i] = y; vk[i] = k;
  }
  const mask = new Uint8Array(cols * rows), cc = new Uint8Array(cols * rows);
  return (t) => {
    const c = t % P;
    const f = Math.min(1, c / BUILD);
    const n = Math.max(40, Math.floor(N * f * f));
    mask.fill(0);
    for (let i = 20; i < n; i++) { mask[cell[i]] |= bit[i]; cc[cell[i]] = col[i]; }
    g.clear();
    for (let i = 0; i < mask.length; i++) if (mask[i]) { g.ch[i] = QUAD[mask[i]]; g.co[i] = String(cc[i]); }
    // faint outline of the big triangle
    for (let s = 0; s < 3; s++) {
      const [ax, ay] = V[s], [bx, by] = V[(s + 1) % 3];
      for (let q = 0; q <= 1; q += 0.004) {
        const ix = Math.floor((ax + (bx - ax) * q) / 2), iy = Math.floor((ay + (by - ay) * q) / 2);
        if (g.get(ix, iy) === " ") g.set(ix, iy, "·", "a");
      }
    }
    // the hopping point, with a line toward the corner it is jumping to
    if (c < BUILD) {
      const i = n - 1;
      const k = vk[Math.min(N - 1, i + 1)];
      g.line(px[i] / 2, py[i] / 2, V[k][0] / 2, V[k][1] / 2, (lx, ly) => (g.get(lx, ly) === " " ? "·" : g.get(lx, ly)), "9");
      g.set(px[i] / 2, py[i] / 2, "●", "9");
      for (const [vx, vy] of V) g.set(vx / 2, vy / 2, "◆", "9");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spirograph":()=>{
/* spirograph: hypotrochoid curves drawn by a rolling wheel, layered in colour, then wiped for a new set. */
const { Grid, palette }=lib_kit;

const pal = palette([
  "#ff5a9a", "#3ad0ff", "#ffd23f", "#7dff8a", "#b07aff", "#ff8a3a", // 0-5 inks
  "#5a6080", "#2a2e48", "#ffffff",                                 // 6 gear, 7 ring, 8 pen
]);

const meta = {
  slug: "spirograph",
  name: "Spirograph",
  category: "algorithms",
  note: "A toothed wheel rolls inside a ring, its pen tracing hypotrochoid curves layered in colour, then a fresh set begins.",
  tags: ["hypotrochoid", "curves", "math", "loader"],
  cols: 80, rows: 36, fps: 30,
  palette: pal,
};

// [R, r, d]: integer R and r so every curve closes
const SETS = [
  [[8, 5, 4.2], [7, 3, 4.5], [11, 7, 3.2]],
  [[9, 4, 3.4], [10, 3, 2.5], [13, 8, 6]],
  [[12, 5, 4.5], [7, 2, 2.6], [11, 4, 5.5]],
];
const DRAW = 4.4, HOLD = 2.6;
const P = DRAW * 3 + HOLD;
const QUAD = " ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█";
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const DW = cols * 2, DH = rows * 2, CX = cols / 2, CY = rows, RAD = rows - 1.5;
  // pre-rasterise every curve into an ordered list of dots
  const curves = SETS.map((set, si) => set.map(([R, r, d], ci) => {
    const turns = r / gcd(R, r);
    const k = RAD / (R - r + d);
    const n = Math.floor(700 * turns);
    const dots = [];
    let lx = null, ly = null;
    for (let i = 0; i <= n; i++) {
      const th = (i / n) * turns * Math.PI * 2;
      const x = CX + ((R - r) * Math.cos(th) + d * Math.cos(((R - r) / r) * th)) * k;
      const y = CY + ((R - r) * Math.sin(th) - d * Math.sin(((R - r) / r) * th)) * k;
      if (lx !== null) {
        const st = Math.max(1, Math.ceil(Math.hypot((x - lx) * 2, y - ly)));
        for (let q = 1; q <= st; q++) dots.push([lx + ((x - lx) * q) / st, ly + ((y - ly) * q) / st, th]);
      } else dots.push([x, y, th]);
      lx = x; ly = y;
    }
    return { R, r, d, k, dots, col: String((si * 3 + ci) % 6) };
  }));
  const mask = new Uint8Array(cols * rows), cc = new Array(cols * rows).fill("0");
  const dot = (x, y, c) => {
    const ix = Math.floor(x * 2), iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= DW || iy >= DH) return;
    const ci = (ix >> 1) + (iy >> 1) * cols;
    mask[ci] |= 1 << ((ix & 1) + (iy & 1) * 2); cc[ci] = c;
  };
  return (t) => {
    const cyc = Math.floor(t / P), c = t - cyc * P;
    const set = curves[cyc % curves.length];
    mask.fill(0);
    let cur = null, curIdx = 0;
    for (let i = 0; i < 3; i++) {
      const s = set[i];
      const f = Math.min(1, Math.max(0, (c - i * DRAW) / DRAW));
      if (f <= 0) continue;
      const m = Math.floor(f * (s.dots.length - 1));
      for (let j = 0; j <= m; j++) dot(s.dots[j][0], s.dots[j][1], s.col);
      if (f < 1) { cur = s; curIdx = m; }
    }
    g.clear();
    for (let i = 0; i < mask.length; i++) if (mask[i]) { g.ch[i] = QUAD[mask[i]]; g.co[i] = cc[i]; }
    // the fixed ring and, while drawing, the rolling wheel with its pen arm
    const ringR = cur ? cur.R * cur.k : RAD;
    for (let a = 0; a < 360; a += 2) {
      const x = CX + Math.cos((a * Math.PI) / 180) * (ringR + 1), y = (CY + Math.sin((a * Math.PI) / 180) * (ringR + 1)) / 2;
      if (g.get(x, y) === " ") g.set(x, y, "·", "7");
    }
    if (cur) {
      const [px, py, th] = cur.dots[curIdx];
      const wx = CX + (cur.R - cur.r) * cur.k * Math.cos(th), wy = CY + (cur.R - cur.r) * cur.k * Math.sin(th);
      const wr = cur.r * cur.k;
      for (let a = 0; a < 360; a += 6) {
        const x = wx + Math.cos((a * Math.PI) / 180) * wr, y = (wy + Math.sin((a * Math.PI) / 180) * wr) / 2;
        if (g.get(x, y) === " ") g.set(x, y, "·", "6");
      }
      g.line(wx, wy / 2, px, py / 2, (x, y) => (g.get(x, y) === " " ? "·" : g.get(x, y)), "6");
      g.set(wx, wy / 2, "+", "6");
      g.set(px, py / 2, "●", "8");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"truchet-tiles":()=>{
/* truchet-tiles: quarter-circle Truchet tiles that turn in waves, re-routing one long flowing pattern. */
const { Grid, palette, gradient, KEYS, clamp, smooth }=lib_kit;

const HUES = ["#ff5a7a", "#ffb03a", "#ffe45a", "#5aff9a", "#3ad0ff", "#8a6aff"];
const TUBE = HUES.flatMap((h) => gradient(["#1a1020", h, "#ffffff"], 6).slice(1, 5)); // 4 shades per hue
const pal = palette([...TUBE, "#0c0e1c", "#151a30", "#1e2440"]);
const NH = HUES.length;
const BG0 = KEYS[NH * 4], BG1 = KEYS[NH * 4 + 1], BG2 = KEYS[NH * 4 + 2];

const meta = {
  slug: "truchet-tiles",
  name: "Truchet Tiles",
  category: "algorithms",
  note: "A grid of quarter-circle Truchet tiles turning in rippling waves, the tubes re-routing into new flowing paths.",
  tags: ["tiles", "pattern", "geometry", "wallpaper", "hero"],
  cols: 96, rows: 36, fps: 24,
  palette: pal,
};

const TW = 8, TH = 4, PER = 3.2, TURN = 0.55;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NX = Math.ceil(cols / TW), NY = Math.ceil(rows / TH);
  const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const base = [], offs = [], slow = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    base.push(hash(i, j) > 0.5 ? 1 : 0);
    offs.push(hash(i + 50, j + 90) * 0.4);
    slow.push(hash(i + 7, j + 3) > 0.5);
  }
  return (t) => {
    const wx = NX / 2 + Math.cos(t * 0.23) * NX * 0.4, wy = NY / 2 + Math.sin(t * 0.31) * NY * 0.4;
    // per-tile rotation angle in quarter turns, continuous in t
    const ang = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = i + j * NX;
      const s = (t - Math.hypot(i - wx, (j - wy) * 1.2) * 0.22 - offs[k]) / PER;
      const n = Math.floor(s), fr = (s - n) * PER;
      const turn = smooth(clamp(fr / TURN));
      // half the tiles turn every period, the rest every other period, so the routes keep changing
      ang[k] = slow[k] ? Math.floor(n / 2) + ((n & 1) ? turn : 0) : n + turn;
    }
    const hueShift = t * 0.15;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = Math.floor(x / TW), j = Math.floor(y / TH);
      const k = i + j * NX;
      let u = (x % TW + 0.5) / TW - 0.5, v = (y % TH + 0.5) / TH - 0.5;
      const a = -ang[k] * (Math.PI / 2), ca = Math.cos(a), sa = Math.sin(a);
      const ru = u * ca - v * sa + 0.5, rv = u * sa + v * ca + 0.5;
      const o = base[k];
      const d1 = o ? Math.hypot(ru, rv) : Math.hypot(ru - 1, rv);
      const d2 = o ? Math.hypot(ru - 1, rv - 1) : Math.hypot(ru, rv - 1);
      const e = Math.min(Math.abs(d1 - 0.5), Math.abs(d2 - 0.5));
      if (e < 0.19) {
        const core = 1 - e / 0.19;
        const lvl = core > 0.75 ? 3 : core > 0.45 ? 2 : core > 0.2 ? 1 : 0;
        const hue = Math.floor(((x / cols + y / rows * 0.5 + hueShift) % 1) * NH) % NH;
        g.set(x, y, lvl >= 2 ? "█" : lvl === 1 ? "▓" : "▒", KEYS[hue * 4 + lvl]);
      } else {
        const inside = d1 < 0.5 || d2 < 0.5;
        const par = (i + j + o + Math.round(ang[k])) & 1;
        g.set(x, y, inside !== !!par ? "░" : "·", inside !== !!par ? BG1 : (x + y) % 2 ? BG2 : BG0);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"voronoi-cells":()=>{
/* voronoi-cells: drifting seed points and the Voronoi regions they claim, shaded like stained glass. */
const { Grid, palette, gradient, KEYS, rng, clamp, TAU }=lib_kit;

const HUES = ["#ff4a6a", "#ff9a3a", "#ffd23f", "#9aff5a", "#3fe0a0", "#3fd0ff", "#4a7aff", "#9a6aff", "#e06aff", "#ff6ab0", "#ffb07a", "#5affd0", "#7ab0ff", "#d0ff6a"];
const SH = HUES.flatMap((h) => gradient(["#0a0a14", h, "#ffffff"], 5).slice(1, 5)); // 4 shades each
const pal = palette([...SH, "#05050a", "#ffffff"]);
const NS = HUES.length;
const EDGE = KEYS[NS * 4], DOT = KEYS[NS * 4 + 1];

const meta = {
  slug: "voronoi-cells",
  name: "Voronoi Cells",
  category: "algorithms",
  note: "Fourteen drifting seed points and the Voronoi regions they claim, shaded like moving stained glass.",
  tags: ["voronoi", "geometry", "math", "wallpaper", "hero"],
  cols: 92, rows: 36, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(9);
  const seeds = Array.from({ length: NS }, () => ({
    cx: 8 + r() * (cols - 16), cy: 4 + r() * (rows - 8) * 2,
    ax: 6 + r() * 14, ay: 4 + r() * 10, fx: 0.08 + r() * 0.12, fy: 0.07 + r() * 0.12, p: r() * TAU,
  }));
  const sx = new Float32Array(NS), sy = new Float32Array(NS);
  return (t) => {
    for (let i = 0; i < NS; i++) {
      const s = seeds[i];
      sx[i] = clamp(s.cx + Math.sin(t * s.fx * TAU * 0.5 + s.p) * s.ax, 1, cols - 2);
      sy[i] = clamp(s.cy + Math.cos(t * s.fy * TAU * 0.5 + s.p * 1.7) * s.ay, 1, rows * 2 - 2);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const py = y * 2 + 1;
      let d1 = 1e9, d2 = 1e9, k = 0;
      for (let i = 0; i < NS; i++) {
        const dx = x - sx[i], dy = py - sy[i];
        const d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; k = i; } else if (d < d2) d2 = d;
      }
      const a = Math.sqrt(d1), b = Math.sqrt(d2);
      const gap = b - a;
      if (gap < 1.1) { g.set(x, y, gap < 0.55 ? " " : "░", EDGE); continue; }
      const v = clamp(1 - a / 18);
      const edge = clamp(gap / 8);
      const lvl = Math.min(3, Math.floor((v * 0.7 + edge * 0.3) * 4));
      g.set(x, y, lvl >= 3 ? "█" : lvl === 2 ? "▓" : lvl === 1 ? "▒" : "░", KEYS[k * 4 + lvl]);
    }
    for (let i = 0; i < NS; i++) g.set(Math.round(sx[i]), Math.floor(sy[i] / 2), "●", DOT);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wave-function-collapse":()=>{
/* wave-function-collapse: a terrain map solved tile by tile, each choice narrowing what its neighbours can still become. */
const { Grid, palette, KEYS, rng }=lib_kit;

const TER = [
  ["#0a2a5a", "#123a7a"], ["#1a5aa8", "#2a74c8"], ["#c8b070", "#e0c888"], ["#3a8a3a", "#5aaa48"],
  ["#1a5a2a", "#246a34"], ["#7a6048", "#9a7a5a"], ["#dce6f0", "#ffffff"],
];
const all = [...TER.flat(), "#262b3e", "#353c56", "#4a5472", "#66729a", "#fff0a0"];

const meta = {
  slug: "wave-function-collapse",
  name: "Wave Function Collapse",
  category: "algorithms",
  note: "A terrain map is solved by wave function collapse, the lowest entropy tile collapsing first and every choice narrowing what its neighbours can become.",
  tags: ["wfc", "procedural", "map", "algorithm", "tiles", "hero"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(all),
};

const TW = 48, TH = 32, NT = TW * TH, P = 15, SOLVE = 11;
const WEIGHT = [3, 4, 2, 6, 4, 2, 1];
const GLY = [["▓", "≈"], ["▒", "~"], ["░", "▒"], ["▒", "\""], ["▲", "▓"], ["▓", "▲"], ["█", "▓"]];
const POP = new Uint8Array(128).map((_, m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; });
const pop = (m) => POP[m];
const UNK = 14, HI = 18;

function solve(seed) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const r = rng(seed * 97 + attempt * 7919 + 1);
    const mask = new Uint8Array(NT).fill(127);
    const tie = new Float32Array(NT).map(() => r());
    const hist = Array.from({ length: NT }, () => [[0, 127]]);
    let step = 0, ok = true;
    const q = [];
    for (;;) {
      let bi = -1, be = 99;
      for (let i = 0; i < NT; i++) {
        const c = pop(mask[i]);
        if (c > 1 && c + tie[i] < be) { be = c + tie[i]; bi = i; }
      }
      if (bi < 0) break;
      step++;
      // weighted pick among the remaining options
      let tot = 0;
      for (let k = 0; k < 7; k++) if (mask[bi] >> k & 1) tot += WEIGHT[k];
      let v = r() * tot, pick = 0;
      for (let k = 0; k < 7; k++) if (mask[bi] >> k & 1) { v -= WEIGHT[k]; if (v <= 0) { pick = k; break; } }
      mask[bi] = 1 << pick; hist[bi].push([step, mask[bi]]);
      q.length = 0; q.push(bi);
      while (q.length && ok) {
        const i = q.pop(), m = mask[i];
        const allow = (m | (m << 1) | (m >> 1)) & 127;
        const x = i % TW, y = (i - x) / TW;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= TW || Y >= TH) continue;
          const j = X + Y * TW, nm = mask[j] & allow;
          if (nm === mask[j]) continue;
          if (!nm) { ok = false; break; }
          mask[j] = nm; hist[j].push([step, nm]); q.push(j);
        }
      }
      if (!ok) break;
    }
    if (ok) return { hist, steps: step };
  }
  return null;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  let cyc = -1, S = null;
  const cell = new Uint8Array(NT), at = new Int32Array(NT);
  return (t) => {
    const c = Math.floor(t / P), p = t - c * P;
    if (c !== cyc) { cyc = c; S = solve(c + 1); }
    const k = Math.floor(Math.min(1, p / SOLVE) * S.steps);
    const recent = Math.max(2, S.steps / (SOLVE * 24) * 6);
    for (let i = 0; i < NT; i++) {
      const h = S.hist[i];
      let j = 0;
      while (j + 1 < h.length && h[j + 1][0] <= k) j++;
      cell[i] = h[j][1]; at[i] = h[j][0];
    }
    for (let ty = 0; ty < TH; ty++) for (let tx = 0; tx < TW; tx++) {
      const i = tx + ty * TW, m = cell[i], n = pop(m);
      if (n === 1) {
        const v = 31 - Math.clz32(m);
        const fresh = k - at[i] < recent && p < SOLVE + 0.2;
        const hsh = (tx * 73856093) ^ (ty * 19349663);
        for (let s = 0; s < 2; s++) {
          const alt = ((hsh >>> (s * 3)) & 7) < 2;
          g.set(tx * 2 + s, ty, GLY[v][alt ? 1 : 0], fresh ? KEYS[HI] : KEYS[v * 2 + (((hsh >>> (s + 5)) & 3) === 0 ? 1 : 0)]);
        }
      } else {
        // undecided: the fewer options left, the more solid it looks
        const ch = n >= 6 ? "·" : n >= 4 ? ":" : "░";
        const key = KEYS[UNK + (n >= 6 ? 0 : n >= 4 ? 1 : n === 3 ? 2 : 3)];
        g.set(tx * 2, ty, ch, key); g.set(tx * 2 + 1, ty, n >= 6 ? " " : ch, key);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
