// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"cylinder":()=>{
/* cylinder: a striped can tumbling slowly, its sides and caps lit and depth-sorted. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const RED = gradient(["#2a0608", "#6e1218", "#c2252c", "#ff6a5c", "#ffe0d8"], 12);
const CREAM = gradient(["#2a2418", "#6e6248", "#c2b48c", "#f2e8c8", "#ffffff"], 12);
const meta = {
  slug: "cylinder",
  name: "Cylinder",
  category: "solids",
  note: "A striped cylinder tumbling slowly in space, its curved side and flat caps lit and depth-sorted.",
  tags: ["3d", "cylinder", "can", "loader", "hero"],
  cols: 56, rows: 30, fps: 30,
  palette: palette([...RED, ...CREAM]),   // 0-b red, c-n cream
};

const RAMP = ":-=+*#%@@@";
const N = 32;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const VERTS = [], FACES = [];
  const R = 0.85, H = 1.1;
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; VERTS.push([Math.cos(a) * R, H, Math.sin(a) * R]); }
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; VERTS.push([Math.cos(a) * R, -H, Math.sin(a) * R]); }
  for (let i = 0; i < N; i++) FACES.push([i, (i + 1) % N, N + (i + 1) % N, N + i]);
  FACES.push([...Array(N).keys()], [...Array(N).keys()].map((i) => N + i));
  const D = 6, SC = 15;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  const paint = (l, f) => {
    const cream = f >= N || Math.floor(f / 2) % 2 === 1;
    return [RAMP[Math.min(9, Math.floor((0.12 + l * 0.88) * 10))], KEYS[(cream ? 12 : 0) + Math.min(11, Math.floor((0.2 + l * 0.8) * 12))]];
  };
  return (t) => {
    g.clear();
    const V = VERTS.map((v) => rz(rx(ry(v, t * 0.9), 0.5 + Math.sin(t * 0.4) * 0.35), 0.35 + Math.sin(t * 0.3) * 0.3));
    mesh(g, V, FACES, P, paint, null);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"double-helix":()=>{
/* double-helix: two glossy strands twisting around each other, joined by coloured base pairs. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const SA = gradient(["#071a33", "#174f8f", "#3d9bff", "#bfe2ff"], 10);
const SB = gradient(["#331407", "#8f3f17", "#ff8a3d", "#ffe0bf"], 10);
const PAIRS = ["#7ee787", "#ff7b72", "#ffd166", "#d2a8ff"];
const meta = {
  slug: "double-helix",
  name: "Double Helix",
  category: "solids",
  note: "Two glossy strands twisting around each other like DNA, joined by coloured base pairs and depth-sorted as they turn.",
  tags: ["3d", "dna", "science", "loader", "hero"],
  cols: 52, rows: 36, fps: 30,
  palette: palette([...SA, ...SB, ...PAIRS]),   // 0-9 blue strand, a-j orange strand, k-n pairs
};

const RAMP = ".:-=+*#%@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = 0.85, TR = 0.17, TW = 1.75, Y0 = -2.05, Y1 = 2.05, OFF = Math.PI * 0.82;
  const NS = 520, NR = 14;
  const D = 6, SC = 16;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  return (t) => {
    g.clear();
    const spin = t * 0.9, tilt = 0.12;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const view = ([x, y, z]) => [x * ct - y * st, x * st + y * ct, z];   // gentle lean
    for (let strand = 0; strand < 2; strand++) {
      const base = strand ? 10 : 0;
      for (let i = 0; i <= NS; i++) {
        const y = Y0 + ((Y1 - Y0) * i) / NS;
        const a = y * TW + spin + strand * OFF;
        const c = [Math.cos(a) * R, y, Math.sin(a) * R];
        // tube around the curve: radial and a vertical-ish binormal
        const rad = [Math.cos(a), 0, Math.sin(a)];
        const tan = unit([-Math.sin(a) * R * TW, 1, Math.cos(a) * R * TW]);
        const bin = cross(tan, rad);
        for (let j = 0; j < NR; j++) {
          const b = (j / NR) * TAU, cb = Math.cos(b), sb = Math.sin(b);
          const n = view([rad[0] * cb + bin[0] * sb, rad[1] * cb + bin[1] * sb, rad[2] * cb + bin[2] * sb]);
          if (n[2] > 0.3) continue;
          const p = view([c[0] + (rad[0] * cb + bin[0] * sb) * TR, c[1] + (rad[1] * cb + bin[1] * sb) * TR, c[2] + (rad[2] * cb + bin[2] * sb) * TR]);
          const s = P(p), l = lightOf(n, 0.22, 0.8, 20);
          g.setZ(s[0], s[1], s[2], RAMP[Math.min(8, Math.floor((0.1 + l * 0.9) * 9))], KEYS[base + Math.min(9, Math.floor((0.1 + l * 0.9) * 10))]);
        }
      }
    }
    // base pairs: rungs from one strand to the other, two colours meeting in the middle
    for (let r = 0; r < 18; r++) {
      const y = Y0 + 0.11 + r * 0.225;
      const a = y * TW + spin;
      const A = view([Math.cos(a) * R, y, Math.sin(a) * R]), B = view([Math.cos(a + OFF) * R, y, Math.sin(a + OFF) * R]);
      const sa = P(A), sb = P(B);
      const kind = (r * 7 + 3) % 4, k1 = KEYS[20 + kind], k2 = KEYS[20 + (kind ^ 1)];
      const n = Math.max(2, Math.ceil(Math.abs(sb[0] - sa[0]) * 1.5));
      for (let s = 1; s < n; s++) {
        const f = s / n;
        g.setZ(sa[0] + (sb[0] - sa[0]) * f, sa[1] + (sb[1] - sa[1]) * f, sa[2] + (sb[2] - sa[2]) * f - 0.004, "=", f < 0.5 ? k1 : k2);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"gyroscope-rings":()=>{
/* gyroscope-rings: three nested gimbal rings turning on their pivots around a fast spinning rotor. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const GOLD = gradient(["#1c1204", "#5a3c0c", "#b07a1c", "#f0c050", "#fff2c0", "#ffffff"], 12);
const STEEL = gradient(["#0c1016", "#2a3440", "#5c6c80", "#a8b8cc", "#eef4fa", "#ffffff"], 12);
const COP = gradient(["#1a0a06", "#5a2412", "#b0552c", "#f09a6a", "#ffe0cc", "#ffffff"], 12);
const meta = {
  slug: "gyroscope-rings",
  name: "Gimbal Gyroscope",
  category: "solids",
  note: "A gyroscope of three nested gold, steel and copper rings, each turning on its own pivot around a fast spinning rotor disc.",
  tags: ["3d", "gyroscope", "rings", "gimbal", "loader", "hero"],
  cols: 70, rows: 36, fps: 30,
  palette: palette([...GOLD, ...STEEL, ...COP, "#0a0c12"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // a ring (torus) in the xy plane: major radius R, tube r
  const ring = (R, r, nu, nv) => {
    const P = [], N = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const u = (i / nu) * TAU, v = (j / nv) * TAU;
      const n = [Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)];
      P.push([Math.cos(u) * R + n[0] * r, Math.sin(u) * R + n[1] * r, n[2] * r * 1.6]); N.push(n);
    }
    return { P, N };
  };
  const rings = [ring(1.55, 0.09, 360, 14), ring(1.22, 0.09, 300, 14), ring(0.9, 0.09, 240, 14)];
  // rotor: a flat disc with a rim, plus an axle
  const rotor = { P: [], N: [], s: [] };
  for (let i = 0; i < 64; i++) for (let j = 0; j < 14; j++) {
    const a = (i / 64) * TAU, rr = 0.1 + (j / 13) * 0.55;
    for (const side of [-1, 1]) { rotor.P.push([Math.cos(a) * rr, Math.sin(a) * rr, side * 0.06]); rotor.N.push([0, 0, side]); rotor.s.push(Math.floor(i / 8) & 1); }
  }
  for (let i = 0; i < 80; i++) for (let j = 0; j < 4; j++) {
    const a = (i / 80) * TAU, z = -0.06 + j * 0.04;
    rotor.P.push([Math.cos(a) * 0.65, Math.sin(a) * 0.65, z]); rotor.N.push([Math.cos(a), Math.sin(a), 0]); rotor.s.push(2);
  }
  for (let j = 0; j < 40; j++) { rotor.P.push([0, 0, -0.95 + j * 0.0475]); rotor.N.push([0.7, 0.7, 0]); rotor.s.push(2); }
  const D = 6, SC = 16;
  const draw = (m, obj, fam, stripes) => {
    for (let i = 0; i < obj.P.length; i++) {
      const p = app(m, obj.P[i]);
      let n = app(m, obj.N[i]);
      if (n[2] > 0) n = [-n[0], -n[1], -n[2]];
      const k = D / (p[2] + D);
      let l = lit(n, 0.16, 0.7, 26);
      if (stripes && obj.s[i] === 1) l *= 0.62;
      const f = stripes && obj.s[i] === 2 ? 1 : fam;
      g.setZ(cols / 2 + p[0] * k * SC, rows / 2 - p[1] * k * SC * 0.5, k, blk(l), KEYS[f * 12 + Math.min(11, Math.floor((0.05 + l * 0.95) * 12))]);
    }
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cols / 2) / 36, (y - rows / 2) / 18);
      if (d > 0.9 && ((x + y) & 1)) g.set(x, y, "░", KEYS[36]);
    }
    const view = mat(0.35, 0, 0);
    const a1 = t * 0.5, a2 = t * 0.83, a3 = t * 1.21;
    const mOuter = mul(view, mat(0, a1, 0));                       // outer ring turns on the vertical
    const mMid = mul(mOuter, mat(a2, Math.PI / 2, 0));             // middle ring pivots on the outer's horizontal pins
    const mIn = mul(mMid, mat(0, a3 * 0.6 + 0.6, 0));              // inner ring pivots inside the middle
    const mRot = mul(mIn, mat(0, Math.PI / 2, t * 9));             // rotor spins fast on the inner ring's axis
    draw(mOuter, rings[0], 0, false);
    draw(mMid, rings[1], 1, false);
    draw(mIn, rings[2], 2, false);
    draw(mRot, rotor, 0, true);
    // fixed stand: a post under the outer ring and a weighted foot
    const yb = Math.round(rows / 2 + 1.62 * SC * 0.5 * (D / (D + 0.0)) * Math.cos(0.35));
    for (let y = yb; y < rows - 2; y++) g.setZ(cols / 2, y, -1, "█", KEYS[16]), g.setZ(cols / 2 - 1, y, -1, "▓", KEYS[15]);
    for (let x = -9; x <= 9; x++) { g.setZ(cols / 2 + x, rows - 2, -1, "▀", KEYS[Math.abs(x) < 6 ? 17 : 15]); g.setZ(cols / 2 + x, rows - 1, -1, "▀", KEYS[14]); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"heart-3d":()=>{
/* heart-3d: a solid 3D heart surface beating slowly and turning a little side to side. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const RED = gradient(["#1f0306", "#5c0a14", "#a8142a", "#e8304a", "#ff8a9a", "#fff0f2"], 14);
const meta = {
  slug: "heart-3d",
  name: "Heart 3D",
  category: "solids",
  note: "A solid 3D heart surface beating slowly with a lub-dub pulse, turning a little side to side as small hearts drift up behind it.",
  tags: ["3d", "heart", "love", "valentine", "hero"],
  cols: 64, rows: 30, fps: 30,
  palette: palette([...RED, "#3a0d18", "#5a1626"]),   // 0-d red, e f drifting hearts
};

const RAMP = ".:-=+*#%@";
// the classic heart surface; z is up, y is depth
const F = (x, y, z) => { const a = x * x + 2.25 * y * y + z * z - 1; return a * a * a - x * x * z * z * z - 0.1125 * y * y * z * z * z; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2 - 0.5, SY = 11.5, SX = SY * 2;
  const r = rng(5);
  const drift = Array.from({ length: 14 }, () => [r() * cols, r() * 10, 0.6 + r() * 0.8]);
  return (t) => {
    g.clear();
    for (const [x0, ph, sp] of drift) {
      const y = rows - ((t * sp * 2 + ph * 3) % (rows + 4));
      g.set(x0 + Math.sin(t + ph) * 2, y, "♥", sp > 1 ? "f" : "e");
    }
    const b = (t % 1.3);
    const pulse = Math.exp(-((b / 0.1) ** 2)) + 0.55 * Math.exp(-(((b - 0.28) / 0.09) ** 2));
    const s = 1 + 0.08 * pulse;
    const th = Math.sin(t * 0.55) * 0.75, c = Math.cos(th), sn = Math.sin(th);
    // object coords from view coords (X right, Y up, Z depth away)
    const f = (X, Y, Z) => { const ox = (X * c - Z * sn) / s, oy = (X * sn + Z * c) / s, oz = Y / s; return F(ox, oy, oz + 0.08); };
    for (let y = 0; y < rows; y++) {
      const Y = (cy - y - 0.5) / SY;
      if (Y < -1.25 || Y > 1.35) continue;
      for (let x = 0; x < cols; x++) {
        const X = (x + 0.5 - cx) / SX;
        if (Math.abs(X) > 1.35) continue;
        // march from the front until we enter the surface, then refine
        let z0 = -1.3, hit = false;
        for (let k = 0; k < 40; k++) {
          const z1 = z0 + 0.065;
          if (f(X, Y, z1) < 0) {
            let lo = z0, hi = z1;
            for (let m = 0; m < 6; m++) { const mid = (lo + hi) / 2; if (f(X, Y, mid) < 0) hi = mid; else lo = mid; }
            z0 = hi; hit = true; break;
          }
          z0 = z1;
        }
        if (!hit) continue;
        const e = 0.01, v = f(X, Y, z0);
        const n = unit([f(X + e, Y, z0) - v, f(X, Y + e, z0) - v, f(X, Y, z0 + e) - v]);
        const l = lightOf(n, 0.22, 0.9, 28);
        g.setZ(x, y, -z0, RAMP[Math.min(8, Math.floor((0.12 + l * 0.88) * 9))], KEYS[Math.min(13, Math.floor((0.1 + l * 0.9) * 14))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"icosahedron":()=>{
/* icosahedron: a twenty-faced solid turning slowly, each facet lit flat. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const SEA = gradient(["#062226", "#0f4f55", "#1f8f8a", "#62d6c2", "#e3fff7"], 12);
const meta = {
  slug: "icosahedron",
  name: "Icosahedron",
  category: "solids",
  note: "A twenty-faced solid turning on two axes, every triangular facet lit flat in shades of teal.",
  tags: ["3d", "polyhedron", "geometry", "loader", "hero"],
  cols: 56, rows: 28, fps: 30,
  palette: palette([...SEA, "#f2fffb"]),
};

const RAMP = ":-=+*#%@@@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const p = (1 + Math.sqrt(5)) / 2;
  const VERTS = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) VERTS.push([0, a, b], [a, b, 0], [b, 0, a]);
  const FACES = [];
  const d2 = (u, v) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2;
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++)
    if (Math.abs(d2(VERTS[i], VERTS[j]) - 4) < 1e-6 && Math.abs(d2(VERTS[j], VERTS[k]) - 4) < 1e-6 && Math.abs(d2(VERTS[i], VERTS[k]) - 4) < 1e-6) FACES.push([i, j, k]);
  const S0 = 1 / Math.hypot(1, p);
  const D = 6, SC = 20;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  const paint = (l) => [RAMP[Math.min(9, Math.floor((0.12 + l * 0.88) * 10))], KEYS[Math.min(11, Math.floor((0.2 + l * 0.8) * 12))]];
  return (t) => {
    g.clear();
    const V = VERTS.map((v) => rx(ry([v[0] * S0, v[1] * S0, v[2] * S0], t * 0.6), 0.35 + t * 0.27));
    mesh(g, V, FACES, P, paint, null);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"klein-bottle":()=>{
/* klein-bottle: the classic bottle-shaped Klein bottle, its neck passing through its own side, turning slowly. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const OUT = gradient(["#140620", "#3c1260", "#7a2aa8", "#c46ae0", "#f4c8ff", "#ffffff"], 12);
const INN = gradient(["#04161a", "#0c3e48", "#1a7a84", "#4cc4c4", "#b8f4ee", "#ffffff"], 12);
const meta = {
  slug: "klein-bottle",
  name: "Klein Bottle",
  category: "solids",
  note: "A Klein bottle turning slowly, its narrow neck curling back through the side to join the base, the two sides of the one surface lit violet and teal.",
  tags: ["3d", "klein", "topology", "math", "hero"],
  cols: 72, rows: 36, fps: 30,
  palette: palette([...OUT, ...INN, "#0a0612", "#120a1e"]),
};

function bottle(u, v) {
  const cu = Math.cos(u), su = Math.sin(u), cv = Math.cos(v), sv = Math.sin(v);
  const c2 = cu * cu, c3 = c2 * cu, c4 = c2 * c2, c5 = c4 * cu, c6 = c4 * c2, c7 = c6 * cu;
  const x = -(2 / 15) * cu * (3 * cv - 30 * su + 90 * c4 * su - 60 * c6 * su + 5 * cu * cv * su);
  const y = -(1 / 15) * su * (3 * cv - 3 * c2 * cv - 48 * c4 * cv + 48 * c6 * cv - 60 * su + 5 * cu * cv * su
    - 5 * c3 * cv * su - 80 * c5 * cv * su + 80 * c7 * cv * su);
  const z = (2 / 15) * (3 + 5 * cu * su) * sv;
  return [x, y, z];
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NU = 230, NV = 70;
  const pts = [], nrm = [], par = [];
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const u = ((i + 0.5) / NU) * Math.PI, v = (j / NV) * TAU;
    const p = bottle(u, v), e = 1e-3;
    const du = sub(bottle(u + e, v), bottle(u - e, v)), dv = sub(bottle(u, v + e), bottle(u, v - e));
    pts.push(p); nrm.push(unit(cross(du, dv))); par.push(u / Math.PI);
    for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); }
  }
  const c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  const sc = 2 / Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
  for (const p of pts) for (let k = 0; k < 3; k++) p[k] = (p[k] - c[k]) * sc;
  const D = 6, SC = 31;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x + y * 3) % 7 === 0) g.set(x, y, "·", KEYS[24]);
    // bottle stands upright (its y axis), swings on y and rocks a little
    const m = mul(mat(0.22 + 0.1 * Math.sin(t * 0.4), 0, 0.08 * Math.sin(t * 0.31)), mat(0, t * 0.6, 0));
    for (let i = 0; i < pts.length; i++) {
      const p = app(m, pts[i]);
      let n = app(m, nrm[i]);
      let side = 0;
      if (n[2] > 0) { n = [-n[0], -n[1], -n[2]]; side = 1; }
      const k = D / (p[2] + D);
      const sx = cols / 2 + p[0] * k * SC, sy = rows / 2 - p[1] * k * SC * 0.5;
      const l = lit(n, 0.2, 0.6, 24);
      const band = (Math.floor(par[i] * 18) & 1) ? 0.9 : 1;
      const li = Math.min(11, Math.floor((0.06 + l * band * 0.94) * 12));
      g.setZ(sx, sy, k, blk(l * band), KEYS[side * 12 + li]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lit-sphere":()=>{
/* lit-sphere: a shaded ball with a rotating striped surface, a glint and a soft floor shadow. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const H1 = gradient(["#2a0608", "#8a1a1e", "#e8443c", "#ffb0a0"], 8);
const H2 = gradient(["#2a2200", "#8a6a00", "#f2c230", "#fff0b0"], 8);
const H3 = gradient(["#061428", "#14407a", "#2f86e0", "#a8d4ff"], 8);
const WH = gradient(["#26262a", "#7a7a80", "#d8d8dc", "#ffffff"], 8);
const meta = {
  slug: "lit-sphere",
  name: "Lit Sphere",
  category: "solids",
  note: "A shaded ball with red, yellow and blue panels turning on a tilted axis, with a bright glint and a soft floor shadow.",
  tags: ["3d", "sphere", "ball", "loader", "hero"],
  cols: 60, rows: 30, fps: 30,
  palette: palette([...H1, ...H2, ...H3, ...WH, "#141418", "#1e1e24"]),   // 0-7 red, 8-f yellow, g-n blue, o-v white, w x shadow
};

const RAMP = ".:-=+*#%@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = 13.5, RR = 12.2, RC = RR * 2;
  const tilt = 0.42;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  return (t) => {
    g.clear();
    // floor shadow
    const sy = cy + RR + 1.6;
    for (let y = Math.floor(sy - 2); y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x + 0.5 - cx - 3) / (RC * 0.85), (y + 0.5 - sy) / 2.2);
      if (d < 1) g.set(x, y, d < 0.6 ? "▒" : "░", d < 0.6 ? "x" : "w");
    }
    const spin = t * 0.9, cs = Math.cos(spin), ss = Math.sin(spin);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const nx = (x + 0.5 - cx) / RC, ny = -(y + 0.5 - cy) / RR;
      const r2 = nx * nx + ny * ny;
      if (r2 >= 1) continue;
      const nz = -Math.sqrt(1 - r2);
      const l = lightOf([nx, ny, nz], 0.24, 0.9, 30);
      // into the ball's own frame: undo tilt (about z), then spin (about y)
      const px = nx * ct + ny * st, py = -nx * st + ny * ct, pz = nz;
      const ox = px * cs - pz * ss, oz = px * ss + pz * cs;
      const lat = Math.asin(Math.max(-1, Math.min(1, py)));
      let lon = Math.atan2(oz, ox); if (lon < 0) lon += TAU;
      let base;
      if (Math.abs(lat) > 1.15) base = 24;
      else base = [0, 8, 16][Math.floor((lon / TAU) * 6) % 3];
      const edge = Math.abs(((lon / TAU) * 6) % 1 - 0.5) > 0.47 && Math.abs(lat) < 1.15;
      if (edge) base = 24;
      const ch = edge ? "░▒▓█"[Math.min(3, Math.floor(l * 4))] : RAMP[Math.min(8, Math.floor((0.1 + l * 0.9) * 9))];
      g.set(x, y, ch, KEYS[base + Math.min(7, Math.floor((0.08 + l * 0.92) * 8))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mobius-strip":()=>{
/* mobius-strip: a one-sided band with a half twist, turning slowly, its colour flowing around the loop. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const A = gradient(["#04161a", "#0d4a52", "#1fa39a", "#7ff0c8", "#eafff6"], 10);
const B = gradient(["#14061f", "#45156b", "#8e3bd1", "#d39bff", "#f8efff"], 10);
const meta = {
  slug: "mobius-strip",
  name: "Mobius Strip",
  category: "solids",
  note: "A one-sided band with a half twist turning slowly, its colour shifting from teal to violet as it travels around the loop.",
  tags: ["3d", "math", "topology", "loader", "hero"],
  cols: 66, rows: 30, fps: 30,
  palette: palette([...A, ...B]),   // 0-9 teal, a-j violet
};

const RAMP = ".:-=+*#%@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NU = 640, NV = 24, W = 0.48;
  const pts = [];
  const S = (u, v) => { const r = 1 + v * Math.cos(u / 2); return [r * Math.cos(u), v * Math.sin(u / 2), r * Math.sin(u)]; };
  for (let i = 0; i < NU; i++) {
    const u = (i / NU) * TAU;
    for (let j = 0; j <= NV; j++) {
      const v = -W + (2 * W * j) / NV;
      const p = S(u, v);
      const n = unit(cross(sub(S(u + 0.001, v), S(u - 0.001, v)), sub(S(u, v + 0.001), S(u, v - 0.001))));
      // colour runs teal to violet and back over one full trip
      const hueSide = Math.sin(u / 2) ** 2 > 0.5 ? 1 : 0;
      const stripe = j === 0 || j === NV;
      pts.push(p[0], p[1], p[2], n[0], n[1], n[2], hueSide, stripe ? 1 : 0);
    }
  }
  const D = 5.5, SC = 23;
  return (t) => {
    g.clear();
    const A1 = t * 0.5, B1 = 0.62 + Math.sin(t * 0.35) * 0.18;
    const cA = Math.cos(A1), sA = Math.sin(A1), cB = Math.cos(B1), sB = Math.sin(B1);
    for (let i = 0; i < pts.length; i += 8) {
      const x = pts[i] * cA + pts[i + 2] * sA, z = -pts[i] * sA + pts[i + 2] * cA, y = pts[i + 1];
      const y2 = y * cB - z * sB, z2 = y * sB + z * cB;
      let nx = pts[i + 3] * cA + pts[i + 5] * sA, nz = -pts[i + 3] * sA + pts[i + 5] * cA, ny = pts[i + 4];
      let ny2 = ny * cB - nz * sB, nz2 = ny * sB + nz * cB;
      if (nz2 > 0) { nx = -nx; ny2 = -ny2; nz2 = -nz2; }   // one surface, lit from whichever side we see
      const k = D / (z2 + D);
      const l = lightOf([nx, ny2, nz2], 0.26, 0.7, 20);
      const base = pts[i + 6] ? 10 : 0;
      const li = pts[i + 7] ? 9 : Math.min(9, Math.floor((0.1 + l * 0.9) * 10));
      g.setZ(cols / 2 + x * k * SC, rows / 2 - y2 * k * SC * 0.5, k, pts[i + 7] ? "#" : RAMP[Math.min(8, Math.floor((0.1 + l * 0.9) * 9))], KEYS[base + li]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"octahedron":()=>{
/* octahedron: an eight-faced gem spinning on its axis, its faces in two alternating colours. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const A = gradient(["#1a0a2e", "#4a1f80", "#8a4fd8", "#c9a2ff", "#f6eeff"], 12);
const B = gradient(["#0a1d2e", "#164a7a", "#2f8fd0", "#8fd6ff", "#eef9ff"], 12);
const meta = {
  slug: "octahedron",
  name: "Octahedron",
  category: "solids",
  note: "An eight-faced gem spinning on its axis and rocking gently, with faces lit in alternating violet and blue.",
  tags: ["3d", "gem", "polyhedron", "loader", "hero"],
  cols: 48, rows: 30, fps: 30,
  palette: palette([...A, ...B, "#ffffff"]),   // 0-b violet, c-n blue, o edge
};

const RAMP = ":-=+*#%@@@";
const VERTS = [[1, 0, 0], [-1, 0, 0], [0, 1.25, 0], [0, -1.25, 0], [0, 0, 1], [0, 0, -1]];
const FACES = [];
for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) FACES.push([x, y, z]);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const D = 6, SC = 19;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  const paint = (l, f) => {
    const odd = (f + (f >> 1) + (f >> 2)) & 1;
    return [RAMP[Math.min(9, Math.floor((0.12 + l * 0.88) * 10))], KEYS[(odd ? 12 : 0) + Math.min(11, Math.floor((0.2 + l * 0.8) * 12))]];
  };
  return (t) => {
    g.clear();
    const V = VERTS.map((v) => rz(rx(ry(v, t * 0.9), 0.25 + Math.sin(t * 0.6) * 0.15), Math.sin(t * 0.45) * 0.12));
    mesh(g, V, FACES, P, paint, null);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"puzzle-cube-turns":()=>{
/* puzzle-cube-turns: a three by three colour puzzle cube turning its layers, scrambling and then solving itself. */
const { Grid, palette, gradient, KEYS, smooth }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const ST = [["#3a0606", "#e02a2a", "#ffb0a8"], ["#3a1a00", "#ff8a1a", "#ffd8a8"], ["#0a2a0a", "#2ab04a", "#b8f8c0"],
  ["#06143a", "#2a6ae8", "#b8d4ff"], ["#3a3200", "#f2d020", "#fff6b0"], ["#2a2a2e", "#e8e8ec", "#ffffff"]];
