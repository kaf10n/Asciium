// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"architecture-map":()=>{
/* architecture-map: client, CDN, load balancer, services and data stores with traffic flowing. */
const { Grid, palette, fbm }=lib_kit;

const meta = {
  slug: "architecture-map",
  name: "Architecture Map",
  category: "explainers",
  note: "A system architecture map from clients through a CDN and load balancer to services and data stores, with requests flowing along every link.",
  tags: ["architecture", "system-design", "diagram", "cloud", "docs"],
  cols: 96, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#56d4dd", "#f778ba", "#ffffff", "#f2cc60", "#6e7681"]),
};

const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
const CORNER = { RD: "╮", RU: "╯", LD: "╭", LU: "╰", DR: "╰", DL: "╯", UR: "╭", UL: "╮" };
function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // name, x, y, w, sub, colour
  const N = {
    client: [1, 10, 13, "web, mobile", "3"],
    cdn: [20, 10, 11, "edge cache", "7"],
    lb: [37, 10, 15, "round robin", "5"],
    api: [58, 3, 14, "3 pods", "4"],
    auth: [58, 10, 14, "2 pods", "4"],
    search: [58, 17, 14, "2 pods", "4"],
    db: [81, 3, 14, "primary", "6"],
    cache: [81, 10, 14, "in-memory", "8"],
    index: [81, 17, 14, "full text", "a"],
  };
  const LABEL = { client: "Clients", cdn: "CDN", lb: "Load bal.", api: "api", auth: "auth", search: "search", db: "Database", cache: "Cache", index: "Index" };
  const mid = (k) => N[k][1] + 1;
  const right = (k) => N[k][0] + N[k][2];
  const left = (k) => N[k][0] - 1;
  const EDGES = [
    ["client", "cdn", cellsOf([[right("client"), 11], [left("cdn"), 11]]), "3", 2.4],
    ["cdn", "lb", cellsOf([[right("cdn"), 11], [left("lb"), 11]]), "7", 1.6],
    ["lb", "api", cellsOf([[right("lb"), 11], [54, 11], [54, 4], [left("api"), 4]]), "5", 0.9],
    ["lb", "auth", cellsOf([[right("lb"), 11], [left("auth"), 11]]), "5", 0.4],
    ["lb", "search", cellsOf([[right("lb"), 11], [54, 11], [54, 18], [left("search"), 18]]), "5", 0.3],
    ["api", "db", cellsOf([[right("api"), 4], [left("db"), 4]]), "6", 0.7],
    ["auth", "cache", cellsOf([[right("auth"), 11], [left("cache"), 11]]), "8", 0.4],
    ["search", "index", cellsOf([[right("search"), 18], [left("index"), 18]]), "a", 0.3],
  ];
  return (t) => {
    g.clear();
    // links
    for (const [, , cells] of EDGES) {
      for (let k = 0; k < cells.length; k++) {
        const [x, y] = cells[k];
        if (k === cells.length - 1) { g.set(x, y, "─", "b"); continue; }
        const din = k ? dirOf(cells[k - 1], cells[k]) : dirOf(cells[k], cells[k + 1]);
        const dout = dirOf(cells[k], cells[k + 1]);
        const prev = g.get(x, y);
        let ch = din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout];
        if (prev === "│" && ch === "─") ch = "┼";
        if ((prev === "─" || prev === "┼") && (ch === "╮" || ch === "╯")) ch = "┤";
        if (prev === "─" && ch === "│") ch = "┼";
        g.set(x, y, ch, "b");
      }
    }
    // packets
    EDGES.forEach(([, , cells, co, rate], e) => {
      const L = cells.length, speed = 14;
      const gap = Math.max(3, Math.round(6 / rate));
      const off = Math.floor(t * speed + e * 3.7);
      for (let k = off % gap; k < L; k += gap) {
        const burst = fbm(t * 0.7 + k * 0.05, e * 3, 2, 5);
        if (burst < 0.3) continue;
        g.set(cells[k][0], cells[k][1], "●", co);
        if (k > 0) g.set(cells[k - 1][0], cells[k - 1][1], "•", co);
      }
    });
    // nodes
    for (const [k, [x, y, w, sub, co]] of Object.entries(N)) {
      const load = fbm(t * 0.6, x * 0.3, 2, 9);
      g.box(x, y, w, 3, k === "db" || k === "cache" || k === "index" ? "double" : "round", co);
      g.text(x + 2, y + 1, LABEL[k], "0");
      const dotOn = Math.sin(t * 4 + x) > 0;
      g.set(x + w - 3, y + 1, dotOn ? "●" : "○", load > 0.62 ? "5" : "4");
      g.text(x + 1, y + 3, sub, "1");
    }
    // throughput labels
    const rps = (base, s) => (base * (0.9 + 0.2 * fbm(t * 0.5, s, 2, 1))).toFixed(1) + "k rps";
    g.text(right("api") + 1, 2, rps(1.9, 3), "1");
    g.text(right("auth") + 1, 9, rps(4.2, 4), "1");
    g.text(right("search") + 1, 16, rps(0.6, 5), "1");
    g.text(right("client") - 13, 15, "in " + rps(12.4, 1), "3");
    g.text(1, 0, "production", "0");
    g.text(12, 0, "eu-central", "1");
    g.text(cols - 34, 0, "●", "4"); g.text(cols - 32, 0, "healthy", "1");
    g.text(cols - 22, 0, "p99", "1"); g.text(cols - 18, 0, String(180 + Math.round(fbm(t * 0.4, 7, 2, 2) * 60)) + " ms", "0");
    g.hline(0, cols - 1, rows - 3, "─", "2");
    g.text(1, rows - 2, "●", "3"); g.text(3, rows - 2, "request", "1");
    g.text(13, rows - 2, "●", "6"); g.text(15, rows - 2, "query", "1");
    g.text(23, rows - 2, "●", "8"); g.text(25, rows - 2, "cache read", "1");
    g.text(38, rows - 2, "deploy v2.14.3  3 min ago", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"binary-search-steps":()=>{
/* binary-search-steps: lo, mid and hi pointers halving a sorted array until the target is found or ruled out. */
const { Grid, palette, clamp, rng, lerp }=lib_kit;

const meta = {
  slug: "binary-search-steps",
  name: "Binary Search Steps",
  category: "explainers",
  note: "Binary search on a sorted array of twenty numbers, with lo, mid and hi pointers sliding into place, the discarded half greying out at every step and a log of each comparison until the target is found or proven missing.",
  tags: ["binary-search", "algorithm", "education", "diagram", "computer-science", "readme"],
  cols: 102, rows: 20, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const N = 20;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const r = rng(8);
  const A = [];
  let v = 3;
  for (let i = 0; i < N; i++) { v += 2 + Math.floor(r() * 6); A.push(v); }
  const TARGETS = [A[13], A[2], A[9] + 1, A[19]];
  const runs = TARGETS.map((tg) => {
    const steps = [];
    let lo = 0, hi = N - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const cmp = A[mid] === tg ? 0 : A[mid] < tg ? -1 : 1;
      steps.push({ lo, hi, mid, cmp });
      if (cmp === 0) break;
      if (cmp < 0) lo = mid + 1; else hi = mid - 1;
    }
    const found = steps[steps.length - 1].cmp === 0;
    steps.push({ lo, hi, mid: found ? steps[steps.length - 1].mid : -1, end: true, found });
    return { tg, steps };
  });
  const STEP = 1.6, HOLD = 2.4;
  const durs = runs.map((R) => (R.steps.length - 1) * STEP + HOLD + 0.8);
  const LOOP = durs.reduce((a, b) => a + b, 0);
  const CW = 5, X0 = 0;
  const cx = (i) => X0 + i * CW + 2;
  return (t) => {
    g.clear();
    let lt = t % LOOP, ri = 0;
    while (lt >= durs[ri]) { lt -= durs[ri]; ri++; }
    const R = runs[ri];
    const si = Math.min(R.steps.length - 1, Math.floor(lt / STEP));
    const S = R.steps[si];
    const prev = R.steps[Math.max(0, si - 1)];
    const k = clamp((lt - si * STEP) / 0.5);
    const ease = k * k * (3 - 2 * k);
    // header
    g.text(1, 0, "binary search", "0");
    g.text(16, 0, "target", "1");
    g.text(23, 0, String(R.tg), "a");
    const maxSteps = Math.ceil(Math.log2(N + 1));
    g.text(cols - 30, 0, "worst case " + maxSteps + " steps for n=" + N, "b");
    // indices
    for (let i = 0; i < N; i++) g.text(cx(i) - 1, 2, String(i).padStart(2), "b");
    // array cells
    const top = 3;
    g.hline(X0, X0 + N * CW, top, "─", "b"); g.hline(X0, X0 + N * CW, top + 2, "─", "b");
    for (let i = 0; i <= N; i++) {
      const x = X0 + i * CW;
      g.set(x, top, i === 0 ? "┌" : i === N ? "┐" : "┬", "b");
      g.set(x, top + 1, "│", "b");
      g.set(x, top + 2, i === 0 ? "└" : i === N ? "┘" : "┴", "b");
    }
    const lo = S.end ? S.lo : S.lo, hi = S.hi;
    for (let i = 0; i < N; i++) {
      const inRange = i >= lo && i <= hi;
      const isMid = !S.end && i === S.mid;
      const hit = S.end && S.found && i === S.mid;
      let co = inRange ? "0" : "2";
      if (isMid && lt - si * STEP > 0.5) co = S.cmp === 0 ? "4" : "a";
      if (hit) co = "4";
      const s = String(A[i]).padStart(3);
      g.text(cx(i) - 1, top + 1, s, co);
      if (hit) { g.set(cx(i) - 2, top + 1, "[", "4"); g.set(cx(i) + 2, top + 1, "]", "4"); }
      if (!inRange && !hit) g.text(cx(i) - 1, top + 1, s.replace(/\d/g, "·"), "2");
    }
    // range bracket
    if (lo <= hi) {
      const bx0 = X0 + lo * CW, bx1 = X0 + (hi + 1) * CW;
      g.hline(bx0, bx1, top + 3, "─", "3");
      g.set(bx0, top + 3, "└", "3"); g.set(bx1, top + 3, "┘", "3");
      const lab = " " + (hi - lo + 1) + " left ";
      g.text(Math.round((bx0 + bx1) / 2) - (lab.length >> 1), top + 3, lab, "3");
    }
    // pointers (animated)
    const pos = (key) => lerp(cx(prev[key] < 0 ? 0 : prev[key]), cx(S[key] < 0 ? 0 : S[key]), si === 0 ? 1 : ease);
    const ptr = (key, label, co, row) => {
      const x = Math.round(pos(key));
      if (x < 0 || x >= cols) return;
      g.set(x, row, "▲", co);
      g.text(Math.max(0, Math.min(cols - label.length, x - (label.length >> 1))), row + 1, label, co);
    };
    if (!S.end || S.found) {
      ptr("lo", "lo", "3", 8);
      ptr("hi", "hi", "7", 8);
      if (!S.end) ptr("mid", "mid", "a", 10);
    } else {
      // not found: lo passed hi
      g.text(cx(Math.min(N - 1, S.lo)) - 2, 8, "▲ lo", "3");
      g.text(cx(Math.max(0, S.hi)) - 2, 10, "▲ hi", "7");
    }
    // log
    g.box(0, 12, cols, rows - 12, "round", "b");
    g.text(2, 12, " steps ", "0");
    for (let j = 0; j <= si; j++) {
      const s = R.steps[j];
      const y = 13 + j;
      if (y >= rows - 1) break;
      if (s.end) {
        const msg = s.found ? "✓ found " + R.tg + " at index " + s.mid + " in " + j + " comparisons" : "✗ " + R.tg + " is not in the array, lo > hi after " + j + " comparisons";
        g.text(2, y, msg, s.found ? "4" : "6");
        continue;
      }
      if (j === si && lt - si * STEP < 0.5) { g.text(2, y, String(j + 1).padStart(2) + "  mid = (" + s.lo + " + " + s.hi + ") / 2 = " + s.mid, "1"); continue; }
      const rel = s.cmp === 0 ? "=" : s.cmp < 0 ? "<" : ">";
      const act = s.cmp === 0 ? "match" : s.cmp < 0 ? "go right, lo = " + (s.mid + 1) : "go left, hi = " + (s.mid - 1);
      g.text(2, y, String(j + 1).padStart(2), "b");
      g.text(6, y, "mid = (" + s.lo + " + " + s.hi + ") / 2 = " + s.mid, j === si ? "0" : "1");
      g.text(34, y, "a[" + s.mid + "] = " + A[s.mid] + " " + rel + " " + R.tg, j === si ? "a" : "1");
      g.text(56, y, act, s.cmp === 0 ? "4" : j === si ? "9" : "1");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"binary-tree":()=>{
/* binary-tree: values inserting into a binary search tree, the comparison path lighting up each time. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "binary-tree",
  name: "Binary Search Tree",
  category: "explainers",
  note: "Values inserting into a binary search tree one by one, each comparison lighting the path down before the new node drops into place.",
  tags: ["tree", "bst", "algorithm", "data-structures", "diagram", "education"],
  cols: 80, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#ffffff", "#6e7681", "#f2cc60"]),
};

const KEYS = [50, 25, 75, 37, 12, 87, 62, 43, 6, 68, 31, 93, 18, 56, 81];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // positions: root centre, offsets halve per level
  const pos = new Map(), parent = new Map(), paths = [];
  const OFF = [20, 10, 5];
  const LY = [3, 8, 13, 18];
  for (const k of KEYS) {
    let x = 39, d = 0, cur = null;
    const path = [];
    let node = pos.size ? KEYS[0] : null;
    while (node !== null) {
      path.push(node);
      const [nx] = pos.get(node);
      const goLeft = k < node;
      x = nx + (goLeft ? -OFF[d] : OFF[d]);
      cur = node; d++;
      const next = [...pos.keys()].find((c) => parent.get(c) === node && (c < node) === goLeft);
      node = next === undefined ? null : next;
    }
    pos.set(k, [x, d]);
    if (cur !== null) parent.set(k, cur);
    paths.push(path);
  }
  const STEP = 0.32, DROP = 0.5;
  const dur = paths.map((p) => p.length * STEP + DROP + 0.3);
  const starts = [];
  let acc = 0;
  for (const d of dur) { starts.push(acc); acc += d; }
  const LOOP = acc + 2.5;
  const drawEdge = (a, b, co) => {
    const [ax, ad] = pos.get(a), [bx, bd] = pos.get(b);
    const y0 = LY[ad] + 1, y1 = LY[bd] - 1;
    const left = bx < ax;
    for (let x = Math.min(ax, bx) + 1; x < Math.max(ax, bx); x++) g.set(x, y0, "─", co);
    g.set(bx, y0, left ? "╭" : "╮", co);
    for (let y = y0 + 1; y <= y1; y++) g.set(bx, y, "│", co);
    const j = g.get(ax, y0);
    g.set(ax, y0, (left && j === "╰") || (!left && j === "╯") || j === "┴" ? "┴" : left ? "╯" : "╰", co);
  };
  const drawNode = (k, co, txtCo, style) => {
    const [x, d] = pos.get(k);
    const s = String(k).padStart(2);
    g.text(x - 2, LY[d], style === "hot" ? "[" + s + "]" : "(" + s + ")", co);
    g.text(x - 1, LY[d], s, txtCo);
  };
  return (t) => {
    g.clear();
    const lt = (t + starts[4]) % LOOP;
    let i = 0;
    while (i < KEYS.length - 1 && lt >= starts[i + 1]) i++;
    const allDone = lt >= acc;
    const local = Math.max(0, lt - starts[i]);
    const path = paths[i];
    const visit = allDone ? path.length : Math.min(path.length, Math.floor(local / STEP) + 1);
    const placed = allDone || local >= path.length * STEP + DROP;
    // edges of the tree so far
    for (let j = 1; j <= i; j++) {
      if (j === i && !placed) continue;
      const k = KEYS[j];
      const onPath = !allDone && j === i;
      drawEdge(parent.get(k), k, onPath ? "5" : "8");
    }
    // path edges light up as comparisons happen
    if (!allDone) for (let s = 1; s < visit; s++) drawEdge(path[s - 1], path[s], "5");
    for (let j = 0; j < (placed ? i + 1 : i); j++) {
      const k = KEYS[j];
      const hot = !allDone && path.slice(0, visit).includes(k);
      const isNew = !allDone && j === i;
      drawNode(k, isNew ? "4" : hot ? "5" : "1", isNew ? "7" : hot ? "7" : "0", hot ? "hot" : "");
    }
    // the incoming value
    const k = KEYS[i];
    if (!allDone && !placed) {
      const atNode = path.length ? path[Math.min(visit, path.length) - 1] : null;
      let x = 39, y = 0;
      if (atNode !== null) { const [nx, nd] = pos.get(atNode); x = nx + (k < atNode ? -4 : 4); y = LY[nd] - 1; }
      if (local >= path.length * STEP) {
        const [tx, td] = pos.get(k);
        const u = clamp((local - path.length * STEP) / DROP);
        x = Math.round(x + (tx - x) * u); y = Math.round(y + (LY[td] - y) * u);
      }
      g.text(x - 2, Math.max(0, y), "[" + String(k).padStart(2) + "]", "4");
      if (atNode !== null && local < path.length * STEP) {
        const [nx, nd] = pos.get(atNode);
        g.text(nx + (k < atNode ? -9 : 4), LY[nd] + 1, k < atNode ? k + " < " + atNode : k + " > " + atNode, "9");
      }
    }
    g.text(0, 0, "insert", "1");
    g.text(7, 0, allDone ? "done" : String(k), allDone ? "4" : "4");
    g.text(0, 1, "size " + (placed ? i + 1 : i) + "  height " + (Math.max(...KEYS.slice(0, placed ? i + 1 : Math.max(1, i)).map((q) => pos.get(q)[1])) + 1), "1");
    g.text(cols - 26, 0, "in-order", "1");
    const ins = KEYS.slice(0, placed ? i + 1 : i).sort((a, b) => a - b);
    const io = ins.join(" ");
    g.text(Math.max(0, cols - io.length - 1), 1, io, "3");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"blue-green-deploy":()=>{
/* blue-green-deploy: the idle colour gets the new release, passes smoke tests, then the router flips all traffic over. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "blue-green-deploy",
  name: "Blue Green Switch",
  category: "explainers",
  note: "A blue and green deployment where the idle environment boots the new release, passes its smoke tests, and the router flips every request across in one step while the old side drains and stands by.",
  tags: ["deploy", "devops", "release", "diagram", "infrastructure", "docs"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681", "#2f81f7", "#3fb950"]),
};

const CHECKS = ["GET /health      200", "POST /login      200", "GET /orders      200", "db migrations    ok"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CYC = 14;
  const ENV = [["blue", 2, "3", "c"], ["green", 52, "4", "d"]];
  return (t) => {
    g.clear();
    const n = Math.floor(t / CYC), ct = t - n * CYC;
    const live = n % 2; // env index live before this cycle's switch
    const target = 1 - live;
    const oldV = "v2." + (13 + n), newV = "v2." + (14 + n);
    const phase = ct < 2 ? "live" : ct < 6 ? "deploy" : ct < 8.5 ? "test" : ct < 9.5 ? "switch" : "drain";
    const switched = ct >= 9.5;
    const sw = clamp((ct - 8.5) / 1.0);
    const active = switched ? target : live;
    // users and router
    g.box(41, 1, 18, 3, "round", "0");
    g.text(44, 2, "users", "0");
    const rps = 1800 + Math.round(Math.sin(t * 0.7) * 120);
    g.text(61, 2, rps + " req/s", "1");
    g.vline(50, 4, 5, "│", "b");
    g.box(38, 6, 24, 4, "heavy", "a");
    g.text(40, 7, "router", "0");
    const arrow = active === 0 ? "◀ blue" : "green ▶";
    g.text(phase === "switch" ? 45 : active === 0 ? 40 : 53, 8, phase === "switch" ? "switching" : arrow, phase === "switch" ? "a" : ENV[active][2]);
    // branch lines
    const lineCo = (e) => (e === active ? ENV[e][2] : "2");
    g.hline(24, 37, 8, "─", lineCo(0)); g.vline(24, 9, 12, "│", lineCo(0)); g.set(24, 8, "┌", lineCo(0));
    g.hline(62, 75, 8, "─", lineCo(1)); g.vline(75, 9, 12, "│", lineCo(1)); g.set(75, 8, "┐", lineCo(1));
    // packets
    for (let k = 0; k < 4; k++) {
      const f = (t * 1.1 + k / 4) % 1;
      g.set(50, 4 + Math.floor(f * 2), "•", "0");
      const e = phase === "switch" ? (f < sw ? target : live) : active;
      const L = 13 + 4;
      const d = Math.floor(f * L);
      if (e === 0) { const x = 37 - Math.min(d, 13); const y = d > 13 ? 8 + (d - 13) : 8; g.set(d > 13 ? 24 : x, y, "●", "3"); }
      else { const x = 62 + Math.min(d, 13); const y = d > 13 ? 8 + (d - 13) : 8; g.set(d > 13 ? 75 : x, y, "●", "4"); }
    }
    // environments
    ENV.forEach(([name, x, co], e) => {
      const isLive = e === active;
      const isTarget = e === target;
      const ver = isTarget && ct >= 2 ? newV : oldV;
      g.box(x, 13, 46, 14, isLive ? "heavy" : "round", isLive ? co : "b");
      g.text(x + 2, 13, " " + name + " ", co);
      g.text(x + 10, 13, " " + ver + " ", isLive ? "8" : "1");
      const st = isLive ? "● live" : isTarget && phase === "deploy" ? "● deploying" : isTarget && phase === "test" ? "● testing" : switched && e === live ? "● draining" : "○ standby";
      const sc = isLive ? "4" : st.includes("deploy") || st.includes("test") ? "a" : st.includes("drain") ? "5" : "1";
      g.text(x + 46 - 2 - st.length, 13, st, sc);
      // instances
      for (let i = 0; i < 3; i++) {
        const ix = x + 2 + i * 14, iy = 15;
        let state = "up", prog = 1;
        if (isTarget && phase === "deploy") { prog = clamp((ct - 2 - i * 0.6) / 2.2); state = prog >= 1 ? "up" : prog > 0 ? "boot" : "old"; }
        const c = isLive ? co : state === "boot" ? "a" : "b";
        g.box(ix, iy, 13, 5, "round", c);
        g.text(ix + 2, iy + 1, "app-" + name[0] + (i + 1), isLive ? "0" : "1");
        if (state === "boot") {
          const W = 9, m = Math.round(prog * W);
          for (let k = 0; k < W; k++) g.set(ix + 2 + k, iy + 2, k < m ? "█" : "░", k < m ? "a" : "2");
          g.text(ix + 2, iy + 3, "pulling", "a");
        } else {
          let load = 0;
          if (isLive) load = Math.round(rps / 3 + Math.sin(t * 2 + i) * 30);
          else if (switched && e === live) load = Math.max(0, Math.round((rps / 3) * (1 - (ct - 9.5) / 2.5)));
          g.text(ix + 2, iy + 2, (load ? "● " : "○ ") + (isTarget && ct >= 2 && phase !== "live" ? newV : ver), load ? "4" : "1");
          g.text(ix + 2, iy + 3, load + " rps", load ? "0" : "b");
        }
      }
      // smoke tests panel inside target
      if (isTarget && (phase === "test" || phase === "switch")) {
        CHECKS.forEach((c, i) => {
          const ok = ct - 6 > i * 0.55 + 0.3;
          g.text(x + 2, 21 + i, ok ? "✓" : "·", ok ? "4" : "a");
          g.text(x + 4, 21 + i, c, ok ? "0" : "1");
        });
      } else if (isLive) {
        g.text(x + 2, 21, "error rate", "1"); g.text(x + 16, 21, "0.02%", "4");
        g.text(x + 2, 22, "p95", "1"); g.text(x + 16, 22, (120 + Math.round(Math.sin(t) * 8)) + " ms", "0");
        g.text(x + 2, 23, "connections", "1"); g.text(x + 16, 23, String(3400 + Math.round(Math.sin(t * 1.3) * 90)), "0");
      } else if (switched && e === live) {
        const left = Math.max(0, Math.round(3400 * (1 - (ct - 9.5) / 2.5)));
        g.text(x + 2, 21, "connections", "1"); g.text(x + 16, 21, String(left), left ? "5" : "1");
        g.text(x + 2, 22, left ? "draining in-flight requests" : "kept warm for instant rollback", "1");
      } else if (isTarget && phase === "deploy") {
        g.text(x + 2, 21, "rolling out " + newV + " to idle side", "a");
        g.text(x + 2, 22, "no user traffic yet", "1");
      } else {
        g.text(x + 2, 21, "idle, ready for next release", "1");
      }
    });
    // timeline footer
    const steps = [["live", 0], ["deploy", 2], ["test", 6], ["switch", 8.5], ["drain", 9.5]];
    let fx = 2;
    g.text(1, 0, "deploy " + newV, "0");
    steps.forEach(([name, s], i) => {
      const on = phase === name, done = ct >= s && !on;
      g.text(fx, rows - 2, (on ? "▶ " : done ? "✓ " : "· ") + name, on ? "a" : done ? "4" : "b");
      fx += name.length + 3;
      if (i < steps.length - 1) { g.text(fx, rows - 2, "──", "2"); fx += 3; }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"canary-rollout":()=>{
/* canary-rollout: traffic shifts to a canary in steps while metrics gates decide, one release promoted and the next rolled back. */
const { Grid, palette, clamp, fbm }=lib_kit;

const meta = {
  slug: "canary-rollout",
  name: "Canary Rollout Gates",
  category: "explainers",
  note: "A canary release that moves traffic from 1 to 100 percent in steps while error rate and latency are compared against the stable build, promoting one release and automatically rolling back the next when its errors spike.",
  tags: ["deploy", "canary", "devops", "release", "diagram", "dashboard"],
  cols: 100, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const STEPS = [1, 5, 25, 50, 100];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SD = 2.6, CYC = STEPS.length * SD + 4;
  // per cycle state at local time
  const stateAt = (ct, bad) => {
    if (!bad) {
      const k = Math.min(STEPS.length - 1, Math.floor(ct / SD));
      return { pct: STEPS[k], k, done: ct >= STEPS.length * SD - SD + 1.2, rolled: false };
    }
    // bad release: fails at 25 percent
    const failAt = 2 * SD + 1.4;
    if (ct < failAt) { const k = Math.floor(ct / SD); return { pct: STEPS[k], k, done: false, rolled: false }; }
    return { pct: ct < failAt + 0.6 ? 25 : 0, k: 2, done: false, rolled: true, failAt };
  };
  const errS = (tt) => 0.15 + fbm(tt * 0.8, 1, 2, 3) * 0.2;
  const errC = (tt, bad, ct) => (bad && ct > 2 * SD + 0.2 ? 0.3 + clamp((ct - 2 * SD - 0.2) / 1.2) * 2.6 : 0.12) + fbm(tt * 0.8, 9, 2, 4) * 0.22;
  const latS = (tt) => 180 + fbm(tt * 0.6, 3, 2, 5) * 40;
  const latC = (tt, bad, ct) => 170 + fbm(tt * 0.6, 7, 2, 6) * 40 + (bad && ct > 2 * SD + 0.2 ? clamp((ct - 2 * SD - 0.2) / 1.2) * 150 : 0);
  return (t) => {
    g.clear();
    const n = Math.floor(t / CYC), ct = t - n * CYC;
    const bad = n % 2 === 1;
    const sm = 6 + Math.ceil(n / 2);
    const stable = "v4." + sm + "." + (n >= 3 ? 1 : 0), ver = "v4." + (sm + 1) + "." + (n % 2 === 0 && n > 0 ? 1 : 0);
    const s = stateAt(ct, bad);
    // header
    g.text(1, 0, "canary " + ver, "5");
    g.text(16, 0, "vs stable " + stable, "3");
    const status = s.rolled ? ["✗ rolled back automatically", "6"] : s.done ? ["✓ promoted to stable", "4"] : ["● analysing step " + (s.k + 1) + " of " + STEPS.length, "a"];
    g.text(cols - 1 - status[0].length, 0, status[0], status[1]);
    // traffic split bar
    const BW = 96, cw = Math.round((s.pct / 100) * BW);
    g.text(1, 2, "traffic split", "1");
    for (let x = 0; x < BW; x++) g.set(2 + x, 3, "█", x >= BW - cw ? (s.rolled && ct < s.failAt + 0.6 ? "6" : "5") : "3");
    g.text(2, 4, "stable " + (100 - s.pct) + "%", "3");
    const cl = "canary " + s.pct + "%";
    g.text(98 - cl.length, 4, cl, "5");
    // request dots streaming into the split
    for (let i = 0; i < 24; i++) {
      const f = (t * 0.35 + i / 24) % 1;
      const h = (Math.sin(i * 91.7 + Math.floor(t * 0.35 + i / 24) * 13.1) * 43758.5) % 1;
      const toCanary = Math.abs(h) < s.pct / 100;
      g.set(2 + Math.floor(f * 96), 5, "•", toCanary ? "5" : "b");
    }
    // step ladder
    let x = 2;
    STEPS.forEach((p, i) => {
      const passed = s.done || (!s.rolled && i < s.k) || (s.rolled && i < 2);
      const cur = !s.done && !s.rolled && i === s.k;
      const failed = s.rolled && i === 2;
      const lab = (failed ? "✗ " : passed ? "✓ " : cur ? "▶ " : "· ") + p + "%";
      g.text(x, 7, lab, failed ? "6" : passed ? "4" : cur ? "a" : "b");
      x += lab.length + 1;
      if (i < STEPS.length - 1) {
        const W = 8;
        const fill = cur ? clamp((ct - i * SD) / SD) : passed ? 1 : 0;
        for (let k = 0; k < W; k++) g.set(x + k, 7, k < fill * W ? "━" : "─", k < fill * W ? "4" : "2");
        x += W + 1;
      }
    });
    // charts
    const chart = (cx, title, fs, fc, max, unit, lim) => {
      const W = 46, H = 9, Y = 10;
      g.box(cx, Y, W, H + 3, "round", "b");
      g.text(cx + 2, Y, " " + title + " ", "0");
      const ly = Y + 1 + Math.round((1 - lim / max) * (H - 1));
      for (let c = 1; c < W - 1; c += 2) g.set(cx + c, ly, "╌", "6");
      g.text(cx + W - 10, ly, "limit", "6");
      for (let c = 0; c < W - 2; c++) {
        const tt = t - (W - 3 - c) * 0.12;
        const ctt = ct - (W - 3 - c) * 0.12;
        const ys = Y + 1 + Math.round((1 - clamp(fs(tt) / max)) * (H - 1));
        g.set(cx + 1 + c, ys, "•", "3");
        if (ctt >= 0 && !(s.rolled && ctt > s.failAt + 0.6)) {
          const yc = Y + 1 + Math.round((1 - clamp(fc(tt, bad, ctt) / max)) * (H - 1));
          g.set(cx + 1 + c, yc, "●", "5");
        }
      }
      const vs = fs(t), vc = fc(t, bad, ct);
      g.text(cx + 2, Y + H + 1, "stable " + vs.toFixed(unit === "%" ? 2 : 0) + unit, "3");
      if (!(s.rolled && ct > s.failAt + 0.6)) g.text(cx + 22, Y + H + 1, "canary " + vc.toFixed(unit === "%" ? 2 : 0) + unit, vc > lim ? "6" : "5");
      else g.text(cx + 22, Y + H + 1, "canary stopped", "6");
    };
    chart(1, "error rate", errS, errC, 3, "%", 1);
    chart(52, "p99 latency", latS, latC, 400, "ms", 300);
    // gates
    const gy = 23;
    g.text(1, gy, "gates", "1");
    const e = errC(t, bad, ct), l = latC(t, bad, ct);
    const gates = [["error rate < 1%", e < 1], ["p99 < 300ms", l < 300], ["no crash loops", true], ["saturation < 80%", true]];
    gates.forEach(([name, ok], i) => {
      const gx = 8 + i * 23;
      const live = !s.rolled || ct < s.failAt + 0.6;
      g.text(gx, gy, ok ? "✓" : "✗", ok ? "4" : "6");
      g.text(gx + 2, gy, name, live ? (ok ? "0" : "6") : "b");
    });
    const msg = s.rolled ? "canary " + ver + " failed its gates at 25%, all traffic back on " + stable
      : s.done ? ver + " now serves 100% and becomes the new stable build"
      : "holding at " + s.pct + "% for analysis before the next step";
    g.text(1, gy + 2, msg, s.rolled ? "6" : s.done ? "4" : "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cdn-cache":()=>{
/* cdn-cache: an edge cache serving hits locally and fetching misses from origin, with TTLs running down. */
const { Grid, palette, clamp, rng }=lib_kit;

const meta = {
  slug: "cdn-cache",
  name: "Edge Cache Hit Miss",
  category: "explainers",
  note: "A CDN edge node where requests from three regions hit the cache and return fast, or miss and travel on to the origin, while every cached path counts down its TTL and expires.",
  tags: ["cdn", "cache", "edge", "diagram", "performance", "dashboard"],
  cols: 100, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const PATHS = [
  ["/index.html", 7], ["/app.js", 16], ["/styles.css", 16], ["/img/hero.jpg", 22], ["/api/feed", 3], ["/fonts/ui.woff2", 30],
];
const WEIGHT = [5, 4, 3, 3, 4, 1];
const CLIENTS = [["Lisbon", 4], ["Warsaw", 11], ["Nairobi", 18]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LOOP = 26;
  // deterministic request schedule and simulation of the cache
  const r = rng(42);
  const wsum = WEIGHT.reduce((a, b) => a + b, 0);
  const reqs = [];
  for (let ts = 0.3; ts < LOOP - 2.2; ts += 0.55 + r() * 0.5) {
    let v = r() * wsum, p = 0;
    while (v > WEIGHT[p]) v -= WEIGHT[p++];
    reqs.push({ ts, c: Math.floor(r() * 3), p });
  }
  const exp = PATHS.map(() => -1), fill = PATHS.map(() => -1), hits = PATHS.map(() => 0);
  const timeline = []; // [time, path, kind] cache events
  for (const q of reqs) {
    q.te = q.ts + 0.45;
    if (exp[q.p] > q.te) { q.hit = true; q.tr = q.te + 0.35; hits[q.p]++; q.hitN = hits[q.p]; }
    else {
      q.hit = false; q.to = q.te + 0.15; q.tb = q.to + 0.6; q.back = q.tb + 0.6;
      q.tr = q.back + 0.4;
      exp[q.p] = q.back + PATHS[q.p][1]; fill[q.p] = q.back;
      timeline.push([q.back, q.p, PATHS[q.p][1]]);
    }
  }
  const pathFill = (lt, p) => { let last = null; for (const e of timeline) if (e[1] === p && e[0] <= lt) last = e; return last; };
  const EX = 28, EW = 46, OX = 84;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    // header
    g.text(1, 0, "edge cache  fra-1", "0");
    // origin
    g.box(OX, 9, 15, 6, "round", "7");
    g.text(OX + 2, 10, "origin", "0");
    g.text(OX + 2, 11, "app servers", "1");
    // links
    CLIENTS.forEach(([name, y], i) => {
      g.box(1, y - 1, 15, 4, "round", "3");
      g.text(3, y, name, "0");
      g.hline(16, EX - 1, y + 1, "─", "b");
    });
    g.hline(EX + EW, OX - 1, 11, "─", "b");
    g.hline(EX + EW, OX - 1, 13, "╌", "b");
    // in-flight packets
    let busyOrigin = false;
    const last = [null, null, null];
    let H = 0, M = 0;
    for (const q of reqs) {
      if (q.ts > lt) break;
      if (q.tr <= lt) { last[q.c] = q; if (q.hit) H++; else M++; continue; }
      const y = CLIENTS[q.c][1] + 1;
      const len = EX - 1 - 16;
      if (lt < q.te) {
        const k = Math.round(((lt - q.ts) / 0.45) * len);
        g.set(16 + k, y, "▶", "3");
        if (k > 0) g.set(15 + k, y, "━", "3");
      } else if (q.hit || lt >= q.back) {
        const t0 = q.hit ? q.te : q.back;
        const k = Math.round((1 - clamp((lt - t0) / (q.tr - t0))) * len);
        g.set(16 + k, y, "◀", q.hit ? "4" : "5");
        g.set(17 + k, y, "━", q.hit ? "4" : "5");
      }
      if (!q.hit && lt >= q.to && lt < q.back) {
        busyOrigin = true;
        const olen = OX - 1 - (EX + EW);
        if (lt < q.tb) {
          const k = Math.round(((lt - q.to) / (q.tb - q.to)) * olen);
          g.set(EX + EW + k, 11, "▶", "5");
          g.text(EX + EW + 2, 10, "fetch", "5"); g.text(OX + 2, 12, PATHS[q.p][0].length > 11 ? PATHS[q.p][0].slice(0, 9) + ".." : PATHS[q.p][0], "5");
        } else {
          const k = Math.round((1 - (lt - q.tb) / (q.back - q.tb)) * olen);
          g.set(EX + EW + k, 13, "◀", "7");
          g.text(EX + EW + 1, 14, "200 fill", "7"); g.text(OX + 2, 12, PATHS[q.p][0].length > 11 ? PATHS[q.p][0].slice(0, 9) + ".." : PATHS[q.p][0], "7");
        }
      }
    }
    if (busyOrigin) g.box(OX, 9, 15, 6, "heavy", "7");
    else g.text(OX + 2, 12, "eu-west", "1");
    g.text(OX + 2, 13, busyOrigin ? "● serving" : "○ idle", busyOrigin ? "5" : "1");
    // client last result
    CLIENTS.forEach(([, y], i) => {
      const q = last[i];
      if (!q) { g.text(3, y + 1, "--", "b"); return; }
      const ms = q.hit ? 9 + ((q.ts * 37) | 0) % 14 : 160 + ((q.ts * 53) | 0) % 90;
      g.text(3, y + 1, (q.hit ? "HIT  " : "MISS ") + ms + "ms", q.hit ? "4" : "5");
    });
    // edge box and table
    g.box(EX, 1, EW, 22, "heavy", "9");
    g.text(EX + 2, 1, " edge node ", "9");
    g.text(EX + 2, 3, "path", "1"); g.text(EX + 20, 3, "state", "1"); g.text(EX + 28, 3, "ttl", "1"); g.text(EX + 40, 3, "hits", "1");
    g.hline(EX + 2, EX + EW - 3, 4, "─", "2");
    PATHS.forEach(([path, ttl], i) => {
      const y = 5 + i * 2;
      const f = pathFill(lt, i);
      let hitsNow = 0, flash = null;
      for (const q of reqs) {
        if (q.p !== i || q.te > lt) continue;
        if (q.hit) hitsNow++;
        if (lt - q.te < 0.5) flash = q.hit ? "4" : "5";
      }
      const left = f ? f[2] - (lt - f[0]) : -1;
      const fresh = left > 0;
      g.text(EX + 2, y, path, flash ? "8" : fresh ? "0" : "1");
      const st = fresh ? "fresh" : f ? "stale" : "empty";
      g.text(EX + 20, y, st, fresh ? "4" : f ? "6" : "b");
      const W = 10, n = fresh ? Math.ceil((left / ttl) * W) : 0;
      for (let k = 0; k < W; k++) g.set(EX + 28 + k, y, k < n ? "█" : "░", k < n ? (left < 2 ? "a" : "9") : "2");
      g.text(EX + 40, y, String(hitsNow).padStart(3), "0");
      if (flash) g.set(EX + 1, y, "►", flash);
    });
    // stats
    const total = H + M;
    const ratio = total ? Math.round((H / total) * 100) : 0;
    g.hline(EX + 2, EX + EW - 3, 17, "─", "2");
    g.text(EX + 2, 18, "hit ratio", "1");
    const W = 24, n = Math.round((ratio / 100) * W);
    for (let k = 0; k < W; k++) g.set(EX + 12 + k, 18, k < n ? "█" : "░", k < n ? "4" : "2");
    g.text(EX + 38, 18, ratio + "%", "0");
    g.text(EX + 2, 20, "requests " + total, "1");
    g.text(EX + 17, 20, "hits " + H, "4");
    g.text(EX + 27, 20, "origin fetches " + M, "5");
    // legend
    g.text(1, rows - 2, "▶ request", "3"); g.text(13, rows - 2, "◀ hit", "4"); g.text(21, rows - 2, "◀ miss via origin", "5");
    g.text(1, rows - 1, "cache-control: public, max-age per path   stale entries refetch on next request", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ci-pipeline":()=>{
/* ci-pipeline: build, test and deploy stages with a run passing through, statuses and a live log. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "ci-pipeline",
  name: "CI Pipeline",
  category: "explainers",
  note: "A CI pipeline where each run moves through checkout, install, lint, test, build and deploy, with spinners, timings, a live log and the odd failing test.",
  tags: ["ci", "pipeline", "devops", "build", "terminal", "readme"],
  cols: 96, rows: 19, fps: 15,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ff7b72", "#f2cc60", "#d2a8ff", "#ffffff", "#6e7681"]),
};

const SPIN = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
const STAGES = [
  ["checkout", 0.9, ["Fetching origin/main", "HEAD is now at a3f9c2e", "Submodules: none"]],
  ["install", 1.6, ["Resolving 1,284 packages", "Using cache key deps-7f31c0", "added 1284 packages in 4.2s"]],
  ["lint", 1.0, ["Checking 412 files", "0 errors, 3 warnings", "Formatting ok"]],
  ["test", 2.4, ["Running 2,002 tests in 8 workers", "auth.spec.ts      48 passed", "upload.spec.ts    31 passed", "billing.spec.ts   62 passed"]],
  ["build", 1.6, ["Compiling 318 modules", "Bundle: 214.6 kB gzip", "Wrote dist/ in 6.1s"]],
  ["deploy", 1.4, ["Uploading build artifacts", "Health check passed (200)", "Live at prod in 38s"]],
];
const FAIL_LOG = ["Running 2,002 tests in 8 workers", "auth.spec.ts      48 passed", "upload.spec.ts    1 failed", "  expected 201, received 503", "Error: 1 test failed"];
const RUNS = [[1482, "a3f9c2e", "fix: retry flaky upload", 3], [1483, "b81d4e0", "feat: add export button", -1]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const BW = 13, GAP = 3, BY = 3;
  const total = STAGES.reduce((a, s) => a + s[1], 0);
  const RUN_LEN = total + 3;
  return (t) => {
    g.clear();
    const ri = Math.floor(t / RUN_LEN) % RUNS.length;
    const lt = t % RUN_LEN;
    const [num, sha, msg, failAt] = RUNS[ri];
    // stage states
    let acc = 0, cur = -1, curT = 0, failed = false;
    const state = STAGES.map(([, d], i) => {
      if (failed) return ["skip", 0];
      if (lt < acc) return ["wait", 0];
      if (lt < acc + d) { cur = i; curT = lt - acc; acc += d; return ["run", curT]; }
      acc += d;
      if (i === failAt) { failed = true; return ["fail", d]; }
      return ["ok", d];
    });
    const done = cur < 0 && lt >= total * 0.5;
    // header
    g.text(1, 0, "pipeline", "1");
    g.text(10, 0, "#" + num, "0");
    g.text(17, 0, "main", "7");
    g.text(23, 0, sha, "3");
    g.text(32, 0, msg, "0");
    const overall = failed ? ["✗ failed", "5"] : done && cur < 0 && state[5][0] === "ok" ? ["✓ passed", "4"] : ["● running", "6"];
    g.text(cols - 12, 0, overall[0], overall[1]);
    // stage boxes
    STAGES.forEach(([name, d], i) => {
      const x = 1 + i * (BW + GAP);
      const [s, el] = state[i];
      const co = s === "ok" ? "4" : s === "fail" ? "5" : s === "run" ? "6" : "2";
      g.box(x, BY, BW, 5, s === "run" ? "heavy" : "round", co);
      g.text(x + 2, BY + 1, name, s === "wait" || s === "skip" ? "1" : "0");
      const icon = s === "ok" ? "✓" : s === "fail" ? "✗" : s === "run" ? SPIN[Math.floor(t * 12) % SPIN.length] : s === "skip" ? "─" : "○";
      const word = s === "ok" ? "passed" : s === "fail" ? "failed" : s === "run" ? "running" : s === "skip" ? "skipped" : "queued";
      g.text(x + 2, BY + 2, icon + " " + word, co === "2" ? "9" : co);
      const secs = s === "run" ? el * 9 : s === "ok" || s === "fail" ? d * 9 : 0;
      g.text(x + 2, BY + 3, secs ? Math.floor(secs) + "s" : "", "1");
      if (s === "run") {
        const w = BW - 2, n = Math.round((el / d) * w);
        for (let k = 0; k < w; k++) g.set(x + 1 + k, BY + 4, k < n ? "━" : "─", k < n ? "6" : "2");
      }
      if (i < STAGES.length - 1) {
        const nx = x + BW;
        const lit = s === "ok";
        g.text(nx, BY + 2, "──▶", lit ? "4" : "2");
      }
    });
    // log panel
    const LY = 9;
    g.box(0, LY, cols, rows - LY, "round", "2");
    const show = cur >= 0 ? cur : failed ? failAt : STAGES.length - 1;
    g.text(2, LY, " " + STAGES[show][0] + " log ", "0");
    const lines = failed && show === failAt ? FAIL_LOG : STAGES[show][2];
    const frac = cur >= 0 ? curT / STAGES[cur][1] : 1;
    const n = Math.min(lines.length, Math.ceil(frac * lines.length + 0.01));
    for (let i = 0; i < n; i++) {
      const line = lines[i];
      const bad = /fail|Error|received/.test(line);
      g.text(2, LY + 2 + i, String(i + 1).padStart(3), "9");
      g.text(7, LY + 2 + i, line, bad ? "5" : /passed|ok|Live|200/.test(line) ? "4" : "1");
    }
    if (cur >= 0 && Math.floor(t * 3) % 2) g.set(7, LY + 2 + n, "█", "1");
    if (failed) g.text(2, rows - 2, "re-run with: ci retry " + num, "6");
    else if (state[5][0] === "ok") g.text(2, rows - 2, "deployed in " + Math.round(total * 9) + "s", "4");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"circuit-breaker":()=>{
/* circuit-breaker: closed, open and half-open states driven by a live call log against a failing downstream. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "circuit-breaker",
  name: "Circuit Breaker States",
  category: "explainers",
  note: "A circuit breaker that counts failures from a struggling downstream service, trips open to fail fast, waits out a cooldown, sends a trial call while half open and closes again once the service recovers.",
  tags: ["resilience", "circuit-breaker", "microservices", "diagram", "state-machine", "backend"],
  cols: 100, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const THRESH = 4, COOL = 4;

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LOOP = 24, CALL = 0.5;
  const sick = (tt) => tt > 4.5 && tt < 14.2;
  // simulate
  const calls = [];
  const trans = []; // [time, from, to, reason]
  let st = "closed", fails = 0, openedAt = 0;
  for (let i = 0, tc = 0.25; tc < LOOP - 0.3; i++, tc += CALL) {
    if (st === "open" && tc - openedAt >= COOL) { trans.push([openedAt + COOL, "open", "half", "cooldown over"]); st = "half"; }
    const c = { t: tc, id: 9100 + i, state: st };
    if (st === "open") { c.res = "skip"; c.ms = 0; }
    else {
      const bad = sick(tc);
      c.res = bad ? "fail" : "ok";
      c.ms = bad ? 2000 : 60 + ((i * 37) % 70);
      if (st === "half") {
        if (bad) { trans.push([tc + 0.2, "half", "open", "trial failed"]); st = "open"; openedAt = tc + 0.2; }
        else { trans.push([tc + 0.2, "half", "closed", "trial ok"]); st = "closed"; fails = 0; }
      } else if (bad) {
        fails++;
        if (fails >= THRESH) { trans.push([tc + 0.2, "closed", "open", "4 failures"]); st = "open"; openedAt = tc + 0.2; fails = 0; }
      } else fails = 0;
    }
    c.fails = fails;
    calls.push(c);
  }
  const stateAt = (lt) => { let s = "closed", last = null; for (const tr of trans) if (tr[0] <= lt) { s = tr[2]; last = tr; } return [s, last]; };
  // state boxes
  const B = { closed: [2, 3, 20, "CLOSED", "4"], open: [36, 3, 20, "OPEN", "6"], half: [19, 14, 20, "HALF-OPEN", "a"] };
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const [st, lastTr] = stateAt(lt);
    const flash = lastTr && lt - lastTr[0] < 1.0 ? lastTr : null;
    // edges
    const edge = (key, cells, label, lx, ly) => {
      const on = flash && flash[1] + ">" + flash[2] === key;
      const co = on ? "8" : "b";
      g.text(lx, ly, label, on ? "a" : "1");
      return [co, on];
    };
    // closed -> open (top)
    let [co] = edge("closed>open", null, "4 failures", 24, 4);
    g.hline(22, 35, 5, "─", co); g.set(35, 5, "▶", co);
    // open -> half (right side, down then left)
    [co] = edge("open>half", null, "after " + COOL + "s", 51, 12);
    g.vline(50, 8, 15, "│", co); g.hline(40, 49, 16, "─", co); g.set(50, 16, "┘", co); g.set(39, 16, "◀", co);
    // half -> open (inner)
    [co] = edge("half>open", null, "trial fails", 35, 12);
    g.vline(33, 11, 13, "│", co); g.set(33, 10, "┌", co); g.hline(34, 41, 10, "─", co); g.set(42, 10, "┘", co); g.set(42, 9, "│", co); g.set(42, 8, "▲", co);
    // half -> closed (left)
    [co] = edge("half>closed", null, "trial ok", 12, 12);
    g.vline(10, 9, 15, "│", co); g.set(10, 8, "▲", co); g.hline(11, 18, 16, "─", co); g.set(10, 16, "└", co);
    // boxes
    for (const k in B) {
      const [x, y, w, name, c] = B[k];
      const on = st === k;
      g.box(x, y, w, 5, on ? "heavy" : "round", on ? c : "b");
      g.text(x + 2, y + 1, (on ? "● " : "○ ") + name, on ? c : "1");
      const sub = k === "closed" ? ["calls pass", "count failures"] : k === "open" ? ["fail fast", "spare downstream"] : ["one probe call", "then decide"];
      g.text(x + 2, y + 2, sub[0], on ? "0" : "b");
      g.text(x + 2, y + 3, sub[1], on ? "1" : "b");
      if (k === "half") g.set(33, 14, "┴", on ? c : "b");
    }
    // live counters
    const curCalls = calls.filter((c) => c.t <= lt);
    const lastC = curCalls[curCalls.length - 1];
    const f = lastC ? lastC.fails : 0;
    g.text(2, 21, "failures", "1");
    for (let k = 0; k < THRESH; k++) g.set(12 + k * 2, 21, k < f ? "■" : "□", k < f ? "6" : "b");
    g.text(21, 21, f + "/" + THRESH, f ? "5" : "1");
    g.text(2, 22, "cooldown", "1");
    if (st === "open" && lastTr) {
      const c = clamp((lt - lastTr[0]) / COOL), W = 12, n = Math.round(c * W);
      for (let k = 0; k < W; k++) g.set(12 + k, 22, k < n ? "█" : "░", k < n ? "6" : "2");
      g.text(25, 22, (COOL - (lt - lastTr[0])).toFixed(1) + "s", "6");
    } else g.text(12, 22, "--", "b");
    // downstream health
    const ill = sick(lt);
    g.text(2, 24, "payments-svc", "0");
    g.text(15, 24, ill ? "● degraded, timeouts" : "● healthy", ill ? "6" : "4");
    // call log
    const LX = 60;
    g.box(LX, 1, cols - LX, 24, "round", "b");
    g.text(LX + 2, 1, " calls to payments-svc ", "0");
    const show = curCalls.slice(-20);
    show.forEach((c, i) => {
      const y = 3 + i;
      const fresh = lt - c.t < 0.3;
      g.text(LX + 2, y, "#" + c.id, fresh ? "8" : "b");
      g.text(LX + 8, y, "/charge", "1");
      if (c.res === "ok") { g.text(LX + 16, y, "✓ 200", "4"); g.text(LX + 24, y, c.ms + "ms", "1"); }
      else if (c.res === "fail") { g.text(LX + 16, y, "✗ 504", "6"); g.text(LX + 24, y, "2000ms", "6"); }
      else { g.text(LX + 16, y, "✗ open", "5"); g.text(LX + 24, y, "0ms", "5"); }
      if (c.state === "half") g.text(LX + 32, y, "trial", "a");
    });
    g.text(1, 0, "circuit breaker", "0");
    g.text(18, 0, "threshold " + THRESH + " failures, cooldown " + COOL + "s", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"consistent-hash-ring":()=>{
/* consistent-hash-ring: keys on a hash ring owned by the next node clockwise, with nodes joining and leaving. */
const { Grid, palette, clamp, rng, TAU }=lib_kit;

const meta = {
  slug: "consistent-hash-ring",
  name: "Consistent Hash Ring",
  category: "explainers",
  note: "A consistent hashing ring where each key belongs to the next node clockwise, and when a node joins or fails only the keys in its arc move, shown as they change owner.",
  tags: ["hashing", "distributed", "sharding", "diagram", "algorithm", "docs"],
  cols: 96, rows: 32, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const NODES = [["A", 0.06, "3"], ["B", 0.31, "4"], ["C", 0.55, "7"], ["D", 0.8, "a"], ["E", 0.43, "9"]];
// sets of live nodes per phase, and the event that leads into it
const PHASES = [
  [[0, 1, 2, 3], "4 nodes, ring balanced"],
  [[0, 1, 2, 3, 4], "E joins between B and C"],
  [[0, 2, 3, 4], "B fails, keys go to E"],
  [[0, 1, 2, 3, 4], "B recovers its arc"],
  [[0, 1, 2, 3], "E removed, back to C"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CX = 30, CY = 16, R = 26;
  const r = rng(11);
  const KEYS = [];
  const names = ["user:41", "cart:9", "img:220", "sess:7a", "user:88", "order:5", "feed:3", "user:12", "sess:c4", "cart:61", "img:17", "order:90", "tag:ml", "user:3", "feed:44", "sess:0e", "order:31", "img:908", "cart:2", "user:57", "tag:io", "feed:9", "sess:91", "order:66"];
  for (let i = 0; i < names.length; i++) KEYS.push({ name: names[i], h: (i + 0.15 + r() * 0.7) / names.length });
  const PH = 5, LOOP = PHASES.length * PH;
  const owner = (h, live) => {
    let best = -1, bd = 2;
    for (const n of live) { let d = NODES[n][1] - h; if (d < 0) d += 1; if (d < bd) { bd = d; best = n; } }
    return best;
  };
  const owners = PHASES.map(([live]) => KEYS.map((k) => owner(k.h, live)));
  const pos = (h, rr = R) => {
    const a = h * TAU - Math.PI / 2;
    return [CX + Math.cos(a) * rr, CY + Math.sin(a) * rr * 0.5];
  };
  // precompute ring cells
  const ring = [];
  for (let i = 0; i < 260; i++) { const h = i / 260; const [x, y] = pos(h); ring.push([Math.round(x), Math.round(y), h]); }
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const ph = Math.floor(lt / PH), pt = lt - ph * PH;
    const prev = (ph + PHASES.length - 1) % PHASES.length;
    const live = PHASES[ph][0], wasLive = PHASES[prev][0];
    const mig = clamp((pt - 0.6) / 1.6);
    // ring coloured by owner of each arc
    for (const [x, y, h] of ring) {
      const o = owner(h, live);
      g.set(x, y, "•", NODES[o][2]);
    }
    // keys
    const counts = {};
    KEYS.forEach((k, i) => {
      const o0 = owners[prev][i], o1 = owners[ph][i];
      const moving = o0 !== o1;
      const stagger = i / KEYS.length * 0.5;
      const switched = !moving || mig > stagger + 0.3;
      const o = switched ? o1 : o0;
      counts[o] = (counts[o] || 0) + 1;
      const [x, y] = pos(k.h, R - 3);
      const fresh = moving && pt < 3.5;
      g.set(x, y, fresh ? "◆" : "●", fresh && !switched ? "6" : NODES[o][2]);
      if (fresh && switched && pt < 3.5) {
        // draw a short arrow along the ring towards its new owner
        const [ax, ay] = pos(k.h + 0.02, R - 3);
        g.set(ax, ay, "→", NODES[o1][2]);
      }
    });
    // nodes
    NODES.forEach(([name, h, co], n) => {
      const on = live.includes(n), was = wasLive.includes(n);
      if (!on && !was) return;
      const [x, y] = pos(h, R);
      const [lx, ly] = pos(h, R + 4);
      const x0 = Math.round(x) - 1, y0 = Math.round(y);
      if (on) {
        const joining = !was && pt < 2;
        g.text(x0, y0, joining && Math.floor(pt * 4) % 2 ? "[ ]" : "[" + name + "]", co);
      } else {
        if (pt < 3) g.text(x0, y0, "[✗]", "6");
      }
      g.text(Math.max(0, Math.min(56, Math.round(lx) - 3)), Math.round(ly), on ? "node " + name : "down", on ? "0" : "6");
    });
    // centre label
    g.text(CX - 6, CY - 1, "hash(key) mod", "1");
    g.text(CX - 3, CY, "2^32", "0");
    g.text(CX - 6, CY + 1, "clockwise →", "b");
    // right panel
    const PX = 64;
    g.box(PX, 1, 31, 17, "round", "b");
    g.text(PX + 2, 1, " keys per node ", "0");
    NODES.forEach(([name, , co], n) => {
      const y = 3 + n * 2;
      const on = live.includes(n);
      const c = counts[n] || 0;
      g.text(PX + 2, y, name, on ? co : "b");
      const W = 18;
      for (let k = 0; k < W; k++) g.set(PX + 4 + k, y, k < Math.min(W, c * 1.6) ? "█" : "░", k < Math.min(W, c * 1.6) ? co : "2");
      g.text(PX + 24, y, on ? String(c).padStart(2) : "--", on ? "0" : "b");
    });
    const moved = KEYS.filter((k, i) => owners[prev][i] !== owners[ph][i]).length;
    g.text(PX + 2, 14, "moved this step", "1");
    g.text(PX + 18, 14, moved + " of " + KEYS.length, moved ? "a" : "4");
    g.text(PX + 2, 15, "naive mod N would", "1");
    g.text(PX + 2, 16, "move about " + (ph === 0 ? 0 : Math.round(KEYS.length * 0.75)) + " keys", "b");
    // event log
    g.box(PX, 19, 31, 11, "round", "b");
    g.text(PX + 2, 19, " events ", "0");
    for (let i = 0; i <= 4; i++) {
      const k = ph - 4 + i;
      if (k < 0 && t < LOOP) continue;
      const idx = ((k % PHASES.length) + PHASES.length) % PHASES.length;
      const msg = PHASES[idx][1];
      const y = 20 + i * 2;
      g.text(PX + 2, y, (i === 4 ? "▶ " : "  ") + msg.slice(0, 27), i === 4 ? "8" : "1");
    }
    g.text(1, 0, "consistent hashing", "0");
    g.text(1, rows - 1, "◆ key changing owner   only the arc next to the change moves", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"data-flow":()=>{
/* data-flow: an ETL flow from three sources through a transform stage into a warehouse. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "data-flow",
  name: "ETL Data Flow",
  category: "explainers",
  note: "An ETL pipeline where raw records leave three sources, pass through clean, dedupe and join steps, and land in a warehouse as counters climb.",
  tags: ["etl", "data-pipeline", "warehouse", "diagram", "data"],
  cols: 96, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#ffa657", "#79c0ff", "#d2a8ff", "#7ee787", "#ff7b72", "#ffffff", "#6e7681", "#f2cc60", "#56d4dd"]),
};

const CORNER = { RD: "╮", RU: "╯", LD: "╭", LU: "╰", DR: "╰", DL: "╯", UR: "╭", UL: "╮" };
const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

const SOURCES = [["orders db", "sql, 1.2M rows", 1, "3"], ["events api", "json, 4k/s", 9, "4"], ["csv exports", "nightly files", 17, "5"]];
const STEPS = ["clean", "dedupe", "join", "enrich"];
const CYL = [
  "  ______________  ",
  " /              \\ ",
  "|\\______________/|",
  "|                |",
  "|                |",
  "|                |",
  "|                |",
  " \\______________/ ",
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const MID = 11, TX = 38, TW = 21, WX = 74;
  const ins = SOURCES.map(([, , y]) => cellsOf([[19, y + 2], [28, y + 2], [28, MID], [TX - 1, MID]]));
  const out = cellsOf([[TX + TW, MID], [WX - 1, MID]]);
  const r = rng(8);
  const N = 90, GAP = 0.16, LOOP = N * GAP;
  const REC = [];
  for (let k = 0; k < N; k++) REC.push([k * GAP, Math.floor(r() * 3), r() < 0.12]);
  const IN = 1.1, PROC = 0.9, OUT = 0.8;
  const drawPath = (cells, co) => {
    for (let n = 0; n < cells.length; n++) {
      const [x, y] = cells[n];
      const din = n ? dirOf(cells[n - 1], cells[n]) : "R";
      const dout = n < cells.length - 1 ? dirOf(cells[n], cells[n + 1]) : "R";
      g.set(x, y, din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout], co);
    }
  };
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    ins.forEach((c) => drawPath(c, "9"));
    drawPath(out, "9");
    g.set(28, MID, "┼", "9"); g.set(28, 3, "╮", "9"); g.set(28, 19, "╯", "9");
    g.set(TX - 1, MID, "▶", "9"); g.set(WX - 1, MID, "▶", "9");
    let loaded = 0, rejected = 0, inProc = 0;
    const procStep = Math.floor(t * 2.5) % STEPS.length;
    for (const [t0, src, drop] of REC) {
      for (const off of [0, LOOP]) {
        const age = lt + off - t0;
        if (age < 0) continue;
        if (age < IN) {
          const cells = ins[src];
          const c = cells[Math.max(0, Math.min(cells.length - 2, Math.floor((age / IN) * cells.length)))];
          g.set(c[0], c[1], "■", SOURCES[src][3]);
        } else if (age < IN + PROC) {
          inProc++;
        } else if (!drop && age < IN + PROC + OUT) {
          const c = out[Math.max(0, Math.min(out.length - 2, Math.floor(((age - IN - PROC) / OUT) * out.length)))];
          g.set(c[0], c[1], "■", "6");
        }
        if (off === 0 && age >= IN + PROC) { if (drop) rejected++; else if (age >= IN + PROC + OUT) loaded++; }
      }
    }
    // sources
    SOURCES.forEach(([name, sub, y, co]) => {
      g.box(1, y, 18, 5, "round", co);
      g.text(3, y + 1, name, "0");
      g.text(3, y + 2, sub, "1");
      const on = Math.sin(t * 3 + y) > -0.3;
      g.text(3, y + 3, on ? "● streaming" : "○ idle", on ? co : "9");
    });
    // transform stage
    g.box(TX, 4, TW, 15, "heavy", "a");
    g.text(TX + 2, 5, "transform", "8");
    g.hline(TX + 1, TX + TW - 2, 6, "─", "2");
    STEPS.forEach((s, i) => {
      const on = i === procStep;
      g.text(TX + 2, 8 + i * 2, (i + 1) + " " + s, on ? "a" : "1");
      if (on) g.text(TX + TW - 4, 8 + i * 2, "◀", "a");
    });
    const qn = Math.min(TW - 4, inProc);
    for (let k = 0; k < TW - 4; k++) g.set(TX + 2 + k, 16, k < qn ? "■" : "·", k < qn ? "3" : "2");
    g.text(TX + 2, 17, "batch " + String(inProc).padStart(2), "1");
    // warehouse cylinder
    CYL.forEach((line, i) => { for (let k = 0; k < line.length; k++) if (line[k] !== " ") g.set(WX + k, 7 + i, line[k], "b"); });
    g.text(WX + 3, 11, "warehouse", "0");
    g.text(WX + 3, 12, "fact_orders", "1");
    const fill = Math.min(1, loaded / 70);
    for (let k = 0; k < 14; k++) g.set(WX + 2 + k, 13, k < fill * 14 ? "▄" : " ", "6");
    // counters
    g.hline(0, cols - 1, rows - 2, "─", "2");
    g.text(1, rows - 1, "rows loaded", "1");
    g.text(13, rows - 1, (12408 + loaded * 37).toLocaleString("en-US"), "6");
    g.text(24, rows - 1, "rejected", "1");
    g.text(33, rows - 1, String(rejected), "7");
    g.text(40, rows - 1, "lag", "1");
    g.text(44, rows - 1, (1.2 + (inProc % 5) * 0.1).toFixed(1) + "s", "0");
    g.text(cols - 26, rows - 1, "job etl-hourly  run 2,114", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"db-replication":()=>{
/* db-replication: writes land on a primary, its write-ahead log streams to three replicas, one far away and one that drops out. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "db-replication",
  name: "Primary Replica Sync",
  category: "explainers",
  note: "Database replication where every write is appended to the primary's log and streamed to three replicas, one cross-region with visible lag and one that loses its link and then catches up in a burst.",
  tags: ["database", "replication", "wal", "diagram", "backend", "dashboard"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const OPS = ["INSERT orders", "UPDATE stock", "INSERT events", "UPDATE users", "DELETE carts", "INSERT payments", "UPDATE orders"];
// name, zone, delay, colour, x
const REPS = [["replica-1", "same zone", 0.35, "9", 2], ["replica-2", "same zone", 0.45, "3", 35], ["replica-3", "cross-region", 1.6, "7", 68]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LOOP = 28, WSTOP = 24.5, OUT0 = 9, OUT1 = 14.5;
  const writes = [];
  for (let k = 0, tw = 0.4; tw < WSTOP; k++) {
    writes.push({ lsn: 0x3a40 + k * 3, op: OPS[(k * 5) % OPS.length], tw });
    tw += 0.55 + ((k * 7) % 5) * 0.08;
  }
  // arrival time of each record at each replica
  const arr = REPS.map(([, , d], r) => writes.map((w, k) => {
    let a = w.tw + d;
    if (r === 1 && a > OUT0 && a < OUT1) a = OUT1 + 0.6 + (k % 40) * 0.035;
    return a;
  }));
  const hex = (n) => "0/" + n.toString(16).toUpperCase().padStart(4, "0");
  const PX = 34, PW = 34, PY = 2;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    // app
    const recentW = writes.filter((w) => w.tw <= lt);
    const wOn = recentW.length && lt - recentW[recentW.length - 1].tw < 0.25;
    g.box(1, 4, 18, 5, wOn ? "heavy" : "round", "5");
    g.text(3, 5, "app servers", "0");
    g.text(3, 6, "writes only", "1");
    g.text(3, 7, (recentW.length * 2.1).toFixed(0) + " tx", "1");
    g.hline(19, PX - 1, 6, "─", "b");
    for (const w of writes) if (lt >= w.tw - 0.35 && lt < w.tw) g.set(Math.round(19 + ((lt - w.tw + 0.35) / 0.35) * (PX - 20)), 6, "●", "5");
    // primary
    g.box(PX, PY, PW, 10, "double", "4");
    g.text(PX + 2, PY, " primary ", "4");
    g.text(PX + 2, PY + 1, "write-ahead log", "1");
    const tail = recentW.slice(-6);
    tail.forEach((w, i) => {
      const y = PY + 2 + i;
      const fresh = lt - w.tw < 0.4;
      g.text(PX + 2, y, hex(w.lsn), fresh ? "8" : "1");
      g.text(PX + 10, y, w.op, fresh ? "4" : "0");
    });
    const head = recentW.length ? recentW[recentW.length - 1] : null;
    g.text(PX + 2, PY + 8, "lsn " + (head ? hex(head.lsn) : "0/3A3D"), "4");
    // stream lines
    const BY = 15;
    g.vline(PX + 17, PY + 10, BY - 1, "│", "b");
    g.set(PX + 17, PY + 9, "╤", "4");
    g.hline(REPS[0][4] + 15, REPS[2][4] + 15, BY, "─", "b");
    g.set(PX + 17, BY, "┴", "b");
    REPS.forEach(([, , , , x], r) => {
      g.vline(x + 15, BY + 1, 18, "│", r === 1 && lt > OUT0 && lt < OUT1 ? "6" : "b");
      g.set(x + 15, BY, r === 0 ? "┌" : r === 2 ? "┐" : "┬", "b");
    });
    if (lt > OUT0 && lt < OUT1) { g.text(REPS[1][4] + 14, 17, "╳", "6"); g.text(REPS[1][4] + 17, 17, "link down", "6"); }
    // records travelling
    REPS.forEach(([, , d, co, x], r) => {
      writes.forEach((w, k) => {
        const a = arr[r][k], s = a - Math.min(d, 0.9);
        if (lt < s || lt >= a) return;
        if (r === 1 && w.tw + d > OUT0 && lt < OUT1 + 0.6) return;
        const f = (lt - s) / (a - s);
        const sx = PX + 17, ex = x + 15;
        const L1 = BY - (PY + 10), L2 = Math.abs(ex - sx), L3 = 18 - BY;
        let dd = f * (L1 + L2 + L3), px, py;
        if (dd < L1) { px = sx; py = PY + 10 + dd; } else if (dd < L1 + L2) { px = sx + Math.sign(ex - sx) * (dd - L1); py = BY; } else { px = ex; py = BY + (dd - L1 - L2); }
        g.set(Math.round(px), Math.round(py), "■", co);
      });
    });
    // replicas
    REPS.forEach(([name, zone, d, co, x], r) => {
      let applied = -1;
      for (let k = 0; k < writes.length; k++) if (arr[r][k] <= lt) applied = k;
      const pending = recentW.length - 1 - applied;
      const oldest = writes[applied + 1];
      const lagMs = pending > 0 && oldest ? Math.round((lt - oldest.tw) * 1000) : 0;
      const down = r === 1 && lt > OUT0 && lt < OUT1;
      const catching = r === 1 && lt >= OUT1 && pending > 2;
      g.box(x, 19, 30, 8, down ? "heavy" : "round", down ? "6" : co);
      g.text(x + 2, 19, " " + name + " ", co);
      g.text(x + 2, 20, zone + ", read only", "1");
      g.text(x + 2, 21, "applied", "1");
      g.text(x + 11, 21, applied >= 0 ? hex(writes[applied].lsn) : "0/3A3D", "0");
      g.text(x + 2, 22, "lag", "1");
      const lc = down ? "6" : lagMs > 1200 ? "5" : lagMs > 400 ? "a" : "4";
      g.text(x + 11, 22, (lagMs + " ms").padEnd(9), lc);
      g.text(x + 2, 23, "behind", "1");
      g.text(x + 11, 23, String(Math.max(0, pending)) + " rec", pending > 4 ? "5" : "0");
      const st = down ? "● disconnected" : catching ? "● catching up" : "● streaming";
      g.text(x + 2, 25, st, down ? "6" : catching ? "a" : "4");
    });
    g.text(1, 0, "replication", "0");
    g.text(14, 0, "async streaming, 1 primary, 3 replicas", "1");
    g.text(1, rows - 2, "reads go to replicas, so a lagging replica can return slightly old rows", "b");
    g.text(1, rows - 1, "■ log record in flight", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dijkstra-path":()=>{
/* dijkstra-path: Dijkstra's algorithm settling a weighted grid graph node by node, then tracing the shortest path. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "dijkstra-path",
  name: "Dijkstra Shortest Path",
  category: "explainers",
  note: "Dijkstra's algorithm on a weighted graph, popping the closest node from the priority queue, relaxing each edge and updating distances, then lighting the shortest route from A to O.",
  tags: ["graph", "algorithm", "shortest-path", "diagram", "education", "computer-science"],
  cols: 96, rows: 27, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const L = "ABCDEFGHIJKLMNO";
const EDGES = [
  [0, 1, 4], [1, 2, 2], [2, 3, 7], [3, 4, 3], [5, 6, 1], [6, 7, 6], [7, 8, 2], [8, 9, 5], [10, 11, 3], [11, 12, 4], [12, 13, 1], [13, 14, 2],
  [0, 5, 2], [1, 6, 5], [2, 7, 3], [3, 8, 1], [4, 9, 6], [5, 10, 7], [6, 11, 2], [7, 12, 8], [8, 13, 3], [9, 14, 1],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NX = (n) => 5 + (n % 5) * 21, NY = (n) => 3 + Math.floor(n / 5) * 8;
  // run Dijkstra and record events
  const adj = Array.from({ length: 15 }, () => []);
  EDGES.forEach(([a, b, w], e) => { adj[a].push([b, w, e]); adj[b].push([a, w, e]); });
  const dist = new Array(15).fill(Infinity), prev = new Array(15).fill(-1), done = new Array(15).fill(false);
  dist[0] = 0;
  const events = [{ type: "init", dist: dist.slice(), done: done.slice(), pq: [0] }];
  while (true) {
    let u = -1;
    for (let i = 0; i < 15; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) break;
    done[u] = true;
    const pq = () => [...Array(15).keys()].filter((i) => !done[i] && dist[i] < Infinity).sort((a, b) => dist[a] - dist[b]);
    events.push({ type: "pop", u, dist: dist.slice(), done: done.slice(), pq: pq() });
    for (const [v, w, e] of adj[u]) {
      if (done[v]) continue;
      const nd = dist[u] + w, better = nd < dist[v];
      if (better) { dist[v] = nd; prev[v] = u; }
      events.push({ type: "relax", u, v, e, nd, better, dist: dist.slice(), done: done.slice(), pq: pq() });
    }
  }
  const path = [];
  for (let n = 14; n >= 0; n = prev[n]) path.unshift(n);
  const pathEdges = new Set();
  for (let i = 1; i < path.length; i++) pathEdges.add(EDGES.findIndex(([a, b]) => (a === path[i - 1] && b === path[i]) || (b === path[i - 1] && a === path[i])));
  const STEP = 0.42, RUN = events.length * STEP, TRACE = path.length * 0.35, LOOP = RUN + TRACE + 3;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const ei = Math.min(events.length - 1, Math.floor(lt / STEP));
    const ev = events[ei];
    const tracing = lt >= RUN;
    const traced = tracing ? Math.floor((lt - RUN) / 0.35) + 1 : 0;
    const onPath = (e) => { if (!tracing) return false; const idx = [...pathEdges].indexOf(e); return idx >= 0 && idx < traced - 1; };
    // edges
    EDGES.forEach(([a, b, w], e) => {
      const active = !tracing && ev.type === "relax" && ev.e === e;
      const p = onPath(e);
      const co = p ? "5" : active ? (ev.better ? "4" : "6") : ev.done[a] && ev.done[b] ? "1" : "b";
      const horiz = NY(a) === NY(b);
      if (horiz) {
        g.hline(NX(a) + 3, NX(b) - 3, NY(a), p || active ? "━" : "─", co);
        const mx = (NX(a) + NX(b)) >> 1;
        g.text(mx, NY(a) - 1, String(w), p ? "5" : active ? "8" : "1");
      } else {
        g.vline(NX(a), NY(a) + 2, NY(b) - 2, p || active ? "┃" : "│", co);
        g.text(NX(a) + 2, (NY(a) + NY(b)) >> 1, String(w), p ? "5" : active ? "8" : "1");
      }
    });
    // nodes
    for (let n = 0; n < 15; n++) {
      const x = NX(n), y = NY(n);
      const cur = !tracing && (ev.type === "pop" || ev.type === "relax") && ev.u === n;
      const tgt = !tracing && ev.type === "relax" && ev.v === n;
      const inPath = tracing && path.indexOf(n) >= 0 && path.indexOf(n) < traced;
      const co = inPath ? "5" : cur ? "a" : tgt ? (ev.better ? "4" : "6") : ev.done[n] ? "4" : ev.dist[n] < Infinity ? "9" : "b";
      g.box(x - 2, y - 1, 5, 3, cur || inPath ? "heavy" : ev.done[n] ? "light" : "round", co);
      g.set(x, y, L[n], cur || inPath ? "8" : "0");
      const d = ev.dist[n];
      const lab = d === Infinity ? "--" : String(d);
      g.text(x + 3, y - 1, lab, d === Infinity ? "2" : ev.done[n] ? "4" : "9");
    }
    g.text(NX(0) - 4, NY(0), "▶", "3");
    // panel
    const PY = 22;
    g.hline(0, cols - 1, PY, "─", "2");
    g.text(1, PY + 1, "priority queue", "1");
    let x = 17;
    ev.pq.slice(0, 9).forEach((n, i) => {
      const s = L[n] + "(" + ev.dist[n] + ")";
      g.text(x, PY + 1, s, i === 0 ? "a" : "9");
      x += s.length + 2;
    });
    if (!ev.pq.length) g.text(17, PY + 1, "empty", "b");
    g.text(1, PY + 2, "settled", "1");
    g.text(17, PY + 2, [...Array(15).keys()].filter((n) => ev.done[n]).map((n) => L[n]).join(" "), "4");
    let msg, mc = "0";
    if (tracing) { msg = "shortest A → O = " + dist[14] + "   " + path.map((n) => L[n]).join(" → "); mc = "5"; }
    else if (ev.type === "init") msg = "start at A with distance 0, every other node unknown";
    else if (ev.type === "pop") msg = "pop " + L[ev.u] + ", its distance " + ev.dist[ev.u] + " is now final";
    else { msg = "relax " + L[ev.u] + " → " + L[ev.v] + ": " + ev.dist[ev.u] + " + " + EDGES[ev.e][2] + " = " + ev.nd + (ev.better ? "  shorter, update" : "  not shorter, keep"); mc = ev.better ? "4" : "6"; }
    g.text(1, PY + 4, msg, mc);
    g.text(1, 0, "dijkstra", "0");
    g.text(11, 0, "source A, target O, weights on edges", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dns-resolution":()=>{
/* dns-resolution: a recursive resolver walking root, TLD and authoritative servers, then answering the next lookup from cache. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "dns-resolution",
  name: "DNS Lookup Path",
  category: "explainers",
  note: "A DNS lookup where the resolver asks the root, then the TLD, then the authoritative server, caches each referral and answers the repeat query in two milliseconds.",
  tags: ["dns", "networking", "resolver", "cache", "diagram", "docs"],
  cols: 100, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

function cellsOf(pts) {
  const out = [pts[0].slice()];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}
const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
const CORNER = { RD: "┐", RU: "┘", LD: "┌", LU: "└", DR: "└", DL: "┘", UR: "┌", UL: "┐" };
function routeChars(cells) {
  return cells.map((c, k) => {
    const a = cells[Math.max(0, k - 1)], b = cells[Math.min(cells.length - 1, k + 1)];
    const din = k ? dirOf(a, c) : dirOf(c, b), dout = k < cells.length - 1 ? dirOf(c, b) : din;
    return din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout];
  });
}
const HEAVY = { "─": "━", "│": "┃", "┐": "┓", "┘": "┛", "┌": "┏", "└": "┗" };

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // nodes: x, y, w, h, title, sub, colour
  const N = {
    host: [1, 9, 18, 5, "laptop", "stub resolver", "3"],
    res: [30, 9, 22, 5, "resolver", "recursive, cache", "9"],
    root: [74, 1, 24, 5, "root server", "zone .", "7"],
    tld: [74, 9, 24, 5, "TLD server", "zone .org", "7"],
    auth: [74, 17, 24, 5, "authoritative", "ns1.example.org", "5"],
  };
  const R = {
    host: cellsOf([[19, 11], [29, 11]]),
    root: cellsOf([[52, 11], [63, 11], [63, 3], [73, 3]]),
    tld: cellsOf([[52, 11], [73, 11]]),
    auth: cellsOf([[52, 11], [63, 11], [63, 19], [73, 19]]),
  };
  const RC = {}; for (const k in R) RC[k] = routeChars(R[k]);
  // route, reverse?, tag, colour, cache entry added on arrival
  const Q1 = [
    ["host", false, "A? www.example.org", "3", null],
    ["root", false, "A? www.example.org", "3", null],
    ["root", true, "ask .org servers", "5", [".org", "NS", 172800]],
    ["tld", false, "A? www.example.org", "3", null],
    ["tld", true, "ask ns1.example.org", "5", ["example.org", "NS", 86400]],
    ["auth", false, "A? www.example.org", "3", null],
    ["auth", true, "A 203.0.113.42", "4", ["www.example.org", "A", 300]],
    ["host", true, "A 203.0.113.42", "4", null],
  ];
  const Q2 = [["host", false, "A? www.example.org", "3", null], ["host", true, "A 203.0.113.42", "4", null]];
  const S1 = 1.25, S2 = 1.0;
  const T1 = Q1.length * S1, GAP = 2.2, T2 = Q2.length * S2;
  const LOOP = T1 + GAP + T2 + 3.2;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const inQ2 = lt >= T1 + GAP;
    const steps = inQ2 ? Q2 : Q1, S = inQ2 ? S2 : S1;
    const qt = inQ2 ? lt - T1 - GAP : lt;
    const finished = qt >= steps.length * S;
    const cur = Math.min(steps.length - 1, Math.floor(qt / S));
    const p = finished ? 1 : clamp((qt - cur * S) / (S * 0.75));
    const between = !inQ2 && lt >= T1;
    // static routes
    for (const k in R) R[k].forEach(([x, y], i) => {
      const prev = g.get(x, y);
      const ch = prev === "─" && RC[k][i] === "│" ? "┼" : RC[k][i];
      g.set(x, y, prev === "─" && (ch === "┘" || ch === "┐") ? "┤" : ch, "b");
    });
    g.set(63, 11, "┼", "b");
    // active hop
    const busy = new Set();
    if (!finished && !between) {
      const [rk, rev, tag, co] = steps[cur];
      const cells = rev ? R[rk].slice().reverse() : R[rk];
      const chars = RC[rk];
      const n = Math.round(p * (cells.length - 1));
      for (let i = 0; i <= n; i++) {
        const idx = rev ? cells.length - 1 - i : i;
        const [x, y] = cells[i];
        g.set(x, y, HEAVY[chars[idx]] || chars[idx], co);
      }
      const [hx, hy] = cells[n];
      g.set(hx, hy, "●", "8");
      const L = tag.length;
      if (hx >= 52) g.text(clamp(hx - (L >> 1), 53, 73 - L), hy === 11 ? 10 : hy - 1, tag, co);
      else g.text(clamp(hx - (L >> 1), 1, cols - L), 7, tag, co);
      busy.add(rk === "host" ? "host" : rk).add("res");
    }
    // cache contents at this time
    const cache = [];
    if (!inQ2) {
      Q1.forEach((s, i) => { if (s[4] && (i < cur || (i === cur && p >= 1) || between)) cache.push([s[4], i * S1 + S1 * 0.75]); });
    } else Q1.forEach((s, i) => { if (s[4]) cache.push([s[4], i * S1 + S1 * 0.75]); });
    // nodes
    for (const k in N) {
      const [x, y, w, h, title, sub, co] = N[k];
      const on = busy.has(k);
      g.box(x, y, w, h, on ? "heavy" : "round", on ? co : "b");
      g.text(x + 2, y + 1, title, on ? "8" : "0");
      g.text(x + 2, y + 2, sub, "1");
    }
    // resolver status line
    let rs = "idle", rc = "1";
    if (!inQ2 && !between && cur >= 1 && !finished) { rs = "miss, recursing"; rc = "5"; }
    if (inQ2 && !finished) { rs = cur === 1 || p > 0.6 ? "cache hit ✓" : "checking cache"; rc = "4"; }
    if (!inQ2 && cur === 0 && !between) { rs = "checking cache"; rc = "a"; }
    g.text(32, 12, rs, rc);
    // host line
    const answered = between || (!inQ2 && cur === 7 && p >= 1) || (inQ2 && finished) || (inQ2 && qt < 0.01);
    g.text(3, 12, answered ? "203.0.113.42" : "resolving..", answered ? "4" : "a");
    // cache table
    g.box(30, 17, 33, 9, "round", "b");
    g.text(32, 17, " resolver cache ", "0");
    g.text(32, 18, "name", "1"); g.text(48, 18, "type", "1"); g.text(53, 18, "ttl", "1");
    cache.forEach(([[name, type, ttl], at], i) => {
      const left = Math.max(0, Math.floor(ttl - (lt - at)));
      const fresh = lt - at < 0.8;
      g.text(32, 19 + i, name, fresh ? "8" : "0");
      g.text(48, 19 + i, type, type === "A" ? "4" : "7");
      g.text(51, 19 + i, String(left) + "s", "1");
      if (fresh) g.text(59, 19 + i, "new", "a");
      else if (inQ2 && type === "A" && cur >= 0 && !finished) g.text(59, 19 + i, "hit", "4");
    });
    if (!cache.length) g.text(32, 20, "empty", "b");
    // dig style panel on the laptop side
    g.box(1, 17, 27, 9, "round", "b");
    g.text(3, 17, " $ dig www.example.org ", "0");
    const q1ms = 84, q2ms = 2;
    if (between || (inQ2 && qt < 0.01) || (inQ2 && finished) || (!inQ2 && cur === 7 && p >= 1)) {
      const ms = inQ2 && finished ? q2ms : q1ms;
      g.text(3, 19, "status: NOERROR", "4");
      g.text(3, 20, "www  300  A", "0");
      g.text(3, 21, "203.0.113.42", "4");
      g.text(3, 23, "query time: " + ms + " msec", ms < 10 ? "4" : "a");
    } else {
      g.text(3, 19, "waiting for answer", "1");
      if (Math.floor(t * 3) % 2) g.text(22, 19, "█", "1");
    }
    // header
    g.text(1, 0, inQ2 ? "query 2  same name, cached" : "query 1  cold cache", "0");
    g.text(1, rows - 1, "hops", "1");
    const hops = inQ2 ? "laptop → resolver → laptop" : "laptop → resolver → root → TLD → authoritative → resolver → laptop";
    g.text(6, rows - 1, hops, "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"er-diagram":()=>{
/* er-diagram: database tables with fields and relationship lines lighting up one join at a time. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "er-diagram",
  name: "ER Diagram",
  category: "explainers",
  note: "An entity relationship diagram of a shop database where each foreign key link lights up in turn with its join written below.",
  tags: ["database", "schema", "erd", "sql", "diagram", "docs"],
  cols: 90, rows: 23, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#f2cc60", "#ffffff", "#6e7681", "#56d4dd"]),
};

const CORNER = { RD: "╮", RU: "╯", LD: "╭", LU: "╰", DR: "╰", DL: "╯", UR: "╭", UL: "╮" };
const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

// name, x, y, fields [name, type, key]
const TABLES = {
  users: [3, 0, [["id", "bigint", "PK"], ["email", "text", ""], ["name", "text", ""], ["created_at", "datetime", ""]]],
  orders: [33, 0, [["id", "bigint", "PK"], ["user_id", "bigint", "FK"], ["total", "numeric", ""], ["status", "text", ""], ["placed_at", "datetime", ""]]],
  addresses: [3, 12, [["id", "bigint", "PK"], ["user_id", "bigint", "FK"], ["city", "text", ""], ["country", "char(2)", ""]]],
  order_items: [33, 12, [["id", "bigint", "PK"], ["order_id", "bigint", "FK"], ["product_id", "bigint", "FK"], ["qty", "int", ""], ["price", "numeric", ""]]],
  products: [64, 12, [["id", "bigint", "PK"], ["sku", "text", ""], ["name", "text", ""], ["price", "numeric", ""]]],
};
const W = 26;
const fy = (tb, i) => TABLES[tb][1] + 3 + i;

const RELS = [
  ["users", 0, "orders", 1, [[29, fy("users", 0)], [31, fy("users", 0)], [31, fy("orders", 1)], [32, fy("orders", 1)]], "5"],
  ["users", 0, "addresses", 1, [[2, fy("users", 0)], [1, fy("users", 0)], [1, fy("addresses", 1)], [2, fy("addresses", 1)]], "4"],
  ["orders", 0, "order_items", 1, [[59, fy("orders", 0)], [61, fy("orders", 0)], [61, fy("order_items", 1)], [59, fy("order_items", 1)]], "6"],
  ["products", 0, "order_items", 2, [[63, fy("products", 0)], [62, fy("products", 0)], [62, fy("order_items", 2)], [59, fy("order_items", 2)]], "a"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const paths = RELS.map((r) => cellsOf(r[4]));
  return (t) => {
    g.clear();
    const STEP = 2.2;
    const k = Math.floor(t / STEP) % RELS.length;
    const p = Math.min(1, (t % STEP) / 0.7);
    const [ta, fa, tb, fb, , rco] = RELS[k];
    // relationship lines
    paths.forEach((cells, i) => {
      const on = i === k;
      const n = on ? Math.max(1, Math.floor(p * cells.length)) : cells.length;
      for (let j = 0; j < cells.length; j++) {
        const [x, y] = cells[j];
        const din = j ? dirOf(cells[j - 1], cells[j]) : dirOf(cells[j], cells[j + 1]);
        const dout = j < cells.length - 1 ? dirOf(cells[j], cells[j + 1]) : din;
        let ch = din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout];
        if (j === 0) ch = "┼";
        if (j === cells.length - 1) ch = din === "R" ? "<" : ">";
        g.set(x, y, ch, on && j < n ? RELS[i][5] : "9");
      }
    });
    // tables
    for (const [name, [x, y, fields]] of Object.entries(TABLES)) {
      const on = name === ta || name === tb;
      const h = fields.length + 4;
      const co = on ? rco : "1";
      g.box(x, y, W, h, "round", co);
      g.hline(x + 1, x + W - 2, y + 2, "─", co);
      g.set(x, y + 2, "├", co); g.set(x + W - 1, y + 2, "┤", co);
      g.text(x + 2, y + 1, name, on ? "8" : "0");
      g.text(x + W - 2 - String(fields.length).length - 5, y + 1, fields.length + " cols", "9");
      fields.forEach(([f, type, key], i) => {
        const hot = (name === ta && i === fa) || (name === tb && i === fb);
        g.text(x + 2, y + 3 + i, key ? key : "  ", key === "PK" ? "7" : "3");
        g.text(x + 5, y + 3 + i, f, hot ? "8" : key ? "0" : "1");
        g.text(x + W - 2 - type.length, y + 3 + i, type, hot ? rco : "9");
        if (hot && p >= 1) g.set(x + 1, y + 3 + i, "►", rco);
      });
    }
    // the join, typed out
    const join = `JOIN ${tb} ON ${tb}.${TABLES[tb][2][fb][0]} = ${ta}.${TABLES[ta][2][fa][0]}`;
    const n = Math.floor(Math.min(1, (t % STEP) / 1.2) * join.length);
    g.hline(0, cols - 1, rows - 2, "─", "2");
    g.text(1, rows - 1, "sql>", "9");
    g.text(6, rows - 1, join.slice(0, n), "0");
    if (n < join.length || Math.floor(t * 3) % 2) g.set(6 + n, rows - 1, "█", "1");
    g.text(cols - 22, rows - 1, "1 ─< many", "1");
    g.text(cols - 11, rows - 1, "5 tables", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"flowchart":()=>{
/* flowchart: boxes and a decision diamond, with a token travelling the arrows and a run log. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "flowchart",
  name: "Flowchart",
  category: "explainers",
  note: "An order flowchart of boxes and a decision diamond, with a token travelling the arrows, looping back on an error and logging each step.",
  tags: ["flowchart", "diagram", "process", "docs", "readme"],
  cols: 88, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ff7b72", "#ffa657", "#ffffff", "#d2a8ff", "#6e7681"]),
};

const CORNER = { "RD": "╮", "RU": "╯", "LD": "╭", "LU": "╰", "DR": "╰", "DL": "╯", "UR": "╭", "UL": "╮" };
const HEAD = { R: "▶", L: "◀", D: "▼", U: "▲" };
const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");

function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}
function drawPath(g, cells, co) {
  for (let k = 0; k < cells.length; k++) {
    const [x, y] = cells[k];
    if (k === cells.length - 1) { g.set(x, y, HEAD[dirOf(cells[k - 1], cells[k])], co); continue; }
    const din = k ? dirOf(cells[k - 1], cells[k]) : dirOf(cells[k], cells[k + 1]);
    const dout = dirOf(cells[k], cells[k + 1]);
    g.set(x, y, din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout], co);
  }
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X = 18;
  const BOX = {
    start: [X - 7, 0, 15, 3, "Start", "round"],
    read: [X - 9, 5, 19, 3, "Read order", "light"],
    charge: [X - 9, 18, 19, 3, "Charge card", "light"],
    done: [X - 7, 23, 15, 3, "Done", "round"],
    error: [37, 11, 18, 3, "Show error", "light"],
  };
  const DY = 10;   // diamond top row
  const E = {
    a: cellsOf([[X, 3], [X, 4]]),
    b: cellsOf([[X, 8], [X, 9]]),
    no: cellsOf([[X + 5, DY + 2], [36, DY + 2]]),
    back: cellsOf([[46, 10], [46, 6], [28, 6]]),
    yes: cellsOf([[X, DY + 6], [X, 17]]),
    c: cellsOf([[X, 21], [X, 22]]),
  };
  // a run: invalid order first, loops back, then passes
  const STEPS = [
    ["a", "read", "read order #4821"], ["b", "dia", "validate fields"], ["no", "error", "missing postcode"],
    ["back", "read", "retry order #4821"], ["b", "dia", "validate fields"], ["yes", "charge", "charge $42.50"],
    ["c", "done", "order complete"],
  ];
  const TRAVEL = 0.9, DWELL = 0.8, SLOT = TRAVEL + DWELL;
  const LOOP = STEPS.length * SLOT + 2.2;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const si = Math.min(STEPS.length - 1, Math.floor(lt / SLOT));
    const st = Math.max(0, lt - si * SLOT);
    const finished = lt > STEPS.length * SLOT;
    const moving = !finished && st < TRAVEL;
    const activeNode = finished ? "done" : moving ? (si ? STEPS[si - 1][1] : "start") : STEPS[si][1];
    const activeEdge = moving ? STEPS[si][0] : null;
    // edges
    for (const [k, cells] of Object.entries(E)) drawPath(g, cells, k === activeEdge ? "6" : k === "no" || k === "back" ? "9" : "1");
    g.text(X + 8, DY + 1, "no", "5");
    g.text(X + 2, DY + 6, "yes", "4");
    // boxes
    for (const [k, [x, y, w, h, label, style]] of Object.entries(BOX)) {
      const on = k === activeNode;
      const co = on ? (k === "error" ? "5" : k === "done" ? "4" : "3") : "1";
      g.box(x, y, w, h, on ? (style === "round" ? "round" : "heavy") : style, co);
      g.text(x + Math.floor((w - label.length) / 2), y + 1, label, on ? "7" : "0");
    }
    // diamond
    const on = activeNode === "dia";
    const dc = on ? "8" : "1";
    const D = [[X - 1, "╱╲"], [X - 3, "╱    ╲"], [X - 5, "╱        ╲"], [X - 5, "╲        ╱"], [X - 3, "╲    ╱"], [X - 1, "╲╱"]];
    D.forEach(([x, s], r) => { for (let i = 0; i < s.length; i++) if (s[i] !== " ") g.set(x + i, DY + r, s[i], dc); });
    g.text(X - 3, DY + 2, "valid?", on ? "7" : "0");
    // token
    if (moving) {
      const cells = E[activeEdge];
      const p = st / TRAVEL;
      const k = Math.min(cells.length - 1, Math.floor(p * cells.length));
      if (k > 0) g.set(cells[k - 1][0], cells[k - 1][1], "•", "6");
      g.set(cells[k][0], cells[k][1], "●", "7");
    }
    // run log
    const LX = 58;
    g.box(LX, 0, cols - LX, rows, "round", "2");
    g.text(LX + 2, 0, " run log ", "0");
    g.text(LX + 2, 2, "job", "1"); g.text(LX + 6, 2, "checkout-flow", "3");
    g.hline(LX + 1, cols - 2, 3, "─", "2");
    const shown = finished ? STEPS.length : si + (moving ? 0 : 1);
    for (let i = 0; i < shown; i++) {
      const y = 5 + i * 2;
      const secs = 12 + Math.round(i * SLOT * 10) / 10;
      g.text(LX + 2, y, "0:" + secs.toFixed(1).padStart(4, "0"), "1");
      const bad = STEPS[i][1] === "error";
      g.text(LX + 9, y, bad ? "✗" : "✓", bad ? "5" : "4");
      g.text(LX + 11, y, STEPS[i][2].slice(0, cols - LX - 13), i === shown - 1 ? "0" : "1");
    }
    if (finished) g.text(LX + 2, rows - 2, "passed in " + (STEPS.length * SLOT).toFixed(1) + "s", "4");
    else g.text(LX + 2, rows - 2, "running" + ".".repeat(1 + Math.floor(t * 3) % 3), "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"gantt-chart":()=>{
/* gantt-chart: task bars on a timeline with a moving today marker and progress filling in. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "gantt-chart",
  name: "Gantt Chart",
  category: "explainers",
  note: "A project Gantt chart where the today marker sweeps across the weeks, task bars fill with progress and milestones light up.",
  tags: ["gantt", "project", "timeline", "planning", "diagram"],
  cols: 94, rows: 24, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#1d3a5c", "#d2a8ff", "#3c2a5c", "#7ee787", "#1d4a2b", "#ffa657", "#5c3a1d", "#ff7b72", "#f2cc60", "#ffffff", "#21262d"]),
};

// name, start day, duration (0 = milestone), colour pair
const TASKS = [
  ["Research", 0, 9, "34"], ["Wireframes", 5, 10, "56"], ["Visual design", 12, 15, "56"], ["API design", 8, 12, "34"],
  ["Backend build", 18, 25, "78"], ["Frontend build", 24, 24, "78"], ["Beta release", 49, 0, "c"], ["QA testing", 40, 17, "9a"],
  ["Docs", 44, 14, "9a"], ["Launch", 63, 0, "c"],
];
const MONTHS = [["Mar", 0], ["Apr", 29], ["May", 59]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 22, DAYS = 70;
  return (t) => {
    g.clear();
    const LOOP = 14, lt = t % LOOP;
    const today = clamp(lt / 12) * (DAYS - 1);
    const td = Math.floor(today);
    g.text(1, 0, "Q2 launch plan", "0");
    // month and week headers
    for (const [m, d] of MONTHS) g.text(X0 + d, 1, m, "1");
    for (let d = 0; d < DAYS; d += 7) {
      g.text(X0 + d, 2, "W" + (d / 7 + 9), "2");
      for (let y = 3; y < rows - 1; y++) g.set(X0 + d, y, "┊", "e");
    }
    g.hline(0, cols - 1, 3, "─", "2");
    TASKS.forEach(([name, s, dur, co], i) => {
      const y = 4 + i * 2;
      const p = dur ? clamp((today - s) / dur) : today >= s ? 1 : 0;
      const pct = Math.round(p * 100);
      g.text(1, y, name, p >= 1 ? "1" : today >= s ? "0" : "1");
      if (dur) {
        g.text(16, y, (pct + "%").padStart(4), p >= 1 ? "7" : p > 0 ? "0" : "2");
        for (let d = 0; d < dur; d++) {
          const done = d < p * dur;
          g.set(X0 + s + d, y, done ? "█" : "▒", done ? co[0] : co[1]);
        }
        if (p >= 1) g.set(X0 + s + dur + 1, y, "✓", "7");
      } else {
        const on = today >= s;
        g.set(X0 + s, y, "◆", on ? "c" : "2");
        g.text(16, y, on ? "done" : "", "7");
        g.text(X0 + s + 2, y, on ? "reached" : "", "c");
      }
    });
    // today marker
    const tx = X0 + td;
    for (let y = 3; y < rows - 1; y++) if (g.get(tx, y) === " " || g.get(tx, y) === "┊" || g.get(tx, y) === "─") g.set(tx, y, "│", "b");
    g.set(tx, 3, "▼", "b");
    const date = new Date(Date.UTC(2026, 2, 2 + td));
    const label = "today " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][date.getUTCMonth()] + " " + date.getUTCDate();
    const lx = Math.min(cols - label.length - 1, tx + 2);
    g.text(lx, 0, label, "b");
    const overall = TASKS.reduce((a, [, s, d]) => a + (d ? clamp((today - s) / d) * d : 0), 0) / TASKS.reduce((a, [, , d]) => a + d, 0);
    g.text(1, rows - 1, "overall", "1");
    const bw = 12, n = Math.round(overall * bw);
    for (let k = 0; k < bw; k++) g.set(9 + k, rows - 1, k < n ? "█" : "░", k < n ? "7" : "2");
    g.text(22, rows - 1, Math.round(overall * 100) + "%", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"git-branching":()=>{
/* git-branching: main and feature branches diverging, gaining commits and merging back over time. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "git-branching",
  name: "Git Branch Graph",
  category: "explainers",
  note: "A commit graph drawing itself over time as feature branches split from main, gain commits and merge back, with the latest commit message below.",
  tags: ["git", "branches", "version-control", "diagram", "readme", "terminal"],
  cols: 96, rows: 17, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#d2a8ff", "#ffa657", "#ffffff", "#6e7681", "#f2cc60"]),
};

const LANES = [["main", 3, "3"], ["feature/login", 7, "4"], ["feature/search", 11, "5"]];
// slot, lane, kind (c commit, b branch from main, m merge into main), message, hash
const EVENTS = [
  [0, 0, "c", "initial commit", "1a2b3c4"],
  [1, 0, "c", "add readme", "5d6e7f8"],
  [2, 1, "b", "start login form", "9a0b1c2"],
  [3, 1, "c", "validate email field", "3d4e5f6"],
  [3, 0, "c", "bump dependencies", "7a8b9c0"],
  [4, 2, "b", "search index scaffold", "1d2e3f4"],
  [5, 1, "c", "remember me checkbox", "5a6b7c8"],
  [6, 1, "m", "merge feature/login", "9d0e1f2"],
  [7, 2, "c", "fuzzy matching", "3a4b5c6"],
  [8, 0, "c", "fix: header overflow", "7d8e9f0"],
  [9, 2, "c", "highlight results", "1b2c3d4"],
  [10, 2, "m", "merge feature/search", "5e6f7a8"],
  [11, 0, "c", "release v1.2.0", "9b0c1d2"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const X0 = 18, SP = 6;
  const sx = (s) => X0 + s * SP;
  // lane spans: [lane, from x, to x]
  const SPANS = [[0, sx(0), sx(11)], [1, sx(2) - 2, sx(6) - 4], [2, sx(4) - 2, sx(10) - 4]];
  const diag = (x0, y0, x1, y1, head, co) => {
    const n = Math.abs(y1 - y0);
    for (let i = 1; i < n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), y = y0 + Math.sign(y1 - y0) * i;
      if (x <= head) g.set(x, y, (x1 - x0) * (y1 - y0) > 0 ? "╲" : "╱", co);
    }
  };
  return (t) => {
    g.clear();
    const LOOP = 14, lt = t % LOOP;
    const p = clamp(lt / 11);
    const head = X0 - 2 + p * (sx(11) - X0 + 3);
    // lane labels
    LANES.forEach(([name, y, co], i) => {
      const started = head >= SPANS[i][1] - 4;
      g.text(0, y, name.padStart(15), started ? co : "2");
    });
    // lane lines
    SPANS.forEach(([lane, a, b]) => {
      const y = LANES[lane][1], co = LANES[lane][2];
      for (let x = a; x <= Math.min(b, head); x++) g.set(x, y, "─", co);
    });
    // branch and merge diagonals
    for (const [s, lane, kind] of EVENTS) {
      const y = LANES[lane][1], co = LANES[lane][2];
      if (kind === "b") {
        diag(sx(s) - 6, LANES[0][1], sx(s) - 2, y, head, co);
      }
      if (kind === "m") {
        diag(sx(s) - 4, y, sx(s), LANES[0][1], head, co);
      }
    }
    // commits
    let last = null;
    for (const ev of EVENTS) {
      const [s, lane, kind, , hash] = ev;
      const x = sx(s), y = kind === "m" ? LANES[0][1] : LANES[lane][1];
      if (head < x) continue;
      last = ev;
      const co = kind === "m" ? "7" : LANES[lane][2];
      g.set(x, y, kind === "m" ? "◆" : "●", co);
      g.text(x - 2, y + (lane === 0 || kind === "m" ? -1 : 1), hash.slice(0, 5), "8");
    }
    // tag and HEAD
    if (head >= sx(11)) {
      g.text(sx(11) - 4, 0, "v1.2.0", "9");
    }
    if (last) {
      const [s, lane, kind] = last;
      const x = sx(s), y = kind === "m" ? LANES[0][1] : LANES[lane][1];
      g.set(x + 2, y, "◀", "6");
      g.text(x + 3, y, "HEAD", "6");
    }
    // commit message line
    g.hline(0, cols - 1, rows - 3, "─", "2");
    if (last) {
      const [, lane, kind, msg, hash] = last;
      g.text(1, rows - 2, hash, "6");
      g.text(9, rows - 2, msg, "0");
      g.text(9 + msg.length + 2, rows - 2, "(" + (kind === "m" ? "main" : LANES[lane][0]) + ")", kind === "m" ? "3" : LANES[lane][2]);
    }
    const count = EVENTS.filter((e) => head >= sx(e[0])).length;
    g.text(cols - 12, rows - 2, count + " commits", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"gradient-descent":()=>{
/* gradient-descent: plain and momentum optimisers stepping down a contour map of a stretched bowl, with their loss curves. */
const { Grid, palette, gradient, clamp }=lib_kit;

const meta = {
  slug: "gradient-descent",
  name: "Gradient Descent Contours",
  category: "explainers",
  note: "Two optimisers walk down a contour map of a stretched loss bowl, plain gradient descent zigzagging across the valley while momentum curves smoothly to the minimum, with their loss curves drawn alongside.",
  tags: ["machine-learning", "optimization", "math", "diagram", "education", "chart"],
  cols: 104, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681", ...gradient(["#3d3470", "#6a58c4", "#8f7ff0", "#5fc4d0", "#a8f0b4"], 10)]),
};
const LV = "cdefghijkl";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const PW = 64, PH = 29;
  const ang = 0, ca = Math.cos(ang), sa = Math.sin(ang);
  const f = (x, y) => { const u = x * ca + y * sa, v = -x * sa + y * ca; return 0.25 * u * u + 1.5 * v * v; };
  const grad = (x, y) => {
    const u = x * ca + y * sa, v = -x * sa + y * ca;
    const du = 0.5 * u, dv = 3 * v;
    return [du * ca - dv * sa, du * sa + dv * ca];
  };
  // domain
  const X0 = -6, X1 = 6, Y0 = -2.9, Y1 = 2.9;
  const toCell = (x, y) => [Math.round(((x - X0) / (X1 - X0)) * (PW - 1)), Math.round(((Y1 - y) / (Y1 - Y0)) * (PH - 1)) + 1];
  // static contour rings, drawn parametrically as ellipses
  const contour = new Array(PW * PH).fill(null);
  const RINGS = 6;
  for (let k = 1; k <= RINGS; k++) {
    const lv = 8 * (k / RINGS) ** 2;
    const au = Math.sqrt(lv / 0.25), bv = Math.sqrt(lv / 1.5);
    for (let s = 0; s < 720; s++) {
      const th = (s / 720) * Math.PI * 2;
      const u = au * Math.cos(th), v = bv * Math.sin(th);
      const x = u * ca - v * sa, y = u * sa + v * ca;
      const i = Math.round(((x - X0) / (X1 - X0)) * (PW - 1)), j = Math.round(((Y1 - y) / (Y1 - Y0)) * (PH - 1));
      if (i < 0 || j < 0 || i >= PW || j >= PH) continue;
      contour[i + j * PW] = ["·", LV[9 - Math.min(9, Math.round((k - 1) * 9 / (RINGS - 1)))]];
    }
  }
  // paths from three starting points
  const STARTS = [[-5.2, 1.0], [5.0, -1.3], [-4.6, -1.7]];
  const N = 36;
  const runs = STARTS.map(([sx, sy]) => {
    const gd = [[sx, sy]], mo = [[sx, sy]];
    let x = sx, y = sy;
    for (let k = 0; k < N; k++) { const [gx, gy] = grad(x, y); x -= 0.6 * gx; y -= 0.6 * gy; gd.push([x, y]); }
    x = sx; y = sy; let vx = 0, vy = 0;
    for (let k = 0; k < N; k++) { const [gx, gy] = grad(x, y); vx = 0.7 * vx - 0.1 * gx; vy = 0.7 * vy - 0.1 * gy; x += vx; y += vy; mo.push([x, y]); }
    return { gd, mo, lg: gd.map(([a, b]) => f(a, b)), lm: mo.map(([a, b]) => f(a, b)) };
  });
  const STEP = 0.3, RUN = N * STEP + 2.5;
  return (t) => {
    g.clear();
    const ri = Math.floor(t / RUN) % runs.length, rt = t % RUN;
    const R = runs[ri];
    const k = Math.min(N, Math.floor(rt / STEP));
    // contours
    for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
      const c = contour[i + j * PW];
      if (c) g.set(i, j + 1, c[0], c[1]);
    }
    const [mx, my] = toCell(0, 0);
    g.set(mx, my, "×", "8");
    // trails
    const trail = (P, co, head) => {
      for (let s = 1; s <= k; s++) {
        const [ax, ay] = toCell(...P[s - 1]), [bx, by] = toCell(...P[s]);
        g.line(ax, ay, bx, by, "·", co);
      }
      for (let s = 0; s <= k; s++) { const [cx, cy] = toCell(...P[s]); g.set(cx, cy, "•", co); }
      const [hx, hy] = toCell(...P[k]);
      g.set(hx, hy, head, "8");
    };
    trail(R.gd, "5", "●");
    trail(R.mo, "9", "◆");
    const [sx, sy] = toCell(...R.gd[0]);
    g.text(Math.max(0, Math.min(PW - 6, sx - 2)), sy - 1 < 1 ? sy + 1 : sy - 1, "start", "0");
    g.text(1, 0, "loss surface  f(w1, w2)", "0");
    // right panel: loss chart
    const CX = 68, CW = 34, CY = 3, CH = 14;
    g.box(CX - 1, CY - 2, CW + 2, CH + 5, "round", "b");
    g.text(CX + 1, CY - 2, " loss per step (log) ", "0");
    const lmaxL = Math.log(Math.max(R.lg[0], R.lm[0]) + 1e-3), lminL = Math.log(1e-3);
    const ly = (v) => CY + Math.round((1 - (Math.log(v + 1e-3) - lminL) / (lmaxL - lminL)) * (CH - 1));
    for (let s = 0; s <= k; s++) {
      const x = CX + Math.round((s / N) * (CW - 1));
      g.set(x, ly(R.lg[s]), "•", "5");
      g.set(x, ly(R.lm[s]), "•", "9");
    }
    g.hline(CX, CX + CW - 1, CY + CH, "─", "2");
    g.text(CX, CY + CH + 1, "0", "1"); g.text(CX + CW - 3, CY + CH + 1, String(N), "1");
    // legend and stats
    g.text(CX, 21, "●", "5"); g.text(CX + 2, 21, "gradient descent", "0"); g.text(CX + 20, 21, "lr 0.6", "1");
    g.text(CX, 22, "◆", "9"); g.text(CX + 2, 22, "momentum", "0"); g.text(CX + 20, 22, "beta 0.7", "1");
    g.text(CX, 24, "step", "1"); g.text(CX + 6, 24, String(k).padStart(2) + " / " + N, "0");
    g.text(CX, 25, "loss", "1");
    g.text(CX + 6, 25, R.lg[k].toFixed(3), "5"); g.text(CX + 16, 25, R.lm[k].toFixed(3), "9");
    const [gx, gy] = grad(...R.gd[k]);
    g.text(CX, 26, "|grad|", "1"); g.text(CX + 7, 26, Math.hypot(gx, gy).toFixed(2), "0");
    if (k >= N) g.text(CX, 28, "✓ both reached the minimum ×", "4");
    else g.text(CX, 28, "narrow valley: plain steps zigzag", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"load-balancer":()=>{
/* load-balancer: requests arriving and being spread across four servers, with live counters. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "load-balancer",
  name: "Load Balancer",
  category: "explainers",
  note: "Requests streaming into a load balancer and fanning out across four servers, each with its own request counter and connection bar.",
  tags: ["load-balancer", "servers", "devops", "diagram", "infrastructure"],
  cols: 90, rows: 25, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#ffffff", "#6e7681", "#f2cc60", "#ff7b72"]),
};

const CORNER = { RD: "╮", RU: "╯", LD: "╭", LU: "╰", DR: "╰", DL: "╯", UR: "╭", UL: "╮" };
const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

const SERVERS = [["web-1", 1], ["web-2", 7], ["web-3", 13], ["web-4", 19]];
const TYPES = [["GET", "4"], ["GET", "4"], ["POST", "3"], ["GET", "4"], ["PUT", "6"], ["GET", "4"], ["DEL", "a"]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LBY = 12, SX = 64;
  const inbound = cellsOf([[0, LBY], [21, LBY]]);
  const outs = SERVERS.map(([, y]) => cellsOf([[36, LBY], [46, LBY], [46, y + 2], [SX - 1, y + 2]]));
  const r = rng(12);
  const N = 120, GAP = 0.18, LOOP = N * GAP;
  const REQ = [];
  const busy = [0, 0, 0, 0];
  for (let k = 0; k < N; k++) {
    const t0 = k * GAP + (r() - 0.5) * 0.08;
    const ty = TYPES[Math.floor(r() * TYPES.length)];
    // least connections, ties round robin
    let best = k % 4;
    for (let s = 0; s < 4; s++) if (busy[s] < busy[best]) best = s;
    busy[best] += 1 + r() * 0.8;
    for (let s = 0; s < 4; s++) busy[s] = Math.max(0, busy[s] - 0.25);
    REQ.push([t0, best, ty]);
  }
  const IN = 0.7, OUT = 0.8, WORK = 0.9;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    // wires
    for (let x = 0; x <= 21; x++) g.set(x, LBY, "─", "8");
    outs.forEach((cells) => {
      for (let n = 0; n < cells.length; n++) {
        const [x, y] = cells[n];
        const din = n ? dirOf(cells[n - 1], cells[n]) : "R";
        const dout = n < cells.length - 1 ? dirOf(cells[n], cells[n + 1]) : "R";
        g.set(x, y, din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout], "8");
      }
    });
    g.set(46, LBY, "┼", "8");
    g.set(46, 9, "├", "8"); g.set(46, 15, "├", "8");
    const served = [0, 0, 0, 0], active = [0, 0, 0, 0];
    for (const [t0, s, [ty, co]] of REQ) {
      for (const off of [0, -LOOP]) {
        const age = lt - t0 - off;
        if (age < 0) continue;
        if (age < IN) {
          const c = inbound[Math.max(0, Math.min(inbound.length - 1, Math.floor((age / IN) * inbound.length)))];
          g.set(c[0], c[1], "●", co);
        } else if (age < IN + OUT) {
          const cells = outs[s];
          const c = cells[Math.max(0, Math.min(cells.length - 1, Math.floor(((age - IN) / OUT) * cells.length)))];
          g.set(c[0], c[1], "●", co);
        } else if (age < IN + OUT + WORK) active[s]++;
        if (off === 0 && age >= IN + OUT) served[s]++;
      }
    }
    // load balancer box
    g.box(22, LBY - 3, 14, 7, "double", "9");
    g.text(25, LBY - 2, "balancer", "0");
    g.text(24, LBY, "least conn", "1");
    const rps = Math.round(100 / GAP);
    g.text(25, LBY + 2, rps + " req/s", "9");
    g.text(1, LBY - 2, "incoming", "1");
    g.text(1, LBY - 1, "requests", "1");
    // servers
    SERVERS.forEach(([name, y], s) => {
      const hot = active[s] >= 3;
      g.box(SX, y, cols - SX - 1, 5, "round", hot ? "5" : "4");
      g.text(SX + 2, y + 1, name, "0");
      g.set(SX + 9, y + 1, "●", hot ? "5" : "4");
      g.text(SX + 2, y + 2, "served", "1");
      g.text(SX + 9, y + 2, String(1000 * (s + 2) + served[s]).padStart(6), "7");
      g.text(SX + 2, y + 3, "conns", "1");
      const bw = 8;
      for (let k = 0; k < bw; k++) g.set(SX + 9 + k, y + 3, k < active[s] * 2 ? "■" : "□", k < active[s] * 2 ? (hot ? "5" : "4") : "2");
    });
    // legend
    g.text(1, rows - 1, "●", "4"); g.text(3, rows - 1, "GET", "1");
    g.text(8, rows - 1, "●", "3"); g.text(10, rows - 1, "POST", "1");
    g.text(16, rows - 1, "●", "6"); g.text(18, rows - 1, "PUT", "1");
    g.text(23, rows - 1, "●", "a"); g.text(25, rows - 1, "DELETE", "1");
    const tot = served.reduce((a, b) => a + b, 0);
    g.text(cols - 22, rows - 1, "total " + String(14000 + tot).padStart(6), "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"lru-cache":()=>{
/* lru-cache: a five-slot least recently used cache, hits jump to the front, new keys push in and the tail is evicted. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "lru-cache",
  name: "LRU Cache Eviction",
  category: "explainers",
  note: "A least recently used cache of five entries drawn as a linked list, where every hit lifts its node to the front, every new key slides in at the head and the oldest entry falls off the tail when the cache is full.",
  tags: ["cache", "lru", "data-structure", "algorithm", "diagram", "computer-science"],
  cols: 100, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const CAP = 5;
const OPS = [
  ["put", "A", 17], ["put", "B", 42], ["put", "C", 8], ["get", "A"], ["put", "D", 23], ["put", "E", 91], ["get", "B"],
  ["put", "F", 5], ["get", "C"], ["get", "A"], ["put", "G", 64], ["get", "E"], ["put", "H", 30], ["get", "F"], ["get", "D"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  // simulate
  const states = [{ order: [], vals: {}, hits: 0, miss: 0 }];
  const info = [];
  for (const [op, k, v] of OPS) {
    const s = states[states.length - 1];
    const order = s.order.slice(), vals = { ...s.vals };
    let hits = s.hits, miss = s.miss, kind, evicted = null;
    if (op === "get") {
      const i = order.indexOf(k);
      if (i >= 0) { order.splice(i, 1); order.unshift(k); hits++; kind = "hit"; }
      else { miss++; kind = "miss"; }
    } else {
      const i = order.indexOf(k);
      if (i >= 0) order.splice(i, 1);
      order.unshift(k); vals[k] = v; kind = "insert";
      if (order.length > CAP) { evicted = order.pop(); delete vals[evicted]; kind = "evict"; }
    }
    states.push({ order, vals, hits, miss, evictedVal: evicted ? s.vals[evicted] : null });
    info.push({ op, k, v, kind, evicted });
  }
  const STEP = 1.7, LOOP = OPS.length * STEP + 2;
  const SX = (i) => 6 + i * 18, NY = 10, NW = 13;
  const node = (x, y, k, val, co, hl) => {
    x = Math.round(x); y = Math.round(y);
    for (let yy = y; yy < y + 4; yy++) for (let xx = x; xx < x + NW; xx++) g.set(xx, yy, " ");
    g.box(x, y, NW, 4, hl ? "heavy" : "round", co);
    g.text(x + 2, y + 1, "key " + k, hl ? "8" : "0");
    g.text(x + 2, y + 2, "val " + val, "1");
  };
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const oi = Math.min(OPS.length - 1, Math.floor(lt / STEP));
    const ending = lt >= OPS.length * STEP;
    const before = states[oi], after = states[oi + 1], I = info[oi];
    const p = ending ? 1 : clamp((lt - oi * STEP - 0.35) / 0.9);
    const e = p * p * (3 - 2 * p);
    // op tape
    g.text(1, 0, "lru cache", "0");
    g.text(12, 0, "capacity " + CAP, "1");
    let x = 1;
    for (let j = Math.max(0, oi - 3); j < OPS.length && x < cols - 12; j++) {
      const [op, k, v] = OPS[j];
      const s = op === "get" ? "get(" + k + ")" : "put(" + k + "," + v + ")";
      const cur = j === oi && !ending;
      g.text(x, 2, s, cur ? "a" : j < oi || ending ? "1" : "b");
      if (cur) g.hline(x, x + s.length - 1, 3, "─", "a");
      x += s.length + 3;
    }
    // result banner
    const RES = { hit: ["hit, move to front", "4"], miss: ["miss, not cached", "6"], insert: ["insert at head", "3"], evict: ["insert at head, evict " + I.evicted + " from tail", "5"] };
    const [rm, rc] = RES[I.kind];
    // list frame labels
    g.text(1, NY + 1, "head", "3");
    g.text(1, NY + 2, "MRU", "b");
    g.text(SX(CAP) - 1, NY + 1, "tail", "7");
    g.text(SX(CAP) - 1, NY + 2, "LRU", "b");
    // links between slots
    for (let i = 0; i < CAP - 1; i++) {
      const have = Math.max(before.order.length, after.order.length);
      if (i + 1 < have) g.text(SX(i) + NW, NY + 1, "──→", "b"), g.text(SX(i) + NW, NY + 2, "←──", "b");
    }
    // nodes
    const keys = new Set([...before.order, ...after.order, ...(I.evicted ? [I.evicted] : [])]);
    const draws = [];
    for (const k of keys) {
      const i0 = before.order.indexOf(k), i1 = after.order.indexOf(k);
      let px, py, co = "9", hl = false;
      const val = after.vals[k] !== undefined ? after.vals[k] : before.vals[k];
      if (i0 < 0 && i1 >= 0) { // new key drops in from above
        px = SX(0); py = NY - 6 + 6 * e; co = "3"; hl = e < 1;
      } else if (i1 < 0) { // evicted
        px = SX(CAP - 1) + 18 * Math.min(1, e * 1.5); py = NY + Math.max(0, e * 1.5 - 1) * 14; co = "6"; hl = true;
        if (py > rows) continue;
      } else {
        px = SX(i0) + (SX(i1) - SX(i0)) * e; py = NY;
        if (I.kind === "hit" && k === I.k && !ending) { py = NY - Math.sin(Math.PI * e) * 5; co = "4"; hl = true; }
      }
      if (ending) { co = "9"; hl = false; }
      draws.push([px, py, k, val, co, hl]);
    }
    // moving nodes are drawn last so an overlap always shows one whole box on top
    draws.sort((a, b) => a[5] - b[5]).forEach((d) => node(...d));
    // miss probe
    if (!ending && I.kind === "miss") {
      const f = clamp((lt - oi * STEP) / 1.2);
      const k = Math.round(f * (SX(CAP - 1) + NW - SX(0)));
      g.text(SX(0) + k, NY - 2, "?" , "6");
    }
    if (!ending && lt - oi * STEP > 0.25) g.text(1, 18, (I.op === "get" ? "get " : "put ") + I.k + ": " + rm, rc);
    // hash map row
    g.text(1, 16, "map", "1");
    const cur = p > 0.5 ? after : before;
    "ABCDEFGH".split("").forEach((k, i) => {
      const inn = cur.order.includes(k);
      const xx = 6 + i * 11;
      g.text(xx, 16, k, inn ? "0" : "2");
      g.text(xx + 2, 16, inn ? "→ node" : "· none", inn ? "9" : "2");
    });
    // stats
    const st = cur;
    const total = st.hits + st.miss;
    g.hline(0, cols - 1, 19, "─", "2");
    g.text(1, 20, "hits " + st.hits, "4");
    g.text(11, 20, "misses " + st.miss, "6");
    g.text(24, 20, "hit rate " + (total ? Math.round((st.hits / total) * 100) : 0) + "%", "0");
    g.text(41, 20, "size " + st.order.length + "/" + CAP, "1");
    g.text(1, 22, "get and put are O(1): a hash map finds the node, a doubly linked list keeps recency order", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mapreduce-wordcount":()=>{
/* mapreduce-wordcount: input splits mapped to word pairs, shuffled by key to reducers and summed into counts. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "mapreduce-wordcount",
  name: "MapReduce Word Count",
  category: "explainers",
  note: "A MapReduce word count where three input splits are mapped to word and one pairs, shuffled across the network so each key lands on one reducer, then summed into the final counts.",
  tags: ["mapreduce", "big-data", "distributed", "diagram", "algorithm", "docs"],
  cols: 110, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const LINES = ["the cat sat on the mat", "the dog sat by a cat", "a dog and a cat ran"];
const R_OF = (w) => (w[0] < "m" ? 0 : 1);

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const pairs = [];
  LINES.forEach((l, m) => l.split(" ").forEach((w, k) => pairs.push({ w, m, k, r: R_OF(w) })));
  const words = [...new Set(pairs.map((p) => p.w))].sort();
  const RKEYS = [words.filter((w) => R_OF(w) === 0), words.filter((w) => R_OF(w) === 1)];
  const count = (w) => pairs.filter((p) => p.w === w).length;
  // layout
  const IX = 1, MX = 30, RX = 70, OX = 94;
  const MY = [3, 11, 19], RY = [3, 15];
  // timing
  const T_SPLIT = 1.5, T_MAP = 4.5, T_SH = 9.5, T_RED = 12, T_OUT = 13.5, LOOP = 18;
  // order pairs for shuffle so they fly in a nice stagger
  pairs.forEach((p, i) => { p.fly0 = T_MAP + 0.2 + (i / pairs.length) * (T_SH - T_MAP - 1.4); });
  const colOf = (w) => ["3", "4", "5", "7", "9", "a"][words.indexOf(w) % 6];
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const phase = lt < T_SPLIT ? 0 : lt < T_MAP ? 1 : lt < T_SH ? 2 : lt < T_OUT ? 3 : 4;
    const PH = ["split", "map", "shuffle", "reduce", "output"];
    // header with phase pipeline
    let x = 1;
    PH.forEach((n, i) => {
      const on = i === phase, done = i < phase;
      g.text(x, 0, (done ? "✓ " : on ? "▶ " : "· ") + n, on ? "a" : done ? "4" : "b");
      x += n.length + 3;
      if (i < 4) { g.text(x, 0, "──", "2"); x += 3; }
    });
    g.text(cols - 32, 0, "job wordcount  3 maps 2 reduces", "b");
    // column titles
    g.text(IX, 2, "input splits", "1"); g.text(MX, 2, "map tasks", "1"); g.text(RX, 2, "reduce tasks", "1"); g.text(OX, 2, "output", "1");
    // inputs and maps
    let emitted = 0;
    LINES.forEach((l, m) => {
      const y = MY[m] + 1;
      g.box(IX, y, 25, 3, "round", phase === 0 ? "3" : "b");
      g.text(IX + 2, y + 1, l, "0");
      g.text(IX + 26, y + 1, "→", phase >= 1 ? "3" : "2");
      // map box
      const mine = pairs.filter((p) => p.m === m);
      const active = phase === 1;
      g.box(MX, y - 1, 32, 6, active ? "heavy" : "round", active ? "9" : "b");
      g.text(MX + 2, y - 1, " map-" + (m + 1) + " ", active ? "9" : "1");
      mine.forEach((p, k) => {
        const emitAt = T_SPLIT + (k / mine.length) * (T_MAP - T_SPLIT - 0.4) + m * 0.15;
        if (lt < emitAt) return;
        emitted++;
        const sent = lt >= p.fly0;
        const px = MX + 2 + (k % 3) * 10, py = y + Math.floor(k / 3);
        g.text(px, py, "(" + p.w + ",1)", sent ? "2" : lt - emitAt < 0.3 ? "8" : colOf(p.w));
      });
    });
    // shuffle bus
    const BUS = 66, bc = phase === 2 ? "1" : "b";
    MY.forEach((m) => g.hline(MX + 32, BUS - 1, m + 3, "─", bc));
    g.vline(BUS, MY[0] + 3, MY[2] + 3, "│", bc);
    RY.forEach((r) => g.hline(BUS + 1, RX - 1, r + 4, "─", bc));
    g.set(BUS, MY[0] + 3, "┐", bc); g.set(BUS, MY[1] + 3, "┤", bc); g.set(BUS, MY[2] + 3, "┘", bc);
    RY.forEach((r) => g.set(BUS, r + 4, "├", bc));
    g.text(BUS - 3, MY[2] + 5, "shuffle", phase === 2 ? "a" : "b");
    // flying pairs
    for (const p of pairs) {
      const f = (lt - p.fly0) / 0.9;
      if (f < 0 || f >= 1) continue;
      const y0 = MY[p.m] + 3, y1 = RY[p.r] + 4;
      const L1 = BUS - (MX + 32), L2 = Math.abs(y1 - y0), L3 = RX - 1 - BUS;
      const d = f * (L1 + L2 + L3);
      let xx, yy;
      if (d < L1) { xx = MX + 32 + d; yy = y0; } else if (d < L1 + L2) { xx = BUS; yy = y0 + Math.sign(y1 - y0) * (d - L1); } else { xx = BUS + (d - L1 - L2); yy = y1; }
      g.set(Math.round(xx), Math.round(yy), "●", colOf(p.w));
    }
    // reducers
    RKEYS.forEach((keys, r) => {
      const y = RY[r];
      const active = phase === 2 || phase === 3;
      g.box(RX, y, 22, 10, active ? "heavy" : "round", active ? "7" : "b");
      g.text(RX + 2, y, " reduce-" + (r + 1) + " ", active ? "7" : "1");
      g.text(RX + 13, y, r === 0 ? " a-l " : " m-z ", "b");
      keys.forEach((w, k) => {
        const got = pairs.filter((p) => p.w === w && lt >= p.fly0 + 0.9).length;
        if (!got) return;
        const yy = y + 1 + k;
        g.text(RX + 2, yy, w, colOf(w));
        const sumAt = T_SH + 0.4 + k * 0.35 + r * 0.2;
        if (lt >= sumAt) g.text(RX + 8, yy, "= " + count(w), "8");
        else g.text(RX + 8, yy, "1".repeat(got).split("").join(" ").slice(0, 12), "1");
      });
    });
    // output
    g.box(OX, 3, 15, 12, phase === 4 ? "heavy" : "round", phase === 4 ? "4" : "b");
    g.text(OX + 2, 3, " part-0000 ", phase === 4 ? "4" : "1");
    words.forEach((w, i) => {
      const at = T_OUT + i * 0.25;
      if (lt < at) return;
      g.text(OX + 2, 4 + i, w, colOf(w));
      g.text(OX + 10, 4 + i, String(count(w)).padStart(2), "0");
    });
    // footer
    const sent = pairs.filter((p) => lt >= p.fly0 + 0.9).length;
    g.text(1, rows - 2, "pairs emitted " + emitted, "1");
    g.text(22, rows - 2, "shuffled " + sent + "/" + pairs.length, phase === 2 ? "a" : "1");
    g.text(42, rows - 2, "partition = first letter < m ? reduce-1 : reduce-2", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"message-queue":()=>{
/* message-queue: producers enqueue jobs, a FIFO buffer fills during a burst, and workers drain it. */
const { Grid, palette, clamp, rng }=lib_kit;

const meta = {
  slug: "message-queue",
  name: "Job Queue Workers",
  category: "explainers",
  note: "Three producers push jobs into a FIFO queue that swells during a traffic burst while three workers pull from the head, process each job and drain the backlog, with a live depth chart below.",
  tags: ["queue", "workers", "async", "diagram", "backend", "dashboard"],
  cols: 100, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const PROD = [["orders-api", "3", 2], ["checkout", "7", 8], ["webhooks", "5", 14]];
const WORK = [["worker-1", 2], ["worker-2", 8], ["worker-3", 14]];
const KIND = ["send-receipt", "resize-image", "sync-stock", "charge-card", "notify-slack", "index-order"];

function cellsOf(pts) {
  const out = [pts[0].slice()];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LOOP = 32, MOVE = 0.45;
  const r = rng(7);
  const jobs = [];
  // arrivals: steady, then a burst from 7s to 13s, quiet tail so it drains by the end
  let id = 3100;
  for (let ts = 0.2; ts < 25; ) {
    const burst = ts > 7 && ts < 13;
    const p = Math.floor(r() * 3);
    jobs.push({ id: id++, p, tp: ts, kind: KIND[Math.floor(r() * KIND.length)], work: 1.3 + r() * 1.6 });
    ts += burst ? 0.18 + r() * 0.22 : 0.8 + r() * 0.9;
  }
  // FIFO with three workers
  const free = [0, 0, 0];
  for (const j of jobs) {
    j.te = j.tp + MOVE;
    let w = 0;
    for (let k = 1; k < 3; k++) if (free[k] < free[w]) w = k;
    j.tt = Math.max(j.te, free[w]);
    j.w = w; j.ts = j.tt + MOVE; j.td = j.ts + j.work;
    free[w] = j.td;
  }
  // depth history every 0.25 s
  const HN = Math.ceil(LOOP / 0.25);
  const depth = new Array(HN).fill(0);
  for (let i = 0; i < HN; i++) {
    const tt = i * 0.25;
    depth[i] = jobs.filter((j) => j.te <= tt && j.tt > tt).length;
  }
  const QX = 28, QW = 44, QY = 7;
  const inRoutes = PROD.map(([, , y]) => cellsOf([[16, y + 1], [21, y + 1], [21, QY + 2], [QX - 1, QY + 2]]));
  const outRoutes = WORK.map(([, y]) => cellsOf([[QX + QW, QY + 2], [76, QY + 2], [76, y + 1], [80, y + 1]]));
  const glyph = (cells, i) => {
    const a = cells[Math.max(0, i - 1)], c = cells[i], b = cells[Math.min(cells.length - 1, i + 1)];
    const h1 = a[1] === c[1] && a[0] !== c[0], h2 = b[1] === c[1] && b[0] !== c[0];
    if (i === 0 || i === cells.length - 1) return "─";
    if (h1 && h2) return "─";
    if (!h1 && !h2) return "│";
    if (h1) return b[1] > c[1] ? "┐" : "┘";
    return a[1] < c[1] ? "└" : "┌";
  };
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    // routes
    const drawRoute = (cells) => cells.forEach((c, i) => g.set(c[0], c[1], glyph(cells, i), "b"));
    inRoutes.forEach(drawRoute);
    outRoutes.forEach(drawRoute);
    g.set(21, 3, "┐", "b"); g.set(21, QY + 2, "┼", "b"); g.set(21, 15, "┘", "b");
    g.set(76, 3, "┌", "b"); g.set(76, QY + 2, "┼", "b"); g.set(76, 15, "└", "b");
    // producers
    PROD.forEach(([name, co, y], i) => {
      const recent = jobs.some((j) => j.p === i && lt >= j.tp && lt - j.tp < 0.35);
      g.box(1, y, 15, 4, recent ? "heavy" : "round", co);
      g.text(3, y + 1, name, "0");
      const sent = jobs.filter((j) => j.p === i && j.tp <= lt).length;
      g.text(3, y + 2, "sent " + sent, "1");
    });
    // moving jobs
    for (const j of jobs) {
      if (lt >= j.tp && lt < j.te) {
        const R = inRoutes[j.p], k = Math.round(((lt - j.tp) / MOVE) * (R.length - 1));
        g.set(R[k][0], R[k][1], "■", PROD[j.p][1]);
      }
      if (lt >= j.tt && lt < j.ts) {
        const R = outRoutes[j.w], k = Math.round(((lt - j.tt) / MOVE) * (R.length - 1));
        g.set(R[k][0], R[k][1], "■", PROD[j.p][1]);
      }
    }
    // queue
    const waiting = jobs.filter((j) => j.te <= lt && j.tt > lt);
    const hot = waiting.length > 8;
    g.box(QX, QY, QW, 5, "heavy", hot ? "5" : "9");
    g.text(QX + 2, QY, " queue: jobs ", "0");
    g.text(QX + QW - 9, QY, " FIFO ", "1");
    const SLOTS = 13;
    for (let s = 0; s < SLOTS; s++) {
      const x = QX + QW - 4 - s * 3;
      const j = waiting[s];
      if (j) { g.text(x, QY + 1, "┌┐", PROD[j.p][1]); g.text(x, QY + 2, "██", PROD[j.p][1]); g.text(x, QY + 3, "└┘", PROD[j.p][1]); }
      else g.text(x, QY + 2, "··", "2");
    }
    if (waiting.length > SLOTS) g.text(QX + 1, QY + 2, "+" + (waiting.length - SLOTS), "5");
    g.text(QX + 2, QY + 5, "tail", "1");
    g.text(QX + QW - 6, QY + 5, "head", "1");
    g.text(QX + 16, QY + 5, ("depth " + waiting.length).padEnd(9), hot ? "5" : "0");
    // workers
    WORK.forEach(([name, y], w) => {
      const j = jobs.find((q) => q.w === w && q.ts <= lt && q.td > lt);
      g.box(81, y, 19, 4, j ? "heavy" : "round", j ? "4" : "b");
      g.text(83, y, " " + name + " ", j ? "4" : "1");
      if (j) {
        const f = clamp((lt - j.ts) / j.work);
        g.text(83, y + 1, "#" + j.id, PROD[j.p][1]);
        g.text(89, y + 1, j.kind.length > 9 ? j.kind.slice(0, 7) + ".." : j.kind, "1");
        const W = 15, n = Math.round(f * W);
        for (let k = 0; k < W; k++) g.set(83 + k, y + 2, k < n ? "█" : "░", k < n ? "4" : "2");
      } else g.text(83, y + 1, "idle", "1");
    });
    // depth chart
    const CY = 19, CH = 6, CW = 96;
    g.text(1, CY - 1, "queue depth, last 24 s", "1");
    const maxD = 14;
    const now = Math.floor(lt / 0.25);
    for (let c = 0; c < CW; c++) {
      const idx = now - (CW - 1 - c);
      const d = depth[((idx % HN) + HN) % HN];
      const hgt = (Math.min(d, maxD) / maxD) * CH;
      for (let k = 0; k < CH; k++) {
        const v = hgt - k;
        const ch = v >= 1 ? "█" : v > 0.5 ? "▄" : v > 0 ? "▁" : null;
        if (ch) g.set(2 + c, CY + CH - 1 - k, ch, d > 8 ? "5" : "9");
      }
    }
    g.hline(2, 97, CY + CH, "─", "2");
    const done = jobs.filter((j) => j.td <= lt).length;
    g.text(1, 0, "async jobs", "0");
    g.text(13, 0, "processed " + done, "4");
    g.text(30, 0, hot ? "● burst, backlog growing" : "● steady", hot ? "5" : "4");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"mind-map":()=>{
/* mind-map: a central idea branching out into topics and sub-topics that grow outward. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "mind-map",
  name: "Mind Map",
  category: "explainers",
  note: "A mind map growing out from a central idea, branches reaching to six topics and each topic sprouting its own leaves.",
  tags: ["mind-map", "brainstorm", "diagram", "ideas", "planning"],
  cols: 100, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#f778ba", "#56d4dd", "#ffffff", "#f2cc60"]),
};

// topic, x, y, colour, leaves [text, x, y]
const TOPICS = [
  ["Marketing", 19, 5, "3", [["launch video", 2, 1], ["blog series", 2, 9]]],
  ["Product", 50, 3, "4", [["onboarding", 34, 0], ["pricing page", 66, 0]]],
  ["Design", 80, 6, "5", [["icon set", 85, 1], ["dark mode", 84, 11]]],
  ["Engineering", 80, 22, "6", [["api v2", 86, 17], ["load tests", 84, 27]]],
  ["Support", 49, 26, "7", [["help center", 32, 29], ["live chat", 64, 29]]],
  ["Sales", 17, 22, "8", [["demo script", 2, 17], ["partner deck", 2, 27]]],
];

const slopeCh = (dx, dy) => {
  const ax = Math.abs(dx), ay = Math.abs(dy) * 2;
  if (ay < ax * 0.4) return "─";
  if (ax < ay * 0.4) return "│";
  return dx * dy > 0 ? "╲" : "╱";
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CX = 50, CY = 14;
  // grow a line from a to b up to fraction p
  const grow = (x0, y0, x1, y1, p, co) => {
    if (p <= 0) return;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0) * 2);
    const ch = slopeCh(x1 - x0, y1 - y0);
    const m = Math.floor(n * p);
    for (let i = 0; i <= m; i++) {
      const u = i / n;
      g.set(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u), ch, co);
    }
  };
  const node = (x, y, text, co, p, bold) => {
    if (p <= 0) return;
    const w = text.length + 4, bx = Math.max(0, Math.min(cols - w, x - Math.floor(w / 2)));
    if (bold) g.box(bx, y - 1, w, 3, p >= 1 ? "double" : "round", co);
    else g.box(bx, y - 1, w, 3, "round", p >= 1 ? co : "2");
    const n = Math.floor(clamp(p * 1.4) * text.length);
    for (let i = 0; i < text.length; i++) g.set(bx + 2 + i, y, i < n ? text[i] : " ");
    g.text(bx + 2, y, text.slice(0, n), bold ? "9" : "0");
  };
  const leaf = (x, y, text, co, p) => {
    if (p <= 0) return;
    const n = Math.floor(clamp(p * 1.4) * text.length);
    g.set(x, y, "●", co);
    g.text(x + 2, y, text.slice(0, n), "1");
  };
  return (t) => {
    g.clear();
    const LOOP = 10, lt = (t + 1.6) % LOOP;
    const at = (t0, d) => clamp((lt - t0) / d);
    TOPICS.forEach(([name, x, y, co, leaves], i) => {
      const t0 = 0.6 + i * 0.35;
      grow(CX, CY, x, y, at(t0, 0.9), co);
      leaves.forEach(([lt2, lx, ly], j) => {
        const t1 = t0 + 1.4 + j * 0.3;
        const ex = lx + (lx < x ? lt2.length + 2 : -1);
        grow(x, y, lx < x ? ex : lx, ly, at(t1, 0.6), co);
      });
    });
    TOPICS.forEach(([name, x, y, co, leaves], i) => {
      const t0 = 0.6 + i * 0.35;
      node(x, y, name, co, at(t0 + 0.8, 0.5), false);
      leaves.forEach(([text, lx, ly], j) => leaf(lx, ly, text, co, at(t0 + 1.9 + j * 0.3, 0.5)));
    });
    node(CX, CY, "Launch plan", "a", at(-0.5, 0.8), true);
    const sparkle = Math.floor(lt * 2) % 6;
    if (lt > 5) g.set(CX - 8, CY, "◆", TOPICS[sparkle][3]);
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"network-topology":()=>{
/* network-topology: routers joined by links, with packets hopping along shortest paths. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "network-topology",
  name: "Network Topology",
  category: "explainers",
  note: "A mesh of routers and links with coloured packets hopping node to node along their routes, each link glowing as traffic passes.",
  tags: ["network", "topology", "graph", "diagram", "infrastructure"],
  cols: 84, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#f778ba", "#d2a8ff", "#ffffff", "#6e7681", "#56d4dd"]),
};

const NODES = [
  ["gw", 6, 12], ["r1", 20, 4], ["r2", 22, 20], ["r3", 38, 11], ["r4", 46, 3], ["r5", 50, 21],
  ["r6", 62, 11], ["db", 77, 4], ["s1", 78, 13], ["s2", 74, 22],
];
const LINKS = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [2, 5], [4, 6], [3, 6], [5, 6], [6, 7], [6, 8], [5, 9], [6, 9], [4, 7]];
const COLS = "3456a7";

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const adj = NODES.map(() => []);
  LINKS.forEach(([a, b], i) => { adj[a].push([b, i]); adj[b].push([a, i]); });
  const bfs = (s, d) => {
    const prev = new Array(NODES.length).fill(-1), q = [s];
    prev[s] = s;
    while (q.length) { const u = q.shift(); for (const [v] of adj[u]) if (prev[v] < 0) { prev[v] = u; q.push(v); } }
    const path = [d];
    while (path[0] !== s) path.unshift(prev[path[0]]);
    return path;
  };
  const r = rng(4);
  const ROUTES = [];
  for (let i = 0; i < 40; i++) {
    const a = r() < 0.5 ? 0 : Math.floor(r() * NODES.length);
    let b = 7 + Math.floor(r() * 3);
    if (r() < 0.3) b = Math.floor(r() * 7);
    if (a === b) b = (b + 4) % NODES.length;
    ROUTES.push([i * 0.33, bfs(a, b), COLS[i % COLS.length]]);
  }
  const HOP = 0.55, LOOP = 40 * 0.33;
  const linkOf = (a, b) => LINKS.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const lit = new Float32Array(LINKS.length);
  const litCo = new Array(LINKS.length).fill("9");
  return (t) => {
    g.clear();
    lit.fill(0);
    const lt = t % LOOP;
    const pk = [];
    for (const [ts, path, co] of ROUTES) {
      for (const off of [0, LOOP]) {
        const age = lt + off - ts;
        const dur = (path.length - 1) * HOP;
        if (age < 0 || age > dur + 0.4) continue;
        const h = Math.min(path.length - 2, Math.floor(age / HOP));
        const f = Math.min(1, (age - h * HOP) / HOP);
        const a = NODES[path[h]], b = NODES[path[h + 1]];
        if (age <= dur) {
          pk.push([a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, co]);
          const li = linkOf(path[h], path[h + 1]);
          lit[li] = 1; litCo[li] = co;
        } else pk.push([b[1], b[2], co, true]);
      }
    }
    LINKS.forEach(([a, b], i) => {
      const A = NODES[a], B = NODES[b];
      const dx = Math.abs(B[1] - A[1]), dy = Math.abs(B[2] - A[2]) * 2;
      const ch = dy < dx * 0.35 ? "─" : dx < dy * 0.35 ? "│" : (B[1] - A[1]) * (B[2] - A[2]) > 0 ? "╲" : "╱";
      g.line(A[1], A[2], B[1], B[2], lit[i] ? "•" : ch, lit[i] ? litCo[i] : "9");
    });
    for (const [x, y, co, arrived] of pk) {
      if (arrived) continue;
      g.set(Math.round(x), Math.round(y), "●", co);
    }
    NODES.forEach(([name, x, y]) => {
      const hit = pk.some(([px, py, , arr]) => arr && px === x && py === y);
      const busy = pk.filter(([px, py]) => Math.abs(px - x) < 4 && Math.abs(py - y) < 2).length;
      const co = hit ? "8" : busy ? "3" : "1";
      g.text(x - 2, y - 1, "╭───╮", co);
      g.text(x - 2, y, "│", co); g.text(x + 2, y, "│", co);
      g.text(x - 1, y, name.padEnd(3), hit ? "8" : "0");
      g.text(x - 2, y + 1, "╰───╯", co);
    });
    g.text(1, 0, "topology", "0");
    g.text(1, 1, "10 nodes  16 links", "1");
    g.text(1, rows - 1, "packets in flight", "1");
    g.text(19, rows - 1, String(pk.filter((p) => !p[3]).length).padStart(2), "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"neural-forward-pass":()=>{
/* neural-forward-pass: a small network classifying pixel shapes, activations lighting up layer by layer. */
const { Grid, palette, gradient, clamp, rng }=lib_kit;

const meta = {
  slug: "neural-forward-pass",
  name: "Neural Net Forward Pass",
  category: "explainers",
  note: "A small neural network reading a pixel shape, with signals travelling along weighted connections, each neuron shading by its activation layer after layer, and a softmax bar chart naming the shape.",
  tags: ["neural-network", "machine-learning", "ai", "diagram", "education", "readme"],
  cols: 104, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681", "#1f2a36", "#2a3b4d", ...gradient(["#4a4f57", "#ffa657", "#fff1b8"], 6)]),
};

const SHAPES = {
  ring: ["..###..", ".#...#.", "#.....#", "#.....#", "#.....#", ".#...#.", "..###.."],
  square: ["#######", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#######"],
  triangle: ["...#...", "...#...", "..#.#..", "..#.#..", ".#...#.", ".#...#.", "#######"],
  cross: ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
};
const CLASSES = ["ring", "square", "triangle", "cross"];
const ORDER = ["triangle", "ring", "cross", "square"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SIZES = [7, 9, 9, 4];
  const LX = [26, 44, 62, 80];
  const ys = SIZES.map((n, l) => Array.from({ length: n }, (_, i) => (l === 0 ? 7 + i * 2 : Math.round(3 + ((i + 0.5) / n) * 24))));
  const r = rng(21);
  const W = [];
  for (let l = 0; l < 3; l++) W.push(Array.from({ length: SIZES[l] }, () => Array.from({ length: SIZES[l + 1] }, () => r() * 2 - 1)));
  // activations per sample: input from row sums, hidden from weights, output forced towards the label
  const acts = ORDER.map((name) => {
    const img = SHAPES[name];
    const a0 = img.map((row) => row.split("").filter((c) => c === "#").length / 7);
    const out = [a0];
    for (let l = 0; l < 2; l++) {
      const prev = out[l];
      out.push(Array.from({ length: SIZES[l + 1] }, (_, j) => {
        let s = 0; for (let i = 0; i < prev.length; i++) s += prev[i] * W[l][i][j];
        return clamp(1 / (1 + Math.exp(-s * 2.2)));
      }));
    }
    const lab = CLASSES.indexOf(name);
    const logits = CLASSES.map((c, k) => (k === lab ? 3.2 : 0.4 * Math.sin(k * 2.1 + lab)));
    const ex = logits.map(Math.exp), sum = ex.reduce((a, b) => a + b, 0);
    out.push(ex.map((e) => e / sum));
    return out;
  });
  // precompute edge cells
  const edges = [];
  for (let l = 0; l < 3; l++) for (let i = 0; i < SIZES[l]; i++) for (let j = 0; j < SIZES[l + 1]; j++) {
    const x0 = LX[l] + 2, y0 = ys[l][i], x1 = LX[l + 1] - 2, y1 = ys[l + 1][j];
    const n = x1 - x0, cells = [];
    for (let k = 0; k <= n; k += 1) cells.push([x0 + k, Math.round(y0 + ((y1 - y0) * k) / n)]);
    edges.push({ l, i, j, w: W[l][i][j], cells });
  }
  const SHADE = " ░▒▓█";
  const PER = 5, LOOP = PER * ORDER.length;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const si = Math.floor(lt / PER), st = lt - si * PER;
    const name = ORDER[si], A = acts[si];
    // layer progress: input lit at 0.4, transitions at 0.6..1.4, 1.4..2.2, 2.2..3.0
    const lit = (l) => st >= 0.5 + l * 0.8;
    const trans = (l) => clamp((st - 0.5 - l * 0.8) / 0.8);
    // edges
    for (const e of edges) {
      const strong = Math.abs(e.w) > 0.45;
      const src = A[e.l][e.i];
      const done = trans(e.l) >= 1 && lit(e.l);
      const on = done && strong && src > 0.25;
      const co = on ? (e.w > 0 ? "3" : "5") : strong ? "b" : "2";
      const ch = "·";
      for (let k = 0; k < e.cells.length; k += 2) { const [x, y] = e.cells[k]; if (g.get(x, y) === " ") g.set(x, y, ch, co); }
      const f = trans(e.l);
      if (f > 0 && f < 1 && strong && src > 0.2) {
        const k = Math.floor(f * (e.cells.length - 1));
        for (let q = Math.max(0, k - 3); q <= k; q++) { const [x, y] = e.cells[q]; g.set(x, y, q === k ? "●" : "•", e.w > 0 ? "3" : "5"); }
      }
    }
    // neurons
    SIZES.forEach((n, l) => {
      for (let i = 0; i < n; i++) {
        const y = ys[l][i], x = LX[l];
        const a = lit(l) ? A[l][i] : 0;
        const lvl = Math.min(5, Math.floor(a * 5.99));
        const co = !lit(l) ? "b" : l === 3 ? (A[3][i] > 0.5 ? "4" : "e") : "efghij"[lvl];
        g.text(x - 1, y, lit(l) ? "▐█▌" : "▐░▌", co);
      }
    });
    // input image
    g.text(1, 1, "input 7x7", "1");
    SHAPES[name].forEach((row, y) => {
      for (let x = 0; x < 7; x++) {
        const on = row[x] === "#";
        g.text(2 + x * 2, 7 + y * 2, on ? "██" : "··", on ? "0" : "2");
        g.text(2 + x * 2, 8 + y * 2, on ? "██" : "  ", on ? "0" : "2");
      }
      g.text(17, 7 + y * 2, "→", lit(0) ? "1" : "2");
    });
    // layer labels
    const LBL = ["row sums", "hidden 1", "hidden 2", "softmax"];
    LBL.forEach((s, l) => g.text(LX[l] - (s.length >> 1), 28, s, lit(l) ? "0" : "b"));
    g.text(LX[1] - 3, 1, "ReLU-ish", "b");
    // outputs
    const op = clamp((st - 2.9) / 0.6);
    CLASSES.forEach((c, k) => {
      const y = ys[3][k];
      const p = A[3][k] * op;
      g.text(84, y, c.padEnd(9), lit(3) ? (A[3][k] > 0.5 ? "4" : "0") : "b");
      const BW = 8, m = Math.round(p * BW);
      for (let q = 0; q < BW; q++) g.set(93 + q, y, q < m ? "█" : "░", q < m ? (A[3][k] > 0.5 ? "4" : "1") : "2");
      if (op > 0) g.text(93, y + 1, (p * 100).toFixed(0) + "%", "1");
    });
    if (st > 3.6) {
      g.text(84, 1, "prediction", "1");
      g.text(84, 2, "✓ " + name, "4");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"oauth-flow":()=>{
/* oauth-flow: an authorization code login, each hop carried along a bus between user, app, auth server and API. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "oauth-flow",
  name: "OAuth Code Flow",
  category: "explainers",
  note: "An authorization code login flow where redirects, the code exchange and the bearer token hop between the browser, app, auth server and API, with each message typed out as it travels.",
  tags: ["oauth", "auth", "login", "diagram", "security", "docs"],
  cols: 100, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const NODES = [
  ["User", "browser", 2, 18, "3"],
  ["Client App", "web server", 28, 18, "9"],
  ["Auth Server", "identity provider", 53, 22, "7"],
  ["Resource API", "/v1", 82, 16, "5"],
];
const SHORT = ["user", "app", "auth", "api"];
// from, to, label, isResponse, payload lines
const STEPS = [
  [0, 1, "click Sign in", false, ["GET /login", "Host: app.example.org"]],
  [1, 0, "redirect to authorize", true, ["HTTP/1.1 302 Found", "Location: id.example.org/authorize", "  ?response_type=code", "  &client_id=app-web", "  &scope=read:profile", "  &state=x7Fq2"]],
  [0, 2, "sign in and consent", false, ["POST /authorize", "user=alex@example.org", "password=••••••••", "consent=read:profile"]],
  [2, 0, "redirect with code", true, ["HTTP/1.1 302 Found", "Location: app.example.org/callback", "  ?code=Sp1Ax9Kd", "  &state=x7Fq2"]],
  [0, 1, "deliver code", false, ["GET /callback?code=Sp1Ax9Kd", "state x7Fq2 matches ✓"]],
  [1, 2, "exchange code", false, ["POST /token", "grant_type=authorization_code", "code=Sp1Ax9Kd", "client_id=app-web", "client_secret=••••••••"]],
  [2, 1, "access token", true, ["HTTP/1.1 200 OK", "{ access_token: eyJhbGciOi..,", "  token_type: Bearer,", "  expires_in: 3600,", "  refresh_token: rT0k.. }"]],
  [1, 3, "call API", false, ["GET /v1/me", "Authorization: Bearer eyJhbGciOi.."]],
  [3, 1, "profile", true, ["HTTP/1.1 200 OK", "{ id: 4821,", "  name: Alex Kim,", "  plan: team }"]],
];
const TAGS = ["GET", "302", "POST", "code", "code", "code", "token", "Bearer", "200"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const S = STEPS.length, STEP = 2.0, LOOP = S * STEP + 3;
  const cx = (i) => NODES[i][2] + (NODES[i][3] >> 1);
  const BUS = 9;
  const paths = STEPS.map(([a, b]) => {
    const out = [];
    const xa = cx(a), xb = cx(b), d = Math.sign(xb - xa);
    for (let y = 7; y < BUS; y++) out.push([xa, y]);
    for (let x = xa; x !== xb; x += d) out.push([x, BUS]);
    out.push([xb, BUS]);
    for (let y = BUS - 1; y >= 7; y--) out.push([xb, y]);
    return out;
  });
  return (t) => {
    g.clear();
    const lt = (t + 0.9) % LOOP;
    const done = lt >= S * STEP;
    const cur = done ? S - 1 : Math.floor(lt / STEP);
    const st = done ? STEP : lt - cur * STEP;
    const p = clamp(st / 1.1);
    const reached = (k) => done || cur > k || (cur === k && p >= 1);
    const [f, to, , resp] = STEPS[cur];
    // header
    g.text(1, 0, "authorization code flow", "0");
    g.text(26, 0, "OAuth 2.0 + state check", "1");
    if (done) g.text(cols - 14, 0, "✓ signed in", "4");
    else g.text(cols - 14, 0, `step ${cur + 1} of ${S}`, "a");
    // bus and stubs
    g.hline(cx(0), cx(3), BUS, "─", "b");
    NODES.forEach((_, i) => {
      g.vline(cx(i), 7, BUS - 1, "│", "b");
      g.set(cx(i), BUS, i === 0 ? "└" : i === 3 ? "┘" : "┴", "b");
    });
    // the moving message
    if (!done) {
      const P = paths[cur];
      const co = resp ? "4" : "5";
      const n = Math.round(p * (P.length - 1));
      for (let k = 0; k <= n; k++) {
        const [x, y] = P[k];
        g.set(x, y, y === BUS ? "━" : "┃", co);
      }
      const [hx, hy] = P[n];
      if (p >= 1) g.set(hx, hy, "▲", co);
      else g.set(hx, hy, "●", "8");
      const tag = " " + TAGS[cur] + " ";
      const tx = clamp(hx - (tag.length >> 1), 0, cols - tag.length);
      g.text(tx, BUS + 1, tag, co);
    }
    // nodes
    NODES.forEach(([name, sub, x, w, co], i) => {
      const on = !done && (i === f || i === to);
      g.box(x, 2, w, 5, on ? "heavy" : "round", on ? co : "b");
      g.text(x + 2, 3, name, on ? "8" : "0");
      g.text(x + 2, 4, sub, "1");
      let s = "", sc = "1";
      if (i === 0) [s, sc] = done ? ["● signed in", "4"] : ["○ signed out", "1"];
      if (i === 1) [s, sc] = reached(6) ? ["● token held", "4"] : ["○ no session", "1"];
      if (i === 2) [s, sc] = reached(5) ? ["● code used", "1"] : reached(3) ? ["● code issued", "a"] : ["○ waiting", "1"];
      if (i === 3) [s, sc] = reached(8) ? ["● jwt valid", "4"] : ["○ idle", "1"];
      g.text(x + 2, 5, s, sc);
      g.set(cx(i), 6, on ? "┳" : "┬", on ? co : "b");
    });
    // step list
    g.text(1, 12, "steps", "1");
    STEPS.forEach(([a, b, label, r], i) => {
      const y = 13 + i;
      const isCur = !done && i === cur;
      const future = !done && i > cur;
      g.text(1, y, isCur ? "▶" : future ? " " : "✓", isCur ? "a" : "4");
      g.text(3, y, String(i + 1), isCur ? "8" : future ? "b" : "1");
      g.text(5, y, (SHORT[a] + " → " + SHORT[b]).padEnd(12), future ? "b" : r ? "4" : "5");
      g.text(18, y, label, isCur ? "8" : future ? "b" : "0");
    });
    // payload panel
    const PX = 46, PY = 11, PW = cols - PX, PH = 12;
    g.box(PX, PY, PW, PH, "round", "b");
    const [sa, sb] = STEPS[cur];
    g.text(PX + 2, PY, ` ${cur + 1} · ${NODES[sa][0]} → ${NODES[sb][0]} `, "0");
    const lines = STEPS[cur][4];
    const total = lines.reduce((a, l) => a + l.length, 0);
    let budget = done ? total : Math.floor(clamp((st - 0.2) / 1.3) * total);
    lines.forEach((l, i) => {
      const shown = l.slice(0, Math.max(0, budget));
      budget -= l.length;
      const head = i === 0;
      let co = head ? (resp ? "4" : "5") : "0";
      if (/••/.test(l)) co = "1";
      if (/code=|state|access_token|Bearer/.test(l) && !head) co = "9";
      g.text(PX + 2, PY + 2 + i, shown, co);
    });
    // footer
    g.text(1, rows - 1, "client_id app-web   scope read:profile   redirect_uri /callback", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"org-chart":()=>{
/* org-chart: an organisation tree drawing itself from the top down, connectors growing into boxes. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "org-chart",
  name: "Org Chart",
  category: "explainers",
  note: "An organisation chart drawing itself from the top down, connectors growing out of each box into the teams below.",
  tags: ["org-chart", "tree", "hierarchy", "diagram", "team"],
  cols: 100, rows: 20, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#f2cc60", "#79c0ff", "#7ee787", "#d2a8ff", "#ffa657", "#6e7681", "#ffffff"]),
};

const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
const CORNER = { DL: "╯", DR: "╰", LD: "╭", RD: "╮" };
function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

const TEAMS = [
  ["Infra", "14 ppl", 0], ["Product", "22 ppl", 0], ["Data", "9 ppl", 0],
  ["Finance", "6 ppl", 1], ["Legal", "3 ppl", 1],
  ["Sales", "18 ppl", 2], ["Support", "11 ppl", 2], ["People", "5 ppl", 2],
];
const VPS = [["CTO", "R. Okafor", "4"], ["CFO", "L. Moreau", "5"], ["COO", "S. Tanaka", "6"]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const W = 11, H = 4;
  const teamX = TEAMS.map((tm, i) => 1 + i * 12 + tm[2]);
  const tc = (i) => teamX[i] + Math.floor(W / 2);
  const vpC = VPS.map((_, v) => { const kids = TEAMS.map((t, i) => [t, i]).filter(([t]) => t[2] === v).map(([, i]) => tc(i)); return Math.round((Math.min(...kids) + Math.max(...kids)) / 2); });
  const ceoC = vpC[1];
  const Y = [0, 7, 14];
  const box = (cx, y, w, title, name, co, p) => {
    if (p <= 0) return;
    const x = cx - Math.floor(w / 2);
    g.box(x, y, w, H, "round", p < 1 ? "8" : co);
    const n = Math.floor(clamp(p * 1.5) * title.length);
    g.text(x + Math.floor((w - title.length) / 2), y + 1, title.slice(0, n), p < 1 ? "1" : "0");
    if (p > 0.6) g.text(x + Math.floor((w - name.length) / 2), y + 2, name, "1");
  };
  const conns = (px, py, kids, prog, co) => {
    const ym = py + H + 1;
    let mid = false;
    for (const cx of kids) {
      const cells = cellsOf([[px, py + H], [px, ym], [cx, ym], [cx, ym + 1]]);
      const n = Math.floor(prog * cells.length);
      for (let k = 0; k < n; k++) {
        const [x, y] = cells[k];
        const din = k ? dirOf(cells[k - 1], cells[k]) : "D";
        const dout = k < cells.length - 1 ? dirOf(cells[k], cells[k + 1]) : "D";
        g.set(x, y, din === dout ? (din === "D" ? "│" : "─") : CORNER[din + dout], co);
      }
      if (n === cells.length) g.set(cx, ym + 1, "▼", co);
      if (cx === px) mid = true;
    }
    if (prog >= 0.3 && kids.length > 1) g.set(px, ym, mid ? "┼" : "┴", co);
  };
  return (t) => {
    g.clear();
    const LOOP = 11, lt = t % LOOP;
    const at = (t0, d) => clamp((lt - t0) / d);
    box(ceoC, Y[0], 15, "CEO", "A. Lindqvist", "3", at(-0.3, 0.6));
    conns(ceoC, Y[0], vpC, at(0.7, 1.2), "8");
    VPS.forEach(([title, name, co], v) => {
      box(vpC[v], Y[1], 13, title, name, co, at(1.9 + v * 0.15, 0.6));
      const kids = TEAMS.map((tm, i) => [tm, i]).filter(([tm]) => tm[2] === v).map(([, i]) => tc(i));
      conns(vpC[v], Y[1], kids, at(2.7 + v * 0.3, 1.2), "8");
    });
    TEAMS.forEach(([title, size, v], i) => box(tc(i), Y[2], W, title, size, VPS[v][2], at(3.9 + v * 0.3 + (i % 3) * 0.12, 0.6)));
    const total = TEAMS.reduce((a, tm) => a + parseInt(tm[1]), 0) + 4;
    g.hline(0, cols - 1, rows - 2, "─", "2");
    g.text(1, rows - 1, "Kestrel Labs", "0");
    g.text(15, rows - 1, "org chart", "1");
    const shown = TEAMS.filter((tm, i) => at(3.9 + tm[2] * 0.3 + (i % 3) * 0.12, 0.6) >= 1).reduce((a, tm) => a + parseInt(tm[1]), 0) + (lt > 2.5 ? 4 : 1);
    g.text(cols - 16, rows - 1, String(shown).padStart(3) + " / " + total + " people", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pubsub-fanout":()=>{
/* pubsub-fanout: one event published to a topic is copied to four subscribers, each consuming at its own pace. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "pubsub-fanout",
  name: "Pub Sub Fan Out",
  category: "explainers",
  note: "A publish and subscribe diagram where each order event lands on a topic and fans out to four subscriber queues, one of them slow enough to build a backlog that it later works through.",
  tags: ["pubsub", "events", "messaging", "diagram", "backend", "docs"],
  cols: 100, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

// name, process seconds, colour, row
const SUBS = [["email-sender", 0.7, "3", 1], ["billing", 1.0, "4", 7], ["analytics", 2.2, "5", 13], ["search-index", 1.2, "7", 19]];
const EVT = ["order.created", "order.paid", "order.created", "order.shipped", "order.created", "order.paid", "order.refunded", "order.created", "order.paid", "order.shipped", "order.created", "order.paid"];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const LOOP = 30, PUB = 1.6, FLY = 0.7;
  const events = EVT.map((name, i) => ({ id: 1040 + i, name, tp: 0.5 + i * PUB }));
  // per subscriber FIFO timelines
  const sched = SUBS.map(([, dur]) => {
    let free = 0;
    return events.map((e) => {
      const arrive = e.tp + 0.5 + FLY;
      const start = Math.max(arrive, free);
      free = start + dur;
      return { arrive, start, end: free };
    });
  });
  const BUSX = 62;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    // publisher
    const pubOn = events.some((e) => lt >= e.tp - 0.3 && lt < e.tp);
    g.box(1, 9, 18, 6, pubOn ? "heavy" : "round", "9");
    g.text(3, 10, "order-service", "0");
    g.text(3, 11, "publisher", "1");
    const lastPub = events.filter((e) => e.tp <= lt).pop();
    g.text(3, 12, lastPub ? "sent #" + lastPub.id : "starting", "1");
    g.hline(19, 25, 12, "─", "b");
    // topic
    g.box(26, 7, 26, 11, "heavy", "a");
    g.text(28, 7, " topic ", "a");
    g.text(28, 8, "orders", "0");
    g.text(28, 9, "retention 7d · 3 parts", "b");
    g.hline(28, 49, 10, "─", "2");
    const log = events.filter((e) => e.tp + 0.5 <= lt).slice(-6);
    log.forEach((e, i) => {
      const y = 11 + i;
      const fresh = lt - (e.tp + 0.5) < 0.5;
      g.text(28, y, String(e.id), fresh ? "8" : "1");
      g.text(33, y, e.name, fresh ? "a" : "0");
      g.text(48, y, "+" + (e.id - 1040), "b");
    });
    // fan out tree
    g.hline(52, BUSX, 12, "─", "b");
    g.vline(BUSX, SUBS[0][3] + 2, SUBS[3][3] + 2, "│", "b");
    SUBS.forEach(([, , , y]) => g.hline(BUSX + 1, 74, y + 2, "─", "b"));
    g.set(BUSX, SUBS[0][3] + 2, "┌", "b"); g.set(BUSX, SUBS[3][3] + 2, "└", "b");
    g.set(BUSX, SUBS[1][3] + 2, "├", "b"); g.set(BUSX, SUBS[2][3] + 2, "├", "b");
    g.set(BUSX, 12, "┤", "b");
    // packets: publisher -> topic
    for (const e of events) {
      if (lt >= e.tp && lt < e.tp + 0.5) {
        const x = Math.round(19 + ((lt - e.tp) / 0.5) * 6);
        g.set(x, 12, "●", "9");
      }
      // topic -> subscribers (copies)
      const t0 = e.tp + 0.5;
      if (lt >= t0 && lt < t0 + FLY) {
        const f = (lt - t0) / FLY;
        SUBS.forEach(([, , co, y]) => {
          // path: 52..BUSX at row 12, then vertical to y+2, then to 74
          const ty = y + 2;
          const L1 = BUSX - 52, L2 = Math.abs(ty - 12), L3 = 74 - BUSX;
          let d = f * (L1 + L2 + L3), x, yy;
          if (d < L1) { x = 52 + d; yy = 12; } else if (d < L1 + L2) { x = BUSX; yy = 12 + Math.sign(ty - 12) * (d - L1); } else { x = BUSX + (d - L1 - L2); yy = ty; }
          g.set(Math.round(x), Math.round(yy), "●", co);
        });
      }
    }
    // subscribers
    let maxLag = 0;
    SUBS.forEach(([name, dur, co, y], s) => {
      const S = sched[s];
      const working = S.findIndex((q) => q.start <= lt && q.end > lt);
      const waiting = S.filter((q) => q.arrive <= lt && q.start > lt).length;
      const acked = S.filter((q) => q.end <= lt).length;
      maxLag = Math.max(maxLag, waiting);
      g.box(75, y, 24, 5, working >= 0 ? "heavy" : "round", working >= 0 ? co : "b");
      g.text(77, y, " " + name + " ", co);
      // inbox slots
      g.text(77, y + 1, "inbox", "1");
      for (let k = 0; k < 8; k++) g.set(83 + k * 2, y + 1, k < waiting ? "■" : "·", k < waiting ? (waiting > 3 ? "6" : co) : "2");
      if (working >= 0) {
        const q = S[working], f = clamp((lt - q.start) / dur);
        g.text(77, y + 2, "#" + events[working].id, "0");
        const W = 13, n = Math.round(f * W);
        for (let k = 0; k < W; k++) g.set(83 + k, y + 2, k < n ? "█" : "░", k < n ? co : "2");
      } else g.text(77, y + 2, "idle", "1");
      g.text(77, y + 3, "acked " + acked, "1");
      g.text(88, y + 3, "lag " + waiting, waiting > 3 ? "6" : waiting ? "a" : "4");
    });
    // header and footer
    g.text(1, 0, "event bus", "0");
    g.text(12, 0, "4 subscriptions, at-least-once", "1");
    g.text(1, rows - 2, "each subscriber gets its own copy and its own offset", "b");
    g.text(1, rows - 1, "slow consumers fall behind without blocking the others", "b");
    g.text(1, 20, "max lag", "1");
    g.text(9, 20, String(maxLag).padEnd(3), maxLag > 3 ? "6" : "4");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sequence-diagram":()=>{
/* sequence-diagram: participants with lifelines and a login flow's messages appearing in order. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "sequence-diagram",
  name: "Sequence Diagram",
  category: "explainers",
  note: "A login sequence diagram where requests and dashed replies draw across the lifelines one after another.",
  tags: ["sequence", "uml", "diagram", "api", "docs"],
  cols: 84, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#ffffff", "#56d4dd", "#484f58"]),
};

const PARTS = [["Browser", "3"], ["API", "6"], ["Auth", "5"], ["Database", "8"]];
const MSGS = [
  [0, 1, "POST /login", false], [1, 2, "verify(email, pw)", false], [2, 3, "SELECT * FROM users", false],
  [3, 2, "user row", true], [2, 2, "check hash", false], [2, 1, "jwt token", true], [1, 3, "INSERT session", false],
  [3, 1, "ok", true], [1, 0, "200 OK, set-cookie", true],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const PX = [10, 31, 52, 73];
  const STEP = 1.1, LOOP = MSGS.length * STEP + 2.5;
  const part = (x, y, name, co, on) => {
    const w = name.length + 4;
    g.box(x - Math.floor(w / 2), y, w, 3, on ? "heavy" : "light", on ? co : "1");
    g.text(x - Math.floor(w / 2) + 2, y + 1, name, "0");
  };
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const cur = Math.min(MSGS.length - 1, Math.floor(lt / STEP));
    const p = clamp((lt - cur * STEP) / 0.55);
    const done = lt > MSGS.length * STEP;
    const [af, at] = MSGS[cur];
    // lifelines
    PX.forEach((x, i) => {
      const on = !done && (i === af || i === at);
      for (let y = 3; y < rows - 3; y++) g.set(x, y, on ? "┃" : "┆", on ? PARTS[i][1] : "2");
    });
    PX.forEach((x, i) => { const on = !done && (i === af || i === at); part(x, 0, PARTS[i][0], PARTS[i][1], on); part(x, rows - 3, PARTS[i][0], PARTS[i][1], false); });
    for (let i = 0; i <= cur; i++) {
      const [f, to, label, dash] = MSGS[i];
      const y = 4 + i * 2;
      const active = i === cur && !done;
      const prog = i < cur || done ? 1 : p;
      const co = active ? "5" : dash ? "1" : "0";
      if (f === to) {
        // self call: a small loop to the right
        const x = PX[f];
        if (prog > 0.3) { g.text(x + 1, y, "──╮", co); g.text(x + 1, y + 1, "◀─╯", co); }
        g.text(x + 5, y, label, active ? "7" : "1");
        continue;
      }
      const x0 = PX[f], x1 = PX[to], dir = Math.sign(x1 - x0);
      const len = Math.abs(x1 - x0) - 1;
      const n = Math.round(len * prog);
      for (let k = 1; k <= n; k++) {
        const x = x0 + dir * k;
        g.set(x, y, dash ? "╌" : "─", co);
      }
      if (n >= 1) g.set(x0 + dir * n, y, dir > 0 ? "▶" : "◀", co);
      if (prog > 0.5) {
        const lx = Math.min(x0, x1) + Math.floor((Math.abs(x1 - x0) - label.length) / 2) + 1;
        g.text(lx, y - 1, label, active ? "7" : dash ? "1" : "0");
      }
      g.text(0, y, String(i + 1).padStart(2), active ? "5" : "9");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sort-race":()=>{
/* sort-race: bubble sort and quicksort side by side on the same shuffled bars, counting comparisons and swaps. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "sort-race",
  name: "Bubble vs Quick Sort",
  category: "explainers",
  note: "Bubble sort and quicksort race on the same shuffled bars, highlighting each comparison, swap and pivot, so quicksort finishes and waits while bubble sort is still carrying large values to the end.",
  tags: ["sorting", "algorithm", "education", "diagram", "computer-science", "readme"],
  cols: 100, rows: 26, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681", "#4d6a8a"]),
};

const N = 22, H = 18;

function bubble(a0) {
  const a = a0.slice(), ops = [];
  let cmp = 0, sw = 0;
  for (let end = N - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      cmp++;
      const s = a[i] > a[i + 1];
      if (s) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; sw++; swapped = true; }
      ops.push({ a: a.slice(), hi: [i, i + 1], swap: s, sorted: N - end, cmp, sw });
    }
    if (!swapped) break;
  }
  ops.push({ a: a.slice(), hi: [], swap: false, sorted: N, cmp, sw, done: true });
  return ops;
}
function quick(a0) {
  const a = a0.slice(), ops = [], fixed = new Set();
  let cmp = 0, sw = 0;
  const rec = (lo, hi) => {
    if (lo > hi) return;
    if (lo === hi) { fixed.add(lo); return; }
    const p = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      cmp++;
      const s = a[j] < p;
      if (s) { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; sw++; } i++; }
      ops.push({ a: a.slice(), hi: [j, i], pivot: hi, range: [lo, hi], swap: s && i - 1 !== j, fixed: new Set(fixed), cmp, sw });
    }
    [a[i], a[hi]] = [a[hi], a[i]]; sw++;
    fixed.add(i);
    ops.push({ a: a.slice(), hi: [i], pivot: i, range: [lo, hi], swap: true, fixed: new Set(fixed), cmp, sw });
    rec(lo, i - 1); rec(i + 1, hi);
  };
  rec(0, N - 1);
  for (let k = 0; k < N; k++) fixed.add(k);
  ops.push({ a: a.slice(), hi: [], fixed: new Set(fixed), cmp, sw, done: true });
  return ops;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const SEEDS = [3, 17, 29];
  const RACES = SEEDS.map((sd) => {
    const r = rng(sd), a = Array.from({ length: N }, (_, i) => i + 1);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    const b = bubble(a), q = quick(a);
    return { b, q, len: b.length };
  });
  const RATE = 26, HOLD = 2.5;
  const durs = RACES.map((R) => R.len / RATE + HOLD);
  const LOOP = durs.reduce((x, y) => x + y, 0);
  const drawPanel = (x0, title, op, kind, steps, total) => {
    const W = 48;
    g.box(x0, 1, W, rows - 2, op.done ? "heavy" : "round", op.done ? "4" : "b");
    g.text(x0 + 2, 1, " " + title + " ", "0");
    g.text(x0 + W - 14, 1, kind === "b" ? " O(n^2) " : " O(n log n) ", "1");
    const base = 2 + H;
    for (let i = 0; i < N; i++) {
      const v = op.a[i];
      const h = Math.round((v / N) * (H - 1)) + 1;
      let co = "c";
      if (kind === "b" && i >= N - op.sorted) co = "4";
      if (kind === "q") {
        if (op.fixed && op.fixed.has(i)) co = "4";
        else if (op.range && i >= op.range[0] && i <= op.range[1]) co = "3";
      }
      if (op.done) co = "4";
      if (!op.done && op.hi.includes(i)) co = op.swap ? "5" : "a";
      if (!op.done && kind === "q" && i === op.pivot) co = "7";
      const x = x0 + 2 + i * 2;
      for (let k = 0; k < h; k++) g.set(x, base - k, "█", co);
    }
    g.text(x0 + 2, rows - 4, "compares " + String(op.cmp).padStart(3), "0");
    g.text(x0 + 18, rows - 4, "swaps " + String(op.sw).padStart(3), "0");
    g.text(x0 + 2, rows - 3, op.done ? "✓ sorted in " + steps + " steps" : "step " + steps + " / " + total, op.done ? "4" : "1");
  };
  return (t) => {
    g.clear();
    let lt = t % LOOP, ri = 0;
    while (lt >= durs[ri]) { lt -= durs[ri]; ri++; }
    const R = RACES[ri];
    const step = Math.floor(lt * RATE);
    const bi = Math.min(R.b.length - 1, step), qi = Math.min(R.q.length - 1, step);
    drawPanel(1, "bubble sort", R.b[bi], "b", bi + 1, R.b.length);
    drawPanel(51, "quicksort", R.q[qi], "q", qi + 1, R.q.length);
    g.text(1, 0, "sorting race  " + N + " values, same shuffle", "0");
    g.text(48, 0, "■", "a"); g.text(50, 0, "compare", "1");
    g.text(59, 0, "■", "5"); g.text(61, 0, "swap", "1");
    g.text(67, 0, "■", "7"); g.text(69, 0, "pivot", "1");
    g.text(76, 0, "■", "4"); g.text(78, 0, "in place", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"state-machine":()=>{
/* state-machine: a fetch state machine whose active state moves along labelled transitions. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "state-machine",
  name: "State Machine",
  category: "explainers",
  note: "A data fetching state machine where the active state lights up and a token runs each labelled transition, through errors and retries.",
  tags: ["state-machine", "fsm", "diagram", "frontend", "docs"],
  cols: 80, rows: 25, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ff7b72", "#ffa657", "#d2a8ff", "#ffffff", "#6e7681"]),
};

const CORNER = { RD: "╮", RU: "╯", LD: "╭", LU: "╰", DR: "╰", DL: "╯", UR: "╭", UL: "╮" };
const HEAD = { R: "▶", L: "◀", D: "▼", U: "▲" };
const dirOf = (a, b) => (b[0] > a[0] ? "R" : b[0] < a[0] ? "L" : b[1] > a[1] ? "D" : "U");
function cellsOf(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = out[out.length - 1];
    const [tx, ty] = pts[i];
    while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); }
  }
  return out;
}

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const S = {
    idle: [2, 10, 14, "idle", "1"],
    loading: [28, 10, 16, "loading", "3"],
    ready: [58, 4, 16, "ready", "4"],
    error: [58, 17, 16, "error", "5"],
    retrying: [28, 17, 16, "retrying", "6"],
  };
  const T = {
    fetch: [cellsOf([[16, 11], [27, 11]]), "FETCH", 19, 10],
    success: [cellsOf([[44, 11], [51, 11], [51, 5], [57, 5]]), "RESOLVE", 43, 8],
    fail: [cellsOf([[51, 12], [51, 15], [65, 15], [65, 16]]), "REJECT", 53, 14],
    retry: [cellsOf([[57, 18], [44, 18]]), "RETRY", 48, 17],
    again: [cellsOf([[36, 16], [36, 13]]), "after 2s", 38, 14],
    reset: [cellsOf([[66, 3], [66, 1], [9, 1], [9, 9]]), "INVALIDATE", 30, 0],
  };
  const RUN = [["fetch", "loading"], ["success", "ready"], ["reset", "idle"], ["fetch", "loading"], ["fail", "error"], ["retry", "retrying"], ["again", "loading"], ["success", "ready"], ["reset", "idle"]];
  const MOVE = 0.8, STAY = 1.1, SLOT = MOVE + STAY, LOOP = RUN.length * SLOT;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const i = Math.floor(lt / SLOT), st = Math.max(0, lt - i * SLOT);
    const moving = st < MOVE;
    const prevState = i ? RUN[i - 1][1] : "idle";
    const state = moving ? prevState : RUN[i][1];
    const edge = moving ? RUN[i][0] : null;
    for (const [k, [cells, label, lx, ly]] of Object.entries(T)) {
      const on = k === edge;
      const co = on ? "6" : "9";
      for (let n = 0; n < cells.length; n++) {
        const [x, y] = cells[n];
        if (n === cells.length - 1) { g.set(x, y, HEAD[dirOf(cells[n - 1], cells[n])], on ? "6" : "1"); continue; }
        const din = n ? dirOf(cells[n - 1], cells[n]) : dirOf(cells[n], cells[n + 1]);
        const dout = dirOf(cells[n], cells[n + 1]);
        g.set(x, y, din === dout ? (din === "R" || din === "L" ? "─" : "│") : CORNER[din + dout], co);
      }
      g.text(lx, ly, label, on ? "8" : "1");
    }
    g.set(51, 11, "┤", edge === "success" || edge === "fail" ? "6" : "9");
    for (const [k, [x, y, w, label, co]] of Object.entries(S)) {
      const on = k === state;
      g.box(x, y, w, 3, on ? "double" : "round", on ? co : "1");
      g.text(x + Math.floor((w - label.length) / 2), y + 1, label, on ? "8" : "0");
      if (on) { g.set(x + 2, y + 1, "●", co); }
    }
    if (moving) {
      const cells = T[edge][0];
      const k = Math.min(cells.length - 1, Math.floor((st / MOVE) * cells.length));
      if (k > 0) g.set(cells[k - 1][0], cells[k - 1][1], "•", "6");
      g.set(cells[k][0], cells[k][1], "●", "8");
    }
    // context panel
    const attempts = i >= 4 && i < 8 ? (i >= 6 ? 2 : 1) : i >= 8 ? 0 : (i >= 1 && i < 3 ? 1 : 0);
    g.hline(0, cols - 1, rows - 3, "─", "2");
    g.text(1, rows - 2, "state", "1");
    g.text(7, rows - 2, state, S[state][4] === "1" ? "0" : S[state][4]);
    g.text(18, rows - 2, "event", "1");
    g.text(24, rows - 2, moving ? T[edge][1] : "-", moving ? "6" : "1");
    g.text(38, rows - 2, "attempts", "1");
    g.text(47, rows - 2, String(attempts), "0");
    g.text(52, rows - 2, "data", "1");
    g.text(57, rows - 2, state === "ready" ? "{ items: 24 }" : state === "error" ? "503 timeout" : "null", state === "ready" ? "4" : state === "error" ? "5" : "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tcp-handshake":()=>{
/* tcp-handshake: a ladder diagram of a TCP connection, three-way handshake, data and teardown, with socket states. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "tcp-handshake",
  name: "TCP Handshake Ladder",
  category: "explainers",
  note: "A packet ladder diagram where SYN, SYN-ACK and ACK step down between client and server, followed by a request, its reply and the four-way close, with each socket state logged as it changes.",
  tags: ["tcp", "networking", "handshake", "diagram", "protocol", "docs"],
  cols: 100, rows: 39, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

// dir (+1 client->server), label, client state, server state, phase
const MSGS = [
  [1, "SYN  seq=1000", "SYN_SENT", "SYN_RCVD", 0],
  [-1, "SYN+ACK  seq=5000 ack=1001", "ESTABLISHED", "", 0],
  [1, "ACK  ack=5001", "", "ESTABLISHED", 0],
  [1, "PSH  len=420  GET /index", "", "", 1],
  [-1, "ACK+PSH  len=1380  200 OK", "", "", 1],
  [1, "ACK  ack=6381", "", "", 1],
  [1, "FIN  seq=1421", "FIN_WAIT_1", "CLOSE_WAIT", 2],
  [-1, "ACK  ack=1422", "FIN_WAIT_2", "", 2],
  [-1, "FIN  seq=6381", "", "LAST_ACK", 2],
  [1, "ACK  ack=6382", "TIME_WAIT", "CLOSED", 2],
];
const PHASES = [["handshake", "3"], ["data", "4"], ["close", "5"]];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CX = 24, SX = 74, Y0 = 6, DY = 3;
  const N = MSGS.length, STEP = 1.35, TRAVEL = 0.9, LOOP = N * STEP + 3.5;
  const mid = (CX + SX) >> 1;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const cur = Math.min(N, Math.floor(lt / STEP));
    // header boxes
    g.box(CX - 11, 0, 23, 4, "round", "3");
    g.text(CX - 9, 1, "client", "0");
    g.text(CX - 9, 2, "10.0.0.5:51344", "1");
    g.box(SX - 11, 0, 23, 4, "round", "7");
    g.text(SX - 9, 1, "server", "0");
    g.text(SX - 9, 2, "10.0.0.9:443", "1");
    g.set(CX, 3, "┬", "3"); g.set(SX, 3, "┬", "7");
    g.vline(CX, 4, rows - 3, "│", "b");
    g.vline(SX, 4, rows - 3, "│", "b");
    g.text(1, 4, "state", "b"); g.text(SX + 3, 4, "state", "b");
    // current states (final) as a footer
    let cs = "CLOSED", ss = "LISTEN";
    for (let i = 0; i < N; i++) {
      const y = Y0 + i * DY;
      const [dir, label, cst, sst, ph] = MSGS[i];
      if (i > cur) break;
      const started = i < cur ? 1 : clamp((lt - i * STEP) / TRAVEL);
      if (i === cur && lt - i * STEP < 0) continue;
      const pc = PHASES[ph][1];
      const active = i === cur;
      const xa = dir > 0 ? CX : SX, xb = dir > 0 ? SX : CX;
      const span = Math.abs(xb - xa) - 1;
      const n = Math.round(started * span);
      for (let k = 1; k <= n; k++) {
        const x = xa + dir * k;
        let ch, yy;
        if (dir > 0) {
          if (x < mid) { ch = "─"; yy = y + 1; } else if (x === mid) { g.set(x, y + 1, "╮", pc); ch = "╰"; yy = y + 2; } else { ch = "─"; yy = y + 2; }
        } else {
          if (x > mid) { ch = "─"; yy = y + 1; } else if (x === mid) { g.set(x, y + 1, "╭", pc); ch = "╯"; yy = y + 2; } else { ch = "─"; yy = y + 2; }
        }
        g.set(x, yy, ch, active ? pc : "1");
        if (k === n && started < 1) g.set(x, yy, "●", "8");
      }
      if (started >= 1) g.set(xb - dir, y + 2, dir > 0 ? "▶" : "◀", pc);
      // label
      const lx = mid - (label.length >> 1);
      const lit = started > 0.15;
      if (lit) {
        const [kind, ...rest] = label.split("  ");
        g.text(lx, y, kind, active ? "8" : pc);
        g.text(lx + kind.length + 2, y, rest.join("  "), active ? "0" : "1");
      }
      // state changes: sender on send, receiver on arrival
      const sendSt = dir > 0 ? cst : sst, recvSt = dir > 0 ? sst : cst;
      const put = (side, st, yy, on) => {
        if (!st) return;
        if (side === "c") g.text(CX - 2 - st.length, yy, st, on ? "a" : "1");
        else g.text(SX + 3, yy, st, on ? "a" : "1");
      };
      const sendSide = dir > 0 ? "c" : "s", recvSide = dir > 0 ? "s" : "c";
      put(sendSide, sendSt, y + 1, active && started < 1);
      if (sendSt) { if (sendSide === "c") cs = sendSt; else ss = sendSt; }
      if (started >= 1) {
        put(recvSide, recvSt, y + 2, active);
        if (recvSt) { if (recvSide === "c") cs = recvSt; else ss = recvSt; }
        g.set(xb, y + 2, "┤", pc);
        if (recvSide === "c") g.set(xb, y + 2, "├", pc);
      }
      g.set(xa, y + 1, dir > 0 ? "├" : "┤", pc);
    }
    // phase brackets
    PHASES.forEach(([name, co], p) => {
      const ids = MSGS.map((m, i) => (m[4] === p ? i : -1)).filter((i) => i >= 0);
      const first = ids[0], last = ids[ids.length - 1];
      if (first > cur) return;
      const y0 = Y0 + first * DY, y1 = Y0 + Math.min(last, cur) * DY + 2;
      g.vline(89, y0, y1, "│", co);
      g.set(89, y0, "┐", co); g.set(89, y1, last <= cur ? "┘" : "│", co);
      g.text(91, y0, name, co);
    });
    // footer
    const fy = rows - 2;
    g.hline(0, cols - 1, fy, "─", "2");
    g.text(1, rows - 1, "client", "1"); g.text(8, rows - 1, cs.padEnd(12), cs === "ESTABLISHED" ? "4" : "0");
    g.text(23, rows - 1, "server", "1"); g.text(30, rows - 1, ss.padEnd(12), ss === "ESTABLISHED" ? "4" : "0");
    const rtt = 18 + ((cur * 7) % 5);
    g.text(46, rows - 1, "rtt " + rtt + " ms   window 64 KiB   mss 1460", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"timeline":()=>{
/* timeline: a horizontal timeline whose moving marker reveals milestones above and below the line. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "timeline",
  name: "Timeline",
  category: "explainers",
  note: "A horizontal company timeline where a moving marker reveals each milestone, labels popping up above and below the line.",
  tags: ["timeline", "history", "roadmap", "diagram", "about"],
  cols: 96, rows: 17, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#d2a8ff", "#f778ba", "#f2cc60", "#56d4dd", "#ffffff", "#6e7681"]),
};

const MS = [
  ["2019", "Founded", "first commit", "3"], ["2020", "Seed round", "$1.2M raised", "4"], ["2020", "v1.0 ships", "public launch", "5"],
  ["2021", "10k users", "word of mouth", "6"], ["2022", "Series A", "$8M raised", "7"], ["2023", "Mobile apps", "phone and tablet", "8"],
  ["2024", "100k users", "in 90 countries", "9"], ["2025", "v3.0", "rebuilt engine", "3"],
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const AY = 8, X0 = 4, X1 = cols - 5;
  const mx = (i) => Math.round(X0 + 4 + (i / (MS.length - 1)) * (X1 - X0 - 8));
  return (t) => {
    g.clear();
    const LOOP = 12, lt = t % LOOP;
    const p = clamp(lt / 9.5);
    const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const fade = clamp((lt - 11.3) / 0.6);
    const head = X0 + ease * (X1 - X0);
    // axis: travelled part bright
    for (let x = X0; x <= X1; x++) g.set(x, AY, x <= head ? "━" : "─", x <= head && fade < 0.5 ? "a" : "2");
    g.set(X1 + 1, AY, "▶", "2");
    // year ticks
    MS.forEach(([yr, title, sub, co], i) => {
      const x = mx(i);
      const passed = head >= x && fade < 0.5;
      const age = (head - x) / 3;
      g.set(x, AY, passed ? "●" : "○", passed ? co : "b");
      const up = i % 2 === 0;
      if (!passed) return;
      const grow = clamp(age);
      if (grow > 0.2) g.set(x, up ? AY - 1 : AY + 1, "│", co);
      if (grow >= 0.5) {
        const by = up ? AY - 6 : AY + 2;
        const w = Math.max(title.length, sub.length) + 4;
        const bx = Math.max(0, Math.min(cols - w, x - Math.floor(w / 2)));
        g.box(bx, by, w, 5, "round", grow >= 1 ? co : "b");
        g.set(x, up ? by + 4 : by, up ? "┬" : "┴", co);
        g.text(bx + 2, by + 1, yr, "1");
        g.text(bx + 2, by + 2, title, grow >= 1 ? "0" : "1");
        g.text(bx + 2, by + 3, sub, "1");
      }
    });
    // moving marker
    if (fade < 0.5 && p < 1) {
      g.set(Math.round(head), AY, "◆", "a");
      g.set(Math.round(head) - 1, AY, "━", "b");
    }
    g.text(1, 0, "Our story", "0");
    g.text(cols - 14, rows - 1, "2019 to today", "1");
    const reached = MS.filter((_, i) => head >= mx(i) && fade < 0.5).length;
    g.text(1, rows - 1, reached + " of " + MS.length + " milestones", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"token-bucket":()=>{
/* token-bucket: a rate limiter bucket refilling at a steady rate, spending a token per request and rejecting a burst. */
const { Grid, palette, clamp, rng }=lib_kit;

const meta = {
  slug: "token-bucket",
  name: "Token Bucket Limiter",
  category: "explainers",
  note: "A token bucket rate limiter where tokens drip in at a fixed rate, each request spends one on its way to the API, and a sudden burst drains the bucket so the overflow is turned away with 429s.",
  tags: ["rate-limit", "api", "algorithm", "diagram", "backend", "docs"],
  cols: 96, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const CAP = 15, RATE = 2, LOOP = 24, IN = 0.9, OUT = 0.7;
  const r = rng(5);
  const reqs = [];
  for (let ts = 0.3; ts < LOOP - 6; ) {
    const burst = ts > 6 && ts < 9.5;
    reqs.push({ ts });
    ts += burst ? 0.09 + r() * 0.06 : 0.55 + r() * 0.6;
  }
  // simulate the bucket
  let tok = CAP, last = 0;
  const hist = [];
  const HS = 0.1;
  let hi = 0;
  const sample = (upto) => { while (hi * HS <= upto) { hist.push(Math.min(CAP, tok + RATE * (hi * HS - last))); hi++; } };
  for (const q of reqs) {
    q.tg = q.ts + IN;
    sample(q.tg - 1e-6);
    tok = Math.min(CAP, tok + RATE * (q.tg - last)); last = q.tg;
    q.ok = tok >= 1;
    if (q.ok) tok -= 1;
    q.after = tok;
  }
  sample(LOOP);
  const tokensAt = (lt) => hist[Math.min(hist.length - 1, Math.floor(lt / HS))];
  const GX = 30, BX = 36, BW = 19, BY = 6, BH = 12;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const tokens = tokensAt(lt);
    const whole = Math.floor(tokens + 1e-6);
    // incoming lane
    g.box(1, 13, 12, 5, "round", "3");
    g.text(3, 14, "clients", "0");
    const rps = reqs.filter((q) => q.ts <= lt && q.ts > lt - 1).length;
    g.text(3, 15, rps + " req/s", rps > 4 ? "5" : "1");
    g.hline(13, BX - 2, 15, "─", "b");
    // pass lane to the API, reject lane down
    g.hline(BX + BW + 1, 79, 15, "─", "b");
    g.box(80, 13, 15, 5, "round", "4");
    g.text(82, 14, "API", "0");
    g.vline(GX, 16, 22, "│", "b");
    g.box(GX - 7, 23, 15, 3, "round", "6");
    g.text(GX - 5, 24, "429 limited", "6");
    // bucket
    g.text(BX + 6, 2, "refill", "1");
    g.text(BX + 6, 3, RATE + " per s", "0");
    g.text(BX + 8, 4, "┬", "9");
    g.vline(BX, BY, BY + BH, "│", "9");
    g.vline(BX + BW, BY, BY + BH, "│", "9");
    g.hline(BX + 1, BX + BW - 1, BY + BH, "─", "9");
    g.set(BX, BY + BH, "└", "9"); g.set(BX + BW, BY + BH, "┘", "9");
    g.set(BX - 1, BY, "─", "9"); g.set(BX + BW + 1, BY, "─", "9");
    // tokens stacked, 5 per row, 3 rows, drawn bottom up
    for (let i = 0; i < CAP; i++) {
      const row = Math.floor(i / 5), col = i % 5;
      const x = BX + 2 + col * 3 + (row % 2), y = BY + BH - 2 - row * 3;
      if (i < whole) { g.text(x, y, "●", "a"); }
      else g.text(x, y, "·", "2");
    }
    // falling token from the tap when not full
    if (tokens < CAP - 0.01) {
      const f = (lt * RATE) % 1;
      const topRow = Math.floor(whole / 5);
      const floorY = BY + BH - 2 - topRow * 3;
      const y = Math.round(5 + f * (floorY - 5));
      g.set(BX + 8, y, "●", "a");
    }
    g.text(BX + 2, BY + BH + 1, "tokens " + String(whole).padStart(2) + " / " + CAP, whole === 0 ? "6" : "0");
    // gate glyph
    // requests in flight
    let allowed = 0, limited = 0;
    const recent = [];
    for (const q of reqs) {
      if (q.ts > lt) break;
      const age = lt - q.tg;
      if (lt < q.tg) {
        const x = Math.round(13 + ((lt - q.ts) / IN) * (GX - 13));
        g.set(x, 15, "▶", "3");
      } else if (q.ok) {
        allowed++; recent.push(q);
        if (age < OUT) { const x = Math.round(BX + BW + 1 + (age / OUT) * (79 - BX - BW - 1)); g.set(x, 15, "▶", "4"); }
        if (age < 0.25) g.set(BX + 8, BY + 1, "↑", "a");
      } else {
        limited++; recent.push(q);
        if (age < OUT) { const y = Math.round(16 + (age / OUT) * 6); g.set(GX, y, "▼", "6"); }
      }
    }
    // gate
    const lastQ = recent[recent.length - 1];
    const gc = lastQ && lt - lastQ.tg < 0.3 ? (lastQ.ok ? "4" : "6") : "b";
    g.text(GX - 1, 14, "┌┐", gc); g.text(GX - 1, 15, "┤├", gc); g.text(GX - 1, 16, "└┘", gc);
    g.hline(GX + 1, BX - 1, 15, "─", "b");
    g.set(BX, 15, "┼", "9");
    g.set(BX + BW, 15, "┼", "9");
    // stats panel
    g.box(62, 1, 33, 10, "round", "b");
    g.text(64, 1, " limiter ", "0");
    g.text(64, 3, "capacity", "1"); g.text(76, 3, CAP + " tokens", "0");
    g.text(64, 4, "refill", "1"); g.text(76, 4, RATE + " tokens/s", "0");
    g.text(64, 6, "allowed", "1"); g.text(76, 6, String(allowed), "4");
    g.text(64, 7, "limited", "1"); g.text(76, 7, String(limited), limited ? "6" : "1");
    g.text(64, 9, "last 20", "1");
    recent.slice(-20).forEach((q, i) => g.set(72 + i, 9, q.ok ? "✓" : "✗", q.ok ? "4" : "6"));
    // token history chart
    g.text(62, 20, "tokens over time", "1");
    for (let c = 0; c < 32; c++) {
      const tt = lt - (31 - c) * 0.3;
      const v = tokensAt(((tt % LOOP) + LOOP) % LOOP) / CAP;
      const h = v * 4;
      for (let k = 0; k < 4; k++) {
        const vv = h - k;
        const ch = vv >= 1 ? "█" : vv > 0.5 ? "▄" : vv > 0.05 ? "▁" : null;
        if (ch) g.set(62 + c, 25 - k, ch, v < 0.15 ? "6" : "a");
      }
    }
    g.hline(62, 93, 26, "─", "2");
    const burst = lt > 6 && lt < 9.8;
    g.text(1, 0, "rate limiter", "0");
    g.text(15, 0, burst ? "● burst incoming" : "● normal traffic", burst ? "5" : "4");
    g.text(1, rows - 1, "Retry-After: 1", "b");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"trace-spans":()=>{
/* trace-spans: a distributed trace waterfall whose nested spans grow as the request runs, then a slow failing trace with a retry. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "trace-spans",
  name: "Trace Span Waterfall",
  category: "explainers",
  note: "A distributed tracing waterfall where nested spans for each service grow along a millisecond axis as a checkout request runs, followed by a slower trace whose payment call times out and retries.",
  tags: ["tracing", "observability", "microservices", "diagram", "dashboard", "latency"],
  cols: 104, rows: 21, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#79c0ff", "#7ee787", "#ffa657", "#ff7b72", "#d2a8ff", "#ffffff", "#56d4dd", "#f2cc60", "#6e7681"]),
};

const SVC = { gateway: "3", auth: "7", cart: "9", db: "a", pricing: "4", cache: "b", tax: "4", payments: "5", "bank-gw": "5", orders: "9" };
// depth, service, op, start, dur, error
const TRACES = [
  { id: "7f3a9c1e", route: "POST /checkout", total: 420, spans: [
    [0, "gateway", "POST /checkout", 0, 420], [1, "auth", "verify token", 6, 28], [1, "cart", "load cart", 38, 74],
    [2, "db", "SELECT cart_items", 44, 52], [1, "pricing", "compute totals", 116, 88], [2, "cache", "GET rates", 120, 6],
    [2, "tax", "calc tax", 130, 66], [1, "payments", "charge card", 210, 180], [2, "bank-gw", "POST /authorize", 222, 150],
    [1, "orders", "create order", 394, 18], [2, "db", "INSERT orders", 397, 12],
  ] },
  { id: "c41b07d2", route: "POST /checkout", total: 1640, spans: [
    [0, "gateway", "POST /checkout", 0, 1640], [1, "auth", "verify token", 8, 26], [1, "cart", "load cart", 40, 70],
    [2, "db", "SELECT cart_items", 46, 50], [1, "pricing", "compute totals", 114, 92], [2, "cache", "GET rates", 118, 5],
    [1, "payments", "charge card", 210, 1380], [2, "bank-gw", "POST /authorize", 220, 1000, true], [2, "bank-gw", "retry 1", 1236, 330],
    [1, "orders", "create order", 1600, 22], [2, "db", "INSERT orders", 1604, 14],
  ] },
];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const NX = 1, BX = 38, BWID = cols - BX - 9;
  const RUN = 4.5, HOLD = 4.5, PER = RUN + HOLD, LOOP = PER * TRACES.length;
  return (t) => {
    g.clear();
    const lt = t % LOOP;
    const ti = Math.floor(lt / PER), tt = lt - ti * PER;
    const T = TRACES[ti];
    const ph = clamp(tt / RUN) * T.total;
    const running = tt < RUN;
    const scale = BWID / T.total;
    const anyErr = T.spans.some((s) => s[5] && ph >= s[3] + s[4]);
    // header
    g.text(1, 0, "trace " + T.id, "0");
    g.text(17, 0, T.route, "1");
    g.text(34, 0, T.spans.length + " spans, " + new Set(T.spans.map((s) => s[1])).size + " services", "b");
    const dur = Math.round(ph) + " ms";
    g.text(cols - 16, 0, running ? "● " + dur : (anyErr ? "! " : "✓ ") + T.total + " ms", running ? "a" : anyErr ? "5" : "4");
    // axis
    const step = T.total > 1000 ? 400 : 100;
    g.hline(BX, BX + BWID, 2, "─", "2");
    for (let ms = 0; ms <= T.total; ms += step) {
      const x = BX + Math.round(ms * scale);
      g.set(x, 2, "┬", "b");
      g.text(Math.min(x, cols - 6), 1, ms + "ms", "1");
    }
    g.text(NX, 1, "service  operation", "1");
    // spans
    T.spans.forEach(([d, svc, op, st, du, err], i) => {
      const y = 3 + i;
      const started = ph >= st;
      const co = SVC[svc];
      const tree = d === 0 ? "" : "  ".repeat(d - 1) + (T.spans.slice(i + 1).some((s) => s[0] === d) && T.spans.slice(i + 1).find((s) => s[0] <= d)[0] === d ? "├ " : "└ ");
      g.text(NX, y, tree, "2");
      const nx = NX + tree.length;
      g.text(nx, y, svc, started ? co : "2");
      g.text(nx + svc.length + 1, y, op.slice(0, BX - 2 - nx - svc.length - 1), started ? "0" : "2");
      if (!started) return;
      const len = Math.min(ph - st, du);
      const x0 = BX + Math.round(st * scale);
      const w = Math.max(1, Math.round(len * scale));
      const doneSpan = ph >= st + du;
      for (let k = 0; k < w; k++) g.set(x0 + k, y, doneSpan ? "█" : "▓", err && doneSpan ? "6" : co);
      if (doneSpan) {
        const lab = du + "ms" + (err ? " timeout" : "");
        const lx = x0 + w + 1;
        if (lx + lab.length < cols) g.text(lx, y, lab, err ? "6" : "1");
        else g.text(x0 - lab.length - 1, y, lab, err ? "6" : "1");
      }
    });
    // playhead
    if (running) {
      const px = BX + Math.round(ph * scale);
      for (let y = 3; y < 3 + T.spans.length; y++) if (g.get(px, y) === " ") g.set(px, y, "┊", "a");
    }
    // detail panel
    const DY = 3 + T.spans.length + 1;
    g.box(0, DY, cols, rows - DY, "round", "b");
    if (running) {
      g.text(2, DY, " live ", "a");
      const open = T.spans.filter((s) => ph >= s[3] && ph < s[3] + s[4]);
      g.text(2, DY + 1, "in flight:", "1");
      let x = 13;
      open.forEach((s) => { const lab = s[1] + " " + s[2]; if (x + lab.length < cols - 2) { g.text(x, DY + 1, lab, SVC[s[1]]); x += lab.length + 3; } });
      g.text(2, DY + 2, "collected " + T.spans.filter((s) => ph >= s[3] + s[4]).length + " of " + T.spans.length + " spans", "1");
    } else {
      // cycle through spans, highlight the slowest leaf
      const leafs = T.spans.map((s, i) => [s, i]).filter(([s]) => s[0] > 0);
      const [s, i] = leafs[Math.floor((tt - RUN) / 0.9) % leafs.length];
      const y = 3 + i;
      g.set(0, y, "▶", "8");
      g.text(2, DY, " span ", "0");
      g.text(2, DY + 1, s[1] + "  " + s[2], SVC[s[1]]);
      g.text(2, DY + 2, "start +" + s[3] + "ms   duration " + s[4] + "ms   " + Math.round((s[4] / T.total) * 100) + "% of trace", "1");
      g.text(2, DY + 3, s[5] ? "status ERROR  deadline exceeded after 1000ms" : "status OK", s[5] ? "6" : "4");
      g.text(60, DY + 1, "trace_id " + T.id, "b");
      g.text(60, DY + 2, "span_id " + (0x3e9a + i * 4093).toString(16), "b");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"venn-diagram":()=>{
/* venn-diagram: three overlapping round circles with each region highlighting in turn. */
const { Grid, palette, TAU, clamp }=lib_kit;

const meta = {
  slug: "venn-diagram",
  name: "Venn Diagram",
  category: "explainers",
  note: "Three overlapping circles, corrected to stay round, with each region and overlap lighting up in turn and naming what lives there.",
  tags: ["venn", "sets", "diagram", "overlap", "slides"],
  cols: 84, rows: 28, fps: 20,
  palette: palette([
    "#e6edf3", "#8b949e", "#30363d",
    "#24527f", "#79c0ff",          // A blue
    "#22592f", "#7ee787",          // B green
    "#6e4219", "#ffa657",          // C orange
    "#22605c", "#56d4dd",          // A+B teal
    "#523a72", "#d2a8ff",          // A+C purple
    "#5e5618", "#f2cc60",          // B+C yellow
    "#6e5e5e", "#ffffff",          // all
  ]),
};

const SETS = [["Design", "4"], ["Code", "6"], ["Data", "8"]];
// region mask -> [dim key, bright key, label]
const REGION = {
  1: ["3", "4", "Design only", "brand, layout, type"], 2: ["5", "6", "Code only", "apps, tooling"], 4: ["7", "8", "Data only", "reports, pipelines"],
  3: ["9", "a", "Design + Code", "front end, prototypes"], 5: ["b", "c", "Design + Data", "dashboards, charts"],
  6: ["d", "e", "Code + Data", "machine learning"], 7: ["f", "g", "All three", "the sweet spot"],
};
const ORDER = [1, 3, 2, 6, 4, 5, 7];

const makeArtwork = function create() {
  const { cols, rows } = meta;
  const g = new Grid(cols, rows);
  const R = 8.6;
  const C = [[24, 9.5], [38, 9.5], [31, 16.5]].map(([x, y]) => [x, y]);
  // circle centres in "square" units: x is halved
  const CS = C.map(([x, y]) => [x / 2, y]);
  const mask = new Uint8Array(cols * rows), edge = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < 60; x++) {
    let m = 0, e = 0;
    CS.forEach(([cx, cy], i) => {
      const d = Math.hypot((x + 0.5) / 2 - cx, y + 0.5 - cy);
      if (d < R) m |= 1 << i;
      if (Math.abs(d - R) < 0.42) e |= 1 << i;
    });
    mask[x + y * cols] = m; edge[x + y * cols] = e;
  }
  return (t) => {
    g.clear();
    const STEP = 1.8;
    const k = Math.floor(t / STEP) % ORDER.length;
    const active = ORDER[k];
    const pulse = clamp(((t % STEP) / STEP) * 4);
    for (let y = 0; y < rows; y++) for (let x = 0; x < 60; x++) {
      const i = x + y * cols, m = mask[i];
      if (edge[i]) {
        const which = edge[i] & 1 ? 0 : edge[i] & 2 ? 1 : 2;
        g.set(x, y, "•", SETS[which][1]);
        continue;
      }
      if (!m) continue;
      const [dim, hi] = REGION[m];
      if (m === active) g.set(x, y, pulse < 1 && (x + y) % 2 ? "▓" : "█", hi);
      else g.set(x, y, "▒", dim);
    }
    // set labels outside the circles
    g.text(6, 2, "Design", "4");
    g.text(50, 2, "Code", "6");
    g.text(41, 26, "Data", "8");
    // label inside the active region at its centroid
    let sx = 0, sy = 0, n = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < 60; x++) if (mask[x + y * cols] === active && !edge[x + y * cols]) { sx += x; sy += y; n++; }
    if (n) g.set(Math.round(sx / n), Math.round(sy / n), "●", "g");
    // side panel
    const lx = 62;
    g.text(lx, 2, "Skills overlap", "0");
    g.hline(lx, cols - 2, 3, "─", "2");
    ORDER.forEach((m, j) => {
      const on = m === active;
      const y = 5 + j * 2;
      g.text(lx, y, "■", REGION[m][1]);
      g.text(lx + 2, y, REGION[m][2], on ? "0" : "1");
      if (on) g.text(lx - 2, y, "►", REGION[m][1]);
    });
    g.text(lx, 20, REGION[active][2], REGION[active][1]);
    g.text(lx, 21, REGION[active][3], "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
