// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"bar-chart-race":()=>{
/* bar-chart-race: horizontal bars racing and reordering by value, year by year. */
const { Grid, palette, noise2, bigText, clamp, smooth }=lib_kit;

const meta = {
  slug: "bar-chart-race",
  name: "Bar Chart Race",
  category: "live-data",
  note: "Ten city bars racing year by year, swapping places as their populations grow.",
  tags: ["chart", "race", "dashboard", "data", "hero"],
  cols: 76, rows: 25, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#56d4dd", "#f2cc60", "#f778ba", "#a5d6ff", "#bbe58c", "#484f58", "#30363d"]),
};

const CITIES = [
  ["Tokyo", 34, 0.10], ["Delhi", 18, 0.95], ["Shanghai", 16, 0.80], ["Dhaka", 11, 1.10], ["Cairo", 13, 0.55],
  ["Lagos", 7, 1.60], ["Mumbai", 17, 0.45], ["Sao Paulo", 18, 0.30], ["Mexico City", 19, 0.25], ["Karachi", 10, 1.00],
];
const COLS = "23456789ab";
const PART = " ▏▎▍▌▋▊▉";
const Y0 = 2000, YEARS = 24, STEP = 0.9;

function value(i, yr) {
  const [, base, gr] = CITIES[i];
  const p = yr / YEARS;
  return base * (1 + gr * p) + 2.2 * (noise2(yr * 0.35, i * 7.3, 3) - 0.5);
}
function ranks(yr) {
  const v = CITIES.map((_, i) => value(i, yr));
  const order = v.map((_, i) => i).sort((a, b) => v[b] - v[a]);
  const r = new Array(v.length);
  order.forEach((idx, k) => (r[idx] = k));
  return r;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const rk = [];
  for (let y = 0; y <= YEARS; y++) rk.push(ranks(y));
  const LABEL = 14, BAR0 = 15, BARW = 50;
  return (t) => {
    g.clear();
    const loop = t % (YEARS * STEP + 3);
    const yr = Math.min(YEARS, loop / STEP);
    const yi = Math.floor(yr), f = smooth(clamp((yr - yi) / 0.6));
    const vals = CITIES.map((_, i) => value(i, yr));
    const max = Math.max(...vals) * 1.08;
    g.text(1, 0, "Largest cities by population", "0");
    g.text(30, 0, "(millions)", "1");
    g.hline(0, meta.cols - 1, 1, "─", "d");
    // vertical gridlines
    for (let k = 0; k <= 4; k++) {
      const vx = BAR0 + Math.round(((k * 10) / max) * BARW);
      if (vx < BAR0 + BARW) { g.vline(vx, 2, 22, "┊", "d"); g.text(vx, 23, String(k * 10), "1"); }
    }
    const order = CITIES.map((_, i) => i).sort((a, b) => {
      const pa = lerpR(rk, a, yi, f), pb = lerpR(rk, b, yi, f);
      return pb - pa;
    });
    for (const i of order) {
      const pos = lerpR(rk, i, yi, f);
      const y = 2 + Math.round(pos * 2);
      const v = vals[i];
      const w = (v / max) * BARW;
      const full = Math.floor(w), part = Math.floor((w - full) * 8);
      g.text(LABEL - CITIES[i][0].length, y, CITIES[i][0], pos < 0.5 ? "0" : "1");
      for (let x = 0; x < full; x++) g.set(BAR0 + x, y, "█", COLS[i]);
      if (part) g.set(BAR0 + full, y, PART[part], COLS[i]);
      g.text(BAR0 + full + 1, y, " " + v.toFixed(1) + " ", "0");
      g.text(0, y, String(Math.round(pos) + 1).padStart(2), "1");
    }
    const yearS = String(Y0 + yi);
    for (let yy = 15; yy <= 22; yy++) for (let x = meta.cols - 19; x < meta.cols; x++) g.set(x, yy, " ");
    bigText(g, meta.cols - 17, 16, yearS, "c");
    g.text(meta.cols - 17, 22, "year", "1");
    return g.frame();
  };
}
function lerpR(rk, i, yi, f) {
  const a = rk[yi][i], b = rk[Math.min(rk.length - 1, yi + 1)][i];
  return a + (b - a) * f;
}

