// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"blinking-cursor":()=>{
/* blinking-cursor: a minimal big prompt, a short word typed and erased, a block cursor blinking. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "blinking-cursor",
  name: "Blinking Cursor",
  category: "lettering",
  note: "A minimal prompt in big block type where a short word is typed and erased beside a blinking block cursor.",
  tags: ["cursor", "prompt", "terminal", "minimal", "readme"],
  cols: 56, rows: 9, fps: 20,
  palette: palette(["#e6edf3", "#7ee787", "#8b949e", "#d2a8ff", "#79c0ff"]),
};

const WORDS = ["HELLO", "SHIP", "BUILD", "DEPLOY", "YES"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  let clock = 0;
  const plans = WORDS.map((w) => {
    const p = { w, start: clock, wait: 1.4, type: w.length * 0.16, hold: 1.8, erase: w.length * 0.07 };
    p.dur = p.wait + p.type + p.hold + p.erase + 0.3;
    clock += p.dur;
    return p;
  });
  const total = clock;
  const put = (c, x, y, co) => {
    const gl = glyph(c);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") g.set(x + i, y + j, "█", co);
  };
  return (t) => {
    g.clear();
    const tt = ((t % total) + total) % total;
    const p = plans.find((q) => tt >= q.start && tt < q.start + q.dur) || plans[0];
    const lt = tt - p.start;
    let n = 0, busy = false;
    if (lt < p.wait) n = 0;
    else if (lt < p.wait + p.type) { n = Math.floor((lt - p.wait) / 0.16) + 1; busy = true; }
    else if (lt < p.wait + p.type + p.hold) n = p.w.length;
    else { n = Math.max(0, p.w.length - Math.floor((lt - p.wait - p.type - p.hold) / 0.07) - 1); busy = n > 0; }
    n = Math.min(n, p.w.length);
    g.text(2, 0, "~/site", "4");
    g.text(9, 0, "on", "2");
    g.text(12, 0, "main", "3");
    put(">", 2, 2, "1");
    for (let i = 0; i < n; i++) put(p.w[i], 9 + i * 6, 2, "0");
    if (busy || (tt % 1.06) < 0.53) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) g.set(9 + n * 6 + i, 2 + j, "█", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bouncing-letters":()=>{
/* bouncing-letters: block letters drop in one by one and bounce to rest on a floor. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "bouncing-letters",
  name: "Bouncing Letters",
  category: "lettering",
  note: "Block letters drop in one at a time, bounce with a little squash and settle on the floor before falling away.",
  tags: ["text", "bounce", "playful", "hero", "banner"],
  cols: 72, rows: 21, fps: 30,
  palette: palette(["#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffd166", "#30363d", "#1c2128", "#8b949e"]),
};

const TEXT = "HELLO WORLD";
const CYC = 9.5, GAP = 0.22, REST = 12;     // REST = top row of a resting letter

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H2 = rows * 2;
  const buf = new Array(cols * H2);
  // precompute one drop: height above rest (rows) sampled every 1/120 s
  const DT = 1 / 120, table = [];
  let h = 15, v = 0;
  for (let i = 0; i < 120 * 3; i++) {
    table.push(h);
    v -= 70 * DT; h += v * DT;
    if (h < 0) { h = 0; v = -v * 0.5; if (v < 2) v = 0; }
  }
  const height = (tau) => (tau < 0 ? 99 : table[Math.min(table.length - 1, Math.floor(tau / DT))]);
  const X0 = Math.floor((cols - (TEXT.length * 6 - 1)) / 2);
  return (t) => {
    g.clear();
    buf.fill(undefined);
    const lt = ((t % CYC) + CYC) % CYC;
    for (let x = 0; x < cols; x++) g.set(x, REST + 5, "▀", "6");
    for (let x = 0; x < cols; x++) g.set(x, REST + 6, (x % 4 === 0) ? "·" : " ", "7");
    [...TEXT].forEach((c, k) => {
      if (c === " ") return;
      const co = "012345"[k % 6];
      const tau = lt - 0.3 - k * GAP;
      let hh = height(tau);
      const exit = lt - 7.2 - k * 0.08;
      let squash = 0;
      if (exit > 0) hh = -(0.5 * 70 * exit * exit);           // floor opens, letters fall away
      else if (hh < 0.25 && tau > 0.2 && tau < 2.2) {
        // short squash on each landing
        const vNow = Math.abs(height(tau + 0.02) - hh) / 0.02;
        squash = vNow > 3 ? 1 : 0;
      }
      if (hh > 30) return;
      const top2 = Math.round((REST - hh) * 2);
      const gl = glyph(c), x = X0 + k * 6;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") {
        for (let s = 0; s < 2; s++) {
          let yy = top2 + j * 2 + s;
          if (squash) yy = top2 + 1 + Math.floor((j * 2 + s) * 0.9);
          if (yy >= 0 && yy < H2) buf[x + i + yy * cols] = co;
        }
      }
      // shadow on the floor
      if (exit <= 0) {
        const w = Math.max(1, Math.round(5 - hh / 3.5));
        const sx = x + Math.floor((5 - w) / 2);
        for (let i = 0; i < w; i++) g.set(sx + i, REST + 5, "█", "6");
      }
    });
    for (let y = 0; y < REST + 5; y++) for (let x = 0; x < cols; x++) {
      const a = buf[x + 2 * y * cols], b = buf[x + (2 * y + 1) * cols];
      if (a && b) g.set(x, y, "█", a);
      else if (a) g.set(x, y, "▀", a);
      else if (b) g.set(x, y, "▄", b);
    }
    // letters falling through the floor show below it
    for (let y = REST + 6; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = buf[x + 2 * y * cols], b = buf[x + (2 * y + 1) * cols];
      if (a || b) g.set(x, y, a && b ? "█" : a ? "▀" : "▄", a || b);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"breaking-news-ticker":()=>{
/* breaking-news-ticker: a live news graphic with a sliding breaking banner, typed headlines and a crawling ticker. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const BG = gradient(["#06122a", "#0d2350", "#173a78"], 5);
const meta = {
  slug: "breaking-news-ticker",
  name: "Breaking News Ticker",
  category: "lettering",
  note: "A live news graphic where a red breaking banner slides in, each headline types itself into the lower third and a ticker crawls underneath.",
  tags: ["news", "ticker", "headline", "broadcast", "banner", "text"],
  cols: 96, rows: 26, fps: 30,
  // 0-4 backdrop, 5 skyline, 6 window, 7 red, 8 white, 9 panel dark text, a ticker bg text, b yellow, c muted, d panel, e live white
  palette: palette([...BG, "#040a18", "#d9b45a", "#e0282e", "#ffffff", "#0b1530", "#dce3ee", "#ffd23f", "#8ea0bf", "#f2f4f8", "#ffffff"]),
};

const STORIES = [
  ["RIVER BRIDGE REOPENS AFTER 14 MONTHS OF REPAIRS", "First buses cross at dawn, cycle lane opens next week"],
  ["COUNCIL APPROVES LATE NIGHT BUS ROUTES", "Six new routes to run until 3 am from next month"],
  ["HEAT WAVE EXPECTED TO BREAK BY THURSDAY", "Storms likely along the coast, cooler air to follow"],
  ["LIBRARY BOOK RETURNED 61 YEARS LATE", "Borrower pays the fine in coins and a thank you note"],
];
const TICKER = "MARKETS CLOSE HIGHER FOR THIRD DAY  ◆  HARBOR GULLS 3, NORTH RIDGE 1  ◆  TOMORROW: SUNNY, HIGH 24°  ◆  FERRY TIMETABLE CHANGES FROM MONDAY  ◆  CITY MARATHON ROADS CLOSE SUNDAY 6 AM  ◆  ZOO WELCOMES TWIN RED PANDAS  ◆  ";
const PER = 8;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(9);
  // a wide skyline the camera pans across
  const SW = 260, sky = new Array(SW);
  for (let x = 0; x < SW;) {
    const w = 3 + Math.floor(r() * 7), h = 3 + Math.floor(r() * 10) + (r() < 0.12 ? 4 : 0);
    for (let i = 0; i < w && x + i < SW; i++) sky[x + i] = h;
    x += w;
  }
  const win = new Uint8Array(SW * 20);
  for (let i = 0; i < win.length; i++) win[i] = r() < 0.22 ? 1 : 0;
  return (t) => {
    g.clear();
    // backdrop
    const pan = t * 2.2;
    for (let y = 0; y < 17; y++) {
      const k = Math.min(4, Math.floor(y / 3.4));
      for (let x = 0; x < cols; x++) g.set(x, y, y < 6 ? "█" : y < 11 ? "▓" : "▒", KEYS[k]);
    }
    for (let x = 0; x < cols; x++) {
      const sx = Math.floor(x + pan) % SW, h = sky[sx];
      for (let j = 0; j < h; j++) {
        const y = 16 - j;
        const lit = win[sx + j * SW] && j > 0 && j < h - 1;
        g.set(x, y, lit ? "▪" : "█", lit ? "6" : "5");
      }
    }
    // live badge + channel + clock
    g.text(2, 1, "▐", "7"); g.text(3, 1, "● LIVE", "8"); g.text(9, 1, "▌", "7");
    for (let i = 0; i < 6; i++) if (g.ch[3 + i + cols] === " ") g.set(3 + i, 1, "█", "7");
    g.text(11, 1, "ASCII NEWS 24", "8");
    const lt = ((t % (PER * STORIES.length)) + PER * STORIES.length) % (PER * STORIES.length);
    const si = Math.floor(lt / PER), st = lt - si * PER;
    const mins = 21 * 60 + 40 + Math.floor((t / 60) % 60);
    const clock = `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
    g.text(cols - 2 - clock.length, 1, clock, "8");
    g.text(cols - 2 - clock.length - 9, 1, "HARBOR", "c");
    // lower third
    const [head, sub] = STORIES[si];
    const slide = Math.min(1, st / 0.45);
    const out = st > PER - 0.5 ? (st - (PER - 0.5)) / 0.5 : 0;
    const LY = 18;
    const lab = " BREAKING NEWS ";
    const lx = Math.round(-lab.length + (lab.length + 2) * slide - out * 30);
    // panel: light rules above and below a dark strip, headline in white
    const pr = 2 + Math.round((cols - 4) * Math.min(1, Math.max(0, (st - 0.3) / 0.4)) * (1 - out));
    for (let x = 2; x < pr; x++) { g.set(x, LY, "▄", "d"); g.set(x, LY + 2, "▀", "d"); g.set(x, LY + 1, " "); }
    // red label block with white letters cut into it
    for (let y = LY; y < LY + 3; y++) for (let i = 0; i < lab.length + 2; i++) g.set(lx + i, y, "█", "7");
    for (let i = 0; i < lab.length; i++) if (lab[i] !== " ") g.set(lx + 1 + i, LY + 1, lab[i], "8");
    // headline typed in
    const hx = lab.length + 6;
    const n = Math.max(0, Math.min(head.length, Math.floor((st - 0.8) * 30)));
    if (!out) {
      for (let i = 0; i < n; i++) g.set(hx + i, LY + 1, head[i], "8");
      if (n < head.length && st > 0.8) g.set(hx + n, LY + 1, "▌", "7");
      if (st > 2.4) g.text(hx, LY + 3, sub.slice(0, Math.floor((st - 2.4) * 40)), "a");
    }
    // ticker
    const TY = rows - 2;
    for (let x = 0; x < cols; x++) { g.set(x, TY - 1, "▄", "4"); g.set(x, TY + 1, "▀", "4"); }
    const off = Math.floor(t * 12);
    for (let x = 14; x < cols; x++) g.set(x, TY, TICKER[(x + off) % TICKER.length], "a");
    for (let x = 14; x < cols; x++) if (TICKER[(x + off) % TICKER.length] === "◆") g.set(x, TY, "◆", "7");
    g.text(1, TY, " LATEST ►  ", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"burning-title":()=>{
/* burning-title: big ember letters with real flames licking up from every edge. */
const { Grid, palette, gradient, fbm, noise2 }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const FIRE = gradient(["#2a0a06", "#6b1408", "#b8300c", "#ee6a12", "#ffb03a", "#ffe7a0", "#fffbe8"], 16);

const meta = {
  slug: "burning-title",
  name: "Burning Title",
  category: "lettering",
  note: "The word IGNITE glows like hot coals while turbulent flames curl up from every letter into the dark.",
  tags: ["fire", "flames", "title", "hero", "intro", "letters"],
  cols: 112, rows: 32, fps: 24,
  palette: palette([...FIRE, "#1a0d0a", "#3a1a10", "#ff8c3a", "#ffcf6a"]),
};

const CH = " .:-=+*%#▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const M = textMask("IGNITE", 3, 2, 3);
  const X0 = Math.floor((cols - M.w) / 2), Y0 = rows - M.h - 2;
  // distance (in rows) from each cell down to the nearest letter cell beneath it
  const dist = new Float32Array(cols * rows).fill(99);
  const inL = new Uint8Array(cols * rows);
  for (let x = 0; x < cols; x++) {
    let d = 99;
    for (let y = rows - 1; y >= 0; y--) {
      const on = M.at(x - X0, y - Y0);
      if (on) { d = 0; inL[x + y * cols] = 1; } else d += 1;
      dist[x + y * cols] = d;
    }
  }
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      if (inL[i]) {
        const n = noise2(x * 0.35, y * 0.5 - t * 1.5, 7);
        const k = 9 + Math.floor(n * 7);
        g.set(x, y, n > 0.62 ? "▓" : "█", KEYS15(k));
        continue;
      }
      // flames: sway sideways with height, rise and break up with noise
      const sway = (noise2(y * 0.12 - t * 0.9, t * 0.3, 3) - 0.5) * 6;
      const sx = Math.round(x + sway * Math.min(1, dist[i] / 8));
      const d = sx >= 0 && sx < cols ? dist[sx + y * cols] : 99;
      if (d > 22) { const s = fbm(x * 0.05, y * 0.1 + t * 0.4, 2, 9); if (s > 0.58) g.set(x, y, "·", "g"); continue; }
      const turb = fbm(x * 0.16, y * 0.22 + t * 3.2, 3, 1);
      const reach = 7 + 13 * fbm(x * 0.07, t * 0.8, 2, 4);
      const v = (1 - d / reach) * 1.0 + (turb - 0.5) * 0.8;
      if (v <= 0.05) { if (turb > 0.72 && d < 18) g.set(x, y, "'", "h"); continue; }
      const k = Math.min(15, Math.floor(v * 15));
      g.set(x, y, CH[Math.min(CH.length - 1, 1 + Math.floor(v * (CH.length - 1)))], KEYS15(k));
    }
    // a rising ember now and then
    for (let e = 0; e < 14; e++) {
      const life = ((t * 0.6 + e * 0.37) % 1.6) / 1.6;
      const ex = X0 + ((e * 37) % M.w) + Math.sin(life * 9 + e) * 3;
      const ey = Y0 - life * (Y0 + 2);
      g.set(ex, ey, life < 0.5 ? "•" : "·", life < 0.5 ? "i" : "h");
    }
    return g.frame();
  };
}
function KEYS15(i) { return "0123456789abcdef"[Math.max(0, Math.min(15, i))]; }

return {meta,create:makeArtwork};
},
"chalkboard-lettering":()=>{
/* chalkboard-lettering: chalk writes a big word on a green board, underlines it, then the eraser wipes it off. */
const { Grid, palette, noise2 }=lib_kit;

/* Single stroke font on a 4 by 6 box (y grows down), drawn fresh for this piece. */
function arc(cx, cy, rx, ry, a0, a1, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return out;
}
const STROKES = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.9, 3.6], [3.1, 3.6]]],
  B: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.5, 1.4, 1.5, -90, 90), [0, 3]], [[0, 3], [2.6, 3], ...arc(2.6, 4.5, 1.4, 1.5, -90, 90), [0, 6]]],
  C: [arc(2.2, 3, 2.2, 3, -40, -320, 18)],
  D: [[[0, 6], [0, 0], [1.6, 0], ...arc(1.6, 3, 2.4, 3, -90, 90, 16), [0, 6]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[...arc(2.1, 3, 2.1, 3, -40, -360, 18), [2.3, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[0.8, 0], [3.2, 0]], [[0.8, 6], [3.2, 6]]],
  J: [[[4, 0], [4, 4], ...arc(2, 4, 2, 2, 0, 160)]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.8]], [[1.4, 2.6], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3.6], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [arc(2, 3, 2, 3, -90, 270, 22)],
  P: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.6, 1.6, 1.6, -90, 90), [0, 3.2]]],
  R: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.5, 1.6, 1.5, -90, 90), [0, 3]], [[1.8, 3], [4, 6]]],
  S: [[...arc(2, 1.5, 2, 1.5, -15, -270, 12), ...arc(2, 4.5, 2, 1.5, -90, 165, 12)]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 4], ...arc(2, 4, 2, 2, 180, 0), [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.4], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3]], [[4, 0], [2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
};
/* Lay a word out as a list of strokes in font units, letters `adv` units apart. */
function wordStrokes(word, adv = 5.6) {
  const out = [];
  [...word].forEach((c, k) => { for (const s of STROKES[c] || []) out.push(s.map(([x, y]) => [x + k * adv, y])); });
  return out;
}

const meta = {
  slug: "chalkboard-lettering",
  name: "Chalkboard Lettering",
  category: "lettering",
  note: "A stick of chalk writes a big word on a dusty green board, underlines it, and a felt eraser wipes it away for the next one.",
  tags: ["chalk", "school", "handwriting", "hero", "letters", "classroom"],
  cols: 96, rows: 28, fps: 30,
  palette: palette(["#f4f4ea", "#d6dccf", "#a8b5a6", "#2c4a3a", "#27412f", "#22392a", "#3d5a48", "#6b4a2b", "#8a6238", "#4a3220", "#e8e0c8", "#5a6a5f"]),
};

const WORDS = ["LEARN", "IDEAS", "DRAW"];
const SX = 3.3, SY = 2.1, SPEED = 12, HOLD = 1.6, WIPE = 1.3;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const plans = WORDS.map((w) => {
    const strokes = wordStrokes(w, 5.8);
    const span = (w.length - 1) * 5.8 + 4;
    const ox = (cols - span * SX) / 2, oy = 6;
    strokes.push([[-0.3, 7.3], [span + 0.3, 7.1]]); // underline
    const pts = [];
    let time = 0, last = null;
    for (const s of strokes) {
      if (last) time += Math.hypot(s[0][0] - last[0], s[0][1] - last[1]) / (SPEED * 3) + 0.1;
      for (let i = 0; i < s.length - 1; i++) {
        const [ax, ay] = s[i], [bx, by] = s[i + 1];
        const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L * 8));
        for (let k = 0; k < n; k++) { const f = k / n; pts.push([Math.round(ox + (ax + (bx - ax) * f) * SX), Math.round(oy + (ay + (by - ay) * f) * SY), time + (L * f) / SPEED]); }
        time += L / SPEED;
      }
      last = s[s.length - 1];
    }
    return { pts, dur: time };
  });
  const per = plans.map((p) => p.dur + HOLD + WIPE);
  const total = per.reduce((a, b) => a + b, 0);
  const board = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const n = noise2(x * 0.15, y * 0.3, 6);
    board.push(n > 0.62 ? "6" : n > 0.45 ? "3" : n > 0.3 ? "4" : "5");
  }
  const grit = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
  return (t) => {
    g.clear();
    let c = ((t % total) + total) % total, wi = 0;
    while (c >= per[wi]) { c -= per[wi]; wi++; }
    const P = plans[wi], prev = plans[(wi + WORDS.length - 1) % WORDS.length];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, "█", board[x + y * cols]);
    // smudges left by the last wipe
    for (const [x, y] of prev.pts) if (grit(x, y) % 3 === 0) g.set(x, y, "▓", "b");
    const wiping = c > P.dur + HOLD;
    const ex = wiping ? ((c - P.dur - HOLD) / WIPE) * (cols + 16) - 8 : -99;
    let tip = null;
    for (const [x, y, pt] of P.pts) {
      if (pt > c) break;
      tip = [x, y];
      if (wiping && x < ex) { if (grit(x, y) % 3 === 0) g.set(x, y, "▓", "b"); continue; }
      for (let d = 0; d < 2; d++) {
        const h = grit(x + d, y) % 10;
        g.set(x + d, y, h < 6 ? "█" : h < 9 ? "▓" : "▒", h < 4 ? "0" : h < 8 ? "1" : "2");
      }
    }
    if (!wiping && c < P.dur && tip) {
      const [x, y] = tip;
      g.text(x + 1, y - 1, "▄▀", "a");
      g.text(x + 2, y - 2, "▄▀", "a");
      g.set(x + 4, y - 3, "▀", "a");
    }
    if (wiping) {
      const x = Math.round(ex), y0 = 4 + Math.round(Math.sin(c * 9) * 3);
      for (let y = y0; y < y0 + 10; y++) { g.text(x - 3, y, "████", "b"); }
      for (let y = y0; y < y0 + 10; y++) g.text(x + 1, y, "▓▓", "7");
      g.text(x - 3, y0 - 1, "▄▄▄▄▄▄", "8");
    }
    // wooden frame and chalk tray
    for (let x = 0; x < cols; x++) { g.set(x, 0, "▀", "7"); g.set(x, rows - 2, "▄", "8"); g.set(x, rows - 1, "█", "9"); }
    for (let y = 0; y < rows - 1; y++) { g.set(0, y, "█", "7"); g.set(cols - 1, y, "█", "7"); }
    g.text(8, rows - 2, "▄▄▄", "a"); g.text(14, rows - 2, "▄▄", "0"); g.text(cols - 20, rows - 2, "▄▄▄▄▄▄", "8");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cinema-title-card":()=>{
/* cinema-title-card: an old film reel counting down 3 2 1 into a THE END title card, with grain, scratches and gate weave. */
const { Grid, palette, gradient }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const SEPIA = gradient(["#120c07", "#2e2014", "#4e3a24", "#6e5638", "#8f7650"], 8);

const meta = {
  slug: "cinema-title-card",
  name: "Silent Film Title Card",
  category: "lettering",
  note: "An old projector reel counts down 3 2 1 with a sweeping leader, then lands on a framed THE END card full of grain, scratches and gate weave.",
  tags: ["film", "cinema", "vintage", "intro", "outro", "letters"],
  cols: 96, rows: 30, fps: 24,
  palette: palette([...SEPIA, "#f4e6c4", "#d9c49a", "#b39a6c", "#fff6e0", "#0a0705", "#c8b080", "#1a120a", "#efe0bc"]),
};