const FAM = ST.map((s) => gradient(s, 7));
const BODY = gradient(["#060608", "#141418", "#26262c", "#3a3a42"], 4);
const meta = {
  slug: "puzzle-cube-turns",
  name: "Puzzle Cube Turns",
  category: "solids",
  note: "A three by three colour puzzle cube turning while its layers twist one quarter turn at a time, scrambling and then solving itself.",
  tags: ["3d", "cube", "puzzle", "loader", "game", "hero"],
  cols: 64, rows: 32, fps: 30,
  palette: palette([...FAM.flat(), ...BODY, "#0c0c12"]),
};

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const MOVES = [[1, 1, 1], [0, -1, 1], [2, 1, -1], [1, -1, -1], [0, 1, 1], [2, -1, 1], [1, 1, -1], [0, -1, -1]];

function axisRot(ax, a) { return mat(ax === 0 ? a : 0, ax === 1 ? a : 0, ax === 2 ? a : 0); }

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const home = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) home.push([x, y, z]);
  const SEQ = [...MOVES, ...MOVES.slice().reverse().map(([a, l, d]) => [a, l, -d])];
  const DUR = 0.75, NM = SEQ.length;
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const quadF = (c, d, s) => {
    const ax = d[0] ? [0, 1, 0] : [1, 0, 0], bx = d[2] ? [0, 1, 0] : d[0] ? [0, 0, 1] : [0, 0, 1];
    const u = d[1] ? [1, 0, 0] : ax, w = d[1] ? [0, 0, 1] : (d[0] ? [0, 0, 1] : [0, 1, 0]);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + d[0] * s[0] + (u[0] * a + w[0] * b) * s[1], c[1] + d[1] * s[0] + (u[1] * a + w[1] * b) * s[1], c[2] + d[2] * s[0] + (u[2] * a + w[2] * b) * s[1]]);
  };
  const D = 9, SC = 11;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC * 1.0, rows / 2 + 0.5 - v[1] * k * SC * 0.5, k]; };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x + y * 2) % 5 === 0) g.set(x, y, "·", KEYS[46]);
    const step = Math.floor(t / DUR), fr = smooth(Math.min(1, ((t % DUR) / DUR) * 1.25));
    const done = step % NM;
    const R = home.map(() => ID);
    const inLayer = (i, ax, l) => Math.round(app(R[i], home[i])[ax]) === l;
    for (let s = 0; s < done; s++) {
      const [ax, l, d] = SEQ[s];
      const q = axisRot(ax, (d * Math.PI) / 2).map(Math.round);
      for (let i = 0; i < home.length; i++) if (inLayer(i, ax, l)) R[i] = mul(q, R[i]);
    }
    const [cax, cl, cd] = SEQ[done];
    const part = axisRot(cax, (cd * Math.PI) / 2 * fr);
    const view = mul(mat(-0.52, 0, 0), mat(0, t * 0.35 + 0.6, 0));
    for (let i = 0; i < home.length; i++) {
      const M = mul(view, inLayer(i, cax, cl) ? mul(part, R[i]) : R[i]);
      const h = home[i];
      DIRS.forEach((d, di) => {
        const n = app(M, d);
        if (n[2] > 0.02) return;
        const l = lit(n, 0.25, 0.5, 20);
        const body = quadF(h, d, [0.5, 0.5]).map((v) => P(app(M, v)));
        const bc = KEYS[42 + Math.min(3, Math.floor(l * 4))];
        tri(g, body[0], body[1], body[2], "█", bc); tri(g, body[0], body[2], body[3], "█", bc);
        const outer = (d[0] && h[0] === d[0]) || (d[1] && h[1] === d[1]) || (d[2] && h[2] === d[2]);
        if (!outer) return;
        const st = quadF(h, d, [0.505, 0.4]).map((v) => P(app(M, v)));
        const co = KEYS[di * 7 + Math.min(6, Math.floor((0.1 + l * 0.9) * 7))], ch = blk(0.15 + l);
        tri(g, st[0], st[1], st[2], ch, co); tri(g, st[0], st[2], st[3], ch, co);
      });
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pyramid":()=>{
/* pyramid: a square pyramid turning over a soft shadow, lit like sandstone. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const SAND = gradient(["#2a1a0c", "#6b4420", "#b77a35", "#e8b867", "#fff1c9"], 12);
const meta = {
  slug: "pyramid",
  name: "Pyramid",
  category: "solids",
  note: "A square pyramid turning slowly above its shadow, each sandstone face lit flat with bright edges.",
  tags: ["3d", "pyramid", "loader", "hero", "terminal"],
  cols: 56, rows: 28, fps: 30,
  palette: palette([...SAND, "#fff8e6", "#1c140c", "#2a1f14"]),   // c edge, d e shadow
};

const RAMP = ":-=+*#%@@@";
const VERTS = [[-1, -0.75, -1], [1, -0.75, -1], [1, -0.75, 1], [-1, -0.75, 1], [0, 1.15, 0]];
const FACES = [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const D = 6, SC = 17;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - 1 - v[1] * k * SC * 0.5, k]; };
  const paint = (l) => [RAMP[Math.min(9, Math.floor((0.12 + l * 0.88) * 10))], KEYS[Math.min(11, Math.floor((0.2 + l * 0.8) * 12))]];
  return (t) => {
    g.clear();
    const tilt = 0.32 + Math.sin(t * 0.5) * 0.08;
    // floor shadow: an ellipse under the pyramid
    const sy = rows / 2 - 1 + 0.95 * SC * 0.5 + 2.2;
    for (let y = Math.floor(sy - 2); y <= sy + 2; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x + 0.5 - cols / 2) / 20, (y + 0.5 - sy) / 2.4);
      if (d < 1) g.set(x, y, d < 0.6 ? "▒" : "░", d < 0.6 ? "e" : "d");
    }
    const V = VERTS.map((v) => rx(ry(v, t * 0.7), tilt));
    mesh(g, V, FACES, P, paint, "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rotating-cube":()=>{
/* rotating-cube: a solid lit cube tumbling on two axes, with bright edges. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const SHADE = gradient(["#0d1b2e", "#1d4a7a", "#3f86c4", "#8fd0ff", "#eaf7ff"], 12);
const meta = {
  slug: "rotating-cube",
  name: "Rotating Cube",
  category: "solids",
  note: "A solid cube tumbling on two axes, each face lit flat with a character ramp and crisp bright edges.",
  tags: ["3d", "cube", "loader", "hero", "terminal"],
  cols: 56, rows: 28, fps: 30,
  palette: palette([...SHADE, "#f5fbff"]),
};

const RAMP = ":-=+*#%@@@";
const VERTS = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const D = 6, SC = 14;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  const paint = (l) => [RAMP[Math.min(9, Math.floor((0.12 + l * 0.88) * 10))], KEYS[Math.min(11, Math.floor((0.2 + l * 0.8) * 12))]];
  return (t) => {
    g.clear();
    const V = VERTS.map((v) => rx(ry(rz(v, t * 0.31), t * 0.83), t * 0.57 + 0.4));
    mesh(g, V, FACES, P, paint, null);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rotating-dodecahedron":()=>{
/* rotating-dodecahedron: a solid twelve-faced dodecahedron tumbling, each pentagon lit in its own colour. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const FAM = [
  gradient(["#0b1a2a", "#174a6e", "#2f8fc4", "#8fd6ff", "#effaff"], 10),
  gradient(["#1e0d06", "#6a2a10", "#d0642a", "#ffb070", "#fff0e0"], 10),
  gradient(["#0c1e10", "#1e5a2c", "#3caa5a", "#a0eab0", "#f0fff2"], 10),
];
const meta = {
  slug: "rotating-dodecahedron",
  name: "Dodecahedron",
  category: "solids",
  note: "A solid dodecahedron tumbling on three axes, its twelve pentagon faces lit in blue, amber and green with crisp edges.",
  tags: ["3d", "dodecahedron", "platonic", "loader", "hero"],
  cols: 64, rows: 32, fps: 30,
  palette: palette([...FAM[0], ...FAM[1], ...FAM[2], "#ffffff", "#c9d6e3"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const p = (1 + Math.sqrt(5)) / 2, q = 1 / p;
  const V = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]);
  for (const a of [-q, q]) for (const b of [-p, p]) { V.push([0, a, b]); V.push([a, b, 0]); V.push([b, 0, a]); }
  // faces: the five vertices nearest each icosahedron direction, sorted around it
  const dirs = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) { dirs.push([0, b, a]); dirs.push([a, 0, b]); dirs.push([b, a, 0]); }
  const F = dirs.map((d) => {
    const n = unit(d);
    const ids = V.map((v, i) => [v[0] * n[0] + v[1] * n[1] + v[2] * n[2], i]).sort((A, B) => B[0] - A[0]).slice(0, 5).map((e) => e[1]);
    const u = unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), w = cross(n, u);
    ids.sort((i, j) => Math.atan2(V[i][0] * w[0] + V[i][1] * w[1] + V[i][2] * w[2], V[i][0] * u[0] + V[i][1] * u[1] + V[i][2] * u[2])
      - Math.atan2(V[j][0] * w[0] + V[j][1] * w[1] + V[j][2] * w[2], V[j][0] * u[0] + V[j][1] * u[1] + V[j][2] * u[2]));
    return { ids, n };
  });
  // colour families so neighbours rarely match: opposite faces share a colour
  F.forEach((f, i) => (f.fam = Math.floor(i / 4) % 3));
  const D = 7, SC = 15.5;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC * 0.98, rows / 2 - v[1] * k * SC * 0.5 * 0.98, k]; };
  return (t) => {
    g.clear();
    // backdrop: a soft dark vignette so the frame is never bare
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x - cols / 2) / cols, (y - rows / 2) / rows * 0.6);
      if (d > 0.36) g.set(x, y, "░", KEYS[0]);
    }
    const m = mat(t * 0.47 + 0.3, t * 0.71, t * 0.23);
    const W = V.map((v) => app(m, v));
    const S = W.map(P);
    for (const f of F) {
      const n = app(m, f.n);
      if (n[2] > 0.02) continue;
      const l = Math.min(0.9, lit(n, 0.32, 0.45, 26));
      const k = Math.min(8, Math.floor((0.1 + l * 0.9) * 9.4));
      const ch = blk(l), co = KEYS[f.fam * 10 + k];
      const id = f.ids;
      for (let i = 1; i + 1 < 5; i++) tri(g, S[id[0]], S[id[i]], S[id[i + 1]], ch, co);
      for (let i = 0; i < 5; i++) {
        const a = S[id[i]], b = S[id[(i + 1) % 5]];
        seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), KEYS[l > 0.5 ? 30 : 31], 0.01);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rotating-star":()=>{
/* rotating-star: a thick five-pointed star extruded in 3D, spinning and catching the light. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const GOLD = gradient(["#2a1800", "#7a4a00", "#d08a10", "#ffd04a", "#fff6c8"], 12);
const meta = {
  slug: "rotating-star",
  name: "Rotating Star",
  category: "solids",
  note: "A thick five-pointed gold star extruded in 3D, spinning on its axis and catching the light on its bevels.",
  tags: ["3d", "star", "award", "loader", "hero"],
  cols: 56, rows: 30, fps: 30,
  palette: palette([...GOLD, "#fffbe8", "#3a2a10"]),
};

const RAMP = ":-=+*#%@@@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const VERTS = [], FACES = [];
  const ring = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU, r = i % 2 ? 0.46 : 1.15;
    ring.push([Math.sin(a) * r, Math.cos(a) * r]);
  }
  const Z = 0.26;
  ring.forEach(([x, y]) => VERTS.push([x, y, -Z]));           // 0-9 front
  ring.forEach(([x, y]) => VERTS.push([x, y, Z]));            // 10-19 back
  VERTS.push([0, 0, -Z - 0.22], [0, 0, Z + 0.22]);            // 20, 21 raised centres for a bevel
  for (let i = 0; i < 10; i++) {
    const j = (i + 1) % 10;
    FACES.push([20, i, j], [21, 10 + j, 10 + i], [i, j, 10 + j, 10 + i]);
  }
  const D = 6, SC = 17;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  const paint = (l) => [RAMP[Math.min(9, Math.floor((0.12 + l * 0.88) * 10))], KEYS[Math.min(11, Math.floor((0.2 + l * 0.8) * 12))]];
  return (t) => {
    g.clear();
    const u = t * 0.9 + 1.4, spin = u - 0.42 * Math.sin(2 * u);   // lingers face-on, sweeps through edge-on
    const V = VERTS.map((v) => rx(ry(v, spin), Math.sin(t * 0.7) * 0.25));
    mesh(g, V, FACES, P, paint, null);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sphere-cube-morph":()=>{
/* sphere-cube-morph: a solid that swells from a ball into a cube and back while it turns, six faces in six colours. */
const { Grid, palette, gradient, KEYS, smooth, clamp }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const HUES = [["#2a0608", "#e8443c", "#ffd0c8"], ["#2a1a00", "#f2a230", "#fff0c8"], ["#062010", "#38c060", "#d0ffd8"],
  ["#06142a", "#2f86e0", "#c8e4ff"], ["#1a062a", "#a050e0", "#ecd0ff"], ["#1a1a1c", "#c8c8cc", "#ffffff"]];
const FAMS = HUES.map((h) => gradient([h[0], h[1], h[2]], 8));
const meta = {
  slug: "sphere-cube-morph",
  name: "Sphere to Cube Morph",
  category: "solids",
  note: "A turning solid that swells from a smooth ball into a sharp cube and back, each of its six sides painted its own colour.",
  tags: ["3d", "morph", "sphere", "cube", "loader", "hero"],
  cols: 64, rows: 32, fps: 30,
  palette: palette([...FAMS.flat(), "#0e0e14"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // sample the cube surface on a grid per face; keep both the cube point and its sphere twin
  const N = 70, Q = [], F = [];
  const AX = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  AX.forEach(([a, b, c, s], fi) => {
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const q = [0, 0, 0];
      q[a] = (i / N) * 2 - 1; q[b] = (j / N) * 2 - 1; q[c] = s;
      Q.push(q); F.push(fi);
    }
  });
  const shape = (q, m) => {
    const l = Math.hypot(q[0], q[1], q[2]);
    const r = lerp3(q.map((v) => v / l), q, m);
    return r;
  };
  const lerp3 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const D = 6, SC = 19.5;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x + 2 * y) % 6 === 0) g.set(x, y, "·", KEYS[48]);
    const ph = (t % 6) / 6;
    const mm = smooth(clamp(Math.abs(ph * 2 - 1) * 1.6 - 0.3));
    const size = lerp(1.0, 0.86, mm);
    const R = mat(t * 0.5 + 0.5, t * 0.7, 0.2);
    const e = 0.02;
    for (let i = 0; i < Q.length; i++) {
      const q = Q[i];
      const p = shape(q, mm);
      // normal by finite differences along the two face axes
      const [a, b] = AX[F[i]];
      const qa = q.slice(), qb = q.slice();
      qa[a] += e; qb[b] += e;
      let n = unit(cross(sub(shape(qa, mm), p), sub(shape(qb, mm), p)));
      if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) n = [-n[0], -n[1], -n[2]];
      const v = app(R, [p[0] * size, p[1] * size, p[2] * size]);
      const nn = app(R, n);
      if (nn[2] > 0) { nn[0] = -nn[0]; nn[1] = -nn[1]; nn[2] = -nn[2]; }
      const k = D / (v[2] + D);
      const l = lit(nn, 0.3, 0.55, 24);
      g.setZ(cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k, blk(l), KEYS[F[i] * 8 + Math.min(7, Math.floor((0.06 + l * 0.94) * 8))]);
    }
    return g.frame();
  };
}
function lerp(a, b, f) { return a + (b - a) * f; }

