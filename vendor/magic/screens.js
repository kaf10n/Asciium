// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"api-request-inspector":()=>{
/* api-request-inspector: a live network panel where API calls stream in with method, status, latency and a waterfall. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "api-request-inspector",
  name: "API Request Inspector",
  category: "screens",
  note: "A request inspector where API calls stream in with method, path, status and timing bars, and one is opened to show its headers.",
  tags: ["api", "network", "http", "developer", "inspector", "dashboard"],
  cols: 100, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const REQ = [
  ["GET", "/v2/projects?limit=20", 200, 84, "1.2 KB"], ["POST", "/v2/auth/refresh", 200, 41, "312 B"],
  ["GET", "/v2/projects/7781/members", 200, 126, "4.8 KB"], ["PATCH", "/v2/tasks/90412", 204, 63, "0 B"],
  ["GET", "/v2/search?q=invoice", 200, 312, "18 KB"], ["POST", "/v2/uploads", 201, 742, "96 B"],
  ["GET", "/v2/tasks/90412/history", 404, 22, "88 B"], ["DELETE", "/v2/sessions/old", 204, 35, "0 B"],
  ["GET", "/v2/reports/weekly", 500, 1204, "141 B"], ["GET", "/v2/notifications", 200, 57, "2.1 KB"],
  ["PUT", "/v2/settings/theme", 200, 49, "220 B"], ["GET", "/v2/billing/usage", 429, 12, "64 B"],
];
const MC = { GET: "3", POST: "2", PATCH: "4", PUT: "4", DELETE: "5" };
const GAP = 0.55, PERIOD = REQ.length * GAP + 4.5;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const r = rng(4);
  const starts = REQ.map((_, i) => i * GAP + r() * 0.2);
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Network ", "0");
    const vis = REQ.map((q, i) => [q, i]).filter(([, i]) => starts[i] <= lt);
    const errs = vis.filter(([q]) => q[2] >= 400).length;
    g.text(W - 40, 0, ` ${vis.length} requests · ${errs} errors · ● rec `, errs ? "4" : "1");
    g.text(2, 1, "Filter: ", "1"); g.text(10, 1, "/v2/", "0"); g.text(16, 1, "All  XHR  JS  Img  Doc", "7");
    const hdr = [["Method", 2], ["Path", 10], ["Status", 40], ["Time", 48], ["Size", 56], ["Waterfall", 66]];
    hdr.forEach(([n, x]) => g.text(x, 3, n, "1"));
    g.hline(1, W - 2, 4, "─", "8");
    const openI = 8, openT = starts[openI] + (1204 / 1000) + 0.8;
    const panel = lt >= openT && lt < PERIOD - 0.3;
    const maxRows = panel ? 8 : 19;
    const first = Math.max(0, vis.length - maxRows);
    const span = 9;
    vis.slice(first).forEach(([q, i], k) => {
      const y = 5 + k;
      const [m, p, st, ms, sz] = q;
      const age = lt - starts[i];
      const pending = age < ms / 1000;
      const sel = panel && i === openI;
      if (sel) { g.fill(1, y, W - 2, 1, "░", "8"); g.set(1, y, "▌", "3"); }
      g.text(2, y, m, MC[m]);
      g.text(10, y, p, pending ? "1" : "0");
      if (pending) g.text(40, y, "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(lt * 12) % 10] + " ...", "7");
      else {
        g.text(40, y, String(st), st >= 500 ? "5" : st >= 400 ? "4" : "2");
        g.text(48, y, (ms >= 1000 ? (ms / 1000).toFixed(2) + " s" : ms + " ms").padStart(7), ms > 500 ? "4" : "1");
        g.text(56, y, sz.padStart(7), "1");
      }
      // waterfall: bar placed by start time within the last `span` seconds
      const x0 = 66 + Math.round(((starts[i] - Math.max(0, lt - span)) / span) * (W - 70));
      const dur = Math.min(age, ms / 1000);
      const len = Math.max(1, Math.round((dur / span) * (W - 70)));
      for (let b = 0; b < len; b++) {
        const xx = x0 + b;
        if (xx >= 66 && xx < W - 2) g.set(xx, y, "█", st >= 500 ? "5" : st >= 400 ? "4" : b < 1 ? "1" : "3");
      }
    });
    if (panel) {
      const [m, p, st, ms] = REQ[openI];
      const py = 14;
      g.hline(1, W - 2, py, "─", "8");
      g.text(2, py, " Headers ", "0"); g.text(12, py, " Response ", "7"); g.text(23, py, " Timing ", "7");
      const L = [
        ["Request URL", "https://api.example.dev" + p, "0"], ["Method", m, MC[m]], ["Status", st + " Internal Server Error", "5"],
        ["x-request-id", "req_8f2c41d9a0", "1"], ["content-type", "application/json", "1"], ["retry-after", "-", "7"],
      ];
      L.forEach(([k, v, c], i) => { g.text(4, py + 2 + i, k.padEnd(14), "6"); g.text(19, py + 2 + i, v, c); });
      const T = [["DNS", 4], ["Connect", 18], ["TLS", 22], ["Waiting", 1120], ["Download", 40]];
      T.forEach(([k, v], i) => {
        const y = py + 2 + i;
        g.text(62, y, k.padEnd(9), "1");
        const bl = Math.max(1, Math.round((v / ms) * 16));
        for (let b = 0; b < bl; b++) g.set(72 + b, y, "▆", i === 3 ? "4" : "3");
        g.text(W - 9, y, (v + " ms").padStart(7), "1");
      });
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"benchmark-table":()=>{
/* benchmark-table: a benchmark runner filling a results table with timings and changes against a baseline. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "benchmark-table",
  name: "Benchmark Results",
  category: "screens",
  note: "A benchmark runner that measures each case with a live iteration counter and fills a table of timings compared to the last baseline.",
  tags: ["benchmark", "performance", "terminal", "developer", "table", "cli"],
  cols: 92, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

// name, ns/iter, delta vs baseline (fraction)
const CASES = [
  ["json/parse/small", 1204, -0.031], ["json/parse/large", 482113, -0.124], ["json/stringify/nested", 8320, 0.012],
  ["router/match/static", 41, -0.004], ["router/match/params", 188, 0.067], ["router/match/wildcard", 302, 0.142],
  ["hash/sha256/1kb", 2210, 0.002], ["hash/xxh3/1kb", 96, -0.018], ["compress/lz4/64kb", 18440, -0.211],
  ["compress/zstd/64kb", 61207, 0.008], ["regex/email/1k", 39880, 0.044], ["alloc/vec/push-1m", 912004, -0.063],
];
const fmt = (ns) => ns >= 1e6 ? (ns / 1e6).toFixed(2) + " ms" : ns >= 1e3 ? (ns / 1e3).toFixed(2) + " µs".replace("µ", "u") : ns + " ns";
const STEP = 0.75;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const r = rng(5);
  const pm = CASES.map(() => 0.5 + r() * 3);
  const PERIOD = 1 + CASES.length * STEP + 4.5;
  const maxLog = Math.log10(1e6);
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " bench · core-lib · baseline main@4e1c9a ", "1");
    g.text(2, 1, "Benchmark".padEnd(26), "0"); g.text(28, 1, "time/iter".padStart(11), "0"); g.text(41, 1, "±", "0");
    g.text(49, 1, "change", "0"); g.text(61, 1, "relative (log)", "0");
    g.hline(1, W - 2, 2, "─", "8");
    let regress = 0, improve = 0;
    CASES.forEach(([name, ns, d], i) => {
      const y = 3 + i;
      const at = 1 + i * STEP;
      const [grp, ...rest] = name.split("/");
      g.text(2, y, grp + "/", "7"); g.text(3 + grp.length, y, rest.join("/"), lt >= at ? "0" : "7");
      if (lt < at) { g.text(28, y, "·".repeat(11), "8"); return; }
      const k = lt - at;
      if (k < STEP) {
        const sp = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(lt * 14) % 10];
        g.set(1, y, sp, "3");
        const it = Math.floor((k / STEP) * 1e7 / Math.max(1, Math.log10(ns) * 3));
        g.text(28, y, ("iter " + it.toLocaleString("en-US")).padStart(15), "3");
        const bw = 18, n = Math.round((k / STEP) * bw);
        g.text(49, y, "█".repeat(n) + "░".repeat(bw - n), "3");
        return;
      }
      g.text(28, y, fmt(ns).padStart(11), "0");
      g.text(41, y, ("±" + pm[i].toFixed(1) + "%").padStart(6), "1");
      const sig = Math.abs(d) >= 0.05;
      const ch = (d > 0 ? "+" : "") + (d * 100).toFixed(1) + "%";
      const c = !sig ? "1" : d > 0 ? "5" : "2";
      if (sig) d > 0 ? regress++ : improve++;
      g.text(49, y, ch.padStart(7), c);
      g.text(57, y, sig ? (d > 0 ? "▲" : "▼") : "·", c);
      const bw = W - 64, n = Math.max(1, Math.round((Math.log10(ns) / maxLog) * bw));
      g.text(61, y, "■".repeat(n), sig ? c : "3");
    });
    const done = lt >= 1 + CASES.length * STEP;
    const yS = 4 + CASES.length;
    g.hline(1, W - 2, yS, "─", "8");
    if (done) {
      g.text(2, yS + 1, `${CASES.length} benchmarks · `, "0");
      g.text(19, yS + 1, `${improve} improved`, "2"); g.text(31, yS + 1, "· ", "1");
      g.text(33, yS + 1, `${regress} regressed`, "5"); g.text(45, yS + 1, `· ${CASES.length - improve - regress} within noise (5%)`, "1");
      g.text(2, yS + 3, "warning:", "9"); g.text(11, yS + 3, "router/match/wildcard regressed 14.2%, over the 10% budget", "0");
      g.text(2, yS + 4, "saved results to target/bench/2026-10-18T09-41.json", "7");
    } else {
      const n = Math.min(CASES.length, Math.floor((lt - 1) / STEP) + 1);
      g.text(2, yS + 1, `running ${Math.max(0, n)}/${CASES.length}  warmup 3s · measure 5s · 100 samples`, "1");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bios-setup":()=>{
/* bios-setup: a firmware setup utility where tabs switch, values change and the boot order is reordered. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "bios-setup",
  name: "Firmware Setup Utility",
  category: "screens",
  note: "A retro firmware setup screen where a cursor walks the tabs, enables a setting, reorders boot devices and saves.",
  tags: ["bios", "retro", "firmware", "boot", "system", "terminal"],
  cols: 88, rows: 23, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#1f6feb", "#f2cc60", "#56d4dd", "#0d419d"]),
};

const TABS = ["Main", "Advanced", "Boot", "Security", "Exit"];
const MAIN = [
  ["System Time", "[{T}]"], ["System Date", "[Sat 10/18/2026]"], ["", ""],
  ["Processor Type", "x86-64 8C/16T @ 3.60GHz"], ["Processor Speed", "3600 MHz"], ["Cache L2/L3", "8192 KB / 32768 KB"],
  ["Total Memory", "32768 MB (DDR4 3200)"], ["", ""], ["SATA Port 0", "[SSD 1TB NVMe]"], ["SATA Port 1", "[HDD 4TB 7200rpm]"], ["SATA Port 2", "[Not Present]"],
];
const ADV = [
  ["CPU Virtualization", "[Disabled]"], ["Hyper-Threading", "[Enabled]"], ["C-State Control", "[Auto]"],
  ["Onboard Audio", "[Enabled]"], ["Onboard LAN", "[Enabled]"], ["Serial Port", "[3F8/IRQ4]"],
  ["USB Legacy Support", "[Enabled]"], ["Fan Profile", "[Balanced]"], ["Wake on LAN", "[Disabled]"],
];
const BOOTDEV = ["USB Flash Drive", "SSD 1TB NVMe", "HDD 4TB 7200rpm", "Network PXE"];
const HELP = {
  0: ["[Enter], [Tab] or", "[Shift-Tab] selects", "a field.", "", "Use [+] or [-] to", "configure the time."],
  1: ["Hardware assisted", "virtualization lets", "a hypervisor run", "guest systems with", "near native speed."],
  2: ["Use [+] and [-] to", "move a device up or", "down the boot list.", "", "The first bootable", "device is used."],
  3: ["Set a supervisor", "password to protect", "these settings."],
  4: ["Exit system setup", "after saving the", "changes to CMOS."],
};
// script: [time, tab, row, extra]
const SCRIPT = [
  [0, 0, 0], [1.2, 0, 1], [1.8, 0, 3], [2.4, 0, 6], [3.0, 1, 0], [3.8, 1, 0, "virt"], [4.4, 1, 1], [5.0, 1, 3], [5.6, 1, 7],
  [6.4, 2, 0], [7.0, 2, 1], [7.6, 2, 1, "up"], [8.4, 2, 2], [9.2, 3, 0], [10.0, 4, 0], [10.8, 4, 0, "dlg"], [12.2, 4, 0, "yes"],
];
const PERIOD = 14;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    let st = SCRIPT[0];
    for (const s of SCRIPT) if (s[0] <= lt) st = s;
    const [, tab, row] = st;
    const virt = lt >= 3.8, up = lt >= 7.6;
    // title
    g.fill(0, 0, W, 1, "▀", "b");
    g.text(Math.floor(W / 2) - 14, 0, " SYSTEM FIRMWARE SETUP UTILITY ", "0");
    let x = 2;
    TABS.forEach((n, i) => {
      if (i === tab) { g.text(x - 1, 1, "▐", "8"); g.text(x, 1, n, "0"); g.text(x + n.length, 1, "▌", "8"); }
      else g.text(x, 1, n, "3");
      x += n.length + 4;
    });
    g.box(0, 2, W, H - 4, "double", "3");
    const RX = 60;
    for (let y = 3; y < H - 3; y++) g.set(RX, y, "║", "3");
    g.set(RX, 2, "╦", "3"); g.set(RX, H - 3, "╩", "3");
    g.text(RX + 3, 3, "Item Specific Help", "a");
    g.hline(RX + 1, W - 2, 4, "─", "7");
    (HELP[tab] || []).forEach((l, i) => g.text(RX + 3, 6 + i, l, "1"));
    const clock = 9 * 3600 + 41 * 60 + Math.floor(t);
    const T = [Math.floor(clock / 3600) % 24, Math.floor(clock / 60) % 60, clock % 60].map((v) => String(v).padStart(2, "0")).join(":");
    let items = [];
    if (tab === 0) items = MAIN.map(([a, b]) => [a, b.replace("{T}", T)]);
    else if (tab === 1) items = ADV.map(([a, b], i) => [a, i === 0 && virt ? "[Enabled]" : b]);
    else if (tab === 2) {
      const order = up ? [1, 0, 2, 3] : [0, 1, 2, 3];
      items = [["Boot Priority Order", ""], ...order.map((k, i) => ["  " + (i + 1) + ". " + BOOTDEV[k], ""]), ["", ""], ["Boot Mode", "[UEFI]"], ["Fast Boot", "[Enabled]"], ["Boot Logo", "[Quiet]"], ["NumLock State", "[On]"]];
    } else if (tab === 3) items = [["Supervisor Password", "Not Installed"], ["User Password", "Not Installed"], ["Secure Boot", "[Enabled]"], ["TPM Device", "[Enabled]"], ["Chassis Intrusion", "[Disabled]"]];
    else items = [["Exit Saving Changes", ""], ["Exit Discarding Changes", ""], ["Load Setup Defaults", ""], ["Discard Changes", ""], ["Save Changes", ""]];
    const selRow = tab === 2 ? row + 1 : row;
    items.forEach(([a, b], i) => {
      const yy = 4 + i;
      const sel = i === selRow;
      if (sel) g.set(2, yy, "►", "9");
      g.text(4, yy, a, a.startsWith("  ") ? (sel ? "0" : "3") : i === 0 && tab === 2 ? "a" : sel ? "0" : "3");
      if (b) {
        const fresh = (tab === 1 && i === 0 && lt >= 3.8 && lt < 4.4) || (tab === 2 && i === 1 && lt >= 7.6 && lt < 8.2);
        g.text(30, yy, b, sel ? "9" : fresh ? "2" : b.startsWith("[") ? "0" : "1");
      }
    });
    if (tab === 2 && lt >= 7.6 && lt < 8.4) g.text(30, 5, "↑ moved", "2");
    // exit dialog
    if (lt >= 10.8) {
      const bx = 18, by = 9, bw = 40, bh = 7;
      g.fill(bx, by, bw, bh, " ");
      g.box(bx, by, bw, bh, "double", "9");
      g.text(bx + 12, by, " Setup Confirmation ", "9");
      g.text(bx + 4, by + 2, "Save configuration changes and", "0");
      g.text(bx + 4, by + 3, "exit now?", "0");
      const yes = lt >= 12.2;
      g.text(bx + 10, by + 5, yes ? "▐[Yes]▌" : " [Yes] ", yes ? "2" : "3");
      g.text(bx + 22, by + 5, yes ? " [No] " : "▐[No]▌", yes ? "3" : "0");
      if (lt >= 12.8) {
        g.fill(bx, by, bw, bh, " ");
        g.box(bx, by, bw, bh, "double", "7");
        g.text(bx + 5, by + 3, "Saving to CMOS" + ".".repeat(1 + Math.floor((lt - 12.8) * 4) % 4), "2");
      }
    }
    // footer keys
    const keys = [["F1", "Help"], ["↑↓", "Select Item"], ["+/-", "Change Values"], ["F9", "Setup Defaults"], ["Esc", "Exit"], ["←→", "Select Menu"], ["Enter", "Select"], ["F10", "Save and Exit"]];
    let fx = 2;
    keys.forEach(([k, d], i) => {
      const y = H - 2 + (i >= 4 ? 1 : 0);
      if (i === 4) fx = 2;
      g.text(fx, y, k, "0"); g.text(fx + k.length + 1, y, d, "a");
      fx += 22;
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"bisect-hunt":()=>{
/* bisect-hunt: a bisect session halving a range of commits until the first bad one is found. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "bisect-hunt",
  name: "Bisect Hunt",
  category: "screens",
  note: "A bisect session that tests the middle commit, marks it good or bad and halves the range until the first bad commit is found.",
  tags: ["git", "bisect", "debugging", "terminal", "developer", "cli"],
  cols: 88, rows: 26, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const N = 32, BAD = 21;
const MSGS = ["bump deps", "refactor cache keys", "add retry jitter", "tune pool size", "split config loader", "cache user lookups",
  "add metrics labels", "faster json encode", "inline hot path", "lazy init tls"];
const hash = (i) => ((i * 2654435761) >>> 0).toString(16).padStart(8, "0").slice(0, 7);
const STEP = 1.9;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  // precompute steps
  const steps = [];
  let lo = 0, hi = N - 1;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    const bad = mid >= BAD;
    steps.push({ lo, hi, mid, bad });
    if (bad) hi = mid; else lo = mid;
  }
  const PERIOD = 1.2 + steps.length * STEP + 4;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const si = Math.floor((lt - 1.2) / STEP);
    const sk = (lt - 1.2) - si * STEP;
    let L = 0, R = N - 1;
    const marks = new Array(N).fill(0);
    marks[0] = 1; marks[N - 1] = -1;
    for (let i = 0; i < Math.min(si, steps.length); i++) { const s = steps[i]; marks[s.mid] = s.bad ? -1 : 1; if (s.bad) R = s.mid; else L = s.mid; }
    const cur = si >= 0 && si < steps.length ? steps[si] : null;
    const done = si >= steps.length;
    if (cur && sk > 1.3) { marks[cur.mid] = cur.bad ? -1 : 1; }
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " bisect · ledger-api · latency regression ", "1");
    // commit rail
    const X0 = 4, SP = 2.5, RY = 4;
    g.text(2, 2, "v2.3.0", "2"); g.text(W - 10, 2, "HEAD", "5");
    for (let i = 0; i < N; i++) {
      const x = Math.round(X0 + i * SP);
      const inRange = i >= L && i <= R;
      if (i < N - 1) g.text(x + 1, RY, "──", inRange && i < R ? "1" : "8");
      let ch = "○", c = inRange ? "1" : "8";
      if (marks[i] === 1) { ch = "●"; c = "2"; }
      if (marks[i] === -1) { ch = "●"; c = "5"; }
      if (cur && i === cur.mid && sk <= 1.3) { ch = "◆"; c = "9"; }
      if (done && i === BAD) { ch = "◆"; c = "5"; }
      g.set(x, RY, ch, c);
    }
    // range bracket
    const bx0 = Math.round(X0 + L * SP), bx1 = Math.round(X0 + R * SP);
    g.hline(bx0, bx1, RY + 1, "─", "3"); g.set(bx0, RY + 1, "└", "3"); g.set(bx1, RY + 1, "┘", "3");
    const rem = R - L - 1;
    const lab = done ? "found" : `${rem} left · ~${Math.ceil(Math.log2(Math.max(2, rem + 1)))} steps`;
    g.text(Math.round((bx0 + bx1) / 2 - lab.length / 2), RY + 2, lab, "3");
    if (cur && sk <= 1.3) g.set(Math.round(X0 + cur.mid * SP), RY - 1, "▼", "9");
    if (done) g.set(Math.round(X0 + BAD * SP), RY - 1, "▼", "5");
    // log
    g.hline(1, W - 2, 8, "─", "8");
    const log = [];
    log.push([["$ ", "2"], ["git bisect start HEAD v2.3.0", "0"]]);
    for (let i = 0; i <= Math.min(si, steps.length - 1); i++) {
      const s = steps[i];
      log.push([["Bisecting: ", "1"], [`${s.hi - s.lo - 1} revisions left to test after this`, "0"]]);
      log.push([["[" + hash(s.mid) + "] ", "4"], [MSGS[s.mid % MSGS.length], "0"]]);
      const fin = i < si || sk > 0.4;
      if (!fin) break;
      log.push([["$ ", "2"], ["make bench | check p99 < 120ms", "0"]]);
      const p99 = s.bad ? 180 + (s.mid * 7) % 40 : 92 + (s.mid * 5) % 20;
      if (i < si || sk > 0.9) log.push([["  p99 ", "1"], [p99 + "ms", s.bad ? "5" : "2"], [s.bad ? "  over budget" : "  ok", s.bad ? "5" : "2"]]);
      if (i < si || sk > 1.3) log.push([["$ ", "2"], ["git bisect " + (s.bad ? "bad" : "good"), s.bad ? "5" : "2"]]);
    }
    if (done) {
      log.push([[hash(BAD), "5"], [" is the first bad commit", "0"]]);
      log.push([["    ", "0"], [MSGS[BAD % MSGS.length] + " (pool size 64 → 8)", "9"]]);
    }
    const VIS = H - 11;
    log.slice(-VIS).forEach((segs, i) => {
      let x = 2;
      for (const [s, c] of segs) { g.text(x, 9 + i, s, c); x += s.length; }
    });
    g.hline(1, W - 2, H - 2, " ");
    g.text(2, H - 2, "● good", "2"); g.text(10, H - 2, "● bad", "5"); g.text(17, H - 2, "◆ testing", "9"); g.text(28, H - 2, "○ untested", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"boot-sequence":()=>{
/* boot-sequence: an OS boot log scrolling with status tags, then a login prompt. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "boot-sequence",
  name: "Boot Sequence",
  category: "screens",
  note: "A system boot log scrolls past with green OK tags, then the machine waits at a login prompt.",
  tags: ["terminal", "boot", "linux", "server", "hero", "retro"],
  cols: 80, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58"]),
};

const K = [
  "kernel: version 6.8.0-orbit (gcc 13.2.0) #1 SMP PREEMPT",
  "Command line: root=/dev/nvme0n1p2 ro quiet splash",
  "BIOS-e820: [mem 0x0000000000100000-0x00000000bfffffff] usable",
  "smpboot: Allowing 16 CPUs, 0 hotplug CPUs",
  "Memory: 32611204K/33452032K available",
  "ACPI: Core revision 20230628",
  "nvme nvme0: 8/0/0 default/read/poll queues",
  " nvme0n1: p1 p2 p3",
  "EXT4-fs (nvme0n1p2): mounted filesystem with ordered data mode",
];
const U = [
  ["OK", "Reached target Local File Systems."],
  ["OK", "Started Journal Service."],
  ["OK", "Started Load Kernel Modules."],
  ["..", "Starting Network Manager..."],
  ["OK", "Started Network Manager."],
  ["OK", "Reached target Network."],
  ["..", "Starting OpenSSH server daemon..."],
  ["OK", "Started OpenSSH server daemon."],
  ["OK", "Started Daily apt download activities."],
  ["WARN", "thermald: cpu0 running above 85C, throttling"],
  ["OK", "Started Docker Application Container Engine."],
  ["OK", "Started PostgreSQL 16 database server."],
  ["OK", "Started Redis in-memory data store."],
  ["..", "Starting Time & Date Service..."],
  ["OK", "Started Time & Date Service."],
  ["OK", "Mounted /srv/data."],
  ["OK", "Started Periodic Command Scheduler."],
  ["OK", "Started User Login Management."],
  ["OK", "Reached target Multi-User System."],
  ["OK", "Reached target Graphical Interface."],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const r = rng(42);
  const lines = []; // [time, segments]
  let tt = 0, ts = 0;
  for (const k of K) {
    ts += 0.03 + r() * 0.4;
    lines.push([tt, [["[" + ts.toFixed(6).padStart(12) + "] ", "7"], [k, "1"]]]);
    tt += lines.length < 4 ? 0 : 0.08 + r() * 0.12;
  }
  tt += 0.4;
  for (const [s, m] of U) {
    const tag = s === "OK" ? [["[  ", "0"], ["OK", "2"], ["  ] ", "0"]]
      : s === "WARN" ? [["[ ", "0"], ["WARN", "4"], [" ] ", "0"]] : [["         ", "0"]];
    lines.push([tt, [...tag, [m, s === ".." ? "1" : "0"]]]);
    tt += 0.12 + r() * 0.28;
  }
  const BOOT_END = tt + 0.8;
  const PERIOD = BOOT_END + 7.5;
  const H = meta.rows;
  const segs = (y, list) => { let x = 0; for (const [s, c] of list) { g.text(x, y, s, c); x += s.length; } };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    if (lt < BOOT_END) {
      const vis = lines.filter((l) => l[0] <= lt);
      const start = Math.max(0, vis.length - H);
      for (let i = start; i < vis.length; i++) segs(i - start, vis[i][1]);
      if (vis.length < H && Math.floor(lt * 4) % 2 === 0) g.set(0, vis.length, "_", "0");
      return g.frame();
    }
    const u = lt - BOOT_END;
    segs(1, [["orbit-os 4.2 LTS ", "0"], ["devbox", "3"], [" tty1", "1"]]);
    segs(3, [["devbox login: ", "0"]]);
    const user = "kai";
    const nu = Math.max(0, Math.min(user.length, Math.floor((u - 0.6) / 0.22)));
    g.text(14, 3, user.slice(0, nu), "2");
    let cy = 3, cx = 14 + nu;
    if (u > 1.8) {
      g.text(0, 4, "Password: ", "0");
      cy = 4; cx = 10;
    }
    if (u > 3.2) {
      segs(5, [["Last login: Sat Oct 17 22:14:09 2026 from 10.0.4.12", "1"]]);
      segs(7, [["  System load: ", "1"], ["0.42", "0"], ["     Processes:    ", "1"], ["318", "0"]]);
      segs(8, [["  Usage of /:  ", "1"], ["41.7% of 915GB", "0"], ["  Users logged in: ", "1"], ["1", "0"]]);
      segs(9, [["  Memory usage: ", "1"], ["12%", "0"], ["          IPv4 address: ", "1"], ["10.0.4.27", "0"]]);
      segs(11, [["  ", "0"], ["3 updates", "4"], [" can be applied immediately.", "1"]]);
      segs(13, [["kai@devbox", "2"], [":", "0"], ["~", "3"], ["$ ", "0"]]);
      cy = 13; cx = 14;
    }
    if (Math.floor(u * 2.5) % 2 === 0) g.set(cx, cy, "█", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"calculator-app":()=>{
/* calculator-app: a calculator with keys pressing in turn while a running sum builds on the display. */
const { Grid, palette, bigText }=lib_kit;

const meta = {
  slug: "calculator-app",
  name: "Calculator Keypad",
  category: "screens",
  note: "A calculator where keys light up as they are pressed, the display builds an expression and the result rolls in on equals.",
  tags: ["calculator", "keypad", "math", "app", "widget"],
  cols: 48, rows: 31, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const KEYS = [["AC", "±", "%", "÷"], ["7", "8", "9", "×"], ["4", "5", "6", "-"], ["1", "2", "3", "+"], ["0", ".", "DEL", "="]];
const SEQS = [
  ["1", "2", "4", "8", "+", "3", "7", "6", "×", "2", "="],
  ["AC", "9", "6", "0", "÷", "1", "2", "-", "4", ".", "5", "="],
  ["AC", "2", "5", "%", "×", "8", "0", "0", "="],
];
const KT = 0.42;

function evalSeq(keys) {
  // left to right evaluation with immediate execution like a pocket calculator
  let acc = null, op = null, cur = "", hist = "";
  const apply = (a, o, b) => o === "+" ? a + b : o === "-" ? a - b : o === "×" ? a * b : o === "÷" ? a / b : b;
  for (const k of keys) {
    if (k === "AC") { acc = null; op = null; cur = ""; hist = ""; continue; }
    if (/[0-9.]/.test(k)) { cur += k; hist += k; continue; }
    if (k === "%") { cur = String(parseFloat(cur) / 100); hist += "%"; continue; }
    const v = parseFloat(cur || "0");
    acc = acc === null ? v : apply(acc, op, v);
    if (k === "=") { cur = String(Math.round(acc * 1e6) / 1e6); acc = null; op = null; return { shown: cur, hist, done: true }; }
    op = k; cur = ""; hist += " " + k + " ";
  }
  return { shown: cur || (acc !== null ? String(acc) : "0"), hist, done: false };
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const segLen = SEQS.map((s) => s.length * KT + 2.2);
  const PERIOD = segLen.reduce((a, b) => a + b, 0);
  const pos = {};
  KEYS.forEach((r, ry) => r.forEach((k, rx) => (pos[k] = [rx, ry])));
  return (t) => {
    g.clear();
    let lt = t % PERIOD, si = 0;
    while (lt >= segLen[si]) { lt -= segLen[si]; si++; }
    const seq = SEQS[si];
    const n = Math.min(seq.length, Math.floor(lt / KT) + 1);
    const pressed = lt - (n - 1) * KT < 0.18 ? seq[n - 1] : null;
    const st = evalSeq(seq.slice(0, n));
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Calculator ", "0");
    // display
    g.box(2, 1, W - 4, 8, "round", "8");
    const hist = st.hist.length > W - 8 ? st.hist.slice(-(W - 8)) : st.hist;
    g.text(W - 4 - hist.length, 2, hist, "1");
    const shown = st.shown.slice(0, 10);
    const roll = st.done && lt - (n - 1) * KT < 0.3;
    const bw = shown.length * 4 - 1;
    bigText(g, W - 4 - bw, 3, shown, st.done ? (roll ? "9" : "2") : "0");
    // keys
    KEYS.forEach((row, ry) => row.forEach((k, rx) => {
      const x = 2 + rx * 11, y = 10 + ry * 4;
      const isOp = rx === 3, isFn = ry === 0 && rx < 3;
      const down = pressed === k;
      const col = down ? "0" : isOp ? "4" : isFn ? "1" : "7";
      g.box(x, y, 10, 4, down ? "heavy" : "round", col);
      if (down) g.fill(x + 1, y + 1, 8, 2, "░", isOp ? "4" : "3");
      const label = k;
      g.text(x + 5 - Math.ceil(label.length / 2), y + 1 + (down ? 1 : 0), label, down ? "0" : isOp ? "4" : isFn ? "6" : "0");
    }));
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"calendar-month":()=>{
/* calendar-month: a month calendar with event dots and a selection hopping between days. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "calendar-month",
  name: "Calendar Month",
  category: "screens",
  note: "A month calendar with coloured event dots, today marked, and a selection hopping between days with an agenda panel.",
  tags: ["calendar", "schedule", "app", "dashboard", "date"],
  cols: 84, rows: 22, fps: 12,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

// October 2026 starts on a Thursday (Mon-first column 3)
const START = 3, DAYS = 31, TODAY = 18;
const EV = {
  1: [["09:00", "Quarter kickoff", "3"]],
  2: [["14:00", "Design review", "6"]],
  5: [["10:00", "Sprint planning", "2"], ["16:00", "1:1 with Maya", "4"]],
  7: [["12:30", "Lunch with Dev", "4"]],
  8: [["11:00", "Customer call, Northwind", "3"]],
  9: [["15:00", "Release v1.42", "5"]],
  12: [["10:00", "Sprint planning", "2"]],
  14: [["09:30", "Board prep", "9"], ["13:00", "Hiring sync", "6"]],
  15: [["18:00", "Team dinner", "4"]],
  16: [["15:00", "Release v1.43", "5"]],
  19: [["10:00", "Sprint planning", "2"], ["14:00", "Security audit", "5"], ["16:00", "1:1 with Maya", "4"]],
  21: [["11:00", "Launch rehearsal", "6"]],
  22: [["09:00", "Product launch", "5"], ["17:00", "Launch party", "9"]],
  23: [["10:00", "Launch retro", "3"]],
  24: [["All day", "Team offsite", "2"]],
  26: [["10:00", "Sprint planning", "2"]],
  28: [["13:00", "Investor update", "9"]],
  30: [["15:00", "Release v1.44", "5"], ["18:30", "Halloween social", "4"]],
};
const PATH = [18, 19, 20, 21, 22, 15, 8, 9, 16, 23, 24, 17, 10, 3, 2, 9, 14, 21, 28, 29, 30, 23, 22, 19];
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STEP = 1.1;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const CW = 7, CH = 3, GX = 1, GY = 4;
  const pos = (d) => { const i = d - 1 + START; return [GX + (i % 7) * CW, GY + Math.floor(i / 7) * CH]; };
  return (t) => {
    g.clear();
    const sel = PATH[Math.floor(t / STEP) % PATH.length];
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 1, "October 2026", "0");
    g.text(16, 1, "←  →", "1");
    g.text(36, 1, "Month", "3"); g.text(43, 1, "Week", "1");
    g.hline(1, W - 2, 2, "─", "8");
    WD.forEach((d, i) => g.text(GX + i * CW + 2, 3, d, i > 4 ? "7" : "1"));
    // grid lines
    for (let r = 0; r <= 5; r++) for (let x = GX; x <= GX + 7 * CW; x++) g.set(x, GY + r * CH, (x - GX) % CW === 0 ? "┼" : "─", "8");
    for (let r = 0; r < 5; r++) for (let c = 0; c <= 7; c++) for (let k = 1; k < CH; k++) g.set(GX + c * CW, GY + r * CH + k, "│", "8");
    for (let d = 1; d <= DAYS; d++) {
      const [x, y] = pos(d);
      const wk = (d - 1 + START) % 7 > 4;
      const isT = d === TODAY;
      if (isT) { g.set(x + 1, y + 1, "●", "4"); }
      g.text(x + 2 + (d < 10 ? 1 : 0), y + 1, String(d), isT ? "4" : d === sel ? "0" : wk ? "7" : "1");
      const ev = EV[d] || [];
      ev.forEach((e, j) => g.set(x + 2 + j * 2, y + 2, "•", e[2]));
    }
    // selection box
    const [sx, sy] = pos(sel);
    g.box(sx, sy, CW + 1, CH + 1, "heavy", "3");
    // agenda panel
    const AX = GX + 7 * CW + 3;
    g.vline(AX - 2, 3, H - 2, "│", "8");
    const wd = WD[(sel - 1 + START) % 7];
    g.text(AX, 4, `${wd} ${sel} October`, "0");
    g.text(AX, 5, sel === TODAY ? "Today" : sel < TODAY ? `${TODAY - sel} days ago` : `in ${sel - TODAY} days`, sel === TODAY ? "4" : "1");
    const ev = EV[sel] || [];
    if (!ev.length) g.text(AX, 7, "No events", "7");
    ev.forEach(([tm, title, c], j) => {
      const y = 7 + j * 3;
      g.set(AX, y, "▌", c); g.set(AX, y + 1, "▌", c);
      g.text(AX + 2, y, title.slice(0, W - AX - 4), "0");
      g.text(AX + 2, y + 1, tm, "1");
    });
    g.text(AX, H - 3, "+ New event", "3");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"chat-thread":()=>{
/* chat-thread: a chat conversation with bubbles, a typing indicator and a composer. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "chat-thread",
  name: "Chat Thread",
  category: "screens",
  note: "A chat conversation where bubbles appear after a typing indicator and replies are typed in the composer.",
  tags: ["chat", "messages", "app", "conversation", "support"],
  cols: 60, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#1f6feb", "#a5d6ff"]),
};

const MSGS = [
  [0, "hey, are you around? the deploy is stuck on migrations"],
  [1, "yep, looking now"],
  [1, "a lock on the users table, the nightly analytics job is still running"],
  [0, "ah, that again. can you stop it?"],
  [1, "done. migrations are moving"],
  [0, "nice, staging is green ✓"],
  [0, "shipping to prod in 5"],
  [1, "sounds good, I'll watch the dashboards"],
];
const BW = 30;
function wrap(s, w) {
  const out = []; let line = "";
  for (const word of s.split(" ")) {
    if ((line + " " + word).trim().length > w) { out.push(line); line = word; }
    else line = (line + " " + word).trim();
  }
  if (line) out.push(line);
  return out;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const ev = []; let tt = -4.2;
  for (const [who, text] of MSGS) {
    const lines = wrap(text, BW - 4);
    if (who === 0) { ev.push({ who, lines, text, type0: tt, at: tt + 1.3 }); tt += 1.3 + 0.9; }
    else { ev.push({ who, lines, text, type0: tt, at: tt + 0.35 + text.length * 0.035 }); tt += 0.35 + text.length * 0.035 + 0.9; }
  }
  const PERIOD = tt + 2.2;
  const TOP = 3, BOT = H - 5;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 1, "●", "2"); g.text(4, 1, "Maya Chen", "0"); g.text(14, 1, "· online", "1");
    g.text(W - 13, 1, "#deploys", "6");
    g.hline(1, W - 2, 2, "─", "8");
    // build visible bubbles bottom-up
    const items = [];
    let typing = null, composing = null;
    for (const e of ev) {
      if (e.at <= lt) items.push({ who: e.who, lines: e.lines, fresh: lt - e.at < 0.25 });
      else if (lt >= e.type0) { if (e.who === 0) typing = true; else composing = e; break; }
      else break;
    }
    if (typing) items.push({ who: 0, dots: true });
    let y = BOT;
    for (let i = items.length - 1; i >= 0 && y > TOP; i--) {
      const it = items[i];
      const lines = it.dots ? ["   "] : it.lines;
      const w = it.dots ? 9 : Math.max(...lines.map((l) => l.length)) + 4;
      const h = lines.length + 2;
      const top = y - h + 1;
      if (top < TOP) break; // only whole bubbles: older ones have scrolled away
      const x = it.who === 0 ? 2 : W - 2 - w;
      const bc = it.who === 0 ? "7" : "9";
      for (let r = 0; r < h; r++) {
        const yy = top + r;
        if (yy <= TOP - 1) continue;
        if (r === 0 || r === h - 1) {
          for (let k = 0; k < w; k++) g.set(x + k, yy, k === 0 ? (r ? "╰" : "╭") : k === w - 1 ? (r ? "╯" : "╮") : "─", bc);
        } else {
          g.set(x, yy, "│", bc); g.set(x + w - 1, yy, "│", bc);
          if (it.dots) {
            for (let d = 0; d < 3; d++) { const ph = Math.sin(lt * 8 - d * 0.9); g.set(x + 2 + d * 2, yy, ph > 0.3 ? "●" : ph > -0.4 ? "•" : "·", ph > 0.3 ? "0" : "1"); }
          } else g.text(x + 2, yy, lines[r - 1], it.who === 0 ? "0" : "a");
        }
      }
      y = top - 1;
    }
    const lastMe = items.length && items[items.length - 1].who === 1 && !items[items.length - 1].dots;
    if (lastMe) g.text(W - 12, BOT + 1, "Seen ✓✓", "3");
    // composer
    g.box(1, H - 4, W - 2, 3, composing ? "heavy" : "round", composing ? "3" : "7");
    if (composing) {
      const n = Math.max(0, Math.min(composing.text.length, Math.floor((lt - composing.type0 - 0.2) / 0.035)));
      const s = composing.text.slice(0, n);
      const vis = s.slice(Math.max(0, s.length - (W - 14)));
      g.text(3, H - 3, vis, "0");
      if (Math.floor(lt * 3) % 2 === 0) g.set(3 + vis.length, H - 3, "█", "3");
      g.text(W - 9, H - 3, "Send →", "3");
    } else {
      g.text(3, H - 3, "Message Maya...", "7");
      g.text(W - 9, H - 3, "Send →", "7");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"checkout-payment-flow":()=>{
/* checkout-payment-flow: a checkout page stepping from shipping to payment, processing, then a success receipt. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "checkout-payment-flow",
  name: "Checkout Payment Flow",
  category: "screens",
  note: "A checkout page fills shipping and card details, processes the payment and lands on a confirmed order.",
  tags: ["checkout", "payment", "ecommerce", "form", "app"],
  cols: 80, rows: 23, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#21262d"]),
};

const ITEMS = [["Wool overshirt", "M · Olive", 1, 89.0], ["Canvas tote", "Natural", 2, 18.5], ["Ceramic mug", "Speckle", 1, 14.0]];
const SUB = ITEMS.reduce((a, i) => a + i[2] * i[3], 0);
const SHIP = 6.0, TAX = Math.round(SUB * 0.08 * 100) / 100, TOTAL = SUB + SHIP + TAX;
const FIELDS = [
  [0, "Full name", "Ana Duarte"], [0, "Address", "18 Rua das Flores"], [0, "City / Postcode", "Porto 4050-262"],
  [1, "Card number", "4111 1111 1111 4821"], [1, "Expiry", "09 / 28"], [1, "CVC", "•••"],
];
const PERIOD = 16;
const STEPS = ["Cart", "Shipping", "Payment", "Done"];
const money = (v) => "$" + v.toFixed(2);

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  // typing schedule
  const sched = []; let tt = 0.6;
  FIELDS.forEach((f, i) => { if (i === 3) tt += 0.8; sched.push([tt, tt + f[2].length * 0.07]); tt += f[2].length * 0.07 + 0.35; });
  const payT = tt + 0.4, doneT = payT + 2.2;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const step = lt >= doneT ? 3 : lt >= sched[3][0] - 0.4 ? 2 : 1;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Checkout ", "0");
    g.text(W - 16, 0, " ■ Secure SSL ", "2");
    // stepper
    STEPS.forEach((s, i) => {
      const x = 3 + i * 13;
      const done = i < step, cur = i === step;
      g.text(x, 2, done ? "✓" : cur ? "●" : "○", done ? "2" : cur ? "3" : "7");
      g.text(x + 2, 2, s, cur ? "0" : done ? "1" : "7");
      if (i < 3) g.hline(x + 3 + s.length, x + 11, 2, "─", done ? "2" : "8");
    });
    // summary panel
    const sx = 52;
    g.vline(sx - 2, 1, H - 2, "│", "8");
    g.text(sx, 4, "Order summary", "0");
    ITEMS.forEach((it, i) => {
      const y = 6 + i * 2;
      g.text(sx, y, it[0], "0"); g.text(W - 3 - money(it[2] * it[3]).length, y, money(it[2] * it[3]), "0");
      g.text(sx, y + 1, `${it[1]} · x${it[2]}`, "1");
    });
    g.hline(sx, W - 3, 12, "─", "8");
    [["Subtotal", SUB], ["Shipping", SHIP], ["Tax", TAX]].forEach(([k, v], i) => { g.text(sx, 13 + i, k, "1"); g.text(W - 3 - money(v).length, 13 + i, money(v), "1"); });
    g.text(sx, 17, "Total", "0"); g.text(W - 3 - money(TOTAL).length, 17, money(TOTAL), "2");
    if (step === 3) {
      const p = Math.min(1, (lt - doneT) / 0.4);
      const bx = 3, by = 5;
      g.box(bx, by, 44, 12, "round", "2");
      if (p > 0.5) {
        g.text(bx + 18, by + 2, "╭───╮", "2"); g.text(bx + 18, by + 3, "│ ✓ │", "2"); g.text(bx + 18, by + 4, "╰───╯", "2");
        g.text(bx + 12, by + 6, "Payment successful", "0");
        g.text(bx + 9, by + 7, "Order #A7-30218 is confirmed", "1");
        g.text(bx + 8, by + 9, "Receipt sent to ana@mailbox.pt", "3");
      }
      return g.frame();
    }
    // form
    const sect = step === 1 ? 0 : 1;
    g.text(3, 4, sect === 0 ? "Shipping address" : "Payment details", "6");
    FIELDS.filter((f) => f[0] === sect).forEach((f, k) => {
      const i = FIELDS.indexOf(f);
      const [a, b] = sched[i];
      const n = lt < a ? 0 : Math.min(f[2].length, Math.floor((lt - a) / 0.07) + 1);
      const active = lt >= a - 0.35 && lt < b + 0.35;
      const half = sect === 1 && k > 0;
      const x = half ? 3 + (k - 1) * 23 : 3, y = 6 + (half ? 1 : k) * 4 - (half ? 0 : 0);
      const w = half ? 21 : 46;
      g.text(x, y, f[1], active ? "3" : "1");
      g.box(x, y + 1, w, 3, "round", active ? "3" : "8");
      let val = f[2].slice(0, n);
      if (i === 3 && n > 0) val = val.split("").map((c, j) => (j < 15 && c !== " " && n === f[2].length && lt > b + 0.4 ? "•" : c)).join("");
      g.text(x + 2, y + 2, val, "0");
      if (active && n < f[2].length && Math.floor(lt * 4) % 2 === 0) g.set(x + 2 + n, y + 2, "▏", "3");
      if (n === f[2].length && !active) g.text(x + w - 3, y + 2, "✓", "2");
    });
    // pay button
    const by = H - 4;
    const pressing = lt >= payT && lt < doneT;
    g.box(3, by, 46, 3, pressing ? "heavy" : "round", step === 2 ? "3" : "8");
    if (pressing) {
      const sp = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(lt * 12) % 10];
      g.text(18, by + 1, sp + " Processing...", "3");
    } else g.text(step === 2 ? 19 : 18, by + 1, step === 2 ? "Pay " + money(TOTAL) : "Continue to payment", step === 2 ? "0" : "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"cluster-rollout":()=>{
/* cluster-rollout: a rolling deployment replacing old pods with new ones until the rollout succeeds. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "cluster-rollout",
  name: "Rolling Deployment",
  category: "screens",
  note: "A cluster rolling update where new pods start, pass readiness and replace old ones while a status line counts up to a successful rollout.",
  tags: ["rollout", "devops", "deploy", "terminal", "cluster", "dashboard"],
  cols: 92, rows: 26, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const REPLICAS = 6;
const OLD = ["7d9f8c6b5-2xkqp", "7d9f8c6b5-8hjzw", "7d9f8c6b5-c4lmn", "7d9f8c6b5-f9rtv", "7d9f8c6b5-k2pqs", "7d9f8c6b5-x7dbe"];
const NEW = ["5c8e1a4f2-bq7rn", "5c8e1a4f2-dk3vw", "5c8e1a4f2-h6zpl", "5c8e1a4f2-m2xcf", "5c8e1a4f2-s9tgj", "5c8e1a4f2-w4nyk"];
const STEP = 1.5, PERIOD = 1.5 + REPLICAS * STEP + 4.5;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " cluster: prod-eu-1 · namespace: shop ", "1");
    g.text(2, 1, "$ ", "2"); g.text(4, 1, "clusterctl set image deploy/checkout app=checkout:3.8.0 && clusterctl rollout status", "0");
    const pods = [];
    let ready = 0, updated = 0;
    for (let i = 0; i < REPLICAS; i++) {
      const s = 1.5 + i * STEP; // new pod i created
      const k = lt - s;
      if (k >= 0) {
        updated++;
        const st = k < 0.5 ? ["Pending", "9", "0/1"] : k < 1.1 ? ["ContainerCreating", "3", "0/1"] : k < 1.4 ? ["Running", "a", "0/1"] : ["Running", "2", "1/1"];
        if (st[2] === "1/1") ready++;
        pods.push([NEW[i], st[0], st[1], st[2], k, true]);
      }
      const ok = lt - (s + 1.4);
      if (ok < 0) pods.push([OLD[i], "Running", "1", "1/1", lt + 3600 * 5, false]);
      else if (ok < 0.9) pods.push([OLD[i], "Terminating", "5", "1/1", lt + 3600 * 5, false]);
    }
    pods.sort((a, b) => (a[5] === b[5] ? 0 : a[5] ? -1 : 1));
    const Y0 = 3;
    g.text(2, Y0, "NAME".padEnd(32) + "READY".padEnd(8) + "STATUS".padEnd(20) + "RESTARTS".padEnd(10) + "AGE", "1");
    pods.slice(0, 12).forEach(([name, st, c, rd, age, isNew], i) => {
      const y = Y0 + 1 + i;
      g.text(2, y, "checkout-", isNew ? "0" : "7"); g.text(11, y, name, isNew ? "0" : "7");
      g.text(34, y, rd, rd === "1/1" ? "2" : "9");
      g.text(42, y, st, c);
      g.text(62, y, "0", "7");
      const a = Math.floor(age);
      g.text(72, y, a >= 3600 ? "5h12m" : a + "s", "1");
      if (st === "ContainerCreating" || st === "Pending") g.set(40, y, "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(lt * 12) % 10], "3");
    });
    // replica blocks
    const BY = H - 8;
    g.hline(1, W - 2, BY - 1, "─", "8");
    g.text(2, BY, "replicas", "1");
    for (let i = 0; i < REPLICAS; i++) {
      const s = 1.5 + i * STEP, k = lt - s;
      const x = 12 + i * 8;
      const c = k < 0 ? "7" : k < 1.4 ? "9" : "2";
      g.text(x, BY, k < 0 ? "▓▓▓▓▓▓" : k < 1.4 ? "▒▒▒▒▒▒" : "██████", c);
      g.text(x, BY + 1, k < 0 ? " v3.7 " : " v3.8 ", c);
    }
    g.text(62, BY, "surge 1 · unavailable 0", "7");
    // status line
    const done = ready >= REPLICAS && lt > 1.5 + REPLICAS * STEP + 1.0;
    const sy = H - 4;
    if (lt < 1.5) g.text(2, sy, "deployment.apps/checkout image updated", "0");
    else if (!done) {
      const msg = updated < REPLICAS
        ? `Waiting for rollout of "checkout" to finish: ${ready} of ${REPLICAS} updated replicas are available...`
        : `Waiting for rollout of "checkout" to finish: ${OLD.length - Math.min(OLD.length, ready)} old replicas are pending termination...`;
      g.text(2, sy, msg.slice(0, W - 4), "9");
    } else {
      g.text(2, sy, "deployment \"checkout\" successfully rolled out", "2");
      g.text(2, sy + 1, "✓ 6/6 ready · revision 42 · 0 restarts · took " + (REPLICAS * STEP + 1).toFixed(1) + "s", "1");
    }
    const p = clamp(ready / REPLICAS), bw = 30, n = Math.round(p * bw);
    g.text(2, H - 2, "█".repeat(n), "2"); g.text(2 + n, H - 2, "░".repeat(bw - n), "8"); g.text(34, H - 2, `${ready}/${REPLICAS} available`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"code-editor":()=>{
/* code-editor: an editor window where TypeScript is typed line by line with syntax colours. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "code-editor",
  name: "Code Editor",
  category: "screens",
  note: "An editor window with line numbers where a small rate limiter is typed out in syntax colours.",
  tags: ["code", "editor", "ide", "developer", "hero", "typing"],
  cols: 86, rows: 30, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#a5d6ff", "#161b22"]),
};

const SRC = `import { Store } from "./store";

export interface Limit {
  windowMs: number;
  max: number;
}

// Sliding window rate limiter, one key per client.
export async function allow(
  store: Store,
  key: string,
  limit: Limit,
): Promise<boolean> {
  const now = Date.now();
  const start = now - limit.windowMs;
  await store.trim(key, start);
  const count = await store.count(key);
  if (count >= limit.max) {
    return false;
  }
  await store.push(key, now);
  return true;
}`;
const KW = new Set(["import", "from", "export", "interface", "async", "function", "const", "await", "if", "return", "true", "false"]);
const TY = new Set(["Store", "Limit", "Promise", "boolean", "number", "string", "Date"]);

function colour(line) {
  const out = new Array(line.length).fill("0");
  const ci = line.indexOf("//");
  if (ci >= 0) for (let i = ci; i < line.length; i++) out[i] = "1";
  const end = ci >= 0 ? ci : line.length;
  let i = 0;
  while (i < end) {
    const c = line[i];
    if (c === '"') { let j = i + 1; while (j < end && line[j] !== '"') j++; for (let k = i; k <= j; k++) out[k] = "9"; i = j + 1; continue; }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < end && /[A-Za-z0-9_]/.test(line[j])) j++;
      const w = line.slice(i, j);
      const col = KW.has(w) ? (w === "true" || w === "false" ? "3" : "5") : TY.has(w) ? "4" : line[j] === "(" ? "6" : line[i - 1] === "." ? "3" : "0";
      for (let k = i; k < j; k++) out[k] = col;
      i = j; continue;
    }
    if (/[0-9]/.test(c)) { out[i] = "3"; i++; continue; }
    if (/[{}()<>;:,.=\-]/.test(c)) out[i] = c === "=" || c === ">" || c === "-" ? "5" : "1";
    i++;
  }
  return out;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const lines = SRC.split("\n");
  const cols = lines.map(colour);
  // keystroke times: indentation appears instantly, small pause at line ends
  const keys = []; let tt = 0.3;
  lines.forEach((l, li) => {
    const ind = l.length - l.trimStart().length;
    for (let i = 0; i < l.length; i++) { if (i >= ind) tt += /[ (.]/.test(l[i]) ? 0.03 : 0.016 + ((i * 7 + li * 13) % 5) * 0.004; keys.push([li, i, tt]); }
    tt += l.length ? 0.16 : 0.06;
    keys.push([li + 1, -1, tt]);
  });
  const PERIOD = tt + 2.5;
  const TOP = 4, VIS = H - 7;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    let cl = 0, cc = 0, n = 0;
    while (n < keys.length && keys[n][2] <= lt) n++;
    if (n) { const k = keys[n - 1]; cl = k[0]; cc = k[1] + 1; if (k[1] < 0) cc = lines[cl] ? lines[cl].length - lines[cl].trimStart().length : 0; }
    else { cl = 0; cc = 0; }
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, "●", "5"); g.text(4, 0, "●", "4"); g.text(6, 0, "●", "2");
    g.text(W / 2 - 12, 0, " rate-limit.ts · api-gateway ", "1");
    g.text(2, 1, "• rate-limit.ts", "0"); g.set(18, 1, "●", "0"); g.text(21, 1, "• store.ts", "1"); g.text(33, 1, "• index.ts", "1");
    g.hline(1, W - 2, 2, "─", "8"); g.hline(2, 17, 2, "━", "3");
    g.text(2, 3, "src / middleware / rate-limit.ts", "7");
    const scroll = Math.max(0, cl - VIS + 2);
    for (let r = 0; r < VIS; r++) {
      const li = r + scroll, y = TOP + r;
      if (li >= lines.length || li > cl) break;
      g.text(2, y, String(li + 1).padStart(3), li === cl ? "0" : "7");
      const L = lines[li];
      const len = li < cl ? L.length : Math.min(L.length, cc);
      for (let i = 0; i < len; i++) g.set(7 + i, y, L[i], cols[li][i]);
      // minimap
      const m = Math.min(12, Math.ceil(L.trim().length / 4)), ind = Math.floor((L.length - L.trimStart().length) / 2);
      for (let k = 0; k < m; k++) g.set(W - 15 + ind + k, y, "▪", li === cl ? "1" : "8");
    }
    g.vline(W - 17, 3, H - 4, "│", "8");
    const cy = TOP + cl - scroll;
    if (cl < lines.length && Math.floor(lt * 2.5) % 2 === 0) g.set(7 + cc, cy, "▌", "3");
    g.hline(1, W - 2, H - 3, "─", "8");
    g.text(2, H - 2, "◆ main", "6"); g.text(10, H - 2, "✓ 0 problems", "2");
    g.text(W - 46, H - 2, `Ln ${Math.min(cl, lines.length - 1) + 1}, Col ${cc + 1}`.padEnd(14) + "Spaces: 2   UTF-8   TypeScript", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"color-picker-sliders":()=>{
/* color-picker-sliders: a colour picker with a hue strip, saturation field and sliders whose swatch and codes update live. */
const { Grid, palette, hsl }=lib_kit;

const HUES = 24;
const hueCols = Array.from({ length: HUES }, (_, i) => hsl((i / HUES) * 360, 80, 58));
const UI = ["#e6edf3", "#8b949e", "#484f58", "#30363d", "#79c0ff"];

const meta = {
  slug: "color-picker-sliders",
  name: "Color Picker Sliders",
  category: "screens",
  note: "A colour picker where the hue strip, the shade field and the RGB sliders move together and the swatch and hex code follow.",
  tags: ["color", "picker", "design", "sliders", "app", "tool"],
  cols: 72, rows: 22, fps: 24,
  palette: palette([...UI, ...hueCols]),
};
// keys: 0-4 ui, then 24 hue colours for the strip, field and swatch

const KEY = (i) => "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"[i];
const PERIOD = 16;
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // hue drifts in eased stops, saturation/lightness wander
    const stops = [0.58, 0.95, 0.12, 0.33, 0.58];
    const seg = lt / (PERIOD / 4), si = Math.floor(seg), k = seg - si;
    const e = k < 0.3 ? 0 : k > 0.75 ? 1 : (k - 0.3) / 0.45;
    const ee = e * e * (3 - 2 * e);
    let hu = stops[si] + (stops[si + 1] - stops[si]) * ee;
    hu = ((hu % 1) + 1) % 1;
    const sat = 0.55 + 0.35 * Math.sin(t * 0.7);
    const lig = 0.5 + 0.15 * Math.sin(t * 0.9 + 1);
    const hex = hsl(hu * 360, sat * 100, lig * 100);
    const [r, gg, b] = hex2rgb(hex);
    const hk = KEY(5 + Math.round(hu * HUES) % HUES);
    g.box(0, 0, W, H, "round", "2");
    g.text(2, 0, " Fill colour ", "0");
    // SV field: shade glyphs with the hue colour
    const fx = 3, fy = 2, fw = 36, fh = 12;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const s = x / (fw - 1), br = 1 - y / (fh - 1);
      const ch = br > 0.8 ? "█" : br > 0.6 ? "▓" : br > 0.4 ? "▒" : br > 0.2 ? "░" : "·";
      const c = br < 0.25 ? "3" : s < 0.15 ? (br > 0.55 ? "0" : "1") : s < 0.3 ? "1" : hk;
      g.set(fx + x, fy + y, s < 0.3 && s >= 0.15 && br > 0.55 ? "▒" : ch, c);
    }
    const px = fx + Math.round(sat * (fw - 1)), py = fy + Math.round((1 - (lig - 0.3) / 0.4) * (fh - 1));
    g.set(px - 1, py, "(", "0"); g.set(px, py, "○", "0"); g.set(px + 1, py, ")", "0");
    // hue strip
    const hy = fy + fh + 1;
    for (let x = 0; x < fw; x++) g.set(fx + x, hy, "█", KEY(5 + Math.floor((x / fw) * HUES)));
    const hx = fx + Math.round(hu * (fw - 1));
    g.set(hx, hy - 1, "▼", "0"); g.set(hx, hy + 1, "▲", "0");
    // right panel
    const rx = 43;
    g.text(rx, 2, "Preview", "1");
    for (let y = 0; y < 4; y++) g.text(rx, 3 + y, "██████████████", hk);
    g.text(rx + 15, 3, "▓▓▓▓", hk); g.text(rx + 15, 4, "▒▒▒▒", hk); g.text(rx + 15, 5, "░░░░", hk);
    g.text(rx, 8, "HEX", "1"); g.box(rx + 5, 7, 12, 3, "round", "4"); g.text(rx + 7, 8, hex.toUpperCase(), "0");
    const rows = [["R", r], ["G", gg], ["B", b], ["A", 255]];
    rows.forEach(([n, v], i) => {
      const y = 11 + i * 2, sw = 16, kx = Math.round((v / 255) * (sw - 1));
      g.text(rx, y, n, "1");
      for (let x = 0; x < sw; x++) g.set(rx + 2 + x, y, x === kx ? "●" : x < kx ? "━" : "─", x === kx ? "0" : x < kx ? hk : "3");
      g.text(rx + 20, y, String(v).padStart(3), "0");
    });
    g.text(3, H - 3, "Recent", "1");
    [0.0, 0.12, 0.33, 0.55, 0.72, 0.88].forEach((h, i) => g.text(10 + i * 4, H - 3, "██", KEY(5 + Math.floor(h * HUES))));
    g.text(rx, H - 3, `hsl(${Math.round(hu * 360)}, ${Math.round(sat * 100)}%, ${Math.round(lig * 100)}%)`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"command-palette":()=>{
/* command-palette: a command palette opening over an editor, a query typed, results filtering. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "command-palette",
  name: "Command Palette",
  category: "screens",
  note: "A command palette drops over a dimmed editor, filters commands as a query is typed and runs the pick.",
  tags: ["command", "search", "editor", "app", "keyboard"],
  cols: 80, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#21262d", "#6e7681"]),
};

const CMDS = [
  ["Git: Push", "Ctrl+Alt+P"], ["Git: Pull", ""], ["Git: Commit All", "Ctrl+Enter"], ["Git: Create Branch...", ""],
  ["Git: Stash", ""], ["File: New File", "Ctrl+N"], ["File: Save All", "Ctrl+K S"], ["View: Toggle Terminal", "Ctrl+`"],
  ["View: Zen Mode", "Ctrl+K Z"], ["Format Document", "Shift+Alt+F"], ["Go to Line...", "Ctrl+G"], ["Go to Symbol...", "Ctrl+Shift+O"],
  ["Preferences: Color Theme", "Ctrl+K T"], ["Preferences: Keyboard Shortcuts", ""], ["Developer: Reload Window", ""],
  ["Run Build Task", "Ctrl+Shift+B"], ["Terminal: New Terminal", ""], ["Search: Find in Files", "Ctrl+Shift+F"],
  ["Toggle Line Comment", "Ctrl+/"], ["Theme: Switch to Dark", ""],
];
// [open at, query, keys down before enter, toast]
const RUNS = [[0.6, "git pu", 0, "Pushed 2 commits to origin/main"], [6.8, "theme", 1, "Theme set to Dark"]];
const PERIOD = 13;
const CODE = [
  "import { createServer } from \"./server\";",
  "import { routes } from \"./routes\";",
  "",
  "const port = Number(process.env.PORT ?? 8080);",
  "const app = createServer(routes);",
  "",
  "app.use(cors({ origin: allowList }));",
  "app.use(rateLimit({ windowMs: 60_000, max: 120 }));",
  "",
  "app.listen(port, () => {",
  "  console.log(`listening on :${port}`);",
  "});",
];

function match(name, q) {
  const hits = []; let j = 0;
  const lo = name.toLowerCase();
  for (let i = 0; i < lo.length && j < q.length; i++) if (lo[i] === q[j]) { hits.push(i); j++; }
  return j === q.length ? hits : null;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    let run = null, rt = 0;
    for (const r of RUNS) if (lt >= r[0]) { run = r; rt = lt - r[0]; }
    const typeT = 0.5, qn = run ? Math.max(0, Math.min(run[1].length, Math.floor((rt - typeT) / 0.16))) : 0;
    const tDone = typeT + run?.[1].length * 0.16 + 0.4;
    const enterT = run ? tDone + run[2] * 0.5 + 0.6 : 0;
    const isOpen = run && rt < enterT + 0.15;
    const dim = isOpen;
    g.box(0, 0, W, H, "round", dim ? "8" : "7");
    g.text(2, 1, "index.ts", dim ? "8" : "0"); g.text(12, 1, "server.ts", dim ? "8" : "1");
    g.hline(1, W - 2, 2, "─", dim ? "9" : "8");
    CODE.forEach((l, i) => { g.text(2, 3 + i, String(i + 1).padStart(3), dim ? "9" : "7"); g.text(7, 3 + i, l, dim ? "8" : i % 3 === 0 ? "3" : "0"); });
    g.hline(1, W - 2, H - 3, "─", dim ? "9" : "8");
    const toast = run && !isOpen && rt < enterT + 2.6;
    g.text(2, H - 2, toast ? "✓ " + run[3] : "◆ main   0 problems", toast ? "2" : dim ? "8" : "1");
    g.text(W - 24, H - 2, "Ctrl+Shift+P  commands", dim ? "8" : "a");
    if (!isOpen) return g.frame();
    const disp = run[1].slice(0, qn), q = disp.replace(/ /g, "");
    const res = CMDS.map((c) => [c, match(c[0], q)]).filter((r) => r[1]).slice(0, 9);
    const sel = Math.max(0, Math.min(res.length - 1, run[2], rt > tDone ? Math.floor((rt - tDone) / 0.5) : 0));
    const pw = 58, px = Math.round((W - pw) / 2);
    const grow = Math.min(1, rt / 0.2);
    const ph = Math.max(3, Math.round((res.length + 4) * grow));
    g.fill(px, 1, pw, ph, " ");
    g.box(px, 1, pw, ph, "round", "a");
    if (grow < 1) return g.frame();
    g.text(px + 2, 2, ">", "3");
    g.text(px + 4, 2, disp || "Type a command", disp ? "0" : "7");
    if (Math.floor(lt * 3) % 2 === 0) g.set(px + 4 + disp.length, 2, "█", "3");
    g.text(px + pw - 12, 2, `${res.length} results`, "1");
    g.hline(px + 1, px + pw - 2, 3, "─", "8");
    res.forEach(([[name, key], hits], i) => {
      const y = 4 + i;
      const on = i === sel;
      if (on) { g.fill(px + 1, y, pw - 2, 1, "░", "9"); g.set(px + 1, y, "▌", "3"); }
      for (let k = 0; k < name.length; k++) g.set(px + 3 + k, y, name[k], hits.includes(k) && q ? "4" : on ? "0" : "1");
      if (key) g.text(px + pw - 2 - key.length, y, key, "7");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"compiler-output":()=>{
/* compiler-output: a build compiling crates, printing a warning with a code snippet, then finishing. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "compiler-output",
  name: "Compiler Warnings",
  category: "screens",
  note: "A compiler build log that compiles dependencies, prints an unused variable warning with a pointed snippet and finishes green.",
  tags: ["compiler", "build", "terminal", "developer", "cli", "rust"],
  cols: 86, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const DEPS = [
  ["libc", "0.2.158"], ["cfg-if", "1.0.0"], ["memchr", "2.7.4"], ["itoa", "1.0.11"], ["serde", "1.0.210"],
  ["bytes", "1.7.2"], ["log", "0.4.22"], ["smallvec", "1.13.2"], ["regex-syntax", "0.8.4"], ["mio", "1.0.2"],
  ["serde_json", "1.0.128"], ["regex", "1.10.6"], ["tokio", "1.40.0"], ["hyper", "1.4.1"], ["tracing", "0.1.40"],
];
// each output line: [text segments], appears at time
function script() {
  const L = [];
  let tt = 0.6;
  for (const [n, v] of DEPS) { L.push([tt, [["   Compiling ", "2"], [n + " v" + v, "0"]]]); tt += 0.28; }
  L.push([tt, [["   Compiling ", "2"], ["edge-proxy v0.3.0 (/home/dev/edge-proxy)", "0"]]]); tt += 0.9;
  const warn = [
    [["warning", "9"], [": unused variable: `retries`", "0"]],
    [["  --> ", "3"], ["src/upstream.rs:42:9", "1"]],
    [["   |", "3"]],
    [["42 ", "3"], ["|", "3"], ["     let retries = cfg.max_retries;", "0"]],
    [["   |", "3"], ["         ^^^^^^^ ", "9"], ["help: if this is intentional, prefix it: `_retries`", "9"]],
    [["   |", "3"]],
    [["   = ", "3"], ["note", "0"], [": `#[warn(unused_variables)]` on by default", "1"]],
    [[""]],
    [["warning", "9"], [": field `created_at` is never read", "0"]],
    [["  --> ", "3"], ["src/cache.rs:17:5", "1"]],
    [["17 ", "3"], ["|", "3"], ["     created_at: Instant,", "0"]],
    [["   |", "3"], ["     ^^^^^^^^^^", "9"]],
    [[""]],
  ];
  for (const w of warn) { L.push([tt, w]); tt += 0.08; }
  tt += 0.5;
  L.push([tt, [["warning", "9"], [": `edge-proxy` (bin \"edge-proxy\") generated 2 warnings", "0"]]]); tt += 1.2;
  L.push([tt, [["    Finished ", "2"], ["`release` profile [optimized] target(s) in 18.42s", "0"]]]); tt += 0.5;
  L.push([tt, [["     Running ", "2"], ["`target/release/edge-proxy --port 8443`", "0"]]]); tt += 0.4;
  L.push([tt, [["2026-10-18T09:41:07Z ", "7"], [" INFO ", "2"], ["listening on 0.0.0.0:8443, 8 workers", "0"]]]);
  return [L, tt + 3];
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const [L, PERIOD] = script();
  const VIS = H - 5;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " dev@buildbox: ~/edge-proxy ", "1");
    g.text(2, 1, "$ ", "2");
    const cmd = "build --release && run";
    g.text(4, 1, cmd.slice(0, Math.floor(lt / 0.025)), "0");
    const shown = L.filter((l) => l[0] <= lt);
    const start = Math.max(0, shown.length - VIS);
    shown.slice(start).forEach(([, segs], i) => {
      let x = 2;
      for (const [s, c] of segs) { g.text(x, 2 + i, s, c); x += s.length; }
    });
    // progress bar while compiling
    const compiled = shown.filter((l) => l[1][0][0] === "   Compiling ").length;
    const total = DEPS.length + 1;
    const fin = shown.some((l) => l[1][0][0] === "    Finished ");
    if (!fin) {
      const bw = 34, n = Math.round((compiled / total) * bw);
      g.text(2, H - 2, "    Building ", "3");
      g.text(15, H - 2, "[" + "=".repeat(Math.max(0, n - 1)) + (n < bw ? ">" : "=") + " ".repeat(bw - n) + "]", "3");
      g.text(52, H - 2, `${compiled}/${total}: ` + (compiled < total ? (DEPS[compiled] || ["edge-proxy"])[0] : "edge-proxy(bin)"), "0");
    } else if (Math.floor(lt * 3) % 2 === 0) g.set(2, Math.min(H - 2, 2 + shown.length - start), "█", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"coverage-report":()=>{
/* coverage-report: a code coverage table whose bars fill, then the rows re-sort from lowest to highest coverage. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "coverage-report",
  name: "Coverage Report",
  category: "screens",
  note: "A code coverage report where per-file bars fill up, colour by threshold and then re-sort so the weakest files rise to the top.",
  tags: ["coverage", "tests", "terminal", "developer", "ci", "dashboard"],
  cols: 84, rows: 25, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const FILES = [
  ["src/api/handlers.ts", 412, 0.91], ["src/api/middleware.ts", 138, 0.97], ["src/auth/session.ts", 221, 0.84],
  ["src/auth/tokens.ts", 96, 0.99], ["src/billing/invoice.ts", 340, 0.72], ["src/billing/tax.ts", 188, 0.58],
  ["src/db/migrations.ts", 154, 0.41], ["src/db/pool.ts", 77, 0.88], ["src/jobs/scheduler.ts", 263, 0.66],
  ["src/search/index.ts", 301, 0.79], ["src/utils/dates.ts", 64, 1.0], ["src/utils/retry.ts", 52, 0.94],
  ["src/webhooks/sign.ts", 89, 0.83], ["src/webhooks/deliver.ts", 176, 0.54],
];
const PERIOD = 12;
const col = (p) => (p >= 0.9 ? "2" : p >= 0.7 ? "9" : p >= 0.5 ? "4" : "5");

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const sorted = FILES.map((f, i) => i).sort((a, b) => FILES[a][2] - FILES[b][2]);
  const rankOf = new Array(FILES.length);
  sorted.forEach((fi, r) => (rankOf[fi] = r));
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " coverage · ledger-api ", "1");
    const sortP = clamp((lt - 5.5) / 1.2);
    const sp = sortP * sortP * (3 - 2 * sortP);
    const back = clamp((lt - 10.8) / 0.8);
    const ord = sp * (1 - back);
    g.text(2, 1, "File".padEnd(28), "0");
    g.text(30, 1, "Stmts", "0"); g.text(37, 1, "Miss", "0");
    g.text(44, 1, "Cover" + (ord > 0.5 ? " ▲" : "  "), ord > 0.5 ? "3" : "0");
    g.text(53, 1, "Bar", "0");
    g.hline(1, W - 2, 2, "─", "8");
    let totS = 0, totM = 0;
    FILES.forEach(([name, stmts, cov], i) => {
      const y = Math.round(3 + i + (rankOf[i] - i) * ord);
      const p = cov * clamp((lt - 0.4 - i * 0.12) / 1.6);
      const miss = Math.round(stmts * (1 - p));
      totS += stmts; totM += miss;
      const dir = name.lastIndexOf("/") + 1;
      g.text(2, y, name.slice(0, dir), "7"); g.text(2 + dir, y, name.slice(dir), "0");
      g.text(30, y, String(stmts).padStart(5), "1");
      g.text(37, y, String(miss).padStart(4), miss > 50 ? "4" : "1");
      g.text(43, y, (Math.round(p * 1000) / 10).toFixed(1).padStart(5) + "%", col(p));
      const bw = 26, n = Math.round(p * bw);
      g.text(53, y, "█".repeat(n), col(p)); g.text(53 + n, y, "░".repeat(bw - n), "8");
      if (cov < 0.6 && p >= cov - 0.001) g.text(W - 4, y, "!", "5");
    });
    const yT = 3 + FILES.length;
    g.hline(1, W - 2, yT, "─", "8");
    const tp = 1 - totM / totS;
    g.text(2, yT + 1, "TOTAL", "0");
    g.text(30, yT + 1, String(totS).padStart(5), "0"); g.text(37, yT + 1, String(totM).padStart(4), "0");
    g.text(43, yT + 1, (tp * 100).toFixed(1).padStart(5) + "%", col(tp));
    const bw = 26, n = Math.round(tp * bw);
    g.text(53, yT + 1, "█".repeat(n), col(tp)); g.text(53 + n, yT + 1, "░".repeat(bw - n), "8");
    if (lt > 2.6) {
      const ok = tp >= 0.75;
      g.text(2, yT + 3, ok ? "✓" : "✗", ok ? "2" : "5");
      g.text(4, yT + 3, `required coverage of 75% ${ok ? "reached" : "not reached"}, total ${(tp * 100).toFixed(2)}%`, ok ? "2" : "5");
      g.text(2, yT + 4, "legend:", "1");
      [[">=90", "2"], [">=70", "9"], [">=50", "4"], ["<50", "5"]].forEach(([l, c], k) => { g.text(10 + k * 9, yT + 4, "■", c); g.text(12 + k * 9, yT + 4, l, "1"); });
      if (ord > 0.5) g.text(50, yT + 4, "sorted by cover, ascending", "3");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"data-table":()=>{
/* data-table: a service table re-sorting by column while a selection bar walks the rows. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "data-table",
  name: "Data Table",
  category: "screens",
  note: "A service status table that re-sorts by a new column every few seconds while a selection bar walks the rows.",
  tags: ["table", "dashboard", "admin", "app", "data"],
  cols: 82, rows: 21, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const ROWS = [
  ["api-gateway", "eu-west-1", 4821, 112, 0.02, 99.99, 0],
  ["auth", "us-east-1", 3190, 64, 0.01, 99.98, 0],
  ["billing-svc", "eu-west-1", 742, 388, 1.84, 98.72, 1],
  ["search", "ap-south-1", 2115, 241, 0.12, 99.91, 0],
  ["web-app", "us-west-2", 6033, 96, 0.04, 99.97, 0],
  ["worker", "eu-central-1", 418, 1520, 4.61, 96.30, 2],
  ["notifications", "us-east-1", 1287, 143, 0.09, 99.94, 0],
  ["media-cdn", "ap-east-1", 9402, 38, 0.00, 100.0, 0],
  ["reports", "eu-west-1", 96, 802, 0.66, 99.40, 1],
  ["ledger", "us-east-2", 1540, 177, 0.03, 99.96, 0],
];
const COLS = [["Service", 15], ["Region", 14], ["Req/s", 8], ["p95 ms", 10], ["Err %", 9], ["Uptime", 9], ["Status", 11]];
const SORTS = [[2, -1], [3, 1], [4, -1], [0, 1], [5, -1]];
const STEP = 3.2;
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const ST = [["● healthy", "2"], ["● degraded", "4"], ["● down", "5"]];

function rank(si) {
  const [c, d] = SORTS[si];
  const idx = ROWS.map((_, i) => i).sort((a, b) => {
    const va = ROWS[a][c], vb = ROWS[b][c];
    return (typeof va === "string" ? va.localeCompare(vb) : va - vb) * d;
  });
  const r = []; idx.forEach((row, pos) => (r[row] = pos));
  return r;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols;
  const RK = SORTS.map((_, i) => rank(i));
  const N = SORTS.length;
  return (t) => {
    g.clear();
    const lt = t % (N * STEP);
    const si = Math.floor(lt / STEP), f = lt % STEP;
    const prev = RK[(si + N - 1) % N], cur = RK[si];
    const e = ease(f / 0.7);
    g.box(0, 0, W, meta.rows, "round", "7");
    g.text(2, 0, " Services ", "0");
    g.text(W - 22, 0, " ● live · 10 rows ", "2");
    let x = 2;
    COLS.forEach(([name, w], ci) => {
      const on = ci === SORTS[si][0];
      g.text(x, 1, name, on ? "3" : "1");
      if (on) g.set(x + name.length + 1, 1, SORTS[si][1] < 0 ? "▼" : "▲", "3");
      x += w;
    });
    g.hline(1, W - 2, 2, "─", "7");
    const sel = Math.floor(t * 1.6) % ROWS.length;
    // selection bar rides the rank slot
    g.fill(1, 3 + sel * 1 + 0, W - 2, 1, "░", "8");
    g.set(1, 3 + sel, "▌", "3");
    ROWS.forEach((r, i) => {
      const y = Math.round(3 + prev[i] + (cur[i] - prev[i]) * e);
      const moving = prev[i] !== cur[i] && e < 1;
      const isSel = cur[i] === sel && !moving;
      let x = 2;
      const vals = [r[0], r[1], r[2].toLocaleString("en-US"), String(r[3]), r[4].toFixed(2), r[5].toFixed(2) + "%"];
      vals.forEach((v, ci) => {
        const w = COLS[ci][1];
        const s = ci >= 2 ? v.padStart(w - 2) : v;
        let c = ci === 0 ? "0" : "1";
        if (ci === 3 && r[3] > 500) c = "4";
        if (ci === 4 && r[4] > 1) c = "5";
        if (isSel) c = ci === 0 ? "3" : "0";
        if (moving) c = "6";
        for (let k = 0; k < s.length; k++) if (s[k] !== " ") g.set(x + k, y, s[k], c);
        x += w;
      });
      const [label, sc] = ST[r[6]];
      g.text(x, y, label, sc);
    });
    g.hline(1, W - 2, 14, "─", "7");
    const [sc, sd] = SORTS[si];
    g.text(2, 15, `sorted by ${COLS[sc][0].toLowerCase()} ${sd < 0 ? "descending" : "ascending"}`, "1");
    g.text(W - 30, 15, "page 1 of 3   ← prev  next →", "1");
    // summary chips
    g.text(2, 17, "Total req/s", "1"); g.text(2, 18, "35,644", "0");
    g.text(18, 17, "Avg p95", "1"); g.text(18, 18, "352 ms", "0");
    g.text(32, 17, "Incidents", "1"); g.text(32, 18, "2 open", "5");
    const spark = "▁▂▃▅▄▆▅▇▆▅▃▄▅▆▇▆▅▄▆▇█▆▅▄▃▅▆";
    const off = Math.floor(t * 4);
    for (let k = 0; k < 28; k++) g.set(48 + k, 18, spark[(k + off) % spark.length], "3");
    g.text(48, 17, "traffic, last 30 min", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"date-range-picker":()=>{
/* date-range-picker: a two month calendar where a check-in and check-out range is picked and the nights add up. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "date-range-picker",
  name: "Date Range Picker",
  category: "screens",
  note: "A two month calendar where a start date is clicked, the range stretches with the cursor and the night count updates.",
  tags: ["calendar", "date", "picker", "booking", "form", "app"],
  cols: 66, rows: 21, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#2f5a8f"]),
};

// November starts on Sunday (offset 6 with Monday first), December on Tuesday (offset 1)
const MONTHS = [["November 2026", 30, 6], ["December 2026", 31, 1]];
const RUNS = [[[0, 12], [0, 19], [0, 17]], [[0, 26], [1, 4], [1, 2]]];
const SEG = 6.5;
const DOW = "Mo Tu We Th Fr Sa Su";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const ord = (m, d) => m * 100 + d;
  const cell = (m, d) => { const o = MONTHS[m][2] + d - 1; return [3 + m * 32 + (o % 7) * 4, 6 + Math.floor(o / 7) * 2]; };
  return (t) => {
    g.clear();
    const lt = t % (SEG * RUNS.length);
    const ri = Math.floor(lt / SEG), f = lt % SEG;
    const [s, overshoot, e] = RUNS[ri];
    const startSet = f > 1.0, endSet = f > 3.6;
    // hover moves from start to overshoot then back to end
    const idx = (p) => p[0] * 30 + p[1];
    const at = (i) => (i > 30 ? [1, i - 30] : [0, i]);
    let hover;
    if (f < 1.0) hover = s;
    else if (f < 2.6) hover = at(Math.round(idx(s) + ((f - 1.0) / 1.6) * (idx(overshoot) - idx(s))));
    else hover = at(Math.round(idx(overshoot) + Math.min(1, (f - 2.6) / 1.0) * (idx(e) - idx(overshoot))));
    const end = endSet ? e : startSet ? hover : null;
    const a = ord(...s), b = end ? ord(...end) : a;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Select dates ", "0");
    MONTHS.forEach(([name, days, off], m) => {
      const x0 = 3 + m * 32;
      g.text(x0 + Math.floor((27 - name.length) / 2), 2, name, "0");
      if (m === 0) g.text(x0, 2, "◄", "1"); else g.text(x0 + 26, 2, "►", "1");
      g.text(x0, 4, DOW, "7");
      for (let pass = 0; pass < 2; pass++) for (let d = 1; d <= days; d++) {
        const [x, y] = cell(m, d), o = ord(m, d);
        const isS = startSet && o === a, isE = end && startSet && o === b;
        const inR = startSet && o > a && o < b;
        const past = m === 0 && d < 9;
        if (pass === 0) { if (inR) g.fill(x - 1, y, 4, 1, "░", "a"); continue; }
        const ds = String(d).padStart(2);
        if (isS || isE) { g.set(x - 1, y, "[", "3"); g.set(x + 2, y, "]", "3"); g.text(x, y, ds, "9"); continue; }
        const c = inR ? "0" : past ? "8" : (o % 100 + MONTHS[m][2] - 1) % 7 >= 5 ? "1" : "0";
        g.text(x, y, ds, c);
      }
    });
    if (!endSet) { const [hx, hy] = cell(hover[0], hover[1]); g.set(hx + 1, hy + 1, "↖", "4"); }
    g.hline(1, W - 2, H - 5, "─", "8");
    const fmt = (p) => (p[0] ? "Dec " : "Nov ") + p[1];
    const nights = end ? idx(end) - idx(s) : 0;
    g.text(3, H - 4, "Check in", "1"); g.text(3, H - 3, startSet ? fmt(s) : "Add date", startSet ? "0" : "7");
    g.text(18, H - 4, "Check out", "1"); g.text(18, H - 3, endSet ? fmt(e) : "Add date", endSet ? "0" : "7");
    g.text(34, H - 4, "Nights", "1"); g.text(34, H - 3, startSet ? String(nights) : "-", startSet ? "4" : "7");
    g.box(W - 16, H - 4, 13, 3, "round", endSet ? "3" : "8");
    g.text(W - 13, H - 3, "Apply", endSet ? "0" : "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"delivery-route-tracker":()=>{
/* delivery-route-tracker: a food delivery app with a courier moving along a street map route and an ETA counting down. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "delivery-route-tracker",
  name: "Delivery Route Tracker",
  category: "screens",
  note: "A delivery tracking screen where the route draws across a street grid, the courier moves along it and the order steps tick to delivered.",
  tags: ["delivery", "map", "tracking", "route", "app", "mobile"],
  cols: 90, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#21262d", "#2d4a2f"]),
};

// route waypoints on the map grid
const WP = [[6, 4], [6, 10], [20, 10], [20, 16], [38, 16], [38, 22], [52, 22]];
const PERIOD = 18, DRIVE0 = 2.5, DRIVE1 = 14.5;
const STAGES = ["Order placed", "Preparing", "Picked up", "On the way", "Delivered"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  // path cells
  const path = [];
  for (let i = 0; i < WP.length - 1; i++) {
    const [x0, y0] = WP[i], [x1, y1] = WP[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k < n; k++) path.push([x0 + Math.sign(x1 - x0) * k, y0 + Math.sign(y1 - y0) * k, x1 !== x0]);
  }
  path.push([...WP[WP.length - 1], true]);
  const MW = 60, MH = H - 2;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // map: blocks and streets
    for (let y = 1; y < MH; y++) for (let x = 1; x < MW; x++) {
      const sx = (x - 2) % 14 === 0 || x === 6 || x === 52, sy = (y - 4) % 6 === 0;
      if (sx && sy) g.set(x, y, "┼", "7");
      else if (sx) g.set(x, y, "│", "8");
      else if (sy) g.set(x, y, "─", "8");
      else {
        const park = x > 26 && x < 36 && y > 4 && y < 10;
        const water = x > 40 && y < 8 && x + y * 2 < 60;
        g.set(x, y, park ? "▒" : water ? "≈" : "·", park ? "b" : water ? "3" : "a");
      }
    }
    g.text(28, 6, "Elm Park", "2");
    g.text(16, 3, "Harbour St", "1"); g.text(22, 15, "Mill Rd", "1"); g.text(40, 21, "Quay Ln", "1");
    // route
    const p = Math.max(0, Math.min(1, (lt - DRIVE0) / (DRIVE1 - DRIVE0)));
    const pe = p * p * (3 - 2 * p);
    const at = Math.floor(pe * (path.length - 1));
    path.forEach(([x, y, hz], i) => g.set(x, y, i < at ? (hz ? "━" : "┃") : hz ? "╍" : "╏", i < at ? "8" : "3"));
    // origin and destination pins
    g.text(WP[0][0] - 1, WP[0][1] - 1, "▄█▄", "4"); g.text(WP[0][0] - 4, WP[0][1] - 2, "Noodle Bar", "4");
    const [dx, dy] = WP[WP.length - 1];
    g.text(dx - 1, dy - 1, "▄█▄", "2"); g.text(dx - 2, dy + 1, "Home", "2");
    const [cx, cy] = path[at];
    const pulse = Math.floor(lt * 3) % 2;
    g.set(cx, cy, "●", "0");
    if (pulse) { g.set(cx - 1, cy, "(", "3"); g.set(cx + 1, cy, ")", "3"); }
    // side panel
    const px = MW + 1;
    g.box(0, 0, W, H, "round", "7");
    g.vline(MW, 1, H - 2, "│", "7");
    g.text(2, 0, " Track order ", "0");
    const delivered = lt >= DRIVE1 + 0.3;
    const eta = Math.max(0, Math.ceil(14 * (1 - pe)));
    g.text(px + 2, 2, delivered ? "Delivered" : "Arriving in", "1");
    g.text(px + 2, 3, delivered ? "Enjoy your meal" : `${eta} min`, delivered ? "2" : "0");
    if (!delivered) g.text(px + 12, 3, "· 19:" + String(42 - eta).padStart(2, "0"), "1");
    const stage = lt < 0.8 ? 0 : lt < DRIVE0 - 0.5 ? 1 : lt < DRIVE0 + 0.8 ? 2 : delivered ? 4 : 3;
    STAGES.forEach((s, i) => {
      const y = 6 + i * 2, done = i < stage, curS = i === stage;
      g.text(px + 2, y, done ? "✓" : curS ? "●" : "○", done ? "2" : curS ? "3" : "7");
      g.text(px + 4, y, s, curS ? "0" : done ? "1" : "7");
      if (i < 4) g.set(px + 2, y + 1, "│", done ? "2" : "8");
    });
    g.hline(MW + 1, W - 2, 16, "─", "8");
    g.text(px + 2, 17, "Courier", "1");
    g.text(px + 2, 18, "Samir · e-bike", "0");
    g.text(px + 2, 19, "4.9 rating", "9");
    g.text(px + 2, 21, "Order #4471", "1");
    g.text(px + 2, 22, "2x Dan dan noodles", "0");
    g.text(px + 2, 23, "1x Cucumber salad", "0");
    g.text(px + 2, 25, "[ Call ]  [ Message ]", "3");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"dialup-handshake":()=>{
/* dialup-handshake: a terminal program dialing a modem, the handshake noise, status lights and a bulletin board welcome. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "dialup-handshake",
  name: "Dial-Up Handshake",
  category: "screens",
  note: "A retro terminal program that dials out, shows the modem handshake as a noisy signal with front panel lights, connects and lands on a bulletin board.",
  tags: ["retro", "modem", "terminal", "bbs", "nostalgia", "network"],
  cols: 84, rows: 28, fps: 24,
  palette: palette(["#c9d1d9", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd", "#3fb950"]),
};

const PERIOD = 18;
const LIGHTS = ["HS", "AA", "CD", "OH", "RD", "SD", "TR", "MR"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const type = (s, t0, lt, rate = 0.07) => s.slice(0, Math.max(0, Math.floor((lt - t0) / rate)));
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // phases
    const DIAL = 2.6, HAND = 4.4, CONN = 9.6, BBS = 10.6;
    g.box(0, 0, W, H - 4, "double", "3");
    g.text(2, 0, " TERM.EXE  COM2  57600 8-N-1 ", "a");
    const out = [];
    out.push([type("ATZ", 0.2, lt), "9"]);
    if (lt > 0.8) out.push(["OK", "2"]);
    if (lt > 1.1) out.push([type("AT&F1 E1 V1 M1 L2", 1.1, lt, 0.05), "9"]);
    if (lt > 2.1) out.push(["OK", "2"]);
    if (lt > DIAL - 0.2) out.push([type("ATDT 555-0142", DIAL - 0.2, lt, 0.06), "9"]);
    if (lt > DIAL + 1.0) out.push(["DIALING 555-0142 ...", "1"]);
    if (lt > CONN) out.push(["CONNECT 56000/ARQ/V90/LAPM/V42BIS", "2"]);
    out.forEach(([s, c], i) => g.text(2, 1 + i, s, c));
    let y = 1 + out.length;
    // handshake visual
    if (lt > HAND && lt < CONN) {
      const k = lt - HAND;
      y++;
      g.text(2, y, k < 1.2 ? "ringing..." : k < 2.4 ? "answer tone 2100 Hz" : k < 3.8 ? "probing line, training equalizer" : "negotiating error correction", "4");
      y++;
      const BW = W - 6, BH = 7, Y0 = y + 1;
      g.box(2, Y0 - 1, BW + 2, BH + 2, "light", "8");
      for (let x = 0; x < BW; x++) {
        const ph = x * 0.4 + lt * 24;
        let v;
        if (k < 1.2) v = Math.floor(k * 2.5) % 2 === 0 ? Math.sin(ph * 0.5) * 0.7 : 0; // ring bursts
        else if (k < 2.4) v = Math.sin(ph * 0.9) * 0.85; // clean tone
        else {
          const n = Math.sin(ph * 1.7 + Math.sin(x * 0.73 + lt * 31) * 3) * Math.sin(x * 0.21 + lt * 7);
          v = n * (0.6 + 0.4 * Math.sin(lt * 3 + x * 0.05));
        }
        const yy = Math.round(Y0 + (BH - 1) / 2 - v * (BH - 1) / 2);
        g.set(3 + x, yy, "█", k < 2.4 ? "a" : "6");
        const mid = Y0 + (BH - 1) / 2;
        for (let q = Math.min(yy, mid) + 1; q < Math.max(yy, mid); q++) g.set(3 + x, q, "│", k < 2.4 ? "3" : "6");
      }
      y = Y0 + BH + 1;
      const kb = ["2400", "9600", "14400", "28800", "33600", "48000", "56000"];
      if (k > 2.4) g.text(4, y, "rate probe: " + kb.slice(0, 1 + Math.floor((k - 2.4) * 2.2)).join(" → "), "9");
    }
    // BBS welcome
    if (lt > BBS) {
      const k = lt - BBS;
      const ART2 = [
        "  ┌──────────────────────────────────────────┐",
        "  │  ░▒▓ THE LAMPLIGHT BULLETIN BOARD ▓▒░    │",
        "  │      node 2 of 4 · sysop: moth           │",
        "  │      est. 1994 · 3 lines · 2 GB files    │",
        "  └──────────────────────────────────────────┘",
      ];
      const n = Math.min(ART2.length, Math.floor(k / 0.15));
      ART2.slice(0, n).forEach((l, i) => g.text(2, y + 1 + i, l, i === 1 ? "9" : "3"));
      const yy = y + 1 + ART2.length + 1;
      if (k > 1.2) { g.text(4, yy, "Enter your handle: ", "0"); g.text(23, yy, type("NIGHTCRAWLER", BBS + 1.6, lt, 0.09), "2"); }
      if (k > 3.2) { g.text(4, yy + 1, "Password: ", "0"); g.text(14, yy + 1, "*".repeat(Math.max(0, Math.min(8, Math.floor((k - 3.4) / 0.1)))), "1"); }
      if (k > 4.6) g.text(4, yy + 2, "Welcome back! You have 3 new messages.", "2");
      if (k > 5.4) g.text(4, yy + 3, "[M]essages  [F]iles  [D]oors  [C]hat  [G]oodbye", "a");
    }
    // cursor
    if (Math.floor(lt * 3) % 2 === 0 && lt < HAND) g.set(2 + (out[out.length - 1] ? out[out.length - 1][0].length : 0), out.length, "█", "0");
    // modem front panel
    const PY = H - 3;
    g.box(0, PY - 1, W, 4, "round", "7");
    g.text(2, PY, "MODEM 56K", "1");
    LIGHTS.forEach((n, i) => {
      const x = 16 + i * 8;
      let on = false;
      if (n === "MR" || n === "TR") on = true;
      if (n === "HS") on = lt > CONN;
      if (n === "AA") on = true;
      if (n === "OH") on = lt > DIAL + 0.5;
      if (n === "CD") on = lt > CONN;
      if (n === "SD") on = (lt < 2.6 && Math.floor(lt * 9) % 2 === 0) || (lt > BBS && Math.floor(lt * 13 + 1) % 3 === 0);
      if (n === "RD") on = (lt > HAND && Math.floor(lt * 11) % 2 === 0) || (lt > BBS && Math.floor(lt * 17) % 3 !== 0);
      g.set(x, PY, on ? "●" : "○", on ? (n === "CD" || n === "HS" ? "2" : n === "OH" ? "5" : "b") : "8");
      g.text(x + 2, PY, n, "1");
    });
    g.text(2, PY + 1, lt > CONN ? `online 00:${String(Math.floor(lt - CONN)).padStart(2, "0")}  ·  56000 bps  ·  V.42bis` : "offline", lt > CONN ? "2" : "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"disk-partitioner":()=>{
/* disk-partitioner: a curses-style partition editor creating, sizing, writing and formatting a new partition. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "disk-partitioner",
  name: "Partition Editor",
  category: "screens",
  note: "A curses-style partition editor that carves a new partition out of free space, writes the table and formats it.",
  tags: ["disk", "partition", "terminal", "system", "linux", "storage"],
  cols: 82, rows: 27, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const BASE = [
  ["/dev/sda1", 2048, "1G", "EFI System", "3"],
  ["/dev/sda2", 2099200, "64G", "Linux filesystem", "6"],
  ["/dev/sda3", 136317952, "16G", "Linux swap", "4"],
];
const DISK = 476.9; // GiB
const PERIOD = 16;
const MENU = ["New", "Delete", "Resize", "Type", "Write", "Quit"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.text(Math.floor(W / 2) - 12, 0, "Disk: /dev/sda", "0");
    g.text(Math.floor(W / 2) - 25, 1, "Size: 476.94 GiB, 512110190592 bytes, 1000215216 sectors", "1");
    g.text(Math.floor(W / 2) - 25, 2, "Label: gpt, identifier: 4A1F2C0E-77D3-4B9A-9E21-0C6B5D7F31AA", "1");
    // states
    const typed = "320G";
    const sizeTyping = lt >= 2.4 && lt < 4.4;
    const nTyped = Math.max(0, Math.min(typed.length, Math.floor((lt - 2.8) / 0.25)));
    const created = lt >= 4.4;
    const written = lt >= 8.4;
    const fmt = Math.max(0, Math.min(1, (lt - 9.6) / 3.6));
    const rows = BASE.map((r) => r.slice());
    if (created) rows.push(["/dev/sda4", 169872384, "320G", lt >= 6.0 ? "Linux filesystem" : "Linux filesystem", "2"]);
    const usedG = 81 + (created ? 320 : 0);
    const free = (DISK - usedG).toFixed(1) + "G";
    // cursor: 0..3 rows, 4 = free
    let cur = rows.length;
    if (lt < 0.8) cur = 0; else if (lt < 1.4) cur = 2;
    if (created) cur = 3;
    if (lt >= 14.6) cur = 0;
    g.text(4, 4, "Device".padEnd(14) + "Start".padStart(12) + "End".padStart(12) + "Sectors".padStart(12) + "Size".padStart(7) + "  Type", "0");
    let y = 5;
    const all = [...rows, ["Free space", 0, free, "", "7"]];
    all.forEach((r, i) => {
      const sel = i === cur;
      const start = r[1];
      const sectors = r[2].endsWith("G") ? Math.round(parseFloat(r[2]) * 2097152) : 0;
      if (sel) { g.set(2, y, ">>", "9"); g.text(1, y, ">>", "9"); }
      const name = i === all.length - 1 ? "  Free space" : r[0];
      let line = name.padEnd(14);
      line += (start ? String(start) : String(169872384 + (created ? 671088640 : 0))).padStart(12);
      line += (start ? String(start + sectors - 1) : "1000215182").padStart(12);
      line += String(sectors || Math.round(parseFloat(free) * 2097152)).padStart(12);
      line += r[2].padStart(7) + "  " + r[3];
      const fresh = i === 3 && created && lt < 6.2;
      g.text(4, y, line, sel ? "0" : fresh ? "2" : i === all.length - 1 ? "7" : "1");
      if (sel) g.fill(4 + line.length, y, Math.max(0, 76 - line.length), 1, " ");
      y++;
    });
    // partition map bar
    const BX = 4, BW = W - 8, BY = 12;
    g.text(BX, BY - 1, "Layout", "1");
    g.box(BX - 1, BY, BW + 2, 3, "light", "7");
    let bx = BX;
    const segs = [...rows.map((r) => [parseFloat(r[2]), r[4], r[0].slice(5)]), [DISK - usedG, "8", "free"]];
    segs.forEach(([sz, c, lab], i) => {
      let w = Math.max(2, Math.round((sz / DISK) * BW));
      if (i === segs.length - 1) w = BX + BW - bx;
      g.fill(bx, BY + 1, w, 1, c === "8" ? "░" : "█", c);
      if (w > lab.length + 2) g.text(bx + 1, BY + 3, lab, c === "8" ? "7" : c);
      bx += w;
    });
    // detail line
    const dl = all[cur];
    g.hline(0, W - 1, 17, "─", "8");
    g.text(2, 18, "Partition type: ", "1"); g.text(18, 18, dl[3] || "unallocated", "a");
    g.text(2, 19, "Filesystem: ", "1"); g.text(18, 19, i4fs(cur, fmt, dl), "0");
    // menu
    const act = created ? (written ? 4 : lt >= 7.2 ? 4 : 3) : 0;
    let mx = 6;
    MENU.forEach((m, i) => {
      const s = "[" + m + "]";
      g.text(mx, 21, s, i === act ? "9" : "3");
      if (i === act) g.text(mx - 1, 21, "▐", "9"), g.text(mx + s.length, 21, "▌", "9");
      mx += s.length + 4;
    });
    // prompts / messages
    let msg = "", mc = "1";
    if (lt < 2.4) msg = "Create new partition from free space";
    else if (sizeTyping) {
      g.text(4, 23, "Partition size: ", "0");
      g.text(20, 23, typed.slice(0, nTyped), "9");
      if (Math.floor(lt * 3) % 2 === 0) g.set(20 + nTyped, 23, "█", "0");
      msg = "May be followed by M for MiB, G for GiB, T for TiB, or S for sectors.";
    } else if (lt < 7.2) msg = "Created a new partition 4 of type 'Linux filesystem' and of size 320 GiB.", mc = "2";
    else if (lt < 8.4) {
      g.text(4, 23, "Are you sure you want to write the partition table to disk? ", "0");
      const yes = "yes".slice(0, Math.max(0, Math.floor((lt - 7.6) / 0.2)));
      g.text(64, 23, yes, "9");
    } else if (lt < 9.6) msg = "The partition table has been altered. Syncing disks.", mc = "2";
    else if (fmt < 1) {
      g.text(4, 23, "mkfs /dev/sda4  writing inode tables:", "0");
      const n = Math.round(fmt * 2560);
      g.text(42, 23, `${n}/2560`, "9");
      const bw = 30, k = Math.round(fmt * bw);
      g.text(4, 24, "█".repeat(k), "2"); g.text(4 + k, 24, "░".repeat(bw - k), "8");
    } else msg = "Filesystem UUID 9c3e1a5b ready. Mounted at /srv/data.", mc = "2";
    if (msg) g.text(4, 24, msg, mc);
    g.text(2, H - 1, "↑↓ select   ←→ menu   Enter confirm", "7");
    return g.frame();
  };
  function i4fs(cur, fmt, dl) {
    if (cur === 0) return "vfat   /boot/efi";
    if (cur === 1) return "ext4   /";
    if (cur === 2) return "swap";
    if (cur === 3 && dl[0] === "/dev/sda4") return fmt >= 1 ? "ext4   /srv/data" : fmt > 0 ? "formatting..." : "none";
    return dl[2] + " unallocated";
  }
}

return {meta,create:makeArtwork};
},
"dns-resolver-chain":()=>{
/* dns-resolver-chain: a DNS lookup hopping from the client through resolver, root, TLD and authoritative servers. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "dns-resolver-chain",
  name: "DNS Resolver Chain",
  category: "screens",
  note: "A DNS lookup diagram where a query packet hops from the client to the resolver, root, TLD and authoritative servers and the answer returns.",
  tags: ["dns", "network", "diagram", "terminal", "developer", "education"],
  cols: 96, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const NODES = [
  ["laptop", "stub client", 3, 11],
  ["resolver", "10.0.0.1", 23, 11],
  ["root", "a.root-servers", 50, 2],
  ["TLD .dev", "ns1.tld-dev", 74, 7],
  ["authoritative", "ns.example.dev", 74, 16],
];
const BW = 18, BH = 4;
// hops: [from, to, label, answer?]
const HOPS = [
  [0, 1, "A? shop.example.dev", 0],
  [1, 2, "A? shop.example.dev", 0],
  [2, 1, "refer: .dev NS", 1],
  [1, 3, "A? shop.example.dev", 0],
  [3, 1, "refer: example.dev NS", 1],
  [1, 4, "A? shop.example.dev", 0],
  [4, 1, "A 203.0.113.42 ttl 300", 1],
  [1, 0, "A 203.0.113.42", 1],
];
const HOP = 1.1, PERIOD = 0.6 + HOPS.length * HOP + 3.2;
const MS = [1, 18, 18, 22, 22, 31, 31, 1];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const center = (i) => [NODES[i][2] + BW / 2, NODES[i][3] + BH / 2];
  const edge = (a, b) => {
    // connect box edges horizontally/vertically
    const [ax, ay] = center(a), [bx, by] = center(b);
    const sx = bx > ax ? NODES[a][2] + BW : NODES[a][2] - 1, ex = bx > ax ? NODES[b][2] - 1 : NODES[b][2] + BW;
    return [sx, ay, ex, by];
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const hi = Math.floor((lt - 0.6) / HOP), hk = ((lt - 0.6) % HOP) / HOP;
    const cur = hi >= 0 && hi < HOPS.length ? HOPS[hi] : null;
    // links (static)
    [[0, 1], [1, 2], [1, 3], [1, 4]].forEach(([a, b]) => {
      const [x0, y0, x1, y1] = edge(a, b);
      const active = cur && ((cur[0] === a && cur[1] === b) || (cur[0] === b && cur[1] === a));
      g.line(x0, y0, x1, y1, active ? "•" : "·", active ? "3" : "7");
    });
    // boxes
    NODES.forEach(([name, sub, x, y], i) => {
      const lit = cur && (cur[0] === i || cur[1] === i);
      const done = hi >= HOPS.length;
      const c = lit ? (cur[3] ? "2" : "9") : done && (i === 0 || i === 1) ? "2" : "7";
      g.box(x, y, BW, BH, "round", c);
      g.text(x + 2, y + 1, name, lit ? "0" : "3");
      g.text(x + 2, y + 2, sub, "1");
    });
    // packet
    if (cur) {
      const [x0, y0, x1, y1] = cur[0] < cur[1] || cur[1] !== 0 && cur[0] > cur[1] ? edge(cur[0], cur[1]) : edge(cur[0], cur[1]);
      const e = Math.min(1, hk * 1.25);
      const px = x0 + (x1 - x0) * e, py = y0 + (y1 - y0) * e;
      // trail
      for (let k = 1; k <= 4; k++) {
        const ee = Math.max(0, e - k * 0.05);
        g.set(Math.round(x0 + (x1 - x0) * ee), Math.round(y0 + (y1 - y0) * ee), k < 2 ? "•" : "·", cur[3] ? "2" : "9");
      }
      g.set(Math.round(px), Math.round(py), "●", cur[3] ? "2" : "9");
      const lab = `${NODES[cur[0]][0]} → ${NODES[cur[1]][0]}: ${cur[2]}`;
      g.text(2, 18, "▶ " + lab, cur[3] ? "2" : "9");
    }
    g.text(2, 1, "query", "1"); g.text(8, 1, "shop.example.dev", "0"); g.text(25, 1, "type A · class IN", "1");
    g.text(2, 2, "recursion desired · edns 1232", "7");
    // cache badge
    if (hi >= 6 || hi < 0) g.text(24, 16, hi < 0 ? "cache: empty" : "cache: stored 300s", hi < 0 ? "7" : "a");
    // log
    const LY = 21;
    g.hline(0, W - 1, LY - 1, "─", "8");
    g.text(1, LY, "$ dig shop.example.dev +trace", "0");
    const shown = HOPS.slice(0, Math.max(0, Math.min(HOPS.length, hi + (hk > 0.8 ? 1 : 0))));
    const tail = shown.slice(-4);
    tail.forEach((h, i) => {
      const y = LY + 1 + i;
      g.text(1, y, `${NODES[h[0]][0]} → ${NODES[h[1]][0]}`.padEnd(30), "1");
      g.text(32, y, h[2], h[3] ? "2" : "9");
      g.text(60, y, `${MS[HOPS.indexOf(h)]} ms`, "7");
    });
    if (hi >= HOPS.length) {
      g.text(1, H - 1, ";; ANSWER  shop.example.dev.  300  IN  A  203.0.113.42", "2");
      g.text(W - 26, H - 1, "Query time: 143 msec", "1");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"download-queue":()=>{
/* download-queue: a download manager with sizes, speeds, ETAs and bars finishing one by one. */
const { Grid, palette, noise2 }=lib_kit;

const meta = {
  slug: "download-queue",
  name: "Download Queue",
  category: "screens",
  note: "A download manager where six files report size, speed and time left, then finish one by one.",
  tags: ["download", "progress", "loader", "app", "terminal"],
  cols: 80, rows: 24, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

// name, size MB, duration s, start s, colour
const FILES = [
  ["podcast-ep-142.mp3", 58, 2.6, 0.0, "6"],
  ["design-assets-q4.zip", 864, 5.2, 0.2, "4"],
  ["toolchain-arm64.pkg", 212, 4.1, 0.6, "3"],
  ["backup-2026-10-17.sql.gz", 2150, 8.4, 0.1, "9"],
  ["os-image-24.04-amd64.iso", 4710, 10.6, 0.3, "2"],
  ["training-set-v3.tar.gz", 12400, 12.4, 0.4, "5"],
];
const PERIOD = 15;
const fmt = (mb) => (mb >= 1000 ? (mb / 1000).toFixed(1) + " GB" : mb.toFixed(mb < 100 ? 1 : 0) + " MB");
const mmss = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0");

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, meta.rows, "round", "7");
    let active = 0, total = 0, got = 0, rate = 0;
    FILES.forEach(([name, size, dur, st, c], i) => {
      const y = 2 + i * 3;
      const raw = Math.max(0, Math.min(1, (lt - st) / dur));
      const p = raw < 1 ? raw * (0.92 + 0.08 * noise2(i * 3.1, lt * 0.8)) : 1;
      const done = raw >= 1 && lt < PERIOD - 0.6;
      const speed = (size / dur) * (0.75 + 0.5 * noise2(i * 7.7, lt * 1.7));
      total += size; got += size * p;
      if (!done) { active++; rate += speed; }
      g.set(2, y, done ? "✓" : "↓", done ? "2" : c);
      g.text(4, y, name, done ? "1" : "0");
      const sz = done ? fmt(size) : `${fmt(size * p)} / ${fmt(size)}`;
      g.text(W - 3 - sz.length, y, sz, "1");
      const bw = 44, n = Math.round(p * bw);
      g.text(4, y + 1, "█".repeat(n), done ? "2" : c);
      g.text(4 + n, y + 1, "░".repeat(bw - n), "8");
      g.text(49, y + 1, String(Math.floor(p * 100)).padStart(3) + "%", "0");
      if (done) g.text(55, y + 1, "Completed", "2");
      else {
        const sp = speed >= 1000 ? (speed / 1000).toFixed(1) + " GB/s" : speed.toFixed(1) + " MB/s";
        g.text(55, y + 1, sp.padStart(10), "3");
        g.text(W - 12, y + 1, "eta " + mmss((1 - p) * dur * 6), "1");
      }
    });
    g.text(2, 0, ` Downloads · ${active} active `, "0");
    g.hline(1, W - 2, meta.rows - 3, "─", "8");
    g.text(2, meta.rows - 2, `${fmt(got)} of ${fmt(total)}`, "0");
    g.text(26, meta.rows - 2, `↓ ${rate >= 1000 ? (rate / 1000).toFixed(1) + " GB/s" : rate.toFixed(1) + " MB/s"}`, "3");
    g.text(W - 26, meta.rows - 2, "[ Pause all ]  [ Clear ]", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"file-tree":()=>{
/* file-tree: a project explorer with folders expanding and collapsing under a moving cursor. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "file-tree",
  name: "File Tree",
  category: "screens",
  note: "A project explorer where a cursor walks the tree, opening and closing folders as it goes.",
  tags: ["ide", "editor", "explorer", "terminal", "readme"],
  cols: 54, rows: 26, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const D = (name, kids, open = false) => ({ name, kids, open });
const F = (name, git = "") => ({ name, git });
const tree = () => D("api-gateway", [
  D(".github", [D("workflows", [F("ci.yml"), F("release.yml")])]),
  D("src", [
    D("routes", [F("auth.ts", "M"), F("billing.ts", "U"), F("users.ts")]),
    D("middleware", [F("cors.ts"), F("rateLimit.ts", "M")]),
    F("index.ts"), F("server.ts"),
  ]),
  D("tests", [F("auth.test.ts"), F("users.test.ts")]),
  F(".env.example"), F("package.json", "M"), F("tsconfig.json"), F("README.md"),
], true);

// d = down, u = up, o = toggle folder at cursor
const SCRIPT = "ddoddoddduuuoddoddduuuuuoddoddduuuuoduuu".split("");
const STEP = 0.42;

function flatten(node, depth, prefix, last, out) {
  out.push({ node, depth, prefix, last });
  if (node.kids && node.open) node.kids.forEach((k, i) => {
    const l = i === node.kids.length - 1;
    flatten(k, depth + 1, depth === 0 ? "" : prefix + (last ? "   " : "│  "), l, out);
  });
  return out;
}
const extCol = (n) => n.endsWith(".ts") ? "3" : n.endsWith(".yml") ? "6" : n.endsWith(".json") ? "9" : n.endsWith(".md") ? "0" : "1";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const PERIOD = SCRIPT.length * STEP + 1.5;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const root = tree();
    let cur = 0;
    const steps = Math.min(SCRIPT.length, Math.floor(lt / STEP));
    let rows = flatten(root, 0, "", true, []);
    for (let i = 0; i < steps; i++) {
      const a = SCRIPT[i];
      if (a === "d") cur = Math.min(rows.length - 1, cur + 1);
      else if (a === "u") cur = Math.max(0, cur - 1);
      else if (rows[cur].node.kids) { rows[cur].node.open = !rows[cur].node.open; rows = flatten(root, 0, "", true, []); }
    }
    const W = meta.cols, H = meta.rows;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " EXPLORER ", "1");
    g.text(W - 12, 0, " ◆ main ", "6");
    g.text(2, 1, "api-gateway", "0"); g.text(W - 14, 1, "3 changes", "4");
    g.hline(1, W - 2, 2, "─", "8");
    rows.forEach((r, i) => {
      const y = 3 + i;
      if (y > H - 4) return;
      const sel = i === cur;
      if (sel) { g.fill(1, y, W - 2, 1, "░", "8"); g.set(1, y, "▌", "3"); }
      const n = r.node;
      let x = 3;
      if (r.depth > 0) { const p = r.prefix + (r.last ? "└─ " : "├─ "); for (let k = 0; k < p.length; k++) if (p[k] !== " ") g.set(x + k, y, p[k], "7"); x += p.length; }
      if (n.kids) {
        g.set(x, y, n.open ? "▼" : "▶", sel ? "0" : "1");
        g.text(x + 2, y, n.name + "/", sel ? "0" : "3");
      } else {
        g.set(x, y, "•", extCol(n.name));
        g.text(x + 2, y, n.name, sel ? "0" : n.git === "M" ? "4" : n.git === "U" ? "2" : "0");
        if (n.git) g.set(W - 3, y, n.git, n.git === "M" ? "4" : "2");
      }
    });
    const node = rows[cur].node;
    g.hline(1, W - 2, H - 3, "─", "8");
    g.text(2, H - 2, node.kids ? (node.open ? "▼ " : "▶ ") + node.name + "/" : "• " + node.name, "0");
    g.text(W - 20, H - 2, node.kids ? `${node.kids.length} items` : "TypeScript", "1");
    g.text(W - 9, H - 2, `${cur + 1}/${rows.length}`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"flame-graph":()=>{
/* flame-graph: a CPU profiler flame graph that settles as samples accumulate, with a cursor inspecting frames. */
const { Grid, palette, rng, clamp }=lib_kit;

const meta = {
  slug: "flame-graph",
  name: "Profiler Flame Graph",
  category: "screens",
  note: "A CPU profiler flame graph whose stacks grow and settle as samples come in while a cursor inspects the hottest frames.",
  tags: ["profiler", "performance", "flamegraph", "developer", "dashboard", "terminal"],
  cols: 100, rows: 26, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff",
    "#b62324", "#d1462b", "#e2662f", "#ec8a3a", "#f2a649", "#f5c35c", "#f8dc76"]),
};

// tree: [name, selfWeight, children]
const N = (n, w, k = []) => [n, w, k];
const TREE = N("all", 0, [
  N("main", 1, [
    N("http::serve", 2, [
      N("router::dispatch", 1, [
        N("handlers::search", 2, [
          N("index::query", 4, [N("tokenize", 6), N("bm25::score", 14, [N("f64::ln", 5)]), N("heap::push", 4)]),
          N("json::encode", 9, [N("fmt::write", 4)]),
        ]),
        N("handlers::orders", 2, [N("db::query", 3, [N("pool::acquire", 3), N("pg::wire::read", 8)]), N("serde::de", 6)]),
      ]),
      N("tls::read", 3, [N("aes_gcm::open", 7)]),
    ]),
    N("gc::collect", 3, [N("mark", 6), N("sweep", 4)]),
  ]),
  N("tokio::worker", 1, [N("epoll_wait", 7), N("park", 2)]),
]);

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  // flatten with noise seeds
  const nodes = [];
  const r = rng(9);
  (function walk(n, d, parent) {
    const o = { name: n[0], self: n[1], kids: [], d, parent, seed: r() };
    nodes.push(o);
    if (parent) parent.kids.push(o);
    n[2].forEach((k) => walk(k, d + 1, o));
    return o;
  })(TREE, 0, null);
  const root = nodes[0];
  const total = (o) => (o.tot = o.self + o.kids.reduce((a, k) => a + total(k), 0));
  total(root);
  const PERIOD = 14;
  const GW = W - 4, BASE = H - 7;
  const HOT = ["bm25::score", "pg::wire::read", "aes_gcm::open", "json::encode", "mark"];
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const prog = clamp(lt / 6);
    const samples = Math.floor(48213 * (1 - Math.pow(1 - prog, 2)));
    // weights: noisy early, converging; deeper frames appear as samples grow
    const wOf = (o) => {
      const noise = (1 - prog) * 0.8 * Math.sin(lt * 3 + o.seed * 40);
      return Math.max(0.01, o.tot * (1 + noise));
    };
    const maxD = 1 + Math.floor(prog * 7);
    const layout = [];
    (function place(o, x, w) {
      if (o.d > maxD) return;
      layout.push([o, x, w]);
      const sum = o.kids.reduce((a, k) => a + wOf(k), 0) + o.self;
      let cx = x;
      for (const k of o.kids) { const kw = (wOf(k) / sum) * w; place(k, cx, kw); cx += kw; }
    })(root, 0, GW);
    g.text(2, 0, "cpu profile · search-api pid 4182 · 99 Hz", "0");
    g.text(W - 22, 0, `samples ${samples.toLocaleString("en-US").padStart(7)}`, "5");
    g.hline(0, W - 1, 1, "─", "3");
    // cursor walks hot frames once settled
    const hi = lt > 6.5 ? HOT[Math.floor((lt - 6.5) / 1.5) % HOT.length] : null;
    let hiInfo = null;
    for (const [o, x, w] of layout) {
      const y = BASE - o.d * 2;
      const x0 = 2 + Math.round(x), x1 = 2 + Math.round(x + w) - 1;
      if (x1 - x0 < 0 || y < 2) continue;
      const heat = clamp(o.self / Math.max(1, o.tot) + o.seed * 0.35);
      const c = "6789abc"[Math.min(6, Math.floor(heat * 7))];
      const isHi = hi && o.name === hi;
      for (let xx = x0; xx <= x1; xx++) {
        g.set(xx, y, xx === x1 && x1 > x0 ? "▌" : "█", isHi ? "0" : c);
        g.set(xx, y - 1, xx === x1 && x1 > x0 ? " " : "▄", isHi ? "0" : c);
      }
      if (x1 - x0 >= 4) {
        const lab = o.name.slice(0, x1 - x0 - 1);
        g.text(x0 + 1, y, lab, isHi ? "5" : "0");
      }
      if (isHi) hiInfo = [o, x0, y];
    }
    g.hline(0, W - 1, H - 6, "─", "3");
    if (hiInfo) {
      const [o, x0, y] = hiInfo;
      g.set(x0, y - 2, "▼", "0");
      const pct = (o.tot / root.tot) * 100;
      g.text(2, H - 5, "▶ " + o.name, "0");
      g.text(26, H - 5, `${pct.toFixed(1)}% of samples`, "c");
      g.text(46, H - 5, `self ${((o.self / root.tot) * 100).toFixed(1)}%`, "a");
      let p = o.parent, path = [];
      while (p && p.parent) { path.unshift(p.name); p = p.parent; }
      g.text(2, H - 4, path.join(" → ").slice(0, W - 4), "1");
    } else {
      g.text(2, H - 5, prog < 1 ? "recording" + ".".repeat(1 + Math.floor(lt * 3) % 3) : "profile complete", prog < 1 ? "4" : "4");
      const bw = 40, n = Math.round(prog * bw);
      g.text(2, H - 4, "█".repeat(n), "4"); g.text(2 + n, H - 4, "░".repeat(bw - n), "3");
    }
    g.text(2, H - 2, "click a frame to zoom · / search · r reset · s sort by self", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"form-validation-errors":()=>{
/* form-validation-errors: a sign up form submitted too early, errors appearing under fields, then fixed one by one. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "form-validation-errors",
  name: "Form Validation Errors",
  category: "screens",
  note: "A form is submitted half filled, red errors drop in under each bad field, then each one is corrected until it submits clean.",
  tags: ["form", "validation", "errors", "signup", "app", "input"],
  cols: 70, rows: 27, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

// label, first value, error, fixed value
const F = [
  ["Full name", "Jonas Weber", null, null],
  ["Work email", "jonas@weber", "Enter a valid email address", "jonas@weber-design.de"],
  ["Company size", "", "Choose a company size", "11 to 50"],
  ["Phone", "+49 30 12", "Phone number looks too short", "+49 30 1234 5678"],
];
const SUBMIT1 = 1.2, FIX0 = 3.2, FIXD = 1.9, PERIOD = 14.5;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const shake = lt >= SUBMIT1 && lt < SUBMIT1 + 0.4 ? Math.round(Math.sin(lt * 50) * 1.5) : 0;
    let fixI = 0;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Request a demo ", "0");
    let errors = 0;
    const submit2 = FIX0 + 3 * FIXD + 0.4;
    F.forEach(([label, v1, err, v2], i) => {
      const y = 2 + i * 5;
      let val = v1, state = "idle", focus = false;
      if (err) {
        const fi = fixI++;
        const a = FIX0 + fi * FIXD;
        if (lt >= SUBMIT1) state = "err";
        if (lt >= a) {
          focus = lt < a + FIXD - 0.2;
          const target = v2;
          // erase back to common prefix then type
          let pre = 0; while (pre < v1.length && v1[pre] === target[pre]) pre++;
          const er = v1.length - pre, steps = Math.floor((lt - a) / 0.06);
          if (steps < er) val = v1.slice(0, v1.length - steps);
          else val = target.slice(0, Math.min(target.length, pre + steps - er));
          if (val === target) state = "ok";
        }
      } else if (lt >= SUBMIT1) state = "ok";
      if (state === "err") errors++;
      const bc = state === "err" ? "5" : focus ? "3" : state === "ok" ? "2" : "8";
      const x = 3 + (state === "err" ? shake : 0);
      g.text(x, y, label, state === "err" ? "5" : "1");
      if (i === 0 || i === 1) g.text(x + label.length + 1, y, "*", "5");
      g.box(x, y + 1, 52, 3, focus ? "heavy" : "round", bc);
      if (i === 2) {
        g.text(x + 2, y + 2, val || "Select...", val ? "0" : "7");
        g.text(x + 48, y + 2, "▼", "1");
      } else g.text(x + 2, y + 2, val, "0");
      if (focus && Math.floor(lt * 4) % 2 === 0 && i !== 2) g.set(x + 2 + val.length, y + 2, "▏", "3");
      if (state === "ok") g.text(x + 49, y + 2, "✓", "2");
      if (state === "err") { g.text(x + 49, y + 2, "!", "5"); g.text(x + 2, y + 4, "✗ " + err, "5"); }
    });
    // inline error list on right shown as compact
    const done = lt >= submit2;
    g.box(3, 22, 18, 3, lt >= submit2 && lt < submit2 + 0.3 ? "heavy" : "round", done ? "2" : "3");
    g.text(6, 23, done ? "✓ Sent" : "Submit", done ? "2" : "0");
    if (lt >= SUBMIT1 && !done) {
      const m = errors ? `${errors} field${errors > 1 ? "s" : ""} need attention` : "Looks good, ready to submit";
      g.text(24, 23, (errors ? "▲ " : "✓ ") + m, errors ? "4" : "2");
    }
    if (done) g.text(24, 23, "Thanks, we will be in touch within a day.", "1");
    g.text(3, H - 2, "* required", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"git-log-graph":()=>{
/* git-log-graph: a git commit graph with branches and merges, new commits landing on top. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "git-log-graph",
  name: "Git Log Graph",
  category: "screens",
  note: "A git log graph with feature branches merging back into main as new commits land on top.",
  tags: ["git", "terminal", "developer", "readme", "cli"],
  cols: 84, rows: 24, fps: 12,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#f2cc60", "#56d4dd"]),
};

// newest first; m = merge commit, c = commit, "" = connector row
const PAT = [
  ["*   ", "m"], ["|\\  ", ""], ["| * ", "b"], ["| * ", "b"], ["* | ", "c"], ["|/  ", ""], ["*   ", "c"], ["*   ", "c"],
  ["*   ", "m"], ["|\\  ", ""], ["| * ", "b"], ["| * ", "b"], ["| * ", "b"], ["|/  ", ""], ["*   ", "c"],
];
const CP = PAT.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0);
const NC = CP.length, NP = PAT.length;
const MAIN = ["fix: retry flaky webhook delivery", "chore: bump deps", "docs: update API reference", "perf: cache tenant lookups", "fix: null check in session refresh", "chore: tidy logging", "ci: run tests on node 22"];
const BR = [
  ["feat/billing", "add invoice export endpoint", "wire stripe-like webhook stub", "add usage meter"],
  ["feat/auth", "add refresh token rotation", "hash api keys at rest", "expire idle sessions"],
  ["fix/rate-limit", "use sliding window counter", "add burst allowance", "log throttled clients"],
  ["feat/search", "index users by email", "add fuzzy match", "paginate results"],
];
const WHO = ["kai", "maya", "omar", "lena", "dev", "ana"];
const hash = (n) => { let h = (n * 2654435761) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1274126177) >>> 0; return h.toString(16).padStart(8, "0").slice(0, 7); };
const mod = (a, b) => ((a % b) + b) % b;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const STEP = 1.4;
  return (t) => {
    g.clear();
    const k = Math.floor(t / STEP), f = (t % STEP) / STEP;
    // commit index c (decreasing upward). k-th new commit is c = -k.
    const rowOf = (c) => Math.floor(c / NC) * NP + CP[mod(c, NC)];
    const top = rowOf(-k);
    const W = meta.cols;
    g.box(0, 0, W, meta.rows, "round", "7");
    g.text(2, 0, " $ git log --graph --oneline --all ", "1");
    let cIdx = -k;
    for (let y = 1; y < meta.rows - 1; y++) {
      const row = top + y - 1;
      const [gr, kind] = PAT[mod(row, NP)];
      for (let i = 0; i < gr.length; i++) {
        const ch = gr[i];
        if (ch === " ") continue;
        g.set(2 + i, y, ch, ch === "*" ? (i === 0 ? "3" : "6") : i === 0 ? "3" : "6");
      }
      if (!kind) continue;
      const c = cIdx++;
      const n = -c; // commit number, higher = newer
      const cyc = Math.floor(row / NP), br = BR[mod(cyc, BR.length)];
      const fresh = c === -k && f < 0.5;
      let x = 7;
      g.text(x, y, hash(n + 99991), fresh ? "8" : "4"); x += 8;
      if (c === -k) { g.text(x, y, "(", "8"); g.text(x + 1, y, "HEAD -> ", "9"); g.text(x + 9, y, "main", "2"); g.text(x + 13, y, ", ", "8"); g.text(x + 15, y, "origin/main", "5"); g.text(x + 26, y, ")", "8"); x += 28; }
      let msg;
      if (kind === "m") { msg = `Merge pull request #${mod(n * 7 + 311, 900) + 100} from ${br[0]}`; if (mod(cyc, 2) === 0) { const tag = "(tag: v1." + (mod(Math.floor(n / 4) + 40, 80) + 10) + ".0)"; g.text(x, y, tag, "8"); x += tag.length + 1; msg = `Merge #${mod(n * 7 + 311, 900) + 100} from ${br[0]}`; } }
      else if (kind === "b") { msg = br[0].split("/")[0] + ": " + br[1 + mod(n, 3)]; }
      else msg = MAIN[mod(n, MAIN.length)];
      const age = (k + c) * 7 + 2;
      const when = c === -k ? "just now" : age < 60 ? age + "m ago" : Math.floor(age / 60) + "h ago";
      const who = WHO[mod(n * 5, WHO.length)];
      const room = W - 2 - x - 18;
      g.text(x, y, msg.length > room ? msg.slice(0, room - 2).trimEnd() + ".." : msg, fresh ? "2" : kind === "m" ? "0" : kind === "b" ? "0" : "0");
      g.text(W - 18, y, who.padEnd(6), "6");
      g.text(W - 11, y, when.padStart(9), fresh ? "2" : "1");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"heap-map":()=>{
/* heap-map: a memory allocator heap map where blocks are allocated and freed, fragmenting until compaction. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "heap-map",
  name: "Heap Allocator Map",
  category: "screens",
  note: "A memory allocator page map where blocks are allocated and freed, fragmentation builds up and a compaction pass packs it tight.",
  tags: ["memory", "allocator", "heap", "developer", "dashboard", "terminal"],
  cols: 84, rows: 28, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd", "#ff9bce"]),
};

const MW = 48, MH = 20, CELLS = MW * MH;
const KINDS = [["buffer", "3"], ["string", "2"], ["node", "6"], ["vec", "4"], ["map", "a"], ["image", "b"]];
const RUN = 10, COMPACT = 2.2, PERIOD = RUN + COMPACT + 1.5;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  // precompute a deterministic event list: [time, op, id, size]
  const r = rng(21);
  const ev = [];
  const live = [];
  let id = 1;
  for (let tt = 0; tt < RUN; tt += 0.07) {
    if (live.length > 6 && r() < (tt < 5 ? 0.3 : 0.47)) {
      const k = Math.floor(r() * live.length);
      ev.push([tt, "free", live[k]]); live.splice(k, 1);
    } else {
      const size = Math.floor(3 + Math.pow(r(), 1.7) * 56);
      ev.push([tt, "alloc", id, size, Math.floor(r() * KINDS.length)]); live.push(id++);
    }
  }
  const mem = new Int16Array(CELLS);
  const kindOf = new Map(), sizeOf = new Map(), addrOf = new Map();
  function simulate(lt) {
    mem.fill(0); kindOf.clear(); sizeOf.clear(); addrOf.clear();
    const log = [];
    let fails = 0;
    for (const e of ev) {
      if (e[0] > lt) break;
      if (e[1] === "alloc") {
        const [, , i, size, kind] = e;
        // first fit
        let run = 0, at = -1;
        for (let c = 0; c < CELLS; c++) { run = mem[c] ? 0 : run + 1; if (run === size) { at = c - size + 1; break; } }
        if (at < 0) { fails++; log.push(["alloc", i, size, -1]); continue; }
        for (let c = at; c < at + size; c++) mem[c] = i;
        kindOf.set(i, kind); sizeOf.set(i, size); addrOf.set(i, at);
        log.push(["alloc", i, size, at]);
      } else {
        const i = e[2];
        if (!addrOf.has(i)) continue;
        const at = addrOf.get(i), size = sizeOf.get(i);
        for (let c = at; c < at + size; c++) mem[c] = 0;
        log.push(["free", i, size, at]);
        addrOf.delete(i);
      }
    }
    return [log, fails];
  }
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const [log, fails] = simulate(Math.min(lt, RUN));
    // compaction: slide used cells left progressively
    let cm = mem;
    const cp = Math.max(0, Math.min(1, (lt - RUN) / COMPACT));
    if (cp > 0) {
      const used = []; for (let c = 0; c < CELLS; c++) if (mem[c]) used.push(c);
      cm = new Int16Array(CELLS);
      const moved = Math.floor(cp * used.length);
      for (let k = 0; k < used.length; k++) cm[k < moved ? k : used[k]] = mem[used[k]];
    }
    if (lt > RUN + COMPACT + 0.9) cm = new Int16Array(CELLS);
    g.box(0, 0, MW + 4, MH + 3, "round", "7");
    g.text(2, 0, " heap · arena 0 · 4 KiB pages ", "1");
    g.text(2, 1, "0x7f3a00000000", "7");
    for (let c = 0; c < CELLS; c++) {
      const x = 2 + (c % MW), y = 2 + Math.floor(c / MW);
      const v = cm[c];
      if (!v) { g.set(x, y, "·", "8"); continue; }
      const k = KINDS[kindOf.get(v) ?? 0];
      const edge = c + 1 < CELLS && cm[c + 1] !== v;
      g.set(x, y, edge ? "▌" : "█", k[1]);
    }
    // stats
    let used = 0, largest = 0, run = 0, holes = 0;
    for (let c = 0; c < CELLS; c++) {
      if (cm[c]) { used++; if (run) holes++; run = 0; } else { run++; if (run > largest) largest = run; }
    }
    const free = CELLS - used;
    const frag = free ? 1 - largest / free : 0;
    const SX = MW + 6;
    g.text(SX, 1, "ARENA STATS", "0");
    const row = (y, k, v, c = "0") => { g.text(SX, y, k, "1"); g.text(SX + 13, y, v, c); };
    row(3, "pages", String(CELLS));
    row(4, "used", `${used} (${Math.round((used / CELLS) * 100)}%)`, "3");
    row(5, "free", String(free), "2");
    row(6, "largest run", String(largest), "2");
    row(7, "free holes", String(holes), holes > 20 ? "4" : "0");
    row(8, "fragment", `${Math.round(frag * 100)}%`, frag > 0.6 ? "5" : frag > 0.35 ? "9" : "2");
    const bw = 20, n = Math.round(frag * bw);
    g.text(SX, 9, "█".repeat(n), frag > 0.6 ? "5" : "9"); g.text(SX + n, 9, "░".repeat(bw - n), "8");
    row(10, "failed", String(fails), fails ? "5" : "1");
    KINDS.forEach(([name, c], i) => { g.text(SX + (i % 2) * 12, 12 + Math.floor(i / 2), "█", c); g.text(SX + 2 + (i % 2) * 12, 12 + Math.floor(i / 2), name, "1"); });
    g.text(SX, 16, "CALLS", "0");
    const tail = cp > 0 ? [["gc", 0, 0, 0]] : log.slice(-6);
    tail.forEach((l, i) => {
      const y = 17 + i;
      if (l[0] === "gc") { g.text(SX, y, `compact ${Math.round(cp * 100)}%`, "9"); g.text(SX, y + 1, "moving live blocks left", "1"); return; }
      const [op, idd, size, at] = l;
      if (op === "alloc") {
        g.text(SX, y, "malloc", at < 0 ? "5" : "2");
        g.text(SX + 7, y, `(${size * 4}K)`.padEnd(8), "0");
        g.text(SX + 16, y, at < 0 ? "ENOMEM" : "#" + idd, at < 0 ? "5" : "1");
      } else {
        g.text(SX, y, "free  ", "4"); g.text(SX + 7, y, `(#${idd})`.padEnd(8), "0"); g.text(SX + 16, y, "+" + size * 4 + "K", "1");
      }
    });
    g.text(2, H - 4, "· free page   █ live block   ▌ block end   first-fit policy", "7");
    g.text(2, H - 2, `t=${(Math.min(lt, RUN) * 1000).toFixed(0).padStart(5)}ms  live objects ${addrOf.size}`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ide-debugger-stepping":()=>{
/* ide-debugger-stepping: a debugger stepping through code past breakpoints while variables and the call stack update. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "ide-debugger-stepping",
  name: "Debugger Stepping",
  category: "screens",
  note: "An editor debugger steps line by line through a loop, pausing on breakpoints while locals, watches and the call stack change.",
  tags: ["debugger", "ide", "breakpoints", "code", "developer", "editor"],
  cols: 104, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#a5d6ff", "#3a3200"]),
};

const SRC = [
  "§6function §3applyDiscounts§0(cart, rules) {",
  "  §6let §0total = §40§0;",
  "  §6for §0(§6const §0item §6of §0cart) {",
  "    §6let §0price = item.price * item.qty;",
  "    §6const §0rule = rules[item.sku];",
  "    §6if §0(rule) {",
  "      price = price * (§41§0 - rule.pct);",
  "    }",
  "    total += price;",
  "  }",
  "  §6return §0Math.round(total * §4100§0) / §4100§0;",
  "}",
  "",
  "§6const §0cart = [",
  "  { sku: §a\"tea\"§0, price: §44.5§0, qty: §42§0 },",
  "  { sku: §a\"mug\"§0, price: §412§0, qty: §41§0 },",
  "  { sku: §a\"jam\"§0, price: §46.25§0, qty: §43§0 },",
  "];",
  "§3applyDiscounts§0(cart, { mug: { pct: §40.25§0 } });",
];
const BP = new Set([4, 7, 9]);
// execution trace: [line(1-based), locals]
const TRACE = [];
(function build() {
  const cart = [["tea", 4.5, 2], ["mug", 12, 1], ["jam", 6.25, 3]];
  const rules = { mug: 0.25 };
  let total = 0;
  TRACE.push([2, { total: "undefined" }]);
  TRACE.push([3, { total: "0" }]);
  for (const [sku, p, q] of cart) {
    let price = p * q;
    const it = `{sku:"${sku}"}`;
    TRACE.push([4, { total: String(total), item: it }]);
    TRACE.push([5, { total: String(total), item: it, price: String(price) }]);
    const r = rules[sku];
    TRACE.push([6, { total: String(total), item: it, price: String(price), rule: r ? `{pct:${r}}` : "undefined" }]);
    if (r) { TRACE.push([7, { total: String(total), item: it, price: String(price), rule: `{pct:${r}}` }]); price = price * (1 - r); }
    TRACE.push([9, { total: String(total), item: it, price: String(price) }]);
    total += price;
  }
  TRACE.push([11, { total: String(total) }]);
})();
const ST = 0.75;

function parse(s) { const ch = [], co = []; let c = "0"; for (let i = 0; i < s.length; i++) { if (s[i] === "§") { c = s[++i]; continue; } ch.push(s[i]); co.push(c); } return { ch, co }; }

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const P = SRC.map(parse);
  const PERIOD = TRACE.length * ST + 2;
  const CW = 64;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const si = Math.min(TRACE.length - 1, Math.floor(lt / ST));
    const finished = lt >= TRACE.length * ST;
    const [line, locals] = TRACE[si];
    const prevLocals = si > 0 ? TRACE[si - 1][1] : {};
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " checkout.js ", "0");
    const paused = !finished;
    g.text(16, 0, paused ? (BP.has(line) ? " ● Paused on breakpoint " : " ● Paused on step ") : " ► Running ", paused ? "4" : "2");
    const tb = ["► Continue F5", "↓ Step Over F10", "→ Step Into F11", "■ Stop"];
    let x = 2; tb.forEach((s, i) => { g.text(x, 1, s, i === 1 && paused ? "3" : "1"); x += s.length + 3; });
    g.hline(1, W - 2, 2, "─", "8");
    P.forEach((p, i) => {
      const y = 3 + i;
      if (y >= H - 1) return;
      const ln = i + 1, cur = paused && ln === line;
      if (cur) g.fill(1, y, CW - 1, 1, "░", "b");
      if (BP.has(ln)) g.set(2, y, "●", "5");
      if (cur) g.set(3, y, "►", "9");
      g.text(4, y, String(ln).padStart(3), cur ? "9" : "7");
      p.ch.forEach((c, j) => { if (8 + j < CW) g.set(8 + j, y, c, p.co[j]); });
      // inline value hint
      if (cur && locals.price) g.text(Math.min(CW - 14, 9 + p.ch.length + 2), y, "price=" + locals.price, "6");
    });
    g.vline(CW, 3, H - 2, "│", "8");
    const rx = CW + 2;
    g.text(rx, 3, "VARIABLES", "1");
    let y = 4;
    g.text(rx, y++, "▼ Local", "6");
    Object.entries(locals).forEach(([k, v]) => {
      const changed = prevLocals[k] !== v;
      g.text(rx + 2, y, k + ":", "3");
      g.text(rx + 3 + k.length, y, v.slice(0, W - rx - 6 - k.length), changed ? "9" : "0");
      y++;
    });
    y++;
    g.text(rx, y++, "▼ Watch", "6");
    g.text(rx + 2, y, "cart.length:", "3"); g.text(rx + 15, y++, "3", "0");
    g.text(rx + 2, y, "total > 20:", "3"); g.text(rx + 14, y++, String(parseFloat(locals.total) > 20), "0");
    y++;
    g.text(rx, y++, "CALL STACK", "1");
    g.text(rx + 2, y++, "applyDiscounts  :" + line, "0");
    g.text(rx + 2, y++, "<module>        :19", "1");
    g.text(rx + 2, y++, "run             :1", "7");
    y++;
    g.text(rx, y++, "BREAKPOINTS", "1");
    [...BP].forEach((b) => { g.text(rx + 2, y, "● checkout.js:" + b, b === line && paused ? "4" : "1"); y++; });
    if (finished) g.text(rx, H - 2, "→ returned 27.75", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"image-layer-pull":()=>{
/* image-layer-pull: a container image pull with layers downloading, extracting and completing in parallel. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "image-layer-pull",
  name: "Container Layer Pull",
  category: "screens",
  note: "A container image pull where each layer downloads with its own progress bar, extracts and completes, ending with a digest.",
  tags: ["container", "terminal", "devops", "download", "loader", "cli"],
  cols: 90, rows: 20, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const LAYERS = [
  ["a3ed95caeb02", 31.4, 0.2], ["5f70bf18a086", 2.1, 0.3], ["c1d8a4b7e9f3", 48.2, 0.4], ["9e0f3a17bd52", 118.6, 0.5],
  ["2b6c4d8f1a90", 0.9, 0.6], ["d47e2a6b3c18", 12.7, 0.7], ["f02a9c3e7b61", 6.3, 1.2], ["7a1b5e9d0c24", 0.3, 1.6],
];
const PERIOD = 15;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const r = rng(3);
  const speed = LAYERS.map(() => 9 + r() * 14);
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " ops@runner-3 ", "1");
    g.text(2, 1, "$ ", "2"); g.text(4, 1, "ctr pull registry.internal/team/ledger-api:2.4.1".slice(0, Math.floor(lt / 0.02)), "0");
    if (lt < 1.0) return g.frame();
    g.text(2, 2, "2.4.1: Pulling from team/ledger-api", "0");
    let allDone = true, maxEnd = 0;
    LAYERS.forEach(([id, mb, start], i) => {
      const y = 3 + i;
      const dlT = mb / speed[i] + 0.4, exT = 0.3 + mb / 60;
      const t0 = 1.2 + start;
      const k = lt - t0;
      const end = t0 + dlT + exT;
      maxEnd = Math.max(maxEnd, end);
      g.text(2, y, id + ": ", "4");
      let state, c, p = 0;
      if (k < 0) { state = "Waiting"; c = "7"; allDone = false; }
      else if (k < dlT) { state = "Downloading"; c = "3"; p = k / dlT; allDone = false; }
      else if (k < dlT + exT) { state = "Extracting"; c = "9"; p = (k - dlT) / exT; allDone = false; }
      else { state = "Pull complete"; c = "2"; }
      if (k >= 0 && k < 0.25) { state = "Pulling fs layer"; c = "1"; }
      g.text(16, y, state.padEnd(17), c);
      if (state === "Downloading" || state === "Extracting") {
        const bw = 32, n = Math.floor(p * bw);
        g.text(34, y, "[" + "=".repeat(Math.max(0, n - 1)) + ">" + " ".repeat(bw - n) + "]", c);
        const fmt = (v) => (v >= 1 ? v.toFixed(1) + "MB" : (v * 1000).toFixed(0) + "kB");
        g.text(69, y, `${fmt(p * mb)}/${fmt(mb)}`.padStart(16), "1");
      }
    });
    const y = 4 + LAYERS.length;
    if (allDone) {
      g.text(2, y, "Digest: ", "0"); g.text(10, y, "sha256:4f9a2c71d0b8e35a6c1f7e90b2d4a8c3e5f60718293a4b5c6d7e8f9012a3b4c5", "1");
      g.text(2, y + 1, "Status: ", "0"); g.text(10, y + 1, "Downloaded newer image for registry.internal/team/ledger-api:2.4.1", "2");
      if (lt > maxEnd + 0.8) {
        g.text(2, y + 3, "$ ", "2"); g.text(4, y + 3, "ctr images ls | head -3", "0");
        g.text(2, y + 4, "REPOSITORY".padEnd(36) + "TAG".padEnd(9) + "IMAGE ID".padEnd(15) + "SIZE", "1");
        g.text(2, y + 5, "registry.internal/team/ledger-api".padEnd(36) + "2.4.1".padEnd(9) + "4f9a2c71d0b8".padEnd(15) + "221MB", "0");
        g.text(2, y + 6, "registry.internal/team/ledger-api".padEnd(36) + "2.4.0".padEnd(9) + "e1b7d0a93c42".padEnd(15) + "219MB", "7");
      }
    } else {
      const tot = LAYERS.reduce((a, l) => a + l[1], 0);
      g.text(2, y + 1, `pulling ${LAYERS.length} layers · ${tot.toFixed(1)} MB total · 3 concurrent`, "7");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"inbox-list":()=>{
/* inbox-list: an email inbox with unread dots where new mail slides in at the top. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "inbox-list",
  name: "Inbox List",
  category: "screens",
  note: "An email inbox with unread dots, stars and previews, where new mail slides in at the top.",
  tags: ["email", "inbox", "app", "mail", "list"],
  cols: 84, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const MAIL = [
  ["Maya Chen", "Q4 roadmap review", "Pulled the notes together, the big open question is billing v2", "4"],
  ["Billing", "Your invoice INV-2291 is ready", "Amount due $480.00, payment scheduled for Nov 1", "1"],
  ["Omar Haddad", "Re: staging outage", "Root cause was the connection pool, fix is in review", "5"],
  ["Design Weekly", "12 tiny details that make UI feel fast", "Optimistic updates, skeletons and the art of waiting", "6"],
  ["Lena Park", "Offsite on the 24th?", "Thinking somewhere near the lake, cabins for 14 people", "2"],
  ["CI Bot", "Build #4821 passed on main", "All 312 checks passed in 6m 41s", "2"],
  ["Ana Ruiz", "Contract draft v3", "Made the edits to section 4, ready for your signature", "3"],
  ["Security", "New sign-in from Lisbon", "Chrome on macOS, if this was you no action needed", "5"],
  ["Dev Patel", "Lunch tomorrow?", "There's a new ramen place on 5th, my treat", "4"],
  ["Calendar", "Reminder: 1:1 with Maya at 3pm", "Agenda: hiring plan, launch retro, career goals", "3"],
  ["Support", "Ticket #8812 resolved", "The customer confirmed the export now works", "2"],
  ["Kai Sato", "Photos from the launch", "Uploaded 84 photos to the shared album", "6"],
];
const STEP = 2.4;
const fit = (s, w) => (s.length <= w ? s : s.slice(0, w - 2).trimEnd() + "..");
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return 1 - Math.pow(1 - v, 3); };
const h = (n) => { let x = Math.imul(n ^ 0x5bd1e995, 2654435761) >>> 0; return (x ^ (x >>> 15)) / 4294967296 % 1; };

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const k = Math.floor(t / STEP), f = (t % STEP);
    const e = ease(f / 0.5);
    g.box(0, 0, W, H, "round", "7");
    const unread = 9 + (k % 5);
    g.text(2, 1, "Inbox", "0"); g.text(8, 1, `${unread} unread`, "3");
    g.text(W - 34, 1, "[", "8"); g.text(W - 32, 1, "Search mail", "7"); g.text(W - 6, 1, "/", "7"); g.text(W - 4, 1, "]", "8");
    g.text(2, 3, "Primary", "0"); g.hline(2, 8, 4, "━", "3");
    g.text(12, 3, "Updates  3", "1"); g.text(25, 3, "Promotions", "1");
    g.hline(1, W - 2, 4, "─", "8"); g.hline(2, 8, 4, "━", "3");
    const rowsVis = Math.floor((H - 6) / 2);
    const ct = (x, y, str, c) => { for (let i = 0; i < str.length; i++) if (x + i >= 1 && x + i <= W - 2) g.set(x + i, y, str[i], c); };
    for (let j = rowsVis; j >= 0; j--) { // older rows first, the fresh row lands on top
      const n = k - j; // mail serial
      const m = MAIL[((n % MAIL.length) + MAIL.length) % MAIL.length];
      // existing rows sit one slot lower after the new one arrives
      const slot = j === 0 ? 0 : j - 1 + e;
      const y = Math.round(5 + slot * 2);
      if (y > H - 3) continue;
      const fresh = j === 0;
      const dx = fresh ? Math.round((1 - e) * W) : 0;
      if (fresh && e <= 0) continue;
      const isUnread = j < 3 || h(n) > 0.55;
      const x = 2 + dx;
      g.fill(1, y, W - 2, 2, " ");
      if (fresh && f < 1.2) ct(x - 1, y, "░".repeat(W), "8"), ct(x - 1, y + 1, "░".repeat(W), "8");
      ct(x, y, isUnread ? "●" : " ", "3");
      ct(x + 2, y, h(n * 3) > 0.7 ? "■" : "□", h(n * 3) > 0.7 ? "9" : "7");
      ct(x + 4, y, m[0], isUnread ? "0" : "1");
      ct(x + 20, y, fit(m[1], W - 36), isUnread ? "0" : "1");
      const mins = 9 * 60 + 41 + n * 3;
      const tm = `${String(Math.floor(mins / 60) % 12 || 12)}:${String(mins % 60).padStart(2, "0")} ${Math.floor(mins / 60) % 24 >= 12 ? "pm" : "am"}`;
      ct(W - 3 - tm.length + dx, y, tm, fresh ? "3" : "1");
      ct(x + 18, y, "▌", m[3]);
      ct(x + 20, y + 1, fit(m[2], W - 28), "7");
    }
    g.vline(W - 1, 1, H - 2, "│", "7"); // sliding rows tuck under the frame
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"infra-plan-diff":()=>{
/* infra-plan-diff: an infrastructure-as-code plan showing create, update and destroy diffs, then applying them. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "infra-plan-diff",
  name: "Infra Plan and Apply",
  category: "screens",
  note: "An infrastructure-as-code plan that lists resources to add, change and destroy in coloured diffs, then applies them with elapsed timers.",
  tags: ["iac", "devops", "infrastructure", "terminal", "diff", "cloud"],
  cols: 90, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const G = "2", Y = "9", R = "5", M = "1", T = "0";
const PLAN = [
  [["Infra will perform the following actions:", T]],
  [[""]],
  [["  # cache_cluster.sessions", T], [" will be created", G]],
  [["  + ", G], ["resource \"cache_cluster\" \"sessions\" {", T]],
  [["      + ", G], ["engine        = ", M], ["\"kv-7.2\"", G]],
  [["      + ", G], ["node_type     = ", M], ["\"medium.2x\"", G]],
  [["      + ", G], ["nodes         = ", M], ["3", G]],
  [["      + ", G], ["id            = ", M], ["(known after apply)", M]],
  [["    }", T]],
  [[""]],
  [["  # instance_group.api", T], [" will be updated in-place", Y]],
  [["  ~ ", Y], ["resource \"instance_group\" \"api\" {", T]],
  [["      ~ ", Y], ["desired_size  = ", M], ["4", R], [" -> ", M], ["6", G]],
  [["      ~ ", Y], ["image         = ", M], ["\"api-2.3.9\"", R], [" -> ", M], ["\"api-2.4.1\"", G]],
  [["        ", T], ["# (11 unchanged attributes hidden)", M]],
  [["    }", T]],
  [[""]],
  [["  # dns_record.legacy", T], [" will be destroyed", R]],
  [["  - ", R], ["resource \"dns_record\" \"legacy\" {", T]],
  [["      - ", R], ["name          = ", M], ["\"old-api.internal\"", R]],
  [["      - ", R], ["ttl           = ", M], ["300", R]],
  [["    }", T]],
  [[""]],
  [["Plan: ", T], ["1 to add", G], [", ", T], ["1 to change", Y], [", ", T], ["1 to destroy", R], [".", T]],
];
const APPLY = [
  [0.0, [["dns_record.legacy: ", T], ["Destroying...", R], [" [id=z4k2:old-api]", M]]],
  [0.9, [["dns_record.legacy: ", T], ["Destruction complete after 1s", R]]],
  [1.0, [["cache_cluster.sessions: ", T], ["Creating...", G]]],
  [1.2, [["instance_group.api: ", T], ["Modifying...", Y], [" [id=ig-0a71]", M]]],
  [2.4, "elapsed"],
  [3.9, [["instance_group.api: ", T], ["Modifications complete after 3s", Y]]],
  [4.6, [["cache_cluster.sessions: ", T], ["Creation complete after 4s", G], [" [id=cc-9f2e]", M]]],
  [5.2, [[""]]],
  [5.3, [["Apply complete! Resources: ", G], ["1 added, 1 changed, 1 destroyed.", G]]],
];
const PLAN_T = 0.8, PLAN_STEP = 0.11, ASK = PLAN_T + PLAN.length * PLAN_STEP + 0.6, APPLY_T = ASK + 1.4, PERIOD = APPLY_T + 9;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const VIS = H - 2;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const lines = [[["$ ", "2"], ["infra apply", T]]];
    const n = Math.min(PLAN.length, Math.max(0, Math.floor((lt - PLAN_T) / PLAN_STEP)));
    lines.push(...PLAN.slice(0, n));
    if (lt >= ASK) {
      lines.push([[""]]);
      const yes = "yes".slice(0, Math.max(0, Math.floor((lt - ASK - 0.6) / 0.15)));
      lines.push([["Do you want to perform these actions? ", T], ["Enter a value: ", M], [yes, Y]]);
      lines.push([[""]]);
    }
    if (lt >= APPLY_T) {
      const k = lt - APPLY_T;
      for (const [at, segs] of APPLY) {
        if (k < at) break;
        if (segs === "elapsed") {
          const e = Math.min(Math.floor(k - 1.0) + 1, 3);
          lines.push([["cache_cluster.sessions: ", T], [`Still creating... [${e}0s elapsed]`, M]]);
        } else lines.push(segs);
      }
    }
    const start = Math.max(0, lines.length - VIS);
    lines.slice(start).forEach((segs, i) => {
      let x = 1;
      for (const [s, c] of segs) { g.text(x, i, s, c); x += s.length; }
    });
    // cursor
    const lastY = lines.length - start - 1;
    if (Math.floor(lt * 2.5) % 2 === 0) {
      const L = lines[lines.length - 1];
      g.set(1 + L.reduce((a, s) => a + s[0].length, 0), lastY, "█", T);
    }
    // footer summary chips
    g.hline(0, W - 1, H - 2, "─", "8");
    const p = lt >= APPLY_T + 5.3 ? "applied" : lt >= APPLY_T ? "applying" : lt >= ASK ? "awaiting approval" : "planning";
    g.text(1, H - 1, "workspace: prod  ·  state: remote  ·  ", M);
    g.text(39, H - 1, p, p === "applied" ? G : p === "applying" ? Y : "3");
    g.text(W - 26, H - 1, "+1", G); g.text(W - 23, H - 1, "~1", Y); g.text(W - 20, H - 1, "-1", R); g.text(W - 16, H - 1, "lock: held", "6");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"install-log":()=>{
/* install-log: a package manager resolving, fetching and linking packages, then a summary. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "install-log",
  name: "Install Log",
  category: "screens",
  note: "A package manager install log resolving, fetching and linking packages, ending in a green summary.",
  tags: ["terminal", "install", "cli", "npm", "loader", "developer"],
  cols: 80, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const PKGS = [
  ["picocolors", "1.1.1"], ["semver", "7.6.3"], ["zod", "3.23.8"], ["fast-glob", "3.3.2"], ["undici", "6.19.8"],
  ["esbuild", "0.24.0"], ["vitest", "2.1.3"], ["typescript", "5.6.3"], ["dotenv", "16.4.5"], ["pino", "9.4.0"],
  ["ws", "8.18.0"], ["yaml", "2.6.0"], ["nanoid", "5.0.7"], ["date-fns", "4.1.0"], ["commander", "12.1.0"],
];
const PERIOD = 13;
const SPIN = "┤┘┴└├┌┬┐";
const ease = (v) => Math.max(0, Math.min(1, v));

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const r = rng(77);
  const pk = PKGS.map(([n, v], i) => [n, v, 1.6 + i * 0.28 + r() * 0.15, r() < 0.3]);
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " ~/projects/api-gateway ", "1");
    const cmd = "pkg install";
    const nt = Math.max(0, Math.min(cmd.length, Math.floor((lt - 0.2) / 0.06)));
    g.text(2, 1, "$ ", "2"); g.text(4, 1, cmd.slice(0, nt), "0");
    if (lt < 1.0) { if (Math.floor(lt * 3) % 2 === 0) g.set(4 + nt, 1, "█", "0"); return g.frame(); }
    const p1 = ease((lt - 1.0) / 1.6), p2 = ease((lt - 1.8) / 4.2), p3 = ease((lt - 5.2) / 1.6);
    const sp = SPIN[Math.floor(lt * 12) % 8];
    const total = 412;
    const resolved = Math.round(p1 * total), down = Math.round(p2 * 23), added = Math.round(p3 * total);
    g.text(2, 2, "Lockfile is up to date, resolution step is skipped", "1");
    g.text(2, 3, "Progress: resolved ", "1");
    let x = 21;
    const put = (s, c) => { g.text(x, 3, s, c); x += s.length; };
    put(String(resolved), "0"); put(", reused ", "1"); put(String(Math.round(p1 * 389)), "0"); put(", downloaded ", "1");
    put(String(down), "0"); put(", added ", "1"); put(String(added), "0");
    if (p3 >= 1) put(", done", "2");
    // package lines stream in
    let y = 5;
    g.text(2, y++, "Packages: ", "0"); g.text(12, y - 1, "+" + Math.round(Math.max(p1 * 0.4, p3) * total), "2");
    const n = Math.max(0, Math.min(total, Math.round(p3 * 60)));
    let bar = "";
    for (let i = 0; i < 60; i++) bar += i < n ? "+" : " ";
    g.text(2, y++, bar, "2");
    y++;
    const shown = pk.filter((p) => p[2] <= lt);
    shown.slice(-9).forEach(([name, v, at, fetched]) => {
      const fin = lt - at > 0.9 || p3 > 0;
      g.text(2, y, fin ? "✓" : sp, fin ? "2" : "3");
      g.text(4, y, name, "0"); g.text(17, y, v, "1");
      g.text(26, y, fin ? (fetched ? "downloaded" : "reused from store") : "fetching", fin ? (fetched ? "3" : "7") : "4");
      const kb = Math.round(40 + ((name.length * 977) % 900));
      g.text(46, y, (kb + " kB").padStart(7), "1");
      y++;
    });
    // live bar
    const bw = 40, tot = p1 * 0.25 + p2 * 0.45 + p3 * 0.3, nb = Math.round(tot * bw);
    const by = H - 6;
    if (tot < 1) {
      g.text(2, by, sp, "3");
      g.text(4, by, ["resolving", "fetching", "linking"][p1 < 1 ? 0 : p2 < 1 ? 1 : 2], "0");
      g.text(15, by, "█".repeat(nb), "3"); g.text(15 + nb, by, "░".repeat(bw - nb), "8");
      g.text(57, by, String(Math.round(tot * 100)).padStart(3) + "%", "0");
    } else {
      g.text(2, by - 1, "dependencies:", "0");
      g.text(2, by, "+ picocolors 1.1.1   + zod 3.23.8   + pino 9.4.0   + undici 6.19.8", "2");
      g.text(2, by + 2, "Done in 6.4s", "2");
      const sum = `· added ${total} packages · audited 413 · `;
      g.text(15, by + 2, sum, "1");
      g.text(15 + sum.length, by + 2, "0 vulnerabilities", "2");
      g.text(2, by + 3, "$ ", "2");
      if (Math.floor(lt * 3) % 2 === 0) g.set(4, by + 3, "█", "0");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"kanban-board":()=>{
/* kanban-board: three columns of task cards with cards lifting and moving across. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "kanban-board",
  name: "Kanban Board",
  category: "screens",
  note: "A three column task board where cards lift, travel across and settle into place.",
  tags: ["kanban", "board", "tasks", "app", "project"],
  cols: 86, rows: 29, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const CARDS = {
  A: ["Rate limit public API", "backend", "4", "KS"],
  B: ["Empty state for search", "design", "6", "LP"],
  C: ["Fix flaky login test", "bug", "5", "OH"],
  D: ["Invoice PDF export", "billing", "9", "MC"],
  E: ["Upgrade database to 16", "infra", "3", "AR"],
  F: ["Onboarding checklist", "growth", "2", "DP"],
};
const INIT = [["A", "B", "C"], ["D", "F"], ["E"]];
// every move picks the top card of its column, so the lift never crosses another card
const MOVES = [["D", 2], ["A", 1], ["A", 2], ["B", 1], ["B", 2], ["C", 1]];
const COLS = [["To do", "1"], ["In progress", "3"], ["Done", "2"]];
const MT = 1.0, REST = 0.8, LEAD = 1.0, HOLD = 1.6;
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const CWID = 28, CX = (c) => 1 + c * CWID, CY0 = 7, CHt = 4, LANE = 2;
  const PERIOD = LEAD + MOVES.length * (MT + REST) + HOLD;
  const card = (id, x, y, lifted) => {
    const [title, tag, c, who] = CARDS[id];
    g.fill(x, y, CWID - 2, CHt, " ");
    g.box(x, y, CWID - 2, CHt, lifted ? "heavy" : "round", lifted ? "3" : "7");
    g.text(x + 2, y + 1, title, "0");
    g.text(x + 2, y + 2, "● " + tag, c);
    g.text(x + CWID - 7, y + 2, who, "1");
    if (lifted) for (let k = 1; k < CWID - 1; k++) g.set(x + k, y + CHt, "▀", "8");
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const cols = INIT.map((c) => c.slice());
    let moving = null;
    for (let i = 0; i < MOVES.length; i++) {
      const t0 = LEAD + i * (MT + REST);
      if (lt < t0) break;
      const [id, to] = MOVES[i];
      const from = cols.findIndex((c) => c.includes(id));
      const fromIdx = cols[from].indexOf(id);
      cols[from].splice(fromIdx, 1);
      cols[to].unshift(id);
      if (lt < t0 + MT) moving = { id, from, fromIdx, to, p: ease((lt - t0) / MT) };
    }
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 1, "Sprint 42", "0"); g.text(12, 1, "· Oct 13 to Oct 24", "1");
    g.text(W - 24, 1, "KS LP OH MC AR +3", "6");
    COLS.forEach(([name, c], ci) => {
      const x = CX(ci);
      g.text(x + 1, 2, "●", c); g.text(x + 3, 2, name, "0");
      g.text(x + 4 + name.length, 2, String(cols[ci].length), "1");
      g.hline(x + 1, x + CWID - 2, 3, "─", ci === 1 ? "3" : "8");
      if (ci) g.vline(x - 1, 2, H - 2, "│", "8");
      cols[ci].forEach((id, j) => {
        if (moving && id === moving.id) return;
        let slot = j;
        // the card lifts out, travels in the lane over the headers, then drops in:
        // the source gap closes and the target gap opens while it is in the lane
        const mid = moving ? ease((moving.p - 0.3) / 0.4) : 0;
        if (moving && ci === moving.to) slot = j - 1 + mid;
        if (moving && ci === moving.from && j >= moving.fromIdx) slot = j + 1 - mid;
        const y = Math.round(CY0 + slot * (CHt + 1));
        if (y + CHt <= H - 1) card(id, x, y, false);
      });
      g.text(x + 2, H - 2, "+ Add card", "7");
    });
    if (moving) {
      const { id, from, fromIdx, to, p } = moving;
      const y0 = CY0 + fromIdx * (CHt + 1), y1 = CY0;
      const x = Math.round(CX(from) + (CX(to) - CX(from)) * ease((p - 0.3) / 0.4));
      const y = Math.round(p < 0.3 ? y0 + (LANE - y0) * ease(p / 0.3) : p < 0.7 ? LANE : LANE + (y1 - LANE) * ease((p - 0.7) / 0.3));
      card(id, x, y, true);
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"keyboard-keypress":()=>{
/* keyboard-keypress: a full keyboard layout with keys depressing in time as a sentence is typed above it. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "keyboard-keypress",
  name: "Keyboard Keypress",
  category: "screens",
  note: "A keyboard where each key sinks and lights as a sentence is typed into the text field above it, shift and space included.",
  tags: ["keyboard", "typing", "keys", "input", "hero", "app"],
  cols: 98, rows: 25, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const ROWS = [
  [["`", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["Bksp", 2]],
  [["Tab", 1.5], ["Q", 1], ["W", 1], ["E", 1], ["R", 1], ["T", 1], ["Y", 1], ["U", 1], ["I", 1], ["O", 1], ["P", 1], ["[", 1], ["]", 1], ["\\", 1.5]],
  [["Caps", 1.75], ["A", 1], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1], ["J", 1], ["K", 1], ["L", 1], [";", 1], ["'", 1], ["Enter", 2.25]],
  [["Shift", 2.25], ["Z", 1], ["X", 1], ["C", 1], ["V", 1], ["B", 1], ["N", 1], ["M", 1], [",", 1], [".", 1], ["/", 1], ["Shift", 2.75]],
  [["Ctrl", 1.5], ["Alt", 1.25], ["", 7.75], ["Alt", 1.25], ["Fn", 1.25], ["Ctrl", 1.5]],
];
const LINES = ["Ship it on Friday, 4pm.", "Quick brown foxes jump at 9."];
const KT = 0.17;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const U = 6; // cells per key unit
  const keys = []; // {label, x, y, w}
  ROWS.forEach((r, ry) => {
    let x = 3;
    r.forEach(([l, w]) => { const cw = Math.round(w * U); keys.push({ l, x, y: 8 + ry * 3, w: cw - 1 }); x += cw; });
  });
  const find = (c) => {
    if (c === " ") return keys.find((k) => k.l === "");
    if (c === "\n") return keys.find((k) => k.l === "Enter");
    return keys.find((k) => k.l === c.toUpperCase());
  };
  const lShift = keys.find((k) => k.l === "Shift");
  const seqs = LINES.map((s) => s + "\n");
  const segLen = seqs.map((s) => s.length * KT + 1.6);
  const PERIOD = segLen[0] + segLen[1];
  return (t) => {
    g.clear();
    let lt = t % PERIOD, si = 0;
    if (lt >= segLen[0]) { lt -= segLen[0]; si = 1; }
    const s = seqs[si];
    const n = Math.min(s.length, Math.floor(lt / KT));
    const curCh = n < s.length && lt - n * KT < 0.12 ? s[n] : null;
    const down = new Set();
    if (curCh) {
      const k = find(curCh); if (k) down.add(k);
      if (/[A-Z,]/.test(curCh) && curCh !== ",") down.add(lShift);
    }
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Keyboard ", "0");
    g.text(W - 18, 0, " WPM " + (62 + si * 7) + " · 98% ", "1");
    g.box(3, 2, W - 6, 4, "round", "3");
    const typed = s.slice(0, n).replace("\n", "");
    const prev = si === 1 ? LINES[0] : "";
    if (prev) g.text(5, 3, prev, "1");
    g.text(5, prev ? 4 : 3, typed, "0");
    if (Math.floor(t * 3) % 2 === 0 && n < s.length) g.set(5 + typed.length, prev ? 4 : 3, "▏", "3");
    for (const k of keys) {
      const on = down.has(k);
      const y = k.y + (on ? 0 : 0);
      g.box(k.x, y, k.w, 3, on ? "heavy" : "round", on ? "3" : "8");
      if (on) g.fill(k.x + 1, y + 1, k.w - 2, 1, "▒", "8");
      const lab = k.l;
      const lx = k.l.length > 1 ? k.x + 1 : k.x + Math.floor((k.w - lab.length) / 2);
      g.text(lx, y + 1, lab, on ? "0" : k.l.length > 1 ? "7" : "1");
    }
    // home row nubs
    ["F", "J"].forEach((c) => { const k = keys.find((q) => q.l === c); g.set(k.x + 2, k.y + 2, "─", "1"); });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"login-form":()=>{
/* login-form: a sign-in card filling in, the button pressing, then a drawn success tick. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "login-form",
  name: "Login Form",
  category: "screens",
  note: "A sign-in card where the email and password fill in, the button presses and a success tick draws itself.",
  tags: ["form", "login", "auth", "app", "onboarding"],
  cols: 56, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#3fb950"]),
};

const PERIOD = 10.5;
const EMAIL = "maya.chen@studio.dev";
const SPIN = "┤┘┴└├┌┬┐";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const cx = 8, cw = 40;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // backdrop pattern
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x + y * 2) % 6 === 0) g.set(x, y, "·", "8");
    g.fill(cx, 1, cw, H - 2, " ");
    g.box(cx, 1, cw, H - 2, "round", "7");
    g.text(cx + 3, 2, "■", "3"); g.text(cx + 5, 2, "Northwind", "0"); g.text(cx + cw - 13, 2, "workspace", "1");
    if (lt < 6.8) {
      g.text(cx + 3, 4, "Welcome back", "0");
      g.text(cx + 3, 5, "Sign in to continue to your team", "1");
      const ne = Math.max(0, Math.min(EMAIL.length, Math.floor((lt - 0.6) / 0.075)));
      const np = Math.max(0, Math.min(12, Math.floor((lt - 2.7) / 0.09)));
      const fe = lt > 0.3 && lt < 2.5, fp = lt >= 2.5 && lt < 4.0;
      g.text(cx + 3, 7, "Email", "1");
      g.box(cx + 3, 8, cw - 6, 3, fe ? "heavy" : "light", fe ? "3" : "7");
      if (ne) g.text(cx + 5, 9, EMAIL.slice(0, ne), "0"); else g.text(cx + 5, 9, "you@company.com", "8");
      g.text(cx + 3, 11, "Password", "1"); g.text(cx + cw - 20, 11, "Forgot password?", "3");
      g.box(cx + 3, 12, cw - 6, 3, fp ? "heavy" : "light", fp ? "3" : "7");
      if (np) g.text(cx + 5, 13, "•".repeat(np), "0"); else g.text(cx + 5, 13, "••••••••", "8");
      if (np >= 12) g.text(cx + cw - 9, 13, "✓", "2");
      const blink = Math.floor(lt * 3) % 2 === 0;
      if (fe && blink) g.set(cx + 5 + ne, 9, "█", "3");
      if (fp && blink) g.set(cx + 5 + np, 13, "█", "3");
      const chk = lt > 4.3;
      g.text(cx + 3, 16, chk ? "[✓]" : "[ ]", chk ? "2" : "1"); g.text(cx + 7, 16, "Remember me for 30 days", "1");
      const press = lt > 4.9 && lt < 5.15, busy = lt >= 5.15;
      g.box(cx + 3, 18, cw - 6, 3, press ? "double" : busy ? "heavy" : "light", press || busy ? "3" : "7");
      const label = busy ? SPIN[Math.floor(lt * 12) % 8] + "  Signing in" : "Sign in  →";
      g.text(cx + Math.floor((cw - label.length) / 2), 19, label, busy || press ? "3" : "0");
      g.text(cx + 7, H - 3, "No account?", "1"); g.text(cx + 19, H - 3, "Create one", "3");
    } else {
      const u = lt - 6.8;
      const ox = cx + cw / 2, oy = 10, R = 7;
      const prog = Math.min(1, u / 0.7);
      for (let y = oy - 5; y <= oy + 5; y++) for (let x = ox - 16; x <= ox + 16; x++) {
        const dx = (x - ox) / 2, dy = y - oy;
        const d = Math.hypot(dx * 2, dy * 2) / 2;
        const a = (Math.atan2(dy, dx) + Math.PI * 1.5) % (Math.PI * 2) / (Math.PI * 2);
        if (Math.abs(d - R / 2 - 0.6) < 0.6 && a <= prog) g.set(x, y, "█", "9");
      }
      if (u > 0.6) {
        const k = Math.min(1, (u - 0.6) / 0.5);
        const pts = [[ox - 5, oy], [ox - 2, oy + 2], [ox + 5, oy - 2]];
        const seg1 = Math.min(1, k * 2), seg2 = Math.max(0, k * 2 - 1);
        g.line(pts[0][0], pts[0][1], pts[0][0] + (pts[1][0] - pts[0][0]) * seg1, pts[0][1] + (pts[1][1] - pts[0][1]) * seg1, "█", "2");
        if (seg2 > 0) g.line(pts[1][0], pts[1][1], pts[1][0] + (pts[2][0] - pts[1][0]) * seg2, pts[1][1] + (pts[2][1] - pts[1][1]) * seg2, "█", "2");
      }
      if (u > 1.1) {
        g.text(cx + 12, 17, "You are signed in", "0");
        g.text(cx + 9, 18, "maya.chen@studio.dev", "3");
        g.text(cx + 9, 20, "Opening dashboard" + ".".repeat(Math.floor(u * 3) % 4), "1");
        const bw = cw - 12, n = Math.round(Math.min(1, (u - 1.1) / 2.4) * bw);
        g.text(cx + 6, 22, "━".repeat(n), "3"); g.text(cx + 6 + n, 22, "─".repeat(bw - n), "8");
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"maintenance-mode":()=>{
/* maintenance-mode: a be-right-back page with a turning gear, a rocking wrench and live progress. */
const { Grid, palette, gradient }=lib_kit;

const GEAR = gradient(["#7a3e0c", "#d9822b", "#ffa657", "#ffd8a8"], 8); // 0-7
const STEEL = gradient(["#484f58", "#8b949e", "#c9d1d9", "#ffffff"], 6); // 8-d
const pal = palette([...GEAR, ...STEEL, "#e6edf3", "#8b949e", "#484f58", "#7ee787", "#79c0ff", "#30363d", "#f2cc60"]);
// e text, f muted, g dim, h green, i blue, j darker, k yellow

const meta = {
  slug: "maintenance-mode",
  name: "Maintenance Mode",
  category: "screens",
  note: "A be right back page with a turning gear, a rocking wrench and a live list of upgrade steps.",
  tags: ["maintenance", "page", "website", "status", "loader"],
  cols: 92, rows: 26, fps: 24,
  palette: pal,
};

const SHADE = "░▒▓█";
const STAGES = ["Backup snapshots", "Drain traffic", "Migrate schema", "Warm caches", "Restore traffic"];
const PERIOD = 15;
const SPIN = "┤┘┴└├┌┬┐";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const GX = 17, GY = 13;
  const mask = new Uint8Array(W * H);
  return (t) => {
    g.clear();
    // backdrop hazard stripes top and bottom
    for (let x = 0; x < W; x++) {
      const s = Math.floor((x + t * 6) / 3) % 2 === 0;
      g.set(x, 0, s ? "▀" : " ", "k"); g.set(x, H - 1, s ? "▄" : " ", "k");
    }
    const rot = t * 0.9;
    // wrench mask first, so the gear can leave a dark gap around it. It pivots on its jaw.
    const ang = 1.68 + Math.sin(t * 2.2) * 0.12;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const PX = 39, PY = 5;
    mask.fill(0);
    for (let y = 1; y < H - 1; y++) for (let x = 28; x < 48; x++) {
      const dx = (x - PX) * 0.5, dy = y - PY;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      let e = -1;
      if (u > 1.8 && u < 13.5 && Math.abs(v) < 1.0) e = Math.abs(v);
      const hr = Math.hypot(u, v);
      if (hr < 3.0 && !(u < 0.4 && Math.abs(v) < 1.2)) e = hr / 3.0;
      const tr = Math.hypot(u - 14.6, v);
      if (tr < 2.0 && tr > 0.9) e = tr / 2.0;
      if (e < 0) continue;
      const k = Math.max(0, Math.min(5, Math.round(4.6 - e * 2.6 + (v < 0 ? 0.8 : -0.8))));
      mask[x + y * W] = 1 + k;
    }
    // gear: ten teeth, a spoked hub, lit from the top left
    for (let y = GY - 9; y <= GY + 9; y++) for (let x = GX - 18; x <= GX + 18; x++) {
      if (x < 0 || y < 1 || y >= H - 1) continue;
      let near = false;
      for (let oy = -1; oy <= 1 && !near; oy++) for (let ox = -1; ox <= 1; ox++) if (mask[x + ox + (y + oy) * W]) { near = true; break; }
      if (near) continue;
      const dx = (x - GX) * 0.5, dy = y - GY;
      const rr = Math.hypot(dx, dy);
      if (rr > 8.4) continue;
      const a = Math.atan2(dy, dx) - rot;
      const tooth = Math.cos(a * 8) > 0.1 ? 8.2 : 6.5;
      if (rr > tooth || rr < 2.0) continue;
      const lit = (-dx * 0.6 - dy * 0.8) / (rr + 0.01);
      const k = Math.max(0, Math.min(7, Math.floor((0.55 + 0.4 * lit - (rr < 2.8 ? 0.15 : 0)) * 8)));
      g.set(x, y, rr > 4.1 && rr < 4.9 ? "▓" : "█", String(rr > 4.1 && rr < 4.9 ? Math.max(0, k - 3) : k));
    }
    for (let y = 1; y < H - 1; y++) for (let x = 28; x < 48; x++) {
      const m = mask[x + y * W];
      if (m) g.set(x, y, m > 4 ? "█" : m > 2 ? "▓" : "▒", "89abcd"[m - 1]);
    }
    // copy on the right
    const X = 50;
    g.text(X, 3, "B E   R I G H T   B A C K", "e");
    g.text(X, 5, "Scheduled maintenance in progress.", "f");
    g.text(X, 6, "We are upgrading the database cluster.", "f");
    g.text(X, 7, "Expected back at ", "f"); g.text(X + 17, 7, "02:30 UTC", "k");
    const lt = t % PERIOD, p = Math.min(1, lt / (PERIOD - 2));
    const stage = Math.min(4, Math.floor(p * 5));
    STAGES.forEach((s, i) => {
      const y = 10 + i;
      const done = i < stage || p >= 1, cur = i === stage && p < 1;
      g.text(X, y, done ? "✓" : cur ? SPIN[Math.floor(t * 10) % 8] : "·", done ? "h" : cur ? "i" : "g");
      g.text(X + 2, y, s, done ? "f" : cur ? "e" : "g");
      if (cur) g.text(X + 2 + s.length + 1, y, `(${i + 1}/5)`, "i");
    });
    const bw = 36, n = Math.round(p * bw);
    g.text(X, 17, "█".repeat(n), p >= 1 ? "h" : "i"); g.text(X + n, 17, "░".repeat(bw - n), "j");
    g.text(X + bw + 1, 17, String(Math.round(p * 100)).padStart(3) + "%", "e");
    g.text(X, 19, p >= 1 ? "All systems back online ✓" : `elapsed 00:${String(Math.floor(lt * 4)).padStart(2, "0")}  ·  eta 00:${String(Math.max(0, Math.round((PERIOD - 2 - lt) * 4))).padStart(2, "0")}`, p >= 1 ? "h" : "f");
    g.box(X, 21, 26, 3, "round", "g");
    g.text(X + 2, 22, "status.example.dev  →", "i");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"merge-conflict-resolver":()=>{
/* merge-conflict-resolver: a side by side merge editor where conflicts are resolved one at a time into the result pane. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "merge-conflict-resolver",
  name: "Merge Conflict Resolver",
  category: "screens",
  note: "A three pane merge editor walks through conflicting hunks, accepting ours, theirs or both until the file is clean.",
  tags: ["git", "merge", "conflict", "diff", "developer", "editor"],
  cols: 104, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#1b3a24", "#14304d"]),
};

const COMMON = [
  "export function priceFor(cart, user) {",
  "  let total = 0;",
  null, // conflict 0
  "  if (user.coupon) {",
  null, // conflict 1
  "  }",
  null, // conflict 2
  "  return total;",
  "}",
];
const C = [
  { ours: ["  for (const item of cart.items) {", "    total += item.price * item.qty;", "  }"],
    theirs: ["  for (const line of cart.lines) {", "    total += line.unit * line.qty;", "  }"], pick: "theirs" },
  { ours: ["    total *= 1 - user.coupon.pct;"], theirs: ["    total -= user.coupon.flat ?? 0;"], pick: "both" },
  { ours: ["  total = Math.round(total);"], theirs: ["  total = roundCents(total);", "  total += taxFor(user.region, total);"], pick: "ours" },
];
const STEP = 3.0, LEAD = 1.0, PERIOD = LEAD + C.length * STEP + 3;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const PW = 50;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const active = Math.min(C.length, Math.max(0, Math.floor((lt - LEAD) / STEP)));
    const resolved = (i) => lt >= LEAD + i * STEP + 2.0;
    const remaining = C.filter((_, i) => !resolved(i)).length;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " src/pricing.ts ", "0");
    g.text(W - 30, 0, remaining ? ` ${remaining} of 3 conflicts left ` : " ✓ all conflicts resolved ", remaining ? "4" : "2");
    // top panes: ours / theirs
    const top = 1, ph = 12;
    g.text(2, top, "● Current (feature/coupons)", "2");
    g.text(PW + 3, top, "● Incoming (main)", "3");
    g.vline(PW + 1, top, top + ph, "│", "8");
    const drawSide = (x, side, col) => {
      let y = top + 1;
      COMMON.forEach((l, li) => {
        if (l !== null) { g.text(x, y, String(y - top).padStart(2), "7"); g.text(x + 3, y++, l.slice(0, PW - 4), "1"); return; }
        const ci = COMMON.slice(0, li).filter((v) => v === null).length;
        const c = C[ci], on = ci === active && !resolved(ci), done = resolved(ci);
        const lines = c[side];
        const picked = done && (c.pick === side || c.pick === "both");
        lines.forEach((s) => {
          if (on) g.fill(x - 1, y, PW - 1, 1, "░", side === "ours" ? "a" : "b");
          g.set(x - 1, y, done ? (picked ? "✓" : " ") : "▌", done ? "2" : col);
          g.text(x, y, String(y - top).padStart(2), "7");
          g.text(x + 3, y, s.slice(0, PW - 4), done && !picked ? "8" : on ? "0" : col);
          y++;
        });
        if (on) {
          const pulse = lt - (LEAD + ci * STEP);
          const btn = side === "ours" ? "Accept Current" : "Accept Incoming";
          const hl = pulse > 1.3 && (c.pick === side || c.pick === "both");
          g.text(x + 3, y, "[" + btn + "]", hl ? "9" : "7");
          if (side === "theirs") g.text(x + 23, y, "[Accept Both]", c.pick === "both" && pulse > 1.3 ? "9" : "7");
          y++;
        }
      });
    };
    drawSide(2, "ours", "2");
    drawSide(PW + 4, "theirs", "3");
    // result pane
    const ry = top + ph + 1;
    g.hline(1, W - 2, ry, "─", "8");
    g.text(2, ry, " Result ", "6");
    let y = ry + 1;
    COMMON.forEach((l, li) => {
      if (y >= H - 1) return;
      if (l !== null) { g.text(4, y, l, "0"); y++; return; }
      const ci = COMMON.slice(0, li).filter((v) => v === null).length;
      const c = C[ci];
      if (!resolved(ci)) {
        g.text(4, y, "<<<<<<< conflict " + (ci + 1) + ", choose a side above", ci === active ? "4" : "5");
        y++; return;
      }
      const lines = c.pick === "both" ? [...c.ours, ...c.theirs] : c[c.pick];
      const fresh = lt < LEAD + ci * STEP + 2.6;
      lines.forEach((s) => { if (y < H - 1) { g.set(2, y, "+", "2"); g.text(4, y, s, fresh ? "2" : "0"); y++; } });
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"modal-dialog":()=>{
/* modal-dialog: a confirm dialog pops over a dimmed settings page, focus moves, then it closes. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "modal-dialog",
  name: "Modal Dialog",
  category: "screens",
  note: "A delete confirmation dialog pops up over a dimmed settings page, takes a typed name and closes.",
  tags: ["modal", "dialog", "app", "confirm", "dashboard"],
  cols: 76, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#21262d", "#6e7681"]),
};

const PERIOD = 10;
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
const SPIN = "┤┘┴└├┌┬┐";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const page = (dim, pressed, deleted) => {
    const T = dim ? "8" : "0", M = dim ? "9" : "1", B = dim ? "9" : "7";
    g.box(0, 0, W, H, "round", B);
    g.text(2, 1, "acme / api-gateway", T); g.text(W - 18, 1, "■ Settings", M);
    g.hline(1, W - 2, 2, "─", B);
    ["General", "Access", "Branches", "Webhooks", "Secrets"].forEach((s, i) => g.text(3, 4 + i * 2, (i === 0 ? "▌ " : "  ") + s, i === 0 ? T : M));
    g.vline(16, 3, H - 2, "│", B);
    g.text(19, 4, "General", T);
    g.text(19, 6, "Repository name", M); if (!dim) g.box(19, 7, 30, 3, "light", B); g.text(21, 8, deleted ? "" : "api-gateway", T);
    g.text(19, 11, "Default branch", M); g.text(36, 11, "main", dim ? "8" : "3");
    g.text(19, 12, "Visibility", M); g.text(36, 12, "Private", T);
    // under the scrim only the text of the page shows; boxes would be cut by the modal
    if (!dim) g.box(19, 15, W - 22, 7, "light", "5");
    g.text(21, 15, " Danger zone ", dim ? "8" : "5");
    g.text(21, 17, "Delete this repository", T);
    g.text(21, 18, "Once deleted, it is gone.", M);
    if (!dim) g.box(W - 26, 16, 21, 3, pressed ? "heavy" : "light", "5");
    if (!dim) g.text(W - 24, 17, "Delete repository", "5");
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const open = ease((lt - 1.3) / 0.35) * (1 - ease((lt - 8.0) / 0.3));
    const deleted = lt > 8.35;
    page(open > 0.05, lt > 0.9 && lt < 1.3, deleted);
    if (lt < 1.3) {
      const cx = Math.round(30 + (W - 16 - 30) * ease(lt / 0.9)), cy = Math.round(9 + 8 * ease(lt / 0.9));
      if (!"─│┌┐└┘┏┓┗┛━┃".includes(g.get(cx, cy))) g.set(cx, cy, "↖", "0"); // pointer passes under borders
    }
    if (deleted) {
      g.box(19, 3, 40, 3, "round", "2");
      g.text(21, 4, "✓ Repository api-gateway deleted", "2");
    }
    if (open > 0.02) {
      const mw = Math.round(14 + 40 * open), mh = Math.max(3, Math.round(15 * open));
      const x = Math.round((W - mw) / 2), y = Math.round((H - mh) / 2);
      g.fill(x, y, mw, mh, " ");
      g.box(x, y, mw, mh, "round", "a");
      if (open > 0.95) {
        g.text(x + 3, y + 1, "Delete repository?", "0"); g.text(x + mw - 4, y + 1, "×", "1");
        g.hline(x + 1, x + mw - 2, y + 2, "─", "8");
        g.text(x + 3, y + 3, "This permanently deletes ", "1"); g.text(x + 28, y + 3, "api-gateway", "0");
        g.text(x + 3, y + 4, "with its 128 deployments and 14 secrets.", "1");
        g.text(x + 3, y + 5, "This cannot be undone.", "5");
        g.text(x + 3, y + 7, "Type ", "1"); g.text(x + 8, y + 7, "api-gateway", "4"); g.text(x + 19, y + 7, " to confirm", "1");
        const typed = "api-gateway".slice(0, Math.max(0, Math.floor((lt - 3.2) / 0.11)));
        const fIn = lt > 3.0 && lt < 4.7;
        g.box(x + 3, y + 8, mw - 6, 3, fIn ? "heavy" : "light", fIn ? "3" : "8");
        g.text(x + 5, y + 9, typed, "0");
        if (fIn && Math.floor(lt * 3) % 2 === 0) g.set(x + 5 + typed.length, y + 9, "█", "3");
        // buttons: focus Cancel (1.8..3.0), input (3.0..4.7), Delete (4.7..)
        const fCancel = lt > 1.8 && lt < 3.0, fDel = lt >= 4.7;
        const ready = typed.length === 11;
        const press = lt > 6.2 && lt < 6.45;
        const by = y + mh - 4;
        g.box(x + mw - 33, by, 12, 3, fCancel ? "heavy" : "light", fCancel ? "3" : "a");
        g.text(x + mw - 30, by + 1, "Cancel", fCancel ? "0" : "1");
        g.box(x + mw - 19, by, 16, 3, fDel ? (press ? "double" : "heavy") : "light", ready ? "5" : "8");
        if (lt > 6.4) g.text(x + mw - 17, by + 1, SPIN[Math.floor(lt * 12) % 8] + " Deleting", "5");
        else g.text(x + mw - 16, by + 1, "Delete repo", ready ? "5" : "a");
        g.text(x + 3, by + 1, fCancel ? "esc to close" : fDel ? "enter to confirm" : "tab to move", "a");
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"modal-editor":()=>{
/* modal-editor: a modal text editor switching between normal, insert and command modes while editing a config file. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "modal-editor",
  name: "Modal Editor Session",
  category: "screens",
  note: "A modal terminal text editor where the cursor hops, a line is deleted, a new one inserted, a search and replace runs and the file is saved.",
  tags: ["vim", "editor", "terminal", "developer", "typing", "config"],
  cols: 80, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd", "#1f6feb"]),
};

const START = [
  "# edge proxy config",
  "[server]",
  "listen      = 0.0.0.0:8080",
  "workers     = 4",
  "timeout_ms  = 3000",
  "log_level   = debug",
  "",
  "[upstream.api]",
  "host        = 10.0.0.21:9000",
  "host        = 10.0.0.22:9000",
  "retries     = 2",
  "",
  "[upstream.static]",
  "host        = 10.0.0.30:9100",
  "cache_ttl   = 60",
];

// script steps: [duration, action]
function steps() {
  const S = [];
  const keys = (k, d = 0.22) => S.push([d, { keys: k }]);
  keys("j", 0.3); keys("j"); keys("j"); keys("j"); keys("j");
  S.push([0.5, { keys: "dd", op: (st) => { st.lines.splice(st.r, 1); } }]);
  S.push([0.4, { keys: "O", op: (st) => { st.lines.splice(st.r, 0, ""); st.c = 0; st.mode = "INSERT"; } }]);
  const ins = "log_level   = info";
  for (let i = 0; i < ins.length; i++) S.push([0.05, { op: (st) => { st.lines[st.r] += ins[i]; st.c = st.lines[st.r].length; } }]);
  S.push([0.5, { keys: "Esc", op: (st) => { st.mode = "NORMAL"; st.c = Math.max(0, st.c - 1); } }]);
  keys("j"); keys("j"); keys("j");
  S.push([0.3, { keys: "w", op: (st) => { st.c = 14; } }]);
  S.push([0.4, { keys: "cw", op: (st) => { st.lines[st.r] = st.lines[st.r].slice(0, 14); st.mode = "INSERT"; } }]);
  const v = "10.0.0.24:9000";
  for (let i = 0; i < v.length; i++) S.push([0.05, { op: (st) => { st.lines[st.r] += v[i]; st.c = st.lines[st.r].length; } }]);
  S.push([0.5, { keys: "Esc", op: (st) => { st.mode = "NORMAL"; st.c--; } }]);
  const cmd = ":%s/9000/9443/g";
  S.push([0.2, { op: (st) => { st.mode = "COMMAND"; st.cmd = ":"; } }]);
  for (let i = 1; i < cmd.length; i++) S.push([0.07, { op: (st) => { st.cmd = cmd.slice(0, i + 1); } }]);
  S.push([1.0, { op: (st) => { st.lines = st.lines.map((l) => l.replace(/9000/g, "9443")); st.mode = "NORMAL"; st.cmd = ""; st.msg = "2 substitutions on 2 lines"; st.hl = "9443"; } }]);
  S.push([0.2, { op: (st) => { st.mode = "COMMAND"; st.cmd = ":"; st.msg = ""; } }]);
  S.push([0.12, { op: (st) => { st.cmd = ":w"; } }]);
  S.push([0.12, { op: (st) => { st.cmd = ":wq"; } }]);
  S.push([2.2, { op: (st) => { st.mode = "NORMAL"; st.cmd = ""; st.saved = true; st.msg = "\"proxy.conf\" 15L, 312B written"; } }]);
  return S;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const S = steps();
  const PERIOD = 0.8 + S.reduce((a, s) => a + s[0], 0);
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const st = { lines: START.slice(), r: 0, c: 0, mode: "NORMAL", cmd: "", msg: "", hl: "", saved: false, last: "" };
    let tt = 0.8;
    for (const [d, a] of S) {
      if (tt > lt) break;
      if (a.keys === "j") { st.r = Math.min(st.lines.length - 1, st.r + 1); st.c = Math.min(st.c, Math.max(0, st.lines[st.r].length - 1)); }
      if (a.op) a.op(st);
      if (a.keys) st.last = a.keys;
      if (a.keys && a.keys !== "Esc") st.dirty = true;
      tt += d;
    }
    const TOP = 0, VIS = H - 2;
    for (let i = 0; i < VIS; i++) {
      const y = TOP + i;
      const L = st.lines[i];
      if (L === undefined) { g.set(0, y, "~", "b"); continue; }
      const cur = i === st.r;
      g.text(0, y, String(cur ? i + 1 : Math.abs(i - st.r)).padStart(3), cur ? "9" : "7");
      const x0 = 4;
      if (cur) g.fill(x0, y, W - x0, 1, " ");
      if (L.startsWith("#")) g.text(x0, y, L, "1");
      else if (L.startsWith("[")) g.text(x0, y, L, "6");
      else {
        const eq = L.indexOf("=");
        if (eq < 0) g.text(x0, y, L, "0");
        else {
          g.text(x0, y, L.slice(0, eq), "3"); g.text(x0 + eq, y, "=", "5");
          const val = L.slice(eq + 1);
          g.text(x0 + eq + 1, y, val, /^\s*\d+$/.test(val) ? "4" : "2");
          if (st.hl) { let k = L.indexOf(st.hl); while (k >= 0) { g.text(x0 + k, y, st.hl, "9"); k = L.indexOf(st.hl, k + 1); } }
        }
      }
      if (cur && st.mode !== "COMMAND") {
        const ch = L[st.c] || " ";
        if (st.mode === "INSERT") { if (Math.floor(lt * 3) % 2 === 0) g.set(x0 + st.c, y, "▏", "0"); }
        else if (Math.floor(lt * 2.5) % 3 !== 2) g.set(x0 + st.c, y, "█", "0");
      }
    }
    // status line
    const SY = H - 2;
    g.fill(0, SY, W, 1, "▄", "8");
    const modeC = st.mode === "INSERT" ? "2" : st.mode === "COMMAND" ? "4" : "3";
    g.text(0, SY, ` ${st.mode} `, modeC);
    g.text(10, SY, ` proxy.conf${st.dirty && !st.saved ? " [+]" : ""} `, "0");
    g.text(W - 30, SY, ` conf  utf-8  ${String(st.r + 1).padStart(2)}:${String(st.c + 1).padEnd(3)} `, "1");
    g.text(W - 6, SY, ` ${Math.round(((st.r + 1) / st.lines.length) * 100)}% `.padStart(6), modeC);
    // command line
    if (st.mode === "COMMAND") { g.text(0, H - 1, st.cmd, "0"); if (Math.floor(lt * 3) % 2 === 0) g.set(st.cmd.length, H - 1, "█", "0"); }
    else if (st.mode === "INSERT") g.text(0, H - 1, "-- INSERT --", "2");
    else if (st.msg) g.text(0, H - 1, st.msg, st.saved ? "2" : "1");
    if (st.last && st.mode === "NORMAL") g.text(W - 12, H - 1, st.last.padStart(4), "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"network-waterfall":()=>{
/* network-waterfall: a browser network panel filling a waterfall of request timings as a page loads. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "network-waterfall",
  name: "Request Waterfall",
  category: "screens",
  note: "A browser network panel where requests appear as a page loads, each with queue, connect, wait and download segments on a waterfall.",
  tags: ["network", "performance", "devtools", "developer", "web", "dashboard"],
  cols: 104, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

// name, type, status, size kB, start ms, [queue, dns, connect, wait, download]
const REQ = [
  ["shop.example.dev", "document", 200, 14.2, 0, [2, 18, 34, 96, 22]],
  ["main.4f2a1c.css", "stylesheet", 200, 38.6, 190, [4, 0, 0, 41, 30]],
  ["app.9b31e7.js", "script", 200, 212.4, 192, [5, 0, 0, 44, 120]],
  ["vendor.c08d2f.js", "script", 200, 318.0, 194, [8, 0, 0, 52, 168]],
  ["inter-var.woff2", "font", 200, 96.1, 240, [30, 0, 0, 38, 44]],
  ["hero-1600.avif", "image", 200, 142.7, 260, [12, 22, 40, 61, 96]],
  ["logo.svg", "image", 304, 0.2, 262, [14, 0, 0, 33, 2]],
  ["api/session", "fetch", 200, 1.1, 520, [2, 0, 0, 88, 4]],
  ["api/products?limit=24", "fetch", 200, 18.4, 524, [3, 0, 0, 142, 18]],
  ["thumb-0811.avif", "image", 200, 22.0, 690, [6, 0, 0, 40, 26]],
  ["thumb-0812.avif", "image", 200, 19.7, 692, [8, 0, 0, 44, 24]],
  ["thumb-0813.avif", "image", 200, 24.3, 694, [10, 0, 0, 46, 30]],
  ["analytics/collect", "ping", 204, 0.0, 820, [4, 16, 28, 34, 0]],
  ["api/cart", "fetch", 401, 0.3, 860, [2, 0, 0, 61, 2]],
  ["sw.js", "script", 200, 6.8, 1040, [3, 0, 0, 29, 8]],
];
const SEGC = ["7", "a", "4", "2", "3"];
const DCL = 760, LOAD = 1180, SPAN = 1400;
const PERIOD = 9;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const WX = 64, WW = W - WX - 2;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const now = Math.min(SPAN, Math.max(0, (lt - 0.5) / 5) * SPAN); // ms of page time
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Network ", "0");
    g.text(12, 0, " ● Preserve log  □ Disable cache ", "1");
    const tabs = ["All", "Fetch/XHR", "Doc", "CSS", "JS", "Font", "Img", "Media", "WS"];
    let x = 2;
    tabs.forEach((n, i) => { g.text(x, 1, n, i === 0 ? "3" : "1"); x += n.length + 2; });
    g.text(2, 2, "Name".padEnd(23) + "Status".padEnd(10) + "Type".padEnd(11) + "Size".padStart(9) + "Time".padStart(8), "0");
    g.text(WX, 2, "Waterfall", "0");
    // time ticks
    for (let ms = 0; ms < SPAN; ms += 400) {
      const tx = WX + Math.round((ms / SPAN) * WW);
      g.text(Math.min(W - 6, tx), 3, ms === 0 ? "0" : ms + "", "7");
    }
    g.hline(1, W - 2, 4, "─", "8");
    let count = 0, bytes = 0, finish = 0;
    REQ.forEach(([name, type, status, kb, start, segs], i) => {
      if (now < start) return;
      const y = 5 + count;
      count++;
      const dur = segs.reduce((a, b) => a + b, 0);
      const done = now >= start + dur;
      if (done) { bytes += kb; finish = Math.max(finish, start + dur); }
      g.text(2, y, name.slice(0, 22), status >= 400 ? "5" : "0");
      g.text(25, y, done ? String(status) : "(pending)", status >= 400 ? "5" : status === 304 ? "1" : done ? "2" : "9");
      g.text(35, y, type.slice(0, 10), "1");
      g.text(46, y, done ? (kb < 1 ? (kb * 1000).toFixed(0) + " B" : kb.toFixed(1) + " kB").padStart(9) : "".padStart(9), "1");
      g.text(56, y, done ? (dur + "ms").padStart(7) : "", dur > 200 ? "4" : "1");
      // bar
      let ms = start;
      segs.forEach((s, k) => {
        if (!s) return;
        const a = ms, b = Math.min(now, ms + s);
        if (b > a) {
          const x0 = WX + Math.floor((a / SPAN) * WW), x1 = WX + Math.max(Math.floor((a / SPAN) * WW), Math.ceil((b / SPAN) * WW) - 1);
          for (let xx = x0; xx <= x1; xx++) g.set(xx, y, k === 0 ? "▫" : "█", SEGC[k]);
        }
        ms += s;
      });
    });
    // DCL and load lines
    const lineAt = (ms, c, lab, ly, left = false) => {
      if (now < ms) return;
      const lx = WX + Math.round((ms / SPAN) * WW);
      for (let y = 5; y < H - 4; y++) if (g.get(lx, y) === " ") g.set(lx, y, "│", c);
      // label right of its line, or left of it when it would not fit (never across another line)
      g.text(!left && lx + 1 + lab.length <= W - 2 ? lx + 1 : lx - lab.length, ly, lab, c);
    };
    lineAt(DCL, "3", "DOMContentLoaded", H - 5, true);
    lineAt(LOAD, "5", "Load", H - 6);
    // now cursor
    if (now < SPAN) { const cx = WX + Math.round((now / SPAN) * WW); g.set(cx, 3, "▼", "9"); }
    g.hline(1, W - 2, H - 4, "─", "8");
    g.text(2, H - 3, `${count} requests  |  ${bytes.toFixed(0)} kB transferred  |  Finish: ${(finish / 1000).toFixed(2)} s`, "0");
    if (now >= DCL) g.text(2, H - 2, `DOMContentLoaded: ${DCL} ms`, "3");
    if (now >= LOAD) g.text(30, H - 2, `Load: ${(LOAD / 1000).toFixed(2)} s`, "5");
    const leg = [["queue", "7", "▫"], ["dns", "a", "█"], ["connect", "4", "█"], ["waiting", "2", "█"], ["download", "3", "█"]];
    let lx = W - 52;
    leg.forEach(([n, c, ch]) => { g.set(lx, H - 2, ch, c); g.text(lx + 2, H - 2, n, "1"); lx += n.length + 4; });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"onboarding-stepper":()=>{
/* onboarding-stepper: a four step welcome wizard advancing through workspace, team, integrations and finish. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "onboarding-stepper",
  name: "Onboarding Stepper",
  category: "screens",
  note: "A setup wizard walks through four steps, filling fields, picking options and ticking the stepper rail as it goes.",
  tags: ["onboarding", "wizard", "stepper", "form", "signup", "app"],
  cols: 76, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const STEPS = [
  ["Workspace", "Name your workspace"], ["Team", "Invite your teammates"],
  ["Integrations", "Connect your tools"], ["Finish", "You are all set"],
];
const SEG = 4.2;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const RX = 24;
  return (t) => {
    g.clear();
    const lt = t % (SEG * 4);
    const si = Math.floor(lt / SEG), f = lt % SEG;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Welcome ", "0");
    g.text(W - 14, 0, ` Step ${si + 1} of 4 `, "1");
    // rail
    STEPS.forEach(([name, sub], i) => {
      const y = 3 + i * 4, done = i < si, cur = i === si;
      g.text(3, y, done ? "(✓)" : cur ? "(" + (i + 1) + ")" : " " + (i + 1) + " ", done ? "2" : cur ? "3" : "7");
      g.text(7, y, name, cur ? "0" : done ? "1" : "7");
      g.text(7, y + 1, done ? "Completed" : cur ? "In progress" : "Pending", done ? "2" : cur ? "3" : "8");
      if (i < 3) for (let k = 1; k < 4; k++) g.set(4, y + k, "│", done ? "2" : "8");
    });
    g.vline(RX - 2, 1, H - 2, "│", "8");
    const x = RX + 1;
    g.text(x, 2, STEPS[si][1], "0");
    g.hline(x, W - 3, 3, "─", "8");
    const typed = (s, a, sp = 0.08) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - a) / sp) + 1)));
    if (si === 0) {
      g.text(x, 5, "Workspace name", "1");
      g.box(x, 6, 44, 3, "round", "3");
      const v = typed("Northwind Studio", 0.4);
      g.text(x + 2, 7, v, "0");
      g.text(x, 10, "URL", "1");
      g.box(x, 11, 44, 3, "round", "8");
      g.text(x + 2, 12, "app.example/", "7"); g.text(x + 14, 12, v.toLowerCase().replace(/ /g, "-"), "3");
      g.text(x, 15, "Team size", "1");
      ["1-5", "6-20", "21-100", "100+"].forEach((o, i) => {
        const on = i === 1 && f > 2.4;
        g.text(x + i * 11, 16, (on ? "● " : "○ ") + o, on ? "3" : "1");
      });
    } else if (si === 1) {
      const P = [["mira@northwind.studio", "Admin"], ["tom@northwind.studio", "Editor"], ["ana@northwind.studio", "Editor"], ["jules@northwind.studio", "Viewer"]];
      P.forEach(([m, r], i) => {
        const a = 0.3 + i * 0.85;
        if (f < a) return;
        const y = 5 + i * 2;
        g.text(x, y, "●", ["6", "3", "4", "2"][i]);
        g.text(x + 2, y, typed(m, a, 0.03), "0");
        g.text(x + 28, y, r + " ▼", "1");
        if (f > a + 0.7) g.text(W - 12, y, "✓ invited", "2");
      });
      g.text(x, 14, "+ Add another", "3");
      g.text(x, 15, "or share invite link", "7");
    } else if (si === 2) {
      const I = [["Chat", "Messages and alerts"], ["Calendar", "Sync meeting times"], ["Storage", "Attach shared files"], ["Issue tracker", "Link issues to tasks"]];
      I.forEach(([n, d], i) => {
        const y = 5 + i * 3;
        const on = f > 0.6 + i * 0.8 && i !== 2;
        g.box(x, y, 48, 3, "round", on ? "2" : "8");
        g.text(x + 2, y + 1, n, "0"); g.text(x + 16, y + 1, d, "1");
        const st = on ? "Connected" : "Connect";
        g.text(x + 46 - st.length, y + 1, st, on ? "2" : "3");
      });
    } else {
      const p = Math.min(1, f / 1.2);
      const c = ["  .   *   .  ", "*   \\ | /   *", "  -- ✓✓✓ --  ", "*   / | \\   *", "  .   *   .  "];
      c.forEach((r, i) => g.text(x + 16, 5 + i, r, i === 2 ? "2" : ["9", "6", "4"][(i + Math.floor(t * 3)) % 3]));
      g.text(x + 9, 11, "Northwind Studio is ready", "0");
      g.text(x + 8, 12, "4 teammates · 3 integrations", "1");
      for (let k = 0; k < 40; k++) g.set(x + 4 + k, 14, k < p * 40 ? "━" : "─", k < p * 40 ? "2" : "8");
    }
    // nav buttons
    g.text(x, H - 3, si ? "← Back" : "", "1");
    g.box(W - 18, H - 4, 15, 3, "round", "3");
    g.text(W - 15, H - 3, si === 3 ? "Open app →" : "Continue →", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"otp-code-entry":()=>{
/* otp-code-entry: a six digit verification screen where a code is typed, rejected once, retyped and accepted. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "otp-code-entry",
  name: "OTP Code Entry",
  category: "screens",
  note: "A two step verification screen where a six digit code is typed, shakes as wrong, is retyped and goes green.",
  tags: ["otp", "verification", "security", "form", "login", "app"],
  cols: 60, rows: 19, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const TRIES = [["482913", false], ["482931", true]];
const KT = 0.32, PERIOD = 15;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // phases: try0 typed at 1.0, verify, error until 5.6, cleared, try1 typed 6.2, verify, success
    let code = "", state = "typing", shake = 0, timer = 30;
    const T0 = 1.0, T1 = 6.4;
    const ver0 = T0 + 6 * KT + 0.2, ver1 = T1 + 6 * KT + 0.2;
    if (lt < T1 - 0.3) {
      code = TRIES[0][0].slice(0, Math.max(0, Math.min(6, Math.floor((lt - T0) / KT) + 1)));
      if (lt < T0) code = "";
      if (lt >= ver0) state = lt < ver0 + 0.9 ? "verify" : "error";
      if (state === "error") shake = Math.max(0, 1 - (lt - ver0 - 0.9) / 0.6);
    } else {
      code = lt < T1 ? "" : TRIES[1][0].slice(0, Math.min(6, Math.floor((lt - T1) / KT) + 1));
      if (lt >= ver1) state = lt < ver1 + 0.9 ? "verify" : "ok";
    }
    timer = Math.max(0, 30 - Math.floor(lt * 1.6));
    g.box(0, 0, W, H, "round", "7");
    const cx = W / 2;
    g.text(cx - 3, 2, "╭───╮", "6"); g.text(cx - 3, 3, "│ ■ │", "6"); g.text(cx - 3, 4, "╰───╯", "6");
    const title = "Enter verification code";
    g.text(cx - title.length / 2, 6, title, "0");
    const sub = "We sent a 6 digit code to +44 •••• •••• 217";
    g.text(Math.round(cx - sub.length / 2), 7, sub, "1");
    const dx = Math.round(Math.sin(lt * 40) * 2 * shake);
    const bx0 = Math.round(cx - (6 * 7 + 2) / 2) + dx;
    for (let i = 0; i < 6; i++) {
      const x = bx0 + i * 7 + (i >= 3 ? 2 : 0);
      const filled = i < code.length, cur = i === code.length && state === "typing";
      const col = state === "error" ? "5" : state === "ok" ? "2" : cur ? "3" : filled ? "0" : "8";
      g.box(x, 9, 6, 3, cur || state !== "typing" ? "heavy" : "round", col);
      if (filled) g.set(x + 2, 10, code[i], state === "error" ? "5" : state === "ok" ? "2" : "0");
      else if (cur && Math.floor(lt * 3) % 2 === 0) g.set(x + 2, 10, "▏", "3");
    }
    g.set(bx0 + 20, 10, "-", "7");
    let msg, mc;
    if (state === "verify") { msg = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(lt * 12) % 10] + " Verifying..."; mc = "3"; }
    else if (state === "error") { msg = "✗ That code is not right. Try again."; mc = "5"; }
    else if (state === "ok") { msg = "✓ Verified. Signing you in..."; mc = "2"; }
    else { msg = timer > 0 ? `Resend code in 0:${String(timer).padStart(2, "0")}` : "Resend code"; mc = timer > 0 ? "7" : "3"; }
    g.text(Math.round(cx - msg.length / 2), 13, msg, mc);
    const ok = state === "ok";
    g.box(cx - 13, 15, 26, 3, "round", code.length === 6 ? (ok ? "2" : "3") : "8");
    const bl = ok ? "Continue →" : "Verify";
    g.text(Math.round(cx - bl.length / 2), 16, bl, code.length === 6 ? "0" : "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"package-publish":()=>{
/* package-publish: a package is packed, checked and published from the terminal, with a download graph waking up. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "package-publish",
  name: "Package Publish",
  category: "screens",
  note: "A terminal packs a package, lists its files, publishes it to the registry, and the weekly downloads graph beside it starts to climb.",
  tags: ["npm", "publish", "package", "terminal", "open-source", "release", "cli", "downloads"],
  cols: 96, rows: 26, fps: 30,
  loop: 13,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#7ee787", "#79c0ff", "#d2a8ff", "#ffa657", "#ff7b72", "#2ea043"]),
};

const LOOP = 13, CPS = 30;
const LINES = [
  ["$", "npm publish --access public"],
  ["o", "package: ascii-magic-art@1.1.0", "0"],
  ["o", "=== Tarball Contents ===", "4"],
  ["o", " 2.1kB  runtime/ascii.js", "1"],
  ["o", " 9.8kB  runtime/canvas.js", "1"],
  ["o", " 4.6kB  lib/kit.js", "1"],
  ["o", " 1.4MB  pieces/ (734 files)", "1"],
  ["o", "=== Tarball Details ===", "4"],
  ["o", "total files: 741", "1"],
  ["o", "+ ascii-magic-art@1.1.0", "3"],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows), W = meta.cols, H = meta.rows;
  const plan = [];
  let at = 0.5;
  for (const [k, s] of LINES) { const d = k === "$" ? s.length / CPS : 0.12; plan.push({ at, d }); at += d + (k === "$" ? 0.6 : 0.16); }
  const published = plan[plan.length - 1].at;
  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    // terminal, left
    const TW = 54;
    g.box(0, 0, TW, H, "round", "2");
    g.text(2, 0, " ● ● ● ", "2");
    let y = 2, cur = null;
    LINES.forEach(([k, s, c], i) => {
      if (ph < plan[i].at) return;
      if (k === "$") {
        const n = Math.min(s.length, Math.floor(((ph - plan[i].at) / plan[i].d) * s.length));
        g.text(2, y, "$", "5"); g.text(4, y, s.slice(0, n), "0");
        if (n < s.length) cur = [4 + n, y];
      } else g.text(2, y, s.slice(0, TW - 4), c);
      y++;
    });
    if (!cur && ph > published + 0.3) { g.text(2, y + 1, "$", "5"); cur = [4, y + 1]; }
    if (cur && Math.floor(t * 2.2) % 2 === 0) g.set(cur[0], cur[1], "█", "0");
    // registry card, right
    const X = TW + 2, CW = W - X;
    g.box(X, 0, CW, H, "round", "2");
    g.text(X + 2, 1, "ascii-magic-art", "0");
    const live = ph > published;
    g.text(X + 2, 2, live ? "1.1.0 • Public • just now" : "1.0.2 • Public", "1");
    g.hline(X + 1, X + CW - 2, 4, "─", "2");
    g.text(X + 2, 6, "Weekly Downloads", "1");
    // the graph: bars that grow once the new version is out
    const GX = X + 2, GW = CW - 4, GY = 9, GH = 12;
    const k = live ? clamp((ph - published) / 3) : 0;
    let last = 0;
    for (let i = 0; i < GW; i++) {
      const u = i / (GW - 1);
      const base = 0.25 + 0.2 * Math.sin(u * 9) * 0.3 + u * 0.25;
      const bump = u > 0.75 ? k * (u - 0.75) * 2.6 : 0;
      const v = clamp(base + bump, 0, 1), h = Math.round(v * GH);
      for (let j = 0; j < h; j++) g.set(GX + i, GY + GH - 1 - j, j === h - 1 ? "▄" : "█", u > 0.75 && live ? "3" : "8");
      last = v;
    }
    const n = Math.round(1400 + last * 3200);
    const num = n.toLocaleString("en-US");
    g.text(X + CW - 2 - num.length, 6, num, "0");
    g.hline(GX, GX + GW - 1, GY + GH, "─", "2");
    g.text(GX, GY + GH + 1, "Oct", "1"); g.text(GX + GW - 3, GY + GH + 1, "now", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"packet-sniffer":()=>{
/* packet-sniffer: a packet capture view streaming colour-coded packets with a hex dump of the selected one. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "packet-sniffer",
  name: "Packet Capture",
  category: "screens",
  note: "A packet capture tool streaming colour-coded TCP, UDP, DNS and TLS packets with protocol counters and a hex dump of the selected packet.",
  tags: ["network", "packets", "terminal", "security", "developer", "monitor"],
  cols: 100, rows: 30, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const HOSTS = ["10.0.0.12", "10.0.0.1", "10.0.0.31", "192.168.4.20", "10.0.0.7", "172.16.2.9"];
const KINDS = [
  ["TCP", "3", (r) => `[${["S", "S.", ".", "P.", "F."][Math.floor(r * 5)]}] seq ${Math.floor(r * 4e9)} win 64240`],
  ["TLS", "6", (r) => (r < 0.5 ? "Application Data, len " + Math.floor(40 + r * 1400) : "Client Hello, SNI api.internal")],
  ["DNS", "9", (r) => (r < 0.5 ? `A? cdn.internal. (${Math.floor(30 + r * 20)})` : `A 10.0.4.${Math.floor(r * 250)} ttl 300`)],
  ["UDP", "a", (r) => `length ${Math.floor(20 + r * 500)}`],
  ["HTTP", "2", (r) => (r < 0.5 ? "GET /healthz HTTP/1.1" : "HTTP/1.1 200 OK (application/json)")],
  ["ICMP", "4", (r) => `echo ${r < 0.5 ? "request" : "reply"}, id 4120, seq ${Math.floor(r * 90)}`],
  ["ARP", "1", () => "who-has 10.0.0.1 tell 10.0.0.12"],
];
const PORTS = { TCP: 5432, TLS: 443, DNS: 53, UDP: 5353, HTTP: 8080, ICMP: 0, ARP: 0 };
const RATE = 9; // packets per second

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const pk = (n) => {
    const r = rng(n * 7919 + 3);
    const kr = r();
    const k = kr < 0.34 ? 0 : kr < 0.6 ? 1 : kr < 0.74 ? 2 : kr < 0.82 ? 3 : kr < 0.92 ? 4 : kr < 0.97 ? 5 : 6;
    const a = Math.floor(r() * HOSTS.length), b = (a + 1 + Math.floor(r() * (HOSTS.length - 1))) % HOSTS.length;
    const sp = 30000 + Math.floor(r() * 30000);
    const bytes = []; const len = 32;
    for (let i = 0; i < len; i++) bytes.push(Math.floor(r() * 256));
    return { k, a, b, sp, info: KINDS[k][2](r()), bytes, len: Math.floor(54 + r() * 1400) };
  };
  const LIST = H - 13;
  return (t) => {
    g.clear();
    const total = Math.floor(t * RATE) + 40;
    g.text(0, 0, "capture on eth0 · filter: ", "1"); g.text(26, 0, "not port 22", "9");
    g.text(W - 27, 0, `packets ${String(total).padStart(6)} · 0 dropped`, "1");
    [[3, "No."], [14, "Time"], [20, "Source"], [42, "Destination"], [64, "Proto"], [71, "Len"], [76, "Info"]].forEach(([x, h]) => g.text(x, 1, h, "0"));
    g.hline(0, W - 1, 2, "─", "8");
    const sel = total - 5;
    for (let i = 0; i < LIST; i++) {
      const n = total - LIST + 1 + i;
      const p = pk(n);
      const [proto, c] = KINDS[p.k];
      const y = 3 + i;
      const ts = (n / RATE + 0.0137 * (n % 7)).toFixed(6);
      const isSel = n === sel;
      if (isSel) g.text(0, y, "▶", "0");
      const port = PORTS[proto];
      const src = HOSTS[p.a] + (port ? ":" + p.sp : "");
      const dst = HOSTS[p.b] + (port ? ":" + port : "");
      g.text(1, y, String(n).padStart(5), isSel ? "0" : "7");
      g.text(8, y, ts.padStart(10), "7");
      g.text(20, y, src, isSel ? "0" : "1");
      g.text(42, y, dst, isSel ? "0" : "1");
      g.text(64, y, proto.padEnd(5), c);
      g.text(70, y, String(p.len).padStart(4), "7");
      g.text(76, y, p.info.length > W - 78 ? p.info.slice(0, W - 80) + ".." : p.info, isSel ? "0" : c);
    }
    // detail pane
    const DY = 3 + LIST;
    g.hline(0, W - 1, DY, "─", "8");
    const p = pk(sel);
    const [proto, c] = KINDS[p.k];
    g.text(0, DY + 1, `Frame ${sel}: ${p.len} bytes on wire`, "0");
    g.text(36, DY + 1, `Ethernet II > IPv4 ${HOSTS[p.a]} → ${HOSTS[p.b]} > `, "1");
    g.text(36 + `Ethernet II > IPv4 ${HOSTS[p.a]} → ${HOSTS[p.b]} > `.length, DY + 1, proto, c);
    for (let row = 0; row < 4; row++) {
      const y = DY + 2 + row;
      g.text(0, y, (row * 16).toString(16).padStart(4, "0"), "7");
      let asc = "";
      for (let i = 0; i < 8; i++) {
        const b = p.bytes[(row * 8 + i) % 32] ^ (row * 31);
        g.text(6 + i * 3 + (i >= 4 ? 1 : 0), y, b.toString(16).padStart(2, "0"), i < 2 && row === 0 ? "3" : "1");
        asc += b >= 33 && b < 127 ? String.fromCharCode(b) : ".";
      }
      g.text(32, y, asc, "7");
    }
    // protocol counters
    const SX = 46;
    g.text(SX, DY + 2, "protocol mix (last 200)", "1");
    const cnt = KINDS.map(() => 0);
    for (let n = total - 199; n <= total; n++) cnt[pk(n).k]++;
    KINDS.slice(0, 6).forEach(([nm, cc], i) => {
      const x = SX + (i % 2) * 27, y = DY + 3 + Math.floor(i / 2);
      const bw = 14, w = Math.round((cnt[i] / 200) * bw * 2.5);
      g.text(x, y, nm.padEnd(5), cc);
      g.text(x + 5, y, "█".repeat(Math.min(bw, w)), cc); g.text(x + 5 + Math.min(bw, w), y, "░".repeat(bw - Math.min(bw, w)), "8");
      g.text(x + 20, y, String(cnt[i]).padStart(3), "1");
    });
    g.hline(0, W - 1, H - 2, "─", "8");
    g.text(0, H - 1, "● capturing", "5"); g.text(13, H - 1, `${(RATE * 0.71).toFixed(1)} kB/s`, "1");
    g.text(W - 34, H - 1, "q quit · f filter · enter follow", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"page-404":()=>{
/* page-404: a not-found page with a big glowing 404 and a lost satellite drifting through stars. */
const { Grid, palette, gradient, rng }=lib_kit;

const GLOW = gradient(["#6e40c9", "#a371f7", "#79c0ff", "#56d4dd"], 10); // 0-9
const pal = palette([...GLOW, "#e6edf3", "#8b949e", "#484f58", "#30363d", "#ffa657", "#7ee787", "#f2cc60", "#1f2937"]);
// a text, b muted, c dim, d darker, e orange, f green, g yellow, h shadow

const meta = {
  slug: "page-404",
  name: "Lost In Space 404",
  category: "screens",
  note: "A not found page with a big glowing 404 and a lost satellite drifting through twinkling stars.",
  tags: ["404", "error", "page", "space", "website", "hero"],
  cols: 84, rows: 28, fps: 20,
  palette: pal,
};

const GL = {
  "4": ["##   ##", "##   ##", "#######", "     ##", "     ##"],
  "0": [" ##### ", "##   ##", "##   ##", "##   ##", " ##### "],
};
const SAT = [
  ["▓▓▓▓▓ ┌───┐ ▓▓▓▓▓", "═════╡ ■ ╞═════", "      └─┬─┘      ", "        │        ", "        ◆        "],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const r = rng(404);
  const stars = Array.from({ length: 150 }, () => [Math.floor(r() * W), Math.floor(r() * H), r() * 6.28, r()]);
  return (t) => {
    g.clear();
    for (const [x, y, ph, b] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + b * 2) + ph);
      const ch = b > 0.9 ? "+" : tw > 0.7 ? "•" : tw > 0.3 ? "·" : ".";
      g.set((x + Math.floor(t * (0.5 + b))) % W, y, ch, tw > 0.75 ? "b" : b > 0.5 ? "c" : "d");
    }
    // big 404, scaled 2x horizontally and 2x vertically
    const digits = "404", ox = 13, oy = 3;
    for (let d = 0; d < 3; d++) {
      const gl = GL[digits[d]];
      const bob = Math.round(Math.sin(t * 1.4 + d * 0.9) * 0.6);
      for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) {
        if (gl[row][col] !== "#") continue;
        for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
          const x = ox + d * 20 + col * 2 + sx, y = oy + row * 2 + sy + bob;
          g.set(x + 1, y + 1, "░", "h");
          const k = Math.floor(((x - ox) / 56 * 7 + Math.sin(t * 2 - x * 0.15) * 1.5 + 1.5)) ;
          g.set(x, y, "█", String(Math.max(0, Math.min(9, k))));
        }
      }
    }
    // satellite drifting on a slow loop, panels flashing
    const sx = Math.round(56 + Math.sin(t * 0.35) * 8), sy = Math.round(15 + Math.sin(t * 0.7) * 1.5);
    const art = SAT[0];
    art.forEach((line, i) => { for (let k = 0; k < line.length; k++) if (line[k] !== " ") g.set(sx + k, sy + i, line[k], line[k] === "▓" ? "3" : line[k] === "■" ? (Math.floor(t * 3) % 2 ? "e" : "c") : "a"); });
    const ping = (t * 1.2) % 3;
    for (let k = 0; k < 3; k++) if (ping > k) g.set(sx + 18 + k * 2, sy + 1, ")", ping - k < 1 ? "a" : "c");
    g.text(sx + 25, sy + 1, "?", Math.floor(t * 2) % 2 ? "g" : "c");
    // copy
    g.text(6, 18, "ERROR 404 · PAGE NOT FOUND", "6");
    g.text(6, 20, "This page drifted out of orbit.", "a");
    g.text(6, 21, "The link may be broken, or the page was moved.", "b");
    const hov = Math.floor(t / 2) % 2 === 0;
    g.box(6, 23, 22, 3, hov ? "heavy" : "round", hov ? "7" : "c");
    g.text(8, 24, "← Back to home", hov ? "a" : "b");
    g.box(30, 23, 18, 3, "round", "c");
    g.text(32, 24, "Report a link", "b");
    g.text(W - 26, H - 2, "signal lost · retrying", "c");
    g.text(W - 3, H - 2, ".".repeat(1 + Math.floor(t * 2) % 3).padEnd(2).slice(0, 2), "c");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"page-500":()=>{
/* page-500: a server error page with a smoking rack, blinking fault lights and a retry countdown. */
const { Grid, palette, gradient, fbm, rng }=lib_kit;

const FIRE = gradient(["#8b1d1d", "#ff7b72", "#ffa657", "#f2cc60"], 8); // 0-7
const SMOKE = gradient(["#1c2128", "#30363d", "#57606a", "#8b949e", "#b1bac4"], 6); // 8-d
const pal = palette([...FIRE, ...SMOKE, "#e6edf3", "#8b949e", "#484f58", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72"]);
// e text, f muted, g dim, h green, i blue, j orange, k red

const meta = {
  slug: "page-500",
  name: "Server Error 500",
  category: "screens",
  note: "A 500 error page with a smoking server rack, blinking fault lights and a retry countdown.",
  tags: ["500", "error", "page", "server", "website", "status"],
  cols: 86, rows: 28, fps: 20,
  palette: pal,
};

const GL = {
  "5": ["#######", "##     ", "###### ", "     ##", "###### "],
  "0": [" ##### ", "##   ##", "##   ##", "##   ##", " ##### "],
};
const SM = " .:░▒▓";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const RX = 4, RY = 11, RW = 26, RH = 16;
  const r = rng(500);
  const leds = Array.from({ length: 6 * 4 }, () => [r() * 6.28, r()]);
  return (t) => {
    g.clear();
    // smoke plume above the rack
    for (let y = 0; y < RY; y++) for (let x = 0; x < 40; x++) {
      const h = (RY - y) / RY; // 0 at rack top, 1 at top of frame
      const cx = RX + RW / 2 + Math.sin(y * 0.5 - t * 1.3) * 2 + h * 6;
      const spread = 3 + h * 12;
      const dx = Math.abs(x - cx) / spread;
      if (dx > 1.2) continue;
      const n = fbm(x * 0.18, y * 0.35 + t * 1.6, 3, 7);
      const v = n * (1.25 - dx) * (1 - h * 0.45) - 0.18;
      if (v <= 0.02) continue;
      const k = Math.min(5, Math.floor(v * 9));
      g.set(x, y, SM[k], "89abcd"[Math.min(5, Math.floor(v * 8))]);
    }
    // flicker of flame at the rack top
    for (let x = RX + 4; x < RX + RW - 4; x++) {
      const v = fbm(x * 0.5, t * 4, 2, 3);
      if (v > 0.45) g.set(x, RY - 1, v > 0.62 ? "▲" : "^", String(Math.min(7, Math.floor((v - 0.4) * 22))));
    }
    // rack
    g.box(RX, RY, RW, RH, "heavy", "g");
    for (let u = 0; u < 6; u++) {
      const y = RY + 1 + u * 2 + Math.floor(u / 6);
      g.box(RX + 1, y, RW - 2, 2, "light", "g");
      g.text(RX + 3, y, "▒▒▒▒▒▒▒▒", "9");
      g.text(RX + 3, y + 1, "srv-0" + (u + 1), "f");
      for (let l = 0; l < 4; l++) {
        const [ph, b] = leds[u * 4 + l];
        const bad = u === 2 || u === 3 || (u === 4 && l < 2);
        const on = Math.sin(t * (bad ? 9 : 3 + b * 4) + ph) > (bad ? -0.2 : 0.3);
        g.set(RX + 14 + l * 2, y + 1, on ? "●" : "○", bad ? (on ? "k" : "g") : on ? "h" : "g");
      }
    }
    g.text(RX + 2, RY + RH - 2, "rack eu-2 / row 14", "g");
    // sparks
    for (let i = 0; i < 5; i++) {
      const p = (t * 1.3 + i * 0.37) % 1;
      const x = RX + 10 + Math.round(Math.sin(i * 7.3) * 8 * p), y = RY - 1 - Math.round(p * 6 - p * p * 4);
      if (p < 0.8 && g.get(x, y) === " ") g.set(x, y, p < 0.3 ? "*" : "·", p < 0.3 ? "6" : "4");
    }
    // big 500
    const ox = 36, oy = 3;
    for (let d = 0; d < 3; d++) {
      const gl = GL["500"[d]];
      const jit = Math.sin(t * 23 + d) > 0.93 ? 1 : 0;
      for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) {
        if (gl[row][col] !== "#") continue;
        for (let s = 0; s < 4; s++) {
          const x = ox + d * 16 + col * 2 + (s & 1) + jit, y = oy + row * 2 + (s >> 1);
          g.set(x, y, "█", String(Math.min(7, Math.max(0, Math.floor(1 + (y - oy) * 0.6 + Math.sin(t * 3 + x * 0.2))))));
        }
      }
    }
    g.text(36, 14, "Internal Server Error", "e");
    g.text(36, 15, "Something broke on our side. We are on it.", "f");
    const cd = 5 - Math.floor(t % 6);
    g.text(36, 17, "upstream  ", "f"); g.text(46, 17, "db-primary timed out after 30s", "k");
    g.text(36, 18, "incident  ", "f"); g.text(46, 18, "INC-2047 opened 4m ago", "j");
    g.text(36, 19, "request   ", "f"); g.text(46, 19, "req_8f2c41a9e7", "g");
    g.text(36, 21, "● api", "j"); g.text(43, 21, "degraded", "f");
    g.text(56, 21, "● database", "k"); g.text(68, 21, "down", "f");
    g.text(36, 22, "● cdn", "h"); g.text(43, 22, "operational", "f");
    g.text(56, 22, "● auth", "h"); g.text(68, 22, "operational", "f");
    g.box(36, 24, 24, 3, cd === 0 ? "heavy" : "round", cd === 0 ? "i" : "g");
    g.text(38, 25, cd === 0 ? "Retrying now..." : `Retrying in ${cd}s`, cd === 0 ? "i" : "e");
    g.box(62, 24, 18, 3, "round", "g");
    g.text(64, 25, "Status page →", "f");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"password-strength-meter":()=>{
/* password-strength-meter: a new password field whose strength meter and rule checklist react to each keystroke. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "password-strength-meter",
  name: "Password Strength Meter",
  category: "screens",
  note: "A password field where each keystroke moves a strength meter from weak to strong and ticks off the rules.",
  tags: ["password", "form", "security", "signup", "validation", "app"],
  cols: 62, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const PW = "maple7Harbor!river";
const KT = 0.28, START = 0.8, PERIOD = START + PW.length * KT + 4.5;
const RULES = [
  ["At least 12 characters", (s) => s.length >= 12],
  ["One uppercase letter", (s) => /[A-Z]/.test(s)],
  ["One number", (s) => /[0-9]/.test(s)],
  ["One symbol", (s) => /[^A-Za-z0-9]/.test(s)],
  ["Not a common password", (s) => s.length >= 6],
];
const LV = [["Too short", "7"], ["Weak", "5"], ["Fair", "4"], ["Good", "9"], ["Strong", "2"], ["Very strong", "2"]];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const n = Math.max(0, Math.min(PW.length, Math.floor((lt - START) / KT) + 1));
    const s = lt < START ? "" : PW.slice(0, n);
    const show = lt > START + PW.length * KT + 1.2 && lt < PERIOD - 1;
    const passed = RULES.map((r) => r[1](s));
    let score = passed.filter(Boolean).length;
    if (s.length < 4) score = 0;
    if (s.length >= 16 && score === 5) score = 5; else score = Math.min(score, 4);
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Create account ", "0");
    g.text(3, 2, "Email", "1");
    g.box(3, 3, W - 6, 3, "round", "8");
    g.text(5, 4, "ravi.n@fieldnotes.io", "0"); g.text(W - 6, 4, "✓", "2");
    g.text(3, 7, "Password", "3");
    g.box(3, 8, W - 6, 3, "round", "3");
    const disp = show ? s : "•".repeat(s.length);
    g.text(5, 9, disp, "0");
    if (!show && Math.floor(lt * 3) % 2 === 0) g.set(5 + s.length, 9, "▏", "3");
    g.text(W - 12, 9, show ? "● hide" : "○ show", show ? "3" : "1");
    // meter: 5 segments
    const segW = Math.floor((W - 6 - 4) / 5);
    for (let i = 0; i < 5; i++) {
      const on = i < score;
      for (let k = 0; k < segW; k++) g.set(3 + i * (segW + 1) + k, 12, on ? "█" : "▁", on ? LV[score][1] : "8");
    }
    g.text(3, 13, "Strength:", "1");
    g.text(13, 13, LV[score][0], LV[score][1]);
    const ent = Math.round(s.length * 4.7);
    g.text(W - 18, 13, `~${ent} bits`.padStart(14), "7");
    RULES.forEach(([label], i) => {
      const ok = passed[i] && s.length > 0;
      g.text(5, 15 + i, ok ? "✓" : "○", ok ? "2" : "7");
      g.text(7, 15 + i, label, ok ? "0" : "1");
    });
    const ready = score >= 4;
    g.box(W - 22, 15, 19, 3, "round", ready ? "2" : "8");
    g.text(W - 20, 16, "Create account", ready ? "0" : "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pod-autoscaler":()=>{
/* pod-autoscaler: a container cluster scaling pods up under a traffic spike and back down, with nodes filling. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "pod-autoscaler",
  name: "Pod Autoscaler",
  category: "screens",
  note: "A container cluster view where a traffic spike pushes CPU up, new pods spin up across the nodes, then scale back down as load eases.",
  tags: ["containers", "cluster", "devops", "autoscaling", "dashboard", "infra"],
  cols: 96, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const PERIOD = 24, MIN = 4, MAX = 14;
const NODES = ["node-a1", "node-b2", "node-c3"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const load = (t) => {
    const lt = ((t % PERIOD) + PERIOD) % PERIOD;
    const spike = Math.exp(-((lt - 9) ** 2) / 18);
    return 120 + spike * 1900 + 60 * Math.sin(t * 1.7);
  };
  // desired replicas with lag (evaluated every second)
  const desired = (t) => Math.max(MIN, Math.min(MAX, Math.ceil(load(t - 2) / 160)));
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const want = desired(Math.floor(t));
    const have = desired(Math.floor(t) - 2);
    const rps = load(t);
    const cpu = Math.min(99, (rps / Math.max(have, 1)) / 2.2);
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " deploy/checkout-api · ns prod ", "0");
    const st = want > have ? "▲ scaling up" : want < have ? "▼ scaling down" : "● steady";
    g.text(W - 20, 0, " " + st + " ", want > have ? "4" : want < have ? "3" : "2");
    // stats
    const stats = [["Replicas", `${have} / ${want}`, "0"], ["Requests/s", Math.round(rps).toLocaleString("en-US"), rps > 1000 ? "4" : "0"], ["Avg CPU", cpu.toFixed(0) + "%", cpu > 70 ? "5" : cpu > 50 ? "4" : "2"], ["Target CPU", "60%", "1"], ["Min / Max", MIN + " / " + MAX, "1"]];
    stats.forEach(([k, v, c], i) => { g.text(3 + i * 18, 2, k, "1"); g.text(3 + i * 18, 3, v, c); });
    // nodes with pod slots
    const ny = 5;
    const total = Math.max(have, want);
    NODES.forEach((n, ni) => {
      const x = 2 + ni * 31;
      g.box(x, ny, 30, 10, "round", "8");
      g.text(x + 2, ny, " " + n + " ", "1");
      const podsHere = [];
      for (let p = ni; p < total; p += 3) podsHere.push(p);
      podsHere.forEach((p, k) => {
        const px = x + 2 + (k % 3) * 9, py = ny + 1 + Math.floor(k / 3) * 3;
        if (py + 2 >= ny + 10) return;
        const starting = p >= have;
        const ending = p >= want && p < have;
        const c = starting ? "4" : ending ? "7" : "2";
        g.box(px, py, 8, 3, starting ? "light" : "round", c);
        const label = starting ? "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(t * 10 + p) % 10] + " new" : ending ? "stop" : "pod" + (p + 1);
        g.text(px + 1, py + 1, label.slice(0, 5), c === "2" ? "0" : c);
      });
      const used = Math.min(1, (podsHere.filter((p) => p < have).length * 0.18) + 0.1);
      g.text(x + 2, ny + 9, "cpu", "7");
      for (let k = 0; k < 20; k++) g.set(x + 6 + k, ny + 9, k < used * 20 ? "■" : "·", k < used * 20 ? (used > 0.8 ? "5" : "3") : "8");
    });
    // chart
    const cy = 16, ch = 7, cw = W - 16;
    g.text(3, cy, "requests/s", "1"); g.text(W - 14, cy, "replicas", "6");
    for (let k = 0; k < cw; k++) {
      const tt = t - (cw - k) * 0.12;
      const v = load(tt) / 2100;
      const h = Math.round(v * ch * 2);
      for (let r = 0; r < h; r++) g.set(3 + k, cy + ch - Math.floor(r / 2), r % 2 ? "█" : "▄", v > 0.6 ? "4" : "3");
      const rep = desired(Math.floor(tt) - 2) / MAX;
      g.set(3 + k, cy + ch - Math.round(rep * ch), "─", "6");
    }
    g.hline(3, 2 + cw, cy + ch + 1, "─", "8");
    // event log
    const ev = want > have ? `Scaled up from ${have} to ${want} replicas, cpu ${cpu.toFixed(0)}% above target` : want < have ? `Scaled down to ${want} replicas, load easing` : `Holding at ${have} replicas`;
    g.text(3, H - 2, "events:", "7"); g.text(11, H - 2, ev, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"post-memory-test":()=>{
/* post-memory-test: a power-on self test counting memory, detecting drives and handing off to the boot loader. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "post-memory-test",
  name: "Power-On Memory Count",
  category: "screens",
  note: "A retro power-on self test that counts up memory, detects drives one by one and hands off to the boot loader.",
  tags: ["bios", "boot", "retro", "memory", "terminal", "loader"],
  cols: 80, rows: 26, fps: 24,
  palette: palette(["#c9d1d9", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#f2cc60", "#56d4dd"]),
};

const LOGO = [
  "  ▄▄▄▄▄▄▄▄▄▄  ",
  " █ ▀▀▀▀▀▀▀▀ █ ",
  " █ ████████ █ ",
  " █ ██ ▄▄ ██ █ ",
  " █ ████████ █ ",
  " █▄▄▄▄▄▄▄▄▄▄█ ",
  "  ╹╹╹╹╹╹╹╹╹╹  ",
];
const DRIVES = [
  ["SATA Port 0", "NVMe SSD 1TB      FW 4B2Q", "2"],
  ["SATA Port 1", "HDD 4TB 7200RPM   FW CC54", "2"],
  ["SATA Port 2", "Optical DVD-RW    FW 1.02", "2"],
  ["SATA Port 3", "None", "7"],
  ["USB Device", "Keyboard, Mouse, Flash 32GB", "2"],
];
const TOTAL = 33554432;
const PERIOD = 13;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.block(W - 16, 0, LOGO.join("\n"), "8");
    g.text(W - 16, 7, " SELF TEST v2 ", "1");
    g.text(0, 0, "System Firmware Release 6.00, Low Power Edition", "0");
    g.text(0, 1, "Copyright (C) 1984-2026 Open Firmware Group", "1");
    g.text(0, 3, "Main Processor : x86-64 8-Core @ 3600MHz (100x36.0)", "0");
    const p = Math.min(1, Math.max(0, (lt - 0.8) / 3.6));
    const mem = Math.floor(Math.pow(p, 1.4) * TOTAL / 1024) * 1024;
    g.text(0, 4, "Memory Testing : ", "0");
    g.text(17, 4, (String(mem) + "K").padStart(10), p < 1 ? "8" : "0");
    if (p >= 1) g.text(28, 4, "OK", "2");
    else {
      const bw = 24, n = Math.round(p * bw);
      g.text(32, 4, "█".repeat(n), "3"); g.text(32 + n, 4, "░".repeat(bw - n), "7");
    }
    if (p >= 1) g.text(0, 5, "Memory Frequency 3200 MHz in Dual Channel", "1");
    let y = 7;
    if (lt > 4.8) { g.text(0, y, "Initializing USB Controllers .. ", "0"); if (lt > 5.4) g.text(32, y, "Done.", "2"); }
    y++;
    if (lt > 5.6) g.text(0, y++, "Detecting storage devices ...", "0");
    y++;
    DRIVES.forEach(([port, name, c], i) => {
      const at = 6.0 + i * 0.55;
      if (lt < at) return;
      g.text(2, y, port.padEnd(13), "3");
      g.text(15, y, ": ", "1");
      if (lt < at + 0.4) g.text(17, y, "Detecting" + ".".repeat(1 + (Math.floor(lt * 8) % 3)), "8");
      else g.text(17, y, name, c === "7" ? "7" : "0");
      y++;
    });
    if (lt > 9.0) {
      y++;
      g.text(0, y++, "CMOS checksum ......... OK    Fan 1 ...... 1240 RPM", "1");
      g.text(0, y++, "CPU temperature ........ 41°C  Fan 2 ...... 980 RPM", "1");
    }
    if (lt > 10.0) {
      y++;
      g.text(0, y++, "Verifying DMI Pool Data ..........", "0");
      if (lt > 10.8) g.text(35, y - 1, "Update Success", "2");
    }
    if (lt > 11.2) {
      g.text(0, y++, "Boot from NVMe SSD 1TB ...", "0");
      if (Math.floor(lt * 3) % 2 === 0) g.set(0, y, "_", "0");
    }
    g.hline(0, W - 1, H - 3, "─", "7");
    g.text(0, H - 2, "Press ", "1"); g.text(6, H - 2, "DEL", "0"); g.text(10, H - 2, "to run Setup,  ", "1");
    g.text(25, H - 2, "F8", "0"); g.text(28, H - 2, "for boot menu,  ", "1"); g.text(44, H - 2, "F12", "0"); g.text(48, H - 2, "network boot", "1");
    g.text(0, H - 1, "10/18/2026-X870-8C-6A79 HAOD", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pr-merged":()=>{
/* pr-merged: a pull request goes green check by check, gets approved and merges. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "pr-merged",
  name: "Pull Request Merged",
  category: "screens",
  note: "A pull request page where the checks turn green one by one, a review approves it and the merge button lands it, branch deleted.",
  tags: ["github", "pull-request", "merge", "ci", "code-review", "open-source", "readme", "ui"],
  cols: 88, rows: 30, fps: 24,
  loop: 13,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#7ee787", "#238636", "#d2a8ff", "#8957e5", "#e3b341", "#79c0ff", "#f85149", "#161b22"]),
};

const LOOP = 13;
const CHECKS = [
  ["build", "Build and test (node 20)", 1.4],
  ["lint", "Lint and typecheck", 2.1],
  ["visual", "Visual snapshots, 734 tiles", 3.2],
  ["e2e", "End to end, chrome", 4.4],
  ["size", "Bundle size, +1.2 kB", 5.0],
];
const SPIN = "↑↗→↘↓↙←↖";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows), W = meta.cols;
  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    const approved = ph > 6.0, merged = ph > 8.2;
    // title and state pill
    g.text(2, 1, "Add star milestone piece with custom repo and count", "0");
    g.text(2 + 52, 1, "#412", "1");
    const pill = merged ? " ◆ Merged " : " ○ Open ", pc = merged ? "6" : "4";
    g.box(2, 3, pill.length + 2, 3, "round", pc); g.text(3, 4, pill, merged ? "5" : "3");
    const by = merged ? "merged 3 commits into main from feat/star-milestone" : "wants to merge 3 commits into main from feat/star-milestone";
    g.text(pill.length + 6, 4, "kail", "0"); g.text(pill.length + 11, 4, by, "1");
    g.hline(0, W - 1, 6, "─", "2");
    // conversation: a review
    g.text(2, 8, "●", "8"); g.text(4, 8, "reviewer", "0");
    g.text(13, 8, approved ? "approved these changes" : "requested a review", approved ? "3" : "1");
    g.text(4, 9, approved ? "Looks great. The bold digits read well in the dots look." : "...", "1");
    // checks box
    const bx = 2, bw = W - 4, top = 11;
    const allGreen = ph > CHECKS[CHECKS.length - 1][2];
    g.box(bx, top, bw, CHECKS.length + 4, "round", allGreen ? "4" : "2");
    const head = allGreen ? "All checks have passed" : "Some checks haven't completed yet";
    g.text(bx + 2, top + 1, allGreen ? "✓" : SPIN[Math.floor(t * 8) % 8], allGreen ? "3" : "7");
    g.text(bx + 4, top + 1, head, "0");
    const done = CHECKS.filter((c) => ph > c[2]).length;
    const sum = `${done} of ${CHECKS.length} done`;
    g.text(bx + bw - 2 - sum.length, top + 1, sum, "1");
    g.hline(bx + 1, bx + bw - 2, top + 2, "─", "2");
    CHECKS.forEach(([id, label, at], i) => {
      const y = top + 3 + i, ok = ph > at, started = ph > at - 1.2;
      g.text(bx + 2, y, ok ? "✓" : started ? SPIN[Math.floor(t * 8 + i) % 8] : "○", ok ? "3" : started ? "7" : "1");
      g.text(bx + 4, y, label, ok ? "0" : "1");
      const st = ok ? `${(12 + i * 17) % 60 + 8}s` : started ? "running" : "queued";
      g.text(bx + bw - 2 - st.length, y, st, ok ? "1" : started ? "7" : "1");
    });
    // the merge box
    const my = top + CHECKS.length + 5;
    g.box(bx, my, bw, 5, "round", merged ? "6" : allGreen && approved ? "4" : "2");
    if (merged) {
      g.text(bx + 2, my + 1, "◆", "5"); g.text(bx + 4, my + 1, "Pull request successfully merged and closed", "0");
      g.text(bx + 4, my + 2, "The feat/star-milestone branch can be safely deleted.", "1");
      const del = ph > 9.6, label = del ? " Branch deleted " : " Delete branch ";
      g.box(bx + bw - 3 - label.length, my + 1, label.length + 2, 3, "round", "2"); g.text(bx + bw - 2 - label.length, my + 2, label, del ? "1" : "0");
    } else {
      const ready = allGreen && approved, press = ph > 7.6 && ph < 8.2;
      g.text(bx + 2, my + 1, ready ? "✓" : "○", ready ? "3" : "1");
      g.text(bx + 4, my + 1, ready ? "This branch has no conflicts with the base branch" : "Waiting on checks and review", ready ? "0" : "1");
      const lab = press ? " Merging... " : " Merge pull request ";
      g.box(bx + 2, my + 2, lab.length + 2, 3, "round", ready ? "3" : "2");
      g.text(bx + 3, my + 3, lab, ready ? "3" : "1");
      // the bottom edge of the button sits on the merge box's bottom edge
      g.set(bx + 2, my + 4, "├", ready ? "3" : "2"); g.set(bx + 3 + lab.length, my + 4, "┤", ready ? "3" : "2");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"pricing-toggle-table":()=>{
/* pricing-toggle-table: a three tier pricing table flipping between monthly and yearly with prices rolling. */
const { Grid, palette, bigText }=lib_kit;

const meta = {
  slug: "pricing-toggle-table",
  name: "Pricing Plan Toggle",
  category: "screens",
  note: "A three plan pricing table where the billing switch flips between monthly and yearly, prices roll to the new numbers and a plan is picked.",
  tags: ["pricing", "plans", "saas", "toggle", "landing", "app"],
  cols: 96, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const PLANS = [
  ["Starter", 9, 7, ["1 project", "5 GB storage", "Email support", "Basic analytics"], "1"],
  ["Team", 24, 19, ["10 projects", "100 GB storage", "Priority support", "Shared workspaces", "Audit log"], "3"],
  ["Scale", 59, 47, ["Unlimited projects", "1 TB storage", "24/7 support", "SSO and roles", "Custom limits"], "6"],
];
const SEG = 5;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % (SEG * 2);
    const yearly = lt >= SEG;
    const f = lt % SEG;
    const sw = Math.min(1, f / 0.3);
    const knob = yearly ? sw : 1 - sw;
    g.box(0, 0, W, H, "round", "7");
    g.text(W / 2 - 13, 1, "Simple plans for every team", "0");
    // toggle
    const tx = W / 2 - 14;
    g.text(tx, 3, "Monthly", yearly ? "1" : "0");
    const kx = Math.round(knob * 4);
    g.set(tx + 9, 3, "(", "7");
    for (let k = 0; k < 5; k++) g.set(tx + 10 + k, 3, k === kx ? "●" : k < kx ? "━" : "─", k === kx ? "0" : yearly ? "2" : "7");
    g.set(tx + 15, 3, ")", "7");
    g.text(tx + 17, 3, "Yearly", yearly ? "0" : "1");
    g.text(tx + 24, 3, "save 20%", yearly ? "2" : "7");
    const pick = 1;
    PLANS.forEach(([name, m, y, feats, c], i) => {
      const x = 3 + i * 31, by = 5, bw = 29, bh = 19;
      const hot = i === pick;
      g.box(x, by, bw, bh, hot ? "heavy" : "round", hot ? c : "8");
      if (hot) g.text(x + bw - 15, by, " Most popular ", "9");
      g.text(x + 2, by + 1, name, c);
      // rolling price
      const from = yearly ? m : y, to = yearly ? y : m;
      const p = Math.min(1, Math.max(0, (f - 0.2 - i * 0.08) / 0.5));
      const val = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      g.text(x + 2, by + 3, "$", "0");
      const w = bigText(g, x + 4, by + 3, String(val), p < 1 && f < 1 ? "4" : "0");
      g.text(x + 5 + w, by + 6, "/ mo", "1");
      g.text(x + 2, by + 9, yearly ? `billed $${y * 12} yearly` : "billed monthly", yearly ? "2" : "7");
      g.hline(x + 1, x + bw - 2, by + 10, "─", "8");
      feats.forEach((s, k) => { g.text(x + 2, by + 11 + k, "✓", c === "1" ? "2" : c); g.text(x + 4, by + 11 + k, s, "0"); });
      const clicked = hot && f > 3.2 && f < 3.6;
      g.box(x + 2, by + bh - 4, bw - 4, 3, clicked ? "heavy" : "round", hot ? (clicked ? "2" : c) : "7");
      const cta = hot && f > 3.2 ? "✓ Selected" : "Choose " + name;
      g.text(x + Math.floor((bw - cta.length) / 2), by + bh - 3, cta, hot && f > 3.2 ? "2" : hot ? "0" : "1");
      if (hot && f > 2.4 && f < 3.4) g.set(x + bw - 6, by + bh - 3, "↖", "0");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"process-sorter":()=>{
/* process-sorter: an interactive process viewer whose table re-sorts by a different column every few seconds. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "process-sorter",
  name: "Process Viewer Sort",
  category: "screens",
  note: "An interactive process viewer with meter bars where the table slides into a new order as the sort column changes.",
  tags: ["process", "monitor", "terminal", "system", "linux", "dashboard"],
  cols: 96, rows: 28, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd", "#1f6feb"]),
};

const PROCS = [
  [1843, "postgres", "postgres: writer", 6.1, 4.2, 512],
  [2211, "dev", "node dist/server.js", 38.0, 6.8, 9120],
  [3302, "dev", "python3 etl/ingest.py", 71.5, 12.4, 2210],
  [612, "root", "containerd --log warn", 2.2, 1.9, 40210],
  [918, "www", "nginx: worker process", 4.4, 0.3, 30115],
  [4410, "dev", "rg -n TODO src/", 22.0, 0.2, 7],
  [1203, "kvstore", "kv-server *:6379", 3.0, 2.6, 18802],
  [5021, "dev", "ffmpeg -i talk.mov out.mp4", 88.2, 3.1, 1544],
  [77, "root", "systemd-journald", 0.4, 0.8, 52011],
  [2990, "dev", "zsh", 0.0, 0.1, 13],
  [3870, "dev", "vim notes/plan.md", 0.3, 0.2, 402],
  [1440, "root", "sshd: dev [priv]", 0.1, 0.1, 88],
  [6001, "dev", "make -j8 test", 41.2, 1.4, 120],
  [702, "root", "cron -f", 0.0, 0.0, 61204],
  [2475, "dev", "jvm -Xmx2g indexer.jar", 54.7, 18.9, 33012],
  [3990, "dev", "rsync -az ./ nas:/backup", 9.8, 0.4, 2899],
];
const SORTS = [["CPU%", 3, -1], ["MEM%", 4, -1], ["TIME+", 5, -1], ["PID", 0, 1]];
const SEG = 4;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const PERIOD = SEG * SORTS.length;
  const orderFor = (si, tt) => {
    const [, k, dir] = SORTS[si];
    const val = (p, i) => (k === 3 ? p[3] + Math.sin(tt * 1.3 + i) * 3 : p[k]);
    return PROCS.map((p, i) => i).sort((a, b) => dir * (val(PROCS[a], a) - val(PROCS[b], b)));
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const si = Math.floor(lt / SEG), prev = (si + SORTS.length - 1) % SORTS.length;
    const k = clamp((lt - si * SEG) / 0.7), e = k * k * (3 - 2 * k);
    const newO = orderFor(si, si * SEG + 0.7), oldO = orderFor(prev, si * SEG);
    const pos = new Array(PROCS.length);
    newO.forEach((pi, r) => (pos[pi] = r));
    const opos = new Array(PROCS.length);
    oldO.forEach((pi, r) => (opos[pi] = r));
    // meters
    for (let c = 0; c < 4; c++) {
      const v = clamp(0.35 + 0.5 * Math.abs(Math.sin(t * 0.9 + c * 1.7)) * (c === 1 ? 1.1 : 1));
      const x = 2 + (c % 2) * 46, y = 1 + Math.floor(c / 2);
      g.text(x, y, String(c), "a"); g.text(x + 1, y, "[", "0");
      const bw = 34, n = Math.round(v * bw), nk = Math.round(n * 0.25);
      for (let i = 0; i < bw; i++) g.set(x + 2 + i, y, i < n ? "|" : " ", i < nk ? "3" : i < n * 0.8 ? "2" : "5");
      g.text(x + 2 + bw - 5, y, (v * 100).toFixed(1).padStart(4) + "%", "1"); g.text(x + bw + 2, y, "]", "0");
    }
    const mem = 0.62 + Math.sin(t * 0.3) * 0.03;
    g.text(2, 3, "Mem[", "a");
    const bw = 34, n = Math.round(mem * bw);
    for (let i = 0; i < bw; i++) g.set(6 + i, 3, i < n ? "|" : " ", i < n * 0.6 ? "2" : i < n * 0.8 ? "3" : "9");
    g.text(6 + bw - 13, 3, `${(mem * 31.2).toFixed(1)}G/31.2G`, "1"); g.text(6 + bw, 3, "]", "0");
    g.text(48, 3, "Tasks: ", "a"); g.text(55, 3, "214, 891 thr; 4 running", "0");
    g.text(48, 4, "Load average: ", "a"); g.text(62, 4, (2.1 + Math.sin(t * 0.4) * 0.3).toFixed(2) + " 1.94 1.71", "0");
    g.text(48, 5, "Uptime: ", "a"); g.text(56, 5, "12 days, 04:" + String(18 + Math.floor(t / 60) % 40).padStart(2, "0") + ":" + String(Math.floor(t) % 60).padStart(2, "0"), "0");
    // header
    const HY = 7;
    g.hline(0, W - 1, HY + 0, " ");
    g.hline(0, W - 1, HY - 1, "─", "8");
    const cols = [["PID", 2, 6], ["USER", 9, 9], ["CPU%", 19, 6], ["MEM%", 26, 6], ["TIME+", 33, 10], ["Command", 46, 0]];
    cols.forEach(([n, x, w]) => {
      const active = SORTS[si][0] === n;
      g.text(x, HY, w ? (n === "USER" ? n.padEnd(w) : n.padStart(w)) : n, active ? "3" : "0");
      if (active) { g.set(x + Math.max(w, n.length), HY, SORTS[si][2] < 0 ? "▼" : "▲", "3"); g.set(x - 1, HY, "▐", "3"); }
    });
    for (let i = 0; i < PROCS.length; i++) {
      const p = PROCS[i];
      const y = Math.round(HY + 1 + opos[i] + (pos[i] - opos[i]) * e);
      if (y > H - 3) continue;
      const cpu = clamp(p[3] + Math.sin(t * 1.3 + i) * 3, 0, 100);
      const secs = p[5] + Math.floor(t * cpu / 100);
      const tm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}.${String((i * 37) % 100).padStart(2, "0")}`;
      const sel = pos[i] === 0;
      g.text(2, y, String(p[0]).padStart(6), sel ? "9" : "1");
      g.text(9, y, p[1].padEnd(9), p[1] === "root" ? "5" : "1");
      g.text(19, y, cpu.toFixed(1).padStart(6), cpu > 50 ? "5" : cpu > 10 ? "4" : "7");
      g.text(26, y, p[4].toFixed(1).padStart(6), p[4] > 10 ? "6" : "7");
      g.text(33, y, tm.padStart(10), "7");
      const [bin, ...args] = p[2].split(" ");
      g.text(46, y, bin, sel ? "9" : "0"); g.text(47 + bin.length, y, args.join(" "), "1");
    }
    // footer
    const keys = [["F1", "Help"], ["F3", "Search"], ["F4", "Filter"], ["F5", "Tree"], ["F6", "SortBy"], ["F9", "Kill"], ["F10", "Quit"]];
    let x = 0;
    keys.forEach(([a, b]) => { g.text(x, H - 1, a, "0"); g.text(x + a.length, H - 1, b.padEnd(8), k < 1 && b === "SortBy" ? "9" : "a"); x += a.length + 8; });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"process-task-manager":()=>{
/* process-task-manager: a system monitor listing processes with live CPU and memory, re-sorting as load shifts. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "process-task-manager",
  name: "Process Task Manager",
  category: "screens",
  note: "A task manager where per process CPU and memory numbers churn, rows slide to re-sort by load, and a runaway process gets ended.",
  tags: ["task-manager", "processes", "system", "monitor", "dashboard", "terminal"],
  cols: 92, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const P = [
  ["video-encoder", 4412, "kai", 38, 3, 812], ["browser", 2201, "kai", 22, 4, 1640], ["db-server", 1088, "postgres", 14, 2, 920],
  ["indexer", 3310, "root", 9, 5, 210], ["node dev-server", 5120, "kai", 12, 3, 540], ["chat-client", 2875, "kai", 5, 2, 380],
  ["backup-agent", 912, "root", 3, 6, 120], ["window-server", 301, "root", 7, 1, 260], ["music-player", 3990, "kai", 2, 1, 150],
  ["spotlight-ish", 1402, "root", 4, 4, 95], ["sshd", 88, "root", 0.2, 0, 12], ["cron", 64, "root", 0.1, 0, 4],
];
const PERIOD = 18, KILL = 0, KILL_T = 11.5;
const ROWS = 14;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const cpuAt = (i, t) => {
    const [, , , base, wob] = P[i];
    let v = base + wob * Math.sin(t * (0.9 + i * 0.31) + i * 2.1) + wob * 0.5 * Math.sin(t * 2.3 + i);
    if (i === KILL) v += Math.min(40, Math.max(0, (t % PERIOD) - 3) * 6);
    return Math.max(0, v);
  };
  const order = (t) => {
    const lt = t % PERIOD;
    const ids = P.map((_, i) => i).filter((i) => !(i === KILL && lt >= KILL_T + 0.6));
    ids.sort((a, b) => cpuAt(b, Math.floor(t)) - cpuAt(a, Math.floor(t)));
    const pos = []; ids.forEach((id, k) => (pos[id] = k)); return pos;
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const cur = order(t), prev = order(t - 1);
    const fr = t - Math.floor(t), e = Math.min(1, fr / 0.35), ee = e * e * (3 - 2 * e);
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Activity ", "0");
    const tabs = ["CPU", "Memory", "Energy", "Disk", "Network"];
    let tx = 14; tabs.forEach((s, i) => { g.text(tx, 0, ` ${s} `, i === 0 ? "3" : "7"); tx += s.length + 3; });
    const H1 = ["Process", 2], cols = [["PID", 26], ["User", 34], ["% CPU ▼", 46], ["Threads", 58], ["Memory", 70]];
    g.text(2, 2, H1[0], "1"); cols.forEach(([n, x]) => g.text(x, 2, n, n.includes("CPU") ? "3" : "1"));
    g.hline(1, W - 2, 3, "─", "8");
    const sel = lt >= KILL_T - 2.2 && lt < KILL_T + 0.6;
    let totalCpu = 0;
    P.forEach((p, i) => {
      if (cur[i] === undefined && prev[i] === undefined) return;
      const c0 = prev[i] ?? cur[i], c1 = cur[i] ?? prev[i];
      const pos = c0 + (c1 - c0) * ee;
      const y = Math.round(4 + pos);
      if (y > 4 + ROWS - 1) return;
      const cpu = cpuAt(i, t);
      totalCpu += cpu;
      const isSel = sel && i === KILL;
      const dying = i === KILL && lt >= KILL_T;
      g.fill(1, y, W - 2, 1, " ");
      if (isSel) { g.fill(1, y, W - 2, 1, "░", "8"); g.set(1, y, "▌", "5"); }
      const nc = dying ? "7" : isSel ? "5" : "0";
      g.text(2, y, p[0], nc);
      g.text(26, y, String(p[1]), "1");
      g.text(34, y, p[2], p[2] === "root" ? "6" : "1");
      g.text(46, y, cpu.toFixed(1).padStart(5), cpu > 30 ? "5" : cpu > 12 ? "4" : "0");
      const bl = Math.min(6, Math.round(cpu / 8));
      for (let k = 0; k < 6; k++) g.set(52 + k, y, k < bl ? "■" : "·", k < bl ? (cpu > 30 ? "5" : "3") : "8");
      g.text(58, y, String(Math.round(8 + i * 3 + Math.sin(t + i) * 2)).padStart(4), "1");
      const mem = p[5] + (i === KILL ? Math.max(0, lt - 3) * 120 : 0);
      g.text(70, y, (mem >= 1000 ? (mem / 1024).toFixed(2) + " GB" : Math.round(mem) + " MB").padStart(9), mem > 1000 ? "4" : "1");
    });
    // footer graph
    const fy = 4 + ROWS;
    g.hline(1, W - 2, fy, "─", "8");
    const used = Math.min(99, totalCpu / 1.6);
    g.text(2, fy + 1, "System", "1"); g.text(10, fy + 1, (used * 0.35).toFixed(1) + "%", "5");
    g.text(2, fy + 2, "User", "1"); g.text(10, fy + 2, (used * 0.65).toFixed(1) + "%", "3");
    g.text(2, fy + 3, "Idle", "1"); g.text(10, fy + 3, (100 - used).toFixed(1) + "%", "0");
    const gx = 20, gw = 44;
    for (let k = 0; k < gw; k++) {
      const tt = t - (gw - k) * 0.25;
      let s = 0; for (let i = 0; i < P.length; i++) if (!(i === KILL && (tt % PERIOD) >= KILL_T + 0.6)) s += cpuAt(i, tt);
      const v = Math.min(1, s / 160);
      const h = Math.round(v * 6);
      for (let r = 0; r < h; r++) g.set(gx + k, fy + 4 - Math.floor(r / 2), r % 2 ? "█" : "▄", v > 0.75 ? "5" : "3");
    }
    g.text(68, fy + 1, "Threads    2,184", "1");
    g.text(68, fy + 2, "Processes    " + (lt >= KILL_T + 0.6 ? "411" : "412"), "1");
    if (sel || (lt >= KILL_T && lt < KILL_T + 2.5)) {
      const msg = lt < KILL_T ? "Force quit video-encoder?  [Cancel] [Force Quit]" : "✓ video-encoder (4412) ended";
      g.text(W - 2 - msg.length, H - 2, msg, lt < KILL_T ? "5" : "2");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"process-tree":()=>{
/* process-tree: a live process tree where workers spawn, run and exit under their parents. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "process-tree",
  name: "Process Tree Live",
  category: "screens",
  note: "A live process tree with branch lines where build workers and request handlers spawn in green, run and exit in red.",
  tags: ["process", "terminal", "system", "linux", "tree", "monitor"],
  cols: 76, rows: 30, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

// [pid, parent, name, args, start, end]  (times in seconds, end Infinity = stays)
const PERIOD = 16;
const P = [
  [1, 0, "init", "", -1, 99],
  [412, 1, "sshd", "-D", -1, 99],
  [2210, 412, "sshd", "dev@pts/0", -1, 99],
  [2214, 2210, "zsh", "", -1, 99],
  [5120, 2214, "make", "-j4 all", 0.6, 11.5],
  [5133, 5120, "cc", "-O2 -c parser.c", 1.2, 4.0],
  [5134, 5120, "cc", "-O2 -c lexer.c", 1.5, 3.4],
  [5141, 5120, "cc", "-O2 -c eval.c", 3.6, 7.2],
  [5142, 5120, "cc", "-O2 -c gc.c", 4.2, 8.4],
  [5160, 5120, "ld", "-o interp *.o", 8.8, 10.6],
  [5170, 2214, "./interp", "tests/run.scm", 11.8, 15.2],
  [630, 1, "nginx", "master process", -1, 99],
  [631, 630, "nginx", "worker process", -1, 99],
  [632, 630, "nginx", "worker process", -1, 99],
  [700, 1, "postgres", "-D /var/lib/pg", -1, 99],
  [5150, 700, "postgres", "autovacuum worker", 5.0, 9.6],
  [701, 700, "postgres", "checkpointer", -1, 99],
  [702, 700, "postgres", "walwriter", -1, 99],
  [5180, 700, "postgres", "app db 10.0.0.12 idle", 2.4, 13.8],
  [880, 1, "cron", "-f", -1, 99],
  [5190, 880, "sh", "-c backup.sh", 6.0, 12.6],
  [5191, 5190, "tar", "czf /mnt/nas/home.tgz", 6.4, 12.2],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const alive = P.filter((p) => p[4] <= lt && lt < p[5] + 0.6);
    const kids = new Map();
    for (const p of alive) { if (!kids.has(p[1])) kids.set(p[1], []); kids.get(p[1]).push(p); }
    const rows = [];
    (function walk(p, prefix, last, depth) {
      rows.push([p, prefix, last, depth]);
      const ks = kids.get(p[0]) || [];
      ks.forEach((k, i) => walk(k, depth === 0 ? "" : prefix + (last ? "   " : "│  "), i === ks.length - 1, depth + 1));
    })(alive[0], "", true, 0);
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " ptree -p -a · build-07 ", "1");
    g.text(2, 1, "PID".padStart(6), "1"); g.text(9, 1, "CPU%", "1"); g.text(15, 1, "COMMAND", "1");
    g.text(W - 12, 1, `${alive.length} procs`, "3");
    g.hline(1, W - 2, 2, "─", "8");
    rows.forEach(([p, prefix, last, depth], i) => {
      const y = 3 + i;
      if (y > H - 4) return;
      const born = lt - p[4] < 0.6 && p[4] > 0;
      const dying = lt >= p[5];
      const c = dying ? "5" : born ? "2" : "0";
      const busy = p[5] < 99 && !dying;
      const cpu = busy ? 20 + Math.abs(Math.sin(lt * 2.3 + p[0])) * 75 : (Math.abs(Math.sin(lt * 0.7 + p[0] * 3)) * 2);
      g.text(2, y, String(p[0]).padStart(6), dying ? "5" : "7");
      g.text(9, y, cpu.toFixed(1).padStart(4), cpu > 50 ? "4" : cpu > 10 ? "9" : "7");
      let x = 15;
      if (depth > 0) { const s = prefix + (last ? "└─ " : "├─ "); g.text(x, y, s, "7"); x += s.length; }
      g.text(x, y, p[2], dying ? "5" : born ? "2" : depth === 0 ? "6" : busy ? "a" : "3");
      if (p[3]) g.text(x + p[2].length + 1, y, p[3].slice(0, W - x - p[2].length - 4), dying ? "5" : "1");
      if (born) g.text(W - 6, y, "+new", "2");
      if (dying) g.text(W - 7, y, "exit 0", "5");
      void c;
    });
    g.hline(1, W - 2, H - 3, "─", "8");
    const load = (1.2 + Math.sin(lt * 0.5) * 0.6 + alive.filter((p) => p[5] < 99).length * 0.35).toFixed(2);
    g.text(2, H - 2, "load ", "1"); g.text(7, H - 2, load, "9");
    g.text(14, H - 2, "● spawned", "2"); g.text(26, H - 2, "● exiting", "5"); g.text(38, H - 2, "● busy", "a");
    g.text(W - 18, H - 2, "refresh 0.5s", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"progress-loader":()=>{
/* progress-loader: a stack of terminal progress bars, each filling at its own pace. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "progress-loader",
  name: "Progress Loader",
  category: "screens",
  note: "Four terminal progress bars filling at their own pace, with percent and a spinner.",
  tags: ["loader", "terminal", "cli", "install"],
  cols: 56, rows: 9, fps: 15,
  palette: palette(["#7ee787", "#79c0ff", "#8b949e", "#e6edf3"]),
};

const TASKS = [["fetch", 3.1], ["resolve", 4.3], ["build", 5.7], ["deploy", 7.2]];
const SPIN = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  return (t) => {
    g.clear();
    const loop = t % 9;
    TASKS.forEach(([name, dur], i) => {
      const y = 1 + i * 2;
      const p = Math.min(1, loop / dur);
      const w = 30, n = Math.round(p * w);
      g.text(2, y, (p < 1 ? SPIN[Math.floor(t * 12 + i) % SPIN.length] : "✓"), p < 1 ? "1" : "0");
      g.text(4, y, name.padEnd(8), "3");
      g.text(13, y, "█".repeat(n), p < 1 ? "1" : "0");
      g.text(13 + n, y, "░".repeat(w - n), "2");
      g.text(45, y, String(Math.round(p * 100)).padStart(3) + "%", "3");
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"readme-badges":()=>{
/* readme-badges: the badge row at the top of a README, values updating live. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "readme-badges",
  name: "README Badge Row",
  category: "screens",
  note: "A README's badge row where build turns passing, coverage climbs, downloads tick up and the star count rolls over.",
  tags: ["readme", "badges", "github", "ci", "coverage", "open-source", "status", "header"],
  cols: 92, rows: 14, fps: 24,
  loop: 10,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#3fb950", "#d29922", "#1f6feb", "#8957e5", "#da3633", "#ffd75e", "#0d1117"]),
};

const LOOP = 10;
const fmtK = (n) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n));

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows), W = meta.cols;
  // a two-part badge: grey label, coloured value, drawn as a solid bar with the text knocked out
  const badge = (x, y, label, value, vc) => {
    const lw = label.length + 2, vw = value.length + 2;
    for (let i = 0; i < lw; i++) g.set(x + i, y, "▄", "2"), g.set(x + i, y + 2, "▀", "2"), g.set(x + i, y + 1, " ");
    for (let i = 0; i < vw; i++) g.set(x + lw + i, y, "▄", vc), g.set(x + lw + i, y + 2, "▀", vc);
    g.text(x + 1, y + 1, label, "0");
    g.text(x + lw + 1, y + 1, value, "0"); // white on the colour bars, so every value reads
    return lw + vw;
  };
  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    g.text(2, 1, "# ascii-magic-art", "0");
    g.text(2, 2, "Animated ASCII art for web pages, READMEs and terminals.", "1");
    // values over the loop
    const passing = ph > 2.2;
    const cov = Math.min(98, 81 + Math.floor(Math.max(0, ph - 1) * 4));
    const dl = 18200 + Math.floor(ph * 37);
    const stars = ph < 6 ? 99 : 100;
    let x = 2;
    x += badge(x, 4, "build", passing ? "passing" : "running", passing ? "3" : "4") + 2;
    x += badge(x, 4, "coverage", cov + "%", cov > 95 ? "3" : cov > 85 ? "4" : "7") + 2;
    x += badge(x, 4, "npm", "v1.1.0", "5") + 2;
    badge(x, 4, "license", "MIT", "5");
    x = 2;
    x += badge(x, 8, "downloads", fmtK(dl) + "/month", "6") + 2;
    x += badge(x, 8, "stars", String(stars), ph > 6 && ph < 7.2 ? "8" : "4") + 2;
    badge(x, 8, "pieces", "734", "3");
    g.hline(2, W - 3, 12, "─", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"rebase-todo":()=>{
/* rebase-todo: an interactive rebase todo list being edited, reordered and applied. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "rebase-todo",
  name: "Interactive Rebase Todo",
  category: "screens",
  note: "An interactive rebase todo list where commits are squashed, reworded, dropped and reordered before the rebase replays them.",
  tags: ["git", "rebase", "terminal", "developer", "editor", "cli"],
  cols: 80, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const COMMITS = [
  ["a41c9e2", "Add search index schema"],
  ["7b3f0d1", "wip"],
  ["c9e2a77", "Fix typo in index builder"],
  ["0d5b6c3", "Add ranking by recency"],
  ["e88a1f4", "debug logging, remove later"],
  ["3f1d2b9", "Expose /search endpoint"],
  ["91ab4e0", "Add search endpoint tests"],
];
const VERB_C = { pick: "3", squash: "6", fixup: "6", reword: "9", drop: "5", edit: "4" };
// script: [time, row, op, arg]
const SCRIPT = [
  [1.0, 1, "move"], [1.6, 1, "set", "squash"], [2.4, 2, "move"], [3.0, 2, "set", "fixup"],
  [3.8, 4, "move"], [4.4, 4, "set", "drop"], [5.2, 6, "move"], [5.8, 6, "up"], [6.4, 5, "set", "reword"],
];
const SAVE = 7.4, APPLY = 8.4, PERIOD = 14.5;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    let rows = COMMITS.map(([h, m]) => ({ verb: "pick", h, m, flash: -9 }));
    let cur = 0;
    for (const [at, row, op, arg] of SCRIPT) {
      if (at > lt) break;
      cur = row;
      if (op === "set") { rows[row].verb = arg; rows[row].flash = at; }
      if (op === "up") { const r = rows.splice(row, 1)[0]; rows.splice(row - 1, 0, r); r.flash = at; cur = row - 1; }
    }
    if (lt < APPLY) {
      g.box(0, 0, W, H, "round", "7");
      g.text(2, 0, " .git/rebase-merge/git-rebase-todo ", "1");
      rows.forEach((r, i) => {
        const y = 2 + i;
        const sel = i === cur && lt < SAVE;
        if (sel) g.fill(1, y, W - 2, 1, "░", "8");
        const hot = lt - r.flash < 0.5;
        g.text(2, y, r.verb.padEnd(7), hot ? "0" : VERB_C[r.verb]);
        g.text(9, y, r.h, "4");
        g.text(17, y, r.m, r.verb === "drop" ? "7" : "0");
        if (sel && Math.floor(lt * 3) % 2 === 0) g.set(2, y, "█", "0");
      });
      const help = [
        "# Rebase 5e0a3c1..91ab4e0 onto 5e0a3c1 (7 commands)", "#", "# Commands:",
        "# p, pick <commit> = use commit", "# r, reword <commit> = use commit, but edit the message",
        "# s, squash <commit> = meld into previous commit", "# f, fixup <commit> = like squash, discard this message",
        "# d, drop <commit> = remove commit", "#", "# These lines can be re-ordered; they are executed top to bottom.",
      ];
      help.forEach((l, i) => g.text(2, 10 + i, l, "7"));
      g.hline(1, W - 2, H - 3, "─", "8");
      if (lt >= SAVE) { g.text(2, H - 2, ":wq", "0"); if (lt > SAVE + 0.5) g.text(8, H - 2, "\"git-rebase-todo\" 17L written", "2"); }
      else g.text(2, H - 2, "-- NORMAL --   cw change verb   dd drop   :m-2 move up", "1");
      return g.frame();
    }
    // apply phase: terminal output
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " ~/search-service ", "1");
    g.text(2, 1, "$ ", "2"); g.text(4, 1, "git rebase -i main", "0");
    const k = lt - APPLY;
    const live = rows.filter((r) => r.verb !== "drop");
    let y = 3;
    live.forEach((r, i) => {
      const at = i * 0.45;
      if (k < at) return;
      g.text(2, y, `[${i + 1}/${live.length}]`, "1");
      g.text(9, y, r.verb.padEnd(7), VERB_C[r.verb]);
      g.text(17, y, r.h, "4"); g.text(25, y, r.m, "0");
      g.text(W - 6, y, k - at > 0.3 ? "✓" : ".", k - at > 0.3 ? "2" : "9");
      y++;
    });
    if (k > live.length * 0.45 + 0.4) {
      y++;
      g.text(2, y++, "Successfully rebased and updated refs/heads/feature/search.", "2");
      y++;
      g.text(2, y++, "$ git log --oneline -4", "0");
      const final = [["b72e1d0", "Add search index schema"], ["4c90a3f", "Add ranking by recency"], ["e61b2d8", "Add /search endpoint with tests"], ["5e0a3c1", "Release 2.3.0"]];
      if (k > live.length * 0.45 + 1.2) final.forEach(([h, m], i) => { g.text(2, y, h, "4"); g.text(10, y, m, i === 3 ? "1" : "0"); if (i === 0) g.text(10 + m.length + 1, y, "(HEAD -> feature/search)", "a"); y++; });
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"relay-chat-channel":()=>{
/* relay-chat-channel: a terminal relay chat channel with joins, parts, messages, a nick list and an input line. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "relay-chat-channel",
  name: "Relay Chat Channel",
  category: "screens",
  note: "A terminal relay chat client where people join and leave a channel, chat with timestamps and the nick list updates beside them.",
  tags: ["irc", "chat", "terminal", "retro", "community", "messages"],
  cols: 96, rows: 28, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd", "#ff9bce"]),
};

const NICKC = { moth: "6", byteweaver: "3", kestrel: "4", "pixel_ann": "b", dmz: "a", tarn: "9", you: "2" };
const BASE = ["@moth", "+byteweaver", "dmz", "kestrel"];
// [dt, kind, nick, text]
const EV = [
  [0.0, "msg", "dmz", "anyone tried the new ascii shaders build?"],
  [1.0, "msg", "kestrel", "yeah, the plasma one runs at 60 on my old laptop"],
  [1.3, "join", "pixel_ann"],
  [1.0, "msg", "pixel_ann", "hey all o/"],
  [0.9, "msg", "moth", "welcome pixel_ann, topic has the faq link"],
  [1.4, "msg", "byteweaver", "dmz: the tunnel one needs the depth buffer patch"],
  [1.2, "action", "dmz", "pulls latest and rebuilds"],
  [1.3, "msg", "dmz", "much better, thanks"],
  [1.0, "join", "tarn"],
  [1.0, "msg", "tarn", "is the meetup still on for saturday?"],
  [1.2, "msg", "moth", "yes, 7pm at the usual place"],
  [1.1, "part", "kestrel", "off to sleep"],
  [0.9, "type", "you", "count me in for saturday"],
  [2.2, "msg", "you", "count me in for saturday"],
  [1.0, "msg", "pixel_ann", "same here :)"],
  [3.0, "end"],
];

const HIST = [
  [["21:32 ", "7"], ["<", "7"], ["moth", "6"], ["> ", "7"], ["new art pack is up in the files area", "0"]],
  [["21:33 ", "7"], ["<", "7"], ["kestrel", "4"], ["> ", "7"], ["the harbour scene is lovely", "0"]],
  [["21:34 ", "7"], ["<--", "5"], [" lumen", "1"], [" has quit (connection reset)", "5"]],
  [["21:35 ", "7"], ["<", "7"], ["byteweaver", "3"], ["> ", "7"], ["anyone know a good braille dither ramp?", "0"]],
  [["21:36 ", "7"], ["<", "7"], ["moth", "6"], ["> ", "7"], ["byteweaver: 2x4 dots per cell, threshold per dot", "0"]],
  [["21:36 ", "7"], ["<", "7"], ["byteweaver", "3"], ["> ", "7"], ["oh nice, that doubles the resolution", "0"]],
  [["21:38 ", "7"], [" * ", "6"], ["kestrel stretches", "6"]],
  [["21:39 ", "7"], ["-->", "2"], [" dmz", "a"], [" (~dmz@10.4.2.9) has joined #asciiart", "2"]],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  let acc = 0;
  const ev = EV.map((e) => { acc += e[0]; return [acc, ...e.slice(1)]; });
  const PERIOD = acc;
  const NW = 16, CW = W - NW - 1;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const nicks = BASE.slice();
    const lines = [
      [[" -- ", "7"], ["Now talking on ", "1"], ["#asciiart", "a"]],
      [[" -- ", "7"], ["Topic: ", "1"], ["text mode forever · faq: see /docs · meetup sat 7pm", "0"]],
      ...HIST,
    ];
    let typing = null;
    let minute = 41 * 60;
    for (const [at, kind, nick, text] of ev) {
      if (at > lt || kind === "end") break;
      const ts = `21:${String(Math.floor((minute + at * 7) / 60) % 60).padStart(2, "0")}`;
      const T = [ts + " ", "7"];
      if (kind === "msg") lines.push([T, ["<", "7"], [nick, NICKC[nick]], ["> ", "7"], [text, "0"]]);
      else if (kind === "action") lines.push([T, [" * ", "6"], [nick + " " + text, "6"]]);
      else if (kind === "join") { lines.push([T, ["-->", "2"], [" " + nick, NICKC[nick]], [" (~" + nick + "@10.4.2.17) has joined #asciiart", "2"]]); nicks.push(nick); }
      else if (kind === "part") { lines.push([T, ["<--", "5"], [" " + nick, NICKC[nick]], [` has left #asciiart (${text})`, "5"]]); nicks.splice(nicks.indexOf(nick), 1); }
      else if (kind === "type") typing = [at, text];
      if (kind === "msg" && nick === "you") typing = null;
    }
    // title bar
    g.text(0, 0, " #asciiart ", "a"); g.text(11, 0, `[${nicks.length + 1} users]  +nt`, "1");
    g.text(W - 24, 0, "relay.lan:6697 (tls)", "7");
    g.hline(0, W - 1, 1, "─", "8");
    // messages
    const VIS = H - 5;
    // wrap long lines like a real client: break at spaces, hang the continuation under the text
    const rows = [];
    for (const segs of lines) {
      const cells = [];
      for (const [s, c] of segs) for (const ch of s) cells.push([ch, c]);
      const max = CW - 2, ind = 6;
      let start = 0, first = true;
      while (start < cells.length) {
        const w = first ? max : max - ind;
        let end = Math.min(cells.length, start + w);
        if (end < cells.length) { let b = end; while (b > start + 8 && cells[b][0] !== " ") b--; if (b > start + 8) end = b; }
        rows.push([first ? 0 : ind, cells.slice(start, end)]);
        start = end; while (start < cells.length && cells[start][0] === " ") start++;
        first = false;
      }
    }
    rows.slice(-VIS).forEach(([x0, cells], i) => cells.forEach(([ch, c], k) => g.set(x0 + k, 2 + i, ch, c)));
    // nick list
    for (let y = 2; y < H - 3; y++) g.set(CW, y, "│", "8");
    const all = [...nicks, "you"].sort((a, b) => {
      const r = (n) => (n.startsWith("@") ? 0 : n.startsWith("+") ? 1 : 2);
      return r(a) - r(b) || a.replace(/[@+]/, "").localeCompare(b.replace(/[@+]/, ""));
    });
    all.forEach((n, i) => {
      const bare = n.replace(/[@+]/, "");
      const pre = n[0] === "@" ? "@" : n[0] === "+" ? "+" : " ";
      g.set(CW + 2, 2 + i, pre, pre === "@" ? "2" : "9");
      g.text(CW + 3, 2 + i, bare, NICKC[bare] || "0");
    });
    // status + input
    g.hline(0, W - 1, H - 3, "─", "8");
    g.text(0, H - 2, "[21:4" + (Math.floor(lt / 6) % 10) + "] [you(+i)] [3:relay/#asciiart(+nt)] [Act: 2]", "3");
    g.text(0, H - 1, "[#asciiart] ", "a");
    if (typing) {
      let s = typing[1].slice(0, Math.floor((lt - typing[0]) / 0.07));
      if (s.length > W - 14) s = s.slice(s.length - (W - 14)); // input scrolls left
      g.text(12, H - 1, s, "0");
      if (Math.floor(lt * 3) % 2 === 0) g.set(12 + s.length, H - 1, "█", "0");
    } else if (Math.floor(lt * 3) % 2 === 0) g.set(12, H - 1, "█", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"release-published":()=>{
/* release-published: a terminal tags a release and the notes write themselves out. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "release-published",
  name: "Release Published",
  category: "screens",
  note: "A terminal tags v1.1.0, pushes it, and the release notes type themselves out with new features, fixes and thanks to contributors.",
  tags: ["release", "changelog", "git", "terminal", "version", "open-source", "readme", "cli"],
  cols: 80, rows: 28, fps: 30,
  loop: 14,
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#7ee787", "#79c0ff", "#d2a8ff", "#ffa657", "#ffd75e", "#ff7b72"]),
};

// [kind, text, colour]: "$" typed commands, "o" output lines, "h" headings
const SCRIPT = [
  ["$", "git tag -a v1.1.0 -m \"100 new pieces\"", "0"],
  ["$", "git push origin v1.1.0", "0"],
  ["o", "Enumerating objects: 214, done.", "1"],
  ["o", " * [new tag]         v1.1.0 -> v1.1.0", "3"],
  ["$", "release publish v1.1.0", "0"],
  ["o", "✓ Release v1.1.0 published", "3"],
  ["h", "## What's new", "4"],
  ["o", "+ 100 new pieces: wonders, landmarks, India, more", "0"],
  ["o", "+ Star Milestone: your repo, your count", "0"],
  ["o", "+ Settings on pieces: repo=\"...\" stars=\"...\"", "0"],
  ["h", "## Fixes", "4"],
  ["o", "~ Bold digits hold up in the halftone looks", "1"],
  ["h", "## Thanks", "4"],
  ["o", "* every one of you who starred the repo", "7"],
];

const LOOP = 14, CPS = 34, OUT_GAP = 0.18;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows), W = meta.cols;
  // time each line starts and how long it takes
  const plan = [];
  let at = 0.6;
  for (const [k, s] of SCRIPT) {
    const dur = k === "$" ? s.length / CPS : 0.05;
    plan.push({ at, dur });
    at += dur + (k === "$" ? 0.45 : OUT_GAP);
  }
  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    g.box(0, 0, W, meta.rows, "round", "2");
    g.text(2, 0, " ● ● ● ", "2"); g.text(Math.round(W / 2) - 4, 0, " ~/repo ", "1");
    let y = 2;
    let cursor = null;
    SCRIPT.forEach(([k, s, c], i) => {
      const { at: a, dur } = plan[i];
      if (ph < a) return;
      if (k === "h" && y > 2) y++;
      if (y > meta.rows - 3) return;
      if (k === "$") {
        const n = Math.min(s.length, Math.floor((ph - a) / dur * s.length));
        g.text(2, y, ">", "5"); g.text(4, y, s.slice(0, n), c);
        if (n < s.length) cursor = [4 + n, y];
      } else {
        const lead = s[0];
        g.text(4, y, s, c);
        if ("+~*".includes(lead)) g.set(4, y, lead, lead === "+" ? "3" : lead === "~" ? "6" : "7");
      }
      y++;
    });
    if (!cursor) { const done = plan[plan.length - 1].at + 0.2; if (ph > done) { g.text(2, y + 1, ">", "5"); cursor = [4, y + 1]; } }
    if (cursor && Math.floor(t * 2.2) % 2 === 0) g.set(cursor[0], cursor[1], "█", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"repo-star-button":()=>{
/* repo-star-button: a repository header where a cursor clicks Star and the count ticks over to your number. */
const { Grid, palette, clamp }=lib_kit;

const meta = {
  slug: "repo-star-button",
  name: "Star Button Click",
  category: "screens",
  note: "A repository header with Watch, Fork and Star buttons: the cursor glides over, clicks Star, and the count ticks over to your number.",
  tags: ["github", "stars", "button", "repo", "readme", "open-source", "cursor", "ui"],
  cols: 84, rows: 22, fps: 30,
  loop: 8,
  params: {
    stars: { label: "Stars", type: "number", default: 100, min: 1, max: 9999999 },
    repo: { label: "Repo", default: "kailashsr38/ascii-magic-art", max: 40 },
    about: { label: "Description", default: "Animated ASCII art for web pages, READMEs and terminals.", max: 76 },
  },
  palette: palette(["#e6edf3", "#8b949e", "#30363d", "#ffd75e", "#79c0ff", "#7ee787", "#161b22", "#f0f6fc", "#d2a8ff", "#ff7b72"]),
};

const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n));
const LOOP = 8;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2; };

const makeArtwork = function create(p = {}) {
  const P = meta.params;
  const target = Math.max(1, Math.round(p.stars ?? P.stars.default));
  const repo = String(p.repo ?? P.repo.default);
  const about = String(p.about ?? P.about.default);
  const g = new Grid(meta.cols, meta.rows), W = meta.cols;
  const [owner, name] = repo.includes("/") ? [repo.slice(0, repo.indexOf("/")), repo.slice(repo.indexOf("/") + 1)] : ["", repo];

  const button = (x, y, label, count, on) => {
    const inner = ` ${label} │ ${count} `, w = inner.length + 2;
    g.box(x, y, w, 3, "round", on ? "3" : "2");
    g.text(x + 1, y + 1, inner, on ? "3" : "0");
    g.set(x + label.length + 3, y + 1, "│", on ? "3" : "2");
    return w;
  };

  return (t) => {
    g.clear();
    const ph = ((t % LOOP) + LOOP) % LOOP;
    const clicked = ph > 3.2 && ph < 7.4;
    // header: owner / name, Public pill
    const shown = (owner ? owner + " / " : "") + name, nm = shown.length > W - 16 ? shown.slice(0, W - 18) + ".." : shown;
    g.text(2, 1, "■", "1"); g.text(4, 1, nm, "4");
    if (owner) g.text(4, 1, owner, "0"), g.text(4 + owner.length + 1, 1, "/", "1");
    g.box(5 + nm.length, 0, 8, 3, "round", "2"); g.text(6 + nm.length, 1, "Public", "1");
    g.text(2, 3, about.length > W - 4 ? about.slice(0, W - 6) + ".." : about, "1");
    g.hline(0, W - 1, 4, "─", "2");
    // buttons, right aligned
    // laid out from the right edge, sized for the wider "Starred" state so nothing jumps
    const count = clicked ? target : Math.max(0, target - 1);
    const starW = "* Starred".length + fmt(Math.max(target, 1)).length + 7;
    const starX = W - 2 - starW, forkX = starX - 1 - ("Fork".length + 1 + 7), watchX = forkX - 1 - ("Watch".length + 1 + 7);
    button(watchX, 6, "Watch", "4", false);
    button(forkX, 6, "Fork", "9", false);
    button(starX, 6, clicked ? "* Starred" : "* Star", fmt(count), clicked);
    // tabs and a README peek
    const tabs = ["<> Code", "Issues 3", "Pull requests 1", "Actions", "Insights"];
    let tx = 2;
    tabs.forEach((s, i) => { g.text(tx, 10, s, i === 0 ? "0" : "1"); if (i === 0) g.hline(tx, tx + s.length - 1, 11, "━", "3"); tx += s.length + 3; });
    g.hline(0, W - 1, 11, "─", "2"); g.hline(2, 8, 11, "━", "3");
    g.box(2, 13, W - 4, 8, "light", "2");
    g.text(4, 14, "README.md", "0");
    g.text(4, 16, "# " + (name.length > W - 14 ? name.slice(0, W - 16) + ".." : name), "7");
    g.text(4, 18, "MIT licensed. Stars keep it going.", "1");
    // the burst when it lands
    if (clicked && ph < 4.3) {
      const b = (ph - 3.2) / 1.1, cx = starX + 3, cy = 7;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2, d = 1 + b * 5;
        const x = cx + Math.cos(a) * d * 2, y = cy + Math.sin(a) * d * 0.6;
        if (g.get(x, y) === " ") g.set(x, y, b < 0.5 ? "*" : "·", k % 2 ? "3" : "8"); // sparks never cut a border
      }
    }
    // the cursor: in from the bottom left, onto Star, click, then away to the right
    const A = [10, 21], B = [starX + 3, 7], C = [W - 18, 21];
    const at = ph < 1 ? A : ph < 3 ? [lerp(A[0], B[0], ease((ph - 1) / 2)), lerp(A[1], B[1], ease((ph - 1) / 2))]
      : ph < 5 ? B : ph < 6.5 ? [lerp(B[0], C[0], ease((ph - 5) / 1.5)), lerp(B[1], C[1], ease((ph - 5) / 1.5))] : C;
    const cxp = Math.round(at[0]), cyp = Math.round(at[1]);
    const press = ph > 3.05 && ph < 3.35;
    // the pointer floats over the page, but never breaks a box edge
    const free = (x, y) => !"─│┌┐└┘╭╮╰╯━".includes(g.get(x, y));
    if (free(cxp, cyp)) g.set(cxp, cyp, press ? "◆" : "▲", "7");
    if (free(cxp + 1, cyp + 1)) g.set(cxp + 1, cyp + 1, "▘", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"search-autocomplete":()=>{
/* search-autocomplete: a search box whose suggestion list filters and highlights matches as each query is typed. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "search-autocomplete",
  name: "Search Autocomplete",
  category: "screens",
  note: "A search box where suggestions narrow and highlight with every keystroke, then a result is picked with the arrow keys.",
  tags: ["search", "autocomplete", "input", "app", "filter"],
  cols: 70, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const DATA = [
  ["Barcelona", "City · Spain", "6"], ["Bangalore", "City · India", "6"], ["Bangkok", "City · Thailand", "6"],
  ["Banff National Park", "Park · Canada", "2"], ["Bali", "Island · Indonesia", "3"], ["Baltimore", "City · United States", "6"],
  ["Bandung", "City · Indonesia", "6"], ["Barbados", "Country · Caribbean", "4"], ["Barossa Valley", "Region · Australia", "2"],
  ["Copenhagen", "City · Denmark", "6"], ["Cape Town", "City · South Africa", "6"], ["Canary Islands", "Islands · Spain", "3"],
  ["Cappadocia", "Region · Turkey", "2"], ["Cancun", "City · Mexico", "6"], ["Cambridge", "City · United Kingdom", "6"],
];
const RUNS = [["bar", 2], ["cap", 1]];
const SEG = 7;
const RECENT = ["lisbon hotels", "kyoto in april", "cheap flights oct"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % (SEG * RUNS.length);
    const ri = Math.floor(lt / SEG), f = lt % SEG;
    const [query, pick] = RUNS[ri];
    const n = Math.max(0, Math.min(query.length, Math.floor((f - 0.6) / 0.45) + 1));
    const q = f < 0.6 ? "" : query.slice(0, n);
    const typedT = 0.6 + query.length * 0.45;
    const sel = f > typedT + 0.5 ? Math.min(pick, Math.floor((f - typedT - 0.5) / 0.6)) : -1;
    const chosen = f > typedT + 0.5 + pick * 0.6 + 0.7;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Explore ", "0");
    g.box(3, 2, W - 6, 3, "round", "3");
    g.text(5, 3, "○", "3");
    const shown = chosen ? DATA.filter((d) => d[0].toLowerCase().startsWith(query))[pick][0] : q;
    g.text(7, 3, shown || "Search destinations", shown ? "0" : "7");
    if (!chosen && Math.floor(lt * 3) % 2 === 0) g.set(7 + q.length, 3, "▏", "3");
    g.text(W - 12, 3, "Ctrl K", "7");
    if (chosen) {
      g.text(5, 6, "Loading results for " + shown + "...", "1");
      const bars = Math.min(4, Math.floor((f - (typedT + 0.5 + pick * 0.6 + 0.7)) * 4));
      for (let i = 0; i < bars; i++) {
        g.box(5, 8 + i * 3, W - 10, 3, "round", "8");
        g.text(7, 9 + i * 3, ["Hotels in ", "Things to do in ", "Flights to ", "Weather in "][i] + shown, i === 0 ? "0" : "1");
      }
      return g.frame();
    }
    let list;
    if (!q) {
      g.text(5, 6, "Recent searches", "6");
      RECENT.forEach((r, i) => { g.text(5, 7 + i, "◦", "7"); g.text(7, 7 + i, r, "1"); });
      g.text(5, 11, "Trending", "6");
      ["Northern lights trips", "Weekend city breaks"].forEach((r, i) => { g.text(5, 12 + i, "↗", "4"); g.text(7, 12 + i, r, "1"); });
      return g.frame();
    }
    list = DATA.filter((d) => d[0].toLowerCase().startsWith(q)).slice(0, 7);
    const lh = list.length + 2;
    g.box(3, 5, W - 6, lh + 1, "round", "8");
    g.text(5, 5, ` ${list.length} matches `, "1");
    list.forEach(([name, kind, c], i) => {
      const y = 6 + i, on = i === sel;
      if (on) { g.fill(4, y, W - 8, 1, "░", "8"); g.set(4, y, "▌", "3"); }
      g.text(6, y, "●", c);
      g.text(8, y, name.slice(0, q.length), "9");
      g.text(8 + q.length, y, name.slice(q.length), on ? "0" : "0");
      g.text(32, y, kind, on ? "1" : "7");
      if (on) g.text(W - 9, y, "◄", "3");
    });
    g.text(5, 6 + list.length + 1, "↑↓ navigate   enter select   esc close", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"settings-toggles":()=>{
/* settings-toggles: a settings panel with switches flipping and sliders easing to new values. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "settings-toggles",
  name: "Settings Toggles",
  category: "screens",
  note: "A settings panel where a focus marker moves down the list, flipping switches and dragging sliders.",
  tags: ["settings", "toggle", "slider", "app", "preferences"],
  cols: 66, rows: 17, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#2ea043"]),
};

// [kind, label, detail, keyframes [[time, value]...]]
const ITEMS = [
  ["h", "Appearance"],
  ["t", "Dark mode", "Use a dark theme everywhere", [[0, 1], [9.5, 0], [10.5, 1]]],
  ["t", "Reduce motion", "Tone down animations", [[0, 0], [1.2, 1], [11.2, 0]]],
  ["s", "Font size", "px", [[0, 14], [2.2, 18], [11.6, 14]], 10, 24],
  ["h", "Notifications"],
  ["t", "Email digest", "A summary every morning", [[0, 1], [3.4, 0], [12, 1]]],
  ["t", "Push alerts", "Mentions and direct messages", [[0, 0], [4.3, 1], [12.4, 0]]],
  ["s", "Volume", "%", [[0, 40], [5.3, 85], [12.8, 40]], 0, 100],
  ["h", "Privacy"],
  ["t", "Share usage data", "Help improve the product", [[0, 1], [6.6, 0], [13.2, 1]]],
  ["s", "Auto-lock", "min", [[0, 5], [7.6, 15], [13.6, 5]], 1, 30],
  ["t", "Two-factor login", "Ask for a code on new devices", [[0, 0], [8.6, 1], [14, 0]]],
];
const PERIOD = 15;

function val(kf, t, dur) {
  let v = kf[0][1];
  for (const [kt, kv] of kf) {
    if (t >= kt) {
      const p = Math.min(1, (t - kt) / dur), e = p * p * (3 - 2 * p);
      v = v + (kv - v) * e;
    }
  }
  return v;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, meta.rows, "round", "7");
    g.text(2, 0, " Settings ", "0");
    g.text(W - 18, 0, " ✓ Saved ", "2");
    let focus = -1, best = -1;
    ITEMS.forEach((it, i) => { if (it[3]) for (const [kt] of it[3]) if (kt > 0 && kt <= lt && kt > best) { best = kt; focus = i; } });
    let y = 1;
    ITEMS.forEach((it, i) => {
      if (it[0] === "h") {
        if (i) y++;
        g.text(2, y, it[1].toUpperCase(), "6");
        g.hline(3 + it[1].length, W - 3, y, "─", "8");
        y++;
        return;
      }
      const f = i === focus && lt - best < 1.4;
      if (f) g.set(1, y, "▌", "3");
      g.text(3, y, it[1], f ? "3" : "0");
      if (it[0] === "t") {
        g.text(22, y, it[2], "1");
        const p = val(it[3], lt, 0.25), on = p > 0.5;
        const sx = W - 13, kx = Math.round(p * 4);
        g.set(sx, y, "(", on ? "9" : "7");
        for (let k = 0; k < 5; k++) g.set(sx + 1 + k, y, k === kx ? "●" : k < kx ? "━" : "─", k === kx ? "0" : on ? "2" : "7");
        g.set(sx + 6, y, ")", on ? "9" : "7");
        g.text(sx + 8, y, on ? "On " : "Off", on ? "2" : "1");
      } else {
        const v = val(it[3], lt, 0.7), [, , unit, , lo, hi] = it;
        const sx = 22, sw = 30, kx = Math.round(((v - lo) / (hi - lo)) * (sw - 1));
        for (let k = 0; k < sw; k++) g.set(sx + k, y, k === kx ? "●" : k < kx ? "━" : "─", k === kx ? "0" : k < kx ? "3" : "7");
        g.text(sx + sw + 2, y, (Math.round(v) + " " + unit).padStart(7), f ? "3" : "0");
      }
      y++;
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"skeleton-loader":()=>{
/* skeleton-loader: shimmering skeleton placeholders for a card list, then the real content fades in. */
const { Grid, palette, gradient, rng }=lib_kit;

const SK = gradient(["#1c2128", "#2d333b", "#444c56", "#636e7b"], 8); // 0-7 skeleton shimmer
const FADE = gradient(["#2d333b", "#8b949e", "#e6edf3"], 6);          // 8-d text fade
const pal = palette([...SK, ...FADE, "#79c0ff", "#7ee787", "#ff7b72", "#d2a8ff", "#ffa657", "#484f58"]);
// e blue, f green, g red, h purple, i orange, j border

const meta = {
  slug: "skeleton-loader",
  name: "Skeleton Loader",
  category: "screens",
  note: "Shimmering skeleton placeholders for a feed of cards that dissolve into the real content.",
  tags: ["loader", "skeleton", "placeholder", "app", "feed"],
  cols: 64, rows: 26, fps: 24,
  palette: pal,
};

const POSTS = [
  ["MC", "Maya Chen", "@maya · 2m", "Shipped the new billing page today, the", "invoice export is finally one click.", "♥ 128   ↑ 24   ◆ 9", "h"],
  ["OH", "Omar Haddad", "@omar · 14m", "Postmortem for Tuesday's staging outage", "is up, connection pool limits were to blame.", "♥ 64   ↑ 11   ◆ 3", "e"],
  ["LP", "Lena Park", "@lena · 1h", "Offsite poll closes Friday. Lake cabins", "are winning by a mile so far.", "♥ 212   ↑ 40   ◆ 17", "f"],
];
const PERIOD = 9;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols;
  const r = rng(5);
  const thr = Array.from({ length: W * meta.rows }, () => r());
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.text(2, 0, "Feed", "d"); g.text(8, 0, "Following", "a"); g.text(W - 12, 0, "↓ refresh", lt < 4 ? "e" : "a");
    POSTS.forEach((p, i) => {
      const x = 1, y = 2 + i * 8, w = W - 2, h = 7;
      g.box(x, y, w, h, "round", "j");
      const reveal = Math.max(0, Math.min(1, (lt - 3.6 - i * 0.45) / 0.8)) * (1 - Math.max(0, Math.min(1, (lt - 8.4) / 0.5)));
      // skeleton cells: [x, y, len] bars
      const bars = [[x + 2, y + 1, 6, 3], [x + 10, y + 1, 18, 1], [x + 10, y + 2, 11, 1], [x + 2, y + 4, 44, 1], [x + 2, y + 5, 36, 1]];
      // real content
      const txt = [];
      const put = (xx, yy, s, c) => { for (let k = 0; k < s.length; k++) txt.push([xx + k, yy, s[k], c]); };
      put(x + 2, y + 1, "╭────╮", p[6]); put(x + 2, y + 2, "│ " + p[0] + " │", p[6]); put(x + 2, y + 3, "╰────╯", p[6]);
      put(x + 10, y + 1, p[1], "d"); put(x + 10, y + 2, p[2], "a");
      put(x + 2, y + 4, p[3], "c"); put(x + 2, y + 5, p[4], "c");
      put(x + w - 22, y + 1, p[5], "i");
      // the avatar swaps in as one piece so its frame is never half drawn
      const th = (xx, yy) => (xx >= x + 2 && xx < x + 8 && yy >= y + 1 && yy < y + 4 ? thr[x + 2 + (y + 1) * W] : thr[xx + yy * W]);
      if (reveal < 1) {
        for (const [bx, by, bl, bh] of bars) for (let yy = by; yy < by + bh; yy++) for (let xx = bx; xx < bx + bl; xx++) {
          if (th(xx, yy) < reveal) continue;
          const band = Math.cos((xx * 0.12 - yy * 0.25 - lt * 2.4) * 1.3);
          const k = Math.max(0, Math.min(7, Math.round(2 + Math.max(0, band) ** 6 * 5)));
          g.set(xx, yy, "█", String(k));
        }
      }
      if (reveal > 0) for (const [xx, yy, ch, c] of txt) {
        const tv = th(xx, yy);
        if (tv >= reveal) continue;
        const f = Math.min(1, (reveal - tv) * 3);
        const col = /^[a-d]$/.test(c) ? "89abcd"[Math.min("89abcd".indexOf(c), Math.floor(f * 5))] : f < 0.5 ? "a" : c;
        if (ch !== " ") g.set(xx, yy, ch, col);
        else g.set(xx, yy, " ");
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"smart-home-panel":()=>{
/* smart-home-panel: a smart home dashboard with rooms, lights switching, a thermostat moving and a live energy graph. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "smart-home-panel",
  name: "Smart Home Panel",
  category: "screens",
  note: "A home dashboard where lights flip on room by room, the thermostat climbs to its target, the door locks and the energy graph scrolls.",
  tags: ["smart-home", "dashboard", "iot", "app", "controls"],
  cols: 92, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const ROOMS = [["Lounge", [1.0, 9.0]], ["Kitchen", [2.2, 7.5]], ["Bedroom", [3.4, 11.0]], ["Office", [4.6, 10.0]], ["Hallway", [5.8, 8.2]], ["Garden", [7.0, 12.0]]];
const PERIOD = 14;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Home ", "0");
    g.text(W - 30, 0, " Evening scene · 19:4" + Math.floor(lt / 2) % 10 + " ", "6");
    // room tiles 3x2
    let on = 0;
    ROOMS.forEach(([name, [a, b]], i) => {
      const lit = lt >= a && lt < b;
      if (lit) on++;
      const x = 2 + (i % 3) * 19, y = 2 + Math.floor(i / 3) * 6;
      g.box(x, y, 18, 5, "round", lit ? "9" : "8");
      g.text(x + 2, y + 1, name, lit ? "0" : "1");
      const bulb = lit ? ["  .  ", " (█) ", "  ▀  "] : ["     ", " (·) ", "  ▀  "];
      bulb.forEach((r, k) => g.text(x + 12, y + 1 + k, r.slice(0, 5), lit ? "9" : "7"));
      g.text(x + 2, y + 2, lit ? Math.round(60 + 30 * Math.sin(i)) + "%" : "Off", lit ? "9" : "7");
      const sw = lit ? "━━●" : "●──";
      g.text(x + 2, y + 3, sw, lit ? "2" : "7");
    });
    // thermostat
    const tx = 61;
    g.box(tx, 2, W - tx - 2, 11, "round", "8");
    g.text(tx + 2, 3, "Thermostat", "1");
    const cur = 19.0 + Math.min(2.5, Math.max(0, lt - 1.5) * 0.3);
    const tgt = 21.5;
    const arc = 20, ax = tx + 4, ay = 8;
    for (let k = 0; k < arc; k++) {
      const v = k / (arc - 1);
      const filled = v <= (cur - 15) / 10;
      g.set(ax + k, ay + 2, "▀", filled ? (v > 0.6 ? "4" : "3") : "8");
    }
    g.set(ax + Math.round(((tgt - 15) / 10) * (arc - 1)), ay + 3, "▲", "0");
    g.text(tx + 6, 5, cur.toFixed(1) + "°C", "0");
    g.text(tx + 2, 7, cur < tgt - 0.05 ? "Heating to " + tgt + "°" : "Holding " + tgt + "°", cur < tgt - 0.05 ? "4" : "2");
    g.text(tx + 2, 11, "15°", "7"); g.text(tx + 21, 11, "25°", "7");
    // locks and devices
    const lockT = 6.5;
    const locked = lt >= lockT;
    const devs = [["Front door", locked ? "Locked" : "Unlocked", locked ? "2" : "4"], ["Garage", "Closed", "2"], ["Robot vacuum", lt < 9 ? "Cleaning " + Math.min(100, Math.round(lt * 11)) + "%" : "Docked", lt < 9 ? "3" : "1"], ["Washer", "12 min left", "6"]];
    g.hline(1, W - 2, 14, "─", "8");
    devs.forEach(([n, s, c], i) => {
      const x = 2 + i * 22;
      g.text(x, 15, n, "1");
      g.text(x, 16, (i === 0 ? (locked ? "■ " : "□ ") : "● ") + s, c);
    });
    // energy graph
    g.hline(1, W - 2, 18, "─", "8");
    g.text(2, 18, " Power now ", "1");
    const kw = 0.4 + on * 0.12 + (cur < tgt ? 1.1 : 0.2);
    g.text(14, 18, " " + kw.toFixed(2) + " kW ", "9");
    g.text(W - 31, 18, " today 11.4 kWh · solar 3.1 ", "2");
    const gw = W - 4;
    for (let k = 0; k < gw; k++) {
      const tt = t - (gw - k) * 0.12;
      const v = 0.35 + 0.25 * Math.sin(tt * 0.6) + 0.15 * Math.sin(tt * 2.1 + 1) + 0.1 * Math.sin(tt * 5.3);
      const h = Math.max(1, Math.round(v * 10));
      for (let r = 0; r < h; r++) {
        const yy = H - 2 - Math.floor(r / 2);
        g.set(2 + k, yy, r % 2 === 0 ? (r + 1 === h ? "▄" : "█") : "█", v > 0.75 ? "4" : "3");
      }
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spectrum-music-player":()=>{
/* spectrum-music-player: a desktop music player with live spectrum bars, a scrubbing progress bar and a playlist. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "spectrum-music-player",
  name: "Spectrum Music Player",
  category: "screens",
  note: "A music player window with bouncing spectrum bars, a moving progress bar and a playlist that advances track by track.",
  tags: ["music", "player", "audio", "app", "equalizer", "hero"],
  cols: 78, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const TRACKS = [
  ["Night Ferry", "Low Harbour", 214, "6"],
  ["Paper Satellites", "June Atlas", 187, "3"],
  ["Copper Rain", "The Quiet Engines", 243, "4"],
  ["Slow Signal", "Mira Vance", 201, "2"],
  ["Glasshouse", "Northbound", 176, "a"],
];
const SEG = 9;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % (SEG * TRACKS.length);
    const ti = Math.floor(lt / SEG), f = (lt % SEG) / SEG;
    const [title, artist, len, ac] = TRACKS[ti];
    const pos = len * (0.08 + f * 0.84);
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, "●", "5"); g.text(4, 0, "●", "4"); g.text(6, 0, "●", "2");
    g.text(W / 2 - 6, 0, " Now Playing ", "1");
    // album art: concentric pattern tinted per track
    const ax = 2, ay = 2, aw = 18, ah = 9;
    for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) {
      const dx = (x - aw / 2 + 0.5) / 2, dy = y - ah / 2 + 0.5;
      const d = Math.sqrt(dx * dx + dy * dy) + ti * 0.7;
      const ch = "█▓▒░"[Math.floor(d) % 4];
      g.set(ax + x, ay + y, ch, Math.floor(d) % 4 === 0 ? ac : Math.floor(d) % 2 ? "8" : "7");
    }
    g.text(23, 2, title, "0");
    g.text(23, 3, artist, "1");
    g.text(23, 4, "Album · 2024 · FLAC 24/96", "7");
    // spectrum
    const sx = 23, sy = 10, nb = 26;
    for (let b = 0; b < nb; b++) {
      const k = b / nb;
      const beat = Math.max(0, Math.sin(t * 7.3 + ti)) ** 6;
      let v = 0.35 + 0.25 * Math.sin(t * (3.1 + b * 0.37) + b * 1.7) + 0.2 * Math.sin(t * (5.3 - k * 2) + b * 0.9);
      v = v * (1.15 - k * 0.6) + beat * (1 - k) * 0.5;
      const hgt = Math.max(1, Math.min(6, Math.round(v * 6)));
      for (let y = 0; y < hgt; y++) g.set(sx + b * 2, sy - y, y > 4 ? "▀" : "█", y > 3 ? "5" : y > 1 ? "9" : "2");
      g.set(sx + b * 2, sy + 1, "▔", "8");
    }
    // progress
    const py = 13, pw = W - 4 - 2 - 12;
    g.text(2, py, mmss(pos), "1");
    const kx = Math.round((pos / len) * (pw - 1));
    for (let i = 0; i < pw; i++) g.set(8 + i, py, i === kx ? "●" : i < kx ? "━" : "─", i === kx ? "0" : i < kx ? ac : "7");
    g.text(W - 7, py, mmss(len), "1");
    // controls
    const cy = 15, cx = Math.floor(W / 2) - 16;
    g.text(cx, cy, "↑↓", "1");
    g.text(cx + 6, cy, "◄◄", "0");
    g.box(cx + 12, cy - 1, 7, 3, "round", ac);
    g.text(cx + 14, cy, "▌▌", "0");
    g.text(cx + 23, cy, "►►", "0");
    g.text(cx + 29, cy, "×", "1");
    g.text(W - 20, cy, "vol", "1");
    for (let i = 0; i < 10; i++) g.set(W - 15 + i, cy, i < 7 ? "■" : "□", i < 7 ? "3" : "7");
    // playlist
    g.hline(1, W - 2, 17, "─", "8");
    g.text(2, 17, " Up next ", "6");
    for (let i = 0; i < 5; i++) {
      const j = (ti + i) % TRACKS.length, y = 18 + i;
      if (y >= H - 1) break;
      const on = i === 0;
      if (on) { g.fill(1, y, W - 2, 1, "░", "8"); g.set(1, y, "▌", ac); }
      g.text(3, y, on ? "►" : String(i + 1), on ? ac : "7");
      g.text(6, y, TRACKS[j][0], on ? "0" : "1");
      g.text(28, y, TRACKS[j][1], on ? "1" : "7");
      g.text(W - 7, y, mmss(TRACKS[j][2]), on ? "0" : "7");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spinner-set":()=>{
/* spinner-set: a labelled grid of twelve classic terminal spinners. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "spinner-set",
  name: "Spinner Set",
  category: "screens",
  note: "Twelve classic terminal spinners side by side, each labelled with its name and frame count.",
  tags: ["loader", "spinner", "terminal", "cli", "readme"],
  cols: 58, rows: 16, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#f2cc60", "#56d4dd"]),
};

const BALL = [];
for (let i = 0; i < 10; i++) {
  const p = i < 5 ? i : 9 - i;
  BALL.push("[" + " ".repeat(p) + "●" + " ".repeat(4 - p) + "]");
}

const S = [
  ["braille", "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏", 12, "3"],
  ["line", "-\\|/", 8, "0"],
  ["dots", "⣾⣽⣻⢿⡿⣟⣯⣷", 10, "2"],
  ["arc", "┤┘┴└├┌┬┐", 8, "6"],
  ["bounce", "⠁⠂⠄⡀⢀⠠⠐⠈", 10, "4"],
  ["pulse", "·•●•", 6, "5"],
  ["grow", "▁▂▃▄▅▆▇█▇▆▅▄▃▂", 14, "8"],
  ["quadrant", "▖▘▝▗", 6, "9"],
  ["arrows", "←↖↑↗→↘↓↙", 8, "3"],
  ["toggle", "■□", 4, "2"],
  ["shade", "░▒▓█▓▒", 8, "6"],
  ["ball", BALL, 10, "4"],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols;
  return (t) => {
    g.clear();
    g.hline(0, W - 1, 0, "─", "7"); g.hline(0, W - 1, meta.rows - 1, "─", "7");
    g.text(2, 0, " spinners ", "0");
    g.text(W - 30, 0, " 12 styles · own frame rates ", "1");
    g.text(3, 1, "   name", "1"); g.text(17, 1, "frames", "1"); g.text(25, 1, "fps", "1"); g.text(31, 1, "preview", "1");
    g.hline(1, W - 2, 2, "─", "7");
    // braille cells can render wider in some fonts, so each row ends with its preview strip
    S.forEach(([name, fr, fps, c], i) => {
      const y = 3 + i;
      const n = fr.length, f = Math.floor(t * fps);
      const cur = fr[f % n];
      g.text(3, y, cur, c);
      g.text(6, y, name, "0");
      g.text(17, y, String(n).padStart(3), "1");
      g.text(25, y, String(fps).padStart(3), "1");
      if (name === "ball") {
        g.text(31, y, cur, c);
        g.text(39, y, "loading" + ".".repeat(Math.floor(t * 2) % 4), "1");
      } else {
        for (let k = 0; k < 22; k++) g.set(31 + k, y, fr[(f + k) % n], k % 2 ? c : "7");
      }
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"split-pane-session":()=>{
/* split-pane-session: a terminal multiplexer with three busy panes and a status bar. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "split-pane-session",
  name: "Split Pane Multiplexer",
  category: "screens",
  note: "A terminal multiplexer split into a streaming server log, a live resource meter and a test watcher, with focus hopping between panes.",
  tags: ["tmux", "terminal", "developer", "logs", "dashboard", "hero"],
  cols: 104, rows: 32, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const ROUTES = ["GET /api/orders", "GET /api/orders/8812", "POST /api/cart", "GET /healthz", "GET /api/search?q=lamp", "PUT /api/users/41", "GET /static/app.js", "DELETE /api/cart/3"];
const TESTS = ["cart adds item", "cart merges duplicates", "checkout totals tax", "search ranks exact", "orders paginate", "users update email", "auth refresh token", "webhooks retry 3x"];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const LW = 60, TH = 18;
  const logLine = (n) => {
    const r = rng(n * 131 + 7);
    const route = ROUTES[Math.floor(r() * ROUTES.length)];
    const s = r() < 0.06 ? 500 : r() < 0.12 ? 404 : route.startsWith("POST") ? 201 : 200;
    const ms = Math.floor(2 + Math.pow(r(), 3) * 400);
    return [route, s, ms];
  };
  return (t) => {
    g.clear();
    const focus = Math.floor(t / 4) % 3;
    const bc = (i) => (i === focus ? "2" : "8");
    // pane borders
    g.box(0, 0, LW, TH, "light", bc(0));
    g.box(LW, 0, W - LW, TH, "light", bc(1));
    g.box(0, TH, W, H - TH - 1, "light", bc(2));
    g.text(2, 0, " 0: server ", bc(0) === "2" ? "2" : "1");
    g.text(LW + 2, 0, " 1: meter ", bc(1) === "2" ? "2" : "1");
    g.text(2, TH, " 2: tests --watch ", bc(2) === "2" ? "2" : "1");
    // pane 0: log stream
    const N = Math.floor(t * 6);
    for (let i = 0; i < TH - 2; i++) {
      const n = N - (TH - 3) + i;
      const [route, s, ms] = logLine(n);
      const y = 1 + i;
      const sec = 41 * 60 + Math.floor(n / 6);
      g.text(2, y, `09:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`, "7");
      g.text(11, y, String(s), s >= 500 ? "5" : s >= 400 ? "9" : "2");
      const [m, p] = route.split(" ");
      g.text(15, y, m.padEnd(6), "6"); g.text(22, y, p.slice(0, 24), "0");
      g.text(47, y, (ms + "ms").padStart(6), ms > 200 ? "4" : "1");
    }
    // pane 1: meters
    const MX = LW + 2;
    const r1 = (k) => 0.5 + 0.45 * Math.sin(t * (0.7 + k * 0.23) + k * 2.1) * Math.sin(t * 0.31 + k);
    for (let c = 0; c < 4; c++) {
      const v = Math.max(0.05, r1(c));
      const y = 2 + c;
      g.text(MX, y, `cpu${c}`, "a");
      const bw = 26, n = Math.round(v * bw);
      g.text(MX + 5, y, "█".repeat(n), v > 0.8 ? "5" : v > 0.5 ? "9" : "2"); g.text(MX + 5 + n, y, "░".repeat(bw - n), "8");
      g.text(MX + 33, y, String(Math.round(v * 100)).padStart(3) + "%", "1");
    }
    g.text(MX, 7, "mem ", "a"); g.text(MX + 5, 7, "█".repeat(17), "3"); g.text(MX + 22, 7, "░".repeat(9), "8"); g.text(MX + 33, 7, "  66%", "1");
    g.text(MX, 9, "rps", "1");
    // sparkline of request rate
    const SP = "▁▂▃▄▅▆▇█";
    for (let i = 0; i < 38; i++) {
      const v = 0.5 + 0.35 * Math.sin((t * 4 + i) * 0.35) + 0.15 * Math.sin((t * 4 + i) * 1.3);
      g.set(MX + i, 10, SP[Math.max(0, Math.min(7, Math.floor(v * 8)))], "3");
    }
    g.text(MX, 12, "p50", "1"); g.text(MX + 5, 12, `${(14 + Math.sin(t) * 3).toFixed(0)}ms`, "0");
    g.text(MX + 14, 12, "p99", "1"); g.text(MX + 19, 12, `${(210 + Math.sin(t * 0.6) * 60).toFixed(0)}ms`, "4");
    g.text(MX, 13, "err", "1"); g.text(MX + 5, 13, `${(0.6 + Math.abs(Math.sin(t * 0.4))).toFixed(1)}%`, "5");
    g.text(MX + 14, 13, "conn", "1"); g.text(MX + 19, 13, String(180 + Math.floor(Math.sin(t * 0.8) * 40)), "0");
    g.text(MX, 15, "uptime 12d 04:18", "7");
    // pane 2: test watcher cycling
    const cyc = 6, k = t % cyc, run = Math.floor(t / cyc);
    const done = Math.min(TESTS.length, Math.floor(k / 0.4));
    g.text(2, TH + 1, k < 0.6 ? "change detected: src/cart.ts, re-running 8 tests" : `run #${run + 31}`, k < 0.6 ? "9" : "1");
    TESTS.forEach((name, i) => {
      const y = TH + 2 + (i % 4), x = 2 + Math.floor(i / 4) * 50;
      if (i < done) {
        const fail = run % 3 === 1 && i === 2;
        g.text(x, y, fail ? "✗" : "✓", fail ? "5" : "2");
        g.text(x + 2, y, name, fail ? "5" : "0");
        g.text(x + 30, y, `${(3 + ((i * 17) % 40))}ms`, "7");
      } else if (i === done) g.text(x, y, "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"[Math.floor(t * 12) % 10] + " " + name, "3");
      else g.text(x, y, "· " + name, "7");
    });
    if (done >= TESTS.length) {
      const fail = run % 3 === 1;
      g.text(2, TH + 7, fail ? "Tests  1 failed | 7 passed (8)" : "Tests  8 passed (8)", fail ? "5" : "2");
      g.text(40, TH + 7, "Duration 412ms", "1");
    }
    g.text(2, TH + 9, "watching for file changes, press h for help", "7");
    // status bar
    g.fill(0, H - 1, W, 1, "▀", "8");
    g.text(0, H - 1, "[dev]", "2");
    ["0:server", "1:meter", "2:tests"].forEach((n, i) => g.text(7 + i * 11, H - 1, n + (i === focus ? "*" : " "), i === focus ? "0" : "1"));
    const sec = 9 * 3600 + 41 * 60 + Math.floor(t);
    g.text(W - 26, H - 1, `"build-07" ${String(Math.floor(sec / 3600)).padStart(2, "0")}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")} 18-Oct-26`, "9");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"spreadsheet-recalc":()=>{
/* spreadsheet-recalc: a budget sheet where cells are edited and dependent totals ripple and recalculate. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "spreadsheet-recalc",
  name: "Spreadsheet Recalc",
  category: "screens",
  note: "A budget spreadsheet where a cell is edited, its formula bar updates and the dependent totals flash as they recalculate.",
  tags: ["spreadsheet", "table", "formula", "finance", "app", "data"],
  cols: 92, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#1f6f3a"]),
};

const ITEMS = ["Rent", "Payroll", "Software", "Marketing", "Travel", "Equipment", "Insurance", "Utilities"];
const BASE = [
  [4200, 4200, 4200], [31500, 31500, 33800], [1240, 1310, 1310], [5200, 6800, 4100],
  [900, 2400, 1150], [0, 3600, 450], [610, 610, 610], [380, 410, 455],
];
// [row, col, new value]
const EDITS = [[3, 2, 7400], [1, 2, 36200], [4, 1, 1200], [5, 0, 2200]];
const STEP = 3.2, PERIOD = EDITS.length * STEP + 1.5;
const COLX = [3, 18, 30, 42, 54, 66, 78];
const fmt = (v) => v.toLocaleString("en-US");

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const data = BASE.map((r) => r.slice());
    let cur = null, typed = "", ei = -1, et = 0;
    EDITS.forEach((e, i) => {
      const a = 0.4 + i * STEP;
      if (lt < a) return;
      ei = i; et = lt - a;
      const commit = 1.6;
      if (et >= commit) data[e[0]][e[1]] = e[2];
      else { cur = e; typed = String(e[2]).slice(0, Math.max(0, Math.floor((et - 0.4) / 0.12) + 1)); if (et < 0.4) typed = ""; }
    });
    const lastE = ei >= 0 ? EDITS[ei] : null;
    const flash = lastE && et >= 1.6 && et < 2.6;
    const rowTot = data.map((r) => r[0] + r[1] + r[2]);
    const colTot = [0, 1, 2].map((c) => data.reduce((a, r) => a + r[c], 0));
    const grand = colTot.reduce((a, b) => a + b, 0);
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Q3 budget.sheet ", "0");
    g.text(W - 18, 0, " ● autosaved ", "2");
    // formula bar
    const ref = lastE ? "BCD"[lastE[1]] + (lastE[0] + 2) : "B2";
    g.text(2, 1, ref.padEnd(5), "3"); g.text(8, 1, "│ fx", "7");
    const fv = cur ? typed : lastE ? String(data[lastE[0]][lastE[1]]) : "4200";
    g.text(13, 1, fv, "0");
    if (cur && Math.floor(lt * 4) % 2 === 0) g.set(13 + typed.length, 1, "▏", "3");
    if (flash) g.text(40, 1, `E${lastE[0] + 2} = SUM(B${lastE[0] + 2}:D${lastE[0] + 2})`, "6");
    g.hline(1, W - 2, 2, "─", "8");
    // headers
    const hdr = ["", "A", "B", "C", "D", "E", "F"];
    const lab = ["Category", "Jul", "Aug", "Sep", "Total", "Share"];
    g.text(2, 3, " ", "7");
    // text column labels sit left, number column labels right-align over their figures
    lab.forEach((s, i) => {
      const x = COLX[i + 1], end = i === 0 ? -1 : i === 5 ? x + 5 : x + 8;
      if (i === 0) { g.text(x - 1, 3, hdr[i + 1], "7"); g.text(x + 1, 3, s, "1"); }
      else { g.text(i === 5 ? x - 1 : x, 3, hdr[i + 1], "7"); g.text(end - s.length + 1, 3, s, "1"); }
    });
    g.hline(1, W - 2, 4, "─", "8");
    for (let r = 0; r < ITEMS.length; r++) {
      const y = 5 + r;
      g.text(1, y, String(r + 2).padStart(2), "7");
      g.text(COLX[1] + 1, y, ITEMS[r], "0");
      for (let c = 0; c < 3; c++) {
        const x = COLX[c + 2];
        const isCur = cur && cur[0] === r && cur[1] === c;
        const isEdited = lastE && lastE[0] === r && lastE[1] === c && flash;
        if (isCur) { g.set(x - 1, y, "[", "3"); g.set(x + 10, y, "]", "3"); g.text(x, y, typed.padStart(9), "3"); continue; }
        g.text(x, y, fmt(data[r][c]).padStart(9), isEdited ? "2" : "0");
      }
      const dep = flash && lastE[0] === r;
      g.text(COLX[5], y, fmt(rowTot[r]).padStart(9), dep ? "9" : "1");
      const share = rowTot[r] / grand;
      const bw = Math.round(share * 30);
      g.text(COLX[6], y, (share * 100).toFixed(1).padStart(5) + "%", flash ? "9" : "1");
      for (let k = 0; k < 5; k++) g.set(COLX[6] + 7 + k, y, k < bw ? "■" : "·", k < bw ? "3" : "8");
    }
    const ty = 5 + ITEMS.length;
    g.hline(1, W - 2, ty, "─", "8");
    g.text(COLX[1] + 1, ty + 1, "Total", "0");
    colTot.forEach((v, c) => g.text(COLX[c + 2], ty + 1, fmt(v).padStart(9), flash && lastE[1] === c ? "9" : "0"));
    g.text(COLX[5], ty + 1, fmt(grand).padStart(9), flash ? "9" : "2");
    g.text(COLX[1] + 1, ty + 2, "vs plan", "1");
    const plan = 150000;
    g.text(COLX[5], ty + 2, ((grand - plan >= 0 ? "+" : "") + fmt(grand - plan)).padStart(9), grand > plan ? "5" : "2");
    // monthly bars
    g.text(3, ty + 4, "Monthly spend", "1");
    colTot.forEach((v, c) => {
      const bw = Math.round((v / 60000) * 50);
      g.text(3, ty + 5 + c, ["Jul", "Aug", "Sep"][c], "7");
      for (let k = 0; k < bw; k++) g.set(8 + k, ty + 5 + c, "█", flash && lastE[1] === c ? "9" : "3");
      g.text(9 + bw, ty + 5 + c, fmt(v), "1");
    });
    // sheet tabs
    g.text(W - 34, H - 2, "[ Budget ]  Forecast  Headcount", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"sql-query-runner":()=>{
/* sql-query-runner: a database console where a query is typed, executed and the result grid streams in. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "sql-query-runner",
  name: "SQL Query Runner",
  category: "screens",
  note: "A database console types a SQL query with highlighting, runs it and fills a result grid with rows and timing.",
  tags: ["sql", "database", "query", "developer", "table", "terminal"],
  cols: 90, rows: 26, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#a5d6ff"]),
};

const KW = new Set(["SELECT", "FROM", "JOIN", "ON", "WHERE", "GROUP", "BY", "ORDER", "DESC", "LIMIT", "AS", "AND", "COUNT", "SUM", "ROUND"]);
const QUERIES = [
  { sql: ["SELECT c.country, COUNT(*) AS orders,", "       ROUND(SUM(o.total), 2) AS revenue", "FROM orders o JOIN customers c ON c.id = o.customer_id", "WHERE o.created_at >= '2026-09-01'", "GROUP BY c.country ORDER BY revenue DESC LIMIT 8;"],
    cols: [["country", 14], ["orders", 10], ["revenue", 14]],
    rows: [["Germany", 1842, 214930.5], ["United States", 1619, 198402.1], ["France", 1104, 120877.0], ["Brazil", 987, 88412.75], ["Japan", 802, 97310.4], ["India", 774, 41208.9], ["Canada", 612, 70155.3], ["Spain", 590, 52044.6]], ms: 38 },
  { sql: ["SELECT status, COUNT(*) AS n", "FROM shipments", "WHERE carrier_id = 4 AND eta < now()", "GROUP BY status ORDER BY n DESC;"],
    cols: [["status", 16], ["n", 10]],
    rows: [["delivered", 12034], ["in_transit", 2211], ["delayed", 318], ["returned", 76], ["lost", 4]], ms: 12 },
];
const SEG = 10;

function hl(line) {
  const out = [];
  const re = /('[^']*'|\w+|[^\w']+)/g; let m;
  while ((m = re.exec(line))) {
    const w = m[0];
    let c = "0";
    if (KW.has(w.toUpperCase()) && /^[A-Z]+$/.test(w)) c = "6";
    else if (w[0] === "'") c = "a";
    else if (/^\d+$/.test(w)) c = "4";
    else if (/^[^\w]+$/.test(w)) c = "1";
    for (const ch of w) out.push([ch, c]);
  }
  return out;
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const HL = QUERIES.map((q) => q.sql.map(hl));
  return (t) => {
    g.clear();
    const lt = t % (SEG * QUERIES.length);
    const qi = Math.floor(lt / SEG), f = lt % SEG;
    const q = QUERIES[qi];
    const total = q.sql.join("").length;
    const typed = Math.min(total, Math.floor(Math.max(0, f - 0.4) / 0.03));
    const runT = 0.4 + total * 0.03 + 0.4;
    const running = f >= runT && f < runT + 0.8;
    const shown = f >= runT + 0.8 ? Math.min(q.rows.length, Math.floor((f - runT - 0.8) / 0.09) + 1) : 0;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " analytics @ db-replica-2 ", "0");
    g.text(W - 20, 0, " ● connected ", "2");
    // editor
    let left = typed, cy = 2, cx = 7;
    HL[qi].forEach((line, i) => {
      g.text(2, 2 + i, String(i + 1).padStart(3), "7");
      const n = Math.max(0, Math.min(line.length, left));
      for (let k = 0; k < n; k++) g.set(7 + k, 2 + i, line[k][0], line[k][1]);
      if (left > 0 && left <= line.length) { cy = 2 + i; cx = 7 + n; }
      left -= line.length;
    });
    if (typed < total && Math.floor(lt * 4) % 2 === 0) g.set(cx, cy, "▏", "3");
    const by = 8;
    g.hline(1, W - 2, by, "─", "8");
    g.text(3, by, running ? " ⠿ Running... " : " ► Run  Ctrl+Enter ", running ? "4" : typed >= total ? "2" : "1");
    if (shown) g.text(W - 34, by, ` ${q.rows.length} rows · ${q.ms} ms · read only `, "1");
    if (running) {
      const p = (f - runT) / 0.8;
      for (let k = 0; k < W - 6; k++) g.set(3 + k, by + 2, k < p * (W - 6) ? "━" : "─", k < p * (W - 6) ? "4" : "8");
      return g.frame();
    }
    if (!shown) { g.text(3, by + 2, "Results will appear here", "7"); return g.frame(); }
    // grid
    const gy = by + 2;
    let x = 3;
    const xs = [];
    g.text(x, gy, "#", "7"); x += 4;
    q.cols.forEach(([n, w]) => { xs.push(x); g.text(x, gy, n, "3"); x += w + 2; });
    g.hline(3, x, gy + 1, "─", "8");
    for (let r = 0; r < shown; r++) {
      const row = q.rows[r], y = gy + 2 + r;
      g.text(3, y, String(r + 1), "7");
      row.forEach((v, ci) => {
        const w = q.cols[ci][1];
        const s = typeof v === "number" ? (Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { minimumFractionDigits: 2 })).padStart(w) : v;
        g.text(xs[ci], y, s, typeof v === "number" ? "4" : "0");
      });
      // inline bar for last numeric col
      const lastV = row[row.length - 1], maxV = Math.max(...q.rows.map((rr) => rr[rr.length - 1]));
      const bw = Math.round((lastV / maxV) * 20);
      for (let k = 0; k < 20; k++) g.set(x + 2 + k, y, k < bw ? "▆" : " ", "8");
      for (let k = 0; k < bw; k++) g.set(x + 2 + k, y, "▆", "3");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"ssh-login":()=>{
/* ssh-login: a secure shell login with host key prompt, welcome banner and a couple of commands. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "ssh-login",
  name: "Secure Shell Login",
  category: "screens",
  note: "A remote shell session that accepts a host key, prints a welcome banner with system stats, runs two commands and logs out.",
  tags: ["ssh", "terminal", "server", "linux", "login", "cli"],
  cols: 82, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd"]),
};

const LOCAL = [["kai@laptop", "2"], [" ~ ", "3"], ["% ", "0"]];
const REMOTE = [["deploy@build-07", "2"], [":", "0"], ["~", "3"], ["$ ", "0"]];
const TYPE = 0.045;

function buildScript() {
  // each step: { at, kind: "type"|"out", prompt, text|segs }
  const S = [];
  let tt = 0.3;
  const type = (prompt, text, pause = 0.5) => { S.push({ at: tt, kind: "type", prompt, text }); tt += text.length * TYPE + pause; };
  const out = (segs, dt = 0.05) => { S.push({ at: tt, kind: "out", segs }); tt += dt; };
  type(LOCAL, "ssh deploy@build-07.lab", 0.6);
  out([["The authenticity of host 'build-07.lab (10.0.0.42)' can't be established.", "0"]]);
  out([["ED25519 key fingerprint is SHA256:q3Vf9Lx0bWZt1kH8nR2aPj7sY4cE6uDmT5oQ.", "1"]]);
  out([["Are you sure you want to continue connecting (yes/no)? ", "0"]], 0.4);
  S[S.length - 1].ask = true;
  S.push({ at: tt, kind: "answer", text: "yes" }); tt += 3 * TYPE + 0.5;
  out([["Warning: ", "9"], ["Permanently added 'build-07.lab' to the list of known hosts.", "1"]], 0.6);
  out([["deploy@build-07.lab's password: ", "0"]], 1.1);
  out([[""]], 0.25);
  const box = (segs) => {
    const len = segs.reduce((n, x) => n + x[0].length, 0);
    return [["  │ ", "7"], ...segs, [" ".repeat(Math.max(0, 57 - len)) + "│", "7"]];
  };
  const ban = [
    [["  ┌" + "─".repeat(58) + "┐", "7"]],
    box([["build-07", "2"], ["  ·  LTS server 12  ·  kernel 6.8.0-45-generic", "1"]]),
    box([]),
    box([["System load:", "1"], ["  0.42            ", "0"], ["Processes:", "1"], ["   231", "0"]]),
    box([["Usage of /:", "1"], ["   38.1% of 469G   ", "0"], ["Users:", "1"], ["       1", "0"]]),
    box([["Memory:", "1"], ["       21%             ", "0"], ["IPv4 eth0:", "1"], [" 10.0.0.42", "0"]]),
    box([["Updates:", "1"], ["      ", "0"], ["4 security updates available", "9"]]),
    [["  └" + "─".repeat(58) + "┘", "7"]],
  ];
  for (const b of ban) out(b, 0.06);
  out([["Last login: Fri Oct 17 18:02:11 2026 from 10.0.0.12", "1"]], 0.6);
  type(REMOTE, "uptime", 0.3);
  out([[" 09:41:07 up 12 days,  4:18,  1 user,  load average: 0.42, 0.37, 0.31", "0"]], 0.7);
  type(REMOTE, "df -h /srv", 0.3);
  out([["Filesystem      Size  Used Avail Use% Mounted on", "1"]]);
  out([["/dev/nvme0n1p4  320G  118G  186G  ", "0"], ["39%", "2"], [" /srv", "0"]], 0.9);
  type(REMOTE, "exit", 0.3);
  out([["logout", "0"]]);
  out([["Connection to build-07.lab closed.", "1"]], 2.4);
  return [S, tt];
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const [S, PERIOD] = buildScript();
  const VIS = H - 3;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const lines = [];
    let cursor = null;
    for (const s of S) {
      if (s.at > lt) break;
      if (s.kind === "type") {
        const n = Math.min(s.text.length, Math.floor((lt - s.at) / TYPE));
        lines.push([...s.prompt, [s.text.slice(0, n), "0"]]);
        cursor = n < s.text.length || s === S[S.length - 1] ? lines.length - 1 : cursor;
      } else if (s.kind === "answer") {
        const n = Math.min(3, Math.floor((lt - s.at) / TYPE));
        lines[lines.length - 1] = [...lines[lines.length - 1], [s.text.slice(0, n), "9"]];
      } else lines.push(s.segs);
    }
    const last = lines.length - 1;
    const start = Math.max(0, lines.length - VIS);
    g.box(0, 0, W, H, "round", "7");
    const remote = lines.some((l) => l[0] && l[0][0] === "deploy@build-07") && !lines.some((l) => l[0] && l[0][0].startsWith("Connection to"));
    g.text(2, 0, remote ? " deploy@build-07: ~ (ssh) " : " kai@laptop: ~ ", "1");
    lines.slice(start).forEach((segs, i) => {
      let x = 2;
      for (const [s, c] of segs) { g.text(x, 1 + i, s, c); x += s.length; }
      if (start + i === last && Math.floor(lt * 2.5) % 2 === 0) g.set(x, 1 + i, "█", "0");
    });
    void cursor;
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"star-rating-review":()=>{
/* star-rating-review: a product review form where a rating fills, hover previews it, and a written review is sent. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "star-rating-review",
  name: "Star Rating Review",
  category: "screens",
  note: "A review card where the cursor hovers across five stars, settles on a rating, writes a short review and posts it to the tally.",
  tags: ["rating", "review", "stars", "form", "ecommerce", "app"],
  cols: 72, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const STAR = ["   ▲   ", "▀▀███▀▀", " ▗▛ ▜▖ "];
const LABEL = ["", "Poor", "Fair", "Good", "Great", "Excellent"];
const TEXT = "Sturdy, quiet and the battery easily lasts a full week.";
const PERIOD = 14;
const BASE = [212, 64, 31, 12, 9];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    // hover sweeps 1..5 then back to 4, click at 3.2
    const hoverPath = [[0.6, 1], [1.0, 2], [1.4, 3], [1.8, 4], [2.2, 5], [2.8, 4]];
    let hov = 0; for (const [a, v] of hoverPath) if (lt >= a) hov = v;
    const clicked = lt >= 3.2, rating = clicked ? 4 : 0;
    const shown = clicked ? rating : hov;
    const typeA = 4.0, nT = Math.max(0, Math.min(TEXT.length, Math.floor((lt - typeA) / 0.06)));
    const postT = typeA + TEXT.length * 0.06 + 0.8, posted = lt >= postT;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Write a review ", "0");
    g.box(2, 2, 10, 5, "round", "8");
    g.text(4, 3, "▄██▄", "3"); g.text(4, 4, "█▒▒█", "3"); g.text(4, 5, "▀██▀", "3");
    g.text(14, 3, "Trail Speaker Mini", "0");
    g.text(14, 4, "Portable · Slate grey", "1");
    g.text(14, 5, "Purchased Sep 28", "7");
    g.text(4, 8, "Your rating", "1");
    for (let i = 0; i < 5; i++) {
      const on = i < shown, x = 3 + i * 8;
      const pop = clicked && i === rating - 1 && lt < 3.6;
      STAR.forEach((r, k) => g.text(x, 9 + k, r, on ? (clicked ? "9" : "4") : "8"));
      if (pop) g.text(x - 1, 8, "·  ·", "9");
    }
    g.text(43, 10, LABEL[shown], shown ? (clicked ? "9" : "4") : "7");
    // cursor
    if (!clicked || lt < 3.6) {
      const tx = 3 + (Math.max(1, hov) - 1) * 8 + 3;
      g.set(tx, 11, "↖", "0");
    }
    g.box(4, 13, W - 8, 4, "round", lt >= typeA && !posted ? "3" : "8");
    const s = TEXT.slice(0, nT);
    g.text(s ? 6 : 7, 14, s || "What did you like or dislike?", s ? "0" : "7");
    if (lt >= typeA && !posted && Math.floor(lt * 3) % 2 === 0) g.set(6 + s.length, 14, "▏", "3");
    g.text(W - 14, 15, `${nT}/500`, "7");
    g.box(W - 20, 17, 16, 3, "round", posted ? "2" : nT > 10 ? "3" : "8");
    g.text(W - 18, 18, posted ? "✓ Posted" : "Post review", posted ? "2" : "0");
    // distribution
    const counts = BASE.slice(); if (posted) counts[1]++;
    const total = counts.reduce((a, b) => a + b, 0);
    const avg = (counts[0] * 5 + counts[1] * 4 + counts[2] * 3 + counts[3] * 2 + counts[4]) / total;
    g.text(48, 3, avg.toFixed(2), "9"); g.text(53, 3, `· ${total} reviews`, "1");
    counts.forEach((c, i) => {
      const y = 4 + i, bw = 14, f = Math.round((c / total) * bw * 1.6);
      g.text(48, y, String(5 - i), "1"); g.set(49, y, "■", "9");
      for (let k = 0; k < bw; k++) g.set(51 + k, y, k < f ? "█" : "░", k < f ? (posted && i === 1 && k === f - 1 ? "2" : "9") : "8");
      g.text(66, y, String(c).padStart(3), posted && i === 1 ? "2" : "7");
    });
    g.text(4, 18, "Shown publicly as Priya K.", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"tab-bar":()=>{
/* tab-bar: editor tabs switching while the active underline slides to the new tab. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "tab-bar",
  name: "Tab Bar",
  category: "screens",
  note: "An editor tab bar where the active underline slides between files and the content swaps beneath.",
  tags: ["tabs", "editor", "ide", "app", "navigation"],
  cols: 80, rows: 20, fps: 30,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#a5d6ff", "#f2cc60"]),
};

const TABS = [
  ["index.ts", "3", "src / index.ts", [
    "§5import§0 { createServer } §5from§9 \"./server\"§0;",
    "§5import§0 { routes } §5from§9 \"./routes\"§0;",
    "",
    "§5const§0 port = §3Number§0(process.env.PORT ?? §38080§0);",
    "§5const§0 app = §6createServer§0(routes);",
    "",
    "app.§6listen§0(port, () => {",
    "  console.§6log§0(§9`listening on :${port}`§0);",
    "});",
  ]],
  ["server.go", "9", "cmd / server.go", [
    "§5package§0 main",
    "",
    "§5func§0 §6main§0() {",
    "    mux := http.§6NewServeMux§0()",
    "    mux.§6HandleFunc§0(§9\"/health\"§0, health)",
    "    log.§6Fatal§0(http.§6ListenAndServe§0(§9\":8080\"§0, mux))",
    "}",
  ]],
  ["README.md", "0", "README.md", [
    "§3# api-gateway",
    "",
    "Edge router for all public traffic.",
    "",
    "§3## Quick start",
    "",
    "§1```sh",
    "§0npm install && npm run dev",
    "§1```",
  ]],
  ["theme.css", "6", "web / theme.css", [
    "§2:root§0 {",
    "  §9--bg§0: §4#0d1117§0;",
    "  §9--ink§0: §4#e6edf3§0;",
    "  §9--accent§0: §4#79c0ff§0;",
    "}",
    "",
    "§2.card§0 {",
    "  §9border-radius§0: §48px§0;",
    "  §9padding§0: §416px 20px§0;",
    "}",
  ]],
  ["app.py", "a", "worker / app.py", [
    "§5from§0 queue §5import§0 Worker",
    "",
    "§5def§0 §6handle§0(job):",
    "    §5if§0 job.kind == §9\"email\"§0:",
    "        §5return§0 §6send_email§0(job.payload)",
    "    §5raise§0 §3ValueError§0(job.kind)",
    "",
    "Worker(§9\"jobs\"§0).§6run§0(handle)",
  ]],
];
const ORDER = [0, 2, 1, 4, 3, 1];
const STEP = 2;
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };

function seg(g, x, y, s) {
  let c = "0", i = 0;
  for (let k = 0; k < s.length; k++) {
    if (s[k] === "§") { c = s[k + 1]; k++; continue; }
    g.set(x + i++, y, s[k], c);
  }
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const xs = []; let x = 1;
  for (const [n] of TABS) { xs.push([x, n.length + 6]); x += n.length + 7; }
  return (t) => {
    g.clear();
    const n = ORDER.length, lt = t % (n * STEP);
    const i = Math.floor(lt / STEP), f = (lt % STEP);
    const from = ORDER[(i + n - 1) % n], to = ORDER[i];
    const e = ease(f / 0.45);
    const active = e > 0.5 ? to : from;
    g.box(0, 0, W, H, "round", "7");
    TABS.forEach(([name, c], k) => {
      const [tx, tw] = xs[k];
      const on = k === active;
      g.set(tx + 2, 1, "•", c);
      g.text(tx + 4, 1, name, on ? "0" : "1");
      g.set(tx + tw, 1, "│", "8");
      if (k === 1) g.set(tx + tw - 1, 1, "●", on ? "0" : "1");
      else if (on) g.set(tx + tw - 1, 1, "×", "1");
    });
    g.hline(1, W - 2, 2, "─", "8");
    const [ax, aw] = xs[from], [bx, bw] = xs[to];
    const ux = Math.round(ax + (bx - ax) * e), uw = Math.round(aw + (bw - aw) * e);
    g.hline(ux, ux + uw - 1, 2, "━", "3");
    const tab = TABS[active];
    g.text(2, 3, tab[2], "1");
    const reveal = e > 0.5 ? Math.min(1, (f - 0.22) / 0.35) : 1;
    tab[3].forEach((line, r) => {
      const y = 5 + r;
      g.text(2, y, String(r + 1).padStart(3), "7");
      if (r / tab[3].length <= reveal) seg(g, 7, y, line);
    });
    g.hline(1, W - 2, H - 3, "─", "8");
    g.text(2, H - 2, "◆ main", "6");
    g.text(11, H - 2, `${TABS.length} open · ${tab[0]}`, "1");
    g.text(W - 26, H - 2, "Ln 1, Col 1   UTF-8   LF", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"terminal-session":()=>{
/* terminal-session: a shell session where commands are typed and their output streams in. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "terminal-session",
  name: "Terminal Session",
  category: "screens",
  note: "A shell session where commands are typed at a coloured prompt and their output streams back.",
  tags: ["terminal", "shell", "cli", "hero", "readme", "developer"],
  cols: 80, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#a5d6ff", "#f2cc60"]),
};

// "§k" switches colour inside a line
const SESSION = [
  ["git pull --rebase", [
    "remote: Enumerating objects: 23, done.",
    "Unpacking objects: 100% (14/14), 3.81 KiB | 976.00 KiB/s, done.",
    "From git.acme.dev:acme/api-gateway",
    "   §48c1e2f0§0..§4a41d9b3§0  main -> origin/main",
    "Successfully rebased and updated refs/heads/main.",
  ]],
  ["ls", [
    "§3.github§0  §3src§0  §3tests§0  .env.example  package.json  README.md  tsconfig.json",
  ]],
  ["git status -sb", [
    "§2## main§0...§5origin/main§0 [ahead 2]",
    " §4M§0 src/routes/auth.ts",
    " §4M§0 src/middleware/rateLimit.ts",
    "§5??§0 src/routes/billing.ts",
  ]],
  ["npm test", [
    "",
    "§1> api-gateway@1.4.0 test",
    "§1> vitest run",
    "",
    " §2✓§0 tests/auth.test.ts §1(12 tests) 184ms",
    " §2✓§0 tests/users.test.ts §1(8 tests) 96ms",
    " §2✓§0 tests/billing.test.ts §1(5 tests) 141ms",
    "",
    "§1 Test Files  §2§03 passed§1 (3)",
    "§1      Tests  §225 passed§1 (25)",
    "§1   Duration  §01.84s",
    "",
  ]],
  ["curl -s api.lan/health | jq", [
    "{",
    "  §3\"status\"§0: §8\"ok\"§0,",
    "  §3\"uptime\"§0: §44821.3§0,",
    "  §3\"db\"§0: §8\"connected\"§0,",
    "  §3\"version\"§0: §8\"1.4.0\"",
    "}",
  ]],
];
const PROMPT = "§2kai@devbox §3~/projects/api-gateway §6(main) §0$ ";

function parse(s) {
  const ch = [], co = [];
  let c = "0";
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "§") { c = s[i + 1]; i++; continue; }
    ch.push(s[i]); co.push(c);
  }
  return { ch, co };
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const r = rng(9);
  const P = parse(PROMPT);
  const L = []; // {t, line, cmd, keyT[]}
  let tt = -5.2;
  for (const [cmd, out] of SESSION) {
    const keyT = [];
    let k = tt + 0.5;
    for (let i = 0; i < cmd.length; i++) { keyT.push(k); k += 0.05 + r() * 0.08; }
    L.push({ t: tt, cmd, keyT });
    tt = k + 0.35;
    for (const o of out) { L.push({ t: tt, line: parse(o) }); tt += 0.07; }
    tt += 0.7;
  }
  L.push({ t: tt, cmd: "", keyT: [] });
  const PERIOD = tt + 2.5;
  const H = meta.rows - 2, W = meta.cols;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, meta.rows, "round", "7");
    g.text(2, 0, "●", "5"); g.text(4, 0, "●", "4"); g.text(6, 0, "●", "2");
    g.text(W / 2 - 14, 0, " kai@devbox: ~/projects/api-gateway ", "1");
    const vis = L.filter((l) => l.t <= lt);
    const start = Math.max(0, vis.length - H);
    let cx = -1, cy = -1;
    for (let i = start; i < vis.length; i++) {
      const l = vis[i], y = 1 + i - start;
      if (l.line) { l.line.ch.forEach((c, j) => g.set(2 + j, y, c, l.line.co[j])); continue; }
      P.ch.forEach((c, j) => g.set(2 + j, y, c, P.co[j]));
      const n = l.keyT.filter((k) => k <= lt).length;
      g.text(2 + P.ch.length, y, l.cmd.slice(0, n), "0");
      if (i === vis.length - 1 || n < l.cmd.length) { cx = 2 + P.ch.length + n; cy = y; }
    }
    if (cy >= 0 && Math.floor(lt * 2.5) % 2 === 0) g.set(cx, cy, "█", "0");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"test-runner-dots":()=>{
/* test-runner-dots: a test runner printing pass dots per file, one failure, then a summary. */
const { Grid, palette, rng }=lib_kit;

const meta = {
  slug: "test-runner-dots",
  name: "Test Suite Dots",
  category: "screens",
  note: "A test runner that prints a dot per passing test across files, flags a failure with a diff and ends in a coloured summary.",
  tags: ["tests", "terminal", "developer", "ci", "cli", "python"],
  cols: 84, rows: 28, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const FILES = [
  ["tests/test_auth.py", 18], ["tests/test_billing.py", 24], ["tests/test_cache.py", 11], ["tests/test_invoices.py", 31],
  ["tests/test_parser.py", 27], ["tests/test_queue.py", 14], ["tests/test_search.py", 22], ["tests/test_users.py", 19],
  ["tests/test_webhooks.py", 16],
];

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const r = rng(11);
  const total = FILES.reduce((a, f) => a + f[1], 0);
  // outcome per test
  const out = [];
  FILES.forEach(([, n], fi) => {
    const a = [];
    for (let i = 0; i < n; i++) a.push(fi === 3 && i === 17 ? "F" : r() < 0.03 ? "s" : r() < 0.01 ? "x" : ".");
    out.push(a);
  });
  const STEP = 0.028;
  const RUN = 1.0 + total * STEP + FILES.length * 0.1;
  const PERIOD = RUN + 7;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " ~/ledger-service ", "1");
    g.text(2, 1, "$ ", "2"); g.text(4, 1, "test -q --cov".slice(0, Math.floor(lt / 0.05)), "0");
    if (lt < 0.8) return g.frame();
    g.text(2, 2, "==================== test session starts ====================", "0");
    g.text(2, 3, "platform linux, runner 8.3.3, plugins: cov-5.0, xdist-3.6", "1");
    g.text(2, 4, `collected ${total} items`, "0");
    let done = 0, tt = 1.0;
    let y = 6;
    let failSeen = false, skipped = 0, passed = 0;
    for (let fi = 0; fi < FILES.length; fi++) {
      const [name, n] = FILES[fi];
      if (lt < tt) break;
      g.text(2, y, name, "0");
      let x = 2 + 26;
      for (let i = 0; i < n; i++) {
        if (lt < tt) break;
        const o = out[fi][i];
        g.set(x + i, y, o, o === "." ? "2" : o === "F" ? "5" : "9");
        if (o === "F") failSeen = true; else if (o === ".") passed++; else skipped++;
        done++; tt += STEP;
      }
      g.text(W - 9, y, `[${String(Math.round((done / total) * 100)).padStart(3)}%]`, failSeen ? "5" : "2");
      tt += 0.1; y++;
    }
    if (lt >= RUN) {
      y++;
      const k = lt - RUN;
      if (k > 0.3) {
        g.text(2, y++, "========================= FAILURES ==========================", "5");
        g.text(2, y++, "____________ test_invoice_total_rounds_half_even ____________", "5");
        if (k > 0.8) {
          g.text(4, y++, "def test_invoice_total_rounds_half_even():", "1");
          g.text(4, y, ">", "5"); g.text(8, y++, "assert invoice.total(lines) == Decimal(\"10.02\")", "0");
          g.text(2, y, "E", "5"); g.text(8, y++, "AssertionError: assert Decimal('10.03') == Decimal('10.02')", "5");
          g.text(2, y++, "tests/test_invoices.py:88: AssertionError", "1");
        }
      }
      if (k > 1.6) {
        y++;
        const s = ` 1 failed, ${passed} passed, ${skipped} skipped in 4.81s `;
        const pad = Math.floor((W - 4 - s.length) / 2);
        g.text(2, y, "=".repeat(pad), "5");
        g.text(2 + pad, y, " 1 failed", "5"); g.text(2 + pad + 9, y, `, ${passed} passed`, "2"); g.text(2 + pad + 9 + `, ${passed} passed`.length, y, `, ${skipped} skipped`, "9");
        const e = 2 + pad + s.length - " in 4.81s ".length;
        g.text(e, y, " in 4.81s ", "1");
        g.text(2 + pad + s.length, y, "=".repeat(W - 4 - pad - s.length), "5");
        y++;
        if (k > 2.2) { g.text(2, ++y, "$ ", "2"); if (Math.floor(lt * 3) % 2 === 0) g.set(4, y, "█", "0"); }
      }
    } else {
      const bw = 40, n = Math.round((done / total) * bw);
      g.text(2, H - 2, "█".repeat(n), failSeen ? "5" : "2"); g.text(2 + n, H - 2, "░".repeat(bw - n), "8");
      g.text(44, H - 2, `${done}/${total} tests`, "1");
    }
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"toast-stack":()=>{
/* toast-stack: notification toasts sliding into a corner, stacking and timing out. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "toast-stack",
  name: "Toast Stack",
  category: "screens",
  note: "Notification toasts slide into the corner of an app, stack up, count down and slide away.",
  tags: ["notification", "toast", "app", "dashboard", "alert"],
  cols: 80, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#21262d"]),
};

const TOASTS = [
  ["2", "✓", "Deployment complete", "api-gateway is live on prod-eu-1"],
  ["5", "✗", "Build failed", "3 type errors in billing.ts"],
  ["3", "•", "New comment", "Maya replied to your review"],
  ["4", "▲", "Disk usage at 87%", "volume /data on db-02"],
  ["2", "✓", "Payment received", "$480.00 from Northwind Ltd"],
  ["6", "↑", "Upload finished", "12 files, 284 MB to assets/"],
  ["3", "•", "Sync complete", "1,204 records from CRM"],
  ["4", "▲", "Certificate expiring", "api.example.dev in 6 days"],
];
const GAP = 1.5, LIFE = 5.6, N = TOASTS.length, PERIOD = N * GAP;
const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const page = (t) => {
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 1, "■ Console", "1"); g.text(W - 26, 1, "[ Search...      ]", "8");
    g.text(W - 6, 1, "kai", "1");
    g.hline(1, W - 2, 2, "─", "8");
    ["Overview", "Deployments", "Services", "Logs", "Billing", "Settings"].forEach((s, i) => g.text(2, 4 + i * 2, (i === 1 ? "▌ " : "  ") + s, i === 1 ? "0" : "7"));
    g.vline(16, 3, H - 2, "│", "8");
    g.text(19, 4, "Deployments", "0"); g.text(19, 5, "Recent releases across all environments", "7");
    for (let i = 0; i < 6; i++) {
      const y = 7 + i * 2;
      g.text(19, y, "●", i === 1 ? "5" : "7");
      g.text(21, y, ["api-gateway", "billing-svc", "web-app", "worker", "auth", "search"][i], "7");
      g.text(35, y, ["prod-eu-1", "staging", "prod-us-2", "prod-eu-1", "staging", "prod-us-1"][i], "8");
      g.text(47, y, "▒".repeat(8 + ((i * 5) % 9)), "9");
    }
  };
  return (t) => {
    g.clear();
    page(t);
    const lt = t % PERIOD;
    const items = [];
    for (let i = -N; i < N; i++) {
      const born = i * GAP, age = lt - born;
      if (age < 0 || age > LIFE + 0.5) continue;
      const enter = ease(age / 0.35), exit = ease((age - LIFE) / 0.4);
      items.push({ d: TOASTS[((i % N) + N) % N], age, enter, exit, pres: enter * (1 - exit) });
    }
    items.sort((a, b) => a.age - b.age); // newest first
    let stack = 0;
    for (const it of items) {
      const [c, icon, title, msg] = it.d;
      const tw = 36, th = 4;
      const slide = (1 - it.enter) * (tw + 4) + it.exit * (tw + 4);
      const x = Math.round(W - tw - 2 + slide), y = Math.round(H - 2 - th - stack);
      stack += th * it.pres;
      g.fill(x, y, tw, th, " ");
      g.box(x, y, tw, th, "round", "7");
      g.set(x + 2, y + 1, icon, c);
      g.text(x + 4, y + 1, fit(title, tw - 8), "0");
      g.text(x + tw - 3, y + 1, "×", "1");
      g.text(x + 4, y + 2, fit(msg, tw - 6), "1");
      const left = Math.max(0, 1 - it.age / LIFE), n = Math.round(left * (tw - 2));
      for (let k = 0; k < n; k++) g.set(x + 1 + k, y + th - 1, "━", c);
    }
    // toasts slide off-screen under the app frame: redraw its right edge on top
    g.fill(W - 1, 0, 1, H, " ");
    g.vline(W - 1, 1, H - 2, "│", "7"); g.set(W - 1, 0, "╮", "7"); g.set(W - 1, H - 1, "╯", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"twin-pane-commander":()=>{
/* twin-pane-commander: a retro two-pane file manager copying a folder across with a progress dialog. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "twin-pane-commander",
  name: "Twin Pane Commander",
  category: "screens",
  note: "A retro two-pane file manager where the cursor picks files, a copy dialog fills its progress bar and the files land in the other pane.",
  tags: ["retro", "dos", "file-manager", "terminal", "files", "nostalgia"],
  cols: 100, rows: 30, fps: 20,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#56d4dd", "#1f6feb"]),
};

const LEFT = [
  ["..", "UP--DIR", "", true], ["DRIVERS", "SUB-DIR", "03-14-26", true], ["GAMES", "SUB-DIR", "06-02-26", true], ["UTILS", "SUB-DIR", "01-09-26", true],
  ["AUTOEXEC.BAT", "512", "09-30-26"], ["CONFIG.SYS", "389", "09-30-26"], ["EDIT.COM", "69886", "04-09-94"],
  ["MOUSE.COM", "56408", "03-10-93"], ["ZIPPER.EXE", "41245", "02-01-93"], ["README.TXT", "8211", "10-17-26"],
  ["REPORT.DOC", "24576", "10-15-26"], ["SALES.XLS", "31744", "10-16-26"], ["BLOCKS.BAS", "12010", "07-22-95"],
];
const RIGHT0 = [["..", "UP--DIR", "", true], ["ARCHIVE", "SUB-DIR", "08-08-26", true], ["BUDGET.TXT", "2140", "10-01-26"], ["NOTES.TXT", "980", "10-12-26"]];
const PICK = [9, 10, 11];
const PERIOD = 15;

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const PW = W / 2;
  // cursor path in left pane
  const curAt = (lt) => {
    if (lt < 1) return 0;
    if (lt < 5.2) return Math.min(11, Math.floor((lt - 1) / 0.35));
    return 11;
  };
  const drawPane = (x0, title, rows, cur, active, marked, fresh) => {
    g.box(x0, 0, PW, H - 3, "double", "3");
    g.text(x0 + Math.floor(PW / 2 - title.length / 2) - 1, 0, " " + title + " ", active ? "9" : "a");
    g.text(x0 + 2, 1, "Name".padEnd(14), "9"); g.set(x0 + 16, 1, "│", "3");
    g.text(x0 + 18, 1, "Size".padStart(8), "9"); g.set(x0 + 27, 1, "│", "3");
    g.text(x0 + 29, 1, "Date", "9");
    for (let y = 1; y < H - 6; y++) { g.set(x0 + 16, y, "│", "3"); g.set(x0 + 27, y, "│", "3"); }
    rows.forEach(([n, s, d, dir], i) => {
      const y = 2 + i;
      if (y >= H - 6) return;
      const sel = active && i === cur;
      const mk = marked.includes(i);
      const c = sel ? "0" : mk ? "9" : fresh.includes(n) ? "2" : dir ? "0" : "a";
      if (sel) { g.set(x0 + 1, y, "▐", "b"); g.set(x0 + PW - 2, y, "▌", "b"); }
      g.text(x0 + 2, y, (dir ? n : n.split(".")[0]).padEnd(9) + (dir ? "" : (n.split(".")[1] || "").padEnd(4)), c);
      g.text(x0 + 18, y, s.padStart(8), c);
      g.text(x0 + 29, y, d, c);
      if (sel) for (let k = x0 + 2; k < x0 + PW - 2; k++) if (g.get(k, y) === " ") g.set(k, y, "░", "b");
    });
    g.hline(x0 + 1, x0 + PW - 2, H - 6, "─", "3");
    g.set(x0, H - 6, "╟", "3"); g.set(x0 + PW - 1, H - 6, "╢", "3");
    const r = rows[active ? cur : 0];
    g.text(x0 + 2, H - 5, r[0], "a");
  };
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const cur = curAt(lt);
    const marked = PICK.filter((i, k) => lt >= 3.9 + k * 0.35 + 0.1 && lt < 10.6);
    const copyP = Math.max(0, Math.min(1, (lt - 6.4) / 3.6));
    const right = RIGHT0.slice();
    const landed = PICK.filter((i, k) => copyP > (k + 1) / PICK.length - 0.01);
    landed.forEach((i) => right.push(LEFT[i]));
    const fresh = lt < 12.5 ? landed.map((i) => LEFT[i][0]) : [];
    const leftActive = lt < 11.5;
    drawPane(0, "C:\\", LEFT, cur, leftActive, marked, []);
    drawPane(PW, "A:\\BACKUP", right, Math.min(right.length - 1, 4 + Math.floor((lt - 11.5) / 0.5)), !leftActive, [], fresh);
    // command line
    g.text(0, H - 3, "C:\\>", "0");
    const cmdKeys = lt >= 5.6 && lt < 6.4 ? "copy" : "";
    g.text(4, H - 3, cmdKeys, "9");
    if (Math.floor(lt * 3) % 2 === 0) g.set(4 + cmdKeys.length, H - 3, "_", "0");
    // dialog
    if (lt >= 5.6 && lt < 10.6) {
      const bx = 24, by = 9, bw = 52, bh = 9;
      g.fill(bx, by, bw, bh, " ");
      g.box(bx, by, bw, bh, "double", "0");
      g.text(bx + 21, by, " Copy ", "9");
      if (lt < 6.4) {
        g.text(bx + 3, by + 2, "Copy 3 files to", "0");
        g.text(bx + 3, by + 3, "A:\\BACKUP\\" + "_".repeat(30), "a");
        g.text(bx + 12, by + 6, "[ Copy ]", "9"); g.text(bx + 30, by + 6, "[ Cancel ]", "1");
      } else {
        const fi = Math.min(PICK.length - 1, Math.floor(copyP * PICK.length));
        const fp = Math.min(1, copyP * PICK.length - fi);
        g.text(bx + 3, by + 2, "Copying the file", "0");
        g.text(bx + 3, by + 3, "C:\\" + LEFT[PICK[fi]][0], "9");
        g.text(bx + 3, by + 4, "to A:\\BACKUP\\" + LEFT[PICK[fi]][0], "9");
        const bw2 = bw - 14;
        const n1 = Math.round(fp * bw2), n2 = Math.round(copyP * bw2);
        g.text(bx + 3, by + 5, "█".repeat(n1), "a"); g.text(bx + 3 + n1, by + 5, "░".repeat(bw2 - n1), "8"); g.text(bx + bw - 9, by + 5, String(Math.round(fp * 100)).padStart(3) + "%", "0");
        g.text(bx + 3, by + 6, "█".repeat(n2), "2"); g.text(bx + 3 + n2, by + 6, "░".repeat(bw2 - n2), "8"); g.text(bx + bw - 9, by + 6, String(Math.round(copyP * 100)).padStart(3) + "%", "0");
        g.text(bx + 3, by + 7, `Total ${Math.round(copyP * 64531)} of 64531 bytes`, "1");
      }
    }
    // function keys
    const F = ["Help", "Menu", "View", "Edit", "Copy", "RenMov", "Mkdir", "Delete", "PullDn", "Quit"];
    let x = 0;
    F.forEach((n, i) => {
      const k = String(i + 1);
      g.text(x, H - 2, k, "0");
      g.text(x + k.length, H - 2, n.padEnd(8), i === 4 && lt >= 5.6 && lt < 6.4 ? "9" : "a");
      x += 10;
    });
    g.text(0, H - 1, `${marked.length ? marked.length + " files selected, 64,531 bytes" : "Bytes free: 1,412,096 on A:"}`, "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"upload-dropzone":()=>{
/* upload-dropzone: files dragged onto a drop zone, then uploading in parallel with progress bars and speeds. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "upload-dropzone",
  name: "Upload Dropzone",
  category: "screens",
  note: "A cursor drags a stack of files onto a drop zone that lights up, then each file uploads with its own progress bar.",
  tags: ["upload", "drag-and-drop", "progress", "files", "app", "loader"],
  cols: 72, rows: 24, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60"]),
};

const FILES = [
  ["site-photos.zip", 48.2, "6", 1.0], ["contract_v3.pdf", 2.4, "5", 2.6], ["hero-banner.png", 6.8, "3", 1.6],
  ["q3-figures.xlsx", 0.9, "2", 3.4], ["interview.mp4", 112.5, "4", 0.55],
];
const DRAG = 3.0, PERIOD = 15;
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2; };

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Upload files ", "0");
    g.text(W - 22, 0, " Project: Riverside ", "1");
    const dropped = lt >= DRAG;
    const zy = 2, zh = dropped ? 5 : 11;
    // drag phase: cursor with file stack travels from top-right into zone
    const p = ease(lt / (DRAG - 0.3));
    const cx = Math.round(56 - p * 26), cy = Math.round(-2 + p * 7);
    const over = !dropped && p > 0.75;
    const zc = over ? "3" : dropped ? "8" : "7";
    for (let x = 2; x < W - 2; x++) { g.set(x, zy, x % 2 ? "╌" : "─", zc); g.set(x, zy + zh - 1, x % 2 ? "╌" : "─", zc); }
    for (let y = zy; y < zy + zh; y++) { g.set(2, y, y % 2 ? "╎" : "│", zc); g.set(W - 3, y, y % 2 ? "╎" : "│", zc); }
    g.set(2, zy, "╭", zc); g.set(W - 3, zy, "╮", zc); g.set(2, zy + zh - 1, "╰", zc); g.set(W - 3, zy + zh - 1, "╯", zc);
    if (over) g.fill(3, zy + 1, W - 6, zh - 2, "░", "8");
    if (!dropped) {
      g.text(W / 2 - 1, zy + 3, "↑", over ? "3" : "1");
      g.text(W / 2 - 3, zy + 4, "──┴──", over ? "3" : "7");
      const m = over ? "Release to upload 5 files" : "Drag files here or browse";
      g.text(Math.round(W / 2 - m.length / 2), zy + 6, m, over ? "3" : "0");
      g.text(W / 2 - 13, zy + 8, "Up to 2 GB per file · any type", "7");
      // stack
      // dragged stack drawn as block-element cards so it layers cleanly over the zone border
      // clipped to the window interior: the stack slides in from under the title bar
      const put = (x, y, ch, c) => { if (x >= 1 && x <= W - 2 && y >= 1 && y <= H - 2) g.set(x, y, ch, c); };
      const puts = (x, y, s, c) => { for (let i = 0; i < s.length; i++) put(x + i, y, s[i], c); };
      for (let k = 2; k >= 0; k--) {
        const sx = cx + 2 + k, sy = cy + 1 - k, c = k === 0 ? "0" : "7";
        for (let j = 0; j < 3; j++) puts(sx, sy + j, " ".repeat(12), c);
        puts(sx, sy, "▛" + "▀".repeat(10) + "▜", c);
        put(sx, sy + 1, "▌", c); put(sx + 11, sy + 1, "▐", c);
        puts(sx, sy + 2, "▙" + "▄".repeat(10) + "▟", c);
      }
      puts(cx + 4, cy + 2, "5 files", "0");
      put(cx, cy, "▲", "0"); put(cx, cy + 1, "▌", "0");
      g.text(W - 8, H - 2, "0 of 5", "7");
      return g.frame();
    }
    g.text(W / 2 - 13, zy + 2, "↑ Drop more files or browse", "1");
    // list
    const ut = lt - DRAG;
    let done = 0, total = 0, sent = 0;
    FILES.forEach(([name, mb, c, rate], i) => {
      const y = 8 + i * 3;
      const st = i * 0.25;
      const pr = Math.max(0, Math.min(1, ((ut - st) * rate) / 6));
      total += mb; sent += mb * pr; if (pr >= 1) done++;
      g.text(3, y, "■", c); g.text(5, y, name, "0");
      const sz = mb >= 10 ? mb.toFixed(0) + " MB" : mb.toFixed(1) + " MB";
      g.text(26, y, (pr < 1 ? (mb * pr).toFixed(1) + " / " : "") + sz, "1");
      if (pr >= 1) g.text(W - 12, y, "✓ Done", "2");
      else if (pr > 0) g.text(W - 12, y, (rate * 1.7).toFixed(1) + " MB/s", "7");
      else g.text(W - 12, y, "Queued", "7");
      const bw = W - 12;
      const fx = Math.round(pr * bw);
      for (let k = 0; k < bw; k++) g.set(5 + k, y + 1, k < fx ? "━" : "─", k < fx ? (pr >= 1 ? "2" : "3") : "8");
      g.text(W - 6, y + 1, String(Math.round(pr * 100)).padStart(3) + "%", pr >= 1 ? "2" : "0");
    });
    g.text(3, H - 2, `${done} of 5 uploaded · ${sent.toFixed(0)} of ${total.toFixed(0)} MB`, done === 5 ? "2" : "1");
    g.text(W - 18, H - 2, done === 5 ? "All files ready" : "Cancel all", done === 5 ? "2" : "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"weather-city-widget":()=>{
/* weather-city-widget: a weather card that slides between cities, with live sky icons and hourly and weekly forecasts. */
const { Grid, palette, bigText }=lib_kit;

const meta = {
  slug: "weather-city-widget",
  name: "Weather City Widget",
  category: "screens",
  note: "A weather widget that slides from city to city, each with an animated sky icon, hourly temperatures and a five day outlook.",
  tags: ["weather", "widget", "forecast", "app", "dashboard"],
  cols: 66, rows: 22, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#a5d6ff"]),
};

// name, country, temp, cond, kind (0 sun,1 cloud,2 rain,3 snow), hi, lo, hourly, week
const CITIES = [
  ["Lisbon", "Portugal", 24, "Sunny", 0, 27, 18, [21, 22, 24, 25, 26, 25, 23, 21], [[0, 27], [0, 26], [1, 24], [2, 21], [0, 25]]],
  ["Oslo", "Norway", 6, "Light rain", 2, 8, 3, [4, 5, 6, 6, 7, 6, 5, 4], [[2, 8], [1, 9], [2, 7], [1, 10], [3, 2]]],
  ["Mumbai", "India", 31, "Partly cloudy", 1, 33, 26, [28, 29, 31, 32, 33, 32, 30, 29], [[1, 33], [2, 30], [2, 29], [1, 32], [0, 34]]],
  ["Reykjavik", "Iceland", -2, "Snow showers", 3, 0, -5, [-3, -2, -2, -1, 0, -1, -2, -4], [[3, 0], [3, -1], [1, 2], [1, 3], [3, -2]]],
];
const SEG = 5.5;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const MINI = ["○", "≈", "/", "*"];
const MC = ["9", "1", "3", "a"];

function icon(g, x, y, kind, t) {
  if (kind === 0) {
    const r = ["  \\  |  /  ", "   .---.   ", "-- (   ) --", "   '---'   ", "  /  |  \\  "];
    r.forEach((s, i) => g.text(x, y + i, s, i % 4 === 0 || i === 2 ? "4" : "9"));
    const a = Math.floor(t * 2) % 2;
    if (a) { g.set(x + 1, y + 2, " "); g.set(x + 9, y + 2, " "); }
    return;
  }
  const dx = Math.round(Math.sin(t * 0.8) * 1.5);
  if (kind === 1) g.text(x + 7, y, "\\ | /", "9"), g.text(x + 8, y + 1, ".-.", "9");
  g.text(x + 1 + dx, y + 1, "  .--.", "0");
  g.text(x + 1 + dx, y + 2, ".(    ).", "0");
  g.text(x + 1 + dx, y + 3, "(___.__)_)", "1");
  if (kind >= 2) for (let i = 0; i < 4; i++) {
    const yy = y + 4 + Math.floor((t * 6 + i * 1.7) % 2);
    g.set(x + 2 + i * 2 + dx, yy, kind === 2 ? "/" : "*", kind === 2 ? "3" : "0");
  }
}

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  return (t) => {
    g.clear();
    const lt = t % (SEG * CITIES.length);
    const ci = Math.floor(lt / SEG), f = lt % SEG;
    const off = f < 0.4 ? Math.round((1 - f / 0.4) ** 2 * 30) : 0;
    const c = CITIES[ci];
    const x0 = 3 + off;
    g.text(x0, 2, c[0], "0"); g.text(x0 + c[0].length + 1, 2, "· " + c[1], "1");
    icon(g, x0, 4, c[4], t);
    const tc = c[2] >= 25 ? "4" : c[2] <= 0 ? "a" : "0";
    const tx = x0 + 15;
    const w = bigText(g, tx, 4, String(Math.abs(c[2])), tc);
    if (c[2] < 0) g.text(tx - 2, 6, "-", tc);
    g.text(tx + w, 4, "°C", tc);
    g.text(tx, 10, c[3], "0");
    g.text(tx, 11, `H ${c[5]}°  L ${c[6]}°`, "1");
    g.text(W - 20 + off, 4, "Humidity  " + (40 + ci * 13) + "%", "1");
    g.text(W - 20 + off, 5, "Wind      " + (8 + ci * 5) + " km/h", "1");
    g.text(W - 20 + off, 6, "UV        " + [7, 1, 9, 0][ci], "1");
    g.text(W - 20 + off, 7, "Feels     " + (c[2] - 1) + "°", "1");
    // hourly
    g.hline(1 + off, W - 2, 13, "─", "8");
    const hs = c[7], mn = Math.min(...hs), mx = Math.max(...hs);
    hs.forEach((v, i) => {
      const x = 3 + i * 8 + off;
      const lvl = mx === mn ? 2 : Math.round(((v - mn) / (mx - mn)) * 3);
      g.text(x, 14, String(9 + i * 2).padStart(2, "0") + ":00", "7");
      g.set(x + 1, 15, "▁▂▄▆█"[lvl + 1], tc);
      g.text(x + 2, 15, v + "°", "0");
    });
    g.hline(1 + off, W - 2, 16, "─", "8");
    c[8].forEach(([k, hi], i) => {
      const x = 3 + i * 13 + off;
      g.text(x, 17, DAYS[i], "1");
      g.text(x + 4, 17, MINI[k], MC[k]);
      g.text(x + 6, 17, hi + "°", "0");
      const bar = Math.max(1, Math.min(8, Math.round((hi + 6) / 5)));
      for (let b = 0; b < bar; b++) g.set(x + b, 18, "━", hi > 25 ? "4" : hi < 3 ? "a" : "3");
    });
    g.box(0, 0, W, H, "round", "7");
    g.text(2, 0, " Weather ", "0");
    CITIES.forEach((_, i) => g.set(W / 2 - 4 + i * 2, H - 1, i === ci ? "●" : "○", i === ci ? "0" : "7"));
    g.text(W - 14, 0, " 14:0" + (ci + 2) + " local ", "1");
    g.text(3, H - 2, "Updated 2 min ago", "7");
    g.text(W - 18, H - 2, "← swipe cities →", "7");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"window-tiling-manager":()=>{
/* window-tiling-manager: a desktop where app windows open, snap and re-tile into splits and grids. */
const { Grid, palette }=lib_kit;

const meta = {
  slug: "window-tiling-manager",
  name: "Window Tiling Manager",
  category: "screens",
  note: "A desktop where windows open one by one and the tiling layout slides between halves, columns and a grid.",
  tags: ["desktop", "windows", "tiling", "layout", "os", "app"],
  cols: 96, rows: 30, fps: 24,
  palette: palette(["#e6edf3", "#8b949e", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#484f58", "#30363d", "#f2cc60", "#161b22"]),
};

const APPS = [
  ["Terminal", "2", ["$ npm run dev", "ready on :3000", "compiled in 412ms", "$ _"]],
  ["Editor", "3", ["fn main() {", "  let x = 42;", "  println!(x);", "}"]],
  ["Browser", "4", ["localhost:3000", "", "  Welcome back", "  [ Sign in ]"]],
  ["Notes", "9", ["Today", "- ship tiling", "- fix focus", "- coffee"]],
];
// layouts in fractions of desktop [x,y,w,h] per window count
const LAYOUTS = [
  { n: 1, r: [[0, 0, 1, 1]] },
  { n: 2, r: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] },
  { n: 3, r: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  { n: 4, r: [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]] },
  { n: 4, r: [[0, 0, 0.25, 1], [0.25, 0, 0.25, 1], [0.5, 0, 0.25, 1], [0.75, 0, 0.25, 1]] },
  { n: 4, r: [[0, 0, 0.6, 1], [0.6, 0, 0.4, 0.34], [0.6, 0.34, 0.4, 0.33], [0.6, 0.67, 0.4, 0.33]] },
];
const NAMES = ["Monocle", "Split", "Main + stack", "Grid", "Columns", "Wide main"];
const STEP = 2.2, ANIM = 0.45;
const ease = (v) => { v = Math.max(0, Math.min(1, v)); return 1 - (1 - v) ** 3; };

const makeArtwork = function create() {
  const g = new Grid(meta.cols, meta.rows);
  const W = meta.cols, H = meta.rows;
  const DX = 1, DY = 2, DW = W - 2, DH = H - 4;
  const PERIOD = LAYOUTS.length * STEP + 1.2;
  return (t) => {
    g.clear();
    const lt = t % PERIOD;
    const li = Math.min(LAYOUTS.length - 1, Math.floor(lt / STEP));
    const f = lt - li * STEP;
    const prev = LAYOUTS[Math.max(0, li - 1)], cur = LAYOUTS[li];
    const e = li === 0 ? 1 : ease(f / ANIM);
    // wallpaper
    for (let y = DY; y < DY + DH; y++) for (let x = DX; x < DX + DW; x++) if ((x * 3 + y * 7) % 11 === 0) g.set(x, y, "·", "8");
    // top bar
    g.fill(0, 0, W, 1, " ");
    g.text(1, 0, "◆ Workspace 1", "6");
    [1, 2, 3, 4].forEach((k) => g.text(17 + k * 3, 0, String(k), k === 1 ? "0" : "7"));
    g.text(W - 34, 0, "Layout: " + NAMES[li], "3");
    g.text(W - 7, 0, "14:0" + Math.floor(lt / 3) % 10, "1");
    const focus = (cur.n - 1 + Math.floor(f / 0.8)) % cur.n;
    for (let i = 0; i < cur.n; i++) {
      const a = prev.r[i] || [cur.r[i][0] + cur.r[i][2] / 2, cur.r[i][1] + cur.r[i][3] / 2, 0, 0];
      const b = cur.r[i];
      const r = a.map((v, k) => v + (b[k] - v) * e);
      const x = Math.round(DX + r[0] * DW), y = Math.round(DY + r[1] * DH);
      const w = Math.round(DX + (r[0] + r[2]) * DW) - x, h = Math.round(DY + (r[1] + r[3]) * DH) - y;
      if (w < 4 || h < 3) { if (w > 0 && h > 0) g.fill(x, y, Math.max(1, w), Math.max(1, h), "▒", APPS[i][1]); continue; }
      const gx = x + 0, gy = y, gw = w - 1, gh = h - 1;
      g.fill(gx, gy, gw, gh, " ");
      const isF = i === focus && e >= 1;
      g.box(gx, gy, gw, gh, isF ? "heavy" : "round", isF ? APPS[i][1] : "7");
      const title = " " + APPS[i][0] + " ";
      if (gw > title.length + 4) g.text(gx + 2, gy, title, isF ? "0" : "1");
      if (gw > 10) { g.set(gx + gw - 4, gy, "─", "7"); g.set(gx + gw - 3, gy, "×", isF ? "5" : "7"); }
      APPS[i][2].forEach((l, k) => {
        if (k + 1 < gh - 1) g.text(gx + 2, gy + 1 + k, l.slice(0, Math.max(0, gw - 4)), k === 0 ? APPS[i][1] : "1");
      });
    }
    // dock
    g.hline(0, W - 1, H - 2, "─", "8");
    APPS.forEach(([n, c], i) => {
      const x = W / 2 - 22 + i * 12;
      const open = i < cur.n;
      g.text(x, H - 1, n, open ? c : "7");
      if (open) g.set(x + Math.floor(n.length / 2), H - 2, "•", c);
    });
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
