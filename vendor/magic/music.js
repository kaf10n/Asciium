// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"boombox-speaker-pump":()=>{
/* boombox-speaker-pump: a chrome boombox against a brick wall, speaker cones pumping to the beat as sound rings spread out. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BRICK = add(gradient(["#2a0e0a", "#4a1a12", "#6a2618", "#8a3420"], 4));
const MORT = add(["#1a1614", "#2a2420"]);
const CHR = add(gradient(["#3a3e48", "#6a707e", "#a8b0bc", "#dde3ea"], 5));
const DARK = add(gradient(["#08080a", "#141418", "#22222a", "#34343e"], 4));
const CONE = add(gradient(["#14141a", "#24242e", "#3a3a48", "#5a5a6c", "#8a8aa0"], 6));
const LED = add(gradient(["#3aff8a", "#c8f03a", "#ffb03a", "#ff3a5a"], 8));
const WAVE = add(["#ff5ad8", "#c85aff", "#5a8aff", "#3ad8ff"]);
const UI = add(["#e6edf3", "#ff3a3a", "#ffd84a", "#f4f4f0", "#6a6a6a", "#5aff7a"]);

const meta = {
  slug: "boombox-speaker-pump",
  name: "Boombox Speaker Pump",
  category: "music",
  note: "A chrome boombox sits against a brick wall, its two speaker cones pumping on every kick while sound rings spread out and the tape reels turn.",
  tags: ["boombox", "speakers", "retro", "hip hop", "bass", "hero"],
  cols: 104, rows: 34, fps: 30,
  palette: palette(P),
};

const SP = [[25, 20], [79, 20]], RX = 12.5, RY = 6.6;
const BPM = 92;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const wall = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const row = Math.floor(y / 2), off = row % 2 ? 4 : 0;
    const mort = y % 2 === 1 || (x + off) % 8 === 0;
    const v = clamp(0.4 + (fbm(x * 0.15, y * 0.3, 3, 2) - 0.5) * 0.8 + (noise2(Math.floor((x + off) / 8), row, 9) - 0.5) * 0.4);
    if (y >= 31) wall.push(["▓", KEYS[DARK + 2 + (x % 3 === 0 ? 1 : 0)]]);
    else wall.push(mort ? ["▄", KEYS[MORT + (y % 2)]] : [v > 0.6 ? "▓" : "█", KEYS[BRICK + Math.min(3, Math.floor(v * 4))]]);
  }
  return (t) => {
    for (let i = 0; i < wall.length; i++) { g.ch[i] = wall[i][0]; g.co[i] = wall[i][1]; }
    const beat = (t * BPM) / 60, ph = beat % 1;
    const kick = Math.exp(-ph * 6);
    // sound rings
    for (let k = 0; k < 5; k++) {
      const age = ((beat + k / 5) % 1);
      const rr = 14 + ((beat + k / 5) % 1) * 30;
      SP.forEach(([cx, cy], side) => {
        for (let a = -1.1; a <= 1.1; a += 0.03) {
          const x = side ? cx + Math.cos(a) * rr : cx - Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr * 0.5;
          if ((side && x > 96) || (!side && x < 8) || y < 2) g.set(x, y, age < 0.4 ? "█" : age < 0.7 ? "▓" : "▒", KEYS[WAVE + (k % 4)]);
        }
      });
    }
    // floor shadow
    g.fill(9, 31, 86, 1, "▀", KEYS[DARK]);
    // handle
    for (let x = 20; x <= 84; x++) { g.set(x, 3, "▄", KEYS[CHR + 3]); g.set(x, 4, "▀", KEYS[CHR + 1]); }
    for (const hx of [20, 21, 83, 84]) for (let y = 4; y <= 8; y++) g.set(hx, y, "█", KEYS[CHR + (hx % 2 ? 2 : 1)]);
    // antenna
    g.line(88, 8, 101, 0, "/", KEYS[CHR + 4]);
    g.set(101, 0, "●", KEYS[CHR + 4]);
    // body
    for (let y = 8; y <= 30; y++) for (let x = 8; x <= 96; x++) {
      const edge = y === 8 || y === 30 || x === 8 || x === 96;
      const v = clamp(0.75 - (y - 8) * 0.02 + (fbm(x * 0.05, y * 0.5, 2, 7) - 0.5) * 0.3);
      g.set(x, y, edge ? "█" : "▓", KEYS[CHR + Math.min(4, Math.floor(v * 5)) - (edge ? 1 : 0)]);
    }
    // top buttons
    for (let i = 0; i < 6; i++) {
      const x = 38 + i * 5, down = i === 1;
      g.text(x, down ? 8 : 7, "▄▄▄▄", down ? KEYS[UI + 1] : KEYS[DARK + 3]);
    }
    // speakers
    const s = 1 + kick * 0.1;
    SP.forEach(([cx, cy]) => {
      for (let y = Math.floor(cy - RY - 2); y <= cy + RY + 2; y++) for (let x = Math.floor(cx - RX - 3); x <= cx + RX + 3; x++) {
        const d = Math.hypot((x - cx) / RX, (y - cy) / RY);
        if (d > 1.18) continue;
        if (d > 1.0) { g.set(x, y, (x + y) % 2 ? "·" : "▪", KEYS[CHR + 1]); continue; }
        const dd = d / s;
        let ch = "█", co;
        if (d > 0.88) co = KEYS[DARK + 1];
        else if (dd < 0.22) { co = KEYS[CONE + 4 + (kick > 0.5 ? 1 : 0) - (dd > 0.18 ? 2 : 0)]; }
        else {
          const ang = Math.atan2(y - cy, (x - cx) / 2);
          const lit = Math.cos(ang + 2.2) * 0.3;
          const v = clamp(0.25 + lit + (1 - dd) * 0.35 * kick + (Math.sin(dd * 22) > 0.6 ? 0.12 : 0));
          ch = v > 0.5 ? "▓" : "█";
          co = KEYS[CONE + Math.min(5, Math.floor(v * 6))];
        }
        g.set(x, y, ch, co);
      }
    });
    // centre panel: dial, eq, tape
    g.fill(42, 10, 21, 18, "█", KEYS[DARK]);
    g.box(41, 9, 23, 20, "light", KEYS[CHR + 4]);
    const tune = 43 + Math.round(9 + 4 * Math.sin(t * 0.1));
    g.text(43, 10, "FM 88 96 104 MW", KEYS[CHR + 2]);
    g.set(tune, 11, "▼", KEYS[UI + 1]);
    for (let b = 0; b < 10; b++) {
      const v = clamp(0.25 + kick * (1 - b / 10) * 0.7 + noise2(b * 0.6, t * 3) * 0.45);
      for (let q = 0; q < 5; q++) g.set(43 + b * 2, 16 - q, "▄", q < v * 5 ? KEYS[LED + Math.min(7, q * 2)] : KEYS[DARK + 2]);
    }
    for (let y = 18; y <= 25; y++) for (let x = 44; x <= 60; x++) g.set(x, y, "▒", KEYS[DARK + 2]);
    g.text(45, 18, "AUTO REVERSE", KEYS[CHR + 1]);
    for (const [rx, sp] of [[48, 1], [56, 1.05]]) {
      const a = t * TAU * 0.7 * sp;
      for (let y = 20; y <= 24; y++) for (let x = rx - 3; x <= rx + 3; x++) {
        const d = Math.hypot((x - rx) / 2, y - 22);
        if (d > 1.8) continue;
        const aa = Math.atan2(y - 22, (x - rx) / 2) - a;
        g.set(x, y, d < 0.6 ? "●" : Math.cos(aa * 3) > 0.2 ? "█" : "▒", d < 0.6 ? KEYS[UI + 3] : KEYS[UI + 4]);
      }
    }
    g.text(43, 27, "STEREO  ●", KEYS[CHR + 2]);
    g.set(51, 27, "●", ph < 0.3 ? KEYS[UI + 5] : KEYS[DARK + 3]);
    // knobs and labels on the lower rail
    g.text(12, 29, "VOLUME", KEYS[DARK + 1]); g.text(19, 29, "(/)", KEYS[DARK + 1]);
    g.text(77, 29, "BASS", KEYS[DARK + 1]); g.text(82, 29, "(\\)", KEYS[DARK + 1]);
    g.text(12, 10, "SUPER BASS", KEYS[DARK + 1]); g.text(80, 10, "2 WAY", KEYS[DARK + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cassette-tape-reels":()=>{
/* cassette-tape-reels: a mixtape cassette playing in a deck, reels spinning as tape winds from one side to the other. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const DECK = add(gradient(["#0c0d10", "#191b20", "#262930", "#363a44"], 4));
const SHELL = add(gradient(["#121216", "#1e1e24", "#2c2c34", "#3e3e48"], 4));
const LABEL = add(["#f2e8d0", "#e0d2b2", "#ff6a3a", "#ffb03a", "#e8384a", "#2a2a3a", "#3a5aa8"]);
const TAPE = add(gradient(["#2a1408", "#4a2412", "#6a361c", "#8a4a26"], 4));
const WIN = add(["#0a0c10", "#161a22", "#24303c"]);
const HUB = add(["#f4f4f0", "#b8b8b4", "#6a6a6a"]);
const UI = add(["#e6edf3", "#8b949e", "#ff3a3a", "#5aff7a", "#ffd84a", "#484f58"]);

const meta = {
  slug: "cassette-tape-reels",
  name: "Cassette Tape Reels",
  category: "music",
  note: "A handwritten mixtape plays in a deck, its reels turning as the tape winds across, then rewinding fast to the start.",
  tags: ["cassette", "mixtape", "retro", "tape", "loader", "hero"],
  cols: 92, rows: 32, fps: 30,
  palette: palette(P),
};

const CX = [31, 60], CY = 13.5, RMIN = 3.6, RMAX = 7.4, PLAY = 26, REW = 4;
const AREA = RMIN * RMIN + RMAX * RMAX;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 6, X1 = 85, Y0 = 1, Y1 = 27;
  const base = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let ch = "▒", co = KEYS[DECK + Math.min(3, Math.floor(clamp(0.4 + (fbm(x * 0.03, y * 0.6, 2) - 0.5) * 0.6) * 4))];
    const inShell = x >= X0 && x <= X1 && y >= Y0 && y <= Y1 && !((x - X0 < 2 || X1 - x < 2) && (y === Y0 || y === Y1));
    if (inShell) {
      const edge = x === X0 || x === X1 || y === Y0 || y === Y1;
      const v = clamp(0.5 + (fbm(x * 0.2, y * 0.3, 2, 3) - 0.5) * 0.3 - (edge ? 0.3 : 0) + (y < 4 ? 0.15 : 0));
      ch = "█"; co = KEYS[SHELL + Math.min(3, Math.floor(v * 4))];
      // label
      if (x >= X0 + 4 && x <= X1 - 4 && y >= 3 && y <= 20) {
        co = KEYS[LABEL + (y > 17 ? 1 : 0)];
        if (y === 15 || y === 16) co = KEYS[LABEL + (y === 15 ? 2 : 3)];
        if (y === 17) co = KEYS[LABEL + 4];
      }
      // trapezoid lower section
      if (y >= 22 && (x - X0 < (y - 21) * 2 + 4 || X1 - x < (y - 21) * 2 + 4)) co = KEYS[SHELL + 1];
      if (y >= 22 && Math.abs(x - X0 - (y - 21) * 2 - 4) < 1) { ch = "▓"; co = KEYS[SHELL + 3]; }
      if (y >= 22 && Math.abs(X1 - x - (y - 21) * 2 - 4) < 1) { ch = "▓"; co = KEYS[SHELL + 3]; }
    }
    base.push([ch, co]);
  }
  const put = (b, x, y, ch, co) => { const i = x + y * cols; b[i] = [ch, co]; };
  // screws, holes
  for (const [sx, sy] of [[X0 + 2, Y0 + 1], [X1 - 2, Y0 + 1], [X0 + 2, Y1 - 1], [X1 - 2, Y1 - 1], [45, 24]]) put(base, sx, sy, "●", KEYS[HUB + 2]);
  for (const hx of [26, 34, 56, 64]) put(base, hx, 25, "■", KEYS[WIN]);
  const lbl = "late night drive mix";
  return (t) => {
    for (let i = 0; i < base.length; i++) { g.ch[i] = base[i][0]; g.co[i] = base[i][1]; }
    const cyc = t % (PLAY + REW);
    const rew = cyc >= PLAY;
    const u = rew ? 1 - (cyc - PLAY) / REW : cyc / PLAY;
    const rL = Math.sqrt(RMAX * RMAX - u * (RMAX * RMAX - RMIN * RMIN));
    const rR = Math.sqrt(AREA - rL * rL);
    // angles: tape speed over radius, integrated in closed form
    const k = (RMAX * RMAX - RMIN * RMIN) / PLAY, v = 2.2;
    let aR, aL;
    if (!rew) { aR = (2 * v / k) * (Math.sqrt(RMIN * RMIN + k * cyc) - RMIN); aL = (2 * v / k) * (RMAX - Math.sqrt(RMAX * RMAX - k * cyc)); }
    else { const s = (cyc - PLAY) * 9; aR = -s * 1.1; aL = -s * 0.9; }
    // window
    const wx0 = 20, wx1 = 71, wy0 = 8, wy1 = 19;
    for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
      const corner = (x - wx0 < 2 || wx1 - x < 2) && (y === wy0 || y === wy1);
      if (corner) continue;
      g.set(x, y, "▒", KEYS[WIN + (y < 11 ? 1 : 0)]);
    }
    [[CX[0], rL, aL], [CX[1], rR, aR]].forEach(([cx, r, ang]) => {
      for (let y = Math.floor(CY - r - 1); y <= CY + r + 1; y++) for (let x = Math.floor(cx - r * 2 - 2); x <= cx + r * 2 + 2; x++) {
        const dx = (x - cx) / 2, dy = y - CY, d = Math.hypot(dx, dy);
        const inWin = x >= wx0 && x <= wx1 && y >= wy0 && y <= wy1;
        if (d <= r && inWin) {
          const ring = Math.sin(d * 5) > 0.3;
          g.set(x, y, ring ? "▓" : "█", KEYS[TAPE + Math.min(3, Math.floor((d / RMAX) * 3 + (ring ? 1 : 0)))]);
        }
        if (d <= 3) {
          const a = Math.atan2(dy, dx) - ang;
          const tooth = Math.cos(a * 6) > 0.35;
          if (d < 1.1) g.set(x, y, "█", KEYS[WIN]);
          else if (d < 2.1) g.set(x, y, tooth ? "█" : "▒", tooth ? KEYS[HUB] : KEYS[WIN + 1]);
          else g.set(x, y, "█", KEYS[HUB + 1]);
        }
      }
    });
    // label writing
    g.text(X0 + 6, 4, "A", KEYS[LABEL + 4]);
    g.text(X0 + 10, 4, lbl, KEYS[LABEL + 6]);
    g.text(X1 - 10, 4, "C60", KEYS[LABEL + 5]);
    g.hline(X0 + 10, X1 - 12, 6, "_", KEYS[LABEL + 1]);
    g.text(X0 + 6, 21, "SIDE A", KEYS[UI]);
    g.text(X1 - 15, 21, "NR  ·  TYPE I", KEYS[UI + 1]);
    // exposed tape along the bottom, moving
    for (let x = 22; x <= 69; x++) {
      const m = Math.floor(x + (rew ? 1 : -1) * t * (rew ? 40 : 6)) % 4;
      g.set(x, 27, m === 0 ? "▄" : "▄", m === 0 ? KEYS[TAPE + 3] : KEYS[TAPE + 1]);
    }
    // deck strip
    g.fill(0, 28, cols, 4, "▓", KEYS[DECK + 1]);
    g.hline(0, cols - 1, 28, "▀", KEYS[DECK + 3]);
    g.fill(40, 28, 12, 2, "█", KEYS[HUB + 2]);
    g.text(43, 29, "HEAD", KEYS[DECK]);
    const cnt = rew ? Math.floor(u * 640) : Math.floor(u * 640);
    g.text(3, 30, "COUNT", KEYS[UI + 1]);
    g.text(9, 30, String(cnt).padStart(4, "0"), KEYS[UI + 4]);
    const btn = (x, s, on) => g.text(x, 30, s, on ? KEYS[UI + 3] : KEYS[UI + 5]);
    btn(58, "◄◄", rew); btn(63, "►", !rew); btn(67, "►►", false); btn(72, "■", false);
    g.text(78, 30, rew ? "REWIND" : "PLAY  ", rew ? KEYS[UI + 4] : KEYS[UI + 3]);
    g.set(86, 30, "●", !rew ? KEYS[UI + 3] : KEYS[UI + 4]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"concert-stage-crowd":()=>{
/* concert-stage-crowd: a band on a lit stage, moving head beams sweeping through haze over a jumping crowd. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const HAZE = add(gradient(["#05040a", "#0c0a18", "#161228", "#221a3a"], 4));
const BEAM = add([
  "#3a1a5a", "#7a3ab8", "#c88aff", // violet
  "#0e3a5a", "#2a8ad8", "#9ad8ff", // blue
  "#5a1a2a", "#d83a6a", "#ffa0c0", // pink
  "#4a3a0e", "#d8a02a", "#fff0a0", // amber
]);
const MET = add(["#3a3e48", "#6a707e", "#a8b0bc"]);
const SIL = add(["#000000", "#0c0814", "#1c1430"]);
const GLOW = add(gradient(["#2a1848", "#4e2a78", "#8a3a9a", "#d05aa8"], 4));
const STG = add(gradient(["#140e18", "#241a2a", "#3a2a40"], 3));
const LED = add(["#ff3a6a", "#ffb03a", "#3ad8ff", "#7aff6a", "#c85aff"]);
const UI = add(["#ffffff", "#e6edf3", "#ffd84a"]);

const meta = {
  slug: "concert-stage-crowd",
  name: "Concert Stage Crowd",
  category: "music",
  note: "A band plays on a hazy stage as moving head beams sweep and change colour, the screen behind pulses and the crowd jumps with hands in the air.",
  tags: ["concert", "stage", "crowd", "live music", "lights", "hero"],
  cols: 110, rows: 36, fps: 30,
  palette: palette(P),
};

const FIX = [14, 30, 46, 64, 80, 96];
const BPM = 128;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(11);
  const crowd = [];
  for (let row = 0; row < 3; row++) for (let x = -2 + row * 3; x < cols + 4; x += 7 + Math.floor(R() * 4)) {
    crowd.push({ x: x + R() * 2, row, ph: R(), hands: R() < 0.35 ? 2 : R() < 0.5 ? 1 : 0, phone: R() < 0.08, h: R() });
  }
  crowd.sort((a, b) => a.row - b.row);
  const fig = (cx, base, h, arms, rim, bob) => {
    const top = base - h + bob;
    for (let y = top; y < top + 2; y++) for (let x = cx - 1; x <= cx + 1; x++) g.set(x, y, "█", KEYS[SIL]);
    g.set(cx - 1, top, "▄", KEYS[SIL]); g.set(cx + 1, top, "▄", KEYS[SIL]);
    g.set(cx, top, "▄", rim);
    for (let y = top + 2; y < base - Math.floor(h * 0.4); y++) for (let x = cx - 2; x <= cx + 2; x++) g.set(x, y, "█", KEYS[SIL]);
    for (let y = base - Math.floor(h * 0.4); y <= base; y++) { g.set(cx - 1, y, "█", KEYS[SIL]); g.set(cx + 1, y, "█", KEYS[SIL]); }
    for (const [ax, ay] of arms) g.line(cx + Math.sign(ax) * 2, top + 3, cx + ax, top + ay, "█", KEYS[SIL]);
    g.set(cx - 2, top + 2, "▄", rim); g.set(cx + 2, top + 2, "▄", rim);
  };
  return (t) => {
    const beat = (t * BPM) / 60, ph = beat % 1, bar = Math.floor(beat / 4);
    const kick = Math.exp(-ph * 5);
    // haze
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.25 + (fbm(x * 0.05 + t * 0.15, y * 0.12, 3, 4) - 0.5) * 0.7 + (y > 8 && y < 24 ? 0.12 : 0));
      g.set(x, y, v > 0.45 ? "▒" : "░", KEYS[HAZE + Math.min(3, Math.floor(v * 4))]);
    }
    // LED screen
    g.fill(26, 4, 59, 17, "█", KEYS[SIL]);
    for (let y = 5; y <= 19; y++) for (let x = 27; x <= 83; x++) {
      const b = Math.floor((x - 27) / 3);
      const lv = clamp(0.3 + kick * (1 - Math.abs(b - 9) / 10) * 0.6 + noise2(b * 0.7, t * 3) * 0.4);
      const on = 19 - y < lv * 15 && (x - 27) % 3 !== 2;
      const gl = clamp(0.9 - Math.abs(x - 55) / 40 - (19 - y) * 0.03 + kick * 0.15);
      g.set(x, y, on ? "▄" : "▒", on ? KEYS[LED + (bar + b) % 5] : KEYS[GLOW + Math.min(3, Math.floor(gl * 4))]);
    }
    // beams
    const pal = (bar % 4) * 3;
    FIX.forEach((fx, i) => {
      const ang = Math.sin(t * 0.9 + i * 1.3) * 0.55 + (i < 3 ? 0.15 : -0.15);
      const dx = Math.sin(ang), dy = Math.cos(ang);
      const col = BEAM + ((pal + (i % 2) * 3) % 12);
      for (let y = 3; y < rows; y++) for (let x = Math.max(0, fx - 30); x < Math.min(cols, fx + 30); x++) {
        const vx = (x - fx) * 0.5, vy = y - 2;
        const along = vx * dx + vy * dy;
        if (along <= 0) continue;
        const perp = Math.abs(vx * dy - vy * dx);
        const w = 0.6 + along * 0.13;
        if (perp > w) continue;
        const k = (1 - perp / w) * (1 - along / 50);
        if (k < 0.08) continue;
        const cur = g.get(x, y);
        if (y <= 20 && x >= 26 && x <= 84) continue;
        g.set(x, y, k > 0.55 ? "▓" : k > 0.3 ? "▒" : "░", KEYS[col + (k > 0.55 ? 2 : k > 0.25 ? 1 : 0)]);
      }
    });
    // truss and fixtures
    for (let x = 0; x < cols; x++) { g.set(x, 0, "═", KEYS[MET + 1]); g.set(x, 1, x % 2 ? "╱" : "╲", KEYS[MET]); g.set(x, 2, "═", KEYS[MET + 1]); }
    FIX.forEach((fx) => { g.text(fx - 1, 2, "▄█▄", KEYS[MET + 2]); g.set(fx, 3, "▼", KEYS[UI]); });
    // speaker stacks
    for (const sx of [1, 99]) for (let y = 8; y <= 23; y++) for (let x = sx; x < sx + 10; x++) {
      const cell = (y - 8) % 4, edge = cell === 3 || x === sx || x === sx + 9;
      const cone = !edge && Math.hypot((x - sx - 4.5) / 2, cell - 1.2) < 1.3;
      g.set(x, y, edge ? "▀" : cone ? (kick > 0.5 && y > 15 ? "●" : "○") : "█", edge ? KEYS[MET] : KEYS[SIL + (cone ? 2 : 1)]);
    }
    // stage
    for (let y = 22; y <= 24; y++) for (let x = 0; x < cols; x++) g.set(x, y, y === 22 ? "▀" : "█", KEYS[STG + (y === 22 ? 2 : 24 - y)]);
    // drum riser and kit
    g.fill(46, 19, 18, 3, "█", KEYS[STG + 1]);
    const rim = KEYS[BEAM + pal + 2];
    fig(55, 18, 7, [[-5, 1 + (ph < 0.5 ? -2 : 1)], [5, 1 + (ph >= 0.5 ? -2 : 1)]], rim, 0);
    for (let x = 50; x <= 60; x++) g.set(x, 17, x % 5 === 0 ? "█" : "▄", KEYS[MET + (kick > 0.6 ? 2 : 1)]);
    g.text(48, 15, "▄▄", KEYS[MET + 2]); g.text(61, 14, "▄▄▄", KEYS[MET + 2]);
    // singer, guitar, bass
    const bob = ph < 0.5 ? 0 : 1;
    fig(55, 21, 12, [[-3, 1], [2, -2]], rim, bob);
    g.vline(57, 11, 21, "│", KEYS[MET + 1]); g.set(57, 10, "●", KEYS[MET + 2]);
    fig(36, 21, 12, [[4, 4 + (Math.floor(beat * 2) % 2)], [-3, 4]], rim, (Math.floor(beat) % 2));
    g.line(32, 18, 40, 15, "█", KEYS[LED]);
    fig(75, 21, 12, [[-4, 4 + (Math.floor(beat * 2 + 1) % 2)], [3, 4]], rim, ((Math.floor(beat) + 1) % 2));
    g.line(70, 15, 79, 18, "█", KEYS[LED + 2]);
    // wash of light over the crowd
    for (let y = 25; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.75 - (y - 25) * 0.03 + (fbm(x * 0.08 + t * 0.2, y * 0.3, 2, 8) - 0.5) * 0.5 + kick * 0.1);
      g.set(x, y, v > 0.55 ? "▓" : "▒", KEYS[GLOW + Math.min(3, Math.floor(v * 4))]);
    }
    // crowd silhouettes, back row first
    crowd.forEach((p) => {
      const jump = Math.max(0, Math.sin((beat + p.ph * 0.35) * Math.PI * 2)) > 0.6 ? 1 : 0;
      const top = 26 + p.row * 3 - jump + (p.h > 0.6 ? 1 : 0);
      const x = Math.round(p.x);
      const body = KEYS[SIL + (p.row === 0 ? 2 : p.row === 1 ? 1 : 0)];
      g.set(x - 1, top, "▄", body); g.set(x, top, "█", body); g.set(x + 1, top, "▄", body);
      g.text(x - 1, top + 1, "███", body);
      g.set(x - 3, top + 2, "▄", body); g.set(x + 3, top + 2, "▄", body);
      for (let y = top + 2; y < rows; y++) for (let k = -3; k <= 3; k++) if (y > top + 2 || Math.abs(k) < 3) g.set(x + k, y, "█", body);
      if (p.hands) {
        const up = jump ? 1 : 0;
        g.line(x - 3, top + 2, x - 4, top - 2 - up, "█", body);
        if (p.hands === 2) g.line(x + 3, top + 2, x + 4, top - 2 - up, "█", body);
        if (p.phone) g.set(x + 4, top - 3 - up, "■", KEYS[UI]);
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"conductor-baton-beats":()=>{
/* conductor-baton-beats: a conductor seen from behind, the baton tip tracing the 4/4 and 3/4 beat patterns with a glowing trail. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const HALL = add(gradient(["#2a1410", "#42201a", "#5e2e22", "#7a3e2a", "#9a5234"], 5));
const FLOOR = add(gradient(["#1a0e06", "#3a2210", "#5a3618"], 3));
const LAMP = add(["#ffd88a", "#a07a3a", "#5a4020"]);
const COAT = add(["#0c0c12", "#22222c", "#4a4a5a", "#e8e8ec", "#c8c8d0"]);
const SKIN = add(["#c8805a", "#e6a27c"]);
const HAIR = add(["#b8b8c0", "#7a7a84"]);
const TRAIL = add(gradient(["#3a2a10", "#8a6a2a", "#e8c060", "#fff4c8"], 6));
const UI = add(["#ffffff", "#ffd84a", "#d8c8b0", "#c8a070", "#ff8a5a"]);

const meta = {
  slug: "conductor-baton-beats",
  name: "Conductor Baton Beats",
  category: "music",
  note: "A conductor seen from behind leads an orchestra, the baton tip tracing four and three beat patterns with a golden trail and each beat number lighting up.",
  tags: ["conductor", "orchestra", "tempo", "classical", "beat pattern", "hero"],
  cols: 92, rows: 32, fps: 30,
  palette: palette(P),
};

const CX = 60, CY = 9, SX = 26, SYc = 6;
const BPM = 84;
const PAT4 = [[0, 0.85], [-0.75, 0.55], [0.85, 0.5], [0.15, 0.2]];
const PAT3 = [[0, 0.85], [0.8, 0.5], [0.2, 0.15]];

function tip(beat) {
  // 4 bars of 4/4 (16 beats), then 4 bars of 3/4 (12 beats)
  const cyc = 28, b = ((beat % cyc) + cyc) % cyc;
  const four = b < 16;
  const pat = four ? PAT4 : PAT3, n = pat.length;
  const local = four ? b : b - 16;
  const i = Math.floor(local) % n, u = local % 1;
  const a = pat[i], c = pat[(i + 1) % n];
  const e = Math.pow(u, 1.7);
  const last = i === n - 1;
  const h = last ? 1.6 : 0.55;
  const x = a[0] + (c[0] - a[0]) * e;
  const y = a[1] + (c[1] - a[1]) * e - Math.sin(Math.PI * Math.pow(u, 0.8)) * h;
  return { x, y, i, four, u };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(9);
  const stands = Array.from({ length: 26 }, (_, k) => [4 + (k % 13) * 7 + R() * 2, k < 13 ? 17 : 20]);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let v, co, ch;
    if (y >= 17) { v = clamp(0.3 + (y - 17) * 0.05 + (fbm(x * 0.2, y * 0.8, 2) - 0.5) * 0.3); co = KEYS[FLOOR + Math.min(2, Math.floor(v * 3))]; ch = "▓"; }
    else {
      v = clamp(0.25 + (fbm(x * 0.05, y * 0.15, 3, 3) - 0.5) * 0.4 + (y > 9 ? 0.15 : 0) + Math.exp(-Math.hypot((x - CX) / 30, (y - 12) / 8)) * 0.3);
      co = KEYS[HALL + Math.min(4, Math.floor(v * 5))]; ch = x % 9 === 0 && y < 9 ? "│" : "▒";
    }
    bg.push([ch, co]);
  }
  const P2 = (p) => [CX + p[0] * SX, CY + p[1] * SYc];
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = bg[i][0]; g.co[i] = bg[i][1]; }
    const beat = (t * BPM) / 60;
    // orchestra: stand lamps and players bobbing gently
    stands.forEach(([x, y], k) => {
      const bob = Math.sin(beat * Math.PI + k) > 0.7 ? 1 : 0;
      g.text(Math.round(x), y - 2 - bob, "▄█▄", KEYS[COAT + 1]);
      g.text(Math.round(x), y - 1, "███", KEYS[COAT + 1]);
      g.text(Math.round(x) + 3, y - 1, "▄▄", KEYS[LAMP]);
      g.set(Math.round(x) + 4, y, "│", KEYS[LAMP + 2]);
    });
    // beat pattern guide
    const cur = tip(beat);
    const pat = cur.four ? PAT4 : PAT3;
    for (let s = 0; s < 1; s += 0.004) {
      const p = tip((cur.four ? 0 : 16) + s * pat.length);
      const [x, y] = P2([p.x, p.y]);
      if (g.get(x, y) !== "●") g.set(x, y, "•", KEYS[UI + 3]);
    }
    pat.forEach((p, k) => {
      const [x, y] = P2(p);
      const hit = k === cur.i && cur.u < 0.3;
      g.set(x, y, "●", hit ? KEYS[UI] : KEYS[UI + 2]);
      g.text(x + (k === 1 && cur.four ? -3 : 2), y, String(k + 1), hit ? KEYS[UI + 1] : KEYS[UI + 2]);
    });
    // trail
    for (let k = 24; k >= 0; k--) {
      const p = tip(beat - k * 0.02);
      const [x, y] = P2([p.x, p.y]);
      const f = 1 - k / 24;
      const c = KEYS[TRAIL + Math.min(5, Math.floor(f * 6))];
      g.set(x, y, f > 0.85 ? "█" : f > 0.5 ? "▓" : "▒", c); g.set(x + 1, y, f > 0.5 ? "█" : "▒", c);
    }
    const [tx, ty] = P2([cur.x, cur.y]);
    // conductor from behind
    const shX = 56, shY = 23;
    const hx = shX + (tx - shX) * 0.5, hy = shY + (ty - shY) * 0.55;
    const lx = 26 + Math.sin(beat * Math.PI * 0.25) * 3, ly = 15 + Math.cos(beat * Math.PI * 0.25) * 2;
    for (let w = -1; w <= 1; w++) for (const d of [0, 1]) g.line(36 + w, 23 + d, lx + w, ly + d, "█", KEYS[COAT + (d === 0 && w <= 0 ? 2 : 1)]);
    g.text(Math.round(lx) - 1, Math.round(ly) - 1, "▄█▄", KEYS[SKIN + 1]);
    for (let y = 22; y < rows; y++) {
      const w = 10 + Math.min(6, (y - 22) * 1.5);
      for (let x = Math.round(46 - w); x <= Math.round(46 + w); x++) {
        const edge = Math.abs(x - 46) > w - 1.5;
        g.set(x, y, "█", KEYS[COAT + (edge ? 2 : y === 22 ? 1 : 0)]);
      }
    }
    g.vline(46, 25, rows - 1, "│", KEYS[COAT + 1]);
    g.text(43, 22, "▀███▀", KEYS[COAT + 3]);
    for (let y = 15; y <= 22; y++) for (let x = 40; x <= 52; x++) {
      const d = Math.hypot((x - 46) / 5.2, (y - 18.5) / 3.4);
      if (d > 1) continue;
      g.set(x, y, (x + y) % 2 ? "▓" : "█", y > 20 ? KEYS[SKIN] : KEYS[HAIR + (d > 0.7 ? 1 : 0)]);
    }
    g.set(40, 19, "▐", KEYS[SKIN]); g.set(52, 19, "▌", KEYS[SKIN]);
    for (let w = -1; w <= 1; w++) for (const d of [0, 1]) g.line(shX + w, shY + d, hx + w, hy + d, "█", KEYS[COAT + (d === 0 && w >= 0 ? 2 : 1)]);
    g.text(Math.round(hx) - 1, Math.round(hy), "▄█▄", KEYS[SKIN + 1]);
    g.line(hx, hy, tx, ty, "▪", KEYS[COAT + 3]);
    g.set(tx, ty, "●", KEYS[UI]);
    // tag
    g.fill(1, 0, 24, 3, " ", KEYS[UI]);
    g.text(2, 1, cur.four ? "4/4  COMMON TIME" : "3/4  WALTZ      ", KEYS[UI + 1]);
    g.text(cols - 13, 1, `TEMPO ${BPM}`, KEYS[UI + 2]);
    g.text(cols - 26, 1, `BEAT ${cur.i + 1}`, cur.u < 0.3 ? KEYS[UI] : KEYS[UI + 2]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dj-decks-crossfader":()=>{
/* dj-decks-crossfader: two turntables and a mixer seen from above, the crossfader sliding between decks under scrolling waveforms. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const DESK = add(gradient(["#0c0d10", "#16181d", "#20232a", "#2c3038"], 4));
const VIN = add(gradient(["#121216", "#1e1e26", "#2c2c38", "#40404e", "#5a5a6c", "#9a9ab0"], 6));
const MET = add(gradient(["#3a3e48", "#6a707e", "#a8b0bc", "#e8eef4"], 5));
const A = add(["#3ad0ff", "#1a6a8a", "#a0f0ff"]);
const B = add(["#ff5ab0", "#8a2a5e", "#ffb0e0"]);
const UI = add(["#e6edf3", "#8b949e", "#484f58", "#ffd84a", "#ff3a3a", "#5aff7a", "#ff9a3a"]);
const LED = add(gradient(["#22d36a", "#f0d43a", "#ff3a3a"], 8));

const meta = {
  slug: "dj-decks-crossfader",
  name: "DJ Decks Crossfader",
  category: "music",
  note: "Two turntables spin either side of a mixer while the crossfader slides from one deck to the other and both waveforms scroll past the playhead.",
  tags: ["dj", "turntables", "mixer", "vinyl", "party", "hero"],
  cols: 110, rows: 34, fps: 30,
  palette: palette(P),
};

const xfade = (t) => {
  const p = (t % 16) / 16;
  if (p < 0.3) return 0.05;
  if (p < 0.45) return 0.05 + 0.9 * smooth((p - 0.3) / 0.15);
  if (p < 0.8) return 0.95;
  return 0.95 - 0.9 * smooth((p - 0.8) / 0.2);
};
const wave = (i, s) => {
  const beat = ((i % 16) + 16) % 16;
  return clamp(0.25 + noise2(i * 0.35, s) * 0.5 + (beat < 2 ? 0.45 : beat === 8 || beat === 9 ? 0.25 : 0));
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bg.push(KEYS[DESK + Math.min(3, Math.floor(clamp(0.4 + (fbm(x * 0.08, y * 0.16, 2) - 0.5) * 0.6) * 4))]);
  const deck = (cx, cy, rot, C, pitch, tx) => {
    const rx = 17, ry = 9.5;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.hypot(dx, dy);
      if (d > 1.1) continue;
      const a = Math.atan2(dy, dx);
      if (d > 1.0) {
        const dots = Math.floor(((a - rot * 0.98) / TAU) * 48 + 480) % 2 === 0;
        g.set(x, y, dots ? "▪" : "█", dots ? KEYS[MET + 3] : KEYS[MET + 1]);
        continue;
      }
      if (d < 0.32) {
        const la = (((a - rot) % TAU) + TAU) % TAU;
        g.set(x, y, "█", d < 0.08 ? KEYS[MET + 3] : la < 0.7 ? KEYS[C + 2] : d > 0.26 ? KEYS[C + 1] : KEYS[C]);
        continue;
      }
      const sheen = Math.pow(Math.max(0, Math.cos(a * 2 + 0.8)), 5) * 0.6;
      const tex = noise2(Math.cos(a - rot) * d * 6 + 9, Math.sin(a - rot) * d * 6, 3);
      const v = clamp(0.18 + sheen + (tex - 0.5) * 0.3 + (Math.sin(d * 90) > 0.6 ? 0.12 : 0));
      g.set(x, y, v > 0.45 ? "▓" : v > 0.28 ? "▒" : "█", KEYS[VIN + Math.min(5, Math.floor(v * 6))]);
    }
    // tonearm from top right
    const px = cx + rx + 1, py = cy - ry + 1;
    const sx = cx + rx * 0.62, sy = cy + ry * 0.12;
    g.fill(px - 1, py - 1, 3, 2, "█", KEYS[MET + 2]);
    g.line(px, py, sx, sy, "▓", KEYS[MET + 3]);
    g.set(sx, sy, "█", KEYS[MET]); g.set(sx - 1, sy, "█", KEYS[MET]);
    // pitch fader
    g.vline(tx, cy - 7, cy + 7, "│", KEYS[UI + 2]);
    g.set(tx - 1, cy, "=", KEYS[UI + 1]);
    const py2 = Math.round(cy + pitch * 7);
    g.text(tx - 1, py2, "▬▬▬".replace(/▬/g, "█"), KEYS[MET + 2]);
    g.text(tx - 1, cy - 9, "PIT", KEYS[UI + 1]);
  };
  const strip = (y, pos, C, gain) => {
    for (let x = 2; x < cols - 2; x++) {
      const i = Math.floor(pos + (x - 55) * 0.5);
      const a = wave(i, C) * gain;
      const hot = (x === 55);
      const co = hot ? KEYS[UI] : x < 55 ? KEYS[C + 1] : KEYS[C];
      g.set(x, y, a > 0.55 ? "▄" : " ", co);
      g.set(x, y + 1, a > 0.15 ? "█" : "─", a > 0.15 ? co : KEYS[UI + 2]);
      g.set(x, y + 2, a > 0.55 ? "▀" : " ", co);
      if ((((i % 16) + 16) % 16) === 0 && (x * 2 + Math.floor(pos * 2)) % 2 === 0 && a <= 0.55) g.set(x, y, "·", KEYS[UI + 1]);
    }
  };
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = "▒"; g.co[i] = bg[i]; }
    const x = xfade(t);
    const posA = t * 8, posB = t * 8 + 5;
    g.fill(1, 0, cols - 2, 8, " ", KEYS[DESK]);
    strip(0, posA, A, 0.6 + 0.4 * (1 - x));
    strip(4, posB, B, 0.6 + 0.4 * x);
    g.vline(55, 0, 7, "│", KEYS[UI]);
    g.text(2, 3, " A  124.0 BPM  -2:41 ", KEYS[A]);
    g.text(cols - 23, 3, " B  124.0 BPM  -4:07 ", KEYS[B]);
    g.hline(0, cols - 1, 7, "▀", KEYS[MET]);
    deck(22, 21, t * TAU * 0.55, A, -0.2, 43);
    deck(88, 21, t * TAU * 0.55 + 2, B, 0.15, 67);
    // mixer
    const mx = 46, mw = 19;
    g.fill(mx, 9, mw, 24, "█", KEYS[DESK + 2]);
    g.box(mx, 9, mw, 24, "light", KEYS[MET + 1]);
    const knob = (kx, ky, a, co) => { g.text(kx, ky, "(" + ["\\", "|", "/", "-"][Math.floor(((a % 1) + 1) % 1 * 4)] + ")", co); };
    const labels = ["HI", "MID", "LOW"];
    for (let r = 0; r < 3; r++) {
      knob(mx + 2, 11 + r * 2, 0.15 + r * 0.1 + (r === 2 ? (1 - x) * 0.25 : 0), KEYS[A]);
      knob(mx + mw - 5, 11 + r * 2, 0.4 - r * 0.08 + (r === 2 ? x * 0.25 : 0), KEYS[B]);
      g.text(mx + 8, 11 + r * 2, labels[r].padEnd(3), KEYS[UI + 1]);
    }
    const beat = Math.exp(-((t * 2.067) % 1) * 4);
    const lv = [clamp((0.5 + beat * 0.5) * (1.05 - x * 0.9)), clamp((0.5 + beat * 0.5) * (0.15 + x * 0.9))];
    for (let c = 0; c < 2; c++) {
      const fx = c ? mx + mw - 5 : mx + 2;
      g.vline(fx + 1, 18, 27, "│", KEYS[UI + 2]);
      g.text(fx, 19, "███", c ? KEYS[B] : KEYS[A]);
      for (let s = 0; s < 10; s++) g.set(mx + 8 + c * 2, 27 - s, "▄", s < lv[c] * 10 ? KEYS[LED + Math.floor(s * 0.8)] : KEYS[DESK + 1]);
    }
    g.text(mx + 7, 28, "CUE", KEYS[UI + 1]);
    // crossfader
    g.hline(mx + 2, mx + mw - 3, 30, "─", KEYS[UI + 2]);
    g.set(mx + 1, 30, "A", KEYS[A]); g.set(mx + mw - 2, 30, "B", KEYS[B]);
    const cxp = Math.round(mx + 2 + x * (mw - 7));
    g.text(cxp, 30, "███", KEYS[UI + 3]);
    g.text(mx + 4, 31, "X FADER", KEYS[UI + 1]);
    g.set(43, 10, "●", x < 0.5 ? KEYS[UI + 5] : KEYS[UI + 2]);
    g.set(67, 10, "●", x > 0.5 ? KEYS[UI + 5] : KEYS[UI + 2]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"drum-machine-sequencer":()=>{
/* drum-machine-sequencer: a 16 step drum machine playing a pattern, the playhead sweeping the pads as each voice fires. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BODY = add(gradient(["#15161a", "#1f2026", "#2a2c33", "#363943"], 4));
const ON = add(["#ff5a4a", "#ff9a3a", "#ffd23a", "#f0f05a", "#5aff8a", "#3ad8ff", "#7a8aff", "#ff6ad8"]);
const OFF = add(["#3a1a18", "#3a2614", "#3a3214", "#34341a", "#183a24", "#14323a", "#1e2240", "#3a1a34"]);
const UI = add(["#e6edf3", "#8b949e", "#484f58", "#ffffff", "#0a1a10", "#7ee787", "#2a4a30", "#ff3a3a", "#c8ccd4"]);

const meta = {
  slug: "drum-machine-sequencer",
  name: "Drum Machine Sequencer",
  category: "music",
  note: "A 16 step drum machine plays its pattern, the playhead sweeping across lit pads as kick, snare, hats and claps fire, with a fill every fourth bar.",
  tags: ["drums", "sequencer", "beat", "rhythm", "groovebox", "hero"],
  cols: 96, rows: 30, fps: 30,
  palette: palette(P),
};

const TR = ["KICK", "SNARE", "CL HAT", "OP HAT", "CLAP", "LO TOM", "RIM", "SHAKER"];
const PA = [
  "x...x...x..x..x.",
  "....x.......x...",
  "x.x.x.x.x.x.x.x.",
  "..x...x...x...x.",
  "....x.......x..x",
  "...........x....",
  ".x......x.....x.",
  "xxxxxxxxxxxxxxxx",
];
const FILL = [
  "x...x...x.x.xx..",
  "....x...x.xxxxxx",
  "x.x.x.x.x.x.....",
  "..x...x.........",
  "....x...x...x.x.",
  "........xx.xx.x.",
  ".x...x.....x....",
  "xxxxxxxx........",
];
const BPM = 124, SX = 13, SW = 5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bg.push(KEYS[BODY + Math.min(3, Math.floor(clamp(0.45 + (fbm(x * 0.04, y * 0.4, 2, 2) - 0.5) * 0.5) * 4))]);
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = "▒"; g.co[i] = bg[i]; }
    const sp = (t * BPM) / 60 * 4;
    const stepAll = Math.floor(sp), step = stepAll % 16, frac = sp - stepAll;
    const bar = Math.floor(stepAll / 16) % 4;
    const pat = bar === 3 ? FILL : PA;
    // frame
    g.box(0, 0, cols, rows, "heavy", KEYS[UI + 2]);
    // LCD
    g.fill(2, 1, 44, 5, "█", KEYS[UI + 4]);
    g.box(2, 1, 44, 5, "light", KEYS[UI + 6]);
    g.text(4, 2, `BPM ${BPM}.0`, KEYS[UI + 5]);
    g.text(17, 2, `PTN ${bar === 3 ? "A04 FILL" : "A03     "}`, KEYS[UI + 5]);
    g.text(4, 3, `BAR ${bar + 1}/4   STEP ${String(step + 1).padStart(2, "0")}/16`, KEYS[UI + 5]);
    g.text(4, 4, "SWING 54%   KIT DRY 02", KEYS[UI + 6]);
    for (let i = 0; i < 16; i++) g.set(29 + i, 4, i === step ? "█" : "▁", KEYS[UI + 5]);
    // knobs
    const knob = (x, lbl, a) => {
      g.text(x, 2, "(" + ["\\", "|", "/", "-"][Math.floor(((a % 1) + 1) % 1 * 4)] + ")", KEYS[UI + 8]);
      g.text(x - 1, 4, lbl, KEYS[UI + 1]);
    };
    knob(50, "TEMPO", 0.3); knob(59, "SWING", 0.15); knob(68, "ACCNT", 0.55); knob(77, "LEVEL", 0.35);
    g.text(86, 2, "PLAY", KEYS[UI + 1]); g.set(88, 4, "●", frac < 0.5 ? KEYS[UI + 5] : KEYS[UI + 6]);
    g.hline(1, cols - 2, 6, "─", KEYS[UI + 2]);
    // tracks
    for (let r = 0; r < TR.length; r++) {
      const y = 8 + r * 2;
      const hit = pat[r][step] === "x";
      const fl = hit && frac < 0.45;
      g.text(2, y, (fl ? "► " : "  ") + TR[r], fl ? KEYS[ON + r] : KEYS[UI + 1]);
      for (let s = 0; s < 16; s++) {
        const x = SX + s * SW;
        const on = pat[r][s] === "x";
        const cur = s === step;
        let ch = on ? "█" : "▒", co = on ? KEYS[ON + r] : KEYS[OFF + r];
        if (cur) { if (on && fl) { co = KEYS[UI + 3]; } else if (!on) { ch = "░"; co = KEYS[UI + 1]; } }
        for (let k = 0; k < 4; k++) g.set(x + k, y, ch, co);
        if (r < TR.length - 1) for (let k = 0; k < 4; k++) g.set(x + k, y + 1, cur ? "▀" : " ", cur ? KEYS[UI + 2] : undefined);
      }
    }
    for (let s = 1; s < 4; s++) g.vline(SX + s * 20 - 1, 7, 23, "┊", KEYS[UI + 2]);
    // step buttons
    g.hline(1, cols - 2, 24, "─", KEYS[UI + 2]);
    for (let s = 0; s < 16; s++) {
      const x = SX + s * SW;
      g.set(x + 1, 25, "●", s === step ? KEYS[UI + 7] : KEYS[UI + 2]);
      g.text(x, 26, "████", KEYS[[ON, ON + 1, ON + 2, UI + 8][Math.floor(s / 4)]]);
      g.text(x, 27, "▀▀▀▀", KEYS[BODY + 3]);
      g.text(x + 1, 28, String(s + 1).padStart(2, " "), KEYS[UI + 1]);
    }
    g.text(2, 26, "STEP", KEYS[UI + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"festival-speaker-stack":()=>{
/* festival-speaker-stack: a towering festival sound system at night, sub cones pumping, a line array hanging and lasers raking the crowd. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#04030a", "#0a0818", "#14102a", "#20183c", "#2e1e4a"], 5));
const CAB = add(["#08080a", "#141418", "#222228", "#34343c", "#5a5a66"]);
const CONE = add(gradient(["#0c0c10", "#1e1e28", "#34343f", "#50505f", "#7a7a92", "#c0c0d8"], 6));
const LAS = add(["#3aff6a", "#1a8a3a", "#3ad8ff", "#1a6a8a", "#ff3ad8", "#8a1a6a"]);
const MET = add(["#5a5e68", "#a8b0bc"]);
const CROWD = add(["#000000", "#0c0814"]);
const CONF = add(["#ff4a6a", "#ffd23a", "#3ad8ff", "#7aff6a", "#ff9a3a", "#c85aff"]);
const UI = add(["#ff3a3a", "#3aff6a", "#e6edf3", "#ffb03a"]);

const meta = {
  slug: "festival-speaker-stack",
  name: "Festival Speaker Stack",
  category: "music",
  note: "A towering festival sound system at night, its big sub cones pumping on every kick beside a hanging line array while lasers rake over the crowd and confetti falls.",
  tags: ["festival", "speakers", "bass", "rave", "sound system", "hero"],
  cols: 92, rows: 36, fps: 30,
  palette: palette(P),
};

const BPM = 128;
// cabinets: [x, y, w, h, kind] kind 0 sub, 1 mid, 2 horn
const CABS = [
  [3, 26, 21, 9, 0], [25, 26, 21, 9, 0],
  [3, 17, 21, 9, 0], [25, 17, 21, 9, 0],
  [3, 10, 21, 7, 1], [25, 10, 21, 7, 1],
  [6, 4, 17, 6, 2], [27, 4, 17, 6, 2],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(17);
  const conf = Array.from({ length: 50 }, () => [R() * cols, R(), 0.6 + R() * 0.8, Math.floor(R() * 6), R() * TAU]);
  const crowd = [];
  for (let x = 46; x < cols + 3; x += 4 + Math.floor(R() * 3)) crowd.push([x, R(), R() < 0.5]);
  const cone = (cx, cy, rx, ry, push) => {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d > 1) continue;
      if (d > 0.86) { g.set(x, y, "█", KEYS[CAB + 3]); continue; }
      if (d > 0.76) { g.set(x, y, "█", KEYS[CONE + (push > 0.5 ? 2 : 1)]); continue; }
      const dd = d / (0.95 + push * 0.12);
      if (dd < 0.22) { g.set(x, y, "█", KEYS[CONE + 4 + (push > 0.5 ? 1 : 0)]); continue; }
      const lit = clamp(0.3 + (1 - dd) * 0.3 * (0.5 + push) - (y - cy) / ry * 0.15 + (Math.sin(dd * 26) > 0.5 ? 0.12 : 0));
      g.set(x, y, lit > 0.5 ? "▓" : "█", KEYS[CONE + Math.min(5, Math.floor(lit * 6))]);
    }
  };
  return (t) => {
    const beat = (t * BPM) / 60, ph = beat % 1, bar = Math.floor(beat / 4);
    const kick = Math.exp(-ph * 6);
    // night sky with fog
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = clamp(0.25 + (fbm(x * 0.05 + t * 0.12, y * 0.12, 3, 3) - 0.5) * 0.6 + (y / rows) * 0.25);
      g.set(x, y, v > 0.45 ? "▒" : "░", KEYS[SKY + Math.min(4, Math.floor(v * 5))]);
    }
    // lasers fanning from behind the crowd
    const lc = (bar % 3) * 2;
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + Math.sin(t * 0.8 + k * 0.6) * 0.9 + (k - 2.5) * 0.12;
      const ox = 72, oy = 24;
      for (let r = 2; r < 70; r += 0.5) {
        const x = ox + Math.cos(a) * r * 2, y = oy + Math.sin(a) * r;
        if (!g.inside(x, y)) break;
        g.set(x, y, r < 20 ? "█" : "▓", KEYS[LAS + lc + (r > 30 ? 1 : 0)]);
      }
    }
    // line array hanging from a truss
    for (let x = 48; x < cols; x++) { g.set(x, 0, "═", KEYS[MET]); g.set(x, 1, x % 2 ? "╱" : "╲", KEYS[MET]); }
    g.vline(66, 2, 3, "║", KEYS[MET + 1]);
    for (let i = 0; i < 7; i++) {
      const y = 4 + i * 2, off = Math.round((i * i) * 0.12);
      const x0 = 57 + off;
      for (let x = x0; x < x0 + 18; x++) { g.set(x, y, "█", KEYS[CAB + 1]); g.set(x, y + 1, (x - x0) % 3 === 1 ? "▪" : "▀", KEYS[(x - x0) % 3 === 1 ? CAB + 4 : CAB + 2]); }
      g.set(x0, y, "▐", KEYS[CAB + 3]); g.set(x0 + 17, y, "▌", KEYS[CAB + 3]);
    }
    // the stack
    for (const [x0, y0, w, h, kind] of CABS) {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
        const edge = y === y0 || x === x0 || x === x0 + w - 1;
        g.set(x, y, edge ? "█" : "▓", KEYS[CAB + (edge ? 2 : 0)]);
      }
      g.text(x0, y0 + h - 1, "▀".repeat(w), KEYS[CAB + 3]);
      if (kind === 0) cone(x0 + w / 2 - 0.5, y0 + h / 2 - 0.5, 8.6, 3.9, kick);
      else if (kind === 1) { cone(x0 + 5.5, y0 + 3, 4.2, 2.2, kick * 0.6); cone(x0 + w - 6.5, y0 + 3, 4.2, 2.2, kick * 0.6); }
      else {
        for (let y = y0 + 1; y < y0 + h - 1; y++) {
          const k = (y - y0 - 1) / (h - 3);
          const hw = 2 + k * 5;
          for (let x = Math.round(x0 + w / 2 - hw); x <= Math.round(x0 + w / 2 + hw); x++) g.set(x, y, Math.abs(x - (x0 + w / 2)) > hw - 1 ? "█" : "▒", KEYS[Math.abs(x - (x0 + w / 2)) > hw - 1 ? CAB + 3 : CONE + 1]);
        }
      }
      g.set(x0 + 1, y0 + 1, "●", KEYS[MET]); g.set(x0 + w - 2, y0 + 1, "●", KEYS[MET]);
      if (kind === 1) g.set(x0 + w / 2, y0 + 1, "●", kick > 0.6 ? KEYS[UI] : KEYS[UI + 1]);
    }
    g.text(4, 35, "MAIN L   ·   4x SUB   ·   CH 1-2   ·   LIMIT", KEYS[MET]);
    // shock rings from the subs on each kick
    if (kick > 0.15) {
      const r = (1 - kick) * 9 + 9.5;
      for (const [cx, cy] of [[13, 21], [35, 21], [13, 30], [35, 30]]) for (let a = -0.9; a <= 0.9; a += 0.05) {
        const x = cx + Math.cos(a) * r * 2.4 + 0, y = cy + Math.sin(a) * r * 0.5;
        if (x > 46 && x < cols) g.set(x, y, "·", KEYS[CONE + 5]);
      }
    }
    // stage wash behind the crowd
    for (let y = 26; y < rows; y++) for (let x = 47; x < cols; x++) {
      const v = clamp(0.8 - (y - 26) * 0.06 + (fbm(x * 0.1 + t * 0.3, y * 0.3, 2, 5) - 0.5) * 0.5 + kick * 0.15);
      g.set(x, y, v > 0.55 ? "▓" : "▒", KEYS[LAS + lc + (v > 0.6 ? 0 : 1)]);
    }
    // crowd at the barrier
    for (const [x, p, hands] of crowd) {
      const jump = Math.max(0, Math.sin((beat + p * 0.3) * TAU)) > 0.7 ? 1 : 0;
      const top = 29 - jump + (p > 0.6 ? 1 : 0);
      for (let y = top; y < rows; y++) for (let k = -2; k <= 2; k++) if (y > top + 1 || Math.abs(k) < 2) g.set(x + k, y, "█", KEYS[CROWD]);
      g.set(x - 1, top, "▄", KEYS[CROWD]); g.set(x + 1, top, "▄", KEYS[CROWD]); g.set(x, top, "█", KEYS[CROWD]);
      if (hands) { g.line(x - 2, top + 2, x - 3, top - 3 - jump, "█", KEYS[CROWD]); g.line(x + 2, top + 2, x + 3, top - 3 - jump, "█", KEYS[CROWD]); }
    }
    // confetti
    for (const [x0, off, sp, c, w] of conf) {
      const fy = ((t * 0.12 * sp + off) % 1) * (rows + 4) - 2;
      const x = x0 + Math.sin(t * 1.5 + w) * 3;
      if (x > 46) g.set(x, fy, Math.floor(t * 4 + w) % 2 ? "▪" : "■", KEYS[CONF + c]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"graphic-eq-peak-hold":()=>{
/* graphic-eq-peak-hold: a rack graphic equaliser, LED bars bouncing to a beat with peak hold markers that hang and fall. */
const { Grid, palette, gradient, KEYS, noise2, clamp, fbm }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const PANEL = add(gradient(["#0e1014", "#1a1d24", "#262a33", "#353a45"], 5));
const LIT = add(gradient(["#1fd65a", "#5ff05a", "#b8f03a", "#f0e03a", "#ffb030", "#ff6a30", "#ff2e3a"], 20));
const DIM = add(gradient(["#0c2a16", "#1c2e12", "#33300e", "#3a1c12", "#3a0e14"], 20));
const UI = add(["#e6edf3", "#8b949e", "#484f58", "#ffffff", "#79c0ff", "#ffd84a", "#c8ccd4", "#6a707e"]);

