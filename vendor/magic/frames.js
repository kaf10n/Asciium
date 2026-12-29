// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"circuit-trace":()=>{
/* circuit-trace: copper circuit traces with pads and vias, signals racing along them. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const GR = gradient(["#123321", "#1f6f43", "#2ea043", "#7ee787", "#e6ffed"], 8);  // 0..7
const CY = gradient(["#12283a", "#1f5f8f", "#58a6ff", "#a5d6ff", "#f0f8ff"], 8);  // 8..15
const pal = palette([...GR, ...CY, "#9e6a03", "#d29922", "#f2cc60", "#30363d"]); // g h i copper, j dim

const meta = {
  slug: "circuit-trace",
  name: "Circuit Trace",
  category: "frames",
  note: "A strip of circuit board traces with copper pads and vias, green and blue signals racing along them.",
  tags: ["divider", "circuit", "tech", "readme", "hardware", "dashboard"],
  cols: 96, rows: 8, fps: 24,
  palette: pal,
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(11);
  const paths = [];   // each: { cells: [[x,y,ch]], speed, phase, fam }
  for (let lane = 0; lane < 4; lane++) {
    const y0 = lane * 2;
    let x = Math.floor(r() * 3);
    while (x < cols - 6) {
      const len = 18 + Math.floor(r() * 30);
      const end = Math.min(cols - 1, x + len);
      const cells = [[x, y0, "●"]];
      let cx = x + 1, y = y0, lastBack = -99;
      while (cx < end) {
        if (y === y0 && cx + 6 < end && cx > lastBack + 5 && r() < 0.12) {
          const back = Math.min(end - 2, cx + 3 + Math.floor(r() * 8));
          cells.push([cx, y0, "┐"], [cx, y0 + 1, "└"]);
          for (let k = cx + 1; k < back; k++) cells.push([k, y0 + 1, r() < 0.06 ? "○" : "─"]);
          cells.push([back, y0 + 1, "┘"], [back, y0, "┌"]);
          cx = back + 1; lastBack = back;
          continue;
        }
        cells.push([cx, y0, r() < 0.05 ? "○" : "─"]);
        cx++;
      }
      cells.push([end, y0, "●"]);
      paths.push({ cells, speed: 14 + r() * 18, phase: r() * 100, fam: r() < 0.35 ? 8 : 0, n: 1 + Math.floor(r() * 2) });
      x = end + 2 + Math.floor(r() * 3);
    }
  }
  return (t) => {
    g.clear();
    for (const p of paths) {
      const L = p.cells.length;
      const lit = new Float32Array(L);
      for (let s = 0; s < p.n; s++) {
        const span = L + 12;
        const head = ((t * p.speed + p.phase + s * span / p.n) % span) - 2;
        for (let i = 0; i < L; i++) {
          const d = head - i;
          if (d >= 0 && d < 7) lit[i] = Math.max(lit[i], 1 - d / 7);
        }
      }
      p.cells.forEach(([x, y, ch], i) => {
        const v = lit[i];
        if (ch === "●" || ch === "○") g.set(x, y, ch, v > 0.3 ? KEYS[p.fam + 4 + Math.floor(v * 3.9)] : ch === "●" ? "h" : "g");
        else if (v > 0.9 && (ch === "─")) g.set(x, y, "■", KEYS[p.fam + 7]);
        else g.set(x, y, ch, KEYS[p.fam + Math.min(7, 1 + Math.floor(v * 7))]);
      });
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dotted-rule":()=>{
/* dotted-rule: a rule of dots with soft pulses of light swelling along it. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const LV = gradient(["#2a3038", "#2f4a6b", "#3f78b5", "#79c0ff", "#bfe0ff", "#f2f8ff"], 12); // 0..11
const WARM = gradient(["#3a2a1e", "#7a4a22", "#d98a3a", "#ffa657", "#ffd3a8", "#fff4e8"], 12); // 12..23

const meta = {
  slug: "dotted-rule",
  name: "Pulsing Dot Rule",
  category: "frames",
  note: "A quiet rule of dots where soft pulses of light swell and travel from end to end.",
  tags: ["divider", "readme", "dots", "separator", "minimal"],
  cols: 90, rows: 3, fps: 24,
  palette: palette([...LV, ...WARM]),
};

const makeArtwork = function create() {
  const { cols } = meta;
  const g = new Grid(cols, meta.rows);
  return (t) => {
    g.clear();
    const span = cols + 24;
    const pulses = [
      [((t * 22) % span) - 12, 0],
      [((t * 22 + span / 2) % span) - 12, 0],
      [cols - (((t * 15 + 30) % span) - 12), 12],
    ];
    for (let x = 1; x < cols - 1; x += 2) {
      let best = 0, fam = 0;
      for (const [p, f] of pulses) {
        const d = (x - p) / 5;
        const v = Math.exp(-d * d);
        if (v > best) { best = v; fam = f; }
      }
      const breathe = 0.08 + 0.06 * Math.sin(t * 1.5 + x * 0.3);
      const v = Math.min(1, breathe + best);
      const ch = v > 0.8 ? "●" : v > 0.5 ? "•" : "·";
      g.set(x, 1, ch, KEYS[fam + Math.min(11, Math.floor(v * 12))]);
      if (best > 0.55) {
        const k = KEYS[fam + Math.min(11, Math.floor(best * 6))];
        g.set(x, 0, "·", k); g.set(x, 2, "·", k);
      }
    }
    g.set(0, 1, "◇", KEYS[3]); g.set(cols - 1, 1, "◇", KEYS[3]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"double-line-frame":()=>{
/* double-line-frame: a double-line box frame with two comets of light chasing around it. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const GOLD = gradient(["#4a3f28", "#8a6a2a", "#e3b341", "#fff1c2"], 8);  // 0..7
const BLUE = gradient(["#26303c", "#2f5f8f", "#79c0ff", "#e8f4ff"], 8);  // 8..15

const meta = {
  slug: "double-line-frame",
  name: "Double Line Frame",
  category: "frames",
  note: "A double-line box frame with an inner rule, while comets of gold and blue light chase each other round it.",
  tags: ["border", "frame", "box", "readme", "terminal"],
  cols: 72, rows: 9, fps: 24,
  palette: palette([...GOLD, ...BLUE]),
};

function perimeter(x0, y0, w, h) {
  const p = [];
  for (let x = x0; x < x0 + w; x++) p.push([x, y0]);
  for (let y = y0 + 1; y < y0 + h; y++) p.push([x0 + w - 1, y]);
  for (let x = x0 + w - 2; x >= x0; x--) p.push([x, y0 + h - 1]);
  for (let y = y0 + h - 2; y >= y0 + 1; y--) p.push([x0, y]);
  return p;
}

const HEAVY = { "─": "━", "│": "┃", "┌": "┏", "┐": "┓", "└": "┗", "┘": "┛" };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const outer = perimeter(0, 0, cols, rows);
  const inner = perimeter(2, 1, cols - 4, rows - 2);
  const glow = (P, i, head, len) => {
    const n = P.length;
    const d = (((head - i) % n) + n) % n;   // cells behind the head
    return d < len ? 1 - d / len : 0;
  };
  return (t) => {
    g.clear();
    g.box(0, 0, cols, rows, "double", KEYS[2]);
    g.box(2, 1, cols - 4, rows - 2, "light", KEYS[9]);
    const n = outer.length, m = inner.length;
    const h1 = (t * 26) % n, h2 = (t * 26 + n / 2) % n, h3 = m - ((t * 18) % m);
    outer.forEach(([x, y], i) => {
      const a = glow(outer, i, Math.floor(h1), 22), b = glow(outer, i, Math.floor(h2), 22);
      if (a > 0.97 || b > 0.97) { g.set(x, y, "◆", a > 0.97 ? KEYS[7] : KEYS[15]); return; }
      if (a > 0.02) g.set(x, y, g.get(x, y), KEYS[Math.min(7, 1 + Math.floor(a * 7))]);
      else if (b > 0.02) g.set(x, y, g.get(x, y), KEYS[8 + Math.min(7, 1 + Math.floor(b * 7))]);
    });
    inner.forEach(([x, y], i) => {
      const n2 = inner.length;
      const d = (((i - Math.floor(h3)) % n2) + n2) % n2;
      if (d === 0) { const c0 = g.get(x, y); g.set(x, y, HEAVY[c0] || c0, KEYS[15]); }
      else if (d < 14) g.set(x, y, g.get(x, y), KEYS[8 + Math.min(7, 1 + Math.floor((1 - d / 14) * 6))]);
    });
    // ornaments on the outer frame
    const mx = Math.floor(cols / 2);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    for (const y of [0, rows - 1]) {
      g.set(mx - 1, y, "╡", KEYS[2]); g.set(mx, y, "◆", KEYS[4 + Math.floor(pulse * 3)]); g.set(mx + 1, y, "╞", KEYS[2]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"heartbeat-rule":()=>{
/* heartbeat-rule: an ECG heartbeat trace swept across a rule like a bedside monitor. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const GR = gradient(["#0f2a17", "#1b5e2e", "#2ea043", "#7ee787", "#d8ffe0", "#ffffff"], 12); // 0..11
const pal = palette([...GR, "#ff7b72", "#9a3b3b", "#8b949e"]);                                // c heart, d dim heart, e muted

const meta = {
  slug: "heartbeat-rule",
  name: "Heartbeat Rule",
  category: "frames",
  note: "A green ECG heartbeat trace swept across the page like a bedside monitor, with a heart that beats on every spike.",
  tags: ["divider", "ecg", "heartbeat", "readme", "health", "monitor"],
  cols: 96, rows: 7, fps: 30,
  palette: pal,
};

const gs = (u, m, s) => Math.exp(-(((u - m) / s) ** 2));
const beat = (u) => 0.6 * gs(u, 0.15, 0.035) - 0.5 * gs(u, 0.3, 0.014) + 3.4 * gs(u, 0.34, 0.016) - 1.5 * gs(u, 0.385, 0.016) + 1.0 * gs(u, 0.6, 0.05);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 6, W = cols - X0, PER = 30, BASE = 4;
  const yAt = (x) => BASE - beat((((x - X0) / PER) % 1 + 1) % 1);
  // precompute the trace: for each column, a list of [row, char]
  const trace = [];
  for (let x = X0; x < cols; x++) {
    let lo = Infinity, hi = -Infinity;
    for (let s = 0; s <= 1; s += 0.125) { const y = yAt(x + s); if (y < lo) lo = y; if (y > hi) hi = y; }
    const r0 = Math.round(yAt(x)), r1 = Math.round(yAt(x + 1));
    const a = Math.round(lo), b = Math.round(hi);
    const cells = [];
    if (a === b) cells.push([a, "─"]);
    else if (b - a === 1 && r0 !== r1) cells.push([Math.min(r0, r1), r1 < r0 ? "╱" : "╲"], [Math.max(r0, r1), r1 < r0 ? "╱" : "╲"]);
    else for (let r = a; r <= b; r++) cells.push([r, "│"]);
    trace.push(cells);
  }
  const rCols = [];
  for (let x = X0; x < cols; x++) if (((x - X0) % PER) === Math.round(0.34 * PER)) rCols.push(x - X0);
  return (t) => {
    g.clear();
    const cur = (t * 30) % W;
    for (let i = 0; i < W; i++) {
      const age = (((cur - i) % W) + W) % W;
      if (age > W * 0.82) continue;                    // the gap ahead of the sweep
      const v = Math.max(0, 1 - age / (W * 0.82));
      const k = KEYS[Math.min(11, Math.floor(1 + v * v * 10))];
      for (const [r, ch] of trace[i]) g.set(X0 + i, r, ch, age < 1 ? KEYS[11] : k);
    }
    // heart beats as the sweep crosses each spike
    let since = 99;
    for (const rc of rCols) { const d = (((cur - rc) % W) + W) % W; if (d < since) since = d; }
    const hot = since < 4;
    g.set(2, 2, "♥", hot ? "c" : "d");
    if (hot) { g.set(1, 2, "·", "c"); g.set(3, 2, "·", "c"); }
    g.text(1, 4, "72", "e"); g.text(1, 5, "bpm", "e");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"marching-ants-frame":()=>{
/* marching-ants-frame: a rectangular selection frame with dashes marching around it. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "marching-ants-frame",
  name: "Marching Ants Frame",
  category: "frames",
  note: "A rectangular selection frame with dashes marching clockwise around an empty middle.",
  tags: ["border", "frame", "selection", "readme", "box"],
  cols: 60, rows: 9, fps: 20,
  palette: palette(["#e6edf3", "#484f58", "#79c0ff", "#8b949e"]),
};

function perimeter(w, h) {
  const p = [];
  for (let x = 0; x < w; x++) p.push([x, 0, "h"]);
  for (let y = 1; y < h; y++) p.push([w - 1, y, "v"]);
  for (let x = w - 2; x >= 0; x--) p.push([x, h - 1, "h"]);
  for (let y = h - 2; y >= 1; y--) p.push([0, y, "v"]);
  return p;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const P = perimeter(cols, rows);
  const corners = { "0,0": "┏", [`${cols - 1},0`]: "┓", [`0,${rows - 1}`]: "┗", [`${cols - 1},${rows - 1}`]: "┛" };
  return (t) => {
    g.clear();
    const step = Math.floor(t * 10);
    P.forEach(([x, y, d], i) => {
      const on = (((i - step) % 8) + 8) % 8 < 4;
      const c = corners[`${x},${y}`];
      if (c) { g.set(x, y, c, "0"); return; }
      if (d === "h") g.set(x, y, on ? "━" : "╌", on ? "0" : "1");
      else g.set(x, y, on ? "┃" : "╎", on ? "0" : "1");
    });
    // small resize handles at edge midpoints
    const mx = Math.floor(cols / 2), my = Math.floor(rows / 2);
    g.set(mx, 0, "■", "2"); g.set(mx, rows - 1, "■", "2");
    g.set(0, my, "■", "2"); g.set(cols - 1, my, "■", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"neon-border":()=>{
/* neon-border: a rounded neon tube frame that glows, shifts hue and buzzes now and then. */
const { Grid, palette, gradient, KEYS, fract }=lib_kit;