return {meta,create:makeArtwork};
},
"box-plot-live":()=>{
/* box-plot-live: horizontal box plots of service latency, boxes and whiskers shifting as new samples arrive. */
const { Grid, palette, noise2, rng, clamp }=lib_kit;

const meta = {
  slug: "box-plot-live",
  name: "Latency Box Plots",
  category: "live-data",
  note: "Horizontal box plots of response time for six services, the boxes, medians, whiskers and outliers shifting as each new window of samples arrives.",
  tags: ["boxplot", "latency", "chart", "monitoring", "dashboard", "data"],
  cols: 84, rows: 24, fps: 12,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#56d4dd", "#ff7b72", "#30363d", "#484f58", "#1f3a5a", "#1e4428", "#4a2e10", "#3a2c5a", "#103a3c", "#4a1c1c"]),
};

const SVC = [["auth", 38, 0.3, "2", "a"], ["search", 120, 0.45, "3", "b"], ["checkout", 210, 0.35, "4", "c"],
  ["profile", 60, 0.25, "5", "d"], ["images", 160, 0.6, "6", "e"], ["payments", 260, 0.3, "7", "f"]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 13, X1 = cols - 12, MAX = 600;
  const sx = (ms) => X0 + Math.round((Math.min(ms, MAX) / MAX) * (X1 - X0));
  return (t) => {
    g.clear();
    const win = Math.floor(t * 1.5);
    g.text(1, 0, "Response time by service", "0");
    g.text(cols - 26, 0, "window " + String(win % 1000).padStart(3, "0") + " · 500 samples", "1");
    for (let ms = 0; ms <= MAX; ms += 100) {
      const x = sx(ms);
      for (let y = 2; y < rows - 3; y++) g.set(x, y, "┊", "8");
      g.text(x - String(ms).length + 1, rows - 2, String(ms), "1");
    }
    g.text(X1 + 2, rows - 2, "ms", "1");
    g.hline(X0, X1, rows - 3, "─", "9");
    SVC.forEach(([name, base, spread, co, dim], k) => {
      const y = 3 + k * 3;
      // blend from the previous window toward this one so boxes glide
      const f = (t * 1.5) % 1, e = f * f * (3 - 2 * f);
      const at = (w) => {
        const drift = 1 + 0.35 * (noise2(w * 0.4, k * 7, 2) - 0.5) + (k === 4 ? 0.5 * Math.max(0, noise2(w * 0.3, 3, 8) - 0.6) : 0);
        const m = base * drift, s = spread * (0.8 + 0.4 * noise2(w * 0.5, k, 6));
        return [m * Math.exp(-2.2 * s), m * Math.exp(-0.7 * s), m, m * Math.exp(0.75 * s), m * Math.exp(2.4 * s)];
      };
      const a = at(win), b = at(win + 1);
      const q = a.map((v, i) => v + (b[i] - v) * e);
      const [lo, q1, md, q3, hi] = q.map(sx);
      g.text(1, y, name, "0");
      g.text(1, y + 1, "p50 " + Math.round(q[2]), "1");
      g.hline(lo, q1 - 1, y, "─", co);
      g.hline(q3 + 1, hi, y, "─", co);
      g.set(lo, y, "├", co); g.set(hi, y, "┤", co);
      for (let x = q1; x <= q3; x++) { g.set(x, y - 1, "▄", dim); g.set(x, y, "█", dim); g.set(x, y + 1, "▀", dim); }
      g.set(q1, y, "▐", co); g.set(q3, y, "▌", co);
      g.set(md, y - 1, "┬", "0"); g.set(md, y, "┃", "0"); g.set(md, y + 1, "┴", "0");
      // outliers from this window
      const r = rng(win * 31 + k);
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const ms = q[4] * (1.15 + r() * 0.9);
        const x = sx(ms);
        g.set(x, y, ms > MAX ? "►" : "•", ms > MAX * 0.8 ? "7" : co);
      }
      const p99 = Math.round(q[4]);
      g.text(cols - 10, y, "p99 " + String(p99).padStart(4), p99 > 450 ? "7" : "1");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bubble-chart-moving":()=>{
/* bubble-chart-moving: a bubble chart of income against life expectancy, the bubbles drifting decade by decade. */
const { Grid, palette, clamp, smooth, bigText }=lib_kit;

const meta = {
  slug: "bubble-chart-moving",
  name: "Wealth and Health Bubbles",
  category: "live-data",
  note: "A bubble chart of income against life expectancy for twelve regions, each bubble sized by population and drifting up and to the right decade by decade.",
  tags: ["bubble", "scatter", "chart", "animated", "data", "hero"],
  cols: 88, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#30363d", "#484f58", "#21262d", "#56d4dd"]),
};

// [label, colour, [income 1960, 2020], [life 1960, 2020], [pop 1960, 2020] (millions)]
const R = [
  ["East Asia", "5", [700, 16000], [44, 78], [800, 1600]], ["South Asia", "4", [600, 6500], [42, 70], [550, 1900]],
  ["W. Europe", "2", [9000, 45000], [69, 82], [250, 330]], ["N. America", "2", [15000, 60000], [70, 79], [200, 370]],
  ["Sub-Sahara", "3", [1200, 3800], [40, 62], [220, 1100]], ["Latin Am.", "6", [4000, 15000], [56, 75], [220, 650]],
  ["Mid. East", "a", [3000, 17000], [48, 74], [100, 450]], ["E. Europe", "2", [5000, 25000], [67, 75], [300, 330]],
  ["SE Asia", "5", [900, 11000], [50, 72], [200, 670]], ["Oceania", "6", [11000, 42000], [70, 82], [12, 42]],
  ["N. Africa", "a", [1500, 11000], [46, 74], [70, 240]], ["Central Asia", "4", [1800, 9000], [55, 71], [30, 75]],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 6, X1 = cols - 6, Y0 = 1, Y1 = rows - 3;
  const lx = (inc) => X0 + ((Math.log10(inc) - 2.6) / (5 - 2.6)) * (X1 - X0);
  const ly = (life) => Y1 - ((life - 35) / (85 - 35)) * (Y1 - Y0);
  const PER = 14;
  return (t) => {
    g.clear();
    const ph = (t % PER) / PER;
    const p = smooth(clamp(ph / 0.85));
    const year = Math.round(1960 + p * 60);
    for (let inc of [1000, 10000, 100000]) {
      const x = Math.round(lx(inc));
      for (let y = Y0; y <= Y1; y++) if (g.get(x, y) === " ") g.set(x, y, "┊", "7");
      const s = inc >= 1000 ? "$" + inc / 1000 + "k" : "$" + inc;
      g.text(x - 1, Y1 + 1, s, "1");
    }
    for (let life = 40; life <= 80; life += 10) {
      const y = Math.round(ly(life));
      for (let x = X0; x <= X1; x += 2) if (g.get(x, y) === " ") g.set(x, y, "·", "7");
      g.text(0, y, String(life), "1");
    }
    // the year sits large and quiet behind the data, on a cleared patch of grid
    for (let y = Y1 - 7; y <= Y1 - 1; y++) for (let x = X1 - 22; x <= X1 - 3; x++) g.set(x, y, " ");
    bigText(g, X1 - 20, Y1 - 6, String(year), "9");
    g.text(X0, rows - 1, "income per person (log)", "1");
    g.text(0, 0, "life expectancy", "1");
    // bubbles, biggest first so small ones stay visible on top
    const B = R.map(([name, co, inc, life, pop]) => {
      const e = (a) => a[0] * Math.pow(a[1] / a[0], p);
      return { name, co, x: lx(e(inc)), y: ly(life[0] + (life[1] - life[0]) * (p + 0.04 * Math.sin(p * 9 + name.length))), r: Math.sqrt(e(pop)) * 0.11 + 0.9 };
    }).sort((a, b) => b.r - a.r);
    for (const b of B) {
      for (let y = Math.floor(b.y - b.r / 2 - 1); y <= b.y + b.r / 2 + 1; y++) for (let x = Math.floor(b.x - b.r - 1); x <= b.x + b.r + 1; x++) {
        const d = Math.hypot((x + 0.5 - b.x) / b.r, (y + 0.5 - b.y) / (b.r / 2));
        if (d < 1) g.set(x, y, d > 0.75 ? "▓" : "█", b.co);
      }
      g.set(b.x, b.y, "●", "0");
    }
    for (const b of B.slice().reverse()) {
      if (b.r < 1.6) continue;
      const x = Math.round(b.x + b.r + 1), y = Math.round(b.y);
      let free = x + b.name.length < cols;
      for (let i = -1; i <= b.name.length && free; i++) if (/[A-Za-z.]/.test(g.get(x + i, y))) free = false;
      if (free) g.text(x - 1, y, " " + b.name + " ", "0");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"calendar-year-heatmap":()=>{
/* calendar-year-heatmap: twelve small month calendars filling in day by day with activity, a year at a glance. */
const { Grid, palette, noise2, rng, clamp }=lib_kit;

const meta = {
  slug: "calendar-year-heatmap",
  name: "Twelve Month Heatmap",
  category: "live-data",
  note: "Twelve little month calendars fill in day by day with workout minutes, darker squares for rest days and bright ones for big sessions, until the whole year is logged.",
  tags: ["calendar", "heatmap", "year", "habit", "dashboard", "data"],
  cols: 100, rows: 24, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#21262d", "#0e4429", "#006d32", "#26a641", "#39d353", "#30363d", "#484f58", "#ffa657", "#79c0ff"]),
};

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(11);
  // minutes per day: weekly rhythm, seasonal swing, the odd streak and gap
  const mins = [];
  let start = 2;   // Jan 1 is a Wednesday (0 = Monday)
  for (let d = 0; d < 365; d++) {
    const wd = (start + d) % 7;
    const season = 0.6 + 0.4 * Math.sin((d / 365) * 6.28 - 1.2);
    const rest = wd === 6 || r() < 0.12 || noise2(d * 0.08, 1, 4) < 0.25;
    mins.push(rest ? 0 : Math.round((15 + r() * 55) * season + (wd === 5 ? 30 : 0)));
  }
  const lvl = (m) => (m === 0 ? 0 : m < 25 ? 1 : m < 45 ? 2 : m < 65 ? 3 : 4);
  const PER = 15, FILL = 12;
  return (t) => {
    g.clear();
    const ph = t % PER;
    const upto = Math.min(365, Math.floor((ph / FILL) * 365));
    let doy = 0, total = 0, active = 0, streak = 0, best = 0;
    for (let d = 0; d < upto; d++) { total += mins[d]; if (mins[d]) { active++; streak++; best = Math.max(best, streak); } else streak = 0; }
    g.text(1, 0, "Workout log 2025", "0");
    const sum = (total / 60).toFixed(0) + " h  ·  " + active + " active days  ·  best streak " + best;
    g.text(cols - sum.length - 1, 0, sum, "1");
    for (let m = 0; m < 12; m++) {
      const bx = 1 + (m % 6) * 16 + (m % 6 > 2 ? 2 : 0), by = 2 + Math.floor(m / 6) * 11;
      g.text(bx, by, MON[m], "0");
      g.text(bx, by + 1, "M T W T F S S", "8");
      const first = (start + doy) % 7;
      for (let i = 0; i < DAYS[m]; i++) {
        const d = doy + i, cell = first + i;
        const x = bx + (cell % 7) * 2, y = by + 2 + Math.floor(cell / 7);
        if (d < upto) g.set(x, y, "■", String(2 + lvl(mins[d])));
        else if (d === upto) g.set(x, y, "□", "9");
        else g.set(x, y, "·", "7");
      }
      doy += DAYS[m];
    }
    // legend
    g.text(cols - 26, rows - 1, "less", "1");
    for (let q = 0; q < 5; q++) g.set(cols - 21 + q * 2, rows - 1, "■", String(2 + q));
    g.text(cols - 10, rows - 1, "more", "1");
    if (upto < 365) {
      let d = upto, m = 0;
      while (d >= DAYS[m]) { d -= DAYS[m]; m++; }
      g.text(1, rows - 1, "logging " + MON[m] + " " + (d + 1) + "  ·  " + (mins[upto] || 0) + " min", "a");
    } else g.text(1, rows - 1, "year complete", "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"candlestick-chart":()=>{
/* candlestick-chart: price candles with wicks scrolling left, the newest one still forming. */
const { Grid, palette, rng, clamp }=lib_kit;

const meta = {
  slug: "candlestick-chart",
  name: "Candlestick Chart",
  category: "live-data",
  note: "Green and red price candles with wicks scrolling left, the newest candle still forming against a live price line.",
  tags: ["candlestick", "trading", "chart", "finance", "dashboard"],
  cols: 78, rows: 23, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#3fb950", "#f85149", "#21262d", "#30363d", "#79c0ff", "#0d1117", "#ffa657", "#1f6feb"]),
};

const N = 400;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(77);
  // a seeded random walk, closed into a loop so the price returns to its start
  const close = [];
  let p = 0, drift = 0;
  for (let i = 0; i < N; i++) {
    drift = drift * 0.85 + (r() - 0.5) * 0.45;
    p += drift + (r() - 0.5) * 1.1;
    close.push(p);
  }
  const fix = (close[N - 1] - close[0]) / N;
  const C = close.map((v, i) => 100 + v - fix * i);
  const O = C.map((v, i) => C[(i + N - 1) % N]);
  const H = C.map((v, i) => Math.max(v, O[i]) + r() * 1.8);
  const L = C.map((v, i) => Math.min(v, O[i]) - r() * 1.8);
  const VOL = C.map((v, i) => 0.3 + Math.abs(v - O[i]) * 0.25 + r() * 0.4);
  const X1 = cols - 11, PLOT_TOP = 2, PLOT_BOT = rows - 5;
  const NC = Math.floor((X1 + 1) / 2);
  return (t) => {
    g.clear();
    const per = 0.7;
    const k = Math.floor(t / per), frac = (t % per) / per;
    const first = k;
    const idx = (i) => (first + i) % N;
    // live candle is the last one; its close walks from open toward the real close
    const live = idx(NC - 1);
    const wig = Math.sin(t * 9) * 0.5 * (1 - frac);
    const liveC = O[live] + (C[live] - O[live]) * clamp(frac * 1.3) + wig;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < NC; i++) { const j = idx(i); lo = Math.min(lo, L[j]); hi = Math.max(hi, H[j]); }
    lo -= 1; hi += 1;
    const toY = (v) => PLOT_TOP + (1 - (v - lo) / (hi - lo)) * (PLOT_BOT - PLOT_TOP);
    // grid and price axis
    for (let q = 0; q <= 4; q++) {
      const v = lo + (q / 4) * (hi - lo), y = Math.round(toY(v));
      for (let x = 0; x <= X1; x += 2) g.set(x, y, "·", "5");
      g.text(X1 + 3, y, v.toFixed(2), "1");
    }
    g.vline(X1 + 1, PLOT_TOP, rows - 2, "│", "5");
    g.hline(0, X1, PLOT_BOT + 1, "─", "5");
    for (let i = 0; i < NC; i++) {
      const j = idx(i), x = i * 2;
      const isLive = i === NC - 1;
      const o = O[j], c = isLive ? liveC : C[j];
      const h = isLive ? Math.max(o, c, O[j] + (H[j] - O[j]) * frac) : H[j];
      const l = isLive ? Math.min(o, c, O[j] - (O[j] - L[j]) * frac) : L[j];
      const up = c >= o, co = up ? "2" : "3";
      const yh = Math.round(toY(h)), yl = Math.round(toY(l));
      const yt = Math.round(toY(Math.max(o, c))), yb = Math.round(toY(Math.min(o, c)));
      for (let y = yh; y <= yl; y++) g.set(x, y, "│", co);
      if (yt === yb) g.set(x, yt, "━", co);
      else for (let y = yt; y <= yb; y++) g.set(x, y, "█", co);
      // volume bars
      const vh = Math.max(1, Math.round(VOL[j] * 2.2));
      for (let y = 0; y < Math.min(2, vh); y++) g.set(x, rows - 2 - y, y === vh - 1 || y === 1 ? "▄" : "█", up ? "2" : "3");
    }
    // live price line and tag
    const ly = Math.round(toY(liveC));
    for (let x = 0; x < X1; x += 3) if (g.get(x, ly) === " " || g.get(x, ly) === "·") g.set(x, ly, "╌", "6");
    const up = liveC >= O[live];
    g.text(X1 + 2, ly, " " + liveC.toFixed(2) + " ", up ? "2" : "3");
    g.set(X1 + 1, ly, "◄", up ? "2" : "3");
    // header
    const chg = ((liveC - C[idx(0)]) / C[idx(0)]) * 100;
    g.text(0, 0, "KVX/USD", "0");
    g.text(9, 0, "1m", "1");
    g.text(13, 0, "O " + O[live].toFixed(2), "1");
    g.text(23, 0, "H " + H[live].toFixed(2), "1");
    g.text(33, 0, "L " + L[live].toFixed(2), "1");
    g.text(43, 0, "C " + liveC.toFixed(2), up ? "2" : "3");
    g.text(54, 0, (chg >= 0 ? "+" : "") + chg.toFixed(2) + "%", chg >= 0 ? "2" : "3");
    const mins = 9 * 60 + 30 + k;
    for (let i = 0; i < NC; i += 10) {
      const m = mins - (NC - 1 - i);
      g.text(i * 2, rows - 1, `${Math.floor(m / 60) % 24}:${String(((m % 60) + 60) % 60).padStart(2, "0")}`, "1");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cpu-cores":()=>{
/* cpu-cores: a terminal system monitor with per-core bars, memory, load and a process list. */
const { Grid, palette, fbm, clamp }=lib_kit;

const meta = {
  slug: "cpu-cores",
  name: "CPU Monitor",
  category: "live-data",
  note: "A terminal system monitor with eight per-core usage bars, memory and swap, load averages and a busy process list.",
  tags: ["cpu", "monitor", "terminal", "system", "dashboard"],
  cols: 80, rows: 22, fps: 8,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#ff7b72", "#79c0ff", "#f2cc60", "#30363d", "#56d4dd", "#d2a8ff", "#161b22", "#2ea043"]),
};

const PROCS = [
  ["node", "server.js --port 3000", "app"], ["dbd", "writer process", "db"], ["python3", "train.py --epochs 40", "ml"],
  ["nginx", "worker process", "www"], ["kvcache", "*:6379", "cache"], ["make", "-j8 all", "kai"],
  ["cargo", "build --release", "kai"], ["ffmpeg", "-i clip.mov -c:v h264", "kai"], ["sshd", "kai@pts/1", "root"], ["containerd", "--config /etc/ctd.toml", "root"], ["systemd", "--user", "kai"], ["rsync", "-az backup/ nas:/vol1", "kai"],
];

const makeArtwork = function create() {
  const { cols } = meta;
  const g = new Grid(cols, meta.rows);
  const meter = (x, y, w, label, parts, text) => {
    g.text(x, y, label, "7");
    g.text(x + label.length, y, "[", "0");
    const inner = w - label.length - 2;
    let pos = 0;
    for (const [frac, co] of parts) {
      const n = Math.round(frac * inner);
      for (let i = 0; i < n && pos < inner; i++, pos++) g.set(x + label.length + 1 + pos, y, "|", co);
    }
    for (; pos < inner; pos++) g.set(x + label.length + 1 + pos, y, " ");
    g.text(x + label.length + 1 + inner - text.length, y, text, "1");
    g.text(x + w - 1, y, "]", "0");
  };
  return (t) => {
    g.clear();
    const s = t * 0.6;
    const core = (i) => clamp(Math.pow(fbm(s + i * 13.7, i * 3.1, 3, 21), 1.6) * 1.7 - 0.12, 0.02, 0.99);
    let tot = 0;
    for (let i = 0; i < 8; i++) {
      const u = core(i); tot += u;
      const x = i < 4 ? 0 : 40, y = (i % 4);
      const user = u * 0.78, sys = u * 0.22;
      meter(x + 1, y, 38, String(i + 1).padStart(2) + " ", [[user, u > 0.8 ? "3" : "2"], [sys, "3"]], (u * 100).toFixed(1) + "%");
    }
    const mem = 0.52 + 0.08 * Math.sin(t * 0.21) + 0.03 * fbm(t, 4, 2, 2);
    meter(1, 4, 38, "Mem", [[mem * 0.7, "2"], [mem * 0.1, "4"], [mem * 0.2, "5"]], (mem * 31.2).toFixed(1) + "G/31.2G");
    meter(1, 5, 38, "Swp", [[0.04, "3"]], "312M/8.00G");
    const avg = tot / 8;
    const l1 = (avg * 9.2).toFixed(2), l5 = (6.1 + Math.sin(t * 0.05)).toFixed(2), l15 = "5.34";
    g.text(41, 4, "Tasks:", "7"); g.text(48, 4, String(214 + Math.round(fbm(t * 0.3, 1, 2, 3) * 20)), "0");
    g.text(52, 4, ", 1083 thr;", "0"); g.text(64, 4, String(1 + Math.round(avg * 8)), "2"); g.text(66, 4, " running", "0");
    g.text(41, 5, "Load average:", "7"); g.text(55, 5, l1, "0"); g.text(60, 5, l5, "0"); g.text(65, 5, l15, "1");
    const up = 3 * 86400 + 4 * 3600 + 17 * 60 + Math.floor(t);
    g.text(41, 6, "Uptime:", "7");
    g.text(49, 6, `3 days, ${String(Math.floor(up / 3600) % 24).padStart(2, "0")}:${String(Math.floor(up / 60) % 60).padStart(2, "0")}:${String(up % 60).padStart(2, "0")}`, "0");
    // process header
    g.fill(0, 8, cols, 1, " ", "9");
    const hdr = "    PID USER      CPU%  MEM%   TIME+    Command";
    for (let i = 0; i < cols; i++) g.set(i, 8, i < hdr.length ? hdr[i] : " ", "9");
    g.text(0, 8, hdr, "2");
    const rows = PROCS.map((p, i) => [p, clamp(fbm(s * 1.3 + i * 5, i, 2, 40 + i) * 1.8 - 0.35, 0, 1) * (i < 3 ? 160 : 60)]);
    rows.sort((a, b) => b[1] - a[1]);
    rows.forEach(([[cmd, args, user], cpu], i) => {
      const y = 9 + i;
      const pid = 1000 + PROCS.findIndex((p) => p[0] === cmd) * 1373 % 9000;
      const sel = i === 0;
      if (sel) for (let x = 0; x < cols; x++) g.set(x, y, " ", "4");
      g.text(0, y, String(pid).padStart(7), sel ? "4" : "0");
      g.text(8, y, user.padEnd(8), sel ? "4" : "1");
      g.text(17, y, cpu.toFixed(1).padStart(5), cpu > 80 ? "3" : sel ? "4" : "0");
      g.text(23, y, (1.2 + (pid % 70) / 10).toFixed(1).padStart(5), sel ? "4" : "0");
      const tm = Math.floor(t * cpu / 50 + pid % 400);
      g.text(30, y, `${Math.floor(tm / 60)}:${String(tm % 60).padStart(2, "0")}.${String(pid % 100).padStart(2, "0")}`.padStart(8), "1");
      g.text(41, y, cmd, sel ? "4" : cpu > 80 ? "5" : "0");
      g.text(42 + cmd.length, y, args, "1");
    });
    g.text(0, meta.rows - 1, "F1Help  F2Setup  F3Search  F4Filter  F5Tree  F6SortBy  F9Kill  F10Quit", "1");
    for (const k of ["F1", "F2", "F3", "F4", "F5", "F6", "F9", "F10"]) {
      const i = g.ch.slice((meta.rows - 1) * cols, meta.rows * cols).join("").indexOf(k);
      if (i >= 0) g.text(i, meta.rows - 1, k, "7");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"donut-chart":()=>{
/* donut-chart: a ring chart filling up clockwise with a big percentage in the middle. */
const { Grid, palette, TAU, clamp, bigText, gradient }=lib_kit;

const RING = gradient(["#2ea043", "#7ee787", "#d2ffb0"], 8);   // 0-7
const meta = {
  slug: "donut-chart",
  name: "Donut Chart",
  category: "live-data",
  note: "A ring chart filling clockwise to its target with the percentage counting up in the middle.",
  tags: ["donut", "chart", "progress", "dashboard", "loader"],
  cols: 64, rows: 24, fps: 24,
  palette: palette([...RING, "#e6edf3", "#8b949e", "#2a3038", "#30363d", "#ffa657", "#79c0ff"]),
};

const GOALS = [[0.73, "storage used", "73.0 GB of 100 GB"], [0.91, "tests passing", "1,822 of 2,002"], [0.46, "sprint done", "23 of 50 points"]];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const cx = 21, cy = 11.5, R1 = 6.6, R2 = 10.6;
  return (t) => {
    g.clear();
    const P = 6;
    const idx = Math.floor(t / P) % GOALS.length;
    const [goal, label, sub] = GOALS[idx];
    const lt = t % P;
    const e = clamp(lt / 2.6);
    const ease = 1 - Math.pow(1 - e, 3);
    const out = clamp((lt - 5.4) / 0.6);
    const p = goal * ease * (1 - out);
    for (let y = 0; y < meta.rows; y++) for (let x = 0; x < 44; x++) {
      const dx = (x + 0.5 - cx) / 2, dy = y + 0.5 - cy;
      const r = Math.hypot(dx, dy);
      if (r < R1 || r > R2) continue;
      let a = Math.atan2(dx, -dy) / TAU;   // 0 at top, clockwise
      if (a < 0) a += 1;
      const edge = Math.min(r - R1, R2 - r);
      if (a <= p) {
        const k = Math.min(7, Math.floor((a / Math.max(p, 0.01)) * 6) + (edge > 1.2 ? 1 : 0));
        g.set(x, y, edge < 0.55 ? "▓" : "█", String(k));
      } else g.set(x, y, edge < 0.55 ? "░" : "▒", "a");
    }
    // tip marker
    if (p > 0.01) {
      const a = p * TAU, rm = (R1 + R2) / 2;
      g.set(Math.round(cx + Math.sin(a) * rm * 2 - 0.5), Math.round(cy - Math.cos(a) * rm - 0.5), "●", "8");
    }
    const pct = String(Math.round(p * 100)) + "%";
    const w = pct.length * 4 - 1;
    bigText(g, Math.round(cx - w / 2), Math.round(cy - 3), pct, "8");
    const lab = label;
    g.text(Math.round(cx - lab.length / 2), Math.round(cy + 3), lab, "9");
    // side panel
    const lx = 46;
    g.text(lx, 4, label, "8");
    g.text(lx, 5, sub, "9");
    g.hline(lx, lx + 16, 7, "─", "b");
    GOALS.forEach(([gv, l], i) => {
      const y = 9 + i * 3;
      const on = i === idx;
      g.text(lx, y, l, on ? "8" : "9");
      const bw = 12, n = Math.round((on ? p : gv) * bw);
      for (let k = 0; k < bw; k++) g.set(lx + k, y + 1, k < n ? "█" : "░", k < n ? (on ? "4" : "d") : "a");
      g.text(lx + bw + 1, y + 1, String(Math.round((on ? p : gv) * 100)).padStart(3) + "%", on ? "8" : "9");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"funnel-conversion":()=>{
/* funnel-conversion: a signup funnel filling through the day, visitors dropping in at the top and trickling down to paid. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "funnel-conversion",
  name: "Signup Funnel",
  category: "live-data",
  note: "A signup funnel counting up through the day, dots dropping in at the top and thinning out stage by stage from visits down to paid customers.",
  tags: ["funnel", "conversion", "chart", "dashboard", "analytics", "data"],
  cols: 80, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#56d4dd", "#7ee787", "#f2cc60", "#ffa657", "#30363d", "#484f58", "#ff7b72"]),
};

const ST = [["Visits", 1, "2"], ["Signed up", 0.204, "3"], ["Activated", 0.106, "4"], ["Started trial", 0.048, "5"], ["Paid", 0.0168, "6"]];
const DAY = 14;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CX = 38, MAXW = 40;
  // funnel bar widths shrink less than the numbers so small stages stay visible
  const width = (k) => Math.round(MAXW * Math.pow(ST[k][1], 0.32));
  return (t) => {
    g.clear();
    const ph = (t % DAY) / DAY;
    const visits = Math.floor(48210 * clamp(ph * 1.08));
    const hour = Math.floor(ph * 24);
    g.text(1, 0, "Signup funnel", "0");
    g.text(16, 0, "today " + String(hour).padStart(2, "0") + ":" + String(Math.floor((ph * 24 * 60) % 60)).padStart(2, "0"), "1");
    g.hline(0, cols - 1, 1, "─", "7");
    ST.forEach(([name, rate, co], k) => {
      const y = 3 + k * 4;
      const w = width(k), x0 = CX - Math.floor(w / 2);
      const n = Math.floor(visits * rate);
      // the bar fills left to right as the count builds toward its usual end of day level
      const fill = w * clamp(ph * 1.08) / 2;
      for (let i = 0; i < w; i++) {
        const on = Math.abs(i + 0.5 - w / 2) < fill;
        g.set(x0 + i, y, on ? "█" : "░", on ? co : "7");
        g.set(x0 + i, y + 1, on ? "▀" : " ", on ? co : "7");
      }
      // funnel walls slope in to the next stage
      if (k < 4) {
        const w2 = width(k + 1);
        for (let d = 1; d <= 2; d++) {
          const f = d / 3, half = (w / 2) * (1 - f) + (w2 / 2) * f;
          g.set(Math.round(CX - half) - 1, y + 1 + d, "╲", "8");
          g.set(Math.round(CX + half), y + 1 + d, "╱", "8");
        }
      }
      g.text(1, y, name, "0");
      g.text(1, y + 1, n.toLocaleString("en-US"), co);
      const pct = k === 0 ? "100%" : ((rate / ST[k - 1][1]) * 100).toFixed(1) + "%";
      if (k > 0) {
        g.text(62, y - 2, "↓ " + pct, "1");
        g.text(70, y - 2, "drop " + (100 - parseFloat(pct)).toFixed(0) + "%", "9");
      }
      g.text(62, y, (rate * 100).toFixed(1).padStart(5) + "% of visits", "8");
    });
    // users falling through the funnel: each dot exits at its own stage
    for (let i = 0; i < 46; i++) {
      const seed = (i * 7919) % 101 / 101;
      const life = (t * 0.55 + i * 0.137) % 1;
      const stop = seed < 0.55 ? 0 : seed < 0.78 ? 1 : seed < 0.9 ? 2 : seed < 0.96 ? 3 : 4;
      const y = 2 + life * 19;
      const stage = Math.min(4, Math.floor((y - 2) / 4));
      const off = (((i * 13) % 9) - 4) * 0.12 * width(Math.min(4, stage));
      let x = CX + off * (1 - life * 0.3);
      if (stage > stop) {
        // dropped out: drift sideways and fade
        const out = (y - (3 + stop * 4)) * 2.2;
        x += off >= 0 ? out + width(stop) / 2 : -out - width(stop) / 2;
        if (x < 16 || x > 60) continue;
        g.set(x, y, "·", "8");
      } else if (g.get(Math.round(x), Math.floor(y)) !== "█") g.set(x, y, "•", "0");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"gauge-cluster":()=>{
/* gauge-cluster: a server dashboard of four arc gauges with needles swinging to live load readings. */
const { Grid, palette, noise2, clamp, TAU }=lib_kit;

const meta = {
  slug: "gauge-cluster",
  name: "Server Gauge Cluster",
  category: "live-data",
  note: "A server dashboard of four arc gauges for CPU, memory, disk and network, the needles swinging to live readings with sparklines of the last minute underneath.",
  tags: ["gauge", "dashboard", "monitoring", "server", "data", "terminal"],
  cols: 96, rows: 24, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#f2cc60", "#ffa657", "#ff7b72", "#30363d", "#21262d", "#79c0ff", "#484f58"]),
};

const G4 = [["CPU", "%", 100, 0], ["Memory", "GB", 64, 1], ["Disk I/O", "MB/s", 500, 2], ["Network", "Mb/s", 1000, 3]];
const SPARK = "▁▂▃▄▅▆▇█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = 24, R = 10.2, CY = 12;
  const level = (k, tt) => clamp([0.35, 0.62, 0.25, 0.45][k] + 0.42 * (noise2(tt * 0.45, k * 11, 3) - 0.5) + 0.25 * Math.max(0, noise2(tt * 1.3, k * 4, 9) - 0.6));
  return (t) => {
    g.clear();
    g.text(1, 0, "web-03  ·  live", "0");
    g.text(cols - 21, 0, "uptime 41d 06:12:" + String(Math.floor(t) % 60).padStart(2, "0"), "1");
    G4.forEach(([name, unit, max, k]) => {
      const cx = k * W + W / 2;
      const v = level(k, t);
      // arc from 210 to -30 degrees
      for (let y = CY - Math.ceil(R / 2) - 1; y <= CY + 1; y++) for (let x = cx - R - 1; x <= cx + R + 1; x++) {
        const dx = x + 0.5 - cx, dy = (y + 0.5 - CY) * 2;
        const r = Math.hypot(dx, dy);
        if (r < R - 3.4 || r > R) continue;
        let a = Math.atan2(-dy, dx);
        if (a < -Math.PI / 2) a += TAU;
        const f = (Math.PI * 7 / 6 - a) / (Math.PI * 4 / 3);
        if (f < 0 || f > 1) continue;
        const co = f < 0.6 ? "2" : f < 0.8 ? "3" : f < 0.9 ? "4" : "5";
        g.set(x, y, f <= v ? "█" : "░", f <= v ? co : "6");
      }
      // ticks
      for (let q = 0; q <= 4; q++) {
        const a = Math.PI * 7 / 6 - (q / 4) * Math.PI * 4 / 3;
        g.set(Math.round(cx + Math.cos(a) * (R + 1.2) - 0.5), Math.round(CY - Math.sin(a) * (R + 1.2) / 2 - 0.5), "·", "9");
      }
      // needle
      const a = Math.PI * 7 / 6 - v * Math.PI * 4 / 3;
      for (let s = 0; s < R - 3.8; s += 0.4) {
        const x = cx + Math.cos(a) * s - 0.5, y = CY - (Math.sin(a) * s) / 2 - 0.5;
        g.set(Math.round(x), Math.round(y), s < 1 ? "●" : "•", "0");
      }
      const val = unit === "%" ? Math.round(v * max) + "%" : (v * max).toFixed(max > 100 ? 0 : 1) + " " + unit;
      g.text(Math.round(cx - val.length / 2), CY + 1, val, v > 0.8 ? "5" : "0");
      g.text(Math.round(cx - name.length / 2), CY + 2, name, "1");
      // sparkline of the last minute
      const sx = cx - 10;
      const hist = [];
      for (let i = 0; i < 20; i++) hist.push(level(k, t - (19 - i) * 0.6));
      const lo = Math.min(...hist) - 0.02, hi = Math.max(...hist) + 0.02;
      for (let i = 0; i < 20; i++) {
        const sv = (hist[i] - lo) / (hi - lo);
        g.set(sx + i, CY + 6, SPARK[Math.min(7, Math.floor(sv * 8))], i === 19 ? "0" : "8");
      }
      g.text(sx, CY + 7, "-60s", "9"); g.text(sx + 17, CY + 7, "now", "9");
      if (k < 3) g.vline((k + 1) * W, 2, rows - 2, "│", "7");
    });
    g.hline(0, cols - 1, 1, "─", "7");
    g.hline(0, cols - 1, rows - 2, "─", "7");
    const load = (level(0, t) * 4).toFixed(2);
    g.text(1, rows - 1, "load " + load + "  " + (level(0, t - 5) * 4).toFixed(2) + "  " + (level(0, t - 15) * 4).toFixed(2) + "   procs 312   threads 1,948", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"goal-progress-rings":()=>{
/* goal-progress-rings: four daily goal rings filling up through the day, each ticking to a check mark when met. */
const { Grid, palette, clamp, TAU }=lib_kit;

const meta = {
  slug: "goal-progress-rings",
  name: "Daily Goal Rings",
  category: "live-data",
  note: "Four daily goal rings for steps, water, focus time and sleep filling up as the day goes on, each one closing with a check mark when its goal is met.",
  tags: ["progress", "rings", "goals", "habit", "dashboard", "widget"],
  cols: 88, rows: 22, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#ff7b72", "#79c0ff", "#d2a8ff", "#7ee787", "#30363d", "#3a1a1a", "#142a44", "#2c2048", "#163a20", "#484f58"]),
};

const GOALS = [["Steps", 10000, "", 1.08, "2", "7"], ["Water", 2.5, " L", 0.92, "3", "8"], ["Focus", 4, " h", 1.15, "4", "9"], ["Sleep", 8, " h", 0.97, "5", "a"]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = 22, cy = 9.5, RO = 9.5, RI = 6.5;
  const PER = 12;
  return (t) => {
    g.clear();
    const day = clamp((t % PER) / (PER - 2));
    const hour = 6 + day * 17;
    g.text(1, 0, "Today", "0");
    g.text(8, 0, String(Math.floor(hour)).padStart(2, "0") + ":" + String(Math.floor((hour % 1) * 60)).padStart(2, "0"), "1");
    let met = 0;
    GOALS.forEach(([name, goal, unit, reach, on, off], k) => {
      const cx = k * W + W / 2;
      // each goal climbs with its own rhythm through the day
      const shape = clamp(day + 0.06 * Math.sin(day * 9 + k * 2));
      const f = clamp(shape * reach, 0, 1.2);
      const done = f >= 1;
      if (done) met++;
      for (let y = 1; y < 19; y++) for (let x = cx - 11; x <= cx + 11; x++) {
        const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
        const r = Math.hypot(dx, dy);
        if (r > RO || r < RI) continue;
        let a = Math.atan2(dx, -dy) / TAU; if (a < 0) a += 1;
        const lit = a <= Math.min(1, f);
        g.set(x, y, lit ? "█" : "░", lit ? (done ? on : on) : off);
      }
      const val = goal >= 100 ? Math.round(f * goal).toLocaleString("en-US") : (f * goal).toFixed(1) + unit;
      const pct = Math.round(f * 100) + "%";
      if (done) g.text(cx - 1, Math.floor(cy) - 1, " ✓ ", on);
      g.text(Math.round(cx - pct.length / 2), Math.floor(cy) + (done ? 1 : 0), pct, "0");
      g.text(Math.round(cx - name.length / 2), 19, name, "0");
      const gl = val + " / " + (goal >= 100 ? goal.toLocaleString("en-US") : goal + unit);
      g.text(Math.round(cx - gl.length / 2), 20, gl, "1");
    });
    const m = met + " of 4 goals met";
    g.text(cols - m.length - 1, 0, m, met === 4 ? "5" : "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"heatmap-grid":()=>{
/* heatmap-grid: a contribution style calendar heatmap filling in day by day. */
const { Grid, palette, rng, fbm }=lib_kit;

const meta = {
  slug: "heatmap-grid",
  name: "Contribution Heatmap",
  category: "live-data",
  note: "A year of daily activity filling in square by square, from quiet grey to bright green, with a running total.",
  tags: ["heatmap", "calendar", "activity", "readme", "profile", "dashboard"],
  cols: 112, rows: 14, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#21262d", "#0e4429", "#006d32", "#26a641", "#39d353", "#ffffff", "#30363d"]),
};

const WEEKS = 52;
const MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const r = rng(42);
  const lvl = [], cnt = [];
  for (let d = 0; d < WEEKS * 7; d++) {
    const w = Math.floor(d / 7), dow = d % 7;
    const base = fbm(w * 0.18, 0.3, 3, 8);
    const weekend = dow === 0 || dow === 6 ? 0.45 : 1;
    const v = base * weekend * (0.5 + r());
    const L = v < 0.22 ? 0 : v < 0.38 ? 1 : v < 0.55 ? 2 : v < 0.75 ? 3 : 4;
    lvl.push(L);
    cnt.push(L === 0 ? 0 : Math.round(L * 2.4 + r() * 3 * L));
  }
  const total = [];
  let s = 0;
  for (const c of cnt) total.push((s += c));
  const X0 = 6, Y0 = 3;
  return (t) => {
    g.clear();
    const N = WEEKS * 7, speed = 60;
    const P = N / speed + 3;
    const lt = t % P;
    const upto = Math.min(N, Math.floor(lt * speed));
    const shown = upto > 0 ? total[upto - 1] : 0;
    g.text(X0, 0, shown.toLocaleString("en-US") + " contributions in the last year", "0");
    for (let m = 0; m < 12; m++) g.text(X0 + Math.round(m * (WEEKS / 12) * 2), 2, MONTHS[m], "1");
    ["", "Mon", "", "Wed", "", "Fri", ""].forEach((l, i) => l && g.text(1, Y0 + i, l, "1"));
    for (let d = 0; d < N; d++) {
      const w = Math.floor(d / 7), dow = d % 7;
      const x = X0 + w * 2, y = Y0 + dow;
      if (d < upto) {
        const fresh = upto - d;
        g.set(x, y, "■", fresh < 3 ? "7" : String(2 + lvl[d]));
      } else g.set(x, y, "■", "2");
    }
    const y = Y0 + 8;
    g.text(X0, y, "Learn how we count contributions", "1");
    const lx = meta.cols - 26;
    g.text(lx, y, "Less", "1");
    for (let k = 0; k < 5; k++) g.set(lx + 5 + k * 2, y, "■", String(2 + k));
    g.text(lx + 16, y, "More", "1");
    // streak readout
    let streak = 0;
    for (let d = upto - 1; d >= 0 && cnt[d] > 0; d--) streak++;
    g.text(X0, y + 2, "current streak", "1");
    g.text(X0 + 15, y + 2, String(streak).padStart(3) + " days", "6");
    g.text(X0 + 28, y + 2, "busiest day", "1");
    const best = Math.max(0, ...cnt.slice(0, Math.max(1, upto)));
    g.text(X0 + 40, y + 2, String(best).padStart(2) + " commits", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"histogram":()=>{
/* histogram: samples pouring into a distribution histogram, bars rising and settling into a bell. */
const { Grid, palette, rng, clamp, gradient }=lib_kit;

const BAR = gradient(["#1f6feb", "#79c0ff", "#d2a8ff", "#f778ba"], 10);  // 0-9
const meta = {
  slug: "histogram",
  name: "Histogram",
  category: "live-data",
  note: "Samples pouring into a histogram, the bars rising and settling into a bell curve with live stats.",
  tags: ["histogram", "distribution", "statistics", "chart", "dashboard"],
  cols: 76, rows: 24, fps: 24,
  palette: palette([...BAR, "#e6edf3", "#8b949e", "#30363d", "#ffa657", "#7ee787"]),
};

const BINS = 22, TOTAL = 2400;
const EIGHTH = " ▁▂▃▄▅▆▇█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(5);
  const samples = [];
  for (let i = 0; i < TOTAL; i++) {
    const u = Math.max(1e-9, r()), v = r();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v);
    samples.push(5 + z * 1.1 + (r() < 0.12 ? 1.6 : 0));
  }
  const LO = 0.5, HI = 10.5;
  const binOf = (v) => Math.floor(((v - LO) / (HI - LO)) * BINS);
  // cumulative counts per bin for each sample index, every 20 samples
  const STEP = 20, snaps = [];
  const cur = new Array(BINS).fill(0);
  for (let i = 0; i <= TOTAL; i++) {
    if (i % STEP === 0) snaps.push(cur.slice());
    if (i < TOTAL) { const b = binOf(samples[i]); if (b >= 0 && b < BINS) cur[b]++; }
  }
  const final = snaps[snaps.length - 1];
  const FMAX = Math.max(...final);
  const X0 = 7, BW = 2, GAP = 1, Y1 = rows - 4, PH = Y1 - 3;
  return (t) => {
    g.clear();
    const P = 10, lt = t % P;
    const prog = clamp(lt / 6.5);
    const eased = prog * prog * (3 - 2 * prog);
    const fade = clamp((lt - 9.3) / 0.7);
    const n = Math.round(eased * TOTAL);
    const snap = snaps[Math.floor(n / STEP)];
    const scaleMax = Math.max(FMAX * 0.35, Math.max(...snap)) * 1.05;
    // axes
    for (let k = 0; k <= 4; k++) {
      const y = Y1 - Math.round((k / 4) * PH);
      g.text(0, y, String(Math.round((k / 4) * scaleMax)).padStart(4), "b");
      for (let x = X0; x < X0 + BINS * (BW + GAP); x += 2) g.set(x, y, "┈", "c");
      g.set(X0 - 1, y, "┤", "b");
    }
    g.vline(X0 - 1, 3, Y1 - 1, "│", "b");
    g.hline(X0 - 1, X0 + BINS * (BW + GAP), Y1 + 1, "─", "b");
    g.set(X0 - 1, Y1 + 1, "└", "b");
    let sum = 0, cnt = 0;
    for (let b = 0; b < BINS; b++) {
      const h = (snap[b] / scaleMax) * PH * (1 - fade);
      const full = Math.floor(h), part = Math.floor((h - full) * 8);
      const x = X0 + b * (BW + GAP);
      const co = String(Math.min(9, Math.floor(Math.abs(b - BINS / 2) / (BINS / 2) * 10)));
      for (let k = 0; k < full; k++) for (let i = 0; i < BW; i++) g.set(x + i, Y1 - k, "█", co);
      if (part) for (let i = 0; i < BW; i++) g.set(x + i, Y1 - full, EIGHTH[part], co);
      if (b % 3 === 0) g.text(x, Y1 + 2, (LO + ((b + 0.5) / BINS) * (HI - LO)).toFixed(1), "b");
      const mid = LO + ((b + 0.5) / BINS) * (HI - LO);
      sum += mid * snap[b]; cnt += snap[b];
    }
    // the falling sample
    if (prog < 1 && n < TOTAL) {
      for (let k = 0; k < 3; k++) {
        const s = samples[Math.min(TOTAL - 1, n + k * 7)];
        const b = binOf(s);
        if (b >= 0 && b < BINS) g.set(X0 + b * (BW + GAP) + (k & 1), 2 + ((Math.floor(t * 20) + k * 3) % 3), "•", "d");
      }
    }
    const mean = cnt ? sum / cnt : 0;
    const mx = X0 + Math.round(((mean - LO) / (HI - LO)) * BINS * (BW + GAP));
    if (cnt) for (let y = 3; y <= Y1; y += 2) if (g.get(mx, y) === " " || g.get(mx, y) === "┈") g.set(mx, y, "╎", "d");
    g.text(1, 0, "response size", "a");
    g.text(15, 0, "(kB)", "b");
    const sx = cols - 22;
    g.text(sx, 0, "n", "b"); g.text(sx + 2, 0, String(Math.round(n * (1 - fade))).padStart(5), "a");
    g.text(sx + 9, 0, "mean", "b"); g.text(sx + 14, 0, mean.toFixed(2), "d");
    g.hline(0, cols - 1, 1, "─", "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"leaderboard":()=>{
/* leaderboard: a ranked table with scores ticking up and rows sliding past each other. */
const { Grid, palette, fbm, clamp, smooth }=lib_kit;

const meta = {
  slug: "leaderboard",
  name: "Leaderboard",
  category: "live-data",
  note: "A live ranked leaderboard with scores ticking up, rows sliding past each other and arrows marking every climb.",
  tags: ["leaderboard", "ranking", "scores", "game", "dashboard"],
  cols: 64, rows: 25, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#f2cc60", "#c9d1d9", "#e3a26b", "#7ee787", "#ff7b72", "#79c0ff", "#d2a8ff", "#56d4dd", "#161b22"]),
};

const PLAYERS = ["nova_k", "pixelwolf", "zer0cool", "mira.dev", "byteqween", "lowpoly", "ghost_42", "hexfox", "sunnyside", "tarn"];
const LOOP = 30, STEP = 1;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const score = (i, t) => {
    const base = 8200 - i * 140;
    const rate = 40 + 220 * ((i * 0.37 + 0.2) % 1);
    const burst = fbm(t * 0.25, i * 4.7, 3, 7);
    return Math.floor(base + rate * t + 900 * burst * (t / LOOP + 0.3));
  };
  const ranks = [];
  for (let k = 0; k <= LOOP / STEP + 1; k++) {
    const s = PLAYERS.map((_, i) => score(i, k * STEP));
    const order = s.map((_, i) => i).sort((a, b) => s[b] - s[a]);
    const r = []; order.forEach((p, n) => (r[p] = n));
    ranks.push(r);
  }
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const k = Math.floor(lt / STEP), f = smooth(clamp(((lt % STEP) / STEP) / 0.45));
    const cur = ranks[k], nxt = ranks[k + 1];
    g.box(0, 0, cols, rows, "round", "2");
    g.text(2, 0, " season 7 · ranked ", "0");
    g.text(cols - 12, 0, " ● live ", "6");
    g.text(2, 2, "#", "1"); g.text(6, 2, "player", "1"); g.text(22, 2, "score", "1"); g.text(30, 2, "", "1");
    g.text(36, 2, "progress", "1"); g.text(cols - 8, 2, "trend", "1");
    g.hline(1, cols - 2, 3, "─", "2");
    const scores = PLAYERS.map((_, i) => score(i, lt));
    const top = Math.max(...scores);
    const order = PLAYERS.map((_, i) => i).sort((a, b) => (nxt[b] - nxt[a]));
    for (const i of order) {
      const pos = cur[i] + (nxt[i] - cur[i]) * f;
      const y = 4 + Math.round(pos * 2);
      const rk = nxt[i];
      const medal = rk === 0 ? "3" : rk === 1 ? "4" : rk === 2 ? "5" : "1";
      g.text(1, y, String(rk + 1).padStart(2), medal);
      if (rk < 3) g.set(4, y, "●", medal);
      g.text(6, y, PLAYERS[i], rk < 3 ? "0" : "4");
      g.text(19, y, scores[i].toLocaleString("en-US").padStart(8), rk === 0 ? "3" : "0");
      const bw = 20, n = Math.round((scores[i] / top) * bw);
      for (let x = 0; x < bw; x++) g.set(36 + x, y, x < n ? "█" : "░", x < n ? "89a96"[i % 5] : "2");
      // trend: compare against rank a few steps ago
      const prev = ranks[Math.max(0, k - 3)][i];
      const d = prev - rk;
      g.text(cols - 7, y, d > 0 ? "▲ " + d : d < 0 ? "▼ " + -d : "─", d > 0 ? "6" : d < 0 ? "7" : "1");
      if (cur[i] !== nxt[i] && f < 1) g.set(cols - 3, y, d >= 0 ? "↑" : "↓", d >= 0 ? "6" : "7");
    }
    const left = Math.max(0, LOOP - lt);
    g.text(2, rows - 2, "round ends in", "1");
    g.text(16, rows - 2, `0:${String(Math.floor(left)).padStart(2, "0")}`, "3");
    g.text(30, rows - 2, "players online", "1");
    g.text(45, rows - 2, (1284 + Math.round(fbm(t * 0.3, 2, 2, 1) * 60)).toLocaleString("en-US"), "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"line-chart-live":()=>{
/* line-chart-live: a live line chart scrolling left, with axes, gridlines and a value tag. */
const { Grid, palette, fbm, noise2 }=lib_kit;

const meta = {
  slug: "line-chart-live",
  name: "Live Line Chart",
  category: "live-data",
  note: "A request latency line chart scrolling left in real time, with gridlines, axes and a live value tag.",
  tags: ["chart", "live", "dashboard", "monitoring", "terminal"],
  cols: 76, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#1f3b5c", "#30363d", "#7ee787", "#ffa657", "#0d2440", "#ff7b72", "#2f6aa8", "#a5d6ff"]),
};

const BITS = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 7, X1 = cols - 11, Y0 = 3, Y1 = rows - 4;     // plot area cells
  const W = X1 - X0 + 1, H = Y1 - Y0 + 1;
  const dots = new Uint8Array(W * H);
  const LO = 20, HI = 140;
  const sample = (s) => 62 + 55 * (fbm(s * 0.045, 0.5, 4, 9) - 0.5) * 2 + 6 * Math.sin(s * 0.13) + (noise2(s * 0.5, 3, 4) - 0.5) * 4
    + (fbm(s * 0.013, 7, 2, 2) > 0.62 ? 30 : 0);
  return (t) => {
    g.clear();
    dots.fill(0);
    const speed = 6, s0 = t * speed;
    // header
    g.text(1, 0, "p95 latency", "0");
    g.text(13, 0, "api-gateway  eu-west-1", "1");
    const cur = sample(Math.floor(s0) + W * 2 - 1);
    g.text(cols - 20, 0, "● live", "5");
    g.text(cols - 12, 0, cur.toFixed(1).padStart(6) + " ms", "0");
    g.hline(0, cols - 1, 1, "─", "4");
    // gridlines and y labels
    for (let k = 0; k <= 4; k++) {
      const v = LO + (k / 4) * (HI - LO);
      const y = Y1 - Math.round((k / 4) * (H - 1));
      for (let x = X0; x <= X1; x += 2) g.set(x, y, "┄", "4");
      g.text(0, y, String(Math.round(v)).padStart(4), "1");
      g.set(X0 - 2, y, "┤", "1");
    }
    g.vline(X0 - 2, Y0, Y1, "│", "1");
    g.set(X0 - 2, Y1 + 1, "└", "1");
    g.hline(X0 - 1, X1 + 1, Y1 + 1, "─", "1");
    // x labels scroll with time
    const secs = Math.floor(s0 / 2);
    const tickEvery = 10;
    for (let d = 0; d < W * 2 + tickEvery * 2; d++) {
      const sec = secs + d;
      if (sec % tickEvery) continue;
      const x = X0 + Math.round((sec * 2 - s0) / 2);
      if (x < X0 || x > X1 - 6) continue;
      g.set(x, Y1 + 1, "┴", "1");
      const ts = 14 * 3600 + 2 * 60 + sec;
      const hh = Math.floor(ts / 3600) % 24, mm = Math.floor(ts / 60) % 60, ss = ts % 60;
      g.text(x - 3, Y1 + 2, `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`, "1");
    }
    // line into braille dots, with fill below
    const toDy = (v) => Math.round((1 - (v - LO) / (HI - LO)) * (H * 4 - 1));
    let prev = toDy(sample(s0 + Math.floor(0)));
    const top = new Int16Array(W);
    top.fill(H * 4);
    for (let dx = 0; dx < W * 2; dx++) {
      const v = sample(Math.floor(s0) + dx);
      let dy = Math.max(0, Math.min(H * 4 - 1, toDy(v)));
      const a = Math.min(prev, dy), b = Math.max(prev, dy);
      for (let yy = a; yy <= b; yy++) {
        const cx = dx >> 1, cy = yy >> 2;
        dots[cx + cy * W] |= BITS[yy & 3][dx & 1];
      }
      const cx = dx >> 1;
      top[cx] = Math.min(top[cx], dy);
      prev = dy;
    }
    for (let cx = 0; cx < W; cx++) {
      const tc = top[cx] >> 2;
      for (let cy = tc + 1; cy < H; cy++) {
        const d = (cy - tc) / H;
        g.set(X0 + cx, Y0 + cy, d < 0.12 ? "▓" : d < 0.4 ? "▒" : "░", d < 0.12 ? "9" : d < 0.4 ? "3" : "7");
      }
    }
    for (let i = 0; i < W * H; i++) if (dots[i]) g.set(X0 + (i % W), Y0 + Math.floor(i / W), String.fromCharCode(0x2800 + dots[i]), "a");
    // SLO line and live tag
    const sloY = Y0 + (toDy(120) >> 2);
    for (let x = X0; x <= X1; x += 3) g.set(x, sloY, "╌", "8");
    g.text(X1 + 2, sloY, "slo 120", "8");
    const ty = Y0 + (Math.max(0, Math.min(H * 4 - 1, toDy(cur))) >> 2);
    g.text(X1 + 1, ty, "◄" + cur.toFixed(0).padStart(4), cur > 120 ? "8" : "6");
    // footer stats
    g.text(1, rows - 1, "min", "1"); g.text(5, rows - 1, "31.4", "0");
    g.text(12, rows - 1, "avg", "1"); g.text(16, rows - 1, (60 + 6 * Math.sin(t * 0.3)).toFixed(1), "0");
    g.text(23, rows - 1, "max", "1"); g.text(27, rows - 1, "138.2", "0");
    g.text(36, rows - 1, "req/s", "1"); g.text(42, rows - 1, String(1840 + Math.round(120 * Math.sin(t * 0.7))), "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"network-traffic":()=>{
/* network-traffic: download and upload graphs scrolling left with live rates and totals. */
const { Grid, palette, fbm, noise2 }=lib_kit;

const meta = {
  slug: "network-traffic",
  name: "Network Traffic",
  category: "live-data",
  note: "Download and upload graphs scrolling left on an interface monitor, with live rates, peaks and running totals.",
  tags: ["network", "bandwidth", "monitor", "terminal", "dashboard"],
  cols: 80, rows: 23, fps: 15,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#1f6feb", "#0d2d5e", "#d2a8ff", "#8957e5", "#3b2266", "#7ee787"]),
};

const EIGHTH = " ▁▂▃▄▅▆▇█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = cols - 12;
  const down = (s) => Math.max(0, Math.pow(fbm(s * 0.05, 1, 4, 3), 1.5) * 2.4 - 0.25 + (noise2(s * 0.7, 2, 9) - 0.5) * 0.12 + (fbm(s * 0.011, 5, 2, 4) > 0.6 ? 0.45 : 0));
  const up = (s) => Math.max(0, Math.pow(fbm(s * 0.07, 8, 3, 6), 1.5) * 1.2 + 0.04 + (noise2(s * 0.9, 7, 2) - 0.5) * 0.1);
  const graph = (y0, h, fn, s0, scale, cTop, cMid, cLow) => {
    for (let i = 0; i < W; i++) {
      const v = Math.min(1, fn(s0 + i) / scale) * h;
      const full = Math.floor(v), part = Math.floor((v - full) * 8);
      for (let k = 0; k < full; k++) g.set(i, y0 + h - 1 - k, "█", k >= full - 1 ? cTop : k > h * 0.4 ? cMid : cLow);
      if (part && full < h) g.set(i, y0 + h - 1 - full, EIGHTH[part], cTop);
    }
    for (let k = 0; k <= 2; k++) {
      const y = y0 + Math.round((k / 2) * (h - 1));
      for (let x = 0; x < W; x += 2) if (g.get(x, y) === " ") g.set(x, y, "·", "2");
      g.set(W, y, "┤", "1");
      g.text(W + 2, y, (scale * 100 * (1 - k / 2)).toFixed(0).padStart(3) + " Mb", "1");
    }
    g.vline(W, y0, y0 + h - 1, "│", "1");
  };
  return (t) => {
    g.clear();
    const s0 = Math.floor(t * 8);
    const dNow = down(s0 + W - 1) * 100, uNow = up(s0 + W - 1) * 100;
    g.text(0, 0, "eth0", "0");
    g.text(5, 0, "192.168.1.24", "1");
    g.text(cols - 26, 0, "interval 0.5s   ", "1");
    g.text(cols - 10, 0, "● capture", "9");
    g.hline(0, cols - 1, 1, "─", "2");
    // download
    g.text(0, 2, "↓ download", "3");
    g.text(13, 2, dNow.toFixed(1).padStart(6) + " Mbit/s", "0");
    graph(3, 8, down, s0, 1.2, "3", "4", "5");
    // upload
    g.text(0, 12, "↑ upload", "6");
    g.text(13, 12, uNow.toFixed(1).padStart(6) + " Mbit/s", "0");
    graph(13, 6, up, s0, 0.8, "6", "7", "8");
    g.hline(0, cols - 1, 20, "─", "2");
    const totD = 18.42 + t * 0.006, totU = 2.11 + t * 0.0011;
    g.text(0, 21, "total", "1"); g.text(7, 21, "↓ " + totD.toFixed(2) + " GB", "3"); g.text(20, 21, "↑ " + totU.toFixed(2) + " GB", "6");
    g.text(36, 21, "peak", "1"); g.text(42, 21, "↓ 141.6", "3"); g.text(51, 21, "↑ 38.2", "6");
    g.text(62, 21, "pkts", "1"); g.text(67, 21, String(8000 + Math.round(dNow * 70)).padStart(6) + "/s", "0");
    const conns = 37 + Math.round(fbm(t * 0.4, 3, 2, 5) * 30);
    g.text(0, 22, "conns", "1"); g.text(7, 22, String(conns), "0");
    g.text(12, 22, "dns 4 ms", "1");
    g.text(23, 22, "drops 0", "1");
    g.text(33, 22, "retrans 0.02%", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"parliament-seats":()=>{
/* parliament-seats: a hemicycle seat chart filling in as election results come in, with a running tally against the majority line. */
const { Grid, palette, rng, clamp }=lib_kit;

const meta = {
  slug: "parliament-seats",
  name: "Election Seat Chart",
  category: "live-data",
  note: "A half circle of 201 parliament seats filling in as results are declared, coloured by party, with a running tally and the majority line at 101.",
  tags: ["election", "parliament", "seats", "chart", "results", "data"],
  cols: 90, rows: 26, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#ff7b72", "#79c0ff", "#7ee787", "#f2cc60", "#d2a8ff", "#30363d", "#484f58"]),
};

const PARTY = [["Red Union", 72, "2"], ["Blue Coalition", 64, "3"], ["Green Alliance", 31, "4"], ["Liberal Centre", 22, "5"], ["Independents", 12, "6"]];
const TOTAL = 201, MAJ = 101;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 30, cy = 21;
  // seat positions on concentric arcs, left to right by angle
  const seats = [];
  const NR = 8;
  const radii = Array.from({ length: NR }, (_, i) => 11 + i * 2.6);
  const lens = radii.map((r) => r);
  const sum = lens.reduce((a, b) => a + b, 0);
  let left = TOTAL;
  radii.forEach((r, i) => {
    const n = i === NR - 1 ? left : Math.round((TOTAL * lens[i]) / sum);
    left -= n;
    for (let k = 0; k < n; k++) {
      const a = Math.PI - (k + 0.5) / n * Math.PI;
      seats.push({ x: cx + Math.cos(a) * r, y: cy - Math.sin(a) * r * 0.5, a });
    }
  });
  seats.sort((p, q) => q.a - p.a);
  // party of each seat: blocks left to right, as on a real chart
  const owner = [];
  PARTY.forEach(([, n], p) => { for (let i = 0; i < n; i++) owner.push(p); });
  // order in which seats are declared: random but fixed
  const r = rng(7);
  const order = seats.map((_, i) => i).sort(() => 0);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const when = new Array(TOTAL);
  order.forEach((s, i) => (when[s] = i));
  const PER = 16, FILL = 12;
  return (t) => {
    g.clear();
    const ph = t % PER;
    const declared = Math.min(TOTAL, Math.floor((ph / FILL) * TOTAL));
    const tally = PARTY.map(() => 0);
    seats.forEach((s, i) => {
      const d = when[i] < declared;
      if (d) tally[owner[i]]++;
      g.set(Math.round(s.x), Math.round(s.y), d ? "●" : "○", d ? PARTY[owner[i]][2] : "7");
    });
    // majority marker straight up the middle
    for (let y = 1; y < cy - 4; y++) if (g.get(cx, y) === " ") g.set(cx, y, "┊", "8");
    g.text(cx - 6, 0, "majority " + MAJ, "1");
    g.text(1, rows - 2, "Seats declared " + declared + " / " + TOTAL, "0");
    const pct = Math.round((declared / TOTAL) * 40);
    for (let q = 0; q < 40; q++) g.set(1 + q, rows - 1, q < pct ? "█" : "░", q < pct ? "0" : "7");
    // tally table
    const L = 64;
    g.text(L, 2, "Party", "1"); g.text(L + 19, 2, "Seats", "1");
    g.hline(L, cols - 1, 3, "─", "7");
    const lead = tally.indexOf(Math.max(...tally));
    PARTY.forEach(([name, , co], p) => {
      const y = 5 + p * 3;
      g.text(L, y, "●", co); g.text(L + 2, y, name, p === lead && declared > 20 ? "0" : "1");
      g.text(L + 20, y, String(tally[p]).padStart(3), "0");
      const w = Math.round((tally[p] / MAJ) * 23);
      for (let q = 0; q < 24; q++) g.set(L + q, y + 1, q < w ? "▀" : q === 23 ? "┊" : " ", q < w ? co : "8");
    });
    if (tally[lead] >= MAJ) g.text(L, 21, PARTY[lead][0] + " wins", PARTY[lead][2]);
    else if (declared === TOTAL) g.text(L, 21, "Hung parliament", "5");
    else g.text(L, 21, "Counting...", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pie-chart":()=>{
/* pie-chart: a round pie chart, corrected for tall cells, slowly rotating with a legend. */
const { Grid, palette, TAU, clamp }=lib_kit;

const meta = {
  slug: "pie-chart",
  name: "Pie Chart",
  category: "live-data",
  note: "A round pie chart of traffic sources turning slowly, each slice lifting out in turn beside its legend.",
  tags: ["pie", "chart", "dashboard", "analytics", "readme"],
  cols: 72, rows: 26, fps: 20,
  palette: palette([
    "#e6edf3", "#8b949e", "#30363d",
    "#79c0ff", "#a5d6ff", "#7ee787", "#b4f1be", "#ffa657", "#ffc895", "#d2a8ff", "#e4cfff", "#ff7b72", "#ffaba5",
  ]),
};

const SLICES = [["Organic search", 0.38], ["Direct", 0.22], ["Referral", 0.16], ["Social", 0.14], ["Email", 0.10]];
const BASE = "3579b", HI = "468ac";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const cx = 22, cy = 12.5, R = 11.2;
  const starts = [];
  let acc = 0;
  for (const [, f] of SLICES) { starts.push(acc); acc += f; }
  return (t) => {
    g.clear();
    const rot = t * 0.25;
    const active = Math.floor(t / 2.5) % SLICES.length;
    const lift = clamp(Math.min((t % 2.5) / 0.4, (2.5 - (t % 2.5)) / 0.4));
    const mid = (starts[active] + SLICES[active][1] / 2) * TAU + rot;
    const ox = Math.cos(mid) * 1.1 * lift, oy = Math.sin(mid) * 1.1 * lift;
    for (let y = 0; y < meta.rows; y++) for (let x = 0; x < 46; x++) {
      for (let pass = 0; pass < 2; pass++) {
        const sx = pass ? ox : 0, sy = pass ? oy : 0;
        const dx = (x + 0.5 - cx) / 2 - sx, dy = y + 0.5 - cy - sy;
        const r = Math.hypot(dx, dy);
        if (r > R) continue;
        let a = (Math.atan2(dy, dx) - rot) / TAU;
        a -= Math.floor(a);
        let k = 0;
        while (k < SLICES.length - 1 && a >= starts[k + 1]) k++;
        if ((k === active) !== (pass === 1)) continue;
        // edge between slices or at the rim
        const fromEdge = Math.min(a - starts[k], starts[k] + SLICES[k][1] - a) * TAU * r;
        const rim = R - r;
        let ch = "█";
        if (fromEdge < 0.22) ch = " ";
        else if (rim < 0.7) ch = "▓";
        g.set(x, y, ch, k === active ? HI[k] : BASE[k]);
      }
    }
    // legend
    const lx = 50;
    g.text(lx, 2, "Traffic sources", "0");
    g.text(lx, 3, "last 30 days", "1");
    g.hline(lx, lx + 20, 4, "─", "2");
    SLICES.forEach(([name, f], k) => {
      const y = 6 + k * 2;
      const on = k === active;
      g.text(lx, y, "■", on ? HI[k] : BASE[k]);
      g.text(lx + 2, y, name, on ? "0" : "1");
      g.text(lx + 17, y, (Math.round(f * 100) + "%").padStart(4), on ? HI[k] : "0");
      if (on) g.text(lx - 2, y, "►", HI[k]);
    });
    g.hline(lx, lx + 20, 17, "─", "2");
    g.text(lx, 18, "visits", "1");
    g.text(lx + 12, 18, "184,302", "0");
    g.text(lx, 19, "selected", "1");
    const sel = Math.round(184302 * SLICES[active][1]).toLocaleString("en-US");
    g.text(lx + 21 - sel.length, 19, sel, HI[active]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"polar-clock":()=>{
/* polar-clock: a clock drawn as three concentric rings that fill for hours, minutes and seconds. */
const { Grid, palette, TAU }=lib_kit;

const meta = {
  slug: "polar-clock",
  name: "Polar Ring Clock",
  category: "live-data",
  note: "A polar clock of three concentric rings, the outer one sweeping round with the seconds, the middle with the minutes and the inner with the hours, the time printed in the centre.",
  tags: ["clock", "time", "rings", "dashboard", "widget", "data"],
  cols: 64, rows: 30, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#ff7b72", "#7ee787", "#79c0ff", "#30363d", "#3a1a1a", "#163a20", "#142a44", "#484f58"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 25.5, cy = 14.5;
  const RINGS = [[24.5, 21, "2", "6"], [19, 15.5, "3", "7"], [13.5, 10, "4", "8"]];
  return (t) => {
    g.clear();
    const T0 = 10 * 3600 + 8 * 60 + 42;
    const s = T0 + t;
    const sec = (s % 60) / 60, min = ((s / 60) % 60) / 60, hr = ((s / 3600) % 12) / 12;
    const frac = [sec, min, hr];
    for (let y = 0; y < rows; y++) for (let x = 0; x < 50; x++) {
      const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) * 2;
      const r = Math.hypot(dx, dy);
      let a = Math.atan2(dx, -dy) / TAU; if (a < 0) a += 1;
      RINGS.forEach(([ro, ri, on, off], k) => {
        if (r > ro || r < ri) return;
        const lit = a <= frac[k];
        const head = lit && frac[k] - a < 0.012;
        g.set(x, y, head ? "█" : lit ? "█" : "░", head ? "0" : lit ? on : off);
      });
      // twelve tick marks just outside
      if (r > 25 && r < 26.6) {
        const q = a * 12;
        if (Math.abs(q - Math.round(q)) < 0.06) g.set(x, y, "■", "9");
      }
    }
    const pad = (n) => String(Math.floor(n)).padStart(2, "0");
    const hh = Math.floor(s / 3600) % 24, mm = Math.floor(s / 60) % 60, ss = Math.floor(s) % 60;
    const str = pad(hh) + ":" + pad(mm) + ":" + pad(ss);
    g.text(cx - 4, Math.floor(cy) - 1, str, "0");
    g.text(cx - 5, Math.floor(cy) + 1, "Thu 16 Oct", "1");
    // legend on the right
    const L = 52;
    [["sec", sec, "2"], ["min", min, "3"], ["hour", hr, "4"]].forEach(([n, f, co], i) => {
      g.text(L, 9 + i * 4, "■ " + n, co);
      g.text(L, 10 + i * 4, (f * 100).toFixed(0).padStart(3) + "%", "1");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"radar-chart-morph":()=>{
/* radar-chart-morph: a spider chart comparing two skill profiles, the shapes morphing as the candidates change. */
const { Grid, palette, clamp, smooth, TAU }=lib_kit;

const meta = {
  slug: "radar-chart-morph",
  name: "Radar Skill Profile",
  category: "live-data",
  note: "A spider chart compares two engineers across six skills, the blue and orange shapes morphing smoothly as each new pair of profiles loads.",
  tags: ["radar", "spider", "chart", "dashboard", "data", "compare"],
  cols: 76, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#30363d", "#484f58", "#1f6feb", "#9e5a1e", "#0d2a4a", "#3a2410"]),
};

const AX = ["Frontend", "Backend", "DevOps", "Data", "Design", "Testing"];
const SETS = [
  [["A. Rivera", [0.92, 0.55, 0.35, 0.4, 0.85, 0.6]], ["J. Okafor", [0.4, 0.9, 0.8, 0.7, 0.25, 0.75]]],
  [["M. Chen", [0.6, 0.7, 0.95, 0.55, 0.3, 0.85]], ["S. Patel", [0.75, 0.45, 0.3, 0.92, 0.6, 0.5]]],
  [["L. Novak", [0.35, 0.85, 0.6, 0.88, 0.2, 0.65]], ["D. Kim", [0.88, 0.6, 0.5, 0.3, 0.92, 0.7]]],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const cx = 26, cy = 14, R = 21;
  const pt = (i, r) => { const a = -Math.PI / 2 + (i / 6) * TAU; return [cx + Math.cos(a) * r * R, cy + Math.sin(a) * r * R * 0.5]; };
  const inPoly = (x, y, P) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    }
    return c;
  };
  const STEP = 4;
  return (t) => {
    g.clear();
    const k = Math.floor(t / STEP), f = smooth(clamp(((t % STEP) - 2.6) / 1.2));
    const A = SETS[k % 3], B = SETS[(k + 1) % 3];
    const vals = [0, 1].map((s) => AX.map((_, i) => A[s][1][i] + (B[s][1][i] - A[s][1][i]) * f));
    const names = [0, 1].map((s) => (f < 0.5 ? A[s][0] : B[s][0]));
    const polys = vals.map((v) => v.map((r, i) => pt(i, r)));
    // fills first, overlap gets its own tone
    for (let y = 0; y < rows; y++) for (let x = 0; x < 54; x++) {
      const a = inPoly(x + 0.5, y + 0.5, polys[0]), b = inPoly(x + 0.5, y + 0.5, polys[1]);
      if (a && b) g.set(x, y, "▒", "6");
      else if (a) g.set(x, y, "░", "3");
      else if (b) g.set(x, y, "░", "4");
    }
    // web rings and spokes
    for (let ring = 1; ring <= 4; ring++) for (let i = 0; i < 6; i++) {
      const p = pt(i, ring / 4), q = pt(i + 1, ring / 4);
      const n = 40;
      for (let s = 0; s <= n; s++) {
        const x = Math.round(p[0] + (q[0] - p[0]) * (s / n)), y = Math.round(p[1] + (q[1] - p[1]) * (s / n));
        if (g.get(x, y) === " ") g.set(x, y, "·", "7");
      }
    }
    for (let i = 0; i < 6; i++) {
      const p = pt(i, 1);
      for (let s = 1; s <= 30; s++) {
        const x = Math.round(cx + (p[0] - cx) * (s / 30)), y = Math.round(cy + (p[1] - cy) * (s / 30));
        if (g.get(x, y) === " ") g.set(x, y, "·", "8");
      }
    }
    // outlines and vertices
    polys.forEach((P, s) => {
      for (let i = 0; i < 6; i++) g.line(P[i][0], P[i][1], P[(i + 1) % 6][0], P[(i + 1) % 6][1], "•", s ? "4" : "3");
      for (const p of P) g.set(p[0], p[1], "●", s ? "4" : "3");
    });
    // axis labels
    AX.forEach((name, i) => {
      const [x, y] = pt(i, 1.12);
      const lx = Math.round(x - (Math.cos(-Math.PI / 2 + (i / 6) * TAU) < -0.2 ? name.length : Math.cos(-Math.PI / 2 + (i / 6) * TAU) > 0.2 ? 0 : name.length / 2));
      g.text(Math.max(0, lx), Math.round(y), name, "0");
    });
    // legend and score table
    const L = 55;
    g.text(L, 1, "Skill profile", "0");
    g.hline(L, cols - 2, 2, "─", "7");
    g.text(L, 3, "■ ", "3"); g.text(L + 2, 3, names[0].padEnd(10), "0");
    g.text(L, 4, "■ ", "4"); g.text(L + 2, 4, names[1].padEnd(10), "0");
    AX.forEach((name, i) => {
      const y = 6 + i * 2;
      g.text(L, y, name, "1");
      const a = Math.round(vals[0][i] * 100), b = Math.round(vals[1][i] * 100);
      g.text(L + 9, y, String(a).padStart(3), "3");
      g.text(L + 14, y, String(b).padStart(3), "4");
      const d = a - b;
      g.text(L + 18, y, (d >= 0 ? "+" : "") + d, d >= 0 ? "2" : "5");
      g.text(L, y + 1, "┄".repeat(20), "7");
    });
    const avg = (v) => Math.round((v.reduce((p, c) => p + c, 0) / 6) * 100);
    g.text(L, 19 + 4, "avg", "1"); g.text(L + 9, 23, String(avg(vals[0])).padStart(3), "3"); g.text(L + 14, 23, String(avg(vals[1])).padStart(3), "4");
    g.text(L, 25, "profiles " + ((k % 3) + 1) + "/3", "8");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sankey-flow":()=>{
/* sankey-flow: a monthly budget sankey, income streams flowing through ribbons into spending categories. */
const { Grid, palette, clamp, smooth }=lib_kit;

const meta = {
  slug: "sankey-flow",
  name: "Budget Sankey Flow",
  category: "live-data",
  note: "A monthly budget as a sankey diagram, three income streams pouring through curved ribbons into five spending categories, with money flowing along each band.",
  tags: ["sankey", "flow", "budget", "chart", "dashboard", "data"],
  cols: 96, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#7ee787", "#d2a8ff", "#30363d", "#2a64a0", "#2e7a48", "#634e9e", "#ffa657", "#ff7b72", "#56d4dd", "#f2cc60", "#f778ba", "#a5d6ff", "#bbf7c8", "#eadcff"]),
};

const SRC = [["Salary", 4200, "2", "6", "e"], ["Freelance", 1600, "3", "7", "f"], ["Dividends", 600, "4", "8", "g"]];
const DST = [["Rent", 1900, "9"], ["Groceries", 900, "a"], ["Transport", 450, "b"], ["Savings", 2200, "c"], ["Fun", 950, "d"]];

// who pays for what, per month
const M = [
  [1900, 650, 450, 900, 300],
  [0, 250, 0, 700, 650],
  [0, 0, 0, 600, 0],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const XL = 16, XR = 76, TOP = 2, H = rows - 4;
  return (t) => {
    g.clear();
    // monthly amounts drift a little so the ribbons breathe with real numbers
    const wob = (i, k) => 1 + 0.12 * Math.sin(t * 0.5 + i * 1.7 + k);
    const F = M.map((row, i) => row.map((v, j) => v * wob(i, j)));
    const src = F.map((row) => row.reduce((a, b) => a + b, 0));
    const dst = DST.map((_, j) => F.reduce((a, row) => a + row[j], 0));
    const ST = src.reduce((a, b) => a + b, 0), DT = ST;
    const gapL = 2, gapR = 1.5;
    const scL = (H - gapL * (SRC.length - 1)) / ST, scR = (H - gapR * (DST.length - 1)) / DT;
    // node positions
    const nl = [], nr = [];
    let y = TOP;
    src.forEach((s) => { nl.push([y, y + s * scL]); y += s * scL + gapL; });
    y = TOP;
    dst.forEach((d) => { nr.push([y, y + d * scR]); y += d * scR + gapR; });
    // ribbons
    const offL = nl.map((n) => n[0]), offR = nr.map((n) => n[0]);
    const ribbons = [];
    F.forEach((row, i) => row.forEach((f, j) => {
      const a0 = offL[i], a1 = a0 + f * scL; offL[i] = a1;
      const b0 = offR[j], b1 = b0 + f * scR; offR[j] = b1;
      if (f > 1) ribbons.push({ i, j, a0, a1, b0, b1 });
    }));
    for (const r of ribbons) {
      for (let x = XL + 2; x < XR - 1; x++) {
        const s = smooth((x - XL - 2) / (XR - XL - 3));
        const top = r.a0 + (r.b0 - r.a0) * s, bot = r.a1 + (r.b1 - r.a1) * s;
        for (let yy = Math.floor(top); yy < Math.ceil(bot); yy++) {
          const cover = Math.min(bot, yy + 1) - Math.max(top, yy);
          if (cover <= 0.15) continue;
          g.set(x, yy, cover > 0.5 ? "▒" : "░", SRC[r.i][3]);
        }
        // money moving along the band centre
        const mid = (top + bot) / 2;
        const phase = ((x - XL) * 0.25 - t * 3 + r.j * 1.3 + r.i * 0.7) % 5;
        if (phase > -0.5 && phase < 0 || (phase > 4.5)) g.set(x, Math.floor(mid), "•", SRC[r.i][4]);
      }
    }
    // nodes and labels
    nl.forEach(([a, b], i) => {
      for (let yy = Math.floor(a); yy < Math.ceil(b); yy++) g.text(XL, yy, "██", SRC[i][2]);
      const my = Math.floor((a + b) / 2);
      g.text(XL - 2 - SRC[i][0].length, my, SRC[i][0], "0");
      const v = "$" + Math.round(src[i]).toLocaleString("en-US");
      g.text(XL - 2 - v.length, my + 1, v, "1");
    });
    nr.forEach(([a], j) => {
      const b = a + dst[j] * scR;
      for (let yy = Math.floor(a); yy < Math.ceil(b); yy++) g.text(XR - 1, yy, "██", DST[j][2]);
      const my = Math.floor((a + b) / 2);
      g.text(XR + 2, my, DST[j][0], "0");
      const v = "$" + Math.round(dst[j]).toLocaleString("en-US");
      g.text(XR + 3 + DST[j][0].length, my, v, "1");
    });
    g.text(1, 0, "Where the money goes", "0");
    const tot = "income $" + Math.round(ST).toLocaleString("en-US") + "  ·  spent $" + Math.round(DT - dst[3]).toLocaleString("en-US");
    g.text(cols - tot.length - 1, 0, tot, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"scatter-plot":()=>{
/* scatter-plot: points landing one by one in a scatter plot, then a trend line drawing through them. */
const { Grid, palette, rng, clamp }=lib_kit;

const meta = {
  slug: "scatter-plot",
  name: "Scatter Plot",
  category: "live-data",
  note: "Points landing one by one in a scatter plot of ad spend against revenue, then a fitted trend line drawing through them.",
  tags: ["scatter", "regression", "chart", "statistics", "dashboard"],
  cols: 72, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#d2a8ff", "#7ee787", "#ffa657", "#ffffff", "#1f6feb", "#f778ba"]),
};

const N = 64;
const BITS = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 8, X1 = cols - 3, Y0 = 2, Y1 = rows - 4;
  const W = X1 - X0 + 1, H = Y1 - Y0 + 1;
  const dots = new Uint8Array(W * H);
  const r = rng(11);
  const pts = [];
  for (let i = 0; i < N; i++) {
    const x = r();
    const noise = (r() + r() + r() - 1.5) * 0.28;
    const y = clamp(0.12 + x * 0.72 + noise, 0.02, 0.98);
    pts.push([x, y, r() < 0.5 ? 0 : 1]);
  }
  // least squares fit
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; }
  const m = (N * sxy - sx * sy) / (N * sxx - sx * sx), b = (sy - m * sx) / N;
  const rr = (N * sxy - sx * sy) / Math.sqrt((N * sxx - sx * sx) * (N * syy - sy * sy));
  const cell = (x, y) => [X0 + Math.round(x * (W - 1)), Y1 - Math.round(y * (H - 1))];
  return (t) => {
    g.clear();
    dots.fill(0);
    const P = 11, lt = t % P;
    const shown = Math.min(N, Math.floor(lt * 11) + 1);
    const lineP = clamp((lt - 6.2) / 1.6);
    const fade = clamp((lt - 10.3) / 0.7);
    // axes and grid
    for (let k = 0; k <= 4; k++) {
      const y = Y1 - Math.round((k / 4) * (H - 1));
      g.text(0, y, ("$" + (k * 25) + "k").padStart(6), "1");
      g.set(X0 - 1, y, "┤", "1");
      for (let x = X0; x <= X1; x += 2) g.set(x, y, "·", "2");
      const x = X0 + Math.round((k / 4) * (W - 1));
      g.text(x - 2, Y1 + 2, ("$" + k * 5 + "k").padStart(4), "1");
      for (let yy = Y0; yy <= Y1; yy += 1) if (g.get(x, yy) === " ") g.set(x, yy, "┊", "2");
    }
    g.vline(X0 - 1, Y0, Y1, "│", "1"); g.set(X0 - 1, Y1 + 1, "└", "1");
    g.hline(X0, X1, Y1 + 1, "─", "1");
    // trend line in braille (sub-cell precision), drawn left to right
    if (lineP > 0 && fade < 1) {
      const DW = W * 2, DH = H * 4;
      for (let dx = 0; dx < DW * lineP; dx++) {
        const x = dx / (DW - 1), y = m * x + b;
        const dy = Math.round((1 - y) * (DH - 1));
        if (dy < 0 || dy >= DH) continue;
        dots[(dx >> 1) + (dy >> 2) * W] |= BITS[dy & 3][dx & 1];
      }
      for (let i = 0; i < W * H; i++) if (dots[i]) g.set(X0 + (i % W), Y0 + Math.floor(i / W), String.fromCharCode(0x2800 + dots[i]), "6");
    }
    // points
    for (let i = 0; i < shown; i++) {
      if (fade > 0 && i / N < fade) continue;
      const [x, y, grp] = pts[i];
      const [cx, cy] = cell(x, y);
      const age = (lt * 11) - i;
      g.set(cx, cy, "●", age < 1.5 ? "7" : grp ? "4" : "3");
      if (age < 1) { g.set(cx - 1, cy, "(", "1"); g.set(cx + 1, cy, ")", "1"); }
    }
    // header
    g.text(1, 0, "revenue vs ad spend", "0");
    g.text(23, 0, "●", "3"); g.text(25, 0, "search", "1");
    g.text(33, 0, "●", "4"); g.text(35, 0, "social", "1");
    g.text(cols - 26, 0, "n", "1"); g.text(cols - 24, 0, String(shown).padStart(2), "0");
    if (lineP > 0) {
      g.text(cols - 19, 0, "r", "1"); g.text(cols - 17, 0, rr.toFixed(2), "6");
      g.text(cols - 11, 0, "y=" + m.toFixed(2) + "x", "6");
    }
    g.text(cols - 16, rows - 1, "ad spend / week", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sparkline-row":()=>{
/* sparkline-row: a panel of labelled sparklines with live values and deltas. */
const { Grid, palette, fbm }=lib_kit;

const meta = {
  slug: "sparkline-row",
  name: "Sparkline Panel",
  category: "live-data",
  note: "Six labelled sparklines scrolling with their live values, trend arrows and a range bar.",
  tags: ["sparkline", "dashboard", "metrics", "readme", "terminal"],
  cols: 70, rows: 17, fps: 12,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#56d4dd", "#30363d", "#f2cc60"]),
};

const BARS = "▁▂▃▄▅▆▇█";
const METRICS = [
  ["cpu", "%", 10, 95, 1, "3"],
  ["memory", " GB", 4, 15.5, 1, "6"],
  ["requests", "/s", 800, 2600, 0, "2"],
  ["errors", "/m", 0, 40, 0, "5"],
  ["latency", " ms", 40, 220, 0, "4"],
  ["queue", "", 0, 480, 0, "7"],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const N = 36;
  const val = (m, s) => (fbm(s * 0.11, m * 5.1, 3, 11 + m) - 0.5) * 2.8 + 0.5;
  return (t) => {
    g.clear();
    g.box(0, 0, meta.cols, meta.rows, "round", "8");
    g.text(2, 0, " system overview ", "0");
    g.text(meta.cols - 17, 0, " last 6 min ", "1");
    g.text(meta.cols - 5, 0, t % 1 < 0.5 ? "●" : "○", "2");
    const s0 = Math.floor(t * 3);
    METRICS.forEach(([name, unit, lo, hi, dp, co], m) => {
      const y = 2 + m * 2;
      g.text(2, y, name.padEnd(10), "1");
      let last = 0, prev = 0, mn = 1, mx = 0;
      for (let i = 0; i < N; i++) {
        const v = Math.max(0, Math.min(1, val(m, s0 + i)));
        mn = Math.min(mn, v); mx = Math.max(mx, v);
        g.set(13 + i, y, BARS[Math.min(7, Math.floor(v * 8))], i === N - 1 ? "0" : co);
        prev = last; last = v;
      }
      const cur = lo + last * (hi - lo);
      const txt = cur.toFixed(dp) + unit;
      g.text(51, y, txt.padStart(9), "0");
      const up = last >= prev;
      const bad = (m === 3 || m === 4 || m === 5) ? up : false;
      g.text(61, y, up ? "↑" : "↓", up ? (bad ? "5" : "2") : (bad ? "2" : "4"));
      // min/max range indicator
      const rx = 63, rw = 5;
      for (let i = 0; i < rw; i++) g.set(rx + i, y, "─", "8");
      g.set(rx + Math.round(mn * (rw - 1)), y, "╴", "1");
      g.set(rx + Math.round(mx * (rw - 1)), y, "╶", "1");
      g.set(rx + Math.round(last * (rw - 1)), y, "●", co);
    });
    g.hline(1, meta.cols - 2, 14, "─", "8");
    const up = 99.9 + (Math.sin(t * 0.2) > 0 ? 0.07 : 0.05);
    g.text(2, 15, "uptime", "1"); g.text(9, 15, up.toFixed(2) + "%", "2");
    g.text(20, 15, "hosts", "1"); g.text(26, 15, "12/12", "0");
    g.text(34, 15, "alerts", "1"); g.text(41, 15, Math.sin(t * 0.5) > 0.6 ? "1 warn" : "none", Math.sin(t * 0.5) > 0.6 ? "9" : "2");
    g.text(51, 15, "refresh 1s", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"speed-gauge":()=>{
/* speed-gauge: a semicircular gauge with coloured bands, a swinging needle and a readout. */
const { Grid, palette, TAU, clamp, fbm, bigText }=lib_kit;

const meta = {
  slug: "speed-gauge",
  name: "Speed Gauge",
  category: "live-data",
  note: "A semicircular speed test gauge with green to red bands and a needle swinging to the live reading.",
  tags: ["gauge", "speedometer", "dashboard", "meter", "hero"],
  cols: 66, rows: 23, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#2ea043", "#7ee787", "#d29922", "#f2cc60", "#da3633", "#ff7b72", "#ffffff", "#79c0ff", "#161b22", "#1d4a2b", "#4d3c10", "#521f1f"]),
};

const MAX = 1000;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const cx = 32.5, cy = 15, R1 = 9.5, R2 = 13;
  const band = (f) => (f < 0.5 ? ["3", "4"] : f < 0.78 ? ["5", "6"] : ["7", "8"]);
  return (t) => {
    g.clear();
    // speed test cycle: ramp, wobble near a plateau, fall back
    const P = 8, lt = t % P;
    const target = 0.62 + 0.18 * Math.sin(Math.floor(t / P) * 2.1);
    const up = clamp(lt / 1.6), down = clamp((lt - 6.6) / 1.2);
    const wob = (fbm(t * 1.3, 2, 3, 5) - 0.5) * 0.12;
    const v = clamp((1 - Math.pow(1 - up, 3)) * (target + wob * up) * (1 - down * down));
    // arc
    for (let y = 0; y <= cy + 1; y++) for (let x = 0; x < meta.cols; x++) {
      const dx = (x + 0.5 - cx) / 2, dy = cy - (y + 0.5);
      const r = Math.hypot(dx, dy);
      if (r < R1 || r > R2 || dy < -0.5) continue;
      const f = 1 - Math.atan2(Math.max(dy, 0), dx) / Math.PI;   // 0 left, 1 right
      const [dim, lit] = band(f);
      const edge = Math.min(r - R1, R2 - r);
      void dim;
      if (f <= v) g.set(x, y, edge < 0.6 ? "▓" : "█", lit);
      else g.set(x, y, edge < 0.6 ? "░" : "▒", f < 0.5 ? "c" : f < 0.78 ? "d" : "e");
    }
    // ticks and labels
    for (let k = 0; k <= 10; k++) {
      const f = k / 10, a = Math.PI * (1 - f);
      const rx = R1 - 1.2;
      g.set(Math.round(cx + Math.cos(a) * rx * 2 - 0.5), Math.round(cy - Math.sin(a) * rx - 0.5), k % 5 ? "·" : "•", "1");
      if (k % 2 === 0) {
        const s = String(k * 100), lr = R2 + 1.6;
        const lx = Math.round(cx + Math.cos(a) * lr * 2 - s.length / 2), ly = Math.round(cy - Math.sin(a) * lr * 0.95 - 0.5);
        g.text(lx, ly, s, "1");
      }
    }
    // needle
    const a = Math.PI * (1 - v), L = R1 - 2.2;
    const nx = cx - 0.5 + Math.cos(a) * L * 2, ny = cy - 0.5 - Math.sin(a) * L;
    g.line(cx - 0.5, cy - 0.5, nx, ny, "•", "9");
    g.set(Math.round(nx), Math.round(ny), "●", band(v)[1]);
    g.text(Math.round(cx) - 2, Math.round(cy) - 1, "(◆)", "0");
    // readout
    const mbps = Math.round(v * MAX);
    const s = String(mbps).padStart(3, "0");
    bigText(g, Math.round(cx) - 9, Math.round(cy) + 1, s, band(v)[1]);
    g.text(Math.round(cx) + 4, Math.round(cy) + 4, "Mbps", "1");
    g.text(1, 0, "download", "0");
    g.text(1, 1, lt < 6.6 ? "testing" + ".".repeat(1 + Math.floor(t * 3) % 3) : "done", lt < 6.6 ? "a" : "4");
    g.text(meta.cols - 14, 0, "ping   12 ms", "1");
    g.text(meta.cols - 14, 1, "jitter  3 ms", "1");
    g.hline(0, meta.cols - 1, meta.rows - 2, "─", "2");
    g.text(1, meta.rows - 1, "server", "1"); g.text(8, meta.rows - 1, "edge-ams-03", "0");
    g.text(26, meta.rows - 1, "peak", "1"); g.text(31, meta.rows - 1, String(Math.round((target + 0.06) * MAX)) + " Mbps", "0");
    g.text(46, meta.rows - 1, "upload", "1"); g.text(53, meta.rows - 1, "118 Mbps", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"stacked-area-stream":()=>{
/* stacked-area-stream: a stacked area chart of traffic by region scrolling left as new samples stream in. */
const { Grid, palette, noise2, clamp }=lib_kit;

const meta = {
  slug: "stacked-area-stream",
  name: "Stacked Area Stream",
  category: "live-data",
  note: "A stacked area chart of requests per second from four regions, new samples streaming in on the right while the history slides away to the left.",
  tags: ["area", "chart", "stream", "dashboard", "monitoring", "data"],
  cols: 84, rows: 26, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#30363d", "#484f58", "#1f4a7a", "#2a5a34", "#7a4a1e", "#4a3a72"]),
};

const REG = [["us-east", "2", "8"], ["eu-west", "3", "9"], ["ap-south", "4", "a"], ["sa-east", "5", "b"]];
const PART = " ▁▂▃▄▅▆▇█";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 7, X1 = cols - 2, Y0 = 3, Y1 = rows - 3, H = Y1 - Y0;
  const sample = (i, k) => {
    const base = [1.0, 0.75, 0.55, 0.3][k];
    const day = 0.75 + 0.25 * Math.sin(i * 0.05 + k * 1.3);
    const spike = Math.max(0, noise2(i * 0.3, k * 9, 5) - 0.72) * 3;
    return base * day * (0.8 + 0.4 * noise2(i * 0.12, k * 5.1, 2)) + spike * base;
  };
  return (t) => {
    g.clear();
    const head = Math.floor(t * 8);
    const n = X1 - X0;
    const cols4 = [];
    let mx = 0;
    for (let c = 0; c <= n; c++) {
      const i = head - n + c;
      const v = REG.map((_, k) => sample(i, k));
      cols4.push(v);
      mx = Math.max(mx, v[0] + v[1] + v[2] + v[3]);
    }
    const top = 4.2;
    const scale = H / top;
    // gridlines and axis
    for (let q = 0; q <= 4; q++) {
      const y = Y1 - Math.round((q / 4) * H);
      for (let x = X0; x <= X1; x += 2) g.set(x, y, "·", "6");
      g.text(0, y, String(Math.round(q * top * 250)).padStart(5) + " ", "1");
    }
    for (let c = 0; c <= n; c++) {
      const x = X0 + c;
      const bounds = [];
      let acc = 0;
      for (let k = 0; k < 4; k++) { acc += cols4[c][k]; bounds.push(acc * scale); }
      const tot = bounds[3];
      for (let y = Y1; y >= Y0 - 1; y--) {
        const lo = Y1 - y, mid = lo + 0.5;
        if (mid < tot) {
          let k = 0;
          while (k < 3 && mid > bounds[k]) k++;
          g.set(x, y, "█", REG[k][1]);
        } else {
          const cover = tot - lo;
          if (cover > 0.06) g.set(x, y, PART[Math.max(1, Math.round(cover * 8))], REG[3][1]);
          break;
        }
      }
    }
    // latest point marker and readout
    const last = cols4[n];
    const total = last.reduce((a, b) => a + b, 0);
    g.vline(X1, Y0, Y1, "│", "7");
    g.hline(X0, X1, Y1 + 1, "─", "7");
    for (let k = 0; k < 6; k++) {
      const x = X1 - k * 15;
      const secs = k * 15 / 8;
      if (x > X0) g.text(x - 3, Y1 + 2, k === 0 ? "now" : ("-" + secs.toFixed(0) + "s").padStart(4), "1");
    }
    g.text(1, 0, "Requests per second by region", "0");
    g.text(cols - 16, 0, "total " + String(Math.round(total * 250)).padStart(5), "0");
    let lx = 1;
    REG.forEach(([name, c], k) => {
      g.text(lx, 1, "■", c); g.text(lx + 2, 1, name, "1");
      const v = String(Math.round(last[k] * 250));
      g.text(lx + 3 + name.length, 1, v, "0");
      lx += name.length + v.length + 6;
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"star-history-climb":()=>{
/* star-history-climb: a repo's star history drawing itself, climbing past milestones to your count. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "star-history-climb",
  name: "Star History Climb",
  category: "live-data",
  note: "A star history chart draws itself week by week, flagging each milestone as the line climbs to your repo's star count.",
  tags: ["github", "stars", "chart", "growth", "readme", "open-source", "dashboard", "milestone"],
  cols: 96, rows: 30, fps: 24,
  loop: 12,
  params: {
    stars: { label: "Stars", type: "number", default: 100, min: 10, max: 999999 },
    repo: { label: "Repo", default: "kailashsr38/ascii-magic-art", max: 40 },
  },
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#ffd75e", "#e8b423", "#7ee787", "#79c0ff", "#21262d", "#f0883e"]),
};

const fmt = (n) => (n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n));
const ease = (x) => 1 - (1 - clamp(x)) ** 2;
const LOOP = 12, DRAW = [0.6, 8.0];

const makeArtwork = function create(p = {}) {
  const P = meta.params;
  const total = Math.max(10, Math.round(p.stars ?? P.stars.default));
  const repo = String(p.repo ?? P.repo.default);
  const g = new Grid(meta.cols, meta.rows), W = meta.cols, H = meta.rows;
  const X0 = 9, X1 = W - 3, Y0 = 4, Y1 = H - 5; // plot box
  const N = X1 - X0 - 1;                       // one column a week

  // a believable history: a slow start, a launch spike, steady growth, a late burst
  const raw = [];
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const rate = 0.25 + (u > 0.32 && u < 0.38 ? 5 : 0) + u * 1.6 + (u > 0.85 ? 3 : 0) + Math.sin(i * 1.7) * 0.15;
    acc += Math.max(0.05, rate);
    raw.push(acc);
  }
  const series = raw.map((v) => Math.round((v / acc) * total));
  // milestones worth a flag: round numbers under the total
  const marks = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000].filter((m) => m <= total && m >= total / 20).slice(-3);
  const yOf = (v) => Y1 - 1 - (v / total) * (Y1 - Y0 - 2);

  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    const shown = Math.floor(ease((ph - DRAW[0]) / (DRAW[1] - DRAW[0])) * N);
    // title row
    const title = repo.length > W - 22 ? repo.slice(0, W - 24) + ".." : repo;
    g.text(2, 1, "*", "3"); g.text(4, 1, title, "0");
    const now = shown > 0 ? series[Math.min(N - 1, shown - 1)] : 0;
    const cnt = fmt(now) + " stars";
    g.text(W - 2 - cnt.length, 1, cnt, "3");
    // axes and grid
    for (let k = 0; k <= 4; k++) {
      const y = Math.round(yOf(total * (1 - k / 4)));
      g.hline(X0 + 1, X1 - 1, y, "┄", "7");
      const lab = fmt(Math.round(total * (1 - k / 4)));
      g.text(X0 - 1 - lab.length, y, lab, "1");
    }
    g.vline(X0, Y0 - 1, Y1 - 1, "│", "2"); g.hline(X0, X1 - 1, Y1, "─", "2"); g.set(X0, Y1, "└", "2");
    ["2y ago", "1y ago", "now"].forEach((s, i) => {
      const x = Math.round(X0 + 1 + (N - 1) * (i / 2)) - (i === 2 ? s.length - 1 : i === 1 ? 3 : 0);
      g.text(x, Y1 + 1, s, "1");
    });
    // the line, filled underneath with a soft shade
    for (let i = 0; i < shown; i++) {
      const x = X0 + 1 + i, y = yOf(series[i]), yi = Math.round(y);
      for (let yy = yi + 1; yy < Y1; yy++) g.set(x, yy, yy > Y1 - 3 ? "░" : "·", "4");
      const prev = i ? Math.round(yOf(series[i - 1])) : yi;
      for (let yy = Math.min(prev, yi); yy <= Math.max(prev, yi); yy++) g.set(x, yy, yy === yi ? "•" : "│", "3");
    }
    // milestone flags as the line passes them
    for (const m of marks) {
      const i = series.findIndex((v) => v >= m);
      if (i < 0 || i >= shown) continue;
      const x = X0 + 1 + i, y = Math.round(yOf(series[i]));
      // label up and to the left of the point, joined by a short leader
      const lab = `${fmt(m)}`, ly = Math.max(Y0, y - 2), lx = clamp(x - lab.length - 1, X0 + 2, X1 - lab.length - 2);
      g.text(lx, ly, lab, "8");
      if (y - 1 > ly) g.set(lx + lab.length, y - 1, "╲", "8");
    }
    // the head of the line, and a caption once it lands
    if (shown > 0 && shown < N) g.set(X0 + shown, Math.round(yOf(series[shown - 1])), "●", "5");
    if (ph > DRAW[1] + 0.3) {
      const msg = ` ${fmt(total)} stars, thank you `;
      g.text(Math.round((W - msg.length) / 2), H - 2, msg, "5");
    } else g.text(2, H - 2, "star history, weekly", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"stock-ticker":()=>{
/* stock-ticker: a scrolling ticker tape of made-up symbols with arrows, prices and changes. */
const { Grid, palette, fbm, rng }=lib_kit;

const meta = {
  slug: "stock-ticker",
  name: "Stock Ticker",
  category: "live-data",
  note: "A market ticker tape of made-up symbols scrolling past with green and red arrows, prices and percent changes.",
  tags: ["ticker", "stocks", "market", "finance", "banner", "header"],
  cols: 100, rows: 9, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#3fb950", "#f85149", "#30363d", "#f2cc60", "#79c0ff", "#161b22", "#d2a8ff"]),
};

const SYMS = ["QVRA", "LMNX", "ORBT", "KAEL", "ZYPH", "NOVQ", "TRXL", "HALO9", "VYNE", "BRQZ", "OXIM", "PLYX", "SOLQ", "FJRD", "MERQ", "UXIO"];
const INDEX = [["WORLD 500", 5214.6], ["TECH 100", 18322.4], ["SMALL CAP", 2094.8], ["GOLD", 2398.1], ["OIL", 78.42], ["10Y", 4.21], ["EUR/USD", 1.0832]];
const NEWS = [
  "ORBT beats quarterly estimates, shares jump in late trading",
  "central bank holds rates steady, signals patience",
  "KAEL announces 3-for-1 stock split",
  "chip shortage eases as new fabs come online",
  "ZYPH recalls batch of smart thermostats",
  "markets close mixed after a quiet session",
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(21);
  const base = SYMS.map(() => 12 + r() * 380);
  const price = (i, t) => base[i] * (1 + (fbm(t * 0.05, i * 9.1, 3, 4) - 0.5) * 0.12);
  const open = (i) => base[i] * (1 + (fbm(0, i * 9.1, 3, 4) - 0.5) * 0.12 - 0.012 + (i % 3) * 0.01);
  // a lane: list of [text, colour] segments, scrolled by an offset
  const lane = (y, segs, offset) => {
    const len = segs.reduce((a, [s]) => a + s.length, 0);
    let x = -(((offset % len) + len) % len);
    while (x < cols) {
      for (const [s, co] of segs) { g.text(Math.floor(x), y, s, co); x += s.length; if (x >= cols) break; }
    }
  };
  return (t) => {
    g.clear();
    g.hline(0, cols - 1, 0, "━", "4");
    g.hline(0, cols - 1, 4, "─", "4");
    g.hline(0, cols - 1, 6, "─", "4");
    g.hline(0, cols - 1, 8, "━", "4");
    // lane 1: symbols
    const segs = [];
    SYMS.forEach((s, i) => {
      const p = price(i, t), o = open(i), ch = ((p - o) / o) * 100, up = ch >= 0;
      segs.push([s + " ", "0"], [p.toFixed(2) + " ", "0"], [(up ? "▲ " : "▼ ") + (up ? "+" : "") + ch.toFixed(2) + "%", up ? "2" : "3"], ["   │   ", "4"]);
    });
    lane(2, segs, t * 14);
    // sparkline row under the symbols: tiny trend dots moving with the tape
    // lane 2: indices, slower and opposite direction
    const iseg = [];
    INDEX.forEach(([n, v], i) => {
      const w = v * (1 + (fbm(t * 0.07, i * 3.7 + 50, 2, 8) - 0.5) * 0.01);
      const d = (fbm(t * 0.07, i * 3.7 + 50, 2, 8) - 0.5) * 2;
      iseg.push([n + " ", "6"], [w.toFixed(v < 10 ? 4 : 2) + " ", "0"], [(d >= 0 ? "↑" : "↓") + Math.abs(d).toFixed(2) + "%", d >= 0 ? "2" : "3"], ["  ·  ", "1"]);
    });
    lane(5, iseg, -t * 7);
    // lane 3: headlines
    const nseg = [];
    NEWS.forEach((n) => nseg.push(["■ ", "5"], [n, "1"], ["      ", "1"]));
    lane(7, nseg, t * 10);
    // fixed badge on the left of the main lane
    const clock = 9 * 3600 + 41 * 60 + Math.floor(t);
    const label = "   LIVE " + `${String(Math.floor(clock / 3600)).padStart(2, "0")}:${String(Math.floor(clock / 60) % 60).padStart(2, "0")}:${String(clock % 60).padStart(2, "0")} `;
    for (let y = 1; y <= 3; y++) for (let x = 0; x < label.length + 2; x++) g.set(x, y, " ");
    g.text(0, 2, label, "5");
    g.set(1, 2, t % 1 < 0.5 ? "●" : " ", "3");
    g.set(label.length, 2, "│", "4");
    g.text(0, 1, " markets", "1");
    g.text(0, 3, " open", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"treemap-shuffle":()=>{
/* treemap-shuffle: a disk usage treemap whose boxes grow, shrink and rearrange as folders fill up. */
const { Grid, palette, clamp, smooth }=lib_kit;

const meta = {
  slug: "treemap-shuffle",
  name: "Disk Usage Treemap",
  category: "live-data",
  note: "A treemap of disk usage by folder, the boxes growing, shrinking and trading places as caches fill and logs rotate.",
  tags: ["treemap", "disk", "chart", "dashboard", "data", "terminal"],
  cols: 84, rows: 28, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#ff7b72", "#56d4dd", "#f2cc60", "#f778ba", "#30363d", "#17375a", "#1c4a28", "#5a3818", "#40306e", "#5a2020", "#13474a", "#4e3f12", "#58183e"]),
};

const ITEMS = [
  ["node_modules", "2", "b"], [".cache", "3", "c"], ["media", "4", "d"], ["logs", "5", "e"], ["build", "6", "f"],
  ["data", "7", "g"], ["backups", "8", "h"], ["src", "9", "i"], ["docs", "2", "b"], [".git", "3", "c"],
];
// sizes in GB for a few snapshots; the chart blends between them
const SNAP = [
  [18, 12, 9, 6, 5, 7, 4, 1.2, 0.8, 2.1],
  [18, 4, 9.5, 11, 3, 7.5, 4, 1.3, 0.8, 2.2],
  [12, 8, 10, 2, 7, 9, 6, 1.3, 0.9, 2.2],
  [21, 13, 10, 5, 2, 9.5, 6, 1.4, 0.9, 2.3],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 0, Y0 = 2, W = cols, H = rows - 3;
  // ordered split: keeps neighbours together so boxes slide rather than jump
  function layout(ids, v, x, y, w, h, out) {
    if (ids.length === 1) { out.push([ids[0], x, y, w, h]); return; }
    const tot = ids.reduce((a, i) => a + v[i], 0);
    let acc = 0, k = 0;
    while (k < ids.length - 1 && acc + v[ids[k]] <= tot / 2) acc += v[ids[k++]];
    if (k === 0) { acc = v[ids[0]]; k = 1; }
    const f = acc / tot;
    if (w > h * 2) {
      const w1 = w * f;
      layout(ids.slice(0, k), v, x, y, w1, h, out); layout(ids.slice(k), v, x + w1, y, w - w1, h, out);
    } else {
      const h1 = h * f;
      layout(ids.slice(0, k), v, x, y, w, h1, out); layout(ids.slice(k), v, x, y + h1, w, h - h1, out);
    }
  }
  const STEP = 3.2;
  return (t) => {
    g.clear();
    const k = Math.floor(t / STEP), f = smooth(clamp(((t % STEP) - 1.6) / 1.4));
    const A = SNAP[k % 4], B = SNAP[(k + 1) % 4];
    const v = A.map((a, i) => a + (B[i] - a) * f);
    const tot = v.reduce((a, b) => a + b, 0);
    const order = v.map((_, i) => i);
    const out = [];
    layout(order, v, X0, Y0, W, H, out);
    for (const [i, x, y, w, h] of out) {
      const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w) - 1, y1 = Math.round(y + h) - 1;
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      if (bw < 2 || bh < 2) continue;
      g.fill(x0 + 1, y0 + 1, bw - 2, bh - 2, "░", ITEMS[i][2]);
      g.box(x0, y0, bw, bh, "light", ITEMS[i][1]);
      const name = ITEMS[i][0], gb = v[i].toFixed(1) + " GB", pc = Math.round((v[i] / tot) * 100) + "%";
      if (bh >= 3 && bw > 4) g.text(x0 + 2, y0 + 1, name.length > bw - 4 ? (bw > 6 ? name.slice(0, bw - 6) + ".." : name.slice(0, bw - 4)) : name, "0");
      if (bh >= 4 && bw > gb.length + 3) g.text(x0 + 2, y0 + 2, gb, ITEMS[i][1]);
      if (bh >= 5 && bw > 6) g.text(x0 + 2, y0 + 3, pc, "1");
      // a mini fill bar for big boxes
      if (bh >= 7 && bw > 12) {
        const bar = Math.round((bw - 4) * Math.min(1, v[i] / 22));
        for (let q = 0; q < bw - 4; q++) g.set(x0 + 2 + q, y1 - 1, q < bar ? "━" : "─", q < bar ? ITEMS[i][1] : "a");
      }
    }
    g.text(0, 0, "Disk usage  /srv/app", "0");
    const used = tot.toFixed(1) + " GB of 120 GB";
    g.text(cols - used.length, 0, used, "1");
    const pct = Math.round((tot / 120) * 30);
    for (let q = 0; q < 30; q++) g.set(24 + q, 0, q < pct ? "█" : "░", q < pct ? (tot > 80 ? "4" : "3") : "a");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"uptime-monitor":()=>{
/* uptime-monitor: a status page with services, daily uptime bars and the odd incident. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "uptime-monitor",
  name: "Status Page",
  category: "live-data",
  note: "A service status page with daily uptime bars sliding along and the occasional incident turning a service amber or red.",
  tags: ["status", "uptime", "monitoring", "dashboard", "devops"],
  cols: 84, rows: 25, fps: 10,
  palette: palette(["#e6edf3", "#8b949e", "#3fb950", "#d29922", "#f85149", "#30363d", "#238636", "#9e6a03", "#da3633", "#79c0ff"]),
};

const SERVICES = ["API", "Web app", "Dashboard", "Database", "Auth", "Search", "Webhooks", "CDN", "Mail delivery"];
const DAYS = 56;
const HIST = 600;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(3);
  // per service, per day status: 0 ok, 1 degraded, 2 outage
  const hist = SERVICES.map(() => {
    const a = new Uint8Array(HIST);
    for (let d = 0; d < HIST; d++) { const q = r(); a[d] = q < 0.012 ? 2 : q < 0.035 ? 1 : 0; }
    return a;
  });
  const BX = 18;
  return (t) => {
    g.clear();
    const dayLen = 1.6;
    const day = Math.floor(t / dayLen) % (HIST - DAYS);
    const phase = (t % dayLen) / dayLen;
    // header with overall status from today's column
    let worst = 0;
    const today = SERVICES.map((_, s) => hist[s][day + DAYS - 1]);
    for (const v of today) worst = Math.max(worst, v);
    const live = phase > 0.15;   // today's status reveals a moment after the day starts
    const head = !live || worst === 0 ? ["●", "All systems operational", "2"] : worst === 1 ? ["▲", "Degraded performance", "3"] : ["▲", "Partial outage", "4"];
    g.box(0, 0, cols, 3, "round", head[2] === "2" ? "6" : head[2] === "3" ? "7" : "8");
    g.text(2, 1, head[0], head[2]);
    g.text(4, 1, head[1], "0");
    g.text(cols - 21, 1, "updated " + (Math.floor(t * 3) % 60) + "s ago", "1");
    g.text(2, 4, "Service", "1");
    g.text(BX, 4, DAYS + " days ago", "1");
    g.text(BX + DAYS - 5, 4, "today", "1");
    g.text(cols - 9, 4, "uptime", "1");
    SERVICES.forEach((name, s) => {
      const row = 6 + s;
      let bad = 0;
      for (let i = 0; i < DAYS; i++) {
        let v = hist[s][day + i];
        if (i === DAYS - 1 && !live) v = 0;
        bad += v === 2 ? 1 : v === 1 ? 0.3 : 0;
        g.set(BX + i, row + s, "▌", v === 2 ? "4" : v === 1 ? "3" : "2");
      }
      const st = live ? today[s] : 0;
      g.text(2, row + s, (st === 2 ? "✗ " : st === 1 ? "▲ " : "✓ ") + name, st === 2 ? "4" : st === 1 ? "3" : "0");
      const up = 100 - (bad / DAYS) * 2.1;
      g.text(cols - 9, row + s, up.toFixed(2) + "%", up > 99.5 ? "2" : up > 98.8 ? "3" : "4");
    });
    const ly = rows - 1;
    g.text(BX, ly, "▌", "2"); g.text(BX + 2, ly, "operational", "1");
    g.text(BX + 15, ly, "▌", "3"); g.text(BX + 17, ly, "degraded", "1");
    g.text(BX + 27, ly, "▌", "4"); g.text(BX + 29, ly, "outage", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"world-map-pings":()=>{
/* world-map-pings: a dotted world map with request pings flaring up and arcs linking cities. */
const { Grid, palette, rng, clamp, fbm }=lib_kit;

const meta = {
  slug: "world-map-pings",
  name: "World Map Pings",
  category: "live-data",
  note: "A dotted world map where live request pings flare up in cities and arcs carry traffic between them.",
  tags: ["map", "world", "global", "traffic", "dashboard", "hero"],
  cols: 100, rows: 32, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#1c2b3a", "#35607f", "#5389b0", "#7ee787", "#79c0ff", "#ffa657", "#f778ba", "#ffffff", "#56d4dd", "#30363d"]),
};

const LAND = [
  [[-168, 66], [-140, 70], [-95, 72], [-80, 64], [-62, 58], [-55, 48], [-70, 43], [-76, 35], [-81, 25], [-97, 27], [-97, 19], [-88, 15], [-79, 8], [-86, 12], [-106, 22], [-117, 32], [-124, 40], [-125, 49], [-136, 58], [-152, 60], [-166, 60]],
  [[-55, 60], [-43, 60], [-21, 70], [-18, 80], [-60, 83], [-73, 77], [-57, 68]],
  [[-79, 8], [-60, 11], [-50, 0], [-35, -6], [-40, -22], [-48, -27], [-57, -37], [-66, -55], [-73, -50], [-72, -30], [-70, -18], [-81, -5]],
  [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [1, 50], [5, 53], [8, 57], [5, 62], [15, 69], [28, 71], [40, 67], [33, 60], [40, 55], [30, 46], [27, 41], [21, 40], [16, 38], [10, 44], [3, 43]],
  [[-17, 21], [-10, 30], [-6, 36], [10, 37], [32, 31], [35, 28], [43, 12], [51, 12], [40, -5], [40, -15], [33, -27], [20, -35], [17, -28], [12, -15], [13, -5], [9, 4], [-8, 4], [-17, 14]],
  [[27, 41], [30, 46], [40, 55], [33, 60], [40, 67], [70, 73], [110, 77], [140, 72], [180, 69], [172, 60], [156, 57], [141, 52], [131, 43], [122, 40], [121, 30], [109, 20], [106, 10], [100, 13], [98, 8], [92, 22], [80, 15], [77, 8], [72, 20], [65, 25], [57, 25], [52, 15], [43, 12], [35, 28], [36, 36]],
  [[114, -22], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [150, -37], [140, -38], [132, -32], [115, -34]],
];
const ISLANDS = [[-3, 54, 3, 4.5], [138, 37, 3, 6], [114, 0, 4, 4], [102, -1, 4, 4], [120, -5, 7, 2.5], [172, -41, 3, 5], [47, -19, 2, 5], [-80, 22, 4, 1.5], [128, 8, 2, 4], [142, -6, 5, 2.5], [-19, 65, 3, 1.5]];
const CITIES = [
  ["NYC", -74, 41], ["SFO", -122, 38], ["CHI", -88, 42], ["GRU", -46, -23], ["BOG", -74, 5], ["LHR", 0, 51], ["FRA", 9, 50],
  ["MAD", -4, 40], ["LOS", 3, 6], ["JNB", 28, -26], ["DXB", 55, 25], ["BOM", 73, 19], ["SIN", 104, 1], ["HKG", 114, 22],
  ["NRT", 140, 36], ["SYD", 151, -34], ["MOW", 37, 56], ["CAI", 31, 30], ["MEX", -99, 19], ["SEL", 127, 37],
];

const inPoly = (x, y, p) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const MY0 = 1, MH = rows - 3;
  const LAT0 = 80, LAT1 = -58;
  const toCell = (lon, lat) => [((lon + 180) / 360) * cols, MY0 + ((LAT0 - lat) / (LAT0 - LAT1)) * MH];
  const land = new Uint8Array(cols * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < cols; x++) {
    const lon = ((x + 0.5) / cols) * 360 - 180, lat = LAT0 - ((y + 0.5) / MH) * (LAT0 - LAT1);
    let on = LAND.some((p) => inPoly(lon, lat, p));
    if (!on) on = ISLANDS.some(([ix, iy, rx, ry]) => ((lon - ix) / rx) ** 2 + ((lat - iy) / ry) ** 2 < 1);
    land[x + y * cols] = on ? 1 : 0;
  }
  const r = rng(9);
  // a schedule of arcs between cities, each ping lands at the destination
  const EV = [];
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(r() * CITIES.length);
    let b = Math.floor(r() * CITIES.length);
    if (b === a) b = (b + 5) % CITIES.length;
    EV.push([i * 0.5, a, b, r() < 0.3 ? "8" : r() < 0.5 ? "7" : "5"]);
  }
  const LOOP = 20;
  return (t) => {
    g.clear();
    for (let y = 0; y < MH; y++) for (let x = 0; x < cols; x++) {
      if (!land[x + y * cols]) continue;
      const shade = fbm(x * 0.15, y * 0.25, 2, 3);
      g.set(x, MY0 + y, "•", shade > 0.52 ? "4" : "3");
    }
    const lt = t % LOOP;
    let hits = 0;
    for (const [ts, a, b, co] of EV) {
      for (const off of [0, LOOP]) {
        const ag = lt + off - ts;
        if (ag < 0 || ag > 3.2) continue;
        const [x0, y0] = toCell(CITIES[a][1], CITIES[a][2]);
        const [x1, y1] = toCell(CITIES[b][1], CITIES[b][2]);
        const d = Math.hypot(x1 - x0, (y1 - y0) * 2);
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - d * 0.18;
        const flight = 1.4;
        const p = clamp(ag / flight);
        // arc with a fading tail
        for (let k = 0; k <= 40; k++) {
          const u = (k / 40) * p;
          if (p - u > 0.45 && ag < flight) continue;
          const tail = ag >= flight ? clamp(1 - (ag - flight) / 0.8) : 1;
          if (tail <= 0) break;
          const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
          const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
          if (k % 2 === 0) g.set(bx, by, "·", tail > 0.5 ? co : "1");
        }
        if (p < 1) {
          const u = p;
          const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
          const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
          g.set(bx, by, "●", "9");
        } else {
          hits++;
          const rr = (ag - flight) * 3.2;
          if (rr < 5) for (let q = 0; q < 24; q++) {
            const an = (q / 24) * Math.PI * 2;
            g.set(Math.round(x1 + Math.cos(an) * rr * 2 - 0.5), Math.round(y1 + Math.sin(an) * rr - 0.5), rr < 2 ? "○" : "◦", rr < 2.5 ? co : "1");
          }
          g.set(x1, y1, "●", ag - flight < 1 ? "9" : co);
        }
      }
    }
    for (const [, lon, lat] of CITIES) {
      const [x, y] = toCell(lon, lat);
      if (g.get(x, y) !== "●") g.set(x, y, "▪", "a");
    }
    const total = 1204381 + Math.floor(t * 37);
    g.text(1, 0, "edge requests", "0");
    g.text(15, 0, "20 regions", "1");
    g.text(cols - 30, 0, "req/s", "1");
    g.text(cols - 24, 0, String(3400 + hits * 211).padStart(5), "5");
    g.text(cols - 17, 0, "total", "1");
    g.text(cols - 11, 0, total.toLocaleString("en-US"), "0");
    const ly = rows - 1;
    g.text(1, ly, "●", "5"); g.text(3, ly, "api", "1");
    g.text(9, ly, "●", "7"); g.text(11, ly, "assets", "1");
    g.text(20, ly, "●", "8"); g.text(22, ly, "sync", "1");
    g.text(cols - 26, ly, "p50 42 ms   p99 188 ms", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
