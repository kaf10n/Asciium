// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"amber-ledger-spreadsheet":()=>{
/* amber-ledger-spreadsheet: an amber monochrome spreadsheet where figures are typed in, totals recalculate and a bar graph is drawn. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "amber-ledger-spreadsheet",
  name: "Amber Ledger Spreadsheet",
  category: "retro",
  note: "An amber screen spreadsheet where the cell pointer moves to a figure, a new value is typed on the entry line, the totals recalculate and the sheet flips to a bar graph.",
  tags: ["retro", "spreadsheet", "amber", "finance", "data", "terminal"],
  cols: 82, rows: 25, fps: 20,
  palette: palette(["#ffc24a", "#e09a20", "#9a6410", "#4a300a", "#ffe6a8", "#2a1a06"]),
};

const ITEMS = ["Rent", "Groceries", "Heating", "Telephone", "Car", "Savings"];
const BASE = [[1950, 1950, 1950, 1950], [820, 790, 860, 910], [410, 180, 120, 395], [96, 102, 99, 110], [340, 515, 280, 300], [300, 300, 300, 600]];
const EDITS = [
  { at: 1.0, r: 1, c: 1, v: 905, s: "905" },
  { at: 5.0, r: 2, c: 3, v: 520, s: "520" },
  { at: 9.0, r: 5, c: 2, v: 450, s: "450" },
];
const GRAPH = 13.5, PERIOD = 19;
const fmt = (n) => n.toLocaleString("en-US");

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const CW = 10, X0 = 4;
  const colX = (c) => X0 + c * CW;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const v = BASE.map((r) => r.slice());
    let cur = { r: 0, c: 1 }, entry = "", typingEdit = null, lastCommit = -9;
    for (const e of EDITS) {
      const moveT = e.at, typeT = e.at + 1.0, commitT = typeT + e.s.length * 0.25 + 0.4;
      if (lt >= moveT) {
        const k = Math.min(1, (lt - moveT) / 0.9);
        cur = { r: Math.round(cur.r + (e.r - cur.r) * k), c: Math.round(cur.c + (e.c - cur.c) * k) };
      }
      if (lt >= typeT && lt < commitT) { typingEdit = e; entry = e.s.slice(0, Math.floor((lt - typeT) / 0.25) + 1); }
      if (lt >= commitT) { v[e.r][e.c] = e.v; lastCommit = commitT; }
    }
    const recalc = lt - lastCommit < 0.7;
    const rowT = v.map((r) => r.reduce((a, b) => a + b, 0));
    const colT = [0, 1, 2, 3].map((c) => v.reduce((a, r) => a + r[c], 0));
    const grand = rowT.reduce((a, b) => a + b, 0);
    // top lines
    const cellName = "ABCDEFG"[cur.c + 1] + (cur.r + 5);
    if (lt < GRAPH) {
      g.text(0, 0, cellName + ": (V) " + fmt(v[cur.r][cur.c]), "0");
      g.text(0, 1, typingEdit ? entry : "", "4");
      if (typingEdit && Math.floor(lt * 4) % 2 === 0) g.set(entry.length, 1, "█", "0");
    } else g.text(0, 0, "GRAPH: BAR   RANGE B5..E10", "0");
    g.text(W - 8, 0, typingEdit ? "VALUE" : recalc ? "CALC " : "READY", recalc ? "4" : "1");
    // column header
    g.fill(0, 2, W, 1, "▄", "3");
    for (let c = 0; c < 7; c++) g.text(colX(c) + 4, 2, "ABCDEFG"[c], "0");
    for (let r = 0; r < 20; r++) g.text(0, 3 + r, String(r + 1).padStart(3), "2");
    if (lt < GRAPH) {
      const put = (r, c, s, co, right = true) => g.text(colX(c) + (right ? CW - 1 - s.length : 0), 3 + r, s, co);
      put(0, 0, "HOUSEHOLD BUDGET 1987", "0", false);
      ["Q1", "Q2", "Q3", "Q4", "TOTAL"].forEach((h, i) => put(2, i + 1, h, "0"));
      for (let c = 0; c < 6; c++) put(3, c, "-".repeat(CW - 1), "3", false);
      ITEMS.forEach((name, r) => {
        put(4 + r, 0, name, "1", false);
        for (let c = 0; c < 4; c++) put(4 + r, c + 1, fmt(v[r][c]), "1");
        put(4 + r, 5, fmt(rowT[r]), recalc ? "4" : "0");
      });
      for (let c = 0; c < 6; c++) put(10, c, "=".repeat(CW - 1), "3", false);
      put(11, 0, "TOTAL", "0", false);
      for (let c = 0; c < 4; c++) put(11, c + 1, fmt(colT[c]), recalc ? "4" : "0");
      put(11, 5, fmt(grand), recalc ? "4" : "0");
      put(13, 0, "Monthly", "1", false);
      put(13, 5, fmt(Math.round(grand / 12)), recalc ? "4" : "1");
      put(14, 0, "Heat share", "1", false);
      put(14, 5, ((rowT[2] / grand) * 100).toFixed(1) + "%", recalc ? "4" : "1");
      // the cell pointer
      const px = colX(cur.c + 1), py = 3 + 4 + cur.r;
      for (let x = px; x < px + CW - 1; x++) if (g.get(x, py) === " ") g.set(x, py, "▒", "2");
      for (let x = px; x < px + CW - 1; x++) if (g.get(x, py) !== "▒") g.set(x, py, g.get(x, py), "4");
    } else {
      // bar graph of quarter totals, each item stacked as its own shade
      const k = Math.min(1, (lt - GRAPH) / 1.5);
      const SH = ["█", "▓", "▒", "░", "▓", "█"], CO = ["0", "1", "0", "1", "2", "4"];
      const maxT = Math.max(...colT);
      const base = 20;
      for (let q = 0; q < 4; q++) {
        let y = base;
        const x = 12 + q * 15;
        for (let r = 0; r < 6; r++) {
          const hgt = (v[r][q] / maxT) * 15 * k;
          const y1 = base - ((v.slice(0, r + 1).reduce((a, rr) => a + rr[q], 0)) / maxT) * 15 * k;
          for (let yy = Math.round(y1); yy < Math.round(y); yy++) g.text(x, 3 + yy - 3, SH[r].repeat(8), CO[r]);
          y = y1; void hgt;
        }
        g.text(x + 3, 21, "Q" + (q + 1), "0");
        if (k >= 1) g.text(x + 1, Math.round(y) - 1, fmt(colT[q]).padStart(6), "4");
      }
      g.hline(10, 72, 20, "─", "2");
      ITEMS.forEach((name, r) => g.text(74, 6 + r * 2, SH[r] + SH[r] + " " + name.slice(0, 4), CO[r]));
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"basic-loop-prompt":()=>{
/* basic-loop-prompt: a 1980s home computer BASIC screen where a short loop is typed, listed and run. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "basic-loop-prompt",
  name: "Home Computer BASIC",
  category: "retro",
  note: "An 8-bit home computer screen inside its thick border, where a short BASIC loop is typed at the READY prompt and run as a scrolling sine wave of stars.",
  tags: ["retro", "basic", "8-bit", "programming", "terminal", "hero"],
  cols: 72, rows: 28, fps: 20,
  palette: palette(["#a5a5ff", "#4242e7", "#3232b8", "#6c6cff", "#ffffff", "#ffee88", "#7ee7ff", "#ff9ad5", "#2e2aa6"]),
};

const PROG = [
  "10 REM STAR WAVE",
  "20 FOR I=0 TO 999",
  "30 X=INT(22+19*SIN(I/4))",
  "40 PRINT TAB(X);\"*  *\"",
  "50 NEXT I",
];
const PERIOD = 24;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const BX = 6, BY = 3, IW = W - 12, IH = H - 6;
  const RATE = 0.075;
  // timeline of typed lines
  const events = [];
  let tt = 1.2;
  const typed = (s) => { events.push({ s, t0: tt, t1: tt + s.length * RATE }); tt += s.length * RATE + 0.35; };
  PROG.forEach(typed);
  typed("LIST");
  const LIST_T = tt;
  tt += 0.9;
  typed("RUN");
  const RUN_T = tt;
  const BREAK_T = 19.5;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // border: chunky blocks with soft banding
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const inner = x >= BX && x < BX + IW && y >= BY && y < BY + IH;
      if (inner) { g.set(x, y, "█", "8"); continue; }
      const edge = x === BX - 1 || x === BX + IW || y === BY - 1 || y === BY + IH;
      g.set(x, y, edge ? "▓" : "█", edge ? "3" : (x + y) % 9 === 0 ? "3" : "0");
    }
    // build screen lines
    const lines = [];
    lines.push(["    **** HOME BASIC V2 ****", "6"]);
    lines.push([" 64K RAM SYSTEM  38911 BASIC BYTES FREE", "0"]);
    lines.push(["", "0"]);
    lines.push(["READY.", "4"]);
    let cursorLine = -1, cursorCol = 0;
    for (const e of events) {
      if (lt < e.t0) break;
      const n = Math.min(e.s.length, Math.floor((lt - e.t0) / RATE));
      lines.push([e.s.slice(0, n), "4"]);
      cursorLine = lines.length - 1; cursorCol = n;
      if (lt < e.t1 + 0.2) break;
      cursorLine = -1;
      if (e.s === "LIST") {
        PROG.forEach((p) => lines.push([p, "0"]));
        lines.push(["READY.", "4"]);
      }
    }
    let running = false;
    if (lt >= RUN_T + 0.3) {
      running = lt < BREAK_T;
      const n = Math.floor((Math.min(lt, BREAK_T) - RUN_T - 0.3) * 14);
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(22 + 19 * Math.sin(i / 4));
        lines.push([" ".repeat(x) + "*  *", i % 3 === 0 ? "5" : i % 3 === 1 ? "7" : "6"]);
      }
      if (lt >= BREAK_T) {
        lines.push(["", "0"]);
        lines.push(["BREAK IN 40", "4"]);
        lines.push(["READY.", "4"]);
      }
    }
    if (cursorLine < 0 && !running) { lines.push(["", "4"]); cursorLine = lines.length - 1; cursorCol = 0; }
    const start = Math.max(0, lines.length - IH);
    for (let i = start; i < lines.length; i++) {
      const [s, c] = lines[i];
      g.block(BX + 1, BY + i - start, s.slice(0, IW - 2), c);
    }
    if (cursorLine >= start && Math.floor(lt * 2.5) % 2 === 0) g.set(BX + 1 + Math.min(cursorCol, IW - 3), BY + cursorLine - start, "█", "0");
    // status in the bottom border, like a cartridge label
    g.text(BX, H - 2, running ? " RUNNING " : " READY ", running ? "5" : "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cassette-tape-loader":()=>{
/* cassette-tape-loader: a home computer loading a game from cassette, border stripes racing while the loading screen paints in. */
const { Grid, palette, noise2, clamp }=lib_kit;

const C = ["#000000", "#d70000", "#00d7d7", "#0000d7", "#d7d700", "#ffffff", "#d700d7", "#00d700", "#ff4040", "#40ffff",
  "#0a1a4a", "#14306e", "#2a5aa8", "#6a9ad8", "#f0a040", "#ffd080", "#5a3a20", "#2a6a2a", "#4aa04a", "#a0e070", "#ffffff", "#b0b0c0"];

const meta = {
  slug: "cassette-tape-loader",
  name: "Cassette Tape Loading",
  category: "retro",
  note: "An 8-bit computer loading from cassette, the border flashing pilot tone and data stripes while the loading screen picture paints in band by band.",
  tags: ["retro", "loading", "cassette", "8-bit", "loader", "nostalgia"],
  cols: 84, rows: 32, fps: 25,
  palette: palette(C),
};