const HUES = gradient(["#ff3ea5", "#b84dff", "#3ef0ff", "#b84dff", "#ff3ea5"], 9).slice(0, 8);
// for each hue, 4 intensity levels: deep glow, glow, tube, hot core
const pal = [];
for (const h of HUES) { const r = gradient(["#0d0612", h, "#ffffff"], 7); pal.push(r[2], r[3], r[4], r[5]); }

const meta = {
  slug: "neon-border",
  name: "Neon Border",
  category: "frames",
  note: "A rounded neon tube frame that glows into the dark, sliding from pink to cyan and buzzing now and then.",
  tags: ["border", "frame", "neon", "glow", "hero", "readme"],
  cols: 84, rows: 9, fps: 24,
  palette: palette(pal),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const x0 = 3, x1 = cols - 4, y0 = 2, y1 = rows - 3;
  return (t) => {
    g.clear();
    // global flicker: two brief dips per cycle; one corner segment buzzes
    const c = fract(t * 0.29);
    const flick = c < 0.03 ? 0.35 : c > 0.5 && c < 0.515 ? 0.55 : 1;
    const buzz = fract(t * 0.21) < 0.3 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 37)) : 1;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let d;
      const inside = x >= x0 && x <= x1 && y >= y0 && y <= y1;
      if (inside) d = Math.min(x - x0, x1 - x, (y - y0) * 2, (y1 - y) * 2);
      else d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1) * 2);
      if (d > 5) continue;
      const hue = Math.floor(fract(x / cols * 0.9 + y * 0.01 - t * 0.07) * 8) % 8;
      let f = flick * (x > x1 - 14 && y < y0 + 2 ? buzz : 1);
      if (d < 0.5) {
        let ch = y === y0 || y === y1 ? "─" : "│";
        if (x === x0 && y === y0) ch = "╭"; else if (x === x1 && y === y0) ch = "╮";
        else if (x === x0 && y === y1) ch = "╰"; else if (x === x1 && y === y1) ch = "╯";
        g.set(x, y, ch, KEYS[hue * 4 + (f > 0.8 ? 3 : 2)]);
      } else {
        const v = Math.exp(-d / 2.2) * f * (inside ? 0.85 : 1);
        if (v < 0.1) continue;
        const ch = v > 0.5 ? "▒" : v > 0.25 ? "░" : "·";
        g.set(x, y, ch, KEYS[hue * 4 + (v > 0.4 ? 1 : 0)]);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pulse-line":()=>{
/* pulse-line: pulses of light with glowing tails racing along a thin line. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const CY = gradient(["#21262d", "#1f4f7a", "#2f8fd8", "#79c0ff", "#d6ecff", "#ffffff"], 10); // 0..9
const OR = gradient(["#21262d", "#6a3a14", "#c46a22", "#ffa657", "#ffe1c2", "#ffffff"], 10); // 10..19

const meta = {
  slug: "pulse-line",
  name: "Pulse Line",
  category: "frames",
  note: "Two pulses of light with glowing tails race in opposite directions along a thin line and light its end caps.",
  tags: ["divider", "readme", "line", "glow", "separator", "loader"],
  cols: 96, rows: 3, fps: 30,
  palette: palette([...CY, ...OR]),
};

const makeArtwork = function create() {
  const { cols } = meta;
  const g = new Grid(cols, meta.rows);
  const span = cols + 40;
  return (t) => {
    g.clear();
    const pa = ((t * 34) % span) - 10;                 // cyan, left to right
    const pb = cols - (((t * 26 + 50) % span) - 10);  // orange, right to left
    for (let x = 1; x < cols - 1; x++) {
      const da = pa - x, db = x - pb;
      const ia = da >= 0 ? Math.exp(-da / 7) : Math.exp(da * 1.5);
      const ib = db >= 0 ? Math.exp(-db / 7) : Math.exp(db * 1.5);
      const [i, base] = ia >= ib ? [ia, 0] : [ib, 10];
      if (i < 0.06) { g.set(x, 1, "─", KEYS[0]); continue; }
      const head = Math.abs(ia >= ib ? da : db) < 0.6;
      g.set(x, 1, head ? "●" : i > 0.35 ? "━" : "─", KEYS[base + Math.min(9, 1 + Math.floor(i * 9))]);
      if (i > 0.3) {
        const k = KEYS[base + Math.min(9, Math.floor(i * 6))];
        g.set(x, 0, "▁", k); g.set(x, 2, "▔", k);
      }
    }
    const capA = Math.max(Math.exp(-Math.abs(pa - (cols - 1)) / 3), Math.exp(-Math.abs(pb - (cols - 1)) / 3));
    const capB = Math.max(Math.exp(-Math.abs(pa) / 3), Math.exp(-Math.abs(pb) / 3));
    g.set(0, 1, "◆", KEYS[2 + Math.floor(capB * 7)]);
    g.set(cols - 1, 1, "◆", KEYS[2 + Math.floor(capA * 7)]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rope-divider":()=>{
/* rope-divider: a thick twisted rope whose strands roll along as it turns. */
const { Grid, palette, gradient, KEYS, fract, clamp, TAU }=lib_kit;

const ROPE = gradient(["#1e120a", "#4a2c15", "#8a5a2b", "#c48a4a", "#e9c38a", "#fff0d2"], 12);

const meta = {
  slug: "rope-divider",
  name: "Twisted Rope",
  category: "frames",
  note: "A thick twisted rope laid across the page, its strands rolling along as it slowly turns.",
  tags: ["divider", "rope", "nautical", "readme", "separator"],
  cols: 96, rows: 5, fps: 20,
  palette: palette(ROPE),
};

const SH = "░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  return (t) => {
    g.clear();
    for (let y = 0; y < rows; y++) {
      const v = (y - 2) / 2.4;
      const cyl = Math.sqrt(Math.max(0, 1 - v * v));
      const light = 0.85 - v * 0.25;                  // lit from above
      for (let x = 0; x < cols; x++) {
        const s = fract((x + y * 2.2) / 7 - t * 0.7);
        const strand = 0.5 + 0.5 * Math.cos(s * TAU);
        const fib = 0.08 * Math.sin(x * 2.3 + y * 5.1);
        const b = clamp(cyl * light * (0.25 + 0.75 * strand) + fib);
        const k = KEYS[Math.min(11, Math.floor(b * 12))];
        if (y === 0) g.set(x, y, "▄", k);
        else if (y === rows - 1) g.set(x, y, "▀", KEYS[Math.min(11, Math.floor(b * 9))]);
        else if (strand < 0.18) g.set(x, y, "╱", KEYS[1]);
        else g.set(x, y, SH[Math.min(3, Math.floor(b * 4.5))], k);
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"scroll-banner-frame":()=>{
/* scroll-banner-frame: a crimson ribbon banner with folded, notched tails and a sheen sliding over the cloth. */
const { Grid, palette, gradient, KEYS, clamp }=lib_kit;

const RIB = gradient(["#2a0610", "#6e1022", "#b3203a", "#e8475a", "#ff8a8a", "#ffd0c8"], 12); // 0..11
const GOLD = gradient(["#6b4a12", "#c9962e", "#ffd877", "#fff3c4"], 4);                         // 12..15

const meta = {
  slug: "scroll-banner-frame",
  name: "Ribbon Banner",
  category: "frames",
  note: "A crimson ribbon banner with folded, notched tails, gold trim and a sheen sliding across the cloth.",
  tags: ["banner", "ribbon", "frame", "header", "readme", "hero"],
  cols: 96, rows: 9, fps: 20,
  palette: palette([...RIB, ...GOLD]),
};

const SH = " ░▒▓█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const bx0 = 12, bx1 = cols - 13;           // band columns
  const by0 = 0, by1 = 6;                    // band rows
  const ty0 = 3, ty1 = 8;                    // tail rows
  const tw = 16;                             // tail width (incl. part behind band)
  const orn = "──────────  ◆  ──────────";
  return (t) => {
    g.clear();
    const sheen = ((t * 18) % (bx1 - bx0 + 40)) + bx0 - 20;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const inBand = x >= bx0 && x <= bx1 && y >= by0 && y <= by1;
      if (inBand) {
        const ripple = 0.16 * Math.sin(x * 0.22 - t * 2.4) + 0.08 * Math.sin(x * 0.09 + t * 1.1);
        const prof = 1 - Math.abs((y - 3) / 3.6) ** 2;      // brighter across the middle of the cloth
        const sh = Math.exp(-((((x - sheen) + (y - 3) * 2) / 5) ** 2)) * 0.45;
        const v = clamp(0.2 + prof * 0.5 + ripple + sh);
        if (y === by0) g.set(x, y, "▄", KEYS[Math.min(11, 2 + Math.floor(v * 7))]);
        else if (y === by1) g.set(x, y, "▀", KEYS[Math.min(11, 1 + Math.floor(v * 6))]);
        else g.set(x, y, SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[Math.min(11, 1 + Math.floor(v * 10))]);
        continue;
      }
      // tails, left and right, mirrored
      const lx = x < cols / 2 ? x : cols - 1 - x;
      if (lx < tw && y >= ty0 && y <= ty1) {
        const notch = 4 * (1 - Math.abs(y - 5.5) / 3);
        if (lx < notch) continue;
        const fold = lx >= bx0 && y > by1;   // the folded strip that tucks behind the band
        if (fold) {
          if (lx - bx0 > (y - by1 - 1) * 2 + 1) continue; // triangular fold
          g.set(x, y, "▓", KEYS[1]);
          continue;
        }
        const ripple = 0.12 * Math.sin(lx * 0.5 - t * 2.4);
        const v = clamp(0.25 + (1 - Math.abs(y - 5.5) / 3) * 0.3 + ripple);
        g.set(x, y, SH[2 + Math.min(2, Math.floor(v * 3))], KEYS[Math.min(7, 1 + Math.floor(v * 7))]);
      }
    }
    // gold trim lines and centre ornament
    for (let x = bx0 + 2; x <= bx1 - 2; x++) {
      const tw2 = Math.exp(-(((x - sheen) / 6) ** 2));
      const k = KEYS[12 + Math.min(3, 1 + Math.floor(tw2 * 3))];
      g.set(x, 1, "═", k); g.set(x, 5, "═", k);
    }
    const ox = Math.floor((cols - orn.length) / 2);
    for (let i = 0; i < orn.length; i++) {
      if (orn[i] === " ") continue;
      const tw2 = Math.exp(-(((ox + i - sheen) / 6) ** 2));
      g.set(ox + i, 3, orn[i], KEYS[12 + Math.min(3, (orn[i] === "◆" ? 2 : 1) + Math.floor(tw2 * 2))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"stars-divider":()=>{
/* stars-divider: a band of twinkling dots and sparkling stars. */
const { Grid, palette, gradient, KEYS, rng }=lib_kit;

const W = gradient(["#2a2f3a", "#6e7a96", "#c9d4ee", "#ffffff"], 6);   // 0..5 white-blue
const Y = gradient(["#3a3424", "#9a8550", "#f2d78a", "#fff8dc"], 6);   // 6..11 gold
const P = gradient(["#2e2640", "#6e5a9a", "#d2a8ff", "#f6eeff"], 6);   // 12..17 lilac

const meta = {
  slug: "stars-divider",
  name: "Twinkle Star Band",
  category: "frames",
  note: "A narrow band of twinkling dots and four-pointed sparkles that bloom and fade in white, gold and lilac.",
  tags: ["divider", "stars", "sparkle", "readme", "night", "separator"],
  cols: 96, rows: 5, fps: 20,
  palette: palette([...W, ...Y, ...P]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(42);
  const small = Array.from({ length: 120 }, () => {
    const y = Math.floor(r() * rows);
    return [Math.floor(r() * cols), y, r() * 6.28, 1 + r() * 2.5, Math.floor(r() * 3) * 6, y === 2 ? 1 : y === 0 || y === 4 ? 0.6 : 0.85];
  });
  const big = [8, 24, 39, 57, 72, 88].map((x, i) => [x, 2, i * 1.3, 1.1 + (i % 3) * 0.25, (i % 3) * 6]);
  return (t) => {
    g.clear();
    for (const [x, y, ph, sp, fam, w] of small) {
      const b = (0.5 + 0.5 * Math.sin(t * sp + ph)) * w;
      if (b < 0.12) continue;
      const ch = b > 0.8 ? "*" : b > 0.55 ? "+" : b > 0.32 ? "•" : "·";
      g.set(x, y, ch, KEYS[fam + Math.min(5, Math.floor(b * 6))]);
    }
    for (const [x, y, ph, sp, fam] of big) {
      const b = Math.max(0, Math.sin(t * sp + ph));
      const L = Math.round(b * 4);
      for (let i = 1; i <= L; i++) {
        const k = KEYS[fam + Math.max(1, Math.min(5, Math.floor((1 - i / 5) * b * 6)))];
        g.set(x - i, y, i === L ? "·" : "─", k); g.set(x + i, y, i === L ? "·" : "─", k);
      }
      if (b > 0.45) { const k = KEYS[fam + Math.floor(b * 4)]; g.set(x, y - 1, "│", k); g.set(x, y + 1, "│", k); }
      if (b > 0.85) { const k = KEYS[fam + 2]; g.set(x, y - 2, "·", k); g.set(x, y + 2, "·", k); }
      g.set(x, y, b > 0.6 ? "◆" : b > 0.25 ? "◇" : "·", KEYS[fam + Math.min(5, 1 + Math.floor(b * 5))]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"wave-divider":()=>{
/* wave-divider: two soft sine waves rolling across a band, shifting through a cool to warm gradient. */
const { Grid, palette, gradient, KEYS, TAU }=lib_kit;

const N = 20;
const BRIGHT = gradient(["#79c0ff", "#a5a8ff", "#d2a8ff", "#ff7bb0", "#ffa657", "#ff7bb0", "#d2a8ff", "#79c0ff"], N); // 0..19
const DIM = gradient(["#1f3a5c", "#2e2f5e", "#40305e", "#5a2a48", "#5a3a22", "#5a2a48", "#40305e", "#1f3a5c"], N); // 20..39

const meta = {
  slug: "wave-divider",
  name: "Wave Divider",
  category: "frames",
  note: "Two soft sine waves roll across a thin band, their colour drifting from blue to pink to orange.",
  tags: ["divider", "readme", "wave", "gradient", "separator"],
  cols: 96, rows: 7, fps: 24,
  palette: palette([...BRIGHT, ...DIM]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const H = rows * 2; // height in half cells
  const mid = H / 2 - 0.5;

  // draw one wave as a thick half-cell line; fn(x) gives height in half cells
  function wave(fn, thick, base, glyphs) {
    for (let x = 0; x < cols; x++) {
      let lo = Infinity, hi = -Infinity;
      for (let s = -0.5; s <= 0.5; s += 0.25) {
        const h = fn(x + s);
        if (h < lo) lo = h; if (h > hi) hi = h;
      }
      lo = Math.round(lo - thick); hi = Math.round(hi + thick);
      const ci = base + (((Math.floor(x / cols * N * 1.0 + glyphs.shift) % N) + N) % N);
      for (let y = 0; y < rows; y++) {
        const top = 2 * y >= lo && 2 * y <= hi, bot = 2 * y + 1 >= lo && 2 * y + 1 <= hi;
        if (top && bot) g.set(x, y, glyphs.full, KEYS[ci]);
        else if (top) g.set(x, y, "▀", KEYS[ci]);
        else if (bot) g.set(x, y, "▄", KEYS[ci]);
      }
    }
  }

  return (t) => {
    g.clear();
    const shift = -t * 4;
    // faint baseline dots
    for (let x = 1; x < cols; x += 3) g.set(x, Math.floor(rows / 2), "·", KEYS[20 + (Math.floor(x / cols * N - shift) % N + N) % N]);
    // back wave, dim and slower
    wave((x) => mid + (H * 0.32) * Math.sin(x * TAU / 64 + t * 1.3 + 1.7), 0.2, 20, { full: "▓", shift: shift + 6 });
    // front wave, bright, amplitude breathing gently
    wave((x) => mid + (H * 0.36) * Math.sin(x * TAU / 44 - t * 2.1) * (0.8 + 0.2 * Math.sin(x * 0.07 + t * 0.9)), 0, 0, { full: "█", shift });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"zigzag-rule":()=>{
/* zigzag-rule: a doubled chevron zigzag scrolling sideways with a travelling colour gradient. */
const { Grid, palette, gradient, KEYS }=lib_kit;

const N = 24;
const A = gradient(["#7ee787", "#79c0ff", "#d2a8ff", "#ff7b72", "#ffa657", "#7ee787"], N);        // 0..23
const B = gradient(["#2f6b3a", "#2f557a", "#5a4a7a", "#7a3a36", "#7a5530", "#2f6b3a"], N);        // 24..47

const meta = {
  slug: "zigzag-rule",
  name: "Zigzag Rule",
  category: "frames",
  note: "A doubled zigzag rule that scrolls sideways while a rainbow gradient slides along it.",
  tags: ["divider", "readme", "zigzag", "chevron", "separator"],
  cols: 90, rows: 5, fps: 20,
  palette: palette([...A, ...B]),
};

const makeArtwork = function create() {
  const { cols } = meta;
  const g = new Grid(cols, meta.rows);
  const P = 8;
  return (t) => {
    g.clear();
    const off = Math.floor(t * 6);
    for (let x = 0; x < cols; x++) {
      const u = (((x + off) % P) + P) % P;
      const y = u < 4 ? 3 - u : u - 4;
      const ch = u < 4 ? "╱" : "╲";
      const ci = ((Math.floor((x - t * 14) / cols * N * 1.5) % N) + N) % N;
      g.set(x, y, ch, KEYS[ci]);
      g.set(x, y + 1, ch, KEYS[24 + ((ci + 3) % N)]);
      // sparkle dots in the hollows of the chevrons
      if (u === 0) g.set(x, 0, Math.sin(t * 3 + x) > 0.3 ? "•" : "·", KEYS[(ci + 6) % N]);
      if (u === 4) g.set(x, 4, Math.cos(t * 3 + x) > 0.3 ? "•" : "·", KEYS[(ci + 12) % N]);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