const COUNT = 3, CARD = 5.5, PER = COUNT + CARD;
const h3 = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const digits = ["3", "2", "1"].map((d) => textMask(d, 3, 2, 0));
  const TITLE = textMask("THE END", 2, 2, 1);
  // vignette: brighter centre, dark corners
  const vig = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const dx = (x - cols / 2) / (cols / 2), dy = (y - rows / 2) / (rows / 2);
    vig.push(Math.max(0, 1 - (dx * dx * 0.7 + dy * dy * 0.9)));
  }
  return (t) => {
    g.clear();
    const c = ((t % PER) + PER) % PER;
    const frame = Math.floor(t * 24);
    const oy = h3(frame, 1, 2) < 0.12 ? 1 : 0, ox = h3(frame, 3, 4) < 0.06 ? 1 : 0;
    const counting = c < COUNT;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const v = vig[x + y * cols];
      const k = Math.min(7, Math.floor(v * (counting ? 6 : 7.5)));
      g.set(x, y, v > 0.55 ? "█" : v > 0.3 ? "▓" : v > 0.12 ? "▒" : "░", String(k));
    }
    const put = (x, y, ch, co) => g.set(x + ox, y + oy, ch, co);
    if (counting) {
      const i = Math.floor(c), f = c - i;
      const cx = cols / 2, cy = rows / 2;
      // leader: sweeping wedge, rings and crosshair
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const dx = (x - cx) / 2, dy = y - cy;
        const r = Math.hypot(dx, dy);
        let a = Math.atan2(dx, -dy) / (Math.PI * 2); if (a < 0) a += 1;
        if (r < 13 && a < f) put(x, y, "▓", "a");
        if (Math.abs(r - 13) < 0.5 || Math.abs(r - 10.5) < 0.45) put(x, y, "█", "9");
      }
      g.hline(0, cols - 1, cy + oy, "─", "a"); g.vline(cx + ox, 0, rows - 1, "│", "a");
      const D = digits[i];
      for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) if (D.at(x, y)) put(cx - D.w / 2 + x, cy - D.h / 2 + y, "█", "b");
    } else {
      const lt = c - COUNT;
      // ornamental frame
      const bx = 4, by = 2, bw = cols - 8, bh = rows - 4;
      g.box(bx + ox, by + oy, bw, bh, "double", "9");
      g.box(bx + 2 + ox, by + 1 + oy, bw - 4, bh - 2, "light", "a");
      for (const [x, y] of [[bx, by], [bx + bw - 1, by], [bx, by + bh - 1], [bx + bw - 1, by + bh - 1]]) put(x, y, "◆", "b");
      const tx = Math.floor((cols - TITLE.w) / 2), ty = 6;
      const reveal = Math.min(1, lt / 0.8);
      for (let y = 0; y < TITLE.h; y++) for (let x = 0; x < TITLE.w; x++) if (TITLE.at(x, y) && (x / TITLE.w) < reveal * 1.05) {
        put(tx + x + 1, ty + y + 1, "█", "c");
        put(tx + x, ty + y, "█", "b");
      }
      const sub = "A PICTURE IN TWO REELS";
      if (lt > 1) g.text(Math.floor((cols - sub.length) / 2) + ox, ty + TITLE.h + 2 + oy, sub, "9");
      g.text(Math.floor(cols / 2) - 4 + ox, ty + TITLE.h + 4 + oy, "-  ◆  -", "a");
    }
    // grain, hairs and scratches never print over the card frame
    const FR = "═║╔╗╚╝─│┌┐└┘◆";
    const film = (x, y, ch, co) => { if (!FR.includes(g.get(x, y))) g.set(x, y, ch, co); };
    // grain specks, hairs and running scratches
    for (let s = 0; s < 46; s++) {
      const x = Math.floor(h3(frame, s, 7) * cols), y = Math.floor(h3(frame, s, 9) * rows);
      const dark = h3(frame, s, 11) < 0.5;
      film(x, y, h3(frame, s, 13) < 0.7 ? "·" : "•", dark ? "e" : "b");
    }
    if (h3(Math.floor(t * 3), 5, 5) < 0.6) {
      const hx = Math.floor(h3(Math.floor(t * 3), 6, 6) * cols), hy = Math.floor(h3(Math.floor(t * 3), 7, 7) * (rows - 4));
      for (const [dx, dy, ch] of [[0, 0, "╭"], [1, 0, "╯"], [1, 1, "│"], [1, 2, "╰"], [2, 2, "╮"]]) film(hx + dx, hy + dy, ch, "e");
    }
    for (let k = 0; k < 2; k++) {
      const sx = Math.floor(((k * 0.37 + t * 0.05) % 1) * cols + Math.sin(t * 2 + k) * 2);
      if (h3(Math.floor(t * 8), k, 3) < 0.75) for (let y = 0; y < rows; y++) if (h3(frame, y, k) < 0.8) film(sx, y, "│", k ? "e" : "f");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"constellation-word":()=>{
/* constellation-word: stars on a sky chart light up and get joined, line by line, until they spell a word. */
const { Grid, palette, rng }=lib_kit;

/* Single stroke font on a 4 by 6 box (y grows down), drawn fresh for this piece. */
function arc(cx, cy, rx, ry, a0, a1, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return out;
}
const STROKES = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.9, 3.6], [3.1, 3.6]]],
  B: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.5, 1.4, 1.5, -90, 90), [0, 3]], [[0, 3], [2.6, 3], ...arc(2.6, 4.5, 1.4, 1.5, -90, 90), [0, 6]]],
  C: [arc(2.2, 3, 2.2, 3, -40, -320, 18)],
  D: [[[0, 6], [0, 0], [1.6, 0], ...arc(1.6, 3, 2.4, 3, -90, 90, 16), [0, 6]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[...arc(2.1, 3, 2.1, 3, -40, -360, 18), [2.3, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[0.8, 0], [3.2, 0]], [[0.8, 6], [3.2, 6]]],
  J: [[[4, 0], [4, 4], ...arc(2, 4, 2, 2, 0, 160)]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.8]], [[1.4, 2.6], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3.6], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [arc(2, 3, 2, 3, -90, 270, 22)],
  P: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.6, 1.6, 1.6, -90, 90), [0, 3.2]]],
  R: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.5, 1.6, 1.5, -90, 90), [0, 3]], [[1.8, 3], [4, 6]]],
  S: [[...arc(2, 1.5, 2, 1.5, -15, -270, 12), ...arc(2, 4.5, 2, 1.5, -90, 165, 12)]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 4], ...arc(2, 4, 2, 2, 180, 0), [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.4], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3]], [[4, 0], [2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
};
/* Lay a word out as a list of strokes in font units, letters `adv` units apart. */
function wordStrokes(word, adv = 5.6) {
  const out = [];
  [...word].forEach((c, k) => { for (const s of STROKES[c] || []) out.push(s.map(([x, y]) => [x + k * adv, y])); });
  return out;
}

const meta = {
  slug: "constellation-word",
  name: "Constellation Lettering",
  category: "lettering",
  note: "On a drifting star chart, bright stars light up and are joined line by line until the constellation spells a word, then it fades into the next.",
  tags: ["stars", "night", "space", "hero", "letters", "wallpaper"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(["#ffffff", "#fff2c4", "#9fc3ff", "#5a7fc0", "#2a3d66", "#1a2440", "#ffd166", "#26304a", "#12182a"]),
};

const WORDS = ["DREAM", "LIGHT", "HELLO"], PER = 8.5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SX = 3.4, SY = 2.3;
  const R = rng(17);
  const plans = WORDS.map((w) => {
    const span = (w.length - 1) * 6 + 4;
    const ox = (cols - span * SX) / 2, oy = 7;
    const segs = [], stars = new Map();
    for (const s of wordStrokes(w, 6)) {
      // keep corners and a few points along curves as the stars
      const keep = s.filter((_, i) => i === 0 || i === s.length - 1 || s.length < 6 || i % 4 === 0);
      for (let i = 0; i < keep.length; i++) {
        const p = [Math.round(ox + keep[i][0] * SX), Math.round(oy + keep[i][1] * SY)];
        stars.set(p.join(","), p);
        if (i) segs.push([[Math.round(ox + keep[i - 1][0] * SX), Math.round(oy + keep[i - 1][1] * SY)], p]);
      }
    }
    return { segs, stars: [...stars.values()].sort((a, b) => a[0] - b[0]) };
  });
  const sky = [];
  for (let i = 0; i < 260; i++) sky.push([R() * cols * 2, R() * rows, R()]);
  return (t) => {
    g.clear();
    const n = WORDS.length, cyc = ((t % (PER * n)) + PER * n) % (PER * n);
    const wi = Math.floor(cyc / PER), lt = cyc - wi * PER;
    // chart grid: drifting meridians and parallels
    const drift = t * 0.8;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const mx = (x + drift) % 20, py = (y + 2) % 8;
      if (mx < 1 && y % 3 === 0) g.set(x, y, "·", "7");
      else if (py === 0 && (x + Math.floor(drift)) % 5 === 0) g.set(x, y, "·", "7");
      else g.set(x, y, " ", " ");
    }
    for (const [sx, sy, b] of sky) {
      const x = (((sx - drift * (0.6 + b * 0.4)) % (cols * 2)) + cols * 2) % (cols * 2);
      if (x < cols) g.set(x, sy, b > 0.92 ? "+" : b > 0.6 ? "·" : ".", b > 0.92 ? "2" : b > 0.6 ? "3" : "4");
    }
    const P = plans[wi];
    const fade = lt > PER - 1.2 ? (PER - lt) / 1.2 : 1;
    // joining lines, drawn in order
    const nl = P.segs.length, shown = Math.min(nl, Math.max(0, ((lt - 1.2) / 3.6) * nl));
    for (let k = 0; k < Math.ceil(shown); k++) {
      const [[ax, ay], [bx, by]] = P.segs[k];
      const part = Math.min(1, shown - k);
      if ((k * 37) % 100 / 100 > fade) continue;
      const ex = ax + (bx - ax) * part, ey = ay + (by - ay) * part;
      const L = Math.max(Math.abs(ex - ax) / 1, Math.abs(ey - ay) * 2);
      const sl = (by - ay) * 2 / ((bx - ax) || 0.001);
      const lc = Math.abs(sl) < 0.5 ? "─" : Math.abs(sl) > 3 ? "│" : sl > 0 ? "╲" : "╱";
      for (let s = 1; s < L; s += 1) { const f = s / L; g.set(ax + (ex - ax) * f, ay + (ey - ay) * f, lc, "2"); }
    }
    // the stars, appearing left to right
    P.stars.forEach(([x, y], k) => {
      const on = lt > (k / P.stars.length) * 1.2;
      if (!on || (k * 53) % 100 / 100 > fade) return;
      const big = (x * 7 + y * 3) % 5 === 0;
      g.set(x, y, big ? "●" : "•", big ? "0" : "1");
    });
    // a shooting star crossing now and then
    const sp = (t % 6) / 0.9;
    if (sp < 1) {
      const x0 = 10 + ((Math.floor(t / 6) * 37) % 60), y0 = 2;
      for (let k = 0; k < 6; k++) g.set(x0 + (sp * 30) - k * 2, y0 + (sp * 8) - k * 0.5, k ? "·" : "•", k ? "3" : "0");
    }
    g.text(2, rows - 1, "CHART " + (wi + 1) + " · " + WORDS[wi].split("").join(" "), "3");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"countdown-timer":()=>{
/* countdown-timer: big digits counting from 10 to 0 inside a sweeping ring, then GO. */
const { Grid, palette, TAU }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "countdown-timer",
  name: "Countdown Timer",
  category: "lettering",
  note: "Big digits count down from ten inside a ring that drains every second, then GO bursts out in green.",
  tags: ["countdown", "timer", "launch", "hero", "loader"],
  cols: 56, rows: 26, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#ffa657", "#ff7b72", "#7ee787", "#1d3b2a", "#1c2a3f"]),
};

const CYC = 13.5;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 27.5, cy = 12.5, RX = 25, RY = 12;
  // ring cells, precomputed with their angle (0 at top, clockwise)
  const ring = [], ticks = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const d = Math.hypot(dx / RX, dy / RY);
    let a = Math.atan2(dx, -dy * 2) / TAU; if (a < 0) a += 1;
    if (d > 0.86 && d <= 1.0) ring.push([x, y, a]);
    else if (d > 0.76 && d <= 0.81) ticks.push([x, y, a]);
  }
  const big = (s, co, sx, sy, yy) => {
    const w = s.length * 6 * sx - sx;
    const x0 = Math.round(cx - w / 2);
    [...s].forEach((c, k) => {
      const gl = glyph(c);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
        for (let u = 0; u < sx; u++) for (let v = 0; v < sy; v++) g.set(x0 + (k * 6 + i) * sx + u, yy + j * sy + v, "█", co);
    });
  };
  return (t) => {
    g.clear();
    const tt = ((t % CYC) + CYC) % CYC;
    if (tt < 11) {
      const n = 10 - Math.floor(tt), f = 1 - (tt % 1);
      const hot = n <= 3 ? (n === 0 ? "5" : "4") : "3";
      for (const [x, y, a] of ring) g.set(x, y, a < f ? "█" : "░", a < f ? hot : "2");
      for (const [x, y, a] of ticks) if (Math.round(a * 60) % 5 === 0) g.set(x, y, "·", "1");
      big(String(n), n <= 3 ? hot : "0", 2, 2, 6);
      g.text(Math.round(cx - 3.5), 18, "SECONDS", "1");
    } else {
      const k = tt - 11;
      const pulse = Math.floor(k * 6) % 2;
      for (const [x, y, a] of ring) g.set(x, y, "█", pulse ? "6" : "7");
      // burst rays
      for (let r = 0; r < 3; r++) {
        const rad = ((k * 0.9 + r * 0.33) % 1);
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * TAU;
          const rr = 0.25 + rad * 0.55;
          g.set(cx + Math.cos(a) * RX * rr, cy + Math.sin(a) * RY * rr, rad > 0.6 ? "·" : "•", rad > 0.6 ? "7" : "6");
        }
      }
      big("GO", "6", 2, 2, 8);
      g.text(Math.round(cx - 3), 20, "LIFTOFF", "6");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"decode-reveal":()=>{
/* decode-reveal: a phrase decrypting column by column out of a field of cipher noise. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "decode-reveal",
  name: "Decode Reveal",
  category: "lettering",
  note: "A field of cipher noise gives way column by column as a block letter phrase decrypts out of it.",
  tags: ["decrypt", "hacker", "text", "hero", "terminal"],
  cols: 90, rows: 22, fps: 24,
  palette: palette(["#0f2e1c", "#1a4a2c", "#2c7a46", "#7ee787", "#e9ffe9", "#8b949e", "#30363d", "#ffa657"]),
};

const PHRASES = ["ACCESS GRANTED", "HELLO WORLD", "KEY ACCEPTED"];
const NOISE = "01#%&*+=<>/\\[]{}$?!:;ABCDEFXYZ";
const PER = 7.5;
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const BY0 = 7, BY1 = 13;            // band rows that hold the phrase (glyph rows 8..12)
  const masks = PHRASES.map((p) => {
    const m = new Uint8Array(cols * rows);
    const x0 = Math.floor((cols - (p.length * 6 - 1)) / 2);
    [...p].forEach((c, k) => {
      const gl = glyph(c);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") m[x0 + k * 6 + i + (BY0 + 1 + j) * cols] = 1;
    });
    return { m, x0, x1: x0 + p.length * 6 - 1 };
  });
  return (t) => {
    g.clear();
    const cyc = PHRASES.length * PER, tt = ((t % cyc) + cyc) % cyc;
    const pi = Math.floor(tt / PER), lt = tt - pi * PER;
    const { m, x0, x1 } = masks[pi];
    const span = x1 - x0 + 1;
    const front = x0 - 2 + ((lt - 0.4) / 3.2) * (span + 4);          // reveal front, left to right
    const back = lt > 6.2 ? x1 + 2 - ((lt - 6.2) / 1.0) * (span + 4) : Infinity; // re-encrypt, right to left
    const step = Math.floor(t * 14);
    for (let y = 1; y < rows - 2; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      const inBand = y >= BY0 && y <= BY1 && x >= x0 - 2 && x <= x1 + 2;
      const open = inBand && x < front && x < back;
      if (open) {
        if (m[i]) g.set(x, y, "█", Math.abs(x - front) < 1.5 ? "4" : "3");
        else if (y === BY0 || y === BY1) g.set(x, y, "─", "6");
        continue;
      }
      const h = hash(i, Math.floor(step * (0.3 + hash(i, 1) * 0.7)));
      if (h < 0.28) continue;
      const near = inBand ? 1 : 0;
      const col = Math.abs(x - front) < 1.5 && inBand ? "4" : h > 0.93 ? "3" : h > 0.7 || near ? "2" : h > 0.45 ? "1" : "0";
      g.set(x, y, NOISE[Math.floor(hash(i * 7, step) * NOISE.length)], col);
    }
    // the bright scan column
    if (front > x0 - 2 && front < x1 + 2) for (let y = BY0; y <= BY1; y++) g.set(Math.floor(front), y, "▓", "4");
    // status line
    const p = Math.max(0, Math.min(1, (front - x0) / span));
    const k = Math.round(p * 20);
    g.text(2, 0, `> session 0x${(0x7f3a + pi * 4111).toString(16)}  cipher aes-256  block ${pi + 1}/${PHRASES.length}`, "5");
    g.text(2, rows - 1, "decrypting [", "5");
    g.text(14, rows - 1, "█".repeat(k), "3");
    g.text(14 + k, rows - 1, "░".repeat(20 - k), "6");
    g.text(34, rows - 1, "] " + String(Math.round(p * 100)).padStart(3) + "%", "5");
    if (p >= 1 && back === Infinity) g.text(42, rows - 1, "  OK  " + PHRASES[pi].toLowerCase(), "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"departures-hall-board":()=>{
/* departures-hall-board: a full airport departures board whose gates, statuses and rows update as the clock runs. */
const { Grid, palette, bigText }=lib_kit;

const meta = {
  slug: "departures-hall-board",
  name: "Departures Hall Board",
  category: "lettering",
  note: "A full airport departures board with times, flights, destinations, gates and statuses that flip as boarding opens, gates close and flights leave the list.",
  tags: ["airport", "departures", "board", "travel", "dashboard", "text"],
  cols: 100, rows: 28, fps: 20,
  // 0 amber text, 1 muted, 2 frame, 3 green, 4 blue, 5 orange, 6 red, 7 dim, 8 white, 9 churn
  palette: palette(["#ffc145", "#8b8577", "#3a3528", "#7ee787", "#79c0ff", "#ffa657", "#ff6b5e", "#5a5446", "#f4ecd8", "#b88a2c"]),
};

const DEST = ["LISBON", "OSLO", "REYKJAVIK", "NAIROBI", "SINGAPORE", "MONTREAL", "ATHENS", "KRAKOW", "BOGOTA", "SEOUL",
  "MARRAKESH", "AUCKLAND", "DUBLIN", "VALENCIA", "HELSINKI", "CAPE TOWN", "TALLINN", "SANTIAGO", "HANOI", "BERGEN", "PORTO", "QUITO"];
const AIR = ["QX", "NL", "VR", "TA", "MH", "SK", "OB", "PZ"];
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function flight(i) {
  const sched = 14 * 60 + i * 4 + Math.floor(hash(i, 1) * 3);
  const delay = hash(i, 2) < 0.16 ? 15 + Math.floor(hash(i, 3) * 6) * 5 : 0;
  return {
    sched, act: sched + delay, delay,
    code: AIR[Math.floor(hash(i, 4) * AIR.length)] + " " + String(100 + Math.floor(hash(i, 5) * 899)),
    dest: DEST[Math.floor(hash(i, 6) * DEST.length)],
    gate: "ABCD"[Math.floor(hash(i, 7) * 4)] + String(1 + Math.floor(hash(i, 8) * 38)),
    desk: String(10 + Math.floor(hash(i, 9) * 60)).padStart(2, "0") + "-" + String(12 + Math.floor(hash(i, 9) * 60)).padStart(2, "0"),
  };
}

// status at board minute `now`, plus when it began
function status(f, now) {
  const d = f.act - now;
  if (d <= 0) return ["DEPARTED", "1", f.act];
  if (d <= 2) return ["GATE CLOSED", "6", f.act - 2];
  if (d <= 8) return ["FINAL CALL", "5", f.act - 8];
  if (d <= 20) return ["BOARDING", "4", f.act - 20];
  if (d <= 34) return ["GO TO GATE", "3", f.act - 34];
  if (f.delay) return ["DELAYED", "6", -1e9];
  return ["ON TIME", "3", -1e9];
}
const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m) % 60).padStart(2, "0")}`;
const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const RATE = 0.9;          // board minutes per second
  const N = 16;              // rows of flights
  const C = { time: 3, flight: 10, dest: 20, gate: 40, desk: 48, status: 58, rem: 74 };
  const field = (x, y, s, w, co, age, seed) => {
    // a cell that recently changed churns before settling, left to right
    for (let i = 0; i < w; i++) {
      const c = s[i] || " ";
      if (age < 0.6 && age * 1.6 * w < i + 1 + w * 0.2) {
        g.set(x + i, y, c === " " ? " " : POOL[Math.floor(hash(seed * 31 + i, Math.floor(age * 30)) * POOL.length)], "9");
      } else g.set(x + i, y, c, co);
    }
  };
  return (t) => {
    g.clear();
    const now = 14 * 60 + 2 + t * RATE;
    // header
    g.box(0, 0, cols, rows, "double", "2");
    g.text(3, 2, "D E P A R T U R E S", "0");
    g.text(3, 3, "↗  terminal 2  ·  all gates", "1");
    bigText(g, cols - 23, 1, hhmm(now), "8");
    g.text(cols - 34, 3, "LOCAL TIME", "1");
    g.hline(1, cols - 2, 6, "═", "2");
    g.set(0, 6, "╠", "2"); g.set(cols - 1, 6, "╣", "2");
    const hy = 7;
    [["TIME", C.time], ["FLIGHT", C.flight], ["DESTINATION", C.dest], ["GATE", C.gate], ["CHECK-IN", C.desk], ["STATUS", C.status], ["REMARKS", C.rem]].forEach(([s, x]) => g.text(x, hy, s, "1"));
    g.hline(1, cols - 2, hy + 1, "─", "2");
    // first flight still on the board: departed less than 4 minutes ago
    let i0 = 0;
    while (flight(i0).act < now - 4 && i0 < 100000) i0++;
    // delayed flights may linger; collect the next N that are still listed
    const list = [];
    for (let i = Math.max(0, i0 - 12); list.length < N; i++) { const f = flight(i); if (f.act >= now - 4) list.push([i, f]); }
    list.forEach(([id, f], k) => {
      const y = hy + 2 + k;
      const [st, co, since] = status(f, now);
      const age = (now - since) / RATE;      // seconds since the status changed
      const dim = st === "DEPARTED";
      g.text(C.time, y, hhmm(f.sched), dim ? "7" : "0");
      g.text(C.flight, y, f.code, dim ? "7" : "8");
      g.text(C.dest, y, f.dest, dim ? "7" : "0");
      const gateOpen = f.act - now <= 55;
      field(C.gate, y, gateOpen ? f.gate : "--", 4, dim ? "7" : "8", (now - (f.act - 55)) / RATE, id * 7 + 1);
      g.text(C.desk, y, f.act - now > 45 ? f.desk : "closed", dim || f.act - now <= 45 ? "7" : "1");
      field(C.status, y, st, 12, co, age, id * 7 + 2);
      if (st === "FINAL CALL" || st === "BOARDING") g.set(C.status - 2, y, "►", co);
      const rem = f.delay && st !== "DEPARTED" ? "EXP " + hhmm(f.act) : st === "DEPARTED" ? "AT " + hhmm(f.act) : st === "FINAL CALL" ? "GATE " + f.gate : "";
      g.text(C.rem, y, rem, f.delay && st !== "DEPARTED" ? "6" : "1");
    });
    // footer
    const fy = rows - 2;
    g.hline(1, cols - 2, fy - 1, "─", "2");
    const msg = "PLEASE KEEP YOUR BELONGINGS WITH YOU AT ALL TIMES  ·  BOARDING CLOSES 10 MINUTES BEFORE DEPARTURE  ·  ";
    const off = Math.floor(t * 8);
    for (let x = 3; x < cols - 3; x++) g.set(x, fy, msg[(x + off) % msg.length], "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"digital-clock":()=>{
/* digital-clock: a big seven segment clock with ghosted unlit segments and a blinking colon. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "digital-clock",
  name: "Digital Clock",
  category: "lettering",
  note: "A big seven segment clock ticking through the seconds, with ghosted unlit segments and a blinking colon.",
  tags: ["clock", "time", "seven-segment", "dashboard", "hero"],
  cols: 72, rows: 16, fps: 12,
  palette: palette(["#ff6b5b", "#3a1f1f", "#8b949e", "#ffb3a8", "#30363d"]),
};

// segments a b c d e f g as bits
const DIG = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const Y0 = 2;
  const seg = (x, y, on, s) => {
    const co = on ? "0" : "1", ch = on ? "█" : "░";
    if (s === 0) g.hline(x + 2, x + 5, y, ch, co);
    if (s === 6) g.hline(x + 2, x + 5, y + 5, ch, co);
    if (s === 3) g.hline(x + 2, x + 5, y + 10, ch, co);
    const v = (cx, y0) => { for (let j = 0; j < 4; j++) { g.set(cx, y0 + j, ch, co); g.set(cx + 1, y0 + j, ch, co); } };
    if (s === 1) v(x + 6, y + 1);
    if (s === 2) v(x + 6, y + 6);
    if (s === 4) v(x, y + 6);
    if (s === 5) v(x, y + 1);
  };
  const digit = (x, d) => {
    for (let s = 0; s < 7; s++) if (!((DIG[d] >> s) & 1)) seg(x, Y0, false, s);
    for (let s = 0; s < 7; s++) if ((DIG[d] >> s) & 1) seg(x, Y0, true, s);
  };
  const colon = (x, on) => {
    for (const yy of [Y0 + 3, Y0 + 7]) { g.set(x, yy, on ? "█" : "░", on ? "0" : "1"); g.set(x + 1, yy, on ? "█" : "░", on ? "0" : "1"); }
  };
  return (t) => {
    g.clear();
    const total = 23 * 3600 + 59 * 60 + 48 + Math.floor(t);       // starts 12 s before midnight rolls over
    const s = total % 60, m = Math.floor(total / 60) % 60, h = Math.floor(total / 3600) % 24;
    const day = Math.floor(total / 86400);
    const blink = (t % 1) < 0.5;
    const xs = [3, 13, 27, 37, 51, 61];
    [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10, Math.floor(s / 10), s % 10].forEach((d, i) => digit(xs[i], d));
    colon(23, blink); colon(47, blink);
    g.hline(3, 68, 14, "─", "4");
    g.text(3, 15, `${DAYS[(1 + day) % 7]}  ${String(14 + day).padStart(2, "0")} OCT`, "2");
    g.text(30, 15, "24H", "3");
    const al = "ALARM 06:30  ·";
    g.text(68 - al.length - 1, 15, al, "2");
    g.set(68, 15, "●", blink ? "0" : "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"end-credits-roll":()=>{
/* end-credits-roll: film end credits rolling up a letterboxed screen, roles against a centre gutter, names beside them. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "end-credits-roll",
  name: "End Credits Roll",
  category: "lettering",
  note: "Film end credits roll up a letterboxed screen, roles right-aligned against a centre gutter, names beside them and section headings in between.",
  tags: ["credits", "film", "scroll", "outro", "hero", "text"],
  cols: 72, rows: 30, fps: 24,
  // 0 name, 1 role, 2 heading, 3 faded edge, 4 bar, 5 half faded, 6 title
  palette: palette(["#f2ead8", "#a39a86", "#e3b341", "#3d382f", "#17150f", "#6f675a", "#ffd56b"]),
};

const C = [
  ["t", "THE LONG WAY HOME"],
  ["g"], ["g"],
  ["h", "CAST"], ["g"],
  ["p", "Ines Marlowe", "Wren Adebayo"],
  ["p", "Captain Oduya", "Tomas Hale"],
  ["p", "The Lighthouse Keeper", "Priya Castell"],
  ["p", "Young Ines", "Mila Okonkwo"],
  ["p", "Ferry Pilot", "Arno Vestergaard"],
  ["p", "Woman With Umbrella", "Saoirse Lund"],
  ["p", "Night Clerk", "Dev Ramaswamy"],
  ["g"], ["g"],
  ["h", "CREW"], ["g"],
  ["p", "Directed by", "Hana Iversen"],
  ["p", "Written by", "Hana Iversen"],
  ["p", "", "Joel Brightwater"],
  ["p", "Produced by", "Lucia Ferrand"],
  ["p", "Director of Photography", "Kofi Mensah-Ward"],
  ["p", "Editor", "Ruth Calloway"],
  ["p", "Production Designer", "Emil Sandqvist"],
  ["p", "Original Music", "Noor Haddad"],
  ["p", "Sound Mixer", "Bram Okafor"],
  ["p", "Costume Designer", "Ada Penhaligon"],
  ["g"], ["g"],
  ["h", "SECOND UNIT"], ["g"],
  ["p", "Gaffer", "Luis Arroyo"],
  ["p", "Best Boy Electric", "Kit Tamura"],
  ["p", "Key Grip", "Olu Bankole"],
  ["p", "Boom Operator", "Fern Whitlock"],
  ["p", "Script Supervisor", "Mae Lindqvist"],
  ["p", "Catering", "The Harbour Kitchen"],
  ["p", "Ship's Cat", "Biscuit"],
  ["g"], ["g"],
  ["c", "Filmed on location along the north coast"],
  ["c", "No lighthouses were harmed in the making of this film"],
  ["g"], ["g"],
  ["t", "THANK YOU FOR WATCHING"],
  ["g"], ["g"], ["g"], ["g"], ["g"], ["g"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const MID = 36, TOP = 2, BOT = rows - 3; // visible text rows TOP..BOT
  const H = C.length;
  const view = BOT - TOP + 1;
  const SPEED = 2.4;
  // spaced capitals for titles
  const spaced = (s) => s.split("").join(" ");
  return (t) => {
    g.clear();
    // letterbox bars
    for (let x = 0; x < cols; x++) {
      g.set(x, 0, "█", "4"); g.set(x, 1, "▀", "4");
      g.set(x, rows - 1, "█", "4"); g.set(x, rows - 2, "▄", "4");
    }
    const total = H + view;
    const off = ((t * SPEED + view - 3) % total + total) % total; // rows scrolled
    const base = Math.floor(off);
    for (let y = TOP; y <= BOT; y++) {
      const i = y - BOT + base; // content index shown on this row
      if (i < 0 || i >= H) continue;
      const e = C[i];
      const dEdge = Math.min(y - TOP, BOT - y);
      const fade = dEdge === 0 ? "3" : dEdge === 1 ? "5" : null;
      if (e[0] === "t") {
        const s = spaced(e[1]);
        g.text(Math.floor((cols - s.length) / 2), y, s, fade || "6");
      } else if (e[0] === "h") {
        const s = spaced(e[1]);
        const x0 = Math.floor((cols - s.length) / 2);
        g.text(x0, y, s, fade || "2");
        g.hline(x0 - 8, x0 - 3, y, "─", fade || "3"); g.hline(x0 + s.length + 2, x0 + s.length + 7, y, "─", fade || "3");
      } else if (e[0] === "p") {
        g.text(MID - 2 - e[1].length, y, e[1], fade || "1");
        g.text(MID + 2, y, e[2], fade || "0");
      } else if (e[0] === "c") {
        g.text(Math.floor((cols - e[1].length) / 2), y, e[1], fade || "1");
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"extruded-word-spin":()=>{
/* extruded-word-spin: a chunky 3D extruded word swinging round in space, lit and depth sorted. */
const { Grid, palette, gradient, rotX, rotY }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const FACE = gradient(["#4a1d6b", "#a03ccf", "#ff6ad5", "#ffd1f0"], 8);
const SIDE = gradient(["#0f2a4a", "#2a5f9e", "#4fa8ff", "#c8e6ff"], 8);

const meta = {
  slug: "extruded-word-spin",
  name: "Extruded Word Spin",
  category: "lettering",
  note: "A chunky 3D extruded word swings back and forth in space with a lit pink face and deep blue sides.",
  tags: ["3d", "logo", "extrude", "hero", "intro", "letters"],
  cols: 104, rows: 32, fps: 30,
  palette: palette([...FACE, ...SIDE, "#2a2f3a", "#161a22"]),
};

const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const M = textMask("MAGIC", 1, 1, 1);
  const W = M.w, H = M.h, DEPTH = 1.6;
  // sample points on every exposed face of every voxel
  const pts = [];
  const S = 5;
  const add = (fx, fy, fz, n, face) => pts.push([fx - W / 2, H / 2 - fy, fz, n, face]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!M.at(x, y)) continue;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
      const u = (i + 0.5) / S, v = (j + 0.5) / S;
      add(x + u, y + v, DEPTH / 2, [0, 0, 1], 1);
      add(x + u, y + v, -DEPTH / 2, [0, 0, -1], 1);
      const w = (v - 0.5) * DEPTH;
      if (!M.at(x - 1, y)) add(x, y + u, w, [-1, 0, 0], 0);
      if (!M.at(x + 1, y)) add(x + 1, y + u, w, [1, 0, 0], 0);
      if (!M.at(x, y - 1)) add(x + u, y, w, [0, 1, 0], 0);
      if (!M.at(x, y + 1)) add(x + u, y + 1, w, [0, -1, 0], 0);
    }
  }
  const L = [0.32, 0.42, 0.85];
  return (t) => {
    g.clear();
    // floor grid scrolling under the word
    for (let y = rows - 6; y < rows; y++) {
      const k = y - (rows - 7);
      for (let x = 0; x < cols; x++) {
        const px = (x - cols / 2) / k;
        if (Math.abs(px - Math.round(px / 4) * 4) < 0.18 || (y + Math.floor(t * 4)) % 3 === 0) g.set(x, y, "·", "g");
      }
    }
    const ay = Math.sin(t * 0.9) * 0.62, ax = 0.25 + Math.sin(t * 0.6) * 0.12;
    const scale = 2.7;
    for (const [x, y, z, n, face] of pts) {
      let p = rotX(rotY([x, y, z], ay), ax);
      const nn = rotX(rotY(n, ay), ax);
      if (nn[2] < -0.05) continue;
      const k = 48 / (48 - p[2]);
      const sx = cols / 2 + p[0] * scale * k, sy = rows / 2 - 2 - p[1] * scale * 0.5 * k * 1.15;
      const lit = 0.2 + 0.8 * Math.max(0, nn[0] * L[0] + nn[1] * L[1] + nn[2] * L[2]);
      const b = Math.min(7, Math.floor(lit * 7.99));
      g.setZ(sx, sy, p[2], SH[Math.min(3, Math.floor(lit * 4))], face ? "01234567"[b] : "89abcdef"[b]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"flip-dot-display":()=>{
/* flip-dot-display: a mechanical flip dot board whose discs flip over in waves to show the next word. */
const { Grid, palette }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "flip-dot-display",
  name: "Flip Dot Board",
  category: "lettering",
  note: "A mechanical flip dot board whose yellow discs turn over in a sweeping wave each time it changes to the next word.",
  tags: ["flip dot", "sign", "transit", "hero", "dashboard", "mechanical"],
  cols: 124, rows: 21, fps: 30,
  palette: palette(["#ffd23f", "#2a2d31", "#8a7a2a", "#5a5f66", "#14171b", "#c9d1d9", "#3a3f46", "#8b949e"]),
};

const MSGS = ["HELLO", "OPEN", "12:45", "MAGIC", "GO"];
const DW = 60, DH = 16, HOLD = 2.6, FLIP = 1.1;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const boards = MSGS.map((m) => {
    const b = new Uint8Array(DW * DH);
    const w = m.length * 12 - 2, x0 = Math.floor((DW - w) / 2);
    [...m].forEach((c, k) => {
      const gl = glyph7(c);
      for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
        for (let a = 0; a < 2; a++) for (let d = 0; d < 2; d++) b[x0 + k * 12 + i * 2 + d + (1 + j * 2 + a) * DW] = 1;
    });
    return b;
  });
  const X0 = 2, Y0 = 2;
  const PER = HOLD + FLIP;
  return (t) => {
    g.clear();
    const n = MSGS.length, cyc = ((t % (PER * n)) + PER * n) % (PER * n);
    const mi = Math.floor(cyc / PER), lt = cyc - mi * PER;
    const now = boards[mi], prev = boards[(mi + n - 1) % n];
    g.box(0, 0, cols, rows, "double", "6");
    g.text(3, rows - 2, "ROUTE 7 · CENTRAL", "7");
    g.text(cols - 15, rows - 2, "◆ FLIP DOT", "7");
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      const i = x + y * DW;
      // wave front sweeps left to right with a slight diagonal
      const at = ((x + y * 0.6) / (DW + DH * 0.6)) * (FLIP - 0.15);
      let on = now[i];
      let ch = "●";
      if (lt < FLIP && now[i] !== prev[i]) {
        const d = lt - at;
        if (d < 0) on = prev[i];
        else if (d < 0.1) { ch = d < 0.05 ? "▐" : "│"; on = 2; }
      }
      g.set(X0 + x * 2, Y0 + y, ch, on === 1 ? "0" : on === 2 ? "2" : "1");
      g.set(X0 + x * 2 + 1, Y0 + y, " ");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"fortune-cookie-terminal":()=>{
/* fortune-cookie-terminal: a shell command cracks open a fortune cookie and a paper slip slides out with an original fortune. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "fortune-cookie-terminal",
  name: "Terminal Fortune Cookie",
  category: "lettering",
  note: "A shell command cracks open a fortune cookie in the terminal, a paper slip slides out with an original fortune and lucky numbers, then the screen clears for another.",
  tags: ["terminal", "fortune", "cli", "fun", "readme", "text"],
  cols: 72, rows: 24, fps: 24,
  // 0 text, 1 muted, 2 frame, 3 prompt green, 4 path blue, 5 cookie light, 6 cookie mid, 7 cookie dark, 8 paper, 9 fortune ink, a crumbs, b red
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#7ee787", "#79c0ff", "#f0c674", "#d29a46", "#8a5a24", "#f5efe0", "#3b2f1e", "#b88a4a", "#ff7b72"]),
};

const FORTUNES = [
  ["A bug you fixed last spring", "will quietly save your Friday."],
  ["The answer arrives right after", "you stop refreshing the page."],
  ["Someone is about to read your", "README and smile at it."],
  ["Your next good idea is hiding", "inside a very boring task."],
];
const LUCKY = ["4 11 23 38 42", "7 9 16 30 44", "2 13 21 27 35", "5 8 19 33 40"];

// half a cookie, drawn left side; the right half is its mirror
const HALF = [
  "    ▄▄▄██",
  "  ▄█▓▒▓▓█",
  " █▓▒▒▒▓▓█",
  "█▓▒▒▒▒▒▓█",
  " ▀█▓▓▓▓▓█",
  "   ▀▀▀███",
];
const MIRROR = { "▄": "▄", "▀": "▀", "█": "█", "▓": "▓", "▒": "▒", " ": " " }; // the blocks are symmetric
const shadeKey = (c) => (c === "▓" ? "6" : "7");

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CMD = "fortune --cookie";
  const P = { typeEnd: 0.6 + CMD.length * 0.07, crack: 0, slip: 0, done: 0, dur: 0 };
  P.crack = P.typeEnd + 0.9; P.slip = P.crack + 0.7; P.done = P.slip + 1.6; P.dur = P.done + 4.2;
  const total = P.dur * FORTUNES.length;
  const prompt = (y, s) => {
    g.text(2, y, "kai@desk", "3"); g.text(10, y, ":", "1"); g.text(11, y, "~", "4"); g.text(13, y, "$", "1");
    g.text(15, y, s, "0");
  };
  const drawHalf = (x0, y0, left) => {
    HALF.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = left ? row[i] : MIRROR[row[row.length - 1 - i]];
        if (c === " ") continue;
        if (c === "▒") g.set(x0 + i, y0 + j, "█", "5");
        else g.set(x0 + i, y0 + j, c, c === "▄" || c === "▀" ? "6" : shadeKey(c));
      }
    });
  };
  return (t) => {
    g.clear();
    const T = ((t % total) + total) % total;
    const fi = Math.floor(T / P.dur), lt = T - fi * P.dur;
    // window
    g.box(0, 0, cols, rows, "round", "2");
    g.text(2, 1, "●", "b"); g.text(4, 1, "●", "6"); g.text(6, 1, "●", "3");
    g.text(Math.floor(cols / 2) - 4, 1, "~ zsh", "1");
    g.hline(1, cols - 2, 2, "─", "2");
    // prompt and command
    const n = Math.max(0, Math.min(CMD.length, Math.floor((lt - 0.6) / 0.07)));
    prompt(4, CMD.slice(0, n));
    if (lt < P.typeEnd + 0.3) { if (lt < P.typeEnd || (lt % 0.8) < 0.45) g.set(15 + n, 4, "▌", "0"); }
    if (lt < P.typeEnd + 0.3) return g.frame();
    g.text(2, 5, "cracking cookie " + String(fi + 1).padStart(3, "0") + "...", "1");
    // cookie: halves drift apart after the crack, with crumbs
    const cx = Math.floor(cols / 2), cy = 7;
    const sep = lt < P.crack ? (lt > P.crack - 0.3 ? ((Math.floor(lt * 30) % 2) ? 1 : 0) : 0) : Math.min(6, Math.round((lt - P.crack) * 12));
    drawHalf(cx - 9 - sep, cy, true);
    drawHalf(cx - sep * 0 + sep, cy, false);
    if (lt >= P.crack) {
      const ct = lt - P.crack;
      const crumbs = [[-2, 1.0], [1, 1.4], [-1, 0.8], [2, 1.1], [0, 1.6]];
      crumbs.forEach(([dx, sp], k) => {
        const yy = cy + 5 + Math.floor(ct * sp * 6);
        if (yy < cy + 9) g.set(cx + dx + (k % 2 ? sep : -sep) / 3, yy, k % 2 ? "·" : ".", "a");
      });
    }
    // paper slip slides out to the right from the crack
    const [l1, l2] = FORTUNES[fi];
    const SW = Math.max(l1.length, l2.length) + 4;
    if (lt >= P.slip) {
      const k = Math.min(1, (lt - P.slip) / 0.9);
      const w = Math.max(2, Math.round(SW * (k * (2 - k))));
      const sx = Math.floor((cols - SW) / 2), sy = cy + 7;
      g.text(sx, sy, "▄".repeat(w), "8");
      for (let r = 1; r <= 2; r++) {
        g.text(sx, sy + r, "█", "8");
        g.text(sx + w - 1, sy + r, "█", "8");
      }
      g.text(sx, sy + 3, "▀".repeat(w), "8");
      const txt = [l1, l2];
      txt.forEach((s, r) => { const vis = s.slice(0, Math.max(0, w - 4)); g.text(sx + 2, sy + 1 + r, vis, "0"); });
    }
    // lucky numbers and the next prompt
    if (lt >= P.done) {
      g.text(Math.floor((cols - 30) / 2), cy + 12, "lucky numbers:", "1");
      g.text(Math.floor((cols - 30) / 2) + 15, cy + 12, LUCKY[fi], "6");
      prompt(rows - 3, "");
      if ((lt % 0.9) < 0.5) g.set(15, rows - 3, "▌", "0");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"glitch-title-settle":()=>{
/* glitch-title-settle: a corrupted title tears, splits into colour channels and settles into a clean word. */
const { Grid, palette }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "glitch-title-settle",
  name: "Glitch Title Settle",
  category: "lettering",
  note: "A big title tears into sliding slices, splits into red and cyan channels and corrupted blocks, then settles into a crisp clean word.",
  tags: ["glitch", "cyber", "title", "hero", "intro", "letters"],
  cols: 100, rows: 24, fps: 30,
  palette: palette(["#ffffff", "#ff3860", "#2ee6ff", "#7a1a2e", "#145a66", "#30363d", "#8b949e", "#1a1f27", "#d2a8ff"]),
};

const WORDS = ["SIGNAL", "ASCII", "LAUNCH"], PER = 5.5;
const h3 = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const JUNK = "▚▞░▒#@%&$/\\<>01";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const masks = WORDS.map((w) => { const M = textMask(w, 3, 2, 2); return { M, x0: Math.floor((cols - M.w) / 2), y0: Math.floor((rows - M.h) / 2) }; });
  return (t) => {
    g.clear();
    const n = WORDS.length, cyc = ((t % (PER * n)) + PER * n) % (PER * n);
    const wi = Math.floor(cyc / PER), lt = cyc - wi * PER;
    const { M, x0, y0 } = masks[wi];
    // glitch intensity: hard burst at the start, decays, a pre-burst at the end
    let I = lt < 0.25 ? 1 : Math.exp(-(lt - 0.25) * 1.9);
    if (lt > PER - 0.6) I = Math.max(I, (lt - (PER - 0.6)) / 0.6);
    if (I < 0.03) I = 0;
    const slot = Math.floor(t * 14);
    // scanlines
    for (let y = 0; y < rows; y += 2) g.hline(0, cols - 1, y, "─", "7");
    for (let y = 0; y < rows; y++) {
      const band = Math.floor((y + Math.floor(h3(slot, 9, 9) * 4)) / 3);
      const tear = h3(slot, band, 1) < I * 0.8 ? Math.round((h3(slot, band, 2) - 0.5) * 34 * I) : 0;
      const ca = Math.round(1 + I * 4);
      for (let x = 0; x < cols; x++) {
        const sx = x - x0 - tear, sy = y - y0;
        if (I === 0) {
          if (M.at(sx, sy)) g.set(x, y, "█", "0");
          else if (M.at(sx - 1, sy - 1)) g.set(x, y, "▓", "4");
          continue;
        }
        const r = M.at(sx + ca, sy), c = M.at(sx - ca, sy);
        if (r && c) g.set(x, y, "█", "0");
        else if (r) g.set(x, y, "▓", "1");
        else if (c) g.set(x, y, "▓", "2");
      }
    }
    if (I > 0) {
      // corrupted blocks
      const nb = Math.floor(I * 9);
      for (let b = 0; b < nb; b++) {
        const bx = Math.floor(h3(slot, b, 3) * cols), by = Math.floor(h3(slot, b, 4) * rows);
        const bw = 3 + Math.floor(h3(slot, b, 5) * 14), bh = 1 + Math.floor(h3(slot, b, 6) * 3);
        for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++)
          g.set(x, y, JUNK[Math.floor(h3(x, y, slot) * JUNK.length)], "12836"[(b + y) % 5]);
      }
      // a rolling static bar
      const sy = Math.floor((t * 20) % rows);
      if (I > 0.2) for (let x = 0; x < cols; x++) if (h3(x, slot, 7) < 0.6) g.set(x, sy, h3(x, slot, 8) < 0.5 ? "░" : "▒", "6");
    }
    // status line
    const label = I > 0 ? "SIGNAL  LOCKING " + "▮".replace("▮", "■").repeat(Math.max(1, Math.round((1 - I) * 10))) : "SIGNAL  LOCKED  ✓";
    g.text(2, rows - 1, label, I > 0 ? "6" : "8");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"group-chat-transcript":()=>{
/* group-chat-transcript: a three-person group chat planning a hike, with avatars, names, reactions, read receipts and a scrolling feed. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "group-chat-transcript",
  name: "Group Chat Transcript",
  category: "lettering",
  note: "A three-person group chat plans a weekend hike, bubbles stacking up with avatars, names, reactions and read receipts while the feed scrolls.",
  tags: ["chat", "messages", "group", "conversation", "ui", "text"],
  cols: 64, rows: 30, fps: 24,
  // 0 text, 1 muted, 2 frame, 3 ana, 4 bo, 5 you bubble, 6 heart, 7 dim, 8 cyan, 9 you text
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#ffa657", "#d2a8ff", "#388bfd", "#ff7b72", "#484f58", "#7ee7d0", "#cfe4ff"]),
};

// who: a = Ana, b = Bo, y = you
const MSGS = [
  ["a", "who is still up for the ridge trail on saturday?"],
  ["b", "me! as long as we are not starting at 5 am again"],
  ["y", "6:30 at the north car park. there is coffee at the top, I checked"],
  ["a", "coffee at the top is a lie but I respect it", "♥ 2"],
  ["b", "bringing the good sandwiches. someone else does snacks"],
  ["y", "on it. also the forecast says sun until 3"],
  ["a", "then we are back by 2 and nobody gets rained on", "✓ 3"],
  ["b", "famous last words", "♥ 1"],
];
const NAMES = { a: ["Ana", "3", "A"], b: ["Bo", "4", "B"], y: ["You", "5", "Y"] };

function wrap(s, w) {
  const out = []; let l = "";
  for (const wd of s.split(" ")) { if (l && (l + " " + wd).length > w) { out.push(l); l = wd; } else l = l ? l + " " + wd : wd; }
  if (l) out.push(l);
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const BW = 34;
  // each message: when it lands, how tall it is
  let tt = 0.6;
  const items = MSGS.map(([who, text, react], i) => {
    const lines = wrap(text, BW - 4);
    const typing = 0.9 + text.length * 0.025;
    const o = { who, lines, react, typeAt: tt, at: tt + typing, h: lines.length + 2 + (who === "y" ? 0 : 1) + (react ? 1 : 0) + 1, i };
    tt = o.at + 0.7;
    return o;
  });
  const total = tt + 3.5;
  const TOP = 4, BOT = rows - 4;
  const drawMsg = (m, y, lt) => {
    const [name, co, ini] = NAMES[m.who];
    const w = Math.max(...m.lines.map((l) => l.length)) + 4;
    const mine = m.who === "y";
    const x = mine ? cols - 3 - w : 7;
    let yy = y;
    if (!mine) {
      g.text(x + 1, yy, name, co);
      const tm = `9:${String(12 + m.i * 2).padStart(2, "0")}`;
      g.text(x + 2 + name.length, yy, tm, "7");
      yy++;
      // avatar
      g.text(2, yy, "(", "2"); g.text(3, yy, ini, co); g.text(4, yy, ")", "2");
    }
    g.box(x, yy, w, m.lines.length + 2, "round", mine ? "5" : "2");
    m.lines.forEach((l, k) => g.text(x + 2, yy + 1 + k, l, mine ? "9" : "0"));
    yy += m.lines.length + 2;
    if (m.react && lt > m.at + 0.8) g.text(mine ? x + w - 1 - m.react.length : x + 2, yy, m.react, m.react[0] === "♥" ? "6" : "8");
  };
  return (t) => {
    g.clear();
    const lt = ((t % total) + total) % total;
    // visible messages, newest at the bottom
    const shown = items.filter((m) => lt >= m.at);
    let y = BOT + 1;
    const typingNow = items.find((m) => lt >= m.typeAt && lt < m.at);
    if (typingNow) y -= 2;
    // smooth push: the newest message slides up into place over a moment
    const newest = shown[shown.length - 1];
    const slide = newest ? Math.max(0, 1 - (lt - newest.at) / 0.25) : 0;
    y += Math.round(slide * (newest ? newest.h : 0));
    for (let k = shown.length - 1; k >= 0; k--) {
      const m = shown[k];
      y -= m.h;
      if (y + m.h < TOP) break;
      drawMsg(m, y, lt);
    }
    // the day divider rides at the top of the transcript
    const dy = y - 2;
    if (dy >= TOP - 1) { const s = " Today "; g.hline(10, cols - 11, dy, "─", "7"); g.text(Math.floor((cols - s.length) / 2), dy, s, "1"); }
    // clip the feed: clear header rows and everything under the feed, then draw the chrome on top
    for (const yy of [0, 1, 2, 3, rows - 3, rows - 2, rows - 1]) for (let x = 0; x < cols; x++) g.set(x, yy, " ");
    for (let yy = 0; yy < rows; yy++) { g.set(0, yy, " "); g.set(cols - 1, yy, " "); }
    // header
    g.box(0, 0, cols, rows, "light", "2");
    g.text(2, 1, "# weekend-hike", "0");
    g.text(17, 1, "·  3 members", "1");
    g.text(cols - 10, 1, "● ● ●", "7");
    g.set(cols - 10, 1, "●", "3"); g.set(cols - 8, 1, "●", "4"); g.set(cols - 6, 1, "●", "5");
    g.hline(1, cols - 2, 2, "─", "2");
    if (typingNow) {
      const [name, co] = NAMES[typingNow.who];
      const dots = ["·  ", "·· ", "···"][Math.floor(lt * 4) % 3];
      if (typingNow.who === "y") g.text(cols - 21, BOT, "you are typing " + dots, "1");
      else { g.text(2, BOT, name, co); g.text(3 + name.length, BOT, "is typing " + dots, "1"); }
    }
    // read receipt under the last message
    if (newest && newest.who === "y" && lt > newest.at + 1.2) g.text(cols - 15, BOT, "✓✓ seen by 2", "8");
    // composer
    g.hline(1, cols - 2, rows - 3, "─", "2");
    for (let x = 1; x < cols - 1; x++) g.set(x, rows - 2, " ");
    const draft = typingNow && typingNow.who === "y" ? MSGS[typingNow.i][1].slice(0, Math.floor((lt - typingNow.typeAt) * 40)) : "";
    const shownDraft = draft.length > cols - 12 ? draft.slice(draft.length - (cols - 12)) : draft;
    g.text(2, rows - 2, ">", "5");
    g.text(4, rows - 2, shownDraft || "Message #weekend-hike", shownDraft ? "0" : "7");
    if (shownDraft) g.set(4 + shownDraft.length, rows - 2, "▌", "5");
    g.text(cols - 5, rows - 2, "→", shownDraft ? "5" : "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ice-crack-letters":()=>{
/* ice-crack-letters: frozen block letters crack from an impact, shatter into falling shards and freeze back. */
const { Grid, palette, rng, noise2 }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "ice-crack-letters",
  name: "Shattering Ice Letters",
  category: "lettering",
  note: "Frosted ice letters spelling CHILL take a hit, crack outward, shatter into falling shards and then freeze back from the ground up.",
  tags: ["ice", "frozen", "winter", "shatter", "hero", "letters"],
  cols: 96, rows: 28, fps: 30,
  palette: palette(["#f4fcff", "#c8ecff", "#8fd3f5", "#5aa8d8", "#2f6f9e", "#1b3f5e", "#0f2233", "#e6f7ff", "#13293b", "#6fb8e0", "#ffffff"]),
};

const PER = 9.5, HIT = 1.6, CRACK = 1.4, FALL = 3.2, REFREEZE = 5.0;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const M = textMask("CHILL", 3, 2, 4);
  const X0 = Math.floor((cols - M.w) / 2), Y0 = 5;
  const R = rng(21), seeds = [];
  for (let i = 0; i < 46; i++) seeds.push([R() * M.w, R() * M.h, R()]);
  const impact = [M.w * 0.42, M.h * 0.45];
  const cells = [];
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
    if (!M.at(x, y)) continue;
    let a = -1, b = -1, da = 1e9, db = 1e9;
    seeds.forEach(([sx, sy], k) => {
      const d = (sx - x) ** 2 + ((sy - y) * 1.8) ** 2;
      if (d < da) { db = da; b = a; da = d; a = k; } else if (d < db) { db = d; b = k; }
    });
    const edge = Math.sqrt(db) - Math.sqrt(da) < 1.1;
    let ch = "│";
    if (edge) {
      const vx = seeds[b][0] - seeds[a][0], vy = (seeds[b][1] - seeds[a][1]) * 1.8;
      const ang = Math.atan2(vy, vx);
      const q = ((ang / Math.PI) * 4 + 8) % 4;
      ch = q < 0.5 || q > 3.5 ? "│" : q < 1.5 ? "╱" : q < 2.5 ? "─" : "╲";
    }
    const hl = !M.at(x - 1, y) || !M.at(x, y - 1);
    cells.push({ x, y, shard: a, edge, ch, hl, crackAt: Math.hypot(x - impact[0], (y - impact[1]) * 1.8) / 28 });
  }
  const shardDelay = seeds.map(([sx, sy], k) => Math.hypot(sx - impact[0], sy - impact[1]) * 0.012 + (k % 5) * 0.06);
  const shardVx = seeds.map(([sx], k) => (sx - impact[0]) * 0.04 + (k % 3 - 1) * 0.6);
  const flakes = [];
  for (let i = 0; i < 70; i++) flakes.push([R() * cols, R() * rows, 1.5 + R() * 2.5, R() * 6]);
  return (t) => {
    g.clear();
    const c = ((t % PER) + PER) % PER;
    // night backdrop with falling snow
    for (const [fx, fy, v, ph] of flakes) {
      const y = (fy + t * v) % rows, x = (fx + Math.sin(t * 0.8 + ph) * 2 + cols) % cols;
      g.set(x, y, v > 3 ? "*" : "·", v > 3 ? "1" : "4");
    }
    g.hline(0, cols - 1, rows - 2, "▄", "4");
    g.hline(0, cols - 1, rows - 1, "█", "5");
    const groundY = rows - 3;
    for (const cl of cells) {
      const gx = X0 + cl.x, gy = Y0 + cl.y;
      const frost = noise2(cl.x * 0.6, cl.y * 0.8, 4);
      let ch = frost > 0.62 ? "▓" : "█", co = cl.hl ? "0" : frost > 0.55 ? "1" : "2";
      if (c >= HIT && c < FALL + 3) {
        const into = (c - HIT) / CRACK;
        if (cl.edge && into > cl.crackAt) { ch = cl.ch; co = "a"; }
      }
      if (c >= FALL && c < REFREEZE) {
        const dt = c - FALL - shardDelay[cl.shard];
        if (dt > 0) {
          const dy = 0.5 * 55 * dt * dt, dx = shardVx[cl.shard] * dt * 8;
          const ny = gy + dy, nx = gx + dx;
          if (ny < groundY) g.set(nx, ny, cl.edge ? "▒" : ch, cl.edge ? "3" : co);
          else if (dt < 2.4) g.set(nx + ((cl.x * 7) % 5) - 2, groundY + 1, "▄", "1");
          continue;
        }
      }
      if (c >= REFREEZE) {
        // ice grows back from the bottom of each letter
        const lvl = (c - REFREEZE) / 2.2;
        const fromBottom = (M.h - cl.y) / M.h;
        if (fromBottom > lvl + 0.05) continue;
        if (fromBottom > lvl - 0.08) { g.set(gx, gy, "░", "2"); continue; }
      }
      g.set(gx, gy, ch, co);
    }
    // the impact flash
    if (c >= HIT && c < HIT + 0.25) {
      const ix = X0 + impact[0], iy = Y0 + impact[1];
      for (let a = 0; a < 8; a++) for (let r = 2; r < 6; r++) g.set(ix + Math.cos(a * 0.785) * r * 2, iy + Math.sin(a * 0.785) * r, "·", "a");
      g.set(ix, iy, "●", "a");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"karaoke-lyrics":()=>{
/* karaoke-lyrics: original lyrics filling with colour word by word under a bouncing ball, the next line waiting below. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "karaoke-lyrics",
  name: "Karaoke Lyrics",
  category: "lettering",
  note: "Original song lyrics fill with colour syllable by syllable under a hopping ball, the next line waiting below and a level meter dancing along.",
  tags: ["karaoke", "lyrics", "music", "text", "party", "hero"],
  cols: 78, rows: 22, fps: 30,
  // 0 sung, 1 unsung, 2 next line, 3 frame, 4 ball, 5 title, 6 muted, 7-9 meter low/mid/high, a bar fill
  palette: palette(["#5ff0e0", "#f4f1ea", "#5a6270", "#2b3140", "#ffd166", "#ff8fab", "#8b949e", "#3fbf8f", "#e3b341", "#ff6b6b", "#ff8fab"]),
};

const LYRICS = [
  "we hung our lanterns on the wire",
  "and watched the paper catch the light",
  "the river carried every fire",
  "downstream into the quiet night",
  "so hold the string and don't let go",
  "the wind is only passing through",
  "whatever's burning down below",
  "is burning up the sky for you",
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(7);
  // timing: each word gets a duration, lines get a breath between them
  let clock = 0.8;
  const plan = LYRICS.map((line) => {
    const words = line.split(" ");
    const sp = line.toUpperCase().split("").join(" ");
    const W = sp.length;
    const x0 = Math.floor((cols - W) / 2);
    let ci = 0;
    const ws = words.map((w) => {
      const dur = 0.28 + w.length * 0.06 + r() * 0.12;
      const o = { a: ci * 2, b: (ci + w.length - 1) * 2, t0: clock, t1: clock + dur };
      clock += dur; ci += w.length + 1;
      return o;
    });
    const p = { sp, x0, ws, start: ws[0].t0, end: clock };
    clock += 0.7;
    return p;
  });
  const total = clock + 1.2;
  const bars = 36;
  return (t) => {
    g.clear();
    const lt = ((t % total) + total) % total;
    // which line is current: the last one that has started, or the first one
    let li = 0;
    for (let i = 0; i < plan.length; i++) if (lt >= plan[i].start - 0.6) li = i;
    const P = plan[li];
    // frame + title
    g.box(0, 0, cols, rows, "round", "3");
    g.text(3, 1, "♥", "5");
    g.text(5, 1, "TRACK 03  ·  PAPER LANTERNS", "5");
    const verse = li < 4 ? "VERSE 1" : "CHORUS";
    g.text(cols - 3 - verse.length, 1, verse, "6");
    g.hline(1, cols - 2, 2, "─", "3");
    // current line, filled per character
    const LY = 8;
    for (let i = 0; i < P.sp.length; i++) {
      const ch = P.sp[i];
      if (ch === " ") continue;
      let sung = false;
      for (const w of P.ws) {
        if (i < w.a || i > w.b) continue;
        const f = (lt - w.t0) / (w.t1 - w.t0);
        sung = f >= (i - w.a + 1) / (w.b - w.a + 2);
      }
      if (lt > P.end) sung = true;
      g.set(P.x0 + i, LY, ch, sung ? "0" : "1");
    }
    // underline that grows with the line
    const prog = Math.max(0, Math.min(1, (lt - P.start) / (P.end - P.start)));
    const ul = Math.round(prog * P.sp.length);
    for (let i = 0; i < P.sp.length; i++) g.set(P.x0 + i, LY + 1, i < ul ? "▀" : "·", i < ul ? "0" : "3");
    // next line
    const N = plan[(li + 1) % plan.length];
    g.text(N.x0, LY + 4, N.sp, "2");
    // bouncing ball: hops from word to word
    let bx = P.x0 + P.ws[0].a, by = 0;
    for (let k = 0; k < P.ws.length; k++) {
      const w = P.ws[k];
      if (lt < w.t0) break;
      const cx = P.x0 + (w.a + w.b) / 2;
      const nxt = P.ws[k + 1];
      if (lt < w.t1 || !nxt) {
        const f = Math.min(1, (lt - w.t0) / (w.t1 - w.t0));
        const px = k === 0 ? cx : P.x0 + (P.ws[k - 1].a + P.ws[k - 1].b) / 2;
        const hop = Math.min(1, f * 2.2);
        bx = px + (cx - px) * hop;
        by = Math.sin(Math.PI * hop) * 2.6;
      }
    }
    if (lt < P.start) { bx = P.x0 + P.ws[0].a; by = Math.abs(Math.sin((lt - P.start) * 5.2)) * 1.6; }
    g.set(Math.round(bx), Math.round(LY - 2 - by), "●", "4");
    // level meter
    const MY = rows - 4;
    for (let i = 0; i < bars; i++) {
      const x = Math.floor((cols - bars * 2) / 2) + i * 2;
      const beat = Math.abs(Math.sin(lt * 4.1 + i * 0.7)) * 0.5 + Math.abs(Math.sin(lt * 2.3 - i * 0.31)) * 0.5;
      const sing = lt > P.start && lt < P.end ? 1 : 0.45;
      const h = Math.max(1, Math.round(beat * 3 * sing));
      for (let j = 0; j < h; j++) g.set(x, MY - j, "▄", j >= 2 ? "9" : j >= 1 ? "8" : "7");
    }
    // song progress
    const sp = lt / total, bw = cols - 22, k = Math.round(sp * bw);
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    g.text(3, rows - 2, fmt(lt), "6");
    g.text(9, rows - 2, "━".repeat(k), "a");
    g.text(9 + k, rows - 2, "─".repeat(bw - k), "3");
    g.text(cols - 3 - 4, rows - 2, fmt(total), "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"kinetic-word-slam":()=>{
/* kinetic-word-slam: punchy kinetic type where big words zoom in from the camera and slam down with a shake. */
const { Grid, palette, rng }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "kinetic-word-slam",
  name: "Kinetic Word Slam",
  category: "lettering",
  note: "Big words zoom in from the camera one beat at a time and slam into place with a screen shake and a burst of dust.",
  tags: ["kinetic", "promo", "hero", "intro", "letters", "bold"],
  cols: 100, rows: 28, fps: 30,
  palette: palette(["#ffffff", "#ffd166", "#ff5a5f", "#7ee787", "#79c0ff", "#8b949e", "#3a3f4a", "#d2a8ff", "#202530"]),
};

const SEQ = [["MAKE", "0"], ["IT", "1"], ["BOLD", "2"], ["SHIP", "4"], ["IT", "3"], ["NOW", "7"]];
const BEAT = 1.05;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const masks = SEQ.map(([w]) => textMask(w, 1, 1, 1));
  const R = rng(8), dust = [];
  for (let i = 0; i < 40; i++) dust.push([R() * 2 - 1, R() * 0.6 + 0.2, R()]);
  const draw = (M, scale, cx, cy, ch, co) => {
    const cw = scale * 3, chh = scale * 1.5; // cells per font pixel
    const w = M.w * cw, h = M.h * chh;
    const x0 = Math.floor(cx - w / 2), y0 = Math.floor(cy - h / 2);
    const xa = Math.max(0, x0), xb = Math.min(cols - 1, x0 + w), ya = Math.max(0, y0), yb = Math.min(rows - 1, y0 + h);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++)
      if (M.at(Math.floor((x - x0) / cw), Math.floor((y - y0) / chh))) g.set(x, y, ch, co);
    return [x0, y0, w, h];
  };
  return (t) => {
    g.clear();
    const n = SEQ.length, cyc = ((t % (BEAT * n)) + BEAT * n) % (BEAT * n);
    const i = Math.floor(cyc / BEAT), lt = cyc - i * BEAT;
    const [, co] = SEQ[i];
    const M = masks[i], prev = masks[(i + n - 1) % n];
    const IN = 0.22;
    const fit = Math.min((cols - 6) / (M.w * 3), (rows - 6) / (M.h * 1.5), 2.6);
    let shakeX = 0, shakeY = 0;
    if (lt > IN) { const d = lt - IN; const a = Math.exp(-d * 9) * 3; shakeX = Math.round(Math.sin(d * 70) * a); shakeY = Math.round(Math.cos(d * 55) * a * 0.5); }
    const cx = cols / 2 + shakeX, cy = rows / 2 + shakeY;
    // speed lines while the word flies in
    if (lt < IN) {
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * Math.PI * 2 + i, r0 = 8 + (1 - lt / IN) * 30;
        for (let r = r0; r < r0 + 8; r += 1) g.set(cols / 2 + Math.cos(a) * r * 2, rows / 2 + Math.sin(a) * r * 0.9, "·", "5");
      }
      // the previous word shrinks away behind
      const ps = Math.max(0.2, Math.min((cols - 6) / (prev.w * 3), (rows - 6) / (prev.h * 1.5), 2.6) * (1 - lt / IN));
      draw(prev, ps, cols / 2, rows / 2, "▒", "6");
    }
    const e = lt < IN ? lt / IN : 1;
    const scale = fit * (1 + (1 - e) * (1 - e) * 5);
    if (lt >= IN) draw(M, fit, cx + 1, cy + 1, "▓", "8");
    const box = draw(M, scale, cx, cy, lt < IN ? "▓" : "█", co);
    // dust burst from the base on impact
    if (lt > IN && lt < IN + 0.7) {
      const d = lt - IN, base = box[1] + box[3];
      for (const [vx, vy, s] of dust) {
        const x = cols / 2 + vx * (box[2] / 2 + d * 50 * (0.5 + s)), y = base - vy * d * 30 + d * d * 30;
        if (y < base + 1) g.set(x, y, d < 0.3 ? "▒" : "░", "5");
      }
    }
    // beat ticker at the bottom
    for (let k = 0; k < n; k++) g.text(cols / 2 - n * 2 + k * 4, rows - 1, k === i ? "■" : "□", k === i ? co : "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"laser-carved-title":()=>{
/* laser-carved-title: a laser cutter rasters across a brushed metal plate and engraves a glowing word. */
const { Grid, palette, gradient, noise2 }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const HEAT = gradient(["#ffffff", "#fff2a8", "#ffb03a", "#ff5a1f", "#a3220f", "#3a1410", "#1a1414"], 10);

const meta = {
  slug: "laser-carved-title",
  name: "Laser Engraved Plate",
  category: "lettering",
  note: "A laser head rasters across a brushed steel plate, engraving the word CRAFT with white hot cuts that cool to dark grooves.",
  tags: ["laser", "engrave", "maker", "hero", "letters", "industrial"],
  cols: 96, rows: 26, fps: 30,
  palette: palette([...HEAT, "#6f7882", "#646c75", "#5a6169", "#8b949e", "#2d333b", "#ff3b3b", "#ffd0d0"]),
};

const RATE = 95, HOLD = 2, SLIDE = 1.2;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const M = textMask("CRAFT", 3, 2, 3);
  const PX0 = 4, PY0 = 4, PW = cols - 8, PH = rows - 6;
  const X0 = PX0 + Math.floor((PW - M.w) / 2), Y0 = PY0 + Math.floor((PH - M.h) / 2);
  // serpentine raster order over the letter cells
  const order = [], cutAt = new Float32Array(M.w * M.h).fill(1e9);
  for (let y = 0; y < M.h; y++) {
    const xs = [];
    for (let x = 0; x < M.w; x++) if (M.at(x, y)) xs.push(x);
    if (y % 2) xs.reverse();
    for (const x of xs) { cutAt[x + y * M.w] = order.length / RATE; order.push([x, y]); }
  }
  const CUT = order.length / RATE, CYC = CUT + HOLD + SLIDE;
  const plate = (ox, c, carved) => {
    for (let y = PY0; y < PY0 + PH; y++) for (let x = PX0; x < PX0 + PW; x++) {
      const sx = x + ox;
      if (sx < 0 || sx >= cols) continue;
      const edge = y === PY0 || y === PY0 + PH - 1 || x === PX0 || x === PX0 + PW - 1;
      const br = noise2(x * 0.08, y * 1.7, 2) * 0.7 + noise2(x * 0.5, y * 3, 5) * 0.3;
      g.set(sx, y, edge ? "▓" : "█", edge ? "d" : br > 0.62 ? "a" : br > 0.42 ? "b" : "c");
      if ((x === PX0 + 2 || x === PX0 + PW - 3) && (y === PY0 + 1 || y === PY0 + PH - 2)) g.set(sx, y, "◆", "d");
      if (!carved) continue;
      const mx = x - X0, my = y - Y0;
      if (!M.at(mx, my)) continue;
      const age = c - cutAt[mx + my * M.w];
      if (age < 0) continue;
      const k = Math.min(9, Math.floor(age * 3.2));
      g.set(sx, y, k < 2 ? "█" : k < 6 ? "▓" : "█", "0123456789"[k]);
    }
  };
  return (t) => {
    g.clear();
    const c = ((t % CYC) + CYC) % CYC;
    // rails along the top for the laser gantry
    g.hline(0, cols - 1, 0, "═", "d");
    g.hline(0, cols - 1, rows - 1, "▀", "e");
    if (c > CUT + HOLD) {
      const u = (c - CUT - HOLD) / SLIDE, e = u * u * (3 - 2 * u);
      plate(-Math.round(e * cols), CUT + HOLD, true);
      plate(Math.round((1 - e) * cols), 0, false);
      return g.frame();
    }
    plate(0, c, true);
    if (c < CUT) {
      const k = Math.min(order.length - 1, Math.floor(c * RATE));
      const [mx, my] = order[k];
      const lx = X0 + mx, ly = Y0 + my;
      g.text(lx - 2, 0, "╤═╤", "a");
      g.text(lx - 2, 1, "[■]", "a");
      g.set(lx - 1, 1, "■", "f");
      for (let y = 2; y < ly; y++) g.set(lx - 1 + (y >= ly - 1 ? 1 : 0), y, "│", "f");
      g.set(lx, ly, "█", "g");
      // sparks spraying from the cut point
      for (let s = 0; s < 6; s++) {
        const a = -Math.PI / 2 + Math.sin(t * 31 + s * 2.1) * 1.3, r = 1 + ((t * 9 + s * 0.37) % 1) * 4;
        g.set(lx + Math.cos(a) * r * 2, ly + Math.sin(a) * r, r < 3 ? "•" : "·", r < 3 ? "1" : "3");
      }
    } else {
      g.text(cols - 16, rows - 1, " DONE  100% ", "b");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"led-matrix-scroller":()=>{
/* led-matrix-scroller: a big amber LED matrix sign scrolling a message in a chunky pixel font. */
const { Grid, palette }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "led-matrix-scroller",
  name: "LED Matrix Scroller",
  category: "lettering",
  note: "A shop window LED matrix sign with a dotted grid of dark LEDs scrolling a two colour message in a chunky pixel font.",
  tags: ["led", "sign", "banner", "scroller", "hero", "shop"],
  cols: 120, rows: 20, fps: 30,
  palette: palette(["#ffb347", "#ffd9a0", "#3a2412", "#ff5a4a", "#ffc0b0", "#3a1612", "#7ee787", "#c8ffcc", "#123a1c", "#2d333b", "#8b949e", "#3a2c1e", "#1f242c"]),
};

const MSG = [["OPEN LATE", 0], [" · ", 3], ["FRESH COFFEE", 6], [" · ", 3], ["HELLO", 0], [" · ", 3]];
const LW = 56, LH = 16, SPEED = 16;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // one long strip of LED columns, two LEDs per font pixel
  const strip = [];
  for (const [text, base] of MSG) for (const ch of text) {
    const gl = ch === "·" ? ".....|.....|.....|..#..|.....|.....|.....".split("|") : glyph7(ch);
    for (let i = 0; i < 5; i++) for (let r = 0; r < 2; r++) {
      const colm = new Array(LH).fill(-1);
      for (let j = 0; j < 7; j++) if (gl[j][i] === "#") { colm[1 + j * 2] = base; colm[2 + j * 2] = base; }
      strip.push(colm);
    }
    strip.push(new Array(LH).fill(-1), new Array(LH).fill(-1));
  }
  const X0 = Math.floor((cols - LW * 2) / 2), Y0 = 2;
  return (t) => {
    g.clear();
    // housing
    g.box(X0 - 2, Y0 - 2, LW * 2 + 3, LH + 4, "heavy", "9");
    for (let x = X0 - 1; x < X0 + LW * 2; x++) { g.set(x, Y0 - 1, "▄", "c"); g.set(x, Y0 + LH, "▀", "c"); }
    g.set(X0 - 1, Y0 - 1, "◆", "a"); g.set(X0 + LW * 2 - 1, Y0 - 1, "◆", "a");
    g.set(X0 - 1, Y0 + LH, "◆", "a"); g.set(X0 + LW * 2 - 1, Y0 + LH, "◆", "a");
    const off = Math.floor(t * SPEED);
    for (let c = 0; c < LW; c++) {
      const colm = strip[(((c + off) % strip.length) + strip.length) % strip.length];
      for (let r = 0; r < LH; r++) {
        const b = colm[r];
        const x = X0 + c * 2, y = Y0 + r;
        if (b < 0) g.set(x, y, "·", "b");
        else {
          g.set(x, y, "●", String(b));
          // the lit dot bleeds a little light into the gap on its right
          if (colm[r] >= 0 && x + 1 < cols) g.set(x + 1, y, "·", String(b + 2));
        }
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"liquid-fill-letters":()=>{
/* liquid-fill-letters: hollow glass letters fill up with sloshing liquid and bubbles, then drain. */
const { Grid, palette, gradient, rng }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const LIQ = gradient(["#7af0ff", "#2fb4e6", "#1a6fc0", "#123a7a"], 10);

const meta = {
  slug: "liquid-fill-letters",
  name: "Liquid Fill Letters",
  category: "lettering",
  note: "Hollow glass letters spelling WATER fill up with sloshing blue liquid and rising bubbles, then drain and refill.",
  tags: ["liquid", "water", "fill", "loader", "hero", "letters"],
  cols: 92, rows: 28, fps: 30,
  palette: palette([...LIQ, "#e6f7ff", "#5c7080", "#2a3640", "#c9f6ff", "#141c22"]),
};

const PER = 9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const M = textMask("WATER", 3, 3, 3);
  const X0 = Math.floor((cols - M.w) / 2), Y0 = Math.floor((rows - M.h) / 2);
  const wall = [];
  for (let y = -1; y <= M.h; y++) for (let x = -1; x <= M.w; x++) {
    if (M.at(x, y)) continue;
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += M.at(x + dx, y + dy);
    if (n) wall.push([X0 + x, Y0 + y]);
  }
  const R = rng(9), bubbles = [];
  for (let i = 0; i < 60; i++) bubbles.push([Math.floor(R() * M.w), R() * 10, 2 + R() * 4]);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x + y * 3) % 7 === 0) g.set(x, y, "·", "e");
    const c = ((t % PER) + PER) % PER;
    // level from 0 (empty) to 1 (full): fill, hold, drain
    const lv = c < 4.2 ? c / 4.2 : c < 6.2 ? 1 : c < 8.4 ? 1 - (c - 6.2) / 2.2 : 0;
    const e = lv * lv * (3 - 2 * lv);
    const slosh = (c < 4.2 ? 1 : c < 6.2 ? 1 - (c - 4.2) / 2 : 0.8) * 1.3;
    for (const [x, y] of wall) g.set(x, y, "▒", "b");
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
      if (!M.at(x, y)) continue;
      const surf = M.h * (1 - e) - 0.5 + Math.sin(x * 0.18 - c * 3.2) * slosh + Math.sin(x * 0.07 + c * 1.7) * slosh * 0.6;
      const gx = X0 + x, gy = Y0 + y;
      if (y + 0.5 < surf) { g.set(gx, gy, "░", "c"); continue; }
      const depth = (y - surf) / M.h;
      if (y < surf + 0.5) g.set(gx, gy, "▄", "0");
      else if (y < surf + 1.5) g.set(gx, gy, "█", "1");
      else g.set(gx, gy, "█", String(Math.min(9, 2 + Math.floor(depth * 9))));
    }
    // bubbles rising inside the liquid
    for (const [bx, off, v] of bubbles) {
      if (!e) break;
      const by = M.h - ((off + c * v) % M.h);
      const surf = M.h * (1 - e) + 1;
      if (by > surf && M.at(bx, Math.floor(by))) g.set(X0 + bx, Y0 + by, by - surf < 2 ? "°" : "o", "d");
    }
    // a tap pouring in while filling, a drain stream while emptying
    const tapX = X0 - 6;
    g.text(tapX - 2, Y0 - 3, "═══╗", "b");
    g.set(tapX + 1, Y0 - 2, "▼", "b");
    if (c < 4.2) for (let y = Y0 - 1; y < Y0 + M.h; y++) g.set(tapX + 1, y, (y + Math.floor(c * 12)) % 3 ? "│" : "¦".replace("¦", ":"), "1");
    g.hline(X0 - 8, X0 + M.w + 1, Y0 + M.h + 1, "▀", "b");
    if (c > 6.2 && c < 8.6) for (let x = X0 + M.w + 2; x < cols; x++) g.set(x, Y0 + M.h + 1, (x + Math.floor(c * 14)) % 3 ? "≈" : "~", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"marquee-sign":()=>{
/* marquee-sign: a theatre marquee with chasing light bulbs and big scrolling letters. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "marquee-sign",
  name: "Marquee Sign",
  category: "lettering",
  note: "A theatre marquee framed by chasing light bulbs, with big warm letters scrolling across the board.",
  tags: ["marquee", "sign", "lights", "banner", "hero"],
  cols: 84, rows: 17, fps: 24,
  palette: palette(["#fff3c4", "#ffd166", "#6b5320", "#ff7b72", "#7a2f2a", "#ffe8a3", "#3a2a12", "#c99a3c"]),
};

const MSG = "NOW SHOWING · THE GRAND REVUE · TONIGHT AT 8 · ";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // perimeter bulbs in order around the frame
  const bulbs = [];
  for (let x = 1; x < cols - 1; x += 2) bulbs.push([x, 0]);
  for (let y = 1; y < rows - 1; y++) bulbs.push([cols - 1, y]);
  for (let x = cols - 2 - ((cols - 3) % 2); x >= 1; x -= 2) bulbs.push([x, rows - 1]);
  for (let y = rows - 2; y >= 1; y--) bulbs.push([0, y]);
  const glyphs = [...MSG].map((c) => (c === "·" ? ["     ", "     ", "  #  ", "     ", "     "] : glyph(c)));
  const msgW = glyphs.length * 6;
  return (t) => {
    g.clear();
    const chase = Math.floor(t * 9);
    bulbs.forEach(([x, y], i) => {
      const lit = (i + chase) % 3 === 0;
      g.set(x, y, lit ? "●" : "•", lit ? "1" : "2");
    });
    g.box(2, 1, cols - 4, rows - 2, "double", "3");
    // inner rule and captions
    const cap = "*  LIVE ON STAGE  *", cap2 = "DOORS 7:30   ·   ALL AGES";
    g.text(Math.floor((cols - cap.length) / 2), 3, cap, Math.floor(t * 2) % 2 ? "3" : "4");
    g.text(Math.floor((cols - cap2.length) / 2), rows - 4, cap2, "7");
    const off = Math.floor(t * 16) % msgW;
    for (let x = 4; x < cols - 4; x++) {
      const m = x - 4 + off;
      const gi = Math.floor(m / 6) % glyphs.length, col = m % 6;
      if (col === 5) continue;
      const gl = glyphs[gi];
      for (let j = 0; j < 5; j++) if (gl[j][col] === "#") g.set(x, 6 + j, "█", (gi + Math.floor(t * 3)) % 7 === 0 ? "0" : "5");
    }
    for (let x = 4; x < cols - 4; x++) { g.set(x, 5, "▁", "6"); g.set(x, 11, "▔", "6"); }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"morse-signal":()=>{
/* morse-signal: a phrase keyed out in morse, its trace scrolling past as the letters decode. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "morse-signal",
  name: "Morse Signal",
  category: "lettering",
  note: "A phrase keyed out in morse code, the signal trace scrolling past a lamp while each letter decodes above it.",
  tags: ["morse", "signal", "text", "radio", "terminal"],
  cols: 76, rows: 22, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#ffd166", "#5a4a1e", "#7ee787", "#79c0ff", "#1f3d2a"]),
};

const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
};
const PHRASES = ["HELLO WORLD", "SEND HELP", "ALL CLEAR"];
const U = 0.085;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  let clock = 0;
  const plans = PHRASES.map((p) => {
    const on = [], letters = [];
    let tt = 0.6;
    [...p].forEach((c, k) => {
      if (c === " ") { tt += 4 * U; letters.push({ c, done: tt, start: tt, k }); return; }
      const start = tt;
      [...MORSE[c]].forEach((e, i) => {
        const d = e === "." ? U : 3 * U;
        on.push([tt, tt + d]); tt += d;
        if (i < MORSE[c].length - 1) tt += U;
      });
      letters.push({ c, done: tt, start, k });
      tt += 3 * U;
    });
    const plan = { p, on, letters, start: clock, dur: tt + 2.8 };
    clock += plan.dur;
    return plan;
  });
  const total = clock;
  const isOn = (plan, lt) => plan.on.some(([a, b]) => lt >= a && lt < b);
  return (t) => {
    g.clear();
    const tt = ((t % total) + total) % total;
    const plan = plans.find((q) => tt >= q.start && tt < q.start + q.dur) || plans[0];
    const lt = tt - plan.start;
    const lit = isOn(plan, lt);
    g.text(2, 0, "TX  7.030 MHz   CW   12 WPM", "1");
    g.text(cols - 12, 0, lit ? "● KEY DOWN" : "○ KEY UP  ", lit ? "3" : "1");
    g.hline(0, cols - 1, 1, "─", "2");
    const px = Math.floor((cols - plan.p.length * 6 + 1) / 2);
    for (const L of plan.letters) {
      if (L.c === " ") continue;
      const x = px + L.k * 6;
      const done = lt >= L.done, sending = lt >= L.start && !done;
      const gl = glyph(L.c);
      if (done || sending) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
        g.set(x + i, 3 + j, done ? "█" : "░", done ? (lt - L.done < 0.25 ? "5" : "0") : "2");
      // its code underneath, element by element
      const code = MORSE[L.c];
      const cx = x + Math.floor((5 - code.length) / 2);
      let et = L.start;
      [...code].forEach((e, i) => {
        if (lt >= et) g.set(cx + i, 9, e === "." ? "•" : "━", done ? "6" : "3");
        et += (e === "." ? U : 3 * U) + U;
      });
      if (sending) g.text(x, 10, "▀▀▀▀▀", "3");
    }
    // scrolling trace: the right edge is now
    const TX0 = 2, TX1 = cols - 10, colDt = 0.03;
    for (let x = TX0; x <= TX1; x++) {
      const at = lt - (TX1 - x) * colDt;
      const on = at >= 0 && isOn(plan, at);
      if (on) for (let y = 13; y <= 17; y++) g.set(x, y, "█", x === TX1 ? "3" : "5");
      else { g.set(x, 17, "▄", "7"); if ((x + Math.floor(lt / colDt)) % 4 === 0) g.set(x, 13, "·", "2"); }
    }
    // the lamp
    const LX = cols - 7;
    for (let y = 13; y <= 17; y++) for (let x = 0; x < 5; x++) {
      const d = Math.hypot((x - 2) / 2.6, (y - 15) / 2.4);
      if (d < 1) g.set(LX + x, y, lit ? (d < 0.5 ? "█" : "▓") : "░", lit ? "3" : "4");
    }
    g.hline(0, cols - 1, 19, "─", "2");
    const sent = plan.letters.filter((L) => lt >= L.done).map((L) => L.c).join("");
    g.text(2, 20, "RX> " + sent + ((t % 1) < 0.5 ? "_" : " "), "6");
    g.text(cols - 16, 20, `unit ${Math.round(U * 1000)} ms`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"neon-sign-flicker":()=>{
/* neon-sign-flicker: a neon tube sign on a brick wall that buzzes, glows and flickers. */
const { Grid, palette, noise2 }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "neon-sign-flicker",
  name: "Neon Sign Flicker",
  category: "lettering",
  note: "A two line neon tube sign glowing on a brick wall, buzzing and flickering with one tired letter.",
  tags: ["neon", "sign", "night", "hero", "wallpaper"],
  cols: 80, rows: 25, fps: 24,
  palette: palette([
    "#ffe3f8", "#ff5ad8", "#5e1a52", "#33102e", "#4a2440",          // 0-4 pink: hot, tube, glow, far glow, dead tube
    "#e0fcff", "#38e1ff", "#0f4a5a", "#0a2a33", "#1f3a44",          // 5-9 cyan
    "#2b1613", "#361c18", "#1a1210", "#22140f",                      // a-d brick
  ]),
};

const LINES = [["OPEN", 0], ["LATE", 5]];
const SX = 3, SY = 2;
const BITS = { 0: "•", 1: "┃", 2: "┃", 3: "┃", 4: "━", 8: "━", 12: "━", 10: "┏", 6: "┓", 9: "┗", 5: "┛", 11: "┣", 7: "┫", 14: "┳", 13: "┻", 15: "╋" };
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // brick wall
  const wallC = [], wallK = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const course = Math.floor(y / 2), mortar = y % 2 === 1;
    const joint = (x + (course % 2) * 4) % 8 === 0;
    const n = noise2(x * 0.4, y * 0.7, 3);
    wallC.push(mortar ? "▁" : joint ? "▏" : n > 0.55 ? "▓" : "▒");
    wallK.push(mortar || joint ? "c" : n > 0.5 ? "b" : n > 0.3 ? "a" : "d");
  }
  // tubes per letter: cells with a box-drawing char, and glow cells with intensity
  const letters = [];
  LINES.forEach(([word, base], li) => {
    const w = (word.length - 1) * 16 + 4 * SX + 1;
    const x0 = Math.floor((cols - w) / 2), y0 = 3 + li * 11;
    [...word].forEach((c, k) => {
      const gl = glyph(c);
      const on = (i, j) => i >= 0 && j >= 0 && i < 5 && j < 5 && gl[j][i] === "#";
      const bits = new Map(), diag = new Map();
      const add = (x, y, b) => bits.set(x + "," + y, (bits.get(x + "," + y) || 0) | b);
      const lx = x0 + k * 16;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (on(i, j)) {
        const X = lx + i * SX, Y = y0 + j * SY;
        add(X, Y, 0);
        if (on(i + 1, j)) { add(X, Y, 8); for (let s = 1; s < SX; s++) add(X + s, Y, 12); add(X + SX, Y, 4); }
        if (on(i, j + 1)) { add(X, Y, 2); for (let s = 1; s < SY; s++) add(X, Y + s, 3); add(X, Y + SY, 1); }
        for (const dx of [-1, 1]) if (on(i + dx, j + 1) && !on(i + dx, j) && !on(i, j + 1)) {
          diag.set((X + dx) + "," + (Y + 1), dx > 0 ? "╲" : "╱");
          diag.set((X + dx * 2) + "," + (Y + 1), dx > 0 ? "╲" : "╱");
        }
      }
      const tubes = [];
      for (const [key, b] of bits) { const [x, y] = key.split(",").map(Number); if (!diag.has(key)) tubes.push([x, y, BITS[b] || "━"]); }
      for (const [key, ch] of diag) { const [x, y] = key.split(",").map(Number); tubes.push([x, y, ch]); }
      const glow = new Map();
      for (const [x, y] of tubes) for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx / 2, dy);
        if (d > 1.7) continue;
        const k2 = (x + dx) + "," + (y + dy);
        glow.set(k2, Math.max(glow.get(k2) || 0, 1 - d / 2.0));
      }
      letters.push({ tubes, glow: [...glow].map(([key, v]) => [...key.split(",").map(Number), v]), base, id: li * 10 + k });
    });
  });
  const TIRED = 11;   // the A in LATE
  return (t) => {
    g.clear();
    for (let i = 0; i < cols * rows; i++) { g.ch[i] = wallC[i]; g.co[i] = wallK[i]; }
    const slot = Math.floor(t * 12);
    const buzzAll = hash(slot, 1) < 0.035;
    const burst = hash(Math.floor(t / 2.3), 4) < 0.55;
    const states = letters.map((L) => {
      if (buzzAll) return 0.4;
      if (L.id === TIRED) {
        if (!burst) return 1;
        return noise2(t * 9, L.id) > 0.42 ? 1 : 0;
      }
      return hash(slot, L.id + 7) < 0.012 ? 0 : 1;
    });
    // glow first, then tubes on top
    letters.forEach((L, i) => {
      const s = states[i];
      if (!s) return;
      const b = L.base;
      for (const [x, y, v] of L.glow) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const e = v * s;
        if (e > 0.5) g.set(x, y, "█", String(b + 2));
        else if (e > 0.2) g.set(x, y, "█", String(b + 3));
      }
    });
    letters.forEach((L, i) => {
      const s = states[i], b = L.base;
      for (const [x, y, ch] of L.tubes) g.set(x, y, ch, s === 1 ? String(b + (hash(x * 3 + y, slot) < 0.2 ? 0 : 1)) : s ? String(b + 2) : String(b === 0 ? 4 : 9));
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"nixie-tube-counter":()=>{
/* nixie-tube-counter: six glowing nixie tubes on a wooden base counting the time, with a cathode cycling sweep. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "nixie-tube-counter",
  name: "Nixie Tube Clock",
  category: "lettering",
  note: "Six glass nixie tubes with glowing orange wire digits count the seconds, rolling through every cathode every ten seconds.",
  tags: ["nixie", "clock", "retro", "hero", "dashboard", "digits"],
  cols: 100, rows: 23, fps: 30,
  palette: palette(["#fff1d6", "#ffab4a", "#ff7a1a", "#7a3410", "#3a1a0a", "#3a3f46", "#5c6570", "#8b949e", "#26201c", "#6b4a2b", "#8a6238", "#4a3220", "#c9d1d9", "#2a1810"]),
};

/* nixie cathode shapes, 5 wide by 9 tall, drawn fresh for this piece */
const DIG = [
  ".###.|#...#|#...#|#...#|#...#|#...#|#...#|#...#|.###.", "..#..|.##..|..#..|..#..|..#..|..#..|..#..|..#..|..#..",
  ".###.|#...#|....#|....#|...#.|..#..|.#...|#....|#####", "#####|...#.|..#..|.###.|....#|....#|....#|#...#|.###.",
  "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.|...#.|...#.", "#####|#....|#....|####.|....#|....#|....#|#...#|.###.",
  "...#.|..#..|.#...|#....|####.|#...#|#...#|#...#|.###.", "#####|....#|...#.|...#.|..#..|..#..|.#...|.#...|.#...",
  ".###.|#...#|#...#|.###.|#...#|#...#|#...#|#...#|.###.", ".###.|#...#|#...#|#...#|.####|....#|...#.|..#..|.#...",
].map((d) => d.split("|"));
const BOX = { 3: "│", 1: "│", 2: "│", 12: "─", 4: "─", 8: "─", 10: "╭", 6: "╮", 9: "╰", 5: "╯", 11: "├", 7: "┤", 14: "┬", 13: "┴", 15: "┼", 0: "•" };

function digitCells(d) {
  const P = DIG[d], on = (i, j) => i >= 0 && j >= 0 && i < 5 && j < 9 && P[j][i] === "#";
  const out = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) {
    if (!on(i, j)) continue;
    let b = 0;
    if (on(i, j - 1) || (on(i - 1, j - 1) && !on(i - 1, j)) || (on(i + 1, j - 1) && !on(i + 1, j))) b |= 1;
    if (on(i, j + 1) || (on(i - 1, j + 1) && !on(i - 1, j)) || (on(i + 1, j + 1) && !on(i + 1, j))) b |= 2;
    if (on(i - 1, j)) b |= 4;
    if (on(i + 1, j)) b |= 8;
    out.push([i * 2, j, BOX[b] || "│"]);
    if (on(i + 1, j)) out.push([i * 2 + 1, j, "─"]);
  }
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cells = DIG.map((_, d) => digitCells(d));
  const ghost = new Set();
  for (const d of [8, 0, 2, 5]) for (const [x, y] of cells[d]) ghost.add(x + "," + y);
  const TW = 13, GAP = 2, COLON = 4;
  const xs = [];
  let x = Math.floor((cols - (6 * TW + 4 * GAP + 2 * COLON)) / 2);
  for (let k = 0; k < 6; k++) { xs.push(x); x += TW + (k % 2 === 1 && k < 5 ? COLON + GAP : GAP); }
  const TY = 2;
  const tube = (x0) => {
    g.text(x0 + 3, TY - 1, "╭─────╮", "6");
    g.text(x0 + 1, TY, "╭─╯", "6"); g.text(x0 + TW - 4, TY, "╰─╮", "6");
    for (let y = TY + 1; y < TY + 14; y++) { g.set(x0 + 1, y, "│", "6"); g.set(x0 + TW - 2, y, "│", "6"); }
    // anode mesh
    for (let y = TY + 1; y < TY + 13; y++) for (let i = x0 + 2; i < x0 + TW - 2; i++) if ((i + y * 2) % 4 === 0) g.set(i, y, "·", "5");
    g.text(x0, TY + 14, "╞" + "═".repeat(TW - 2) + "╡", "7");
    g.text(x0 + 3, TY + 15, "│ │ │", "6");
  };
  return (t) => {
    g.clear();
    const clock = 12 * 3600 + 34 * 60 + 52 + Math.floor(t);
    const hh = Math.floor(clock / 3600) % 24, mm = Math.floor(clock / 60) % 60, ss = clock % 60;
    const digs = [Math.floor(hh / 10), hh % 10, Math.floor(mm / 10), mm % 10, Math.floor(ss / 10), ss % 10];
    const frac = t - Math.floor(t);
    const sweep = ss % 10 === 0 && frac < 0.85;
    for (let k = 0; k < 6; k++) {
      const x0 = xs[k];
      tube(x0);
      const ox = x0 + 2, oy = TY + 3;
            let d = digs[k];
      if (sweep) d = (d + 1 + Math.floor(frac * 26) + k) % 10;
      // glow halo then the lit wire
      for (const [cx, cy] of cells[d]) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const gx = ox + cx + dx, gy = oy + cy + dy;
        if (g.get(gx, gy) === "·" || g.get(gx, gy) === " ") g.set(gx, gy, "░", "3");
      }
      for (const [cx, cy, ch] of cells[d]) g.set(ox + cx, oy + cy, ch, cy === 0 || ch === "─" ? "0" : "1");
      // colons between pairs
      if (k === 1 || k === 3) {
        const cx = x0 + TW + Math.floor(COLON / 2) + 1, lit = frac < 0.5;
        g.set(cx, TY + 6, "●", lit ? "1" : "3"); g.set(cx, TY + 10, "●", lit ? "1" : "3");
      }
    }
    // wooden base
    for (let x = 2; x < cols - 2; x++) { g.set(x, TY + 17, "▄", "a"); g.set(x, TY + 18, (x % 9) ? "█" : "▓", "9"); g.set(x, TY + 19, "▀", "b"); }
    g.text(4, TY + 18, "●", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"odometer-counter":()=>{
/* odometer-counter: rolling digit wheels counting up, each carry rolling the next wheel over. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "odometer-counter",
  name: "Odometer Counter",
  category: "lettering",
  note: "Six rolling digit wheels count up like a car odometer, every carry turning the next wheel over.",
  tags: ["counter", "odometer", "numbers", "dashboard", "stats"],
  cols: 62, rows: 14, fps: 30,
  palette: palette(["#f0f3f6", "#a8b1bb", "#5c6570", "#30363d", "#ff7b72", "#a8483f", "#5e2a26", "#8b949e", "#ffa657"]),
};

const N = 6, W = 8;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const X0 = 4, Y0 = 2;   // window rows Y0+1 .. Y0+7
  const shadeW = ["2", "1", "0", "0", "0", "1", "2"], shadeR = ["6", "5", "4", "4", "4", "5", "6"];
  return (t) => {
    g.clear();
    const v = 199970 + t * 1.6;
    g.box(X0 - 1, Y0, N * W + 1, 9, "heavy", "3");
    for (let k = 1; k < N; k++) {
      const x = X0 - 1 + k * W;
      g.set(x, Y0, "┳", "3"); g.set(x, Y0 + 8, "┻", "3");
      for (let y = Y0 + 1; y < Y0 + 8; y++) g.set(x, y, "┃", "3");
    }
    for (let k = 0; k < N; k++) {
      const place = N - 1 - k;                     // 0 = units, rightmost
      const p10 = Math.pow(10, place);
      const base = Math.floor(v / p10) % 10;
      let pos;
      if (place === 0) pos = v % 10;
      else { const f = (v % p10) - (p10 - 1); pos = base + (f > 0 ? f : 0); }
      const red = place === 0;
      const xw = X0 + k * W + 1;
      for (let r = 0; r < 7; r++) {
        const P = pos * 6 + (r - 1);
        const cell = Math.floor(P), d = ((Math.floor(cell / 6) % 10) + 10) % 10, gr = ((cell % 6) + 6) % 6;
        if (gr === 5) continue;
        const row = glyph(String(d))[gr];
        for (let i = 0; i < 5; i++) if (row[i] === "#") g.set(xw + i, Y0 + 1 + r, r === 0 || r === 6 ? "▓" : "█", red ? shadeR[r] : shadeW[r]);
      }
    }
    g.text(X0 + N * W + 1, Y0 + 7, "km", "7");
    const trip = (412.3 + t * 0.16).toFixed(1);
    g.text(X0 - 1, Y0 + 10, "TOTAL", "7");
    g.text(X0 + 7, Y0 + 10, "TRIP " + trip.padStart(6) + " km", "8");
    const sp = 96 + Math.round(Math.sin(t * 0.7) * 3);
    g.text(X0 + N * W - 10, Y0 + 10, `${sp} km/h`, "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"particle-rain-word":()=>{
/* particle-rain-word: grains rain down and pile up into a big word, then pour away to make room for the next. */
const { Grid, palette, gradient, rng }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const WORDS = ["HELLO", "BUILD", "MAGIC"];
const PER = 8, G = 70;
const COLS = gradient(["#ffd166", "#ff8c5a", "#ff5a8a", "#a46bff", "#5a8cff"], 14);

const meta = {
  slug: "particle-rain-word",
  name: "Particle Rain Lettering",
  category: "lettering",
  note: "Bright grains rain from the top and pile up into a big block word, hold for a beat, then pour off the bottom for the next word.",
  tags: ["particles", "title", "hero", "intro", "letters"],
  cols: 100, rows: 26, fps: 30,
  palette: palette([...COLS, "#fff6dc", "#3a3550", "#24202f"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const words = WORDS.map((w, wi) => {
    const M = textMask(w, 3, 2, 3);
    const x0 = Math.floor((cols - M.w) / 2), y0 = 6;
    const R = rng(11 + wi * 7);
    const parts = [];
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.at(x, y)) {
      const ty = y0 + y, from = -1 - R() * 14;
      const land = ((M.h - 1 - y) / M.h) * 3.2 + R() * 1.1 + (x / M.w) * 0.4;
      const fall = Math.sqrt((2 * (ty - from)) / G);
      parts.push({ x: x0 + x, ty, from, t0: land - fall, land, out: 5.6 + R() * 1.3 + ((M.h - y) / M.h) * 0.3, co: KEYS7(Math.floor(((x0 + x) / cols) * 13 + (y / M.h) * 3)) });
    }
    return parts;
  });
  const flood = rng(5), drift = [];
  for (let i = 0; i < 70; i++) drift.push([flood() * cols, flood() * 40, 6 + flood() * 10]);
  return (t) => {
    g.clear();
    const cyc = ((t % (PER * WORDS.length)) + PER * WORDS.length) % (PER * WORDS.length);
    const wi = Math.floor(cyc / PER), lt = cyc - wi * PER;
    // faint background drizzle of stray grains
    for (const [x, o, v] of drift) {
      const y = ((o + t * v) % (rows + 6)) - 3;
      g.set(x, y, "·", "f");
    }
    // floor
    g.hline(0, cols - 1, rows - 2, "▁", "g");
    for (const p of words[wi]) {
      if (lt < p.t0) continue;
      if (lt < p.land) {
        const dt = lt - p.t0, y = p.from + 0.5 * G * dt * dt;
        g.set(p.x, y, "•", "e");
        if (dt > 0.12) g.set(p.x, y - 1, "│", p.co);
      } else if (lt < p.out) {
        const age = lt - p.land;
        g.set(p.x, p.ty, age < 0.12 ? "▓" : "█", age < 0.12 ? "e" : p.co);
      } else {
        const dt = lt - p.out, y = p.ty + 0.5 * G * dt * dt;
        if (y < rows - 2) { g.set(p.x, y, "█", p.co); if (dt > 0.1) g.set(p.x, y - 1, "▒", p.co); }
        else if (y < rows + 3) g.set(p.x + ((p.ty * 7 + p.x) % 3) - 1, rows - 2, "▄", p.co);
      }
    }
    return g.frame();
  };
}
function KEYS7(i) { return "0123456789abcd"[Math.max(0, Math.min(13, i))]; }

return {meta,create:makeArtwork};
},
"pen-stroke-word":()=>{
/* pen-stroke-word: a fountain pen writes a big word stroke by stroke on lined paper, then the page turns. */
const { Grid, palette, rng }=lib_kit;

/* Single stroke font on a 4 by 6 box (y grows down), drawn fresh for this piece. */
function arc(cx, cy, rx, ry, a0, a1, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return out;
}
const STROKES = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.9, 3.6], [3.1, 3.6]]],
  B: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.5, 1.4, 1.5, -90, 90), [0, 3]], [[0, 3], [2.6, 3], ...arc(2.6, 4.5, 1.4, 1.5, -90, 90), [0, 6]]],
  C: [arc(2.2, 3, 2.2, 3, -40, -320, 18)],
  D: [[[0, 6], [0, 0], [1.6, 0], ...arc(1.6, 3, 2.4, 3, -90, 90, 16), [0, 6]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[...arc(2.1, 3, 2.1, 3, -40, -360, 18), [2.3, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]], [[0.8, 0], [3.2, 0]], [[0.8, 6], [3.2, 6]]],
  J: [[[4, 0], [4, 4], ...arc(2, 4, 2, 2, 0, 160)]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.8]], [[1.4, 2.6], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3.6], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [arc(2, 3, 2, 3, -90, 270, 22)],
  P: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.6, 1.6, 1.6, -90, 90), [0, 3.2]]],
  R: [[[0, 6], [0, 0], [2.4, 0], ...arc(2.4, 1.5, 1.6, 1.5, -90, 90), [0, 3]], [[1.8, 3], [4, 6]]],
  S: [[...arc(2, 1.5, 2, 1.5, -15, -270, 12), ...arc(2, 4.5, 2, 1.5, -90, 165, 12)]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 4], ...arc(2, 4, 2, 2, 180, 0), [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.4], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3]], [[4, 0], [2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
};
/* Lay a word out as a list of strokes in font units, letters `adv` units apart. */
function wordStrokes(word, adv = 5.6) {
  const out = [];
  [...word].forEach((c, k) => { for (const s of STROKES[c] || []) out.push(s.map(([x, y]) => [x + k * adv, y])); });
  return out;
}

const meta = {
  slug: "pen-stroke-word",
  name: "Fountain Pen Lettering",
  category: "lettering",
  note: "A fountain pen draws a big word stroke by stroke in wet blue ink on ruled paper, then the page turns for the next word.",
  tags: ["handwriting", "pen", "ink", "hero", "letters", "signature"],
  cols: 96, rows: 26, fps: 30,
  palette: palette(["#f3ecd9", "#e8dfc6", "#c9d3e3", "#e7a7a0", "#1d3f8f", "#2f5fc4", "#6e8fd8", "#2a2a2a", "#c9a24a", "#8a7a5a", "#d2c6a8"]),
};

const WORDS = ["HELLO", "WRITE", "MAGIC"];
const SX = 3.2, SY = 2.05, SPEED = 13, HOLD = 1.8, TURN = 0.9;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const plans = WORDS.map((w) => {
    const strokes = wordStrokes(w, 5.7);
    const span = (w.length - 1) * 5.7 + 4;
    const ox = (cols - span * SX) / 2, oy = 5;
    const pts = [];
    let time = 0, last = null;
    for (const s of strokes) {
      if (last) time += Math.hypot(s[0][0] - last[0], s[0][1] - last[1]) / (SPEED * 2.5) + 0.12;
      for (let i = 0; i < s.length - 1; i++) {
        const [ax, ay] = s[i], [bx, by] = s[i + 1];
        const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L * 8));
        for (let k = 0; k < n; k++) {
          const f = k / n;
          pts.push([ox + (ax + (bx - ax) * f) * SX, oy + (ay + (by - ay) * f) * SY, time + (L * f) / SPEED]);
        }
        time += L / SPEED;
      }
      last = s[s.length - 1];
      pts.push([ox + last[0] * SX, oy + last[1] * SY, time]);
    }
    return { pts, dur: time };
  });
  const per = plans.map((p) => p.dur + HOLD + TURN);
  const total = per.reduce((a, b) => a + b, 0);
  const R = rng(3), fibres = [];
  for (let i = 0; i < 40; i++) fibres.push([Math.floor(R() * cols), Math.floor(R() * rows)]);
  const page = (turnX) => {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (x < turnX) continue;
      const ruled = (y - 3) % 4 === 0 && y > 2;
      g.set(x, y, "█", ruled ? "2" : "0");
    }
    for (const [x, y] of fibres) if (x >= turnX && g.get(x, y) === "█") g.set(x, y, "▓", "1");
    if (turnX <= 6) for (let y = 0; y < rows; y++) g.set(6, y, "│", "3");
  };
  return (t) => {
    g.clear();
    let c = ((t % total) + total) % total, wi = 0;
    while (c >= per[wi]) { c -= per[wi]; wi++; }
    const P = plans[wi];
    const turning = c > P.dur + HOLD;
    const tx = turning ? Math.floor(((c - P.dur - HOLD) / TURN) * (cols + 10)) - 10 : -1;
    // the fresh page underneath, then the written page sliding off to the left as it turns
    page(-1);
    if (turning) {
      const nx = cols - tx; // the old page's right edge
      for (let y = 0; y < rows; y++) for (let x = Math.max(0, nx); x < Math.min(cols, nx + 3); x++) g.set(x, y, x === nx ? "▌" : "░", "a");
    }
    const lim = turning ? cols - tx : cols;
    let tip = null;
    for (const [x, y, pt] of P.pts) {
      if (pt > c) { break; }
      if (x >= lim) continue;
      const wet = c - pt < 0.5 && !turning;
      g.set(x, y, "█", wet ? "5" : "4");
      if (x + 1 < lim) g.set(x + 1, y, "█", wet ? "5" : "4");
      tip = [x, y];
    }
    if (c < P.dur && tip) {
      const [x, y] = tip;
      g.set(x + 1, y - 1, "╱", "8");
      g.text(x + 2, y - 2, "╱▓", "7");
      g.text(x + 3, y - 3, "╱▓▓", "7");
      g.text(x + 5, y - 4, "▓▓", "7");
      g.text(x + 6, y - 5, "▓▓", "8");
      g.text(x + 7, y - 6, "▓", "7");
      g.set(x, y, "●", "6");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"perspective-crawl":()=>{
/* perspective-crawl: an opening text crawl of block letters receding into space toward a vanishing point over a starfield. */
const { Grid, palette, gradient, KEYS, rng, clamp }=lib_kit;

/* 5x5 block font, drawn for this piece. */
const FONT = {
  A: ".###.|#...#|#####|#...#|#...#", B: "####.|#...#|####.|#...#|####.", C: ".####|#....|#....|#....|.####",
  D: "####.|#...#|#...#|#...#|####.", E: "#####|#....|####.|#....|#####", F: "#####|#....|####.|#....|#....",
  G: ".####|#....|#..##|#...#|.####", H: "#...#|#...#|#####|#...#|#...#", I: "#####|..#..|..#..|..#..|#####",
  J: "..###|....#|....#|#...#|.###.", K: "#...#|#..#.|###..|#..#.|#...#", L: "#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#...#|#...#", N: "#...#|##..#|#.#.#|#..##|#...#", O: ".###.|#...#|#...#|#...#|.###.",
  P: "####.|#...#|####.|#....|#....", Q: ".###.|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|####.|#..#.|#...#",
  S: ".####|#....|.###.|....#|####.", T: "#####|..#..|..#..|..#..|..#..", U: "#...#|#...#|#...#|#...#|.###.",
  V: "#...#|#...#|#...#|.#.#.|..#..", W: "#...#|#...#|#.#.#|##.##|#...#", X: "#...#|.#.#.|..#..|.#.#.|#...#",
  Y: "#...#|.#.#.|..#..|..#..|..#..", Z: "#####|...#.|..#..|.#...|#####",
  ".": ".....|.....|.....|.....|..#..", ",": ".....|.....|.....|..#..|.#...", "'": "..#..|..#..|.....|.....|.....",
  "-": ".....|.....|.###.|.....|.....", " ": ".....|.....|.....|.....|.....",
};

const TEXT = [
  "CHAPTER FOUR", "", "THE QUIET", "ORBIT", "", "",
  "IT IS A TIME", "OF LONG", "NIGHTS ON", "THE OUTER", "COLONIES.", "",
  "A SMALL CREW", "OF MAPMAKERS", "HAS FOUND A", "SIGNAL IN", "THE STATIC", "OF A DYING", "STAR.", "",
  "NOBODY KNOWS", "WHO SENT IT,", "OR WHY IT", "SOUNDS LIKE", "A LULLABY.", "",
  "WITH FUEL", "FOR ONE", "CROSSING AND", "A CAT THAT", "REFUSES TO", "STAY BEHIND,", "THEY SET OUT", "FOR THE EDGE", "OF THE MAP.",
  "", "", "", "", "", "", "",
];

const YEL = gradient(["#2a220c", "#6b5418", "#c9a233", "#ffe066", "#fff4b8"], 9);
const meta = {
  slug: "perspective-crawl",
  name: "Perspective Text Crawl",
  category: "lettering",
  note: "An opening text crawl of block letters slides away from the viewer toward a vanishing point, shrinking and dimming over a field of stars.",
  tags: ["crawl", "space", "intro", "hero", "film", "text"],
  cols: 96, rows: 34, fps: 30,
  palette: palette([...YEL, "#c9d1d9", "#5c6470", "#2b3240"]), // 0-8 text, 9 star, a dim star, b faint star
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LW = 12 * 6, LH = 7;
  const BW = LW, BH = TEXT.length * LH;
  const bmp = new Uint8Array(BW * BH);
  TEXT.forEach((line, li) => {
    const x0 = Math.floor((12 - line.length) / 2) * 6 + (line.length % 2 ? 3 : 0);
    [...line].forEach((c, k) => {
      const gl = (FONT[c] || FONT[" "]).split("|");
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") {
        const x = x0 + k * 6 + i, y = li * LH + 1 + j;
        if (x >= 0 && x < BW) bmp[x + y * BW] = 1;
      }
    });
  });
  const r = rng(42);
  const stars = [];
  for (let i = 0; i < 120; i++) stars.push([Math.floor(r() * cols), Math.floor(r() * rows), r()]);
  const HY = 1.5, N = rows - HY, cx = cols / 2, B = BW / (cols * 0.92);
  const ZMAX = 8;
  const sample = (bx, by) => {
    if (bx < 0 || bx >= BW) return 0;
    const yy = ((Math.floor(by) % BH) + BH) % BH;
    return bmp[Math.floor(bx) + yy * BW];
  };
  return (t) => {
    g.clear();
    for (const [x, y, b] of stars) g.set(x, y, b > 0.85 ? "+" : b > 0.5 ? "·" : ".", b > 0.85 ? "9" : b > 0.5 ? "a" : "b");
    const S = t * 3.2 + BH * 0.18;
    for (let y = Math.ceil(HY); y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let cov = 0, zc = 0;
        for (let sy = 0; sy < 2; sy++) {
          const d = (y + 0.25 + sy * 0.5 - HY) / N;
          const z = 1 / d;
          if (z > ZMAX) continue;
          zc = z;
          const by = S - N * 0.85 * (z - 1);
          for (let sx = 0; sx < 2; sx++) {
            const bx = BW / 2 + (x + 0.25 + sx * 0.5 - cx) * z * B;
            cov += sample(bx, by);
          }
        }
        if (!cov) continue;
        const ch = zc < 2.6 ? (cov >= 2 ? "█" : "▒") : cov >= 4 ? "█" : cov === 3 ? "▓" : cov === 2 ? "▒" : "░";
        const lvl = clamp(1.08 - (zc - 1) / (ZMAX - 1.5));
        g.set(x, y, ch, KEYS[Math.max(0, Math.min(8, Math.round(lvl * 8)))]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"quote-of-the-day":()=>{
/* quote-of-the-day: a card that rotates original quotes, sliding the old one up and out as the next arrives. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "quote-of-the-day",
  name: "Quote Of The Day",
  category: "lettering",
  note: "A card rotates through original quotes, each sliding up and out as the next one rises into place, with page dots and a timer bar.",
  tags: ["quote", "inspiration", "widget", "readme", "card", "text"],
  cols: 68, rows: 17, fps: 24,
  // 0 quote, 1 muted, 2 frame, 3 accent marks, 4 source, 5 timer, 6 dim
  palette: palette(["#f0f3f6", "#8b949e", "#30363d", "#d2a8ff", "#ffa657", "#7ee787", "#484f58"]),
};

const QUOTES = [
  ["The shortest way through a hard week is one small finished thing at a time.", "from a sticky note on a fridge"],
  ["Leave the campsite, the codebase and the conversation a little better than you found them.", "a trail guide's habit"],
  ["Most doors you are waiting at are not locked. They are just heavy.", "overheard at a bus stop"],
  ["Rest is not the opposite of work. It is the part where the work sinks in.", "written on a cafe chalkboard"],
  ["Nobody remembers the draft. Everybody remembers that you shipped.", "margin note, page 41"],
];
const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];
const PER = 6.5, SLIDE = 0.7;

function wrap(s, w) {
  const out = []; let l = "";
  for (const wd of s.split(" ")) { if (l && (l + " " + wd).length > w) { out.push(l); l = wd; } else l = l ? l + " " + wd : wd; }
  if (l) out.push(l);
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = 46, IX = 13;
  const blocks = QUOTES.map(([q, src]) => ({ lines: wrap(q, W), src: "· " + src }));
  const TOP = 4, BOT = rows - 5;               // content window
  const drawQuote = (b, dy) => {
    const h = b.lines.length + 2;
    const y0 = Math.floor((TOP + BOT - h) / 2) + 1 + dy;
    b.lines.forEach((l, i) => { const y = y0 + i; if (y >= TOP && y <= BOT) g.text(IX, y, l, "0"); });
    const sy = y0 + b.lines.length + 1;
    if (sy >= TOP && sy <= BOT) g.text(IX, sy, b.src, "4");
    // opening mark beside the first line
    if (y0 >= TOP && y0 + 1 <= BOT) { g.text(5, y0, "▄▖▄▖", "3"); g.text(5, y0 + 1, "▐▘▐▘", "3"); }
  };
  return (t) => {
    g.clear();
    const cyc = PER * QUOTES.length;
    const lt = ((t % cyc) + cyc) % cyc;
    const qi = Math.floor(lt / PER), st = lt - qi * PER;
    g.box(0, 0, cols, rows, "round", "2");
    g.text(3, 1, "QUOTE OF THE DAY", "3");
    const day = `${DAYS[qi]}  ·  no. ${String(212 + qi)}`;
    g.text(cols - 3 - day.length, 1, day, "1");
    g.hline(1, cols - 2, 2, "─", "2");
    // slide: previous quote moves up and out while this one rises in
    const span = BOT - TOP + 2;
    if (st < SLIDE) {
      const e = st / SLIDE, k = e * e * (3 - 2 * e);
      drawQuote(blocks[(qi + QUOTES.length - 1) % QUOTES.length], -Math.round(k * span));
      drawQuote(blocks[qi], Math.round((1 - k) * span));
    } else drawQuote(blocks[qi], 0);
    g.hline(1, cols - 2, rows - 4, "─", "2");
    // page dots and the timer to the next quote
    const dots = QUOTES.map((_, i) => (i === qi ? "●" : "○")).join(" ");
    g.text(3, rows - 2, dots, "3");
    const bw = 24, k = Math.round((st / PER) * bw);
    const bx = cols - 3 - bw;
    g.text(bx - 6, rows - 2, "next", "1");
    g.text(bx, rows - 2, "━".repeat(k), "5");
    g.text(bx + k, rows - 2, "─".repeat(bw - k), "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rain-formed-word":()=>{
/* rain-formed-word: a downpour where the drops falling through a hidden word glow, so the word is written in rain. */
const { Grid, palette, rng }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "rain-formed-word",
  name: "Written in Rain",
  category: "lettering",
  note: "A steady downpour where every drop passing through a hidden word lights up, so the word appears written in falling rain.",
  tags: ["rain", "weather", "hero", "wallpaper", "letters", "moody"],
  cols: 100, rows: 30, fps: 30,
  palette: palette(["#e8fbff", "#9fe6ff", "#4fc3f7", "#2b7fb8", "#1a4a6e", "#12324a", "#2a3a48", "#3e5566", "#0e1a24"]),
};

const WORDS = ["RAIN", "CALM", "DRIFT"], PER = 7;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const masks = WORDS.map((w) => {
    const M = textMask(w, 3, 3, 4);
    return { M, x0: Math.floor((cols - M.w) / 2), y0: 3 };
  });
  const R = rng(4), drops = [];
  for (let x = 0; x < cols; x++) for (let k = 0; k < 7; k++) drops.push([x, R() * 60, 26 + R() * 14, 3 + Math.floor(R() * 4)]);
  return (t) => {
    g.clear();
    const n = WORDS.length, cyc = ((t % (PER * n)) + PER * n) % (PER * n);
    const wi = Math.floor(cyc / PER), lt = cyc - wi * PER;
    const { M, x0, y0 } = masks[wi];
    // the word fades in and out by how many of its drops are lit
    const vis = Math.min(1, lt / 1.2, (PER - lt) / 1.2);
    const groundY = rows - 2;
    g.hline(0, cols - 1, rows - 1, "▀", "6");
    for (let y = y0; y < y0 + M.h; y++) for (let x = x0; x < x0 + M.w; x++)
      if (M.at(x - x0, y - y0) && ((x * 13 + y * 7) % 100) / 100 < vis) g.set(x, y, "╎", "3");
    for (const [x, off, v, len] of drops) {
      const head = ((off + t * v) % (groundY + 10)) - 6;
      for (let k = 0; k < len; k++) {
        const y = Math.floor(head) - k;
        if (y < 0 || y >= groundY) continue;
        const inside = M.at(x - x0, y - y0) && ((x * 13 + y * 7 + k) % 100) / 100 < vis;
        if (inside) g.set(x, y, k === 0 ? "█" : k < 2 ? "▓" : "│", k === 0 ? "0" : k < 2 ? "1" : "2");
        else if ((x + k) % 2 === 0) g.set(x, y, k === 0 ? "╷" : "│", k === 0 ? "4" : "5");
      }
      if (head >= groundY && head < groundY + 1.2) {
        const lit = M.at(x - x0, groundY - 1 - y0) && vis > 0.5;
        g.set(x - 1, groundY, "‚".replace("‚", ","), lit ? "1" : "7");
        g.set(x + 1, groundY, "'", lit ? "1" : "7");
        g.set(x, groundY, "o", lit ? "1" : "7");
      }
    }
    // puddle reflection of the word on the ground row
    for (let x = 0; x < cols; x++) {
      if (g.get(x, groundY) === " ") g.set(x, groundY, "▁", "8");
      if (M.at(x - x0, M.h - 1) && vis > 0.3 && (x + Math.floor(t * 6)) % 3) g.set(x, rows - 1, "▀", "3");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rainbow-text":()=>{
/* rainbow-text: chunky block letters with a rainbow gradient sweeping across them. */
const { Grid, palette, hsl }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const HUES = Array.from({ length: 18 }, (_, i) => hsl(i * 20, 90, 62));
const meta = {
  slug: "rainbow-text",
  name: "Rainbow Text",
  category: "lettering",
  note: "Chunky block letters with a full rainbow gradient sweeping across them and a bright glint passing through.",
  tags: ["rainbow", "text", "hero", "banner", "colorful"],
  cols: 70, rows: 25, fps: 30,
  palette: palette([...HUES, "#ffffff", "#2a2a35"]),   // 0-h hues, i white, j shadow
};

const LINES = ["HELLO", "WORLD"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const KEYSET = "0123456789abcdefgh";
  // pixel mask at 2x2 per font pixel
  const mask = new Uint8Array(cols * rows);
  LINES.forEach((s, li) => {
    const w = s.length * 12 - 2, x0 = Math.floor((cols - w) / 2), y0 = 2 + li * 12;
    [...s].forEach((c, k) => {
      const gl = glyph(c);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
        for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) mask[x0 + (k * 6 + i) * 2 + u + (y0 + j * 2 + v) * cols] = 1;
    });
  });
  return (t) => {
    g.clear();
    const glint = ((t * 0.45) % 1.6) * (cols + rows * 2) - rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = x + y * cols;
      if (mask[i]) {
        const h = Math.floor(((x + y * 1.4) / 64 - t * 0.35) * 18);
        const k = KEYSET[((h % 18) + 18) % 18];
        const d = Math.abs(x + y * 2 - glint);
        if (d < 1.5) g.set(x, y, "█", "i");
        else if (d < 3.5) g.set(x, y, "▓", "i");
        else {
          const edge = !mask[i + cols] || !mask[i + 1];
          g.set(x, y, edge ? "▓" : "█", k);
        }
      } else if (x > 0 && y > 0 && mask[i - cols - 1]) g.set(x, y, "░", "j");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ransom-note-letters":()=>{
/* ransom-note-letters: cut out magazine letters in clashing styles that keep getting swapped for new clippings. */
const { Grid, palette, rng }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "ransom-note-letters",
  name: "Ransom Note Cutouts",
  category: "lettering",
  note: "Big letters cut from magazines in clashing colours and sizes, taped on a desk, each one flipping over now and then for a fresh clipping.",
  tags: ["collage", "magazine", "cutout", "hero", "letters", "playful"],
  cols: 96, rows: 28, fps: 24,
  palette: palette(["#ece6d8", "#1b1b1b", "#f2d16b", "#d94b4b", "#ffffff", "#262626", "#4a7fd9", "#fff2a8", "#bdb8aa", "#7ee787", "#16341f", "#ff8fc7", "#3a2b1f", "#2e2218", "#d8cfa8"]),
};

// scrap colour, letter colour
const STYLES = [["0", "1"], ["2", "1"], ["3", "4"], ["5", "4"], ["6", "7"], ["8", "1"], ["9", "a"], ["b", "1"], ["4", "3"]];
const LINES = ["HELLO", "WORLD"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const slots = [];
  LINES.forEach((w, li) => [...w].forEach((ch, k) => {
    const R = rng(100 + li * 10 + k);
    slots.push({ ch, cx: Math.floor(cols / 2 + (k - (w.length - 1) / 2) * 18), cy: 7 + li * 13, per: 2.6 + R() * 2.6, off: R() * 5, seed: li * 10 + k });
  }));
  const look = (s, gen) => {
    const R = rng(s.seed * 97 + gen * 13 + 1);
    const st = STYLES[Math.floor(R() * STYLES.length)];
    const sx = R() < 0.5 ? 2 : R() < 0.5 ? 3 : 1, bold = R() < 0.4;
    return { st, sx, bold, padX: 1 + Math.floor(R() * 2), padY: R() < 0.5 ? 1 : 2, dy: Math.floor(R() * 3) - 1, dx: Math.floor(R() * 3) - 1, tape: R() < 0.6, seed: Math.floor(R() * 1e6) };
  };
  const hj = (a, b) => ((a * 2654435761) ^ (b * 40503)) >>> 0;
  const drawScrap = (s, L, squash) => {
    const lw = 5 * L.sx + (L.bold ? 1 : 0), w = lw + L.padX * 2, h = 7 + L.padY * 2;
    const x0 = s.cx - Math.floor(w / 2) + L.dx, y0 = s.cy - Math.floor(h / 2) + L.dy;
    const gl = glyph7(s.ch);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const fx = (x - w / 2) * squash + w / 2;
      if (Math.abs(x - w / 2) > (w / 2) * squash) continue;
      const gx = x0 + x, gy = y0 + y;
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const hh = hj(L.seed + x, y) % 7;
      if (edge && hh === 0) continue; // ragged scissor edge
      let ch = edge && hh < 3 ? (y === 0 ? "▄" : y === h - 1 ? "▀" : x === 0 ? "▐" : "▌") : "█", co = L.st[0];
      const lx = Math.floor((fx - L.padX) / L.sx), ly = y - L.padY;
      const lx2 = Math.floor((fx - L.padX - 1) / L.sx);
      const inL = (i) => i >= 0 && i < 5 && ly >= 0 && ly < 7 && gl[ly][i] === "#";
      if (inL(lx) || (L.bold && inL(lx2))) { ch = "█"; co = L.st[1]; }
      g.set(gx, gy, ch, co);
    }
    if (L.tape && squash > 0.9) g.text(x0 + Math.floor(w / 2) - 2, y0 - 1, "▒▒▒▒", "e");
    // drop shadow
    for (let y = 1; y <= h; y++) if (g.get(x0 + w, y0 + y) !== "█" || true) g.set(x0 + Math.round(w / 2 + (w / 2) * squash), y0 + y, "▓", "d");
  };
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.set(x, y, (x * 3 + y * 7) % 11 === 0 ? "▓" : "█", (x + y * 5) % 13 === 0 ? "d" : "c");
    for (const s of slots) {
      const p = (t + s.off) / s.per, gen = Math.floor(p), f = p - gen;
      const FL = 0.09;
      if (f < FL) {
        const u = f / FL;
        const L = u < 0.5 ? look(s, gen - 1) : look(s, gen);
        drawScrap(s, L, Math.max(0.08, Math.abs(Math.cos(u * Math.PI))));
      } else drawScrap(s, look(s, gen), 1);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"robot-sign-crew":()=>{
/* robot-sign-crew: a squad of little drones carries blocks from a depot and builds a sign, then takes it apart. */
const { Grid, palette }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "robot-sign-crew",
  name: "Drone Sign Crew",
  category: "lettering",
  note: "A crew of tiny drones ferries blocks from a depot to build a big OPEN sign on a blueprint, then carries it all back.",
  tags: ["robots", "drones", "build", "hero", "letters", "construction"],
  cols: 92, rows: 30, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#1c3a5e", "#3d6fa8", "#ffa657", "#ffd166", "#7ee787", "#ff7b72", "#5c4a2e", "#a07a44"]),
};

const N = 9, D = 1.15, HOLD = 2.4;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = "OPEN", PX = 4, PY = 2, GAP = 1;
  const pw = W.length * (5 * PX + PX * GAP) - PX * GAP;
  const X0 = Math.floor((cols - pw) / 2), Y0 = 3;
  const blocks = [];
  [...W].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") blocks.push([X0 + (k * 6 + i) * PX, Y0 + j * PY, j, k]);
  });
  // bottom rows first, alternating from the middle out so the crew spreads
  blocks.sort((a, b) => b[1] - a[1] || Math.abs(a[0] - cols / 2) - Math.abs(b[0] - cols / 2));
  const depots = [[10, rows - 4], [cols - 13, rows - 4]];
  const B = Math.ceil(blocks.length / N) * D + 0.4;
  const CYC = 2 * B + 2 * HOLD;
  const placedAt = blocks.map((_, k) => Math.floor(k / N) * D + D / 2);
  return (t) => {
    g.clear();
    const c = ((t % CYC) + CYC) % CYC;
    // timeline time: build forward, hold, play backward, hold empty
    const s = c < B ? c : c < B + HOLD ? B : c < 2 * B + HOLD ? 2 * B + HOLD - c : 0;
    const lit = c >= B && c < B + HOLD;
    // blueprint grid and target pixels
    for (let y = 1; y < rows - 4; y += 2) for (let x = 1; x < cols - 1; x += 4) g.set(x, y, "·", "2");
    for (const [x, y] of blocks) { g.text(x, y, "░░░░".slice(0, PX), "3"); g.text(x, y + 1, "░░░░".slice(0, PX), "3"); }
    // ground and depots with crates
    g.hline(0, cols - 1, rows - 2, "▀", "9");
    g.hline(0, cols - 1, rows - 1, "▒", "9");
    depots.forEach(([dx, dy], di) => {
      g.text(dx - 2, dy + 1, "╘════════╛", "1");
      const left = blocks.length - blocks.filter((_, k) => s >= placedAt[k]).length;
      const h = Math.min(3, Math.ceil((left / blocks.length) * 3 + 0.01) * (left > 0 ? 1 : 0));
      for (let r = 0; r < h; r++) g.text(dx - 1, dy - r, "▓▓▓▓ ▓▓▓".slice(0, 8), "a");
      g.text(dx - 1, dy + 2 > rows - 1 ? rows - 1 : dy + 2, di ? "DEPOT B" : "DEPOT A", "1");
    });
    // placed blocks
    blocks.forEach(([x, y], k) => {
      if (s < placedAt[k]) return;
      const fresh = s - placedAt[k] < 0.25 && !lit;
      const co = lit ? "6" : fresh ? "0" : "5";
      g.text(x, y, "████".slice(0, PX), co);
      g.text(x, y + 1, "████".slice(0, PX), co);
    });
    // drones
    for (let r = 0; r < N; r++) {
      const job = Math.floor(s / D) * N + r;
      const u = (s % D) / D;
      const k = Math.min(job, blocks.length - 1);
      const active = job < blocks.length && s < B - 0.3;
      const [dx, dy] = depots[r % 2];
      const home = [dx + 3 + ((r >> 1) % 3) * 2 - 2, dy - 4 - (r % 3)];
      let x, y, carry = false;
      if (!active) { x = home[0] + Math.sin(t * 2 + r) * 1; y = home[1] - 1 + Math.sin(t * 3 + r * 2) * 0.6; }
      else {
        const [bx, by] = blocks[k];
        const a = u < 0.5 ? u * 2 : (1 - u) * 2;
        const e = a * a * (3 - 2 * a);
        x = home[0] + (bx + 1 - home[0]) * e;
        y = home[1] + (by - 3 - home[1]) * e - Math.sin(Math.PI * e) * 5;
        carry = u < 0.5;
        if (c >= B + HOLD) carry = !carry; // taking blocks home on the way back
      }
      x = Math.round(x); y = Math.round(y);
      const blade = Math.floor(t * 20 + r) % 2 ? "═╦═" : "─┬─";
      g.text(x - 1, y, blade, "1");
      g.text(x - 1, y + 1, "[", "1"); g.set(x, y + 1, "●", r % 3 === 0 ? "7" : r % 3 === 1 ? "8" : "6"); g.set(x + 1, y + 1, "]", "1");
      if (carry && active) { g.text(x - 1, y + 2, "▓▓▓▓".slice(0, PX), "5"); }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"slot-reel-letters":()=>{
/* slot-reel-letters: a slot machine whose five letter reels spin and land one by one on a word. */
const { Grid, palette }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "slot-reel-letters",
  name: "Letter Slot Reels",
  category: "lettering",
  note: "A lever pulls, five reels of big letters blur past and thunk to a stop one by one to spell a word, and coins rattle into the tray.",
  tags: ["slot machine", "reels", "casino", "hero", "letters", "spin"],
  cols: 90, rows: 30, fps: 30,
  palette: palette(["#fff8e6", "#d9cfb8", "#8a8270", "#2a2620", "#ff5a5f", "#a32a2e", "#ffd166", "#b38a2e", "#3a3f46", "#8b949e", "#1b1d22", "#7ee787"]),
};

const WORDS = ["MAGIC", "LUCKY", "HELLO"];
const PITCH = 9, WIN = 15, PER = 7.2;
const ALPHA = "QAZWSXEDCRFVTGBYHNUJMIKOLP";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // each reel's strip holds the letter it must land on for every word
  const strips = [0, 1, 2, 3, 4].map((r) => {
    const s = [...ALPHA.slice(r * 3, r * 3 + 12)];
    WORDS.forEach((w, k) => (s[k * 4 + (r % 2)] = w[r]));
    return s;
  });
  const targets = [0, 1, 2, 3, 4].map((r) => WORDS.map((_, k) => k * 4 + (r % 2)));
  const RW = 14, GAP = 2, X0 = Math.floor((cols - 6 - (5 * RW + 4 * GAP)) / 2), Y0 = 6;
  const back = (u) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
  return (t) => {
    g.clear();
    const n = WORDS.length, cyc = ((t % (PER * n)) + PER * n) % (PER * n);
    const wi = Math.floor(cyc / PER), lt = cyc - wi * PER;
    // cabinet
    g.box(X0 - 3, 1, 5 * RW + 4 * GAP + 6, rows - 2, "double", "7");
    g.fill(X0 - 2, 2, 5 * RW + 4 * GAP + 4, 3, "▓", "5");
    const title = "· SPELL IT ·";
    g.text(Math.floor(cols / 2 - title.length / 2) - 3, 3, title, "6");
    for (let r = 0; r < 5; r++) {
      const strip = strips[r], N = strip.length;
      const from = targets[r][(wi + n - 1) % n], to = targets[r][wi];
      const start = 0.45, stop = 2.0 + r * 0.5;
      const dist = 3 * N + ((to - from + N) % N);
      let pos = from, speed = 0;
      if (lt > start) {
        const u = Math.min(1, (lt - start) / (stop - start));
        pos = from + dist * back(u);
        speed = u < 1 ? dist * (1 - u) * 3 : 0;
      }
      const rx = X0 + r * (RW + GAP);
      g.box(rx - 1, Y0 - 1, RW + 2, WIN + 2, "heavy", "8");
      const blur = speed > 18;
      for (let y = 0; y < WIN; y++) {
        const s = pos * PITCH + (y - Math.floor(WIN / 2)) + 3;
        const li = (((Math.floor(s / PITCH)) % N) + N) % N, ry = ((s % PITCH) + PITCH) % PITCH;
        const dist = Math.abs(y - (WIN - 1) / 2) / ((WIN - 1) / 2);
        const shade = dist > 0.8 ? "2" : dist > 0.5 ? "1" : "0";
        for (let x = 0; x < RW; x++) g.set(rx + x, Y0 + y, dist > 0.8 ? "▒" : "█", shade);
        const fy = Math.floor(ry) - 1;
        if (fy < 0 || fy > 6) { if (Math.floor(ry) === PITCH - 1) g.hline(rx, rx + RW - 1, Y0 + y, "─", "2"); continue; }
        const gl = glyph7(strip[li]);
        for (let i = 0; i < 5; i++) if (gl[fy][i] === "#") g.text(rx + 2 + i * 2, Y0 + y, blur ? "▒▒" : "██", blur ? "9" : dist > 0.5 ? "5" : "4");
      }
    }
    // payline
    const py = Y0 + Math.floor(WIN / 2);
    g.set(X0 - 2, py, "►", "6"); g.set(X0 + 5 * RW + 4 * GAP + 1, py, "◄", "6");
    // lever
    const lx = X0 + 5 * RW + 4 * GAP + 4;
    const pull = lt < 0.45 ? Math.sin((lt / 0.45) * Math.PI) : 0;
    const top = Math.round(4 + pull * 9);
    for (let y = top + 1; y <= 14; y++) g.set(lx, y, "┃", "9");
    g.set(lx, top, "●", "4");
    g.text(lx - 1, 15, "▐█▌", "8");
    // coin tray and coins once every reel has stopped
    const ty = rows - 4;
    g.text(X0 + 20, ty + 1, "╰" + "─".repeat(32) + "╯", "7");
    const won = lt - 4.3;
    const msg = won > 0 ? "WINNER  ·  " + WORDS[wi] : "GOOD LUCK";
    g.text(Math.floor(cols / 2 - msg.length / 2) - 2, Y0 + WIN + 1, msg, won > 0 ? "b" : "9");
    if (won > 0) for (let k = 0; k < 14; k++) {
      const dt = won - k * 0.12;
      if (dt < 0) continue;
      const cx = X0 + 25 + ((k * 7) % 22), y = Y0 + WIN + 2 + dt * dt * 30;
      g.set(cx, Math.min(y, ty), y < ty ? "●" : "▄", "6");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"split-flap-board":()=>{
/* split-flap-board: an airport departures board whose tiles flap through the alphabet to new flights. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "split-flap-board",
  name: "Split Flap Board",
  category: "lettering",
  note: "An airport departures board where every tile flaps through the alphabet to show the next flights.",
  tags: ["departures", "airport", "text", "dashboard", "hero"],
  cols: 66, rows: 19, fps: 24,
  palette: palette(["#f2e8cf", "#8b949e", "#3a4048", "#7ee787", "#ffa657", "#ff7b72", "#ffd166", "#5c6570", "#79c0ff"]),
};

const ALPHA = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:";
const DESTS = ["LISBON", "TOKYO", "NAIROBI", "OSLO", "LIMA", "SEOUL", "DENVER", "CAIRO", "PERTH", "QUEBEC", "HAVANA", "DUBLIN", "MANILA", "ZURICH", "ACCRA", "HANOI", "BOGOTA"];
const GROUPS = [["DESTINATION", 9], ["TIME", 5], ["GATE", 3], ["STATUS", 8]];
const ROWS = 6, EPOCH = 6;
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function flight(n, row) {
  const m = (((7 * 60 + n * 25) % 1440) + 1440) % 1440;
  const time = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const gate = "ABCD"[Math.floor(hash(n, 3) * 4)] + String(1 + Math.floor(hash(n, 5) * 28)).padStart(2, "0");
  const h = hash(n, 9);
  const status = row === 0 ? "BOARDING" : row === 1 && h < 0.5 ? "BOARDING" : h < 0.18 ? "DELAYED" : h < 0.24 ? "GATE CHG" : "ON TIME";
  return [DESTS[(((n * 7) % DESTS.length) + DESTS.length) % DESTS.length].padEnd(9), time, gate, status.padEnd(8)];
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  // x of each group start
  const gx = [];
  let x = 2;
  for (const [, n] of GROUPS) { gx.push(x); x += 1 + n * 2 + 2; }
  const BY = 4;
  return (t) => {
    g.clear();
    const e = Math.floor(t / EPOCH), dt = t - e * EPOCH;
    // title bar
    g.text(2, 0, "→ DEPARTURES", "6");
    const clock = 9 * 60 + 40 + Math.floor(t / 2);
    const ck = String(Math.floor(clock / 60) % 24).padStart(2, "0") + ":" + String(clock % 60).padStart(2, "0");
    g.text(meta.cols - 2 - 12, 0, "LOCAL  " + ck, "1");
    g.hline(2, meta.cols - 3, 1, "─", "2");
    GROUPS.forEach(([label], k) => g.text(gx[k], 3, label, "1"));
    for (let k = 0; k < GROUPS.length; k++) {
      const n = GROUPS[k][1], x0 = gx[k];
      for (let r = 0; r <= ROWS; r++) {
        const y = BY + r * 2;
        const L = r === 0 ? "┌" : r === ROWS ? "└" : "├", M = r === 0 ? "┬" : r === ROWS ? "┴" : "┼", R = r === 0 ? "┐" : r === ROWS ? "┘" : "┤";
        for (let i = 0; i < n; i++) { g.set(x0 + i * 2, y, i === 0 ? L : M, "2"); g.set(x0 + i * 2 + 1, y, "─", "2"); }
        g.set(x0 + n * 2, y, R, "2");
        if (r < ROWS) for (let i = 0; i <= n; i++) g.set(x0 + i * 2, y + 1, "│", "2");
      }
    }
    for (let r = 0; r < ROWS; r++) {
      const now = flight(e + r, r), was = flight(e - 1 + r, r);
      const statusCo = now[3].startsWith("DELAYED") ? "5" : now[3].startsWith("BOARD") ? "4" : now[3].startsWith("GATE") ? "8" : "3";
      for (let k = 0; k < GROUPS.length; k++) {
        const n = GROUPS[k][1];
        for (let i = 0; i < n; i++) {
          const to = Math.max(0, ALPHA.indexOf(now[k][i])), from = Math.max(0, ALPHA.indexOf(was[k][i]));
          const dist = (to - from + ALPHA.length) % ALPHA.length;
          const delay = 0.15 + (gx[k] + i * 2) * 0.012 + r * 0.09;
          const steps = Math.max(0, Math.floor((dt - delay) * 22));
          const s = Math.min(dist, steps);
          const c = ALPHA[(from + s) % ALPHA.length];
          const flipping = s < dist && steps > 0;
          g.set(gx[k] + i * 2 + 1, BY + r * 2 + 1, c, flipping ? "7" : k === 3 ? statusCo : "0");
          if (flipping) g.set(gx[k] + i * 2 + 1, BY + r * 2 + 2, "━", "1");
        }
      }
    }
    // footer ticker
    const msg = "   PLEASE KEEP YOUR BAGS WITH YOU AT ALL TIMES   ·   GATES CLOSE 15 MINUTES BEFORE DEPARTURE   ·";
    const off = Math.floor(t * 8);
    for (let i = 0; i < meta.cols - 4; i++) g.set(2 + i, BY + ROWS * 2 + 2, msg[(i + off) % msg.length], "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"stencil-spray-reveal":()=>{
/* stencil-spray-reveal: a spray can zigzags over a card stencil on a brick wall, the stencil peels off to reveal the word. */
const { Grid, palette, noise2 }=lib_kit;

/* 5x7 block font, drawn fresh for this piece. */
const FONT7 = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#", B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.", D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####", F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####", H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "#####|..#..|..#..|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|...#.|#..#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#", L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#", N: "#...#|##..#|#.#.#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.", P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".###.|#...#|#....|.###.|....#|#...#|.###.", T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#", X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..", Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.", 1: "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####", 3: "####.|....#|....#|.###.|....#|....#|####.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: ".###.|#....|#....|####.|#...#|#...#|.###.", 7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.", 9: ".###.|#...#|#...#|.####|....#|....#|.###.",
  ":": ".....|..#..|..#..|.....|..#..|..#..|.....", "!": "..#..|..#..|..#..|..#..|..#..|.....|..#..",
  ".": ".....|.....|.....|.....|.....|.....|..#..", "-": ".....|.....|.....|.###.|.....|.....|.....",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..", "'": "..#..|..#..|.....|.....|.....|.....|.....",
  " ": ".....|.....|.....|.....|.....|.....|.....",
};
const GL7 = {};
for (const k in FONT7) GL7[k] = FONT7[k].split("|");
const glyph7 = (c) => GL7[c] || GL7[" "];
/* Rasterise a word: each font pixel becomes sx by sy cells, letters gap cells apart. */
function textMask(word, sx = 1, sy = 1, gap = 1) {
  const cw = 5 * sx + gap, w = word.length * cw - gap, h = 7 * sy;
  const m = new Uint8Array(w * h), li = new Int16Array(w * h).fill(-1);
  [...word].forEach((c, k) => {
    const gl = glyph7(c);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#")
      for (let a = 0; a < sy; a++) for (let b = 0; b < sx; b++) { const p = k * cw + i * sx + b + (j * sy + a) * w; m[p] = 1; li[p] = k; }
  });
  return { w, h, m, li, at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? m[x + y * w] : 0) };
}

const meta = {
  slug: "stencil-spray-reveal",
  name: "Stencil Spray Paint",
  category: "lettering",
  note: "A spray can zigzags over a card stencil taped to a brick wall, the stencil peels away to reveal the painted word, and a roller paints it over.",
  tags: ["graffiti", "spray", "street", "hero", "letters", "reveal"],
  cols: 96, rows: 28, fps: 30,
  palette: palette([
    "#5a3a30", "#4a2f27", "#3a241e", "#2a1a16",      // 0-3 brick
    "#d8cdb8", "#b8ac95", "#8c826f",                  // 4-6 stencil card
    "#ff4fa3", "#ff9bd0", "#9e2a66",                  // 7-9 pink paint
    "#3fe0c0", "#a5fff0", "#1f7f6e",                  // a-c teal paint
    "#e6edf3", "#8b949e", "#c0c0c0", "#ff7b72", "#5a5f66",   // d-h can, roller
  ]),
};

const WORDS = [["HELLO", 7], ["MAGIC", 10]];
const IN = 0.7, SPRAY = 5, PEEL = 0.8, HOLD = 2, ROLL = 1.2;
const PER = IN + SPRAY + PEEL + HOLD + ROLL;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const M = WORDS.map(([w]) => textMask(w, 3, 2, 3));
  const W = M[0].w, H = M[0].h;
  const X0 = Math.floor((cols - W) / 2), Y0 = Math.floor((rows - H) / 2);
  const SX0 = X0 - 4, SY0 = Y0 - 3, SW = W + 8, SH = H + 6;
  // spray path: horizontal zigzag passes over the stencil
  const passes = 5, path = (u) => {
    const p = u * passes, k = Math.min(passes - 1, Math.floor(p)), f = p - k;
    const x = SX0 + 2 + (k % 2 ? 1 - f : f) * (SW - 4);
    return [x, SY0 + 2 + (k + 0.5) * ((SH - 4) / passes)];
  };
  const paintT = new Float32Array(cols * rows).fill(1e9);
  for (let s = 0; s <= 3000; s++) {
    const u = s / 3000, [px, py] = path(u), tt = u * SPRAY;
    for (let y = Math.floor(py - 3); y <= py + 3; y++) for (let x = Math.floor(px - 6); x <= px + 6; x++) {
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
      if (((x - px) / 5.5) ** 2 + ((y - py) / 2.6) ** 2 > 1) continue;
      const i = x + y * cols;
      if (tt < paintT[i]) paintT[i] = tt;
    }
  }
  const wall = [], wk = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const course = Math.floor(y / 2), mortar = y % 2 === 1, joint = (x + (course % 2) * 5) % 10 === 0;
    const n = noise2(x * 0.3, y * 0.5, 2);
    wall.push(mortar ? "▁" : joint ? "▕" : n > 0.6 ? "▓" : "▒");
    wk.push(mortar || joint ? "3" : n > 0.55 ? "0" : n > 0.35 ? "1" : "2");
  }
  return (t) => {
    g.clear();
    const n = WORDS.length, cyc = ((t % (PER * n)) + PER * n) % (PER * n);
    const wi = Math.floor(cyc / PER), c = cyc - wi * PER;
    const m = M[wi], [, base] = WORDS[wi];
    const k0 = String.fromCharCode, col = (o) => "0123456789abcdefgh"[base + o];
    for (let i = 0; i < cols * rows; i++) { g.ch[i] = wall[i]; g.co[i] = wk[i]; }
    const sprayT = c - IN;
    const peel = c < IN + SPRAY ? 0 : Math.min(1, (c - IN - SPRAY) / PEEL);
    const rollX = c > PER - ROLL ? ((c - (PER - ROLL)) / ROLL) * (cols + 6) - 3 : -99;
    // paint that reached the wall through the cut outs, plus a little overspray
    if (sprayT > 0) for (let y = 0; y < H; y++) for (let x = -1; x <= W; x++) {
      const gx = X0 + x, gy = Y0 + y, i = gx + gy * cols;
      if (gx < 0 || gx >= cols || paintT[i] > sprayT || gx < rollX) continue;
      if (m.at(x, y)) g.set(gx, gy, "█", col(paintT[i] > sprayT - 0.25 ? 1 : 0));
      else if (peel > 0 && (m.at(x - 1, y) || m.at(x + 1, y)) && (gx * 7 + gy * 13) % 5 === 0) g.set(gx, gy, "·", col(0));
    }
    // the card stencil: slides in, collects paint, then peels up and away
    const off = c < IN ? Math.round((1 - c / IN) * -(SH + 2)) : Math.round(-peel * (SH + SY0 + 2));
    if (peel < 1) for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const gx = SX0 + x, gy = SY0 + y + off;
      if (gy < 0 || gy >= rows) continue;
      const mx = x - 4, my = y - 3;
      if (m.at(mx, my)) continue; // cut out
      const edge = x === 0 || y === 0 || x === SW - 1 || y === SH - 1;
      const pt = paintT[SX0 + x + (SY0 + y) * cols];
      const painted = sprayT > pt;
      g.set(gx, gy, painted ? ((gx + gy) % 3 ? "▓" : "▒") : edge ? "▓" : "█", painted ? col(2) : edge ? "6" : "4");
      if ((x < 3 || x > SW - 4) && (y < 2 || y > SH - 3)) g.set(gx, gy, "▒", "5"); // tape
    }
    // the can and its spray cone
    if (sprayT > 0 && sprayT < SPRAY) {
      const [px, py] = path(sprayT / SPRAY);
      const cx = Math.round(px + 6), cy = Math.round(py - 6);
      for (let s = 0; s < 14; s++) {
        const f = ((t * 7 + s * 0.29) % 1), a = (s * 2.39) % 1 - 0.5;
        g.set(cx - 1 - f * 6 + a * f * 3, cy + 4 + f * 3 + a * f * 2, f > 0.6 ? "•" : "·", col(1));
      }
      g.text(cx, cy, "▄█▄", "e"); g.set(cx + 1, cy - 1, "▪", "g");
      for (let r = 1; r < 5; r++) g.text(cx, cy + r, r === 2 ? "███" : "▐█▌", r === 2 ? col(0) : "d");
    }
    // the roller painting the wall clean for the next word
    if (rollX > -10) {
      const rx = Math.round(rollX);
      for (let y = 0; y < rows; y++) for (let x = Math.max(0, rx - 1); x <= Math.min(cols - 1, rx); x++) { g.set(x, y, "█", x === rx ? "h" : "2"); }
      g.vline(rx + 1, 0, rows - 1, "▌", "f");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"subtitle-captions":()=>{
/* subtitle-captions: a night rooftop scene in a video player with timed captions, speaker names and sound cues. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const SKY = gradient(["#121a3c", "#25306a", "#4a4288", "#80508c", "#b8687c"], 6);
const meta = {
  slug: "subtitle-captions",
  name: "Subtitle Captions",
  category: "lettering",
  note: "A night rooftop scene plays in a video frame while timed captions appear with coloured speaker names, sound cues and a moving scrubber.",
  tags: ["subtitles", "captions", "video", "film", "dialogue", "text"],
  cols: 84, rows: 28, fps: 24,
  // 0-5 sky, 6 moon, 7 building, 8 lit window, 9 silhouette, a caption text, b speaker A, c speaker B, d sound cue, e ui muted, f ui frame, g scrub, h cloud, i plane light, j caption box
  palette: palette([...SKY, "#f2ecd0", "#0a0d18", "#e8b85a", "#020306", "#ffffff", "#7ee7d0", "#ffb36b", "#9aa3b2", "#8b949e", "#30363d", "#ff5f56", "#5a5f92", "#ff5f56", "#11131a"]),
};

const LINES = [
  [0.4, 3.2, "d", "", "[distant traffic]"],
  [3.4, 6.6, "b", "MIRA", "You can see the whole harbour from up here."],
  [6.8, 9.6, "c", "JONAH", "I used to come here when I couldn't sleep."],
  [9.8, 12.4, "b", "MIRA", "And now?"],
  [12.6, 15.8, "c", "JONAH", "Now I come here when I can't stop thinking."],
  [16.0, 18.4, "d", "", "[a ship horn sounds, low and long]"],
  [18.6, 21.8, "b", "MIRA", "That one leaves every night at eleven."],
  [22.0, 25.0, "c", "JONAH", "Then we have four minutes. Make a wish."],
];
const LOOP = 26.4;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(5);
  const FX = 1, FY = 1, FW = cols - 2, FH = 20; // video area rows 1..20
  // static skyline: building tops and lit windows
  const tops = [];
  let x = 0;
  while (x < FW) {
    const w = 4 + Math.floor(r() * 8), h = 4 + Math.floor(r() * 9);
    tops.push([x, w, h]); x += w + (r() < 0.3 ? 1 : 0);
  }
  const lit = new Set();
  for (const [bx, w, h] of tops) for (let yy = 1; yy < h; yy += 2) for (let xx = 1; xx < w - 1; xx += 2) if (r() < 0.3) lit.add((bx + xx) + "," + yy);
  const stars = [];
  for (let i = 0; i < 26; i++) stars.push([Math.floor(r() * FW), Math.floor(r() * 7)]);
  const wrap = (s, w) => { const o = []; let l = ""; for (const wd of s.split(" ")) { if (l && (l + " " + wd).length > w) { o.push(l); l = wd; } else l = l ? l + " " + wd : wd; } if (l) o.push(l); return o; };
  return (t) => {
    g.clear();
    const lt = ((t % LOOP) + LOOP) % LOOP;
    // sky gradient
    for (let y = 0; y < FH; y++) {
      const k = Math.min(5, Math.floor((y / (FH - 6)) * 6));
      for (let xx = 0; xx < FW; xx++) g.set(FX + xx, FY + y, "█", KEYS[k]);
    }
    for (const [sx, sy] of stars) g.set(FX + sx, FY + sy, "·", "6");
    // moon
    const mx = FX + 64, my = FY + 3;
    g.text(mx, my, "▄██▄", "6"); g.text(mx - 1, my + 1, "██████", "6"); g.text(mx, my + 2, "▀██▀", "6");
    // drifting clouds
    for (let c = 0; c < 3; c++) {
      const cx = ((c * 31 + lt * (0.9 + c * 0.4)) % (FW + 20)) - 14;
      const cy = FY + 2 + c * 2;
      g.text(FX + Math.round(cx), cy, "▄▄▄▄▄▄██▄▄▄▄", "h");
    }
    // plane crossing with a red light
    const px = Math.round(FW - ((lt * 3.4) % (FW + 30)));
    if (px > 0 && px < FW) { g.set(FX + px, FY + 5, "─", "4"); g.set(FX + px + 1, FY + 5, "•", "i"); }
    // skyline
    const base = FY + FH - 3;
    for (const [bx, w, h] of tops) for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const X = FX + bx + xx;
      if (X >= FX + FW) continue;
      g.set(X, base - yy, lit.has((bx + xx) + "," + yy) ? "▪" : "█", lit.has((bx + xx) + "," + yy) ? "8" : "7");
    }
    // rooftop ledge with two silhouettes
    for (let xx = 0; xx < FW; xx++) { g.set(FX + xx, base + 1, "▀", "9"); g.set(FX + xx, base + 2, "█", "9"); }
    const sil = (sx, lean) => {
      g.set(sx + lean, base - 3, "▄", "9"); g.set(sx + lean, base - 2, "█", "9");
      g.text(sx - 1, base - 1, "███", "9"); g.text(sx - 1, base, "███", "9");
    };
    const talkA = LINES.some(([a, b, c]) => c === "b" && lt >= a && lt < b);
    const talkB = LINES.some(([a, b, c]) => c === "c" && lt >= a && lt < b);
    sil(30, talkA ? 1 : 0); sil(36, talkB ? -1 : 0);
    // captions
    const cur = LINES.find(([a, b]) => lt >= a && lt < b);
    if (cur) {
      const [, , who, name, text] = cur;
      const full = name ? name + ": " + text : text;
      const ls = wrap(full, 56);
      const cy = FY + FH - 3 - ls.length;
      ls.forEach((l, i) => {
        const x0 = Math.floor((cols - l.length) / 2);
        g.fill(x0 - 1, cy + i, l.length + 2, 1, " ", "j");
        g.text(x0, cy + i, l, who === "d" ? "d" : "a");
        if (i === 0 && name) g.text(x0, cy, name + ":", who);
      });
    }
    // frame + player bar
    g.box(0, 0, cols, FH + 2, "light", "f");
    const by = FH + 2;
    const elapsed = 41 * 60 + 12 + lt;
    const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    g.text(2, by + 1, "▶", "a");
    g.text(5, by + 1, fmt(elapsed) + " / 01:32:08", "e");
    const bw = cols - 4, k = Math.round((elapsed / 5528) * bw);
    g.text(2, by + 3, "━".repeat(k), "g"); g.set(2 + k, by + 3, "●", "a"); g.text(3 + k, by + 3, "─".repeat(bw - k - 1), "f");
    const right = "CC  EN  ·  1080p  ·  ◄◄  ►►";
    g.text(cols - 2 - right.length, by + 1, right, "e");
    g.text(cols - 2 - right.length, by + 1, "CC", "a");
    const sub = cur && cur[3] ? `speaker: ${cur[3].toLowerCase()}` : cur ? "sound description" : "";
    g.text(2, by + 5, "subtitles  ·  " + sub, "e");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"syntax-highlight-pass":()=>{
/* syntax-highlight-pass: code typed into an editor as plain text, then the language is detected and colour sweeps down line by line. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "syntax-highlight-pass",
  name: "Syntax Highlight Pass",
  category: "lettering",
  note: "Code is typed into an editor as plain grey text, then the language is detected and syntax colour sweeps down the file line by line.",
  tags: ["code", "editor", "syntax", "typing", "terminal", "developer"],
  cols: 80, rows: 19, fps: 30,
  // 0 plain, 1 muted, 2 frame, 3 keyword, 4 string, 5 comment, 6 number, 7 function, 8 text, 9 cursor, a sweep, b gutter current
  palette: palette(["#8b949e", "#6e7681", "#30363d", "#ff7b72", "#a5d6ff", "#8b949e", "#79c0ff", "#d2a8ff", "#e6edf3", "#7ee787", "#ffa657", "#e6edf3"]),
};

const SNIPS = [
  { name: "orbit.py", lang: "Python", kw: ["import", "def", "for", "in", "return", "range", "print"], cm: "#", src: `import math

