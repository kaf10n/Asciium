// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"empty-access-denied":()=>{
/* empty-access-denied: a padlock's shackle snaps shut with a little jolt above a request access button. */
const { Grid, palette, clamp }=lib_kit;

const BODY = ["#9e6a03", "#bb8009", "#d29922", "#e3b341", "#f2cc60"];
const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", ...BODY, "#c9d1d9", "#6e7681", "#161b22"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-e body dark to light, f steel, g dark steel, h hole

const meta = {
  slug: "empty-access-denied",
  name: "Access Denied Padlock",
  category: "empty-states",
  note: "A brass padlock's shackle drops and snaps shut with a small jolt above a polite request access button.",
  tags: ["empty-state", "permissions", "403", "security", "app"],
  cols: 56, rows: 22, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const PERIOD = 5.5, SHUT = 1.4;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const lift = lt < SHUT ? 2 : lt < SHUT + 0.2 ? 2 * (1 - (lt - SHUT) / 0.2) : lt > PERIOD - 0.8 ? 2 * clamp((lt - (PERIOD - 0.8)) / 0.5) : 0;
    const a = lt - SHUT - 0.2;
    const jolt = a > 0 && a < 0.5 ? Math.round(Math.sin(a * 40) * Math.exp(-a * 6) * 1.6) : 0;
    const CX = 28 + jolt, BY = 9, BH = 6, BW = 17;
    // shackle: upper half ellipse plus two posts into the body
    const sy = 6 - Math.round(lift), RX = 5.2, RY = 3.6;
    for (let y = sy - 4; y < BY; y++) for (let x = CX - 8; x <= CX + 8; x++) {
      const dx = (x - CX) / RX;
      let on = false;
      if (y <= sy) { const d = Math.hypot(dx, (y - sy) / RY); on = d > 0.66 && d < 1.12; }
      else on = Math.abs(dx) > 0.66 && Math.abs(dx) < 1.12;
      if (on) S(x, y, "█", x < CX ? "f" : "g");
    }
    // body, lit from the top left
    for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
      const k = clamp(0.95 - j * 0.12 - i * 0.025);
      const ch = j === 0 ? "▄" : j === BH - 1 ? "▀" : "█";
      S(CX - 8 + i, BY + j, ch, "abcde"[Math.min(4, Math.floor(k * 5))]);
    }
    // keyhole
    S(CX, BY + 2, "●", "h"); S(CX, BY + 3, "█", "h"); S(CX - 1, BY + 3, "▗", "h"); S(CX + 1, BY + 3, "▖", "h");
    if (a > 0 && a < 0.7) g.text(CX + 10, BY - 1, "click", "2");
    mid(16, "You don't have access to this page", "0");
    mid(17, "Ask a workspace admin to give you the Editor role.", "1");
    const label = "Request access", bw = label.length + 4, bx = Math.floor((W - bw) / 2);
    g.box(bx, 18, bw, 3, "round", "5"); g.text(bx + 2, 19, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-all-caught-up":()=>{
/* empty-all-caught-up: a ring and a checkmark draw themselves, pop a small burst, then rewind. */
const { Grid, palette, clamp, TAU }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#2ea043", "#1b4721"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a deep green, b darkest green

const meta = {
  slug: "empty-all-caught-up",
  name: "All Caught Up Check",
  category: "empty-states",
  note: "A green ring and checkmark draw themselves stroke by stroke, pop a little burst and rewind.",
  tags: ["empty-state", "notifications", "success", "inbox", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const PERIOD = 6;
const CHECK = [[-4.5, 0], [-1.2, 2], [5, -2.2]];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < 13) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const CX = 28, CY = 6.5, RX = 10, RY = 4.4;
  const segLen = CHECK.slice(1).map((p, i) => Math.hypot(p[0] - CHECK[i][0], (p[1] - CHECK[i][1]) * 2));
  const total = segLen[0] + segLen[1];
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const out = ease((lt - 5.2) / 0.7);
    const ring = ease(lt / 1.0) * (1 - out);
    const tick = ease((lt - 1.0) / 0.7) * (1 - out);
    // ring, drawn clockwise from the top
    for (let y = 1; y < 13; y++) for (let x = CX - 13; x <= CX + 13; x++) {
      const dx = (x - CX) / RX, dy = (y - CY) / RY, d = Math.hypot(dx, dy);
      if (d < 0.78 || d > 1.16) continue;
      const a = ((Math.atan2(dx, -dy) / TAU) + 1) % 1;
      if (a > ring) { if (ring < 0.999) S(x, y, "·", "3"); continue; }
      S(x, y, d > 1.02 ? "▓" : "█", d > 1.02 ? "a" : "4");
    }
    // checkmark
    let rem = tick * total;
    for (let s = 0; s < 2 && rem > 0; s++) {
      const [ax, ay] = CHECK[s], [bx, by] = CHECK[s + 1];
      const f = Math.min(1, rem / segLen[s]); rem -= segLen[s];
      const steps = 24;
      for (let i = 0; i <= steps * f; i++) {
        const u = i / steps, x = CX + ax + (bx - ax) * u, y = CY + ay + (by - ay) * u;
        S(x, y, "█", "0"); S(x + 1, y, "█", "0");
      }
    }
    // burst of dots flying out of the ring
    const b = (lt - 1.7) / 1.3;
    if (b > 0 && b < 1) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + 0.26, r = 1.15 + ease(b) * 0.55;
      S(CX + Math.sin(a) * RX * r, CY - Math.cos(a) * RY * r, b < 0.5 ? "•" : "·", k % 3 === 0 ? "9" : k % 3 === 1 ? "4" : "5");
    }
    mid(14, "You're all caught up", "0");
    mid(15, "No new notifications since 09:41.", "1");
    mid(17, "View earlier activity →", "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-broken-link-cloud":()=>{
/* empty-broken-link-cloud: a drifting cloud above a chain link that has snapped in two, with chips falling from the break. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#cfe3ff", "#a5c8f5", "#6f9ed8", "#3f6fae"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-d cloud light to dark

const meta = {
  slug: "empty-broken-link-cloud",
  name: "Broken Link Cloud",
  category: "empty-states",
  note: "A cloud drifts above a chain link that has snapped in two, the halves swinging apart as chips fall from the break.",
  tags: ["empty-state", "offline", "cloud", "error", "network"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const PUFFS = [[-6, 5.6, 4.6], [0, 4.6, 5.6], [6.5, 5.8, 4.2], [-2, 6, 6]];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    // cloud drifting a little left and right
    const cx = 28 + Math.sin(t * 0.45) * 2.5;
    for (let y = 1; y <= 8; y++) for (let x = Math.floor(cx - 14); x <= cx + 14; x++) {
      let inside = false;
      for (const [ox, oy, r] of PUFFS) if (Math.hypot((x - cx - ox) / r, (y - oy) * 2 / r) < 1) { inside = true; break; }
      if (!inside || y > 8) continue;
      const k = clamp((y - 2) / 6.5);
      S(x, y, y === 8 ? "▀" : "█", "abcd"[Math.min(3, Math.floor(k * 4))]);
    }
    // the snapped link: halves swing apart and back
    const gap = 3 + Math.round((0.5 + 0.5 * Math.sin(t * 1.3)) * 3);
    const LY = 10, lx = 28 - Math.floor(gap / 2) - 2 - 7, rx = 28 + Math.ceil(gap / 2) + 2;
    const tilt = Math.round(Math.sin(t * 1.3) * 0.6);
    // dashed tether from the cloud down to the break
    for (let y = 9; y < LY + 1; y++) S(28, y, "┆", "2");
    // chips falling from the break
    for (let k = 0; k < 3; k++) {
      const a = (t * 0.8 + k / 3) % 1;
      S(28 + (k - 1) * 1, LY + 1 + a * 3.5, a < 0.5 ? "▪" : "·", a < 0.5 ? "6" : "2");
    }
    g.box(lx, LY, 7, 3, "round", "5"); g.text(lx + 7, LY + 1, "──", "5");
    g.set(lx + 9, LY + 1 + tilt, "╱", "6");
    g.set(rx - 3, LY + 1 - tilt, "╱", "6");
    g.text(rx - 2, LY + 1, "──", "5"); g.box(rx, LY, 7, 3, "round", "5");
    mid(14, "Can't reach the server", "0");
    mid(15, "The link to the cloud was interrupted.", "1");
    mid(17, "Try again  ·  Status page", "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-clipboard-copied":()=>{
/* empty-clipboard-copied: a pointer clicks copy on an invite link and the lines paste onto a clipboard with a copied pill. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#7d5230", "#a06c3f", "#c9d1d9", "#8b949e", "#f6f8fa", "#57606a"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a/b board, c/d clip, e paper, f ink

const meta = {
  slug: "empty-clipboard-copied",
  name: "Copied To Clipboard",
  category: "empty-states",
  note: "A pointer clicks copy on an invite link, the lines paste onto a clipboard and a small copied pill pops up.",
  tags: ["empty-state", "copy", "clipboard", "share", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const PERIOD = 6.5, CLICK = 1.1;
const LINES = [7, 5, 6, 3, 6, 4];
const BOXCH = "╭╮╰╯─│┬┴";

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const copied = lt >= CLICK && lt < PERIOD - 0.5;
    // clipboard
    const BX = 21, BW = 14;
    for (let y = 2; y <= 11; y++) for (let i = 0; i < BW; i++) S(BX + i, y, y === 11 ? "▀" : "█", i < 2 ? "b" : "a");
    for (let y = 3; y <= 10; y++) for (let i = 2; i < BW - 2; i++) S(BX + i, y, "█", "e");
    for (let i = 4; i < BW - 4; i++) { S(BX + i, 1, "▄", "c"); S(BX + i, 2, "█", i === 4 || i === BW - 5 ? "d" : "c"); }
    const shown = copied ? Math.floor(clamp((lt - CLICK) / 0.6) * LINES.length + 0.999) : 0;
    for (let k = 0; k < Math.min(shown, LINES.length); k++) for (let i = 0; i < LINES[k]; i++) S(BX + 3 + i, 4 + k, "▀", k === 0 ? "5" : "f");
    // copied pill pops beside the board
    if (copied && lt > CLICK + 0.15) {
      const lift = Math.round(1 - ease((lt - CLICK - 0.15) / 0.2));
      g.box(BX + BW + 3, 4 + lift, 12, 3, "round", "4");
      g.text(BX + BW + 5, 5 + lift, "✓ Copied", "4");
    }
    // link field with a copy button
    const FX = 5, FW = W - 10, FY = 13;
    g.box(FX, FY, FW, 3, "round", "2");
    g.text(FX + 2, FY + 1, fit("https://example.dev/invite/k7Qx2b", FW - 14), copied ? "5" : "0");
    g.set(FX + FW - 10, FY, "┬", "2"); g.set(FX + FW - 10, FY + 1, "│", "2"); g.set(FX + FW - 10, FY + 2, "┴", "2");
    const pressed = lt >= CLICK && lt < CLICK + 0.2;
    g.text(FX + FW - 8, FY + 1, copied ? "Copied" : " Copy ", pressed ? "0" : copied ? "4" : "5");
    // pointer glides to the button and clicks
    const m = ease((lt - 0.2) / 0.8), back = ease((lt - (PERIOD - 1.2)) / 0.7);
    const k = m * (1 - back), px = Math.round(49 + (FX + FW - 6 - 49) * k), py = Math.round(9 + (FY + 1 - 9) * k);
    const under = g.get(px, py);
    if (!BOXCH.includes(under) && py < H - 1 && py > 0) S(px, py, "↖", "0");
    mid(17, copied ? "Copied to clipboard" : "Share this invite link", "0");
    mid(18, "Anyone with the link can join as a viewer.", "1");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-cloud-saved":()=>{
/* empty-cloud-saved: an arrow rises into a cloud, a tick is cut into it and a last saved timer starts counting. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#d8ecff", "#b4d6fb", "#8cbcf2", "#5f97d9", "#0d1117", "#2ea043"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-d cloud light to dark, e cutout, f deep green

const meta = {
  slug: "empty-cloud-saved",
  name: "Saved To Cloud Tick",
  category: "empty-states",
  note: "An arrow rises into a soft cloud, a tick is cut into the cloud and a last saved timer starts counting.",
  tags: ["empty-state", "saved", "cloud", "sync", "success"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const PUFFS = [[-8, 6.8, 5.4], [-1, 5.2, 7.2], [7.5, 6.6, 5.6], [-3, 7.6, 8], [3, 7.6, 8]];
const ARROW = ["   █   ", "  ███  ", " █████ ", "███████", "  ███  ", "  ███  ", "  ███  "];
const CHECK = [[-4, 0], [-1.5, 2], [4.5, -2]];
const PERIOD = 8, IN = 1.0, TICK = 1.5;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const CX = 28;
  const segLen = [Math.hypot(2.5, 4), Math.hypot(6, 8)];
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const saved = lt >= TICK && lt < PERIOD - 0.4;
    // arrow rising into the cloud (drawn first, the cloud hides it)
    if (lt < IN + 0.1) {
      const top = 13 - (clamp(lt / IN) ** 0.7) * 9;
      ARROW.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") { const y = Math.round(top + r); if (y < 13) S(CX - 3 + i, y, row[i], "5"); } });
    }
    // cloud
    for (let y = 1; y <= 10; y++) for (let x = CX - 16; x <= CX + 16; x++) {
      let inside = false;
      for (const [ox, oy, r] of PUFFS) if (Math.hypot((x - CX - ox) / r, (y - oy) * 2 / r) < 1) { inside = true; break; }
      if (!inside) continue;
      const k = clamp((y - 1.5) / 8.5);
      S(x, y, y === 10 ? "▀" : "█", "abcd"[Math.min(3, Math.floor(k * 4))]);
    }
    // tick cut into the cloud
    if (lt >= IN) {
      let rem = clamp((lt - IN) / 0.45) * (segLen[0] + segLen[1]);
      if (lt > PERIOD - 0.4) rem = 0;
      for (let s = 0; s < 2 && rem > 0; s++) {
        const [ax, ay] = CHECK[s], [bx, by] = CHECK[s + 1];
        const f = Math.min(1, rem / segLen[s]); rem -= segLen[s];
        for (let i = 0; i <= 20 * f; i++) {
          const u = i / 20, x = CX + ax + (bx - ax) * u, y = 6.5 + ay + (by - ay) * u;
          S(x, y, "█", "e"); S(x + 1, y, "█", "e");
        }
      }
    }
    const secs = Math.floor(lt - TICK);
    mid(13, saved ? "All changes saved" : "Saving...", saved ? "0" : "1");
    const when = !saved ? "syncing 3 changes" : secs < 2 ? "Last saved just now" : `Last saved ${secs}s ago`;
    mid(14, when.padEnd(19), "1");
    mid(16, saved ? "✓ Synced to all your devices" : "· Do not close this tab", saved ? "4" : "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-cobweb-folder":()=>{
/* empty-cobweb-folder: an empty open folder under a corner cobweb, with a small spider bobbing on its thread. */
const { Grid, palette, TAU }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#7a4a12", "#b0701e", "#d9902f", "#f0b45a", "#6e7681"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-d folder dark to light, e web

const meta = {
  slug: "empty-cobweb-folder",
  name: "Cobweb Empty Folder",
  category: "empty-states",
  note: "An empty open folder sits under a corner cobweb while a small spider bobs up and down on its thread.",
  tags: ["empty-state", "files", "folder", "onboarding", "app"],
  cols: 56, rows: 20, fps: 20,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const SPIDER = ["╲╲ ╱╱", "─(●)─", "╱╱ ╲╲"];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  // the web is static: radial threads from the top right corner plus three arcs
  const web = [];
  const OX = W - 2, OY = 1;
  const angs = [0.06, 0.45, 0.85, 1.25];
  for (const a of angs) for (let r = 0; r < 17; r += 0.5) {
    const x = OX - Math.cos(a) * r, y = OY + Math.sin(a) * r * 0.5;
    web.push([x, y, a < 0.3 ? "─" : "╱"]);
  }
  for (const R of [5, 10, 15]) for (let a = 0.06; a <= 1.25; a += 0.05) web.push([OX - Math.cos(a) * R, OY + Math.sin(a) * R * 0.5, "·"]);
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    for (const [x, y, c] of web) S(x, y, c, c === "·" ? "1" : "e");
    // folder: back panel with tab, then the front panel
    const FX = 14, FW = 26;
    for (let i = 0; i < 9; i++) S(FX + i, 3, "▄", "b");
    for (let y = 4; y <= 11; y++) for (let i = 0; i < FW; i++) S(FX + i, y, "█", y < 6 ? "a" : "b");
    for (let i = 0; i < FW; i++) { S(FX + i, 6, "▄", "d"); for (let y = 7; y <= 11; y++) S(FX + i, y, "█", y < 9 ? "c" : "b"); }
    for (let i = 0; i < FW; i++) S(FX + i, 12, "▀", "a");
    g.text(FX + 9, 9, " 0 items ", "0");
    // spider on its thread
    const sy = 6 + 2.4 * (1 + Math.sin(t * 1.1)) + 0.5 * Math.sin(t * 2.7);
    const sx = 46 + Math.sin(t * 0.7) * 0.6;
    for (let y = 2; y < sy - 1; y++) S(46, y, "│", "2");
    SPIDER.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") S(sx - 2 + i, sy - 1 + r, row[i], row[i] === "●" ? "0" : "1"); });
    mid(14, "Nothing here yet", "0");
    mid(15, "Create your first project to get started.", "1");
    const label = "+ New project", bw = label.length + 4, bx = Math.floor((W - bw) / 2);
    g.box(bx, 16, bw, 3, "round", "5"); g.text(bx + 2, 17, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-construction-crane":()=>{
/* empty-construction-crane: a tower crane trolleys bricks from a pile onto a growing wall, an under construction state. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#d29922", "#9e6a03", "#c2553a", "#8f3a26", "#6e7681"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a amber, b dark amber, c brick, d dark brick, e steel

const meta = {
  slug: "empty-construction-crane",
  name: "Construction Crane Panel",
  category: "empty-states",
  note: "A tower crane trolleys bricks one at a time from a pile onto a growing wall, an under construction state.",
  tags: ["empty-state", "construction", "coming-soon", "wip", "website"],
  cols: 60, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const P = 7, PICK = 22, DROP = 40, GROUND = 13, TOPY = 5;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const T = (x, y, s, co) => { for (let i = 0; i < s.length; i++) S(x + i, y, s[i], co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const brick = (x, y) => T(x, y, "▓▓▓▓", "c");
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const cyc = Math.floor(t / P), lt = t - cyc * P;
    const laid = cyc % 5;
    const stackTop = GROUND - 1 - laid;
    // phases: lower, lift, travel, lower, lift, return
    let x, y, carry;
    if (lt < 1) { x = PICK; y = TOPY + ease(lt) * (GROUND - 2 - TOPY); carry = false; }
    else if (lt < 2) { x = PICK; y = GROUND - 2 - ease(lt - 1) * (GROUND - 2 - TOPY); carry = true; }
    else if (lt < 3.6) { x = PICK + ease((lt - 2) / 1.6) * (DROP - PICK); y = TOPY; carry = true; }
    else if (lt < 4.6) { x = DROP; y = TOPY + ease(lt - 3.6) * (stackTop - 1 - TOPY); carry = true; }
    else if (lt < 5.4) { x = DROP; y = stackTop - 1 - ease((lt - 4.6) / 0.8) * (stackTop - 1 - TOPY); carry = false; }
    else { x = DROP - ease((lt - 5.4) / 1.6) * (DROP - PICK); y = TOPY; carry = false; }
    const placed = laid + (lt >= 4.6 ? 1 : 0);
    // ground, pile and wall
    for (let i = 2; i < W - 2; i++) S(i, GROUND, "▀", Math.floor(i / 3) % 2 ? "b" : "3");
    brick(PICK - 7, GROUND - 1); brick(PICK + 3, GROUND - 1); brick(PICK - 5, GROUND - 2);
    if (lt < 1) brick(PICK - 2, GROUND - 1);
    for (let k = 0; k < Math.min(5, placed); k++) brick(DROP - 2, GROUND - 1 - k);
    // mast and jib
    const MX = 12;
    for (let yy = 3; yy < GROUND; yy++) { S(MX - 1, yy, "│", "a"); S(MX + 1, yy, "│", "a"); S(MX, yy, yy % 2 ? "╳" : "─", "b"); }
    S(MX, 1, "▲", "a");
    for (let i = 4; i <= 48; i++) S(i, 2, "═", "a");
    for (let i = MX + 2; i <= 48; i++) S(i, 3, i % 2 ? "╲" : "╱", "b");
    T(4, 3, "████", "e"); T(4, 4, "████", "e");
    T(MX - 2, 3, "▐█▌", "9"); T(MX - 1, 4, "▀", "9");
    // trolley, cable, hook and load
    const tx = Math.round(x), hy = Math.round(y);
    T(tx - 1, 3, "▄█▄", "1");
    for (let yy = 4; yy < hy; yy++) S(tx, yy, "│", "2");
    S(tx, hy, "┘", "1");
    if (carry) brick(tx - 2, hy + 1);
    mid(15, "Under construction", "0");
    mid(16, "This section is being built. Check back soon.", "1");
    mid(18, "Follow updates →", "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-inbox-plane":()=>{
/* empty-inbox-plane: a paper plane loops over an empty inbox tray, leaving a dotted trail. */
const { Grid, palette, TAU }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#1f6feb", "#388bfd"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a deep blue, b mid blue

const meta = {
  slug: "empty-inbox-plane",
  name: "Empty Inbox Plane",
  category: "empty-states",
  note: "A paper plane loops a figure eight above an empty inbox tray, trailing a dotted line.",
  tags: ["empty-state", "inbox", "messages", "email", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const RIGHT = ["▀▄▄▄     ", " ▀█████▄▄", " ▄██▀▀▀  ", "▀▀       "];
const LEFT = RIGHT.map((r) => [...r].reverse().join(""));
const LAP = 7;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const path = (s) => [W / 2 + 18 * Math.sin(TAU * s), 4.2 + 1.8 * Math.sin(2 * TAU * s)];
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const s = t / LAP;
    // dotted trail
    for (let k = 1; k <= 26; k++) {
      if (k % 2) continue;
      const [x, y] = path(s - k * 0.008);
      S(x, y, k < 12 ? "•" : "·", k < 16 ? "1" : "2");
    }
    // tray
    const TW = 26, X0 = Math.floor((W - TW) / 2), Y0 = 8;
    S(X0 + 1, Y0, "╱", "1"); S(X0 + TW - 2, Y0, "╲", "1");
    S(X0, Y0 + 1, "╱", "1"); S(X0 + TW - 1, Y0 + 1, "╲", "1");
    for (let i = 0; i < TW; i++) {
      const notch = i >= 7 && i < TW - 7;
      S(X0 + i, Y0 + 2, notch ? (i === 7 || i === TW - 8 ? "▄" : " ") : "█", "b");
      S(X0 + i, Y0 + 3, "█", notch ? "a" : "b");
      S(X0 + i, Y0 + 4, "▀", "a");
    }
    g.text(X0 + 11, Y0 + 3, " 0 ", "0");
    // the plane, facing the way it flies
    const [px, py] = path(s), [qx] = path(s + 0.002);
    const spr = qx >= px ? RIGHT : LEFT;
    spr.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") S(px - 4 + i, py - 1 + r, row[i], r < 2 ? "0" : "1"); });
    mid(14, "Your inbox is empty", "0");
    mid(15, "New messages will land here.", "1");
    const label = "+ Compose", bw = label.length + 4, bx = Math.floor((W - bw) / 2);
    g.box(bx, 16, bw, 3, "round", "5");
    g.text(bx + 2, 17, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-no-results":()=>{
/* empty-no-results: a magnifier sweeps over empty result rows under a search box that found nothing. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#1c2128"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a deep

const meta = {
  slug: "empty-no-results",
  name: "No Search Results",
  category: "empty-states",
  note: "A magnifying glass sweeps over empty result rows beneath a search box that came up with nothing.",
  tags: ["empty-state", "search", "no-results", "app", "dashboard"],
  cols: 56, rows: 20, fps: 20,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const QUERY = "blue llama socks";
const PERIOD = 9;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    // search field, typing then holding, cleared at the end of the loop
    const n = lt < 1.6 ? Math.floor((lt / 1.6) * QUERY.length) : lt > PERIOD - 0.6 ? Math.floor(((PERIOD - lt) / 0.6) * QUERY.length) : QUERY.length;
    const FX = 9, FW = W - 18;
    g.box(FX, 1, FW, 3, "round", "2");
    g.text(FX + 2, 2, "○", "1"); g.set(FX + 3, 2, "╲", "1");
    const q = fit(QUERY.slice(0, n), FW - 18);
    g.text(FX + 5, 2, q, "0");
    if (Math.floor(t * 2.5) % 2 === 0) g.text(FX + 5 + q.length, 2, "▏", "5");
    if (lt > 1.8 && lt < PERIOD - 0.6) g.text(FX + FW - 12, 2, "0 results", "7");
    // placeholder rows that the lens passes over
    for (let r = 0; r < 4; r++) {
      const y = 6 + r * 2;
      g.text(12, y, "▪", "2");
      g.hline(14, 14 + 14 + ((r * 7) % 9), y, "─", "3");
      g.hline(36, 36 + 3 + ((r * 3) % 5), y, "─", "3");
    }
    // magnifier
    const cx = 28 + 11 * Math.sin(t * 0.8), cy = 9.1 + 0.9 * Math.sin(t * 1.6 + 0.6);
    const RX = 5.2, RY = 2.7;
    for (let y = Math.floor(cy - RY * 1.3); y <= Math.ceil(cy + RY * 1.3); y++) for (let x = Math.floor(cx - RX * 1.3); x <= Math.ceil(cx + RX * 1.3); x++) {
      const d = Math.hypot((x - cx) / RX, (y - cy) / RY);
      if (d < 0.74) S(x, y, " ", " ");
      else if (d < 1.2) S(x, y, d < 0.9 ? "▓" : "█", d < 0.95 ? "2" : "5");
    }
    S(cx, cy, "?", "6"); S(cx - 1, cy, " "); S(cx + 1, cy, " ");
    for (let i = 0; i < 5; i++) {
      const hx = cx + RX * 0.82 + i * 1.0, hy = cy + RY * 0.82 + i * 0.5;
      S(hx, hy, "█", i < 1 ? "1" : "6"); S(hx + 1, hy, "█", i < 1 ? "1" : "6");
    }
    // copy
    mid(15, `No results for "${QUERY}"`, "0");
    mid(16, "Try fewer words or check the spelling.", "1");
    mid(18, "Clear filters  ·  Browse all", "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-offline-plug":()=>{
/* empty-offline-plug: an unplugged cable dangles beside its socket, sparking now and then, while a retry timer counts down. */
const { Grid, palette }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#6e7681", "#c9d1d9", "#21262d"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a steel, b light steel, c deep

const meta = {
  slug: "empty-offline-plug",
  name: "Unplugged Offline Cable",
  category: "empty-states",
  note: "An unplugged cable sways beside its wall socket and throws the odd spark while a retry timer counts down.",
  tags: ["empty-state", "offline", "network", "error", "app"],
  cols: 60, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const PLUG = ["▄███▄", "█████══", "█████", "█████══", "▀███▀"];
const SOCK = ["▄██████", "▄▄█████", "███████", "▄▄█████", "▀██████"];
const RETRY = 6;
const hash = (n) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const CY = 6, SX = 37;
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    // plug sways on its cable
    const px = 20 + Math.round(Math.sin(t * 1.1) * 1.4), py = CY + Math.round(Math.sin(t * 1.7 + 0.5) * 0.8);
    // cable from the left edge with a sag down to the plug
    let prev = null;
    for (let x = 1; x < px; x++) {
      const u = (x - 1) / (px - 1);
      const y = Math.round(CY + 1 + (py - CY - 1) * u + Math.sin(u * Math.PI) * 2.5);
      if (prev !== null && prev !== y) for (let k = Math.min(prev, y); k <= Math.max(prev, y); k++) S(x - (y > prev ? 1 : 0), k, "█", "a");
      S(x, y, "█", "a");
      prev = y;
    }
    PLUG.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") S(px + i, py - 2 + r, row[i], row[i] === "═" ? "b" : "7"); });
    // wall socket and its cable to the right edge
    SOCK.forEach((row, r) => { for (let i = 0; i < row.length; i++) S(SX + i, CY - 2 + r, row[i], (r === 1 || r === 3) && i < 2 ? "c" : "a"); });
    for (let x = SX + 7; x < W - 1; x++) S(x, CY, "█", "2");
    for (let y = CY - 3; y <= CY + 3; y++) S(SX + 7, y, "▐", "2");
    // sparks in the gap, a few short bursts per second
    const tick = Math.floor(t * 7), on = hash(tick) < 0.4;
    if (on) {
      const gx0 = px + 8, gx1 = SX - 1;
      for (let k = 0; k < 4; k++) {
        const h = hash(tick * 13 + k);
        const x = gx0 + Math.floor(h * Math.max(1, gx1 - gx0 + 1)), y = CY - 1 + Math.floor(hash(tick * 7 + k * 3) * 3);
        S(x, y, "*'·+"[k], k % 2 ? "9" : "6");
      }
    }
    // copy, with a retry countdown in a fixed slot
    const left = RETRY - (t % RETRY);
    mid(12, "You're offline", "0");
    mid(13, "Check your connection. We'll keep trying.", "1");
    const msg = left > 1 ? `Retrying in ${String(Math.ceil(left - 1)).padStart(1)}s` : "Retrying now...";
    mid(14, msg.padEnd(15), left > 1 ? "2" : "6");
    const label = "Retry now", bw = label.length + 4, bx = Math.floor((W - bw) / 2);
    g.box(bx, 16, bw, 3, "round", "5"); g.text(bx + 2, 17, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-onboarding-flag":()=>{
/* empty-onboarding-flag: checkpoints tick up a hill path, then a flag drops onto the summit and waves. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#1b4721", "#26622d", "#2ea043", "#56c264", "#da3633", "#ff7b72", "#c9d1d9"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-d hill dark to light, e flag dark, f flag light, g pole

const meta = {
  slug: "empty-onboarding-flag",
  name: "Onboarding Flag Planted",
  category: "empty-states",
  note: "Checkpoints tick off one by one up a hill path, then a flag drops onto the summit, kicks up dust and waves.",
  tags: ["empty-state", "onboarding", "success", "milestone", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const PERIOD = 7.5, DROP = 1.7, UNFURL = 2.2;
const STEPS = [0.3, 0.6, 0.95, 1.3];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const CX = 28, CY = 14, RX = 21, RY = 6.2;
  const onHill = (a) => [CX - RX * Math.cos(a), CY - RY * Math.sin(a)];
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const reset = lt > PERIOD - 0.5;
    // hill
    for (let y = 7; y <= 13; y++) for (let x = CX - RX - 1; x <= CX + RX + 1; x++) {
      const d = Math.hypot((x - CX) / RX, (y - CY) / RY);
      if (d > 1) continue;
      const lit = clamp(0.9 - (x - CX + 8) / 40 - (y - 8) / 12);
      S(x, y, "█", "abcd"[Math.min(3, Math.floor(lit * 4))]);
    }
    // trail dots and checkpoints
    for (let a = 0.12; a < 1.45; a += 0.075) { const [x, y] = onHill(a); S(x, y + 1, "·", "0"); }
    STEPS.forEach((a, i) => {
      const [x, y] = onHill(a);
      const ok = !reset && lt > 0.3 + i * 0.35;
      S(x, y + 1, ok ? "✓" : "○", ok ? "0" : "1");
    });
    // pole drops, dust puffs, flag unfurls and waves
    const top = 2;
    const fall = reset ? -1 : clamp((lt - DROP) / 0.4);
    if (fall > 0) {
      const dy = Math.round((1 - fall * fall) * -8);
      for (let y = top; y <= 7; y++) S(CX, y + dy, "┃", "g");
      S(CX, top - 1 + dy, "●", "9");
      const w = Math.round(clamp((lt - UNFURL) / 0.6) * 11);
      for (let i = 1; i <= w; i++) {
        const wave = Math.sin(i * 0.7 - t * 6) * 0.55 * (i / 11);
        const shade = Math.cos(i * 0.7 - t * 6) > 0 ? "f" : "e";
        for (let r = 0; r < 3; r++) S(CX + i, top + r + dy + Math.round(wave), "█", shade);
      }
      const p = lt - DROP - 0.4;
      if (p > 0 && p < 0.8) for (let k = 0; k < 3; k++) {
        const d = 2 + p * 7 + k;
        S(CX - d, 7 - Math.round(p * 2), "·", "1"); S(CX + d, 7 - Math.round(p * 2), "·", "1");
      }
    }
    const done = lt > 0.3 + 3 * 0.35 && !reset ? 4 : reset ? 0 : STEPS.filter((_, i) => lt > 0.3 + i * 0.35).length;
    mid(15, done === 4 && lt > DROP ? "You're all set!" : "Finishing setup...", "0");
    mid(16, `Onboarding  ·  ${done} of 4 steps complete`, "1");
    mid(18, "Go to your dashboard →", "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-payment-failed":()=>{
/* empty-payment-failed: a card tries to pay, gets declined, gives a gentle shake and shows a red cross. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#da3633", "#56d4dd", "#1b4b5a"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a deep red, b teal, c deep teal

const meta = {
  slug: "empty-payment-failed",
  name: "Payment Declined Shake",
  category: "empty-states",
  note: "A bank card tries to pay, the charge is declined, the card gives a gentle shake and a red cross appears.",
  tags: ["empty-state", "payment", "error", "checkout", "billing"],
  cols: 60, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const PERIOD = 6, FAIL = 1.4;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const T = (x, y, s, co) => { for (let i = 0; i < s.length; i++) S(x + i, y, s[i], co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const card = (x, y, bad) => {
    const w = 25, h = 10, ec = bad ? "7" : "b";
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const edge = j === 0 || j === h - 1 || i === 0 || i === w - 1;
      const ch = j === 0 ? (i === 0 ? "╭" : i === w - 1 ? "╮" : "─") : j === h - 1 ? (i === 0 ? "╰" : i === w - 1 ? "╯" : "─") : edge ? "│" : (i * 3 + j) % 8 === 0 ? "·" : " ";
      S(x + i, y + j, ch, edge ? ec : "c");
    }
    T(x + 2, y + 1, "CREDIT", "1"); T(x + w - 6, y + 1, ")))", "1");
    T(x + 2, y + 3, "▄▄▄▄", "9"); T(x + 2, y + 4, "█▀▀█", "9");
    T(x + 2, y + 6, "•••• •••• •••• 0019", "0");
    T(x + 2, y + 8, "S. RIVERA", "1"); T(x + w - 7, y + 8, "11/27", "1");
  };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const bad = lt >= FAIL;
    const a = lt - FAIL;
    const dx = bad ? Math.sin(a * 34) * 2.2 * Math.exp(-a * 4.5) : 0;
    const BX = 44, BY = 6;
    if (bad) {
      const sc = Math.min(1, a / 0.2);
      const rx = 6.5 * sc, ry = 3.4 * sc;
      for (let y = BY - 4; y <= BY + 4; y++) for (let x = BX - 8; x <= BX + 8; x++) {
        const d = Math.hypot((x - BX) / rx, (y - BY) / ry);
        if (d < 1) S(x, y, d > 0.85 ? "▓" : "█", d > 0.85 ? "a" : "7");
      }
      if (sc >= 1) for (let i = -2; i <= 2; i++) { S(BX + i * 1.5, BY + i, "█", "0"); S(BX - i * 1.5, BY + i, "█", "0"); }
    } else {
      for (let k = 0; k < 3; k++) {
        const hop = Math.max(0, Math.sin(lt * 9 - k * 0.9));
        S(BX - 3 + k * 3, BY - Math.round(hop * 1.4), "●", "5");
      }
    }
    card(5 + Math.round(dx), 2, bad);
    if (bad) g.text(BX - 9, 12, "declined by issuer", "2");
    mid(14, bad ? "Payment declined" : "Processing payment...", bad ? "7" : "0");
    mid(15, bad ? "Your bank declined the charge. Try another card." : "Please keep this window open.", "1");
    const B1 = "Try again", B2 = "Use another card";
    const w1 = B1.length + 4, w2 = B2.length + 4, gap = 2, x1 = Math.floor((W - w1 - w2 - gap) / 2), x2 = x1 + w1 + gap;
    g.box(x1, 16, w1, 3, "round", bad ? "5" : "3"); g.text(x1 + 2, 17, B1, bad ? "5" : "2");
    g.box(x2, 16, w2, 3, "round", "3"); g.text(x2 + 2, 17, B2, bad ? "1" : "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-payment-success":()=>{
/* empty-payment-success: a card slides in, a processing spinner runs, then a green tick badge pops and the amount counts up. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#2ea043", "#a371f7", "#6e40c9"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a deep green, b violet, c deep violet

const meta = {
  slug: "empty-payment-success",
  name: "Payment Success Card",
  category: "empty-states",
  note: "A bank card slides in, a spinner processes the charge, then a green tick pops and the amount counts up.",
  tags: ["empty-state", "payment", "success", "checkout", "billing"],
  cols: 60, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const PERIOD = 7, OK = 1.9;
const CHECK = [[-3, 0], [-1, 1], [3, -1]];

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const T = (x, y, s, co) => { for (let i = 0; i < s.length; i++) S(x + i, y, s[i], co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const card = (x, y) => {
    const w = 25, h = 10;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const edge = j === 0 || j === h - 1 || i === 0 || i === w - 1;
      const ch = j === 0 ? (i === 0 ? "╭" : i === w - 1 ? "╮" : "─") : j === h - 1 ? (i === 0 ? "╰" : i === w - 1 ? "╯" : "─") : edge ? "│" : (i + j * 2) % 7 === 0 ? "·" : " ";
      S(x + i, y + j, ch, edge ? "b" : "c");
    }
    T(x + 2, y + 1, "DEBIT", "1"); T(x + w - 6, y + 1, ")))", "1");
    T(x + 2, y + 3, "▄▄▄▄", "9"); T(x + 2, y + 4, "█▀▀█", "9");
    T(x + 2, y + 6, "•••• •••• •••• 4242", "0");
    T(x + 2, y + 8, "S. RIVERA", "1"); T(x + w - 7, y + 8, "09/28", "1");
  };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const inn = ease(lt / 0.6), out = ease((lt - (PERIOD - 0.6)) / 0.6);
    const ok = lt >= OK && lt < PERIOD - 0.6;
    // badge or spinner on the right
    const BX = 44, BY = 6;
    if (ok) {
      const a = lt - OK, sc = a < 0.15 ? a / 0.15 * 1.15 : a < 0.3 ? 1.15 - (a - 0.15) / 0.15 * 0.15 : 1;
      const rx = 6.5 * sc, ry = 3.4 * sc;
      for (let y = BY - 4; y <= BY + 4; y++) for (let x = BX - 8; x <= BX + 8; x++) {
        const d = Math.hypot((x - BX) / rx, (y - BY) / ry);
        if (d < 1) S(x, y, d > 0.85 ? "▓" : "█", d > 0.85 ? "a" : "4");
      }
      if (sc >= 1) for (let s = 0; s < 2; s++) {
        const [ax, ay] = CHECK[s], [bx, by] = CHECK[s + 1];
        for (let i = 0; i <= 12; i++) { const u = i / 12; S(BX + ax + (bx - ax) * u, BY + ay + (by - ay) * u, "█", "0"); }
      }
    } else if (lt > 0.6 && lt < OK) {
      for (let k = 0; k < 3; k++) {
        const hop = Math.max(0, Math.sin(lt * 9 - k * 0.9));
        S(BX - 3 + k * 3, BY - Math.round(hop * 1.4), "●", "5");
      }
    }
    // card slides in from the left, out to the right
    card(Math.round(-25 + inn * 30 + out * 60), 2);
    const amt = ok ? Math.min(48, (lt - OK) / 0.6 * 48) : 0;
    const s = "$" + amt.toFixed(2).padStart(5, " ");
    if (ok) g.text(BX - Math.floor(s.length / 2), 12, s, "0");
    mid(14, ok ? "Payment successful" : "Processing payment...", ok ? "4" : "0");
    mid(15, ok ? "Receipt sent to sam@example.com" : "Please keep this window open.", "1");
    mid(17, ok ? "View receipt  ·  Done" : "Secured with 3-D check", ok ? "5" : "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-rate-limited":()=>{
/* empty-rate-limited: an hourglass drains while a "try again in 30s" countdown ticks down, then the retry button wakes up. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#d29922", "#9e6a03"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a amber, b dark amber

const meta = {
  slug: "empty-rate-limited",
  name: "Rate Limit Hourglass",
  category: "empty-states",
  note: "An hourglass drains grain by grain as a try again in 30 seconds countdown ticks down, then the retry button wakes up.",
  tags: ["empty-state", "rate-limit", "error", "api", "countdown"],
  cols: 62, rows: 18, fps: 20,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const WAIT = 30, READY = 3, PERIOD = WAIT + READY;
const HW = [5, 4, 3, 2, 1];
const CAP = HW.reduce((a, h) => a + 2 * h + 1, 0);

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const CX = 13, TOP = 2;
  // pour n cells of sand into the rows in order, each row centred
  const fillRows = (rows, n, co) => {
    for (const [y, hw] of rows) {
      const w = 2 * hw + 1;
      if (n <= 0) break;
      const k = Math.min(w, Math.round(n));
      const x0 = CX - Math.floor(k / 2);
      for (let i = 0; i < k; i++) g.set(x0 + i, y, k < w ? "▄" : "█", co);
      n -= w;
    }
  };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD, p = clamp(lt / WAIT), ready = lt >= WAIT;
    // frame of the glass
    g.hline(CX - 7, CX + 7, TOP, "▄", "b"); g.hline(CX - 7, CX + 7, TOP + 12, "▀", "b");
    HW.forEach((hw, r) => {
      g.set(CX - hw - 1, TOP + 1 + r, "╲", "1"); g.set(CX + hw + 1, TOP + 1 + r, "╱", "1");
      g.set(CX - hw - 1, TOP + 11 - r, "╱", "1"); g.set(CX + hw + 1, TOP + 11 - r, "╲", "1");
    });
    g.set(CX - 1, TOP + 6, ")", "1"); g.set(CX + 1, TOP + 6, "(", "1");
    for (let y = TOP + 1; y <= TOP + 11; y++) { g.set(CX - 7, y, "▐", "b"); g.set(CX + 7, y, "▌", "b"); }
    // sand: top drains from its upper rows, bottom piles up from the floor
    const top = HW.map((hw, r) => [TOP + 1 + r, hw]).reverse();
    const bottomRows = HW.map((hw, r) => [TOP + 11 - r, hw]);
    fillRows(top, (ready ? 0 : 1 - p) * CAP, "9");
    fillRows(bottomRows, (ready ? 1 : p) * CAP, "a");
    if (!ready) {
      g.set(CX, TOP + 6, "│", "9");
      const pile = TOP + 11 - Math.ceil(p * 5);
      for (let y = TOP + 7; y < pile; y++) g.set(CX, y, (Math.floor(t * 8) + y) % 2 ? "·" : "•", "9");
    }
    // copy on the right
    const X = 26, TW = W - X - 2;
    g.text(X, 3, fit("Too many requests", TW), "0");
    g.text(X, 4, fit("Limit: 60 requests a minute.", TW), "1");
    const secs = Math.max(0, Math.ceil(WAIT - lt));
    g.text(X, 6, ready ? "You can try again now.".padEnd(20) : `Try again in ${String(secs).padStart(2)}s`.padEnd(20), ready ? "4" : "6");
    const bw = TW - 5, n = Math.round(p * bw);
    g.text(X, 8, "█".repeat(n), ready ? "4" : "a"); g.text(X + n, 8, "░".repeat(bw - n), "3");
    g.text(X + bw + 1, 8, String(Math.round(p * 100)).padStart(3) + "%", "1");
    g.box(X, 10, 11, 3, "round", ready ? "5" : "3"); g.text(X + 2, 11, "Retry →", ready ? "5" : "2");
    g.text(X + 13, 11, "View limits", "2");
    g.text(X, 14, fit("HTTP 429  ·  resets every 60s", TW), "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-reconnecting":()=>{
/* empty-reconnecting: signal bars climb on each retry, drop when it fails, then all go green when the link is back. */
const { Grid, palette }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#1f6feb", "#2ea043"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a deep blue, b deep green

const meta = {
  slug: "empty-reconnecting",
  name: "Reconnecting Signal Bars",
  category: "empty-states",
  note: "Signal bars climb on each reconnect attempt, drop when it fails, and all turn green when the connection is back.",
  tags: ["empty-state", "network", "offline", "loader", "status"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const HEIGHTS = [2, 3, 5, 6, 8];
const TRY = 3, TRIES = 3, BACK = 2.8, PERIOD = TRY * TRIES + BACK;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const BW = 3, X0 = Math.floor((W - (HEIGHTS.length * (BW + 1) - 1)) / 2), BASE = 10;
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const attempt = Math.min(TRIES, Math.floor(lt / TRY) + 1);
    const at = lt - (attempt - 1) * TRY;
    const back = lt >= TRY * TRIES - 0.6;
    // how many bars are lit: climb, and on failed tries fall back down
    let lit;
    if (back) lit = 5;
    else if (at < 2.0) lit = Math.min(attempt + 1, Math.floor(at / 0.4) + 1);
    else lit = Math.max(0, Math.round((attempt + 1) * (1 - (at - 2.0) / 0.8)));
    HEIGHTS.forEach((h, i) => {
      const x = X0 + i * (BW + 1);
      for (let j = 0; j < h; j++) for (let k = 0; k < BW; k++) {
        const on = i < lit;
        g.set(x + k, BASE - j, on ? "█" : "░", on ? (back ? (j === h - 1 ? "4" : "b") : j === h - 1 ? "5" : "a") : "3");
      }
    });
    g.hline(X0 - 3, X0 + HEIGHTS.length * (BW + 1) + 1, BASE + 1, "▀", "3");
    if (!back && at >= 2.0) g.text(X0 + HEIGHTS.length * (BW + 1) + 1, 3, "✗", "7");
    if (back) g.text(X0 + HEIGHTS.length * (BW + 1) + 1, 3, "✓", "4");
    const dots = ".".repeat(1 + (Math.floor(t * 3) % 3)).padEnd(3);
    mid(13, back ? "Back online" : `Reconnecting${dots}`, back ? "4" : "0");
    mid(14, back ? "Your changes will sync in a moment." : `Attempt ${attempt} of 5  ·  looking for a network`, "1");
    mid(16, back ? "wifi: studio-5g  ·  signal strong" : "Working offline, nothing is lost", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-rocket-countdown":()=>{
/* empty-rocket-countdown: a rocket vents steam on its pad through a countdown, then lifts off, a feature coming soon state. */
const { Grid, palette, clamp, bigText }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#f6f8fa", "#c9d1d9", "#8b949e", "#ff7b72", "#ffa657", "#f2cc60", "#fff3c4", "#6e7681"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-c hull light to dark, d-g flame, h steel

const meta = {
  slug: "empty-rocket-countdown",
  name: "Coming Soon Rocket",
  category: "empty-states",
  note: "A small rocket vents steam on its pad through a ten second countdown, then lifts off on a column of flame.",
  tags: ["empty-state", "coming-soon", "launch", "countdown", "website"],
  cols: 60, rows: 18, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ROCKET = ["   ▲   ", "  ▟█▙  ", "  █●█  ", "  ███  ", "  ███  ", " ▟███▙ ", " ▀ ▀ ▀ "];
const COUNT = 10, FLY = 3, REST = 1, PERIOD = COUNT + FLY + REST;
const hash = (n) => { let h = Math.imul(n ^ 0x27d4eb2f, 0x165667b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca77); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const RX = 8, PAD = 15;
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const fly = lt - COUNT;
    const rise = fly > 0 ? 0.5 * 5 * fly * fly : 0;
    const ry = PAD - ROCKET.length - Math.round(rise);
    // smoke at the pad after ignition, steam puffs before it
    if (fly > -0.3 && fly < FLY) {
      const f = clamp((fly + 0.3) / 1.2);
      for (let k = 0; k < 14; k++) {
        const side = k % 2 ? 1 : -1, d = (1 + (k >> 1)) * 1.4 * f;
        S(RX + 3 + side * d, PAD - 1 - (k % 3 === 0 ? 1 : 0), d > 6 ? "░" : "▒", "b");
      }
    } else if (fly <= 0) {
      for (let k = 0; k < 3; k++) {
        const a = (lt * 0.9 + k / 3) % 1;
        S(RX - 1 - a * 5, PAD - 1 - a * 1.5, a < 0.5 ? "▒" : "░", a < 0.5 ? "b" : "c");
      }
    }
    // flame under the rocket while flying
    if (fly > -0.2 && ry + ROCKET.length < H - 1) {
      const len = 2 + Math.min(4, Math.floor(rise * 0.6));
      for (let j = 0; j < len; j++) for (let i = -1; i <= 1; i++) {
        if (j > 0 && Math.abs(i) === 1 && hash(Math.floor(t * 20) * 7 + j * 3 + i) < j / len) continue;
        S(RX + 3 + i, ry + ROCKET.length + j, j < 1 ? "█" : j < len - 1 ? "▓" : "░", "gfed"[Math.min(3, j)]);
      }
    }
    // tower and pad
    for (let y = 4; y < PAD; y++) S(RX + 9, y, "╫", "h");
    if (fly < 0) S(RX + 7, 8, "═", "h"), S(RX + 8, 8, "═", "h");
    for (let i = 2; i < 22; i++) S(i, PAD, "▀", i >= RX && i <= RX + 6 ? "1" : "3");
    // rocket
    ROCKET.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") S(RX + i, ry + r, row[i], row[i] === "●" ? "5" : row[i] === "▲" ? "7" : r >= 5 ? "7" : i < 3 ? "a" : "b"); });
    // copy on the right
    const X = 26, TW = W - X - 2;
    g.text(X, 2, fit("Coming soon", TW), "0");
    g.text(X, 3, fit("Smart folders are almost ready.", TW), "1");
    const secs = fly < 0 ? Math.ceil(COUNT - lt) : 0;
    g.text(X, 7, fly < 0 ? "T minus" : "Liftoff", fly < 0 ? "1" : "6");
    bigText(g, X + 9, 5, String(secs).padStart(2, "0"), fly < 0 ? "0" : "6");
    g.text(X, 11, fit("We'll email you the day it ships.", TW), "2");
    g.box(X, 13, 13, 3, "round", "5"); g.text(X + 2, 14, "Notify me", "5");
    g.text(X + 15, 14, "Read the plan", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-session-expired":()=>{
/* empty-session-expired: a sleepy wall clock with sweeping hands and drifting z's above a sign in again button. */
const { Grid, palette, TAU }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#a371f7", "#6e40c9", "#3b2e58"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a violet, b deep violet, c night

const meta = {
  slug: "empty-session-expired",
  name: "Session Expired Clock",
  category: "empty-states",
  note: "A sleepy wall clock sweeps its hands while little z's drift up from it, above a sign in again button.",
  tags: ["empty-state", "session", "auth", "timeout", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const CX = 26, CY = 6.5, RX = 9.5, RY = 4.7;
  const hand = (ang, len, co) => {
    for (let i = 0; i <= 20; i++) {
      const r = (i / 20) * len;
      S(CX + Math.sin(ang) * RX * r, CY - Math.cos(ang) * RY * r, "█", co);
    }
  };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    // face and rim
    for (let y = 1; y < 13; y++) for (let x = CX - 12; x <= CX + 12; x++) {
      const d = Math.hypot((x - CX) / RX, (y - CY) / RY);
      if (d < 0.86) S(x, y, " ");
      else if (d < 1.12) S(x, y, d > 1.0 ? "▓" : "█", d > 1.0 ? "b" : "a");
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU, r = 0.72;
      S(CX + Math.sin(a) * RX * r, CY - Math.cos(a) * RY * r, k % 3 === 0 ? "■" : "·", k % 3 === 0 ? "0" : "1");
    }
    // hands: minute sweeps a lap every 6 s, hour creeps
    hand((t / 6) * TAU, 0.6, "5");
    hand((t / 72) * TAU + 2.2, 0.4, "0");
    S(CX, CY, "●", "6");
    // z's drifting up and away
    for (let k = 0; k < 3; k++) {
      const a = (t / 2.4 + k / 3) % 1;
      const x = CX + 12 + a * 8 + Math.sin(a * 6 + k) * 0.8, y = CY - 1 - a * 5;
      S(x, y, a > 0.45 ? "Z" : "z", a > 0.75 ? "2" : a > 0.4 ? "1" : "0");
    }
    mid(14, "Your session expired", "0");
    mid(15, "You were signed out after 30 minutes away.", "1");
    const label = "Sign in again", bw = label.length + 4, bx = Math.floor((W - bw) / 2);
    g.box(bx, 16, bw, 3, "round", "5"); g.text(bx + 2, 17, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-smoking-server":()=>{
/* empty-smoking-server: a little server box with a dizzy face puffs smoke rings from its vent, a friendly server error. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#b1bac4", "#8b949e", "#6e7681", "#484f58", "#30363d", "#1f2428", "#ffb4a8"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-e smoke light to dark, f screen, g pale red

const meta = {
  slug: "empty-smoking-server",
  name: "Smoking Server Box",
  category: "empty-states",
  note: "A small server box with a dizzy face puffs smoke from its vent, a friendly something went wrong state.",
  tags: ["empty-state", "error", "500", "server", "app"],
  cols: 56, rows: 21, fps: 20,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const LIFE = 3.2, EVERY = 0.55, SH = "░▒▓█";

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const BX = 17, BY = 6, BW = 22, BH = 7, VX = BX + 15;
  const dens = new Float32Array(W * H);
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    // smoke: puffs leave the vent, rise, drift right and swell
    dens.fill(0);
    const n0 = Math.floor((t - LIFE) / EVERY);
    for (let n = n0; n <= Math.floor(t / EVERY); n++) {
      const age = t - n * EVERY;
      if (age < 0 || age > LIFE) continue;
      const u = age / LIFE;
      const cx = VX + u * 9 + Math.sin(n * 1.7 + age * 2) * 1.2, cy = BY - 0.6 - u * 5.2;
      const r = 1.0 + u * 2.6, a = (1 - u) * 1.1;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r * 2); x <= cx + r * 2; x++) {
        if (y < 1 || y >= BY || x < 1 || x >= W - 1) continue;
        const d = Math.hypot((x - cx) / 2, y - cy) / r;
        if (d < 1) dens[x + y * W] += a * (1 - d * d);
      }
    }
    for (let y = 1; y < BY; y++) for (let x = 1; x < W - 1; x++) {
      const v = dens[x + y * W];
      if (v < 0.12) continue;
      const k = clamp(v);
      g.set(x, y, SH[Math.min(3, Math.floor(k * 4))], "edcba"[Math.min(4, Math.floor(k * 5))]);
    }
    // the box
    g.fill(BX, BY, BW, BH, " ");
    g.box(BX, BY, BW, BH, "round", "1");
    g.fill(BX + 2, BY + 1, 9, 3, "█", "f");
    const blink = Math.floor(t * 1.3) % 5 === 0;
    g.text(BX + 3, BY + 2, blink ? "- _ -" : "x _ x", "7");
    for (let k = 0; k < 3; k++) g.text(VX - 2, BY + 1 + k, "≡≡≡≡", "2");
    const ledOn = Math.floor(t * 4) % 2 === 0;
    g.text(BX + 2, BY + 5, "●", ledOn ? "7" : "3"); g.text(BX + 4, BY + 5, "●", "3"); g.text(BX + 6, BY + 5, "●", "3");
    g.text(BX + 9, BY + 5, "SRV-02", "2");
    // feet
    g.text(BX + 2, BY + BH, "▀▀", "2"); g.text(BX + BW - 4, BY + BH, "▀▀", "2");
    mid(15, "Something went wrong on our side", "0");
    mid(16, "We've been alerted and are looking into it.", "1");
    const label = "Try again", bw = label.length + 4, bx = Math.floor((W - bw) / 2) - 6;
    g.box(bx, 17, bw, 3, "round", "5"); g.text(bx + 2, 18, label, "5");
    g.text(bx + bw + 2, 18, "Error 503 · ref 7f3c", "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-task-confetti":()=>{
/* empty-task-confetti: a checklist ticks itself off and confetti bursts out behind the card. */
const { Grid, palette, clamp, rng }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#56d4dd"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a teal

const meta = {
  slug: "empty-task-confetti",
  name: "Task Done Confetti",
  category: "empty-states",
  note: "A three item checklist ticks itself off and a burst of confetti rains down around the card.",
  tags: ["empty-state", "success", "tasks", "celebration", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ITEMS = ["Write the changelog", "Tag the release", "Notify the team"];
const TICKS = [0.6, 1.2, 1.8];
const PERIOD = 6.5, BURST = 2.0;
const BITS = "▪▫•◆▀▄";

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const r = rng(77);
  const conf = Array.from({ length: 110 }, () => ({
    x: 2 + r() * 52, v: 3.5 + r() * 4, spin: r() * 6, c: "456789a"[Math.floor(r() * 7)], d: r() * 1.6, sw: 0.6 + r() * 1.4,
  }));
  const CX = 13, CW = 30, CY = 2, CH = 7;
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const done = lt > PERIOD - 0.5 ? 0 : TICKS.filter((k) => lt >= k).length;
    // confetti, behind the card
    const tb = lt - BURST;
    if (tb > 0) for (const p of conf) {
      const tau = tb - p.d;
      if (tau <= 0) continue;
      const y = 1 + p.v * tau;
      if (y > H - 2) continue;
      S(p.x + Math.sin(tau * 3 + p.spin) * p.sw, y, BITS[Math.floor(tau * 5 + p.spin) % BITS.length], p.c);
    }
    // card
    g.fill(CX, CY, CW, CH, " ");
    g.box(CX, CY, CW, CH, "round", done === 3 ? "4" : "2");
    g.text(CX + 2, CY + 1, "Ship v2.4 release", "0");
    g.text(CX + CW - 7, CY + 1, `${done}/3`, done === 3 ? "4" : "1");
    ITEMS.forEach((s, i) => {
      const ok = i < done;
      g.text(CX + 2, CY + 3 + i, ok ? "[✓]" : "[ ]", ok ? "4" : "2");
      g.text(CX + 6, CY + 3 + i, fit(s, CW - 8), ok ? "1" : "0");
    });
    // progress
    const bw = CW, n = Math.round((done / 3) * bw);
    g.text(CX, 10, "━".repeat(n), "4"); g.text(CX + n, 10, "━".repeat(bw - n), "3");
    mid(13, done === 3 ? "Task complete!" : "Almost there", "0");
    mid(14, done === 3 ? "3 of 3 subtasks done, nice work" : `${done} of 3 subtasks done`, "1");
    const label = "Next task →", bw2 = label.length + 4, bx = Math.floor((W - bw2) / 2);
    g.fill(bx, 16, bw2, 3, " ");
    g.box(bx, 16, bw2, 3, "round", "5");
    g.text(bx + 2, 17, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-trash-lid":()=>{
/* empty-trash-lid: a crumpled page arcs into a bin, the lid swings shut with a bump and an undo timer drains. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#c9d1d9", "#8b949e", "#6e7681", "#3d444d", "#ffffff"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-d steel light to dark, e paper

const meta = {
  slug: "empty-trash-lid",
  name: "Trash Lid Closing",
  category: "empty-states",
  note: "A crumpled page arcs into a bin, the lid swings shut with a bump and an undo timer drains away.",
  tags: ["empty-state", "delete", "trash", "undo", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const PERIOD = 8, SHUT = 1.6, UNDO = 5;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const CX = 28, BT = 6, BB = 12;
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const open = lt < SHUT ? ease((lt - 0.1) / 0.4) * (1 - ease((lt - 1.35) / 0.25)) : 0;
    const bump = lt > SHUT && lt < SHUT + 0.15 ? 1 : 0;
    // paper ball arcs in (behind the bin body)
    const b = (lt - 0.5) / 0.8;
    if (b > 0 && b < 1) {
      const x = 8 + b * (CX - 8), y = 3 + (b - 0.35) * (b - 0.35) * 14 - 1.7;
      if (y < BT - 0.5 || x < CX - 7) {
        S(x, y, "▟", "e"); S(x + 1, y, "▙", "e"); S(x, y + 1, "▜", "e"); S(x + 1, y + 1, "▛", "e");
      }
    }
    // body, slightly tapered, with ribs
    for (let y = BT; y <= BB; y++) {
      const half = 6 - Math.floor((y - BT) / 4);
      for (let x = CX - half; x <= CX + half; x++) {
        const rib = (x - CX) % 3 === 0 && y > BT && y < BB;
        S(x, y + bump, rib ? "▐" : y === BB ? "▀" : "█", rib ? "d" : x < CX - 2 ? "a" : x > CX + 2 ? "c" : "b");
      }
    }
    // lid hinged on the right
    const ang = open * 0.7, hx = CX + 7, hy = BT - 1 + bump;
    for (let i = 0; i <= 15; i++) {
      const x = hx - Math.cos(ang) * i, y = hy - Math.sin(ang) * i * 0.4;
      S(x, y, "█", "b");
    }
    const mx = hx - Math.cos(ang) * 7.5, my = hy - Math.sin(ang) * 7.5 * 0.4;
    for (let k = -1; k <= 1; k++) S(mx + k - Math.sin(ang) * 1.2, my - Math.cos(ang) * 1, "▄", "a");
    // copy and undo timer
    const after = lt - SHUT, left = clamp(1 - after / UNDO);
    mid(13, lt < SHUT ? "Deleting..." : "Item deleted", "0");
    mid(14, `"draft-notes.md" was moved to the trash.`, "1");
    const live = after > 0 && after < UNDO;
    const secs = live ? Math.ceil(UNDO - after) : 0;
    const label = live ? `Undo (${secs}s)` : "Undo      ";
    const bw = 14, bx = 12;
    g.box(bx, 16, bw, 3, "round", live ? "5" : "3"); g.text(bx + 2, 17, label, live ? "5" : "2");
    const tw = 18, n = Math.round(left * tw);
    g.text(bx + bw + 2, 17, "━".repeat(n), "5"); g.text(bx + bw + 2 + n, 17, "━".repeat(tw - n), "3");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-upload-tray":()=>{
/* empty-upload-tray: a big arrow drops into a file tray, the tray bounces and a tick pops up. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#1f6feb", "#388bfd", "#0d419d"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a/b/c blues

const meta = {
  slug: "empty-upload-tray",
  name: "Upload Into Tray",
  category: "empty-states",
  note: "A big arrow drops into a file tray while the progress bar fills, then the tray bounces and a tick pops up.",
  tags: ["empty-state", "upload", "success", "files", "app"],
  cols: 56, rows: 20, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ARROW = ["  ███  ", "  ███  ", "  ███  ", "███████", " █████ ", "  ███  ", "   █   "];
const TICK = ["      ▄█", "█▄  ▄█▀ ", " ▀██▀   "];
const PERIOD = 5.5, FALL = 1.7;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const p = clamp(lt / FALL);
    const landed = lt >= FALL && lt < PERIOD - 0.4;
    const bounce = lt > FALL && lt < FALL + 0.18 ? 1 : 0;
    const TY = 7 + bounce, TX = 17, TW = 22;
    // arrow, falling with gravity, hidden behind the tray front
    const top = -2 + p * p * 11;
    if (lt < FALL + 0.1) ARROW.forEach((row, r) => {
      const y = Math.round(top + r);
      if (y >= TY + 1) return;
      for (let i = 0; i < row.length; i++) if (row[i] !== " ") S(25 + i, y, row[i], r < 3 ? "b" : "5");
    });
    // tray: open top, solid front
    S(TX, TY, "▗", "a"); S(TX + TW - 1, TY, "▖", "a");
    for (let i = 0; i < TW; i++) {
      S(TX + i, TY + 1, "█", "a");
      S(TX + i, TY + 2, "█", "c");
      S(TX + i, TY + 3, "▀", "c");
    }
    g.text(TX + 7, TY + 1, landed ? " 12 files " : " Uploads ", "0");
    // tick pops above the tray after landing
    if (landed) {
      const rise = Math.min(1, (lt - FALL) / 0.25);
      TICK.forEach((row, r) => { for (let i = 0; i < row.length; i++) if (row[i] !== " ") S(24 + i, 2 + r + Math.round(1 - rise), row[i], "4"); });
    }
    // progress
    const bw = 30, bx = 13, n = Math.round(p * bw);
    g.text(bx, 12, "█".repeat(n), landed ? "4" : "5"); g.text(bx + n, 12, "░".repeat(bw - n), "3");
    g.text(bx + bw + 1, 12, String(Math.round(p * 100)).padStart(3) + "%", "1");
    mid(14, landed ? "Upload complete" : "Uploading...", "0");
    mid(15, "q3-report.pdf and 11 more  ·  24.6 MB", "1");
    mid(17, landed ? "Open folder →" : "Cancel", landed ? "5" : "2");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
},
"empty-welcome-door":()=>{
/* empty-welcome-door: a front door swings open and warm light spills out across the floor, a first-run welcome. */
const { Grid, palette, clamp }=lib_kit;

const pal = palette(["#e6edf3", "#8b949e", "#484f58", "#30363d", "#7ee787", "#79c0ff", "#ffa657", "#ff7b72", "#d2a8ff", "#f2cc60", "#5c3a1e", "#7d5230", "#a06c3f", "#fff3c4", "#ffd97a", "#e8a33d", "#8a5a14", "#3a2a12"]);
// 0 text, 1 muted, 2 dim, 3 border, 4 green, 5 blue, 6 orange, 7 red, 8 purple, 9 yellow, a-c wood dark to light, d-h light bright to dim

const meta = {
  slug: "empty-welcome-door",
  name: "Welcome Door Opening",
  category: "empty-states",
  note: "A front door swings open and warm light spills out across the floor, a friendly first run welcome.",
  tags: ["empty-state", "welcome", "onboarding", "first-run", "hero"],
  cols: 56, rows: 23, fps: 24,
  palette: pal,
};

const fit = (s, w) => (s.length <= w ? s : s.slice(0, Math.max(0, w - 2)) + "..");
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const PERIOD = 6.5;

const makeArtwork = function create() {
  const W = meta.cols, H = meta.rows;
  const g = new Grid(W, H);
  const S = (x, y, c, co) => { x = Math.round(x); y = Math.round(y); if (x >= 1 && y >= 1 && x < W - 1 && y < H - 1) g.set(x, y, c, co); };
  const mid = (y, s, co) => { s = fit(s, W - 4); g.text(Math.floor((W - s.length) / 2), y, s, co); };
  const DX = 21, DW = 14, DY = 1, DH = 11, IX = DX + 1, IW = DW - 2, IY = DY + 1, IH = DH - 2;
  return (t) => {
    g.clear();
    g.box(0, 0, W, H, "round", "3");
    const lt = t % PERIOD;
    const o = ease((lt - 0.4) / 1.3) * (1 - ease((lt - 5.1) / 1.0)) * 0.78;
    // the room behind: warm light, brightest in the middle
    for (let j = 0; j < IH; j++) for (let i = 0; i < IW; i++) {
      const c = Math.abs(i + 0.5 - IW / 2) / (IW / 2) + (j > IH - 3 ? 0.5 : 0);
      S(IX + i, IY + j, "█", c < 0.45 ? "d" : c < 0.9 ? "e" : "f");
    }
    // spill on the floor, widening with distance
    const FY = DY + DH;
    g.hline(2, W - 3, FY, "▀", "3");
    for (let r = 0; r < 3; r++) {
      const half = (IW / 2 + r * 4) * o, cx = IX + IW / 2;
      for (let x = Math.round(cx - half); x < Math.round(cx + half); x++) S(x, FY + r, r === 0 ? "▀" : r === 1 ? "▒" : "░", r === 0 ? "e" : r === 1 ? "f" : "g");
    }
    // the door, hinged on the left, foreshortened as it opens
    const pw = Math.max(1, Math.round(IW * (1 - o)));
    for (let j = 0; j < IH; j++) for (let i = 0; i < pw; i++) {
      const inset = pw > 5 && i > 1 && i < pw - 2 && j > 0 && j < IH - 1 && j !== 4;
      S(IX + i, IY + j, inset ? "▓" : "█", o > 0.05 && i === pw - 1 ? "a" : inset ? "c" : "b");
    }
    if (pw > 2) S(IX + pw - 2, IY + 4, "●", "9");
    // frame on top
    g.box(DX, DY, DW, DH, "heavy", "c");
    // a welcome mat
    g.text(DX + 3, FY + 1, "▄▄▄▄▄▄▄▄", "7");
    mid(16, "Welcome aboard, Sam", "0");
    mid(17, "Let's set up your workspace in three quick steps.", "1");
    const label = "Get started →", bw = label.length + 4, bx = Math.floor((W - bw) / 2);
    g.box(bx, 19, bw, 3, "round", "5"); g.text(bx + 2, 20, label, "5");
    return g.frame();
  };
}

return {meta,create:makeArtwork};
}
};
