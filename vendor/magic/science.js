// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"bohr-atom-photon":()=>{
/* bohr-atom-photon: a hydrogen electron absorbing a photon, jumping up a shell and falling back while emitting light, beside its energy levels. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#05040c", "#090716", "#0d0a20", "#120e2a"], 4));
add("shell", ["#2a2f4a", "#5a64a0", "#a8b4f0"]);
add("nuc", ["#ff5a4a", "#ffd0c0"]);
add("el", ["#4ae0ff", "#d0f8ff"]);
add("uv", ["#8a4aff", "#d0b0ff"]);
add("red", ["#ff3a3a", "#ffb0a0"]);
add("glow", gradient(["#140a10", "#2a1018", "#401420"], 3));
add("ui", ["#ffffff", "#8b949e", "#30363d", "#7ee787", "#ffd166"]);

const meta = {
  slug: "bohr-atom-photon",
  name: "Bohr Atom Photon",
  category: "science",
  note: "A hydrogen electron absorbs an ultraviolet photon and leaps from shell 1 to shell 3, then drops back in two steps, giving out a red 656 nm photon and an ultraviolet one, tracked on an energy level diagram.",
  tags: ["atom", "quantum", "chemistry", "physics", "education", "science"],
  cols: 100, rows: 32, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const CX = 30, CY = 15;
const RAD = [0, 2.6, 5.4, 9.2, 13.4];           // shell radii in rows, growing roughly like n squared
const E = [0, -13.6, -3.4, -1.51, -0.85];
const PER = 14;
const LY = (n) => Math.round(4 + 24 * Math.sqrt(-E[n] / 13.6));

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.09, y * 0.22, 3, 17);
  const wave = (x0, y0, dx, dy, len, lam, ph, co) => {
    // a short wave packet travelling along (dx, dy)
    const nx = -dy, ny = dx;
    for (let s = 0; s < len; s += 0.5) {
      const env = Math.sin((s / len) * Math.PI);
      const o = Math.sin((s / lam) * TAU - ph) * 1.3 * env;
      const x = x0 + dx * s + nx * o * 2, y = y0 + dy * s * 0.5 + ny * o * 0.5;
      g.set(x, y, Math.abs(o) > 0.9 ? "●" : "•", co);
    }
  };
  return (t) => {
    g.clear();
    const T = t % PER;
    // electron level over time: 1 until 3 s, 3 until 7 s, 2 until 10.5 s, then 1
    const jumps = [[3, 1, 3], [7, 3, 2], [10.5, 2, 1]];
    let r = RAD[1], level = 1, moving = null;
    for (const [tj, a, b] of jumps) {
      if (T >= tj && T < tj + 0.5) { moving = [a, b, smooth((T - tj) / 0.5)]; r = RAD[a] + (RAD[b] - RAD[a]) * moving[2]; level = b; }
      else if (T >= tj + 0.5) { level = b; r = RAD[b]; }
    }
    if (!moving) r = RAD[level];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      const d = Math.hypot((x - CX) / 2, y - CY);
      if (d < 14) g.set(x, y, v > 0.5 ? "▒" : "░", K("glow", Math.min(2, Math.floor((1 - d / 14) * 3 + v * 0.8))));
      else g.set(x, y, v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // shells
    for (let n = 1; n <= 4; n++) {
      const R = RAD[n], m = Math.ceil(R * 14);
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU;
        g.set(Math.round(CX + Math.cos(a) * R * 2), Math.round(CY + Math.sin(a) * R), i % 2 ? "·" : "•", K("shell", n === level && !moving ? 2 : 1));
      }
      g.text(Math.round(CX + R * 2 * 0.72) + 1, Math.round(CY - R * 0.72) - 1, "n=" + n, K("shell", 2));
    }
    // nucleus: one proton
    g.text(CX - 1, CY, "(+)", K("nuc", 1));
    g.set(CX - 1, CY, "(", K("nuc", 0)); g.set(CX + 1, CY, ")", K("nuc", 0));
    // electron: smaller shells go round faster
    const ang = t * (3.2 / Math.pow(r / RAD[1], 1.2));
    const ex = CX + Math.cos(ang) * r * 2, ey = CY + Math.sin(ang) * r;
    g.set(ex, ey, "●", K("el", 1));
    g.set(ex - Math.sin(ang) * 2 * 1.2, ey + Math.cos(ang) * 1.2 * 0.5, "•", K("el", 0));
    // photons
    if (T > 1 && T < 3.1) {
      const p = (T - 1) / 2.1, sx = CX - 30 + p * (30 - RAD[1] * 2), sy = CY + 2;
      wave(sx - 18, sy, 1, 0, 18, 2.2, t * 12, K("uv", 1));
    }
    if (T > 7.2 && T < 10) {
      const p = (T - 7.2) / 2.8, d = 6 + p * 34;
      wave(CX - d * 0.9, CY - d * 0.12, -0.99, -0.13, 18, 4.5, t * 9, K("red", 1));
    }
    if (T > 10.7 && T < 13.5) {
      const p = (T - 10.7) / 2.8, d = 4 + p * 34;
      wave(CX - d * 0.9, CY + d * 0.15, -0.99, 0.15, 18, 2.2, t * 12, K("uv", 1));
    }
    // energy level diagram
    const DX = 66;
    g.text(DX, 1, "ENERGY LEVELS (eV)", K("ui", 0));
    for (let n = 1; n <= 4; n++) {
      const y = LY(n);
      g.hline(DX, DX + 18, y, "─", K("shell", n === level ? 2 : 1));
      g.text(DX + 20, y, `n=${n} ${E[n].toFixed(2).padStart(6)}`, K("ui", n === level ? 0 : 1));
    }
    g.hline(DX, DX + 18, 3, "┄", K("ui", 2)); g.text(DX + 20, 3, "    0 eV free", K("ui", 1));
    const ey2 = moving ? LY(moving[0]) + (LY(moving[1]) - LY(moving[0])) * moving[2] : LY(level);
    g.set(DX + 9, Math.round(ey2), "●", K("el", 1));
    // transition arrows
    const arrow = (x, a, b, co) => { const y0 = LY(a), y1 = LY(b), s = Math.sign(y1 - y0); for (let y = y0 + s; y !== y1; y += s) g.set(x, y, "│", co); g.set(x, y1 - s, s > 0 ? "↓" : "↑", co); };
    if (T > 2.5 && T < 7) arrow(DX + 4, 1, 3, K("uv", 1));
    if (T > 6.5 && T < 10.5) arrow(DX + 13, 3, 2, K("red", 1));
    if (T > 10 && T < 13.6) arrow(DX + 15, 2, 1, K("uv", 1));
    // caption
    const cap = T < 3 ? ["Ground state, n=1. A 102.6 nm UV photon arrives:", "it carries exactly 12.09 eV, the gap from n=1 to n=3."]
      : T < 7 ? ["ABSORPTION: the electron jumps up to n=3.", "Excited states do not last long."]
      : T < 10.5 ? ["EMISSION: n=3 to n=2 releases 1.89 eV,", "a red photon of 656 nm (the H-alpha line)."]
      : ["EMISSION: n=2 to n=1 releases 10.20 eV,", "an ultraviolet photon of 121.6 nm."];
    g.text(1, rows - 2, cap[0].padEnd(62), K("ui", 4));
    g.text(1, rows - 1, cap[1].padEnd(62), K("ui", 0));
    g.text(1, 0, "HYDROGEN ATOM, BOHR MODEL", K("ui", 0));
    g.text(DX, 30, "● electron", K("el", 1));
    g.text(DX + 12, 30, "~ UV", K("uv", 1));
    g.text(DX + 18, 30, "~ red light", K("red", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bond-energy-reaction":()=>{
/* bond-energy-reaction: hydrogen and oxygen molecules breaking their bonds and re-forming as water, with the energy profile and bond energy sums. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, lerp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#06080c", "#0a0e16", "#0e1420", "#121a2a"], 4));
add("H", gradient(["#5a6070", "#9aa2b4", "#d8deea", "#ffffff"], 4));
add("O", gradient(["#5a0a0a", "#a01a1a", "#e03a2a", "#ff9a8a"], 4));
add("bond", ["#c8c8d0", "#ffd166"]);
add("heat", ["#ff7a2a", "#ffd166"]);
add("curve", ["#3a4a6a", "#79c0ff"]);
add("ui", ["#ffffff", "#8b949e", "#30363d", "#7ee787", "#ff7b72", "#ffd166"]);

const meta = {
  slug: "bond-energy-reaction",
  name: "Bonds Break And Form",
  category: "science",
  note: "Two hydrogen molecules and one oxygen molecule absorb energy to break their bonds, the atoms regroup into two water molecules and more energy is released, traced on an energy profile.",
  tags: ["chemistry", "reaction", "bonds", "energy", "education", "science"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const PER = 14;
// atoms: H1 H2 (molecule A), H3 H4 (molecule B), O1 O2
const REACT = [[8, 6], [16, 6], [8, 18], [16, 18], [32, 12], [42, 12]];
const BROKEN = [[4, 4], [20, 5], [4, 20], [20, 19], [28, 10], [47, 14]];
const PROD = [[12.8, 9], [28.2, 9], [34.8, 20], [50.2, 20], [20.5, 6], [42.5, 17]];
const RADIUS = [1.6, 1.6, 1.6, 1.6, 2.4, 2.4];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.1, y * 0.25, 3, 19);
  const ball = (cx, cy, R, kind) => {
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R * 2); x <= cx + R * 2; x++) {
      const nx = (x + 0.5 - cx) / (R * 2), ny = (y + 0.5 - cy) / R, q = nx * nx + ny * ny;
      if (q > 1) continue;
      const l = clamp(0.25 + Math.sqrt(1 - q) * 0.55 - nx * 0.25 - ny * 0.3);
      g.set(x, y, "█", K(kind, Math.min(3, Math.floor(l * 4))));
    }
    g.set(Math.round(cx), Math.round(cy), kind, K("ui", 2));
  };
  const bondLine = (a, b, ch, co) => g.line(a[0], a[1], b[0], b[1], ch, co);
  // energy profile panel
  const PX = 60, PW = 38, PY = 2, PH = 18;
  const prof = (u) => {
    const r = 9, p = 15.5, top = 2.5;
    if (u < 0.2) return r;
    if (u < 0.5) return lerp(r, top, smooth((u - 0.2) / 0.3));
    if (u < 0.8) return lerp(top, p, smooth((u - 0.5) / 0.3));
    return p;
  };
  return (t) => {
    g.clear();
    const T = t % PER;
    // phases: 0-3 reactants, 3-5 bonds break, 5-8 regroup, 8-12 products, 12-14 hold
    const brk = smooth(clamp((T - 3) / 2)), grp = smooth(clamp((T - 5) / 3));
    const u = T < 3 ? 0.1 + (T / 3) * 0.1 : T < 8 ? 0.2 + ((T - 3) / 5) * 0.6 : 0.8 + Math.min(1, (T - 8) / 4) * 0.15;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    const pos = REACT.map((r, i) => {
      const b = BROKEN[i], p = PROD[i];
      const x = lerp(lerp(r[0], b[0], brk), p[0], grp), y = lerp(lerp(r[1], b[1], brk), p[1], grp);
      const jig = (T < 3 || T > 8 ? 0.4 : 0.8) * Math.sin(t * 7 + i * 2.1);
      return [x + jig, y + 0.3 * Math.cos(t * 6 + i)];
    });
    // old bonds fade as they break, new ones snap in
    if (brk < 0.5) {
      const ch = brk > 0.25 ? "·" : "─";
      bondLine(pos[0], pos[1], ch, K("bond", 0)); bondLine(pos[2], pos[3], ch, K("bond", 0));
      const o1 = pos[4], o2 = pos[5];
      g.line(o1[0], o1[1] - 0.5, o2[0], o2[1] - 0.5, brk > 0.25 ? "·" : "═", K("bond", 0));
    }
    if (grp > 0.85) {
      const ch = grp > 0.97 ? "─" : "·";
      for (const [h, o] of [[0, 4], [1, 4], [2, 5], [3, 5]]) bondLine(pos[h], pos[o], ch, K("bond", T < 9 ? 1 : 0));
    }
    // energy in (break) and out (form)
    if (T > 3 && T < 5.5) for (let k = 0; k < 10; k++) {
      const a = k * 0.63 + T, rr = 14 - (T - 3) * 4;
      g.set(26 + Math.cos(a) * rr * 2, 12 + Math.sin(a) * rr, "→", K("heat", 0));
    }
    if (T > 7.8 && T < 11) for (let k = 0; k < 16; k++) {
      const a = k * 0.39, rr = (T - 7.8) * 6;
      g.set(30 + Math.cos(a) * rr * 2, 13 + Math.sin(a) * rr, rr < 6 ? "*" : "~", K("heat", rr < 6 ? 1 : 0));
    }
    pos.forEach((p, i) => ball(p[0], p[1], RADIUS[i], i < 4 ? "H" : "O"));
    // energy profile
    g.fill(PX + 1, PY + 1, PW - 2, PH - 2, " ");
    g.box(PX, PY, PW, PH, "round", K("ui", 2));
    g.text(PX + 2, PY, " ENERGY PROFILE ", K("ui", 0));
    for (let i = 0; i < PW - 6; i++) {
      const uu = i / (PW - 7), y = Math.round(PY + prof(uu));
      g.set(PX + 4 + i, y, "▪", K("curve", 1));
    }
    const ux = PX + 4 + Math.round(u * (PW - 7));
    g.set(ux, Math.round(PY + prof(u)) - 1, "●", K("ui", 5));
    g.text(PX + 1, PY + 1, "energy", K("ui", 1)); g.set(PX + 2, PY + 2, "↑", K("ui", 1));
    g.text(PX + 2, PY + 8, "2H2+O2", K("ui", 0));
    g.text(PX + PW - 9, PY + 14, "2H2O", K("ui", 0));
    g.text(PX + 16, PY + 1, "atoms apart", K("ui", 1));
    g.text(PX + 10, PY + PH - 2, "reaction progress →", K("ui", 1));
    // numbers
    const SX = 60;
    g.text(SX, 21, "break  2 x H-H  2 x 436 =  872 kJ", K(T >= 3 ? "ui" : "ui", T >= 3 && T < 8 ? 4 : 1));
    g.text(SX, 22, "break  1 x O=O  1 x 498 =  498 kJ", K("ui", T >= 3 && T < 8 ? 4 : 1));
    g.text(SX, 23, "make   4 x O-H  4 x 463 = 1852 kJ", K("ui", T >= 7.5 ? 3 : 1));
    g.text(SX, 25, "1852 - 1370 = 482 kJ given out", K("ui", T >= 8 ? 5 : 1));
    g.text(SX, 26, "the reaction is EXOTHERMIC", K("ui", T >= 8 ? 5 : 1));
    // stage caption and equation
    const cap = T < 3 ? "Reactants: two H2 molecules and one O2 molecule."
      : T < 5 ? "Breaking bonds TAKES IN energy."
      : T < 8 ? "Free atoms regroup: each O takes two H."
      : "Making bonds GIVES OUT energy: two H2O molecules.";
    g.text(1, 25, "2 H2  +  O2  →  2 H2O", K("ui", 0));
    g.text(1, 27, cap.padEnd(54), K("ui", T < 3 ? 0 : T < 5 ? 4 : T < 8 ? 0 : 5));
    g.text(1, 0, "BONDS BREAK, BONDS FORM", K("ui", 0));
    g.text(1, 29, "average bond energies, gas phase", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dna-replication-fork":()=>{
/* dna-replication-fork: helicase unzips DNA while the leading strand grows smoothly and the lagging strand is built in Okazaki fragments. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#060a14", "#0a1020", "#0e162a", "#121c34"], 4));
add("base", ["#ff6b6b", "#ffd166", "#7ee787", "#58b4ff"]);   // A T G C
add("old", ["#5a6a8a", "#8494b4"]);
add("rna", ["#ff7bd0"]);
add("heli", ["#ffa04a", "#ffd0a0"]);
add("pol", ["#b48cff", "#ddc8ff"]);
add("lig", ["#56e0d0"]);
add("ui", ["#e6edf3", "#8b949e", "#ffffff"]);

const meta = {
  slug: "dna-replication-fork",
  name: "DNA Replication Fork",
  category: "science",
  note: "Helicase unzips the double helix, the leading strand is copied in one smooth run and the lagging strand in short Okazaki fragments that are primed, filled and sealed, base letters and all.",
  tags: ["dna", "replication", "biology", "genetics", "education", "science"],
  cols: 104, rows: 30, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const BASES = "ATGC", PAIR = { A: "T", T: "A", G: "C", C: "G" }, RPAIR = { A: "U", T: "A", G: "C", C: "G" };
const FORK = 66, V = 2.2, P = 4.5, W = 7;

function baseAt(u) {
  let h = Math.imul(u | 0, 2654435761) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return BASES[(h >>> 7) & 3];
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.1, y * 0.25, 3, 3);
  const yT = (x) => (x >= FORK ? 12 : Math.max(5, 12 - Math.round((FORK - x) * 0.3)));
  const yB = (x) => (x >= FORK ? 18 : Math.min(25, 18 + Math.round((FORK - x) * 0.3)));
  const bc = (b) => K("base", BASES.indexOf(b));
  return (t) => {
    g.clear();
    const shift = V * t, sh = Math.floor(shift);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    for (let x = 0; x < cols; x++) {
      const u = x + sh, top = baseAt(u), bot = PAIR[top];
      g.set(x, yT(x), top, K("old", 1));
      g.set(x, yB(x), bot, K("old", 1));
      if (x > FORK + 1) {
        g.set(x, 13, "│", bc(top)); g.set(x, 14, "│", bc(top));
        g.set(x, 15, "│", bc(bot)); g.set(x, 16, "│", bc(bot)); g.set(x, 17, "│", bc(bot));
        g.set(x, 11, "▄", K("old", 0)); g.set(x, 19, "▀", K("old", 0));
      } else {
        g.set(x, yT(x) - 1, "▄", K("old", 0)); g.set(x, yB(x) + 1, "▀", K("old", 0));
      }
    }
    // leading strand: continuous, right behind the fork
    const LP = FORK - 5;
    for (let x = 0; x <= LP; x++) g.set(x, yT(x) + 1, PAIR[baseAt(x + sh)], bc(PAIR[baseAt(x + sh)]));
    g.text(LP + 1, yT(LP + 1) + 1, "▐█▌", K("pol", 0));
    // lagging strand: fragments started near the fork, built away from it
    const kNow = Math.floor(t / P), gap = Math.round(V * P);
    for (let k = kNow; k >= kNow - 12 && k >= kNow - 12; k--) {
      const age = t - k * P;
      if (age < 0) continue;
      const xs = Math.round(FORK - 4 - V * age);
      if (xs < -gap) break;
      const L = Math.min(gap - 1, Math.floor(W * Math.max(0, age - 0.6)));
      const primed = age > 0.3, primerGone = age > 3.6, sealed = age > 4.2;
      for (let i = 0; i <= L + 2; i++) {
        const x = xs - i + 2;
        if (x < 0 || x >= cols) continue;
        const tb = PAIR[baseAt(x + sh)];
        const y = yB(x) - 1;
        if (i <= 2) {
          if (!primed) continue;
          if (!primerGone) g.set(x, y, RPAIR[tb], K("rna"));
          else g.set(x, y, PAIR[tb], bc(PAIR[tb]));
          continue;
        }
        if (i - 2 > L) continue;
        g.set(x, y, PAIR[tb], bc(PAIR[tb]));
      }
      // nick before ligase seals it, polymerase while growing
      const nx = xs - gap + 2;
      if (L >= gap - 1 && !sealed && nx >= 0) g.set(nx, yB(nx) - 1, "·", K("ui", 1));
      if (age > 3.6 && !sealed && nx >= 0) g.set(nx, yB(nx) - 2, "◆", K("lig"));
      if (age > 0.6 && L < gap - 1) { const px = xs - L - 1; g.text(px - 1, yB(px) - 1, "▐█▌", K("pol", 0)); }
    }
    // helicase at the fork
    g.text(FORK - 1, 14, "▄█▄", K("heli", 0));
    g.text(FORK - 1, 15, "███", K("heli", 1));
    g.text(FORK - 1, 16, "▀█▀", K("heli", 0));
    // labels
    g.text(1, 0, "DNA REPLICATION FORK", K("ui", 2));
    g.text(74, 0, "parent DNA (double helix)", K("ui", 0));
    g.text(102, 10, "5'", K("ui", 1)); g.text(102, 20, "3'", K("ui", 1));
    g.text(70, 22, "HELICASE", K("heli", 0)); g.text(70, 23, "unzips the", K("ui", 1)); g.text(70, 24, "base pairs", K("ui", 1));
    g.set(68, 20, "↑", K("heli", 0)); g.set(68, 21, "│", K("heli", 0));
    g.text(1, 2, "LEADING STRAND: copied continuously toward the fork", K("ui", 0));
    g.text(1, 27, "LAGGING STRAND: built away from the fork in Okazaki fragments", K("ui", 0));
    g.text(1, 28, "▐█▌", K("pol", 0)); g.text(5, 28, "DNA polymerase", K("ui", 1));
    g.text(21, 28, "AUG", K("rna")); g.text(25, 28, "RNA primer", K("ui", 1));
    g.text(37, 28, "◆", K("lig")); g.text(39, 28, "ligase seals the gap", K("ui", 1));
    g.text(61, 28, "A", K("base", 0)); g.text(62, 28, "T", K("base", 1)); g.text(63, 28, "G", K("base", 2)); g.text(64, 28, "C", K("base", 3));
    g.text(66, 28, "new bases", K("ui", 1));
    g.text(1, 4, "3'", K("ui", 1)); g.text(1, 26, "5'", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"doppler-effect":()=>{
/* doppler-effect: a moving siren's sound waves bunching up ahead and stretching out behind, with the pitch each listener hears. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#081428", "#0c1c38", "#122648", "#183058"], 4));
add("ring", gradient(["#1e4a7a", "#2a6aa8", "#4a9ad8", "#8acaff", "#d8f0ff"], 5));
add("road", ["#1a1a1e", "#2a2a30", "#e8d070"]);
add("grass", ["#1a3a1a", "#2a4a22"]);
add("car", ["#e8e8ee", "#ff4a4a", "#4a8aff", "#2a2a30"]);
add("hi", ["#ff7b72", "#ffc0b8"]);
add("lo", ["#79c0ff", "#c8e4ff"]);
add("ui", ["#ffffff", "#8b949e"]);

const meta = {
  slug: "doppler-effect",
  name: "Doppler Effect Siren",
  category: "science",
  note: "A siren drives across while its sound waves crowd together in front and spread out behind, so the listener ahead hears a higher pitch and the one behind a lower one.",
  tags: ["doppler", "sound", "waves", "physics", "education", "science"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const C = 14, V = 0.4 * C, EMIT = 0.42, AGE = 6, X0 = 12, X1 = 88, SY = 19;
const SPAN = (X1 - X0) / V;
const F = 440, FH = Math.round(F / (1 - 0.4)), FL = Math.round(F / (1 + 0.4));

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.1, y * 0.25, 3, 37);
  const srcX = (te) => X0 + V * (((te % SPAN) + SPAN) % SPAN);
  return (t) => {
    g.clear();
    // waves alive now: emitted at k * EMIT within the last AGE seconds
    const waves = [];
    for (let k = Math.floor(t / EMIT); k * EMIT > t - AGE; k--) {
      const te = k * EMIT;
      waves.push([srcX(te), (t - te) * C, (t - te) / AGE]);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      let ink = null;
      if (y < 22) {
        const py = (y + 0.5 - SY) * 2;
        for (const [wx, r, age] of waves) {
          const d = Math.hypot(x + 0.5 - wx, py);
          if (Math.abs(d - r) < 0.75) { ink = age; break; }
        }
      }
      if (y >= 22) {
        if (y === 22) g.set(x, y, "▀", K("grass", 1));
        else if (y === 25) g.set(x, y, x % 6 < 3 ? "━" : " ", K("road", 2));
        else g.set(x, y, v > 0.5 ? "▓" : "▒", K("road", y > 27 ? 0 : 1));
      } else if (ink !== null) g.set(x, y, "█", K("ring", clamp(Math.floor((1 - ink) * 5), 0, 4)));
      else g.set(x, y, v > 0.6 ? "▒" : "░", K("sky", Math.min(3, Math.floor(v * 4))));
    }
    // the siren car
    const sx = Math.round(srcX(t));
    const flash = Math.floor(t * 6) & 1;
    g.text(sx - 4, 19, " ▄▄█▄▄ ", K("car", 0));
    g.set(sx - 1, 19, "█", K("car", flash ? 1 : 2)); g.set(sx + 1, 19, "█", K("car", flash ? 2 : 1));
    g.text(sx - 5, 20, "▐███████▌", K("car", 0));
    g.text(sx - 4, 21, "●     ●", K("car", 3));
    g.text(sx - 2, 18, "→", K("ui", 0));
    // listeners at both ends
    const person = (x, co) => { g.set(x, 18, "●", co); g.set(x, 19, "█", co); g.set(x, 20, "▌", co); g.set(x + 1, 20, "▐", co); g.set(x, 21, "▘", co); };
    person(2, K("lo", 1)); person(96, K("hi", 1));
    // readouts
    g.fill(0, 0, 51, 4, " "); g.fill(0, 8, 18, 6, " "); g.fill(cols - 16, 8, 16, 6, " ");
    g.text(1, 1, "THE DOPPLER EFFECT", K("ui", 0));
    g.text(1, 2, `siren ${F} Hz, moving at 0.4 x the speed of sound`, K("ui", 1));
    g.text(1, 9, "BEHIND", K("lo", 1));
    g.text(1, 10, `hears ${FL} Hz`, K("lo", 1));
    g.text(1, 11, "lower pitch", K("lo", 0));
    g.text(1, 12, "waves spread out", K("lo", 0));
    const ahead = ["AHEAD", `hears ${FH} Hz`, "higher pitch", "waves bunch up"];
    ahead.forEach((s, i) => g.text(cols - 1 - s.length, 9 + i, s, K("hi", i < 2 ? 1 : 0)));
    g.text(1, 27, `f(ahead) = f x c / (c - v) = ${F} / 0.6 = ${FH} Hz`, K("ui", 0));
    g.text(1, 28, `f(behind) = f x c / (c + v) = ${F} / 1.4 = ${FL} Hz`, K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"energy-pyramid":()=>{
/* energy-pyramid: energy flowing up a food chain pyramid, with about 90 percent lost as heat at every step. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#070a10", "#0b1018", "#0f1620", "#131c28"], 4));
add("L0", gradient(["#1a4a1a", "#2a6a26", "#3a8a32", "#5aaa44"], 4));
add("L1", gradient(["#4a4a14", "#6a6a1e", "#8a8a2a", "#aaa838"], 4));
add("L2", gradient(["#5a3014", "#7a421c", "#9a5626", "#ba6a30"], 4));
add("L3", gradient(["#5a1420", "#7a1e2c", "#9a2a3a", "#ba3a48"], 4));
add("sun", ["#ffb52e", "#ffe680"]);
add("pk", ["#ffe680", "#ffffff"]);
add("heat", ["#ff6a3a", "#ffb08a"]);
add("ui", ["#ffffff", "#8b949e", "#0a0a0a", "#ffd166"]);

const meta = {
  slug: "energy-pyramid",
  name: "Food Chain Energy Pyramid",
  category: "science",
  note: "Sunlight feeds the plants at the base of an energy pyramid and only about a tenth of the energy climbs to each level above, the rest drifting off as heat, with the kilojoules counted.",
  tags: ["ecology", "food-chain", "energy", "biology", "education", "science"],
  cols: 96, rows: 30, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const CX = 40;
const LV = [
  { y0: 21, y1: 26, name: "PRODUCERS", eg: "plants, algae", kj: "10,000 kJ" },
  { y0: 15, y1: 20, name: "PRIMARY CONSUMERS", eg: "herbivores: rabbit", kj: "1,000 kJ" },
  { y0: 9, y1: 14, name: "SECONDARY CONSUMERS", eg: "carnivores: fox", kj: "100 kJ" },
  { y0: 3, y1: 8, name: "TERTIARY", eg: "top predator: eagle", kj: "10 kJ" },
];
const halfW = (y) => 3 + (y - 2) * 1.32;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.12, y * 0.3, 3, 25);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.62 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // levels
    LV.forEach((L, i) => {
      for (let y = L.y0; y <= L.y1; y++) {
        const hw = halfW(y + 0.5);
        for (let x = Math.ceil(CX - hw); x <= CX + hw; x++) {
          const edge = x - (CX - hw) < 1 || CX + hw - x < 1 || y === L.y0;
          const v = tex[x + y * cols];
          g.set(x, y, edge ? "█" : v > 0.5 ? "▓" : "▒", K("L" + i, edge ? 3 : Math.min(2, Math.floor(v * 3))));
        }
      }
      g.text(CX + Math.ceil(halfW(L.y1)) + 3, L.y0 + 1, L.name, K("L" + i, 3));
      g.text(CX + Math.ceil(halfW(L.y1)) + 3, L.y0 + 2, L.eg, K("ui", 1));
      g.text(CX + Math.ceil(halfW(L.y1)) + 3, L.y0 + 3, "level " + (i + 1), K("ui", 1));
    });
    // energy packets: many start at the base, one in ten continues upward each level
    for (let k = 0; k < 40; k++) {
      const p = fract(t * 0.12 + k * 0.618);
      const climb = k % 10 === 0 ? (k % 100 === 0 ? 3 : 2) : k % 3 === 0 ? 1 : 0;
      // packet rises from the base through as many levels as it reaches, then leaves as heat
      const topY = LV[Math.min(3, climb)].y0 + 2;
      const yRise = 26 - p * 2 * (26 - topY);
      const x0 = CX - 10 + ((k * 7) % 21);
      if (p < 0.5) {
        const y = Math.max(topY, yRise);
        const lev = LV.findIndex((L) => y >= L.y0 && y <= L.y1);
        g.set(x0 * (1 - (lev > 0 ? lev * 0.2 : 0)) + CX * (lev > 0 ? lev * 0.2 : 0), y, "◆", K("pk", p > 0.4 ? 1 : 0));
      } else {
        const q = (p - 0.5) * 2, side = climb === 0 ? 1 : -1, reach = climb === 0 ? 5 : 10;
        const hx = CX + side * (halfW(topY) + 1 + q * reach), hy = topY - q * 3 + Math.sin(q * 9 + k) * 0.6;
        if (q < 0.9) g.set(hx, hy, q < 0.4 ? "~" : "°", K("heat", q < 0.5 ? 1 : 0));
      }
    }
    LV.forEach((L) => {
      const mid = Math.floor((L.y0 + L.y1) / 2);
      g.text(CX - Math.floor(L.kj.length / 2) - 1, mid, " " + L.kj + " ", K("ui", 0));
    });
    // sun feeding the producers
    for (let y = 24; y < 30; y++) for (let x = 0; x < 12; x++) {
      const d = Math.hypot(x - 4, (y - 27) * 2);
      if (d < 3.6) g.set(x, y, "█", K("sun", d < 2 ? 1 : 0));
    }
    for (let k = 0; k < 4; k++) g.set(9 + Math.floor(fract(t * 0.8 + k / 4) * 5), 26 - (k & 1), "→", K("sun", 1));
    g.text(1, 22, "SUNLIGHT", K("sun", 1));
    // labels
    g.text(1, 0, "ENERGY PYRAMID", K("ui", 0));
    g.text(1, 1, "the 10% rule", K("ui", 3));
    g.text(1, 6, "~ heat lost:", K("heat", 1));
    g.text(1, 7, "movement,", K("ui", 1));
    g.text(1, 8, "breathing,", K("ui", 1));
    g.text(1, 9, "waste, warmth", K("ui", 1));
    g.text(1, 12, "◆ energy", K("pk", 1));
    g.text(1, 13, "  passed up", K("ui", 1));
    g.text(16, 28, "only about 10% of the energy in one level is stored in the next", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"heart-blood-flow":()=>{
/* heart-blood-flow: a beating four-chamber heart with oxygen-poor and oxygen-rich blood circulating through it. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#12060a", "#1c0a10", "#260e16", "#30121c"], 4));
add("musc", gradient(["#5a1420", "#7a1e2c", "#9a2a38", "#b83a46"], 4));
add("blue", gradient(["#1a2a6a", "#2a4498", "#3e62c4", "#6a8ae8"], 4));
add("red", gradient(["#7a0e1a", "#a8162a", "#d42a3a", "#ff5a5a"], 4));
add("cell", ["#9ab8ff", "#ffb0b0"]);
add("lung", gradient(["#5a2a40", "#8a4a62", "#b07088"], 3));
add("body", gradient(["#3a2a1a", "#5a4228", "#7a5a38"], 3));
add("valve", ["#f0e0c0"]);
add("ui", ["#ffffff", "#c8b8c0", "#7ee787", "#ffd166"]);

const meta = {
  slug: "heart-blood-flow",
  name: "Heart Blood Flow",
  category: "science",
  note: "A four-chamber heart beats as oxygen-poor blood is pumped to the lungs and oxygen-rich blood returns to be pumped out to the body, every chamber and vessel labelled.",
  tags: ["heart", "anatomy", "biology", "circulation", "education", "science"],
  cols: 100, rows: 34, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const BEAT = 60 / 72;

/** Polyline with cumulative lengths, sampled by 0..1. */
function poly(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * 2));
  const tot = L[L.length - 1];
  return (p) => {
    const d = clamp(p) * tot;
    let i = 1; while (i < L.length - 1 && L[i] < d) i++;
    const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.15, y * 0.3, 3, 4);
  // chambers: [cx, cy, rx, ry, kind (0 atrium, 1 ventricle), side (0 right/blue, 1 left/red)]
  const CH = [[39, 11, 9, 4, 0, 0], [61, 11, 9, 4, 0, 1], [41, 21, 10, 6, 1, 0], [59, 21, 10, 6, 1, 1]];
  const blue = poly([[30, 33], [30, 20], [33, 12], [40, 12], [42, 20], [44, 23], [46, 17], [46, 5], [40, 3], [24, 3]]);
  const blue2 = poly([[33, 0], [33, 8], [37, 11], [41, 18], [44, 23], [46, 17], [46, 5], [52, 3], [56, 3]]);
  const red = poly([[64, 3], [64, 8], [61, 11], [60, 19], [57, 23], [54, 17], [53, 7], [53, 1], [70, 1], [88, 1], [88, 31]]);
  const red2 = poly([[76, 3], [70, 9], [62, 12], [59, 20], [56, 23], [54, 17], [53, 7], [53, 1], [88, 1], [88, 31], [70, 31]]);
  const tube = (pts, co, w = 1) => {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let k = 0; k <= n; k++) {
        const x = x0 + ((x1 - x0) * k) / n, y = y0 + ((y1 - y0) * k) / n;
        for (let a = -w; a <= w; a++) {
          if (x0 === x1) g.set(x + a, y, Math.abs(a) === w ? "▐" : "█", co);
          else g.set(x, y + (a > 0 ? 0 : 0), "█", co), g.set(x, y + a * 0.6, "█", co);
        }
      }
    }
  };
  return (t) => {
    g.clear();
    const ph = fract(t / BEAT);
    const atria = Math.max(0, Math.sin(clamp(ph / 0.25) * Math.PI));
    const vent = Math.max(0, Math.sin(clamp((ph - 0.25) / 0.35) * Math.PI));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.55 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // lungs on top, body below
    for (let x = 18; x < 82; x++) for (let y = 0; y < 3; y++) {
      if (y === 2 && (x < 22 || x > 78)) continue;
      g.set(x, y, tex[x + y * cols] > 0.5 ? "▓" : "▒", K("lung", Math.min(2, Math.floor(tex[x] * 3))));
    }
    for (let x = 24; x < 92; x++) for (let y = 31; y < 34; y++) g.set(x, y, tex[x + y * cols] > 0.5 ? "▓" : "▒", K("body", Math.min(2, Math.floor(tex[x + y * cols] * 3))));
    // vessels
    tube([[30, 33], [30, 20], [33, 14]], K("blue", 1));
    tube([[33, 0], [33, 9]], K("blue", 1));
    tube([[46, 18], [46, 4], [24, 4]], K("blue", 2));
    tube([[46, 4], [56, 4]], K("blue", 2));
    tube([[64, 3], [64, 8]], K("red", 1));
    tube([[76, 3], [76, 6], [70, 9]], K("red", 1));
    tube([[53, 18], [53, 1], [88, 1], [88, 31], [70, 31]], K("red", 2));
    // heart muscle and chambers
    const sc = CH.map((c) => 1 - 0.14 * (c[4] ? vent : atria));
    for (let y = 4; y < 31; y++) for (let x = 26; x < 74; x++) {
      let wall = false, inside = -1, depth = 0;
      for (let i = 0; i < 4; i++) {
        const [cx, cy, rx, ry, kind] = CH[i];
        const dx = (x - cx) / (rx * sc[i]), dy = (y - cy) / (ry * sc[i]) + (kind && y > cy ? (x - 50) * 0 : 0);
        let q = dx * dx + dy * dy;
        if (kind && y > cy) q = dx * dx * (1 + (y - cy) * 0.1) + dy * dy;
        if (q < 1) { inside = i; depth = 1 - q; }
        else if (q < 1.75) wall = true;
      }
      // apex
      const apex = y > 24 && Math.abs(x - 50) < (31 - y) * 3.2;
      if (inside >= 0) {
        const side = CH[inside][5], v = tex[x + y * cols];
        g.set(x, y, v > 0.5 ? "▓" : "▒", K(side ? "red" : "blue", Math.min(3, Math.floor(depth * 2 + v * 2))));
      } else if (wall || apex) g.set(x, y, "█", K("musc", Math.min(3, Math.floor(tex[x + y * cols] * 3 + (x < 50 ? 0 : 1)))));
    }
    // septum
    for (let y = 8; y < 28; y++) g.set(50, y, "█", K("musc", 3));
    // valves open and close with the beat
    const avOpen = atria > 0.1 || ph > 0.85;
    for (const vx of [40, 60]) g.text(vx - 2, 15, avOpen ? "▘  ▝" : "▀▀▀▀", K("valve"));
    g.text(45, 17, vent > 0.1 ? "▘▝" : "▀▀", K("valve"));
    g.text(52, 17, vent > 0.1 ? "▘▝" : "▀▀", K("valve"));
    // blood cells
    const speed = (p) => p + 0.04 * Math.sin(t * TAU / BEAT);
    for (let k = 0; k < 14; k++) {
      const p = fract(t * 0.07 + k / 14);
      const [bx, by] = (k & 1 ? blue : blue2)(speed(p));
      g.set(bx, by, "●", K("cell", 0));
      const [rx2, ry2] = (k & 1 ? red : red2)(speed(fract(p + 0.03)));
      g.set(rx2, ry2, "●", K("cell", 1));
    }
    // labels
    g.text(33, 8, "RIGHT ATRIUM", K("ui", 0));
    g.text(56, 8, "LEFT ATRIUM", K("ui", 0));
    g.text(34, 21, "RIGHT", K("ui", 0)); g.text(34, 22, "VENTRICLE", K("ui", 0));
    g.text(56, 21, "LEFT", K("ui", 0)); g.text(56, 22, "VENTRICLE", K("ui", 0));
    g.text(1, 3, "TO THE LUNGS ←", K("ui", 0));
    g.text(1, 5, "pulmonary artery", K("ui", 1));
    g.text(78, 5, "← FROM LUNGS", K("ui", 0));
    g.text(78, 6, "pulmonary vein", K("ui", 1));
    g.text(56, 1, "AORTA", K("ui", 0));
    g.text(90, 15, "TO", K("ui", 0)); g.text(90, 16, "BODY", K("ui", 0)); g.text(90, 17, "↓", K("ui", 0));
    g.text(1, 30, "FROM BODY ↑", K("ui", 0));
    g.text(1, 31, "vena cava", K("ui", 1));
    g.text(1, 12, "● oxygen-poor", K("cell", 0));
    g.text(1, 13, "● oxygen-rich", K("cell", 1));
    g.text(1, 17, "72 BPM", K("ui", 3));
    g.text(1, 18, vent > 0.05 ? "ventricles squeeze" : atria > 0.05 ? "atria squeeze     " : "chambers refill   ", K("ui", 2));
    g.text(1, 24, "front view:", K("ui", 1));
    g.text(1, 25, "the body's right", K("ui", 1));
    g.text(1, 26, "is on your left", K("ui", 1));
    g.text(82, 33, "BODY", K("ui", 0));
    g.text(44, 0, "LUNGS", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lunar-eclipse-geometry":()=>{
/* lunar-eclipse-geometry: the Moon orbiting Earth and passing through its umbra and penumbra, with the view from Earth inset. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, fract, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sp", gradient(["#0c1022", "#121a34", "#1a2446", "#243058"], 4));
add("sun", gradient(["#ff7a1a", "#ffa62a", "#ffd23a", "#fff2a0"], 4));
add("pen", gradient(["#06080e", "#0a0e18", "#0e1422"], 3));
add("umb", ["#000000", "#030308"]);
add("edge", ["#ff9a5a", "#8a9ac0"]);
add("earth", gradient(["#0e2a5a", "#1a4a8a", "#2e74b8", "#3a8a4a", "#7ab070"], 5));
add("night", ["#0a1424", "#121e34"]);
add("moon", gradient(["#4a4a52", "#8a8a92", "#c8c6c0", "#f4f0e6"], 4));
add("blood", ["#5a1408", "#8a2410", "#b8401c"]);
add("orbit", ["#3a4060", "#7a84b0"]);
add("star", ["#8a90b0"]);
add("ui", ["#ffffff", "#8b949e", "#ffb070", "#7ee787"]);

const meta = {
  slug: "lunar-eclipse-geometry",
  name: "Lunar Eclipse Geometry",
  category: "science",
  note: "The Moon circles Earth and, at full moon, slides through the penumbra into the dark umbra and turns red, with an inset showing what we see from the ground.",
  tags: ["eclipse", "moon", "astronomy", "earth-science", "education", "science"],
  cols: 104, rows: 30, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const EX = 40, EY = 14, ER = 6, MR = 2.2, RX = 40, RY = 11, PER = 24;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.08, y * 0.2, 3, 21);
  const r = rng(8);
  const stars = Array.from({ length: 60 }, () => [Math.floor(r() * cols), Math.floor(r() * rows)]);
  // shadow half-widths (rows) at a given distance behind Earth
  const umbW = (x) => ER - (x - EX) * 0.04, penW = (x) => ER + (x - EX) * 0.06;
  const shadeAt = (x, y) => {
    if (x <= EX) return 0;
    const d = Math.abs(y - EY);
    return d < umbW(x) ? 2 : d < penW(x) ? 1 : 0;
  };
  return (t) => {
    g.clear();
    const u = fract(t / PER);
    const th = -(TAU * u - 0.75 * Math.sin(TAU * u));    // slow near full moon so the eclipse lingers
    const mx = EX + RX * Math.cos(th), my = EY + RY * Math.sin(th);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols], s = shadeAt(x + 0.5, y + 0.5);
      if (s === 2) g.set(x, y, "▓", K("umb", v > 0.5 ? 1 : 0));
      else if (s === 1) g.set(x, y, "▒", K("pen", Math.min(2, Math.floor(v * 3))));
      else g.set(x, y, v > 0.6 ? "▒" : "░", K("sp", Math.min(3, Math.floor(v * 4))));
    }
    for (const [sx, sy] of stars) if (g.get(sx, sy) === "░") g.set(sx, sy, "·", K("star"));
    // sun on the left edge
    for (let y = 0; y < rows; y++) for (let x = 0; x < 8; x++) {
      const d = Math.hypot(x + 20, (y - EY) * 2) - 24;
      if (d < 0) g.set(x, y, "█", K("sun", clamp(Math.floor(-d / 1.5), 0, 3)));
    }
    // shadow cone edges, traced back toward the sun
    for (let x = 6; x < cols; x++) {
      const back = x < EX;
      if (back && x % 2) continue;
      for (const sg of [-1, 1]) {
        g.set(x, Math.round(EY + sg * umbW(x)), back ? "·" : "─", K("edge", 0));
        g.set(x, Math.round(EY + sg * penW(x)), back ? "·" : "─", K("edge", 1));
      }
    }
    // orbit
    for (let k = 0; k < 160; k++) {
      const a = (k / 160) * TAU;
      const x = Math.round(EX + RX * Math.cos(a)), y = Math.round(EY + RY * Math.sin(a));
      if (x > 8) g.set(x, y, "•", K("orbit", 1));
    }
    // earth: day side faces the sun
    for (let y = EY - ER - 1; y <= EY + ER + 1; y++) for (let x = EX - 2 * ER - 1; x <= EX + 2 * ER + 1; x++) {
      const nx = (x + 0.5 - EX) / (2 * ER), ny = (y + 0.5 - EY) / ER, q = nx * nx + ny * ny;
      if (q > 1) continue;
      const land = fbm(nx * 3 + t * 0.15, ny * 3, 3, 4) > 0.55;
      if (nx < 0.1) g.set(x, y, "█", K("earth", land ? 3 + (q < 0.5 ? 1 : 0) : clamp(Math.floor((1 - q) * 3), 0, 2)));
      else g.set(x, y, "▓", K("night", land ? 1 : 0));
    }
    // moon
    const s = shadeAt(mx, my), deep = Math.abs(my - EY) < umbW(mx) - MR;
    for (let y = Math.floor(my - MR - 1); y <= my + MR + 1; y++) for (let x = Math.floor(mx - 2 * MR - 1); x <= mx + 2 * MR + 1; x++) {
      const nx = (x + 0.5 - mx) / (2 * MR), ny = (y + 0.5 - my) / MR;
      if (nx * nx + ny * ny > 1) continue;
      const cs = shadeAt(x + 0.5, y + 0.5);
      const lit = nx < 0.25;
      if (cs === 2) g.set(x, y, "█", K("blood", deep ? 2 : 1));
      else if (cs === 1) g.set(x, y, "█", K("moon", 1));
      else g.set(x, y, "█", K("moon", lit ? 3 : 1));
    }
    // inset: the Moon as seen from Earth
    const BX = 86, BY = 1, BW = 17, BH = 11;
    g.fill(BX + 1, BY + 1, BW - 2, BH - 2, " ");
    g.box(BX, BY, BW, BH, "round", K("ui", 1));
    g.text(BX + 1, BY + 1, "SEEN FROM EARTH", K("ui", 1));
    const c = Math.cos(th), sn = Math.sin(th);
    const icx = BX + BW / 2, icy = BY + 6;
    const offY = my - EY;
    for (let y = icy - 4; y <= icy + 3; y++) for (let x = BX + 2; x < BX + BW - 2; x++) {
      const nx = (x + 0.5 - icx) / 6.5, ny = (y + 0.5 - icy) / 3.25, q = nx * nx + ny * ny;
      if (q > 1) continue;
      const nz = Math.sqrt(1 - q);
      const waxing = sn > 0;
      const litP = nz * c + nx * Math.sqrt(Math.max(0, 1 - c * c)) * (waxing ? 1 : -1) > 0;
      // the shadow disc, offset by how far the moon is from the shadow axis
      const scale = 3.25 / MR;
      let sh = 0;
      if (mx > EX + 10) {
        const dy = (y + 0.5 - icy) + offY * scale;
        const dyr = Math.abs(dy) / scale, dxr = Math.abs((x + 0.5 - icx) / 2) / scale;
        const dd = Math.hypot(dxr, dyr);
        sh = dd < umbW(mx) ? 2 : dd < penW(mx) ? 1 : 0;
      }
      if (!litP) g.set(x, y, "░", K("night", 1));
      else if (sh === 2) g.set(x, y, "█", K("blood", deep ? 2 : 1));
      else g.set(x, y, "█", K("moon", sh === 1 ? 2 : 3));
    }
    // status
    const umbFrac = s === 2;
    const status = deep ? "TOTAL LUNAR ECLIPSE: sunlight bent through Earth's air turns the Moon red"
      : umbFrac ? "PARTIAL ECLIPSE: part of the Moon is inside the umbra"
      : s === 1 ? "PENUMBRAL ECLIPSE: the Moon dims slightly"
      : c > 0.9 ? "FULL MOON" : c < -0.9 ? "NEW MOON: between Earth and Sun, no eclipse of the Moon possible"
      : sn > 0 ? "WAXING MOON: no eclipse, the Moon is not behind Earth" : "WANING MOON: no eclipse, the Moon is not behind Earth";
    g.text(1, rows - 1, status.padEnd(80), K("ui", deep ? 2 : 0));
    g.text(1, 0, "SUN", K("ui", 0));
    g.text(EX - 2, EY + ER + 1, "EARTH", K("ui", 0));
    g.text(54, EY, "UMBRA", K("edge", 0));
    g.text(54, EY - 9, "PENUMBRA", K("edge", 1));
    g.text(EX - 6, 1, "MOON'S ORBIT", K("orbit", 1));
    g.text(87, 13, "not to scale", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lungs-breathing":()=>{
/* lungs-breathing: two lungs inflating and deflating as the diaphragm moves, air flowing in and out of the trachea. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#0e0a12", "#160f1c", "#1e1426", "#261a30"], 4));
add("lung", gradient(["#5a1e34", "#7e2c48", "#a23e5c", "#c45a72", "#e2808e", "#f6b0b4"], 8));
add("air", ["#7ad8ff", "#c8f0ff"]);
add("co2", ["#9a9aa8", "#d0d0dc"]);
add("tube", ["#d8c8b8", "#f4ece0", "#a89888"]);
add("dia", gradient(["#6a1a1a", "#9a2e26", "#c2483a"], 3));
add("rib", ["#3a3040", "#5a4a5e"]);
add("ui", ["#ffffff", "#9a8ea4", "#7ee787", "#ffd166"]);

const meta = {
  slug: "lungs-breathing",
  name: "Breathing Lungs",
  category: "science",
  note: "The diaphragm pulls down and the lungs swell as fresh air rushes in through the trachea, then it relaxes and stale air is pushed back out, with every part labelled.",
  tags: ["lungs", "breathing", "anatomy", "biology", "education", "science"],
  cols: 92, rows: 32, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const PER = 5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.22, y * 0.45, 3, 8);
  const CX = 46;
  // bronchial tree segments, built once: [x0, y0, x1, y1, depth]
  const segs = [];
  const branch = (x, y, a, len, d) => {
    if (d > 4) return;
    const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len * 0.5;
    segs.push([x, y, x1, y1, d]);
    branch(x1, y1, a - 0.45, len * 0.62, d + 1);
    branch(x1, y1, a + 0.45, len * 0.62, d + 1);
  };
  branch(CX - 1, 10, Math.PI * 0.78, 13, 0);
  branch(CX + 1, 10, Math.PI * 0.22, 12, 0);
  return (t) => {
    g.clear();
    const ph = fract(t / PER);
    const b = 0.5 - 0.5 * Math.cos(ph * TAU);           // 0 empty, 1 full
    const inhaling = ph < 0.5;
    const dia = (x) => 24 + 2.5 * b - (5 - 3 * b) * Math.max(0, 1 - ((x - CX) / 36) ** 2);
    const s = 0.88 + 0.14 * b;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.55 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // ribs behind
    for (let r = 0; r < 6; r++) {
      const yy = 7 + r * 3.4;
      for (let x = 10; x < 82; x++) {
        if (Math.abs(x - CX) < 4) continue;
        const y = yy + ((x - CX) / 36) ** 2 * 4 + 1.5 * b * (r / 6);
        g.set(x, y, "▀", K("rib", r & 1));
      }
    }
    // lungs
    for (let y = 2; y < rows; y++) for (let x = 6; x < 86; x++) {
      if (y >= dia(x) - 0.5) continue;
      const right = x < CX;                   // the body's right lung sits on the viewer's left
      const cx = right ? 29 : 63, rx = (right ? 16 : 15) * s, ry = 12.5 * s, cy = 14.5 + 2.5 * b;
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      let q = dx * dx + (dy < 0 ? dy * dy * 1.15 : dy * dy * 0.6);
      if (Math.abs(x - CX) < 4) continue;
      if (!right && Math.hypot((x - 50) / 7, (y - 21) / 4) < 1) continue;  // cardiac notch
      if (q > 1) continue;
      const v = tex[x + y * cols];
      const edge = q > 0.86;
      const lv = clamp((1 - q) * 3 + v * 3.5 + b * 1.2, 0, 7.9);
      g.set(x, y, edge ? "█" : v > 0.5 ? "▓" : "▒", K("lung", edge ? 2 : Math.floor(lv)));
    }
    // bronchial tree
    for (const [x0, y0, x1, y1, d] of segs) {
      const sx = (x) => CX + (x - CX) * s, sy = (y) => 10 + (y - 10) * (0.9 + 0.12 * b);
      g.line(sx(x0), sy(y0), sx(x1), sy(y1), d < 2 ? "█" : d < 3 ? "▓" : "░", K("tube", d < 2 ? 1 : 2));
    }
    // trachea
    for (let y = 0; y < 11; y++) {
      g.text(CX - 2, y, "▐", K("tube", 2)); g.text(CX + 2, y, "▌", K("tube", 2));
      g.text(CX - 1, y, y % 2 ? "███" : "▀▀▀", K("tube", y % 2 ? 1 : 0));
    }
    // diaphragm
    for (let x = 4; x < 88; x++) {
      const y = dia(x);
      g.set(x, y, "█", K("dia", 2)); g.set(x, y + 1, "▓", K("dia", 1)); g.set(x, y + 2, "░", K("dia", 0));
    }
    // air moving in or out of the trachea and main bronchi
    const flow = Math.sin(ph * TAU);                 // + in, - out
    for (let k = 0; k < 7; k++) {
      const p = fract(k / 7 + t * 0.9 * Math.sign(flow || 1));
      if (Math.abs(flow) < 0.15) continue;
      const y = Math.floor(p * 11);
      g.set(CX, y, "●", inhaling ? K("air", 1) : K("co2", 1));
      if (y > 0) g.set(CX, y - (inhaling ? 1 : -1), "•", inhaling ? K("air", 0) : K("co2", 0));
    }
    // labels
    g.text(CX + 4, 1, "TRACHEA", K("ui", 0));
    g.text(CX + 4, 8, "BRONCHUS", K("ui", 0));
    g.text(2, 1, "RIGHT LUNG", K("ui", 0));
    g.text(cols - 11, 1, "LEFT LUNG", K("ui", 0));
    g.text(2, 2, "3 lobes", K("ui", 1));
    g.text(cols - 11, 2, "2 lobes", K("ui", 1));
    g.text(2, 27, "DIAPHRAGM", K("dia", 2));
    const st = inhaling ? "INHALE: diaphragm contracts and flattens, air rushes in" : "EXHALE: diaphragm relaxes and domes up, air is pushed out";
    g.text(Math.floor((cols - st.length) / 2), rows - 2, st, inhaling ? K("air", 1) : K("ui", 3));
    const BW = 20, m = Math.round(b * BW);
    g.text(2, rows - 1, "lung volume ", K("ui", 1));
    for (let i = 0; i < BW; i++) g.set(14 + i, rows - 1, i < m ? "█" : "░", i < m ? K("lung", 6) : K("rib", 1));
    g.text(36, rows - 1, `${(2.4 + b * 0.5).toFixed(1)} L`, K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mitosis-stages":()=>{
/* mitosis-stages: one cell dividing through the six labelled stages of mitosis and cytokinesis. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#050b12", "#0a1824", "#102636", "#173345"], 6));
add("cyto", gradient(["#123c3c", "#1f5a54", "#2f7a6c", "#4a9a84", "#6cb89a"], 8));
add("mem", ["#9ff0cc", "#e0fff0"]);
add("nuc", gradient(["#2a2650", "#3c3672", "#544a96"], 3));
add("env", ["#b9a6ff"]);
add("chrA", ["#ff5d7a", "#ff9fb1"]);
add("chrB", ["#4cc3ff", "#a6e3ff"]);
add("spin", ["#c9a43a", "#ffd166"]);
add("pole", ["#ffffff"]);
add("ui", ["#6e7f8f", "#c8d6e2", "#ffffff", "#7ee787"]);

const meta = {
  slug: "mitosis-stages",
  name: "Mitosis Stages",
  category: "science",
  note: "A cell copies itself through interphase, prophase, metaphase, anaphase, telophase and cytokinesis, each stage named and explained as the chromosomes move.",
  tags: ["biology", "cell", "mitosis", "education", "science", "classroom"],
  cols: 96, rows: 32, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const STAGES = ["INTERPHASE", "PROPHASE", "METAPHASE", "ANAPHASE", "TELOPHASE", "CYTOKINESIS"];
const CAPS = [
  "DNA has been copied; chromatin is loose inside the nucleus.",
  "Chromosomes condense and the nuclear envelope breaks down.",
  "Spindle fibres line the chromosomes up on the cell's equator.",
  "Sister chromatids are pulled apart to opposite poles.",
  "A nuclear envelope re-forms around each set of chromosomes.",
  "The cytoplasm pinches in two: two identical daughter cells.",
];
const STEP = 3.6;
const ss = (a, b, x) => smooth(clamp((x - a) / (b - a)));

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 48, cy = 15, RB = 15.5;
  const bgv = new Float32Array(cols * rows), cyv = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    bgv[x + y * cols] = fbm(x * 0.06, y * 0.13, 3, 3);
    cyv[x + y * cols] = fbm(x * 0.15, y * 0.3, 3, 9);
  }
  const F = new Float32Array(cols * rows);
  const META_Y = [-6, -2, 2, 6];
  const PRO = [[-5, -2], [4, -3], [-3, 2], [5, 2]];
  const chromatin = (ox, oy, rx, ry, t, seed) => {
    for (let y = Math.ceil(oy - ry); y <= oy + ry; y++) for (let x = Math.ceil(ox - rx); x <= ox + rx; x++) {
      const q = ((x - ox) / rx) ** 2 + ((y - oy) / ry) ** 2;
      if (q > 0.8) continue;
      const v = fbm(x * 0.5 + seed, y * 0.9 + t * 0.15, 2, 5);
      if (v > 0.55) g.set(x, y, v > 0.63 ? "~" : "·", (x + y) & 1 ? K("chrA", 1) : K("chrB", 1));
    }
  };
  const nucleus = (ox, oy, rx, ry, a, fill) => {
    for (let y = Math.ceil(oy - ry - 1); y <= oy + ry + 1; y++) for (let x = Math.ceil(ox - rx - 1); x <= ox + rx + 1; x++) {
      const q = Math.sqrt(((x - ox) / rx) ** 2 + ((y - oy) / ry) ** 2);
      if (q < 0.9 && fill) g.set(x, y, "▒", K("nuc", q < 0.5 ? 2 : q < 0.75 ? 1 : 0));
      else if (q >= 0.9 && q < 1.12 && ((x * 7 + y * 3) % 10) / 10 < a) g.set(x, y, "●", K("env"));
    }
  };
  const sprite = (x, y, kind, ch) => {
    const k = ch % 2 ? "chrB" : "chrA";
    const S = kind === "X" ? ["╲ ╱", " █ ", "╱ ╲"] : kind === "<" ? [" ╱", "█ ", " ╲"] : ["╲ ", " █", "╱ "];
    const ox = kind === "X" ? -1 : kind === "<" ? 0 : -1;
    S.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") g.set(x + ox + i, y - 1 + r, row[i], K(k, row[i] === "█" ? 1 : 0)); });
  };
  return (t) => {
    g.clear();
    const P = (t % (STEP * 6)) / STEP;
    const si = Math.min(5, Math.floor(P));
    // cell outline as two merging blobs
    const S = 7 * ss(3, 4, P) + 12 * ss(4, 5, P) + 5 * ss(5, 6, P);
    const o = P < 4 ? 13 * ss(3, 4, P) : 13 + (S - 7) * 0.75;
    const poleX = Math.max(17 * ss(1, 2, P) + 2, o + 6);
    const poleY = cy - 7 * (1 - ss(1, 2, P));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx1 = x + 0.5 - (cx - S), dx2 = x + 0.5 - (cx + S), dy = (y + 0.5 - cy) * 2;
      F[x + y * cols] = (RB * RB) / (dx1 * dx1 + dy * dy + 0.01) + (RB * RB) / (dx2 * dx2 + dy * dy + 0.01);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols, f = F[i];
      if (f < 1) {
        const v = bgv[i];
        g.set(x, y, v > 0.5 ? "▒" : "░", K("bg", Math.min(5, Math.floor(v * 7))));
        continue;
      }
      const edge = x === 0 || y === 0 || x === cols - 1 || y === rows - 1 || F[i - 1] < 1 || F[i + 1] < 1 || F[i - cols] < 1 || F[i + cols] < 1;
      const edge2 = !edge && (F[i - 2] < 1 || F[i + 2] < 1);
      if (edge) g.set(x, y, "█", K("mem", 0));
      else if (edge2) g.set(x, y, "▓", K("cyto", 7));
      else {
        const v = cyv[i];
        g.set(x, y, v > 0.58 ? "▒" : "░", K("cyto", Math.min(7, Math.floor(clamp(v * 1.1 + 0.15 * Math.min(1, f / 3)) * 8))));
      }
    }
    // nucleus (interphase, prophase breaking down)
    const envA = 1 - ss(1.2, 1.9, P);
    if (P < 2) {
      nucleus(cx, cy, 10, 5, envA, P < 1.6);
      if (P < 1.3) {
        chromatin(cx, cy, 9.5, 4.6, t, 0);
        g.text(cx + 2, cy - 1, "●●", K("nuc", 2)); g.text(cx + 2, cy, "●●", K("nuc", 2));
      }
    }
    // spindle fibres
    if (P > 1.5 && P < 5.2) {
      const a = ss(1.5, 2.1, P) * (1 - ss(4.6, 5.2, P));
      for (let s = -1; s <= 1; s += 2) {
        const px = cx + s * poleX;
        META_Y.forEach((my, i) => {
          const tx = P < 3 ? cx - s * 1 : cx + s * o, ty = cy + my * (P < 3 ? 1 : 1 - 0.45 * ss(3, 4, P));
          const n = Math.ceil(Math.abs(tx - px));
          for (let k = 2; k < n; k += 2) if (k / n < a + 0.05) g.set(px + ((tx - px) * k) / n, poleY + ((ty - poleY) * k) / n, "·", K("spin", 1));
        });
      }
    }
    // centrosomes
    for (let s = -1; s <= 1; s += 2) {
      const px = cx + s * poleX;
      g.set(px, poleY, "*", K("pole"));
      g.set(px - 1, poleY, "·", K("spin", 1)); g.set(px + 1, poleY, "·", K("spin", 1));
      g.set(px, poleY - 1, "·", K("spin", 0)); g.set(px, poleY + 1, "·", K("spin", 0));
    }
    // chromosomes
    if (P >= 1.15 && P < 4.7) {
      for (let i = 0; i < 4; i++) {
        if (P < 3) {
          const m = ss(1.7, 2.5, P);
          const x = cx + PRO[i][0] * (1 - m), y = cy + PRO[i][1] * (1 - m) + META_Y[i] * m;
          sprite(Math.round(x), Math.round(y), "X", i);
        } else {
          const y = Math.round(cy + META_Y[i] * (1 - 0.45 * ss(3, 4, P)));
          if (o < 1) sprite(cx, y, "X", i);
          else { sprite(Math.round(cx - o), y, "<", i); sprite(Math.round(cx + o), y, ">", i); }
        }
      }
    }
    // daughter nuclei
    if (P > 4.2) {
      const a = ss(4.2, 4.8, P);
      for (let s = -1; s <= 1; s += 2) {
        nucleus(cx + s * o, cy, 7, 3.8, a, P > 4.7);
        if (P > 4.7) chromatin(cx + s * o, cy, 6.5, 3.4, t, s * 11);
      }
    }
    // labels
    g.text(2, 0, "MITOSIS", K("ui", 1));
    g.text(10, 0, `stage ${si + 1}/6`, K("ui", 0));
    const name = STAGES[si];
    g.text(cols - 2 - name.length, 0, name, K("ui", 2));
    const cap = CAPS[si];
    g.text(Math.floor((cols - cap.length) / 2), rows - 3, cap, K("ui", 1));
    let x = Math.floor((cols - 70) / 2);
    STAGES.forEach((s, k) => {
      g.text(x, rows - 1, s, K("ui", k === si ? 3 : 0));
      x += s.length;
      if (k < 5) { g.text(x, rows - 1, " → ", K("ui", 0)); x += 3; }
    });
    if (si === 2) {
      g.text(cx - 7, 2, "metaphase plate", K("ui", 1)); g.set(cx, 3, "↓", K("ui", 1));
      g.text(Math.round(cx - poleX) - 4, cy - 3, "spindle", K("spin", 1));
    }
    if (si === 0) g.text(cx - 3, cy + 6, "nucleus", K("env"));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"moon-tides":()=>{
/* moon-tides: the Moon's pull stretching Earth's oceans into two bulges, and a coastal town riding through two high tides a day. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sp", gradient(["#04050c", "#080a18", "#0c1024", "#10162e"], 4));
add("sea", gradient(["#0c3266", "#1650a0", "#2a74cc", "#5aa6ec", "#a6d8ff"], 6));
add("land", gradient(["#2a4a1e", "#46742e", "#6e9a44", "#a8a070"], 4));
add("moon", gradient(["#5a5a62", "#9a9aa2", "#d8d6d0", "#f6f2e8"], 4));
add("pull", ["#5a5070", "#b8a8e8"]);
add("town", ["#ff5a5a", "#ffd166"]);
add("star", ["#7a80a0"]);
add("ui", ["#ffffff", "#8b949e", "#30363d", "#79c0ff", "#7ee787"]);

const meta = {
  slug: "moon-tides",
  name: "Moon And Tides",
  category: "science",
  note: "The Moon's gravity stretches Earth's oceans into two bulges while Earth spins beneath them, and a tide chart traces the two high tides a coastal town gets each day.",
  tags: ["tides", "moon", "gravity", "earth-science", "education", "science"],
  cols: 100, rows: 32, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const EX = 30, EY = 15, R = 6.5, DAY = 8, MONTH = 27.32 * DAY;
// one lunar day is 24 h 50 min, so the town meets the bulges a little later each day
const HOURS = 24.84;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.08, y * 0.2, 3, 41);
  const r = rng(2);
  const stars = Array.from({ length: 70 }, () => [Math.floor(r() * 58), Math.floor(r() * rows)]);
  const GX = 62, GY = 3, GW = 36, GH = 15;
  const tide = (tt) => Math.cos(2 * ((tt / DAY) * TAU + 0.3 - (tt / MONTH) * TAU));
  return (t) => {
    g.clear();
    const spin = (t / DAY) * TAU, mA = (t / MONTH) * TAU;
    const mx = EX + 26 * Math.cos(mA), my = EY - 12.5 * Math.sin(mA);
    const mAng = Math.atan2(-(my - EY) * 2, mx - EX);
    for (let y = 0; y < rows; y++) for (let x = 0; x < 60; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.62 ? "▒" : "░", K("sp", Math.min(3, Math.floor(v * 4))));
    }
    for (const [sx, sy] of stars) g.set(sx, sy, "·", K("star"));
    // gravity line toward the moon
    const n = 40;
    for (let k = 0; k < n; k++) {
      const f = k / n;
      if ((k + Math.floor(t * 6)) % 3) continue;
      const x = EX + (mx - EX) * f, y = EY + (my - EY) * f;
      if (Math.hypot((x - EX) / 2, y - EY) > R + 3.5) g.set(x, y, "·", K("pull", 1));
    }
    // ocean envelope stretched along the Earth-Moon line, and the solid Earth spinning inside it
    for (let y = EY - R - 4; y <= EY + R + 4; y++) for (let x = EX - 2 * R - 9; x <= EX + 2 * R + 9; x++) {
      const dx = (x + 0.5 - EX) / 2, dy = -(y + 0.5 - EY), d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const water = R + 2.2 + 1.2 * Math.cos(2 * (ang - mAng));
      if (d > water) continue;
      if (d < R) {
        const lon = ang - spin;
        const lv = fbm(Math.cos(lon) * 2 + d * 0.25, Math.sin(lon) * 2 + d * 0.25, 3, 5);
        g.set(x, y, lv > 0.52 ? "█" : "▓", lv > 0.52 ? K("land", clamp(Math.floor((lv - 0.52) * 14), 0, 3)) : K("sea", 1));
      } else {
        const depth = (d - R) / (water - R);
        g.set(x, y, depth > 0.7 ? "▒" : "▓", K("sea", clamp(Math.floor(5 - depth * 3), 2, 5)));
      }
    }
    // the town on the coast, carried round by Earth's spin
    const tAng = spin + 0.3;
    const tx = EX + Math.cos(tAng) * (R + 0.2) * 2, ty = EY - Math.sin(tAng) * (R + 0.2);
    g.set(tx, ty, "●", K("town", 0));
    // moon
    for (let y = Math.floor(my - 2.5); y <= my + 2.5; y++) for (let x = Math.floor(mx - 5); x <= mx + 5; x++) {
      const nx = (x + 0.5 - mx) / 5, ny = (y + 0.5 - my) / 2.5, q = nx * nx + ny * ny;
      if (q > 1) continue;
      g.set(x, y, "█", K("moon", clamp(Math.floor((1 - q) * 4 + fbm(x * 0.6, y, 2, 3) - 0.3), 0, 3)));
    }
    if (my - 4 >= 0) g.text(Math.round(mx) - 2, Math.round(my) - 4 < 0 ? 0 : Math.round(my) - 4, "MOON", K("ui", 0));
    else g.text(Math.round(mx) - 2, Math.round(my) + 3, "MOON", K("ui", 0));
    // bulge labels at the two high-water points and the low-water sides
    const lab = (ang, dist, s, co) => {
      const x = Math.round(EX + Math.cos(ang) * dist * 2 - s.length / 2), y = Math.round(EY - Math.sin(ang) * dist);
      g.text(clamp(x, 0, 59 - s.length), clamp(y, 0, rows - 1), s, co);
    };
    lab(mAng + Math.PI, R + 5.5, "HIGH", K("ui", 3));
    lab(mAng + 0.5, R + 4, "HIGH", K("ui", 3));
    lab(mAng + Math.PI / 2, R + 3, "LOW", K("ui", 1));
    lab(mAng - Math.PI / 2, R + 3, "LOW", K("ui", 1));
    // tide chart
    g.fill(GX + 1, GY + 1, GW - 2, GH - 2, " ");
    g.box(GX, GY, GW, GH, "round", K("ui", 2));
    g.text(GX + 2, GY, " water level at ● ", K("ui", 0));
    g.set(GX + 18, GY, "●", K("town", 0));
    g.text(GX + 1, GY + 2, "high", K("ui", 3));
    g.text(GX + 1, GY + GH - 3, "low ", K("ui", 1));
    const PW = GW - 8, span = DAY * 2;
    for (let i = 0; i < PW; i++) {
      const tt = t - span + (i / (PW - 1)) * span;
      const h = tide(tt), y = Math.round(GY + 2 + (1 - (h + 1) / 2) * (GH - 5));
      for (let yy = y + 1; yy < GY + GH - 2; yy++) g.set(GX + 6 + i, yy, "▓", K("sea", 1));
      g.set(GX + 6 + i, y, i === PW - 1 ? "●" : "█", i === PW - 1 ? K("town", 0) : K("sea", 4));
    }
    g.text(GX + 6, GY + GH - 2, "-48 h", K("ui", 1));
    g.text(GX + 18, GY + GH - 2, "-24 h", K("ui", 1));
    g.text(GX + GW - 6, GY + GH - 2, "now", K("ui", 1));
    // notes
    const h = tide(t);
    g.text(62, 20, h > 0.6 ? "HIGH TIDE at the town  " : h < -0.6 ? "LOW TIDE at the town   " : h > 0 ? "tide going " + (tide(t + 0.1) > h ? "up  " : "down") + " at town" : "tide going " + (tide(t + 0.1) > h ? "up  " : "down") + " at town", K("town", 1));
    g.text(62, 22, "Two bulges: one faces the Moon,", K("ui", 0));
    g.text(62, 23, "one is on the far side where the", K("ui", 0));
    g.text(62, 24, "Moon pulls Earth more than water.", K("ui", 0));
    g.text(62, 26, "Earth spins through both bulges,", K("ui", 0));
    g.text(62, 27, `so most coasts get 2 high tides`, K("ui", 0));
    g.text(62, 28, `every ${HOURS} hours.`, K("ui", 0));
    g.text(62, 30, "bulges exaggerated, not to scale", K("ui", 1));
    g.text(1, 0, "TIDES", K("ui", 0));
    g.text(1, 1, "view from above the North Pole", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"nitrogen-cycle":()=>{
/* nitrogen-cycle: nitrogen moving from the air through bacteria, soil, plants and animals and back again. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#16305a", "#24477a", "#3a6498", "#5a86b4"], 4));
add("soil", gradient(["#24160c", "#322012", "#402a18", "#4e341e"], 4));
add("grass", ["#3a7a2a", "#5aa040"]);
add("plant", ["#2a8a3a", "#5ac85a", "#9ae07a"]);
add("stem", ["#4a7a2a"]);
add("root", ["#d8c8a8"]);
add("nod", ["#ff7ab0"]);
add("rab", ["#c8b8a8", "#f0e8e0"]);
add("bolt", ["#fff6a0"]);
add("n2", ["#c8d8f0", "#ffffff"]);
add("tok", ["#ffd166", "#7ee787", "#79c0ff", "#ff7b72", "#d2a8ff", "#ffa657"]);
add("ui", ["#ffffff", "#c9d1d9", "#8b949e"]);

const meta = {
  slug: "nitrogen-cycle",
  name: "Nitrogen Cycle",
  category: "science",
  note: "Nitrogen gas is fixed by bacteria in root nodules, turned into ammonium, nitrite and nitrate in the soil, taken up by plants, eaten, decomposed and finally returned to the air.",
  tags: ["nitrogen-cycle", "ecology", "biology", "soil", "education", "science"],
  cols: 100, rows: 32, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const GROUND = 12;

function poly(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * 2));
  const tot = L[L.length - 1];
  const at = (p) => {
    const d = p * tot;
    let i = 1; while (i < L.length - 1 && L[i] < d) i++;
    const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  };
  return { pts, tot, at };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.12, y * 0.3, 3, 33);
  const BOX = [
    { x: 30, y: 0, w: 40, h: 3, s: "N2  nitrogen gas, 78% of air" },
    { x: 22, y: 17, w: 17, h: 3, s: "AMMONIUM NH4+" },
    { x: 40, y: 26, w: 16, h: 3, s: "NITRITE NO2-" },
    { x: 58, y: 17, w: 16, h: 3, s: "NITRATE NO3-" },
    { x: 79, y: 17, w: 17, h: 3, s: "DEAD MATTER" },
  ];
  const ARROWS = [
    [poly([[29, 1], [16, 6], [12, 16]]), 0, "fixation by bacteria", 15, 4],
    [poly([[14, 18], [21, 18]]), 0, "", 0, 0],
    [poly([[30, 20], [33, 25], [39, 27]]), 1, "nitrification", 18, 24],
    [poly([[56, 27], [61, 24], [64, 20]]), 1, "nitrification", 60, 25],
    [poly([[60, 16], [54, 14], [51, 11]]), 2, "absorbed", 54, 14],
    [poly([[54, 7], [64, 7], [72, 8]]), 5, "eaten", 60, 6],
    [poly([[84, 12], [86, 16]]), 3, "die, waste", 88, 13],
    [poly([[85, 20], [85, 23], [36, 23], [34, 20]]), 4, "decomposers", 60, 22],
    [poly([[70, 16], [72, 10], [70, 3]]), 2, "denitrifying bacteria", 74, 4],
  ];
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      if (y < GROUND) g.set(x, y, v > 0.6 ? "▒" : "░", K("sky", Math.min(3, Math.floor(y * 0.25 + v * 1.5))));
      else if (y === GROUND) g.set(x, y, v > 0.5 ? "▀" : "█", K("grass", v > 0.5 ? 1 : 0));
      else g.set(x, y, v > 0.55 ? "▓" : "▒", K("soil", Math.min(3, Math.floor(v * 4))));
    }
    // N2 molecules drifting in the sky
    for (let k = 0; k < 7; k++) {
      const x = Math.round(fract(t * 0.02 + k * 0.143) * 104) - 4, y = 4 + ((k * 3) % 6);
      g.text(x, y, "N≡N", K("n2", k & 1));
    }
    // lightning now and then
    const lf = fract(t / 7);
    if (lf < 0.08) {
      const B = [[5, 3], [4, 4], [6, 5], [5, 6], [7, 7], [6, 8], [8, 9], [7, 10], [8, 11]];
      for (const [x, y] of B) g.set(x, y, "█", K("bolt"));
    }
    g.text(1, 1, "lightning", K("ui", 2)); g.text(1, 2, "fixes a little", K("ui", 2));
    // legume with root nodules
    for (let y = 5; y < GROUND; y++) g.set(10, y, "┃", K("stem"));
    for (const [dx, dy] of [[-2, 5], [2, 6], [-2, 8], [2, 9], [0, 4]]) g.text(10 + dx - (dx < 0 ? 1 : 0), dy, dx === 0 ? "▲" : dx < 0 ? "◀█" : "█▶", K("plant", 1));
    for (let y = GROUND + 1; y < 21; y++) { g.set(10, y, "│", K("root")); if (y > 14 && y % 2) { g.set(8, y, "╱", K("root")); g.set(12, y, "╲", K("root")); } }
    for (const [x, y] of [[9, 16], [11, 17], [8, 18], [12, 19], [10, 20]]) g.set(x, y, "●", K("nod"));
    g.text(1, 13, "legume", K("ui", 1)); g.text(1, 14, "root", K("ui", 2)); g.text(1, 15, "nodules", K("ui", 2));
    // crop plant
    for (let y = 4; y <= GROUND + 3; y++) g.set(50, y, y > GROUND ? "│" : "┃", y > GROUND ? K("root") : K("stem"));
    for (const [dx, dy] of [[-3, 5], [3, 6], [-3, 8], [3, 9]]) g.text(50 + (dx < 0 ? dx : 1), dy, dx < 0 ? "▄██" : "██▄", K("plant", 0));
    g.text(49, 3, "▄▲▄", K("plant", 2));
    g.text(40, 10, "PLANTS", K("ui", 0));
    // rabbit
    g.text(76, 8, "(\\_/)", K("rab", 1));
    g.text(76, 9, "(o.o)", K("rab", 1));
    g.text(75, 10, "(\")_(\")", K("rab", 0));
    g.text(83, 9, "ANIMALS", K("ui", 0));
    // boxes
    for (const b of BOX) {
      g.fill(b.x + 1, b.y + 1, b.w - 2, b.h - 2, " ");
      g.box(b.x, b.y, b.w, b.h, "round", K("ui", 2));
      g.text(b.x + Math.floor((b.w - b.s.length) / 2), b.y + 1, b.s, K("ui", 0));
    }
    // arrows with travelling tokens
    for (const [P, c, label, lx, ly] of ARROWS) {
      const n = Math.ceil(P.tot);
      for (let i = 0; i <= n; i += 2) { const [x, y] = P.at(i / n); if (g.get(x, y) !== "█" || true) g.set(x, y, "·", K("tok", c)); }
      const [ex, ey] = P.at(1);
      const [px, py] = P.at(0.94);
      g.set(ex, ey, Math.abs(ex - px) * 0.5 > Math.abs(ey - py) ? (ex > px ? "►" : "◄") : ey > py ? "▼" : "▲", K("tok", c));
      for (let k = 0; k < 2; k++) { const [x, y] = P.at(fract(t * (12 / P.tot) + k * 0.5)); g.set(x, y, "●", K("tok", c)); }
      if (label) g.text(lx, ly, label, K("tok", c));
    }
    g.text(1, 30, "Bacteria do most of the work: they fix, convert and release nitrogen.", K("ui", 1));
    g.text(1, 31, "Plants need nitrogen to build proteins and DNA.", K("ui", 2));
    g.text(cols - 15, 30, "NITROGEN CYCLE", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"photosynthesis-leaf":()=>{
/* photosynthesis-leaf: light, carbon dioxide and water going into a leaf, glucose and oxygen coming out. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#0c2440", "#123458", "#1a4670", "#245a86"], 5));
add("leaf", gradient(["#0f3d18", "#18602a", "#25803a", "#3aa048", "#62c25a", "#9adf72"], 8));
add("vein", ["#b8e890", "#e2ffb8"]);
add("stem", ["#4a7a2a", "#6a9a3a"]);
add("sun", ["#ff9a1e", "#ffd23a", "#fff4b0"]);
add("co2", ["#c8ccd4", "#ffffff"]);
add("o2", ["#4ee0ff", "#b8f6ff"]);
add("h2o", ["#3a8cff", "#9cc8ff"]);
add("glu", ["#ffa63a", "#ffd890"]);
add("ui", ["#e6edf3", "#8b949e", "#ffe066", "#0b1a2a"]);
add("soil", gradient(["#2a1a0e", "#4a301a", "#6a4626"], 3));

const meta = {
  slug: "photosynthesis-leaf",
  name: "Photosynthesis Leaf",
  category: "science",
  note: "Sunlight, carbon dioxide and water flow into a leaf while glucose travels down the stem and oxygen drifts out, above the balanced equation.",
  tags: ["photosynthesis", "biology", "plants", "education", "science", "classroom"],
  cols: 96, rows: 30, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 28, X1 = 82, LEN = X1 - X0;
  const mid = (x) => 15 - 3 * ((x - X0) / LEN);
  const half = (x) => { const u = (x - X0) / LEN; return u <= 0 || u >= 1 ? 0 : 8 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.85); };
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.14, y * 0.3, 3, 2);
  // water/glucose path: up the stem then along the midrib
  const path = [];
  for (let y = 27; y >= 16; y--) path.push([20 + (27 - y) * 0.75, y]);
  for (let x = X0 + 1; x < X1 - 4; x++) path.push([x, mid(x)]);
  const at = (p) => path[Math.min(path.length - 1, Math.floor(p * path.length))];
  const top = (x) => Math.round(mid(x) - half(x)), bot = (x) => Math.round(mid(x) + half(x));
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      if (y >= 27) g.set(x, y, v > 0.5 ? "▓" : "▒", K("soil", Math.min(2, Math.floor(v * 3))));
      else g.set(x, y, v > 0.6 ? "▒" : "░", K("sky", Math.min(4, Math.floor(v * 4 + (y / 27) * 1.5))));
    }
    // sun
    for (let y = 0; y < 9; y++) for (let x = 0; x < 18; x++) {
      const d = Math.hypot(x - 7, (y - 3) * 2);
      if (d < 4.5) g.set(x, y, "█", K("sun", d < 2.5 ? 2 : 1));
      else if (d < 7 && (Math.round(Math.atan2(y - 3, x - 7) * 2.6) & 1)) g.set(x, y, "·", K("sun", 0));
    }
    // stem
    for (let y = 16; y < rows; y++) { const x = Math.round(20 + (27 - y) * 0.75); g.text(x - 1, y, "▐█▌", K("stem", y & 1)); }
    // leaf
    for (let x = X0; x <= X1; x++) {
      const h = half(x), c = mid(x);
      for (let y = Math.floor(c - h); y <= Math.ceil(c + h); y++) {
        const d = Math.abs(y - c);
        if (d > h) continue;
        const edge = h - d < 1;
        const vein = Math.abs(((x - X0 - d * 2.4) % 8 + 8) % 8) < 1 && d > 0.6;
        const v = tex[x + y * cols];
        if (d < 0.5) g.set(x, y, "═", K("vein", 1));
        else if (vein) g.set(x, y, d * 2.4 > 0 ? "╱" : "─", K("vein", 0));
        else g.set(x, y, edge ? "█" : v > 0.55 ? "▓" : "▒", K("leaf", clamp(Math.floor((edge ? 1 : 3) + v * 4 - (y > c ? 1 : 0)), 0, 7)));
      }
      // lower side veins point the other way
      for (let y = Math.ceil(c + 1); y < c + h - 0.5; y++) {
        const d = y - c;
        if (Math.abs(((x - X0 - d * 2.4) % 8 + 8) % 8) < 1) g.set(x, y, "╲", K("vein", 0));
      }
    }
    // light rays
    for (let k = 0; k < 7; k++) {
      const tx = 40 + k * 5, ty = top(tx) - 1;
      const p = fract(t * 0.6 + k * 0.37);
      const x = 10 + (tx - 10) * p, y = 4 + (ty - 4) * p;
      g.set(x, y, "●", K("sun", 2)); g.set(x - (tx - 10) * 0.04, y - (ty - 4) * 0.04, "•", K("sun", 1));
    }
    // carbon dioxide drifting in from the upper right
    for (let k = 0; k < 5; k++) {
      const p = fract(t * 0.12 + k / 5);
      if (p > 0.9) continue;
      const tx = 58 + k * 4, ty = top(tx) - 1;
      const x = 92 - (92 - tx) * p, y = 3 + k * 0.5 + (ty - 3 - k * 0.5) * p;
      g.text(Math.round(x) - 1, y, "CO2", K("co2", p > 0.6 ? 1 : 0));
    }
    // oxygen leaving from the underside
    for (let k = 0; k < 5; k++) {
      const p = fract(t * 0.13 + k / 5 + 0.1);
      const sx = 50 + k * 5, sy = bot(sx) + 1;
      const x = sx + (93 - sx) * p, y = sy + (22 + (k % 3) - sy) * p;
      g.text(Math.round(x), y, "O2", K("o2", p < 0.4 ? 1 : 0));
    }
    // water up, glucose down
    for (let k = 0; k < 9; k++) {
      const [x, y] = at(fract(t * 0.1 + k / 9));
      g.set(x, y, "●", K("h2o", 1));
    }
    for (let k = 0; k < 6; k++) {
      const [x, y] = at(1 - fract(t * 0.08 + k / 6 + 0.05));
      g.set(x, y, "◆", K("glu", 1));
    }
    // labels
    g.text(19, 1, "LIGHT ENERGY", K("ui", 2));
    g.text(70, 0, "CARBON DIOXIDE IN ↙", K("ui", 0));
    g.text(70, 25, "OXYGEN OUT ↘", K("o2", 1));
    g.text(25, 25, "● WATER UP FROM ROOTS", K("h2o", 1));
    g.text(25, 26, "◆ GLUCOSE TO THE PLANT", K("glu", 1));
    g.text(44, 10, "CHLOROPLASTS", K("ui", 0));
    const eq = " 6 CO2 + 6 H2O + light → C6H12O6 + 6 O2 ";
    g.text(50, 28, eq, K("ui", 0));
    g.text(50, 29, " carbon dioxide + water  → glucose + oxygen", K("ui", 1));
    g.text(1, 28, "PHOTOSYNTHESIS", K("ui", 2));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"prism-dispersion":()=>{
/* prism-dispersion: white light refracting through a glass prism and fanning out into a spectrum, traced with Snell's law. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#05060a", "#090b12", "#0d101a", "#121622"], 4));
add("glass", gradient(["#12303a", "#1a4a58", "#2a6a7a", "#5aa0b0", "#c8f0f8"], 5));
add("white", ["#9aa0aa", "#ffffff"]);
const SPEC = [["#ff2a2a", "#ff9a9a"], ["#ff8a1a", "#ffc890"], ["#ffe01a", "#fff4a0"], ["#2ad84a", "#a0f8b0"], ["#2a8aff", "#a0ccff"], ["#5a3aff", "#b0a0ff"], ["#a83aff", "#dcb0ff"]];
SPEC.forEach((c, i) => add("s" + i, c));
add("ui", ["#ffffff", "#8b949e", "#4a5260"]);

const meta = {
  slug: "prism-dispersion",
  name: "Prism Dispersion",
  category: "science",
  note: "A beam of white light bends as it enters and leaves a glass prism, and because violet bends more than red it fans out into the colours of the spectrum on a screen.",
  tags: ["light", "optics", "refraction", "rainbow", "education", "science"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const NAMES = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
const IOR = [1.44, 1.48, 1.52, 1.56, 1.6, 1.64, 1.68];   // exaggerated so the fan is visible

function refract(d, N, eta) {
  const cosi = -(N[0] * d[0] + N[1] * d[1]);
  const k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) return null;
  const a = eta * cosi - Math.sqrt(k);
  return [eta * d[0] + a * N[0], eta * d[1] + a * N[1]];
}
function hit(p, d, a, b) {
  // ray p + s d against segment a-b; returns s
  const ex = b[0] - a[0], ey = b[1] - a[1];
  const den = d[0] * ey - d[1] * ex;
  const s = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den;
  return s;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // square coordinates: X = column, Y = row * 2
  const A = [38, 4], B = [17, 40.4], C = [59, 40.4];
  const nL = [-0.866, -0.5], nR = [0.866, -0.5];
  const P = [A[0] + 0.55 * (B[0] - A[0]), A[1] + 0.55 * (B[1] - A[1])];
  const d0 = [Math.cos(-0.45), Math.sin(-0.45)];
  const SCREEN = 90;
  const rays = IOR.map((n) => {
    const din = refract(d0, nL, 1 / n);
    const s = hit(P, din, A, C);
    const Q = [P[0] + din[0] * s, P[1] + din[1] * s];
    const dout = refract(din, [-nR[0], -nR[1]], n);
    const s2 = (SCREEN - Q[0]) / dout[0];
    return { Q, din, dout, end: [SCREEN, Q[1] + dout[1] * s2] };
  });
  const yAt = (r, x) => (x < r.Q[0] ? P[1] + r.din[1] * ((x - P[0]) / r.din[0]) : r.Q[1] + r.dout[1] * ((x - r.Q[0]) / r.dout[0]));
  const inside = (x, Y) => {
    const s = (p, q) => (q[0] - p[0]) * (Y - p[1]) - (q[1] - p[1]) * (x - p[0]);
    const a = s(A, B), b = s(B, C), c = s(C, A);
    return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0);
  };
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.1, y * 0.25, 3, 13);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // prism body
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const Y = y * 2 + 1;
      if (!inside(x + 0.5, Y)) continue;
      const edge = !inside(x - 0.5, Y) || !inside(x + 1.5, Y) || !inside(x + 0.5, Y + 2.2);
      const v = tex[x + y * cols];
      g.set(x, y, edge ? "█" : v > 0.55 ? "▓" : "▒", K("glass", edge ? 3 : Math.min(2, Math.floor(v * 3))));
    }
    // normals at the two faces
    for (const [p, n] of [[P, nL], [rays[3].Q, nR]]) for (let s = -9; s <= 9; s += 1.5) {
      if (Math.abs(s) < 1) continue;
      g.set(Math.round(p[0] + n[0] * s), Math.round((p[1] + n[1] * s) / 2), "·", K("ui", 1));
    }
    // incoming white beam with light pulses
    for (let x = 0; x <= P[0]; x++) {
      const Y = P[1] + d0[1] * ((x - P[0]) / d0[0]);
      const on = fract(x / 10 - t * 1.4) < 0.4;
      g.set(x, Math.round(Y / 2), "━", K("white", on ? 1 : 0));
    }
    g.text(0, Math.round((P[1] + d0[1] * (-P[0] / d0[0])) / 2), "▐█", K("white", 1));
    // inside the glass: thin coloured rays
    for (let i = 0; i < 7; i += 3) for (let x = Math.ceil(P[0]); x <= rays[i].Q[0]; x++) g.set(x, Math.round(yAt(rays[i], x) / 2), "─", K("s" + i, 1));
    // the fan after the prism, filled between neighbouring colours
    const x0 = Math.ceil(Math.max(...rays.map((r) => r.Q[0])));
    for (let x = x0; x <= SCREEN; x++) {
      const ys = rays.map((r) => (x >= r.Q[0] ? yAt(r, x) / 2 : null));
      for (let i = 6; i >= 0; i--) {
        if (ys[i] === null) continue;
        const ya = i === 0 ? ys[0] - 0.5 : ys[i - 1] !== null ? (ys[i - 1] + ys[i]) / 2 : ys[i];
        const yb = i === 6 ? ys[6] + 0.5 : ys[i + 1] !== null ? (ys[i] + ys[i + 1]) / 2 : ys[i];
        const on = fract((x - x0) / 9 - t * 1.4) < 0.4;
        for (let y = Math.round(Math.min(ya, yb)); y <= Math.round(Math.max(ya, yb)); y++) g.set(x, y, x === SCREEN ? "█" : on ? "▓" : "▒", K("s" + i, on || x === SCREEN ? 1 : 0));
      }
    }
    // screen and colour names
    for (let y = 0; y < rows; y++) if (g.get(SCREEN, y) !== "█") g.set(SCREEN, y, "│", K("ui", 2));
    rays.forEach((r, i) => g.text(SCREEN + 2, Math.round(r.end[1] / 2), NAMES[i], K("s" + i, 1)));
    // labels
    g.text(1, 1, "DISPERSION OF WHITE LIGHT", K("ui", 0));
    g.text(1, 2, "by a glass prism", K("ui", 1));
    g.text(1, 21, "WHITE LIGHT", K("white", 1));
    g.text(32, 22, "GLASS PRISM", K("glass", 4));
    g.text(62, 9, "red bends least", K("s0", 1));
    g.text(62, 26, "violet bends most", K("s6", 1));
    g.text(Math.round(P[0]) - 15, Math.round(P[1] / 2) - 5, "normal", K("ui", 1));
    g.text(80, 1, "SCREEN", K("ui", 0));
    g.text(1, rows - 1, "slower light in glass bends more: n(violet) > n(red); spread exaggerated", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ribosome-translation":()=>{
/* ribosome-translation: a ribosome reading mRNA codon by codon while tRNAs deliver amino acids to a growing protein chain. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#08060e", "#0e0a18", "#141022", "#1a142c"], 4));
add("big", gradient(["#2a3a5a", "#34496e", "#3e5882", "#4a6896"], 4));
add("small", gradient(["#3a2a5a", "#4a366e", "#5a4282"], 3));
add("nt", ["#ff6b6b", "#ffd166", "#7ee787", "#58b4ff"]);       // A U G C
add("rna", ["#c8c0d8", "#8a809e"]);
add("trna", ["#ffa657", "#ffd2a8", "#c87a3a"]);
add("aa", ["#ff7b72", "#7ee787", "#79c0ff", "#d2a8ff", "#ffd166", "#56d4dd"]);
add("rf", ["#ff4a6a"]);
add("ui", ["#ffffff", "#8b949e", "#e6edf3"]);

const meta = {
  slug: "ribosome-translation",
  name: "Ribosome Translation",
  category: "science",
  note: "A ribosome slides along mRNA three bases at a time as matching tRNAs drop in, link their amino acids into a growing protein and leave, until a stop codon releases the chain.",
  tags: ["protein-synthesis", "ribosome", "biology", "genetics", "education", "science"],
  cols: 100, rows: 30, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const CODONS = ["AUG", "GCU", "UGG", "AAA", "GAG", "UUC", "CAC", "GGU", "CUG", "ACC", "UAU", "UAA", "GCA", "UCC"];
const AMINO = ["Met", "Ala", "Trp", "Lys", "Glu", "Phe", "His", "Gly", "Leu", "Thr", "Tyr"];
const COMP = { A: "U", U: "A", G: "C", C: "G" };
const STEP = 2.6, PITCH = 8, PX = 45, MY = 22;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.12, y * 0.28, 3, 6);
  const NSTEP = 13;
  const ntc = (c) => K("nt", "AUGC".indexOf(c));
  const tRNA = (x, y, j, a = true) => {
    // x is the codon's left cell; body sits above it
    g.text(x, y, " ▄██▄", K("trna", 0));
    g.text(x - 1, y + 1, "▐██████▌", K("trna", 1));
    g.text(x - 1, y + 2, "▐█▀▀▀▀█▌", K("trna", 1));
    g.text(x, y + 3, " ▀██▀", K("trna", 2));
    g.text(x, y + 4, "  ││", K("trna", 2));
    const ac = CODONS[j].split("").map((c) => COMP[c]);
    for (let i = 0; i < 3; i++) g.set(x + i * 2, y + 5, ac[i], ntc(ac[i]));
    if (a && j < AMINO.length) g.text(x + 1, y - 1, AMINO[j], K("aa", j % 6));
  };
  return (t) => {
    g.clear();
    const T = t % (STEP * NSTEP);
    const s = Math.floor(T / STEP), f = (T - s * STEP) / STEP;
    const done = s >= 11;                          // stop codon reached
    const trans = s < 10 ? smooth(clamp((f - 0.6) / 0.3)) : 0;
    const off = (j) => PX + (j - s) * PITCH - trans * PITCH;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // large subunit
    for (let y = 2; y < 22; y++) for (let x = 16; x < 84; x++) {
      const q = ((x - 50) / 33) ** 2 + ((y - 12.5) / 10) ** 2;
      if (q > 1) continue;
      const v = tex[x + y * cols];
      g.set(x, y, q > 0.82 ? "█" : v > 0.5 ? "▓" : "▒", K("big", q > 0.82 ? 3 : Math.min(2, Math.floor(v * 3))));
    }
    // mRNA
    for (let x = 0; x < cols; x++) g.set(x, MY + 1, "▀", K("rna", 1));
    for (let j = 0; j < CODONS.length; j++) {
      const x0 = Math.round(off(j));
      for (let i = 0; i < 3; i++) g.set(x0 + i * 2, MY, CODONS[j][i], ntc(CODONS[j][i]));
    }
    // small subunit under the mRNA
    for (let y = MY + 1; y < 28; y++) for (let x = 22; x < 78; x++) {
      const q = ((x - 50) / 28) ** 2 + ((y - (MY + 1)) / 5.2) ** 2;
      if (q > 1) continue;
      g.set(x, y, q > 0.75 ? "█" : "▓", K("small", q > 0.75 ? 2 : y & 1));
    }
    g.text(PX - PITCH + 2, 25, "E", K("ui", 0)); g.text(PX + 2, 25, "P", K("ui", 0)); g.text(PX + PITCH + 2, 25, "A", K("ui", 0));
    // tRNAs
    if (!done) {
      // E site tRNA leaving
      if (s > 0 && f < 0.45) {
        const p = f / 0.45, x = Math.round(off(s - 1) - p * 10), y = Math.round(MY - 6 - p * 12);
        tRNA(x, y, s - 1, false);
      }
      tRNA(Math.round(off(s)), MY - 6, s, false);
      if (s < 10) {
        const p = smooth(clamp(f / 0.35));
        tRNA(Math.round(off(s + 1) + (1 - p) * 14), Math.round(MY - 6 - (1 - p) * 16), s + 1, f < 0.5);
      } else {
        const p = smooth(clamp(f / 0.35));
        g.text(Math.round(off(11)), Math.round(MY - 3 - (1 - p) * 14), "▐RF▌", K("rf"));
      }
    }
    // the polypeptide chain: newest residue at the tRNA, older ones up the exit tunnel
    const n = done ? 11 : s + 1 + (s < 10 && f > 0.5 ? 1 : 0);
    const holder = done ? null : s < 10 && f > 0.5 ? s + 1 : s;
    const float = done ? (s - 11 + f) * 4 : s === 10 && f > 0.5 ? (f - 0.5) * 6 : 0;
    for (let i = 0; i < n; i++) {
      const j = n - 1 - i;              // residue index
      let x, y;
      if (i === 0 && holder !== null) { x = Math.round(off(holder)) + 1; y = MY - 7; }
      else { const k = holder === null ? i : i - 1; y = 13 - k; x = 46; if (y < 1) { x = 46 - (1 - y) * 4; y = 1; } }
      if (float) { x -= Math.round(float * 2); y -= Math.round(float * 0.5); }
      if (y < 0 || x < 0 || x > cols - 4) continue;
      g.text(x, y, AMINO[j], K("aa", j % 6));
    }
    // labels
    g.text(1, 0, "TRANSLATION", K("ui", 0));
    g.text(1, 1, "mRNA → protein", K("ui", 1));
    g.text(1, MY, "5'", K("ui", 1)); g.text(cols - 3, MY, "3'", K("ui", 1));
    g.text(1, MY - 2, "mRNA", K("ui", 2));
    g.text(84, 6, "LARGE", K("ui", 2)); g.text(84, 7, "SUBUNIT", K("ui", 2));
    g.text(80, 25, "SMALL SUBUNIT", K("ui", 2));
    g.text(1, 3, "growing protein", K("ui", 2)); g.text(1, 4, "leaves the tunnel", K("ui", 1));
    const cod = done ? "" : s < 10 ? CODONS[s + 1] : "UAA";
    const msg = done ? "Stop codon: the finished protein is released." : s < 10 ? `codon ${cod} → anticodon ${cod.split("").map((c) => COMP[c]).join("")} → ${AMINO[s + 1]}` : "UAA is a stop codon: release factor binds";
    g.text(1, 28, msg.padEnd(60), K("ui", 0));
    g.text(66, 28, "▄██▄ tRNA", K("trna", 0));
    g.text(80, 28, "E P A sites", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rock-cycle-loop":()=>{
/* rock-cycle-loop: a grain of rock travelling the rock cycle, through magma, igneous, sediment, sedimentary and metamorphic stages. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, fract, smooth }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#140e0c", "#1e1612", "#2a1e18", "#38281e"], 4));
add("mag", gradient(["#5a0e04", "#a0240a", "#e0501a", "#ff9a2a", "#ffe07a"], 6));
add("ign", ["#4a4a52", "#8a8a94", "#e8a0a0", "#f0f0f0", "#1a1a1e"]);
add("sed", gradient(["#6a4a26", "#9a7040", "#c49a5a", "#e2c08a"], 4));
add("met", gradient(["#2a2a3a", "#4a4a62", "#7a7a94", "#c0c0d4"], 4));
add("arrow", ["#8a7a60", "#ffd166"]);
add("ui", ["#e6edf3", "#8b949e", "#ffffff", "#7ee787"]);

const meta = {
  slug: "rock-cycle-loop",
  name: "Rock Cycle Loop",
  category: "science",
  note: "A rock grain travels the rock cycle: magma cools into igneous rock, weathers into sediment, is pressed into sedimentary rock, squeezed into metamorphic rock and melts again.",
  tags: ["rock-cycle", "geology", "earth-science", "diagram", "education", "science"],
  cols: 96, rows: 32, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const NODES = [
  { name: "MAGMA", x: 37, y: 0 },
  { name: "IGNEOUS ROCK", x: 72, y: 9 },
  { name: "SEDIMENT", x: 60, y: 23 },
  { name: "SEDIMENTARY ROCK", x: 14, y: 23 },
  { name: "METAMORPHIC ROCK", x: 2, y: 9 },
];
const BW = 22, BH = 9;
const PROC = [
  ["cooling and", "crystallising"],
  ["weathering", "and erosion"],
  ["compaction and", "cementation"],
  ["heat and", "pressure"],
  ["melting", ""],
];
const PLACE = [[61, 3], [83, 19], [39, 28], [3, 19], [18, 3]];
const DESC = [
  ["Molten rock cools.", "Crystals grow and lock", "together: granite, basalt."],
  ["Rain, ice and wind break", "rock into grains that", "rivers carry away."],
  ["Layers of sediment pile", "up, are squeezed and", "glued into sandstone."],
  ["Buried deep, heat and", "pressure fold the rock", "into marble or schist."],
  ["Deeper still, the rock", "melts back into magma", "and the cycle restarts."],
];
const STEP = 4;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.2, y * 0.4, 3, 9);
  const r = rng(12);
  const crystals = Array.from({ length: 80 }, () => [Math.floor(r() * (BW - 2)), Math.floor(r() * (BH - 3)), Math.floor(r() * 5)]);
  const grains = Array.from({ length: 30 }, () => [r() * (BW - 2), r(), r()]);
  const anchor = (i) => [NODES[i].x + BW / 2, NODES[i].y + BH / 2];
  const edgePt = (i, j) => {
    // point on box i's border facing box j
    const [ax, ay] = anchor(i), [bx, by] = anchor(j);
    const dx = bx - ax, dy = (by - ay) * 2;
    const sx = (BW / 2 + 1) / Math.abs(dx || 1e-6), sy = (BH + 2) / Math.abs(dy || 1e-6);
    const s = Math.min(sx, sy);
    return [ax + dx * s, ay + (dy * s) / 2];
  };
  const texture = (i, x, y, t) => {
    const ix = NODES[i].x + 1 + x, iy = NODES[i].y + 2 + y, v = tex[ix + iy * cols];
    if (i === 0) {
      const m = fbm(x * 0.25 + t * 0.6, y * 0.5 - t * 0.4, 3, 2);
      return [m > 0.55 ? "█" : m > 0.4 ? "▓" : "▒", K("mag", clamp(Math.floor(m * 6), 0, 5))];
    }
    if (i === 1) return ["▒", K("ign", v > 0.5 ? 1 : 0)];
    if (i === 2) return [v > 0.7 ? "·" : " ", K("sed", 2)];
    if (i === 3) { const b = Math.floor((y + v * 0.8) * 1.3) % 4; return [b % 2 ? "▓" : "▒", K("sed", b)]; }
    const w = Math.floor((y + Math.sin(x * 0.55 + y) * 0.9 + 4) * 1.1) % 4;
    return [w % 2 ? "≈" : "▓", K("met", w)];
  };
  return (t) => {
    g.clear();
    const T = t % (STEP * 5), cur = Math.floor(T / STEP), f = (T - cur * STEP) / STEP;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // arrows between nodes
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5, [x0, y0] = edgePt(i, j), [x1, y1] = edgePt(j, i);
      const active = i === cur;
      const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0) * 2));
      for (let k = 0; k <= n; k++) {
        const x = x0 + ((x1 - x0) * k) / n, y = y0 + ((y1 - y0) * k) / n;
        const on = active && fract(k / 6 - t * 1.5) < 0.35;
        g.set(x, y, k === n ? "●" : on ? "•" : "·", K("arrow", on || (k === n && active) ? 1 : 0));
      }
      if (active && f < 0.7) {
        const p = smooth(f / 0.7), x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p;
        g.set(x, y, "◆", K("ui", 2)); g.set(x - 1, y, "(", K("arrow", 1)); g.set(x + 1, y, ")", K("arrow", 1));
      }
      const [px, py] = PLACE[i];
      g.text(px, py, PROC[i][0], K(active ? "arrow" : "ui", 1));
      if (PROC[i][1]) g.text(px, py + 1, PROC[i][1], K(active ? "arrow" : "ui", 1));
    }
    // boxes
    for (let i = 0; i < 5; i++) {
      const { name, x, y } = NODES[i];
      const here = (i === (cur + 1) % 5 && f >= 0.7) || (i === cur && f < 0.15);
      g.fill(x + 1, y + 1, BW - 2, BH - 2, " ");
      g.box(x, y, BW, BH, here ? "double" : "round", K("ui", here ? 2 : 1));
      g.text(x + 1 + Math.floor((BW - 2 - name.length) / 2), y + 1, name, K("ui", here ? 2 : 0));
      for (let yy = 0; yy < BH - 3; yy++) for (let xx = 0; xx < BW - 2; xx++) {
        const [ch, co] = texture(i, xx, yy, t);
        g.set(x + 1 + xx, y + 2 + yy, ch, co);
      }
      if (i === 1) for (const [cx, cy, c] of crystals) if (c > 1) g.set(x + 1 + cx, y + 2 + cy, c === 4 ? "■" : "▪", K("ign", c));
      if (i === 2) for (const [gx, ph, s] of grains) {
        const p = fract(t * (0.15 + s * 0.2) + ph), yy = Math.min(BH - 4, Math.floor(p * 1.6 * (BH - 3)));
        g.set(x + 1 + Math.floor(gx), y + 2 + yy, s > 0.6 ? "•" : s > 0.3 ? "o" : "·", K("sed", 1 + Math.floor(s * 3)));
      }
    }
    // centre caption
    g.text(40, 11, "THE ROCK CYCLE", K("ui", 2));
    DESC[cur].forEach((s, k) => g.text(Math.floor(47 - s.length / 2), 13 + k, s, K("ui", 0)));
    g.text(38, 17, `step ${cur + 1} of 5: ${PROC[cur][0].split(" ")[0]}`.padEnd(20), K("ui", 3));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"seasons-axial-tilt":()=>{
/* seasons-axial-tilt: Earth orbiting the Sun with its axis fixed in space, showing why the hemispheres get summer and winter. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sp", gradient(["#04050c", "#080a16", "#0c0f20", "#10142a"], 4));
add("sun", gradient(["#ff7a1a", "#ffa62a", "#ffd23a", "#fff4b8"], 4));
add("sea", gradient(["#0c2a5a", "#164a8a", "#2a70b8", "#4a9ad8"], 4));
add("land", gradient(["#2a5a26", "#4a8a3a", "#8ab060", "#e8e8e0"], 4));
add("dark", ["#06101e", "#0c1a2a", "#14281a"]);
add("lat", ["#ffd166", "#ff7b72", "#79c0ff"]);
add("axis", ["#ffffff", "#c8d0e0"]);
add("orbit", ["#3a4060", "#7a80a0"]);
add("star", ["#7a80a0"]);
add("ui", ["#ffffff", "#8b949e", "#7ee787", "#79c0ff", "#ffa657"]);

const meta = {
  slug: "seasons-axial-tilt",
  name: "Seasons From Axial Tilt",
  category: "science",
  note: "Earth circles the Sun with its axis always tilted 23.4 degrees the same way, so each hemisphere leans toward the Sun for summer and away for winter, shown in orbit and close up.",
  tags: ["seasons", "earth", "astronomy", "earth-science", "education", "science"],
  cols: 104, rows: 32, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const SX = 31, SY = 15, RX = 26, RY = 10, PER = 24, TILT = 23.4;
const IX = 79, IY = 13, IR = 7;   // inset sphere (rows)

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.08, y * 0.2, 3, 31);
  const r = rng(4);
  const stars = Array.from({ length: 70 }, () => [Math.floor(r() * cols), Math.floor(r() * rows)]);
  const LATS = [[66.6, "Arctic", 2], [23.4, "Cancer", 0], [0, "Equator", 1], [-23.4, "Capricorn", 0], [-66.6, "Antarctic", 2]];
  return (t) => {
    g.clear();
    const a = Math.PI - (t / PER) * TAU;            // June on the left, then Sept at the front
    const ex = SX + RX * Math.cos(a), ey = SY + RY * Math.sin(a);
    const lean = -Math.cos(a);                        // +1 north pole toward the Sun
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.62 ? "▒" : "░", K("sp", Math.min(3, Math.floor(v * 4))));
    }
    for (const [sx, sy] of stars) g.set(sx, sy, "·", K("star"));
    // orbit and sun
    for (let k = 0; k < 140; k++) {
      const b = (k / 140) * TAU;
      if (k % 2 === 0) g.set(Math.round(SX + RX * Math.cos(b)), Math.round(SY + RY * Math.sin(b)), "·", K("orbit", 1));
    }
    for (let y = SY - 4; y <= SY + 4; y++) for (let x = SX - 9; x <= SX + 9; x++) {
      const d = Math.hypot((x - SX) / 2, y - SY);
      if (d < 3.6) g.set(x, y, "█", K("sun", clamp(Math.floor((3.6 - d) * 1.2), 0, 3)));
      else if (d < 4.6) g.set(x, y, "░", K("sun", 0));
    }
    g.text(SX - 1, SY + 5, "SUN", K("ui", 0));
    // small earth in orbit: lit side toward the sun, axis always leaning right
    const tx = SX - ex, ty = (SY - ey) * 2, tl = Math.hypot(tx, ty) || 1;
    for (let y = Math.floor(ey - 2); y <= ey + 2; y++) for (let x = Math.floor(ex - 4); x <= ex + 4; x++) {
      const nx = (x + 0.5 - ex) / 4, ny = (y + 0.5 - ey) / 2;
      if (nx * nx + ny * ny > 1) continue;
      const lit = (nx * tx + ny * 2 * ty / 2) / tl > -0.05;
      g.set(x, y, "█", lit ? K("sea", 3) : K("dark", 1));
    }
    g.set(ex + 2, ey - 3, "╱", K("axis", 0)); g.set(ex + 3, ey - 4, "N", K("axis", 0));
    g.set(ex - 2, ey + 3, "╱", K("axis", 1));
    // month labels
    g.text(1, 13, "JUN", K("ui", 4)); g.text(1, 14, "solstice", K("ui", 1));
    g.text(25, 27, "SEP equinox", K("ui", 1));
    g.text(52, 10, "DEC", K("ui", 3)); g.text(52, 11, "solstice", K("ui", 1));
    g.text(25, 3, "MAR equinox", K("ui", 1));
    // inset: close-up with sunlight from the left
    const beta = (TILT * lean * Math.PI) / 180;     // top of axis leans toward the light
    const sb = Math.sin(beta), cb = Math.cos(beta);
    g.text(62, 1, "CLOSE UP", K("ui", 0));
    g.text(62, 2, "sunlight →", K("sun", 2));
    for (let k = 0; k < 7; k++) g.text(62, 6 + k * 2, "→", K("sun", 1 + (k & 1)));
    for (let y = IY - IR; y <= IY + IR; y++) for (let x = IX - 2 * IR; x <= IX + 2 * IR; x++) {
      const nx = (x + 0.5 - IX) / (2 * IR), ny = (y + 0.5 - IY) / IR, q = nx * nx + ny * ny;
      if (q > 1) continue;
      const nz = Math.sqrt(1 - q);
      const sinLat = -nx * sb - ny * cb;
      const lat = Math.asin(clamp(sinLat, -1, 1)) * 57.3;
      const px = nx * cb - ny * sb;
      const lon = Math.atan2(px, nz) + t * 0.5;
      const light = -nx;
      const landV = fbm(lon * 1.6 + 10, lat * 0.05 + 3, 3, 7);
      const ice = Math.abs(lat) > 70;
      let ch = "█", co;
      if (light > 0.02) co = ice ? K("land", 3) : landV > 0.56 ? K("land", clamp(Math.floor(light * 3), 0, 2)) : K("sea", clamp(Math.floor(light * 4), 0, 3));
      else { ch = "▓"; co = landV > 0.56 && !ice ? K("dark", 2) : K("dark", 0); }
      for (const [L, , c] of LATS) if (Math.abs(lat - L) < 1.6) { ch = "─"; co = K("lat", c); }
      g.set(x, y, ch, co);
    }
    // axis through the poles
    for (let k = -IR - 2; k <= IR + 2; k++) {
      const x = IX - sb * k * 2, y = IY - cb * k;
      if (Math.abs(k) > IR - 0.5) g.set(Math.round(x), Math.round(y), Math.abs(beta) < 0.1 ? "│" : beta > 0 ? "╲" : "╱", K("axis", 0));
    }
    g.text(Math.round(IX - sb * (IR + 3) * 2), Math.round(IY - cb * (IR + 3)), "N", K("axis", 0));
    // latitude labels on the night limb
    for (const [L, name, c] of LATS) {
      const psi = -(L * Math.PI) / 180 - beta;
      const lx = Math.round(IX + 2 * IR * Math.cos(psi)) + 2, ly = Math.round(IY + IR * Math.sin(psi));
      if (ly >= 0 && ly < rows - 4) g.text(Math.min(lx, cols - name.length), ly, name, K("lat", c));
    }
    // explanation
    const sub = TILT * lean;
    const season = lean > 0.38 ? "NORTHERN SUMMER, SOUTHERN WINTER" : lean < -0.38 ? "NORTHERN WINTER, SOUTHERN SUMMER" : "NEAR AN EQUINOX: equal day and night";
    g.text(60, 28, season.padEnd(40), K("ui", lean > 0.38 ? 4 : lean < -0.38 ? 3 : 2));
    const lat = Math.abs(sub) < 0.05 ? "Sun overhead at the equator" : `Sun overhead at ${Math.abs(sub).toFixed(1).padStart(4)}°${sub >= 0 ? "N" : "S"}    `;
    g.text(60, 29, lat, K("ui", 0));
    g.text(60, 30, "the axis always points the same way", K("ui", 1));
    g.text(1, 0, "THE SEASONS", K("ui", 0));
    g.text(1, 1, `axial tilt ${TILT}°`, K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"seed-germination":()=>{
/* seed-germination: a pea seed underground swelling with water, sending a root down and a hooked shoot up into the light. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, fract, smooth }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#2a5a9a", "#4a7ab8", "#78a8d8", "#a8d0ec"], 5));
add("sun", ["#ffd23a", "#fff4b0"]);
add("soil", gradient(["#2a1a0e", "#3a2414", "#4a301a", "#5a3c22", "#6e4a2a"], 6));
add("top", ["#4a6a2a", "#6a8a3a"]);
add("pebble", ["#7a7068", "#9a9088"]);
add("seed", ["#8a9a3a", "#b8c85a", "#e0e890"]);
add("root", ["#e8dcc0", "#fff6e0", "#c8b898"]);
add("shoot", ["#c8e0a0", "#4aa83a", "#2a7a2a", "#7ad05a"]);
add("drop", ["#5ab0ff", "#c8e8ff"]);
add("ui", ["#ffffff", "#c8bca8", "#7ee787", "#5a4a3a"]);

const meta = {
  slug: "seed-germination",
  name: "Seed Germination",
  category: "science",
  note: "A pea seed in the soil soaks up water, pushes its first root down, sends a hooked shoot up through the surface and opens its first leaves, with each stage and day labelled.",
  tags: ["plants", "germination", "biology", "growth", "education", "science"],
  cols: 92, rows: 32, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const SX = 30, SY = 20, GROUND = 11, PER = 26;
const STAGES = [
  "1 seed soaks up water, swells",
  "2 radicle (first root) grows",
  "3 shoot pushes up in a hook",
  "4 shoot breaks the surface",
  "5 leaves open, photosynthesis",
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.15, y * 0.35, 3, 27);
  const r = rng(14);
  const pebbles = Array.from({ length: 22 }, () => [Math.floor(r() * 56), GROUND + 2 + Math.floor(r() * 18)]);
  const drops = Array.from({ length: 16 }, () => [r() * 6.28, 6 + r() * 10, r()]);
  return (t) => {
    g.clear();
    const T = t % PER;
    const G2 = clamp(T / (PER - 2));               // growth 0..1, then a short pause
    const stage = G2 < 0.15 ? 0 : G2 < 0.32 ? 1 : G2 < 0.5 ? 2 : G2 < 0.66 ? 3 : 4;
    // sky and soil
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      if (y < GROUND) g.set(x, y, v > 0.6 ? "▒" : "░", K("sky", Math.min(4, Math.floor(y * 0.4 + v * 1.5))));
      else if (y === GROUND) g.set(x, y, v > 0.5 ? "▀" : "█", K("top", v > 0.5 ? 1 : 0));
      else g.set(x, y, v > 0.55 ? "▓" : "▒", K("soil", clamp(Math.floor(5 - (y - GROUND) * 0.22 + v * 1.4), 0, 5)));
    }
    for (let y = 0; y < 7; y++) for (let x = 76; x < 92; x++) {
      const d = Math.hypot(x - 85, (y - 2) * 2);
      if (d < 4) g.set(x, y, "█", K("sun", d < 2.2 ? 1 : 0));
    }
    for (const [px, py] of pebbles) g.text(px, py, "▄▄", K("pebble", px & 1));
    // water drops moving toward the seed while it soaks up water
    if (G2 < 0.3) for (const [a, d0, ph] of drops) {
      const p = fract(t * 0.35 + ph), d = d0 * (1 - p);
      g.set(SX + Math.cos(a) * d * 2, SY + Math.sin(a) * d * 0.9, "•", K("drop", p > 0.6 ? 1 : 0));
    }
    // root: down, wiggling, with side roots and hairs
    const rootLen = smooth(clamp((G2 - 0.15) / 0.75)) * 11;
    for (let i = 0; i < rootLen; i++) {
      const y = SY + 2 + i, x = SX + Math.round(Math.sin(i * 0.45) * 1.2);
      g.set(x, y, i > rootLen - 1 ? "▼" : "█", K("root", i > rootLen - 1 ? 1 : 0));
      if (i > 2 && i < rootLen - 2 && G2 > 0.35) {
        const side = i & 1 ? 1 : -1, len = Math.min(7, (G2 - 0.35) * 18 - i * 0.4);
        for (let k = 1; k < len; k++) g.set(x + side * k * 2, y + k * 0.5, side > 0 ? "╲" : "╱", K("root", 2));
      }
      if (i > 1 && G2 > 0.25 && (i % 2 === 0)) { g.set(x - 1, y, "·", K("root", 1)); g.set(x + 1, y, "·", K("root", 1)); }
    }
    // shoot: grows up from the seed, hooked until it breaks the surface
    const top = SY - 1 - smooth(clamp((G2 - 0.3) / 0.45)) * 15;   // tip row
    const above = top < GROUND;
    if (G2 > 0.3) {
      for (let y = SY - 1; y >= Math.ceil(top); y--) g.set(SX, y, "┃", K("shoot", y < GROUND ? 1 : 0));
      const ty = Math.ceil(top);
      if (!above) { g.set(SX, ty, "╭", K("shoot", 0)); g.set(SX + 1, ty, "╮", K("shoot", 0)); g.set(SX + 1, ty + 1, "▼", K("shoot", 3)); }
      else {
        // leaves at nodes above ground, growing as the plant does
        const leafG = clamp((G2 - 0.62) / 0.3);
        const nodes = [ty + 1, ty + 4];
        nodes.forEach((ny, k) => {
          if (ny >= GROUND) return;
          const size = Math.round((k === 0 ? leafG : clamp(leafG * 1.4)) * 5);
          if (size < 1) { g.set(SX - 1, ny, "▗", K("shoot", 3)); g.set(SX + 1, ny, "▖", K("shoot", 3)); return; }
          for (let s = 1; s <= size; s++) {
            const lift = s > size - 1 ? -1 : 0;
            g.set(SX - s, ny + lift, s === size ? "▀" : "█", K("shoot", s < 2 ? 2 : 1));
            g.set(SX + s, ny + lift, s === size ? "▀" : "█", K("shoot", s < 2 ? 2 : 1));
            if (s > 1 && s < size) { g.set(SX - s, ny - 1, "▄", K("shoot", 3)); g.set(SX + s, ny - 1, "▄", K("shoot", 3)); }
          }
        });
        g.set(SX, ty - 1, "▲", K("shoot", 3));
        // light arriving at the leaves
        if (stage === 4) for (let k = 0; k < 4; k++) {
          const p = fract(t * 0.6 + k / 4);
          g.set(80 - p * (80 - SX - 6), 4 + p * (ty - 4) + k, "•", K("sun", 1));
        }
      }
    }
    // the seed, swelling with water, its coat splitting once the root is out
    const sw = 1 + 0.3 * smooth(clamp(G2 / 0.15));
    for (let y = SY - 3; y <= SY + 3; y++) for (let x = SX - 7; x <= SX + 7; x++) {
      const nx = (x + 0.5 - SX) / (3.4 * sw * 2 * 0.5 * 2), ny = (y + 0.5 - SY) / (1.7 * sw), q = nx * nx + ny * ny;
      if (q > 1) continue;
      const split = G2 > 0.2 && Math.abs(x - SX) < 1 && y >= SY;
      g.set(x, y, split ? "▒" : q > 0.7 ? "█" : "▓", K("seed", split ? 0 : q > 0.7 ? 0 : q > 0.3 ? 1 : 2));
    }
    // labels
    g.text(1, 0, "SEED GERMINATION", K("ui", 0));
    g.text(1, 1, "pea seed, cotyledons stay in the soil", K("ui", 1));
    g.text(1, GROUND + 1, "soil surface", K("ui", 1));
    g.text(SX + 9, SY, "← seed", K("ui", 0));
    if (rootLen > 3) g.text(SX + 4, SY + 6, "radicle", K("ui", 0));
    if (G2 > 0.35) g.text(SX + 9, SY + 9, "root hairs", K("ui", 1));
    if (G2 > 0.32) g.text(SX + 4, Math.min(SY - 3, Math.max(GROUND + 2, Math.round(top) + 2)), "shoot", K("ui", 0));
    const DX = 58;
    g.fill(DX - 1, 13, 33, 8, " ");
    STAGES.forEach((s, k) => g.text(DX, 14 + k, s, K("ui", k === stage ? 2 : k < stage ? 1 : 3)));
    g.text(DX, 20, `day ${String(Math.floor(G2 * 13) + 1).padStart(2)} of 14`, K("ui", 0));
    g.text(DX, 23, "needs: water, oxygen, warmth", K("ui", 0));
    g.text(DX, 24, "not light, until the shoot", K("ui", 1));
    g.text(DX, 25, "reaches the surface", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"simple-circuit-current":()=>{
/* simple-circuit-current: a battery, switch, resistor and bulb, with electrons drifting round when the switch closes and Ohm's law read out. */
const { Grid, palette, gradient, KEYS, fbm, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bg", gradient(["#06100c", "#0a1812", "#0e2018", "#12281e"], 4));
add("wire", ["#a8642a", "#e09a4a"]);
add("el", ["#4ab0ff", "#c8e8ff"]);
add("cur", ["#ffd166"]);
add("bat", ["#3a3a44", "#ff5a4a", "#5a8aff", "#c8c8d0"]);
add("bulb", ["#3a3a30", "#8a8460", "#fff2a0", "#ffd23a", "#ff9a2a"]);
add("res", ["#c8a07a"]);
add("ui", ["#ffffff", "#8b949e", "#30363d", "#7ee787", "#ff7b72"]);

const meta = {
  slug: "simple-circuit-current",
  name: "Simple Circuit Current",
  category: "science",
  note: "A switch closes and electrons drift from the negative terminal round through a resistor and a bulb, which lights, while meters show 6 volts, 12 ohms and half an amp.",
  tags: ["electricity", "circuit", "ohms-law", "physics", "education", "science"],
  cols: 96, rows: 30, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const L = 8, R = 78, T = 4, B = 24, PER = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.1, y * 0.25, 3, 23);
  // loop path clockwise from the battery's + terminal (top of the left side)
  const path = [];
  for (let y = 11; y > T; y--) path.push([L, y]);
  for (let x = L; x < R; x++) path.push([x, T]);
  for (let y = T; y < B; y++) path.push([R, y]);
  for (let x = R; x > L; x--) path.push([x, B]);
  for (let y = B; y > 17; y--) path.push([L, y]);
  const N = path.length;
  return (t) => {
    g.clear();
    const ph = t % PER, closed = ph < 6;
    const glow = closed ? clamp(ph * 4) : clamp(1 - (ph - 6) * 3);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, (x + y * 3) % 7 === 0 ? "+" : v > 0.6 ? "▒" : "░", K("bg", Math.min(3, Math.floor(v * 4))));
    }
    // wires
    for (const [x, y] of path) g.set(x, y, x === L || x === R ? "┃" : "━", K("wire", 1));
    g.set(L, T, "┏", K("wire", 1)); g.set(R, T, "┓", K("wire", 1)); g.set(L, B, "┗", K("wire", 1)); g.set(R, B, "┛", K("wire", 1));
    // battery on the left side: long plate positive, short plate negative, two cells
    for (let y = 12; y <= 16; y++) g.set(L, y, " ");
    g.text(L - 3, 12, "━━━━━━━", K("bat", 1));
    g.text(L - 1, 13, "━━━", K("bat", 2));
    g.text(L - 3, 15, "━━━━━━━", K("bat", 1));
    g.text(L - 1, 16, "━━━", K("bat", 2));
    g.text(L + 5, 12, "+", K("bat", 1)); g.text(L + 5, 16, "-", K("bat", 2));
    g.text(L - 7, 14, "6 V", K("ui", 0));
    // switch on the top wire
    const SW = 26;
    for (let x = SW; x <= SW + 6; x++) g.set(x, T, " ");
    g.set(SW, T, "●", K("ui", 0)); g.set(SW + 6, T, "●", K("ui", 0));
    if (closed) g.text(SW + 1, T, "━━━━━", K("wire", 1));
    else { g.set(SW + 1, T - 1, "▁", K("ui", 0)); g.set(SW + 2, T - 1, "╱", K("ui", 0)); g.set(SW + 3, T - 2, "╱", K("ui", 0)); g.set(SW + 4, T - 3, "╱", K("ui", 0)); }
    g.text(SW - 1, T + 1, closed ? "SWITCH ON" : "SWITCH OFF", K("ui", closed ? 3 : 4));
    // resistor on the bottom wire
    g.text(36, B, "┤╱╲╱╲╱╲╱╲╱╲├", K("res"));
    g.text(37, B + 1, "resistor", K("ui", 1));
    // bulb on the right side
    const by = 14;
    for (let y = by - 2; y <= by + 2; y++) g.set(R, y, " ");
    g.text(R - 3, by - 3, " ▄▄▄▄ ", K("bulb", glow > 0.3 ? 2 : 1));
    g.text(R - 3, by - 2, "█    █", K("bulb", glow > 0.3 ? 2 : 1));
    g.text(R - 3, by - 1, "█ ╱╲ █", K("bulb", glow > 0.3 ? 2 : 1));
    g.text(R - 3, by, "█╱  ╲█", K("bulb", glow > 0.3 ? 2 : 1));
    g.text(R - 3, by + 1, " ▀██▀ ", K("bulb", glow > 0.3 ? 2 : 1));
    g.text(R - 2, by + 2, "▐██▌", K("bat", 3));
    g.text(R - 2, by - 1, " ╱╲", K("bulb", glow > 0.5 ? 4 : 1));
    g.text(R - 2, by, "╱  ╲", K("bulb", glow > 0.5 ? 4 : 1));
    if (glow > 0.3) {
      const rays = [[-6, -2, "─"], [6, -2, "─"], [-5, -5, "╲"], [5, -5, "╱"], [0, -6, "│"], [-5, 1, "╱"], [5, 1, "╲"]];
      for (const [dx, dy, ch] of rays) g.set(R + dx + (dx > 0 ? 1 : 0), by + dy + 1, ch, K("bulb", 3));
    }
    g.text(R + 6, by + 4, "bulb", K("ui", 1));
    // electrons drift from - round to + (anticlockwise), current arrows clockwise
    const drift = closed ? ph * 6 : 6 * 6;
    for (let k = 0; k < N; k += 4) {
      const i = Math.floor(((N - 1 - k - drift) % N + N) % N);
      const [x, y] = path[i];
      if (g.get(x, y) === "━" || g.get(x, y) === "┃") g.set(x, y, "●", K("el", (k >> 2) % 3 ? 0 : 1));
    }
    if (closed) for (let k = 0; k < 6; k++) {
      const i = Math.floor(fract(k / 6 + ph * 0.05) * N), [x, y] = path[i];
      const [nx, ny] = path[(i + 1) % N];
      const ch = nx > x ? "→" : nx < x ? "←" : ny > y ? "↓" : "↑";
      const ox = x === L ? -2 : x === R ? 2 : 0, oy = y === T ? -1 : y === B ? 1 : 0;
      if (!(y === B && x > 34 && x < 49)) g.set(x + ox, y + oy, ch, K("cur"));
    }
    // meter panel inside the loop
    const MX = 22, MY = 9, MW = 30, MH = 9;
    g.fill(MX + 1, MY + 1, MW - 2, MH - 2, " ");
    g.box(MX, MY, MW, MH, "round", K("ui", 1));
    const I = closed ? 0.5 : 0;
    g.text(MX + 2, MY + 1, "voltage     6.0 V", K("ui", 0));
    g.text(MX + 2, MY + 2, "resistance   12 ohm", K("ui", 0));
    g.text(MX + 2, MY + 3, `current     ${I.toFixed(2)} A`, K("ui", closed ? 3 : 4));
    g.text(MX + 2, MY + 5, "I = V / R = 6 / 12", K("ui", 1));
    g.text(MX + 2, MY + 6, closed ? "circuit complete" : "circuit broken: no flow", K("ui", closed ? 3 : 4));
    // legend
    g.text(1, 27, "● electrons drift from - to +", K("el", 1));
    g.text(33, 27, "→ conventional current flows from + to -", K("cur"));
    g.text(1, 28, "total resistance includes the bulb; electron drift is really under a millimetre per second", K("ui", 1));
    g.text(1, 0, "A SIMPLE SERIES CIRCUIT", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"states-of-matter":()=>{
/* states-of-matter: particles in a solid, a liquid and a gas side by side, vibrating, sliding and flying. */
const { Grid, palette, gradient, KEYS, rng, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("cold", gradient(["#0a1630", "#0e1e40", "#132850"], 3));
add("warm", gradient(["#0a2228", "#0e2e36", "#123a44"], 3));
add("hot", gradient(["#2a1010", "#361414", "#441a18"], 3));
add("pS", ["#5ab0ff", "#c8e6ff"]);
add("pL", ["#3ad8c8", "#b8fff4"]);
add("pG", ["#ff8a5a", "#ffd8c0"]);
add("bond", ["#2a4a7a"]);
add("ui", ["#ffffff", "#8b949e", "#c9d1d9", "#ffd166", "#79c0ff"]);

const meta = {
  slug: "states-of-matter",
  name: "States Of Matter Particles",
  category: "science",
  note: "Three boxes of particles: a solid vibrating in a fixed lattice, a liquid sliding in a close jumble and a gas flying fast and far apart, with melting, boiling and their reverses marked.",
  tags: ["particles", "solid-liquid-gas", "chemistry", "physics", "education", "science"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const BW = 30, BH = 19, BY = 2, BXS = [1, 35, 69];
const tri = (v, n) => { const m = fract(v / (2 * n)) * 2 * n; return m < n ? m : 2 * n - m; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(6);
  const solid = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) solid.push([3 + i * 3, 3 + j * 2, r() * 6.28]);
  const liquid = Array.from({ length: 52 }, (_, i) => [(i % 13) * 2 + 1 + r(), 9 + Math.floor(i / 13) * 2 + r(), r() * 6.28, 0.3 + r() * 0.5]);
  const gas = Array.from({ length: 14 }, () => [r() * 27, r() * 16, (r() - 0.5) * 22, (r() - 0.5) * 10]);
  const panel = (k, title, sub, bg) => {
    const x0 = BXS[k];
    for (let y = BY + 1; y < BY + BH - 1; y++) for (let x = x0 + 1; x < x0 + BW - 1; x++) g.set(x, y, (x + y) % 2 ? "░" : "▒", K(bg, Math.min(2, Math.floor((y - BY) / 6))));
    g.box(x0, BY, BW, BH, "light", K("ui", 1));
    g.text(x0 + Math.floor((BW - title.length) / 2), 0, title, K("ui", 0));
    g.text(x0 + Math.floor((BW - sub.length) / 2), BY + BH, sub, K("ui", 1));
  };
  return (t) => {
    g.clear();
    panel(0, "SOLID", "fixed places, vibrate", "cold");
    panel(1, "LIQUID", "close together, slide past", "warm");
    panel(2, "GAS", "far apart, move fast", "hot");
    // solid: lattice with bonds, each particle trembling in place
    const sx = BXS[0], sy = BY;
    for (const [px, py] of solid) {
      if (px + 3 < 28) g.set(sx + px + 1.5, sy + py, "─", K("bond"));
      if (py + 2 < 17) g.set(sx + px, sy + py + 1, "│", K("bond"));
    }
    for (const [px, py, ph] of solid) {
      const dx = Math.round(0.6 * Math.sin(t * 11 + ph)), dy = Math.round(0.4 * Math.sin(t * 13 + ph * 1.7));
      g.set(sx + px + dx, sy + py + dy, "●", K("pS", (px + py) % 4 ? 0 : 1));
    }
    // liquid: particles drift and swap places but stay in the lower part, touching
    const lx = BXS[1], ly = BY;
    for (const [px, py, ph, sp] of liquid) {
      const x = 1 + tri(px + t * sp * 3 + Math.sin(t * 0.9 + ph) * 2, 26.5);
      const y = py + Math.sin(t * 1.3 + ph) * 0.8 + 0.5 * Math.sin(x * 0.4 + t);
      g.set(lx + x, ly + clamp(y, 7, 17), "●", K("pL", (ph * 10) % 3 > 2 ? 1 : 0));
    }
    // surface ripple line
    for (let x = 1; x < BW - 1; x++) g.set(lx + x, ly + 7 + (Math.sin(x * 0.5 + t * 2) > 0.6 ? -1 : 0), "~", K("pL", 0));
    // gas: fast straight lines bouncing off the walls
    const gx = BXS[2], gy = BY;
    for (const [px, py, vx, vy] of gas) {
      const x = 1 + tri(px + vx * t, 27), y = 1 + tri(py + vy * t, 16);
      g.set(gx + x, gy + y, "●", K("pG", 1));
      const tx = 1 + tri(px + vx * (t - 0.06), 27), ty = 1 + tri(py + vy * (t - 0.06), 16);
      if (Math.round(tx) !== Math.round(x) || Math.round(ty) !== Math.round(y)) g.set(gx + tx, gy + ty, "·", K("pG", 0));
    }
    // processes between panels
    const flow = fract(t * 0.6);
    g.set(32 + Math.floor(flow * 2), 9, "→", K("ui", 3)); g.set(33 - Math.floor(flow * 2), 13, "←", K("ui", 4));
    g.set(66 + Math.floor(flow * 2), 9, "→", K("ui", 3)); g.set(67 - Math.floor(flow * 2), 13, "←", K("ui", 4));
    g.text(22, 23, "melting →", K("ui", 3)); g.text(32, 23, "/", K("ui", 1)); g.text(34, 23, "← freezing", K("ui", 4));
    g.text(55, 23, "boiling →", K("ui", 3)); g.text(65, 23, "/", K("ui", 1)); g.text(67, 23, "← condensing", K("ui", 4));
    g.text(1, 25, "Heating gives particles more energy: they move faster and further apart.", K("ui", 2));
    g.text(1, 26, "solid: fixed shape and volume", K("pS", 1));
    g.text(35, 26, "liquid: fixed volume, flows", K("pL", 1));
    g.text(69, 26, "gas: fills its container", K("pG", 1));
    const temp = ["-10 °C", " 25 °C", "110 °C"];
    BXS.forEach((x, k) => g.text(x + 1, BY + BH - 2 + 0, " " + temp[k] + " ", K("ui", 0)));
    g.text(1, 28, "water shown at 1 atm: ice below 0 °C, liquid to 100 °C, steam above", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"subduction-volcano":()=>{
/* subduction-volcano: an oceanic plate sliding under a continent, melting at depth and feeding an erupting volcano. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#1a1030", "#3a1a40", "#6a2a44", "#a04a40", "#d8783e"], 6));
add("sea", gradient(["#0a2a50", "#0f3c6c", "#16528a"], 3));
add("ocean", ["#3a4a5e", "#56687e"]);              // oceanic crust stripes
add("cont", gradient(["#5a4630", "#7a603e", "#9a7a50", "#b49466"], 4));
add("mant", gradient(["#3a0a06", "#5a1408", "#7a220c", "#9a3410", "#b84a16"], 6));
add("mag", ["#ff5a1a", "#ffa02a", "#ffe07a"]);
add("ash", ["#4a4450", "#6e6874", "#9a949e"]);
add("rock", ["#2a2228", "#3e3238"]);
add("ui", ["#ffffff", "#ffd8a8", "#0a0a10"]);

const meta = {
  slug: "subduction-volcano",
  name: "Subduction Zone Volcano",
  category: "science",
  note: "A cross-section where an oceanic plate dives under a continent at a trench, melts in the hot mantle and feeds magma up into an erupting volcano, every layer labelled.",
  tags: ["plate-tectonics", "volcano", "geology", "earth-science", "education", "science"],
  cols: 100, rows: 34, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const SEA = 9, TR = 44, VX = 72;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.13, y * 0.28, 3, 11);
  const slabTop = (x) => (x <= TR ? 14 + (x > TR - 4 ? (x - TR + 4) * 0.4 : 0) : 15.6 + (x - TR) * 0.42 + (x - TR) ** 2 * 0.0045);
  const land = (x) => {
    if (x < TR + 2) return 99;
    const coast = x < 52 ? Math.round(13 - (x - TR - 2) * 0.55) : 10;
    const h = Math.max(0, 8 - Math.abs(x - VX) * 0.72);
    return Math.min(coast, Math.round(10 - h + (Math.abs(x - VX) < 1.5 ? 1 : 0)));
  };
  const LAND = Array.from({ length: cols }, (_, x) => land(x));
  const r = rng(3);
  const blobs = Array.from({ length: 10 }, () => [r(), r() * 6 - 3, 0.5 + r() * 0.5]);
  return (t) => {
    g.clear();
    const e = fract(t / 10);
    const erupt = e > 0.15 && e < 0.75 ? Math.min(1, (e - 0.15) * 6, (0.75 - e) * 8) : 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      const st = slabTop(x), crustBot = x > TR + 2 ? 20 + Math.round(v * 2) : -1;
      if (y < SEA && y < LAND[x]) { g.set(x, y, v > 0.55 ? "▒" : "░", K("sky", Math.min(5, Math.floor(y * 0.55 + v * 2)))); continue; }
      if (x <= TR + 3 && y < st && y < LAND[x]) { g.set(x, y, y === SEA ? "▀" : v > 0.5 ? "▓" : "▒", K("sea", y === SEA ? 2 : Math.min(2, Math.floor(v * 3)))); continue; }
      if (y >= st && y < st + 4) {
        // oceanic plate, magnetic stripes carried along with the plate
        const s = x + (y - st) * 0.3 + (x > TR ? (st - 14) * 1.1 : 0);
        const band = Math.floor((s - t * 2.2) / 4) & 1;
        g.set(x, y, y === Math.floor(st) ? "▄" : "█", K("ocean", band));
        continue;
      }
      if (y >= LAND[x] && y < crustBot && y < st) { g.set(x, y, v > 0.5 ? "▓" : "▒", K("cont", Math.min(3, Math.floor(v * 3 + (y - LAND[x] < 2 ? 1 : 0))))); continue; }
      // mantle with slow convection texture
      const m = fbm(x * 0.09 + t * 0.05, y * 0.2 - t * 0.03, 3, 5);
      g.set(x, y, m > 0.55 ? "▓" : "▒", K("mant", clamp(Math.floor(m * 4 + (y - 12) / 9), 0, 5)));
    }
    // plate motion arrows on the ocean floor
    for (let k = 0; k < 4; k++) g.set(Math.round(4 + fract(t * 0.1 + k / 4) * 34), 15, "→", K("ui", 0));
    // magma rising from the slab to a chamber and up the vent
    for (const [ph, dx, sp] of blobs) {
      const p = fract(t * 0.09 * sp + ph);
      const x = Math.round(68 + dx + (VX - 68 - dx) * p), y = Math.round(29 - p * 13);
      g.set(x, y, p > 0.5 ? "●" : "•", K("mag", p > 0.7 ? 2 : 1));
    }
    for (let y = 15; y < 19; y++) for (let x = VX - 6; x <= VX + 6; x++) {
      if (((x - VX) / 6.5) ** 2 + ((y - 16.8) / 2) ** 2 > 1) continue;
      g.set(x, y, tex[x + y * cols] > 0.5 ? "█" : "▓", K("mag", tex[x + y * cols] > 0.6 ? 2 : 1));
    }
    for (let y = 3; y < 15; y++) g.set(VX, y, erupt > 0 || y > 9 ? "█" : "▓", K("mag", erupt > 0 ? 2 : 0));
    // eruption: ash column and lava down the flanks
    if (erupt > 0) {
      for (let k = 0; k < 70; k++) {
        const p = fract(k * 0.618 + t * 0.35);
        const y = Math.round(2 - p * 4 * erupt);
        if (y < 0) continue;
        const x = Math.round(VX + (k % 2 ? 1 : -1) * p * (k % 7) * 1.2 + Math.sin(t + k) * 0.6);
        g.set(x, y, p > 0.5 ? "▒" : "▓", K("ash", k % 3));
      }
      const reach = Math.min(12, (e - 0.15) * 40);
      for (let s = -1; s <= 1; s += 2) for (let d = 1; d <= reach; d++) {
        const x = VX + s * d;
        g.set(x, LAND[x], "█", K("mag", d > reach - 2 ? 2 : 0));
      }
    } else if (e > 0.75) {
      for (let s = -1; s <= 1; s += 2) for (let d = 1; d <= 12; d++) g.set(VX + s * d, LAND[VX + s * d], "▓", K("rock", 1));
    }
    // labels
    g.text(1, 0, "SUBDUCTION ZONE", K("ui", 0));
    g.text(1, 11, "OCEAN", K("ui", 0));
    g.text(1, 17, "OCEANIC PLATE", K("ui", 0));
    g.text(1, 18, "dense, moving →", K("ui", 1));
    g.text(36, 8, "TRENCH ↓", K("ui", 0));
    g.text(80, 11, "CONTINENTAL", K("ui", 0)); g.text(80, 12, "PLATE", K("ui", 0));
    g.text(80, 2, "VOLCANO", K("ui", 0));
    g.text(80, 3, erupt > 0 ? "erupting" : "dormant ", K("ui", 1));
    g.text(80, 17, "← MAGMA", K("ui", 0)); g.text(80, 18, "CHAMBER", K("ui", 0));
    g.text(76, 26, "slab melts", K("ui", 1)); g.text(76, 27, "magma rises", K("ui", 1));
    g.text(4, 28, "MANTLE", K("ui", 0));
    g.text(4, 29, "hot rock that flows slowly", K("ui", 1));
    g.text(40, 21, "the plate sinks ↘", K("ui", 1));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"transverse-longitudinal":()=>{
/* transverse-longitudinal: a wave on a string beside a sound wave in air, showing how the particles move in each. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("bgA", gradient(["#06101e", "#0a182c", "#0e203a"], 3));
add("str", gradient(["#1a4a8a", "#2a70c0", "#4a9ae8", "#9ad0ff"], 4));
add("air", gradient(["#0c1018", "#1a2a2a", "#2a4a3e", "#3a7a54", "#5aa86a", "#9ae08a", "#d8ffc0"], 8));
add("hot", ["#ff5a5a", "#ffd0d0"]);
add("spk", ["#4a4a52", "#8a8a94", "#c8c8d0"]);
add("ui", ["#ffffff", "#8b949e", "#ffd166", "#79c0ff", "#7ee787", "#30363d"]);

const meta = {
  slug: "transverse-longitudinal",
  name: "Transverse And Longitudinal",
  category: "science",
  note: "A wave on a string, where each bead moves up and down, above a sound wave in air, where each particle moves back and forth, with wavelength, compressions and rarefactions marked.",
  tags: ["waves", "sound", "physics", "education", "science", "classroom"],
  cols: 100, rows: 32, fps: 24,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const LAM = 24, F = 0.5;            // wavelength in cells, frequency in Hz

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const k = TAU / LAM, w = TAU * F;
  const X0 = 10;
  return (t) => {
    g.clear();
    // backgrounds
    for (let y = 0; y < 15; y++) for (let x = 0; x < cols; x++) g.set(x, y, (x + y) % 3 ? "░" : "▒", K("bgA", y < 2 || y > 12 ? 0 : 1 + ((x >> 3) & 1) * 0));
    // ---- transverse: string with beads ----
    const A = 4, CY = 7;
    g.text(1, 0, "TRANSVERSE WAVE", K("ui", 0));
    g.text(18, 0, "on a string: particles move up and down, wave travels →", K("ui", 1));
    for (let x = X0; x < cols - 1; x++) {
      const y = CY - A * Math.sin(k * (x - X0) - w * t);
      const yi = Math.round(y), d = y - yi;
      g.set(x, yi, d < -0.25 ? "▀" : d > 0.25 ? "▄" : "█", K("str", 2));
    }
    for (let x = X0; x < cols - 1; x += 3) {
      const y = Math.round(CY - A * Math.sin(k * (x - X0) - w * t));
      g.set(x, y, "●", x === X0 + 36 ? K("hot", 0) : K("str", 3));
    }
    // the hand driving it and the axis line
    const hy = Math.round(CY - A * Math.sin(-w * t));
    for (let x = 0; x < X0; x++) g.set(x, CY, "·", K("ui", 5));
    for (let x = X0; x < cols; x += 2) if (g.get(x, CY) === "░" || g.get(x, CY) === "▒") g.set(x, CY, "·", K("ui", 5));
    g.text(X0 - 4, hy, "▐██▌", K("spk", 2));
    // tracked bead arrow
    const bx = X0 + 36;
    g.set(bx + 2, CY - A, "↑", K("hot", 1)); g.set(bx + 2, CY + A, "↓", K("hot", 1));
    for (let y = CY - A + 1; y < CY + A; y++) if (g.get(bx + 2, y) !== "█") g.set(bx + 2, y, "│", K("hot", 0));
    // wavelength bracket tied to a crest
    const ph = ((w * t) / k) % LAM;
    let cx = X0 + LAM / 4 + ph; while (cx > X0 + 44) cx -= LAM; while (cx < X0 + 2) cx += LAM;
    const c0 = Math.round(cx), c1 = Math.round(cx + LAM);
    g.hline(c0, c1, CY - A - 2, "─", K("ui", 2)); g.set(c0, CY - A - 2, "├", K("ui", 2)); g.set(c1, CY - A - 2, "┤", K("ui", 2));
    g.text(Math.round((c0 + c1) / 2) - 6, CY - A - 2, " wavelength ", K("ui", 2));
    g.text(cols - 16, CY - A - 1, "crest", K("ui", 3)); g.text(cols - 16, CY + A + 1, "trough", K("ui", 3));
    g.text(1, CY + A + 2, "amplitude", K("ui", 1)); g.set(5, CY + A + 1, "↓", K("ui", 1));
    // ---- longitudinal: air pressure from a speaker ----
    const LY0 = 17, LY1 = 27;
    g.text(1, 15, "LONGITUDINAL WAVE", K("ui", 0));
    g.text(20, 15, "sound in air: particles move to and fro, wave travels →", K("ui", 1));
    const amp = 2.4;
    const disp = (x0) => amp * Math.sin(k * (x0 - X0) - w * t);
    for (let y = LY0; y < LY1; y++) for (let x = X0; x < cols; x++) {
      const dens = -Math.cos(k * (x - X0) - w * t);       // +1 compression
      const v = clamp((dens + 1) / 2);
      g.set(x, y, v > 0.75 ? "▓" : v > 0.4 ? "▒" : "░", K("air", Math.min(7, Math.floor(v * 7.99))));
    }
    // particles: evenly spaced rest positions displaced along the wave
    for (let r = 0; r < 5; r++) for (let x0 = X0 + (r % 2) * 1.5; x0 < cols; x0 += 3) {
      const x = Math.round(x0 + disp(x0)), y = LY0 + 1 + r * 2;
      if (x >= X0 && x < cols) g.set(x, y, "●", K("air", 7));
    }
    // tracked particle
    const tx0 = X0 + 37.5, tx = Math.round(tx0 + disp(tx0));
    g.set(tx, LY0 + 5, "●", K("hot", 0));
    g.text(Math.round(tx0 - amp) - 1, LY1, "←", K("hot", 1)); g.text(Math.round(tx0 + amp) + 1, LY1, "→", K("hot", 1));
    // speaker cone
    const sp = Math.round(disp(X0));
    for (let y = LY0; y < LY1; y++) {
      const cone = Math.abs(y - (LY0 + LY1 - 1) / 2) < 2.5;
      g.text(0, y, cone ? "▐█" : " ▐", K("spk", 1));
      g.set(X0 - 3 + sp, y, "█", K("spk", 2));
    }
    // labels for compressions and rarefactions, tied to the pattern
    for (let m = -2; m < 6; m++) {
      const xc = X0 + (w * t) / k + m * LAM + LAM / 2;      // dens = +1 where k(x-X0)-wt = PI
      const xr = xc + LAM / 2;
      if (xc > X0 + 4 && xc < cols - 12) g.text(Math.round(xc) - 5, LY1 + 1, "COMPRESSION", K("ui", 4));
      if (xr > X0 + 4 && xr < cols - 11) g.text(Math.round(xr) - 5, LY1 + 2, "RAREFACTION", K("ui", 3));
    }
    g.text(1, rows - 1, "Both carry energy to the right. Neither carries the particles along.", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"water-cycle-diagram":()=>{
/* water-cycle-diagram: evaporation, condensation, precipitation, runoff and groundwater, all moving and labelled. */
const { Grid, palette, gradient, KEYS, fbm, rng, clamp, fract }=lib_kit;

const all = [], G = {};
const add = (n, c) => { G[n] = all.length; all.push(...c); };
add("sky", gradient(["#0b2a5a", "#1a4f8f", "#3a7cc0", "#78b0de", "#b4d8f0"], 8));
add("sea", gradient(["#0a3a6a", "#0f5590", "#1c74b4", "#3a98d4", "#8ccff0"], 6));
add("land", gradient(["#2e6a2a", "#4a8a34", "#6aa840", "#8a8a5a"], 4));
add("rock", ["#6a6a72", "#8e8e96", "#eef4ff"]);
add("soil", gradient(["#3a2614", "#5a3a1e", "#7a5430", "#94703e"], 4));
add("gw", ["#2a6aa8", "#5ab0f0"]);
add("sun", ["#ffb52e", "#ffe680", "#fff6c8"]);
add("cloud", ["#9aa8ba", "#d6dee8", "#ffffff"]);
add("vap", ["#d0ecff", "#ffffff"]);
add("rain", ["#7cc8ff", "#cfeaff"]);
add("tree", ["#1e5a26", "#3a8a3a"]);
add("ui", ["#ffffff", "#ffe066", "#0a1428"]);

const meta = {
  slug: "water-cycle-diagram",
  name: "Water Cycle Diagram",
  category: "science",
  note: "Water evaporates from the sea, condenses into a cloud, rains on the mountains and runs back to the sea above and below ground, with every stage labelled.",
  tags: ["water-cycle", "weather", "earth-science", "education", "science", "classroom"],
  cols: 100, rows: 34, fps: 20,
  palette: palette(all),
};

const K = (n, i = 0) => KEYS[G[n] + i];
const SEA = 22;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const surf = new Float32Array(cols);
  for (let x = 0; x < cols; x++) {
    const u = (x - 82) / 17;
    surf[x] = x < 41 ? 99 : Math.round(SEA - 16 * Math.exp(-u * u) - 2.2 * fbm(x * 0.15, 0, 2, 3) + (x < 45 ? 1 : 0));
  }
  const tex = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) tex[x + y * cols] = fbm(x * 0.12, y * 0.25, 3, 7);
  const r = rng(5);
  const vap = Array.from({ length: 26 }, (_, i) => [5 + i * 1.3, r(), r() * 6]);
  const drops = Array.from({ length: 34 }, () => [r(), r(), 0.8 + r() * 0.5]);
  const trees = [48, 51, 53, 56, 59, 62];
  const label = (x, y, s, co = K("ui", 0)) => g.text(x, y, s, co);
  return (t) => {
    g.clear();
    // sky
    for (let y = 0; y < SEA; y++) for (let x = 0; x < cols; x++) {
      const v = tex[x + y * cols];
      g.set(x, y, v > 0.55 ? "▒" : "░", K("sky", Math.min(7, Math.floor((y / SEA) * 6 + v * 2))));
    }
    // sun
    for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - 7, (y - 3) * 2);
      if (d < 4.2) g.set(x, y, "█", K("sun", d < 2.4 ? 2 : 1));
      else if (d < 6.5 && (Math.round(Math.atan2(y - 3, x - 7) * 2.5 + t * 0.5) & 1)) g.set(x, y, "·", K("sun", 0));
    }
    // sea
    for (let y = SEA; y < rows; y++) for (let x = 0; x < 46; x++) {
      if (x >= 41 && y >= surf[x]) continue;
      const w = Math.sin(x * 0.5 - t * 2 + y * 0.8) + Math.sin(x * 0.23 + t * 1.3);
      const d = (y - SEA) / (rows - SEA);
      g.set(x, y, y === SEA ? (w > 0.6 ? "▀" : "▄") : w > 0.8 ? "▒" : "▓", K("sea", clamp(Math.floor(5 - d * 5 + (y === SEA ? 1 : 0)), 0, 5)));
    }
    // land, rock, snow, soil
    for (let x = 41; x < cols; x++) {
      const s = surf[x];
      for (let y = Math.max(0, s); y < rows; y++) {
        const v = tex[x + y * cols], dep = y - s;
        if (dep === 0) g.set(x, y, s < 9 ? "█" : s < 14 ? "▓" : "█", s < 9 ? K("rock", 2) : s < 14 ? K("rock", 1) : K("land", Math.min(3, Math.floor(v * 4))));
        else if (dep < 3 && s >= 14) g.set(x, y, v > 0.5 ? "▓" : "▒", K("land", dep === 1 ? 1 : 0));
        else if (y >= 27 && y <= 29) g.set(x, y, v > 0.5 ? "▒" : "░", K("gw", 0));
        else g.set(x, y, v > 0.55 ? "▓" : "▒", y < 20 ? K("rock", v > 0.5 ? 1 : 0) : K("soil", Math.min(3, Math.floor(v * 4))));
      }
    }
    // trees and transpiration
    for (const tx of trees) {
      const s = surf[tx];
      g.set(tx, s - 1, "▲", K("tree", 1)); g.set(tx, s, "█", K("tree", 0));
      const p = fract(t * 0.35 + tx * 0.37);
      g.set(tx, s - 2 - Math.floor(p * 4), p < 0.5 ? "°" : "·", K("vap", 0));
    }
    // evaporation
    for (const [x0, ph, w] of vap) {
      const p = fract(t * 0.18 + ph);
      const x = x0 + p * 22 + Math.sin(p * 9 + w) * 1.2, y = SEA - 1 - p * 15;
      if (y < 7) continue;
      g.set(x, y, p < 0.35 ? "~" : p < 0.7 ? "°" : "·", K("vap", p < 0.5 ? 1 : 0));
    }
    // cloud
    const ccx = 63 + 2.5 * Math.sin(t * 0.25);
    for (let y = 1; y < 10; y++) for (let x = 44; x < 84; x++) {
      const dx = x - ccx, dy = (y - 5) * 2.4;
      const b = 1 - Math.hypot(dx / 15, dy / 8) + 0.35 * (fbm(x * 0.2 - t * 0.3, y * 0.4, 2, 4) - 0.5);
      if (b > 0) g.set(x, y, b > 0.3 ? "█" : b > 0.15 ? "▓" : "▒", K("cloud", y > 6 ? 0 : b > 0.3 ? 2 : 1));
    }
    // rain
    for (const [rx, ph, sp] of drops) {
      const x = Math.round(ccx - 10 + rx * 20), top = 9, bot = surf[x] - 1;
      const y = top + fract(t * sp + ph) * (bot - top);
      g.set(x, y, "│", K("rain", 1));
      g.set(x, y - 1, "╎", K("rain", 0));
    }
    // runoff river and infiltration
    for (let x = 44; x < 76; x++) g.set(x, surf[x] - 0, "▄", K("sea", 3));
    for (let k = 0; k < 8; k++) {
      const x = Math.round(76 - fract(t * 0.12 + k / 8) * 32);
      g.set(x, surf[x], "◄", K("vap", 1));
    }
    for (let k = 0; k < 5; k++) {
      const x = 58 + k * 4, y = 22 + Math.floor(fract(t * 0.4 + k * 0.3) * 5);
      g.set(x, Math.max(surf[x] + 1, y), "↓", K("gw", 1));
    }
    for (let k = 0; k < 10; k++) g.set(Math.round(96 - fract(t * 0.08 + k / 10) * 52), 28, "←", K("gw", 1));
    // labels
    label(80, 0, "THE WATER CYCLE", K("ui", 1));
    label(17, 12, "EVAPORATION ↑");
    label(46, 0, "CONDENSATION");
    label(85, 3, "PRECIPITATION");
    label(30, 16, "TRANSPIRATION →");
    label(58, 21, "RUNOFF ←");
    label(67, 24, "INFILTRATION", K("ui", 0));
    label(14, 27, "COLLECTION", K("ui", 0));
    label(56, 31, "GROUNDWATER FLOW", K("ui", 0));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