const PERIOD = 20;
const hash = (n) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const BX = 8, BY = 3, IW = W - 16, IH = H - 6;
  // the loading screen picture, painted once: sunset sky, mountains, lake, a castle
  const pic = [];
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    const u = x / IW, v = y / IH;
    let ch = "█", co = "a";
    const ridge = 0.5 + 0.12 * Math.sin(u * 9) + 0.08 * Math.sin(u * 23 + 1) - 0.18 * Math.exp(-((u - 0.3) ** 2) * 60);
    const sun = Math.hypot((u - 0.72) * 2, v - 0.32);
    if (v < ridge) {
      const k = v / ridge;
      co = k < 0.3 ? "a" : k < 0.55 ? "b" : k < 0.75 ? "c" : k < 0.9 ? "e" : "f";
      ch = (x + y) % 2 && k > 0.5 && k < 0.6 ? "▓" : "█";
      if (sun < 0.12) { co = sun < 0.08 ? "k" : "f"; ch = "█"; }
    } else if (v < 0.72) {
      const k = noise2(x * 0.3, y * 0.5, 4);
      co = k > 0.55 ? "h" : "g"; ch = k > 0.7 ? "▓" : "█";
    } else {
      const k = (v - 0.72) / 0.28;
      co = k < 0.4 ? "c" : "b"; ch = (x * 3 + y * 7) % 11 === 0 ? "▒" : "█";
      if (Math.abs(u - 0.72) < 0.05 - k * 0.02 && y % 2 === 0) co = "f";
    }
    // castle silhouette on the left hill
    const cx = Math.floor(IW * 0.3);
    const top = Math.floor(IH * 0.38);
    if (x > cx - 6 && x < cx + 6 && y >= top && y < Math.floor(IH * 0.6)) { co = "0"; ch = "█"; }
    if ((x === cx - 6 || x === cx + 5 || x === cx) && y >= top - 3 && y < top) { co = "0"; ch = "█"; }
    if (x === cx && y === top + 3) { co = "4"; ch = "▪"; }
    pic.push([ch, co]);
  }
  // band order of the reveal: thirds, then rows by 8 within each third, like real screen memory
  const order = [];
  const third = Math.ceil(IH / 3);
  for (let b = 0; b < 3; b++) for (let k = 0; k < 4; k++) for (let r = k; r < third; r += 4) { const y = b * third + r; if (y < IH) order.push(y); }
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const P1 = 2.4, HDR = 3.2, P2 = 4.8, DATA = 17.2;
    let phase = lt < P1 ? "pilot" : lt < HDR ? "data" : lt < P2 ? "pilot" : lt < DATA ? "data" : "done";
    // border stripes
    const frame = Math.floor(t * 25);
    for (let y = 0; y < H; y++) {
      let co;
      if (phase === "pilot") co = Math.floor((y + t * 55) / 3) % 2 ? "1" : "2";
      else if (phase === "data") co = hash(y * 131 + frame * 977) > 0.5 ? "3" : "4";
      else co = "5";
      for (let x = 0; x < W; x++) {
        if (x >= BX && x < BX + IW && y >= BY && y < BY + IH) continue;
        g.set(x, y, "█", co);
      }
    }
    // inner screen
    if (lt < HDR) {
      g.text(BX + 1, BY + 1, "LOAD \"\"", "5");
      if (lt > 1.0) g.text(BX + 1, BY + IH - 2, "Press PLAY on tape", "5");
    } else {
      if (lt < P2 + 0.4) g.text(BX + 1, BY + 1, "Program: SKY RAIDER", "5");
      const k = clamp((lt - P2) / (DATA - P2 - 0.6));
      const kp = clamp(k / 0.75), ka = clamp((k - 0.75) / 0.25);
      const n = Math.floor(kp * order.length);
      const attrRows = Math.floor(ka * IH);
      const DARK = "0abg3";
      for (let i = 0; i < n; i++) {
        const y = order[i];
        for (let x = 0; x < IW; x++) {
          const [ch, co] = pic[y * IW + x];
          if (y < attrRows) g.set(BX + x, BY + y, ch, co);
          else if (DARK.includes(co)) g.set(BX + x, BY + y, (x + y) % 3 === 0 ? "░" : " ", "l");
          else g.set(BX + x, BY + y, ch, "5");
        }
      }
      if (lt > DATA) {
        // title text over the finished picture
        const title = " SKY RAIDER ";
        g.text(BX + Math.floor((IW - title.length) / 2), BY + 2, title, "4");
        const sub = " (c) 1985  PRESS ANY KEY ";
        if (Math.floor(lt * 2) % 2 === 0) g.text(BX + Math.floor((IW - sub.length) / 2), BY + IH - 2, sub, "5");
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"chiptune-tracker":()=>{
/* chiptune-tracker: a four channel music tracker playing a song, pattern rows scrolling past the play line with meters and scopes. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "chiptune-tracker",
  name: "Chiptune Tracker",
  category: "retro",
  note: "A four channel music tracker plays a chiptune, note rows scrolling up past the play line while the meters jump, the channel scopes wiggle and the pattern counter steps.",
  tags: ["retro", "music", "tracker", "chiptune", "demoscene", "dashboard"],
  cols: 100, rows: 32, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#79c0ff", "#d2a8ff", "#ffa657", "#7ee787", "#f2cc60", "#ff7b72", "#56d4dd", "#1f6feb", "#0d1f3a", "#161b22"]),
};

const NN = ["C-", "C#", "D-", "D#", "E-", "F-", "F#", "G-", "G#", "A-", "A#", "B-"];
const SAMPLES = ["kick", "snare", "closed hat", "bass saw", "chord arp", "lead pulse", "pad", "noise sweep"];
const ROOTS = [9, 5, 0, 7], MINOR = [true, false, false, false];
const PENTA = [0, 3, 5, 7, 10];
const RPS = 6.5, ROWS = 64, PATS = 4;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // song data: [pattern][row][channel] = {n, i, e} or null
  const song = [];
  for (let p = 0; p < PATS; p++) {
    const R = rng(31 + p * 5);
    const pat = [];
    for (let r = 0; r < ROWS; r++) {
      const ch = [null, null, null, null];
      const bar = Math.floor(r / 16), root = ROOTS[bar];
      if (r % 8 === 0) ch[0] = { n: 36, i: 1, e: "..." };
      else if (r % 8 === 4) ch[0] = { n: 38, i: 2, e: "..." };
      else if (r % 2 === 1 && p > 0) ch[0] = { n: 54, i: 3, e: "C" + (r % 4 === 1 ? "20" : "10") };
      if (r % 2 === 0) ch[1] = { n: 24 + root + (r % 4 === 2 ? 12 : 0), i: 4, e: r % 16 === 14 ? "E91" : "..." };
      if (r % 4 === 0) ch[2] = { n: 48 + root, i: 5, e: MINOR[bar] ? "037" : "047" };
      if (p > 1 || r >= 32) {
        if (R() < 0.42 && r % 2 === 0) ch[3] = { n: 60 + PENTA[Math.floor(R() * 5)] + (R() < 0.25 ? 12 : 0), i: 6, e: R() < 0.3 ? "4" + "48"[Math.floor(R() * 2)] + "3" : "..." };
      }
      if (r === 63 && p === 3) ch[3] = { n: 72, i: 8, e: "F06" };
      pat.push(ch);
    }
    song.push(pat);
  }
  const ORDER = [0, 1, 2, 3];
  const PERIOD = (ROWS * PATS) / RPS;
  const noteStr = (c) => (c ? NN[c.n % 12] + Math.floor(c.n / 12) : "---");
  const lastHit = (pi, r, k) => {
    for (let a = 0; a < 16; a++) {
      let rr = r - a, pp = pi;
      while (rr < 0) { rr += ROWS; pp = (pp + PATS - 1) % PATS; }
      if (song[ORDER[pp]][rr][k]) return [a, song[ORDER[pp]][rr][k]];
    }
    return [99, null];
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const abs = lt * RPS;
    const row = Math.floor(abs) % ROWS, pos = Math.floor(abs / ROWS) % PATS;
    const frac = abs % 1;
    // title bar
    g.fill(0, 0, W, 1, "▀", "c");
    g.text(1, 0, "TRACKER", "8");
    g.text(10, 0, "NIGHT DRIVE.MOD", "0");
    g.text(30, 0, "BPM 125  SPD 6  POS " + String(pos).padStart(2, "0") + "/" + String(PATS - 1).padStart(2, "0") + "  PAT " + String(ORDER[pos]).padStart(2, "0") + "  ROW " + String(row).padStart(2, "0"), "1");
    const secs = Math.floor(lt);
    g.text(W - 8, 0, String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0"), "7");
    // samples list
    g.box(0, 1, 26, 10, "light", "3");
    g.text(2, 1, " Samples ", "1");
    const hits = [0, 1, 2, 3].map((k) => lastHit(pos, row, k));
    SAMPLES.forEach((s, i) => {
      const active = hits.some(([a, c]) => c && c.i === i + 1 && a < 2);
      g.text(2, 2 + i, String(i + 1).padStart(2, "0") + " " + s, active ? "8" : "1");
    });
    // meters and scopes per channel
    const CH_CO = ["9", "4", "5", "7"];
    for (let k = 0; k < 4; k++) {
      const x0 = 27 + k * 18;
      g.box(x0, 1, 17, 10, "light", "3");
      g.text(x0 + 2, 1, " CH" + (k + 1) + " ", CH_CO[k]);
      const [age, c] = hits[k];
      const lvl = Math.max(0, 1 - (age + frac) * 0.14);
      // vertical meter
      for (let y = 0; y < 8; y++) {
        const on = (7 - y) / 8 < lvl;
        g.text(x0 + 1, 2 + y, on ? "██" : "░░", on ? (y < 2 ? "9" : y < 4 ? "8" : "7") : "3");
      }
      // scope
      for (let x = 0; x < 12; x++) {
        let v = 0;
        if (c) {
          const ph = (x / 12) * (2 + (c.n % 12) / 4) + t * 3;
          v = k === 0 ? Math.sin(ph * 6.28) * (age < 1 ? 1 : 0.4) : k === 1 ? ((ph % 1) * 2 - 1) : k === 2 ? (ph % 1 < 0.5 ? 1 : -1) : Math.sin(ph * 6.28) * 0.9;
          v *= lvl;
        }
        const y = Math.round(5.5 - v * 3.2);
        g.set(x0 + 4 + x, Math.max(2, Math.min(9, y)), "•", CH_CO[k]);
      }
    }
    // pattern view
    const PY = 12, PH = H - PY - 1, mid = PY + Math.floor(PH / 2);
    g.box(0, PY - 1, W, PH + 2, "double", "3");
    for (let y = PY; y < PY + PH; y++) {
      const r = row + (y - mid);
      let pp = pos, rr = r;
      if (rr < 0) { rr += ROWS; pp = (pos + PATS - 1) % PATS; }
      if (rr >= ROWS) { rr -= ROWS; pp = (pos + 1) % PATS; }
      const cur = y === mid;
      if (cur) g.fill(1, y, W - 2, 1, "▒", "c");
      g.text(2, y, String(rr).padStart(2, "0"), cur ? "8" : rr % 16 === 0 ? "6" : rr % 4 === 0 ? "1" : "2");
      for (let k = 0; k < 4; k++) {
        const x = 6 + k * 23;
        g.set(x - 1, y, "│", "3");
        const c = song[ORDER[pp]][rr][k];
        const dim = pp !== pos;
        g.text(x + 1, y, noteStr(c), c ? (cur ? "0" : dim ? "1" : "0") : "2");
        g.text(x + 5, y, c ? String(c.i).padStart(2, "0") : "..", c ? "a" : "2");
        g.text(x + 8, y, c ? "v" + (k === 3 ? "48" : "64") : "...", c ? "7" : "2");
        g.text(x + 13, y, c ? c.e : "...", c && c.e !== "..." ? "5" : "2");
      }
    }
    g.set(1, mid, "►", "8"); g.set(W - 2, mid, "◄", "8");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"computer-lab-terminals":()=>{
/* computer-lab-terminals: a school computer lab with three terminals, each screen busy with its own program under a ticking wall clock. */
const { Grid, palette, gradient, KEYS, bigText }=lib_kit;

const WALL = gradient(["#2a2f3a", "#363c4a", "#2e3340"], 4);
const C = [...WALL, "#d8ccaa", "#b8ac8a", "#8a8068", "#5a5444", "#0c0e0c", "#33ff66", "#1a8a3a", "#ffb000", "#8a5a00", "#d0e8ff", "#6a8aaa",
  "#a8b0a0", "#3a2618", "#1f3a2a", "#5a3c26", "#6a4630", "#8a6040", "#f0f0e8", "#ff7b72", "#e6edf3", "#1c1f26", "#26292f", "#79c0ff", "#f2cc60"];

const meta = {
  slug: "computer-lab-terminals",
  name: "School Computer Lab",
  category: "retro",
  note: "A school computer lab with three beige terminals on a long desk, one listing a BASIC program in green, one compiling in amber and one playing a bat and ball game, under a ticking wall clock.",
  tags: ["retro", "computer lab", "school", "terminals", "scene", "wallpaper"],
  cols: 112, rows: 36, fps: 20,
  palette: palette(C),
};
const K = (i) => KEYS[i];
const BEIGE = K(4), BEIGE2 = K(5), BEIGE3 = K(6), BEIGE4 = K(7), SCR = K(8);
const BASIC = ["10 PRINT \"GUESS MY NUMBER\"", "20 N=INT(RND(1)*100)+1", "30 INPUT \"YOUR GUESS\";G", "40 IF G<N THEN PRINT \"HIGHER\"", "50 IF G>N THEN PRINT \"LOWER\"", "60 IF G<>N THEN 30", "70 PRINT \"YOU GOT IT!\"", "80 END", "RUN", "GUESS MY NUMBER", "YOUR GUESS? 50", "LOWER", "YOUR GUESS? 25", "HIGHER", "YOUR GUESS? 37", "HIGHER", "YOUR GUESS? 43", "YOU GOT IT!", "READY."];
const COMPILE = ["$ cc -O2 stars.c", "stars.c: 212 lines", "pass 1: parse", "pass 2: types", "pass 3: code", "optimise  ok", "link  libm.a", "a.out  14,880 bytes", "$ ./a.out", "plotting 400 stars", "frame 1 ok", "frame 2 ok", "frame 3 ok", "done in 3.2 s", "$ ls", "a.out stars.c notes.txt", "$"];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const SW = 26, SH = 11;
  const scroll = (lines, t, rate, x0, y0, co) => {
    const n = Math.floor(t * rate) % (lines.length + 6);
    const vis = lines.slice(0, Math.min(lines.length, n));
    const top = Math.max(0, vis.length - (SH - 1));
    vis.slice(top).forEach((l, i) => g.text(x0, y0 + i, l.slice(0, SW - 1), co));
    if (Math.floor(t * 3) % 2 === 0) g.set(x0, y0 + Math.min(SH - 1, vis.length - top), "█", co);
  };
  const game = (t, x0, y0) => {
    // bricks
    const P = 9;
    const lt = t % P;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
      const hit = (r * 8 + c) % 5 === 1 && lt > 2 + ((r * 8 + c) % 7);
      if (!hit) g.text(x0 + 1 + c * 3, y0 + 1 + r, "▀▀", r === 0 ? K(22) : r === 1 ? K(27) : K(26));
    }
    const bx = 12 + Math.round(Math.asin(Math.sin(t * 1.9)) / (Math.PI / 2) * 11), by = 6 + Math.round(Math.asin(Math.sin(t * 2.7)) / (Math.PI / 2) * 3);
    g.set(x0 + bx, y0 + by, "●", K(13));
    const px = Math.max(1, Math.min(SW - 6, bx - 2));
    g.text(x0 + px, y0 + SH - 1, "▀▀▀▀", K(13));
    g.text(x0, y0, "SCORE " + String(40 + Math.floor(lt * 3) * 10).padStart(4, "0"), K(14));
  };
  return (t) => {
    g.clear();
    // wall
    for (let y = 0; y < 22; y++) for (let x = 0; x < W; x++) g.set(x, y, (x * 5 + y * 11) % 17 === 0 ? "▓" : "█", K(Math.min(3, Math.floor(y / 6))));
    // sign and clock
    g.fill(4, 1, 26, 5, "█", K(17));
    g.text(6, 2, "COMPUTER ROOM 4", K(23));
    g.text(6, 3, "no food or drink", K(15));
    g.text(6, 4, "save to your disk", K(15));
    // digital wall clock
    const secs = 14 * 3600 + 7 * 60 + Math.floor(t);
    const hh = String(Math.floor(secs / 3600) % 24).padStart(2, "0"), mm = String(Math.floor(secs / 60) % 60).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
    g.fill(72, 0, 36, 7, "█", K(24));
    g.fill(73, 0, 34, 7, " ");
    bigText(g, 75, 1, hh + ":" + mm + ":" + ss, K(22));
    // desk
    for (let y = 22; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, y === 22 ? "▄" : (x + y * 3) % 9 === 0 ? "▓" : "█", y === 22 ? K(20) : y < 30 ? K(19) : K(16));
    g.fill(0, 30, W, 1, "▀", K(20));
    for (let y = 31; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, (x + y) % 4 === 0 ? "▒" : "█", (Math.floor(x / 8) + y) % 2 ? K(24) : K(25));
    // three terminals
    [0, 1, 2].forEach((i) => {
      const mx = 4 + i * 36, my = 7;
      g.fill(mx, my, 32, 15, "█", BEIGE);
      for (let y = my; y < my + 15; y++) { g.set(mx, y, "█", BEIGE2); g.set(mx + 31, y, "█", BEIGE3); }
      g.fill(mx, my + 14, 32, 1, "▀", BEIGE3);
      g.fill(mx + 2, my + 1, 28, 13, "█", BEIGE4);
      g.fill(mx + 3, my + 1, SW, SH + 1, " ", SCR);
      const sx = mx + 3, sy = my + 1;
      if (i === 0) scroll(BASIC, t + 3, 1.6, sx, sy, K(9));
      else if (i === 1) scroll(COMPILE, t + 6, 1.3, sx, sy, K(11));
      else game(t, sx, sy + 1);
      g.set(mx + 28, my + 13, "●", i === 1 ? K(11) : K(9));
      // stand and keyboard
      g.text(mx + 12, 22, "▀▀▀▀▀▀▀▀", BEIGE3);
      g.fill(mx + 3, 25, 26, 3, "█", BEIGE2);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) g.set(mx + 4 + k * 2, 25 + r, "▪", (Math.floor(t * 6) + k * 3 + r * 5 + i * 7) % 23 === 0 && i < 2 ? K(21) : BEIGE4);
      g.text(mx + 10, 28, "▀▀▀▀▀▀▀▀▀▀▀▀", BEIGE3);
    });
    // disk box and a mug-free desk
    g.text(36, 23, "▐█▌", K(26)); g.text(38, 24, "▐█▌", K(23));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"copper-bar-scroller":()=>{
/* copper-bar-scroller: a demoscene intro with copper bars, a wobbling logo, a parallax starfield and a big sine scroller. */
const { Grid, palette, gradient, rng, KEYS }=lib_kit;

const BARS = [["#200008", "#a01030", "#ff6070", "#fff0f0"], ["#201400", "#a06a00", "#ffc040", "#fffbe8"], ["#002010", "#008a40", "#50ff90", "#f0fff4"], ["#000a28", "#1040b0", "#60a0ff", "#f0f6ff"]];
const all = [];
BARS.forEach((s) => all.push(...gradient(s, 5)));               // 0..19
all.push(...gradient(["#ff3cac", "#ffb03a", "#f6ff5a", "#3cffb0", "#3cb8ff", "#b05cff"], 12)); // 20..31 logo rainbow
all.push(...gradient(["#ffffff", "#9ad8ff", "#3a7aff"], 5));  // 32..36 scroller
all.push("#2a2a3a", "#6a6a8a", "#c0c0e0");                       // 37..39 stars

const meta = {
  slug: "copper-bar-scroller",
  name: "Copper Bar Demo",
  category: "retro",
  note: "A demoscene intro with glowing copper bars swinging past each other, a rainbow logo wobbling line by line, parallax stars and a big sine wave scroller.",
  tags: ["retro", "demoscene", "intro", "scroller", "hero", "wallpaper"],
  cols: 100, rows: 34, fps: 30,
  palette: palette(all),
};

const F = {
  A: "01110,10001,11111,10001,10001", B: "11110,10001,11110,10001,11110", C: "01111,10000,10000,10000,01111", D: "11110,10001,10001,10001,11110",
  E: "11111,10000,11110,10000,11111", F: "11111,10000,11110,10000,10000", G: "01111,10000,10011,10001,01111", H: "10001,10001,11111,10001,10001",
  I: "11111,00100,00100,00100,11111", J: "00111,00010,00010,10010,01100", K: "10010,10100,11000,10100,10010", L: "10000,10000,10000,10000,11111",
  M: "10001,11011,10101,10001,10001", N: "10001,11001,10101,10011,10001", O: "01110,10001,10001,10001,01110", P: "11110,10001,11110,10000,10000",
  Q: "01110,10001,10101,10010,01101", R: "11110,10001,11110,10010,10001", S: "01111,10000,01110,00001,11110", T: "11111,00100,00100,00100,00100",
  U: "10001,10001,10001,10001,01110", V: "10001,10001,10001,01010,00100", W: "10001,10001,10101,11011,10001", X: "10001,01010,00100,01010,10001",
  Y: "10001,01010,00100,00100,00100", Z: "11111,00010,00100,01000,11111", " ": "00000,00000,00000,00000,00000", "!": "00100,00100,00100,00000,00100",
  ".": "00000,00000,00000,00000,00100", "-": "00000,00000,01110,00000,00000",
};
const MSG = "    GREETINGS FROM THE NIGHT SHIFT CREW ... ALL TEXT, NO PIXELS ... HELLO TO EVERY SCENER STILL CODING AFTER MIDNIGHT ... ";
const K = (i) => KEYS[i];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const R = rng(3);
  const stars = Array.from({ length: 90 }, () => [R() * W, Math.floor(R() * H), Math.floor(R() * 3)]);
  // message as bitmap columns
  const cols = [];
  for (const c of MSG) { const rows = (F[c] || F[" "]).split(","); for (let x = 0; x < 5; x++) cols.push(rows.map((r) => r[x] === "1")); cols.push([false, false, false, false, false]); }
  const LOGO = "NOVA";
  const logoCols = [];
  for (const c of LOGO) { const rows = F[c].split(","); for (let x = 0; x < 5; x++) logoCols.push(rows.map((r) => r[x] === "1")); logoCols.push([false, false, false, false, false]); }
  const PERIOD = (cols.length * 2) / 16;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // stars
    for (const [x, y, l] of stars) {
      const sx = ((x - t * (l + 1) * 6) % W + W) % W;
      g.set(sx, y, l === 2 ? "•" : l === 1 ? "·" : ".", K(37 + l));
    }
    // copper bars: back ones first, sorted by depth
    const bars = [0, 1, 2, 3].map((i) => {
      const a = t * 1.6 + i * (Math.PI / 2);
      return { i, y: 15 + Math.sin(a) * 9, z: Math.cos(a) };
    }).sort((a, b) => a.z - b.z);
    for (const b of bars) {
      for (let d = -2; d <= 2; d++) {
        const y = Math.round(b.y) + d;
        const lvl = 4 - Math.abs(d) * 2 + (b.z > 0 ? 0 : -1);
        const k = b.i * 5 + Math.max(0, Math.min(4, lvl));
        for (let x = 0; x < W; x++) g.set(x, y, Math.abs(d) === 2 ? "▓" : "█", K(k));
      }
    }
    // logo: big letters, each row wobbling sideways
    const LS = 3, LH = 5 * 1;
    const lw = logoCols.length * LS;
    for (let r = 0; r < 5; r++) for (let sub = 0; sub < 2; sub++) {
      const y = 1 + r * 2 + sub;
      const wob = Math.round(Math.sin(t * 2.5 + r * 0.35) * 3);
      const x0 = Math.floor((W - lw) / 2) + wob;
      for (let c = 0; c < logoCols.length; c++) if (logoCols[c][r]) for (let q = 0; q < LS; q++) {
        const x = x0 + c * LS + q;
        g.set(x, y, "█", K(20 + Math.floor((((x + t * 20) / 6) % 12 + 12) % 12)));
      }
      void LH;
    }
    // sine scroller: each font pixel 2 wide, 2 tall
    const off = lt * 16;
    const base = 20;
    for (let x = 0; x < W; x++) {
      const ci = Math.floor((x + off) / 2) % cols.length;
      const col = cols[ci];
      const dy = Math.round(Math.sin((x + off * 0.0) * 0.09 + t * 2.4) * 2.5);
      for (let r = 0; r < 5; r++) if (col[r]) for (let s = 0; s < 2; s++) {
        const y = base + r * 2 + dy + s;
        g.set(x, y, "█", K(32 + Math.min(4, r)));
      }
    }
    g.hline(0, W - 1, H - 1, "▀", K(36));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"core-memory-plane":()=>{
/* core-memory-plane: a magnetic core memory plane where select wires pulse and ferrite cores flip one by one to store a picture. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "core-memory-plane",
  name: "Magnetic Core Plane",
  category: "retro",
  note: "A magnetic core memory plane where an X and a Y select wire light up together and the ferrite core where they cross flips, bit by bit storing a heart and a smile before the rows are cleared.",
  tags: ["retro", "memory", "computer history", "electronics", "bits", "hero"],
  cols: 110, rows: 30, fps: 24,
  palette: palette(["#ff9a3a", "#ffd08a", "#5a3416", "#3a220e", "#8a7a5a", "#5a4e3a", "#56d4dd", "#e6ffff", "#f2cc60", "#7ee787", "#1d4a2a", "#e6edf3", "#8b949e", "#484f58", "#1a1a1e", "#2a2420", "#ff7b72"]),
};

const PIC = [
  ".11..11...1111..", "11111111.1....1.", "111111111.1..1.1", "111111111......1",
  ".111111.1.1..1.1", "..1111..1..11..1", "...11....1....1.", ".........11111..",
];
const NX = 16, NY = 8, STEP = 0.14;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const writes = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (PIC[y][x] === "1") writes.push([x, y]);
  const WEND = 0.6 + writes.length * STEP, HOLD = WEND + 2.2, CLR = 0.32, PERIOD = HOLD + NY * CLR + 0.8;
  const GX = 6, GY = 3, SX = 5, SY = 3;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // state of each core
    const bits = PIC.map(() => new Array(NX).fill(0));
    let sel = null, mode = "idle", flipAge = 9;
    const nW = Math.min(writes.length, Math.max(0, Math.floor((lt - 0.6) / STEP) + 1));
    for (let i = 0; i < nW; i++) bits[writes[i][1]][writes[i][0]] = 1;
    if (lt >= 0.6 && lt < WEND) { sel = writes[nW - 1]; mode = "write"; flipAge = (lt - 0.6) % STEP; }
    let clrRow = -1;
    if (lt >= HOLD) {
      const r = Math.floor((lt - HOLD) / CLR);
      for (let y = 0; y < Math.min(NY, r); y++) bits[y].fill(0);
      if (r < NY) { clrRow = r; mode = "clear"; flipAge = (lt - HOLD) % CLR; if (flipAge > CLR * 0.5) bits[r].fill(0); }
    }
    // frame
    g.fill(0, 0, 92, H, "█", "e");
    g.fill(2, 1, 88, H - 2, " ");
    g.box(2, 1, 88, H - 2, "double", "4");
    g.text(5, 1, " CORE PLANE 16 x 8 ", "1");
    // sense wire: a diagonal threading every core
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const cx = GX + x * SX, cy = GY + y * SY;
      g.set(cx + 2, cy + 1, (x + y) % 2 ? "╲" : "╱", mode !== "idle" && flipAge < 0.08 ? "9" : "a");
    }
    // select wires
    for (let y = 0; y < NY; y++) {
      const hot = (sel && sel[1] === y) || clrRow === y;
      g.hline(GX - 3, GX + (NX - 1) * SX + 3, GY + y * SY, "─", hot ? (mode === "clear" ? "8" : "6") : "5");
      g.text(GX - 5 < 3 ? 3 : GX - 5, GY + y * SY, "X" + y, hot ? "7" : "c");
    }
    for (let x = 0; x < NX; x++) {
      const hot = (sel && sel[0] === x) || clrRow >= 0;
      g.vline(GX + x * SX, GY - 1, GY + (NY - 1) * SY + 1, "│", hot ? (mode === "clear" ? "8" : "6") : "5");
    }
    // cores
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const cx = GX + x * SX, cy = GY + y * SY;
      const on = bits[y][x];
      const flashing = (sel && sel[0] === x && sel[1] === y && flipAge < 0.07) || (clrRow === y && flipAge < 0.06);
      g.text(cx - 1, cy, on ? "▐█▌" : "▐░▌", flashing ? "7" : on ? "0" : "2");
    }
    for (let x = 0; x < NX; x += 3) g.text(GX + x * SX - 1, H - 3, "Y" + x, sel && sel[0] === x ? "7" : "c");
    // side panel
    const PX = 93;
    g.box(PX, 1, 16, 12, "light", "d");
    g.text(PX + 2, 1, " DRIVER ", "c");
    const a = sel ? sel[1] * NX + sel[0] : clrRow >= 0 ? clrRow * NX : 0;
    g.text(PX + 2, 3, "ADDR  " + a.toString(8).padStart(3, "0"), "b");
    g.text(PX + 2, 4, "X SEL " + (sel ? String(sel[1]).padStart(2) : clrRow >= 0 ? String(clrRow).padStart(2) : " -"), "6");
    g.text(PX + 2, 5, "Y SEL " + (sel ? String(sel[0]).padStart(2) : clrRow >= 0 ? "ALL" : " -"), "6");
    g.text(PX + 2, 7, "MODE", "c");
    g.text(PX + 2, 8, mode === "write" ? "WRITE 1" : mode === "clear" ? "READ+CLR" : "HOLD", mode === "write" ? "9" : mode === "clear" ? "8" : "c");
    g.text(PX + 2, 10, "ONES " + String(bits.flat().reduce((s, v) => s + v, 0)).padStart(3), "0");
    // sense amp trace
    g.box(PX, 14, 16, 8, "light", "d");
    g.text(PX + 2, 14, " SENSE ", "c");
    for (let x = 0; x < 14; x++) {
      const tt = lt - (13 - x) * 0.04;
      const pulse = mode !== "idle" && ((tt - 0.6) % STEP + STEP) % STEP < 0.05 && tt > 0.6 && tt < WEND;
      const pulse2 = tt >= HOLD && ((tt - HOLD) % CLR) < 0.06 && tt < HOLD + NY * CLR;
      const yy = pulse || pulse2 ? 16 : 19;
      g.set(PX + 1 + x, yy, pulse || pulse2 ? "█" : "─", pulse2 ? "8" : "9");
      if (yy === 16) { g.set(PX + 1 + x, 17, "█", pulse2 ? "8" : "9"); g.set(PX + 1 + x, 18, "█", pulse2 ? "8" : "9"); }
    }
    g.text(PX + 1, 23, "WORD VIEW", "c");
    for (let y = 0; y < NY; y += 2) for (let x = 0; x < NX; x++) {
      const a = bits[y][x], b = bits[y + 1][x];
      g.set(PX + x, 24 + y / 2, a && b ? "█" : a ? "▀" : b ? "▄" : "·", a || b ? "0" : "d");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dot-matrix-banner":()=>{
/* dot-matrix-banner: a dot matrix printer printing a sideways banner on tractor-feed paper, the head racing back and forth. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "dot-matrix-banner",
  name: "Dot Matrix Banner",
  category: "retro",
  note: "A dot matrix printer prints a giant sideways banner on continuous tractor-feed paper, the head racing back and forth as the perforated sheet feeds up and away.",
  tags: ["retro", "printer", "banner", "dot matrix", "office", "hero"],
  cols: 72, rows: 36, fps: 24,
  palette: palette(["#f2ead6", "#d8ceb4", "#2a2a2c", "#4a4a4c", "#b8ae90", "#d8ccaa", "#b0a484", "#8a8068", "#5a5444", "#2a2826", "#7ee787", "#16401c", "#ffb03a", "#1c1c1e", "#3a3a3e"]),
};

const F = {
  H: "10001,10001,11111,10001,10001", E: "11111,10000,11110,10000,11111", L: "10000,10000,10000,10000,11111", O: "01110,10001,10001,10001,01110",
  W: "10001,10001,10101,11011,10001", R: "11110,10001,11110,10010,10001", D: "11110,10001,10001,10001,11110", P: "11110,10001,11110,10000,10000",
  A: "01110,10001,11111,10001,10001", Y: "10001,01010,00100,00100,00100", B: "11110,10001,11110,10001,11110", I: "11111,00100,00100,00100,11111",
  T: "11111,00100,00100,00100,00100", " ": "00000,00000,00000,00000,00000",
};
const MSG = "HAPPY BIRTHDAY ";
const LT = 0.16;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // paper lines: each holds 5 pixel flags (font rows)
  const lines = [];
  for (const c of MSG) {
    const rows = F[c].split(",");
    for (let x = 0; x < 5; x++) for (let k = 0; k < 3; k++) lines.push(rows.map((r) => r[x] === "1"));
    for (let k = 0; k < 4; k++) lines.push([false, false, false, false, false]);
  }
  const N = lines.length, PERIOD = N * LT;
  const PX = 7, PWID = 58, PRINT = 27, MX = PX + 4, PIX = 10;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const cur = Math.floor(lt / LT), f = (lt % LT) / LT;
    const ltr = cur % 2 === 0; // bidirectional printing
    // background: a desk
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, (x * 3 + y * 7) % 13 === 0 ? "▓" : "█", "d");
    // paper sheet
    for (let y = 0; y <= PRINT; y++) {
      const L = cur - (PRINT - y);
      for (let x = PX; x < PX + PWID; x++) g.set(x, y, "█", "0");
      // tractor holes on both margins, moving with the paper
      const hole = ((L % 2) + 2) % 2 === 0;
      g.set(PX + 1, y, hole ? " " : "█", "0"); g.set(PX + PWID - 2, y, hole ? " " : "█", "0");
      g.set(PX + 3, y, "┊", "4"); g.set(PX + PWID - 4, y, "┊", "4");
      // perforation between sheets
      if ((((L % 33) + 33) % 33) === 0) for (let x = PX; x < PX + PWID; x++) if (g.get(x, y) === "█") g.set(x, y, "╌", "4");
      // the banner, sideways: letter tops face right
      const li = ((L % N) + N) % N;
      const row = lines[li];
      for (let r = 0; r < 5; r++) {
        if (!row[r]) continue;
        for (let k = 0; k < PIX; k++) {
          const x = MX + (4 - r) * PIX + k;
          // the line under the head is only printed where the head has passed
          if (y === PRINT) { const hx = ltr ? f : 1 - f; const px = (x - MX) / (PIX * 5); if (ltr ? px > hx : px < hx) continue; }
          g.set(x, y, (x + y) % 2 ? "▒" : "▓", (x + y) % 3 ? "2" : "3");
        }
      }
    }
    // printer body
    g.fill(2, PRINT + 1, W - 4, H - PRINT - 1, "█", "5");
    g.fill(2, PRINT + 1, W - 4, 1, "▄", "6");
    g.text(PX - 1, PRINT + 1, "▐" + "▀".repeat(PWID) + "▌", "8");
    // head carriage
    const hx = ltr ? f : 1 - f;
    const hxx = Math.round(MX + hx * PIX * 5) - 2;
    g.text(hxx, PRINT + 1, "▐██▌", "9");
    g.text(PX, PRINT + 2, "▀".repeat(PWID), "7");
    g.fill(4, PRINT + 3, 52, 5, " ");
    g.text(5, PRINT + 4, "DOT MATRIX 9 PIN", "5");
    g.text(5, PRINT + 5, "▐████▌ ▐████▌ ▐████▌", "6");
    g.text(5, PRINT + 6, "ONLINE  FF     LF", "5");
    g.set(44, PRINT + 4, "●", Math.floor(t * 30) % 5 ? "a" : "b"); g.text(46, PRINT + 4, "ONLINE", "5");
    g.set(44, PRINT + 5, "●", "b"); g.text(46, PRINT + 5, "PAPER", "5");
    g.set(44, PRINT + 6, "●", "c"); g.text(46, PRINT + 6, "NLQ", "5");
    for (let x = 56; x < 68; x++) g.set(x, PRINT + 5, (x % 2) ? "▀" : "▄", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"floppy-drive-read":()=>{
/* floppy-drive-read: a disk copy utility reading a floppy track by track, the head stepping across the spinning disk. */
const { Grid, palette, clamp, TAU }=lib_kit;

const meta = {
  slug: "floppy-drive-read",
  name: "Floppy Disk Copier",
  category: "retro",
  note: "A disk copy utility reads a floppy track by track, the head stepping across the spinning disk while a sector map fills in and the drive light glows.",
  tags: ["retro", "floppy", "disk", "progress", "loader", "dashboard"],
  cols: 96, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd",
    "#1a1a1e", "#34343c", "#4a4a54", "#6a5a48", "#3a2c22", "#d8d0b8", "#c03030", "#ff4a3a", "#5a1a1a", "#2a50b0"]),
};

const TRACKS = 40, SECT = 9, TT = 0.42, PERIOD = TRACKS * TT + 4;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // jacket placement
  const JX = 2, JY = 1, JW = 38, JH = 19;
  const CX = JX + JW / 2, CY = JY + JH / 2 - 0.5;
  const st = (lt) => {
    const tr = Math.floor(lt / TT);
    const f = (lt % TT) / TT;
    return [Math.min(tr, TRACKS), f];
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const [tr, f] = st(lt);
    const active = tr < TRACKS;
    const spin = t * 5.2;
    // ── the disk in its jacket ──
    for (let y = JY; y < JY + JH; y++) for (let x = JX; x < JX + JW; x++) {
      const dx = (x - CX + 0.5) / 2, dy = y - CY;
      const r = Math.hypot(dx, dy);
      let ch = "█", co = "c";
      if ((x + y * 2) % 7 === 0) ch = "▓";
      const win = Math.abs(dx) < 1.6 && dy > 3.2 && dy < 8.4; // head window
      const ring = r > 2.2 && r < 4.3;
      if (r < 2.2) { ch = " "; co = "b"; }
      else if (ring || win) {
        const a = Math.atan2(dy, dx) + spin;
        const sec = Math.floor(((a / TAU) % 1 + 1) % 1 * 18);
        ch = sec % 2 ? "█" : "▓"; co = sec % 2 ? "f" : "e";
        if (ring && r < 2.8) { ch = "█"; co = "e"; }
      }
      // index hole: a small round window, the disk hole passes under it once a turn
      if (Math.hypot(dx - 4.6, dy + 0.2) < 0.7) {
        const a = ((spin % TAU) + TAU) % TAU;
        ch = a < 0.35 ? " " : "█"; co = "f";
      }
      g.set(x, y, ch, co);
    }
    // label sticker and write protect notch
    g.fill(JX + 3, JY + 1, 16, 3, "█", "g");
    g.text(JX + 4, JY + 1, "▄▄▄▄▄ ▄▄▄ ▄", "k");
    g.text(JX + 4, JY + 2, "▀▀▀▀ ▀▀▀▀▀▀▀", "k");
    g.text(JX + 3, JY + 3, "▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄", "h");
    g.fill(JX + JW - 1, JY + 3, 1, 2, " ");
    // head in the window, steps outward to inward with the track
    const hy = Math.round(CY + 8 - (tr / TRACKS) * 4.6);
    g.text(Math.round(CX) - 2, hy, "▐██▌", active ? "9" : "1");
    // ── the copy utility screen ──
    const SX = 42, SY = 0, SW = W - 42, SH = 21;
    g.box(SX, SY, SW, SH, "double", "3");
    g.text(SX + 2, SY, " DISKCOPY  A: → B: ", "9");
    // map: tracks across, sectors down
    const MX = SX + 6, MY = SY + 4;
    for (let k = 0; k < TRACKS; k += 10) g.text(MX + k, MY - 1, String(k).padEnd(2), "7");
    for (let s = 0; s < SECT; s++) {
      g.text(SX + 2, MY + s, String(s + 1), "7");
      for (let k = 0; k < TRACKS; k++) {
        let ch = "·", co = "7";
        const errCell = k === 17 && s === 4;
        if (k < tr) { ch = "W"; co = "2"; }
        else if (k === tr && active) {
          const rs = f * 2 * SECT;
          if (f < 0.5) { if (s < rs) { ch = "R"; co = "a"; } }
          else { ch = s < rs - SECT ? "W" : "R"; co = s < rs - SECT ? "2" : "a"; }
          if (errCell && f < 0.35 && s < rs) { ch = "?"; co = "5"; }
        }
        g.set(MX + k, MY + s, ch, co);
      }
    }
    g.set(MX + Math.min(tr, TRACKS - 1), MY + SECT, "▲", active ? "9" : "8");
    const done = Math.min(tr * SECT * 2 + (active ? Math.floor(f * SECT * 2) : 0), TRACKS * SECT * 2);
    const bytes = Math.floor(done / 2) * 512;
    const pct = done / (TRACKS * SECT * 2);
    g.text(SX + 2, MY + SECT + 2, "Track " + String(Math.min(tr, 39)).padStart(2, "0") + "  Side 0  Sector " + String(active ? Math.min(SECT, 1 + Math.floor(f * 2 * SECT) % SECT) : 9).padStart(2, "0"), "0");
    g.text(SX + 2, MY + SECT + 3, "Bytes " + String(bytes).padStart(6) + " / 184320", "1");
    const BW = SW - 12;
    const n = Math.round(pct * BW);
    g.text(SX + 2, MY + SECT + 5, "█".repeat(n) + "░".repeat(BW - n), n === BW ? "2" : "a");
    g.text(SX + SW - 8, MY + SECT + 5, String(Math.round(pct * 100)).padStart(3) + "%", "0");
    const msg = !active ? "Copy complete. Copy another (Y/N)?" : tr === 17 && f < 0.35 ? "CRC error, retrying sector 5..." : f < 0.5 ? "Reading..." : "Writing...";
    g.text(SX + 2, SY + 2, ("Track " + String(Math.min(tr, 39)).padStart(2, "0")).padEnd(10) + msg.padEnd(SW - 14).slice(0, SW - 14), msg.startsWith("CRC") ? "5" : !active ? "2" : "1");
    // ── the drive front panel ──
    const DY = 22;
    g.fill(0, DY, W, H - DY, "█", "b");
    g.box(0, DY, W, H - DY, "heavy", "c");
    g.fill(4, DY + 3, 60, 2, "█", "l");
    g.text(4, DY + 3, "▄".repeat(60), "c");
    g.text(4, DY + 4, "▀".repeat(60), "c");
    g.text(4, DY + 2, "DRIVE A", "1");
    g.text(30, DY + 3, "▀▀▀▀▀▀▀▀▀▀▀", "g");
    // latch lever turned down over the slot
    g.fill(66, DY + 2, 6, 4, "█", "c");
    g.text(67, DY + 3, "▐██▌", "7");
    g.text(67, DY + 4, "▐██▌", "7");
    const led = active && Math.floor(t * 30) % 7 !== 0;
    g.text(78, DY + 3, "▐█▌", led ? "i" : "j");
    g.text(78, DY + 5, "BUSY", "1");
    g.text(86, DY + 3, "40T", "1");
    g.text(86, DY + 4, "DS DD", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"front-panel-switches":()=>{
/* front-panel-switches: a minicomputer front panel where a program is toggled in word by word, deposited and run as a chasing light. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "front-panel-switches",
  name: "Front Panel Toggle Programming",
  category: "retro",
  note: "A minicomputer front panel where an operator flips the toggle switches to enter a short program word by word, deposits each one, then hits run and the data lights chase.",
  tags: ["retro", "minicomputer", "switches", "leds", "computer history", "hero"],
  cols: 100, rows: 26, fps: 24,
  palette: palette(["#ff4a3a", "#4a1410", "#ffb03a", "#4a3010", "#e6e0cc", "#8a8678", "#2a2c34", "#1c1e24", "#3a3c46", "#7a2a1a", "#7a5a1a", "#f4eee0", "#7ee787", "#16401c", "#121318", "#5a5c66"]),
};

const PROG = [0o012700, 0o000001, 0o006300, 0o010037, 0o177570, 0o000774];
const START = 0o1000;
const TOG = 0.13;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // build the operator script: events [time, kind, value]
  const ev = [];
  let t = 0.5, sw = 0;
  const setSwitches = (v) => {
    for (let b = 15; b >= 0; b--) {
      const want = (v >> b) & 1;
      if (((sw >> b) & 1) !== want) { sw ^= 1 << b; ev.push([t, "sw", sw]); t += TOG; }
    }
    t += 0.25;
  };
  const press = (k) => { ev.push([t, "press", k]); t += 0.45; };
  setSwitches(START); press("LOAD ADR");
  for (const w of PROG) { setSwitches(w); press("DEP"); }
  setSwitches(START); press("LOAD ADR");
  press("RUN");
  const RUN_T = t, STOP_T = t + 5;
  t = STOP_T; press("STOP");
  setSwitches(0);
  const PERIOD = t + 0.8;
  const xBit = (b) => { const i = 15 - b; return 14 + i * 4 + (i >= 1 ? 2 : 0) + Math.floor(Math.max(0, i - 1) / 3) * 2; };
  return (tt) => {
    g.clear();
    const lt = tt % PERIOD;
    let swv = 0, addr = 0, data = 0, pressed = "", running = false, pressAge = 9;
    const mem = {};
    for (const [et, kind, v] of ev) {
      if (et > lt) break;
      if (kind === "sw") swv = v;
      else {
        pressed = v; pressAge = lt - et;
        if (v === "LOAD ADR") { addr = swv; data = mem[addr] || 0; }
        if (v === "DEP") { if (Object.keys(mem).length) addr = addr + 1; mem[addr] = swv; data = swv; }
        if (v === "RUN") running = true;
        if (v === "STOP") running = false;
      }
    }
    // the first deposit goes at the loaded address
    if (running && lt < STOP_T) {
      const k = Math.floor((lt - RUN_T) * 14);
      data = 1 << (k % 16);
      addr = START + 2 + (k % 4);
    } else if (lt >= STOP_T && pressed === "STOP") { data = 1 << (Math.floor((STOP_T - RUN_T) * 14) % 16); addr = START + 5; }
    // panel
    g.fill(0, 0, W, H, "█", "7");
    g.fill(1, 1, W - 2, H - 2, " ");
    g.box(1, 1, W - 2, H - 2, "heavy", "8");
    g.text(4, 1, " MINI-16  PROGRAMMER CONSOLE ", "b");
    // octal group colour bands behind the switches
    for (let b = 15; b >= 0; b--) {
      const grp = b === 15 ? 0 : Math.floor((14 - b) / 3) + 1;
      const band = grp % 2 ? "9" : "a";
      const x = xBit(b);
      for (let y = 13; y <= 17; y++) g.text(x - 1, y, "▒▒▒", band);
    }
    const leds = (y, label, v, on, off) => {
      g.text(4, y, label, "5");
      for (let b = 15; b >= 0; b--) g.set(xBit(b), y, "●", (v >> b) & 1 ? on : off);
    };
    leds(4, "ADDRESS", addr, "0", "1");
    leds(7, "DATA", data, "2", "3");
    for (let b = 15; b >= 0; b--) g.text(xBit(b) - (b > 9 ? 1 : 0), 9, String(b), "f");
    // status
    const STAT = [["RUN", running], ["HALT", !running], ["MEM", running || pressAge < 0.3], ["USER", false]];
    STAT.forEach(([n, on], i) => { g.set(90, 4 + i * 2, "●", on ? (n === "RUN" ? "c" : "0") : n === "RUN" ? "d" : "1"); g.text(92, 4 + i * 2, n, "5"); });
    g.text(4, 11, "octal  " + addr.toString(8).padStart(6, "0") + "  /  " + data.toString(8).padStart(6, "0"), "4");
    // toggle switches
    g.text(4, 15, "SWITCH", "5");
    g.text(4, 16, "REGISTER", "5");
    for (let b = 15; b >= 0; b--) {
      const up = (swv >> b) & 1;
      const x = xBit(b);
      g.set(x, 13, up ? "█" : " ", "b");
      g.set(x, 14, up ? "█" : " ", "b");
      g.set(x, 15, "■", "6");
      g.set(x, 16, up ? " " : "█", "b");
      g.set(x, 17, up ? " " : "█", "b");
    }
    // function switches
    const FN = ["LOAD ADR", "EXAM", "DEP", "CONT", "RUN", "STOP", "S INST"];
    let fx = 14;
    FN.forEach((n) => {
      const down = pressed === n && pressAge < 0.35;
      g.text(fx, 20, down ? "▄▄" : "██", down ? "2" : "b");
      g.text(fx, 21, down ? "██" : "▀▀", down ? "2" : "5");
      g.text(fx, 22, n, down ? "2" : "5");
      fx += n.length + 3;
    });
    g.text(84, 20, "POWER", "5");
    g.text(84, 21, "(●)", "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"green-word-processor":()=>{
/* green-word-processor: a green screen word processor where a letter is typed with word wrap, corrections, a marked block and a save. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "green-word-processor",
  name: "Green Screen Word Processor",
  category: "retro",
  note: "A green phosphor word processor where a letter is typed and wraps at the margin, typos are backspaced, a paragraph is marked as a block and the file is saved.",
  tags: ["retro", "word processor", "typing", "green screen", "terminal", "writing"],
  cols: 80, rows: 25, fps: 24,
  palette: palette(["#7dff7a", "#3fd44a", "#1f8a2c", "#10461a", "#c8ffc4", "#0a2a10"]),
};

const PRE = "Dear Margaret,\n\nThank you for the lovely visit last weekend. The garden looked wonderful, and I am still thinking about those tomatoes.\n\n";
const TYPE = "I have finally bought a home computer. It sits on the desk by the windo{e}w and hums quietly while I type this letter. The word processor lets me fix mistakes before anything reaches paper, which feels like a small mira{lc}cle.\n\nNext month I will print the club newsletter on it. Wish me luck with the prin{y}ter.\n\nWarm regards,\nHelen";
const WRAP = 62, LM = 9;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // keystrokes: characters and backspaces
  const keys = [];
  for (let i = 0; i < TYPE.length; i++) {
    if (TYPE[i] === "{") { const j = TYPE.indexOf("}", i); const bad = TYPE.slice(i + 1, j); for (const c of bad) keys.push(c); for (const _ of bad) keys.push("\b"); i = j; }
    else keys.push(TYPE[i]);
  }
  const times = [];
  let tt = 0.8;
  for (const k of keys) { times.push(tt); tt += k === "\b" ? 0.16 : ".,".includes(k) ? 0.22 : k === "\n" ? 0.3 : 0.05; }
  const TYPED_END = tt;
  const MARK = TYPED_END + 0.8, SAVE = MARK + 2.6, PERIOD = SAVE + 2.8;
  const wrap = (s) => {
    const out = [];
    for (const para of s.split("\n")) {
      let line = "", start = true;
      for (const w of para.split(" ")) {
        if (!start && line.length + 1 + w.length > WRAP) { out.push(line); line = w; }
        else { line = start ? w : line + " " + w; }
        start = false;
      }
      out.push(line);
    }
    return out;
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    let n = 0;
    while (n < keys.length && times[n] <= lt) n++;
    let body = "";
    for (let i = 0; i < n; i++) body = keys[i] === "\b" ? body.slice(0, -1) : body + keys[i];
    const doc = PRE + body;
    const lines = wrap(doc);
    const curLine = lines.length - 1, curCol = lines[curLine].length;
    // which wrapped lines belong to the marked paragraph (the one about the computer)
    const marked = lt >= MARK;
    const VIEW = 20, top = Math.max(0, lines.length - VIEW);
    let para = 0;
    lines.forEach((l, i) => {
      if (i > 0 && lines[i - 1] === "" && l !== "") para++;
      if (i < top) return;
      const y = 2 + i - top;
      const inBlock = marked && para === 2 && l !== "";
      g.text(LM, y, l, inBlock ? "4" : "1");
      if (inBlock) for (let x = LM + l.length; x < LM + WRAP; x++) g.set(x, y, "░", "3");
      g.set(LM - 2, y, l === "" ? " " : "·", "3");
    });
    if (marked) {
      const first = lines.findIndex((l) => l.startsWith("I have finally"));
      const last = lines.findIndex((l) => l.includes("small miracle."));
      if (first >= top) g.text(LM - 4, 2 + first - top, "<B>", "0");
      if (last >= top) g.text(LM + lines[last].length + 1, 2 + last - top, "<K>", "0");
    }
    // cursor
    const typing = lt < TYPED_END + 0.4;
    if (Math.floor(lt * 3) % 2 === 0 || (typing && lt - times[Math.max(0, n - 1)] < 0.3)) g.set(LM + curCol, 2 + curLine - top, "█", "0");
    // status line, ruler
    g.fill(0, 0, W, 1, "▀", "3");
    const status = ` LETTER.TXT   PAGE 1   LINE ${String(curLine + 1).padStart(2)}   COL ${String(curCol + 1).padStart(2)}`;
    g.text(0, 0, status, "0");
    g.text(W - 10, 0, " INSERT ", "0");
    let ruler = "L";
    for (let i = 1; i < WRAP; i++) ruler += i % 8 === 0 ? "!" : "-";
    g.text(LM - 1, 1, ruler + "R", "2");
    // menu and message line
    g.text(0, H - 2, "^K Block  ^Y Delete  ^B Reform  ^P Print  ^S Save  ^Q Quit", "2");
    let msg = "", mc = "1";
    if (lt < 0.8) msg = "Editing LETTER.TXT, 1 page";
    else if (marked && lt < SAVE) msg = "Block marked: 4 lines, 268 characters";
    else if (lt >= SAVE) { const k = Math.min(1, (lt - SAVE) / 1.6); msg = k < 1 ? "Saving LETTER.TXT " + "▪".repeat(Math.floor(k * 12)) : "Saved LETTER.TXT  2,086 bytes"; mc = k < 1 ? "1" : "0"; }
    g.text(0, H - 1, msg, mc);
    // screen bezel tint: faint edges
    for (let y = 0; y < H; y++) { if (g.get(0, y) === " ") g.set(0, y, "▏", "5"); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lcd-handheld-game":()=>{
/* lcd-handheld-game: a pocket LCD game where a figure with a bucket shuffles between three spots to catch falling raindrops. */
const { Grid, palette, rng, bigText }=lib_kit;

const meta = {
  slug: "lcd-handheld-game",
  name: "Pocket LCD Rain Catch",
  category: "retro",
  note: "A pocket LCD game where a little figure with a bucket hops between three spots to catch raindrops falling in fixed steps, faint unlit segments showing behind, until three misses end the round.",
  tags: ["retro", "handheld", "lcd", "game", "arcade", "nostalgia"],
  cols: 72, rows: 36, fps: 20,
  palette: palette(["#a3b090", "#93a080", "#1e2618", "#5a6450", "#2a2a30", "#3a3a42", "#4a4a54", "#c8c8d0", "#8a8a96", "#c83a2a", "#ffcf6a", "#e6e6ee", "#101014", "#6a6a76"]),
};

const TICK = 0.32, TICKS = 130;
const COLX = [6, 17, 28];
const DROP_Y = [2, 5, 8, 11];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // simulate the whole round once
  const R = rng(17);
  const states = [];
  let drops = [], fig = 1, score = 0, miss = 0, over = 0, splash = -1, caught = -1, lastMove = 0;
  for (let k = 0; k < TICKS; k++) {
    splash = -1; caught = -1; lastMove = 0;
    if (over > 0) { over--; if (over === 0) { score = 0; miss = 0; drops = []; } }
    else {
      drops.forEach((d) => d.s++);
      for (const d of drops.filter((d) => d.s === 4)) { if (d.c === fig) { score++; caught = d.c; } else { miss++; splash = d.c; } }
      drops = drops.filter((d) => d.s < 4);
      if (miss >= 3) { over = 8; drops = []; }
      else {
        const busy = new Set(drops.filter((d) => d.s === 0).map((d) => d.c));
        if (R() < 0.5 + Math.min(0.3, score * 0.01)) { const c = Math.floor(R() * 3); if (!busy.has(c)) drops.push({ c, s: 0 }); }
        const target = drops.length ? drops.reduce((a, b) => (b.s > a.s ? b : a)).c : fig;
        if (target !== fig && R() > 0.12) { lastMove = target > fig ? 1 : -1; fig += lastMove; }
      }
    }
    states.push({ drops: drops.map((d) => ({ ...d })), fig, score, miss, over, splash, caught, move: lastMove });
  }
  const PERIOD = TICKS * TICK;
  const SX = 12, SY = 6, SW = 48, SH = 19;
  const sprite = (x, y, rows, co) => rows.forEach((r, i) => { for (let j = 0; j < r.length; j++) if (r[j] !== " ") g.set(SX + x + j, SY + y + i, r[j], co); });
  const DROP = ["▟▙", "▜▛"];
  const FIG = [" ▙▄▄▄▟ ", "  ▄█▄  ", " ▗███▖ ", "  █ █  "];
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const st = states[Math.min(TICKS - 1, Math.floor(lt / TICK))];
    // device body
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const cx = Math.min(x, W - 1 - x), cy = Math.min(y, H - 1 - y);
      if (cx + cy < 3) continue;
      g.set(x, y, (x * 5 + y * 3) % 19 === 0 ? "▓" : "█", cx < 2 || cy < 1 ? "6" : "4");
    }
    // face plate around the screen
    g.fill(SX - 3, SY - 3, SW + 6, SH + 6, "█", "8");
    g.fill(SX - 1, SY - 1, SW + 2, SH + 2, "█", "5");
    g.text(SX - 2, SY - 3, " RAIN CATCH ", "c");
    g.text(SX + SW - 12, SY - 3, " TIME  GAME ", "c");
    // LCD background
    g.fill(SX, SY, SW, SH, "█", "0");
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if ((x + y) % 7 === 0) g.set(SX + x, SY + y, "▓", "0");
    // printed cloud and ground
    sprite(4, 0, ["  ▄▄██▄▄    ▄▄███▄▄       ▄▄██▄▄▄  ", "▄████████▄▄███████████▄▄▄▄███████▄"], "3");
    sprite(1, 17, ["▀".repeat(46)], "3");
    // ghost segments: every possible drop and figure position
    for (const cx of COLX) for (const dy of DROP_Y) sprite(cx + 2, dy, DROP, "1");
    for (const cx of COLX) sprite(cx, 12, FIG, "1");
    for (const cx of COLX) sprite(cx + 1, 16, ["▖▗▘▝"], "1");
    // lit segments
    if (!st.over || Math.floor(lt * 4) % 2) {
      for (const d of st.drops) sprite(COLX[d.c] + 2, DROP_Y[d.s], DROP, "2");
      sprite(COLX[st.fig], 12, FIG, "2");
      if (st.splash >= 0) sprite(COLX[st.splash] + 1, 16, ["▖▗▘▝"], "2");
    }
    // score and misses
    bigText(g, SX + 35, SY + 3, String(st.score % 1000).padStart(3, " "), "2");
    for (let i = 0; i < 3; i++) sprite(2 + i * 3, 3, ["▟▙"], i < st.miss ? "2" : "1");
    sprite(1, 4, ["MISS"], st.miss ? "2" : "1");
    if (st.over) sprite(16, 9, ["GAME OVER"], "2");
    // buttons and speaker
    const BY = SY + SH + 5;
    const left = st.move === -1 && (lt % TICK) < 0.15, right = st.move === 1 && (lt % TICK) < 0.15;
    g.text(6, BY, " ▄██▄ ", left ? "9" : "c"); g.text(6, BY + 1, "▐████▌", left ? "9" : "c"); g.text(6, BY + 2, " ▀██▀ ", left ? "9" : "c");
    g.text(W - 12, BY, " ▄██▄ ", right ? "9" : "c"); g.text(W - 12, BY + 1, "▐████▌", right ? "9" : "c"); g.text(W - 12, BY + 2, " ▀██▀ ", right ? "9" : "c");
    g.text(8, BY + 3, "◀", "7"); g.text(W - 10, BY + 3, "▶", "7");
    g.text(26, BY, "▄▄  ▄▄  ▄▄", "d"); g.text(26, BY + 1, "GAME A  B  TIME", "7");
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) g.set(30 + i * 2, BY + 3 + r, "•", "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mainframe-lamp-console":()=>{
/* mainframe-lamp-console: a mainframe operator console with register lamps flickering as a batch job runs and the console log prints. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "mainframe-lamp-console",
  name: "Mainframe Lamp Console",
  category: "retro",
  note: "A mainframe operator console whose rows of register lamps flicker with the running program, status lights change and the console log prints a nightly batch.",
  tags: ["retro", "mainframe", "lights", "computer", "dashboard", "terminal"],
  cols: 100, rows: 32, fps: 20,
  palette: palette(["#ffb347", "#5a3a12", "#ffe2a8", "#c8c2b0", "#8a8678", "#4a4a52", "#2c2e36", "#1c1d22", "#ff5a4a", "#5a1a16", "#7ee787", "#16401c",
    "#f2cc60", "#4a3c10", "#79c0ff", "#18304a", "#e6edf3", "#8b949e", "#a8dcff"]),
};

const LOG = [
  ["09:41:02 JOB 0412 NIGHTLY  STARTED", "g"],
  ["09:41:02 STEP SORTIN   READ  48,210 RECS", "h"],
  ["09:41:05 STEP SORTIN   ENDED  RC=0000", "a"],
  ["09:41:05 MOUNT TAPE 004417 ON UNIT 182", "c"],
  ["09:41:09 TAPE 004417 MOUNTED  READY", "h"],
  ["09:41:09 STEP LEDGER   POST  12,904 ITEMS", "h"],
  ["09:41:14 STEP LEDGER   ENDED  RC=0000", "a"],
  ["09:41:14 STEP REPORT   PRINT 318 PAGES", "h"],
  ["09:41:18 STEP REPORT   ENDED  RC=0004", "c"],
  ["09:41:18 JOB 0412 NIGHTLY  ENDED  CPU 00:00:16", "g"],
  ["09:41:19 JOB 0413 BACKUP   STARTED", "g"],
];
const PERIOD = 22;
const hash = (n) => { let h = Math.imul(n ^ 0x27d4eb2d, 0x85ebca6b); h ^= h >>> 15; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const lamps = (x, y, bits, val, on = "0", off = "1") => {
    for (let i = 0; i < bits; i++) {
      const b = (val >>> (bits - 1 - i)) & 1;
      g.set(x + i + Math.floor(i / 4), y, "●", b ? on : off);
    }
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // cabinet
    g.fill(0, 0, W, H, "█", "7");
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x * 3 + y * 5) % 13 === 0) g.set(x, y, "▓", "6");
    // lamp panel
    g.fill(2, 1, 74, 15, " ");
    g.box(2, 1, 74, 15, "heavy", "4");
    g.text(5, 1, " SYSTEM CONTROL PANEL ", "2");
    const tick = Math.floor(t * 18);
    const running = lt < 19.5;
    const wait = !running || (tick % 23 < 3);
    // instruction address walks a loop with occasional branches
    const loopPos = tick % 37;
    const base = 0x01a40 + (Math.floor(tick / 37) % 5) * 0x200;
    const addr = running ? base + loopPos * 4 : 0x01a40;
    const instr = running ? Math.floor(hash(loopPos + 7) * 0xffff) : 0;
    const ra = running ? (Math.floor(hash(Math.floor(tick / 2)) * 0xffffffff) >>> 0) : 0;
    const rb = running ? ((0x0000ff00 << (tick % 16)) | (tick & 0xff)) >>> 0 : 0;
    const sd = running ? (Math.floor(hash(tick * 3 + 1) * 0xffffffff) >>> 0) : 0;
    const rows = [["INSTR ADDR", 24, addr], ["INSTRUCTION", 16, instr], ["REGISTER A", 32, ra], ["REGISTER B", 32, rb], ["STORAGE DATA", 32, sd]];
    rows.forEach(([n, bits, v], i) => {
      const y = 3 + i * 2;
      g.text(4, y, n.padEnd(13), "3");
      lamps(18, y, bits, v);
      g.text(62, y, (v >>> 0).toString(16).toUpperCase().padStart(bits / 4, "0").padStart(8), "c");
    });
    // bit position legend
    g.text(18, 13, "0    4    8    12   16   20   24   28", "4");
    g.text(62, 13, "     HEX", "4");
    // status lamps
    const ST = [["SYSTEM", true, "a", "b"], ["MANUAL", !running, "c", "d"], ["WAIT", wait, "c", "d"], ["STOP", !running && lt > 20.2, "8", "9"], ["LOAD", lt > 21.2, "e", "f"], ["TEST", false, "8", "9"]];
    g.fill(78, 1, 20, 15, " ");
    g.box(78, 1, 20, 15, "heavy", "4");
    g.text(81, 1, " STATUS ", "2");
    ST.forEach(([n, on, a, b], i) => {
      const y = 3 + i * 2;
      g.text(81, y, "▐██▌", on ? a : b);
      g.text(86, y, n, on ? "2" : "4");
    });
    // rotary dials and push buttons
    const DY = 17;
    g.fill(2, DY, 96, 4, " ");
    g.box(2, DY, 96, 4, "light", "5");
    const dial = (x, label, pos) => {
      g.text(x, DY + 1, "(" + "/-\\|"[pos % 4] + ")", "3");
      g.text(x + 4, DY + 1, label, "4");
    };
    dial(4, "ADDR CMP", 1); dial(18, "RATE", running ? 0 : 3); dial(28, "CHECK", 2);
    const BTN = [["START", "a"], ["STOP", "8"], ["RESET", "c"], ["LOAD", "e"], ["INTR", "3"]];
    BTN.forEach(([n, c], i) => {
      const x = 42 + i * 11;
      const pressed = (n === "STOP" && lt > 19.5 && lt < 20.1) || (n === "LOAD" && lt > 21.1);
      g.text(x, DY + 1, pressed ? "▐" + "▓".repeat(n.length) + "▌" : "▐" + "█".repeat(n.length) + "▌", c);
      g.text(x + 1, DY + 2, n, "3");
    });
    // console log
    const LY = 22, LH = H - LY - 1;
    g.fill(2, LY, 96, LH, " ");
    g.box(2, LY, 96, LH, "double", "5");
    g.text(5, LY, " CONSOLE ", "2");
    const shown = Math.min(LOG.length, Math.floor(lt / 1.6) + 1);
    const vis = LH - 2;
    const s0 = Math.max(0, shown - vis);
    for (let i = s0; i < shown; i++) {
      const [s, c] = LOG[i];
      const n = i === shown - 1 ? Math.min(s.length, Math.floor((lt - i * 1.6) * 40)) : s.length;
      g.text(4, LY + 1 + i - s0, s.slice(0, n), c);
    }
    const clock = 9 * 3600 + 41 * 60 + 2 + Math.floor(lt);
    g.text(80, LY + 1, String(Math.floor(clock / 3600)).padStart(2, "0") + ":" + String(Math.floor(clock / 60) % 60).padStart(2, "0") + ":" + String(clock % 60).padStart(2, "0"), "0");
    g.text(80, LY + 2, running ? "CPU BUSY" : "CPU IDLE", running ? "a" : "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"midi-step-sequencer":()=>{
/* midi-step-sequencer: a sixteen step drum and synth sequencer with a sweeping playhead, live edits and level meters. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "midi-step-sequencer",
  name: "MIDI Step Sequencer",
  category: "retro",
  note: "A sixteen step sequencer grid where the playhead sweeps eight tracks, lit steps flash as they fire, the edit cursor adds and removes notes and the meters bounce.",
  tags: ["retro", "music", "sequencer", "drum machine", "midi", "dashboard"],
  cols: 100, rows: 30, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#484f58", "#21262d", "#ff7b72", "#ffa657", "#f2cc60", "#7ee787", "#56d4dd", "#79c0ff", "#d2a8ff", "#ff9bd2",
    "#5a2420", "#5a3a1a", "#4a4018", "#1f4a26", "#1a4448", "#1a3456", "#3e2e5a", "#5a2a48", "#ffffff"]),
};

const TRACKS = [
  ["KICK", "x...x...x...x..."], ["SNARE", "....x.......x..."], ["CL HAT", "x.x.x.x.x.x.x.xx"], ["OP HAT", "..x...x...x...x."],
  ["CLAP", "............x..."], ["BASS", "x..x..x...x.x..."], ["LEAD", "x.....x...x....."], ["PAD", "x.......x......."],
];
const EDITS = [[2, 4, 13], [3, 6, 3], [4, 0, 14], [5, 5, 15], [6, 7, 12], [7, 1, 15]];
const STEP = 60 / 118 / 4, BARS = 16;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const PERIOD = STEP * 16 * BARS;
  const NX = 10, CW = 4;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const stepAbs = Math.floor(lt / STEP), step = stepAbs % 16, bar = Math.floor(stepAbs / 16);
    const sf = (lt % STEP) / STEP;
    // pattern state with edits: added in the first half, removed in the second
    const pat = TRACKS.map(([, p]) => [...p].map((c) => c === "x"));
    let cursor = null;
    for (const [b, tr, st] of EDITS) {
      if (bar >= b && bar < b + 8) pat[tr][st] = true;
      if (bar === b - 1 && step >= 8) cursor = [tr, st, "add"];
      if (bar === b + 7 && step >= 8) cursor = [tr, st, "del"];
    }
    // transport
    g.text(0, 0, "▶ PLAY", "7");
    g.text(9, 0, "BPM 118", "0");
    g.text(18, 0, "BAR " + String(bar + 1).padStart(2, "0") + "." + (Math.floor(step / 4) + 1) + "." + ((step % 4) + 1), "6");
    g.text(32, 0, "SWING 54%", "1");
    g.text(44, 0, "PATTERN A", "1");
    g.text(56, 0, "MIDI CH 10", "1");
    g.text(70, 0, "QUANT 1/16", "1");
    g.text(84, 0, "● REC", Math.floor(t * 2) % 2 && cursor ? "4" : "2");
    // step numbers
    for (let s = 0; s < 16; s++) g.text(NX + s * CW, 2, String(s + 1).padStart(2), s === step ? "6" : s % 4 === 0 ? "0" : "2");
    // grid
    TRACKS.forEach(([name, ], tr) => {
      const y = 3 + tr * 2;
      const col = String.fromCharCode(52 + tr) ;
      const key = "456789ab"[tr], dim = "cdefghij"[tr];
      g.text(0, y, name.padEnd(8), key);
      g.text(0, y + 1, "ch" + String(tr + 1).padStart(2, "0"), "2");
      for (let s = 0; s < 16; s++) {
        const x = NX + s * CW;
        const on = pat[tr][s];
        const playing = s === step;
        const fire = on && playing && sf < 0.6;
        const ch = on ? "███" : playing ? "▒▒▒" : s % 4 === 0 ? "░░░" : "···";
        const co = fire ? "k" : on ? key : playing ? "2" : s % 4 === 0 ? "3" : "2";
        g.text(x, y, ch, co);
        g.text(x, y + 1, on ? "▀▀▀" : "   ", fire ? key : dim);
      }
      void col;
      // level meter
      let age = 99;
      for (let a = 0; a < 16; a++) { const s = (step - a + 16) % 16; if (pat[tr][s]) { age = a + sf; break; } }
      const lvl = Math.max(0, 1 - age * 0.22);
      const n = Math.round(lvl * 14);
      g.text(76, y, "█".repeat(n) + "░".repeat(14 - n), n > 11 ? "4" : key);
      g.text(91, y, "vol " + String(70 + ((tr * 13) % 30)), "1");
    });
    // edit cursor
    if (cursor) {
      const [tr, st, mode] = cursor;
      const x = NX + st * CW - 1, y = 3 + tr * 2;
      if (Math.floor(t * 4) % 2 === 0) { g.set(x, y, "[", "k"); g.set(x + 4, y, "]", "k"); }
      g.text(0, 20, (mode === "add" ? "+ add note  " : "- clear note") + "  track " + TRACKS[tr][0].padEnd(7) + " step " + String(st + 1).padStart(2), mode === "add" ? "7" : "4");
    } else g.text(0, 20, "  editing: none", "2");
    // velocity lane for the lead track
    g.box(0, 21, W, H - 21, "light", "3");
    g.text(2, 21, " VELOCITY  LEAD ", "a");
    for (let s = 0; s < 16; s++) {
      const v = pat[6][s] ? 0.45 + ((s * 37) % 50) / 100 : 0;
      const hgt = Math.round(v * 6);
      for (let k = 0; k < hgt; k++) g.text(NX + s * CW, H - 2 - k, "██", s === step ? "k" : "a");
      if (!hgt) g.text(NX + s * CW, H - 2, "▁▁", "3");
    }
    // a little keyboard on the right showing the bass note
    const notes = [0, 3, 7, 10, 0, 3, 5, 7, 3, 0, 7, 5, 0, 3, 10, 7];
    const bass = pat[5][step] ? notes[step] : -1;
    for (let k = 0; k < 12; k++) {
      const black = [1, 3, 6, 8, 10].includes(k);
      const x = 74 + k * 2;
      g.text(x, 23, black ? "▐▌" : "  ", k === bass ? "5" : "2");
      g.text(x, 24, "█▌", k === bass ? "5" : black ? "3" : "1");
      g.text(x, 25, black ? "  " : "█▌", k === bass ? "5" : "1");
    }
    g.text(74, 27, "BASS NOTE " + (bass >= 0 ? ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][bass] + "2 " : "-- "), "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"phosphor-scope-xy":()=>{
/* phosphor-scope-xy: a vintage round-tube oscilloscope in X-Y mode, blue-white trace with a yellow afterglow, knobs turning between ratios. */
const { Grid, palette, TAU }=lib_kit;

const meta = {
  slug: "phosphor-scope-xy",
  name: "Round Tube XY Scope",
  category: "retro",
  note: "A vintage round-tube oscilloscope in X-Y mode, its blue-white beam tracing a slowly rotating figure that leaves a yellow afterglow while the operator turns the frequency knobs.",
  tags: ["retro", "oscilloscope", "electronics", "lab", "signal", "hero"],
  cols: 100, rows: 34, fps: 30,
  palette: palette(["#3a3a10", "#7a7a20", "#c8c84a", "#bfe8ff", "#ffffff", "#1a3a2a", "#2e5a44", "#5a5a50", "#8a8678", "#c8c2b0", "#2a2a28", "#3c3c38", "#121410",
    "#ff5a3a", "#5a1a10", "#e6e0cc"]),
};

const BIT = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
const RATIOS = [[1, 2], [2, 3], [3, 4], [1, 3], [3, 5]];
const SEG = 7;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const CX = 34, CY = 16.5, RX = 29, RY = 14.5;
  const bits = new Uint8Array(W * H), lev = new Uint8Array(W * H);
  const plot = (px, py, l) => {
    const x = Math.round(px), y = Math.round(py);
    if (x < 0 || y < 0 || x >= W * 2 || y >= H * 4) return;
    const i = (x >> 1) + (y >> 2) * W;
    bits[i] |= BIT[y & 3][x & 1];
    if (l > lev[i]) lev[i] = l;
  };
  const PERIOD = SEG * RATIOS.length;
  const trace = (tt, l) => {
    const lt = ((tt % PERIOD) + PERIOD) % PERIOD;
    const si = Math.floor(lt / SEG), k = (lt % SEG) / SEG;
    const [a, b] = RATIOS[si];
    const ph = tt * 0.9;
    const amp = k < 0.08 ? k / 0.08 : k > 0.92 ? (1 - k) / 0.08 : 1;
    for (let i = 0; i < 700; i++) {
      const s = (i / 700) * TAU;
      const x = Math.sin(a * s + ph), y = Math.sin(b * s);
      plot((CX + x * (RX - 6) * amp) * 2, (CY + y * (RY - 3) * amp) * 4, l);
    }
  };
  return (t) => {
    g.clear();
    bits.fill(0); lev.fill(0);
    const lt = t % PERIOD;
    const si = Math.floor(lt / SEG), k = (lt % SEG) / SEG;
    // cabinet
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, (x * 7 + y * 3) % 23 === 0 ? "▓" : "█", "8");
    for (let x = 0; x < W; x++) { g.set(x, 0, "▀", "9"); g.set(x, H - 1, "▄", "7"); }
    // tube bezel and face
    for (let y = 0; y < H; y++) for (let x = 0; x < 68; x++) {
      const dx = (x - CX + 0.5) / RX, dy = (y - CY + 0.5) / RY;
      const r = Math.hypot(dx, dy);
      if (r < 1) g.set(x, y, " ", "c");
      else if (r < 1.07) g.set(x, y, "█", "a");
      else if (r < 1.14) g.set(x, y, "▓", "7");
    }
    // graticule
    for (let gx = -4; gx <= 4; gx++) for (let gy = -3; gy <= 3; gy++) {
      const x = Math.round(CX + gx * 5.5), y = Math.round(CY + gy * 3.5);
      const dx = (x - CX + 0.5) / RX, dy = (y - CY + 0.5) / RY;
      if (Math.hypot(dx, dy) < 0.95) g.set(x, y, "+", "5");
    }
    for (let x = Math.round(CX - RX * 0.9); x <= CX + RX * 0.9; x++) if (g.get(x, Math.round(CY)) === " ") g.set(x, Math.round(CY), "·", "5");
    for (let y = Math.round(CY - RY * 0.9); y <= CY + RY * 0.9; y++) if (g.get(CX, y) === " ") g.set(CX, y, "·", "5");
    // the beam with its afterglow
    trace(t - 0.24, 1);
    trace(t - 0.16, 2);
    trace(t - 0.08, 3);
    trace(t, 4);
    for (let i = 0; i < W * H; i++) if (bits[i]) {
      const x = i % W, y = (i / W) | 0;
      const dx = (x - CX + 0.5) / RX, dy = (y - CY + 0.5) / RY;
      if (Math.hypot(dx, dy) >= 1) continue;
      g.ch[i] = String.fromCharCode(0x2800 + bits[i]);
      g.co[i] = "01234"[lev[i] - 1] || "4";
    }
    // control panel
    const PX = 70;
    g.fill(PX, 2, 28, 30, " ");
    g.box(PX, 2, 28, 30, "heavy", "7");
    g.text(PX + 2, 2, " X-Y MODE ", "f");
    const [a, b] = RATIOS[si];
    const turning = k > 0.9 || k < 0.1;
    const knob = (x, y, label, ang) => {
      const p = ["(|)", "(/)", "(-)", "(\\)"][((Math.round(ang) % 4) + 4) % 4];
      g.text(x, y, p, "9");
      g.text(x - 1, y + 1, label, "8");
    };
    const kAng = si * 3 + (turning ? Math.floor(t * 8) : 0);
    knob(PX + 4, 4, "CH1 FREQ", kAng);
    knob(PX + 17, 4, "CH2 FREQ", kAng + 1);
    knob(PX + 4, 8, "VOLTS", 1);
    knob(PX + 17, 8, "VOLTS", 1);
    knob(PX + 4, 12, "INTENS", 2);
    knob(PX + 17, 12, "FOCUS", 3);
    g.text(PX + 3, 16, "CH1 " + String(220 * a).padStart(4) + " Hz", "f");
    g.text(PX + 3, 17, "CH2 " + String(220 * b).padStart(4) + " Hz", "f");
    g.text(PX + 3, 18, "RATIO " + a + ":" + b, turning ? "2" : "3");
    g.text(PX + 3, 19, "PHASE " + String(Math.round(((t * 0.9 * 180) / Math.PI) % 360)).padStart(3) + "°", "9");
    g.text(PX + 3, 22, "CH1", "8"); g.text(PX + 9, 22, "CH2", "8"); g.text(PX + 15, 22, "EXT", "8");
    g.text(PX + 3, 23, "(●)", "9"); g.text(PX + 9, 23, "(●)", "9"); g.text(PX + 15, 23, "(●)", "7");
    g.text(PX + 3, 26, "POWER", "8");
    g.text(PX + 10, 26, "●", "d");
    g.text(PX + 3, 28, "▐████▌ ▐████▌", "7");
    g.text(PX + 3, 29, " X-Y    DUAL", "9");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pixel-paint-program":()=>{
/* pixel-paint-program: an early black and white paint program drawing a house with shape tools, pattern fills and a spray can. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "pixel-paint-program",
  name: "Monochrome Paint Program",
  category: "retro",
  note: "An early black and white paint program where the cursor drags out a house with the rectangle, line and oval tools, floods it with patterns and sprays grass before clearing the page.",
  tags: ["retro", "paint", "drawing", "pixel art", "app", "hero"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(["#f2f2ee", "#a8a8a4", "#6a6a68", "#3a3a3a", "#1e1e1e", "#ffffff"]),
};

const PW = 82, PH = 50, PERIOD = 20;
const TOOLS = ["□", "○", "/", "~", "A", ":", "▼", "▒", "◇", "◆", "·", "×"];
const PAT = [(x, y) => true, (x, y) => (x + y) % 2 === 0, (x, y) => x % 2 === 0 && y % 2 === 0, (x, y) => (x + y) % 4 === 0,
  (x, y) => y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0, (x, y) => (x - y + 64) % 3 === 0, (x, y) => x % 3 === 0, (x, y) => y % 3 === 0, () => false];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const bm = new Uint8Array(PW * PH); // 1 = ink
  const R = rng(9);
  const spray = Array.from({ length: 420 }, (_, i) => { const k = i / 420; return [Math.round(2 + k * 76 + (R() - 0.5) * 6), Math.round(PH - 2 - R() * R() * 7)]; });
  const ink = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < PW && y < PH) bm[x + y * PW] = 1; };
  const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) ink(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n); };
  const rect = (x0, y0, x1, y1) => { line(x0, y0, x1, y0); line(x1, y0, x1, y1); line(x1, y1, x0, y1); line(x0, y1, x0, y0); };
  const oval = (cx, cy, r) => { for (let i = 0; i < 80; i++) { const a = (i / 80) * Math.PI * 2; ink(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } };
  const fill = (sx, sy, pat, k) => {
    // flood the paper region from a seed, reveal by distance, painting the pattern
    const dist = new Int16Array(PW * PH).fill(-1);
    const q = [sx + sy * PW]; dist[q[0]] = 0;
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % PW, y = (i / PW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= PW || ny >= PH) continue;
        const j = nx + ny * PW;
        if (bm[j] || dist[j] >= 0) continue;
        dist[j] = dist[i] + 1; q.push(j);
      }
    }
    const maxD = dist[q[q.length - 1]] || 1;
    for (const i of q) if (dist[i] <= k * maxD && PAT[pat](i % PW, (i / PW) | 0)) bm[i] = 2;
  };
  // ops: [start, end, tool, draw(k) , cursor(k)]
  const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const OPS = [
    [0.4, 2.0, 0, (k) => { const p = lerp2([10, 20], [40, 46], k); rect(10, 20, p[0], p[1]); }, (k) => lerp2([10, 20], [40, 46], k)],
    [2.4, 3.2, 2, (k) => { const p = lerp2([10, 20], [25, 7], k); line(10, 20, p[0], p[1]); }, (k) => lerp2([10, 20], [25, 7], k)],
    [3.3, 4.1, 2, (k) => { line(10, 20, 25, 7); const p = lerp2([25, 7], [40, 20], k); line(25, 7, p[0], p[1]); }, (k) => lerp2([25, 7], [40, 20], k)],
    [4.4, 5.6, 1, (k) => oval(64, 12, 1 + k * 7), (k) => [64 + (1 + k * 7) * 0.7, 12 + (1 + k * 7) * 0.7]],
    [5.9, 6.9, 0, (k) => { const p = lerp2([22, 32], [29, 46], k); rect(22, 32, p[0], p[1]); }, (k) => lerp2([22, 32], [29, 46], k)],
    [7.2, 8.6, 6, (k) => fill(14, 25, 4, k), () => [14, 25]],
    [8.9, 10.2, 6, (k) => fill(25, 15, 5, k), () => [25, 15]],
    [10.4, 11.4, 6, (k) => fill(64, 12, 1, k), () => [64, 12]],
    [11.7, 14.0, 5, (k) => { const n = Math.floor(k * spray.length); for (let i = 0; i < n; i++) ink(spray[i][0], spray[i][1]); }, (k) => [2 + k * 76, PH - 5]],
    [14.2, 15.6, 3, (k) => { const pts = [[50, 26], [53, 29], [56, 26], [59, 29], [62, 26]]; const n = k * 4; for (let i = 0; i < Math.floor(n); i++) line(...pts[i], ...pts[i + 1]); if (n < 4) { const i = Math.floor(n); const p = lerp2(pts[i], pts[i + 1], n - i); line(...pts[i], p[0], p[1]); } },
      (k) => { const pts = [[50, 26], [53, 29], [56, 26], [59, 29], [62, 26]]; const n = Math.min(3.999, k * 4), i = Math.floor(n); return lerp2(pts[i], pts[i + 1], n - i); }],
  ];
  const CLEAR = 18.2;
  const CX0 = 12, CY0 = 3;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    bm.fill(0);
    let tool = 0, cur = [5, 5];
    for (const [a, b, tl, draw, cursor] of OPS) {
      if (lt < a) break;
      const k = Math.min(1, (lt - a) / (b - a));
      draw(k); tool = tl; cur = cursor(k);
    }
    // wipe: Edit, Clear
    let wipeRow = PH;
    if (lt > CLEAR) wipeRow = Math.floor(((lt - CLEAR) / 1.2) * PH);
    if (lt > CLEAR) for (let y = 0; y < Math.min(PH, wipeRow); y++) for (let x = 0; x < PW; x++) bm[x + y * PW] = 0;
    // desktop
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, (x + y) % 2 ? "▒" : "░", "3");
    // menu bar
    g.fill(0, 0, W, 1, " ");
    g.text(1, 0, "File  Edit  Goodies  Font  FontSize  Style", "0");
    if (lt > CLEAR - 0.8 && lt < CLEAR + 0.4) g.text(7, 0, "Edit", "5");
    g.text(W - 10, 0, "PAINT", "1");
    g.fill(0, 1, W, 1, "▀", "2");
    // canvas window
    const WX = CX0 - 1, WY = CY0 - 1, WW = PW + 2, WH = PH / 2 + 2;
    g.fill(WX, WY, WW, WH, " ");
    g.box(WX, WY, WW, WH, "light", "0");
    g.text(WX + 1, WY, "≡".repeat(WW - 2), "1");
    g.text(WX + Math.floor(WW / 2) - 6, WY, " untitled ", "0");
    for (let cy = 0; cy < PH / 2; cy++) for (let cx = 0; cx < PW; cx++) {
      const a = bm[cx + cy * 2 * PW] === 0, b = bm[cx + (cy * 2 + 1) * PW] === 0;
      g.set(CX0 + cx, CY0 + cy, a && b ? "█" : a ? "▀" : b ? "▄" : " ", "0");
    }
    // cursor
    const cxc = CX0 + Math.round(cur[0]), cyc = CY0 + Math.round(cur[1] / 2);
    if (lt < CLEAR - 1) g.set(cxc, cyc, tool === 6 ? "▼" : tool === 5 ? ":" : "+", "3");
    else g.set(9, 0, "↖", "5");
    // tool palette
    g.fill(0, 2, 10, 20, " ");
    TOOLS.forEach((tg, i) => {
      const x = 1 + (i % 2) * 4, y = 3 + Math.floor(i / 2) * 3;
      const on = i === tool && lt < CLEAR - 1;
      g.text(x, y, on ? "▛▀▜" : "┌─┐", on ? "5" : "2");
      g.text(x, y + 1, (on ? "▌" : "│") + tg + (on ? "▐" : "│"), on ? "5" : "1");
      g.text(x, y + 2, on ? "▙▄▟" : "└─┘", on ? "5" : "2");
    });
    // line widths and patterns
    g.text(1, 22, "─── ━━━", "1");
    const PY = H - 3;
    g.fill(0, PY, W, 3, " ");
    g.text(1, PY, "▓▓▓", "0"); g.text(1, PY + 1, "▓▓▓", "0");
    for (let i = 0; i < PAT.length + 7; i++) {
      const p = i % PAT.length;
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 6; xx++) {
        const on = PAT[p](xx, yy * 2), on2 = PAT[p](xx, yy * 2 + 1);
        g.set(7 + i * 5 + xx, PY + yy, !on && !on2 ? "█" : !on ? "▀" : !on2 ? "▄" : " ", "0");
      }
      g.set(7 + i * 5 + 4, PY, " "); g.set(7 + i * 5 + 4, PY + 1, " ");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"punch-card-keypunch":()=>{
/* punch-card-keypunch: a keypunch punching a program into 80-column cards, one statement per card. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "punch-card-keypunch",
  name: "Keypunch Card Deck",
  category: "retro",
  note: "A keypunch types a short program onto 80-column cards, the holes appearing column by column before each finished card slides off to the stacker.",
  tags: ["retro", "punch card", "programming", "computer history", "readme", "terminal"],
  cols: 90, rows: 25, fps: 24,
  palette: palette(["#efe3c0", "#d8c99e", "#b8a87e", "#8a7a56", "#e6edf3", "#8b949e", "#f2cc60", "#7ee787", "#ff7b72", "#484f58", "#30363d", "#79c0ff"]),
};

const PROG = [
  "C     SUM OF THE FIRST HUNDRED SQUARES",
  "      ISUM = 0",
  "      DO 10 I = 1, 100",
  "   10 ISUM = ISUM + I*I",
  "      PRINT 20, ISUM",
  "   20 FORMAT (I12)",
  "      END",
];
// punch rows: 0 = row 12, 1 = row 11, 2 = row 0, 3..11 = rows 1..9
const code = (c) => {
  if (c === " ") return [];
  if (c >= "0" && c <= "9") return [c === "0" ? 2 : 2 + +c];
  if (c >= "A" && c <= "I") return [0, 2 + (c.charCodeAt(0) - 64)];
  if (c >= "J" && c <= "R") return [1, 2 + (c.charCodeAt(0) - 73)];
  if (c >= "S" && c <= "Z") return [2, 2 + (c.charCodeAt(0) - 81)];
  return { "+": [0, 8, 10], "=": [8, 10], "*": [1, 6, 10], "(": [0, 7, 10], ")": [1, 7, 10], ",": [2, 5, 10], ".": [0, 5, 10], "-": [1], "/": [2, 3] }[c] || [];
};
const RATE = 0.045, SLIDE = 0.7, HOLD = 0.4;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const cards = PROG.map((l, i) => {
    const full = l.padEnd(72) + "SUMS" + String((i + 1) * 10).padStart(4, "0");
    const typedLen = l.length;
    const dur = typedLen * RATE + 0.5 + 8 * RATE; // statement, skip to 73, sequence number
    return { full, typedLen, dur };
  });
  let acc = 0;
  for (const c of cards) { c.t0 = acc; acc += c.dur + HOLD + SLIDE; }
  const PERIOD = acc + 0.6;
  // columns punched by time k into a card
  const colsDone = (c, k) => {
    const a = c.typedLen * RATE;
    if (k < a) return Math.floor(k / RATE);
    if (k < a + 0.5) return c.typedLen + Math.floor(((k - a) / 0.5) * (72 - c.typedLen));
    return Math.min(80, 72 + Math.floor((k - a - 0.5) / RATE));
  };
  const drawCard = (c, x0, done) => {
    const y0 = 4;
    g.fill(x0, y0, 82, 14, "█", "0");
    g.set(x0, y0, " "); g.set(x0 + 1, y0, "▄", "0"); // cut corner
    for (let col = 0; col < 80; col++) {
      for (let r = 2; r < 12; r++) {
        const yy = y0 + 1 + r;
        if (col % 10 === 9) g.set(x0 + 1 + col, yy, "▓", "1");
      }
      if (col >= done) continue;
      const ch = c.full[col];
      for (const r of code(ch)) g.set(x0 + 1 + col, y0 + 1 + r, " ");
      if (ch !== " ") g.set(x0 + 1 + col, y0 - 1, ch, "4");
    }
    // field rules for the statement area
    g.set(x0 + 6, y0 + 13, "▀", "3"); g.set(x0 + 73, y0 + 13, "▀", "3");
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    let ci = cards.length - 1;
    for (let i = 0; i < cards.length; i++) if (lt >= cards[i].t0) ci = i;
    const c = cards[ci];
    const k = lt - c.t0;
    const done = colsDone(c, k);
    const slideK = Math.max(0, (k - c.dur - HOLD) / SLIDE);
    const X0 = 3;
    // header and ruler
    g.text(0, 0, "KEYPUNCH", "6");
    g.text(10, 0, "PROGRAM SUMSQ", "5");
    g.text(26, 0, "CARD " + (ci + 1) + " OF " + cards.length, "5");
    g.text(42, 0, "COLUMN " + String(Math.min(80, done + 1)).padStart(2), "4");
    g.text(56, 0, done < c.typedLen ? "PUNCH" : done < 72 ? "SKIP " : "DUP SEQ", done < 72 && done >= c.typedLen ? "6" : "7");
    for (let col = 0; col < 80; col++) g.set(X0 + 1 + col, 1, (col + 1) % 10 === 0 ? String(((col + 1) / 10) % 10) : col % 10 === 4 ? "+" : "·", "9");
    if (slideK <= 0) {
      drawCard(c, X0, done);
      if (done < 80) { g.set(X0 + 1 + done, 2, "▼", "6"); g.set(X0 + 1 + done, 18, "▲", "6"); }
    } else {
      const s = Math.min(1, slideK);
      const e = s * s * (3 - 2 * s);
      drawCard(c, X0 - Math.round(e * 92), 80);
      const nx = ci + 1 < cards.length ? cards[ci + 1] : null;
      if (nx) drawCard(nx, X0 + Math.round((1 - e) * 92), 0);
    }
    // stacker: cards already punched, edge on, plus the program listing so far
    g.text(0, 20, "STACKER", "5");
    const stacked = ci + (slideK >= 1 ? 1 : 0);
    for (let i = 0; i < cards.length; i++) g.text(9 + i * 3, 20, "▐█▌", i < stacked ? "1" : "a");
    g.text(32, 20, "HOPPER", "5");
    for (let i = 0; i < cards.length; i++) g.text(39 + i * 3, 20, "▐█▌", i >= ci + 1 ? "0" : "a");
    g.box(0, 21, W, 4, "light", "a");
    const prev = ci > 0 ? PROG[ci - 1] : "";
    g.text(2, 22, ("prev  " + prev).slice(0, W - 4), "5");
    g.text(2, 23, ("this  " + PROG[ci].slice(0, Math.min(done, PROG[ci].length))).slice(0, W - 4), "4");
    if (done < c.typedLen && Math.floor(lt * 4) % 2 === 0) g.set(8 + done, 23, "█", "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"reel-to-reel-drives":()=>{
/* reel-to-reel-drives: a row of mainframe tape drives, reels jerking forward in read bursts and rewinding with vacuum column loops bobbing. */
const { Grid, palette, rng, TAU }=lib_kit;

const meta = {
  slug: "reel-to-reel-drives",
  name: "Mainframe Tape Drives",
  category: "retro",
  note: "Three mainframe tape drives side by side, their reels starting and stopping in read bursts, tape packs shifting from reel to reel and loops bobbing in the vacuum columns.",
  tags: ["retro", "mainframe", "tape", "computer history", "wallpaper", "machines"],
  cols: 118, rows: 34, fps: 24,
  palette: palette(["#c8ccd4", "#9aa0aa", "#6a707a", "#4a4e58", "#30333a", "#1c1e24", "#5a3a22", "#7a5030", "#9a6a40", "#3a2616",
    "#e6edf3", "#7ee787", "#16401c", "#f2cc60", "#4a3c10", "#ff7b72", "#4a1a16", "#a8b4c8", "#2a2e38", "#79c0ff"]),
};

const PERIOD = 20, DT = 0.02, N = PERIOD / DT;
const RMIN = 2.4, RMAX = 7.6, FL = 8.2;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // per unit: precomputed position and reel angles over one period
  const units = [0, 1, 2].map((u) => {
    const R = rng(11 + u * 7);
    const vel = new Float32Array(N);
    // read bursts for 16 s
    let i = 0;
    while (i < 16 / DT) {
      const run = Math.floor((0.3 + R() * 0.9) / DT), stop = Math.floor((0.15 + R() * 0.6) / DT);
      const dir = R() < 0.15 ? -1 : 1;
      for (let k = 0; k < run && i < N; k++) vel[i++] = dir * (0.018 + R() * 0.01);
      for (let k = 0; k < stop && i < N; k++) vel[i++] = 0;
    }
    let p = 0.08;
    for (let k = 0; k < i; k++) p += vel[k] * DT * 2;
    const back = (p - 0.08) / (3 / DT) / (DT * 2);
    const offset = Math.floor(u * 0.7 / DT);
    for (let k = 0; k < 3 / DT && i < N; k++) vel[i++] = -back;
    while (i < N) vel[i++] = 0;
    const pos = new Float32Array(N), aL = new Float32Array(N), aR = new Float32Array(N);
    p = 0.08; let al = 0, ar = 0;
    for (let k = 0; k < N; k++) {
      const j = (k + offset) % N;
      const v = vel[j];
      p += v * DT * 2;
      const rl = Math.sqrt(RMIN * RMIN + (1 - p) * (RMAX * RMAX - RMIN * RMIN));
      const rr = Math.sqrt(RMIN * RMIN + p * (RMAX * RMAX - RMIN * RMIN));
      al += (v * 900 * DT) / rl; ar += (v * 900 * DT) / rr;
      pos[k] = p; aL[k] = al; aR[k] = ar;
    }
    const v2 = new Float32Array(N);
    for (let k = 0; k < N; k++) v2[k] = vel[(k + offset) % N];
    return { pos, aL, aR, vel: v2 };
  });
  const reel = (cx, cy, pack, ang) => {
    for (let y = cy - 5; y <= cy + 5; y++) for (let x = cx - 9; x <= cx + 9; x++) {
      const dx = x - cx, dy = (y - cy) * 2;
      const r = Math.hypot(dx, dy);
      if (r > FL) continue;
      const a = Math.atan2(dy, dx) - ang;
      let ch, co;
      if (r < 1.2) { ch = "●"; co = "a"; }
      else if (r < RMIN) {
        const notch = (((a * 3) / TAU) % 1 + 1) % 1 < 0.2;
        ch = "█"; co = notch ? "4" : "1";
      } else if (r < pack) {
        const ringy = Math.floor(r * 2) % 3 === 0;
        const mark = Math.abs(Math.sin(a / 2)) < 0.06;
        ch = mark ? "▒" : ringy ? "▓" : "█"; co = mark ? "8" : r > pack - 0.6 ? "8" : ringy ? "6" : "7";
      } else {
        const spoke = ((((a * 3) / TAU) % 1 + 1) % 1) < 0.22;
        ch = r > FL - 0.8 ? "█" : spoke ? "▓" : "░"; co = r > FL - 0.8 ? "2" : spoke ? "h" : "3";
      }
      g.set(x, y, ch, co);
    }
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const k = Math.min(N - 1, Math.floor(lt / DT));
    // floor and wall
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, (x * 5 + y * 3) % 11 === 0 ? "▓" : "█", "5");
    units.forEach((u, ui) => {
      const x0 = 1 + ui * 39, w = 37;
      g.fill(x0, 0, w, H, "█", "4");
      for (let y = 0; y < H; y++) { g.set(x0, y, "▌", "3"); g.set(x0 + w - 1, y, "▐", "3"); }
      // header with lamps
      const moving = u.vel[k] !== 0;
      const rew = u.vel[k] < -0.01;
      g.fill(x0 + 1, 0, w - 2, 3, " ");
      g.text(x0 + 2, 1, "UNIT " + (181 + ui), "0");
      g.text(x0 + 12, 1, "●", moving ? "b" : "c"); g.text(x0 + 14, 1, "SEL", "1");
      g.text(x0 + 19, 1, "●", "d"); g.text(x0 + 21, 1, "RDY", "1");
      g.text(x0 + 26, 1, "●", rew ? "f" : "g"); g.text(x0 + 28, 1, "REW", "1");
      // glass door with reels
      g.fill(x0 + 1, 3, w - 2, 13, " ");
      for (let y = 4; y < 15; y++) for (let x = x0 + 2; x < x0 + w - 2; x++) if ((x + y) % 9 === 0) g.set(x, y, "·", "i");
      const p = u.pos[k];
      const rl = Math.sqrt(RMIN * RMIN + (1 - p) * (RMAX * RMAX - RMIN * RMIN));
      const rr = Math.sqrt(RMIN * RMIN + p * (RMAX * RMAX - RMIN * RMIN));
      const cyR = 9, cL = x0 + 9, cR = x0 + w - 10;
      reel(cL, cyR, rl, u.aL[k]);
      reel(cR, cyR, rr, -u.aR[k]);
      // vacuum columns
      const ph = p * 60 + ui;
      const dL = 0.5 + 0.35 * Math.sin(ph), dR = 0.5 - 0.35 * Math.sin(ph * 1.3 + 1);
      const col = (x, depth) => {
        for (let y = 17; y < 30; y++) { g.set(x, y, "▐", "2"); g.set(x + 4, y, "▌", "2"); for (let i = 1; i < 4; i++) g.set(x + i, y, "░", "i"); }
        const bot = 17 + Math.round(depth * 11);
        for (let y = 17; y < bot; y++) { g.set(x + 1, y, "█", "8"); g.set(x + 3, y, "█", "8"); g.set(x + 2, y, " "); }
        g.text(x + 1, bot, "▀▀▀", "8");
      };
      col(x0 + 7, dL); col(x0 + w - 12, dR);
      // tape from reels down to columns and the head between them
      g.set(cL - 1 + Math.round(rl), 14, "│", "7"); g.set(cL - 1 + Math.round(rl), 15, "│", "7"); g.set(cL - 1 + Math.round(rl), 16, "╲", "7");
      g.set(cR + 1 - Math.round(rr), 14, "│", "7"); g.set(cR + 1 - Math.round(rr), 15, "│", "7"); g.set(cR + 1 - Math.round(rr), 16, "╱", "7");
      g.text(x0 + 13, 18, "▐████▌", "1");
      g.text(x0 + 14, 19, "HEAD", "5");
      g.hline(x0 + 9, x0 + 12, 17, "─", "7"); g.hline(x0 + w - 13, x0 + w - 10, 17, "─", "7");
      g.text(x0 + 13, 17, "──────", "7");
      // controls and footage counter
      g.text(x0 + 13, 22, String(Math.floor(p * 2400)).padStart(4, "0") + " FT", moving ? "d" : "0");
      const btn = [["LOAD", "1"], ["START", moving && !rew ? "b" : "1"], ["REW", rew ? "f" : "1"]];
      btn.forEach(([n, c], i) => { g.text(x0 + 2 + i * 12, 31, "▐" + "█".repeat(n.length) + "▌", c === "1" ? "3" : c); g.text(x0 + 3 + i * 12, 32, n, "1"); });
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"teletype-paper-roll":()=>{
/* teletype-paper-roll: a teletype printing a time-sharing session onto a paper roll that feeds up out of the machine. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "teletype-paper-roll",
  name: "Teletype Paper Roll",
  category: "retro",
  note: "A teletype prints a time-sharing session onto a roll of paper, the type head running along each line, keys going down as the user types and the paper feeding upward.",
  tags: ["retro", "teletype", "printer", "terminal", "computer history", "typing"],
  cols: 80, rows: 34, fps: 24,
  palette: palette(["#f4ead0", "#2a261e", "#c8bc9c", "#8a8070", "#5a5448", "#3a3832", "#26262a", "#46464c", "#6a6a72", "#a0a0a8", "#f2cc60", "#ff7b72", "#d8cfb4", "#2c2a24"]),
};

const SCRIPT = [
  ["m", "TIME SHARING SYSTEM  LINE 07  READY"],
  ["m", "USER NUMBER--", "u", "K41207"],
  ["m", "PASSWORD--", "p", "XXXXXXXX"],
  ["m", "READY"],
  ["m", "NEW OR OLD--", "u", "OLD"],
  ["m", "OLD PROGRAM NAME--", "u", "DICE"],
  ["m", "READY"],
  ["u", "RUN"],
  ["m", ""],
  ["m", "DICE        14:22     OCT 18"],
  ["m", ""],
  ["m", "ROLL   1     3   5     TOTAL   8"],
  ["m", "ROLL   2     6   6     TOTAL  12"],
  ["m", "ROLL   3     2   4     TOTAL   6"],
  ["m", "ROLL   4     1   5     TOTAL   6"],
  ["m", ""],
  ["m", "TIME:  0.4 SECS."],
  ["m", ""],
  ["m", "READY"],
  ["u", "BYE"],
  ["m", "OFF AT 14:23   CONNECT TIME 00:01"],
];
const KEYROWS = ["1234567890-", "QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,./"];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const R = rng(7);
  // expand the script to timed characters
  const chars = [];
  let t = 0.6;
  SCRIPT.forEach((seg, line) => {
    let col = 0;
    for (let i = 0; i < seg.length; i += 2) {
      const who = seg[i], s = seg[i + 1];
      if (who !== "m") t += 0.5;
      for (const c of s) {
        chars.push({ line, col: col++, c, t, user: who !== "m" });
        t += who === "m" ? 0.045 : 0.13 + R() * 0.12;
      }
    }
    t += 0.25; // carriage return and line feed
  });
  const PERIOD = t + 2.5;
  const PX = 12, PW = 56, PLATEN = 20;
  return (tt) => {
    g.clear();
    const lt = tt % PERIOD;
    let n = 0;
    while (n < chars.length && chars[n].t <= lt) n++;
    const last = n ? chars[n - 1] : { line: 0, col: -1 };
    // a line feed happens shortly after the last char of a line
    let cur = last.line, headCol = last.col + 1;
    if (n < chars.length && chars[n].line > last.line && lt > last.t + 0.12) { cur = chars[n].line; headCol = 0; }
    if (n === chars.length && lt > last.t + 0.25) { cur = last.line + 1; headCol = 0; }
    // paper
    for (let y = 0; y <= PLATEN; y++) {
      for (let x = PX; x < PX + PW; x++) g.set(x, y, "█", "d");
      g.set(PX - 1, y, "▐", "2"); g.set(PX + PW, y, "▌", "2");
    }
    for (let i = 0; i < n; i++) {
      const ch = chars[i];
      const y = PLATEN - (cur - ch.line);
      if (y < 0 || y > PLATEN) continue;
      const x = PX + 3 + ch.col;
      if (x >= PX + PW - 1 || ch.c === " ") continue;
      g.set(x, y, ch.c, ch.c === "X" && SCRIPT[ch.line][2] === "p" ? "3" : "0");
      if (ch.c === "X" && SCRIPT[ch.line][2] === "p") g.set(x, y, "▓", "3");
    }
    // machine body
    for (let y = PLATEN + 1; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, "█", y === PLATEN + 1 ? "7" : "6");
    for (let y = 0; y <= PLATEN; y++) for (let x = 0; x < W; x++) if (x < PX - 5 || x > PX + PW + 4) g.set(x, y, y > PLATEN - 3 ? "█" : " ", "6");
    // platen roller and knobs
    g.text(PX - 4, PLATEN + 1, "▄" + "▄".repeat(PW + 6) + "▄", "8");
    g.text(PX - 6, PLATEN + 1, "██", "9"); g.text(PX + PW + 5, PLATEN + 1, "██", "9");
    // type head: rides under the line being printed
    const hx = PX + 3 + Math.min(headCol, PW - 5);
    g.text(hx - 1, PLATEN + 2, "▐█▌", "a");
    g.text(PX, PLATEN + 3, "▀".repeat(PW), "8");
    // keyboard, with the typed key going down
    const typing = n && chars[n - 1].user && lt - chars[n - 1].t < 0.1 ? chars[n - 1].c : "";
    KEYROWS.forEach((row, r) => {
      const y = PLATEN + 5 + r * 2;
      const x0 = 18 + r * 2;
      for (let i = 0; i < row.length; i++) {
        const down = row[i] === typing;
        g.text(x0 + i * 4, y, "(" + row[i] + ")", down ? "a" : "9");
      }
    });
    g.text(28, H - 2, "(           SPACE           )", "8");
    g.text(4, PLATEN + 5, "LINE", "8"); g.text(4, PLATEN + 6, "●", "b");
    g.text(4, PLATEN + 8, "LOC", "8"); g.text(4, PLATEN + 9, "○", "8");
    g.text(70, PLATEN + 5, "BRK", "8"); g.text(70, PLATEN + 7, "RET", "8");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"text-adventure-parser":()=>{
/* text-adventure-parser: an interactive fiction session where commands are typed at the prompt and the parser answers. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "text-adventure-parser",
  name: "Lighthouse Text Adventure",
  category: "retro",
  note: "A text adventure in an old lighthouse where the player types commands at the prompt, the parser answers, the score and move counter tick up and the light is lit at last.",
  tags: ["retro", "text adventure", "game", "interactive fiction", "terminal", "readme"],
  cols: 80, rows: 26, fps: 20,
  palette: palette(["#e8e2d0", "#a8a290", "#5c584c", "#ffcf6a", "#7ee787", "#79c0ff", "#2a2820", "#ffffff"]),
};

const STORY = [
  ["r", "LIGHTHOUSE STAIRS", "You stand at the foot of a spiral staircase. Salt wind whistles through a broken window above. A brass lamp lies on the bottom step."],
  ["c", "take lamp", "Taken.", 0],
  ["c", "light lamp", "The wick catches. The lamp flickers, then settles into a steady yellow glow.", 5],
  ["c", "go up", null, 0],
  ["r", "LAMP ROOM", "The great lens fills the room, dusty and dark. A logbook rests on a desk by the wall. Stairs lead down."],
  ["c", "read logbook", "The last entry reads: \"Storm coming. Keep the light burning.\"", 0],
  ["c", "examine lens", "Cracked, but whole. A socket at its base looks just the size of your lamp.", 0],
  ["c", "put lamp in socket", "The lens catches the flame and throws a long beam far out across the sea. Somewhere below, a ship's horn answers.", 10],
  ["c", "score", "You have scored 15 out of a possible 15, in 7 moves.", 0],
];
const WRAP = 74;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const wrap = (s) => {
    const out = []; let line = "";
    for (const w of s.split(" ")) { if (line && line.length + 1 + w.length > WRAP) { out.push(line); line = w; } else line = line ? line + " " + w : w; }
    out.push(line); return out;
  };
  // timeline: each item becomes timed lines
  const items = [];
  let tt = 0.2, score = 0, moves = 0, room = "Lighthouse Stairs";
  for (const s of STORY) {
    if (s[0] === "r") {
      items.push({ t: tt, text: s[1], co: "3", room: s[1] });
      tt += 0.2;
      for (const l of wrap(s[2])) { items.push({ t: tt, text: l, co: "0" }); tt += 0.08; }
      items.push({ t: tt, text: "", co: "0" }); tt += 0.6;
    } else {
      const cmd = s[1];
      items.push({ t: tt, text: ">", co: "4", cmd, typeT: tt + 0.5 });
      tt += 0.5 + cmd.length * 0.11 + 0.45;
      moves++;
      score += s[3];
      if (s[2]) { for (const l of wrap(s[2])) items.push({ t: tt, text: l, co: "1", score, moves }); tt += 0.12; items.push({ t: tt, text: "", co: "0", score, moves }); tt += 1.1; }
      else { items.push({ t: tt, text: "", co: "0", score, moves }); tt += 0.2; }
    }
  }
  const PERIOD = tt + 3;
  void room;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const shown = items.filter((it) => it.t <= lt);
    let sc = 0, mv = 0, rm = "Lighthouse Stairs";
    const lines = [];
    let cursor = null;
    for (const it of shown) {
      if (it.room) rm = it.room.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
      if (it.score !== undefined) { sc = it.score; mv = it.moves; }
      if (it.cmd !== undefined) {
        const n = Math.max(0, Math.min(it.cmd.length, Math.floor((lt - it.typeT) / 0.11) + 1));
        const typed = lt < it.typeT ? "" : it.cmd.slice(0, n);
        lines.push([">" + typed, "4", true]);
      } else lines.push([it.text, it.co, false]);
    }
    const last = lines[lines.length - 1];
    if (last && last[2]) cursor = lines.length - 1;
    if (lt > items[items.length - 1].t + 0.3) { lines.push([">", "4", true]); cursor = lines.length - 1; }
    // status bar
    g.fill(0, 0, W, 1, "█", "6");
    const right = "Score: " + String(sc).padStart(2) + "   Moves: " + String(mv).padStart(2);
    g.text(1, 0, " " + rm + " ", "7");
    g.text(W - right.length - 2, 0, " " + right + " ", "7");
    g.fill(0, 1, W, 1, "▀", "6");
    const VIEW = H - 3;
    const top = Math.max(0, lines.length - VIEW);
    for (let i = top; i < lines.length; i++) {
      const [s, co, isCmd] = lines[i];
      const y = 2 + i - top;
      if (isCmd) { g.text(2, y, ">", "4"); g.text(3, y, s.slice(1), "7"); }
      else g.text(2, y, s, co);
    }
    if (cursor !== null && cursor >= top && Math.floor(lt * 3) % 2 === 0) g.set(3 + lines[cursor][0].length - 1, 2 + cursor - top, "█", "4");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"vector-space-duel":()=>{
/* vector-space-duel: a vector display space duel, two ships circling a star and trading torpedoes on a phosphor screen. */
const { Grid, palette, rng, TAU }=lib_kit;

const meta = {
  slug: "vector-space-duel",
  name: "Vector Space Duel",
  category: "retro",
  note: "Two wireframe ships circle a flickering star on a green vector display, firing torpedoes, leaving phosphor trails, until one breaks apart and respawns.",
  tags: ["retro", "vector", "arcade", "space", "game", "hero"],
  cols: 96, rows: 32, fps: 30,
  palette: palette(["#1a5a2a", "#2ec456", "#7aff9a", "#e0ffe6", "#ffffff", "#1c1e22", "#2a2d33", "#3a3e46", "#0a0c0e"]),
};

const BIT = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];
const WEDGE = [[9, 0], [-6, -5], [-3, 0], [-6, 5], [9, 0]];
const NEEDLE = [[10, 0], [-7, -2], [-7, 2], [10, 0]];
const PERIOD = 16, HIT = 8.4, RESPAWN = 11.5;
const DIG = { 0: [[0, 0], [3, 0], [3, 5], [0, 5], [0, 0]], 1: [[1.5, 0], [1.5, 5]], 2: [[0, 0], [3, 0], [3, 2.5], [0, 2.5], [0, 5], [3, 5]] };

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows, PWd = W * 2, PHt = H * 4;
  const g = new Grid(W, H);
  const bits = new Uint8Array(W * H), lev = new Uint8Array(W * H);
  const R = rng(5);
  const stars = Array.from({ length: 160 }, () => [R() * PWd, R() * PHt]);
  const CX = PWd / 2, CY = PHt / 2;
  const plot = (x, y, l) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= PWd || y >= PHt) return;
    const i = (x >> 1) + (y >> 2) * W;
    bits[i] |= BIT[y & 3][x & 1];
    if (l > lev[i]) lev[i] = l;
  };
  const seg = (x0, y0, x1, y1, l) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) plot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, l);
  };
  const poly = (pts, x, y, a, l, s = 1) => {
    const c = Math.cos(a), sn = Math.sin(a);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      seg(x + (ax * c - ay * sn) * s, y + (ax * sn + ay * c) * s, x + (bx * c - by * sn) * s, y + (bx * sn + by * c) * s, l);
    }
  };
  // ship state at time lt
  const shipA = (lt) => { const a = lt * 0.55; return [CX + Math.cos(a) * 62, CY + Math.sin(a) * 40, a + Math.PI / 2 + 0.25 * Math.sin(lt * 1.3)]; };
  const shipB = (lt) => { const a = -lt * 0.42 + 2.2; return [CX + Math.cos(a) * 78, CY + Math.sin(a) * 50, a - Math.PI / 2 + 0.2 * Math.sin(lt)]; };
  const torps = (lt) => {
    const out = [];
    for (let f = 0.5; f < PERIOD; f += 1.6) {
      for (const [who, off] of [["A", 0], ["B", 0.8]]) {
        const ft = f + off, age = lt - ft;
        if (age < 0 || age > 1.3) continue;
        const bAlive = !(ft > HIT - 1.3 && ft < RESPAWN);
        if (who === "B" && !bAlive) continue;
        const [sx, sy] = who === "A" ? shipA(ft) : shipB(ft);
        const [tx, ty] = who === "A" ? shipB(ft + 1.3) : shipA(ft + 1.3);
        const k = age / 1.3;
        if (who === "A" && ft > HIT - 1.4 && ft <= HIT - 1.3 + 0.01) { /* the killing shot */ }
        out.push([sx + (tx - sx) * k * 0.92, sy + (ty - sy) * k * 0.92]);
      }
    }
    return out;
  };
  const scene = (lt, l) => {
    const [ax, ay, aa] = shipA(lt);
    poly(WEDGE, ax, ay, aa, l, 2); poly(WEDGE, ax + 1, ay, aa, l, 2);
    if (Math.floor(lt * 20) % 3) seg(ax - Math.cos(aa) * 7, ay - Math.sin(aa) * 7, ax - Math.cos(aa) * (14 + (Math.floor(lt * 30) % 6)), ay - Math.sin(aa) * (14 + (Math.floor(lt * 30) % 6)), l);
    const bDead = lt > HIT && lt < RESPAWN;
    if (!bDead) {
      const [bx, by, ba] = shipB(lt);
      const grow = lt >= RESPAWN && lt < RESPAWN + 0.5 ? (lt - RESPAWN) / 0.5 : 1;
      poly(NEEDLE, bx, by, ba, l, grow * 2); poly(NEEDLE, bx + 1, by, ba, l, grow * 2);
      poly([[-7, -2], [-10, -5]], bx, by, ba, l, grow * 2); poly([[-7, 2], [-10, 5]], bx, by, ba, l, grow * 2);
    }
    for (const [x, y] of torps(lt)) { for (let q = 0; q < 4; q++) plot(x + (q & 1), y + (q >> 1), l); plot(x - 1, y, l); plot(x + 2, y + 1, l); }
  };
  return (t) => {
    g.clear();
    bits.fill(0); lev.fill(0);
    const lt = t % PERIOD;
    for (const [x, y] of stars) plot(x, y, 1);
    // the star: rays rotating and flickering in length
    const fr = Math.floor(t * 30);
    for (let i = 0; i < 4; i++) {
      const a = t * 1.7 + (i * TAU) / 8;
      const L = 7 + ((fr * 7 + i * 13) % 6);
      seg(CX - Math.cos(a) * L, CY - Math.sin(a) * L, CX + Math.cos(a) * L, CY + Math.sin(a) * L, 4);
    }
    // phosphor trail: older positions dimmer
    scene(lt - 0.16, 1);
    scene(lt - 0.08, 2);
    scene(lt, 4);
    // explosion of ship B
    if (lt > HIT && lt < RESPAWN) {
      const k = lt - HIT;
      const [bx, by] = shipB(HIT);
      const RR = rng(99);
      for (let i = 0; i < 14; i++) {
        const a = RR() * TAU, sp = 6 + RR() * 16, rot = RR() * 6;
        const x = bx + Math.cos(a) * sp * k, y = by + Math.sin(a) * sp * k;
        const L = 4 + RR() * 5;
        if (k < 2.6) seg(x - Math.cos(rot * k) * L, y - Math.sin(rot * k) * L, x + Math.cos(rot * k) * L, y + Math.sin(rot * k) * L, k < 1.2 ? 4 : 2);
      }
    }
    // score in vector digits
    const sa = lt > HIT ? 1 : 0;
    poly(DIG[sa], 14, 8, 0, 3, 1.4); poly(DIG[0], PWd - 20, 8, 0, 3, 1.4);
    // draw cells
    for (let i = 0; i < W * H; i++) if (bits[i]) { g.ch[i] = String.fromCharCode(0x2800 + bits[i]); g.co[i] = String(lev[i] - 1 < 0 ? 0 : lev[i] - 1); }
    // tube bezel: rounded mask
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ex = (x - W / 2 + 0.5) / (W / 2), ey = (y - H / 2 + 0.5) / (H / 2);
      const d = ex ** 4 + ey ** 4;
      if (d > 1) g.set(x, y, "█", "6");
      else if (d > 0.86) g.set(x, y, "▓", "7");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wireframe-maze-crawl":()=>{
/* wireframe-maze-crawl: an early 3D maze game in line drawing, walking the corridors by the right-hand rule with a map beside it. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "wireframe-maze-crawl",
  name: "Line Drawn Maze Crawl",
  category: "retro",
  note: "An early first-person maze game drawn in amber lines, gliding down corridors and turning at junctions by the right-hand rule while a map tracks each step.",
  tags: ["retro", "maze", "3d", "game", "first person", "wallpaper"],
  cols: 98, rows: 30, fps: 24,
  palette: palette(["#ffd27a", "#ffb03a", "#c07a1c", "#7a4c10", "#4a2e0a", "#2e1c06", "#1c1104", "#e6edf3", "#8b949e", "#484f58", "#7ee787", "#120b02"]),
};

const N = 6, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], ARROW = "▲▶▼◀", DIRN = "NESW";

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  // carve a perfect maze
  const R = rng(23);
  const wall = Array.from({ length: N * N }, () => [true, true, true, true]);
  const seen = new Array(N * N).fill(false);
  const stack = [0]; seen[0] = true;
  while (stack.length) {
    const c = stack[stack.length - 1], cx = c % N, cy = Math.floor(c / N);
    const opts = [0, 1, 2, 3].filter((d) => { const nx = cx + DX[d], ny = cy + DY[d]; return nx >= 0 && ny >= 0 && nx < N && ny < N && !seen[nx + ny * N]; });
    if (!opts.length) { stack.pop(); continue; }
    const d = opts[Math.floor(R() * opts.length)];
    const nc = cx + DX[d] + (cy + DY[d]) * N;
    wall[c][d] = false; wall[nc][(d + 2) % 4] = false; seen[nc] = true; stack.push(nc);
  }
  // right-hand walk, as a list of states with the action that follows
  const start = { c: 0, d: 1 };
  const acts = [];
  let s = { ...start };
  for (let i = 0; i < 600; i++) {
    const rd = (s.d + 1) % 4;
    let a;
    if (!wall[s.c][rd] && acts.length && acts[acts.length - 1].a !== "R") a = "R";
    else if (!wall[s.c][s.d]) a = "F";
    else a = "L";
    acts.push({ c: s.c, d: s.d, a });
    if (a === "R") s = { c: s.c, d: rd };
    else if (a === "L") s = { c: s.c, d: (s.d + 3) % 4 };
    else s = { c: s.c + DX[s.d] + DY[s.d] * N, d: s.d };
    if (s.c === start.c && s.d === start.d && i > 4) break;
  }
  const STEP = 0.5, PERIOD = acts.length * STEP;
  const VX = 1, VY = 1, VW = 62, VH = 28, CX = VX + VW / 2, CY = VY + VH / 2;
  const hw = (z) => 30 / Math.max(0.12, z + 0.9);
  const hh = (z) => hw(z) * 0.47;
  const put = (x, y, ch, co) => { if (x >= VX && x < VX + VW && y >= VY && y < VY + VH) g.set(x, y, ch, co); };
  const shadeFor = (z) => (z < 1 ? "2" : z < 2 ? "3" : z < 3.5 ? "4" : "5");
  // side wall between depths z0 and z1 on side s (-1 left, +1 right)
  const side = (z0, z1, sgn) => {
    const xa = CX + sgn * hw(z0), xb = CX + sgn * hw(z1);
    const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
    for (let x = Math.ceil(lo); x < hi; x++) {
      const k = (x + 0.5 - xa) / (xb - xa);
      const z = z0 + (z1 - z0) * k;
      const h = hh(z);
      const top = Math.round(CY - h), bot = Math.round(CY + h - 1);
      const sh = shadeFor(z);
      for (let y = top + 1; y < bot; y++) put(x, y, (x + y) % 3 === 0 ? "▒" : "░", sh);
      const slope = sgn < 0 ? "\\" : "/";
      put(x, top, slope, "1"); put(x, bot, sgn < 0 ? "/" : "\\", "1");
    }
    for (const xe of [xa, xb]) { const h = hh(xe === xa ? z0 : z1); for (let y = Math.round(CY - h); y <= Math.round(CY + h - 1); y++) put(Math.round(xe), y, "│", "0"); }
  };
  // flat wall facing us at depth z, spanning from x0 to x1
  const face = (z, x0, x1) => {
    const h = hh(z), top = Math.round(CY - h), bot = Math.round(CY + h - 1);
    const sh = shadeFor(z);
    for (let x = Math.round(x0); x <= Math.round(x1); x++) for (let y = top; y <= bot; y++) {
      const edge = y === top || y === bot, vert = x === Math.round(x0) || x === Math.round(x1);
      put(x, y, edge ? "─" : vert ? "│" : (x + y * 2) % 5 === 0 ? "▒" : "░", edge || vert ? "1" : sh);
    }
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const ai = Math.floor(lt / STEP), f = (lt % STEP) / STEP;
    const A = acts[ai];
    let c = A.c, d = A.d, off = 0;
    if (A.a === "F") off = f * f * (3 - 2 * f);
    else if (f > 0.5) d = A.a === "R" ? (d + 1) % 4 : (d + 3) % 4;
    // floor and ceiling
    for (let y = VY; y < VY + VH; y++) for (let x = VX; x < VX + VW; x++) {
      if (y > CY) { const k = (y - CY) / (VH / 2); g.set(x, y, k > 0.6 ? "▁" : (x + y) % 2 ? "." : " ", k > 0.5 ? "4" : "5"); }
      else g.set(x, y, " ", "b");
    }
    // walk the corridor away from the viewer
    let cc = c;
    for (let i = 0; i < 7; i++) {
      const z0 = i - off, z1 = i + 1 - off;
      const cxx = cc % N, cyy = Math.floor(cc / N);
      for (const sgn of [-1, 1]) {
        const sd = (d + (sgn < 0 ? 3 : 1)) % 4;
        if (wall[cc][sd]) side(z0, z1, sgn);
        else {
          const xa = CX + sgn * hw(z0), xb = CX + sgn * hw(z1);
          face(z1, Math.min(xa, xb), Math.max(xa, xb));
        }
      }
      if (wall[cc][d]) { face(z1, CX - hw(z1), CX + hw(z1)); break; }
      const nx = cxx + DX[d], ny = cyy + DY[d];
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) break;
      cc = nx + ny * N;
    }
    g.box(0, 0, VW + 2, VH + 2, "double", "2");
    g.text(3, 0, " DUNGEON LEVEL 1 ", "0");
    // the map
    const MX = 68, MY = 2;
    g.text(MX, 0, "MAP", "0");
    const visited = new Set();
    for (let i = 0; i <= ai; i++) visited.add(acts[i].c);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = x + y * N, px = MX + x * 4, py = MY + y * 2;
      g.text(px, py, "+", "3");
      g.text(px + 1, py, wall[k][0] ? "---" : "   ", "2");
      g.text(px, py + 1, wall[k][3] ? "|" : " ", "2");
      if (visited.has(k)) g.text(px + 1, py + 1, " · ", "3");
    }
    for (let x = 0; x < N; x++) g.text(MX + x * 4, MY + N * 2, "+---", "3");
    g.set(MX + N * 4, MY + N * 2, "+", "3");
    for (let y = 0; y < N; y++) { g.set(MX + N * 4, MY + y * 2, "+", "3"); g.set(MX + N * 4, MY + y * 2 + 1, "|", "2"); }
    g.set(MX + (c % N) * 4 + 2, MY + Math.floor(c / N) * 2 + 1, ARROW[d], "0");
    g.text(MX, MY + N * 2 + 2, "FACING " + DIRN[d], "7");
    g.text(MX, MY + N * 2 + 3, "STEPS  " + String(acts.slice(0, ai).filter((a) => a.a === "F").length).padStart(3, "0"), "8");
    g.text(MX, MY + N * 2 + 5, A.a === "F" ? "> FORWARD" : A.a === "R" ? "> TURN RIGHT" : "> TURN LEFT", "a");
    g.text(MX, MY + N * 2 + 7, "TORCH ", "8");
    g.text(MX + 6, MY + N * 2 + 7, "██████████".slice(0, 10 - Math.floor((lt / PERIOD) * 6)), "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