def orbit(radius, steps=12):
    """Points on a circle, one per step."""
    pts = []
    for i in range(steps):
        a = 2 * math.pi * i / steps
        pts.append((radius * math.cos(a), radius * math.sin(a)))
    return pts

# print a dozen points
for x, y in orbit(4.0):
    print(f"{x:6.2f} {y:6.2f}")` },
  { name: "debounce.js", lang: "JavaScript", kw: ["export", "function", "let", "const", "return", "null", "new"], cm: "//", src: `// debounce: wait for a quiet moment
export function debounce(fn, ms = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

const save = debounce(() => console.log("saved"), 500);
window.addEventListener("input", save);` },
];

// colour every character of a line
function tokenize(line, S) {
  const out = new Array(line.length).fill("8");
  const ci = line.indexOf(S.cm);
  let end = line.length;
  // a comment marker outside a string starts a comment
  if (ci >= 0 && !/["']/.test(line.slice(0, ci))) { for (let i = ci; i < line.length; i++) out[i] = "5"; end = ci; }
  let i = 0;
  while (i < end) {
    const c = line[i];
    if (c === '"' || c === "'") {
      const q = line.startsWith('"""', i) ? '"""' : c;
      let j = line.indexOf(q, i + q.length);
      j = j < 0 ? end : j + q.length;
      for (let k = i; k < j; k++) out[k] = "4";
      i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < end && /[A-Za-z0-9_]/.test(line[j])) j++;
      const w = line.slice(i, j);
      const col = S.kw.includes(w) ? "3" : line[j] === "(" ? "7" : "8";
      for (let k = i; k < j; k++) out[k] = col;
      i = j; continue;
    }
    if (/[0-9]/.test(c)) { let j = i; while (j < end && /[0-9.]/.test(line[j])) j++; for (let k = i; k < j; k++) out[k] = "6"; i = j; continue; }
    if (/[=+\-*/<>]/.test(c)) out[i] = "3";
    i++;
  }
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(3);
  const plans = SNIPS.map((S) => {
    const lines = S.src.split("\n");
    const toks = lines.map((l) => tokenize(l, S));
    // typing times: indentation arrives at once (auto-indent), other keys at a human pace
    const times = lines.map(() => []);
    let tt = 0.4;
    const starts = [];
    lines.forEach((l, li) => {
      starts.push(tt);
      const ind = l.length - l.trimStart().length;
      for (let k = 0; k < l.length; k++) {
        if (k >= ind) tt += 0.02 + r() * 0.03 + (l[k] === " " ? 0.015 : 0);
        times[li].push(tt);
      }
      tt += 0.12;
    });
    const typed = tt, detect = typed + 0.6, sweep0 = detect + 0.7, sweep = 0.09 * lines.length;
    return { S, lines, toks, times, starts, typed, detect, sweep0, sweepEnd: sweep0 + sweep, dur: sweep0 + sweep + 3.2 };
  });
  const total = plans.reduce((a, p) => a + p.dur, 0);
  return (t) => {
    g.clear();
    let lt = ((t % total) + total) % total, pi = 0;
    while (lt >= plans[pi].dur) { lt -= plans[pi].dur; pi++; }
    const P = plans[pi];
    const highlighted = lt >= P.sweep0;
    // window chrome
    g.box(0, 0, cols, rows, "round", "2");
    g.text(2, 1, "●", "3"); g.text(4, 1, "●", "a"); g.text(6, 1, "●", "9");
    const dirty = lt < P.typed + 0.3;
    g.text(10, 1, P.S.name + (dirty ? " ●" : ""), "8");
    g.hline(1, cols - 2, 2, "─", "2");
    // code
    const Y0 = 3, GX = 6;
    let cl = 0, cc = 0;
    P.lines.forEach((l, li) => {
      const y = Y0 + li;
      let n = 0;
      while (n < l.length && P.times[li][n] <= lt) n++;
      if (li > 0 && lt < P.starts[li]) return;
      cl = li; cc = n;
      g.text(1, y, String(li + 1).padStart(3), "1");
      const lineLit = highlighted && lt >= P.sweep0 + li * 0.09;
      for (let k = 0; k < n; k++) g.set(GX + k, y, l[k], lineLit ? P.toks[li][k] : "0");
    });
    g.text(1, Y0 + cl, String(cl + 1).padStart(3), "b");
    // sweep marker in the gutter
    if (highlighted && lt < P.sweepEnd) {
      const sl = Math.floor((lt - P.sweep0) / 0.09);
      if (sl < P.lines.length) g.text(GX - 2, Y0 + sl, "▶", "a");
    }
    // cursor
    if (lt < P.typed + 0.2 || (lt % 1) < 0.55) g.set(GX + cc, Y0 + cl, "▌", "9");
    // status bar
    const sy = rows - 2;
    g.hline(1, cols - 2, sy - 1, "─", "2");
    let mode;
    if (lt < P.typed) mode = ["-- INSERT --", "9"];
    else if (lt < P.detect) mode = ["saved", "1"];
    else if (lt < P.sweep0) mode = ["detecting language...", "a"];
    else if (lt < P.sweepEnd) mode = ["highlighting " + P.S.lang + "...", "a"];
    else mode = ["ready", "9"];
    g.text(2, sy, mode[0], mode[1]);
    const lang = lt < P.sweep0 ? "Plain Text" : P.S.lang;
    const info = `Ln ${cl + 1}, Col ${cc + 1}   UTF-8   ${lang}`;
    g.text(cols - 2 - info.length, sy, info, "1");
    if (lt >= P.sweep0) g.text(cols - 2 - lang.length, sy, lang, "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"teleprompter-script":()=>{
/* teleprompter-script: a speech script scrolling up a prompter screen past a marked reading line, with cues and a running timer. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "teleprompter-script",
  name: "Teleprompter Script",
  category: "lettering",
  note: "A speech script scrolls up a prompter screen past a marked reading line, with stage cues, a recording light and a running timer.",
  tags: ["teleprompter", "speech", "scroll", "reading", "video", "text"],
  cols: 70, rows: 24, fps: 20,
  // 0 reading line, 1 upcoming, 2 already read, 3 frame, 4 cue orange, 5 red rec, 6 muted, 7 marker, 8 next line
  palette: palette(["#ffffff", "#b8c2cc", "#3f4650", "#30363d", "#ffa657", "#ff5f56", "#8b949e", "#7ee787", "#dfe6ec"]),
};

const SCRIPT = `Good evening, and thank you all for coming out on a rainy Thursday. [PAUSE] Two years ago this lot was a fence, a puddle and one very stubborn shopping trolley. Tonight it is forty raised beds, a tool shed and a pumpkin that may need its own postcode. [SMILE] None of it happened because of one person. It happened because Mrs. Adeyemi brought soup to the first meeting, because the Patel twins built the compost bins in a weekend, and because forty strangers kept showing up with gloves. // [LOOK LEFT] So before the speeches get long, I want to say a simple thing. Thank you. [PAUSE] The gate is open every morning at seven. Take a tomato, leave a tomato, and please, nobody tell the pumpkin how big it is. [BEAT] Now, the ribbon. // --- END OF SCRIPT ---`;

function wrap(text, w) {
  const out = [];
  for (const para of text.split(" // ")) {
    let line = "";
    for (const word of para.split(" ")) {
      if (line && (line + " " + word).length > w) { out.push(line); line = word; }
      else line = line ? line + " " + word : word;
    }
    if (line) out.push(line);
    out.push("");
  }
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = 31;
  const lines = wrap(SCRIPT, W);
  const X0 = Math.floor((cols - W * 2) / 2) + 1;
  const TOP = 3, BOT = rows - 4, READ = 11; // rows; each script line takes 2 rows
  const PER = 1.05;                       // seconds per line
  const total = lines.length + 4;
  const writeLine = (y, s, base) => {
    // cues in brackets get the cue colour
    let i = 0, inCue = false;
    for (const ch of s) {
      if (ch === "[") inCue = true;
      g.set(X0 + i * 2, y, ch, inCue ? (base === "2" ? "2" : "4") : base);
      if (ch === "]") inCue = false;
      i++;
    }
  };
  return (t) => {
    g.clear();
    const cyc = total * PER;
    const lt = ((t % cyc) + cyc) % cyc;
    const pos = Math.floor(lt / PER) - 1; // script line on the reading row
    // frame
    g.box(0, 0, cols, rows, "heavy", "3");
    g.hline(1, cols - 2, 2, "─", "3");
    g.hline(1, cols - 2, rows - 3, "─", "3");
    const sec = Math.floor(lt), cs = Math.floor((lt % 1) * 10);
    const time = `00:${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}.${cs}`;
    const recOn = (lt % 1.2) < 0.75;
    g.text(3, 1, recOn ? "●" : "○", "5");
    g.text(5, 1, "REC", "5");
    g.text(10, 1, time, "6");
    const speed = "SPEED 1.0x   FONT 48   MIRROR OFF";
    g.text(cols - 3 - speed.length, 1, speed, "6");
    // script lines
    for (let y = TOP; y <= BOT; y++) {
      if ((y - READ) % 2) continue;
      const d = (y - READ) / 2;
      const li = pos + d;
      if (li < 0 || li >= lines.length) continue;
      const s = lines[li];
      if (!s) continue;
      const col = d === 0 ? "0" : d < 0 ? "2" : d === 1 ? "8" : "1";
      writeLine(y, s, col);
    }
    // reading line markers
    g.text(X0 - 5, READ, "──►", "7");
    g.text(X0 + W * 2 + 1, READ, "◄──", "7");
    // footer: progress through the script
    const done = Math.max(0, Math.min(1, (pos + 1) / lines.length));
    const bw = 30, k = Math.round(done * bw);
    g.text(3, rows - 2, "SCRIPT", "6");
    g.text(10, rows - 2, "━".repeat(k), "7");
    g.text(10 + k, rows - 2, "─".repeat(bw - k), "3");
    const ln = `line ${Math.max(1, Math.min(lines.length, pos + 1))}/${lines.length}`;
    g.text(cols - 3 - ln.length, rows - 2, ln, "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"text-scramble":()=>{
/* text-scramble: random block letters settling into a phrase, then scrambling into the next. */
const { Grid, palette }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "text-scramble",
  name: "Text Scramble",
  category: "lettering",
  note: "Random block letters churn and settle one slot at a time into a phrase, then scramble away into the next.",
  tags: ["text", "scramble", "hero", "headline", "terminal"],
  cols: 72, rows: 14, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#30363d", "#2f6f45", "#79c0ff"]),
};

const PHRASES = ["HELLO WORLD", "SHIP IT", "ASCII ART", "DECODE ME", "NIGHT SHIFT"];
const SLOTS = 11, PER = 4.2;
const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#?";
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const padded = PHRASES.map((p) => { const l = Math.floor((SLOTS - p.length) / 2); return (" ".repeat(l) + p).padEnd(SLOTS); });
  const X0 = 3, Y0 = 3;
  return (t) => {
    g.clear();
    const cyc = PHRASES.length * PER;
    const tt = ((t % cyc) + cyc) % cyc;
    const pi = Math.floor(tt / PER), lt = tt - pi * PER;
    const target = padded[pi];
    const step = Math.floor(t * 18);
    let settled = 0;
    for (let s = 0; s < SLOTS; s++) {
      const resolveAt = 0.25 + (s / SLOTS) * 1.5 + hash(s, pi) * 0.35;
      const leaveAt = 3.3 + s * 0.05;
      let c, co, on = "█";
      if (lt >= resolveAt && lt < leaveAt) {
        c = target[s]; co = lt - resolveAt < 0.18 ? "2" : "0"; settled++;
      } else {
        // only churn where a letter is, was or will be
        const prev = padded[(pi + PHRASES.length - 1) % PHRASES.length][s], next = padded[(pi + 1) % PHRASES.length][s];
        const busy = target[s] !== " " || (lt < resolveAt && prev !== " ") || (lt >= leaveAt && next !== " ");
        if (!busy) continue;
        c = POOL[Math.floor(hash(s * 31 + step, 7) * POOL.length)];
        co = hash(s, step) > 0.5 ? "4" : "3"; on = "▓";
      }
      const gl = glyph(c), x = X0 + s * 6;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") g.set(x + i, Y0 + j, on, co);
    }
    // caption line with a progress meter
    g.hline(3, 68, 10, "─", "3");
    g.text(3, 12, "> resolving", "1");
    g.text(15, 12, `"${PHRASES[pi].toLowerCase()}"`, "5");
    const k = Math.round((settled / SLOTS) * 10);
    const meter = "[" + "■".repeat(k) + "·".repeat(10 - k) + "]";
    g.text(68 - meter.length - 6, 12, meter, settled >= SLOTS ? "2" : "1");
    g.text(63, 12, `${pi + 1}/${PHRASES.length}`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"typewriter":()=>{
/* typewriter: big block letters typed one key at a time behind a cursor, wrapping, then cleared. */
const { Grid, palette, rng }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const meta = {
  slug: "typewriter",
  name: "Typewriter",
  category: "lettering",
  note: "Big block letters typed one key at a time behind a block cursor, wrapping onto new lines before the page clears.",
  tags: ["typing", "text", "hero", "terminal", "readme"],
  cols: 76, rows: 22, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#30363d", "#79c0ff"]),
};

const PHRASES = ["HELLO WORLD, NICE TO MEET YOU", "SHIP IT BEFORE THE COFFEE COOLS", "TYPE SLOW AND THINK FAST."];
const MAXC = 12, X0 = 2, Y0 = 2;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const r = rng(11);
  let clock = 0;
  const plans = PHRASES.map((s) => {
    const pos = [];
    let line = 0, col = 0;
    const words = s.split(" ");
    words.forEach((w, wi) => {
      if (col > 0 && col + w.length > MAXC) { line++; col = 0; }
      for (const c of w) pos.push([c, line, col++]);
      if (wi < words.length - 1) pos.push([" ", line, col++]);
    });
    const times = [];
    let tt = 0.5;
    for (const p of pos) { tt += p[0] === " " ? 0.2 : 0.09 + r() * 0.09; times.push(tt); }
    const typedEnd = tt, hold = 2.0, erase = pos.length / 32;
    const plan = { pos, times, start: clock, typedEnd, eraseStart: typedEnd + hold, dur: typedEnd + hold + erase + 0.3 };
    clock += plan.dur;
    return plan;
  });
  const total = clock;

  const drawGlyph = (c, line, col, co) => {
    const gl = glyph(c), x = X0 + col * 6, y = Y0 + line * 6;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (gl[j][i] === "#") g.set(x + i, y + j, "█", co);
  };

  return (t) => {
    g.clear();
    const lt0 = ((t % total) + total) % total;
    const pi = plans.findIndex((p) => lt0 >= p.start && lt0 < p.start + p.dur);
    const p = plans[pi < 0 ? 0 : pi];
    const lt = lt0 - p.start;
    let n = 0;
    while (n < p.times.length && p.times[n] <= lt) n++;
    const erasing = lt >= p.eraseStart;
    if (erasing) n = Math.max(0, p.pos.length - Math.floor((lt - p.eraseStart) * 32));
    for (let i = 0; i < n; i++) {
      const [c, line, col] = p.pos[i];
      const fresh = !erasing && lt - p.times[i] < 0.12;
      drawGlyph(c, line, col, fresh ? "4" : "0");
    }
    // cursor: solid while keys are moving, blinking while idle
    let cl, cc;
    if (n < p.pos.length) { cl = p.pos[n][1]; cc = p.pos[n][2]; }
    else { cl = p.pos[n - 1][1]; cc = p.pos[n - 1][2] + 1; }
    if (cc >= MAXC) { cl++; cc = 0; }
    const typing = (n > 0 && n < p.pos.length && !erasing) || (erasing && n > 0);
    if (typing || (lt % 1.0) < 0.55) {
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) g.set(X0 + cc * 6 + i, Y0 + cl * 6 + j, "█", "2");
    }
    // status bar
    g.hline(0, meta.cols - 1, 19, "─", "3");
    g.text(2, 20, erasing ? "-- DELETE --" : "-- INSERT --", erasing ? "4" : "2");
    const info = `ln ${cl + 1}, col ${cc + 1}   ${String(n).padStart(2)} chars   draft ${pi + 1}/${plans.length}`;
    g.text(meta.cols - 2 - info.length, 20, info, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"unfolding-poem":()=>{
/* unfolding-poem: an original poem written out line by line behind a pen cursor, held, then lifted away for the next. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "unfolding-poem",
  name: "Unfolding Poem",
  category: "lettering",
  note: "An original poem is written out line by line behind a pen cursor, each letter settling from faint to full ink, then lifts away for the next poem.",
  tags: ["poem", "poetry", "writing", "reading", "text", "quiet"],
  cols: 64, rows: 26, fps: 24,
  // 0 full ink, 1 mid, 2 faint, 3 title, 4 rule, 5 muted, 6 cursor
  palette: palette(["#efe6d2", "#a99f8a", "#5c5547", "#e8b86a", "#4a4436", "#857c6a", "#f2c879"]),
};

const POEMS = [
  ["LATE FERRY", [
    "the last ferry leaves at ten",
    "and takes the harbour lights along,",
    "a row of small unhurried stars",
    "that hum a half-remembered song.",
    "",
    "I stay to watch the water close",
    "behind it like a folded page,",
    "the gulls asleep along the posts",
    "like commas waiting on a stage.",
  ]],
  ["KETTLE", [
    "before the house is fully up",
    "the kettle starts its little climb,",
    "a low note rising in the cup",
    "of morning, keeping its own time.",
    "",
    "the window holds a pale grey square,",
    "the cat rehearses being still,",
    "and steam writes nothing on the air",
    "and then erases it at will.",
  ]],
];
const CPS = 26, LINE_GAP = 0.55, HOLD = 3.2, FADE = 1.6;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const plans = POEMS.map(([title, lines]) => {
    let tt = 0.9;
    const L = lines.map((s) => { const o = { s, t0: tt }; tt += s ? s.length / CPS + LINE_GAP : 0.35; return o; });
    return { title, L, written: tt, dur: tt + HOLD + FADE + 0.4 };
  });
  const total = plans.reduce((a, p) => a + p.dur, 0);
  const W = 38, X0 = Math.floor((cols - W) / 2), Y0 = 6;
  return (t) => {
    g.clear();
    let lt = ((t % total) + total) % total, pi = 0;
    while (lt >= plans[pi].dur) { lt -= plans[pi].dur; pi++; }
    const P = plans[pi];
    const fading = lt > P.written + HOLD;
    const fo = fading ? (lt - P.written - HOLD) / FADE : 0;   // 0..1, lines lift from the top down
    // title + ornament
    const tl = P.title.split("").join(" ");
    const tx = Math.floor((cols - tl.length) / 2);
    const tcol = fo > 0.85 ? "2" : fo > 0.6 ? "1" : "3";
    g.text(tx, 2, tl, tcol);
    const rule = "──────── ◇ ────────";
    g.text(Math.floor((cols - rule.length) / 2), 4, rule, fo > 0.85 ? "2" : "4");
    let cx = -1, cy = -1;
    P.L.forEach((ln, i) => {
      if (!ln.s) return;
      const y = Y0 + i * 2;
      const lift = fading ? fo * (P.L.length + 3) - i : -1;   // > 0 means this line is going
      if (lift > 1) return;
      const dy = lift > 0 ? -Math.round(lift * 1) : 0;
      for (let k = 0; k < ln.s.length; k++) {
        const age = lt - (ln.t0 + k / CPS);
        if (age < 0) { if (cx < 0) { cx = X0 + k; cy = y; } break; }
        const co = lift > 0.5 ? "2" : lift > 0 ? "1" : age < 0.12 ? "2" : age < 0.3 ? "1" : "0";
        g.set(X0 + k, y + dy, ln.s[k], co);
      }
    });
    // pen cursor where the next letter lands, or resting after the last line
    if (!fading) {
      if (cx < 0) {
        const last = P.L[P.L.length - 1];
        cx = X0 + last.s.length + 1; cy = Y0 + (P.L.length - 1) * 2;
        if ((lt % 1.1) < 0.6) g.set(cx, cy, "▌", "6");
      } else g.set(cx, cy, "▌", "6");
    }
    // footer
    const foot = `poem ${pi + 1} of ${plans.length}`;
    g.text(Math.floor((cols - foot.length) / 2), rows - 2, foot, "5");
    g.text(2, rows - 2, "·", "4"); g.text(cols - 3, rows - 2, "·", "4");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"vertical-haiku":()=>{
/* vertical-haiku: original haiku brushed onto a hanging scroll in vertical columns read right to left, sealed, then rolled away. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "vertical-haiku",
  name: "Vertical Haiku Scroll",
  category: "lettering",
  note: "Original haiku are brushed onto a hanging scroll in vertical columns read right to left, finished with a red seal, while a leaf drifts past.",
  tags: ["haiku", "poem", "vertical", "scroll", "calm", "text"],
  cols: 50, rows: 38, fps: 20,
  // 0 ink, 1 wet ink, 2 paper edge, 3 rod, 4 seal, 5 muted, 6 leaf, 7 cord, 8 faint
  palette: palette(["#f1e9d6", "#ffd9a0", "#6b604c", "#a0703a", "#e5534b", "#8b8170", "#e08a3c", "#c9a46a", "#4a4436"]),
};

const HAIKU = [
  ["first frost on the gate", "a small sparrow tests the cold", "and decides to wait"],
  ["rain on the kettle", "the house leans in to listen", "for something boiling"],
  ["late moon in the well", "the bucket brings up its light", "then pours it back down"],
];
const CPS = 9, COL_GAP = 0.6, HOLD = 3.4, ROLL = 1.2;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const PX = 6, PW = cols - 12, PY = 4, PH = rows - 6;   // paper
  const plans = HAIKU.map((lines) => {
    let tt = 0.6;
    const L = lines.map((s) => { const o = { s, t0: tt }; tt += s.length / CPS + COL_GAP; return o; });
    return { L, done: tt, dur: tt + HOLD + ROLL + 0.4 };
  });
  const total = plans.reduce((a, p) => a + p.dur, 0);
  return (t) => {
    g.clear();
    let lt = ((t % total) + total) % total, pi = 0;
    while (lt >= plans[pi].dur) { lt -= plans[pi].dur; pi++; }
    const P = plans[pi];
    // the scroll rolls up from the bottom at the end, and unrolls at the start
    const unroll = Math.min(1, lt / 0.5);
    const rollUp = lt > P.done + HOLD ? Math.min(1, (lt - P.done - HOLD) / ROLL) : 0;
    const visH = Math.round(PH * unroll * (1 - rollUp));
    const bottom = PY + visH;
    // hanging cord and top rod
    g.line(cols / 2, 0, PX + 6, PY - 2, "·", "7");
    g.line(cols / 2, 0, PX + PW - 7, PY - 2, "·", "7");
    g.set(cols / 2, 0, "●", "3");
    for (let x = PX - 2; x < PX + PW + 2; x++) g.set(x, PY - 1, "█", "3");
    g.set(PX - 3, PY - 1, "◆", "3"); g.set(PX + PW + 2, PY - 1, "◆", "3");
    // paper edges
    for (let y = PY; y < bottom; y++) { g.set(PX, y, "│", "2"); g.set(PX + PW - 1, y, "│", "2"); }
    // text columns, right to left, on faint manuscript guides
    const colX = (i) => PX + PW - 8 - i * 9;
    for (let i = 0; i < 4; i++) {
      const gx = colX(i) + 4;
      if (gx <= PX || gx >= PX + PW - 1) continue;
      for (let y = PY + 1; y < bottom - 1; y++) g.set(gx, y, "┊", "8");
    }
    for (let i = 0; i < 3; i++) for (let y = PY + 2; y < Math.min(bottom, PY + 2 + P.L[i].s.length); y++) g.set(colX(i), y, "·", "8");
    P.L.forEach((ln, i) => {
      for (let k = 0; k < ln.s.length; k++) {
        const age = lt - (ln.t0 + k / CPS);
        if (age < 0) break;
        const y = PY + 2 + k;
        if (y >= bottom) continue;
        g.set(colX(i), y, ln.s[k], age < 0.25 ? "1" : "0");
      }
    });
    // brush tip where the next letter goes
    const cur = P.L.find((ln) => lt >= ln.t0 && lt < ln.t0 + ln.s.length / CPS);
    if (cur) {
      const i = P.L.indexOf(cur), k = Math.floor((lt - cur.t0) * CPS);
      if (PY + 2 + k < bottom) g.set(colX(i), PY + 2 + k, "▼", "1");
    }
    // red seal after the last column
    if (lt > P.done - 0.2) {
      const sx = colX(2) - 6, sy = PY + PH - 7;
      if (sy + 2 < bottom) {
        g.text(sx, sy, "▄▄▄▄", "4"); g.text(sx, sy + 1, "█  █", "4"); g.text(sx, sy + 2, "▀▀▀▀", "4");
        g.text(sx + 1, sy + 1, String(pi + 1).padStart(2, "0"), "0");
      }
    }
    // bottom rod rides with the paper
    for (let x = PX - 1; x < PX + PW + 1; x++) g.set(x, bottom, "▀", "3");
    g.set(PX - 2, bottom, "●", "3"); g.set(PX + PW + 1, bottom, "●", "3");
    // a leaf drifting down beside the scroll
    const lp = (t * 0.11) % 1;
    const ly = Math.floor(lp * (rows + 4)) - 2;
    const lx = Math.round(cols - 3 + Math.sin(t * 1.3) * 2 - lp * 4);
    g.set(lx, ly, "◆", "6");
    const lp2 = (t * 0.08 + 0.55) % 1;
    g.set(Math.round(2 + Math.sin(t * 1.1 + 2) * 1.5 + lp2 * 2), Math.floor(lp2 * (rows + 4)) - 2, "◆", "6");
    // caption
    const cap = `haiku ${pi + 1} of ${plans.length}   read right to left`;
    g.text(Math.floor((cols - cap.length) / 2), rows - 1, cap, "8");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wave-text":()=>{
/* wave-text: big block letters riding a sine wave, drawn in half-cell steps for smooth motion. */
const { Grid, palette, gradient, KEYS }=lib_kit;

/* 5x5 block font, drawn fresh for this piece. */
const FONT = {
  A: " ### |#   #|#####|#   #|#   #", B: "#### |#   #|#### |#   #|#### ", C: " ####|#    |#    |#    | ####",
  D: "#### |#   #|#   #|#   #|#### ", E: "#####|#    |#### |#    |#####", F: "#####|#    |#### |#    |#    ",
  G: " ####|#    |#  ##|#   #| ####", H: "#   #|#   #|#####|#   #|#   #", I: "#####|  #  |  #  |  #  |#####",
  J: "  ###|    #|    #|#   #| ### ", K: "#   #|#  # |###  |#  # |#   #", L: "#    |#    |#    |#    |#####",
  M: "#   #|## ##|# # #|#   #|#   #", N: "#   #|##  #|# # #|#  ##|#   #", O: " ### |#   #|#   #|#   #| ### ",
  P: "#### |#   #|#### |#    |#    ", Q: " ### |#   #|# # #|#  # | ## #", R: "#### |#   #|#### |#  # |#   #",
  S: " ####|#    | ### |    #|#### ", T: "#####|  #  |  #  |  #  |  #  ", U: "#   #|#   #|#   #|#   #| ### ",
  V: "#   #|#   #|#   #| # # |  #  ", W: "#   #|#   #|# # #|## ##|#   #", X: "#   #| # # |  #  | # # |#   #",
  Y: "#   #| # # |  #  |  #  |  #  ", Z: "#####|   # |  #  | #   |#####",
  0: " ### |#   #|#   #|#   #| ### ", 1: "  #  | ##  |  #  |  #  | ### ", 2: " ### |#   #|  ## | #   |#####",
  3: "#### |    #| ### |    #|#### ", 4: "#   #|#   #|#####|    #|    #", 5: "#####|#    |#### |    #|#### ",
  6: " ### |#    |#### |#   #| ### ", 7: "#####|    #|   # |  #  |  #  ", 8: " ### |#   #| ### |#   #| ### ",
  9: " ### |#   #| ####|    #| ### ", "!": "  #  |  #  |  #  |     |  #  ", "?": " ### |#   #|  ## |     |  #  ",
  ".": "     |     |     |     |  #  ", ",": "     |     |     |  #  | #   ", ":": "     |  #  |     |  #  |     ",
  "-": "     |     | ### |     |     ", "#": " # # |#####| # # |#####| # # ", ">": "#    | #   |  #  | #   |#    ",
  "'": "  #  |  #  |     |     |     ", " ": "     |     |     |     |     ",
};
const GL = {};
for (const k in FONT) GL[k] = FONT[k].split("|");
const glyph = (c) => GL[c] || GL[" "];

const WAVE = gradient(["#3b6fd8", "#4fb3ff", "#7ee7e0", "#e6fbff"], 10);
const meta = {
  slug: "wave-text",
  name: "Wave Text",
  category: "lettering",
  note: "Big block letters bob along a travelling sine wave, brightening at each crest, with shadows that shrink as they rise.",
  tags: ["text", "wave", "hero", "banner", "readme"],
  cols: 76, rows: 20, fps: 30,
  palette: palette([...WAVE, "#1b2440", "#2a3658"]),   // 0-9 wave, a shadow, b floor
};

const TEXT = "HELLO WORLD";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H2 = rows * 2;
  const top = new Array(cols * H2);
  const X0 = Math.floor((cols - (TEXT.length * 6 - 1)) / 2);
  // columns that hold ink, with their glyph column bits
  const cols5 = [];
  [...TEXT].forEach((c, k) => {
    const gl = glyph(c);
    for (let i = 0; i < 5; i++) cols5.push({ x: X0 + k * 6 + i, lx: X0 + k * 6 + 2, bits: [0, 1, 2, 3, 4].map((j) => gl[j][i] === "#") });
  });
  return (t) => {
    g.clear();
    top.fill(undefined);
    // floor and shadow
    for (let x = 0; x < cols; x++) g.set(x, 17, "▀", "b");
    for (const c of cols5) {
      const ph = t * 3.2 - c.lx * 0.075 - (c.x - c.lx) * 0.02;
      const off = Math.sin(ph) * 2.8;                        // in cells
      const hy = Math.round((7 + off) * 2);                // top of glyph in half rows
      const lift = (off + 2.8) / 5.6;                        // 0 low .. 1 high
      const key = KEYS[Math.min(9, Math.floor((1 - lift) * 7 + 2.5 + Math.cos(ph) * 0.8))];
      for (let j = 0; j < 5; j++) if (c.bits[j]) {
        for (let h = 0; h < 2; h++) {
          const y = hy + j * 2 + h;
          if (y >= 0 && y < H2) top[c.x + y * cols] = key;
        }
      }
      if (c.bits.some(Boolean)) {
        const w = 1 - lift;
        if (w > 0.35) g.set(c.x, 17, w > 0.7 ? "█" : "▄", "a");
      }
    }
    for (let y = 0; y < rows - 4; y++) for (let x = 0; x < cols; x++) {
      const a = top[x + 2 * y * cols], b = top[x + (2 * y + 1) * cols];
      if (a === undefined && b === undefined) continue;
      const ia = a !== undefined && a !== "s", ib = b !== undefined && b !== "s";
      if (ia && ib) g.set(x, y, "█", a);
      else if (ia) g.set(x, y, "▀", a);
      else if (ib) g.set(x, y, "▄", b);
      else g.set(x, y, a && b ? "█" : a ? "▀" : "▄", "a");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"word-exchange":()=>{
/* word-exchange: a stock quote screen where everyday words trade like shares, with a tape, a quote table and a featured chart. */
const { Grid, palette, noise2 }=lib_kit;

const meta = {
  slug: "word-exchange",
  name: "Word Exchange",
  category: "lettering",
  note: "Everyday words trade like shares on a quote screen, with a crawling tape, a table of prices that tick up and down and a chart for the word of the hour.",
  tags: ["ticker", "words", "market", "dashboard", "fun", "text"],
  cols: 96, rows: 26, fps: 20,
  // 0 text, 1 muted, 2 frame, 3 green, 4 red, 5 blue, 6 orange, 7 dim, 8 green flash, 9 red flash, a chart fill
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#7ee787", "#ff7b72", "#79c0ff", "#ffa657", "#484f58", "#d2ffd8", "#ffd6d2", "#1f6f43"]),
};

const WORDS = [
  ["COFFEE", 42.1], ["SUNDAY", 88.4], ["RAIN", 12.7], ["DEADLINE", 61.0], ["NAP", 23.9], ["WIFI", 99.2],
  ["PIZZA", 37.5], ["MONDAY", 8.3], ["SNOOZE", 19.6], ["TACOS", 27.4], ["SOCKS", 5.2], ["HOLIDAY", 74.8],
];
const SPARK = "▁▂▃▄▅▆▇█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const TICK = 0.5;
  const price = (k, tick) => {
    const base = WORDS[k][1];
    const v = noise2(tick * 0.09, k * 7.3, 3) - 0.5 + (noise2(tick * 0.3, k * 3.1, 9) - 0.5) * 0.12;
    return Math.max(0.5, base * (1 + v * 0.22));
  };
  const open = WORDS.map((_, k) => price(k, 0));
  return (t) => {
    g.clear();
    const tick = Math.floor(t / TICK), frac = (t % TICK) / TICK;
    // header
    g.box(0, 0, cols, rows, "light", "2");
    g.text(2, 1, "WORD EXCHANGE", "0");
    g.text(16, 1, "·  markets open  ·  prices in feelings", "1");
    const mins = 9 * 60 + 30 + Math.floor(t * 2);
    const clock = `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")} ET`;
    g.text(cols - 2 - clock.length, 1, clock, "1");
    g.set(cols - 4 - clock.length, 1, "●", "3");
    // tape
    g.hline(1, cols - 2, 2, "─", "2");
    let tape = "";
    const segs = [];
    WORDS.forEach(([w], k) => {
      const p = price(k, tick), ch = (p - open[k]) / open[k] * 100;
      const s0 = tape.length;
      tape += `${w} ${p.toFixed(2)} ${ch >= 0 ? "▲" : "▼"}${Math.abs(ch).toFixed(1)}%   `;
      segs.push([s0, s0 + w.length, tape.length, ch >= 0]);
    });
    const off = Math.floor(t * 10);
    for (let x = 2; x < cols - 2; x++) {
      const i = (x + off) % tape.length;
      const sg = segs.find((s) => i >= s[0] && i < s[2]);
      g.set(x, 3, tape[i], i < sg[1] ? "0" : sg[3] ? "3" : "4");
    }
    g.hline(1, cols - 2, 4, "─", "2");
    // quote table
    const TX = 2, TY = 6;
    g.text(TX, TY, "SYMBOL      LAST     CHG    %CHG   TODAY          VOL", "1");
    g.hline(TX, TX + 56, TY + 1, "─", "2");
    WORDS.forEach(([w], k) => {
      const y = TY + 2 + k;
      const p = price(k, tick), prev = price(k, tick - 1);
      const ch = p - open[k], pc = ch / open[k] * 100;
      const up = ch >= 0, moved = p - prev;
      const flash = frac < 0.35 && Math.abs(moved) > 0.004 * p;
      g.text(TX, y, w, "0");
      g.text(TX + 10, y, p.toFixed(2).padStart(7), flash ? (moved > 0 ? "8" : "9") : "0");
      g.text(TX + 19, y, ((up ? "+" : "") + ch.toFixed(2)).padStart(6), up ? "3" : "4");
      g.text(TX + 27, y, ((up ? "+" : "") + pc.toFixed(1) + "%").padStart(6), up ? "3" : "4");
      let sp = "";
      let lo = 1e9, hi = -1e9;
      const hist = [];
      for (let j = 13; j >= 0; j--) { const v = price(k, tick - j * 3); hist.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      for (const v of hist) sp += SPARK[Math.min(7, Math.floor(((v - lo) / (hi - lo + 1e-6)) * 8))];
      g.text(TX + 35, y, sp, up ? "3" : "4");
      const vol = Math.floor(1200 + noise2(k * 2.1, tick * 0.05, 5) * 9000 + tick * (3 + k));
      g.text(TX + 50, y, (vol / 1000).toFixed(1).padStart(5) + "k", "1");
    });
    // featured chart: word of the hour
    const fk = Math.floor(t / 7) % WORDS.length;
    const CX = 62, CY = 6, CW = cols - CX - 3, CH = 12;
    g.box(CX - 1, CY - 1, CW + 2, CH + 5, "round", "2");
    const fp = price(fk, tick), fch = (fp - open[fk]) / open[fk] * 100;
    g.text(CX + 1, CY, WORDS[fk][0], "6");
    g.text(CX + 1 + WORDS[fk][0].length + 1, CY, fp.toFixed(2), "0");
    const lab = `${fch >= 0 ? "▲" : "▼"} ${Math.abs(fch).toFixed(2)}%`;
    g.text(CX + CW - 1 - lab.length, CY, lab, fch >= 0 ? "3" : "4");
    const pts = [];
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < CW; i++) { const v = price(fk, tick - (CW - 1 - i)); pts.push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const top = CY + 2, h = CH - 1;
    let py = -1;
    pts.forEach((v, i) => {
      const yy = top + h - 1 - Math.round(((v - lo) / (hi - lo + 1e-6)) * (h - 1));
      for (let y = yy + 1; y < top + h; y++) g.set(CX + i, y, "░", "a");
      const a = py < 0 ? yy : Math.min(py, yy), b = py < 0 ? yy : Math.max(py, yy);
      for (let y = a; y <= b; y++) g.set(CX + i, y, "•", fch >= 0 ? "3" : "4");
      py = yy;
    });
    g.text(CX + 1, CY + CH + 1, `hi ${hi.toFixed(2)}  lo ${lo.toFixed(2)}`, "1");
    g.text(CX + 1, CY + CH + 2, "word of the hour", "7");
    // footer
    const adv = WORDS.filter((_, k) => price(k, tick) >= open[k]).length;
    g.text(2, rows - 2, `advancing ${adv}   declining ${WORDS.length - adv}   index `, "1");
    const idx = WORDS.reduce((a, _, k) => a + price(k, tick), 0);
    g.text(2 + 34, rows - 2, idx.toFixed(1), "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"word-ladder-morph":()=>{
/* word-ladder-morph: a word ladder where one letter at a time dissolves and re-forms, turning COLD into WARM step by step. */
const { Grid, palette, rng }=lib_kit;

/* 5x5 block font, drawn for this piece. */
const FONT = {
  A: ".###.|#...#|#####|#...#|#...#", B: "####.|#...#|####.|#...#|####.", C: ".####|#....|#....|#....|.####",
  D: "####.|#...#|#...#|#...#|####.", E: "#####|#....|####.|#....|#####", F: "#####|#....|####.|#....|#....",
  G: ".####|#....|#..##|#...#|.####", H: "#...#|#...#|#####|#...#|#...#", I: "#####|..#..|..#..|..#..|#####",
  K: "#...#|#..#.|###..|#..#.|#...#", L: "#....|#....|#....|#....|#####", M: "#...#|##.##|#.#.#|#...#|#...#",
  N: "#...#|##..#|#.#.#|#..##|#...#", O: ".###.|#...#|#...#|#...#|.###.", P: "####.|#...#|####.|#....|#....",
  R: "####.|#...#|####.|#..#.|#...#", S: ".####|#....|.###.|....#|####.", T: "#####|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|.#.#.|..#..", W: "#...#|#...#|#.#.#|##.##|#...#",
};
const bits = (c) => (FONT[c] || FONT.I).split("|").map((r) => [...r].map((ch) => ch === "#"));

const LADDERS = [
  ["COLD", "CORD", "WORD", "WORM", "WARM"],
  ["HEAD", "HEAL", "TEAL", "TELL", "TALL", "TAIL"],
  ["LOVE", "ROVE", "ROTE", "RATE", "HATE"],
];

const meta = {
  slug: "word-ladder-morph",
  name: "Word Ladder Morph",
  category: "lettering",
  note: "A word ladder where one big letter at a time dissolves and re-forms into its neighbour, turning COLD into WARM while the steps are listed beside it.",
  tags: ["words", "morph", "puzzle", "letters", "hero", "text"],
  cols: 84, rows: 20, fps: 30,
  // 0 settled, 1 forming, 2 leaving, 3 muted, 4 frame, 5 changed letter, 6 done green, 7 dim
  palette: palette(["#e6edf3", "#79c0ff", "#ff7b72", "#8b949e", "#30363d", "#ffa657", "#7ee787", "#484f58"]),
};

const STEP = 1.5, MORPH = 0.7, END_HOLD = 2.2;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(17);
  // random order in which the 25 pixels of a slot switch over
  const order = [];
  for (let s = 0; s < 4; s++) { const o = [...Array(25).keys()].map((i) => [i, r()]).sort((a, b) => a[1] - b[1]).map((a) => a[0]); const rank = new Array(25); o.forEach((p, k) => (rank[p] = k)); order.push(rank); }
  const plans = LADDERS.map((L) => ({ L, dur: (L.length - 1) * STEP + END_HOLD + STEP }));
  const total = plans.reduce((a, p) => a + p.dur, 0);
  const X0 = 4, Y0 = 6, SW = 12; // each letter drawn 2 cells wide per pixel
  return (t) => {
    g.clear();
    let lt = ((t % total) + total) % total, li = 0;
    while (lt >= plans[li].dur) { lt -= plans[li].dur; li++; }
    const L = plans[li].L;
    const prevLadder = plans[(li + plans.length - 1) % plans.length].L;
    // step index and morph progress; step 0 morphs in from the last word of the previous ladder
    const si = Math.min(L.length - 1, Math.floor(lt / STEP));
    const st = lt - si * STEP;
    const from = si === 0 ? prevLadder[prevLadder.length - 1] : L[si - 1];
    const to = L[si];
    const m = Math.min(1, st / MORPH);
    // frame + header
    g.box(0, 0, cols, rows, "round", "4");
    g.text(3, 1, "WORD LADDER", "3");
    g.text(16, 1, `·  ${L[0]} to ${L[L.length - 1]}  ·  one letter per step`, "7");
    g.hline(1, cols - 2, 2, "─", "4");
    // big word
    for (let s = 0; s < 4; s++) {
      const a = bits(from[s]), b = bits(to[s]);
      const changing = from[s] !== to[s];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
        const p = j * 5 + i;
        const flipped = changing && order[s][p] / 25 < m;
        const on = flipped ? b[j][i] : a[j][i];
        let co = "0";
        if (changing && m < 1) co = flipped ? "1" : a[j][i] && !b[j][i] ? "2" : "0";
        else if (changing && st < MORPH + 0.5) co = "5";
        if (on) { g.set(X0 + s * SW + i * 2, Y0 + j, "█", co); g.set(X0 + s * SW + i * 2 + 1, Y0 + j, "█", co); }
        else if (changing && m < 1 && (a[j][i] || b[j][i])) { g.set(X0 + s * SW + i * 2, Y0 + j, "░", "4"); g.set(X0 + s * SW + i * 2 + 1, Y0 + j, "░", "4"); }
      }
      // marker under the changing slot
      if (changing && si > 0) g.text(X0 + s * SW + 3, Y0 + 6, "▲▲▲▲", "5");
    }
    const done = si === L.length - 1 && st > MORPH;
    g.text(X0, Y0 + 9, done ? `solved in ${L.length - 1} steps` : `step ${si} of ${L.length - 1}`, done ? "6" : "3");
    // the ladder so far
    const LX = 56;
    g.vline(LX - 3, 4, rows - 3, "│", "4");
    g.text(LX, 4, "STEPS", "3");
    L.forEach((w, k) => {
      const y = 6 + k * 2;
      if (k > si) { g.text(LX, y, "· · · ·", "7"); return; }
      const prev = k > 0 ? L[k - 1] : null;
      for (let c = 0; c < 4; c++) {
        const ch = prev && prev[c] !== w[c];
        g.set(LX + c * 2, y, w[c], ch ? "5" : k === si ? "0" : "3");
      }
      if (k < L.length - 1 && k < si) g.text(LX + 3, y + 1, "↓", "7");
      if (k === si) g.text(LX + 10, y, "◄", done ? "6" : "1");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