return {meta,create:makeArtwork};
},
"spinning-coin":()=>{
/* spinning-coin: a gold coin with a raised star spinning on its edge above its own shadow. */
const { Grid, palette, gradient, KEYS, TAU, clamp }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const GOLD = gradient(["#1a0e02", "#4a2c06", "#8a5a10", "#c8901c", "#f0c040", "#ffe48a", "#fff8dc", "#ffffff"], 16);
const meta = {
  slug: "spinning-coin",
  name: "Spinning Gold Coin",
  category: "solids",
  note: "A thick gold coin with a raised star and a ridged rim spinning on its edge, its shadow stretching and shrinking on the floor below.",
  tags: ["3d", "coin", "gold", "loader", "game", "reward"],
  cols: 56, rows: 30, fps: 30,
  palette: palette([...GOLD, "#0c0b10", "#16141c", "#201d28"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = 1, TH = 0.16;
  // a five-pointed star as a polar radius test
  const inStar = (x, y) => {
    const a = Math.atan2(y, x) + Math.PI / 2, r = Math.hypot(x, y);
    const k = (((a / TAU) * 5) % 1 + 1) % 1;
    const lim = 0.28 + 0.34 * Math.abs(k - 0.5) * 2;
    return r < lim;
  };
  const P = [], N = [], F = [];
  const NR = 34, NA = 150;
  for (const side of [-1, 1]) {
    for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) {
      const r = (i / NR) * R, a = (j / NA) * TAU;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const rim = r > 0.84;
      const star = inStar(x, side * y);
      const groove = r > 0.78 && r <= 0.84;
      const z = side * (TH + (rim ? 0.05 : star ? 0.045 : groove ? -0.02 : 0));
      let n = [0, 0, side];
      if (star) n = unit([x * 0.9, y * 0.9, side]);   // a domed star catches the light
      if (groove) n = unit([-x * 0.5, -y * 0.5, side]);
      P.push([x, y, z]); N.push(n); F.push(star || rim ? 1 : 0.7);
    }
  }
  // the ridged edge
  for (let j = 0; j < 260; j++) for (let k = 0; k < 9; k++) {
    const a = (j / 260) * TAU, z = -TH - 0.05 + (k / 8) * (TH + 0.05) * 2;
    const ridge = (j & 1) ? 1 : 0.86;
    P.push([Math.cos(a) * R, Math.sin(a) * R, z]); N.push([Math.cos(a) * ridge, Math.sin(a) * ridge, 0]); F.push(1);
  }
  const D = 6, SC = 21, cy = rows / 2 - 2;
  return (t) => {
    g.clear();
    // floor gradient so the frame is never empty
    for (let y = rows - 7; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "░", KEYS[17]);
    const spin = t * 1.9 + 0.6;
    const bob = Math.sin(t * 1.2) * 0.6;
    // shadow: an ellipse whose width follows the coin's projected width
    const w = Math.max(0.12, Math.abs(Math.cos(spin))) * 15 + 3;
    for (let y = rows - 6; y < rows - 1; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot((x + 0.5 - cols / 2) / w, (y + 0.5 - (rows - 3.5)) / 1.8);
      if (d < 1) g.set(x, y, d < 0.6 ? "▓" : "▒", KEYS[16]);
    }
    const m = mat(0.12, spin, 0.06 * Math.sin(t));
    for (let i = 0; i < P.length; i++) {
      const p = app(m, P[i]);
      let n = app(m, N[i]);
      const k = D / (p[2] + D);
      if (n[2] > 0.0) continue;
      const l = lit(n, 0.18, 0.95, 18) * F[i];
      g.setZ(cols / 2 + p[0] * k * SC, cy + bob - p[1] * k * SC * 0.5, k, blk(l), KEYS[Math.min(15, Math.floor((0.08 + l * 0.92) * 16))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spinning-torus":()=>{
/* spinning-torus: a lit ring turning on two axes. */
const { Grid, TAU, RAMPS, ramp }=lib_kit;

const meta = {
  slug: "spinning-torus",
  name: "Spinning Torus",
  category: "solids",
  note: "A lit ring turning slowly on two axes, shaded with a classic character ramp.",
  tags: ["3d", "loader", "hero", "terminal"],
  cols: 48, rows: 24, fps: 30,
};

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const R1 = 1, R2 = 2.1, K2 = 6;
  const K1 = (meta.cols * K2 * 0.36) / (R1 + R2);
  const L = [0, 0.7071, -0.7071];
  return (t) => {
    g.clear();
    const A = t * 0.9, B = t * 0.45;
    const cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
    for (let th = 0; th < TAU; th += 0.08) {
      const ct = Math.cos(th), st = Math.sin(th);
      for (let ph = 0; ph < TAU; ph += 0.03) {
        const cp = Math.cos(ph), sp = Math.sin(ph);
        const h = R2 + R1 * ct;
        const x = h * (cB * cp + sA * sB * sp) - R1 * st * cA * sB;
        const y = h * (sB * cp - sA * cB * sp) + R1 * st * cA * cB;
        const z = K2 + cA * h * sp + R1 * st * sA;
        const ooz = 1 / z;
        const nx = ct * (cB * cp + sA * sB * sp) - st * cA * sB;
        const ny = ct * (sB * cp - sA * cB * sp) + st * cA * cB;
        const nz = cA * ct * sp + st * sA;
        const lum = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        g.setZ(meta.cols / 2 + K1 * ooz * x, meta.rows / 2 - K1 * 0.5 * ooz * y, ooz, ramp(0.08 + lum * 0.92, RAMPS.soft));
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spring-coil":()=>{
/* spring-coil: a steel coil spring hanging from a beam, bouncing a weight as it turns. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const STEEL = gradient(["#0b1016", "#26323f", "#566a80", "#a7bccf", "#f2f8ff"], 12);
const BRASS = gradient(["#1a1410", "#4a3a2a", "#8f7558", "#d8c3a0"], 8);
const meta = {
  slug: "spring-coil",
  name: "Spring Coil",
  category: "solids",
  note: "A steel coil spring hanging from a beam, stretching and recoiling under a turning weight, lit with a bright metallic glint.",
  tags: ["3d", "spring", "physics", "loader", "hero"],
  cols: 50, rows: 34, fps: 30,
  palette: palette([...STEEL, ...BRASS]),   // 0-b steel, c-j brass weight and beam
};

const RAMP = ".:-=+*#%@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = 0.85, TR = 0.15, TURNS = 5, NS = 640, NR = 12;
  const D = 6, SC = 15;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  const ring = [];
  for (let j = 0; j < NR; j++) ring.push([Math.cos((j / NR) * TAU), Math.sin((j / NR) * TAU)]);
  const BOX = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const BOXF = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]];
  return (t) => {
    g.clear();
    const bounce = Math.sin(t * 2.2);
    const yTop = 1.5;
    const H = 2.35 + bounce * 0.5;                      // spring length, the weight pulls it down
    const yBot = yTop - H;
    const A = t * 0.5, tilt = 0.24;
    const cA = Math.cos(A), sA = Math.sin(A), cT = Math.cos(tilt), sT = Math.sin(tilt);
    const view = (x, y, z) => { const x1 = x * cA + z * sA, z1 = -x * sA + z * cA; return [x1, y * cT - z1 * sT, y * sT + z1 * cT]; };
    const span = TURNS * TAU;
    for (let i = 0; i <= NS; i++) {
      const s = (i / NS) * span;
      const y = yTop - (H * i) / NS;
      const ca = Math.cos(s), sa = Math.sin(s);
      const tan = unit([-sa * R, -H / span, ca * R]);
      const rad = [ca, 0, sa];
      const bin = cross(tan, rad);
      for (const [cb, sb] of ring) {
        const nx = rad[0] * cb + bin[0] * sb, ny = rad[1] * cb + bin[1] * sb, nz = rad[2] * cb + bin[2] * sb;
        const n = view(nx, ny, nz);
        if (n[2] > 0.3) continue;
        const p = view(ca * R + nx * TR, y + ny * TR, sa * R + nz * TR);
        const sc = P(p), l = lightOf(n, 0.2, 1.0, 30);
        g.setZ(sc[0], sc[1], sc[2], RAMP[Math.min(8, Math.floor((0.1 + l * 0.9) * 9))], KEYS[Math.min(11, Math.floor((0.08 + l * 0.92) * 12))]);
      }
    }
    // the ceiling it hangs from
    const beam = Math.max(1, Math.floor(P(view(0, yTop, 0))[1] - (R * sT + TR + 0.12) * SC * 0.55) - 1);
    for (let x = 4; x < cols - 4; x++) g.set(x, beam, "▀", "f");
    for (let x = 6; x < cols - 6; x += 3) g.set(x, beam - 1, "╱", "d");
    // the weight on the end, a small lit block that turns with the spring
    const cen = view(0, yBot - 0.34, 0);
    const V = BOX.map(([x, y, z]) => view(x * 0.6, y * 0.32, z * 0.6));
    for (const f of BOXF) {
      let n = unit(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])));
      const c = f.reduce((m, i) => [m[0] + V[i][0], m[1] + V[i][1], m[2] + V[i][2]], [0, 0, 0]);
      if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
      const l = lightOf(n, 0.2, 0.6, 16);
      const S = f.map((i) => P([V[i][0] + cen[0], V[i][1] + cen[1], V[i][2] + cen[2]]));
      const ch = RAMP[Math.min(8, Math.floor((0.15 + l * 0.85) * 9))], co = KEYS[12 + Math.min(7, Math.floor((0.15 + l * 0.85) * 8))];
      tri(g, S[0], S[1], S[2], ch, co); tri(g, S[0], S[2], S[3], ch, co);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"terrain-flyover":()=>{
/* terrain-flyover: a low flight over an endless mesh of green valleys, rock and snowy ridges under a dusk sky. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#0c1030", "#24306a", "#5a4a8a", "#c06a78", "#f4a070"], 10));
add("land", gradient(["#0a1e14", "#14402a", "#2a6a34", "#5a8a3a", "#8a7a4a", "#8a6a54", "#b0a49a", "#e8eef4", "#ffffff"], 18));
add("fog", gradient(["#3a2e5a", "#7a5a80"], 2));
add("sun", ["#ffd8a0", "#fff4e0"]);
const meta = {
  slug: "terrain-flyover",
  name: "Terrain Mesh Flyover",
  category: "solids",
  note: "A low flight over an endless gridded landscape, green valleys rising to rocky ridges and snowy peaks that sweep toward the camera under a dusk sky.",
  tags: ["3d", "terrain", "landscape", "mesh", "flyover", "wallpaper"],
  cols: 100, rows: 36, fps: 24,
  palette: palette(all),
};
const K = (n, i) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // a tileable height map: four shifted noise samples blended across the tile
  const W = 256, HM = new Float32Array(W * W);
  const f = (x, y) => { const r = 1 - Math.abs(fbm(x * 0.018, y * 0.018, 5, 4) * 2 - 1); return r * r * 0.7 + fbm(x * 0.05, y * 0.05, 3, 9) * 0.3; };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / W;
    const h = f(x, y) * (1 - u) * (1 - v) + f(x + W, y) * u * (1 - v) + f(x, y + W) * (1 - u) * v + f(x + W, y + W) * u * v;
    HM[x + y * W] = h;
  }
  let lo = 1, hi = 0;
  for (const h of HM) { lo = Math.min(lo, h); hi = Math.max(hi, h); }
  for (let i = 0; i < HM.length; i++) { const v = (HM[i] - lo) / (hi - lo); HM[i] = Math.pow(v, 1.35) * 46; }
  const height = (x, z) => {
    const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
    const a = HM[(xi & 255) + (zi & 255) * W], b = HM[((xi + 1) & 255) + (zi & 255) * W];
    const c = HM[(xi & 255) + ((zi + 1) & 255) * W], d = HM[((xi + 1) & 255) + ((zi + 1) & 255) * W];
    return a + (b - a) * fx + (c - a) * fz * (1 - fx) + (d - b) * fz * fx;
  };
  const yb = new Float32Array(cols);
  const HOR = 13;
  return (t) => {
    g.clear();
    // sky
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(y / (HOR + 6));
      g.set(x, y, v > 0.55 ? "▒" : "░", K("sky", Math.min(9, Math.floor(v * 10))));
    }
    for (let y = HOR - 5; y < HOR + 3; y++) for (let x = 60; x < 86; x++) {
      const d = Math.hypot((x - 72) / 6, (y + 0.5 - (HOR - 1)) / 3);
      if (d < 1) g.set(x, y, d < 0.6 ? "█" : "▓", K("sun", d < 0.6 ? 1 : 0));
    }
    const camZ = t * 9, camX = 40 * Math.sin(t * 0.05) + 128;
    const yaw = 0.25 * Math.sin(t * 0.07);
    const camH = Math.max(height(camX, camZ), height(camX, camZ + 5), height(camX, camZ + 12) - 3, 24) + 5;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    yb.fill(rows);
    const FOC = 46;
    for (let x = 0; x < cols; x++) {
      const rx = (x - cols / 2) / FOC;
      const dx = rx * cy + sy, dz = cy - rx * sy;
      let d = 1.2;
      let pz = Math.floor((camZ + dz * d) / 5);
      while (d < 150 && yb[x] > 0) {
        const wx = camX + dx * d, wz = camZ + dz * d;
        const h = height(wx, wz);
        const sYf = HOR + ((camH - h) / d) * FOC * 0.5;
        const sY = Math.floor(sYf);
        if (sY < yb[x]) {
          const fog = clamp((d - 30) / 110);
          const hv = clamp(h / 46);
          // slope shading: compare with a sample toward the light
          const slope = clamp(0.55 + (height(wx - 1, wz - 1) - h) * 0.12);
          const gx = d < 55 && Math.abs(wx / 5 - Math.round(wx / 5)) < (d / FOC) / 5 * 0.55;
          const cz = Math.floor(wz / 5), gz = d < 55 && cz !== pz;
          let li = Math.floor(hv * 13 + slope * 5);
          li = Math.max(0, Math.min(17, Math.round(li * (1 - fog * 0.55))));
          for (let y = Math.max(0, sY); y < yb[x]; y++) {
            let ch = blkL(slope, fog), co = K("land", li);
            if (fog > 0.75) co = K("fog", fog > 0.9 ? 1 : 0);
            if ((gz && y === Math.max(0, sY)) || gx) { ch = "▓"; co = K("land", Math.min(17, li + 2)); }
            g.set(x, y, ch, co);
          }
          yb[x] = Math.max(0, sY);
        }
        pz = Math.floor(wz / 5);
        d += 0.12 + d * 0.012;
      }
    }
    return g.frame();
  };
}
function blkL(s, fog) {
  const v = s * (1 - fog * 0.6);
  return v > 0.62 ? "█" : v > 0.45 ? "▓" : v > 0.3 ? "▒" : "░";
}

return {meta,create:makeArtwork};
},
"tesseract":()=>{
/* tesseract: a 4D hypercube rotating through the fourth dimension, projected down to the screen. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const W = gradient(["#38e1ff", "#7a8cff", "#c45cff", "#ff5ad8"], 10);
const meta = {
  slug: "tesseract",
  name: "Tesseract",
  category: "solids",
  note: "A four dimensional hypercube turning through the fourth axis, its inner and outer cubes swapping places as it projects down.",
  tags: ["3d", "4d", "hypercube", "math", "hero"],
  cols: 60, rows: 30, fps: 30,
  palette: palette([...W, "#ffffff", "#2f5a7a", "#6a3a7a"]),   // 0-9 by w, a vertex, b c dim
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const V4 = [];
  for (let i = 0; i < 16; i++) V4.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  const E = [];
  for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (j > i) E.push([i, j]); }
  const D = 6, SC = 13.5;
  const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC, rows / 2 - v[1] * k * SC * 0.5, k]; };
  return (t) => {
    g.clear();
    const a = t * 0.55, b = t * 0.31;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const ws = [];
    const V = V4.map(([x, y, z, w]) => {
      // rotate in the xw and yz/zw planes
      let x1 = x * ca - w * sa, w1 = x * sa + w * ca;
      let z1 = z * cb - w1 * sb, w2 = z * sb + w1 * cb;
      ws.push(w2);
      const k4 = 2.6 / (3.2 - w2);
      return rx(ry([x1 * k4, y * k4, z1 * k4], t * 0.22 + 0.5), 0.38);
    });
    const S = V.map(P);
    const wk = (w) => KEYS[Math.max(0, Math.min(9, Math.round(((w + 1.75) / 3.5) * 9)))];
    // edges coloured by their position along w, dimmer on the far side
    for (const [i, j] of E) {
      const A = S[i], B = S[j];
      const ch = slopeChar(B[0] - A[0], B[1] - A[1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])) * 1.5));
      for (let s = 0; s <= n; s++) {
        const f = s / n, z = A[2] + (B[2] - A[2]) * f, w = ws[i] + (ws[j] - ws[i]) * f;
        g.setZ(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, z, ch, z < 0.985 ? (w < 0 ? "b" : "c") : wk(w));
      }
    }
    for (let i = 0; i < 16; i++) g.setZ(S[i][0], S[i][1], S[i][2] + 0.05, "●", ws[i] > 0 ? "a" : wk(ws[i]));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"torus-knot":()=>{
/* torus-knot: a glossy tube tied in a trefoil knot, turning slowly in space. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const GLOW = gradient(["#14051f", "#4a0f5e", "#a8237a", "#ff5c7a", "#ffb36b", "#fff4d6"], 14);
const meta = {
  slug: "torus-knot",
  name: "Torus Knot",
  category: "solids",
  note: "A glossy tube tied in a trefoil torus knot, turning slowly, lit and depth-sorted so it passes over and under itself.",
  tags: ["3d", "knot", "math", "loader", "hero"],
  cols: 64, rows: 32, fps: 30,
  palette: palette(GLOW),
};

const RAMP = ".:-=+*#%@";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const C = (s) => { const r = 2 + Math.cos(3 * s); return [r * Math.cos(2 * s) / 3, Math.sin(3 * s) / 3 * 1.1, r * Math.sin(2 * s) / 3]; };
  const NS = 1100, NR = 22, TR = 0.18;
  const pts = [];
  for (let i = 0; i < NS; i++) {
    const s = (i / NS) * TAU;
    const c = C(s), T = unit(sub(C(s + 0.001), C(s - 0.001)));
    const N1 = unit(cross(T, [0, 1, 0])), N2 = cross(T, N1);
    for (let j = 0; j < NR; j++) {
      const a = (j / NR) * TAU, ca = Math.cos(a), sa = Math.sin(a);
      const n = [N1[0] * ca + N2[0] * sa, N1[1] * ca + N2[1] * sa, N1[2] * ca + N2[2] * sa];
      pts.push(c[0] + n[0] * TR, c[1] + n[1] * TR, c[2] + n[2] * TR, n[0], n[1], n[2]);
    }
  }
  const D = 5, SC = 24;
  return (t) => {
    g.clear();
    const A = t * 0.45, B = 1.2 + Math.sin(t * 0.3) * 0.25;
    const cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
    for (let i = 0; i < pts.length; i += 6) {
      // rotate about y by A then about x by B, for point and normal
      let x = pts[i] * cA + pts[i + 2] * sA, z = -pts[i] * sA + pts[i + 2] * cA, y = pts[i + 1];
      const y2 = y * cB - z * sB, z2 = y * sB + z * cB;
      let nx = pts[i + 3] * cA + pts[i + 5] * sA, nz = -pts[i + 3] * sA + pts[i + 5] * cA, ny = pts[i + 4];
      const ny2 = ny * cB - nz * sB, nz2 = ny * sB + nz * cB;
      if (nz2 > 0.35) continue;                    // facing away, skip early
      const k = D / (z2 + D);
      const l = lightOf([nx, ny2, nz2], 0.22, 0.8, 24);
      g.setZ(cols / 2 + x * k * SC, rows / 2 - y2 * k * SC * 0.5, k, RAMP[Math.min(8, Math.floor((0.1 + l * 0.9) * 9))], KEYS[Math.min(13, Math.floor((0.1 + l * 0.9) * 14))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"trefoil-tube":()=>{
/* trefoil-tube: a thick candy-striped tube tied in a trefoil knot, its stripes flowing along the knot as it turns. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const A = gradient(["#1a0408", "#5a0c1a", "#c0203a", "#ff6a7a", "#ffd0d6", "#ffffff"], 12);
const B = gradient(["#14100a", "#4a3a26", "#a08a64", "#e8dcc0", "#fffaf0", "#ffffff"], 12);
const meta = {
  slug: "trefoil-tube",
  name: "Candy Trefoil Tube",
  category: "solids",
  note: "A fat red and cream striped tube tied in a trefoil knot, the stripes flowing around the loop while the knot slowly turns.",
  tags: ["3d", "knot", "trefoil", "tube", "loader", "hero"],
  cols: 72, rows: 34, fps: 30,
  palette: palette([...A, ...B, "#0c0a10"]),
};

const curve = (s) => [Math.sin(s) + 2 * Math.sin(2 * s), Math.cos(s) - 2 * Math.cos(2 * s), -Math.sin(3 * s)];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NS = 420, NR = 40, R = 0.62, SCL = 0.33;
  // parallel-transport frames along the closed curve
  const C = [], T = [], N1 = [], N2 = [];
  for (let i = 0; i < NS; i++) {
    const s = (i / NS) * TAU;
    C.push(curve(s));
    T.push(unit(sub(curve(s + 1e-3), curve(s - 1e-3))));
  }
  let n = unit(cross(T[0], [0, 0, 1]));
  for (let i = 0; i < NS; i++) {
    const tt = T[i];
    const d = n[0] * tt[0] + n[1] * tt[1] + n[2] * tt[2];
    n = unit([n[0] - d * tt[0], n[1] - d * tt[1], n[2] - d * tt[2]]);
    N1.push(n); N2.push(cross(tt, n));
  }
  const P = [], NN = [], S = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) {
    const a = (j / NR) * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const nn = [N1[i][0] * ca + N2[i][0] * sa, N1[i][1] * ca + N2[i][1] * sa, N1[i][2] * ca + N2[i][2] * sa];
    P.push([(C[i][0] + nn[0] * R) * SCL, (C[i][1] + nn[1] * R) * SCL, (C[i][2] + nn[2] * R) * SCL]);
    NN.push(nn); S.push(i / NS + j / NR * 0.08);
  }
  const D = 5, SC = 26;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (((x >> 1) + y) % 4 === 0) g.set(x, y, "·", KEYS[24]);
    const m = mat(0.5 + 0.25 * Math.sin(t * 0.33), t * 0.45, t * 0.12);
    const flow = t * 0.05;
    for (let i = 0; i < P.length; i++) {
      const p = app(m, P[i]), nn = app(m, NN[i]);
      if (nn[2] > 0.3) continue;
      const k = D / (p[2] + D);
      const l = lit(nn, 0.14, 0.75, 30);
      const st = Math.floor((S[i] - flow) * 24 + 1000) & 1;
      g.setZ(cols / 2 + p[0] * k * SC, rows / 2 - p[1] * k * SC * 0.5, k, blk(l), KEYS[st * 12 + Math.min(11, Math.floor((0.05 + l * 0.95) * 12))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"voxel-heart":()=>{
/* voxel-heart: a heart built from small lit cubes, turning slowly and beating. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const RED = gradient(["#1a0206", "#4a0612", "#8e0f24", "#d8223c", "#ff5a6a", "#ffb0b8", "#ffe8ea"], 14);
const meta = {
  slug: "voxel-heart",
  name: "Voxel Heart",
  category: "solids",
  note: "A chunky heart built from small red cubes, turning slowly and giving a double beat every couple of seconds.",
  tags: ["3d", "heart", "voxel", "love", "valentine", "hero"],
  cols: 64, rows: 32, fps: 30,
  palette: palette([...RED, "#3a0a14", "#0e0a0e", "#170e14"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H = 7;
  const inside = (x, y, z) => {
    // the classic heart surface, z up
    const a = x * x + 2.25 * y * y + z * z - 1;
    return a * a * a - x * x * z * z * z - 0.1125 * y * y * z * z * z < 0;
  };
  const vox = new Set(), key = (i, j, k) => i + j * 64 + k * 4096;
  const S = 1.3 / 6.5;
  for (let i = -H - 1; i <= H + 1; i++) for (let j = -H - 1; j <= H + 1; j++) for (let k = -H - 1; k <= H + 1; k++) {
    if (inside(i * S, j * S, k * S * 1.05 + 0.08)) vox.add(key(i + 20, j + 20, k + 20));
  }
  // exposed faces only: [corner list, normal]
  const faces = [];
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const v of vox) {
    const i = (v % 64) - 20, j = (Math.floor(v / 64) % 64) - 20, k = Math.floor(v / 4096) - 20;
    for (const d of DIRS) {
      if (vox.has(key(i + d[0] + 20, j + d[1] + 20, k + d[2] + 20))) continue;
      // build the quad on that side
      const c = [i + d[0] * 0.5, j + d[1] * 0.5, k + d[2] * 0.5];
      const ax = d[0] ? [0, 1, 0] : [1, 0, 0], bx = d[2] ? [0, 1, 0] : [0, 0, 1];
      const u = d[1] ? [1, 0, 0] : ax, w = d[1] ? [0, 0, 1] : bx;
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s1, s2]) => [c[0] + (u[0] * s1 + w[0] * s2) * 0.5, c[1] + (u[1] * s1 + w[1] * s2) * 0.5, c[2] + (u[2] * s1 + w[2] * s2) * 0.5]);
      faces.push({ q, n: d, par: (i + j + k) & 1 });
    }
  }
  const D = 34, SC = 30;
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x * 3 + y * 5) % 11 === 0) g.set(x, y, "·", KEYS[14]);
    const ph = t % 1.6;
    const beat = 1 + 0.07 * Math.exp(-(((ph - 0.1) / 0.07) ** 2)) + 0.045 * Math.exp(-(((ph - 0.36) / 0.07) ** 2));
    // heart z (point down) maps to screen up: tilt so the point is at the bottom
    const m = mul(mat(0, t * 0.7, 0), mat(-Math.PI / 2, 0, 0));
    const sc = beat * 1.0;
    const P = (v) => { const k = D / (v[2] + D); return [cols / 2 + v[0] * k * SC / H * 0.98 * sc, rows / 2 + 1 - v[1] * k * SC / H * 0.49 * sc, k]; };
    for (const f of faces) {
      const n = app(m, f.n);
      if (n[2] > 0.01) continue;
      const l = lit(n, 0.2, 0.5, 20) * (f.par ? 0.8 : 1);
      const W = f.q.map((v) => P(app(m, v)));
      const li = Math.min(13, Math.floor((0.05 + l * 0.95) * 14));
      const ch = blk(l), co = KEYS[li];
      tri(g, W[0], W[1], W[2], ch, co); tri(g, W[0], W[2], W[3], ch, co);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wireframe-city":()=>{
/* wireframe-city: a night flight down an avenue through a wireframe city, glowing edges racing past. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

/* small 3D kit for this piece: view space has +z away from the viewer, larger depth is nearer. */
const LT = (() => { const v = [-0.55, 0.62, -0.56], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lit(n, amb = 0.1, sp = 0.55, pw = 22) {
  const d = n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2];
  const rz = 2 * d * n[2] - LT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.88 + s * sp);
}
/** Rotation matrix from Euler angles (x, then y, then z). */
function mat(ax, ay, az) {
  const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
  // R = Rz * Ry * Rx
  return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
}
const mul = (m, n) => [
  m[0] * n[0] + m[1] * n[3] + m[2] * n[6], m[0] * n[1] + m[1] * n[4] + m[2] * n[7], m[0] * n[2] + m[1] * n[5] + m[2] * n[8],
  m[3] * n[0] + m[4] * n[3] + m[5] * n[6], m[3] * n[1] + m[4] * n[4] + m[5] * n[7], m[3] * n[2] + m[4] * n[5] + m[5] * n[8],
  m[6] * n[0] + m[7] * n[3] + m[8] * n[6], m[6] * n[1] + m[7] * n[4] + m[8] * n[7], m[6] * n[2] + m[7] * n[5] + m[8] * n[8]];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Filled triangle in screen cells with a depth test; points are [x, y, depth]. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const BLK = "░▒▓█";
/** Block shade glyph for a light level 0..1. */
const blk = (l) => BLK[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.68 ? 2 : 3];

const EDGE = gradient(["#0a2a3a", "#0e5a6e", "#18a0b8", "#4ee6f0", "#c8ffff"], 10);
const EDGE2 = gradient(["#2a0a30", "#5a1468", "#a02ab8", "#e85ae8", "#ffc8ff"], 10);
const SKY = gradient(["#02030a", "#060a1c", "#0e1430", "#1c1640", "#341848"], 6);
const meta = {
  slug: "wireframe-city",
  name: "Wireframe City Flyby",
  category: "solids",
  note: "A night flight down a long avenue between wireframe towers, cyan and magenta edges racing past over a gridded street.",
  tags: ["3d", "wireframe", "city", "flyover", "synthwave", "hero"],
  cols: 100, rows: 34, fps: 30,
  palette: palette([...EDGE, ...EDGE2, ...SKY, "#04060e", "#070a16", "#121c36"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const BL = 7, NB = 24;       // block length along the avenue; blocks in the repeating strip
  const r = rng(12);
  const towers = [];
  for (let j = 0; j < NB; j++) for (const side of [-1, 1]) for (let lane = 0; lane < 3; lane++) {
    const w = 2 + r() * 2.2, dpt = 2.4 + r() * 2.8;
    const h = lane === 0 ? 3 + r() * 9 : 6 + r() * 16;
    towers.push({ x: side * (5 + lane * 6.5 + r() * 1.5), z: j * BL + r() * 2, w, d: dpt, h, hue: r() < 0.3 ? 1 : 0 });
  }
  const LEN = NB * BL;
  const FOC = 30, HOR = 12;
  const P = (v) => { const z = Math.max(0.05, v[2]); return [cols / 2 + (v[0] / z) * FOC, HOR - (v[1] / z) * FOC * 0.5, 1 / z]; };
  const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [1, 2, 6, 5], [0, 3, 7, 4]];
  const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y <= HOR) g.set(x, y, y > HOR - 3 ? "▒" : "░", KEYS[20 + Math.min(5, Math.floor((y / HOR) * 6))]);
      else g.set(x, y, "░", KEYS[27]);
    }
    const camZ = t * 8, camY = 3.2 + 0.6 * Math.sin(t * 0.4), camX = 0.8 * Math.sin(t * 0.3);
    // street grid lines
    for (let k = 0; k < 40; k++) {
      const zw = Math.ceil(camZ / 2) * 2 + k * 2, z = zw - camZ;
      if (z < 0.6) continue;
      const a = P([-60 - camX, -camY, z]), b = P([60 - camX, -camY, z]);
      seg(g, a, b, "─", KEYS[Math.max(0, 4 - Math.floor(z / 14))], -1);
    }
    for (let lx = -36; lx <= 36; lx += 4) {
      const a = P([lx - camX, -camY, 0.8]), b = P([lx - camX, -camY, 90]);
      seg(g, a, b, lx === 0 ? "┊" : slopeChar(b[0] - a[0], b[1] - a[1]), KEYS[lx === 0 ? 13 : 2], -1);
    }
    const tilt = 0.04 * Math.sin(t * 0.3);
    for (const tw of towers) {
      let z = ((tw.z - camZ) % LEN + LEN) % LEN;
      if (z < 1.2 || z > 95) continue;
      const x0 = tw.x - camX - tw.w / 2, x1 = x0 + tw.w, y0 = -camY, y1 = tw.h - camY, z0 = z, z1 = z + tw.d;
      const V = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]
        .map(([x, y, zz]) => [x + y * tilt, y - x * tilt, zz]);
      const S = V.map(P);
      for (const f of FACES) { tri(g, S[f[0]], S[f[1]], S[f[2]], "░", KEYS[28]); tri(g, S[f[0]], S[f[2]], S[f[3]], "░", KEYS[28]); }
      const bright = Math.max(0, Math.min(9, Math.floor(10 - z / 9)));
      for (const [a, b] of EDGES) seg(g, S[a], S[b], slopeChar(S[b][0] - S[a][0], S[b][1] - S[a][1]), KEYS[tw.hue * 10 + bright], 0.004);
      // floor lines on the face toward the avenue
      const near = tw.x < 0 ? [1, 5] : [0, 4];
      for (let fy = 2.5; fy < tw.h - 0.5; fy += 2.5) {
        const a = P([V[near[0]][0], fy - camY, z0]), b = P([V[near[1]][0], fy - camY, z1]);
        seg(g, a, b, "·", KEYS[tw.hue * 10 + Math.max(0, bright - 3)], 0.002);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wireframe-globe":()=>{
/* wireframe-globe: a latitude and longitude wire sphere turning on a tilted axis. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

/* tiny 3D kit for this piece: view space has +z away from the viewer. */
const LIGHT = (() => { const v = [-0.72, 0.55, -0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Lambert plus a specular glint, 0..1, for a unit view-space normal. */
function lightOf(n, amb = 0.1, spec = 0.55, pw = 18) {
  const d = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  const rz = 2 * d * n[2] - LIGHT[2];
  const s = d > 0 && rz < 0 ? Math.pow(-rz, pw) : 0;
  return Math.min(1, amb + Math.max(0, d) * (1 - amb) * 0.78 + s * spec * 0.6);
}
/** Filled triangle in screen cells with a depth test; points are [x, y, depth], larger depth is nearer. */
function tri(g, a, b, c, ch, co) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(g.cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(g.rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
    g.setZ(x, y, w0 * a[2] + w1 * b[2] + w2 * c[2], typeof ch === "function" ? ch(w0, w1, w2) : ch, co);
  }
}
/** A depth-tested line between projected points, nudged toward the viewer by bias. */
function seg(g, a, b, ch, co, bias = 0) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.5));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    g.setZ(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + bias, typeof ch === "function" ? ch(f) : ch, co);
  }
}
/** Character for a line drawn in screen direction dx, dy (tall cells). */
function slopeChar(dx, dy) {
  const a = Math.atan2(dy * 2, dx), s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a));
  if (s < 0.38) return "─";
  if (c < 0.38) return "│";
  return (dx > 0) === (dy > 0) ? "╲" : "╱";
}
const rx = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x, y * c - z * s, y * s + z * c]; };
const ry = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, -x * s + z * c]; };
const rz = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Draw a mesh: V in view space, F as index lists (fans), each face lit flat. Normals face away from the origin when orient is set. */
function mesh(g, V, F, P, paint, edgeCo, orient = true) {
  const S = V.map(P);
  for (let f = 0; f < F.length; f++) {
    const idx = F[f];
    let n = unit(cross(sub(V[idx[1]], V[idx[0]]), sub(V[idx[2]], V[idx[0]])));
    const c = [0, 0, 0];
    for (const i of idx) { c[0] += V[i][0] / idx.length; c[1] += V[i][1] / idx.length; c[2] += V[i][2] / idx.length; }
    if (orient && n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = [-n[0], -n[1], -n[2]];
    const [ch, co] = paint(lightOf(n), f, n);
    for (let i = 1; i + 1 < idx.length; i++) tri(g, S[idx[0]], S[idx[i]], S[idx[i + 1]], ch, co);
    if (edgeCo) for (let i = 0; i < idx.length; i++) {
      const a = S[idx[i]], b = S[idx[(i + 1) % idx.length]];
      seg(g, a, b, slopeChar(b[0] - a[0], b[1] - a[1]), edgeCo, 0.012);
    }
  }
}

const FRONT = gradient(["#1f6f5a", "#3fbf8f", "#9ff5cf", "#eafff5"], 8);
const meta = {
  slug: "wireframe-globe",
  name: "Wireframe Globe",
  category: "solids",
  note: "A wire sphere of latitude and longitude lines turning on a tilted axis, near lines bright and far lines dim behind.",
  tags: ["3d", "globe", "world", "loader", "hero"],
  cols: 60, rows: 30, fps: 30,
  palette: palette([...FRONT, "#173a4a", "#0e2230", "#0a1820", "#ffd166"]),   // 0-7 front, 8 back, 9 shell, a shell dark, b equator
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = cols / 2, cy = rows / 2, RR = 13.4, RC = RR * 2;
  // points along every wire, in the globe's own frame, tagged as latitude or longitude
  const wires = [];
  for (let la = -60; la <= 60; la += 30) {
    const phi = (la * Math.PI) / 180, n = Math.ceil(260 * Math.cos(phi)) + 20;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; wires.push(Math.cos(phi) * Math.cos(a), Math.sin(phi), Math.cos(phi) * Math.sin(a), -Math.sin(a), 0, Math.cos(a), la === 0 ? 2 : 0); }
  }
  for (let lo = 0; lo < 180; lo += 30) {
    const th = (lo * Math.PI) / 180;
    for (let i = 0; i < 260; i++) { const b = (i / 260) * TAU; wires.push(Math.cos(b) * Math.cos(th), Math.sin(b), Math.cos(b) * Math.sin(th), -Math.sin(b) * Math.cos(th), Math.cos(b), -Math.sin(b) * Math.sin(th), 1); }
  }
  const tilt = 0.41, ct = Math.cos(tilt), st = Math.sin(tilt);
  return (t) => {
    g.clear();
    // a faint shell so the globe reads as a ball
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const nx = (x + 0.5 - cx) / RC, ny = -(y + 0.5 - cy) / RR, r2 = nx * nx + ny * ny;
      if (r2 < 1) { const l = lightOf([nx, ny, -Math.sqrt(1 - r2)], 0, 0, 1); g.setZ(x, y, -1, l > 0.45 ? "░" : " ", l > 0.6 ? "9" : "a"); }
    }
    const A = t * 0.6, cA = Math.cos(A), sA = Math.sin(A);
    for (let i = 0; i < wires.length; i += 7) {
      const x0 = wires[i] * cA + wires[i + 2] * sA, z = -wires[i] * sA + wires[i + 2] * cA, y0 = wires[i + 1];
      const x = x0 * ct - y0 * st, y = x0 * st + y0 * ct;        // tilt the axis
      const tx0 = wires[i + 3] * cA + wires[i + 5] * sA, ty0 = wires[i + 4];
      const tx = tx0 * ct - ty0 * st, ty = tx0 * st + ty0 * ct;
      const sx = cx + x * RC, sy = cy - y * RR, kind = wires[i + 6];
      if (z < 0) {
        const f = Math.min(7, Math.floor((-z * 0.75 + 0.25) * 8));
        g.setZ(sx, sy, 2 - z, slopeChar(tx * RC, -ty * RR), kind === 2 ? "b" : KEYS[f]);
      } else g.setZ(sx, sy, 1 - z, "·", "8");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