const meta = {
  slug: "graphic-eq-peak-hold",
  name: "Graphic EQ Peak Hold",
  category: "music",
  note: "A rack mounted graphic equaliser whose LED bars jump to a kick, snare and hats while peak hold markers hang at the top and drift back down.",
  tags: ["equaliser", "spectrum", "audio", "led", "hero", "dashboard"],
  cols: 92, rows: 30, fps: 30,
  palette: palette(P),
};

const NB = 26, SEGS = 20, BX = 9, BY = 4;
const FREQ = ["25", "40", "63", "100", "160", "250", "400", "630", "1k", "1k6", "2k5", "4k", "6k3", "10k", "16k"];

function level(b, t) {
  const beat = t * 2.1;
  const ph = beat % 1, bar = Math.floor(beat);
  const kick = Math.exp(-ph * 5) * (bar % 4 === 3 && ph > 0.5 ? 0.6 : 1);
  const sn = bar % 2 ? Math.exp(-ph * 6) : 0;
  const hp = (beat * 2) % 1, hat = Math.exp(-hp * 9);
  const k = b / (NB - 1);
  let v = 0.25 + 0.2 * (1 - k);
  v += kick * Math.exp(-k * 9) * 0.75;
  v += sn * Math.exp(-((k - 0.45) ** 2) * 18) * 0.55;
  v += hat * Math.exp(-((k - 0.85) ** 2) * 30) * 0.45;
  v += (noise2(b * 0.45, t * 3.2, 7) - 0.5) * 0.45;
  v += 0.12 * Math.sin(t * 0.7 + b * 0.4);
  return clamp(v, 0.03, 1);
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.35 + (fbm(x * 0.6, y * 0.05, 2, 3) - 0.5) * 0.5 - y * 0.008);
    bg.push(KEYS[PANEL + Math.min(3, Math.floor(v * 4))]);
  }
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = "░"; g.co[i] = bg[i]; }
    // rack ears and screws
    for (let y = 0; y < rows; y++) { g.set(0, y, "█", KEYS[PANEL + 3]); g.set(1, y, "▓", KEYS[PANEL + 2]); g.set(cols - 1, y, "█", KEYS[PANEL + 3]); g.set(cols - 2, y, "▓", KEYS[PANEL + 2]); }
    for (const y of [2, rows - 3]) { g.set(0, y, "●", KEYS[UI + 7]); g.set(cols - 1, y, "●", KEYS[UI + 7]); }
    g.text(4, 1, "GRAPHIC EQUALISER", KEYS[UI]);
    g.text(23, 1, "26 BAND  ·  STEREO LINK", KEYS[UI + 1]);
    g.text(cols - 19, 1, "PEAK HOLD", KEYS[UI + 5]);
    g.set(cols - 8, 1, "●", Math.floor(t * 2) % 2 ? KEYS[UI + 5] : KEYS[UI + 2]);
    g.hline(3, cols - 4, 2, "─", KEYS[UI + 2]);
    // dB scale
    const DB = ["+12", " +6", "  0", " -6", "-12", "-18", "-24"];
    for (let i = 0; i < DB.length; i++) g.text(3, BY + Math.round(i * (SEGS - 1) / (DB.length - 1)), DB[i], KEYS[UI + 1]);
    for (let b = 0; b < NB; b++) {
      const v = level(b, t);
      let pk = 0;
      for (let k = 0; k < 24; k++) {
        const dt = k * 0.06;
        pk = Math.max(pk, level(b, t - dt) - Math.max(0, dt - 0.5) * 0.9);
      }
      const n = Math.round(v * SEGS), pn = Math.min(SEGS, Math.max(n, Math.round(pk * SEGS)));
      const x = BX + b * 3;
      for (let s = 0; s < SEGS; s++) {
        const y = BY + SEGS - 1 - s;
        const on = s < n;
        const isPk = s === pn - 1 && pn > n;
        const co = on || isPk ? KEYS[LIT + s] : KEYS[DIM + s];
        const ch = isPk ? "▀" : "▄";
        g.set(x, y, ch, isPk ? KEYS[UI + 3] : co);
        g.set(x + 1, y, ch, isPk ? KEYS[UI + 3] : co);
      }
      if (b % 2 === 0) { const lb = FREQ[b / 2] || ""; g.text(x + 1 - Math.floor(lb.length / 2), BY + SEGS + 1, lb, KEYS[UI + 1]); }
    }
    // footer: knobs and readouts
    const fy = rows - 3;
    g.hline(3, cols - 4, fy - 1, "─", KEYS[UI + 2]);
    const knob = (x, lbl, a) => {
      const p = ["/", "-", "\\", "|"][Math.floor(((a % 1) + 1) % 1 * 4)];
      g.text(x, fy, "(" + p + ")", KEYS[UI + 6]); g.text(x + 4, fy, lbl, KEYS[UI + 1]);
    };
    knob(4, "INPUT", 0.12); knob(16, "RANGE 12", 0.3); knob(31, "OUTPUT", 0.2);
    const lv = level(2, t), rv = level(4, t + 0.1);
    g.text(46, fy, "L", KEYS[UI]); g.text(46, fy + 1, "R", KEYS[UI]);
    for (let i = 0; i < 24; i++) {
      g.set(48 + i, fy, i < lv * 24 ? "■" : "·", i < lv * 24 ? KEYS[LIT + Math.floor(i * 0.8)] : KEYS[UI + 2]);
      g.set(48 + i, fy + 1, i < rv * 24 ? "■" : "·", i < rv * 24 ? KEYS[LIT + Math.floor(i * 0.8)] : KEYS[UI + 2]);
    }
    g.text(cols - 17, fy, "BYPASS", KEYS[UI + 1]); g.set(cols - 10, fy, "●", KEYS[UI + 2]);
    g.text(cols - 17, fy + 1, "LINK", KEYS[UI + 1]); g.set(cols - 10, fy + 1, "●", KEYS[UI + 4]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"guitar-fretting-hand":()=>{
/* guitar-fretting-hand: an acoustic guitar neck, a hand fretting chord shapes while the strummed strings vibrate. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#06070a", "#0e1016", "#181a24", "#22242e"], 4));
const ROSE = add(gradient(["#1a0c08", "#2a140c", "#3a1e12", "#4a2818"], 4));
const SPRUCE = add(gradient(["#8a5a2a", "#b8823e", "#d8a456", "#ecc47a"], 5));
const MET = add(["#5a5e68", "#a8b0bc", "#e8eef4", "#c89a5a", "#e8c07a", "#7a5a2a"]);
const SKIN = add(gradient(["#6a3a26", "#a05c3c", "#c8805a", "#e6a27c", "#f6c4a0"], 5));
const UI = add(["#f2e6c8", "#3a2010", "#0a0604", "#ffd84a", "#e6edf3", "#8b949e"]);

const meta = {
  slug: "guitar-fretting-hand",
  name: "Guitar Fretting Hand",
  category: "music",
  note: "A hand moves between chord shapes on an acoustic guitar neck while a pick strums and the strings blur as they vibrate.",
  tags: ["guitar", "chords", "strings", "acoustic", "hero", "wallpaper"],
  cols: 108, rows: 30, fps: 30,
  palette: palette(P),
};

const NUT = 10, LSC = 96, BRIDGE = 104, SY = [9, 11, 13, 15, 17, 19];
const fx = (n) => NUT + LSC * (1 - Math.pow(2, -n / 12));
// fingers: [fret, string] for index, middle, ring (null = not used)
const CHORDS = [
  { name: "C", f: [[1, 4], [2, 2], [3, 1]], mute: [0] },
  { name: "Am", f: [[1, 4], [2, 2], [2, 3]], mute: [0] },
  { name: "D", f: [[2, 3], [2, 5], [3, 4]], mute: [0, 1] },
  { name: "G", f: [[2, 1], [3, 0], [3, 5]], mute: [] },
];
const PAT = [0, 1, 1.5, 2.5, 3, 3.5]; // strum beats in a bar
const BPM = 96;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bodyL = (y) => 64 + 7 * ((y - 14) / 14) ** 2 + (Math.abs(y - 14) > 9 ? 2 : 0);
  const base = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let ch = "▒", co;
    if (x >= bodyL(y) && y >= 0 && y < rows) {
      const grain = fbm(x * 0.02, y * 0.9, 2, 8);
      const v = clamp(0.45 + (grain - 0.5) * 0.8 - (x - bodyL(y) < 1.5 ? 0.4 : 0) - Math.abs(y - 14) * 0.015);
      const hole = Math.hypot((x - 84) / 9, (y - 14) / 4.6);
      if (hole < 1) { ch = "█"; co = KEYS[UI + 2]; }
      else if (hole < 1.3) { ch = hole < 1.12 ? "▓" : "█"; co = hole < 1.12 ? KEYS[UI + 1] : KEYS[MET + 5]; }
      else { ch = v > 0.55 ? "█" : "▓"; co = KEYS[SPRUCE + Math.min(4, Math.floor(v * 5))]; }
      if (x >= BRIDGE - 1 && x <= BRIDGE + 1 && y >= 7 && y <= 21) { ch = "█"; co = KEYS[ROSE]; }
    } else if (y >= 7 && y <= 21 && x >= NUT - 1) {
      const v = clamp(0.4 + (fbm(x * 0.05, y * 0.7, 2, 5) - 0.5) * 0.7);
      ch = y === 7 || y === 21 ? "█" : "▓";
      co = y === 7 || y === 21 ? KEYS[UI] : KEYS[ROSE + Math.min(3, Math.floor(v * 4))];
    } else if (x < NUT - 1 && y >= 5 && y <= 23) {
      ch = "█"; co = KEYS[ROSE + 1 + ((x + y) % 2)];
      if (x > 1 && x < NUT - 2 && (y === 6 || y === 22)) { ch = "●"; co = KEYS[MET + 1]; }
    } else {
      const v = clamp(0.35 + (fbm(x * 0.06, y * 0.12, 3) - 0.5) * 0.6);
      co = KEYS[BG + Math.min(3, Math.floor(v * 4))];
      ch = v > 0.45 ? "▒" : "░";
    }
    base.push([ch, co]);
  }
  return (t) => {
    for (let i = 0; i < base.length; i++) { g.ch[i] = base[i][0]; g.co[i] = base[i][1]; }
    // frets and inlays
    for (let n = 1; n <= 13; n++) {
      const x = Math.round(fx(n));
      if (x >= bodyL(14)) break;
      g.vline(x, 8, 20, "│", KEYS[MET + 1]);
      if ([3, 5, 7, 9].includes(n)) g.set((fx(n) + fx(n - 1)) / 2, 14, "●", KEYS[UI]);
      if (n === 12) { g.set((fx(12) + fx(11)) / 2, 12, "●", KEYS[UI]); g.set((fx(12) + fx(11)) / 2, 16, "●", KEYS[UI]); }
    }
    g.vline(NUT - 1, 7, 21, "█", KEYS[UI]);
    const beat = (t * BPM) / 60, bar = Math.floor(beat / 4), inBar = beat - bar * 4;
    const ci = bar % CHORDS.length, prev = CHORDS[(ci + CHORDS.length - 1) % CHORDS.length], ch = CHORDS[ci];
    const k = smooth(clamp(inBar / 0.5));
    // last strum
    let last = -1;
    for (let i = 0; i < PAT.length; i++) if (PAT[i] <= inBar) last = i;
    const sAge = last < 0 ? 10 : ((inBar - PAT[last]) * 60) / BPM;
    const up = last >= 0 && PAT[last] % 1 !== 0;
    const fretOf = (s) => { let f = 0; for (const [fr, st] of ch.f) if (st === s) f = Math.max(f, fr); return f; };
    // strings
    for (let s = 0; s < 6; s++) {
      const y = SY[s], thick = s < 3;
      const muted = ch.mute.includes(s);
      const xa = fx(fretOf(s)), order = up ? 5 - s : s;
      const age = sAge - order * 0.012;
      const amp = age < 0 ? 0 : (muted ? 0.15 : 1) * Math.exp(-age * 2.2);
      for (let x = NUT; x <= BRIDGE - 2; x++) {
        let c = thick ? "━" : "─", co = thick ? KEYS[MET + 4] : KEYS[MET + 1];
        if (x > xa && amp > 0.05) {
          const env = Math.sin((Math.PI * (x - xa)) / (BRIDGE - xa));
          const d = amp * env * Math.cos(t * (60 + s * 17) + x * 0.02);
          if (d > 0.3) c = "▔"; else if (d < -0.3) c = "▁";
          if (amp * env > 0.45) { g.set(x, y - 1, "░", thick ? KEYS[MET + 5] : KEYS[MET]); g.set(x, y + 1, "░", thick ? KEYS[MET + 5] : KEYS[MET]); }
          co = thick ? KEYS[MET + 4] : KEYS[MET + 2];
        }
        g.set(x, y, c, co);
      }
      if (muted) g.set(NUT - 3, y, "×", KEYS[UI + 3]);
    }
    // fretting hand: palm below the neck, fingers reaching up to the strings
    const pos = (fr, st) => [Math.round((fx(fr) * 3 + fx(fr - 1)) / 4) - 1, SY[st]];
    const fingers = [0, 1, 2].map((i) => {
      const a = pos(...prev.f[i]), b = pos(...ch.f[i]);
      const lift = Math.sin(k * Math.PI) * 2;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + lift];
    });
    for (let i = 1; i < 3; i++) if (fingers[i][0] < fingers[i - 1][0] + 3) fingers[i][0] = fingers[i - 1][0] + 3;
    const pinky = [fingers[2][0] + 4, 22];
    fingers.push(pinky);
    const hx = (fingers[0][0] + fingers[2][0]) / 2;
    for (let y = 23; y < rows; y++) for (let x = Math.round(hx - 9); x <= Math.round(hx + 9); x++) {
      const dx = (x - hx) / (9 - (y - 23) * 0.3), dy = (y - 23) / 7;
      if (dx * dx + dy * dy * 0.3 > 1) continue;
      const v = clamp(0.7 - Math.abs(dx) * 0.4 - dy * 0.4);
      g.set(x, y, "█", KEYS[SKIN + Math.min(4, Math.floor(v * 5))]);
    }
    fingers.forEach(([fxp, fy], i) => {
      const x0 = Math.round(fxp), top = Math.round(fy);
      for (let y = top; y <= 24; y++) {
        const shade = y === top ? 4 : (y - top) % 4 === 2 ? 1 : 3;
        g.set(x0, y, y === top ? "▄" : "█", KEYS[SKIN + shade]);
        g.set(x0 + 1, y, y === top ? "▄" : "█", KEYS[SKIN + Math.max(0, shade - 1)]);
        g.set(x0 - 1, y, "▐", KEYS[SKIN]);
      }
      if (i < 3) g.set(x0, top - 1, "▄", KEYS[SKIN + 3]);
    });
    // thumb over the top edge
    for (let x = Math.round(hx - 3); x <= Math.round(hx + 1); x++) { g.set(x, 6, "▄", KEYS[SKIN + 3]); g.set(x, 7, "█", KEYS[SKIN + 2]); }
    // pick: sweeps across the strings at the sound hole on each strum
    const sweep = clamp(sAge / 0.09);
    const py = up ? 21 - sweep * 14 : 7 + sweep * 14;
    const pxp = 90;
    g.text(pxp, Math.round(py) - 1, "▄█▄", KEYS[UI + 3]); g.text(pxp, Math.round(py), "▀█▀", KEYS[UI + 3]); g.set(pxp + 1, Math.round(py) + 1, "▀", KEYS[UI + 3]);
    for (let x = pxp + 3; x < pxp + 9; x++) { g.set(x, Math.round(py) - 1, "█", KEYS[SKIN + 3]); g.set(x, Math.round(py), "█", KEYS[SKIN + 2]); }
    // chord name tag
    g.fill(1, 0, 22, 3, " ", KEYS[UI + 4]);
    g.text(2, 1, "CHORD", KEYS[UI + 5]);
    g.text(8, 1, (ch.name + "  ").slice(0, 3), KEYS[UI + 3]);
    g.text(12, 1, up ? "↑ UP" : "↓ DOWN", KEYS[UI + 4]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"headphones-sound-waves":()=>{
/* headphones-sound-waves: a pair of over-ear headphones with sound rings rolling out of the cups and a waveform playing between them. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#0a0618", "#1a0e36", "#2a1458", "#3e1a6e", "#56207a"], 6));
const SHELL = add(gradient(["#5a0e2a", "#a01a44", "#e0305e", "#ff6a8a", "#ffb0c4"], 6));
const PAD = add(gradient(["#08080c", "#16161e", "#262632", "#3a3a4a"], 4));
const MET = add(gradient(["#4a4e58", "#8a909e", "#c8ccd4", "#f0f4f8"], 4));
const RING = add(["#3ad8ff", "#5aa0ff", "#8a6aff", "#c85aff", "#ff5ad8"]);
const WAVE = add(["#7affc8", "#3ad8ff", "#ffffff"]);

const meta = {
  slug: "headphones-sound-waves",
  name: "Headphones Sound Waves",
  category: "music",
  note: "Glossy over-ear headphones float in a violet glow, sound rings rolling out of each cup while a waveform plays across the space between them.",
  tags: ["headphones", "audio", "listening", "podcast", "hero", "wallpaper"],
  cols: 84, rows: 32, fps: 30,
  palette: palette(P),
};

const CX = 42, CY = 18, BRX = 27, BRY = 15;
const CUPS = [[15, 21], [69, 21]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const sky = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.2 + Math.exp(-Math.hypot((x - CX) / 40, (y - 18) / 16)) * 0.55 + (fbm(x * 0.06, y * 0.12, 3, 1) - 0.5) * 0.35);
    sky.push(KEYS[SKY + Math.min(5, Math.floor(v * 6))]);
  }
  return (t) => {
    for (let i = 0; i < sky.length; i++) { g.ch[i] = "░"; g.co[i] = sky[i]; }
    const beat = (t * 100) / 60, ph = beat % 1, kick = Math.exp(-ph * 5);
    // sound rings out of each cup
    for (let k = 0; k < 6; k++) {
      const age = (beat * 0.5 + k / 6) % 1;
      const r = 7 + age * 26;
      CUPS.forEach(([cx, cy], side) => {
        for (let a = -1.25; a <= 1.25; a += 0.025) {
          const x = side ? cx + Math.cos(a) * r : cx - Math.cos(a) * r;
          const y = cy + Math.sin(a) * r * 0.5;
          if (g.get(x, y) !== "░") continue;
          g.set(x, y, age < 0.35 ? "█" : age < 0.65 ? "▓" : "▒", KEYS[RING + Math.min(4, Math.floor(age * 5))]);
        }
      });
    }
    // waveform between the cups
    for (let x = 25; x <= 59; x++) {
      const env = Math.sin(((x - 25) / 34) * Math.PI);
      const v = env * (Math.sin(x * 0.55 - t * 9) * 0.6 + Math.sin(x * 1.3 - t * 15) * 0.25 + (noise2(x * 0.3, t * 4) - 0.5) * 0.6) * (0.6 + kick * 0.6);
      const h = Math.round(Math.abs(v) * 6);
      for (let q = -h; q <= h; q++) g.set(x, 21 - q, Math.abs(q) === h && h > 0 ? (q < 0 ? "▀" : "▄") : "█", Math.abs(q) > 3 ? KEYS[WAVE + 2] : Math.abs(q) > 1 ? KEYS[WAVE + 1] : KEYS[WAVE]);
    }
    // headband
    for (let a = Math.PI * 1.04; a <= Math.PI * 1.96; a += 0.004) {
      const x = CX + Math.cos(a) * BRX * 0.95, y = CY + Math.sin(a) * BRY;
      const lit = clamp(0.5 - Math.cos(a) * 0.3);
      g.set(x, y - 1, "▄", KEYS[SHELL + Math.min(5, Math.floor(lit * 6) + 1)]);
      g.set(x, y, "█", KEYS[SHELL + Math.min(5, Math.floor(lit * 6))]);
      g.set(x, y + 1, "█", KEYS[PAD + 2]);
      g.set(x, y + 2, "▀", KEYS[PAD + 1]);
    }
    // sliders
    for (const [cx] of CUPS) for (let y = 10; y <= 14; y++) { g.set(cx - 1, y, "█", KEYS[MET + 2]); g.set(cx, y, "█", KEYS[MET + 1]); g.set(cx + 1, y, "▌", KEYS[MET]); }
    // cups
    CUPS.forEach(([cx, cy], side) => {
      for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 9; x <= cx + 9; x++) {
        const dx = (x - cx) / 8.5, dy = (y - cy) / 7.2;
        const d = Math.pow(Math.abs(dx), 3) + Math.pow(Math.abs(dy), 3);
        if (d > 1) continue;
        const inner = side ? dx < -0.55 : dx > 0.55;
        if (inner) { g.set(x, y, "█", KEYS[PAD + Math.min(3, Math.floor((1 - d) * 3 + 0.5))]); continue; }
        const lit = clamp(0.55 - dx * 0.25 - dy * 0.3 + (1 - d) * 0.25 + (d > 0.8 ? -0.25 : 0));
        g.set(x, y, lit > 0.75 ? "▓" : "█", KEYS[SHELL + Math.min(5, Math.floor(lit * 6))]);
      }
      // logo-free accent ring and a pulsing LED
      const ox = side ? cx + 2 : cx - 2;
      for (let a = 0; a < TAU; a += 0.1) g.set(ox + Math.cos(a) * 4, cy + Math.sin(a) * 2.2, "·", KEYS[SHELL + 4]);
      g.set(ox, cy, "●", kick > 0.5 ? KEYS[WAVE] : KEYS[SHELL + 1]);
    });
    // cable from the left cup
    for (let y = 28; y < rows; y++) g.set(13 + Math.round(Math.sin(y * 0.6 + t) * 0.6), y, "█", KEYS[PAD + 2]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"marching-snare-drum":()=>{
/* marching-snare-drum: a parade drummer marching in step, sticks beating a paradiddle on a roped drum as the street rolls past. */
const { Grid, palette, gradient, KEYS, fbm, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SKY = add(gradient(["#3a8ad8", "#6aaee8", "#9ad0f4", "#c8e8fa"], 4));
const BLDG = add(["#d8b890", "#c89a70", "#a87a58", "#e8d0b0", "#5a7a9a"]);
const ROAD = add(gradient(["#3a3638", "#5a5456", "#7a7274", "#9a9294"], 4));
const DRUM = add(["#c8202e", "#8a1420", "#ff4a50", "#f4f0e6", "#d8d2c4", "#e8b830", "#a87a10", "#fff0a0"]);
const UNI = add(["#1a2a6a", "#2a3e9a", "#f4f4f0", "#e8b830", "#0e1640", "#d8342e", "#ffffff"]);
const SKIN = add(["#e6a27c", "#c8805a"]);
const FLAG = add(["#ff4a4a", "#ffd23a", "#3aa8ff", "#5ad87a", "#ff8ad8"]);
const WOOD = add(["#8a5420", "#5a3410", "#fff4e0"]);

const meta = {
  slug: "marching-snare-drum",
  name: "Marching Snare Drum",
  category: "music",
  note: "A parade drummer marches in step under bunting, sticks beating a paradiddle on a roped drum with ripples on the head while the street rolls past.",
  tags: ["drum", "parade", "marching band", "percussion", "rhythm", "hero"],
  cols: 84, rows: 34, fps: 30,
  palette: palette(P),
};

const BPM = 112, STK = "LRLLRLRR";
const DCX = 42, DTY = 18, DRX = 15, DRY = 2.6, DBY = 26;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const hitTimes = (side, t) => {
    // returns [since last hit, until next hit] for this stick, in sixteenths
    const s16 = (t * BPM) / 60 * 4;
    const i = Math.floor(s16);
    let back = 0, fwd = 1;
    for (let k = 0; k < 8; k++) if (STK[(((i - k) % 8) + 8) % 8] === side) { back = s16 - (i - k); break; }
    for (let k = 1; k <= 8; k++) if (STK[(((i + k) % 8) + 8) % 8] === side) { fwd = i + k - s16; break; }
    return [back, fwd];
  };
  return (t) => {
    const beat = (t * BPM) / 60;
    const scroll = t * 9;
    // sky, buildings and bunting
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y < 24) {
        const wx = x + scroll * 0.4;
        const bi = Math.floor(wx / 14), bh = 6 + ((bi * 7) % 5) * 2;
        if (y > 24 - bh - 6) {
          const win = (Math.floor(wx) % 14) % 4 === 2 && y % 3 === 1 && y < 22;
          g.set(x, y, win ? "▪" : "█", KEYS[BLDG + (win ? 4 : bi % 4)]);
        } else g.set(x, y, "█", KEYS[SKY + Math.min(3, Math.floor((y / 18) * 4))]);
      } else {
        const v = clamp(0.5 + (fbm((x + scroll) * 0.15, y * 0.5, 2) - 0.5) * 0.6);
        const stone = ((Math.floor(x + scroll) % 4) === 0) || y % 2 === 0;
        g.set(x, y, stone ? "▄" : "█", KEYS[ROAD + Math.min(3, Math.floor(v * 4)) - (stone ? 1 : 0) + (stone && v < 0.25 ? 1 : 0)]);
      }
    }
    for (let x = 0; x < cols; x++) {
      const y = 2 + Math.round(Math.sin(((x + scroll * 0.4) / 28) * Math.PI) ** 2 * 3);
      g.set(x, y, "─", KEYS[UNI + 2]);
      if (Math.floor(x + scroll * 0.4) % 4 === 0) { const c = KEYS[FLAG + (Math.floor((x + scroll * 0.4) / 4) % 5)]; g.set(x, y + 1, "▼", c); g.set(x - 1, y + 1, "█", c); g.set(x + 1, y + 1, "█", c); }
    }
    // legs marching in step
    const step = Math.sin(beat * Math.PI);
    for (const [lx, sgn] of [[37, 1], [46, -1]]) {
      const lift = Math.max(0, step * sgn) * 3;
      for (let y = DBY; y <= 31 - Math.round(lift); y++) for (let k = 0; k < 4; k++) g.set(lx + k, y, "█", KEYS[UNI + (k === 3 ? 4 : 0)]);
      g.set(lx + 1, DBY, "█", KEYS[UNI + 5]);
      const fy = 32 - Math.round(lift);
      g.text(lx - 1, fy, "▄████", KEYS[UNI + 4]);
      g.text(lx - 1, fy + 1, "▀▀▀▀▀", KEYS[UNI + 4]);
    }
    // torso and head
    for (let y = 9; y < DTY; y++) for (let x = 31; x <= 53; x++) {
      const edge = x === 31 || x === 53;
      g.set(x, y, "█", KEYS[UNI + (edge ? 0 : 1)]);
    }
    for (let k = 0; k < 9; k++) { g.set(33 + k * 2, 9 + k, "█", KEYS[UNI + 2]); g.set(51 - k * 2, 9 + k, "█", KEYS[UNI + 2]); }
    for (let y = 10; y < DTY; y += 2) g.set(42, y, "●", KEYS[UNI + 3]);
    g.text(30, 9, "▄▄▄", KEYS[UNI + 3]); g.text(52, 9, "▄▄▄", KEYS[UNI + 3]);
    for (let y = 5; y <= 8; y++) for (let x = 38; x <= 46; x++) g.set(x, y, "█", KEYS[SKIN + (x > 44 ? 1 : 0)]);
    g.set(40, 6, "●", KEYS[UNI + 4]); g.set(44, 6, "●", KEYS[UNI + 4]);
    g.text(41, 8, "▄▄▄", KEYS[DRUM + 1]);
    // tall hat with plume
    for (let y = 0; y <= 4; y++) for (let x = 37; x <= 47; x++) g.set(x, y, "█", KEYS[UNI + (y === 4 ? 3 : 4)]);
    g.text(37, 4, "▀▀▀▀▀▀▀▀▀▀▀", KEYS[UNI + 3]); g.set(42, 2, "◆", KEYS[UNI + 3]);
    const pl = Math.sin(beat * Math.PI) * 0.8;
    for (let y = 0; y < 3; y++) g.set(48 + Math.round(pl * (3 - y) * 0.5), y, "█", KEYS[UNI + 6]);
    // drum shell with zigzag ropes
    for (let y = Math.floor(DTY - DRY); y <= DBY + 2; y++) for (let x = DCX - DRX - 1; x <= DCX + DRX + 1; x++) {
      const u = (x - DCX) / DRX;
      if (Math.abs(u) > 1) continue;
      const curve = Math.sqrt(1 - u * u) * DRY;
      const top = DTY + curve, bot = DBY + curve;
      if (y < DTY - curve) continue;
      if (y <= top - 0.01 && y >= DTY - curve) {
        g.set(x, y, "█", KEYS[DRUM + 3]);
        continue;
      }
      if (y > bot + 0.8) continue;
      const lit = clamp(0.6 - u * 0.4);
      let co = KEYS[DRUM + (lit > 0.6 ? 2 : lit > 0.35 ? 0 : 1)], ch = "█";
      if (y - top < 1.2 || bot - y < 1) co = KEYS[DRUM + (u < 0 ? 7 : 5)];
      const span = (DBY - DTY);
      const ph = ((x + 40) % 10) / 10, yy = (y - top) / span;
      if (yy > 0.12 && yy < 0.88 && Math.abs((ph < 0.5 ? ph * 2 : 2 - ph * 2) - (yy - 0.12) / 0.76) < 0.14) { ch = "█"; co = KEYS[DRUM + 4]; }
      g.set(x, y, ch, co);
    }
    // drumhead rim
    for (let a = 0; a < TAU; a += 0.04) g.set(DCX + Math.cos(a) * DRX, DTY + Math.sin(a) * DRY, "█", KEYS[DRUM + 5]);
    // ripples
    for (const [side, hx] of [["L", 37], ["R", 47]]) {
      const [since] = hitTimes(side, t);
      if (since < 2) {
        const r = since * 3.5;
        for (let a = 0; a < TAU; a += 0.08) {
          const x = hx + Math.cos(a) * r * 1.6, y = DTY + Math.sin(a) * r * 0.35;
          if (Math.hypot((x - DCX) / DRX, (y - DTY) / DRY) < 0.92) g.set(x, y, "░", KEYS[DRUM + 4]);
        }
      }
    }
    // sticks and gloved hands
    for (const [side, sx, hx] of [["L", 30, 37], ["R", 54, 47]]) {
      const [since, until] = hitTimes(side, t);
      const lift = clamp(Math.min(since, until) * 0.8);
      const tipY = DTY - lift * 7, tipX = hx + (side === "L" ? -1 : 1) * lift * 2;
      const handX = sx, handY = 15 - lift * 2;
      g.line(handX, handY, tipX, tipY, "█", KEYS[WOOD]); g.line(handX, handY - 1, tipX, tipY - 1, "▄", KEYS[WOOD + 1]);
      g.set(tipX, tipY, "●", KEYS[WOOD + 2]);
      g.text(Math.round(handX) - 1, Math.round(handY), "███", KEYS[UNI + 6]);
      g.text(Math.round(handX) - 1, Math.round(handY) + 1, "▀▀▀", KEYS[UNI + 2]);
      if (since < 0.6) { g.set(tipX - 2, tipY - 1, "\\", KEYS[DRUM + 7]); g.set(tipX + 2, tipY - 1, "/", KEYS[DRUM + 7]); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"modular-synth-patch":()=>{
/* modular-synth-patch: a two row modular synth rack, patch cables swaying between jacks while LEDs step and blink. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const RACK = add(gradient(["#08090c", "#14161b", "#20232a"], 3));
const PAN = add(["#2a2d34", "#d8d0bc", "#14151a", "#3a4a5a", "#5a3a2a", "#c8ccd4"]);
const INK = add(["#e6edf3", "#2a2620", "#8b949e", "#f2e6c8"]);
const MET = add(["#7a808c", "#c8ccd4", "#3a3e48", "#e8eef4"]);
const CAB = add(["#ff4a5a", "#ffb02a", "#3ad0ff", "#7aff5a", "#d25aff", "#ffe84a"]);
const CABD = add(["#8a1a2a", "#8a5a10", "#1a6a8a", "#3a8a2a", "#6a2a8a", "#8a7a1a"]);
const LED = add(["#ff3a3a", "#5a1414", "#3aff6a", "#145a24", "#ffd84a", "#5a4a14"]);

const meta = {
  slug: "modular-synth-patch",
  name: "Modular Synth Patch",
  category: "music",
  note: "A two row modular synth rack with coloured patch cables swaying between jacks, a step sequencer walking its LEDs and one cable being re-patched every few seconds.",
  tags: ["synth", "modular", "patch", "electronic", "hero", "wallpaper"],
  cols: 110, rows: 34, fps: 30,
  palette: palette(P),
};

// [title, width, panel colour, knob rows, jack count]
const ROW1 = [["CLOCK", 9, 2], ["SEQ 8", 18, 0], ["VCO 1", 11, 1], ["VCO 2", 11, 1], ["NOISE", 8, 4], ["MIXER", 11, 0], ["VCF", 11, 3], ["ENV", 10, 2], ["LFO", 9, 4]];
const ROW2 = [["VCA", 10, 0], ["S+H", 9, 2], ["DELAY", 14, 3], ["SPRING", 12, 4], ["MULT", 7, 2], ["QUANT", 10, 1], ["SCOPE", 18, 2], ["OUTPUT", 14, 0]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const mods = [];
  const jacks = [];
  const place = (list, y0) => {
    let x = 2;
    for (const [name, w, pc] of list) {
      const m = { name, x, y: y0, w, h: 14, pc, jacks: [] };
      // jacks along the lower part
      const per = Math.max(1, Math.floor((w - 2) / 3));
      for (let r = 0; r < 2; r++) for (let j = 0; j < per; j++) {
        const jx = x + 1 + j * 3 + 1, jy = y0 + 10 + r * 2;
        m.jacks.push(jacks.length); jacks.push([jx, jy]);
      }
      mods.push(m); x += w + 1;
    }
  };
  place(ROW1, 1); place(ROW2, 18);
  const J = (mi, k) => mods[mi].jacks[k % mods[mi].jacks.length];
  // cables: [jackA, jackB, colour, sag]
  const CABLES = [
    [J(0, 0), J(1, 2), 0, 4], [J(1, 6), J(2, 1), 1, 5], [J(2, 4), J(5, 0), 2, 6], [J(3, 3), J(5, 1), 3, 5],
    [J(5, 5), J(6, 0), 4, 4], [J(6, 4), J(9, 1), 5, 9], [J(7, 2), J(9, 0), 0, 8], 
    [J(9, 3), J(16, 0), 3, 7], [J(14, 1), J(15, 6), 4, 5],
  ];
  const REPATCH = [J(12, 0), J(12, 4), J(13, 1), J(11, 5)];
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) bg.push(KEYS[RACK + Math.min(2, Math.floor(clamp(0.3 + (fbm(x * 0.1, y * 0.2, 2) - 0.5) * 0.6) * 3))]);
  const panelTex = mods.map((m) => {
    const a = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) a.push("█");
    return a;
  });
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = "░"; g.co[i] = bg[i]; }
    // rails
    for (const ry of [0, 15, 17, 32]) for (let x = 0; x < cols; x++) g.set(x, ry, x % 6 === 3 ? "○" : "▀", x % 6 === 3 ? KEYS[MET + 2] : KEYS[MET]);
    const step = Math.floor(t * 4) % 8, clk = (t * 4) % 1 < 0.3;
    const lfo = (Math.sin(t * TAU * 0.6) + 1) / 2;
    mods.forEach((m, mi) => {
      const light = m.pc === 1;
      const pc = KEYS[PAN + m.pc], ink = light ? KEYS[INK + 1] : KEYS[INK];
      const tex = panelTex[mi];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) g.set(m.x + x, m.y + y, tex[y * m.w + x], pc);
      g.set(m.x, m.y, "▪", KEYS[MET + 1]); g.set(m.x + m.w - 1, m.y + m.h - 1, "▪", KEYS[MET + 1]);
      g.text(m.x + Math.floor((m.w - m.name.length) / 2), m.y + 1, m.name, ink);
      // knobs
      const nk = Math.max(1, Math.floor((m.w - 1) / 4));
      for (let r = 0; r < 2; r++) for (let k = 0; k < nk; k++) {
        const kx = m.x + 1 + k * 4, ky = m.y + 3 + r * 3;
        if (m.name === "SEQ 8" && r === 0) continue;
        const ang = ((mi * 0.37 + k * 0.21 + r * 0.5) % 1) + (m.name === "VCF" && r === 0 && k === 0 ? 0.2 * Math.sin(t * 0.7) : 0);
        g.text(kx, ky, "(" + ["\\", "|", "/", "-"][Math.floor(((ang % 1) + 1) % 1 * 4)] + ")", light ? KEYS[INK + 1] : KEYS[MET + 1]);
      }
      if (m.name === "SEQ 8") for (let s = 0; s < 8; s++) {
        g.set(m.x + 2 + s * 2, m.y + 3, "●", s === step ? KEYS[LED] : KEYS[LED + 1]);
        const h = [3, 5, 2, 6, 4, 1, 5, 3][s];
        for (let q = 0; q < 6; q++) g.set(m.x + 2 + s * 2, m.y + 9 - q, q < h ? "▄" : "·", q < h ? (s === step ? KEYS[LED + 4] : KEYS[MET + 1]) : KEYS[MET + 2]);
      }
      if (m.name === "CLOCK") { g.set(m.x + m.w - 2, m.y + 1, "●", clk ? KEYS[LED + 2] : KEYS[LED + 3]); g.text(m.x + 1, m.y + 8, "120BPM", KEYS[LED + 4]); }
      if (m.name === "LFO") g.set(m.x + m.w - 2, m.y + 8, "●", lfo > 0.5 ? KEYS[LED] : KEYS[LED + 1]);
      if (m.name === "ENV") { const e = Math.exp(-((t * 4) % 1) * 4); g.set(m.x + m.w - 2, m.y + 8, "●", e > 0.4 ? KEYS[LED + 4] : KEYS[LED + 5]); }
      if (m.name === "S+H") g.set(m.x + m.w - 2, m.y + 8, "●", clk ? KEYS[LED + 2] : KEYS[LED + 3]);
      if (m.name === "SCOPE") {
        for (let x = 1; x < m.w - 1; x++) for (let y = 3; y < 9; y++) g.set(m.x + x, m.y + y, " ", KEYS[PAN + 2]);
        for (let x = 1; x < m.w - 1; x++) {
          const v = Math.sin(x * 0.7 - t * 6) * (0.6 + 0.4 * lfo);
          g.set(m.x + x, m.y + 6 - Math.round(v * 2.4), "•", KEYS[LED + 2]);
        }
      }
      if (m.name === "OUTPUT") for (let s = 0; s < 8; s++) {
        const lv = Math.exp(-((t * 2) % 1) * 3) * 8;
        g.set(m.x + 3 + s, m.y + 8, "■", s < lv ? KEYS[s > 6 ? LED : s > 4 ? LED + 4 : LED + 2] : KEYS[MET + 2]);
      }
    });
    // jacks
    for (const [jx, jy] of jacks) { g.set(jx, jy, "○", KEYS[MET + 1]); }
    // the re-patched cable
    const per = 7, cyc = Math.floor(t / per), f = (t % per) / per;
    const from = REPATCH[cyc % REPATCH.length], to = REPATCH[(cyc + 1) % REPATCH.length];
    const mv = smooth(clamp((f - 0.7) / 0.25));
    const all = CABLES.map((c) => [jacks[c[0]], jacks[c[1]], c[2], c[3]]);
    const A = jacks[from], B = jacks[to];
    const end = [A[0] + (B[0] - A[0]) * mv, A[1] + (B[1] - A[1]) * mv - Math.sin(mv * Math.PI) * 8];
    all.push([jacks[J(4, 0)], end, 3, 7, true]);
    all.forEach(([a, b, c, sag, live], ci) => {
      const sw = Math.sin(t * 0.9 + ci * 1.7) * 1.6;
      const mx = (a[0] + b[0]) / 2 + sw, my = Math.max(a[1], b[1]) + sag + Math.cos(t * 0.9 + ci) * 0.6;
      const n = Math.ceil(Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) + sag * 2) * 2;
      for (let i = 0; i <= n; i++) {
        const u = i / n, iu = 1 - u;
        const x = iu * iu * a[0] + 2 * iu * u * mx + u * u * b[0];
        const y = iu * iu * a[1] + 2 * iu * u * my + u * u * b[1];
        const yy = Math.min(rows - 1, y);
        g.set(x, yy, "█", (Math.floor(x) + Math.floor(yy)) % 3 === 0 ? KEYS[CABD + c] : KEYS[CAB + c]);
      }
      g.set(a[0], a[1], "●", KEYS[CAB + c]);
      if (!live || mv >= 1 || mv <= 0) g.set(b[0], b[1], "●", KEYS[CAB + c]);
      else { g.set(b[0], b[1], "▼", KEYS[INK]); }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"oscilloscope-morph":()=>{
/* oscilloscope-morph: a bench oscilloscope tracing a wave that morphs from sine to square to saw to triangle. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const CASE = add(gradient(["#1a1d22", "#2a2e36", "#3c414b", "#555b67"], 4));
const SCR = add(["#030805", "#071209", "#0c1e10", "#14321a"]);
const PH = add(["#2a8a4a", "#5aff8a", "#c8ffd8", "#1a5a2e"]);
const UI = add(["#e6edf3", "#8b949e", "#484f58", "#ffd84a", "#79c0ff", "#ff7b72", "#c8ccd4", "#7ee787"]);

const meta = {
  slug: "oscilloscope-morph",
  name: "Oscilloscope Wave Morph",
  category: "music",
  note: "A bench oscilloscope traces a green phosphor wave that morphs smoothly between sine, square, saw and triangle while the readouts follow along.",
  tags: ["oscilloscope", "waveform", "synth", "signal", "hero", "terminal"],
  cols: 86, rows: 30, fps: 30,
  palette: palette(P),
};

const SX = 4, SY = 2, SW = 60, SH = 24; // screen in cells: 10 x 8 divisions of 6 x 3
const SHAPES = ["SINE", "SQUARE", "SAW", "TRIANGLE"];
const BITS = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
const wav = (k, p) => {
  const f = ((p % 1) + 1) % 1;
  if (k === 0) return Math.sin(f * TAU);
  if (k === 1) { const s = Math.sin(f * TAU); return Math.tanh(s * 14); }
  if (k === 2) return 1 - 2 * f;
  return f < 0.5 ? 4 * f - 1 : 3 - 4 * f;
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const dots = new Uint8Array(SW * SH);
  const base = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.45 + (fbm(x * 0.07, y * 0.3, 2, 6) - 0.5) * 0.5);
    base.push(KEYS[CASE + Math.min(3, Math.floor(v * 4))]);
  }
  const PW = SW * 2, PHh = SH * 4;
  const plot = (px, py) => {
    if (px < 0 || py < 0 || px >= PW || py >= PHh) return;
    const cx = px >> 1, cy = py >> 2;
    dots[cx + cy * SW] |= BITS[py & 3][px & 1];
  };
  const state = (t) => {
    const cyc = t / 3.5, i = Math.floor(cyc) % 4, f = cyc % 1;
    const m = smooth(clamp((f - 0.6) / 0.4));
    return [i, (i + 1) % 4, m];
  };
  return (t) => {
    for (let i = 0; i < base.length; i++) { g.ch[i] = "▓"; g.co[i] = base[i]; }
    // bezel and screen
    g.fill(SX - 2, SY - 1, SW + 4, SH + 2, "█", KEYS[CASE]);
    g.box(SX - 2, SY - 1, SW + 4, SH + 2, "round", KEYS[CASE + 3]);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const d = Math.hypot((x - SW / 2) / SW, (y - SH / 2) / SH);
      g.set(SX + x, SY + y, "░", KEYS[SCR + (d < 0.3 ? 1 : 0)]);
    }
    // graticule
    for (let y = 0; y <= SH; y += 3) for (let x = 0; x < SW; x++) if (x % 2 === 0) g.set(SX + x, SY + Math.min(SH - 1, y), y === SH / 2 ? "·" : "·", KEYS[SCR + (y === 12 ? 3 : 2)]);
    for (let x = 0; x <= SW; x += 6) for (let y = 0; y < SH; y++) g.set(SX + Math.min(SW - 1, x), SY + y, x === 30 ? "┊" : "·", KEYS[SCR + (x === 30 ? 3 : 2)]);
    // trace, with a fainter persistence ghost
    const [a, b, m] = state(t);
    const cycles = 2.5 + 0.5 * Math.sin(t * 0.25);
    const amp = 0.78 + 0.08 * Math.sin(t * 0.6);
    for (const [layer, tt] of [[1, t - 0.12], [0, t]]) {
      dots.fill(0);
      const [a2, b2, m2] = layer ? state(tt) : [a, b, m];
      let prev = null;
      for (let px = 0; px < PW; px++) {
        const p = (px / PW) * cycles + tt * 0.05;
        const v = (wav(a2, p) * (1 - m2) + wav(b2, p) * m2) * amp;
        const py = Math.round((PHh - 1) / 2 - v * (PHh / 2 - 3));
        if (prev !== null) { const s = Math.sign(py - prev) || 1; for (let q = prev; q !== py; q += s) plot(px, q); }
        plot(px, py); plot(px, py + 1); prev = py;
      }
      for (let i = 0; i < dots.length; i++) if (dots[i]) {
        const x = SX + (i % SW), y = SY + Math.floor(i / SW);
        if (layer) { g.set(x, y, String.fromCharCode(0x2800 + dots[i]), KEYS[PH + 3]); }
        else {
          g.set(x, y, String.fromCharCode(0x2800 + dots[i]), KEYS[PH + 1]);
          // glow on the cells above and below
          for (const dy of [-1, 1]) { const j = i + dy * SW; if (j >= 0 && j < dots.length && !dots[j] && g.get(x, y + dy) === "░") g.set(x, y + dy, "░", KEYS[SCR + 3]); }
        }
      }
    }
    g.text(SX + 1, SY, "CH1", KEYS[UI + 3]);
    g.text(SX + SW - 9, SY, "TRIG'D", KEYS[UI + 7]);
    const name = m > 0.5 ? SHAPES[b] : SHAPES[a];
    // readouts under the screen
    g.text(SX, SY + SH + 1, `1.00V/div  500us/div  TRIG ↑ 0.00V`, KEYS[UI + 1]);
    // side panel
    const px = SX + SW + 4;
    g.text(px, 1, "WAVE", KEYS[UI + 1]);
    SHAPES.forEach((s, i) => {
      const on = s === name;
      g.text(px, 2 + i, (on ? "► " : "  ") + s.padEnd(8), on ? KEYS[PH + 1] : KEYS[UI + 2]);
    });
    const hz = (220 * cycles / 2.5).toFixed(1).padStart(6);
    g.box(px - 1, 7, 18, 4, "light", KEYS[UI + 2]);
    g.text(px, 8, "FREQ", KEYS[UI + 1]); g.text(px + 6, 8, hz + " Hz", KEYS[UI + 3]);
    g.text(px, 9, "VPP ", KEYS[UI + 1]); g.text(px + 6, 9, (amp * 8).toFixed(2).padStart(6) + " V ", KEYS[UI + 4]);
    const knob = (x, y, a2, lbl) => {
      g.text(x, y, "╭─╮", KEYS[UI + 6]); g.text(x, y + 1, "│" + ["\\", "|", "/", "-"][Math.floor(((a2 % 1) + 1) % 1 * 4)] + "│", KEYS[UI + 6]); g.text(x, y + 2, "╰─╯", KEYS[UI + 6]);
      g.text(x - 1, y + 3, lbl, KEYS[UI + 1]);
    };
    knob(px + 1, 12, 0.2, "VOLT"); knob(px + 10, 12, 0.6, "TIME");
    knob(px + 1, 18, (t * 0.05) % 1, "POS"); knob(px + 10, 18, 0.85, "TRIG");
    g.text(px, 24, "CH1", KEYS[UI + 3]); g.set(px + 4, 24, "●", KEYS[UI + 3]);
    g.text(px + 7, 24, "CH2", KEYS[UI + 2]); g.set(px + 11, 24, "●", KEYS[UI + 2]);
    g.text(px, 26, "RUN", KEYS[UI + 7]); g.set(px + 4, 26, "●", Math.floor(t * 2) % 2 ? KEYS[UI + 7] : KEYS[PH + 3]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"piano-keys-melody":()=>{
/* piano-keys-melody: three octaves of piano keys pressing down to a melody, coloured notes rising from each key. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const ROOM = add(gradient(["#120e1e", "#1e1632", "#2c2048", "#3c2a5e", "#523a78"], 5));
const WOOD = add(gradient(["#1a0a06", "#3a1a0e", "#5e2c16", "#8a4422", "#b8662e"], 6));
const IVORY = add(["#f4efe2", "#d8d2c2", "#9a958a", "#5a5650"]);
const EBONY = add(["#101012", "#26262c", "#4a4a54"]);
const HUE = add(["#ff5a5a", "#ff8a3a", "#ffc23a", "#e6f03a", "#8aff5a", "#3aff9a", "#3ae6e6", "#3aa8ff", "#5a6aff", "#9a5aff", "#e05aff", "#ff5aa8"]);
const HUED = add(["#8a2a2a", "#8a4a1a", "#8a6a1a", "#7a801a", "#4a8a2a", "#1a8a5a", "#1a7a7a", "#1a5a8a", "#2a3a8a", "#5a2a8a", "#7a2a8a", "#8a2a5a"]);

const meta = {
  slug: "piano-keys-melody",
  name: "Piano Keys Melody",
  category: "music",
  note: "Three octaves of piano keys press down to a gentle melody over a rolling left hand, each note lifting off its key in colour.",
  tags: ["piano", "keyboard", "melody", "keys", "hero", "wallpaper"],
  cols: 96, rows: 30, fps: 30,
  palette: palette(P),
};

const LOW = 48, NW = 22, KX = 4, KY = 14, KH = 14, BH = 8;
const WSTEP = [0, 2, 4, 5, 7, 9, 11];
const BLK = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 }; // black key pitch class -> white index it sits right of
const BPM = 92;

function score() {
  const ev = [];
  const melody = [
    [76, 1], [74, 0.5], [72, 0.5], [74, 1], [76, 1], [79, 1.5], [77, 0.5], [76, 1], [72, 1],
    [74, 1], [72, 0.5], [71, 0.5], [72, 1], [74, 1], [76, 2], [0, 1], [67, 1],
    [69, 1], [72, 1], [76, 1], [74, 0.5], [72, 0.5], [77, 1.5], [76, 0.5], [74, 1], [72, 1],
    [71, 1], [72, 0.5], [74, 0.5], [76, 1], [74, 1], [72, 3], [0, 1],
  ];
  let b = 0;
  for (const [p, d] of melody) { if (p) ev.push([b, d * 0.92, p, 1]); b += d; }
  const prog = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]];
  for (let bar = 0; bar < 8; bar++) {
    const c = prog[bar % 4];
    const arp = [0, 1, 2, 3, 2, 1, 2, 1];
    for (let k = 0; k < 8; k++) ev.push([bar * 4 + k * 0.5, 0.5, c[arp[k]] + (c[arp[k]] < LOW ? 12 : 0), 0]);
  }
  return { ev, len: 32 };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const { ev, len } = score();
  const R = rng(3);
  const sway = ev.map(() => R() * 6.28);
  const room = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.25 + (fbm(x * 0.05, y * 0.12, 3, 4) - 0.5) * 0.5 + Math.exp(-Math.hypot((x - 48) / 40, (y - 12) / 10)) * 0.5);
    room.push(KEYS[ROOM + Math.min(4, Math.floor(v * 5))]);
  }
  const whiteIdx = (p) => { const o = Math.floor((p - LOW) / 12), pc = (p - LOW) % 12; return o * 7 + WSTEP.indexOf(pc); };
  return (t) => {
    for (let i = 0; i < room.length; i++) { g.ch[i] = "░"; g.co[i] = room[i]; }
    const beat = (t * BPM) / 60, lb = beat % len;
    const down = new Map();
    // rising notes and pressed set
    for (let i = 0; i < ev.length; i++) {
      const [st, d, p] = ev[i];
      for (const off of [0, -len]) {
        const age = lb - (st + off);
        if (age >= 0 && age < d) down.set(p, ev[i][3]);
        const sec = (age * 60) / BPM;
        if (age >= 0 && sec < 4.5) {
          const pc = p % 12, blk = pc in BLK;
          const o = Math.floor((p - LOW) / 12);
          const x = blk ? KX + (o * 7 + BLK[pc]) * 4 + 3 : KX + whiteIdx(p) * 4 + 1;
          const y = KY - 3 - sec * 3;
          const xx = x + Math.sin(sec * 2 + sway[i]) * 1.2;
          const co = sec < 1.6 ? KEYS[HUE + pc] : KEYS[HUED + pc];
          const wdt = blk ? 2 : 3, x0 = blk ? x - 1 : x - 1;
          for (let yy = Math.max(0, Math.ceil(y + 2)); yy < KY - 2; yy++) {
            const f = (yy - y) / (KY - y);
            for (let q = 0; q < wdt; q++) g.set(x0 + q, yy, f < 0.25 ? "▒" : f < 0.6 ? "▓" : "█", sec < 1.2 ? KEYS[HUED + pc] : KEYS[HUED + pc]);
          }
          if (y >= 0) {
            if (ev[i][3] === 1) { g.set(xx, y, "█", co); g.set(xx + 1, y, "▀", co); g.set(xx - 1, y + 1, "▀", co); g.set(xx, y + 1, "▀", co); g.set(xx + 1, y - 1, "▄", co); g.set(xx + 1, y - 2, "▌", co); }
            else g.set(xx, y, "●", co);
          }
        }
      }
    }
    // case
    g.fill(0, KY - 2, cols, 2, "█", KEYS[WOOD + 2]);
    g.hline(0, cols - 1, KY - 2, "▀", KEYS[WOOD + 4]);
    g.fill(0, KY - 1, cols, 1, "▄", KEYS[WOOD]);
    g.fill(0, KY, KX, KH, "█", KEYS[WOOD + 1]);
    g.fill(KX + NW * 4, KY, cols - KX - NW * 4, KH, "█", KEYS[WOOD + 1]);
    g.fill(0, rows - 2, cols, 2, "█", KEYS[WOOD + 1]);
    g.hline(0, cols - 1, rows - 2, "▀", KEYS[WOOD + 3]);
    // white keys
    for (let w = 0; w < NW; w++) {
      const o = Math.floor(w / 7), p = LOW + o * 12 + WSTEP[w % 7];
      const on = down.has(p), x = KX + w * 4;
      for (let y = 0; y < KH; y++) {
        const yy = KY + y;
        let co = y > KH - 3 ? KEYS[IVORY + 1] : KEYS[IVORY];
        if (on) co = y === 0 ? KEYS[IVORY + 3] : y < KH - 3 ? KEYS[HUE + (p % 12)] : KEYS[HUED + (p % 12)];
        for (let k = 0; k < 3; k++) g.set(x + k, yy, "█", co);
        g.set(x + 3, yy, "▏", KEYS[IVORY + 2]);
        g.set(x + 3, yy, "█", KEYS[IVORY + 3]);
      }
      if (on) for (let k = 0; k < 3; k++) g.set(x + k, KY + KH - 1, "▀", KEYS[HUED + (p % 12)]);
    }
    // black keys
    for (let o = 0; o < 3; o++) for (const pc of [1, 3, 6, 8, 10]) {
      const p = LOW + o * 12 + pc, x = KX + (o * 7 + BLK[pc]) * 4 + 2, on = down.has(p);
      for (let y = 0; y < BH; y++) for (let k = 0; k < 3; k++) {
        let co = KEYS[EBONY + (k === 0 && y < BH - 1 ? 1 : 0)];
        if (y === BH - 1) co = KEYS[EBONY + 2];
        if (on) co = y === BH - 1 ? KEYS[HUED + pc] : KEYS[HUE + pc];
        g.set(x + k, KY + y + (on ? 1 : 0), y === BH - 1 && !on ? "▀" : "█", co);
      }
      if (on) for (let k = 0; k < 3; k++) g.set(x + k, KY, "█", KEYS[EBONY]);
    }
    // keyslip label
    g.text(KX, rows - 1, " LARGO  ·  PIANO 1 ", KEYS[WOOD + 4]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"piano-roll-scroll":()=>{
/* piano-roll-scroll: a sequencer piano roll, bass, chord and melody notes scrolling past a playhead that lights the keys. */
const { Grid, palette, gradient, KEYS, rng, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(["#14161b", "#191c22", "#1f232a", "#2a2f38", "#3a404c"]);
const TRK = add(["#5aa8ff", "#b08aff", "#ffa64a", "#5ae0a0"]);
const TRD = add(["#2a5a8a", "#5a4a8a", "#8a5a2a", "#2a7a5a"]);
const UI = add(["#e6edf3", "#8b949e", "#484f58", "#ffffff", "#f2f2f2", "#16181c", "#ff5a5a", "#c8ccd4"]);

const meta = {
  slug: "piano-roll-scroll",
  name: "Piano Roll Scroll",
  category: "music",
  note: "A piano roll editor scrolls bass, chord and melody notes past the playhead, lighting each key on the side keyboard as it plays, with a velocity lane below.",
  tags: ["daw", "midi", "sequencer", "piano", "composer", "dashboard"],
  cols: 100, rows: 38, fps: 30,
  palette: palette(P),
};

const LO = 40, HI = 69, GY = 2, KW = 8, PH = 30, CPB = 8; // cols per beat
const BPM = 96, LOOP = 16; // beats
const BLACK = [1, 3, 6, 8, 10];
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function song() {
  const r = rng(77), notes = [];
  const chords = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]];
  const roots = [45 + 12, 41 + 12, 43 + 12, 40 + 12];
  chords.forEach((c, b) => {
    c.forEach((p) => notes.push([b * 4, 4, p, 1, 0.55]));
    for (let k = 0; k < 4; k++) notes.push([b * 4 + k, k === 3 ? 0.5 : 0.75, roots[b] - 12 + (k === 2 ? 7 : 0), 0, k === 0 ? 0.95 : 0.7]);
  });
  const scale = [64, 67, 69, 67, 64, 62, 60, 62, 69, 65];
  let beat = 0;
  const rhythm = [1, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1.5, 0.5, 1, 1, 0.5, 1.5, 2];
  let i = 0;
  while (beat < LOOP - 0.01) {
    const len = Math.min(rhythm[i % rhythm.length], LOOP - beat);
    const p = scale[Math.floor(r() * scale.length)];
    if (r() > 0.12) notes.push([beat, len * 0.9, p, 2, 0.5 + r() * 0.5]);
    beat += len; i++;
  }
  for (let b = 0; b < LOOP; b += 0.5) if ((b * 2) % 4 === 2) notes.push([b, 0.25, 49, 3, 0.4 + r() * 0.3]);
  return notes.filter((n) => n[2] >= LO && n[2] <= HI);
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NOTES = song();
  const rowOf = (p) => GY + (HI - p);
  const VY0 = GY + (HI - LO) + 2, VY1 = rows - 3;
  return (t) => {
    g.clear();
    const now = (t * BPM) / 60; // beats elapsed
    const loopBeat = now % LOOP;
    const playing = new Map();
    // background lanes and grid lines
    for (let p = LO; p <= HI; p++) {
      const y = rowOf(p), blk = BLACK.includes(p % 12);
      for (let x = KW; x < cols; x++) {
        const beatAt = now + (x - PH) / CPB;
        const bi = Math.round(beatAt * 4);
        const onLine = Math.abs(beatAt * 4 - bi) * CPB / 4 < 0.5;
        let co = blk ? KEYS[BG] : KEYS[BG + 1], ch = "░";
        if (onLine) {
          if (bi % 16 === 0) { co = KEYS[BG + 4]; ch = "│"; } else if (bi % 4 === 0) { co = KEYS[BG + 3]; ch = "│"; } else { co = KEYS[BG + 2]; ch = "┊"; }
        }
        g.set(x, y, ch, co);
      }
    }
    // notes
    for (const [st, len, p, tr, vel] of NOTES) {
      for (let k = -1; k <= 2; k++) {
        const s = st + (Math.floor(now / LOOP) + k) * LOOP;
        const x0 = Math.round(PH + (s - now) * CPB), x1 = Math.round(PH + (s + len - now) * CPB) - 1;
        if (x1 < KW || x0 >= cols) continue;
        const on = now >= s && now < s + len;
        if (on) playing.set(p, tr);
        const y = rowOf(p);
        for (let x = Math.max(KW, x0); x <= Math.min(cols - 1, x1); x++) {
          g.set(x, y, x === x0 ? "▐" : "█", on ? KEYS[UI + 3] : KEYS[TRK + tr]);
        }
        if (x0 >= KW && x0 < cols && x1 - x0 >= 2) {
          const nm = NAMES[p % 12];
          if (x1 - x0 >= nm.length + 1) g.text(x0 + 1, y, nm, on ? KEYS[TRK + tr] : KEYS[TRD + tr]);
          const h = Math.max(1, Math.round(vel * (VY1 - VY0 + 1)));
          for (let j = 0; j < h; j++) g.set(x0, VY1 - j, j === h - 1 ? "●" : "│", on ? KEYS[UI + 3] : KEYS[TRK + tr]);
        }
      }
    }
    // velocity lane floor and ruler
    g.hline(KW, cols - 1, VY0 - 1, "─", KEYS[UI + 2]);
    g.text(0, VY0 - 1, "VELOCITY", KEYS[UI + 1]);
    for (let x = KW; x < cols; x++) {
      const beatAt = now + (x - PH) / CPB;
      const b = Math.round(beatAt);
      if (Math.abs(beatAt - b) * CPB < 0.5) {
        if (b % 4 === 0) { const s = String(Math.floor((((b % LOOP) + LOOP) % LOOP) / 4) + 1) + "." + "1"; g.text(x, 0, s, KEYS[UI]); g.set(x, 1, "┬", KEYS[UI + 1]); }
        else g.set(x, 1, "╷", KEYS[UI + 2]);
      } else if (g.get(x, 1) === " ") g.set(x, 1, "─", KEYS[UI + 2]);
    }
    // keyboard
    for (let p = LO; p <= HI; p++) {
      const y = rowOf(p), blk = BLACK.includes(p % 12);
      const pl = playing.has(p);
      const base = blk ? KEYS[UI + 5] : KEYS[UI + 4];
      for (let x = 0; x < KW; x++) g.set(x, y, "█", pl ? KEYS[TRK + playing.get(p)] : base);
      if (blk) for (let x = 5; x < KW; x++) g.set(x, y, "█", KEYS[UI + 7]);
      if (p % 12 === 0) g.text(1, y, "C" + (Math.floor(p / 12) - 1), pl ? KEYS[UI + 5] : KEYS[UI + 2]);
      g.set(KW - 1, y, "▕", KEYS[UI + 2]);
    }
    // playhead
    for (let y = 0; y <= VY1; y++) if (y !== VY0 - 1) {
      const c = g.get(PH, y);
      if (c === " " || c === "░" || c === "┊" || c === "│" || c === "─") g.set(PH, y, "│", KEYS[UI + 6]);
    }
    g.set(PH, 0, "▼", KEYS[UI + 6]);
    // status bar
    const sy = rows - 1;
    g.fill(0, sy, cols, 1, " ", KEYS[UI + 1]);
    const bar = Math.floor(loopBeat / 4) + 1, bt = Math.floor(loopBeat % 4) + 1, tk = Math.floor((loopBeat % 1) * 960);
    g.text(1, sy, `► ${String(bar).padStart(3, "0")}.${bt}.${String(tk).padStart(3, "0")}`, KEYS[UI + 6]);
    g.text(18, sy, `${BPM} BPM   4/4   LOOP 1-5   SNAP 1/16`, KEYS[UI + 1]);
    g.set(60, sy, "■", KEYS[TRK]); g.text(62, sy, "BASS", KEYS[TRK]);
    g.set(68, sy, "■", KEYS[TRK + 1]); g.text(70, sy, "PAD", KEYS[TRK + 1]);
    g.set(75, sy, "■", KEYS[TRK + 2]); g.text(77, sy, "LEAD", KEYS[TRK + 2]);
    g.set(83, sy, "■", KEYS[TRK + 3]); g.text(85, sy, "PERC", KEYS[TRK + 3]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"radial-sound-bars":()=>{
/* radial-sound-bars: a circular audio visualiser, spectrum bars radiating from a spinning disc that swells on every kick. */
const { Grid, palette, gradient, KEYS, noise2, clamp, rng, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const BG = add(gradient(["#05040a", "#0c0a1a", "#16122c", "#221a40"], 4));
const HUE = add(["#ff3a6a", "#ff6a3a", "#ffa83a", "#ffe03a", "#b8ff3a", "#5aff6a", "#3affb0", "#3ae8ff", "#3aa8ff", "#5a6aff", "#9a5aff", "#d85aff", "#ff5ad8", "#ff3a9a"]);
const HUED = add(["#6a1a2e", "#6a2e1a", "#6a4a1a", "#6a5e1a", "#4e6a1a", "#2a6a2e", "#1a6a4e", "#1a5e6a", "#1a4a6a", "#2a2e6a", "#422a6a", "#5a2a6a", "#6a2a5a", "#6a1a42"]);
const DISC = add(["#0a0a0e", "#1e1e26", "#34343e", "#f4f0e8", "#ff5a7a"]);
const UI = add(["#ffffff", "#c8c8d8"]);

const meta = {
  slug: "radial-sound-bars",
  name: "Radial Sound Bars",
  category: "music",
  note: "A circular audio visualiser where rainbow spectrum bars radiate from a spinning record, the ring swelling on each kick as sparks fly outward.",
  tags: ["visualiser", "spectrum", "circle", "audio", "hero", "wallpaper"],
  cols: 84, rows: 38, fps: 30,
  palette: palette(P),
};

const CX = 42, CY = 19, NB = 56, BPM = 124;

function band(k, t) {
  const beat = (t * BPM) / 60, ph = beat % 1;
  const kick = Math.exp(-ph * 5);
  const sn = Math.floor(beat) % 2 ? Math.exp(-ph * 7) : 0;
  const hat = Math.exp(-((beat * 2) % 1) * 9);
  const f = k / (NB / 2); // 0 low .. 1 high
  let v = 0.2 + (1 - f) * 0.25;
  v += kick * Math.exp(-f * 6) * 0.7 + sn * Math.exp(-((f - 0.45) ** 2) * 20) * 0.45 + hat * Math.exp(-((f - 0.85) ** 2) * 30) * 0.35;
  v += (noise2(k * 0.5, t * 3.3, 2) - 0.5) * 0.4;
  return clamp(v, 0.05, 1);
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(8);
  const sparks = Array.from({ length: 40 }, () => [R() * TAU, R(), 0.5 + R() * 0.8, Math.floor(R() * 14)]);
  return (t) => {
    const beat = (t * BPM) / 60, ph = beat % 1, kick = Math.exp(-ph * 5);
    const R0 = 8 + kick * 1.2, MAXL = 9.5;
    const vals = new Float32Array(NB), pk = new Float32Array(NB);
    for (let b = 0; b < NB; b++) {
      const k = b < NB / 2 ? b : NB - 1 - b;
      vals[b] = band(k, t);
      let p = 0; for (let s = 0; s < 10; s++) p = Math.max(p, band(k, t - s * 0.06) - s * 0.012);
      pk[b] = p;
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = (x - CX) / 2, dy = y - CY, r = Math.hypot(dx, dy);
      const a = (Math.atan2(dx, -dy) + TAU) % TAU;
      const fb = (a / TAU) * NB, b = Math.floor(fb) % NB, frac = fb - Math.floor(fb);
      const hue = (Math.floor((a / TAU) * 14 * 2) % 14 + 14) % 14;
      const L = vals[b] * MAXL;
      if (r < R0 - 0.6) {
        // spinning record
        const ang = Math.atan2(dy, dx) - t * 3.5;
        if (r < 3) g.set(x, y, "█", Math.cos(ang) > 0.6 ? KEYS[DISC + 3] : KEYS[DISC + 4]);
        else g.set(x, y, Math.sin(r * 4) > 0.5 ? "▓" : "█", KEYS[DISC + (Math.cos(ang * 2) > 0.7 ? 2 : r % 2 > 1 ? 1 : 0)]);
      } else if (r < R0) g.set(x, y, "█", KEYS[UI + 1]);
      else if (r - R0 < L && frac < 0.72) {
        const u = (r - R0) / MAXL;
        g.set(x, y, u > 0.75 ? "▓" : "█", KEYS[(u > 0.35 ? HUE : HUED) + hue]);
      } else if (Math.abs(r - R0 - pk[b] * MAXL - 0.5) < 0.5 && frac < 0.72) g.set(x, y, "▀", KEYS[HUE + hue]);
      else {
        const v = clamp(0.55 - r / 30 + kick * 0.1);
        g.set(x, y, v > 0.3 ? "▒" : "░", KEYS[BG + Math.min(3, Math.floor(v * 4))]);
      }
    }
    // sparks thrown out on the beat
    for (const [a0, off, sp, h] of sparks) {
      const age = (beat * 0.5 + off) % 1;
      const rr = R0 + MAXL * 0.6 + age * 24 * sp;
      const x = CX + Math.sin(a0) * rr * 2, y = CY - Math.cos(a0) * rr;
      if (g.inside(x, y)) g.set(x, y, age < 0.5 ? "●" : "•", KEYS[(age < 0.6 ? HUE : HUED) + h]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"radio-dial-tuning":()=>{
/* radio-dial-tuning: a wooden valve radio, its needle gliding along a glowing dial through static to lock on each station. */
const { Grid, palette, gradient, KEYS, fbm, clamp, smooth, rng }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const WALL = add(gradient(["#1a2420", "#24322c", "#2e4038"], 3));
const WOOD = add(gradient(["#2a1206", "#4a220e", "#6e3618", "#94502a", "#b86e3a", "#d8904e"], 6));
const CLOTH = add(gradient(["#3a2a18", "#5a4428", "#7a5e3a", "#9a7a4e"], 4));
const DIAL = add(gradient(["#5a3a10", "#a8701e", "#e8b04a", "#ffe0a0"], 4));
const INK = add(["#2a1606", "#5a3010", "#e8341e", "#ff6a3a"]);
const UI = add(["#f2e6c8", "#7aff8a", "#1a3a1e", "#c8ccd4", "#6a707e", "#3a2a1a"]);

const meta = {
  slug: "radio-dial-tuning",
  name: "Radio Dial Tuning",
  category: "music",
  note: "A wooden valve radio tunes across the band, the red needle gliding over a glowing amber dial through crackling static until it locks onto the next station.",
  tags: ["radio", "vintage", "tuning", "static", "retro", "hero"],
  cols: 100, rows: 32, fps: 30,
  palette: palette(P),
};

const ST = [[89.3, "NEWS"], [94.1, "JAZZ"], [98.7, "CLASSICAL"], [101.9, "LATIN"], [106.5, "TALK"]];
const DX0 = 52, DX1 = 89, F0 = 87.5, F1 = 108.5;
const fx = (f) => DX0 + ((f - F0) / (F1 - F0)) * (DX1 - DX0);

function tuning(t) {
  const seg = 5, n = Math.floor(t / seg), f = (t % seg) / seg;
  const order = [0, 1, 2, 3, 4, 3, 2, 1];
  const a = ST[order[n % 8]][0], b = ST[order[(n + 1) % 8]][0];
  if (f < 0.5) return { freq: a, lock: 1 };
  const u = (f - 0.5) / 0.5;
  const e = smooth(u) + Math.sin(u * Math.PI * 3) * 0.04 * (1 - u);
  const freq = a + (b - a) * e;
  return { freq, lock: u > 0.92 ? (u - 0.92) / 0.08 : 0 };
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(4);
  const noiseTab = Array.from({ length: 997 }, () => R());
  const base = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let ch, co;
    const inCab = x >= 6 && x <= 93 && y >= 3 && y <= 28 && !(y < 6 && (Math.min(x - 6, 93 - x) < 6 - y + 3));
    if (y >= 29) { ch = "▓"; co = KEYS[WOOD + (y === 29 ? 4 : 2)]; }
    else if (inCab) {
      const v = clamp(0.5 + (fbm(x * 0.03, y * 0.5, 3, 2) - 0.5) * 0.8 + Math.sin(x * 0.25 + fbm(x * 0.05, y * 0.2) * 8) * 0.08 - (x === 6 || x === 93 || y === 28 ? 0.3 : 0) + (y === 3 ? 0.2 : 0));
      ch = "█"; co = KEYS[WOOD + Math.min(5, Math.floor(v * 6))];
      if (x >= 11 && x <= 45 && y >= 7 && y <= 25) {
        const slat = (x - 11) % 7 === 0;
        ch = slat ? "█" : (x + y) % 2 ? "▓" : "▒";
        co = slat ? KEYS[WOOD + 4] : KEYS[CLOTH + Math.min(3, Math.floor((0.5 + (fbm(x * 0.2, y * 0.3, 2, 6) - 0.5)) * 4))];
      }
    } else {
      const pat = (Math.floor(x / 4) + Math.floor(y / 2)) % 2 === 0 && x % 4 === 1 && y % 2 === 0;
      ch = pat ? "◆" : "▒"; co = KEYS[WALL + (pat ? 2 : (x + y) % 2)];
    }
    base.push([ch, co]);
  }
  return (t) => {
    for (let i = 0; i < base.length; i++) { g.ch[i] = base[i][0]; g.co[i] = base[i][1]; }
    const { freq } = tuning(t);
    const near = ST.reduce((m, s) => Math.min(m, Math.abs(s[0] - freq)), 99);
    const sig = clamp(1 - near / 1.4);
    // dial window
    for (let y = 6; y <= 15; y++) for (let x = DX0 - 2; x <= DX1 + 2; x++) {
      const edge = y === 6 || y === 15 || x === DX0 - 2 || x === DX1 + 2;
      const v = clamp(0.75 - Math.abs(x - (DX0 + DX1) / 2) / 40 - Math.abs(y - 10.5) / 14);
      g.set(x, y, edge ? "█" : "█", edge ? KEYS[WOOD] : KEYS[DIAL + 1 + Math.min(2, Math.floor(v * 3))]);
    }
    for (let f = 88; f <= 108; f++) {
      const x = Math.round(fx(f));
      g.set(x, 8, f % 2 === 0 ? "┃" : "│", KEYS[INK + (f % 2 === 0 ? 0 : 1)]);
      if (f % 4 === 0) g.text(x - Math.floor(String(f).length / 2), 7, String(f), KEYS[INK]);
    }
    g.text(DX0 - 1, 9, "FM", KEYS[INK + 1]); g.text(DX1 - 1, 9, "MHz", KEYS[INK + 1]);
    ST.forEach(([f, name]) => { const x = Math.round(fx(f)); g.set(x, 10, "▪", KEYS[INK]); });
    g.hline(DX0, DX1, 12, "─", KEYS[INK + 1]);
    for (let k = 0; k <= 6; k++) { const x = Math.round(DX0 + (k / 6) * (DX1 - DX0)); g.set(x, 12, "┼", KEYS[INK + 1]); }
    g.text(DX0, 13, "530  700  900  1200 1600", KEYS[INK + 1]);
    g.text(DX1 - 1, 14, "kHz", KEYS[INK + 1]);
    const nx = Math.round(fx(freq));
    for (let y = 7; y <= 14; y++) g.set(nx, y, "█", KEYS[INK + 2]);
    g.set(nx, 6, "▼", KEYS[INK + 3]);
    // station tag and frequency readout
    const st = ST.find((s) => Math.abs(s[0] - freq) < 0.25);
    g.fill(50, 4, 42, 1, "█", KEYS[WOOD + 1]);
    g.text(52, 4, (freq.toFixed(1) + " MHz").padEnd(10), KEYS[DIAL + 3]);
    g.text(64, 4, (st && sig > 0.8 ? st[1] : "· · ·").padEnd(10), st && sig > 0.8 ? KEYS[UI + 1] : KEYS[UI + 4]);
    // signal meter and the static or waveform scope
    g.fill(50, 17, 22, 7, " ", KEYS[UI + 2]);
    g.box(50, 17, 22, 7, "round", KEYS[UI + 4]);
    for (let x = 51; x <= 70; x++) for (let y = 18; y <= 22; y++) {
      if (sig > 0.85) {
        const v = Math.sin(x * 0.7 - t * 9) * Math.sin(x * 0.13 + t) * 2.2;
        g.set(x, y, Math.round(20 - v) === y ? "•" : " ", KEYS[UI + 1]);
      } else {
        const k = noiseTab[(x * 31 + y * 17 + Math.floor(t * 30) * 7) % 997];
        g.set(x, y, k > 0.75 ? "▓" : k > 0.5 ? "▒" : k > 0.3 ? "░" : " ", KEYS[UI + (k > 0.6 ? 3 : 4)]);
      }
    }
    g.text(52, 24, "SIGNAL", KEYS[UI]);
    for (let i = 0; i < 10; i++) g.set(59 + i, 24, i < sig * 10 ? "■" : "□", i < sig * 10 ? KEYS[UI + 1] : KEYS[UI + 5]);
    g.set(70, 24, "●", sig > 0.85 ? KEYS[UI + 1] : KEYS[UI + 2]);
    // knobs
    const knob = (cx, cy, a, lbl) => {
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 4; x <= cx + 4; x++) {
        const d = Math.hypot((x - cx) / 4.4, (y - cy) / 2.4);
        if (d > 1) continue;
        const ridge = Math.cos(Math.atan2((y - cy) * 2, x - cx) * 10) > 0.5 && d > 0.7;
        g.set(x, y, ridge ? "▓" : "█", KEYS[WOOD + (d < 0.75 ? (x < cx ? 5 : 4) : 1)]);
      }
      for (let r = 0.2; r < 0.8; r += 0.15) g.set(Math.round(cx + Math.cos(a) * r * 4.4), Math.round(cy + Math.sin(a) * r * 2.4), "█", KEYS[INK]);
      g.text(cx - Math.floor(lbl.length / 2), cy + 3, lbl, KEYS[DIAL + 2]);
    };
    knob(79, 20, -Math.PI / 2 + (freq - 98) * 0.4, "TUNING");
    knob(88, 20, -2.2, "VOL");
    // pilot lamp
    g.set(48, 9, "●", KEYS[DIAL + 3]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sheet-music-playhead":()=>{
/* sheet-music-playhead: a grand staff of sheet music scrolling under a fixed playhead that lights each note as it sounds. */
const { Grid, palette, gradient, KEYS, fbm, clamp }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const PAPER = add(gradient(["#0e1018", "#141724", "#1b1f30", "#23283c"], 4));
const INK = add(["#f4ecd8", "#6a7088", "#7a7a8e", "#ff5a4a", "#5aa8ff", "#c8b890", "#ffb03a"]);

const meta = {
  slug: "sheet-music-playhead",
  name: "Sheet Music Playhead",
  category: "music",
  note: "A grand staff of sheet music scrolls past a fixed playhead, each note lighting up red as it sounds while the bars and bass line roll by.",
  tags: ["sheet music", "notation", "score", "piano", "readme", "hero"],
  cols: 100, rows: 30, fps: 30,
  palette: palette(P),
};

const TOP = 5, BOT = 18; // treble top line row, bass top line row
const PH = 36, CPB = 6, X0 = 16, BPM = 88;
const LET = "CDEFGAB";
const dia = (n) => parseInt(n.slice(1), 10) * 7 + LET.indexOf(n[0]);
const yOf = (n, bass) => (bass ? BOT + 8 - (dia(n) - dia("G2")) : TOP + 8 - (dia(n) - dia("E4")));

const MEL = [
  ["E5", 1], ["D5", 0.5], ["C5", 0.5], ["B4", 1], ["C5", 1],
  ["A4", 2], ["E4", 1], ["A4", 1],
  ["B4", 0.5], ["C5", 0.5], ["D5", 1], ["E5", 1], ["G5", 1],
  ["F5", 2], ["E5", 2],
  ["D5", 1], ["F5", 0.5], ["E5", 0.5], ["D5", 1], ["C5", 1],
  ["B4", 1], ["G4", 1], ["C5", 2],
  ["A4", 0.5], ["B4", 0.5], ["C5", 0.5], ["D5", 0.5], ["E5", 1], ["C5", 1],
  ["A4", 4],
];
const BAS = [["A2", 2], ["E3", 2], ["F2", 2], ["C3", 2], ["G2", 2], ["D3", 2], ["C3", 2], ["E3", 2],
  ["D3", 2], ["A2", 2], ["E2", 2], ["G2", 2], ["F2", 2], ["G2", 2], ["A2", 4]];
const LOOP = 32;

const TREBLE = [" ▄▄ ", " █ █", "  █▀", " ▄█ ", "█ █▄", "█ █ █", "▀▀█▀", "  █ ", " ▀▀ "];
const BASSC = ["▄▀▀▄ ", "   █•", "  ▄▀•", "▄▀   "];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const paper = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.6 + (fbm(x * 0.08, y * 0.2, 3, 2) - 0.5) * 0.6 - (x < 2 || x > cols - 3 ? 0.4 : 0));
    paper.push(KEYS[PAPER + Math.min(3, Math.floor(v * 4))]);
  }
  const ev = (list, bass) => { let b = 0; return list.map(([n, d]) => { const e = { n, d, b, bass }; b += d; return e; }); };
  const NOTES = [...ev(MEL, false), ...ev(BAS, true)];
  return (t) => {
    for (let i = 0; i < paper.length; i++) { g.ch[i] = "░"; g.co[i] = paper[i]; }
    const now = (t * BPM) / 60;
    // staff lines
    for (const top of [TOP, BOT]) for (let l = 0; l < 5; l++) g.hline(X0 - 14, cols - 3, top + l * 2, "─", KEYS[INK + 1]);
    // bar lines
    for (let k = -1; k < 6; k++) {
      const bb = Math.floor(now / 4) * 4 + k * 4;
      const x = Math.round(PH + (bb - now) * CPB) - 2;
      if (x < X0 || x > cols - 3) continue;
      g.vline(x, TOP, BOT + 8, "│", KEYS[INK + 1]);
      const barNo = ((Math.floor(bb / 4) % (LOOP / 4)) + LOOP / 4) % (LOOP / 4) + 1;
      g.text(x + 1, TOP - 2, String(barNo), KEYS[INK + 2]);
    }
    // notes
    for (const e of NOTES) for (let k = -1; k <= 2; k++) {
      const b = e.b + (Math.floor(now / LOOP) + k) * LOOP;
      const x = Math.round(PH + (b - now) * CPB);
      if (x < X0 || x > cols - 4) continue;
      const y = yOf(e.n, e.bass);
      const on = now >= b && now < b + e.d;
      const past = now >= b + e.d;
      const co = on ? KEYS[INK + 3] : past ? KEYS[INK + 2] : KEYS[INK];
      const top = e.bass ? BOT : TOP;
      // ledger lines
      for (let ly = top - 2; ly >= y; ly -= 2) g.text(x - 1, ly, "───", co);
      for (let ly = top + 10; ly <= y; ly += 2) g.text(x - 1, ly, "───", co);
      const open = e.d >= 2;
      g.set(x, y, open ? "○" : "●", co);
      if (e.d < 4) {
        const up = y > top + 4;
        if (up) for (let s = 1; s <= 4; s++) g.set(x + 1, y - s, "│", co);
        else for (let s = 1; s <= 4; s++) g.set(x - 1, y + s, "│", co);
        if (e.d === 0.5) { if (up) g.set(x + 2, y - 4, "╲", co); else g.set(x, y + 4, "╱", co); }
      }
      if (on) { g.set(x - 1, y, "(", KEYS[INK + 6]); if (g.get(x + 1, y) === "░" || g.get(x + 1, y) === "─") g.set(x + 1, y, ")", KEYS[INK + 6]); }
    }
    // fixed clef panel covers the scrolled notes on the left
    for (let y = 0; y < rows; y++) for (let x = 0; x < X0; x++) { g.set(x, y, "░", paper[x + y * cols]); }
    for (const top of [TOP, BOT]) for (let l = 0; l < 5; l++) g.hline(2, X0 - 1, top + l * 2, "─", KEYS[INK + 1]);
    g.vline(2, TOP, BOT + 8, "│", KEYS[INK]);
    g.set(1, TOP, "╭", KEYS[INK]); g.vline(1, TOP + 1, BOT + 7, "│", KEYS[INK]); g.set(1, BOT + 8, "╰", KEYS[INK]);
    TREBLE.forEach((r, i) => g.text(4, TOP - 1 + i, r.slice(0, 5), KEYS[INK]));
    BASSC.forEach((r, i) => g.text(4, BOT + i, r, KEYS[INK]));
    for (const top of [TOP, BOT]) { g.text(11, top + 2, "4", KEYS[INK]); g.text(11, top + 6, "4", KEYS[INK]); }
    // playhead
    for (let y = TOP - 1; y <= BOT + 9; y++) {
      const c = g.get(PH, y);
      if (c === "░" || c === "─") g.set(PH, y, "┃", KEYS[INK + 4]);
    }
    g.set(PH, TOP - 2, "▼", KEYS[INK + 4]);
    // header and footer
    g.text(X0 + 4, 1, "Study No. 3 in A minor", KEYS[INK]);
    g.text(cols - 22, 1, `Andante  ${BPM} bpm`, KEYS[INK + 1]);
    const lb = ((now % LOOP) + LOOP) % LOOP;
    g.text(X0 + 4, rows - 1, `bar ${String(Math.floor(lb / 4) + 1).padStart(2)} of 8   beat ${Math.floor(lb % 4) + 1}`, KEYS[INK + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"singing-mouth-choir":()=>{
/* singing-mouth-choir: a cute two row choir of round singers, mouths opening and closing in four part harmony as notes float up. */
const { Grid, palette, gradient, KEYS, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const CURT = add(gradient(["#2a0610", "#4a0c1c", "#6e1428", "#941e36", "#b82c44"], 5));
const WOOD = add(gradient(["#3a1e0c", "#6a3a18", "#9a5a28", "#c88440"], 4));
const SKIN = add(["#ffd8b8", "#f0b890", "#c88a60", "#8a5a3a", "#ffe8d0"]);
const SKD = add(["#e8b898", "#d09870", "#a86a44", "#6a4028", "#ecd0b4"]);
const ROBE = add(["#5a8aff", "#ff8ab0", "#7ad8a0", "#ffc85a"]);
const ROBED = add(["#3a5aa8", "#a85a78", "#4a8a68", "#a8843a"]);
const FACE = add(["#2a1418", "#c8283a", "#ff8a9a", "#ff9ab0", "#ffffff", "#1a1a1a"]);
const NOTE = add(["#fff4a0", "#a0f0ff", "#ffb0e0", "#b0ffb8"]);
const HAIR = add(["#3a2010", "#e8c060", "#1a1a1a", "#a04a20", "#6a3a8a"]);

const meta = {
  slug: "singing-mouth-choir",
  name: "Singing Mouth Choir",
  category: "music",
  note: "A cute choir of round faced singers in two rows, each part opening its mouth in turn for four part harmony while little notes float up from the stage.",
  tags: ["choir", "singing", "cute", "harmony", "voices", "hero"],
  cols: 100, rows: 30, fps: 30,
  palette: palette(P),
};

const BPM = 76;
// per part: phrases of [beats, open 0..1, vowel 0 = ah 1 = oh]
const PARTS = [
  [[2, 1, 0], [1, 0.7, 1], [1, 0.9, 0], [3, 1, 1], [1, 0, 0], [2, 0.8, 0], [2, 1, 1], [3, 0.9, 0], [1, 0, 0]],
  [[1, 0, 0], [1, 0.7, 0], [2, 0.8, 1], [2, 0.6, 0], [2, 0, 0], [2, 0.8, 1], [1, 0.6, 0], [1, 0.7, 0], [4, 0.8, 1]],
  [[2, 0.6, 1], [2, 0, 0], [2, 0.7, 0], [2, 0.8, 1], [1, 0.6, 0], [1, 0.6, 1], [2, 0, 0], [4, 0.7, 0]],
  [[4, 0.7, 1], [2, 0, 0], [2, 0.8, 0], [4, 0.9, 1], [2, 0, 0], [2, 0.6, 0]],
];
const LOOP = 16;

function voice(p, beat) {
  const b = ((beat % LOOP) + LOOP) % LOOP;
  let s = 0;
  for (const [d, o, v] of PARTS[p]) {
    if (b < s + d) {
      const u = (b - s) / d, len = d;
      const env = o * Math.min(1, (b - s) * 4) * Math.min(1, (s + d - b) * 3 / Math.min(1, len));
      return [clamp(env), v, u, s];
    }
    s += d;
  }
  return [0, 0, 0, 0];
}

const SINGERS = [
  // back row
  [10, 8, 0, 0], [26, 8, 1, 1], [42, 8, 0, 2], [58, 8, 1, 0], [74, 8, 0, 4], [90, 8, 1, 1],
  // front row
  [18, 18, 2, 1], [34, 18, 3, 3], [50, 18, 2, 0], [66, 18, 3, 2], [82, 18, 2, 4],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const curtain = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const fold = (Math.sin(x * 0.55 + Math.sin(y * 0.15) * 0.6) + 1) / 2;
    const v = clamp(fold * 0.8 + 0.15 - Math.abs(x - 50) / 200);
    curtain.push([v > 0.7 ? "█" : v > 0.4 ? "▓" : "▒", KEYS[CURT + Math.min(4, Math.floor(v * 5))]]);
  }
  const drawSinger = (cx, cy, part, look, t, beat, idx) => {
    const [a, vowel] = voice(part, beat + idx * 0.03);
    const lift = a > 0.5 ? -0.4 : 0;
    const sway = Math.sin(beat * Math.PI * 0.5 + idx) * 0.6;
    const hx = cx + sway, hy = cy + lift;
    // robe
    for (let y = Math.round(hy) + 3; y < Math.round(hy) + 11; y++) {
      const w = 6 + Math.min(2, (y - hy - 3) * 0.6);
      for (let x = Math.round(hx - w); x <= Math.round(hx + w); x++) {
        const edge = Math.abs(x - hx) > w - 1.2;
        g.set(x, y, "█", KEYS[(edge ? ROBED : ROBE) + part]);
      }
    }
    g.text(Math.round(hx) - 3, Math.round(hy) + 3, "▀▄▄▄▄▄▀", KEYS[FACE + 4]);
    // head
    for (let y = Math.floor(hy - 4); y <= Math.ceil(hy + 3); y++) for (let x = Math.floor(hx - 7); x <= Math.ceil(hx + 7); x++) {
      const d = Math.hypot((x - hx) / 6.2, (y - hy) / 3.2);
      if (d > 1) continue;
      g.set(x, y, "█", KEYS[(d > 0.82 || x > hx + 3 ? SKD : SKIN) + look]);
    }
    // hair tuft
    const hc = KEYS[HAIR + ((idx * 3) % 5)];
    if (idx % 3 === 0) g.text(Math.round(hx) - 4, Math.round(hy) - 3, "▄█████▄", hc);
    else if (idx % 3 === 1) { g.text(Math.round(hx) - 1, Math.round(hy) - 4, "▄▀", hc); }
    else g.text(Math.round(hx) - 5, Math.round(hy) - 3, "▄▄▄▄▄▄▄▄▄▄", hc);
    // eyes: happy arcs while singing, round with a blink while resting
    const ex = Math.round(hx), ey = Math.round(hy) - 1;
    const blink = ((t * 0.7 + idx * 0.37) % 3) < 0.12;
    if (a > 0.3) { g.text(ex - 3, ey, "^", KEYS[FACE]); g.text(ex + 3, ey, "^", KEYS[FACE]); }
    else if (blink) { g.text(ex - 3, ey, "-", KEYS[FACE]); g.text(ex + 3, ey, "-", KEYS[FACE]); }
    else { g.set(ex - 3, ey, "●", KEYS[FACE + 5]); g.set(ex + 3, ey, "●", KEYS[FACE + 5]); }
    g.set(ex - 5, ey + 1, "▒", KEYS[FACE + 3]); g.set(ex + 5, ey + 1, "▒", KEYS[FACE + 3]);
    // mouth
    const my = ey + 2;
    if (a < 0.15) g.text(ex - 1, my, "▀▀▀", KEYS[FACE + 1]);
    else {
      const w = vowel ? 1 : 1 + Math.round(a);
      const h = a > 0.6 ? 2 : 1;
      for (let y = 0; y < h; y++) for (let x = -w; x <= w; x++) {
        const tongue = y === h - 1 && h > 1 && Math.abs(x) < w;
        g.set(ex + x, my + y, h === 1 ? "▄" : y === 0 && Math.abs(x) === w ? "▄" : "█", tongue ? KEYS[FACE + 2] : KEYS[FACE]);
      }
      if (h > 1) g.text(ex - w, my, "▄".repeat(2 * w + 1).slice(0, 1), KEYS[FACE]);
    }
    return a;
  };
  return (t) => {
    for (let i = 0; i < curtain.length; i++) { g.ch[i] = curtain[i][0]; g.co[i] = curtain[i][1]; }
    const beat = (t * BPM) / 60;
    // spotlight pool and risers
    for (let y = 15; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (y === 17 || y === 27) g.set(x, y, "▀", KEYS[WOOD + 3]);
      else if (y > 17 && y < 27 || y > 27) g.set(x, y, "█", KEYS[WOOD + (y > 27 ? 1 : 2) - ((x + y) % 7 === 0 ? 1 : 0)]);
    }
    const sing = [];
    SINGERS.slice(0, 6).forEach(([cx, cy, part, look], i) => sing.push([cx, cy, drawSinger(cx, cy, part, look, t, beat, i)]));
    SINGERS.slice(6).forEach(([cx, cy, part, look], i) => sing.push([cx, cy, drawSinger(cx, cy, part, look, t, beat, i + 6)]));
    // notes rising from singing mouths (back row notes float above heads)
    SINGERS.forEach(([cx, cy, part], i) => {
      for (let k = 0; k < 2; k++) {
        const ph = (beat * 0.35 + i * 0.29 + k * 0.5) % 1;
        const [a] = voice(part, beat - ph * 2.5);
        if (a < 0.4) continue;
        const x = Math.round(cx + 6 + Math.sin(ph * TAU + i) * 2), y = Math.round(cy - 3 - ph * 8);
        if (y < 0) continue;
        const c = KEYS[NOTE + ((i + k) % 4)];
        g.set(x + 1, y, "▄", c); g.set(x + 1, y + 1, "█", c); g.set(x, y + 2, "█", c); g.set(x + 1, y + 2, "▀", c);
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"studio-mixing-desk":()=>{
/* studio-mixing-desk: a recording console with twelve channel strips, faders riding automation and VU meters dancing. */
const { Grid, palette, gradient, KEYS, fbm, noise2, clamp, TAU }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const DESK = add(gradient(["#121419", "#1c2028", "#272c36", "#343a46"], 5));
const LED = add(gradient(["#22d36a", "#9ae63a", "#f0d43a", "#ff8a30", "#ff3a3a"], 12));
const LEDD = add(["#0e2416", "#2a2a10", "#3a1414"]);
const UI = add(["#e6edf3", "#8b949e", "#484f58", "#c8ccd4", "#6a707e", "#ffffff"]);
const CAP = add(["#ff7b72", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#f2cc60"]);
const VU = add(["#f4dfa8", "#e8c87a", "#2a1a10", "#d8342e", "#5a4020"]);

const meta = {
  slug: "studio-mixing-desk",
  name: "Studio Mixing Desk",
  category: "music",
  note: "A studio mixing console with twelve channel strips, faders gliding on automation, LED meters bouncing and two needle VU meters on the master bus.",
  tags: ["mixer", "studio", "recording", "audio", "faders", "hero"],
  cols: 108, rows: 36, fps: 30,
  palette: palette(P),
};

const CH = ["KICK", "SNARE", "HATS", "TOMS", "OHEAD", "BASS", "GTR L", "GTR R", "KEYS", "PAD", "VOX", "BVOX"];
const SW = 7, SX = 2, FY0 = 13, FY1 = 31;

function env(i, t) {
  const b = t * 2, ph = b % 1, bar = Math.floor(b);
  const e = [
    Math.exp(-ph * 6), bar % 2 ? Math.exp(-ph * 7) : 0.1, Math.exp(-((b * 2) % 1) * 8), bar % 4 === 3 ? Math.exp(-((b * 4) % 1) * 4) : 0.05,
    0.4 + 0.4 * Math.exp(-((b * 2) % 1) * 4), 0.6 + 0.3 * Math.exp(-ph * 3), 0.55 + 0.3 * noise2(t * 2, 1), 0.55 + 0.3 * noise2(t * 2, 9),
    0.5 + 0.3 * Math.sin(t * 1.3), 0.65 + 0.15 * Math.sin(t * 0.5), 0.45 + 0.5 * noise2(t * 3.1, 4), 0.3 + 0.4 * noise2(t * 2.3, 6),
  ][i];
  return clamp(e + (noise2(t * 5, i * 3) - 0.5) * 0.2);
}
const fader = (i, t) => clamp(0.55 + 0.25 * Math.sin(t * (0.35 + i * 0.07) + i * 1.9) + (i === 10 ? 0.15 * Math.sin(t * 1.1) : 0), 0.08, 0.95);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bg = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = clamp(0.45 + (fbm(x * 0.05, y * 0.5, 2, 5) - 0.5) * 0.4 - y * 0.006);
    bg.push(KEYS[DESK + Math.min(3, Math.floor(v * 4))]);
  }
  const knob = (x, y, a, co) => {
    const p = ["\\", "|", "/", "-"][Math.floor(((a % 1) + 1) % 1 * 4)];
    g.set(x, y, "(", KEYS[UI + 4]); g.set(x + 1, y, p, co); g.set(x + 2, y, ")", KEYS[UI + 4]);
  };
  const meterV = (x, y0, y1, v) => {
    const n = y1 - y0 + 1;
    for (let s = 0; s < n; s++) {
      const on = s < Math.round(v * n), li = Math.floor((s / n) * 12);
      g.set(x, y1 - s, "▄", on ? KEYS[LED + li] : KEYS[LEDD + (li > 9 ? 2 : li > 6 ? 1 : 0)]);
    }
  };
  const needle = (x0, y0, w, h, v, lbl) => {
    g.fill(x0, y0, w, h, "█", KEYS[VU]);
    const px = x0 + (w - 1) / 2, py = y0 + h - 1;
    const R = (w - 3) / 2;
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI + 0.35 + (i / 20) * (Math.PI - 0.7);
      g.set(Math.round(px + Math.cos(a) * R), Math.round(py + Math.sin(a) * R * 0.75), i > 14 ? "▄" : "▄", i > 14 ? KEYS[VU + 3] : KEYS[VU + 2]);
    }
    const a = Math.PI + 0.35 + clamp(v) * (Math.PI - 0.7);
    for (let r = 0; r < R * 0.95; r += 0.3) {
      const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r * 0.75;
      const c = Math.abs(Math.cos(a)) < 0.38 ? "|" : Math.cos(a) < 0 ? "\\" : "/";
      g.set(Math.round(x), Math.round(y), r < 1 ? c : "█", KEYS[VU + 2]);
    }
    g.set(Math.round(px), py, "▄", KEYS[VU + 2]);
    g.text(x0 + 1, y0 + h - 1, lbl, KEYS[VU + 4]);
    g.text(x0 + w - 3, y0 + h - 1, "VU", KEYS[VU + 4]);
  };
  return (t) => {
    for (let i = 0; i < bg.length; i++) { g.ch[i] = "▒"; g.co[i] = bg[i]; }
    g.fill(0, 0, cols, 1, "▀", KEYS[UI + 2]);
    g.text(2, 0, " SESSION 14  ·  TAKE 3  ·  48k  ·  AUTO READ ", KEYS[UI + 1]);
    const tc = Math.floor(t * 30), ss = Math.floor(t) % 60, mm = Math.floor(t / 60) % 60;
    g.text(cols - 20, 0, ` 00:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(tc % 30).padStart(2, "0")} `, KEYS[CAP + 3]);
    for (let i = 0; i < CH.length; i++) {
      const x = SX + i * SW, e = env(i, t), f = fader(i, t);
      g.vline(x + SW - 1, 1, rows - 2, "│", KEYS[DESK + 4]);
      g.text(x + 1, 1, String(i + 1).padStart(2, "0"), KEYS[UI + 1]);
      g.set(x + 4, 1, "●", e > 0.85 ? KEYS[LED + 11] : KEYS[LEDD]);
      knob(x + 3, 2, 0.1 + i * 0.07, KEYS[UI]); g.text(x, 2, "GN", KEYS[UI + 2]);
      knob(x + 3, 4, 0.2 + 0.03 * i, KEYS[CAP]); g.text(x, 4, "HI", KEYS[UI + 2]);
      knob(x + 3, 5, 0.6 - 0.04 * i, KEYS[CAP + 2]); g.text(x, 5, "MD", KEYS[UI + 2]);
      knob(x + 3, 6, 0.35 + 0.05 * i, KEYS[CAP + 1]); g.text(x, 6, "LO", KEYS[UI + 2]);
      knob(x + 3, 8, 0.25 + 0.04 * Math.sin(i), KEYS[CAP + 4]); g.text(x, 8, "AX", KEYS[UI + 2]);
      knob(x + 3, 9, i % 2 ? 0.1 : 0.4, KEYS[UI + 3]); g.text(x, 9, "PN", KEYS[UI + 2]);
      const mute = (i === 9 && Math.floor(t / 6) % 2 === 1), solo = (i === 10 && t % 12 > 9);
      g.set(x + 1, 11, "M", mute ? KEYS[UI + 5] : KEYS[UI + 2]); g.set(x + 4, 11, "S", solo ? KEYS[CAP + 5] : KEYS[UI + 2]);
      if (mute) g.set(x + 2, 11, "■", KEYS[CAP]); if (solo) g.set(x + 3, 11, "■", KEYS[CAP + 5]);
      // fader slot and cap
      g.vline(x + 2, FY0, FY1, "│", KEYS[UI + 2]);
      for (let y = FY0; y <= FY1; y += 3) g.set(x + 1, y, "-", KEYS[UI + 4]);
      const fy = Math.round(FY1 - f * (FY1 - FY0));
      g.text(x + 1, fy - 1, "▄▄▄", KEYS[UI + 3]); g.text(x + 1, fy, "███", KEYS[CAP + (i % 6)]); g.text(x + 1, fy + 1, "▀▀▀", KEYS[UI + 4]);
      meterV(x + 4, FY0, FY1, mute ? 0 : e * (0.4 + f * 0.7));
      g.text(x, rows - 2, CH[i].slice(0, 5).padEnd(5), KEYS[CAP + (i % 6)]);
    }
    // master section
    const mx = SX + CH.length * SW + 1, mw = cols - mx - 2;
    g.fill(mx, 1, mw, rows - 2, "▓", KEYS[DESK + 2]);
    g.text(mx + 1, 1, "MASTER BUS", KEYS[UI]);
    const lr = (tt) => {
      let l = 0, r = 0;
      for (let i = 0; i < CH.length; i++) { const v = env(i, tt) * fader(i, tt); l += v * (i % 2 ? 0.7 : 1); r += v * (i % 2 ? 1 : 0.7); }
      return [clamp(l / 7.5), clamp(r / 7.5)];
    };
    let L = 0, R = 0;
    for (let k = 0; k < 6; k++) { const [l, r] = lr(t - k * 0.06); L += l / 6; R += r / 6; }
    const sm = (v) => v; // needles read the same drive
    needle(mx + 1, 3, mw - 2, 6, sm(L), "L");
    needle(mx + 1, 10, mw - 2, 6, sm(R), "R");
    const f = 0.7 + 0.05 * Math.sin(t * 0.2);
    const fx = mx + 3;
    g.vline(fx + 1, 18, 31, "│", KEYS[UI + 2]);
    const fy = Math.round(31 - f * 13);
    g.text(fx, fy - 1, "▄▄▄", KEYS[UI + 3]); g.text(fx, fy, "███", KEYS[UI + 5]); g.text(fx, fy + 1, "▀▀▀", KEYS[UI + 4]);
    meterV(fx + 5, 18, 31, L); meterV(fx + 7, 18, 31, R);
    g.text(fx + 10, 19, "0 dB", KEYS[UI + 1]); g.text(fx + 10, 25, "-12", KEYS[UI + 1]); g.text(fx + 10, 30, "-40", KEYS[UI + 1]);
    g.text(mx + 1, rows - 2, "MAIN L/R", KEYS[UI]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tap-tempo-counter":()=>{
/* tap-tempo-counter: a tap tempo tool, a pad flashing under each tap while the BPM readout settles and the interval history fills in. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "tap-tempo-counter",
  name: "Tap Tempo Counter",
  category: "music",
  note: "A tap tempo tool where each tap flashes the pad with a ripple while the BPM readout settles, the intervals chart fills and the beat lights lock in.",
  tags: ["tempo", "bpm", "tap", "tool", "app", "dashboard"],
  cols: 74, rows: 26, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#484f58", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#30363d", "#f2cc60", "#ffffff", "#161b22"]),
};

const D = {
  "0": "███│█ █│█ █│█ █│███", "1": " █ │██ │ █ │ █ │███", "2": "███│  █│███│█  │███", "3": "███│  █│███│  █│███",
  "4": "█ █│█ █│███│  █│  █", "5": "███│█  │███│  █│███", "6": "███│█  │███│█ █│███", "7": "███│  █│  █│  █│  █",
  "8": "███│█ █│███│█ █│███", "9": "███│█ █│███│  █│███", "-": "   │   │███│   │   ", ".": "   │   │   │   │ █ ", " ": "   │   │   │   │   ",
};
const TAPF = ["█████  ███  ████ ", "  █   █   █ █   █", "  █   █████ ████ ", "  █   █   █ █    ", "  █   █   █ █    "];

function big(g, x, y, s, co) {
  let cx = x;
  for (const c of s) {
    const rowsG = (D[c] || D[" "]).split("│");
    const w = c === "." ? 1 : 3;
    rowsG.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === "█" && (c !== "." || i === 1)) { g.set(cx + (c === "." ? 0 : i * 2), y + j, "█", co); if (c !== ".") g.set(cx + i * 2 + 1, y + j, "█", co); } });
    cx += c === "." ? 2 : w * 2 + 1;
  }
}

const SESS = [96, 128, 74, 140];
const NT = 10, IDLE = 3;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(12);
  const sessions = [];
  let t0 = 0.6;
  for (const bpm of SESS) {
    const taps = [];
    let tt = t0;
    for (let i = 0; i < NT; i++) { taps.push(tt); tt += (60 / bpm) * (1 + (R() - 0.5) * (i < 3 ? 0.16 : 0.06)); }
    const end = taps[NT - 1] + IDLE;
    sessions.push({ bpm, taps, start: t0 - 0.6, end });
    t0 = end + 0.6;
  }
  const LOOP = t0 - 0.6;
  return (T) => {
    g.clear();
    const t = T % LOOP;
    const s = sessions.find((q) => t >= q.start && t < q.end + 0.6) || sessions[0];
    const done = s.taps.filter((x) => x <= t);
    const n = done.length;
    const iv = []; for (let i = 1; i < n; i++) iv.push(done[i] - done[i - 1]);
    const mean = iv.length ? iv.reduce((a, b) => a + b, 0) / iv.length : 0;
    const bpm = mean ? 60 / mean : 0;
    const dev = iv.length > 1 ? Math.sqrt(iv.reduce((a, b) => a + (60 / b - bpm) ** 2, 0) / iv.length) : 0;
    const last = n ? t - done[n - 1] : 9;
    const locked = n === NT && last > 0.4;
    // window
    g.box(0, 0, cols, rows, "round", "2");
    g.text(2, 0, " Tap Tempo ", "0");
    g.text(cols - 15, 0, locked ? " ● LOCKED " : " ○ LISTENING ", locked ? "3" : "1");
    // pad
    const flash = last < 0.12;
    g.fill(2, 2, 26, 13, " ", "8");
    g.box(2, 2, 26, 13, flash ? "heavy" : "round", flash ? "5" : "2");
    for (let y = 3; y < 14; y++) for (let x = 3; x < 27; x++) g.set(x, y, flash ? "▓" : "░", flash ? "5" : "8");
    if (last < 0.6) {
      const rr = last * 22;
      for (let a = 0; a < 6.283; a += 0.08) {
        const x = Math.round(15 + Math.cos(a) * rr), y = Math.round(8.5 + Math.sin(a) * rr * 0.5);
        if (x > 2 && x < 27 && y > 2 && y < 14) g.set(x, y, "·", "9");
      }
    }
    TAPF.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "█") g.set(6 + i, 6 + j, "█", flash ? "a" : "0"); });
    g.text(4, 13, "space or click", "1");
    // readout
    g.text(32, 2, "BPM", "1");
    big(g, 32, 4, n >= 2 ? bpm.toFixed(1).padStart(5, " ") : "---.-", locked ? "3" : "0");
    g.text(32, 10, "spread", "1");
    g.text(40, 10, n >= 3 ? ("± " + dev.toFixed(1)).padStart(7) : "     --", "4");
    g.text(50, 10, "taps", "1");
    g.text(55, 10, String(n).padStart(2, "0") + "/" + NT, "0");
    g.text(32, 12, "target", "1");
    g.text(40, 12, locked ? `~${Math.round(bpm)}`.padStart(7) : "      ?", "7");
    for (let i = 0; i < 12; i++) g.set(50 + i * 2, 12, i < Math.min(12, Math.round(12 - Math.min(12, dev))) && n >= 3 ? "■" : "□", n >= 3 && i < 12 - dev ? "3" : "2");
    // beat lights
    g.hline(1, cols - 2, 15, "─", "8");
    g.text(2, 16, "beats", "1");
    for (let i = 0; i < NT; i++) {
      const on = i < n, cur = i === n - 1 && last < 0.25;
      g.set(9 + i * 3, 16, on ? "●" : "○", cur ? "a" : on ? (i % 4 === 0 ? "5" : "3") : "2");
    }
    // pulse after lock: the light keeps time
    if (locked) {
      const k = Math.floor((t - done[n - 1]) / mean);
      const ph = ((t - done[n - 1]) / mean) % 1;
      g.text(42, 16, "metronome", "1");
      for (let i = 0; i < 4; i++) g.set(53 + i * 2, 16, ph < 0.25 && k % 4 === i ? "●" : "·", k % 4 === i && ph < 0.25 ? (i === 0 ? "5" : "3") : "2");
    }
    // interval chart
    g.text(2, 18, "intervals ms", "1");
    g.box(1, 19, cols - 2, 6, "light", "8");
    for (let i = 0; i < iv.length; i++) {
      const ms = iv[i] * 1000;
      const h = Math.max(1, Math.min(3, Math.round((ms / 900) * 3)));
      const x = 3 + i * 7;
      for (let q = 0; q < h; q++) g.text(x, 23 - q, "████", Math.abs(60 / iv[i] - bpm) < 3 ? "4" : "6");
      g.text(x, 20, String(Math.round(ms)).padStart(4, " "), "0");
    }
    g.text(cols - 13, 18, `avg ${mean ? String(Math.round(mean * 1000)).padStart(4) : "  --"}ms`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"vinyl-crate-digging":()=>{
/* vinyl-crate-digging: a hand flipping through records in a wooden crate, each sleeve tipping forward to reveal the next cover. */
const { Grid, palette, gradient, KEYS, fbm, clamp, rng, smooth }=lib_kit;

const P = [];
const add = (c) => { const o = P.length; P.push(...c); return o; };
const SHOP = add(gradient(["#0c0a0e", "#16121a", "#221a26"], 3));
const WOOD = add(gradient(["#3a1e0c", "#5e3418", "#865026", "#a86a34", "#c88a4a"], 5));
const ART = add([
  "#ff5a3a", "#ffd23a", "#1a2a5a", // 0
  "#3ad8c8", "#0e3a4a", "#f4ecd8", // 1
  "#e83a8a", "#2a0e3a", "#ff9ad0", // 2
  "#f0e6c8", "#1a1a1a", "#d8342e", // 3
  "#5aff8a", "#0e2a1a", "#c8f05a", // 4
  "#3a8aff", "#f4f4f0", "#ff8a3a", // 5
  "#ffb03a", "#5a1a0e", "#ffe8a0", // 6
  "#9a5aff", "#ffd8f0", "#1a0e2a", // 7
]);
const SLEEVE = add(["#e8e2d4", "#a8a090", "#2a2a2e", "#5a5a60"]);
const SKIN = add(["#a05c3c", "#c8805a", "#e6a27c"]);
const UI = add(["#ff6a2a", "#ffffff", "#1a1a1a"]);

const meta = {
  slug: "vinyl-crate-digging",
  name: "Vinyl Crate Digging",
  category: "music",
  note: "A hand digs through a wooden crate of records, tipping each sleeve forward to reveal the next bold cover with its price sticker.",
  tags: ["vinyl", "records", "crate digging", "record shop", "retro", "hero"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(P),
};

const N = 24, CW = 44, CH = 20, X0 = 26, Y0 = 4, FLIP = 1.7;
const TITLES = ["NIGHT SWIM", "LOW SUN", "STATIC", "GLASS CITY", "SLOW WAVES", "PARADE", "FAR NORTH", "SOFT RIOT"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = rng(21);
  const recs = Array.from({ length: N }, (_, i) => ({ style: i % 6, pal: (i * 5) % 8, title: TITLES[(i * 3) % 8], price: 4 + Math.floor(R() * 12), seed: R() * 10 }));
  const shop = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    // shelves of spines behind
    const shelf = y % 8 === 7;
    const sp = Math.floor(x / 2) * 7 + Math.floor(y / 8) * 13;
    const v = clamp(0.3 + (fbm(x * 0.1, y * 0.2, 2) - 0.5) * 0.4);
    shop.push(shelf ? ["▀", KEYS[WOOD + 1]] : x % 2 ? ["▌", KEYS[ART + (sp % 24)]] : ["▒", KEYS[SHOP + Math.min(2, Math.floor(v * 3))]]);
  }
  const art = (r, u, v) => {
    const a = ART + r.pal * 3;
    const c0 = KEYS[a], c1 = KEYS[a + 1], c2 = KEYS[a + 2];
    switch (r.style) {
      case 0: { const d = Math.hypot((u - 0.5) * 2, (v - 0.45) * 2); return d < 0.55 ? ["█", c0] : v > 0.62 ? ["▓", c2] : ["█", c1]; }
      case 1: return Math.floor((u + v) * 7 + r.seed) % 2 ? ["█", c0] : ["█", c1];
      case 2: { const m = Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)); return Math.floor(m * 10) % 2 ? ["█", c0] : ["█", c2]; }
      case 3: return (Math.floor(u * 8) + Math.floor(v * 8)) % 2 ? ["█", c0] : ["▓", c1];
      case 4: return Math.sin(u * 12 + Math.floor(v * 7) * 1.3) * 0.3 + (v * 7 % 1) > 0.6 ? ["█", c0] : ["█", c1];
      default: return u < 0.5 ? (v < 0.5 ? ["█", c0] : ["█", c2]) : (v < 0.5 ? ["█", c1] : ["▓", c0]);
    }
  };
  const drawCover = (r, top, h, full) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < CW; x++) {
      const v = h > 1 ? y / (h - 1) : 0;
      const [ch, co] = art(r, x / (CW - 1), v);
      g.set(X0 + x, top + y, ch, co);
    }
    if (full) {
      g.fill(X0 + 2, top + h - 4, r.title.length + 2, 1, "█", KEYS[UI + 2]);
      g.text(X0 + 3, top + h - 4, r.title, KEYS[UI + 1]);
      const pr = ("$" + r.price).padEnd(3);
      g.text(X0 + CW - 8, top + 1, "▄▄▄▄▄▄", KEYS[UI]);
      g.text(X0 + CW - 8, top + 2, "█" + pr + " █", KEYS[UI]);
      g.text(X0 + CW - 7, top + 2, pr, KEYS[UI + 1]);
      g.text(X0 + CW - 8, top + 3, "▀▀▀▀▀▀", KEYS[UI]);
    }
  };
  return (t) => {
    for (let i = 0; i < shop.length; i++) { g.ch[i] = shop[i][0]; g.co[i] = shop[i][1]; }
    const n = Math.floor(t / FLIP), f = (t % FLIP) / FLIP;
    const cur = n % N, nxt = (n + 1) % N;
    const tip = smooth(clamp((f - 0.45) / 0.4));
    // records further back peeking above
    for (let d = 4; d >= 1; d--) {
      const r = recs[(cur + d) % N];
      const top = Y0 - d + (d === 1 ? 0 : 0);
      drawCover(r, top, CH, false);
    }
    // the record about to be seen sits upright behind the current one
    drawCover(recs[nxt], Y0, CH, true);
    // current record tips forward toward us
    const h = Math.max(2, Math.round(CH * (1 - tip * 0.88)));
    const top = Y0 + (CH - h);
    if (tip < 1) {
      drawCover(recs[cur], top, h, h > CH - 2);
      if (tip > 0) g.hline(X0, X0 + CW - 1, top, "▀", KEYS[SLEEVE]);
    }
    // flipped sleeves leaning in front: their backs
    for (let k = 0; k < 3; k++) {
      const y = Y0 + CH - 2 + k;
      const back = recs[(cur - k - (tip >= 1 ? 0 : 1) + N * 2) % N];
      for (let x = 0; x < CW; x++) g.set(X0 + x, y, x % 9 === 4 ? "▒" : "█", KEYS[SLEEVE + (k % 2 ? 1 : 0)]);
      g.text(X0 + 2, y, back.title.slice(0, 10), KEYS[SLEEVE + 2]);
    }
    // crate
    for (let y = 23; y < rows; y++) for (let x = 14; x < 82; x++) {
      const plank = (y - 23) % 3 === 2;
      const hole = y >= 25 && y <= 26 && x >= 42 && x <= 53;
      const v = clamp(0.55 + (fbm(x * 0.05, y * 0.9, 2, 4) - 0.5) * 0.6 - (plank ? 0.35 : 0) - (x < 16 || x > 79 ? 0.2 : 0));
      g.set(x, y, hole ? "█" : plank ? "▄" : "█", hole ? KEYS[SHOP] : KEYS[WOOD + Math.min(4, Math.floor(v * 5))]);
    }
    for (let y = 14; y < 23; y++) { for (const sx of [14, 15, 80, 81]) g.set(sx, y, "█", KEYS[WOOD + (sx < 20 ? 2 : 1)]); }
    // hand on the top edge of the record in play
    const hy = tip < 1 ? top : Y0;
    const hx = X0 + CW / 2 + 4 + Math.sin(t * 0.7) * 2;
    const hxi = Math.round(hx);
    for (let y = 0; y < hy; y++) {
      const w = y >= hy - 3 ? 5 : 3;
      for (let x = -w; x <= w; x++) g.set(hxi + x, y, "█", KEYS[SKIN + (Math.abs(x) === w ? 0 : x < 0 ? 1 : 2)]);
    }
    for (let k = -4; k <= 4; k += 2) g.set(hxi + k, hy - 1, "▄", KEYS[SKIN]);
    g.text(hxi - 5, hy, "▀▀▀▀▀▀▀▀▀▀▀", KEYS[SKIN + 1]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
