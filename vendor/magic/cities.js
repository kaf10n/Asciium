// ASCII Magic 1.1.0. See ../LICENSE and ../NOTICE.
import * as lib_kit from '../lib/kit.js';
import * as lib_image from '../lib/magic-image.js';
import * as lib_scene from '../lib/magic-scene.js';
export const factories={
"abu-simbel-colossi":()=>{
/* abu-simbel-colossi: four seated colossi carved into the cliff face in the morning sun, hand-built.
 * Painted once: the desert sky, the sandstone cliff, the four seated kings with their crowns and folded
 * hands, the dark doorway between them, the frieze above and the sand below. Each frame adds blowing
 * sand, visitors walking up to the door and a falcon circling. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, SAND = 3;
const FLOOR = 92;

const base = new Canvas();
base.sky([[0, "#5a9ad8"], [0.7, "#a8cce8"], [1, "#f0e4c8"]], SKY, 0, 30);
// the cliff face: sandstone, lit from the left
const cliffTop = (x) => 18 + fbm(x / 12, 2, 3, 4) * 8 + (x < 20 || x > 172 ? (Math.min(x, W - x) < 20 ? (20 - Math.min(x, W - x)) * 0.8 : 0) : 0);
for (let x = 0; x < W; x++) for (let y = Math.floor(cliffTop(x)); y < FLOOR; y++) {
  const n = fbm(x / 5, y / 5, 3, 6);
  base.put(x, y, mix(hex("#c8946a"), hex("#7a5038"), clamp(n * 0.6 + (y - 20) / 160)), ROCK); // the cliff, a step darker than the lit kings
}
// the frieze across the top
base.rect(18, 26, 175, 30, "#e8b888", ROCK);
for (let x = 20; x < 174; x += 4) base.rect(x, 26, x + 2, 28, "#c08a5a", ROCK);
// the four seated colossi: tall crown, striped head-dress with lappets over broad shoulders,
// hands on the knees, legs straight down to the throne's foot
const king = (cx) => {
  const lit = (x, x0, x1) => mix(hex("#ffe4b8"), hex("#9a5e40"), clamp((x - x0) / (x1 - x0) * 1.1));
  base.poly([[cx - 4, 34], [cx + 5, 34], [cx + 3, 26], [cx - 2, 26]], (x) => lit(x, cx - 4, cx + 5), ROCK);       // crown
  base.ellipse(cx + 0.5, 26, 2, 2.4, (x) => lit(x, cx - 2, cx + 3), ROCK);
  base.poly([[cx - 9, 46], [cx + 10, 46], [cx + 7, 34], [cx - 6, 34]], (x, y) => mix(lit(x, cx - 9, cx + 10), hex("#c48a5e"), (y % 2) * 0.25), ROCK); // head-dress, striped
  base.rect(cx - 4, 36, cx + 5, 46, (x) => lit(x, cx - 6, cx + 7), ROCK);                                        // the face
  base.rect(cx - 3, 39, cx - 1, 40, "#6a3e2a", ROCK); base.rect(cx + 2, 39, cx + 4, 40, "#6a3e2a", ROCK);      // eyes
  base.rect(cx, 41, cx + 1, 44, "#c48a5e", ROCK);                                                              // nose
  base.rect(cx, 46, cx + 1, 50, "#9a6040", ROCK);                                                              // beard
  base.rect(cx - 16, 46, cx + 17, 52, (x) => lit(x, cx - 16, cx + 17), ROCK);                                  // shoulders
  base.rect(cx - 11, 52, cx + 12, 66, (x) => lit(x, cx - 16, cx + 17), ROCK);                                  // chest
  for (const s of [-1, 1]) base.rect(cx + s * 13 - 2, 50, cx + s * 13 + 3, 68, (x) => lit(x, cx - 16, cx + 17), ROCK); // arms
  base.rect(cx - 15, 66, cx + 16, 71, (x) => lit(x, cx - 16, cx + 17), ROCK);                                  // knees and hands
  for (const s of [-1, 1]) base.rect(cx + s * 8 - 4, 71, cx + s * 8 + 5, FLOOR - 4, (x) => lit(x, cx - 16, cx + 17), ROCK); // shins
  base.rect(cx - 2, 71, cx + 3, FLOOR - 4, "#7a4a34", ROCK);                                                  // shadow between the legs
  base.rect(cx - 17, FLOOR - 4, cx + 18, FLOOR, "#b87e56", ROCK);                                              // the footing
};
for (const x of [30, 68, 126, 164]) king(x);
// the doorway between the inner pair, the falcon god above it
base.rect(90, 58, 105, FLOOR, "#2a1a14", ROCK);
base.rect(93, 44, 102, 56, "#d8a070", ROCK); base.ellipse(97.5, 46, 3, 2.5, "#c08a5a", ROCK);
// the sand
base.rect(0, FLOOR, W, H, (x, y) => mix(hex("#f8d8a8"), hex("#d0a070"), clamp((y - FLOOR) / 16 + noise2(x / 6, y / 2, 3) * 0.2)), SAND);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#1e1414", "#2a5a9a", "#e84a3a", "#fff0d0"] });

const meta = {
  slug: "abu-simbel-colossi",
  name: "Abu Simbel Colossi",
  category: "cities",
  note: "Four seated colossi carved into the sandstone cliff glow in the morning sun as visitors walk up to the dark doorway and sand blows across the forecourt.",
  tags: ["egypt", "abu-simbel", "temple", "statues", "desert", "landmark", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // sand blowing low across the forecourt
    for (let i = 0; i < 70; i++) {
      const r = Math.sin(i * 12.9898) * 43758.5453, u = r - Math.floor(r);
      const x = ((u * W + t * (14 + (i % 5) * 4)) % (W + 10)) - 5, y = FLOOR + 2 + (i % 12) + Math.sin(t * 2 + i) * 0.6;
      f.add(x, y, "#fff0d0", 0.55);
    }
    for (const [ph, c, y] of [[0.0, "#2a5a9a", 104], [0.3, "#e84a3a", 100], [0.62, "#ffffff", 106]]) {
      const x = across(t, 4, ph, W, 20);
      person(f, x, y, { body: c, step: Math.floor(t * 4 + ph * 10) });
    }
    // a falcon circling high
    const a = t * 0.4, fx = 150 + Math.cos(a) * 22, fy = 10 + Math.sin(a) * 4;
    f.add(fx, fy, "#1e1414", 1, SKY); f.add(fx - 1, fy - 1, "#1e1414", 1, SKY); f.add(fx + 1, fy - 1, "#1e1414", 1, SKY); f.add(fx - 2, fy, "#1e1414", 1, SKY); f.add(fx + 2, fy, "#1e1414", 1, SKY);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"acropolis-hill-dusk":()=>{
/* acropolis-hill-dusk: the temple on the rock above the city at dusk, floodlit gold, hand-built.
 * Painted once: the dusk sky and moon, the limestone rock and its walls, the temple's columns and
 * pediment, olive trees and the white town below. Each frame adds windows coming on, cars on the
 * avenue, swallows and drifting cloud. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, windows, across, flag, pine, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ROCK = 2, TEMPLE = 3, TOWN = 4;

const base = new Canvas();
base.sky([[0, "#3e4a7a"], [0.4, "#7a6a9a"], [0.7, "#d88a8a"], [1, "#f8b080"]], SKY, 0, 70);
base.ellipse(30, 18, 3.5, 3.5, "#fff6e0", SKY);
base.ellipse(31.5, 17, 3, 3.2, "#5a5a8a", SKY); // a crescent
// the rock: flat-topped, sheer sides, warm in the floodlight
const rockTop = (x) => (x < 46 || x > 150 ? 999 : 56 + Math.max(0, Math.abs(x - 98) - 38) * 0.9);
for (let x = 30; x < 170; x++) {
  const t0 = rockTop(x) === 999 ? 70 + Math.abs(x - 98) * 0.15 : rockTop(x);
  for (let y = Math.floor(t0); y < 86; y++) {
    const n = fbm(x / 4, y / 4, 3, 2), d = (y - t0) / 30;
    base.put(x, y, mix(mix(hex("#f0c890"), hex("#a8784e"), clamp(d + n * 0.4)), hex("#6a5a6a"), clamp((y - 74) / 12)), ROCK);
  }
}
base.rect(46, 52, 151, 56, (x, y) => mix(hex("#d8a870"), hex("#f4cc94"), noise2(x / 2, y, 3) * 0.6), ROCK); // walls
// the temple: stylobate, eight columns lit gold, entablature and pediment
const TX0 = 70, TX1 = 128, TB = 51, TT = 36;
base.rect(TX0 - 3, TB, TX1 + 3, TB + 2, "#ffe2a8", TEMPLE);
for (let i = 0; i < 8; i++) {
  const x = Math.round(lerp(TX0 + 1, TX1 - 3, i / 7));
  base.rect(x, TT + 4, x + 3, TB, (xx) => (xx === x ? hex("#ffeec4") : xx === x + 2 ? hex("#c89a62") : hex("#f6d49c")), TEMPLE);
}
base.rect(TX0 - 2, TT, TX1 + 2, TT + 4, (x, y) => (y === TT + 2 ? hex("#d8aa70") : hex("#ffe4ac")), TEMPLE);
base.poly([[TX0 - 3, TT], [TX1 + 3, TT], [99, TT - 7]], (x, y) => mix(hex("#ffe8b4"), hex("#d8a870"), clamp((TT - y) / 8)), TEMPLE);
base.rect(TX0 + 2, TT + 5, TX1 - 2, TB, (x, y) => (base.maskAt(x, y) === TEMPLE ? null : hex("#7a5a52")), TEMPLE); // the dark cella behind
// olive trees on the slopes and the white town at the foot
for (let x = 0; x < W; x++) for (let y = 70; y < 90; y++) if (base.maskAt(x, y) !== ROCK && fbm(x / 4, y / 3, 3, 13) > 0.55) base.put(x, y, mix(hex("#4a5a48"), hex("#2e3a36"), (y - 70) / 20), ROCK);
// the town: houses of every size stepping down the hill, back rows first, a few cypresses
const R = rng(7), HOUSES = [];
for (let row = 0; row < 4; row++) for (let x = -4; x < W; ) {
  const w = 5 + Math.floor(R() * 8), h = 3 + Math.floor(R() * 4), y = 84 + row * 5 + Math.floor(R() * 3);
  HOUSES.push({ x, y, w, h, roof: R() < 0.55 });
  x += w + Math.floor(R() * 3);
}
for (const { x, y, w, h, roof } of HOUSES) {
  base.rect(x, y - h, x + w, y + 1, (xx) => mix(hex("#eee2d0"), hex("#a8968e"), clamp((xx - x) / w * 0.9)), TOWN);
  if (roof) base.rect(x - 1, y - h - 1, x + w + 1, y - h + 1, (xx) => mix(hex("#d88a62"), hex("#8a4a3a"), clamp((xx - x) / w)), TOWN);
  else base.rect(x, y - h - 1, x + w, y - h, "#c8bcb0", TOWN);
}
for (const x of [12, 38, 71, 133, 162, 184]) pine(base, x, 84 + (x % 7), 9, "#2e3a32", TOWN);
base.rect(0, 101, W, H, "#4a4250", TOWN); // the avenue

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffd27a", "#3a2a2a", "#ffffff", "#ff6a4a", "#1c1a26", "#3a6ab8", "#f4f4f4"] });

const meta = {
  slug: "acropolis-hill-dusk",
  name: "Acropolis Hill Dusk",
  category: "cities",
  note: "The ancient temple on its rock glows gold above the white town at dusk, windows coming on below, cars on the avenue and swallows under a crescent moon.",
  tags: ["athens", "acropolis", "parthenon", "greece", "dusk", "landmark", "wonder", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.4, 0.3, 0.22, 1, "#c88aa0", 0.35], [0.9, 0.25, 0.4, 1.2, "#f2a890", 0.45]], SKY, 0.7);
    // windows across the town, more of them lit as the evening goes on (over 20 s, then reset)
    const on = 0.2 + ((t % 20) / 20) * 0.55;
    HOUSES.forEach(({ x, y, w, h }, i) => windows(f, x + 1, y - h + 1, x + w - 1, y, { lit: "#ffd27a", dark: "#9a8a84", gx: 3, gy: 2, on, seed: i }));
    // traffic on the avenue: headlights one way, tail lights the other
    for (let k = 0; k < 10; k++) {
      const dir = k % 2 ? 1 : -1, u = across(t, 18 + (k % 4) * 5, k / 10);
      const x = dir > 0 ? u : W - u, y = 103 + (k % 2) * 2, c = dir > 0 ? "#ffffff" : "#ff6a4a";
      f.put(x, y, c); f.put(x + 1, y, c); f.add(x + 2 * dir, y, c, 0.35);
    }
    // the flag on the rock's east end
    flag(f, t, 140, 38, 8, 5, "#3a6ab8", { c2: "#f4f4f4", pole: "#2a2228" });
    birds(f, t, { n: 7, y: 26, period: 12, c: "#1c1a26", only: SKY });
    birds(f, t, { n: 4, y: 14, period: 17, dir: 1, phase: 0.5, c: "#1c1a26", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"alhambra-hill-dusk":()=>{
/* alhambra-hill-dusk: the red fortress-palace along its wooded hill at dusk, snow peaks behind, hand-built.
 * Painted once: the dusk sky, the snowy sierra, the wooded hill, the long walls with square towers lit
 * warm by the last sun, and the dark cypresses. Each frame adds windows lighting, swifts, cloud and
 * the lights of the town below coming on. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, pine, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, HILL = 3, FORT = 4, TOWN = 5;

const base = new Canvas();
base.sky([[0, "#4a5a8a"], [0.5, "#a88aa8"], [0.8, "#f0a890"], [1, "#ffd0a0"]], SKY, 0, 56);
// the snowy sierra behind, pink in the last light
base.ridge({ base: 0.42, amp: 0.12, f: 3, seed: 5, top: "#fff0ec", bot: "#b8a8c4", depth: 10, m: MTN });
base.ridge({ base: 0.5, amp: 0.06, f: 4, seed: 11, top: "#9a8aa8", bot: "#7a6a90", depth: 10, m: MTN });
// the wooded hill the fortress stands along
const hillTop = (x) => 60 - Math.sin((x / W) * Math.PI) * 8 + fbm(x / 10, 1, 3, 4) * 3;
for (let x = 0; x < W; x++) for (let y = Math.floor(hillTop(x)); y < 92; y++) {
  const n = fbm(x / 4, y / 4, 3, 7);
  base.put(x, y, mix(mix(hex("#6a7a4a"), hex("#3a4a32"), clamp((y - hillTop(x)) / 30)), hex("#2a3a2a"), clamp(n - 0.5) * 1.6), HILL);
}
// the walls and towers, warm in the sun from the left
const R = rng(9);
const wallTop = (x) => hillTop(x) - 4;
for (let x = 14; x < 182; x++) {
  const y0 = wallTop(x);
  for (let y = Math.floor(y0); y < hillTop(x) + 4; y++) base.put(x, y, mix(hex("#ffc08a"), hex("#b0664e"), clamp((x - 14) / 168 * 0.7 + noise2(x / 2, y / 2, 3) * 0.15)), FORT);
  if (x % 3 === 0) base.put(x, y0 - 1, "#e89a6a", FORT); // merlons
}
for (const [x, w, h] of [[20, 9, 14], [44, 7, 9], [70, 12, 18], [96, 8, 11], [118, 14, 22], [146, 9, 13], [170, 8, 10]]) {
  const by = hillTop(x + w / 2) + 2;
  base.rect(x, by - h - 4, x + w, by, (xx) => mix(hex("#ffc896"), hex("#a85e48"), clamp((xx - x) / w * 1.1)), FORT);
  for (let xx = x; xx < x + w; xx += 2) base.put(xx, by - h - 5, "#e89a6a", FORT);
  base.rect(x + 2, by - h + 1, x + 3, by - h + 4, "#4a2a2a", FORT); if (w > 9) base.rect(x + w - 4, by - h + 1, x + w - 3, by - h + 4, "#4a2a2a", FORT);
}
// cypresses standing along the hill, then the town at the foot
for (let i = 0; i < 18; i++) { const x = 6 + i * 11 + Math.floor(R() * 5); pine(base, x, 92 - Math.floor(R() * 6), 12 + Math.floor(R() * 8), "#1e2e22", HILL); }
for (let x = 0; x < W; x++) for (let y = 92; y < H; y++) base.put(x, y, mix(hex("#c8a890"), hex("#7a6070"), clamp((y - 92) / 16 + fbm(x / 3, y / 2, 2, 3) * 0.4)), TOWN);
const LAMPS = Array.from({ length: 40 }, (_, i) => [Math.floor(R() * W), 93 + Math.floor(R() * 14), R()]);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffd27a", "#1e1a24", "#fff4e0"] });

const meta = {
  slug: "alhambra-hill-dusk",
  name: "Alhambra Hill Dusk",
  category: "cities",
  note: "The red fortress-palace runs along its wooded hill at dusk below the snowy sierra, cypresses dark against it as the town's lights come on and swifts wheel.",
  tags: ["granada", "alhambra", "spain", "fortress", "dusk", "landmark", "halftone", "mountains"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.3, 0.16, 1.1, "#f4b8a0", 0.4], [0.7, 0.26, 0.28, 1, "#b898b8", 0.35]], SKY, 0.7);
    // the town's lights coming on one by one over 20 s
    const on = (t % 20) / 20;
    for (const [x, y, r] of LAMPS) if (r < 0.2 + on * 0.8) f.put(x, y, "#ffd27a");
    birds(f, t, { n: 7, y: 20, period: 11, c: "#1e1a24", only: SKY, spread: 1.3 });
    birds(f, t, { n: 4, y: 30, period: 14, dir: 1, phase: 0.4, c: "#1e1a24", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"alpine-lake-village":()=>{
/* alpine-lake-village: a village of painted houses and a white spire on a still mountain lake, hand-built.
 * Painted once: the sky, steep wooded mountains plunging into the lake, the village of tall houses with
 * dark roofs along the shore, the church with its needle spire, all mirrored in the water. Each frame
 * adds a wooden boat rowing across with its ripples, swans, mist on the slopes and birds. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, VILL = 3, LAKE = 4;
const WL = 74;

const base = new Canvas();
base.sky([[0, "#7aa8d4"], [0.7, "#c8dcec"], [1, "#eef2f0"]], SKY, 0, 40);
// steep mountains: snowy far summit, dark forested near slopes
base.ridge({ base: 0.32, amp: 0.2, f: 2.2, seed: 6, top: "#f4f6f8", bot: "#9aa8b8", depth: 12, m: MTN });
for (let x = 0; x < W; x++) {
  const top = 20 + Math.pow(Math.abs(x - 100) / 100, 0.7) * -14 + 34 + fbm(x / 9, 2, 3, 3) * 10 - (x < 60 ? (60 - x) * 0.5 : 0);
  for (let y = Math.floor(top); y < WL; y++) {
    const n = fbm(x / 4, y / 4, 4, 8);
    base.put(x, y, mix(mix(hex("#6a8a6a"), hex("#2e4a36"), clamp((y - top) / 30)), hex("#1e3a2a"), clamp(n - 0.5) * 1.5), MTN);
  }
}
// the village along the shore: tall narrow houses, white and ochre and pink, dark steep roofs
const R = rng(8), COLS = ["#fffaf2", "#f4dcb0", "#f0c8b8", "#e8e4d8", "#f8e8a8"];
for (let x = 30; x < 170; ) {
  const w = 6 + Math.floor(R() * 5), h = 8 + Math.floor(R() * 8), y = WL - Math.floor(R() * 4) - (x < 70 ? (70 - x) * 0.25 : 0);
  const c = hex(COLS[Math.floor(R() * COLS.length)]);
  base.rect(x, y - h, x + w, WL + 1, (xx) => mix(c, hex("#8a8a90"), clamp((xx - x) / w * 0.5)), VILL);
  base.poly([[x - 1, y - h], [x + w + 1, y - h], [x + w / 2, y - h - 5]], (xx) => mix(hex("#5a4a48"), hex("#2a2428"), clamp((xx - x) / w)), VILL);
  for (let yy = y - h + 2; yy < WL - 2; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) base.put(xx, yy, "#4a4048", VILL);
  x += w + (R() < 0.2 ? 2 : 0);
}
// the church: white tower and needle spire
base.rect(118, 44, 125, WL - 6, (x) => mix(hex("#ffffff"), hex("#b8b8c0"), clamp((x - 118) / 7)), VILL);
base.poly([[117, 44], [126, 44], [121.5, 22]], (x) => mix(hex("#6a6a7a"), hex("#3a3a48"), clamp((x - 117) / 9)), VILL);
base.rect(120, 49, 123, 53, "#3a3040", VILL);
// the lake: a near-perfect mirror, a touch darker
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => mix(snap.get(x, 2 * WL - y - 1 + Math.round(Math.sin(y * 0.7 + x * 0.03) * 0.6)), hex("#2e4a5a"), clamp(0.3 + (y - WL) / 90)), LAKE);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#5a3a2a", "#1e1e28", "#e8eef0", "#f4f0e8"] });

const meta = {
  slug: "alpine-lake-village",
  name: "Alpine Lake Village",
  category: "cities",
  note: "Painted houses and a white needle spire line a still mountain lake, mirrored perfectly as a wooden boat rows across and swans glide by.",
  tags: ["hallstatt", "austria", "alps", "lake", "village", "reflection", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 36, y1: 58, c: "#f4f0e8", a: 0.45, speed: 0.04, scale: 26, cut: 0.5 });
    // a wooden boat rowing across, rings of ripples behind
    const x = across(t, 3.5, 0.2), y = 90, stroke = Math.sin(t * 2.2);
    for (let k = 1; k < 4; k++) { const r = ((t * 2 + k * 3) % 9) + 2; for (let a = 0; a < 20; a++) f.add(x - 8 - k * 3 + Math.cos(a) * r, y + Math.sin(a) * r * 0.25, "#e8eef0", 0.25 * (1 - r / 11), LAKE); }
    f.rect(x - 7, y - 1, x + 8, y + 1, "#5a3a2a"); f.put(x + 8, y - 2, "#5a3a2a");
    f.rect(x - 1, y - 5, x + 1, y - 1, "#e84a3a"); f.put(x, y - 6, "#f0d0b0");
    f.line(x - 1, y - 3, x - 6 - stroke * 2, y + 2, "#1e1e28", 1); f.line(x + 1, y - 3, x + 6 + stroke * 2, y + 2, "#1e1e28", 1);
    for (const [ph, yy] of [[0.5, 100], [0.58, 103]]) { const sx = across(t, 1.5, ph); f.rect(sx, yy - 1, sx + 4, yy + 1, "#ffffff"); f.rect(sx + 4, yy - 4, sx + 5, yy - 1, "#ffffff"); }
    birds(f, t, { n: 4, y: 14, period: 17, c: "#1e1e28", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"amsterdam-canal-bikes":()=>{
/* amsterdam-canal-bikes: gabled canal houses at golden hour with bicycles on the quay and a boat on the canal, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#7aa4cc", "#9cbcd8", "#c4cccc", "#e2c8a4", 6],
  ["#fff4d6", "#ffdc9a", 2],
  ["#7e3a2c", "#a8503c", "#c46a4c", 3],
  ["#5e3a2c", "#7a4e3a", 2],
  ["#b8884a", "#d4aa68", 2],
  ["#c4b496", "#ddd0b2", 2],
  ["#4a5868", "#6a7a8a", "#8a98a6", 3],
  ["#3a5444", "#567460", 2],
  ["#d6d2c6", "#b4b0a4", 2],
  ["#1c2028", "#2c3440", "#46505c", 3],
  ["#e8b060", "#c48a48", 2],
  ["#8a8478", "#ada596", "#c8c0ae", 3],
  ["#30586e", "#44708a", "#5e8aa4", "#7ea4b8", 4],
  ["#3a6a30", "#5a8a40", "#7aa650", 3],
  ["#b83a30", "#e0b040", "#3a6ab0", 3],
  ["#a4c4d4", 1],
]);

const meta = {
  slug: "amsterdam-canal-bikes", name: "Amsterdam Canal Bicycles", category: "cities",
  note: "A row of tall gabled canal houses glows at golden hour while cyclists ride along the quay and a glass-roofed boat glides down the canal.",
  tags: ["canal", "bicycles", "houses", "city", "boat", "halftone", "travel", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, HOUSE = 2, QUAY = 3, WATER = 4, TREE = 5;
const BASE = 64, WTOP = 82;

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind } = C;
  const SX = 172, SY = 13;
  // 1. sky: blue overhead, warm toward the low sun
  for (let y = 0; y < BASE; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#7aa4cc"], [0.6, "#9cbcd8"], [1, "#e2c8a4"]], y / 40);
    const d = Math.hypot(x - SX, y - SY);
    c = mix(c, hex("#e2c8a4"), clamp(1 - d / 40) ** 2 * 0.6);
    c = mix(c, hex("#ffdc9a"), clamp(1 - d / 14) ** 2 * 0.5);
    if (d < 3.8) c = d < 2.6 ? hex("#fff4d6") : hex("#ffdc9a");
    put(x, y, c, SKY);
  }
  // 2. the houses: tall and narrow, each with its own gable and colour
  const FAC = [["#a8503c", "#7e3a2c"], ["#d4aa68", "#b8884a"], ["#5e3a2c", "#5e3a2c"], ["#ddd0b2", "#c4b496"], ["#6a7a8a", "#4a5868"], ["#c46a4c", "#a8503c"], ["#567460", "#3a5444"], ["#7a4e3a", "#5e3a2c"]];
  const houses = [
    [0, 17, 30, "step"], [17, 19, 24, "neck"], [36, 16, 34, "bell"], [52, 21, 27, "step"], [73, 15, 22, "spout"], [88, 20, 30, "neck"],
    [108, 18, 26, "bell"], [126, 22, 33, "step"], [148, 15, 38, "spout"], [163, 19, 31, "neck"], [182, 14, 26, "step"],
  ];
  const WHITE = hex("#d6d2c6"), WHITE2 = hex("#b4b0a4"), GLASS = hex("#2c3440"), LIT = hex("#e8b060");
  houses.forEach(([x0, w, top, type], hi) => {
    const [fc, sc] = FAC[hi % FAC.length], face = hex(fc), side = hex(sc);
    const cx = x0 + w / 2;
    // gable outline: width of the facade at each row above `top`
    const gw = (y) => {
      const up = top - y; // rows above the cornice line
      if (up < 0) return w / 2;
      if (type === "step") { const step = Math.floor(up / 3); return w / 2 - step * (w / 8) - 0.5; }
      if (type === "neck") return up < 3 ? w / 2 - up * 1.6 : w / 4.5;
      if (type === "bell") return (w / 2) * Math.sqrt(clamp(1 - (up / 11) ** 2)) * (up < 2 ? 1 : 0.9);
      return Math.max(1.5, w / 2 - up * 1.1); // spout
    };
    const gh = type === "step" ? 12 : type === "neck" ? 11 : type === "bell" ? 10 : 7;
    for (let y = top - gh; y < BASE; y++) {
      const half = gw(y);
      if (half <= 0.5) continue;
      for (let x = Math.ceil(cx - half); x < cx + half; x++) {
        if (x < 0 || x >= W) continue;
        let c = x > cx + half - 2 ? side : face;
        if (fc === "#a8503c" || fc === "#c46a4c" || fc === "#7a4e3a") if ((y + (x >> 1)) % 3 === 0 && (x * 7 + y) % 5 === 0) c = mix(c, side, 0.6);
        put(x, y, c, HOUSE);
      }
      // white trim along gable edges and cornice
      if (y < top) { put(Math.ceil(cx - half), y, WHITE2, HOUSE); put(Math.ceil(cx + half) - 1, y, WHITE2, HOUSE); }
    }
    for (let x = x0; x < x0 + w; x++) put(x, top, WHITE, HOUSE);
    // hoist beam and a small top window in the gable
    put(Math.floor(cx), top - gh + 1, hex("#1c2028"), HOUSE);
    rect(cx - 1, top - 5, cx, top - 3, WHITE); put(Math.floor(cx) - 1 + 0, top - 4, GLASS); put(Math.floor(cx), top - 4, GLASS);
    // windows: rows of tall white-framed sashes
    const cols = w >= 19 ? 4 : w >= 16 ? 3 : 2, gap = w / cols;
    for (let fy = top + 3; fy < BASE - 9; fy += 7) for (let k = 0; k < cols; k++) {
      const wx = Math.round(x0 + gap * k + gap / 2 - 1.5);
      rect(wx, fy, wx + 2, fy + 4, WHITE);
      const lit = hash(hi * 13 + k, fy) < 0.22;
      put(wx + 1, fy + 1, lit ? LIT : GLASS); put(wx + 1, fy + 3, lit ? hex("#c48a48") : GLASS);
      put(wx, fy + 2, WHITE2); put(wx + 2, fy + 2, WHITE2);
    }
    // ground floor: door with steps, big windows
    const dx = Math.round(x0 + (hi % 2 ? w - 6 : 2));
    rect(dx, BASE - 8, dx + 3, BASE - 1, hex("#1c2028"));
    rect(dx, BASE - 9, dx + 3, BASE - 9, WHITE);
    rect(dx - 1, BASE - 1, dx + 4, BASE - 1, hex("#ada596"));
    for (let k = 0; k < 2; k++) { const wx = hi % 2 ? x0 + 2 + k * 5 : x0 + w - 11 + k * 5; rect(wx, BASE - 7, wx + 3, BASE - 3, WHITE); rect(wx + 1, BASE - 6, wx + 2, BASE - 4, hash(hi, k) < 0.3 ? LIT : GLASS); }
  });
  // 3. quay: cobbles, then the canal wall with a railing
  for (let y = BASE; y < WTOP; y++) for (let x = 0; x < W; x++) {
    let c = mix(hex("#ada596"), hex("#c8c0ae"), (y - BASE) / (WTOP - BASE));
    if ((x + (y % 2) * 2) % 4 === 0) c = mix(c, hex("#8a8478"), 0.5);
    if (y >= WTOP - 2) c = y === WTOP - 1 ? hex("#5e3a2c") : hex("#7a4e3a");
    put(x, y, c, QUAY);
  }
  // parked bicycles leaning along the railing
  const parked = [];
  for (const cx of [20, 150]) for (let k = 0; k < 4; k++) parked.push(cx + k * 4);
  // 4. elm trees along the quay, in front of the houses
  const trees = [[30, 30], [104, 26], [150, 32]];
  for (const [tx, r] of trees) {
    for (let y = 40; y < BASE + 2; y++) { put(tx, y, hex("#3a2c26"), TREE); put(tx + 1, y, hex("#5e3a2c"), TREE); }
  }
  // 5. water: the houses mirrored, darker and bluer, broken into ripple bands
  const sky = C.rgb.slice();
  for (let y = WTOP; y < H; y++) for (let x = 0; x < W; x++) {
    const near = (y - WTOP) / (H - WTOP);
    const sy = clamp(2 * WTOP - y - 2 + Math.round((noise2(x / 6, y / 1.5, 3) - 0.5) * 2), 0, WTOP - 1);
    const i = (Math.floor(sy) * W + x) * 3;
    let c = [sky[i], sky[i + 1], sky[i + 2]];
    c = mix(mix(c, hex("#7ea4b8"), 0.45), hex("#5e8aa4"), 0.15 + near * 0.3);
    if (noise2(x / 9, y * 0.9, 21) > 0.68) c = mix(c, hex("#7ea4b8"), 0.35);
    put(x, y, c, WATER);
  }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const DARK = hex("#1c2028"), DARK2 = hex("#2c3440"), LEAF = [hex("#3a6a30"), hex("#5a8a40"), hex("#7aa650")];
  const COATS = [hex("#b83a30"), hex("#e0b040"), hex("#3a6ab0"), hex("#567460")];
  const wheel = (cx, cy, rot) => {
    for (let a = 0; a < 12; a++) { const an = (a / 12) * Math.PI * 2; put(Math.round(cx + Math.cos(an) * 2.6), Math.round(cy + Math.sin(an) * 2.6), DARK); }
    put(Math.round(cx + Math.cos(rot) * 1.3), Math.round(cy + Math.sin(rot) * 1.3), DARK2);
  };
  const bike = (x, y, dir, coat, t, ph, rider) => {
    // y = ground line; wheels centred 3 up; frame between
    const X = (d) => x + dir * d, rot = (t * 6 * dir) + ph;
    wheel(X(0), y - 3, rot); wheel(X(9), y - 3, rot);
    for (let d = 1; d < 9; d++) put(X(d), y - 4 - (d > 3 && d < 7 ? 1 : 0), DARK);
    put(X(3), y - 6, DARK); put(X(8), y - 6, DARK); put(X(8), y - 7, DARK); put(X(9), y - 7, DARK);
    if (!rider) return;
    // rider: legs pedalling, coat, head
    const p = Math.sin(t * 6 + ph);
    put(X(4 + Math.round(p)), y - 4, DARK2); put(X(4), y - 5 + (p > 0 ? 0 : 1), DARK2); put(X(3), y - 7, DARK2); put(X(4), y - 6, DARK2);
    for (let k = 0; k < 6; k++) { put(X(3 + (k > 3 ? 1 : 0)), y - 8 - k, coat); put(X(4 + (k > 3 ? 1 : 0)), y - 8 - k, coat); }
    for (let k = 0; k < 3; k++) put(X(5 + k), y - 11 + (k >> 1), coat);
    put(X(4), y - 14, hex("#c4b496")); put(X(5), y - 14, hex("#c4b496")); put(X(4), y - 15, DARK); put(X(5), y - 15, DARK);
    put(X(4), y - 13, hex("#c4b496"));
  };
  const riders = [
    { sp: 7, ph: 0, dir: 1, y: 79, c: 0 }, { sp: 5.5, ph: 90, dir: -1, y: 77, c: 1 }, { sp: 8.5, ph: 160, dir: 1, y: 80, c: 2 }, { sp: 6, ph: 40, dir: -1, y: 78, c: 3 },
  ];

  return (t) => {
    out.set(base);
    // the boat: a long glass-roofed canal boat gliding left, with its wake
    const BL = 50, bx = W + 20 - ((t * 4.5 + 110) % (W + BL + 40)), by = 98;
    for (let k = 0; k < 70; k++) {
      const x = Math.floor(bx + BL + k), spread = Math.floor(k / 12);
      if (x < 0 || x >= W) continue;
      C.add(x, by + 1 + spread, hex("#a4c4d4"), 0.7 - k / 100);
      C.add(x, by - 4 - spread, hex("#a4c4d4"), 0.5 - k / 140);
    }
    for (let x = 0; x < BL; x++) {
      const px = bx + x, taper = x < 6 ? 6 - x : 0;
      for (let y = by - 2 + Math.floor(taper / 3); y <= by + 1; y++) put(px, y, y === by - 2 ? hex("#d6d2c6") : hex("#2c3440"));
      if (x > 4 && x < BL - 3) {
        put(px, by - 3, hex("#46505c"));
        put(px, by - 4, (x % 4) === 0 ? hex("#46505c") : hex("#8a98a6"));
        put(px, by - 5, (x % 4) === 0 ? hex("#46505c") : hex("#a4c4d4"));
        if (x > 6 && x < BL - 5) put(px, by - 6, hex("#6a7a8a"));
      }
    }
    // parked bikes on the quay edge
    for (const px of parked) bike(px, 81, 1, null, 0, px, false);
    // cyclists riding both ways along the quay
    for (const r of riders) {
      const span = W + 40, p = ((t * r.sp + r.ph) % span + span) % span;
      const x = r.dir > 0 ? p - 20 : W + 20 - p;
      bike(Math.round(x), r.y, r.dir, COATS[r.c], t, r.ph, true);
    }
    // elm crowns over the quay, leaves moving in the breeze
    for (const [tx, r] of trees) for (let y = 24; y < 52; y++) for (let x = tx - r / 2 - 6; x < tx + r / 2 + 6; x++) {
      const sway = Math.sin(t * 0.8 + tx) * 1.2 * (52 - y) / 28;
      const dx = (x - tx - sway) / (r / 2 + 2), dy = (y - 38) / 13;
      const n = fbm(x / 4 + tx, y / 4, 3, 5);
      if (dx * dx + dy * dy < 0.75 + (n - 0.5) * 1.1) put(x, y, LEAF[n > 0.6 ? 2 : n > 0.45 ? 1 : 0]);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"angkor-lotus-sunrise":()=>{
/* angkor-lotus-sunrise: lotus bud temple towers at sunrise over a lotus pond, hand-built picture scene. Static: sky, temple, palms, bank, pond reflection, lotus. Per frame: ripples, monks walking, birds. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#3c3c6c", "#6a5a8a", "#a8768c", "#d8927e", "#f0b07a", "#f8c888", 12],
  ["#fff4d8", "#ffe2a4", 2],
  ["#161018", "#241a28", "#342838", 3],
  ["#4a3a52", "#5e4a62", 2],
  ["#8a6a80", "#5a4a66", 2],
  ["#2a4434", "#405e44", "#5a7c50", "#7a9a62", 5],
  ["#c86a88", "#e890a8", "#f4b4c4", 3],
  ["#b85a1c", "#e07a28", "#f09a3a", 3],
  ["#8a6a70", "#a8847c", 2],
]);

const meta = {
  slug: "angkor-lotus-sunrise", name: "Lotus Pond Temple Dawn", category: "cities",
  note: "Five lotus bud temple towers stand dark against the sunrise over a still pond of lotus leaves, as robed monks walk the bank and birds cross the sky.",
  tags: ["angkor", "cambodia", "temple", "sunrise", "lotus", "monks", "landmark", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, TEMPLE = 1, BANK = 2, WATER = 3, LOTUS = 4;
const CX = 96, GROUND = 63, SHORE = 69;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const SUN = [112, 33], SUNR = 5;
  // 1. dawn sky: violet overhead to gold at the horizon, glow round the rising sun
  const skyAt = (x, y) => {
    let c = ramp([[0, "#3c3c6c"], [0.3, "#6a5a8a"], [0.55, "#a8768c"], [0.75, "#d8927e"], [0.9, "#f0b07a"], [1, "#f8c888"]], y / GROUND);
    return mix(c, hex("#f8c888"), clamp(1 - Math.hypot(x - SUN[0], (y - SUN[1]) * 1.4) / 46) * 0.7);
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, skyAt(x, y), SKY);
  for (let y = 14; y < 50; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 34, y / 3, 3, 6);
    if (n > 0.57) blend(x, y, hex("#d8927e"), clamp((n - 0.57) * 4) * 0.55);
  }
  // 2. the temple: a long gallery and five towers shaped like lotus buds
  const S1 = hex("#161018"), S2 = hex("#241a28");
  const tower = (tx, top, base, wb) => {
    for (let y = Math.floor(top); y < base; y++) {
      const f = (base - y) / (base - top), tier = (f * 9) % 1;
      const w = wb * Math.pow(1 - Math.pow(f, 1.5), 0.5) * (0.86 + 0.14 * (1 - tier)) + 0.6;
      for (let x = Math.floor(tx - w); x <= tx + w; x++) put(x, y, tier < 0.18 && Math.abs(x - tx) < w - 1 ? S2 : S1, TEMPLE);
    }
    put(tx, top - 1, S1, TEMPLE); put(tx, top - 2, S1, TEMPLE);
  };
  tower(CX - 50, 34, 56, 7); tower(CX + 50, 34, 56, 7);
  for (let y = 48; y < GROUND; y++) {
    const w = y < 51 ? 52 : y < 54 ? 60 : 70;
    for (let x = CX - w; x <= CX + w; x++) put(x, y, (y === 51 || y === 54) ? S2 : S1, TEMPLE);
  }
  for (let x = CX - 70; x <= CX + 70; x += 4) for (let y = 55; y < 60; y++) put(x, y, S2, TEMPLE);
  tower(CX - 28, 24, 50, 9); tower(CX + 28, 24, 50, 9);
  tower(CX, 9, 48, 12);
  for (let y = 40; y < 48; y++) for (let x = CX - 16; x <= CX + 16; x++) put(x, y, S1, TEMPLE);
  // sugar palms either side
  const palm = (px, top, base) => {
    for (let y = top; y < base; y++) put(px + Math.round((y - top) * 0.04), y, S1, TEMPLE);
    for (let a = 0; a < 14; a++) {
      const ang = (a / 14) * Math.PI * 2, r = 5 + (a % 3);
      for (let k = 0; k < r; k++) put(px + Math.cos(ang) * k * 1.1, top + Math.sin(ang) * k * 0.6 + (Math.cos(ang) ** 2) * k * 0.35, S1, TEMPLE);
    }
  };
  [[16, 34, GROUND], [28, 40, GROUND], [168, 36, GROUND], [182, 30, GROUND], [8, 42, GROUND]].forEach(([a, b, c]) => palm(a, b, c));
  // tree line along the far shore
  for (let x = 0; x < W; x++) {
    const top = 56 + 3 * fbm(x / 5, 2, 3, 14);
    for (let y = Math.floor(top); y < GROUND; y++) if (layer[y * W + x] === SKY) put(x, y, mix(hex("#342838"), hex("#241a28"), (y - top) / 6), TEMPLE);
  }
  // 3. the earth bank where the monks walk
  for (let y = GROUND; y < SHORE; y++) for (let x = 0; x < W; x++) put(x, y, mix(hex("#a8847c"), hex("#8a6a70"), (y - GROUND) / 6 + (noise2(x / 4, y, 3) - 0.5) * 0.3), BANK);
  // 4. the pond: mirrored sky and temple, darker
  const sky0 = rgb.slice();
  for (let y = SHORE; y < H; y++) for (let x = 0; x < W; x++) {
    const sy = 2 * GROUND - y - 2 + 6, v = (y - SHORE) / (H - SHORE);
    let c = sy >= 0 ? (() => { const i = (sy * W + x) * 3; return [sky0[i], sky0[i + 1], sky0[i + 2]]; })() : hex("#5a4a66");
    c = mix(c, hex("#5a4a66"), 0.28 + v * 0.3);
    put(x, y, c, WATER);
  }
  // 5. lotus leaves and flowers in the foreground
  const R = (a, b) => hash(a, b);
  for (let i = 0; i < 70; i++) {
    const v = Math.pow(R(i, 1), 0.7), cy = lerp(76, 108, v), cx = R(i, 2) * (W + 20) - 10, rx = lerp(3, 13, v), ry = rx * 0.35;
    if (Math.abs(cx - CX) < 30 && cy < 92) continue;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (q > 1) continue;
      const vein = Math.abs(Math.atan2(y - cy, (x - cx) * 0.35) * 3 % 1) < 0.12;
      put(x, y, vein ? hex("#2a4434") : mix(hex("#7a9a62"), hex("#405e44"), clamp(q * 0.8 + (y - cy) / ry * 0.3 + 0.2)), LOTUS);
    }
  }
  for (let i = 0; i < 12; i++) {
    const v = R(i, 7), bx = Math.round(R(i, 8) * W), by = Math.round(lerp(80, 104, v)), h = Math.round(lerp(5, 14, v)), r = lerp(1.5, 3.5, v);
    if (Math.abs(bx - CX) < 26 && by < 92) continue;
    for (let y = by - h; y < by; y++) put(bx, y, hex("#2a4434"), LOTUS);
    for (let y = Math.floor(by - h - r * 2.2); y <= by - h; y++) {
      const k = (by - h - y) / (r * 2.2), w = r * Math.sin(Math.min(1, k * 1.15) * Math.PI) * (1 - k * 0.3);
      for (let x = Math.floor(bx - w); x <= bx + w; x++) put(x, y, x < bx ? hex("#e890a8") : x > bx ? hex("#c86a88") : hex("#f4b4c4"), LOTUS);
    }
  }
  // the sun, the one bright point, and its path on the water
  for (let y = SUN[1] - 7; y <= SUN[1] + 7; y++) for (let x = SUN[0] - 7; x <= SUN[0] + 7; x++) {
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SUNR && layer[y * W + x] === SKY) put(x, y, d < SUNR - 1.3 ? hex("#fff4d8") : hex("#ffe2a4"));
  }
  for (let y = SHORE; y < 96; y++) {
    const hw = 2 + (y - SHORE) * 0.18;
    for (let x = Math.floor(SUN[0] - hw); x <= SUN[0] + hw; x++) if (layer[y * W + x] === WATER) blend(x, y, hex("#f0b07a"), 0.55 * (1 - Math.abs(x - SUN[0]) / (hw + 1)) * (1 - (y - SHORE) / 30));
  }

  const F = makeFrame(rgb, layer, PAL);
  const ripples = Array.from({ length: 60 }, (_, i) => [hash(i, 21), hash(i, 22), hash(i, 23)]);
  const RIPD = hex("#4a3a58"), RIPL = hex("#c88a84"), BIRD = hex("#241a28");
  const SKIN = hex("#6a4030");
  return (t) => {
    F.begin();
    // wind ripples drifting slowly across open water
    for (const [a, b, c] of ripples) {
      const v = b * b, y = Math.floor(SHORE + 1 + v * (H - SHORE - 2)), L = 3 + v * 10;
      const x0 = ((a * W + t * (0.8 + v * 2.5)) % W + W) % W;
      for (let k = 0; k < L; k++) F.add((x0 + k) % W, y, c > 0.45 ? RIPD : RIPL, 0.5 * Math.sin((k / L) * Math.PI), WATER);
    }
    // monks in saffron robes walking the bank in single file
    const P = 60, lead = lerp(-30, W + 60, (((t + 18) % P) + P) % P / P);
    for (let m = 0; m < 4; m++) {
      const mx = lead - m * 9, step = Math.sin(t * 5 + m * 1.7), by = GROUND + 4;
      for (let y = by - 9; y <= by; y++) {
        const k = (y - (by - 9)) / 9, hw = 1.2 + k * 1.3;
        for (let x = Math.floor(mx - hw); x <= mx + hw; x++) F.add(x, y, mix(hex("#f09a3a"), hex("#b85a1c"), clamp(k * 0.7 + (x - mx + hw) / (hw * 4))), 1, BANK);
      }
      F.add(mx - 1 + step * 0.6, by + 1, SKIN, 1, BANK); F.add(mx + 1 - step * 0.6, by + 1, SKIN, 1, BANK);
      F.add(mx, by - 10, SKIN, 1, BANK); F.add(mx + 1, by - 10, SKIN, 1, BANK); F.add(mx, by - 11, SKIN, 1, BANK);
      // a parasol over the first monk
      if (m === 0) for (let x = Math.floor(mx - 3); x <= mx + 3; x++) F.add(x, by - 12 - (Math.abs(x - mx) < 2 ? 1 : 0), hex("#b85a1c"), 1);
    }
    // birds crossing in a loose V, wings beating
    const bp = 26, bt = (((t + 6) % bp) + bp) % bp / bp, fx = lerp(-30, W + 30, bt), fy = 22 + Math.sin(bt * 5) * 3;
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2), x = fx - rank * 4, y = fy + side * rank * 2.2;
      const up = Math.sin(t * 8 + i) > 0;
      F.add(x, y, BIRD, 1, SKY); F.add(x - 1, y + (up ? -1 : 0), BIRD, 0.85, SKY); F.add(x + 1, y + (up ? -1 : 0), BIRD, 0.85, SKY);
      F.add(x - 2, y + (up ? -1 : 1), BIRD, 0.5, SKY); F.add(x + 2, y + (up ? -1 : 1), BIRD, 0.5, SKY);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"bagan-temple-plain":()=>{
/* bagan-temple-plain: brick temples and spired pagodas across a plain at sunset, an ox cart on the dusty road, hand-built.
 * Painted once: the sunset sky and sun, the far hills, dozens of temples and pagodas at every distance,
 * the acacia trees and the road. Each frame adds an ox cart raising dust along the road, haze drifting
 * between the temples and birds. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, tree, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, LAND = 2, TEMPLE = 3;
const HOR = 64;

const base = new Canvas();
base.sky([[0, "#6a5a8a"], [0.4, "#d07a7a"], [0.75, "#f8a860"], [1, "#ffd08a"]], SKY, 0, HOR + 1);
base.glow(70, 56, 6, 36, "#fff0c0", 0.65, SKY);
base.ridge({ base: 0.6, amp: 0.04, f: 4, seed: 6, top: "#a8708a", bot: "#8a6078", depth: 8, m: LAND });
// the plain, dry and warm
base.rect(0, HOR, W, H, (x, y) => mix(mix(hex("#d89a6a"), hex("#8a5a42"), clamp((y - HOR) / 44)), hex("#6a7a42"), clamp(fbm(x / 6, y / 3, 3, 4) - 0.55) * 1.4), LAND);
// temples at every distance: a stepped base, a bell or a tapering spire, lit from the sun on the left
const R = rng(5);
const temple = (cx, by, s, spire) => {
  const lit = (x, x0, x1) => mix(hex("#f8b880"), hex("#7a3e32"), clamp((x - x0) / (x1 - x0) * 1.1));
  for (let k = 0; k < 3; k++) { const hw = (9 - k * 2.2) * s, y0 = by - (k + 1) * 3.2 * s; base.rect(cx - hw, y0, cx + hw + 1, y0 + 3.2 * s + 1, (x) => lit(x, cx - hw, cx + hw), TEMPLE); }
  const top = by - 9.6 * s;
  if (spire) for (let y = 0; y < 12 * s; y++) { const hw = (3.2 - (y / (12 * s)) * 3) * s; base.rect(cx - hw, top - y, cx + hw + 1, top - y + 1, (x) => lit(x, cx - hw, cx + hw), TEMPLE); }
  else { base.ellipse(cx + 0.5, top, 4 * s, 3 * s, (x) => lit(x, cx - 4 * s, cx + 4 * s), TEMPLE); base.rect(cx, top - 7 * s, cx + 1, top - 2 * s, "#7a3e32", TEMPLE); }
  if (s > 0.8) base.rect(cx - 1, by - 6 * s, cx + 2, by - 2 * s, "#3a1e1a", TEMPLE); // the doorway
};
const SPOTS = [];
for (let i = 0; i < 26; i++) SPOTS.push([R() * W, HOR + 1 + Math.pow(R(), 1.6) * 16, R() < 0.5]);
SPOTS.sort((a, b) => a[1] - b[1]);
for (const [x, y, sp] of SPOTS) temple(x, y, 0.35 + (y - HOR) / 22, sp);
temple(140, 92, 2.4, true); temple(48, 96, 1.8, false);
for (const [x, y, r] of [[18, 98, 6], [96, 100, 5], [180, 102, 7], [118, 84, 3]]) tree(base, x, y, r, { trunk: "#3a2a22", dark: "#3a4a28", light: "#7a8a44", seed: x, m: LAND });
// the road: a pale dusty curve across the foreground
for (let x = 0; x < W; x++) { const y = 100 + Math.sin(x / 40) * 3; base.rect(x, y, x + 1, y + 4, (xx, yy) => mix(hex("#f0c890"), hex("#c89a6a"), (yy - y) / 4), LAND); }

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#1e1418", "#f8dcb4", "#e8c8a0", "#5a3a2a"] });

const meta = {
  slug: "bagan-temple-plain",
  name: "Bagan Temple Plain",
  category: "cities",
  note: "Brick temples and spired pagodas stretch across the plain at sunset while an ox cart raises dust along the road and haze drifts between them.",
  tags: ["bagan", "myanmar", "temples", "pagodas", "sunset", "landmark", "halftone", "plain"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: HOR - 4, y1: HOR + 16, c: "#f8dcb4", a: 0.4, speed: 0.05, scale: 30, cut: 0.48 });
    // the ox cart: two humped oxen, a cart with a big spoked wheel, dust rising behind
    const x = across(t, 4, 0.1, W, 40), y = Math.round(100 + Math.sin(x / 40) * 3) + 1;
    for (let k = 0; k < 18; k++) { const p = k / 18; f.add(x - 22 - k * 1.4, y - 2 - p * 5 + Math.sin(t + k) * 1, "#f8dcb4", (1 - p) * 0.5); }
    for (const ox of [0, 7]) { f.rect(x + ox, y - 5, x + ox + 6, y - 2, "#e8c8a0"); f.put(x + ox + 1, y - 6, "#e8c8a0"); f.rect(x + ox + 6, y - 6, x + ox + 8, y - 3, "#e8c8a0"); for (const l of [1, 5]) f.rect(x + ox + l, y - 2, x + ox + l + 1, y + 1 - (Math.floor(t * 4 + ox) % 2), "#5a3a2a"); }
    f.rect(x - 16, y - 8, x - 3, y - 3, "#5a3a2a"); f.rect(x - 14, y - 11, x - 5, y - 8, "#8a5a3a");
    const wh = t * 2;
    for (let a = 0; a < 6; a++) f.put(x - 10 + Math.round(Math.cos(wh + a) * 3), y - 2 + Math.round(Math.sin(wh + a) * 3), "#1e1418");
    birds(f, t, { n: 6, y: 22, period: 15, c: "#1e1418", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"blue-mountain-town":()=>{
/* blue-mountain-town: a lane of blue-washed walls and stairs in the mountain town, flowerpots and a sleeping cat, hand-built.
 * Painted once: the strip of sky between the walls, the lane of stairs climbing away, every wall and
 * door in a different blue, arches over the lane, potted geraniums on the steps. Each frame adds a
 * cat waking and walking down the steps, a cloth awning swaying and a passer-by at the top. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, arch, person, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, WALL = 2, STEP = 3;
const VX = 100, VY = 34;

const base = new Canvas();
base.sky([[0, "#7ab4e8"], [1, "#d8ecf8"]], SKY, 0, 40);
// walls on both sides, receding to the top of the stairs, every one a different blue, sunlit on the left
const blue = (k, lit) => mix(mix(hex("#a8d0f4"), hex("#3a7ac8"), k), hex("#ffffff"), lit);
base.fill((x, y) => {
  const left = x < VX - (VY - y) * 0.6 - 18, right = x > VX + (VY - y) * 0.6 + 18;
  if (!(left || right) && y < VY + 16) return null;
  const k = 0.25 + noise2(x / 22, y / 30, 3) * 0.55, n = noise2(x / 2, y / 2, 7) * 0.06;
  return blue(k, clamp((left ? 0.25 : 0.05) + n));
}, WALL);
// the lane: stairs climbing to the far wall, a low arch over them
base.poly([[VX - 18, VY + 16], [VX + 18, VY + 16], [W * 0.78, H], [W * 0.18, H]], (x, y) => {
  const step = Math.floor(Math.pow((y - VY - 16) / (H - VY - 16), 0.7) * 16), riser = ((y - VY) * 0.55) % 1 < 0.3;
  return mix(blue(0.15, 0.3), hex("#5a8ac8"), riser ? 0.55 : 0.05) ;
}, STEP);
base.rect(VX - 24, VY - 6, VX + 25, VY + 16, (x, y) => blue(0.4, 0.15), WALL);
arch(base, VX - 12, VY, 24, 16, "#2a5a9a", WALL);
base.rect(VX - 5, VY + 6, VX + 6, VY + 16, "#1e4a8a", WALL); // the far door
// doors and windows in the side walls
for (const [x, y, w, h, c] of [[10, 52, 16, 30, "#1e5aa8"], [160, 50, 18, 32, "#2a6ab8"], [40, 30, 8, 10, "#1e4a8a"], [150, 26, 8, 10, "#1e4a8a"], [56, 46, 10, 20, "#14408a"], [134, 44, 10, 22, "#14408a"]]) {
  arch(base, x, y, w, h, c, WALL);
  base.rect(x, y + h - 1, x + w, y + h + 1, "#e8f2fc", WALL);
}
// potted geraniums up the steps and on the walls
const POTS = [[30, 96], [44, 88], [150, 92], [164, 100], [70, 66], [128, 64], [20, 40], [176, 36]];
for (const [x, y] of POTS) { base.rect(x - 2, y - 2, x + 3, y + 2, "#d8783a", STEP); base.ellipse(x + 0.5, y - 4, 3, 2.2, (xx, yy) => ((xx + yy) % 3 ? hex("#e83a4a") : hex("#3a8a3a")), STEP); }

balance(base, 0.45);
const PAL = fitPalette(base, { n: 50, extras: ["#2a2a2a", "#f4f0e8", "#e83a4a", "#f2c84a", "#c84a8a"] });

const meta = {
  slug: "blue-mountain-town",
  name: "Blue Mountain Town",
  category: "cities",
  note: "A lane of blue-washed walls and stairs climbs through the mountain town past potted geraniums as a cat strolls down the steps and an awning sways.",
  tags: ["chefchaouen", "morocco", "blue", "town", "stairs", "landmark", "halftone", "cat"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // a striped cloth awning over a doorway, swaying
    const sw = Math.round(Math.sin(t * 1.4) * 1.5);
    for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++) f.put(160 + i, 46 + j + (j === 3 ? sw : 0), Math.floor(i / 3) % 2 ? "#f2c84a" : "#c84a8a");
    // the cat walking down the steps toward us, then back up (24 s)
    const p = (t % 24) / 24, u = p < 0.5 ? p * 2 : 2 - p * 2, s = lerp(0.6, 1.6, u), x = lerp(VX + 6, 120, u), y = lerp(VY + 22, 100, u);
    const dir = p < 0.5 ? 1 : -1;
    f.rect(x - 3 * s, y - 2 * s, x + 3 * s, y, "#2a2a2a");
    f.rect(x + dir * 3 * s, y - 3.5 * s, x + dir * 4.5 * s, y - 1.5 * s, "#2a2a2a");
    f.put(x + dir * 4 * s, y - 4 * s, "#2a2a2a"); f.line(x - dir * 3 * s, y - 2 * s, x - dir * 5 * s, y - 4 * s - Math.sin(t * 3), "#2a2a2a", 1);
    // a passer-by crossing the top of the stairs
    const px = VX - 16 + ((t * 3) % 34);
    person(f, px, VY + 15, { body: "#f4f0e8", head: "#c89a7a", step: Math.floor(t * 4) });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"borobudur-sunrise-mist":()=>{
/* borobudur-sunrise-mist: the bell-shaped stupas of the temple's top terrace at sunrise, volcanoes rising from mist, hand-built.
 * Painted once: the sunrise sky and sun, two volcano cones, the jungle valley, and the latticed stupas
 * on the stone terrace in the foreground. Each frame adds mist drifting through the valley, a plume
 * from the far volcano and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, smoke, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, VOLC = 2, JUNGLE = 3, STONE = 4;

const base = new Canvas();
base.sky([[0, "#6a6aa0"], [0.4, "#d88a8a"], [0.7, "#f8b070"], [1, "#ffe0a0"]], SKY, 0, 70);
base.glow(84, 54, 6, 40, "#fff2c8", 0.7, SKY);
// two volcano cones, the far one smoking
for (const [cx, top, bw, c1, c2] of [[54, 30, 60, "#9a7a98", "#7a6a88"], [140, 38, 50, "#8a6a8a", "#6a5a7a"]]) {
  for (let x = Math.floor(cx - bw); x < cx + bw; x++) {
    const y0 = top + Math.pow(Math.abs(x - cx) / bw, 1.3) * 38 + fbm(x / 6, 3, 2, 5) * 2;
    for (let y = Math.floor(y0); y < 72; y++) base.put(x, y, mix(hex(c1), hex(c2), clamp((x - cx + bw) / (2 * bw) + (y - y0) / 80)), VOLC);
  }
}
// the jungle valley: rows of palm tops and canopy
for (let x = 0; x < W; x++) for (let y = 66; y < 86; y++) {
  const n = fbm(x / 5, y / 3, 4, 7) + (y - 66) / 40;
  if (n > 0.55) base.put(x, y, mix(hex("#5a6a4a"), hex("#2e3e2a"), clamp((y - 66) / 20 + noise2(x, y, 3) * 0.3)), JUNGLE);
}
// the terrace and its stupas: bell shapes with a diamond lattice, a square spire on top
base.rect(0, 92, W, H, (x, y) => mix(hex("#9a8a7a"), hex("#5a4e48"), clamp((y - 92) / 16 + noise2(x / 2, y / 2, 3) * 0.2)), STONE);
for (let x = 0; x < W; x += 6) base.rect(x, 92, x + 5, 93, "#c8b4a0", STONE);
const stupa = (cx, by, r) => {
  for (let y = Math.floor(by - r * 1.5); y <= by; y++) {
    const u = (by - y) / (r * 1.5), hw = r * Math.sqrt(Math.max(0, 1 - Math.pow(u, 1.6)));
    for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const lat = ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) && u < 0.85 && u > 0.08; // the lattice openings
      const lit = clamp(0.85 - (x - cx + hw) / (2 * hw + 0.1) * 0.9);
      base.put(x, y, lat ? hex("#3a2e2a") : mix(hex("#5a4e4a"), hex("#ffcf9a"), lit), STONE);
    }
  }
  base.rect(cx - r * 0.15, by - r * 1.5 - r * 0.6, cx + r * 0.15 + 1, by - r * 1.5, "#7a6a60", STONE);
  base.rect(cx - r - 1, by, cx + r + 2, by + 3, "#8a7a6e", STONE);
};
for (const [x, y, r] of [[22, 96, 10], [62, 95, 12], [108, 97, 14], [158, 95, 11], [190, 97, 9]]) stupa(x, y, r);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#fff4e4", "#1e1a22", "#d8c8c0"] });

const meta = {
  slug: "borobudur-sunrise-mist",
  name: "Borobudur Sunrise Mist",
  category: "cities",
  note: "Bell-shaped stone stupas on the temple's top terrace face the sunrise as mist drifts through the jungle valley and a far volcano trails smoke.",
  tags: ["borobudur", "java", "indonesia", "temple", "sunrise", "volcano", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    smoke(f, t, 140, 37, { c: "#d8c8c0", n: 8, rise: 4, drift: 3.5, size: 2.4, a: 0.45 });
    mist(f, t, { y0: 58, y1: 90, c: "#fff4e4", a: 0.7, speed: 0.06, scale: 28, cut: 0.42 });
    birds(f, t, { n: 6, y: 24, period: 17, c: "#1e1a22", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"bosphorus-mosque-skyline":()=>{
/* bosphorus-mosque-skyline: Istanbul's skyline of domes and minarets over the Bosphorus at sunset, hand-built.
 * A static scene (sunset sky, the old city hill, the great mosque with its cascading domes and
 * four minarets, a smaller mosque, the stone tower, the strait) is painted once; each frame adds
 * the sun, drifting cloud, two ferries crossing with smoke and wakes, and gulls. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#2a2a68", "#4a3a7c", "#7a4a88", "#b05a80", "#de7470", "#f49a68", "#fbbe74", 14],
  ["#fff4d4", "#ffe0a0", 2],
  ["#140c1c", "#1e1428", "#2c1e34", "#4a2e48", 4],
  ["#e89a5a", "#b8704a", 2],
  ["#1a1840", "#2a2456", "#3e2e68", "#5a3a74", "#7e4a7a", 6],
  ["#f8b878", "#e08a6a", 2],
  ["#c8bcc0", "#a89aa8", "#c84a3a", 3],
  ["#6a5a70", "#8a7a8c", 2],
  ["#c86a7a", "#e8907a", 2],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "bosphorus-mosque-skyline", name: "Bosphorus Mosque Skyline", category: "cities",
  note: "Istanbul's domes and slender minarets stand against a sunset over the Bosphorus, with ferries crossing the strait and gulls wheeling overhead.",
  tags: ["istanbul", "turkey", "sunset", "mosque", "ferry", "gulls", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, CITY = 1, WATER = 2;
const HZ = 72;

const makeArtwork = function create() {
  const { rgb, layer, put, get } = makeCanvas();
  const SUN = [156, 52], SR = 6;
  const S0 = hex("#140c1c"), S1 = hex("#1e1428"), S2 = hex("#2c1e34"), RIM = hex("#4a2e48");
  // 1. sunset sky
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#2a2a68"], [0.2, "#4a3a7c"], [0.4, "#7a4a88"], [0.58, "#b05a80"], [0.74, "#de7470"], [0.88, "#f49a68"], [1, "#fbbe74"]], y / HZ);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    c = mix(c, hex("#fbbe74"), clamp(1 - d / 48) * 0.5);
    put(x, y, c, SKY);
  }
  // 2. the old city hill with rows of houses and a few lit windows
  const hill = (x) => HZ - 3 - 8 * Math.exp(-(((x - 96) / 60) ** 2)) - 2 * fbm(x / 7, 3, 3, 4);
  for (let x = 0; x < W; x++) {
    const top = Math.round(hill(x) - (hash(x >> 2, 1) < 0.5 ? 2 : 0));
    for (let y = top; y < HZ + 1; y++) put(x, y, y === top ? S2 : S1, CITY);
  }
  for (let y = 60; y < HZ; y += 2) for (let x = 1; x < W; x += 3) if (y > hill(x) + 1 && hash(x, y) < 0.18) put(x, y, hash(y, x) < 0.5 ? hex("#e89a5a") : hex("#b8704a"), CITY);
  // shapes
  const dome = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= cy; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) put(x, y, d > 0.72 && x > cx ? RIM : d > 0.8 ? S1 : S0, CITY);
    }
    put(cx, cy - ry - 1, S1, CITY); put(cx, cy - ry - 2, S1, CITY); put(cx, cy - ry - 3, S0, CITY);
  };
  const box = (x0, y0, x1, y1, c = S0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c, CITY); };
  const minaret = (x, top, base) => {
    box(x - 1, top + 5, x + 1, base, S0);
    box(x - 2, base - 6, x + 2, base, S0);
    for (const by of [top + 12, top + 22, top + 32]) if (by < base - 8) { box(x - 2, by, x + 2, by + 1, S0); put(x - 3, by, S1, CITY); put(x + 3, by, S1, CITY); }
    for (let j = 0; j < 7; j++) { const w = j < 3 ? 1 : 0; box(x - w, top + 5 - j, x + w, top + 5 - j, S0); }
    put(x, top - 3, S1, CITY);
    for (let y = top + 6; y < base - 6; y++) put(x + 1, y, S2, CITY);
  };
  // 3. the great mosque: body, cascading domes, four minarets
  const MX = 100;
  box(MX - 36, 56, MX + 36, HZ, S0);
  for (let x = MX - 36; x <= MX + 36; x += 3) { put(x, 59, S2, CITY); put(x, 63, hex("#b8704a"), CITY); }
  dome(MX - 27, 56, 5, 4); dome(MX + 27, 56, 5, 4); dome(MX - 20, 56, 4, 3); dome(MX + 20, 56, 4, 3);
  box(MX - 20, 50, MX + 20, 56, S0);
  dome(MX - 15, 51, 9, 7); dome(MX + 15, 51, 9, 7);
  box(MX - 15, 44, MX + 15, 50, S1);
  for (let x = MX - 13; x <= MX + 13; x += 3) { put(x, 46, hex("#e89a5a"), CITY); put(x, 47, hex("#b8704a"), CITY); }
  dome(MX, 44, 16, 13);
  minaret(MX - 42, 12, HZ); minaret(MX + 42, 12, HZ); minaret(MX - 31, 22, 58); minaret(MX + 31, 22, 58);
  // 4. a smaller mosque on the left and the round stone tower on the right
  box(14, 60, 48, HZ, S0); box(22, 54, 40, 60, S1); dome(31, 54, 9, 8); dome(19, 60, 4, 3); dome(43, 60, 4, 3);
  minaret(10, 30, HZ); minaret(52, 30, HZ);
  const TX = 176;
  box(TX - 5, 42, TX + 5, HZ, S0);
  for (let y = 44; y < HZ - 2; y += 5) put(TX + 1, y, hex("#e89a5a"), CITY);
  box(TX - 6, 41, TX + 6, 42, S1);
  for (let j = 0; j < 11; j++) { const w = Math.round(6 - j * 0.55); box(TX - w, 40 - j, TX + w, 40 - j, S0); }
  put(TX, 28, S1, CITY); put(TX, 27, S1, CITY);
  // 5. the strait: sky mirrored and darkened, a broken path of sunlight
  for (let y = HZ + 1; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / (H - HZ);
    let c = ramp([[0, "#7e4a7a"], [0.15, "#5a3a74"], [0.45, "#3e2e68"], [0.75, "#2a2456"], [1, "#1a1840"]], v);
    const src = get(x, HZ - 1 - (y - HZ) * 1.6);
    if (fbm(x / 12, y * 0.9, 3, 9) > 0.52) c = mix(c, src, 0.5 - v * 0.3);
    const w = 3 + v * 14;
    if (Math.abs(x - SUN[0]) < w && noise2(x / 3, y * 1.2, 7) > 0.42 + Math.abs(x - SUN[0]) / w * 0.3) c = mix(c, hex(v < 0.35 ? "#f8b878" : "#e08a6a"), 0.85 - v * 0.35);
    put(x, y, c, WATER);
  }

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const WHITE = hex("#c8bcc0"), GREY = hex("#a89aa8"), RED = hex("#c84a3a"), SMOKE = hex("#6a5a70"), SMOKE2 = hex("#8a7a8c"), GULL = hex("#dcd0cc"), WAKE = hex("#e08a6a");
  const clouds = [[0.1, 0.3, 14, 1.3, "#c86a7a", 0.5], [0.5, 0.25, 26, 1.1, "#e8907a", 0.4], [0.85, 0.35, 8, 1.5, "#c86a7a", 0.6], [0.65, 0.2, 38, 1, "#e8907a", 0.45]];
  const ferry = (fx, fy, dir, sc) => {
    const L = Math.round(30 * sc), hH = Math.max(2, Math.round(3 * sc));
    for (let k = 1; k < 40 * sc; k++) { const sp = Math.floor(k / (6 * sc)); add(fx - dir * (k + (dir > 0 ? 0 : L)), fy + 1 + sp, WAKE, 0.6 - k / (70 * sc), WATER); }
    for (let x = 0; x < L; x++) for (let y = 0; y < hH; y++) if (x > y && x < L - y) add(fx + (dir > 0 ? x : -x), fy - y + 1, S0, 1, WATER);
    const d0 = Math.round(L * 0.15), d1 = Math.round(L * 0.85);
    for (let x = d0; x < d1; x++) { const X = fx + (dir > 0 ? x : -x); add(X, fy - hH + 1, WHITE, 1, WATER); add(X, fy - hH, x % 2 ? S1 : WHITE, 1, WATER); add(X, fy - hH - 1, WHITE, 1, WATER); }
    for (let x = d0 + 3; x < d1 - 3; x++) { const X = fx + (dir > 0 ? x : -x); add(X, fy - hH - 2, x % 2 ? S1 : GREY, 1, WATER); add(X, fy - hH - 3, WHITE, 1, WATER); }
    const fxn = fx + dir * Math.round(L * 0.5);
    for (let y = 4; y < 7; y++) { add(fxn, fy - hH - y, y === 6 ? S0 : RED, 1, WATER); add(fxn + 1, fy - hH - y, y === 6 ? S0 : RED, 1, WATER); }
    for (let p = 0; p < 7; p++) {
      const age = (t0 * 0.4 + p / 7 + sc) % 1, r = 0.8 + age * 3 * sc, px = fxn - dir * age * 20 * sc, py = fy - hH - 8 - age * 10 * sc;
      for (let y = Math.floor(py - r); y <= py + r; y++) for (let x = Math.floor(px - r); x <= px + r; x++) { const d = Math.hypot(x - px, y - py) / r; if (d < 1) add(x, y, d < 0.5 ? SMOKE2 : SMOKE, (1 - age) * 0.7, WATER); }
    }
  };
  let t0 = 0;
  const gulls = Array.from({ length: 6 }, (_, i) => ({ cx: 30 + i * 28 + hash(i, 1) * 10, cy: 20 + hash(i, 2) * 30, r: 8 + hash(i, 3) * 10, sp: 0.25 + hash(i, 4) * 0.2, ph: i * 1.7 }));

  return (t) => {
    F.begin();
    t0 = t;
    for (let y = SUN[1] - SR; y <= SUN[1] + SR; y++) for (let x = SUN[0] - SR; x <= SUN[0] + SR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SR) add(x, y, d < SR - 1.3 ? hex("#fff4d4") : hex("#ffe0a0"), 1, SKY);
    }
    for (const [u, len, cy, th, col, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3, C = hex(col);
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.1 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, C, a * 0.75, SKY);
      }
    }
    // two ferries: a far one heading left, a near one heading right
    ferry(Math.round(W + 30 - ((t * 2.2 + 60) % (W + 70))), 80, -1, 0.6);
    ferry(Math.round(((t * 3.4 + 20) % (W + 80)) - 40), 97, 1, 1);
    // gulls circling, wings beating
    for (const g of gulls) {
      const a = t * g.sp + g.ph, x = Math.round(g.cx + Math.cos(a) * g.r * 1.6), y = Math.round(g.cy + Math.sin(a) * g.r * 0.5), up = Math.sin(t * 7 + g.ph) > 0;
      add(x, y, GULL, 1); add(x - 1, y + (up ? -1 : 0), GULL, 1); add(x + 1, y + (up ? -1 : 0), GULL, 1); add(x - 2, y + (up ? -1 : 1), GULL, 1); add(x + 2, y + (up ? -1 : 1), GULL, 1);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"castle-bridge-dawn":()=>{
/* castle-bridge-dawn: an old stone bridge lined with statues, a gothic gate tower and a hilltop castle at dawn, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#6a78a8", "#8a88b4", "#a888a8", "#d89aa0", "#f0b090", "#f8c890", 9],
  ["#fff2d0", "#ffd890", 2],
  ["#dcc6d0", "#c4aec4", "#a898b8", "#8a80a4", "#6e6890", 6],
  ["#1e1828", "#2c2438", "#3c3248", "#54465c", "#6e5a6a", "#8a6e74", 7],
  ["#b07870", "#d89a80", 2],
  ["#6a6890", "#8a7ea0", "#b08ea8", "#d0a0a0", "#e8b894", 5],
  ["#c8b4bc", "#d8c0c0", 2],
  ["#6a8a84", "#88a49c", 2],
]);

const meta = {
  slug: "castle-bridge-dawn", name: "Castle Bridge Dawn", category: "cities",
  note: "An old stone bridge lined with statues crosses a misty river at dawn, with a gothic gate tower at one end and a hilltop castle against a pink sky.",
  tags: ["bridge", "castle", "river", "dawn", "statues", "halftone", "travel", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, CASTLE = 2, BANK = 3, WATER = 4, BRIDGE = 5, TOWER = 6;
const WL = 60; // far waterline

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind, rgb } = C, R = rng(5);
  const SX = 176, SY = 41;
  // 1. dawn sky: blue-violet above, pink, then gold at the horizon round the sun
  for (let y = 0; y < WL; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#6a78a8"], [0.3, "#8a88b4"], [0.55, "#a888a8"], [0.75, "#d89aa0"], [0.92, "#f0b090"], [1, "#f8c890"]], y / WL);
    const d = Math.hypot(x - SX, y - SY);
    c = mix(c, hex("#f8c890"), clamp(1 - d / 34) ** 2 * 0.6);
    if (d < 4.2) c = d < 3 ? hex("#fff2d0") : hex("#ffd890");
    put(x, y, c, SKY);
  }
  // thin cloud bars lit from below
  for (const [cy, x0, x1] of [[16, 20, 90], [22, 60, 150], [30, 110, 186], [12, 120, 176]]) for (let x = x0; x < x1; x++) {
    const a = Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 0.6;
    C.add(x, cy + Math.round(Math.sin(x / 9) * 0.6), hex("#d89aa0"), a); C.add(x, cy + 1, hex("#d89a80"), a * 0.6);
  }
  // 2. the castle hill on the right with palace and cathedral, hazy in the dawn light
  const hill = (x) => 50 - 6 * clamp((x - 70) / 40) + (noise2(x / 8, 2, 3) - 0.5) * 2;
  for (let x = 50; x < W; x++) for (let y = Math.floor(hill(x)); y < WL; y++) put(x, y, mix(hex("#a898b8"), hex("#8a80a4"), (y - hill(x)) / 12), CASTLE);
  // palace: a long block with rows of windows and a roof
  for (let y = 36; y < 46; y++) for (let x = 86; x < 160; x++) {
    let c = y < 38 ? hex("#8a80a4") : hex("#c4aec4");
    if (y >= 39 && (x % 3 === 0) && (y === 40 || y === 43)) c = hex("#6e6890");
    if (x > 150) c = mix(c, hex("#d89a80"), 0.35); // sunward end
    put(x, y, c, CASTLE);
  }
  // cathedral nave, two needle spires and a big tower with a green cap
  rect(112, 28, 146, 37, hex("#a898b8"), CASTLE);
  for (let y = 28; y < 37; y += 3) for (let x = 114; x < 146; x += 4) put(x, y + 1, hex("#6e6890"));
  const spire = (cx, top, base, w) => { for (let y = top; y < base; y++) { const hw = ((y - top) / (base - top)) * w; for (let x = Math.round(cx - hw); x <= cx + hw; x++) put(x, y, x > cx ? hex("#c4aec4") : hex("#8a80a4"), CASTLE); } };
  rect(117, 18, 123, 28, hex("#a898b8"), CASTLE); rect(126, 18, 132, 28, hex("#a898b8"), CASTLE);
  spire(120, 4, 18, 3.5); spire(129, 4, 18, 3.5);
  for (const sx of [117, 123, 126, 132]) spire(sx, 13, 19, 0.8);
  rect(136, 14, 145, 30, hex("#a898b8"), CASTLE); rect(141, 14, 145, 30, hex("#c4aec4"), CASTLE);
  for (let y = 7; y < 14; y++) { const hw = 5 * Math.sqrt(clamp(1 - ((14 - y) / 7) ** 2)); for (let x = Math.round(140.5 - hw); x <= 140.5 + hw; x++) put(x, y, x > 141 ? hex("#88a49c") : hex("#6a8a84"), CASTLE); }
  put(140, 6, hex("#8a80a4")); put(141, 6, hex("#8a80a4")); put(140, 5, hex("#8a80a4"));
  for (let y = 17; y < 28; y += 4) { put(138, y, hex("#6e6890")); put(138, y + 1, hex("#6e6890")); put(142, y, hex("#6e6890")); put(142, y + 1, hex("#6e6890")); }
  // 3. the far bank on the left: a jumble of roofs and small towers
  for (let x = 0; x < 110; x++) {
    const h = 6 + Math.floor(hash(Math.floor(x / 6), 1) * 6), top = WL - h - (hash(Math.floor(x / 6), 2) < 0.12 ? 7 : 0);
    for (let y = top; y < WL; y++) {
      if (kind[y * W + x] === CASTLE) continue;
      const roof = y < top + 3;
      put(x, y, roof ? hex("#8a80a4") : (x % 3 === 0 && y % 3 === 1 ? hex("#6e6890") : hex("#c4aec4")), BANK);
    }
  }
  // 4. water behind the bridge: the sky and bank mirrored, darker
  const sky = rgb.slice();
  for (let y = WL; y < H; y++) for (let x = 0; x < W; x++) {
    const sy = clamp(2 * WL - y - 1 + Math.round((noise2(x / 7, y / 1.4, 9) - 0.5) * 2), 0, WL - 1), i = (sy * W + x) * 3;
    put(x, y, mix([sky[i], sky[i + 1], sky[i + 2]], hex("#6a6890"), 0.28), WATER);
  }
  // 5. the bridge in perspective: big near the tower on the left, smaller to the right
  const sc = (x) => lerp(1.25, 0.62, x / W), deck = (x) => lerp(66, 58, x / W);
  const u = new Float32Array(W + 1);
  for (let x = 1; x <= W; x++) u[x] = u[x - 1] + 1 / (24 * sc(x));
  const foot = (x) => deck(x) + 17 * sc(x);
  const statues = [];
  for (let x = 30; x < W; x++) {
    const s = sc(x), d = Math.round(deck(x)), f = foot(x), fr = (u[x] + 0.5) % 1;
    const pier = fr < 0.22, q = (fr - 0.22) / 0.78;
    const spring = d + 8 * s, r = 10 * s;
    const archTop = spring - r * 0.8 * Math.sqrt(clamp(1 - (2 * q - 1) ** 2));
    for (let y = d; y < f; y++) {
      if (!pier && y > archTop && y < f) continue;
      let c;
      if (y === d) c = hex("#8a6e74");
      else if (y < d + 2.5 * s) c = hex("#54465c");
      else if (y < d + 3 * s + 1) c = hex("#3c3248");
      else c = pier && fr > 0.16 ? hex("#6e5a6a") : hex("#54465c");
      if (!pier && Math.abs(y - archTop) < 1) c = hex("#6e5a6a");
      put(x, y, c, BRIDGE);
    }
    if (Math.abs(fr - 0.11) < 0.5 / (24 * s)) statues.push([x, d, s]);
  }
  // statues on the parapet above each pier
  statues.forEach(([x, d, s], k) => {
    const h = Math.round(11 * s), w = Math.max(1, Math.round(1.6 * s)), DK = hex("#1e1828"), DK2 = hex("#2c2438");
    for (let y = d - Math.round(2 * s); y < d; y++) for (let dx = -w - 1; dx <= w + 1; dx++) put(x + dx, y, DK2, BRIDGE);
    for (let y = d - h; y < d - 2 * s; y++) { const t = (y - (d - h)) / h, hw = t < 0.18 ? w * 0.6 : w * (0.8 + t * 0.6); for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) put(x + dx, y, DK, BRIDGE); }
    if (k % 3 === 0) for (let j = 0; j < 4 * s; j++) put(x + w + 1 + Math.floor(j / 2), d - h + 2 + j, DK, BRIDGE); // raised arm
    if (k % 3 === 1) { for (let y = d - h - 3; y < d - h + 2; y++) put(x, y, DK, BRIDGE); put(x - 1, d - h - 2, DK); put(x + 1, d - h - 2, DK); } // a cross
  });
  // 6. the gothic gate tower on the left
  const TX0 = 4, TX1 = 34, TT = 26;
  for (let y = TT; y < foot(TX1) + 1; y++) for (let x = TX0; x <= TX1; x++) {
    let c = x > TX1 - 6 ? hex("#6e5a6a") : hex("#3c3248");
    if (x > TX1 - 3) c = hex("#8a6e74");
    if ((y - TT) % 9 === 0) c = hex("#2c2438");
    put(x, y, c, TOWER);
  }
  // gate arch, windows
  for (let y = 70; y < 86; y++) for (let x = 13; x < 26; x++) if (y > 74 || Math.hypot(x - 19, y - 75) < 6.4) put(x, y, hex("#1e1828"), TOWER);
  for (const [wx, wy] of [[12, 34], [24, 34], [12, 50], [24, 50]]) rect(wx, wy, wx + 2, wy + 6, hex("#1e1828"), TOWER);
  // steep roof with corner turrets
  for (let y = 4; y < TT; y++) { const hw = ((y - 4) / (TT - 4)) * 15; for (let x = Math.round(19 - hw); x <= 19 + hw; x++) put(x, y, x > 19 + hw - 3 ? hex("#54465c") : hex("#2c2438"), TOWER); }
  for (const cx of [5, 33]) for (let y = 14; y < TT + 2; y++) { const hw = Math.min(2, (y - 14) / 4); for (let x = Math.round(cx - hw); x <= cx + hw; x++) put(x, y, hex("#2c2438"), TOWER); }
  for (let y = 0; y < 4; y++) put(19, y, hex("#2c2438"), TOWER);
  // 7. water in front of the bridge: the bridge mirrored about its feet
  const now = rgb.slice();
  for (let x = 0; x < W; x++) {
    const f = Math.ceil(x <= TX1 ? foot(TX1) : foot(x));
    for (let y = f; y < H; y++) {
      const sy = clamp(2 * f - y - 1 + Math.round((noise2(x / 6, y / 1.3, 4) - 0.5) * 2), 0, H - 1), i = (sy * W + x) * 3;
      let c = mix([now[i], now[i + 1], now[i + 2]], hex("#6a6890"), 0.3 + (y - f) / 120);
      put(x, y, c, WATER);
    }
  }
  // the sun's path on the water, steady
  for (let y = WL; y < H; y++) for (let x = SX - 8; x <= SX + 8; x++) {
    const i = y * W + x; if (kind[i] !== WATER) continue;
    const a = clamp(1 - Math.abs(x - SX) / (3 + (y - WL) * 0.12)) * (noise2(x / 2, y / 0.8, 6) > 0.4 ? 0.55 : 0.15);
    C.add(x, y, hex("#e8b894"), a);
  }

  const base = rgb.slice(), out = rgb, enc = encoder(PAL);
  const MIST = hex("#d8c0c0"), MIST2 = hex("#c8b4bc"), DK = hex("#1e1828"), BIRD = hex("#3c3248");
  const walkers = Array.from({ length: 7 }, (_, i) => ({ sp: (1.3 + hash(i, 4) * 1.2) * (i % 2 ? -1 : 1), ph: hash(i, 9) * 400 }));

  return (t) => {
    out.set(base);
    // people crossing the bridge: heads and shoulders above the parapet
    for (const w of walkers) {
      const span = W - 40, p = (((t * w.sp + w.ph) % span) + span) % span, x = Math.round(38 + p);
      const s = sc(x), d = Math.round(deck(x)), h = Math.round(5 * s);
      const bob = Math.floor(t * 3 + w.ph) & 1;
      for (let y = d - h - bob; y < d; y++) { put(x, y, DK); if (y > d - h + 1) put(x + 1, y, DK); }
      put(x, d - h - 1 - bob, DK);
    }
    // mist drifting low over the river
    for (let y = WL - 3; y < H; y++) {
      const env = clamp(1 - Math.abs(y - 80) / 22);
      for (let x = 0; x < W; x++) {
        const k = kind[y * W + x];
        if (k !== WATER && k !== BANK) continue;
        const n = fbm(x / 28 - t * 0.07, y / 4, 3, 13);
        C.add(x, y, n > 0.6 ? MIST : MIST2, clamp((n - 0.42) * 2.4) * env * 0.65);
      }
    }
    // a flock of birds crossing the sky
    const bt = (t % 24) / 24, fx = lerp(-30, W + 20, bt), fy = 22 + Math.sin(bt * 5) * 3;
    for (let b = 0; b < 6; b++) {
      const x = Math.round(fx - (b % 3) * 6 - (b > 2 ? 3 : 0)), y = Math.round(fy + Math.floor(b / 3) * 3 + (b % 3) * 1.5 + Math.sin(t + b));
      const up = Math.sin(t * 8 + b * 1.7) > 0;
      put(x, y, BIRD); put(x - 1, y - (up ? 1 : 0), BIRD); put(x + 1, y - (up ? 1 : 0), BIRD);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"charles-bridge-dawn":()=>{
/* charles-bridge-dawn: the old stone bridge with its statues and gate tower at dawn, the castle on the hill, hand-built.
 * Painted once: the dawn sky, the castle and cathedral spires on the far hill, the river, the arched
 * bridge with its row of statues and the gothic tower at its end. Each frame adds mist on the river,
 * early walkers crossing the bridge, swans and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, person, across, arch, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FAR = 2, RIVER = 3, BRIDGE = 4;
const DECK = 66;

const base = new Canvas();
base.sky([[0, "#7a8ab8"], [0.5, "#d8b0b8"], [0.85, "#ffd0a8"], [1, "#ffe4c0"]], SKY, 0, 62);
base.glow(150, 50, 4, 36, "#fff4d8", 0.55, SKY);
// the castle hill: long palace front, the cathedral's spires, roofs and trees below
base.ridge({ base: 0.56, amp: 0.04, f: 2, seed: 3, top: "#a8a0b8", bot: "#8a84a0", depth: 10, m: FAR });
base.rect(24, 40, 118, 52, (x) => mix(hex("#e8dcd8"), hex("#a89cb0"), clamp((x - 24) / 94)), FAR);
for (let x = 26; x < 116; x += 4) base.rect(x, 43, x + 2, 46, "#7a7090", FAR);
for (const [x, h] of [[70, 34], [78, 30], [88, 24]]) { base.rect(x, 52 - h, x + 4, 52, "#9a92a8", FAR); base.poly([[x - 1, 52 - h], [x + 5, 52 - h], [x + 2, 52 - h - 10]], "#7a7290", FAR); }
for (let x = 0; x < W; x++) for (let y = 52; y < 62; y++) if (fbm(x / 4, y / 3, 3, 5) > 0.45) base.put(x, y, mix(hex("#b89aa0"), hex("#7a7088"), (y - 52) / 10), FAR);
// the river
base.rect(0, 62, W, H, (x, y) => {
  const u = (y - 62) / (H - 62), path = Math.exp(-((x - 150) ** 2) / (40 + u * 900));
  return mix(mix(hex("#d8b4b4"), hex("#6a7090"), clamp(u * 1.1)), hex("#ffe0b8"), clamp(path * 0.7 + (Math.sin(y * 2 + Math.sin(x * 0.2)) > 0.65 ? 0.08 : 0)));
}, RIVER);
// the bridge: a long deck on arches, parapet, statues on the parapet, the gothic tower at the near end
base.rect(0, DECK - 2, 168, DECK + 6, (x, y) => mix(hex("#c8b0a8"), hex("#7a6a74"), clamp((y - DECK + 2) / 10 + noise2(x / 2, y / 2, 3) * 0.15)), BRIDGE);
for (let x = -6; x < 168; x += 24) arch(base, x, DECK + 6, 18, 12, "#5a5068", BRIDGE);
base.rect(0, DECK + 6, 168, DECK + 7, "#8a7a80", BRIDGE);
for (let x = 6; x < 160; x += 16) { // statues: dark baroque figures on plinths
  base.rect(x - 1, DECK - 5, x + 2, DECK - 2, "#6a5a66", BRIDGE);
  base.rect(x - 1, DECK - 12, x + 2, DECK - 5, "#3a3240", BRIDGE); base.put(x, DECK - 13, "#3a3240", BRIDGE); base.put(x + 2, DECK - 9, "#3a3240", BRIDGE);
}
base.rect(162, 26, 186, DECK + 8, (x, y) => mix(hex("#a89098"), hex("#4a4050"), clamp((x - 162) / 24 * 0.8 + noise2(x / 2, y / 2, 4) * 0.1)), BRIDGE);
base.poly([[160, 26], [188, 26], [174, 8]], (x) => mix(hex("#6a6a88"), hex("#3a3a52"), clamp((x - 160) / 28)), BRIDGE);
for (const x of [161, 186]) base.poly([[x - 2, 26], [x + 3, 26], [x + 0.5, 16]], "#4a4a62", BRIDGE);
arch(base, 168, 50, 12, DECK - 46, "#2a2232", BRIDGE);
for (const y of [32, 40]) base.rect(170, y, 178, y + 4, "#3a3242", BRIDGE);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#fff8ec", "#1e1a24", "#ffffff", "#c84a3a", "#2a4a7a"] });

const meta = {
  slug: "charles-bridge-dawn",
  name: "Charles Bridge Dawn",
  category: "cities",
  note: "The old stone bridge with its row of statues and gothic gate tower at dawn, the castle on the hill beyond, mist on the river and the first walkers crossing.",
  tags: ["prague", "bridge", "czech", "castle", "dawn", "landmark", "halftone", "river"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 64, y1: 90, c: "#fff8ec", a: 0.55, speed: 0.05, scale: 26, cut: 0.44 });
    for (const [ph, c, dir] of [[0.1, "#c84a3a", 1], [0.5, "#2a4a7a", -1], [0.75, "#fff8ec", 1]]) {
      const u = across(t, 3, ph, 168, 10), x = dir > 0 ? u : 168 - u;
      person(f, x, DECK - 3, { body: c, head: "#f0d0b0", step: Math.floor(t * 4 + ph * 9) });
    }
    // swans gliding on the river
    for (const [ph, y] of [[0.2, 92], [0.65, 100]]) {
      const x = across(t, 2, ph);
      f.rect(x, y - 1, x + 4, y + 1, "#ffffff"); f.rect(x + 4, y - 4, x + 5, y - 1, "#ffffff"); f.put(x + 5, y - 4, "#c84a3a");
    }
    birds(f, t, { n: 5, y: 18, period: 15, c: "#1e1a24", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"chichen-itza-equinox":()=>{
/* chichen-itza-equinox: the stepped pyramid at Chichen Itza at golden hour on the equinox, hand-built.
 * Painted once: sky, the low sun, the jungle line, nine terraces with their risers and ledges, the
 * shaded side, the great stair, the temple on top and the lawn. Each frame adds the serpent of light
 * forming down the stair, drifting cloud, birds and visitors crossing the lawn. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, ramp, birds, clouds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, JUNGLE = 2, STONE = 3, STAIR = 4, LAWN = 5;
const CX = 96, BASE = 88, TOP = 34, HB = 60, HT = 15; // pyramid centre, base and top rows, half widths
const STEPS = 9;
const halfAt = (y) => lerp(HB, HT, (BASE - y) / (BASE - TOP));

const base = new Canvas();
// sky: deep blue overhead to a hot band at the horizon, the sun low on the left
base.sky([[0, "#c48a7e"], [0.3, "#e8a072"], [0.6, "#f4b46e"], [0.85, "#ffd08a"], [1, "#ffe0a8"]], SKY, 0, 84);
base.glow(38, 46, 6, 36, "#fff4d0", 0.6, SKY);
// the jungle on the horizon, two layers
base.ridge({ base: 0.8, amp: 0.035, f: 9, seed: 4, top: "#8a8456", bot: "#5e6a3c", depth: 8, m: JUNGLE });
base.ridge({ base: 0.83, amp: 0.03, f: 14, seed: 9, top: "#62703e", bot: "#4a5a30", depth: 6, m: JUNGLE });
// the pyramid: shaded right flank first, then the lit front with terraces
base.poly([[CX + HB, BASE], [CX + HB + 5, BASE - 2], [CX + HT + 2, TOP], [CX + HT, TOP]], (x, y) => {
  const n = noise2(x / 2.2, y / 2.2, 3) * 0.15;
  return mix(hex("#a07258"), hex("#c08c66"), clamp(0.4 + n + ((BASE - y) % 6 < 1.2 ? 0.25 : 0)));
}, STONE);
const stepH = (BASE - TOP) / STEPS;
for (let y = TOP; y < BASE; y++) {
  const hw = halfAt(y), k = (BASE - y) / stepH, f = k - Math.floor(k); // f: 0 at a step's foot, 1 at its lip
  for (let x = Math.round(CX - hw); x <= CX + hw; x++) {
    const side = (x - (CX - hw)) / (2 * hw); // 0 left, 1 right; the sun is on the left
    const n = noise2(x / 1.8, y / 1.8, 5) * 0.12 + fbm(x / 9, y / 9, 2, 8) * 0.12;
    let c = mix(hex("#ffdca0"), hex("#c48e68"), clamp(side * 0.6 + n));
    if (f > 0.82) c = mix(c, hex("#ffe2a8"), 0.55);      // the ledge catches the light
    else if (f < 0.25) c = mix(c, hex("#9a6a52"), 0.45); // shadow at the foot of each riser
    base.put(x, y, c, STONE);
  }
}
// the great stair up the middle, with its balustrades
for (let y = TOP; y < BASE + 1; y++) {
  const w = lerp(9, 6.5, (BASE - y) / (BASE - TOP));
  for (let x = Math.round(CX - w); x <= CX + w; x++) {
    const edge = Math.abs(x - CX) > w - 1.5;
    const tread = (y % 2 === 0);
    base.put(x, y, edge ? hex("#d8a878") : tread ? hex("#fff0c8") : hex("#ecc898"), STAIR);
  }
}
// serpent heads at the foot of the stair
for (const sx of [-1, 1]) base.ellipse(CX + sx * 9.5, BASE - 1, 3, 2, "#7a5240", STAIR);
// the temple on top
base.rect(CX - 13, 21, CX + 14, TOP + 1, (x, y) => mix(hex("#ffd8a0"), hex("#c08a62"), clamp((x - (CX - 13)) / 27 * 0.8 + noise2(x, y, 7) * 0.1)), STONE);
base.rect(CX - 15, 19, CX + 16, 21, "#ecbf8a", STONE);
for (let x = CX - 13; x <= CX + 13; x += 3) base.rect(x, 17, x + 2, 19, "#dcae7c", STONE);
for (const dx of [-8, -1, 6]) base.rect(CX + dx, 26, CX + dx + 3, TOP + 1, "#5a3a2c", STONE);
// lawn, a path to the stair, and jungle trees closing the sides
base.rect(0, BASE, W, H, (x, y) => {
  const n = fbm(x / 6, y / 3, 3, 12);
  const path = Math.abs(x - CX) < lerp(9, 30, (y - BASE) / (H - BASE));
  return path ? mix(hex("#f0d4a0"), hex("#d4ae7e"), n) : mix(hex("#a6b85c"), hex("#6e8c3c"), clamp((y - BASE) / 24 + n * 0.5));
}, LAWN);
for (const [x0, x1, s] of [[0, 34, 21], [158, W, 37]]) {
  for (let y = 40; y < H; y++) for (let x = x0; x < x1; x++) {
    const edge = x0 === 0 ? x1 - x : x - x0;
    const n = fbm(x / 7, y / 7, 4, s) + edge / 40 - (y - 40) / 160;
    if (n > 0.72 - (y > 80 ? 0.2 : 0)) base.put(x, y, mix(hex("#3e5028"), hex("#6e8a3a"), clamp(fbm(x / 3, y / 3, 2, s + 1))), JUNGLE);
  }
}

balance(base);
const PAL = fitPalette(base, { n: 54, extras: ["#fff6d8", "#1a1210", "#2a1c18", "#e8dccb"] });

const meta = {
  slug: "chichen-itza-equinox",
  name: "Chichen Itza Equinox",
  category: "cities",
  note: "The stepped pyramid at Chichen Itza at golden hour on the equinox, the serpent of light forming down its stair while visitors cross the lawn and birds fly home.",
  tags: ["chichen-itza", "pyramid", "mexico", "wonder", "landmark", "golden-hour", "halftone", "maya"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const PEOPLE = [[0.0, 0.9, 1], [0.35, 1.2, -1], [0.6, 0.7, 1], [0.8, 1.0, -1]];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.38, 0.14, 1.2, "#f2b48a", 0.5], [0.7, 0.3, 0.24, 1, "#c99098", 0.35], [0.95, 0.24, 0.08, 0.8, "#f7cfa0", 0.6]], SKY, 0.75);
    // the serpent of light: seven triangles of sun appear down the right balustrade, then fade, over 24 s
    const cyc = (t % 24) / 24, lit = clamp(cyc * 1.6) * 7;
    for (let i = 0; i < 7; i++) {
      const a = clamp(lit - i) * clamp((1 - cyc) * 6);
      if (a <= 0) continue;
      const y0 = TOP + 3 + i * 7.2;
      for (let dy = 0; dy < 6; dy++) for (let dx = 0; dx <= Math.round((6 - dy) / 2); dx++) {
        const y = y0 + dy, x = CX + lerp(6.5, 9, (y - TOP) / (BASE - TOP)) + 1 + dx;
        f.add(x, y, "#fff6d8", a * 0.9);
      }
    }
    birds(f, t, { n: 7, y: 16, period: 20, c: "#1a1210", only: SKY });
    // visitors walking the lawn, tiny figures with a step in their stride
    PEOPLE.forEach(([ph, sp, dir], i) => {
      const u = ((t * 0.012 * sp + ph) % 1 + 1) % 1, x = dir > 0 ? lerp(-4, W + 4, u) : lerp(W + 4, -4, u);
      const y = 96 + i * 3, step = Math.floor(t * 4 + i) % 2;
      f.put(x, y - 3, "#e8dccb"); f.put(x, y - 2, i % 2 ? "#b84a3a" : "#3a5a8a"); f.put(x, y - 1, i % 2 ? "#b84a3a" : "#3a5a8a");
      f.put(x - step, y, "#2a1c18"); f.put(x + 1 - step, y, "#2a1c18");
    });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"colosseum-golden-hour":()=>{
/* colosseum-golden-hour: the great stone amphitheatre glowing at golden hour with scooters passing and birds overhead, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#6a9ac8", "#8ab0cc", "#c8c0a8", "#e8c088", "#f4a860", 8],
  ["#fff4d0", "#ffd890", 2],
  ["#f0c888", "#e0b078", "#c89460", "#b07c50", 5],
  ["#8a5a40", "#6a4030", "#4a2c22", "#2e1c18", 4],
  ["#a07858", "#c49a70", 2],
  ["#2a3424", "#3e4a30", "#56603c", 3],
  ["#6a625c", "#a89a8a", "#c4b4a0", 3],
  ["#d84a3a", "#e8d4a8", "#3a6ab0", "#e0b040", "#40a080", 5],
  ["#1e1c22", "#3a3640", 2],
]);

const meta = {
  slug: "colosseum-golden-hour", name: "Colosseum Golden Hour", category: "cities",
  note: "The great arched amphitheatre glows gold in the low evening sun as scooters buzz past on the road and a flock of birds wheels overhead.",
  tags: ["colosseum", "rome", "landmark", "sunset", "scooters", "halftone", "travel", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, WALL = 2, TREE = 3, ROAD = 4;
const CX = 104, GROUND = 84;

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind, rgb } = C;
  const SX = 15, SY = 62;
  // 1. sky: blue above, gold and amber toward the low sun on the left
  for (let y = 0; y < GROUND; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#6a9ac8"], [0.35, "#8ab0cc"], [0.6, "#c8c0a8"], [0.82, "#e8c088"], [1, "#f4a860"]], y / 78);
    const d = Math.hypot(x - SX, y - SY);
    c = mix(c, hex("#f4a860"), clamp(1 - d / 60) ** 2 * 0.55);
    c = mix(c, hex("#ffd890"), clamp(1 - d / 16) ** 2 * 0.6);
    if (d < 4.3) c = d < 3 ? hex("#fff4d0") : hex("#ffd890");
    put(x, y, c, SKY);
  }
  for (const [cy, x0, x1] of [[18, 30, 110], [26, 120, 186], [12, 140, 190]]) for (let x = x0; x < x1; x++) {
    const a = Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 0.5;
    C.add(x, cy, hex("#e8c088"), a); C.add(x, cy + 1, hex("#c8c0a8"), a * 0.7);
  }
  // distant trees and roofs along the horizon
  for (let x = 0; x < W; x++) { const top = 74 + Math.round((noise2(x / 4, 3, 2) - 0.5) * 6); for (let y = top; y < GROUND; y++) put(x, y, mix(hex("#56603c"), hex("#a07858"), 0.35), TREE); }
  // 2. the amphitheatre: an inner ring seen through the broken side, then the outer wall
  const STOREYS = [[70, GROUND], [56, 70], [42, 56], [28, 42]]; // [top, bottom], ground floor first
  const wall = (Rx, nA, topAt, lit0, lit1, sh) => {
    const dA = Math.PI / 2 / nA;
    for (let x = Math.floor(CX - Rx); x <= CX + Rx; x++) {
      const s = (x + 0.5 - CX) / Rx; if (Math.abs(s) >= 1) continue;
      const th = Math.asin(s), cs = Math.cos(th), sag = Math.round(3 * s * s);
      const f = (((th / dA) % 1) + 1) % 1, pier = f < 0.32, q = (f - 0.32) / 0.68, hw = 0.34 * dA * Rx * cs;
      const light = clamp(0.75 - s * 0.6), top = topAt(x);
      for (let y = Math.floor(top); y < GROUND + sag; y++) {
        const yy = y - sag;
        let c = mix(hex(lit1), hex(lit0), light);
        if (pier && f > 0.24) c = mix(c, hex(sh), 0.35); // shaded side of each pier
        let st = 0; while (st < 3 && yy < STOREYS[st][0]) st++;
        const [sT, sB] = STOREYS[st];
        if (yy === sT || yy === sT + 1) c = mix(hex(lit0), hex("#fff4d0"), 0.1 * light); // cornice
        if (yy === sT + 1) c = mix(c, hex(sh), 0.3);
        if (!pier && st < 3 && hw > 0.6) {
          const spring = sT + 3 + Math.max(1.5, hw), archTop = spring - Math.max(1.5, hw) * Math.sqrt(clamp(1 - (2 * q - 1) ** 2));
          if (yy > archTop && yy < sB - (st === 0 ? 0 : 1)) c = yy > sB - 4 && st > 0 ? hex("#6a4030") : mix(hex("#4a2c22"), hex("#8a5a40"), clamp(light * 0.6 + (yy > spring + 4 ? 0.2 : 0)));
        }
        if (st === 3 && !pier && q > 0.3 && q < 0.7 && yy > sT + 5 && yy < sT + 9 && Math.floor(th / dA) % 2 === 0) c = hex("#6a4030");
        put(x, y, c, WALL);
      }
    }
  };
  const jag = (x) => (noise2(x / 2.2, 7, 4) - 0.5) * 5;
  const outerTop = (x) => { const k = clamp((x - 118) / 14); return lerp(28, 50, k) + (k > 0 && k < 1 ? jag(x) * 1.5 : k >= 1 ? jag(x) * 0.6 : 0); };
  const innerTop = (x) => 32 + jag(x) * 0.8 + clamp((x - 160) / 10) * 12;
  wall(64, 9, innerTop, "#e0b078", "#c49a70", "#6a4030");
  wall(76, 10, outerTop, "#f0c888", "#c89460", "#6a4030");
  // the left end where the wall was cut and buttressed
  for (let y = 28; y < GROUND + 3; y++) for (let x = Math.floor(CX - 76); x < CX - 72; x++) put(x, y, mix(hex("#b07c50"), hex("#c89460"), (x - CX + 76) / 4), WALL);
  // 3. umbrella pines framing both sides
  const pine = (cx, cy, rx, ry, trunkX) => {
    for (let y = cy - ry; y < cy + ry; y++) for (let x = cx - rx; x < cx + rx; x++) {
      const n = fbm(x / 4, y / 3, 3, cx), dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy * 1.4 < 0.9 + (n - 0.5) * 0.7 && y < cy + ry * 0.5) put(x, y, n > 0.58 ? hex("#3e4a30") : hex("#2a3424"), TREE);
    }
    for (let y = cy; y < GROUND + 4; y++) { const tx = Math.round(lerp(trunkX, cx, (GROUND + 4 - y) / (GROUND + 4 - cy))); put(tx, y, hex("#2e1c18"), TREE); put(tx + 1, y, hex("#2e1c18"), TREE); }
  };
  pine(-2, 40, 14, 8, 2); pine(186, 52, 18, 8, 182);
  // 4. road and kerb
  for (let y = GROUND; y < H; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < GROUND + 4) c = mix(hex("#a89a8a"), hex("#c49a70"), 0.3 + (noise2(x / 3, y, 6) - 0.5) * 0.4);
    else if (y === GROUND + 4) c = hex("#6a625c");
    else c = mix(hex("#c4b4a0"), hex("#a89a8a"), (y - GROUND) / 24);
    if (y === 99 && x % 10 < 5) c = hex("#c49a70");
    put(x, y, c, ROAD);
  }

  const base = rgb.slice(), out = rgb, enc = encoder(PAL);
  const DK = hex("#1e1c22"), DK2 = hex("#3a3640"), BIRD = hex("#2e1c18");
  const COLS = [hex("#d84a3a"), hex("#e8d4a8"), hex("#3a6ab0"), hex("#e0b040"), hex("#40a080")];
  const scooter = (x0, y0, dir, col, coat, t) => {
    const X = (d) => d, S = 2;
    const put = (dx, dy, c) => { const px = x0 + dir * dx * S, py = y0 + (dy - y0) * S; for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) C.put(px + a, py + b, c); };
    const x = 0, y = y0;
    // wheels
    for (const wx of [0, 9]) { put(X(wx), y, DK); put(X(wx + 1), y, DK); put(X(wx), y - 1, DK2); put(X(wx + 1), y - 1, DK2); put(X(wx - 1), y - 1, DK); put(X(wx + 2), y - 1, DK); }
    // body: rounded rear cowl, floorboard, front shield and handlebar column
    for (let d = -1; d <= 4; d++) { put(X(d), y - 2, col); put(X(d), y - 3, col); }
    for (let d = 0; d <= 3; d++) put(X(d), y - 4, col);
    for (let d = 5; d <= 8; d++) put(X(d), y - 2, DK2);
    for (let k = 2; k <= 7; k++) put(X(9 - (k > 5 ? 1 : 0)), y - k, col);
    put(X(8), y - 8, DK); put(X(7), y - 8, DK); put(X(10), y - 6, hex("#fff4d0"));
    // rider
    for (let k = 0; k < 5; k++) { put(X(2), y - 5 - k, coat); put(X(3), y - 5 - k, coat); }
    put(X(4), y - 8, coat); put(X(5), y - 8, coat); put(X(6), y - 8, coat);
    put(X(4), y - 4, DK); put(X(5), y - 3, DK); put(X(6), y - 3, DK);
    put(X(2), y - 10, DK); put(X(3), y - 10, DK); put(X(2), y - 11, DK); put(X(3), y - 11, DK);
  };
  const rides = [
    { sp: 16, ph: 0, dir: 1, y: 99, c: 0, k: 2 }, { sp: 12, ph: 120, dir: -1, y: 105, c: 3, k: 1 },
    { sp: 19, ph: 150, dir: 1, y: 99, c: 4, k: 0 }, { sp: 14, ph: 230, dir: -1, y: 105, c: 2, k: 2 },
  ];

  return (t) => {
    out.set(base);
    for (const r of rides) {
      const span = W + 60, p = ((t * r.sp + r.ph) % span + span) % span, x = r.dir > 0 ? p - 30 : W + 30 - p;
      scooter(Math.round(x), r.y, r.dir, COLS[r.c], r.k === 0 ? DK2 : COLS[(r.c + 2) % 5], t);
    }
    // a flock of birds wheeling over the arena, drifting across
    const bt = (t % 30) / 30, fx = lerp(-40, W + 40, bt);
    for (let b = 0; b < 14; b++) {
      const a = t * 0.6 + b * 0.45, x = Math.round(fx + Math.cos(a) * (8 + (b % 4) * 3) + (b % 5) * 2), y = Math.round(16 + Math.sin(a * 1.3) * 5 + (b % 3) * 2);
      const up = Math.sin(t * 9 + b * 2.1) > 0;
      put(x, y, BIRD); put(x - 1, y - (up ? 1 : 0), BIRD); put(x + 1, y - (up ? 1 : 0), BIRD);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"desert-needle-skyline":()=>{
/* desert-needle-skyline: a needle supertall over a desert city at night, hand-built picture scene. Static: sky, moon, towers, needle, highway, dunes. Per frame: windows switching and cars on the highway. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#0c1230", "#18204a", "#2c2e62", "#4a3e72", "#7a5078", "#a8687a", 12],
  ["#fff6e4", "#f0e6d0", 2],
  ["#10142a", "#1a2040", "#262e56", "#343e6c", 4],
  ["#4a5a8c", "#6a7aa8", "#8a9ac0", 3],
  ["#f0c070", "#d89a50", "#a0c0e8", "#7090c0", 4],
  ["#2a2a3a", "#3a3848", 2],
  ["#f0a040", "#c07830", 2],
  ["#e8d4a0", "#e04030", "#a02820", 3],
  ["#2a2030", "#3e3040", "#5a4450", "#7a5a5e", 4],
]);

const meta = {
  slug: "desert-needle-skyline", name: "Desert Needle Skyline", category: "cities",
  note: "A needle thin supertall tower rises over a glittering desert city at night, with lit windows changing, cars streaming along the highway and a full moon above the dunes.",
  tags: ["skyline", "night", "desert", "skyscraper", "city", "traffic", "moon", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, TOWER = 1, ROAD = 2, SAND = 3;
const BASE = 76, ROADY = 80;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const MOON = [36, 17], MOONR = 4.5;
  // 1. night sky with the city's glow low on the horizon
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#0c1230"], [0.3, "#18204a"], [0.48, "#2c2e62"], [0.64, "#4a3e72"], [0.8, "#7a5078"], [1, "#a8687a"]], y / BASE);
    c = mix(c, hex("#2c2e62"), clamp(1 - Math.hypot(x - MOON[0], y - MOON[1]) / 22) * 0.6);
    put(x, y, c, SKY);
  }
  for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, 1) * W), y = Math.floor(hash(i, 2) * 34); if (Math.hypot(x - MOON[0], y - MOON[1]) > 9) put(x, y, hex("#4a5a8c")); }
  for (let y = MOON[1] - 6; y <= MOON[1] + 6; y++) for (let x = MOON[0] - 6; x <= MOON[0] + 6; x++) {
    const d = Math.hypot(x - MOON[0], y - MOON[1]);
    if (d < MOONR) put(x, y, d < MOONR - 1.2 ? hex("#fff6e4") : hex("#f0e6d0"));
  }
  // 2. towers: a band of ordinary towers, then the needle in the middle
  const winCells = [];
  const tower = (x0, w, top, kind, seed) => {
    for (let y = Math.floor(top); y < BASE; y++) {
      let a = x0, b = x0 + w;
      if (kind === 1 && y < top + w) { const k = (y - top) / w; a = x0 + (1 - k) * w * 0.5; b = x0 + w - (1 - k) * w * 0.5; }         // pointed crown
      if (kind === 2 && y < top + w * 1.4) { const k = (y - top) / (w * 1.4); b = x0 + w * Math.sqrt(k); }                            // sail shaped
      for (let x = Math.floor(a); x < b; x++) {
        const u = (x - x0) / w;
        let c = mix(hex("#262e56"), hex("#10142a"), u);
        if (x === Math.floor(a)) c = hex("#4a5a8c");
        const wy = (y - Math.floor(top)) % 3 === 1, wx = (x - x0) % 2 === 1;
        if (wy && wx && y > top + 2) { winCells.push([x, y, hash(x * 31 + y, seed)]); c = hex("#1a2040"); }
        put(x, y, c, TOWER);
      }
    }
    if (kind === 0) for (let y = top - 4; y < top; y++) put(x0 + Math.floor(w / 2), y, hex("#262e56"), TOWER);
  };
  const R = rng(7);
  const BAND = [];
  for (let x = -4; x < W; ) { const w = 6 + Math.floor(R() * 9); BAND.push([x, w]); x += w + Math.floor(R() * 3); }
  // back row, shorter and hazier
  BAND.forEach(([x, w], i) => { const top = BASE - 10 - R() * 18; tower(x + 3, w, top, 0, 100 + i); for (let y = Math.floor(top); y < BASE; y++) for (let xx = x + 3; xx < x + 3 + w; xx++) if (layer[y * W + xx] === TOWER) blend(xx, y, hex("#2c2e62"), 0.3); });
  // front row with crowns, a sail tower on the right
  BAND.forEach(([x, w], i) => { if (i % 2) return; const top = BASE - 14 - R() * 30; tower(x, w, top, i % 3 === 0 ? 1 : 0, 200 + i); });
  tower(164, 14, 30, 2, 300);
  tower(18, 10, 34, 1, 301);
  // the needle: setbacks stepping in round a central core, then a long spire
  const NX = 104;
  const steps = [[76, 13], [64, 11], [54, 9], [45, 7.5], [37, 6], [30, 4.6], [24, 3.4], [19, 2.4]];
  for (let k = 0; k < steps.length; k++) {
    const [yb, hw] = steps[k], yt = k + 1 < steps.length ? steps[k + 1][0] : 14, off = k % 2 ? 1 : -1;
    for (let y = yt; y < yb; y++) {
      const t2 = (y - yt) / (yb - yt), wing = hw * (0.75 + 0.25 * t2);
      for (let x = Math.floor(NX - wing + off); x <= NX + wing + off; x++) {
        const u = (x - (NX - wing + off)) / (2 * wing);
        let c = u < 0.35 ? mix(hex("#6a7aa8"), hex("#4a5a8c"), u / 0.35) : mix(hex("#343e6c"), hex("#1a2040"), (u - 0.35) / 0.65);
        if (Math.abs(x - NX) < 1 && y % 2) c = hex("#8a9ac0");
        if ((y - yt) % 2 === 1 && Math.abs(x - NX) > 1 && x % 2) winCells.push([x, y, hash(x * 13 + y, 77)]);
        put(x, y, c, TOWER);
      }
    }
  }
  for (let y = 0; y < 14; y++) { put(NX, y, y < 3 ? hex("#6a7aa8") : hex("#4a5a8c"), TOWER); if (y > 8) { put(NX - 1, y, hex("#343e6c"), TOWER); put(NX + 1, y, hex("#262e56"), TOWER); } }
  // 3. the elevated highway and its lamps
  for (let y = BASE; y < ROADY + 4; y++) for (let x = 0; x < W; x++) {
    const c = y < ROADY - 1 ? hex("#3a3848") : y === ROADY - 1 ? hex("#5a4450") : y < ROADY + 2 ? hex("#2a2a3a") : hex("#3a3848");
    put(x, y, c, ROAD);
  }
  for (let x = 6; x < W; x += 24) {
    for (let y = BASE - 6; y < BASE; y++) put(x, y, hex("#3a3848"), ROAD);
    put(x + 1, BASE - 6, hex("#f0a040"), ROAD); put(x + 2, BASE - 6, hex("#c07830"), ROAD);
    for (let y = BASE - 5; y < ROADY + 4; y++) for (let xx = x - 3; xx < x + 6; xx++) blend(xx, y, hex("#c07830"), 0.18 * (1 - Math.abs(xx - x - 1) / 5));
  }
  // 4. dunes in front, faintly lit by the city
  for (let x = 0; x < W; x++) {
    const d1 = ROADY + 8 + 5 * Math.sin(x / 23 + 1) + 2 * fbm(x / 9, 1, 3, 3), d2 = ROADY + 16 + 6 * Math.sin(x / 31 + 4) + 2 * fbm(x / 7, 2, 3, 4);
    for (let y = ROADY + 4; y < H; y++) {
      let c;
      if (y < d1) c = mix(hex("#3e3040"), hex("#2a2030"), (y - ROADY - 4) / 8);
      else if (y < d2) c = mix(hex("#7a5a5e"), hex("#3e3040"), clamp((y - d1) / 7));
      else c = mix(hex("#5a4450"), hex("#2a2030"), clamp((y - d2) / 14));
      put(x, y, c, SAND);
    }
  }
  // city glow on the dunes' crests and reflection of the needle's light on the sand
  for (let y = ROADY + 4; y < H; y++) for (let x = NX - 20; x < NX + 20; x++) blend(x, y, hex("#7a5a5e"), 0.12 * (1 - Math.abs(x - NX) / 20));

  const F = makeFrame(rgb, layer, PAL);
  const WARM = hex("#f0c070"), WARM2 = hex("#d89a50"), COOL = hex("#a0c0e8"), COOL2 = hex("#7090c0");
  const HEAD = hex("#e8d4a0"), TAIL = hex("#e04030"), BODY = hex("#10142a");
  const cars = Array.from({ length: 16 }, (_, i) => ({ lane: i % 2, ph: hash(i, 51), sp: 20 + hash(i, 52) * 10, len: 4 + Math.floor(hash(i, 53) * 3) }));
  return (t) => {
    F.begin();
    // windows: each lit or dark, switching now and then
    for (const [x, y, h] of winCells) {
      const slot = Math.floor(t / 7 + h * 13), on = hash(Math.floor(h * 1e6), slot) < 0.55;
      if (!on) continue;
      const c = h < 0.55 ? (h < 0.3 ? WARM : WARM2) : (h < 0.8 ? COOL2 : COOL);
      F.add(x, y, c, 0.55 + h * 0.4);
    }
    // traffic: upper lane heading left (tail lights toward us on the right), lower lane heading right
    for (const c of cars) {
      const span = W + 30, p = ((c.ph * span + t * c.sp) % span + span) % span;
      const x = c.lane ? p - 15 : W + 15 - p, y = c.lane ? ROADY + 1 : ROADY - 2;
      for (let k = 0; k < c.len; k++) { F.add(x + k, y, BODY, 0.9); F.add(x + k, y - 1, BODY, 0.6); }
      const front = c.lane ? x + c.len : x - 1, back = c.lane ? x - 1 : x + c.len;
      F.add(front, y, HEAD, 1); F.add(front + (c.lane ? 1 : -1), y, HEAD, 0.5); F.add(front + (c.lane ? 2 : -2), y, HEAD, 0.25);
      F.add(back, y, TAIL, 1);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"east-river-bridge-sunrise":()=>{
/* east-river-bridge-sunrise: a stone-towered suspension bridge and a city skyline at sunrise, hand-built.
 * A static scene (sunrise sky, the hazy skyline, the bridge with its gothic arched towers,
 * cable web and deck, the river) is painted once; each frame adds the sun, drifting cloud,
 * traffic on the deck, a tugboat with its smoke and wake, and gulls. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#3a3a78", "#5a4a8a", "#8a5a90", "#c06a88", "#e88a7c", "#f8aa78", "#fcc888", 14],
  ["#fff6dc", "#ffe6a8", 2],
  ["#5a3e6c", "#6a4a74", "#80587e", "#9a6a86", "#b47e8c", 5],
  ["#f0a878", "#d08870", 2],
  ["#140e1c", "#1e1626", "#2c2032", "#46303e", "#6a4448", 5],
  ["#1c1c44", "#2a2858", "#3a3470", "#4a3c7a", "#6a4c84", 5],
  ["#f8c088", "#e89878", 2],
  ["#f4c890", "#e83a3a", "#c84a3a", 3],
  ["#9a8a9a", "#b8a8b0", 2],
  ["#e0d0d8", 1],
  ["#d07a88", "#f0a090", 2],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "east-river-bridge-sunrise", name: "East River Bridge Sunrise", category: "cities",
  note: "A suspension bridge with gothic stone towers spans the river at sunrise in front of a hazy skyline, with traffic crossing, a tugboat pushing upstream and gulls overhead.",
  tags: ["new-york", "bridge", "sunrise", "skyline", "river", "tugboat", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, CITY = 1, WATER = 2, BRIDGE = 3;
const HZ = 79;
const deckY = (x) => lerp(88, 74, (x + 5) / 200);
const deckTh = (x) => lerp(5, 2, (x + 5) / 200);

const makeArtwork = function create() {
  const { rgb, layer, put, blend, get } = makeCanvas();
  const SUN = [112, 54], SR = 7;
  // 1. sunrise sky
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#3a3a78"], [0.22, "#5a4a8a"], [0.42, "#8a5a90"], [0.6, "#c06a88"], [0.75, "#e88a7c"], [0.88, "#f8aa78"], [1, "#fcc888"]], y / HZ);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.2);
    c = mix(c, hex("#fcc888"), clamp(1 - d / 50) * 0.55);
    put(x, y, c, SKY);
  }
  // 2. the skyline: hazy towers, a tall spire on the right, sunlit windows
  const towers = [];
  for (let x = -2; x < W;) {
    const w = 4 + Math.floor(hash(x, 1) * 8);
    let h = 8 + Math.floor(hash(x, 2) * 16 + 10 * Math.max(0, Math.sin((x - 100) / 30)));
    if (x > 128 && x < 175) h += 10;
    towers.push([x, w, h]);
    x += w + (hash(x, 3) < 0.25 ? 1 : 0);
  }
  towers.push([143, 7, 50]); // the spire tower
  for (const [x0, w, h] of towers) {
    const top = HZ - h, far = h < 20;
    for (let y = top; y < HZ; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - top) / Math.max(1, h);
      put(x, y, x === x0 + w - 1 ? hex("#b47e8c") : mix(hex(far ? "#9a6a86" : "#80587e"), hex("#6a4a74"), k * 0.6), CITY);
    }
    for (let y = top + 2; y < HZ - 1; y += 3) for (let x = x0 + 1; x < x0 + w - 1; x += 2) if (hash(x * 7, y) < 0.3) put(x, y, hash(x, y) < 0.5 ? hex("#f0a878") : hex("#d08870"), CITY);
    if (h === 50) {
      for (let y = top - 6; y < top; y++) for (let x = x0 + 1 + Math.floor((top - y) / 3); x < x0 + w - 1 - Math.floor((top - y) / 3); x++) put(x, y, hex("#80587e"), CITY);
      for (let y = top - 16; y < top - 6; y++) put(x0 + 3, y, hex("#6a4a74"), CITY);
    }
  }
  // 3. the river: sky mirrored, darker below, a broken path of sunlight
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / (H - HZ);
    let c = ramp([[0, "#6a4c84"], [0.2, "#4a3c7a"], [0.55, "#3a3470"], [0.8, "#2a2858"], [1, "#1c1c44"]], v);
    const src = get(x, HZ - 1 - (y - HZ) * 2);
    if (fbm(x / 14, y * 0.8, 3, 5) > 0.55) c = mix(c, src, 0.35);
    const w = 3 + v * 12;
    if (Math.abs(x - SUN[0]) < w && noise2(x / 3, y * 1.2, 6) > 0.42 + Math.abs(x - SUN[0]) / w * 0.3) c = mix(c, hex(v < 0.3 ? "#f8c088" : "#e89878"), 0.85 - v * 0.3);
    put(x, y, c, WATER);
  }
  // 4. the bridge
  const ST = hex("#2c2032"), ST2 = hex("#46303e"), LIT = hex("#6a4448"), INK = hex("#140e1c"), CAB = hex("#1e1626");
  const tower = (cx, top, w, sc) => {
    const base = H + 2, dk = deckY(cx);
    for (let y = top; y < base; y++) for (let x = Math.round(cx - w / 2); x <= Math.round(cx + w / 2); x++) {
      const rx = x - (cx - w / 2);
      put(x, y, rx > w - 2.5 * sc ? LIT : rx < 1 ? ST2 : (Math.round(y) % Math.max(2, Math.round(6 * sc)) === 0 ? INK : ST), BRIDGE);
    }
    // cornice and cap
    for (let x = Math.round(cx - w / 2 - sc); x <= Math.round(cx + w / 2 + sc); x++) { put(x, top, ST2, BRIDGE); put(x, top + 1, INK, BRIDGE); put(x, top + Math.round(4 * sc), ST2, BRIDGE); }
  };
  // repaint what is seen through arches from a copy of the background
  const bg = rgb.slice(), bgL = layer.slice();
  const T1 = [52, 15, 24, 1], T2 = [160, 46, 11, 0.45];
  tower(...T1); tower(...T2);
  for (const [cx, top, w, sc] of [T1, T2]) {
    const aw = w * 0.27, gap = w * 0.12, aTop = top + 8 * sc, aBot = deckY(cx) - 0.5;
    for (const ax of [cx - gap / 2 - aw, cx + gap / 2]) for (let y = Math.floor(aTop); y < aBot; y++) for (let x = Math.floor(ax + 0.5); x < ax + aw - 0.3; x++) {
      const u = (x + 0.5 - ax) / aw, pointed = aTop + Math.pow(Math.abs(u - 0.5) * 2, 0.7) * aw * 0.9;
      if (y < pointed) continue;
      const i = y * W + x; rgb[i * 3] = bg[i * 3]; rgb[i * 3 + 1] = bg[i * 3 + 1]; rgb[i * 3 + 2] = bg[i * 3 + 2]; layer[i] = bgL[i];
    }
  }
  // deck with a truss band
  for (let x = 0; x < W; x++) {
    const y0 = deckY(x), th = deckTh(x);
    for (let y = Math.round(y0); y < y0 + th; y++) {
      const k = (y - y0) / th;
      put(x, y, k < 0.25 ? ST2 : (x + y) % 3 === 0 ? CAB : INK, BRIDGE);
    }
  }
  // main cables, suspenders and the diagonal stays
  const quad = (a, c, b, s) => [(1 - s) ** 2 * a[0] + 2 * (1 - s) * s * c[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * (1 - s) * s * c[1] + s * s * b[1]];
  const line = (x0, y0, x1, y1, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5); for (let i = 0; i <= n; i++) blend(lerp(x0, x1, i / n), lerp(y0, y1, i / n), c, 0.8, BRIDGE); };
  const A = [T1[0] - 6, T1[1] + 1], B = [T1[0] + 6, T1[1] + 1], Cc = [T2[0] - 2.5, T2[1] + 1], D = [T2[0] + 2.5, T2[1] + 1];
  const spans = [[[-30, 78], [10, 66], A], [B, [106, 108], Cc], [D, [180, 62], [215, 54]]];
  for (const [a, c, b] of spans) {
    for (let s = 0; s <= 1; s += 0.002) { const [x, y] = quad(a, c, b, s); put(x, y, CAB, BRIDGE); put(x, y + 1, INK, BRIDGE); }
    let lastX = -99;
    for (let s = 0.01; s < 1; s += 0.002) {
      const [x, y] = quad(a, c, b, s), rx = Math.round(x);
      if (rx < 0 || rx >= W || rx - lastX < 3) continue;
      lastX = rx;
      if (Math.abs(rx - T1[0]) < 14 || Math.abs(rx - T2[0]) < 7) continue;
      for (let yy = Math.round(y) + 2; yy < deckY(rx); yy++) blend(rx, yy, ST2, 0.8, BRIDGE);
    }
  }
  for (let k = 1; k <= 6; k++) { line(B[0], B[1] + 2, B[0] + k * 8, deckY(B[0] + k * 8), ST2); line(A[0], A[1] + 2, A[0] - k * 8, deckY(A[0] - k * 8), ST2); }
  for (let k = 1; k <= 5; k++) { line(Cc[0], Cc[1] + 1, Cc[0] - k * 5, deckY(Cc[0] - k * 5), ST2); line(D[0], D[1] + 1, D[0] + k * 5, deckY(D[0] + k * 5), ST2); }
  // pier footings in the water
  for (const [cx, , w] of [T1, T2]) for (let y = Math.round(HZ + (cx < 100 ? 18 : 2)); y < H; y++) for (let x = Math.round(cx - w / 2 - 2); x <= cx + w / 2 + 2; x++) put(x, y, INK, BRIDGE);

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const HEAD = hex("#f4c890"), TAIL = hex("#e83a3a"), RED = hex("#c84a3a"), SMOKE = hex("#9a8a9a"), SMOKE2 = hex("#b8a8b0"), GULL = hex("#e0d0d8"), WAKE = hex("#f0a090");
  const cars = Array.from({ length: 16 }, (_, i) => ({ dir: i % 2, ph: hash(i, 4), sp: 9 + hash(i, 5) * 6 }));
  const clouds = [[0.2, 0.35, 12, 1.4, "#d07a88", 0.6], [0.7, 0.28, 22, 1.2, "#f0a090", 0.45], [0.95, 0.4, 34, 1.6, "#d07a88", 0.7], [0.45, 0.22, 40, 1.1, "#f0a090", 0.5]];
  const gulls = [[0, 0, 0], [9, 3, 1.4], [18, -2, 2.6], [5, 7, 3.3]];

  return (t) => {
    F.begin();
    // the sun clearing the skyline
    for (let y = SUN[1] - SR; y <= SUN[1] + SR; y++) for (let x = SUN[0] - SR; x <= SUN[0] + SR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SR) add(x, y, d < SR - 1.3 ? hex("#fff6dc") : hex("#ffe6a8"), 1, SKY);
    }
    for (const [u, len, cy, th, col, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3, C = hex(col);
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.1 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, C, a * 0.75, SKY);
      }
    }
    // traffic on the deck: headlights coming in, tail lights heading out
    for (const c of cars) {
      const span = W + 20, p = ((c.ph * span + t * c.sp) % span), x = c.dir ? W + 10 - p : p - 10;
      const y = Math.round(deckY(x)) - 1, sc = lerp(1, 0.4, x / W);
      const len = Math.max(2, Math.round(4 * sc));
      for (let k = 0; k < len; k++) add(x + k, y, INK, 1, CITY), sc > 0.6 && add(x + k, y - 1, INK, 1, CITY);
      add(c.dir ? x : x + len - 1, y, c.dir ? HEAD : TAIL, 1, BRIDGE);
    }
    // tugboat pushing upstream, smoke from its stack and a wake behind
    const tx = Math.round(((t * 3 + 40) % (W + 60)) - 30), ty = 96;
    for (let k = 1; k < 30; k++) { const sp = Math.floor(k / 5); add(tx - k, ty + 1 + sp, WAKE, 0.6 - k / 55, WATER); add(tx - k, ty + 1 - Math.min(sp, 1), WAKE, 0.35 - k / 90, WATER); }
    for (let x = 0; x < 20; x++) for (let y = 0; y < 3; y++) if (x > y - 1 && x < 20 - y) add(tx + x, ty - y + 1, INK, 1, WATER);
    for (let x = 4; x < 13; x++) for (let y = 3; y < 7; y++) add(tx + x, ty - y + 1, y === 4 ? HEAD : RED, 1, WATER);
    for (let x = 6; x < 11; x++) add(tx + x, ty - 6, INK, 1, WATER);
    for (let y = 7; y < 10; y++) { add(tx + 8, ty - y, INK, 1, WATER); add(tx + 9, ty - y, INK, 1, WATER); }
    for (let p = 0; p < 7; p++) {
      const age = (t * 0.45 + p / 7) % 1, r = 0.8 + age * 2.6, px = tx + 8.5 - age * 18, py = ty - 11 - age * 12;
      for (let y = Math.floor(py - r); y <= py + r; y++) for (let x = Math.floor(px - r); x <= px + r; x++) { const d = Math.hypot(x - px, y - py) / r; if (d < 1) add(x, y, d < 0.5 ? SMOKE2 : SMOKE, (1 - age) * 0.6, WATER); }
    }
    // gulls wheeling over the river
    const gt = (t % 24) / 24, gx = lerp(W + 20, -30, gt), gy = 34 + Math.sin(gt * 7) * 6;
    for (const [ox, oy, ph] of gulls) {
      const x = Math.round(gx + ox + Math.sin(t * 0.7 + ph) * 2), y = Math.round(gy + oy), up = Math.sin(t * 6 + ph) > 0;
      add(x, y, GULL, 1); add(x - 1, y + (up ? -1 : 0), GULL, 1); add(x + 1, y + (up ? -1 : 0), GULL, 1); add(x - 2, y + (up ? -1 : 1), GULL, 1); add(x + 2, y + (up ? -1 : 1), GULL, 1);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"fairy-chimney-balloons":()=>{
/* fairy-chimney-balloons: hot air balloons over a valley of capped rock chimneys at dawn, hand-built picture scene. Static: sky, sun, tablelands, valley, chimneys. Per frame: balloons drifting at different depths. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#5a6aa4", "#8a86b4", "#c8a0b4", "#eab49c", "#f6c896", 10],
  ["#fff2d6", "#ffe0a8", 2],
  ["#9a8aa8", "#b49cac", 2],
  ["#f0c8a4", "#dcae90", "#c89a82", "#b08474", "#96706a", 8],
  ["#3a2a30", "#5a444a", "#6e565a", 3],
  ["#5a5a48", "#7a7658", 2],
  ["#f05a48", "#c83c34", "#f8cc48", "#d8a030", "#6aa8e8", "#4a88cc", "#f89a48", "#68b868", "#d8d0c0", 9],
]);

const meta = {
  slug: "fairy-chimney-balloons", name: "Fairy Chimney Balloons", category: "cities",
  note: "Dozens of hot air balloons drift over a valley of capped rock chimneys and carved cave homes as the sun comes up behind the far tablelands.",
  tags: ["cappadocia", "balloons", "valley", "sunrise", "rock", "travel", "landmark", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, MESA = 1, VALLEY = 2, MID = 3, FRONT = 4;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const SUN = [42, 40], SUNR = 5.5;
  const tuff = (v) => ramp([[0, "#f0c8a4"], [0.25, "#dcae90"], [0.5, "#c89a82"], [0.75, "#b08474"], [1, "#96706a"]], v);
  // 1. dawn sky, warmest low on the left where the sun comes up
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#5a6aa4"], [0.35, "#8a86b4"], [0.65, "#c8a0b4"], [0.88, "#eab49c"], [1, "#f6c896"]], y / 50);
    c = mix(c, hex("#f6c896"), clamp(1 - Math.hypot(x - SUN[0], (y - SUN[1]) * 1.5) / 60) * 0.65);
    put(x, y, c, SKY);
  }
  // 2. far tablelands, flat topped and hazy
  for (let x = 0; x < W; x++) {
    const top = 48 + (x > 70 && x < 120 ? -3 : 0) + (x > 150 ? -2 : 0) + (noise2(x / 3, 1, 2) - 0.5) * 0.8 + Math.max(0, 6 - Math.abs(x - 70)) * 0.25 + Math.max(0, 6 - Math.abs(x - 120)) * 0.25;
    for (let y = Math.floor(top); y < H; y++) put(x, y, mix(hex("#b49cac"), hex("#9a8aa8"), clamp((y - top) / 6)), MESA);
  }
  // the sun, half risen over the tableland: the one bright point
  for (let y = SUN[1] - 7; y <= SUN[1] + 7; y++) for (let x = SUN[0] - 7; x <= SUN[0] + 7; x++) {
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SUNR && layer[y * W + x] === SKY) put(x, y, d < SUNR - 1.3 ? hex("#fff2d6") : hex("#ffe0a8"));
  }
  // 3. the valley: rolling eroded ridges, lit from the left
  const ridges = [[54, 4, 7, 0.15, 0.7], [60, 5, 11, 0.3, 0.5], [67, 4, 19, 0.45, 0.32]];
  for (const [base, amp, seed, dark, haze] of ridges) for (let x = 0; x < W; x++) {
    const top = base - amp * fbm(x / 18, seed, 3, seed) * 2 + Math.sin(x / 9 + seed) * 1.2;
    for (let y = Math.floor(top); y < H; y++) {
      const slope = fbm(x / 6, y / 4, 3, seed + 1);
      put(x, y, mix(tuff(dark * 0.6 + (y - top) / 60 + (slope - 0.5) * 0.35), hex(y - top < 2 ? "#b49cac" : "#9a8aa8"), haze), VALLEY);
    }
  }
  // 4. fairy chimneys: tall cones with dark basalt caps, some carved with doors and windows
  const chim = (cx, base, h, w, L, seed) => {
    const top = base - h, neck = top + h * 0.12;
    for (let y = Math.floor(top + 2); y < base; y++) {
      const f = (y - top) / h, hw = w * (0.13 + 0.87 * Math.pow(f, 0.75)) + (f > 0.88 ? (f - 0.88) * w * 2.5 : 0);
      for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
        const u = (x - cx) / hw, n = noise2(x / 1.5, y / 5, seed);
        let c = tuff(0.0 + (u + 1) * 0.45 + (n - 0.5) * 0.15);
        if (L === MID) c = mix(c, hex("#b49cac"), 0.18);
        if (u > 0.82) c = hex("#96706a");
        if ((y + Math.floor(n * 3)) % 7 === 0) c = mix(c, hex("#9a7268"), 0.3); // bands in the tuff
        put(x, y, c, L);
      }
    }
    // cap
    const cw = w * 0.2 + 1.2, ch = Math.max(1.3, h * 0.045);
    for (let y = Math.floor(top - ch); y <= top + ch + 1; y++) for (let x = Math.floor(cx - cw); x <= cx + cw; x++) {
      const q = ((x - cx) / cw) ** 2 + ((y - top) / ch) ** 2;
      if (q <= 1) put(x, y, x < cx - cw * 0.3 ? hex("#6e565a") : hex("#5a444a"), L);
    }
    // carved openings
    const R = (k) => hash(seed, k);
    if (h > 18) for (let k = 0; k < 2 + Math.floor(h / 12); k++) {
      const oy = Math.round(lerp(top + h * 0.35, base - 4, R(k))), f = (oy - top) / h, hw = w * (0.13 + 0.87 * Math.pow(f, 0.75));
      const ox = Math.round(cx + (R(k + 9) - 0.5) * hw * 1.2), ow = 1 + (h > 30 ? 1 : 0), oh = 2 + (k === 0 ? 2 : 0);
      for (let y = oy - oh; y <= oy; y++) for (let x = ox; x < ox + ow; x++) put(x, y, hex("#3a2a30"), L);
    }
  };
  const MIDS = [[20, 74, 16, 8], [34, 76, 22, 10], [47, 74, 13, 7], [118, 75, 18, 9], [131, 77, 24, 11], [145, 74, 14, 7], [92, 72, 10, 6], [78, 75, 15, 8], [104, 73, 12, 6], [172, 76, 19, 9], [60, 73, 11, 6]];
  MIDS.forEach(([cx, b, h, w], i) => chim(cx, b, h, w, MID, 30 + i));
  // foreground slope
  for (let x = 0; x < W; x++) {
    const top = 84 - 6 * Math.sin(x / 30 + 0.5) - 3 * fbm(x / 10, 5, 3, 41);
    for (let y = Math.floor(top); y < H; y++) {
      const n = fbm(x / 4, y / 4, 3, 43);
      put(x, y, n > 0.56 ? hex(n > 0.66 ? "#5a5a48" : "#7a7658") : mix(tuff(0.55 + (n - 0.5) * 0.4), hex("#b49cac"), 0.2), FRONT);
    }
  }
  const FRONTS = [[14, 108, 46, 17], [40, 104, 30, 13], [168, 109, 52, 18], [189, 104, 34, 12], [144, 104, 26, 11]];
  FRONTS.forEach(([cx, b, h, w], i) => chim(cx, b, h, w, FRONT, 60 + i));

  const F = makeFrame(rgb, layer, PAL);
  const COLS = [["#f05a48", "#f8cc48"], ["#f8cc48", "#d8a030"], ["#6aa8e8", "#f8cc48"], ["#f89a48", "#c83c34"], ["#68b868", "#f8cc48"], ["#d8d0c0", "#f05a48"], ["#f8cc48", "#f05a48"], ["#6aa8e8", "#d8d0c0"]].map(([a, b]) => [hex(a), hex(b)]);
  const BASKET = hex("#3a2a30");
  const balloons = Array.from({ length: 22 }, (_, i) => {
    const d = Math.pow(hash(i, 1), 1.6); // 0 far .. 1 near
    return { d, r: lerp(1.6, 9.5, d), y0: lerp(16, 6, d) + hash(i, 2) * lerp(36, 40, d), x0: hash(i, 3), sp: lerp(0.8, 2.6, d), col: COLS[i % COLS.length], ph: hash(i, 4) * 6.28, stripe: i % 3 };
  }).sort((a, b) => a.d - b.d);
  return (t) => {
    F.begin();
    for (const b of balloons) {
      const span = W + 40, cx = ((b.x0 * span + t * b.sp) % span + span) % span - 20, cy = b.y0 + Math.sin(t * 0.15 + b.ph) * 2.5 - (t * 0) ;
      const up = b.d < 0.3 ? MESA : b.d < 0.6 ? VALLEY : 255, r = b.r, ry = r * 1.18;
      for (let y = Math.floor(cy - ry); y <= cy + ry * 1.25; y++) {
        const v = (y - cy) / ry, hw = v < 0.55 ? r * Math.sqrt(Math.max(0, 1 - v * v)) : r * Math.sqrt(1 - 0.3) * (1 - (v - 0.55) / 0.7) * 1.05;
        if (hw <= 0) continue;
        for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
          const u = (x - cx) / Math.max(hw, 0.5), g = Math.floor((Math.asin(clamp(u, -1, 1)) / Math.PI + 0.5) * 6);
          let c = b.stripe === 0 ? (g % 2 ? b.col[1] : b.col[0]) : b.stripe === 1 && Math.abs(v + 0.1) < 0.18 ? b.col[1] : b.col[0];
          c = mix(c, hex("#96706a"), clamp(u * 0.4 + 0.05) * 0.45);                  // shade away from the sun
          c = mix(c, hex("#c8a0b4"), (1 - b.d) * 0.35);                              // haze on far ones
          F.add(x, y, c, 1, up);
        }
      }
      // ropes and basket
      const by = cy + ry * 1.25 + Math.max(1, r * 0.35), bw = Math.max(1, r * 0.22);
      if (r > 3) for (let y = Math.floor(cy + ry * 1.2); y < by; y++) { F.add(cx - bw, y, BASKET, 0.7, up); F.add(cx + bw, y, BASKET, 0.7, up); }
      for (let y = Math.floor(by); y < by + Math.max(1, r * 0.25); y++) for (let x = Math.floor(cx - bw); x <= cx + bw; x++) F.add(x, y, mix(BASKET, hex("#78585a"), (1 - b.d) * 0.5), 1, up);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"giza-pyramids-sunset":()=>{
/* giza-pyramids-sunset: the three pyramids of Giza at sunset with a camel caravan, hand-built.
 * A static scene (sunset sky, the desert floor, three pyramids with a sunlit and a shaded face,
 * stone courses and the capped middle pyramid, foreground dunes) is painted once; each frame adds
 * the sun, drifting cloud, a camel caravan with riders walking the dune crest, and birds. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#7a68b4", "#9a70ae", "#c07c9c", "#c86a6a", "#f09060", "#fbb868", "#fcd488", 14],
  ["#fff6d8", "#ffe8a8", 2],
  ["#a86a50", "#c8845a", "#e0a068", "#f0bc80", "#f4d0a0", 6],
  ["#5e3450", "#6e3e58", "#804a60", "#94586a", 4],
  ["#c88a68", "#a87060", 2],
  ["#f0b478", "#d89464", "#b47656", "#8a5448", "#6a4040", 6],
  ["#1c1020", "#2a1828", 2],
  ["#e89080", "#c87080", 2],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "giza-pyramids-sunset", name: "Giza Pyramids Sunset", category: "cities",
  note: "The three pyramids of Giza glow on their sunlit faces as the sun sets, while a camel caravan with riders walks along the dunes in front.",
  tags: ["cairo", "egypt", "pyramids", "sunset", "camels", "desert", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, PYR = 1, SAND = 2;
const HZ = 80;
const crest = (x) => 92 + 2.5 * Math.sin(x / 23 + 0.7) + 1.2 * Math.sin(x / 9);

const makeArtwork = function create() {
  const { rgb, layer, put } = makeCanvas();
  const SUN = [26, 60], SR = 8;
  // 1. sunset sky, warm and low
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#7a68b4"], [0.2, "#9a70ae"], [0.4, "#c07c9c"], [0.6, "#c86a6a"], [0.76, "#f09060"], [0.9, "#fbb868"], [1, "#fcd488"]], y / HZ);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    c = mix(c, hex("#fcd488"), clamp(1 - d / 56) * 0.55);
    put(x, y, c, SKY);
  }
  // 2. the desert floor behind the pyramids
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) put(x, y, mix(hex("#c88a68"), hex("#a87060"), clamp((y - HZ) / 14)), SAND);
  // 3. pyramids, far to near: [left corner, apex, front corner, right corner]
  const pyr = (L, A, C, R, cap) => {
    const x0 = Math.floor(Math.min(L[0], C[0])), x1 = Math.ceil(Math.max(R[0], C[0]));
    for (let y = Math.floor(A[1]); y <= Math.max(L[1], C[1], R[1]); y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, k = (py - A[1]) / (C[1] - A[1]);
      const course = y % 2 === 0 ? 0.1 : 0;
      if (inPoly(px, py, [L, A, C])) {
        // sunlit face, brighter toward the sun side and the top
        const lit = clamp(0.75 - (px - L[0]) / (C[0] - L[0]) * 0.35 - k * 0.15 - course);
        let c = mix(hex("#a86a50"), hex("#f0bc80"), lit);
        if (cap && k < cap) c = mix(hex("#f0bc80"), hex("#f4d0a0"), 0.6);
        put(x, y, c, PYR);
      } else if (inPoly(px, py, [C, A, R])) {
        const sh = clamp(0.55 - k * 0.3 - course + (px - C[0]) / (R[0] - C[0]) * 0.15);
        let c = mix(hex("#5e3450"), hex("#94586a"), sh);
        if (cap && k < cap) c = hex("#94586a");
        put(x, y, c, PYR);
      }
    }
    // the front edge catches a little light
    for (let s = 0; s <= 1; s += 0.01) put(lerp(A[0], C[0], s), lerp(A[1], C[1], s), hex("#e0a068"), PYR);
  };
  pyr([148, 81], [172, 54], [178, 84], [196, 80], 0);
  pyr([90, 80], [130, 26], [140, 86], [180, 79], 0.16);
  pyr([14, 82], [66, 20], [80, 88], [124, 81], 0);
  // 4. foreground dunes: a lit crest the caravan walks on, and a nearer dune
  for (let x = 0; x < W; x++) {
    const c1 = crest(x), c2 = 101 + 3 * Math.sin(x / 31 + 2) + 1.5 * Math.sin(x / 13);
    for (let y = Math.floor(c1); y < H; y++) {
      const k = (y - c1) / 10, rip = Math.sin(x * 0.5 + y * 1.7) > 0.7 ? 0.12 : 0;
      put(x, y, mix(hex("#f0b478"), hex("#b47656"), clamp(k * 0.8 + rip)), SAND);
    }
    for (let y = Math.floor(c2); y < H; y++) {
      const k = (y - c2) / 8, side = Math.cos(x / 31 + 2) > 0 ? 0.25 : 0;
      put(x, y, mix(hex("#d89464"), hex("#6a4040"), clamp(k * 0.6 + side)), SAND);
    }
  }

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const INK = hex("#1c1020"), INK2 = hex("#2a1828");
  const clouds = [[0.3, 0.3, 14, 1.3, "#e89080", 0.5], [0.75, 0.24, 30, 1.1, "#c87080", 0.4], [0.05, 0.35, 44, 1.4, "#e89080", 0.6]];
  // a camel walking right, feet at (x, y); phase drives the legs
  const camel = (x, y, ph, rider) => {
    const P = (dx, dy, c = INK) => add(x + dx, y + dy, c, 1);
    for (let dx = -6; dx <= 5; dx++) for (let dy = -10; dy <= -6; dy++) {
      const e = ((dx + 0.5) / 6) ** 2 + ((dy + 8) / 2.6) ** 2;
      if (e < 1) P(dx, dy);
    }
    for (let dx = -3; dx <= 1; dx++) P(dx, -11); for (let dx = -2; dx <= 0; dx++) P(dx, -12); // hump
    for (let j = 0; j < 6; j++) { P(5 + Math.round(j * 0.5), -8 - j); P(6 + Math.round(j * 0.5), -8 - j); } // neck
    P(9, -14); P(10, -14); P(11, -13); P(9, -15); // head
    P(-7, -8); P(-7, -7); P(-8, -6); // tail
    const legs = [[-4, 0], [-3, Math.PI], [3, Math.PI], [4, 0]];
    for (const [lx, o] of legs) {
      const sw = Math.sin(ph + o) * 1.6;
      for (let j = 0; j < 6; j++) { const k = j / 5; P(Math.round(lx + sw * k), -6 + j, j > 3 ? INK2 : INK); }
    }
    if (rider) {
      for (let j = 0; j < 3; j++) P(-1, -13 - j); P(0, -14); P(-1, -17); P(-2, -17); P(0, -17); P(-1, -18);
      P(0, -12, INK2); P(1, -11, INK2);
    }
  };
  const walker = (x, y, ph) => {
    const P = (dx, dy) => add(x + dx, y + dy, INK, 1);
    const s = Math.sin(ph) * 1.2;
    P(Math.round(-s * 0.6), -1); P(Math.round(s * 0.6), -1); P(Math.round(-s), 0); P(Math.round(s), 0);
    for (let j = 2; j <= 5; j++) P(0, -j); P(0, -6); P(0, -7); P(-1, -7); P(1, -7); P(0, -8);
    P(1, -4); P(2, -4); // arm with the lead rope
  };

  return (t) => {
    F.begin();
    for (let y = SUN[1] - SR; y <= SUN[1] + SR; y++) for (let x = SUN[0] - SR; x <= SUN[0] + SR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SR) add(x, y, d < SR - 1.4 ? hex("#fff6d8") : hex("#ffe8a8"), 1, SKY);
    }
    for (const [u, len, cy, th, col, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3, C = hex(col);
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.1 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, C, a * 0.75, SKY);
      }
    }
    // the caravan: a guide on foot leading four camels along the crest
    const lead = ((t * 3.2 + 90) % (W + 120)) - 20;
    const gx = Math.round(lead);
    walker(gx, Math.round(crest(gx)) + 1, t * 6);
    for (let k = 0; k < 4; k++) {
      const cx = Math.round(lead - 12 - k * 22), cy = Math.round(crest(cx)) + 1;
      camel(cx, cy, t * 3.4 + k * 1.1, k !== 1);
      // rope to the one in front
      const tx = k === 0 ? gx + 2 : Math.round(lead - 12 - (k - 1) * 22) - 7;
      for (let j = 1; j < 8; j++) { const xx = cx + 10 + j * ((tx - cx - 10) / 8); add(Math.round(xx), Math.round(crest(xx)) - 13 + j * 0.9 + Math.sin(j / 8 * Math.PI) * 2, INK2, 0.9); }
    }
    // birds heading home across the sky
    const bt = (t % 22) / 22, bx = lerp(W + 10, -30, bt), by = 30 + Math.sin(bt * 6) * 4;
    for (let k = 0; k < 5; k++) {
      const x = Math.round(bx + k * 6 + (k % 2) * 2), y = Math.round(by + (k % 3) * 2 + Math.sin(t + k)), up = Math.sin(t * 8 + k) > 0;
      add(x, y, INK, 1); add(x - 1, y + (up ? -1 : 0), INK, 1); add(x + 1, y + (up ? -1 : 0), INK, 1);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"golden-pavilion-pond":()=>{
/* golden-pavilion-pond: the gold-leaf pavilion on its mirror pond among pines and maples, hand-built.
 * Painted once: the soft sky, wooded hills, the three-storey pavilion (the top two in gold, dark roofs
 * with upturned eaves, a phoenix on top), pine islets and maples, and its reflection in the pond. Each
 * frame adds two ducks paddling with their wakes, drifting cloud and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, tree, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, BLD = 3, POND = 4, ISLE = 5;
const WL = 70, PX = 110;

const base = new Canvas();
base.sky([[0, "#8ab4d8"], [0.6, "#c8dce8"], [1, "#eef0e4"]], SKY, 0, 50);
// wooded hills behind: dark greens, a few autumn maples
base.ridge({ base: 0.5, amp: 0.12, f: 2.5, seed: 3, top: "#9ab872", bot: "#6a8a52", depth: 26, m: HILL });
base.ridge({ base: 0.58, amp: 0.06, f: 6, seed: 9, top: "#7a9a5a", bot: "#4e6e3e", depth: 14, m: HILL });
for (let i = 0; i < 160; i++) { const x = (i * 53) % W, y = 52 + ((i * 29) % 18); if (base.maskAt(x, y) === HILL) base.ellipse(x, y, 2.5, 2, i % 3 ? "#c85a3a" : "#e8a040", HILL); }
// the pavilion: ground floor of plain wood and white plaster, two upper floors in gold leaf
const roof = (y, hw, depth) => {
  base.poly([[PX - hw - 5, y], [PX + hw + 5, y], [PX + hw + 1, y - depth], [PX - hw - 1, y - depth]], (x, yy) => mix(hex("#4a3e3a"), hex("#2a2224"), clamp((yy - y + depth) / depth)), BLD);
  base.put(PX - hw - 6, y - 1, "#4a3e3a", BLD); base.put(PX + hw + 6, y - 1, "#4a3e3a", BLD); // upturned tips
};
const gold = (x, x0, x1) => mix(hex("#fff0a0"), hex("#b88a2a"), clamp((x - x0) / (x1 - x0) * 0.9));
base.rect(PX - 19, 58, PX + 20, WL, (x) => ((x - PX) % 6 === 0 ? hex("#6a4a3a") : mix(hex("#f4ece0"), hex("#b8aa98"), clamp((x - PX + 19) / 39))), BLD);
roof(58, 20, 4);
base.rect(PX - 15, 46, PX + 16, 54, (x) => gold(x, PX - 15, PX + 16), BLD);
for (let x = PX - 13; x < PX + 15; x += 5) base.rect(x, 48, x + 2, 52, "#c89a3a", BLD);
roof(46, 16, 4);
base.rect(PX - 10, 35, PX + 11, 42, (x) => gold(x, PX - 10, PX + 11), BLD);
roof(35, 12, 6);
base.rect(PX - 1, 25, PX + 2, 29, "#ffe070", BLD); base.put(PX - 2, 26, "#ffe070", BLD); base.put(PX + 2, 25, "#ffe070", BLD); // the phoenix
// pine islets and big pines framing the pond
for (const [x, y, r] of [[40, 70, 7], [64, 68, 5], [166, 69, 8], [184, 71, 6]]) {
  base.ellipse(x, y + 1, r + 4, 2, "#6a6050", ISLE);
  tree(base, x, y, r, { trunk: "#4a3a2a", dark: "#1e3a24", light: "#4a6e3a", seed: x, m: ISLE });
}
// the pond: everything above mirrored, darkened and cooled, with a few lily pads
const snap = new Canvas().copy(base);
base.rect(0, WL, W, H, (x, y) => {
  const sy = 2 * WL - y - 1 + Math.round(Math.sin(y * 0.8 + x * 0.04) * 0.8);
  return mix(snap.get(x, sy), hex("#3a5a5a"), clamp(0.35 + (y - WL) / 90));
}, POND);
for (let i = 0; i < 40; i++) { const x = (i * 71) % W, y = 86 + ((i * 17) % 20); base.ellipse(x, y, 2.2, 1, "#5a8a4a", POND); }

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#2a2224", "#f4ece0", "#5a4a3a", "#3a7a5a"] });

const meta = {
  slug: "golden-pavilion-pond",
  name: "Golden Pavilion Pond",
  category: "cities",
  note: "The gold-leaf pavilion stands mirrored in its pond among pines and autumn maples while two ducks paddle across and clouds drift over the hills.",
  tags: ["kyoto", "japan", "temple", "pond", "reflection", "landmark", "halftone", "gold"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.3, 0.12, 1.2, "#ffffff", 0.35], [0.7, 0.24, 0.24, 1, "#f4f4f0", 0.3]], SKY, 0.8);
    // two ducks paddling across, a V of ripples behind each
    for (const [ph, y, dir] of [[0.1, 84, 1], [0.55, 94, -1]]) {
      const u = across(t, 3.2, ph), x = dir > 0 ? u : W - u;
      for (let k = 1; k < 12; k++) { const a = (1 - k / 12) * 0.5; f.add(x - dir * k, y + 1 + k * 0.25, "#d8e4e0", a, POND); f.add(x - dir * k, y + 1 - k * 0.15, "#d8e4e0", a * 0.6, POND); }
      f.rect(x - 2, y - 1, x + 2, y + 1, "#5a4a3a"); f.rect(x + dir * 2, y - 2, x + dir * 3, y - 1, "#3a7a5a"); f.put(x + dir * 4, y - 2, "#e8a040");
    }
    birds(f, t, { n: 4, y: 14, period: 16, c: "#2a2224", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"harbour-sails-opera":()=>{
/* harbour-sails-opera: an opera house of shell roofs in a harbour at sunset, hand-built picture scene. Static: sky, sun, city, arch bridge, water, opera house. Per frame: ripples and two ferries with wakes. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#3e4a80", "#7a6a98", "#c47a8a", "#e8956e", "#f6b276", "#f8c890", 12],
  ["#fff4da", "#ffe0a8", 2],
  ["#1a1628", "#2a2440", "#3e3658", 3],
  ["#6a5a80", "#887098", "#f0b060", 3],
  ["#f2d4b4", "#e0bc9c", "#c49e86", "#a08070", 4],
  ["#b88a74", "#8a6658", 2],
  ["#2e3a68", "#4a4a7a", "#7a5a80", "#b0707a", 4],
  ["#2e6a4a", "#e0d0b0", "#c8a040", 3],
  ["#d8b8a8", 1],
]);

const meta = {
  slug: "harbour-sails-opera", name: "Harbour Sails Opera", category: "cities",
  note: "An opera house of white shell roofs sits on its point in a wide harbour at sunset, with a steel arch bridge behind and green ferries crossing with their wakes.",
  tags: ["harbour", "opera-house", "bridge", "sunset", "ferry", "city", "landmark", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, CITY = 1, BRIDGE = 2, WATER = 3, OPERA = 4;
const HOR = 58;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const SUN = [92, 38], SUNR = 5;
  // 1. sunset sky, gold low on the left where the sun sits
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#3e4a80"], [0.3, "#7a6a98"], [0.55, "#c47a8a"], [0.75, "#e8956e"], [0.9, "#f6b276"], [1, "#f8c890"]], y / HOR);
    c = mix(c, hex("#f8c890"), clamp(1 - Math.hypot(x - SUN[0], (y - SUN[1]) * 1.4) / 55) * 0.6);
    put(x, y, c, SKY);
  }
  for (let y = 10; y < 44; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 40, y / 3, 3, 3);
    if (n > 0.58) blend(x, y, hex("#e8956e"), clamp((n - 0.58) * 4) * 0.5);
  }
  // the sun, the one bright point
  for (let y = SUN[1] - 7; y <= SUN[1] + 7; y++) for (let x = SUN[0] - 7; x <= SUN[0] + 7; x++) {
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SUNR) put(x, y, d < SUNR - 1.3 ? hex("#fff4da") : hex("#ffe0a8"));
  }
  // 2. far city towers across the water, hazy, a few windows lit
  const R = (a, b) => hash(a, b);
  for (let i = 0; i < 26; i++) {
    const bx = Math.round(96 + R(i, 1) * 96), bw = 3 + Math.round(R(i, 2) * 5), bh = 5 + Math.round(R(i, 3) * R(i, 3) * 9);
    for (let y = HOR - bh; y < HOR; y++) for (let x = bx; x < bx + bw; x++) {
      const win = (x - bx) % 2 === 1 && (y % 3 === 0) && R(x * 7 + y, i) > 0.82;
      put(x, y, win ? hex("#f0b060") : mix(hex("#887098"), hex("#6a5a80"), (x - bx) / bw), CITY);
    }
  }
  // the far shore, low hills right across the harbour
  for (let x = 0; x < W; x++) { const top = HOR - 3 - 2.5 * fbm(x / 14, 4, 3, 5); for (let y = Math.floor(top); y < HOR; y++) if (layer[y * W + x] === SKY) put(x, y, mix(hex("#887098"), hex("#6a5a80"), (y - top) / 3), CITY); }
  // low headland on the right
  for (let x = 120; x < W; x++) { const top = HOR - 2 - 2 * fbm(x / 8, 1, 3, 2); for (let y = Math.floor(top); y < HOR; y++) put(x, y, hex("#6a5a80"), CITY); }
  // 3. the arch bridge on the left: two pylons, a deck and a steel arch with hangers
  const DK = hex("#2a2440"), DK2 = hex("#1a1628"), DK3 = hex("#3e3658");
  const DECK = 47, A0 = 4, A1 = 82, AP = 22;
  const archY = (x, off) => DECK + 9 - (DECK + 9 - AP - off) * Math.sqrt(Math.max(0, 1 - ((x - (A0 + A1) / 2) / ((A1 - A0) / 2)) ** 2));
  for (let x = A0; x <= A1; x++) {
    const yt = archY(x, 0), yb = archY(x, 4);
    for (let y = Math.floor(yt); y <= yb; y++) {
      const tr = Math.abs(((x - A0) % 6) - (y - yt) * 1.4) < 0.8 || y === Math.floor(yt) || y === Math.floor(yb);
      if (tr) put(x, y, DK, BRIDGE);
    }
    if (x % 4 === 0 && yb < DECK) for (let y = Math.floor(yb); y < DECK; y++) put(x, y, DK3, BRIDGE);
  }
  for (let x = -2; x < 100; x++) { put(x, DECK, DK2, BRIDGE); put(x, DECK + 1, DK, BRIDGE); }
  for (const px of [0, 78]) for (let y = DECK - 9; y < HOR; y++) for (let x = px; x < px + 8; x++) {
    const c = y < DECK - 7 ? DK2 : (x - px) % 7 === 0 ? DK2 : DK3;
    put(x, y, c, BRIDGE);
  }
  for (let x = 86; x < 100; x++) for (let y = DECK + 2; y < HOR; y++) if ((x - 86) % 5 === 0 || y === DECK + 2) put(x, y, DK, BRIDGE);
  // 4. the harbour: reflected sky, darker, with the sun's path
  const sky0 = rgb.slice();
  for (let y = HOR; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HOR) / (H - HOR), sy = clamp(2 * HOR - y, 0, HOR - 1), i = (sy * W + x) * 3;
    let c = mix([sky0[i], sky0[i + 1], sky0[i + 2]], ramp([[0, "#b0707a"], [0.4, "#7a5a80"], [1, "#4a4a7a"]], v), 0.5 + v * 0.3);
    const sw = 3 + v * 14;
    if (Math.abs(x - SUN[0]) < sw) c = mix(c, hex("#f6b276"), (1 - Math.abs(x - SUN[0]) / sw) * 0.6 * (1 - v));
    put(x, y, c, WATER);
  }
  // 5. the opera house: a podium on its point, and white shells pointing out over the water
  for (let y = 64; y < 73; y++) {
    const x0 = 92 + (y - 64) * 0.8, x1 = 186;
    for (let x = Math.floor(x0); x < x1; x++) put(x, y, y < 66 ? hex("#e0bc9c") : y % 2 ? hex("#b88a74") : hex("#8a6658"), OPERA);
  }
  for (let y = 73; y < 76; y++) for (let x = 99; x < 190; x++) put(x, y, hex("#8a6658"), OPERA);
  // a shell: tip overhanging forward, a concave front edge down to its foot, a convex back
  // arching down to the rear foot. dir 1 points left (toward the water), -1 points right.
  const shell = (xt, yt, xf, xr, yb, dir = 1) => {
    const P = [];
    for (let k = 0; k <= 14; k++) { const u = k / 14; P.push([xt + (xf - xt) * Math.pow(u, 0.6), lerp(yt, yb, u)]); }
    for (let k = 14; k >= 0; k--) { const s2 = k / 14; P.push([lerp(xt, xr, s2), yt + (yb - yt) * Math.pow(s2, 1.7)]); }
    const lo = Math.min(xt, xf, xr) - 1, hi = Math.max(xt, xf, xr) + 1;
    for (let y = Math.floor(yt); y <= yb; y++) for (let x = Math.floor(lo); x <= hi; x++) {
      if (!inPoly(x + 0.5, y + 0.5, P)) continue;
      const s2 = (x - xt) / (xr - xt), back = yt + (yb - yt) * Math.pow(clamp(s2), 1.7);
      const u = (y - yt) / (yb - yt), fx = xt + (xf - xt) * Math.pow(u, 0.6), dFront = (x - fx) * dir;
      let c = mix(hex("#f2d4b4"), hex("#c49e86"), clamp(u * 0.5 + (dir < 0 ? 0.35 : 0)));
      if (Math.abs(((y - back) / 2.6) % 1) < 0.2 && y - back > 2) c = mix(c, hex("#a08070"), 0.35);
      if (dFront < 1.6 && u > 0.1) c = mix(hex("#c49e86"), hex("#a08070"), clamp(u * 1.5));
      if (y - back < 1) c = hex("#f2d4b4");
      if (y - back < 1 && Math.abs(x - xt) > 1 && s2 > 0.15) c = mix(c, hex("#e0bc9c"), 0.5);
      put(x, y, c, OPERA);
    }
    // a dark seam along the back edge so overlapping shells separate
    for (let k = 0; k <= 40; k++) { const s2 = k / 40, x = lerp(xt, xr, s2), y = yt + (yb - yt) * Math.pow(s2, 1.7); if (s2 > 0.08) put(x, y + 1, hex("#a08070"), OPERA); }
  };
  // the low base the shells stand on
  for (let y = 54; y < 64; y++) for (let x = 104; x < 184; x++) put(x, y, (x % 4 === 0 && y > 57) ? hex("#8a6658") : mix(hex("#c49e86"), hex("#b88a74"), (y - 54) / 10), OPERA);
  // the rear hall first, then the main hall from back to front, then the small restaurant shells
  shell(178, 42, 172, 152, 64, -1);
  shell(158, 40, 163, 178, 64); shell(147, 46, 152, 166, 64);
  shell(150, 32, 143, 126, 64, -1);
  shell(124, 22, 131, 154, 64); shell(111, 32, 117, 138, 64); shell(100, 45, 105, 122, 64);
  shell(182, 54, 185, 190, 64);
  // the opera house's reflection
  for (let y = 76; y < 100; y++) for (let x = 92; x < 190; x++) {
    const sy = 2 * 75 - y, i = sy * W + x;
    if (sy > 0 && layer[i] === OPERA) blend(x, y, [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]], 0.35 * (1 - (y - 76) / 24));
  }

  const F = makeFrame(rgb, layer, PAL);
  const HULL = hex("#2e6a4a"), CAB = hex("#e0d0b0"), TRIM = hex("#c8a040"), WIN = hex("#2a2440"), WAKE = hex("#d8b8a8");
  const ripples = Array.from({ length: 70 }, (_, i) => [hash(i, 31), hash(i, 32), hash(i, 33)]);
  const ferry = (x0, base, len, dir, t) => {
    const h = len * 0.32;
    // wake trailing behind
    for (let k = 1; k < len * 2.2; k++) {
      const x = x0 + (dir > 0 ? -k : len + k), spread = Math.min(2.5, k / 10);
      F.add(x, base + 1, WAKE, 0.7 * (1 - k / (len * 2.2)), WATER);
      F.add(x, base + 1 + spread, WAKE, 0.4 * (1 - k / (len * 2.2)), WATER);
    }
    for (let i = 0; i <= len; i++) {
      const u = i / len, x = x0 + i, end = Math.min(u, 1 - u) * len;
      const hullTop = base - h * 0.35;
      for (let y = Math.floor(hullTop); y <= base; y++) if (y - hullTop < end * 0.9 + 1) F.add(x, y, y === Math.floor(hullTop) ? TRIM : mix(HULL, hex("#1a1628"), (y - hullTop) / (h * 0.6)));
      if (u > 0.12 && u < 0.88) for (let y = Math.floor(base - h * 0.75); y < hullTop; y++) F.add(x, y, (y === Math.floor(base - h * 0.55) && i % 3 !== 0) ? WIN : CAB);
      if (u > 0.36 && u < 0.64) for (let y = Math.floor(base - h); y < base - h * 0.75; y++) F.add(x, y, CAB);
    }
    for (let y = Math.floor(base - h * 1.3); y < base - h; y++) F.add(x0 + len * 0.5, y, HULL);
  };
  return (t) => {
    F.begin();
    for (const [a, b, c] of ripples) {
      const v = b * b, y = Math.floor(HOR + 1 + v * (H - HOR - 2)), L = 2 + v * 9, x0 = ((a * W - t * (0.6 + v * 2)) % W + W) % W;
      for (let k = 0; k < L; k++) F.add((x0 + k) % W, y, c > 0.4 ? hex("#2e3a68") : hex("#b0707a"), 0.45 * Math.sin((k / L) * Math.PI), WATER);
    }
    // two ferries crossing in opposite directions
    const P1 = 38, p1 = (((t + 8) % P1) + P1) % P1 / P1, P2 = 30, p2 = (((t + 21) % P2) + P2) % P2 / P2;
    ferry(lerp(W + 60, -60, p1), 84, 28, -1, t);
    ferry(lerp(-90, W + 50, p2), 100, 40, 1, t);
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"havana-pastel-street":()=>{
/* havana-pastel-street: pastel colonial facades with old cars cruising past, hand-built picture scene. Static: sky, facades, balconies, arcade, road. Per frame: laundry swaying and cars driving on two lanes. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#4a7ab4", "#6a98c8", "#94b8d8", "#b8d0e0", 8],
  ["#fff6e0", "#ffe8b8", 2],
  ["#c8848c", "#e0a0a8", 2], ["#5aa8a0", "#7cc4bc", 2], ["#d0b066", "#e8cc80", 2],
  ["#88b886", "#a8d4a0", 2], ["#9a8cc0", "#b8a8d8", 2], ["#d89a72", "#f0b890", 2],
  ["#c8bca8", "#a89e8e", 2],
  ["#1c1c22", "#2c2c34", "#3e3a40", 3],
  ["#2e6a5a", "#6a4430", 2],
  ["#5e5e66", "#76767c", "#8e8e94", 3],
  ["#a8a094", "#c4baa8", 2],
  ["#4ac0cc", "#f27a68", "#f0a0b4", "#f0cc50", "#98d8b0", 5],
  ["#7a98b0", 1],
  ["#d4ccbc", "#4a6aa8", "#c84a3c", 3],
]);

const meta = {
  slug: "havana-pastel-street", name: "Havana Pastel Cruisers", category: "cities",
  note: "Old rounded cars cruise past a row of pastel colonial facades with arcades and iron balconies, while laundry sways on the lines in the afternoon breeze.",
  tags: ["havana", "cuba", "street", "vintage-cars", "pastel", "travel", "city", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, FACADE = 1, WALK = 2, ROAD = 3;
const WALK_Y = 74, ROAD_Y = 80;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const SUN = [176, 9], SUNR = 4.5;
  // 1. afternoon sky
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#4a7ab4"], [0.5, "#6a98c8"], [0.85, "#94b8d8"], [1, "#b8d0e0"]], y / 32);
    c = mix(c, hex("#b8d0e0"), clamp(1 - Math.hypot(x - SUN[0], y - SUN[1]) / 26) * 0.7);
    put(x, y, c, SKY);
  }
  // 2. the row of facades: arcade below, two floors of shuttered windows and iron balconies above
  const B = [[0, 31, 20, ["#c8848c", "#e0a0a8"], 0], [31, 66, 13, ["#5aa8a0", "#7cc4bc"], 1], [66, 99, 23, ["#d0b066", "#e8cc80"], 0],
    [99, 128, 16, ["#9a8cc0", "#b8a8d8"], 1], [128, 162, 21, ["#88b886", "#a8d4a0"], 0], [162, 192, 15, ["#d89a72", "#f0b890"], 1]];
  const TRIM = hex("#c8bca8"), TRIM2 = hex("#a89e8e"), DARK = hex("#2c2c34"), DARK2 = hex("#1c1c22");
  const balconies = [];
  for (const [x0, x1, top, [c0, c1], sh] of B) {
    const w = x1 - x0, nWin = Math.max(2, Math.round(w / 15)), shut = hex(sh ? "#6a4430" : "#2e6a5a");
    for (let y = top; y < WALK_Y; y++) for (let x = x0; x < x1; x++) {
      const n = fbm(x / 4, y / 4, 3, x0), stain = fbm(x / 9, y / 14, 2, x0 + 3);
      let c = mix(hex(c0), hex(c1), clamp(0.75 - n * 0.6 + (y - top) / 200));
      if (stain > 0.62) c = mix(c, hex("#a89e8e"), 0.35);
      if (y < top + 3) c = y === top + 2 ? TRIM2 : TRIM;                       // cornice
      if (y === 40 || y === 56) c = TRIM;                                      // floor bands
      if (x === x0) c = mix(c, DARK, 0.5);                                     // seam between houses
      put(x, y, c, FACADE);
    }
    // parapet balusters on the taller roofs
    if (top < 18) for (let x = x0 + 1; x < x1 - 1; x++) { put(x, top - 1, TRIM, FACADE); if (x % 3 === 0) { put(x, top - 2, TRIM, FACADE); put(x, top - 3, TRIM, FACADE); } }
    for (let x = x0 + 1; x < x1 - 1; x++) put(x, top - 4, top < 18 ? TRIM2 : hex("#6a98c8"), top < 18 ? FACADE : SKY);
    // windows on two floors
    for (const [fy0, fy1] of [[top + 6, 39], [43, 55]]) {
      if (fy1 - fy0 < 6) continue;
      for (let k = 0; k < nWin; k++) {
        const cx = Math.round(x0 + (k + 0.5) * (w / nWin)), ww = 2;
        for (let y = fy0; y < fy1 - 1; y++) for (let x = Math.round(cx - ww); x <= cx + ww; x++) {
          const arch = y - fy0 < 2 && Math.abs(x - cx) > ww - (y - fy0) * 1.2;
          if (arch) continue;
          put(x, y, y === fy0 && Math.abs(x - cx) < 1 ? TRIM2 : DARK, FACADE);
        }
        for (let y = fy0 + 1; y < fy1 - 1; y++) { put(cx - ww - 1, y, shut, FACADE); put(cx + ww + 1, y, shut, FACADE); }
        // iron balcony: slab and railing
        const by = fy1 - 1;
        for (let x = Math.round(cx - ww - 2); x <= cx + ww + 2; x++) {
          put(x, by, TRIM, FACADE);
          put(x, by - 3, DARK2, FACADE);
          if (x % 2 === 0) { put(x, by - 1, DARK2, FACADE); put(x, by - 2, DARK2, FACADE); }
        }
        balconies.push([cx, by - 3, w / nWin, sh]);
      }
    }
    // ground floor arcade
    const nArch = Math.max(2, Math.round(w / 10));
    for (let k = 0; k < nArch; k++) {
      const ax0 = x0 + k * (w / nArch) + 2, ax1 = x0 + (k + 1) * (w / nArch) - 1, acx = (ax0 + ax1) / 2, r = (ax1 - ax0) / 2;
      for (let y = 59; y < WALK_Y; y++) for (let x = Math.ceil(ax0); x < ax1; x++) {
        const dy = 59 + r * 0.8 - y;
        if (dy > 0 && ((x - acx) / r) ** 2 + (dy / (r * 0.8)) ** 2 > 1) continue;
        put(x, y, y > 66 && (x + y) % 7 === 0 ? hex("#3e3a40") : DARK2, FACADE);
      }
    }
  }
  // 3. sidewalk and road
  for (let y = WALK_Y; y < H; y++) for (let x = 0; x < W; x++) {
    let c, L = WALK;
    if (y < ROAD_Y - 1) c = mix(hex("#c4baa8"), hex("#a8a094"), (y - WALK_Y) / 5 + (x % 9 === 0 ? 0.4 : 0));
    else if (y === ROAD_Y - 1) c = hex("#76767c");
    else { L = ROAD; c = mix(hex("#8e8e94"), hex("#76767c"), (y - ROAD_Y) / 28 + (noise2(x / 3, y / 2, 5) - 0.5) * 0.4); if (y === 94 && Math.floor(x / 8) % 2 === 0) c = hex("#c4baa8"); }
    put(x, y, c, L);
  }
  // shade cast by the facades onto the walk
  for (let y = WALK_Y; y < WALK_Y + 3; y++) for (let x = 0; x < W; x++) blend(x, y, hex("#76767c"), 0.4);
  // the sun: the one bright point
  for (let y = SUN[1] - 6; y <= SUN[1] + 6; y++) for (let x = SUN[0] - 6; x <= SUN[0] + 6; x++) {
    const d = Math.hypot(x - SUN[0], y - SUN[1]);
    if (d < SUNR && layer[y * W + x] === SKY) put(x, y, d < SUNR - 1.2 ? hex("#fff6e0") : hex("#ffe8b8"));
  }

  const F = makeFrame(rgb, layer, PAL);
  const LIN = ["#d4ccbc", "#4a6aa8", "#c84a3c", "#e8c040", "#d4ccbc", "#e890a8"].map(hex);
  // laundry lines strung under some balconies
  const lines = balconies.filter((_, i) => hash(i, 4) > 0.55).map(([cx, y, span], i) => ({ x0: cx - span * 0.45, x1: cx + span * 0.45, y: y + 5, n: 3 + (i % 2), i }));
  const ROPE = hex("#3e3a40"), TYRE = hex("#1c1c22"), RIM = hex("#c8bca8"), GLASS = hex("#7a98b0");
  const CARS = [
    { lane: 0, len: 34, col: "#4ac0cc", roof: "#c8bca8", speed: 16, ph: 0.1, fin: 1 },
    { lane: 0, len: 32, col: "#f0a0b4", roof: "#f0a0b4", speed: 16, ph: 0.62, fin: 0 },
    { lane: 1, len: 42, col: "#f27a68", roof: "#c8bca8", speed: 22, ph: 0.3, fin: 1 },
    { lane: 1, len: 40, col: "#f0cc50", roof: "#f0cc50", speed: 22, ph: 0.78, fin: 0 },
    { lane: 1, len: 38, col: "#98d8b0", roof: "#98d8b0", speed: 22, ph: 0.05, fin: 1 },
  ];
  const car = (x0, base, len, col, roof, fin, dir) => {
    const h = len * 0.34, c0 = hex(col), cr = hex(roof);
    // soft shadow
    for (let x = Math.floor(x0 - 2); x < x0 + len + 2; x++) F.add(x, base + 1, hex("#1c1c22"), 0.45, ROAD);
    for (let i = 0; i <= len; i++) {
      const u = i / len, x = Math.round(x0 + (dir > 0 ? i : len - i));
      // body profile: rounded nose and tail, fender humps, optional fins at the back
      const nose = Math.min(1, Math.min(u, 1 - u) * 7);
      let top = base - h * 0.5 * Math.sqrt(nose) - (Math.abs(u - 0.82) < 0.1 || Math.abs(u - 0.2) < 0.1 ? 0.8 : 0);
      if (fin && u < 0.1) top -= 1.5 * (1 - u * 10) + 0.5;
      for (let y = Math.floor(top); y < base - 1; y++) F.add(x, y, mix(c0, hex("#3e3a40"), clamp((y - top) / (h * 0.6)) * 0.18));
      F.add(x, base - 1, u < 0.04 || u > 0.96 ? RIM : hex("#3e3a40"));
      if (Math.abs(base - h * 0.32 - 0) && u > 0.03 && u < 0.97) F.add(x, Math.round(base - h * 0.28), RIM, 0.7);
      // cabin
      if (u > 0.3 && u < 0.72) {
        const cu = (u - 0.3) / 0.42, slope = Math.min(1, Math.min(cu, 1 - cu) * 5);
        const ct = base - h * 0.5 - h * 0.5 * slope;
        for (let y = Math.floor(ct); y < base - h * 0.5; y++) {
          const glass = y > ct + 0.6 && cu > 0.08 && cu < 0.92 && Math.abs(cu - 0.5) > 0.04;
          F.add(x, y, glass ? GLASS : cr);
        }
      }
    }
    // wheels with white walls
    for (const wu of [0.2, 0.8]) {
      const wx = x0 + (dir > 0 ? wu : 1 - wu) * len, wy = base - 1, r = h * 0.27;
      for (let y = Math.floor(wy - r); y <= wy + r; y++) for (let x = Math.floor(wx - r); x <= wx + r; x++) {
        const d = Math.hypot(x - wx, y - wy) / r;
        if (d <= 1) F.add(x, y, d < 0.3 ? RIM : d > 0.55 && d < 0.75 ? hex("#a89e8e") : TYRE);
      }
    }
    // headlamp
    F.add(dir > 0 ? x0 + len : x0, base - h * 0.32, hex("#ffe8b8"), 0.8);
  };
  return (t) => {
    F.begin();
    for (const L of lines) {
      for (let x = Math.floor(L.x0); x <= L.x1; x++) { const u = (x - L.x0) / (L.x1 - L.x0); F.add(x, L.y + Math.sin(u * Math.PI) * 1.5, ROPE); }
      for (let k = 0; k < L.n; k++) {
        const u = (k + 0.6) / (L.n + 0.2), x = lerp(L.x0, L.x1, u), y = L.y + Math.sin(u * Math.PI) * 1.5;
        const w = 2 + (k + L.i) % 2, h = 3 + ((k + L.i) % 3), col = LIN[(k + L.i * 2) % LIN.length];
        const sway = Math.sin(t * 1.7 + k * 1.1 + L.i * 0.7) * 1.4;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) F.add(x + i + sway * (j / h), y + 1 + j, mix(col, hex("#3e3a40"), j / (h * 3)));
      }
    }
    // cars on two lanes, far lane to the right, near lane to the left
    for (const c of CARS) {
      const span = W + c.len + 60, p = ((c.ph * span + t * c.speed) % span + span) % span;
      if (c.lane === 0) car(p - c.len - 30, 91, c.len, c.col, c.roof, c.fin, 1);
      else car(W + 30 - p, 105, c.len, c.col, c.roof, c.fin, -1);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"hill-street-cable-car":()=>{
/* hill-street-cable-car: a cable car climbing a steep street of painted houses with a red suspension bridge over the bay beyond, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#6a9cd0", "#8ab4dc", "#b4cce0", "#d4dcdc", 7],
  ["#fff6dc", "#ffe4a8", 2],
  ["#3a6a98", "#5a8ab4", "#7aa4c4", 3],
  ["#8a9a8a", "#a8ae94", 2],
  ["#c8482c", "#a03a24", "#e06a48", 3],
  ["#e8d8a8", "#b8d4c0", "#e8b8b8", "#a8c0dc", "#d8d4cc", 5],
  ["#b4a888", "#90a498", "#b89498", "#8498b4", "#aaa49c", 5],
  ["#3a3a44", "#5a5a64", "#2a2a30", 3],
  ["#a8a4a8", "#8a8890", "#c4c0bc", 3],
  ["#e05a44", "#e8d8b0", "#a83a2c", "#c8a050", 4],
  ["#d8dce0", "#c4cad0", 2],
]);

const meta = {
  slug: "hill-street-cable-car", name: "Hill Street Cable Car", category: "cities",
  note: "A cable car clanks up a steep street lined with painted houses while fog rolls under a red suspension bridge across the bay below.",
  tags: ["city", "cable-car", "street", "bridge", "bay", "fog", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, FAR = 2, BAY = 3, BRIDGE = 4, HOUSE = 5, STREET = 6;
const HZ = 44, FAR_Y = 60, LX = 84, RX = 108; // bay line, far end of the street, inner house edges

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind, rgb } = C;
  const SX = 168, SY = 12;
  // 1. sky and the far hills across the bay
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#6a9cd0"], [0.5, "#8ab4dc"], [0.85, "#b4cce0"], [1, "#d4dcdc"]], y / HZ);
    const d = Math.hypot(x - SX, y - SY);
    c = mix(c, hex("#ffe4a8"), clamp(1 - d / 16) ** 2 * 0.45);
    if (d < 3.6) c = d < 2.5 ? hex("#fff6dc") : hex("#ffe4a8");
    put(x, y, c, SKY);
  }
  for (let x = 0; x < W; x++) { const top = 36 - 6 * fbm(x / 26, 1, 3, 2) - 3 * Math.sin(x / 30); for (let y = Math.floor(top); y < HZ; y++) put(x, y, mix(hex("#a8ae94"), hex("#8a9a8a"), (y - top) / 8), FAR); }
  // 2. the bay
  for (let y = HZ; y < FAR_Y + 4; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#7aa4c4"], [0.6, "#5a8ab4"], [1, "#4a7aa8"]], (y - HZ) / 18);
    if (noise2(x / 8, y * 1.2, 5) > 0.7) c = mix(c, hex("#7aa4c4"), 0.4);
    put(x, y, c, BAY);
  }
  // 3. the red suspension bridge: two towers, the main cable, hangers and the deck
  const T1 = 80, T2 = 114, TT = 20, DECK = 41;
  const cable = (x) => { if (x < T1) return lerp(DECK - 1, TT + 1, (x - 40) / (T1 - 40)); if (x > T2) return lerp(TT + 1, DECK - 1, (x - T2) / (152 - T2)); const u = (x - T1) / (T2 - T1); return TT + 1 + (DECK - 3 - TT) * 4 * u * (1 - u); };
  for (let x = 40; x <= 152; x++) {
    const cy = Math.round(cable(x));
    put(x, cy, hex("#c8482c"), BRIDGE);
    if (x % 3 === 0) for (let y = cy + 1; y < DECK; y++) put(x, y, hex("#e06a48"), BRIDGE);
    put(x, DECK, hex("#a03a24"), BRIDGE); put(x, DECK + 1, hex("#c8482c"), BRIDGE);
  }
  for (const tx of [T1, T2]) for (let y = TT; y < HZ + 4; y++) {
    for (const lx of [tx - 2, tx + 2]) { put(lx, y, hex("#c8482c"), BRIDGE); put(lx + 1, y, hex("#a03a24"), BRIDGE); }
    if ((y - TT) % 6 === 0 || y === TT) for (let x = tx - 2; x <= tx + 3; x++) put(x, y, hex("#e06a48"), BRIDGE);
  }
  // 4. the houses, stepping down the hill on both sides of the street
  const FAC = ["#e8d8a8", "#b8d4c0", "#e8b8b8", "#a8c0dc", "#d8d4cc"], SH = ["#b4a888", "#90a498", "#b89498", "#8498b4", "#aaa49c"];
  const edgesL = [-6, 20, 40, 54, 64, 72, 78, LX], edgesR = [RX, 114, 120, 128, 138, 152, 172, 198];
  const baseL = (x) => lerp(104, FAR_Y, (x + 6) / (LX + 6)), baseR = (x) => lerp(FAR_Y, 104, (x - RX) / (198 - RX));
  const side = (edges, baseF, topAt, inner) => {
    for (let k = 0; k < edges.length - 1; k++) {
      const x0 = edges[k], x1 = edges[k + 1], w = x1 - x0, fi = (k + (inner ? 0 : 2)) % 5;
      const top = Math.round(topAt(inner ? x0 : x1)); // flat cornice, stepping toward the bay
      const fc = hex(FAC[fi]), sc = hex(SH[fi]);
      for (let x = x0; x < x1; x++) {
        const b = Math.round(baseF(x)), u = (x - x0) / w;
        for (let y = top; y < b; y++) {
          const v = (y - top) / Math.max(1, b - top);
          let c = fc;
          if (y < top + Math.max(1, w * 0.08)) c = hex("#d8d4cc"); // cornice
          // bay windows: two columns of tall windows per house, floors scaled by width
          const floors = 3, fv = (v * floors) % 1, inBay = (u > 0.18 && u < 0.42) || (u > 0.58 && u < 0.82);
          if (inBay && fv > 0.25 && fv < 0.72 && v < 0.88) c = (x + y) % 7 === 0 ? hex("#5a5a64") : hex("#3a3a44");
          if (u < 0.06 || u > 0.94) c = sc;
          if (v > 0.9 && u > 0.4 && u < 0.6) c = hex("#2a2a30"); // door
          put(x, y, c, HOUSE);
        }
      }
    }
  };
  side(edgesL, baseL, (x) => lerp(14, 48, (x + 6) / (LX + 6)), true);
  side(edgesR, baseR, (x) => lerp(48, 14, (x - RX) / (198 - RX)), false);
  // 5. the street: tilted down toward the bay, sidewalks, rails converging
  const roadL = (y) => lerp(LX + 2, 40, (y - FAR_Y) / (H - FAR_Y)), roadR = (y) => lerp(RX - 2, 152, (y - FAR_Y) / (H - FAR_Y));
  for (let y = FAR_Y; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (kind[i] === HOUSE && y < (x < 96 ? baseL(x) : baseR(x))) continue;
    const l = roadL(y), r = roadR(y), v = (y - FAR_Y) / (H - FAR_Y);
    let c;
    if (x < l || x > r) c = hex("#c4c0bc"); // sidewalk
    else {
      c = mix(hex("#c4c0bc"), hex("#a8a4a8"), v * 0.7);
      if ((Math.floor((y - FAR_Y) ** 1.25) % 6) === 0) c = mix(c, hex("#8a8890"), 0.6); // cross ties of the cable line
      const u = (x - l) / (r - l);
      for (const rail of [0.2, 0.32, 0.68, 0.8]) if (Math.abs(u - rail) * (r - l) < 0.6) c = hex("#5a5a64");
      for (const slot of [0.26, 0.74]) if (Math.abs(u - slot) * (r - l) < 0.5) c = hex("#3a3a44");
    }
    if (Math.abs(x - l) < 0.7 || Math.abs(x - r) < 0.7) c = hex("#8a8890");
    put(x, y, c, STREET);
  }

  const base = rgb.slice(), out = rgb, enc = encoder(PAL);
  const RED = hex("#e05a44"), CREAM = hex("#e8d8b0"), MAROON = hex("#a83a2c"), GOLD = hex("#c8a050"), WIN = hex("#3a3a44"), DK = hex("#2a2a30");
  const FOG = hex("#d8dce0"), FOG2 = hex("#c4cad0");
  const fr = (x0, y0, x1, y1, c) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) put(x, y, c); };
  // a cable car on the street: its bottom centre at (cx, by), scaled by s
  const car = (cx, by, s, t, facing) => {
    const w = 30 * s, h = 24 * s, x0 = cx - w / 2, x1 = cx + w / 2, y0 = by - h;
    fr(x0 + s, y0 - 2 * s, x1 - s, y0, MAROON); // roof
    fr(x0, y0 + 1, x1, by - 11 * s, CREAM); // upper body
    fr(x0, by - 11 * s, x1, by - 2 * s, RED); // lower panel
    fr(x0, by - 4 * s, x1, by - 3.2 * s, GOLD);
    // windows with riders, open running boards
    const nw = 4;
    for (let k = 0; k < nw; k++) {
      const wx0 = x0 + 2.5 * s + k * ((w - 4 * s) / nw), wx1 = wx0 + (w - 4 * s) / nw - 3 * s;
      fr(wx0, y0 + 4 * s, wx1, by - 13 * s, WIN);
      const hx = (wx0 + wx1) / 2;
      if (s > 0.35 && (k + facing) % 3 !== 0) fr(hx - s, by - 16 * s, hx + s, by - 13 * s, hex("#c8a050"));
    }
    fr(x0 + 2 * s, y0 + 1 + s, x1 - 2 * s, y0 + 1 + 1.6 * s, GOLD); // destination board
    fr(x0 - s, by - 2 * s, x1 + s, by - s, DK); // running board
    if (s > 0.3) { fr(x0 + 3 * s, by - s, x0 + 6 * s, by, DK); fr(x1 - 6 * s, by - s, x1 - 3 * s, by, DK); }
    // a rider hanging off the side
    if (s > 0.4) fr(x1 + 0.5 * s, by - 14 * s, x1 + 2 * s, by - 3 * s, DK);
  };
  const gulls = [[0, 10, 0], [7, 13, 1.3], [-6, 15, 2.1]];

  return (t) => {
    out.set(base);
    // fog rolling in under the bridge and over the far hills
    for (let y = 24; y < FAR_Y + 2; y++) {
      const env = clamp(1 - Math.abs(y - 42) / 14);
      for (let x = 0; x < W; x++) {
        const k = kind[y * W + x];
        if (k !== SKY && k !== FAR && k !== BAY && k !== BRIDGE) continue;
        const n = fbm(x / 24 - t * 0.1, y / 4, 3, 17);
        C.add(x, y, n > 0.58 ? FOG : FOG2, clamp((n - 0.4) * 2.6) * env * 0.85);
      }
    }
    // one car heading down, away from us, on the left track; one climbing toward us on the right
    const P = 20, pa = ((t + 10) % P) / P, pb = (t % P) / P;
    const along = (p, rail) => { const y = lerp(FAR_Y + 1, H + 22, p ** 1.6); const v = (y - FAR_Y) / (H - FAR_Y); const l = lerp(LX + 2, 40, v), r = lerp(RX - 2, 152, v); return [lerp(l, r, rail), y, 0.1 + v * 0.62]; };
    { const [x, y, s] = along(1 - pa, 0.26); car(x, y, s, t, 0); }
    { const [x, y, s] = along(pb, 0.74); car(x, y, s, t, 1); }
    // gulls over the bay
    const gx = ((t * 5) % (W + 60)) - 30;
    for (const [dx, gy, ph] of gulls) {
      const x = Math.round(gx + dx), y = Math.round(gy + Math.sin(t * 0.8 + ph) * 2), up = Math.sin(t * 7 + ph * 3) > 0;
      put(x, y, hex("#5a5a64")); put(x - 1, y - (up ? 1 : 0), hex("#5a5a64")); put(x + 1, y - (up ? 1 : 0), hex("#5a5a64"));
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"imperial-palace-snow":()=>{
/* imperial-palace-snow: the imperial palace's great gate hall in falling snow, hand-built.
 * Painted once: the pale winter sky, the long red walls, the hall on its white marble terraces with
 * double golden roofs and upturned eaves, snow lying on every ledge, the courtyard. Each frame adds
 * snow falling, a few visitors with red umbrellas crossing the courtyard and crows. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, snow, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, WALL = 2, HALL = 3, YARD = 4;
const CX = 96;

const base = new Canvas();
base.sky([[0, "#a8b4c8"], [1, "#e8e4e0"]], SKY, 0, 70);
// the long red walls with golden tile copings, snow on top
base.rect(0, 56, W, 72, (x, y) => mix(hex("#e88a78"), hex("#b8564a"), clamp((y - 56) / 20 + noise2(x / 3, y / 3, 2) * 0.1)), WALL);
base.rect(0, 53, W, 56, "#e8b860", WALL); base.rect(0, 52, W, 53, "#ffffff", WALL);
// the hall: three white marble terraces, red columns, two golden roofs
for (let k = 0; k < 3; k++) {
  const hw = 72 - k * 8, y0 = 82 - k * 5;
  base.rect(CX - hw, y0, CX + hw + 1, y0 + 5, (x, y) => (y === y0 ? hex("#ffffff") : mix(hex("#f4f0ec"), hex("#b8b4b8"), clamp((x - CX + hw) / (2 * hw) * 0.6))), HALL);
  for (let x = CX - hw; x <= CX + hw; x += 3) base.rect(x, y0 - 1, x + 1, y0, "#d8d4d4", HALL); // balustrade posts
}
base.rect(CX - 48, 46, CX + 49, 72, (x) => ((x - CX + 48) % 8 < 2 ? hex("#a83a32") : mix(hex("#f0a088"), hex("#c8604e"), clamp((x - CX + 48) / 96 * 0.8))), HALL);
for (let x = CX - 44; x < CX + 44; x += 8) base.rect(x + 2, 50, x + 6, 70, "#6a2a26", HALL); // doors between the columns
const roof = (y, hw, depth, lift) => {
  for (let yy = 0; yy < depth; yy++) {
    const u = yy / depth, w = lerp(hw * 0.7, hw, u);
    for (let x = Math.floor(CX - w); x <= CX + w; x++) {
      const edge = Math.abs(x - CX) / w, curl = edge > 0.85 ? (edge - 0.85) * lift : 0;
      base.put(x, y - depth + yy - curl, mix(hex("#ffe08a"), hex("#c8902a"), clamp(u * 0.8 + (x - CX + w) / (2 * w) * 0.3)), HALL);
    }
  }
  base.rect(CX - hw * 0.7, y - depth - 1, CX + hw * 0.7 + 1, y - depth, "#ffffff", HALL); // snow on the ridge
};
roof(46, 60, 10, 18);
base.rect(CX - 38, 30, CX + 39, 37, (x) => mix(hex("#f0a088"), hex("#c8604e"), clamp((x - CX + 38) / 76)), HALL);
roof(30, 46, 9, 16);
// the courtyard: snow, a stone path up the middle
base.rect(0, 87, W, H, (x, y) => (Math.abs(x - CX) < 14 + (y - 87) * 0.8 ? mix(hex("#d8d4d4"), hex("#b8b4b8"), noise2(x / 2, y / 2, 3) * 0.6) : mix(hex("#ffffff"), hex("#dcdce4"), clamp((y - 87) / 40 + noise2(x / 4, y / 3, 5) * 0.2))), YARD);

balance(base, 0.45);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#1e1a1e", "#d83a3a", "#3a3a4a"] });

const meta = {
  slug: "imperial-palace-snow",
  name: "Imperial Palace Snow",
  category: "cities",
  note: "The imperial palace's great hall stands on its marble terraces under golden roofs as snow falls, visitors with red umbrellas crossing the white courtyard.",
  tags: ["beijing", "forbidden-city", "china", "palace", "snow", "winter", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // visitors under red umbrellas, crossing the courtyard
    for (const [ph, y, dir] of [[0.15, 96, 1], [0.6, 102, -1], [0.85, 92, 1]]) {
      const u = across(t, 3.5, ph), x = dir > 0 ? u : W - u;
      f.rect(x - 3, y - 7, x + 4, y - 5, "#d83a3a"); f.put(x, y - 8, "#d83a3a");
      f.rect(x, y - 5, x + 1, y - 1, "#3a3a4a"); f.put(x - (Math.floor(t * 4) % 2), y, "#1e1a1e"); f.put(x + 1, y, "#1e1a1e");
    }
    birds(f, t, { n: 4, y: 16, period: 18, c: "#1e1a1e", only: SKY });
    snow(f, t, { n: 220, c: "#ffffff", speed: 7, sway: 2.5, a: 0.95 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"island-abbey-tide":()=>{
/* island-abbey-tide: the abbey on its rocky tidal island at sunset as the tide comes in, hand-built.
 * Painted once: the sky, the island rising from the bay with ramparts and roofs stepping up to the
 * abbey church and its spire, the wet sand flats mirroring it all. Each frame brings the tide in and out
 * over the flats, walks pilgrims along the causeway and adds gulls and cloud. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, ISLE = 2, FLATS = 3;
const HOR = 76, CX = 98;

const base = new Canvas();
base.sky([[0, "#4a5a90"], [0.45, "#b88aa8"], [0.8, "#f6aa80"], [1, "#ffd8a0"]], SKY, 0, HOR + 1);
base.glow(156, 62, 5, 36, "#fff0c4", 0.6, SKY);
// the island: a rocky cone, the town's roofs stepping up it, ramparts at its foot
const rockTop = (x) => HOR - Math.max(0, 44 - Math.pow(Math.abs(x - CX) / 46, 1.15) * 44) - fbm(x / 6, 1, 3, 4) * 2; // a steep cone
for (let x = 48; x < 150; x++) for (let y = Math.floor(rockTop(x)); y <= HOR; y++) base.put(x, y, mix(hex("#8a7080"), hex("#5a4a5e"), clamp((x - 50) / 98 + noise2(x / 2, y / 2, 3) * 0.2)), ISLE);
const R = rng(14);
for (let i = 0; i < 40; i++) { // houses on the slopes, slate roofs
  const x = 60 + R() * 76, y = rockTop(x) + 3 + R() * 6, w = 3 + R() * 4;
  base.rect(x, y - 3, x + w, y + 1, (xx) => mix(hex("#e8c8b0"), hex("#8a6a6e"), clamp((xx - x) / w)), ISLE);
  base.poly([[x - 1, y - 3], [x + w + 1, y - 3], [x + w / 2, y - 6]], "#5a5068", ISLE);
}
base.rect(52, HOR - 6, 146, HOR + 1, (x, y) => mix(hex("#d8b8a0"), hex("#8a7080"), clamp((x - 52) / 94 * 0.8)), ISLE); // ramparts
for (let x = 52; x < 146; x += 3) base.put(x, HOR - 7, "#c8a890", ISLE);
for (const x of [60, 84, 118, 140]) base.rect(x, HOR - 10, x + 4, HOR - 5, "#c8a890", ISLE); // rampart towers
// the abbey church crowning it, and its spire with the gold figure on top
base.rect(CX - 13, 26, CX + 14, 37, (x) => mix(hex("#f0d4c0"), hex("#8a7088"), clamp((x - CX + 13) / 27)), ISLE);
base.poly([[CX - 14, 26], [CX + 15, 26], [CX + 9, 21], [CX - 8, 21]], "#5a5068", ISLE);
base.rect(CX - 3, 12, CX + 4, 26, (x) => mix(hex("#f0d4c0"), hex("#8a7088"), clamp((x - CX + 3) / 7)), ISLE);
base.poly([[CX - 3, 12], [CX + 4, 12], [CX + 0.5, -2]], (x) => mix(hex("#8a8098"), hex("#5a5068"), clamp((x - CX + 3) / 7)), ISLE);

// the flats: wet sand mirroring the sky and the island
const snap = new Canvas().copy(base);
base.rect(0, HOR + 1, W, H, (x, y) => {
  const sy = 2 * HOR - y + 1, wet = fbm(x / 14, y / 3, 3, 8);
  return mix(snap.get(x, sy), hex(wet > 0.5 ? "#c8a490" : "#8a7a8a"), clamp(0.45 + (y - HOR) / 80 + (wet - 0.5) * 0.4));
}, FLATS);
// the causeway
base.rect(CX - 2, HOR + 1, CX + 3, H, (x, y) => mix(hex("#d8c0a8"), hex("#a08a80"), (y - HOR) / 32), ISLE);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#f4f0ec", "#1e1a24", "#c84a3a", "#2a4a8a", "#e8e0d8"] });

const meta = {
  slug: "island-abbey-tide",
  name: "Island Abbey Tide",
  category: "cities",
  note: "The abbey crowns its rocky tidal island at sunset, mirrored in the wet sand as the tide creeps in and out and pilgrims walk the causeway.",
  tags: ["mont-saint-michel", "france", "abbey", "island", "tide", "sunset", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.32, 0.18, 1.2, "#f2b098", 0.45], [0.7, 0.26, 0.3, 1, "#b890b0", 0.35]], SKY, 0.7);
    // the tide: a sheet of water creeping in over the flats and back, every 30 s
    const tide = 0.5 - 0.5 * Math.cos((t / 30) * Math.PI * 2), edge = lerp(H + 2, HOR + 6, tide);
    for (let y = Math.floor(edge); y < H; y++) for (let x = 0; x < W; x++) {
      if (f.maskAt(x, y) !== FLATS) continue;
      const lip = y - edge < 2 ? 0.75 : 0.35;
      f.add(x, y, y - edge < 2 ? "#f4f0ec" : "#7a8ab0", lip * (0.6 + 0.4 * noise2(x / 5, y, 2)));
    }
    // pilgrims walking out along the causeway and back
    for (const [ph, c] of [[0, "#c84a3a"], [0.33, "#2a4a8a"], [0.66, "#e8e0d8"]]) {
      const p = ((t / 24 + ph) % 1), y = Math.round(lerp(H - 2, HOR + 4, p < 0.5 ? p * 2 : 2 - p * 2));
      person(f, CX + (ph > 0.5 ? 1 : 0), y, { body: c, step: Math.floor(t * 4 + ph * 9) });
    }
    birds(f, t, { n: 5, y: 26, period: 14, c: "#1e1a24", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"island-church-lake":()=>{
/* island-church-lake: a tiny island with its white church and tall bell tower in an emerald lake, a castle on the cliff, hand-built.
 * Painted once: the sky and the alps, the wooded shores, the castle on its cliff, the green lake, the
 * island with its trees, stairs, church and tower, mirrored. Each frame adds the wooden ferry boats
 * with their awnings plying to the island, a bell-tower flag and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, tree, flag, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, SHORE = 3, ISLE = 4, LAKE = 5;
const WL = 70, IX = 100;

const base = new Canvas();
base.sky([[0, "#5a94d0"], [0.7, "#a8cce8"], [1, "#e4eef4"]], SKY, 0, 50);
base.ridge({ base: 0.38, amp: 0.14, f: 3, seed: 9, top: "#f4f6fa", bot: "#9aaac0", depth: 10, m: MTN });
base.ridge({ base: 0.52, amp: 0.08, f: 4, seed: 4, top: "#6a8a6a", bot: "#3e5a42", depth: 18, m: SHORE });
// the castle on its cliff at the right
for (let x = 150; x < W; x++) for (let y = 44 + Math.floor((x - 150) * 0.1); y < WL; y++) base.put(x, y, mix(hex("#c8b8a8"), hex("#6a6460"), clamp(noise2(x / 3, y / 3, 5) * 0.6 + (y - 44) / 50)), SHORE);
base.rect(160, 34, 184, 46, (x) => mix(hex("#fff4e8"), hex("#b8aaa0"), clamp((x - 160) / 24)), SHORE);
base.poly([[158, 34], [186, 34], [172, 27]], "#c86a4a", SHORE); base.rect(176, 26, 181, 34, "#e8dcd0", SHORE);
// the green lake
base.rect(0, WL, W, H, (x, y) => mix(hex("#7ac8b0"), hex("#3a8a80"), clamp((y - WL) / 40)), LAKE);
// the island: trees, stairs up from the water, the church and its tall tower
base.ellipse(IX, WL + 1, 40, 7, (x, y) => mix(hex("#7a8a6a"), hex("#4a5a42"), clamp((y - WL + 5) / 8)), ISLE);
for (const [x, r] of [[72, 8], [84, 9], [122, 8], [134, 7], [64, 6]]) tree(base, x, WL - 2, r, { trunk: "#3a2a22", dark: "#3e6a3e", light: "#8ab05a", seed: x, m: ISLE });
base.rect(IX - 14, 48, IX + 14, WL - 2, (x) => mix(hex("#ffffff"), hex("#c8c4c8"), clamp((x - IX + 10) / 22)), ISLE);
base.poly([[IX - 15, 48], [IX + 15, 48], [IX, 39]], (x) => mix(hex("#e87a5a"), hex("#a84a3a"), clamp((x - IX + 11) / 24)), ISLE);
base.rect(IX + 15, 26, IX + 23, WL - 2, (x) => mix(hex("#ffffff"), hex("#c8c4c8"), clamp((x - IX - 15) / 8)), ISLE);
base.poly([[IX + 14, 26], [IX + 24, 26], [IX + 19, 8]], (x) => mix(hex("#e87a5a"), hex("#a84a3a"), clamp((x - IX - 14) / 10)), ISLE);
base.rect(IX + 18, 30, IX + 20, 35, "#4a4048", ISLE);
for (let k = 0; k < 6; k++) base.rect(IX - 4 + k, WL - 1 - k, IX + 4 - k, WL - k, "#e8e0d4", ISLE); // the stairs
// everything mirrored in the lake
const snap = new Canvas().copy(base);
for (let x = 0; x < W; x++) for (let y = WL + 1; y < H; y++) {
  const sy = 2 * WL - y + 1;
  if (sy < 0 || snap.maskAt(x, sy) === LAKE) continue;
  base.put(x, y, mix(snap.get(x, sy), snap.get(x, y), clamp(0.45 + (y - WL) / 60)), LAKE);
}

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#5a3a2a", "#e8c84a", "#d84a3a", "#1e1e2a"] });

const meta = {
  slug: "island-church-lake",
  name: "Island Church Lake",
  category: "cities",
  note: "A tiny island with a white church and tall bell tower sits in an emerald lake below the alps and a cliff-top castle as wooden ferry boats row out to it.",
  tags: ["bled", "slovenia", "lake", "island", "church", "alps", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a pletna: long wooden boat with a striped awning and an oarsman standing at the stern
function pletna(f, x, y, dir, t) {
  f.rect(x - 9, y - 1, x + 10, y + 1, "#5a3a2a"); f.put(x + 10 * dir, y - 2, "#5a3a2a");
  for (let i = -6; i <= 6; i++) f.rect(x + i, y - 5, x + i + 1, y - 4, Math.floor((i + 6) / 2) % 2 ? "#e8c84a" : "#d84a3a");
  for (const i of [-6, 6]) f.rect(x + i, y - 4, x + i + 1, y - 1, "#5a3a2a");
  const sx = x - 9 * dir; f.rect(sx, y - 5, sx + 1, y - 1, "#1e1e2a"); f.put(sx, y - 6, "#f0d0b0");
  f.line(sx, y - 3, sx - dir * (2 + Math.sin(t * 2) * 2), y + 2, "#1e1e2a", 1);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.26, 0.12, 1, "#ffffff", 0.4], [0.7, 0.2, 0.2, 0.8, "#ffffff", 0.3]], SKY, 0.6);
    pletna(f, across(t, 3, 0.15), 88, 1, t);
    pletna(f, W - across(t, 2.4, 0.6), 98, -1, t + 1);
    flag(f, t, IX + 19, 2, 5, 3, "#ffffff", { c2: "#2a4ab8", pole: "#1e1e2a" });
    birds(f, t, { n: 5, y: 12, period: 15, c: "#1e1e2a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"jungle-temple-mist":()=>{
/* jungle-temple-mist: the steep stepped temple pyramid rising above a rainforest canopy in the morning mist, hand-built.
 * Painted once: the pale morning sky and sun, a second temple far off, the tall stepped pyramid with its
 * roof comb and the dark doorway, and the canopy of rainforest. Each frame adds mist rolling over the
 * canopy, parrots crossing and a howler troupe stirring the trees. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FAR = 2, TEMPLE = 3, CANOPY = 4;
const CX = 110;

const base = new Canvas();
base.sky([[0, "#a8b8c8"], [0.6, "#e8d8c8"], [1, "#fff0d8"]], SKY, 0, 80);
base.glow(40, 34, 5, 34, "#fff8e4", 0.55, SKY);
// a second temple far off, faint in the haze
const pyramid = (cx, base0, hw0, steps, stepH, c1, c2, comb) => {
  for (let k = 0; k < steps; k++) {
    const hw = hw0 * (1 - k / (steps + 1.5)), y0 = base0 - (k + 1) * stepH;
    base.rect(cx - hw, y0, cx + hw + 1, y0 + stepH, (x, y) => mix(hex(c1), hex(c2), clamp((x - cx + hw) / (2 * hw) + (y - y0 === 0 ? -0.2 : 0))), comb ? TEMPLE : FAR);
  }
  const top = base0 - steps * stepH;
  if (comb) {
    base.rect(cx - 6, top - 10, cx + 7, top, (x) => mix(hex(c1), hex(c2), clamp((x - cx + 6) / 13)), TEMPLE);  // the temple room
    base.rect(cx - 2, top - 7, cx + 3, top, "#2a2620", TEMPLE);                                                 // its doorway
    base.rect(cx - 5, top - 22, cx + 6, top - 10, (x, y) => mix(hex(c1), hex(c2), clamp((x - cx + 5) / 11 + ((x + y) % 4 === 0 ? 0.2 : 0))), TEMPLE); // the roof comb
    base.rect(cx - 3, base0 - steps * stepH, cx + 4, base0, (x, y) => ((y % 2) ? hex("#d8ccb4") : hex("#a89880")), TEMPLE);   // the stair
  }
};
pyramid(40, 74, 18, 6, 4, "#c8c0b8", "#a8a0a8", false);
pyramid(CX, 86, 34, 9, 6, "#f0e0c4", "#8a7a6a", true);
// the canopy: billowing crowns of rainforest, darker below
for (let x = 0; x < W; x++) {
  const top = 72 + fbm(x / 9, 1, 3, 6) * 12 - (Math.abs(x - CX) < 36 ? 0 : 0);
  for (let y = Math.floor(top); y < H; y++) {
    if (base.maskAt(x, y) === TEMPLE && y < 84) continue;
    const n = fbm(x / 4, y / 4, 4, 9), crown = Math.sin(x * 0.4 + n * 6) * 0.5 + 0.5;
    base.put(x, y, mix(mix(hex("#8aa860"), hex("#2e4a2a"), clamp((y - top) / 26)), hex("#1e3420"), clamp((n - 0.45) * 1.4 + crown * 0.15)), CANOPY);
  }
}

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#fff8ec", "#e83a2a", "#2a6ad8", "#f2c84a", "#1e1a16"] });

const meta = {
  slug: "jungle-temple-mist",
  name: "Jungle Temple Mist",
  category: "cities",
  note: "A steep stepped temple pyramid with its tall roof comb rises above the rainforest canopy as morning mist rolls through and macaws cross the sky.",
  tags: ["tikal", "guatemala", "maya", "pyramid", "rainforest", "mist", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: 62, y1: 92, c: "#fff8ec", a: 0.75, speed: 0.05, scale: 30, cut: 0.4 });
    // a pair of macaws crossing, long tails, red and blue
    for (const [ph, y, c, c2] of [[0, 30, "#e83a2a", "#2a6ad8"], [0.06, 34, "#2a6ad8", "#f2c84a"]]) {
      const p = ((t / 16 + ph) % 1), x = lerp(W + 10, -20, p), flap = Math.sin(t * 7 + ph * 20) > 0;
      f.rect(x, y, x + 3, y + 1, c); f.line(x + 3, y + 1, x + 8, y + 3, c2, 1);
      f.line(x + 1, y, x - 1, y - (flap ? 3 : -1), c, 1); f.line(x + 2, y, x + 4, y - (flap ? 3 : -1), c, 1);
    }
    // treetops stirring where the monkeys move along the canopy
    const mx = (t * 6) % (W + 40) - 20;
    for (let k = 0; k < 6; k++) f.add(mx + k * 2, 74 + Math.sin(t * 6 + k) * 1.5, "#1e1a16", 0.7, CANOPY);
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"kyoto-pagoda-dusk":()=>{
/* kyoto-pagoda-dusk: an old lantern-lit street climbing to a five storey pagoda at dusk, hand-built picture scene. Static: sky, hills, pagoda, wooden houses, lanterns, wet paving. Per frame: people under umbrellas and light rain. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#2a3462", "#3e4c82", "#6a6aa0", "#b07c98", "#e0967e", "#eeb07e", 12],
  ["#5a5a8a", "#3e4270", 3],
  ["#3a4058", "#545a6a", 2],
  ["#fff4dc", "#f0dfbe", 2],
  ["#0b0d16", "#141828", "#1e2438", "#2a3046", 4],
  ["#3c2822", "#5a3c2c", "#7a5238", "#8e6040", 4],
  ["#84562e", "#b07438", "#d2964c", "#e8b464", 5],
  ["#5e1a1c", "#8a2626", "#b63a30", "#d8583a", "#ec8448", 5],
  ["#2a3040", "#3c4254", "#5a6078", "#8a88a8", 5],
  ["#d04a3a", "#4a70b0", "#d8c8a4", "#9a5aa8", 4],
  ["#48383e", "#684842", 2],
  ["#8a92aa", 1],
]);

const meta = {
  slug: "kyoto-pagoda-dusk", name: "Pagoda Lantern Lane", category: "cities",
  note: "A sloping old street of wooden houses and red lanterns leads up to a five storey pagoda at dusk, with people under umbrellas walking through light rain.",
  tags: ["kyoto", "pagoda", "japan", "street", "dusk", "lanterns", "rain", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, HILL = 1, PAGODA = 2, HOUSE = 3, STREET = 4;
const VX = 100, VY = 66, LF = 84, RF = 76;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const MOON = [152, 15], MOONR = 4.2;
  // 1. dusk sky, deep blue overhead to a warm band low behind the pagoda
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#2a3462"], [0.3, "#3e4c82"], [0.55, "#6a6aa0"], [0.75, "#b07c98"], [0.9, "#e0967e"], [1, "#eeb07e"]], y / 58);
    c = mix(c, hex("#6a6aa0"), clamp(1 - Math.hypot(x - MOON[0], y - MOON[1]) / 18) * 0.5);
    put(x, y, c, SKY);
  }
  // soft cloud bands across the low sky (static)
  for (let y = 30; y < 58; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x / 30, y / 3.5, 3, 4);
    if (n > 0.56) blend(x, y, hex("#b07c98"), clamp((n - 0.56) * 4) * 0.45);
  }
  // 2. the eastern hills behind, two dark ridges
  for (let x = 0; x < W; x++) {
    const r1 = 52 + 3 * Math.sin(x / 26 + 1) + 3 * fbm(x / 14, 1, 3, 9), r2 = 57 + 2 * Math.sin(x / 17 + 3) + 2 * fbm(x / 9, 2, 3, 11);
    for (let y = Math.floor(r1); y < H; y++) put(x, y, mix(hex("#6a6aa0"), hex("#5a5a8a"), clamp((y - r1) / 8)), HILL);
    for (let y = Math.floor(r2); y < H; y++) {
      const tree = fbm(x / 3, y / 3, 2, 21) > 0.55;
      put(x, y, tree ? hex("#3e4270") : hex("#5a5a8a"), HILL);
    }
  }
  // 3. the five storey pagoda: stacked bodies and wide upturned roofs, a spire with rings
  const PX = 104, BASE = 59, TIER = 9;
  const PAG = hex("#0b0d16"), PAG2 = hex("#141828"), RIM = hex("#48383e");
  for (let i = 0; i < 5; i++) {
    const yb = BASE - i * TIER, bw = 9 - i * 1.1, rw = 25 - i * 2.8, eave = yb - 7;
    for (let y = yb - 8; y <= yb; y++) for (let x = Math.round(PX - bw); x <= PX + bw; x++) {
      const post = Math.abs(x - PX) % 4 < 1 || Math.abs(Math.abs(x - PX) - bw) < 1;
      put(x, y, post ? PAG : PAG2, PAGODA);
    }
    for (let x = Math.round(PX - rw); x <= PX + rw; x++) {
      const u = Math.abs(x - PX) / rw, top = eave - 0.6 - 2.2 * Math.pow(Math.max(0, 1 - u * 1.3), 1.2) - 1.8 * u ** 5, bot = eave + 1.4 - 2.6 * u ** 4;
      for (let y = Math.floor(top); y <= bot; y++) put(x, y, y > bot - 1 ? RIM : PAG, PAGODA);
    }
  }
  const topY = BASE - 4 * TIER - 11;
  for (let y = topY - 15; y <= topY + 1; y++) {
    put(PX, y, PAG, PAGODA);
    const k = topY - y;
    if (k > 1 && k < 12 && k % 2 === 0) { put(PX - 1, y, PAG, PAGODA); put(PX + 1, y, PAG, PAGODA); }
  }
  put(PX, topY - 16, PAG, PAGODA);
  for (let x = PX - 2; x <= PX + 2; x++) put(x, topY + 1, PAG, PAGODA);
  // 4. the street, wet stone paving climbing to the far houses
  const edgeL = (y) => lerp(VX - 12, -40, (y - VY) / (H - VY)), edgeR = (y) => lerp(VX + 12, W + 40, (y - VY) / (H - VY));
  for (let y = VY; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - VY) / (H - VY);
    let c = ramp([[0, "#8a88a8"], [0.3, "#5a6078"], [1, "#545a6a"]], v);
    const row = Math.floor(Math.log(1 + v * 9) * 9), col = Math.floor((x - VX) / (2 + v * 10) + row * 0.5);
    if (Math.abs(Math.log(1 + v * 9) * 9 - row - 0.5) > 0.42) c = mix(c, hex("#3c4254"), 0.6);
    else if (hash(row, col) > 0.6) c = mix(c, hex("#3c4254"), 0.4);
    c = mix(c, hex("#c88676"), clamp(0.35 - v) * 0.7 * clamp(1 - Math.abs(x - VX) / 40));
    put(x, y, c, STREET);
  }
  // 5. wooden machiya houses down both sides, with lattice fronts and lit shops
  const lanterns = [];
  const houses = (side, F, B) => {
    for (const [a0, a1, lit] of B) for (let s = a0; s < a1; s++) {
      const x = side ? W - 1 - s : s, f = s / F, d = 1 - f;
      const yt = lerp(30, 58, f), yb = lerp(118, VY + 1, f), u = (s - a0) / (a1 - a0);
      for (let y = Math.max(0, Math.floor(yt)); y < Math.min(H, yb); y++) {
        const v = (y - yt) / (yb - yt), n = noise2(x / 2, y / 2, side + 3) * 0.3;
        let c = mix(hex("#5a3c2c"), hex("#7a5238"), clamp(0.4 + n));
        if (v < 0.03) c = hex("#545a6a");                                                    // roof ridge catching the sky
        else if (v < 0.12) c = mix(hex("#3a4058"), hex("#2a3046"), (v / 0.12) + n);           // tiled roof
        else if (v > 0.36 && v < 0.375) c = hex("#545a6a");
        else if (v >= 0.375 && v < 0.43) c = hex("#3a4058");                                 // middle eave
        else if (v > 0.43 && v < 0.46) c = hex("#281a18");
        else if (v >= 0.13 && v < 0.33) {                                                    // upper floor, small slit windows
          const fu = (u * 3) % 1;
          c = fu > 0.25 && fu < 0.75 && v > 0.17 && v < 0.29 ? (lit > 1 ? hex("#b07438") : hex("#3c2822")) : (Math.floor(u * 9) % 2 ? hex("#8e6040") : c);
        } else if (v >= 0.46) {                                                              // ground floor lattice
          const slat = (x + (side ? 1 : 0)) % 2 === 0;
          const inside = lit ? mix(hex("#b07438"), hex("#d2964c"), clamp(0.6 - Math.abs(u - 0.5))) : hex("#281a18");
          c = v > 0.94 ? hex("#281a18") : slat ? hex("#281a18") : inside;
          if (lit && v > 0.48 && v < 0.6 && u > 0.3 && u < 0.7) c = hex("#5e1a1c");           // noren curtain
        }
        if (Math.abs(u) < 0.5 / (a1 - a0) + 0.001) c = hex("#141828");                          // party wall
        put(x, y, c, HOUSE);
      }
    }
    for (const [a0, a1] of B) {
      const s = (a0 + a1) / 2, f = s / F, yt = lerp(30, 58, f), yb = lerp(118, VY + 1, f);
      lanterns.push([side ? W - 1 - s : s, lerp(yt, yb, 0.47), lerp(6, 1.2, f)]);
    }
  };
  houses(0, LF, [[0, 20, 1], [20, 36, 2], [36, 50, 1], [50, 61, 0], [61, 70, 2], [70, 77, 1], [77, 84, 0]]);
  houses(1, RF, [[0, 18, 2], [18, 34, 1], [34, 46, 0], [46, 56, 1], [56, 64, 2], [64, 70, 1], [70, 76, 1]]);
  // far end: low dark houses closing the street under the pagoda
  for (let x = LF; x < W - RF; x++) for (let y = 58; y <= VY; y++) {
    const c = y < 60 ? hex("#3a4058") : y > 62 && (x % 3) ? hex("#b07438") : hex("#5a3c2c");
    put(x, y, c, HOUSE);
  }
  // red paper lanterns, glow on the facade and a reflection in the wet stone
  for (const [lx, ly, r] of lanterns) {
    for (let y = Math.floor(ly - r * 3); y <= ly + r * 3; y++) for (let x = Math.floor(lx - r * 3); x <= lx + r * 3; x++) {
      const d = Math.hypot((x - lx) / r, (y - ly) / (r * 1.2));
      if (layer[y * W + x] === HOUSE && d > 1) blend(x, y, hex("#d2964c"), clamp(1 - d / 3) * 0.35);
    }
    for (let y = Math.floor(ly - r * 1.3); y <= ly + r * 1.3; y++) for (let x = Math.floor(lx - r); x <= lx + r; x++) {
      const d = Math.hypot((x - lx) / r, (y - ly) / (r * 1.3));
      if (d <= 1) put(x, y, Math.abs(y - ly) > r * 1.05 ? hex("#281a18") : d < 0.45 ? hex("#ec8448") : d < 0.8 ? hex("#d8583a") : hex("#b63a30"), HOUSE);
    }
  }
  for (const [lx, , r] of lanterns) {
    const sx = lx + (lx < VX ? 1 : -1) * r * 3;
    for (let y = VY + 1; y < H; y++) {
      const ey = y, el = edgeL(ey), er = edgeR(ey);
      const x = lerp(sx, VX, 0.15 * (1 - (y - VY) / (H - VY)));
      if (x < el + 1 || x > er - 1) continue;
      for (let k = -1; k <= 1; k++) if (layer[y * W + Math.round(x + k)] === STREET) blend(x + k, y, hex("#b63a30"), 0.25 * (r / 6));
    }
  }
  // the moon: the one bright point
  for (let y = MOON[1] - 6; y <= MOON[1] + 6; y++) for (let x = MOON[0] - 6; x <= MOON[0] + 6; x++) {
    const d = Math.hypot(x - MOON[0], y - MOON[1]);
    if (layer[y * W + x] === SKY && d < MOONR) put(x, y, d < MOONR - 1.2 ? hex("#fff4dc") : hex("#f0dfbe"));
  }

  const F = makeFrame(rgb, layer, PAL);
  // walkers: distance Z runs linearly in time, screen scale is 1/Z
  const UMB = ["#d04a3a", "#4a70b0", "#d8c8a4", "#9a5aa8", "#d04a3a", "#d8c8a4", "#4a70b0", "#9a5aa8", "#d8c8a4"].map(hex);
  const walkers = Array.from({ length: 9 }, (_, i) => ({ ox: (hash(i, 3) - 0.5) * 0.9, dir: i % 2 ? 1 : -1, ph: hash(i, 7), sp: 0.42 + hash(i, 9) * 0.2, c: UMB[i] }));
  const DARK = hex("#0b0d16"), KIM = hex("#1e2438"), RAIN = hex("#8a92aa");
  const ZN = 0.6, ZF = 7; // near the camera walkers veer off the sides
  const drops = Array.from({ length: 150 }, (_, i) => [hash(i, 11), hash(i, 12), 0.7 + hash(i, 13) * 0.6]);

  return (t) => {
    F.begin();
    const order = walkers.map((w) => {
      const span = ZF - ZN, p = ((w.ph * span + t * w.sp) % span + span) % span;
      const Z = w.dir > 0 ? ZF - p : ZN + p; // dir>0 walks toward us
      return [Z, w];
    }).sort((a, b) => b[0] - a[0]);
    for (const [Z, w] of order) {
      const d = 1 / Z, oxe = w.ox + Math.sign(w.ox || 1) * Math.max(0, d - 0.9) * 1.3, fy = VY + 42 * d, cx = VX + oxe * 80 * d, h = 34 * d;
      if (d < 0.07) continue;
      const step = Math.sin(t * 6 * w.sp + w.ph * 9);
      // legs
      for (let y = Math.floor(fy - h * 0.28); y <= fy; y++) {
        const k = (y - (fy - h * 0.28)) / (h * 0.28);
        F.add(cx - h * 0.06 - step * k * h * 0.05, y, DARK); F.add(cx + h * 0.06 + step * k * h * 0.05, y, DARK);
        if (h > 14) { F.add(cx - h * 0.06 - step * k * h * 0.05 + 1, y, DARK); F.add(cx + h * 0.06 + step * k * h * 0.05 - 1, y, DARK); }
      }
      // body, a long coat widening to the hem
      for (let y = Math.floor(fy - h * 0.82); y < fy - h * 0.26; y++) {
        const k = (y - (fy - h * 0.82)) / (h * 0.56), hw = h * (0.1 + 0.06 * k);
        for (let x = Math.floor(cx - hw); x <= cx + hw; x++) F.add(x, y, KIM);
      }
      for (let y = Math.floor(fy - h * 0.94); y < fy - h * 0.82; y++) for (let x = Math.floor(cx - h * 0.06); x <= cx + h * 0.06; x++) F.add(x, y, DARK);
      // umbrella dome over the head, with a dark rim
      const ux = cx + Math.sin(t * 1.2 + w.ph * 5) * h * 0.02, uy = fy - h * 0.9, uw = h * 0.3, uh = h * 0.22;
      for (let y = Math.floor(uy - uh); y <= uy + 0.5; y++) for (let x = Math.floor(ux - uw); x <= ux + uw; x++) {
        const q = ((x - ux) / uw) ** 2 + ((y - uy) / uh) ** 2;
        if (q <= 1 && y <= uy) F.add(x, y, y > uy - 1 ? DARK : w.c);
      }
      for (let y = Math.floor(uy); y < uy + h * 0.12; y++) F.add(ux, y, DARK);
    }
    // light rain, falling at a slant
    for (const [a, b, s] of drops) {
      const x0 = a * (W + 30), y0 = ((b * H + t * 70 * s) % (H + 6)) - 4, x = x0 - (y0 / H) * 18 - ((t * 12 * s) % 0);
      for (let k = 0; k < 3; k++) F.add(x - k * 0.3, y0 - k, RAIN, 0.35);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"leaning-tower-square":()=>{
/* leaning-tower-square: the white marble bell tower leaning over its lawn on a summer afternoon, hand-built.
 * Painted once: the blue sky, the cathedral's arcaded flank and dome, the tilted tower with its eight
 * rings of arches, the green lawn and the path. Each frame adds clouds, tourists walking and posing,
 * and pigeons. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, person, across, birds, arch, dome, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, DUOMO = 2, TOWER = 3, LAWN = 4;
const BASEY = 84, TILT = 0.085; // the lean: pixels across per pixel up

const base = new Canvas();
base.sky([[0, "#5a9ae0"], [0.5, "#86b8e8"], [1, "#d0e4f4"]], SKY, 0, BASEY);
// the cathedral on the left: arcaded marble flank, a dome behind
dome(base, 34, 42, 13, { c: "#f4eee4", shade: "#a8a098", finial: "#c8b070", m: DUOMO });
base.rect(30, 30, 39, 42, "#e8e0d4", DUOMO);
base.rect(0, 44, 70, BASEY, (x, y) => mix(hex("#f8f2e8"), hex("#b8b0a8"), clamp((x / 70) * 0.5 + ((y - 44) % 9 < 1 ? 0.3 : 0))), DUOMO);
base.poly([[0, 44], [70, 44], [62, 36], [0, 36]], (x) => mix(hex("#d8d0c4"), hex("#9a948e"), x / 70), DUOMO);
for (let row = 0; row < 3; row++) for (let x = 3; x < 68; x += 6) arch(base, x, 48 + row * 11, 3, 7, "#5a5458", DUOMO);
// the tower: a cylinder of eight arcaded storeys, tilted, lit from the left
const CX0 = 118, R0 = 14, HT = 72;
const cxAt = (y) => CX0 + (BASEY - y) * TILT;
for (let y = BASEY - HT; y <= BASEY; y++) {
  const cx = cxAt(y), top = y < BASEY - HT + 9, r = top ? R0 - 3 : R0;
  const storey = Math.floor((BASEY - y) / 8), inStorey = (BASEY - y) % 8;
  for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const u = (x - cx) / r; // -1 left .. 1 right
    const light = clamp(0.95 - (u + 1) * 0.42);
    let c = mix(hex("#9a948c"), hex("#fffaf0"), light);
    if (inStorey === 0 || inStorey === 1) c = mix(c, hex("#d8d0c4"), 0.4);                       // the cornice band
    else if (storey > 0 && !top && Math.round((u + 1) * 5) % 2 === 0 && inStorey > 2) c = mix(c, hex("#5a5458"), 0.55 + (u > 0 ? 0.2 : 0)); // the arcade's dark gaps
    base.put(x, y, c, TOWER);
  }
}
base.rect(cxAt(BASEY - HT) - 6, BASEY - HT - 3, cxAt(BASEY - HT) + 6, BASEY - HT, "#e8e0d4", TOWER); // the bell chamber's top
// a dark line of pines and hedge behind the lawn
for (let x = 70; x < W; x++) { const h = 3 + Math.round(fbm(x / 5, 2, 3, 9) * 5); base.rect(x, BASEY - h, x + 1, BASEY + 1, (xx, y) => mix(hex("#3e5a32"), hex("#24361e"), (y - BASEY + h) / (h + 1)), LAWN); }
for (const x of [76, 88, 172, 184]) for (let i = 0; i < 16; i++) { const w = Math.max(0.5, (16 - i) * 0.22); for (let d = -Math.floor(w); d <= w; d++) base.put(x + d, BASEY - i, "#2a3e24", LAWN); }
// the lawn and the path
base.rect(0, BASEY, W, H, (x, y) => {
  const path = Math.abs(x - 96 - (y - BASEY) * 0.8) < 10 + (y - BASEY) * 0.6;
  const n = fbm(x / 7, y / 3, 3, 4);
  const shadow = x > 120 && x < 168 && Math.abs((y - BASEY) * 1.6 - (x - 120)) < 14 - (x - 120) * 0.1; // the tower's shadow across the lawn
  const g = path ? mix(hex("#f0e4cc"), hex("#d0c0a4"), n) : mix(hex("#9ccc5c"), hex("#6a9a40"), clamp((y - BASEY) / 30 + n * 0.4));
  return shadow ? mix(g, hex("#2e4a24"), 0.6) : g;
}, LAWN);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#e8eef4", "#c84a3a", "#2a5a9a", "#f2c84a", "#2a2228", "#e8c8a0"] });

const meta = {
  slug: "leaning-tower-square",
  name: "Leaning Tower Square",
  category: "cities",
  note: "The white marble bell tower leans over its green lawn beside the cathedral on a summer afternoon, clouds drifting, tourists strolling and posing.",
  tags: ["pisa", "leaning-tower", "italy", "landmark", "summer", "halftone", "tourists", "marble"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const WALKERS = [[0.1, 6, 1, "#c84a3a"], [0.45, 5, -1, "#2a5a9a"], [0.7, 7, 1, "#f2c84a"], [0.25, 4, -1, "#ffffff"]];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    puffs(f, t, [[0.1, 0.18, 6, "#ffffff", 1.2, "#e8eef4"], [0.55, 0.12, 5, "#ffffff", 0.9, "#e8eef4"], [0.85, 0.3, 4, "#ffffff", 1.5, "#e8eef4"]], SKY);
    WALKERS.forEach(([ph, sp, dir, c], i) => {
      const u = across(t, sp, ph), x = dir > 0 ? u : W - u, y = 92 + i * 4;
      person(f, x, y, { body: c, step: Math.floor(t * 4 + i) });
    });
    // two tourists posing to "hold up" the tower, arms raised
    for (const [x, c] of [[150, "#c84a3a"], [158, "#2a5a9a"]]) { person(f, x, 98, { body: c }); f.put(x - 1, 94 - (Math.floor(t * 0.5) % 2), "#e8c8a0"); }
    birds(f, t, { n: 5, y: 20, period: 13, c: "#2a2228", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"liberty-harbor-dawn":()=>{
/* liberty-harbor-dawn: the copper-green statue on her island at dawn, the city far off, hand-built.
 * Painted once: the dawn sky and rising sun, the distant skyline, the harbour, the island's star fort,
 * the pedestal and the statue with her torch raised. Each frame adds a ferry crossing with its wake,
 * gulls and drifting cloud. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CITY = 2, SEA = 3, LAND = 4, STATUE = 5;
const HOR = 70, SX = 62;

const base = new Canvas();
base.sky([[0, "#6a86b8"], [0.4, "#b8a8c4"], [0.7, "#f6b896"], [1, "#ffdcae"]], SKY, 0, HOR + 1);
base.glow(150, 64, 5, 40, "#fff2cc", 0.65, SKY);
// the far skyline, hazy blue, towers of every height
const R = rng(3);
for (let x = 96; x < W; ) {
  const w = 3 + Math.floor(R() * 6), h = 4 + Math.floor(R() * (x > 130 && x < 160 ? 24 : 12));
  base.rect(x, HOR - h, x + w, HOR + 1, (xx) => mix(hex("#9a90b0"), hex("#7a7698"), clamp((xx - x) / w)), CITY);
  if (h > 20) base.rect(x + Math.floor(w / 2), HOR - h - 5, x + Math.floor(w / 2) + 1, HOR - h, "#7a7698", CITY);
  x += w + (R() < 0.3 ? 1 : 0);
}
// the harbour: dawn colours mirrored, darker toward us, the sun's path
base.rect(0, HOR, W, H, (x, y) => {
  const u = (y - HOR) / (H - HOR), path = Math.exp(-((x - 150) ** 2) / (40 + u * 900)) * (1 - u * 0.5);
  const ripple = Math.sin(y * 1.7 + Math.sin(x * 0.2) * 1.5) > 0.6 ? 0.08 : 0;
  return mix(mix(hex("#e0b0aa"), hex("#7a88b0"), clamp(u * 1.2)), hex("#ffe0b0"), clamp(path * 0.85 + ripple));
}, SEA);
// the island, the star-shaped fort and the trees around it
base.ellipse(SX, HOR + 3, 34, 5, (x, y) => mix(hex("#8a9a5a"), hex("#5a6a42"), clamp((y - HOR) / 8)), LAND);
base.poly([[SX - 18, HOR], [SX - 10, HOR - 4], [SX, HOR - 2], [SX + 10, HOR - 4], [SX + 18, HOR], [SX, HOR + 3]], (x) => mix(hex("#c8a890"), hex("#8a7a7a"), clamp((x - SX + 18) / 36)), LAND);
// pedestal: granite, stepped, lit from the right (the dawn)
base.rect(SX - 7, HOR - 22, SX + 8, HOR - 3, (x) => mix(hex("#8a7e86"), hex("#f0d8c0"), clamp((x - SX + 7) / 15)), STATUE);
base.rect(SX - 9, HOR - 6, SX + 10, HOR - 2, (x) => mix(hex("#7a6e78"), hex("#e0c4ac"), clamp((x - SX + 9) / 19)), STATUE);
base.rect(SX - 6, HOR - 24, SX + 7, HOR - 21, "#c8b0a4", STATUE);
// the statue: robe, raised right arm and torch, crown, tablet
const cu = (x, x0, x1) => mix(hex("#4a8a7a"), hex("#a8e0c8"), clamp((x - x0) / (x1 - x0)));
base.poly([[SX - 5, HOR - 24], [SX + 6, HOR - 24], [SX + 4, HOR - 44], [SX - 3, HOR - 44]], (x) => cu(x, SX - 5, SX + 6), STATUE);
base.ellipse(SX + 0.5, HOR - 47, 2.6, 3, (x) => cu(x, SX - 2, SX + 3), STATUE);
for (let k = -3; k <= 3; k++) base.line(SX + 0.5, HOR - 49, SX + 0.5 + k * 1.4, HOR - 52 + Math.abs(k) * 0.4, "#9ad8c0", 1, STATUE); // crown rays
base.rect(SX + 4, HOR - 62, SX + 6, HOR - 42, (x) => cu(x, SX + 3, SX + 6), STATUE); // the raised arm
base.rect(SX + 3, HOR - 64, SX + 7, HOR - 62, "#8ac8b0", STATUE);                    // torch cup
base.rect(SX - 6, HOR - 38, SX - 3, HOR - 31, "#3e7a6a", STATUE);                    // the tablet

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffd27a", "#ffffff", "#f2ece4", "#2a2a3a", "#c84a3a"] });

const meta = {
  slug: "liberty-harbor-dawn",
  name: "Harbor Liberty Dawn",
  category: "cities",
  note: "The copper-green statue raises her torch on her island at dawn, the city skyline hazy beyond the harbour as a ferry crosses and gulls drift by.",
  tags: ["new-york", "statue", "liberty", "harbor", "dawn", "landmark", "halftone", "ferry"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.3, 0.2, 1.2, "#e8b0a8", 0.45], [0.7, 0.36, 0.34, 1, "#b8a0c0", 0.35], [0.95, 0.24, 0.12, 0.8, "#ffd8b0", 0.5]], SKY, 0.7);
    // the torch flame burns steady gold
    f.rect(SX + 4, HOR - 67, SX + 6, HOR - 64, "#ffd27a");
    // the ferry crossing right to left, a white wake fanning behind it
    const x = W - across(t, 7, 0.3, W, 40), y = 88;
    for (let k = 1; k < 26; k++) { const a = (1 - k / 26) * 0.7; f.add(x + 12 + k, y + (k * 0.12), "#f2ece4", a, SEA); f.add(x + 12 + k, y - (k * 0.05), "#f2ece4", a * 0.5, SEA); }
    f.rect(x, y - 3, x + 13, y, "#f2ece4"); f.rect(x + 1, y - 6, x + 9, y - 3, "#ffffff");
    f.rect(x + 2, y - 5, x + 8, y - 4, "#2a2a3a"); f.rect(x + 3, y - 8, x + 5, y - 6, "#c84a3a");
    birds(f, t, { n: 4, y: 30, period: 15, dir: 1, c: "#2a2a3a", only: SKY, spread: 1.6 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"machu-picchu-cloud":()=>{
/* machu-picchu-cloud: stone ruins and green terraces under a sugarloaf peak as morning cloud drifts through, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#7f9fbe", "#9cb4c8", "#b8c6cc", "#ccd2cc", 6],
  ["#fff4d8", "#ffe4a8", 2],
  ["#8ea4a8", "#6f8a90", "#557078", 4],
  ["#3e6634", "#548044", "#6e9a50", "#8ab460", 6],
  ["#22381e", "#2e4a28", 2],
  ["#8a8a7a", "#a8a490", 2],
  ["#cac2aa", "#aaa28c", "#8a8272", "#625c50", "#3c3830", 6],
  ["#9cc468", "#b2d47a", 2],
  ["#7a5a34", "#a8844c", 2],
  ["#b4bcbe", "#c8ced0", "#d0d4d6", 3],
  ["#d8ccb4", "#a07850", "#3a2c22", 3],
]);

const meta = {
  slug: "machu-picchu-cloud", name: "Machu Picchu Morning Cloud", category: "cities",
  note: "Stone ruins and stepped green terraces sit beneath a steep sugarloaf peak as morning cloud drifts up the valley and llamas graze along the terraces.",
  tags: ["ruins", "mountains", "terraces", "llama", "cloud", "halftone", "travel", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, FAR = 2, MTN = 3, VAL = 4, RUIN = 5, FORE = 6;

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind } = C, R = rng(11);
  const SX = 30, SY = 20;
  // 1. sky, pale toward the valley, a low morning sun behind the left ridge
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#7f9fbe"], [0.55, "#b8c6cc"], [1, "#ccd2cc"]], y / 58);
    const d = Math.hypot(x - SX, y - SY);
    c = mix(c, hex("#ffe4a8"), clamp(1 - d / 24) ** 2 * 0.45);
    if (d < 3.6) c = d < 2.4 ? hex("#fff4d8") : hex("#ffe4a8");
    put(x, y, c, SKY);
  }
  // 2. far ranges, blue with haze
  const ridge = (base, amp, f, s, c0, c1) => {
    for (let x = 0; x < W; x++) {
      const top = base - amp * fbm(x / f, s, 4, s);
      for (let y = Math.floor(top); y < H; y++) put(x, y, mix(hex(c0), hex(c1), clamp((y - top) / 14)), FAR);
    }
  };
  ridge(50, 18, 26, 3, "#8ea4a8", "#6f8a90");
  ridge(58, 12, 18, 7, "#6f8a90", "#557078");
  // a range rising on the right behind the peak
  for (let x = 120; x < W; x++) {
    const top = lerp(58, 26, clamp((x - 140) / 52)) + (fbm(x / 9, 2, 3, 5) - 0.5) * 8;
    for (let y = Math.floor(top); y < H; y++) put(x, y, mix(hex("#6f8a90"), hex("#548044"), clamp((y - top) / 30) * 0.7), FAR);
  }
  // 3. the sugarloaf peak: steep, green, rock showing through, lit from the left
  const peak = (cx, top, wl, wr, base, dark) => {
    for (let x = Math.floor(cx - wl); x < cx + wr; x++) {
      const dx = x - cx, s = dx < 0 ? wl : wr;
      const ty = top + (base - top) * Math.pow(Math.abs(dx) / s, 1.6) + (noise2(x / 3, 3, 5) - 0.5) * 3;
      for (let y = Math.max(0, Math.floor(ty)); y < base + 10; y++) {
        const n = fbm(x / 5, y / 5, 3, 11);
        const lit = clamp(0.55 - dx / (s * 1.4));
        let c = mix(hex("#2e4a28"), hex("#8ab460"), clamp(lit * 0.8 + (n - 0.5) * 0.7 - dark + 0.2));
        if (n > 0.62 && y < ty + 28) c = mix(c, hex("#8a8a7a"), 0.65);
        if (noise2(x / 1.4, y / 10, 8) > 0.78 && y < ty + 20) c = mix(c, hex("#a8a490"), 0.45 * lit);
        put(x, y, c, MTN);
      }
    }
  };
  peak(140, 9, 36, 46, 66, 0);
  peak(104, 44, 16, 18, 66, 0.25);
  // the mountain the ruins sit beneath, filling the left
  for (let x = 0; x < 88; x++) {
    const top = 22 + x * 0.6 + (fbm(x / 8, 1, 3, 4) - 0.5) * 7;
    for (let y = Math.floor(top); y < H; y++) {
      const n = fbm(x / 6, y / 6, 3, 21);
      let c = mix(hex("#3e6634"), hex("#8ab460"), clamp(0.55 + (n - 0.5) * 0.9 - (y - top) / 70));
      if (n > 0.64) c = mix(c, hex("#8a8a7a"), 0.5);
      put(x, y, c, MTN);
    }
  }
  // 4. the saddle where the ruins stand: a grassy plateau
  const plat = [[28, 74], [54, 62], [100, 60], [130, 61], [162, 63], [186, 69], [192, 72], [192, 84], [28, 84]];
  for (let y = 56; y < 85; y++) for (let x = 20; x < W; x++) if (inPoly(x + 0.5, y + 0.5, plat)) {
    const n = noise2(x / 3, y / 2, 13);
    put(x, y, mix(hex("#6e9a50"), hex("#9cc468"), clamp(0.5 + (n - 0.5) * 0.8)), RUIN);
  }
  // roofless stone houses with gable ends, a few with thatch
  const house = (x0, w, h, base) => {
    const y0 = base - h, thatch = R() < 0.22;
    for (let y = y0; y < base; y++) for (let x = x0; x < x0 + w; x++) {
      const row = y - y0, brick = ((x + (row % 2) * 2) % 4 === 0) || row % 2 === 1 && y === base - 1;
      let c = x === x0 + w - 1 ? hex("#8a8272") : hex("#cac2aa");
      if (brick) c = mix(c, hex("#8a8272"), 0.5);
      if (!thatch && row < 2 && x > x0 && x < x0 + w - 1) c = row === 0 ? hex("#625c50") : hex("#3c3830");
      put(x, y, c, RUIN);
    }
    // gables
    for (let k = 1; k <= 3; k++) { put(x0 + k - 1, y0 - k, hex("#aaa28c"), RUIN); put(x0 + w - k, y0 - k, hex("#8a8272"), RUIN); }
    if (thatch) for (let k = 0; k < 4; k++) for (let x = x0 - 1 + k; x <= x0 + w - k; x++) put(x, y0 - k, k === 0 ? hex("#7a5a34") : hex("#a8844c"), RUIN);
    // trapezoid niches
    for (let x = x0 + 2; x < x0 + w - 2; x += 4) if (h > 4) { put(x, base - 3, hex("#3c3830"), RUIN); put(x, base - 2, hex("#3c3830"), RUIN); }
  };
  const row = (xa, xb, base) => { for (let x = xa; x < xb;) { const w = 8 + Math.floor(R() * 6); if (x + w > xb) break; house(x, w, 6 + Math.floor(R() * 3), base + Math.floor(R() * 2)); x += w + 1 + Math.floor(R() * 3); } };
  row(56, 102, 62); row(128, 188, 65); row(62, 108, 69); row(124, 180, 73);
  // terrace walls inside the site
  for (const [xa, xb, y] of [[100, 128, 66], [96, 130, 72]]) for (let x = xa; x < xb; x++) { put(x, y, hex("#aaa28c"), RUIN); put(x, y + 1, hex("#625c50"), RUIN); }
  // 5. foreground terraces curving round the hill, and the drop into the valley on the right
  const xr = (y) => 96 + (y - 72) * 1.7;
  const tg = (x, y) => y + 0.0016 * (x - 20) ** 2;
  const TS = 2.5, TP = 0.8;
  for (let y = 56; y < H; y++) for (let x = 0; x < W; x++) {
    const g = tg(x, y);
    if (x < xr(y)) {
      if (g < 74) continue;
      const ph = Math.pow(g - 74, TP) / TS, f = ph - Math.floor(ph), k = Math.floor(ph);
      let c;
      if (f > 0.68) { // stone wall face
        const bx = Math.floor((x + (k % 2) * 3) / 4), mortar = (x + (k % 2) * 3) % 4 === 0;
        c = mix(hex("#aaa28c"), hex("#8a8272"), hash(bx, k) * 0.7);
        if (mortar) c = hex("#625c50");
        if (f > 0.93) c = hex("#3c3830");
      } else {
        c = mix(hex("#6e9a50"), hex("#b2d47a"), clamp(f / 0.68 * 0.8 + (noise2(x / 2, y, 17) - 0.5) * 0.3));
      }
      if (x > xr(y) - 2) c = mix(c, hex("#2e4a28"), 0.6);
      put(x, y, c, FORE);
    } else if (y >= 70) {
      const n = fbm(x / 4, y / 4, 3, 31);
      put(x, y, mix(hex("#2e4a28"), hex("#6e9a50"), clamp(n * 1.2 - 0.2 - (y - 70) / 140)), VAL);
    }
  }

  const base = C.rgb.slice(), out = C.rgb, enc = encoder(PAL);
  const MIST = hex("#c8ced0"), MIST2 = hex("#d0d4d6"), MIST3 = hex("#b4bcbe");
  const L1 = hex("#d8ccb4"), L2 = hex("#a07850"), LD = hex("#3a2c22"), LS = hex("#cac2aa");
  // a terrace's grass line for a llama to walk along
  const footY = (k, x) => { const s = Math.pow((k + 0.55) * TS, 1 / TP); return 74 + s - 0.0016 * (x - 20) ** 2; };
  const llamas = [
    { k: 1, a: 10, b: 70, sp: 0.022, ph: 0.1, c: L1, p: L2 },
    { k: 3, a: 6, b: 92, sp: 0.016, ph: 0.6, c: L2, p: L2 },
    { k: 5, a: 30, b: 110, sp: 0.013, ph: 0.35, c: L1, p: L1 },
  ];
  const llama = (x, y, dir, c, patch, step) => {
    const X = (dx) => x + dir * dx;
    // legs
    const o = step ? 1 : 0;
    for (let j = 1; j <= 3; j++) { put(X(0 + (j === 3 ? o : 0)), y - j, LD); put(X(5 + (j === 3 ? 1 - o : 0)), y - j, LD); put(X(1), y - j, j === 3 ? LD : c); put(X(4), y - j, c); }
    // body
    for (let dy = 4; dy <= 6; dy++) for (let dx = -1; dx <= 6; dx++) put(X(dx), y - dy, dy === 6 ? mix(c, LS, 0.3) : dx > 2 && dx < 5 && dy === 5 ? patch : c);
    put(X(-2), y - 6, c); put(X(-2), y - 5, c);
    // neck and head
    for (let dy = 7; dy <= 10; dy++) { put(X(6), y - dy, c); put(X(7), y - dy, c); }
    put(X(8), y - 10, c); put(X(9), y - 10, c); put(X(8), y - 9, c); put(X(9), y - 9, LD);
    put(X(6), y - 11, LD); put(X(7), y - 11, c);
  };

  return (t) => {
    out.set(base);
    // a long cloud bank drifting across the face of the peak
    for (let y = 26; y < 60; y++) {
      const env = clamp(1 - Math.abs(y - 44) / 16);
      for (let x = 0; x < W; x++) {
        const i = y * W + x, m = kind[i];
        if (m !== MTN && m !== FAR) continue;
        const n = fbm(x / 30 - t * 0.06, y / 6, 3, 41);
        C.add(x, y, MIST, clamp((n - 0.4) * 2.6) * env * 0.8);
      }
    }
    // cloud filling the valley and rising past the ruins
    for (let y = 58; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, m = kind[i];
      if (m !== VAL && m !== MTN && m !== FAR) continue;
      const n = fbm(x / 24 - t * 0.09, y / 7 + t * 0.012, 3, 9);
      const a = clamp((n - 0.32) * 2.6) * (m === VAL ? 0.95 : 0.7);
      C.add(x, y, n > 0.58 ? MIST2 : MIST3, a);
    }
    // a thin tongue of cloud slipping over the ruins, left to right
    const cx = ((t * 3.2) % 340) - 80;
    for (let y = 54; y < 80; y++) for (let x = Math.max(0, Math.floor(cx - 50)); x < Math.min(W, cx + 50); x++) {
      if (kind[y * W + x] !== RUIN) continue;
      const env = clamp(1 - Math.abs(x - cx) / 50) * clamp(1 - Math.abs(y - 64) / 12);
      const n = fbm(x / 14 - t * 0.05, y / 4, 2, 77);
      C.add(x, y, MIST, clamp((n - 0.4) * 2) * env * 0.7);
    }
    // llamas wandering along the terraces
    for (const L of llamas) {
      const v = t * L.sp + L.ph, u = tri(v), dir = (v - Math.floor(v)) < 0.5 ? 1 : -1;
      const x = Math.round(lerp(L.a, L.b, u)), y = Math.round(footY(L.k, x + 4));
      llama(x, y, dir, L.c, L.p, Math.floor(t * 3 + L.k) & 1);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"marine-drive-necklace":()=>{
/* marine-drive-necklace: Mumbai's curved seafront promenade at night, its string of lamps sweeping round the bay, hand-built.
 * A static scene (night sky, moon, the bay, the curving road and promenade, the lamps and their
 * reflections, the buildings along the curve, the towers at the far point) is painted once;
 * each frame adds drifting cloud, cars streaming both ways along the curve and boats on the bay. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#121a44", "#1c2658", "#2a3672", "#3c4888", "#5a5a96", "#86689a", "#b07a84", "#d09078", 14],
  ["#fff6dc", "#efe0bc", 2],
  ["#4a4a78", "#6a6488", 2],
  ["#0a1030", "#121a40", "#1c2652", "#2a3466", "#40467a", "#5a5888", 7],
  ["#ffc070", "#e8a050", "#c07a40", "#8a5a3a", 5],
  ["#2a2a40", "#3c3c56", 2],
  ["#262840", "#3a3c56", 2],
  ["#06060f", "#0e0e1e", "#161628", "#20203a", "#2c2a44", 5],
  ["#e0a860", "#b88450", "#7a5a48", 3],
  ["#dcd0b4", "#ff3a2a", "#a02a2a", 3],
  ["#30305a", "#3e3a66", 2],
  ["#3a4278", "#4c5288", 2],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "marine-drive-necklace", name: "Marine Drive Necklace", category: "cities",
  note: "Mumbai's seafront road curves round the bay at night under a full moon, its string of lamps glowing as cars stream both ways and boats drift on the water.",
  tags: ["mumbai", "india", "night", "city", "promenade", "traffic", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, FAR = 1, SEA = 2, BLD = 3, ROAD = 4, POST = 5;
const HZ = 58;
const P0 = [182, 114], P1 = [160, 56], P2 = [-2, 62];
const bez = (s) => [(1 - s) ** 2 * P0[0] + 2 * (1 - s) * s * P1[0] + s * s * P2[0], (1 - s) ** 2 * P0[1] + 2 * (1 - s) * s * P1[1] + s * s * P2[1]];
const nor = (s) => {
  const dx = 2 * (1 - s) * (P1[0] - P0[0]) + 2 * s * (P2[0] - P1[0]), dy = 2 * (1 - s) * (P1[1] - P0[1]) + 2 * s * (P2[1] - P1[1]), l = Math.hypot(dx, dy);
  return [-dy / l, dx / l];
};
// world position u (0 near, 1 far) to curve parameter, and the perspective scale
const sOf = (u) => Math.pow(u, 0.62);
const scOf = (u) => 1 / (1 + 9 * u);
const uOf = (s) => Math.pow(s, 1 / 0.62);

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const MOON = [40, 15], MR = 5;
  // 1. night sky with a warm city glow low down, moon halo
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#121a44"], [0.25, "#1c2658"], [0.5, "#2a3672"], [0.68, "#3c4888"], [0.8, "#5a5a96"], [0.9, "#86689a"], [0.96, "#b07a84"], [1, "#d09078"]], y / HZ);
    const d = Math.hypot(x - MOON[0], y - MOON[1]);
    c = mix(c, hex("#6a6488"), clamp(1 - (d - MR) / 22) * 0.6);
    if (d < MR) c = d < MR - 1.2 ? hex("#fff6dc") : hex("#efe0bc");
    put(x, y, c, SKY);
  }
  // 2. distant city low on the horizon, inland behind the curve
  for (let x = 24; x < W; x++) {
    const h = Math.round(2 + 4 * fbm(x / 9, 3, 3, 5) + (hash(x >> 2, 7) < 0.2 ? 3 : 0));
    for (let y = HZ - h; y < HZ + 2; y++) put(x, y, y === HZ - h ? hex("#3e3a66") : hex("#30305a"), FAR);
  }
  // 3. the bay: dark water, a little lighter toward the horizon glow
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / (H - HZ);
    let c = ramp([[0, "#5a5888"], [0.1, "#40467a"], [0.35, "#2a3466"], [0.7, "#1c2652"], [1, "#121a40"]], v);
    if (fbm(x / 18, y * 0.7, 3, 11) > 0.6) c = mix(c, hex("#0a1030"), 0.5);
    put(x, y, c, SEA);
  }
  // moon path on the water, broken into dashes
  for (let y = HZ + 1; y < H; y++) {
    const v = (y - HZ) / (H - HZ), w = 2 + v * 5;
    for (let x = Math.floor(MOON[0] - w); x <= MOON[0] + w; x++) if (noise2(x / 2.5, y * 1.1, 4) > 0.5 + Math.abs(x - MOON[0]) / w * 0.25) blend(x, y, hex("#6a6488"), 0.85 - v * 0.4, SEA);
  }
  // 4. land beyond the road, then the buildings along the curve, far to near
  const rwOf = (u) => 18 * scOf(u), pwOf = (u) => 3 * scOf(u) + 0.6;
  for (let s = 0; s <= 1; s += 0.0006) {
    const u = uOf(s), sc = scOf(u), [px, py] = bez(s), [nx, ny] = nor(s);
    for (let o = rwOf(u); o < rwOf(u) + 60 * sc + 4; o += 0.5) { const qx = px + nx * o, qy = py + ny * o; if (qy >= HZ - 1) put(qx, qy, hex("#0e0e1e"), BLD); }
  }
  const R = (i) => hash(i, 77);
  // a back row of high-rises behind the seafront blocks
  for (let k = 0; k < 46; k++) {
    const s2 = 0.04 + (k / 46) * 0.96, u = uOf(s2), sc = scOf(u), [px, py] = bez(s2), [nx, ny] = nor(s2);
    const off = rwOf(u) + 16 * sc + hash(k, 5) * 10 * sc, bx = px + nx * off, by = py + ny * off;
    const bw = Math.max(2, Math.round((5 + hash(k, 6) * 6) * sc)), bh = Math.round((26 + hash(k, 8) * 30) * sc + 3);
    const x0 = Math.round(bx - bw / 2), x1 = x0 + bw, y0 = Math.round(by - bh);
    for (let y = y0; y <= by + 4; y++) for (let x = x0; x <= x1; x++) if (y < HZ + 30) put(x, y, x === x1 ? hex("#20203a") : hex("#0e0e1e"), BLD);
    for (let y = y0 + 2; y < by; y += 2) for (let x = x0 + 1; x < x1; x += 2) if (hash(x * 5 + k, y) < 0.35) put(x, y, hash(x, y) < 0.6 ? hex("#b88450") : hex("#7a5a48"), BLD);
    if (bh > 20) put(Math.round(bx), y0 - 1, hex("#a02a2a"), BLD);
  }
  let s = 1, idx = 0;
  while (s > 0.004) {
    const u = uOf(s), sc = scOf(u), [px, py] = bez(s), [nx, ny] = nor(s);
    const far = s > 0.86, tall = R(idx) < 0.16 || far;
    const bw = Math.max(2, Math.round((10 + R(idx + 50) * 8) * sc * (far ? 0.6 : 1)));
    const bh = Math.max(2, Math.round((12 + R(idx + 99) * 9) * sc * (tall ? (far ? 3.2 + R(idx) * 2 : 2) : 1)));
    const bx = px + nx * (rwOf(u) + 0.5), by = py + ny * (rwOf(u) + 0.5);
    const x0 = Math.round(bx - bw / 2), x1 = Math.round(bx + bw / 2), y0 = Math.round(by - bh), y1 = Math.round(by + 8 * sc);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, x === x0 ? hex("#2c2a44") : y === y0 ? hex("#2c2a44") : hex("#1a1a30"), BLD);
    // lit windows: a grid on the bigger blocks, a few dots on the far ones
    const g = sc > 0.42 ? 3 : 2;
    for (let y = y0 + 2; y < by - 1; y += g) for (let x = x0 + 1; x < x1; x += g) if (hash(x * 3 + idx, y) < (far ? 0.35 : 0.6)) { const h = hash(x, y * 7); put(x, y, h < 0.5 ? hex("#e0a860") : h < 0.8 ? hex("#b88450") : hex("#7a5a48"), BLD); }
    if (tall && far) put(Math.round(bx), y0 - 1, hex("#ff3a2a"), BLD);
    // step along the curve by about one building width
    let d = 0, [lx, ly] = [px, py];
    while (d < bw * (0.85 + R(idx + 7) * 0.4) && s > 0) { s -= 0.0008; const q = bez(s); d += Math.hypot(q[0] - lx, q[1] - ly); lx = q[0]; ly = q[1]; }
    idx++;
  }
  // 5. road and promenade on top
  for (let s2 = 0; s2 <= 1; s2 += 0.0004) {
    const u = uOf(s2), [px, py] = bez(s2), [nx, ny] = nor(s2), rw = rwOf(u), pw = pwOf(u);
    for (let o = -pw - 0.6; o <= rw; o += 0.4) {
      const c = o < -pw + 0.2 ? hex("#2a2a40") : o < 0 ? hex("#3c3c56") : o < 0.5 ? hex("#2a2a40") : hex(o > rw * 0.48 && o < rw * 0.52 ? "#3a3c56" : "#262840");
      put(px + nx * o, py + ny * o, c, o < 0 ? POST : ROAD);
    }
  }
  // 6. the lamps along the sea edge: posts, glowing heads, long reflections in the water
  const lamps = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90, s2 = sOf(u), sc = scOf(u), [px, py] = bez(s2), [nx, ny] = nor(s2);
    const bx = px + nx * 0.3, by = py + ny * 0.3, h = Math.round(10 * sc + 1);
    for (let j = 1; j <= h; j++) put(bx, by - j, hex("#222438"), POST);
    lamps.push([Math.round(bx), Math.round(by - h - 1), sc]);
    // reflection: a broken streak below the sea wall
    const L = 4 + 22 * sc;
    for (let j = 2; j < L; j++) {
      const x = Math.round(bx - nx * (pwOf(u) + 1)), y = Math.round(by + j);
      if (y < H && layer[y * W + x] === SEA && noise2(x * 0.7, y * 0.9 + i, 2) > 0.36) blend(x, y, hex("#c07a40"), 0.75 * (1 - j / L), SEA);
    }
  }
  for (const [x, y, sc] of lamps) {
    const gr = 4 * sc + 1.6; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const d = Math.hypot(dx, dy); if (d < gr) blend(x + dx, y + dy, hex("#c07a40"), 0.7 * (1 - d / gr)); }
    put(x, y, hex("#ffc070"), POST);
    if (sc > 0.45) { put(x + 1, y, hex("#ffc070"), POST); put(x, y + 1, hex("#e8a050"), POST); put(x + 1, y + 1, hex("#e8a050"), POST); }
  }

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const HEAD = hex("#dcd0b4"), TAIL = hex("#ff3a2a"), TAIL2 = hex("#a02a2a"), BODY = hex("#06060f"), CLOUD = hex("#2e3060"), CLOUD2 = hex("#40406c"), HULL = hex("#06060f"), BLAMP = hex("#e8a050");
  const cars = Array.from({ length: 34 }, (_, i) => ({ lane: i % 2, ph: hash(i, 3), sp: 0.008 + hash(i, 9) * 0.006 }));
  const clouds = [[0.1, 0.36, 12, 1.4, 0.35], [0.55, 0.3, 20, 1.8, 0.25], [0.8, 0.22, 7, 1.1, 0.4], [0.35, 0.18, 30, 1.6, 0.3]];

  return (t) => {
    F.begin();
    // thin clouds drifting slowly left, passing over the moon
    for (const [u0, len, cy, th, sp] of clouds) {
      const L = len * W, cx = ((((u0 * W - t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3;
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.09 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, a > 0.6 ? CLOUD2 : CLOUD, a * 0.85, SKY);
      }
    }
    // cars: headlights coming toward us on the sea lane, tail lights going away on the inner lane
    for (const c of cars) {
      const u = c.lane ? (c.ph + t * c.sp) % 1 : 1 - ((c.ph + t * c.sp) % 1);
      const s2 = sOf(u), sc = scOf(u), [px, py] = bez(s2), [nx, ny] = nor(s2), rw = 18 * sc;
      const o = rw * (c.lane ? 0.74 : 0.26), x = px + nx * o, y = py + ny * o, sep = Math.max(1, 3 * sc);
      if (sc > 0.4) for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) add(x + dx * sc * 2, y + dy * sc * 2, BODY, 1, ROAD);
      const col = c.lane ? (sc > 0.25 ? TAIL : TAIL2) : HEAD;
      add(x - nx * sep * 0.5, y - ny * sep * 0.5, col, 1, ROAD);
      add(x + nx * sep * 0.5, y + ny * sep * 0.5, col, 1, ROAD);
      if (sc > 0.6) { add(x - nx * sep * 0.5 + 1, y - ny * sep * 0.5, col, 1, ROAD); add(x + nx * sep * 0.5 + 1, y + ny * sep * 0.5, col, 1, ROAD); }
    }
    // two small boats with a lamp each, drifting across the bay
    for (let k = 0; k < 2; k++) {
      const bx = Math.round(((t * (0.9 + k * 0.5) + k * 90) % (W + 40)) - 20), by = k ? 66 : 80, n = k ? 3 : 5;
      for (let x = -n; x <= n; x++) { add(bx + x, by, HULL, 1, SEA); if (Math.abs(x) < n - 1) add(bx + x, by + 1, HULL, 1, SEA); }
      for (let j = 1; j <= n - 1; j++) add(bx, by - j, HULL, 1, SEA);
      add(bx, by - n, BLAMP, 1, SEA);
      for (let j = 2; j < 7; j++) add(bx, by + j, BLAMP, 0.4 - j * 0.05, SEA);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"marrakech-rooftop-dusk":()=>{
/* marrakech-rooftop-dusk: terracotta rooftops below the old minaret at dusk, the mountains beyond, hand-built.
 * Painted once: the dusk sky, the snowy mountains, the square minaret with its lantern, the red-pink
 * town of flat roofs, a palm and a rooftop terrace with lanterns. Each frame adds smoke from the
 * food stalls, lanterns lighting, swallows and drifting cloud. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, smoke, palm, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, TOWN = 3, MIN = 4;

const base = new Canvas();
base.sky([[0, "#4a5a8e"], [0.45, "#a888a8"], [0.75, "#f0a080"], [1, "#ffcf98"]], SKY, 0, 70);
base.ridge({ base: 0.56, amp: 0.1, f: 3, seed: 7, top: "#f8ecec", bot: "#a898b8", depth: 8, m: MTN });
base.ridge({ base: 0.62, amp: 0.04, f: 4, seed: 3, top: "#9a88a8", bot: "#7a6a90", depth: 8, m: MTN });
// the town: flat-roofed blocks of red-pink plaster, stepping toward us
const R = rng(31);
for (let row = 0; row < 5; row++) for (let x = -6; x < W; ) {
  const w = 8 + Math.floor(R() * 12), y = 66 + row * 9 + Math.floor(R() * 3), h = 6 + Math.floor(R() * 6);
  base.rect(x, y - h, x + w, H, (xx, yy) => mix(hex("#f0a888"), hex("#a85a4e"), clamp((xx - x) / w * 0.7 + (yy - y + h) / 50)), TOWN);
  base.rect(x, y - h, x + w, y - h + 1, "#ffc8a8", TOWN);
  if (R() < 0.6) base.rect(x + 2, y - h + 3, x + 4, y - h + 6, "#5a2a2a", TOWN);
  x += w + (R() < 0.3 ? 2 : 0);
}
// the minaret: square tower, decorated panels, a crenellated top and the lantern with gold balls
const MX = 120;
base.rect(MX - 7, 22, MX + 8, 72, (x, y) => mix(hex("#f2b090"), hex("#9a5a4a"), clamp((x - MX + 7) / 15 * 0.9 + noise2(x / 2, y / 2, 5) * 0.08)), MIN);
for (const y of [30, 44, 58]) { base.rect(MX - 4, y, MX + 5, y + 8, "#c87a62", MIN); base.rect(MX - 2, y + 2, MX + 3, y + 6, "#5a2e2a", MIN); }
base.rect(MX - 8, 20, MX + 9, 23, "#3a8a7a", MIN);
for (let x = MX - 8; x <= MX + 8; x += 3) base.rect(x, 17, x + 2, 20, "#f2b090", MIN);
base.rect(MX - 3, 10, MX + 4, 17, (x) => mix(hex("#f2b090"), hex("#9a5a4a"), clamp((x - MX + 3) / 7)), MIN);
for (const [y, r] of [[8, 1.6], [5, 1.2], [3, 0.9]]) base.ellipse(MX + 0.5, y, r, r, "#ffd870", MIN);
// a rooftop terrace in front: a low wall, rugs over it
base.rect(0, 96, 80, H, (x, y) => mix(hex("#e89878"), hex("#a85a48"), clamp((y - 96) / 12 + x / 300)), TOWN);
base.rect(0, 94, 80, 96, "#ffc0a0", TOWN);
base.rect(12, 90, 30, 99, "#c83a3a", TOWN); base.rect(14, 92, 28, 97, "#2a4a8a", TOWN);
base.rect(40, 91, 54, 99, "#e8a83a", TOWN);
const LAMPS = [[8, 88], [34, 86], [60, 88], [76, 86]];
for (const [x, y] of LAMPS) base.line(x, 80, x, y - 2, "#3a2a24", 1, TOWN);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffd27a", "#2a1a1e", "#e8dcd0", "#ffb84a"] });

const meta = {
  slug: "marrakech-rooftop-dusk",
  name: "Marrakech Rooftop Dusk",
  category: "cities",
  note: "Red-pink rooftops spread below the old square minaret at dusk, snowy mountains beyond, while smoke rises from the food stalls and the terrace lanterns come on.",
  tags: ["marrakech", "morocco", "minaret", "rooftops", "dusk", "landmark", "halftone", "lanterns"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.3, 0.2, 1.2, "#f2b098", 0.4], [0.75, 0.26, 0.3, 1, "#b890b0", 0.35]], SKY, 0.7);
    smoke(f, t, 150, 72, { c: "#e8dcd0", n: 9, rise: 6, drift: 3, size: 2.6, a: 0.5 });
    smoke(f, t, 176, 76, { c: "#e8dcd0", n: 7, rise: 5, drift: 2.5, size: 2.2, a: 0.4, seed: 4 });
    palm(f, 92, 98, 30, { lean: -0.15, c: "#2a1a1e", sway: Math.sin(t * 0.7) * 0.7, fronds: 8 });
    // the terrace lanterns light one after another, then stay lit
    const lit = Math.min(4, Math.floor((t % 16) / 2));
    LAMPS.forEach(([x, y], i) => { f.rect(x - 1, y - 2, x + 2, y + 2, i < lit ? "#ffd27a" : "#5a3a2a"); if (i < lit) f.glow(x, y, 1, 4, "#ffb84a", 0.4); });
    birds(f, t, { n: 7, y: 26, period: 12, c: "#2a1a1e", only: SKY, spread: 1.3 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"moai-coast-sunset":()=>{
/* moai-coast-sunset: a row of moai on their stone platform at sunset, the sea behind them, hand-built.
 * Painted once: the sunset sky and sun over the sea, the grassy headland, the ahu platform and six moai,
 * two with red topknots. Each frame adds surf breaking on the rocks, cloud, seabirds and a grazing horse. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, surf, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SEA = 2, LAND = 3, STONE = 4;
const HOR = 58, SUN = [44, 52];

const base = new Canvas();
base.sky([[0, "#6e5a8e"], [0.35, "#c47a8a"], [0.65, "#f29a68"], [1, "#ffcf86"]], SKY, 0, HOR + 1);
base.glow(SUN[0], SUN[1], 6, 38, "#fff0c0", 0.65, SKY);
// the sea, with the sun's path across it
base.rect(0, HOR, W, 80, (x, y) => {
  const u = (y - HOR) / 22, path = Math.exp(-((x - SUN[0]) ** 2) / (60 + u * 400)) * (1 - u * 0.4);
  return mix(mix(hex("#c8786e"), hex("#5a4a6e"), clamp(u)), hex("#ffd896"), clamp(path * 0.9));
}, SEA);
// the headland: grass rising to the right, rocks at the sea edge
const top = (x) => lerp(74, 62, clamp((x - 40) / 120)) + fbm(x / 14, 2, 3, 5) * 4 - 2;
for (let x = 0; x < W; x++) for (let y = Math.floor(top(x)); y < H; y++) {
  const n = fbm(x / 5, y / 4, 3, 7), u = (y - top(x)) / (H - top(x));
  const rock = y < top(x) + 6 && x < 80 && n > 0.5;
  base.put(x, y, rock ? mix(hex("#4a3a40"), hex("#7a5a52"), n) : mix(mix(hex("#a8a058"), hex("#6a7a3a"), clamp(u * 1.4)), hex("#4e5e2e"), clamp(n - 0.5)), LAND);
}
// the ahu platform
base.rect(70, 70, 186, 76, (x, y) => mix(hex("#7a6058"), hex("#a8806a"), noise2(x / 2, y / 2, 3) * 0.6 + (y === 70 ? 0.4 : 0)), STONE);
// six moai with their backs to the sea: long heads, heavy brows, deep-set eyes, lit from the sun behind-left
const moai = (cx, by, h, pukao) => {
  const head = h * 0.56, hw = h * 0.16, bw = h * 0.2;
  for (let y = Math.floor(by - h); y < by; y++) {
    const u = (y - (by - h)) / h; // 0 top
    let half = u < 0.56 ? hw * (0.85 + u * 0.35) : bw * (0.95 + (u - 0.56) * 0.3);
    if (u > 0.1 && u < 0.17) half += 0.8;                                    // the brow ridge
    for (let x = Math.floor(cx - half); x <= cx + half; x++) {
      const side = (x - (cx - half)) / (2 * half);
      const n = noise2(x / 1.5, y / 1.5, 9) * 0.15;
      base.put(x, y, mix(hex("#f2a878"), hex("#5a4650"), clamp(side * 1.2 - 0.1 + n)), STONE);
    }
    if (u > 0.14 && u < 0.5) { base.put(cx - half - 1, y, "#8a6a62", STONE); base.put(cx + half + 1, y, "#4a3a44", STONE); } // long ears
  }
  const top = by - h;
  base.rect(cx - hw * 0.7, top + h * 0.17, cx - 0.5, top + h * 0.24, "#3a2e38", STONE);  // eye sockets under the brow
  base.rect(cx + 1, top + h * 0.17, cx + hw * 0.7 + 1, top + h * 0.24, "#3a2e38", STONE);
  base.rect(cx - 1, top + h * 0.24, cx + 1, top + h * 0.42, (x) => (x < cx ? hex("#f6b484") : hex("#6a5258")), STONE); // the nose
  base.rect(cx - hw * 0.5, top + h * 0.46, cx + hw * 0.5 + 1, top + h * 0.49, "#3a2e38", STONE);  // pursed lips
  base.rect(cx - bw, by - h * 0.3, cx - bw * 0.3, by - h * 0.27, "#6a5258", STONE);            // hands across the belly
  if (pukao) base.ellipse(cx, top - 2, hw * 1.05, 2.6, (x) => mix(hex("#d86a4a"), hex("#7a3a32"), clamp((x - cx + hw) / (2 * hw))), STONE);
};
[[86, 30, false], [104, 33, true], [122, 31, false], [140, 34, false], [158, 32, true], [175, 29, false]].forEach(([x, h, p]) => moai(x, 70, h, p));
// foreground grass
for (let y = 88; y < H; y++) for (let x = 0; x < W; x++) if (fbm(x / 3, y / 2, 3, 11) > 0.5) base.put(x, y, mix(hex("#5e6e32"), hex("#3e4e24"), (y - 88) / 20), LAND);

balance(base);
const PAL = fitPalette(base, { n: 54, extras: ["#f8f2ea", "#1e1820", "#5a3a2a"] });

const meta = {
  slug: "moai-coast-sunset",
  name: "Moai Coast Sunset",
  category: "cities",
  note: "A row of moai on their stone platform at sunset with the sea behind them, surf breaking on the rocks, seabirds wheeling and a wild horse grazing.",
  tags: ["moai", "easter-island", "sunset", "statues", "landmark", "wonder", "halftone", "coast"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.3, 0.34, 0.2, 1.3, "#f4b08a", 0.45], [0.8, 0.26, 0.32, 1, "#c28aa0", 0.35], [0.05, 0.2, 0.42, 0.8, "#ffd0a0", 0.55]], SKY, 0.75);
    surf(f, t, 60, 76, { foam: "#f8f2ea", n: 3, period: 5.5, only: SEA, wob: 2 });
    birds(f, t, { n: 4, y: 26, period: 14, dir: 1, c: "#1e1820", only: SKY, spread: 1.4 });
    // a wild horse grazing in the foreground, swishing its tail
    const hx = 30 + Math.round(Math.sin(t * 0.05) * 8), hy = 96, down = Math.sin(t * 0.7) > -0.2;
    f.rect(hx, hy - 6, hx + 10, hy - 2, "#5a3a2a");
    for (const lx of [hx + 1, hx + 3, hx + 7, hx + 9]) f.rect(lx, hy - 2, lx + 1, hy + 2, "#3e281e");
    if (down) f.rect(hx - 4, hy - 5, hx, hy - 1, "#5a3a2a"); else f.rect(hx - 4, hy - 9, hx, hy - 5, "#5a3a2a");
    const sw = Math.round(Math.sin(t * 3) * 1.5);
    f.put(hx + 11, hy - 5, "#2a1a14"); f.put(hx + 12, hy - 4 + sw, "#2a1a14"); f.put(hx + 12, hy - 3 + sw, "#2a1a14");
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"nile-felucca-sunset":()=>{
/* nile-felucca-sunset: white-sailed feluccas on the river at sunset, palms and a temple on the far bank, hand-built.
 * Painted once: the sunset sky and sun, the desert hills and the temple's columns on the west bank,
 * the date palms, the wide river with the sun's path. Each frame sails the feluccas, leaning, across the
 * water, and adds egrets, palms swaying and cloud. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, palm, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, BANK = 2, RIVER = 3;
const HOR = 62, SUN = [120, 50];

const base = new Canvas();
base.sky([[0, "#5a5a8e"], [0.4, "#c87a88"], [0.75, "#f8a060"], [1, "#ffd488"]], SKY, 0, HOR + 1);
base.glow(SUN[0], SUN[1], 6, 40, "#fff0c0", 0.7, SKY);
// the desert hills on the west bank
base.ridge({ base: 0.56, amp: 0.05, f: 3, seed: 7, top: "#b8708a", bot: "#8a5a72", depth: 8, m: BANK });
// the temple's columns and pylon, lit from behind
for (const x of [30, 36, 42, 48, 54]) base.rect(x, 48, x + 3, 64, "#7a4a5a", BANK);
base.rect(28, 45, 58, 48, "#8a5a66", BANK);
base.poly([[62, 64], [80, 64], [77, 44], [65, 44]], "#7a4a5a", BANK);
// the bank: a dark strip of fields
base.rect(0, 62, W, 66, (x) => mix(hex("#5a4a52"), hex("#3a3a3e"), noise2(x / 4, 1, 3)), BANK);
// the river: warm sky mirrored, the sun's path down it
base.rect(0, 66, W, H, (x, y) => {
  const u = (y - 66) / (H - 66), path = Math.exp(-((x - SUN[0]) ** 2) / (40 + u * 1200)) * (1 - u * 0.3);
  const ripple = Math.sin(y * 2.1 + Math.sin(x * 0.18) * 2) > 0.62 ? 0.1 : 0;
  return mix(mix(hex("#e09078"), hex("#6a5a80"), clamp(u * 1.1)), hex("#ffe0a0"), clamp(path * 0.85 + ripple));
}, RIVER);

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#fffaf0", "#1a1418", "#f4ece0", "#2a2024"] });

const meta = {
  slug: "nile-felucca-sunset",
  name: "Nile Felucca Sunset",
  category: "cities",
  note: "White-sailed feluccas lean across the river at sunset past date palms and an old temple on the far bank, egrets flying low over the water.",
  tags: ["nile", "egypt", "felucca", "sailing", "river", "sunset", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

// a felucca: a low hull and one great slanted lateen sail
function felucca(f, x, y, s, dir) {
  for (let i = -Math.round(10 * s); i <= 10 * s; i++) { const lift = Math.pow(Math.abs(i) / (10 * s), 3) * 2 * s; f.put(x + i, y - lift, "#1a1418"); f.put(x + i, y + 1 - lift * 0.5, "#1a1418"); }
  const top = [x + dir * 3 * s, y - 26 * s], foot = [x - dir * 9 * s, y - 2 * s], mast = [x, y - 2];
  for (let k = 0; k <= 26 * s; k++) {
    const v = k / (26 * s);
    const ax = lerp(top[0], foot[0], v), ay = lerp(top[1], foot[1], v);
    const bx = lerp(top[0], mast[0], Math.min(1, v * 1.15)), by = lerp(top[1], mast[1], Math.min(1, v * 1.15));
    for (let j = Math.min(ax, bx); j <= Math.max(ax, bx); j++) f.put(j, lerp(ay, by, (j - ax) / (bx - ax || 1)), v < 0.08 ? "#f4ece0" : "#fffaf0");
  }
  f.line(top[0], top[1], foot[0], foot[1], "#2a2024", 1);
}

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.25, 0.3, 0.2, 1.2, "#f6a888", 0.45], [0.75, 0.24, 0.32, 1, "#c88aa0", 0.35]], SKY, 0.7);
    // palms on the near bank, swaying
    const sw = Math.sin(t * 0.8) * 0.8;
    palm(f, 176, 108, 40, { lean: -0.22, c: "#1a1418", sway: sw, fronds: 8 });
    palm(f, 188, 108, 30, { lean: 0.1, c: "#1a1418", sway: sw * 0.8, fronds: 7 });
    palm(f, 8, 108, 34, { lean: 0.25, c: "#1a1418", sway: sw * 0.9, fronds: 7 });
    // feluccas sailing, the near one large
    felucca(f, across(t, 3, 0.2, W, 40), 82, 0.8, 1);
    felucca(f, W - across(t, 2.2, 0.6, W, 40), 74, 0.5, -1);
    felucca(f, across(t, 4, 0.75, W, 50), 98, 1.2, 1);
    birds(f, t, { n: 5, y: 58, period: 13, c: "#fffaf0", only: [SKY, RIVER], rise: 1 });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"onion-domes-snowfall":()=>{
/* onion-domes-snowfall: a cathedral of bright striped onion domes in falling snow, with people crossing the square, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#7a88ac", "#8e9abc", "#a4acc6", "#b8bccc", 6],
  ["#fff4d0", "#ffd890", 2],
  ["#e07858", "#e8866a", "#b85a44", "#8a3a2c", 4],
  ["#d8d4c8", "#b8b4a8", 2],
  ["#4aac70", "#78c888", 2],
  ["#ec6450", "#f0b050", "#f0d060", 3],
  ["#5a8ae0", "#7aa4e4", 2],
  ["#d4d8e4", "#c4c8d6", "#acb2c4", "#9098b0", 4],
  ["#1e1e26", "#34343e", "#4a4a56", 3],
  ["#7a3a5a", "#2e5a8a", "#a87838", 3],
  ["#c89a50", "#e0b468", 2],
]);

const meta = {
  slug: "onion-domes-snowfall", name: "Onion Domes Snowfall", category: "cities",
  note: "A brick cathedral crowned with swirling striped onion domes stands in falling snow while bundled-up people cross the white square below.",
  tags: ["cathedral", "domes", "snow", "winter", "city", "halftone", "christmas", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, BUILD = 2, GROUNDK = 3;
const GY = 90;

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind, rgb } = C;
  const SNOW = hex("#d4d8e4"), SNOW2 = hex("#c4c8d6");
  // 1. overcast winter sky
  for (let y = 0; y < GY; y++) for (let x = 0; x < W; x++) put(x, y, ramp([[0, "#7a88ac"], [0.5, "#8e9abc"], [0.85, "#a4acc6"], [1, "#b8bccc"]], y / GY), SKY);
  // 2. a crenellated brick wall behind, both sides, hazy with snow
  for (let x = 0; x < W; x++) {
    const top = 74 - ((x % 8) < 4 ? 2 : 0);
    for (let y = top; y < GY; y++) put(x, y, mix(hex("#e8866a"), hex("#a4acc6"), 0.45), BUILD);
    put(x, top, mix(SNOW2, hex("#a4acc6"), 0.3), BUILD);
  }
  // a far wall tower on the left with a green tent roof
  rect(10, 46, 24, GY, mix(hex("#e07858"), hex("#a4acc6"), 0.4), BUILD);
  for (let y = 30; y < 46; y++) { const hw = ((y - 30) / 16) * 8; for (let x = Math.round(17 - hw); x <= 17 + hw; x++) put(x, y, mix(hex("#4aac70"), hex("#a4acc6"), 0.4), BUILD); }
  for (let y = 24; y < 30; y++) put(17, y, hex("#9098b0"), BUILD);
  rect(15, 52, 19, 58, hex("#9098b0"), BUILD);
  // 3. the cathedral body: brick with white arcades and snow on every ledge
  const body = (x0, x1, top, b) => {
    for (let y = top; y < b; y++) for (let x = x0; x <= x1; x++) {
      let c = (x + Math.floor(y / 2)) % 9 === 0 ? hex("#b85a44") : hex("#e07858");
      if (x > x1 - 3) c = hex("#b85a44");
      if ((y - top) % 8 === 2) c = hex("#d8d4c8");
      put(x, y, c, BUILD);
    }
    for (let x = x0 + 3; x < x1 - 3; x += 6) for (let y = top + 4; y < Math.min(b, top + 7); y++) put(x, y, hex("#34343e"), BUILD);
    for (let x = x0; x <= x1; x++) { put(x, top, SNOW, BUILD); put(x, top + 1, SNOW2, BUILD); }
  };
  body(36, 156, 70, GY);
  // arcaded gallery and the porch steps
  for (let x = 40; x < 152; x += 7) for (let y = 78; y < 88; y++) if (y > 81 || Math.hypot(x + 2 - (x + 2), y - 81) < 3) { put(x + 1, y, hex("#1e1e26"), BUILD); put(x + 2, y, hex("#1e1e26"), BUILD); put(x + 3, y, hex("#34343e"), BUILD); }
  // 4. drums and onion domes
  const dome = (cx, baseY, r, drumH, cA, cB, pattern, gold) => {
    const dw = Math.max(2, r * 0.62);
    // drum: a cylinder with small windows and a snowy ledge
    for (let y = baseY - drumH; y < baseY; y++) for (let x = Math.round(cx - dw); x <= cx + dw; x++) {
      let c = x > cx + dw * 0.5 ? hex("#b85a44") : hex("#e8866a");
      if ((y - (baseY - drumH)) % 7 === 3 && Math.abs(x - cx) < dw - 1 && (x & 1)) c = hex("#34343e");
      if (y === baseY - drumH) c = hex("#d8d4c8");
      put(x, y, c, BUILD);
    }
    for (let x = Math.round(cx - dw - 1); x <= cx + dw + 1; x++) put(x, baseY, SNOW, BUILD);
    // the bulb: wider than its drum, swelling then drawing to a point
    const hgt = r * 2.5, b0 = baseY - drumH;
    for (let y = Math.floor(b0 - hgt); y < b0; y++) {
      const v = (b0 - y) / hgt;
      let w = v < 0.62 ? r * Math.sqrt(clamp(1 - ((v - 0.3) / 0.36) ** 2)) : r * 0.62 * Math.pow((1 - v) / 0.38, 1.6) * 0.95;
      if (v < 0.06) w = Math.max(w, dw);
      for (let x = Math.round(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w || 1);
        let k;
        if (pattern === 0) k = Math.floor((u * 1.6 + v * 3.2) * 2.2); // swirl
        else if (pattern === 1) k = Math.floor((u * 1.6 - v * 3.2) * 2.2); // swirl the other way
        else if (pattern === 2) k = Math.floor(u * 3 + 10) + Math.floor(v * 7); // checks
        else k = Math.floor(Math.abs(((u * 2 + v * 6) % 2)) * 1.2); // zigzag bands
        let c = (k & 1) ? hex(cA) : hex(cB);
        if (u > 0.7) c = mix(c, hex("#34343e"), 0.15); // shade the right edge
        if (v > 0.5 && v < 0.6 && u < 0) c = mix(c, SNOW, 0.5); // snow on the shoulder
        put(x, y, c, BUILD);
      }
    }
    // finial and cross
    const tip = Math.floor(b0 - hgt);
    for (let y = tip - 5; y < tip; y++) put(cx, y, hex(gold ? "#e0b468" : "#c89a50"), BUILD);
    put(cx - 1, tip - 4, hex("#c89a50"), BUILD); put(cx + 1, tip - 4, hex("#c89a50"), BUILD);
  };
  // the central tent spire on its tall tower
  rect(88, 36, 104, 70, hex("#e8866a"), BUILD); rect(101, 36, 104, 70, hex("#e07858"), BUILD);
  for (let y = 40; y < 68; y += 6) for (let x = 90; x < 102; x += 4) { put(x, y, hex("#d8d4c8")); put(x, y + 1, hex("#34343e")); put(x, y + 2, hex("#34343e")); }
  for (let y = 12; y < 36; y++) { const hw = ((y - 12) / 24) * 9; for (let x = Math.round(96 - hw); x <= 96 + hw; x++) { let c = (Math.floor((x - 96) / 2 + y / 3) & 1) ? hex("#4aac70") : hex("#d8d4c8"); if (x > 96 + hw * 0.5) c = mix(c, hex("#34343e"), 0.3); put(x, y, c, BUILD); } }
  dome(96, 12, 3.5, 2, "#f0d060", "#f0b050", 0, true);
  dome(62, 64, 9, 10, "#4aac70", "#d8d4c8", 0, false);
  dome(130, 64, 9, 10, "#ec6450", "#d8d4c8", 1, false);
  dome(78, 54, 9, 8, "#5a8ae0", "#d8d4c8", 2, false);
  dome(114, 54, 9, 8, "#f0d060", "#4aac70", 3, false);
  dome(46, 70, 6, 6, "#f0b050", "#4aac70", 1, false);
  dome(146, 70, 6, 6, "#78c888", "#ec6450", 0, false);
  // 5. the snowy square, and the lamp post in front
  for (let y = GY; y < H; y++) for (let x = 0; x < W; x++) {
    let c = mix(SNOW2, hex("#acb2c4"), clamp((y - GY) / 30 + (noise2(x / 9, y / 3, 4) - 0.5) * 0.5));
    if (y === GY) c = hex("#9098b0");
    put(x, y, c, GROUNDK);
  }
  const LX = 172, LY = 54;
  for (let y = LY + 4; y < 104; y++) { put(LX, y, hex("#1e1e26")); put(LX + 1, y, hex("#34343e")); }
  for (let y = 100; y < 104; y++) for (let x = LX - 2; x <= LX + 3; x++) put(x, y, hex("#1e1e26"));
  for (let y = 0; y < H; y++) for (let x = LX - 22; x < LX + 24; x++) { const d = Math.hypot(x - LX - 0.5, y - LY); if (d < 22) C.add(x, y, hex("#e0b468"), clamp(1 - d / 22) ** 2 * 0.5); }
  rect(LX - 2, LY - 3, LX + 3, LY - 3, hex("#1e1e26")); rect(LX - 1, LY - 4, LX + 2, LY - 4, hex("#1e1e26"));
  rect(LX - 2, LY - 2, LX + 3, LY + 2, hex("#ffd890")); rect(LX - 1, LY - 1, LX + 2, LY + 1, hex("#fff4d0"));
  rect(LX - 2, LY + 3, LX + 3, LY + 3, hex("#1e1e26"));
  for (let x = LX - 3; x <= LX + 4; x++) put(x, LY - 5, SNOW);

  const base = rgb.slice(), out = rgb, enc = encoder(PAL);
  const DK = hex("#1e1e26"), DK2 = hex("#34343e"), SCARF = [hex("#ec6450"), hex("#7a3a5a"), hex("#2e5a8a"), hex("#a87838"), hex("#4aac70")];
  const people = Array.from({ length: 8 }, (_, i) => ({ sp: (1.6 + hash(i, 2) * 1.4) * (i % 2 ? -1 : 1), ph: hash(i, 3) * 300, y: 96 + (i * 5) % 11, h: 12 + (i % 3), sc: i % 5 }));
  const flakes = Array.from({ length: 260 }, (_, i) => ({ x: hash(i, 11) * W, y: hash(i, 12) * H, sp: 4 + hash(i, 13) * 6, dr: hash(i, 14) * 6, near: hash(i, 15) > 0.82 }));

  return (t) => {
    out.set(base);
    // people crossing the square in long coats, scarves and hats
    for (const p of people) {
      const span = W + 30, q = (((t * p.sp + p.ph) % span) + span) % span, x = Math.round(q - 15), y = p.y, step = Math.floor(t * 3 + p.ph) & 1;
      const sc = (y - 90) / 18, h = Math.round(p.h * (0.75 + sc * 0.4));
      for (let k = 2; k < h - 3; k++) { const wdt = k < 6 ? 2 : 1; for (let dx = -wdt + 1; dx <= wdt; dx++) put(x + dx, y - k, k > h - 7 ? DK2 : DK); }
      put(x, y - h + 4, SCARF[p.sc]); put(x + 1, y - h + 4, SCARF[p.sc]);
      put(x, y - h + 3, hex("#c89a50")); put(x + 1, y - h + 3, hex("#c89a50"));
      put(x, y - h + 2, SCARF[(p.sc + 2) % 5]); put(x + 1, y - h + 2, SCARF[(p.sc + 2) % 5]); put(x, y - h + 1, SCARF[(p.sc + 2) % 5]);
      put(x - (step ? 1 : 0), y - 1, DK); put(x + 1 + (step ? 1 : 0), y - 1, DK); put(x, y, DK2); put(x + 1, y, DK2);
    }
    // snow falling, drifting a little on the wind
    for (const f of flakes) {
      const y = (f.y + t * f.sp) % (H + 4) - 2, x = (((f.x + Math.sin(t * 0.7 + f.dr) * 2 + t * 1.2) % W) + W) % W;
      put(x, y, f.near ? SNOW : SNOW2);
      if (f.near) put(x + 1, y, SNOW2);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"palace-gate-lanterns":()=>{
/* palace-gate-lanterns: a palace gate hall with painted eaves at dusk, mountains behind and lanterns along the wall, hand-built.
 * Painted once: the dusk sky, the rocky mountain behind, the long wall, the two-tier gate hall with its
 * curving tiled roofs and green-and-red painted brackets, the three arched gates and the stone court. Each
 * frame adds guards in bright robes pacing, lanterns swaying, a few visitors and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, GATE = 3, COURT = 4;
const CX = 96;

const base = new Canvas();
base.sky([[0, "#3a4a8a"], [0.5, "#8a7aa8"], [0.85, "#f0a090"], [1, "#ffcfa0"]], SKY, 0, 60);
// the granite mountain behind
for (let x = 0; x < W; x++) {
  const top = 26 + Math.pow(Math.abs(x - 120) / 70, 1.4) * 24 + fbm(x / 7, 2, 3, 3) * 6;
  for (let y = Math.floor(top); y < 64; y++) base.put(x, y, mix(hex("#a898a8"), hex("#6a6a7a"), clamp((y - top) / 30 + noise2(x / 4, y / 4, 6) * 0.25)), MTN);
}
// the long stone wall with its tiled coping
base.rect(0, 58, W, 76, (x, y) => mix(hex("#e8d8c8"), hex("#a89890"), clamp((y - 58) / 30 + noise2(x / 2, y / 2, 4) * 0.08)), GATE);
base.rect(0, 55, W, 58, "#4a4a58", GATE);
// the gate hall: stone base with three arches, two tiers of wooden hall with painted brackets, sweeping roofs
base.rect(CX - 42, 52, CX + 43, 82, (x, y) => mix(hex("#f0e4d4"), hex("#a8988a"), clamp((x - CX + 42) / 85 * 0.6 + noise2(x / 2, y / 2, 5) * 0.1)), GATE);
for (const dx of [-26, -6, 14]) {
  for (let y = 64; y < 82; y++) for (let x = CX + dx; x < CX + dx + 12; x++) {
    const r = 6;
    if (y < 64 + r && Math.hypot(x + 0.5 - (CX + dx + 6), y + 0.5 - (64 + r)) > r) continue;
    base.put(x, y, "#2a2230", GATE);
  }
}
const tier = (y, hw, h) => {
  base.rect(CX - hw, y, CX + hw + 1, y + h, (x) => ((x - CX + hw) % 7 < 2 ? hex("#c84a3a") : mix(hex("#3a8a6a"), hex("#2a5a4a"), (x % 7) / 7)), GATE);
  for (let x = CX - hw; x < CX + hw; x += 3) base.put(x, y, "#e8b84a", GATE); // painted brackets
};
const roof = (y, hw, depth) => {
  for (let yy = 0; yy < depth; yy++) {
    const u = yy / depth, w = lerp(hw * 0.65, hw, u);
    for (let x = Math.floor(CX - w); x <= CX + w; x++) {
      const e = Math.abs(x - CX) / w, curl = e > 0.8 ? (e - 0.8) * 14 : 0;
      base.put(x, y - depth + yy - curl, mix(hex("#5a5a6a"), hex("#2e2e3a"), clamp(u * 0.7 + ((x % 3) === 0 ? 0.2 : 0))), GATE);
    }
  }
};
tier(44, 38, 8); roof(44, 50, 8);
tier(28, 26, 7); roof(28, 36, 9);
// the stone court
base.rect(0, 82, W, H, (x, y) => mix(hex("#d8ccc0"), hex("#9a8e88"), clamp((y - 82) / 26 + ((x + Math.floor(y / 3) * 4) % 12 < 1 ? 0.15 : 0))), COURT);

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffd27a", "#d83a3a", "#2a4ab8", "#f2c84a", "#1e1a24", "#ffffff"] });

const meta = {
  slug: "palace-gate-lanterns",
  name: "Palace Gate Lanterns",
  category: "cities",
  note: "A palace gate hall with sweeping tiled roofs and painted eaves stands at dusk below a granite mountain as guards in bright robes pace and lanterns sway along the wall.",
  tags: ["seoul", "korea", "palace", "gate", "lanterns", "dusk", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // lanterns hung along the wall, swaying on their cords
    for (let i = 0; i < 10; i++) {
      const x = 6 + i * 20 + (i >= 3 && i <= 6 ? 200 : 0), sw = Math.sin(t * 1.5 + i) * 1.2;
      if (x > W) continue;
      f.line(x, 59, x + sw, 63, "#1e1a24", 1);
      f.ellipse(x + sw, 66, 2, 2.6, i % 2 ? "#d83a3a" : "#ffd27a");
    }
    // two guards in red and blue robes pacing in front of the gates
    for (const [cx, c, ph] of [[CX - 34, "#d83a3a", 0], [CX + 34, "#2a4ab8", 1.5]]) {
      const x = cx + Math.round(Math.sin(t * 0.4 + ph) * 8), y = 92;
      f.rect(x - 2, y - 9, x + 3, y, c); f.rect(x - 1, y - 12, x + 2, y - 9, "#f0d0b0"); f.rect(x - 2, y - 13, x + 3, y - 11, "#1e1a24");
      f.rect(x + 3, y - 14, x + 4, y - 2, "#f2c84a"); // the banner pole
    }
    for (const [ph, c] of [[0.2, "#ffffff"], [0.6, "#f2c84a"]]) person(f, across(t, 3, ph), 100, { body: c, head: "#e8c8a8", step: Math.floor(t * 4 + ph * 9) });
    birds(f, t, { n: 5, y: 14, period: 16, c: "#1e1a24", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"paris-rooftops-dusk":()=>{
/* paris-rooftops-dusk: the iron lattice tower over Paris zinc rooftops at dusk, hand-built.
 * A static scene (dusk sky, the tower with its lattice, arch and platforms, a far row of roofs,
 * the near mansard roofs with dormers, chimney stacks and lit windows) is painted once; each
 * frame adds the low sun, drifting cloud, chimney smoke and pigeons crossing. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#2c3a7a", "#38408a", "#4a4a94", "#6a5590", "#8e6090", "#b06a8a", "#d27a7a", "#e88a70", "#f6a46c", "#fbc078", 16],
  ["#fff4d8", "#ffe2a8", 2],
  ["#140f20", "#1e1830", "#2a2240", 3],
  ["#3a2c50", "#5a3a5a", "#6e4458", 3],
  ["#3c3058", "#4a3a6a", "#5a4878", "#6c5684", 4],
  ["#3a3856", "#504e70", "#6c6a8c", "#8a86a6", 4],
  ["#221a2a", "#2e2234", "#3a2c3c", "#4a3846", 4],
  ["#3a2830", "#a85a40", "#c8704a", 3],
  ["#f0b468", "#d89058", "#a86848", 3],
  ["#8a7a98", "#a898b0", 2],
  ["#c87a8a", "#e8a090", 2],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "paris-rooftops-dusk", name: "Paris Rooftops Dusk", category: "cities",
  note: "The iron lattice tower rises over Paris zinc rooftops at dusk, with chimney smoke drifting, pigeons crossing and the sun going down behind the roofs.",
  tags: ["paris", "france", "dusk", "rooftops", "tower", "chimneys", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, TOWER = 1, FAR = 2, NEAR = 3;

const makeArtwork = function create() {
  const { rgb, layer, put, get } = makeCanvas();
  const SUN = [40, 73], SR = 6;
  // 1. dusk sky: deep blue above, rose and amber toward the roofs, warm around the sun
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#2c3a7a"], [0.14, "#38408a"], [0.3, "#4a4a94"], [0.45, "#6a5590"], [0.56, "#8e6090"], [0.66, "#b06a8a"], [0.75, "#d27a7a"], [0.83, "#e88a70"], [0.9, "#f6a46c"], [1, "#fbc078"]], y / 86);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    c = mix(c, hex("#fbc078"), clamp(1 - d / 46) * 0.5);
    put(x, y, c, SKY);
  }
  // 2. the tower: curved profile, open arch between the legs, platforms, lattice holes
  const CX = 130, TOP = 9, BASE = 88;
  const hw = (y) => 1.2 + 29 * Math.pow(clamp((y - TOP) / (BASE - TOP)), 2.6);
  const P1 = 64, P2 = 43;
  const archR = hw(BASE) - 9;
  const DARK = hex("#140f20"), DARK2 = hex("#1e1830");
  for (let y = TOP; y < BASE; y++) {
    const w = hw(y);
    for (let x = Math.floor(CX - w); x <= Math.ceil(CX + w); x++) {
      const dx = Math.abs(x - CX);
      if (dx > w) continue;
      if (y > P1 + 2) {
        const legw = 4 + (y - P1) * 0.28, inner = w - legw;
        const archY = P1 + 4 + 15 * (1 - Math.sqrt(Math.max(0, 1 - (dx / archR) ** 2)));
        if (dx < inner && y > archY) continue; // open arch
      }
      const edge = dx > w - 1.3;
      const brace = ((y + Math.round(dx)) % 5 === 0) || ((y - Math.round(dx) + 500) % 5 === 0) || y % 9 === 0;
      if (w < 3.2 || edge || brace) put(x, y, edge || w < 2 ? DARK : DARK2, TOWER);
      else put(x, y, mix(get(x, y), DARK, 0.5), TOWER);
    }
  }
  // platforms
  for (const [py, ext, th] of [[P1, 3, 3], [P2, 2, 2]]) {
    const w = hw(py + th) + ext;
    for (let y = py; y < py + th; y++) for (let x = Math.floor(CX - w); x <= CX + w; x++) put(x, y, y === py ? DARK2 : DARK, TOWER);
    for (let x = Math.floor(CX - w); x <= CX + w; x += 2) put(x, py - 1, DARK, TOWER);
  }
  // top cabin and mast
  for (let y = TOP - 1; y < TOP + 3; y++) for (let x = CX - 2; x <= CX + 2; x++) put(x, y, DARK, TOWER);
  for (let y = TOP - 8; y < TOP - 1; y++) put(CX, y, DARK, TOWER);
  // 3. far roofs: a hazy row of mansards and chimneys
  for (let x = 0; x < W;) {
    const bw = 10 + Math.floor(hash(x, 3) * 16), top = 80 + Math.floor(hash(x, 4) * 5) + (x > 96 && x < 166 ? 3 : 0);
    for (let xx = x; xx < x + bw && xx < W; xx++) {
      const inset = Math.min(xx - x, x + bw - 1 - xx), rt = top + Math.max(0, 3 - inset);
      for (let y = rt; y < H; y++) put(xx, y, y < top + 4 ? hex("#4a3a6a") : hex("#3c3058"), FAR);
    }
    if (hash(x, 5) < 0.7) { const cx = x + 3 + Math.floor(hash(x, 6) * (bw - 6)); for (let y = top - 4; y < top + 1; y++) for (let k = 0; k < 3; k++) put(cx + k, y, hex("#3c3058"), FAR); }
    for (let yy = top + 6; yy < 100; yy += 3) for (let xx = x + 2; xx < x + bw - 2; xx += 3) if (hash(xx, yy) < 0.3) put(xx, yy, hex("#c8704a"), FAR);
    x += bw;
  }
  // 4. near roofs: zinc mansards with dormers, chimney stacks and a facade of windows below
  const blocks = [[-2, 54, 80, 90], [54, 90, 86, 95], [90, 112, 91, 99], [112, 160, 96, 103], [160, 194, 84, 93]];
  const stacks = [];
  for (const [x0, x1, top, base] of blocks) {
    const slope = base - top;
    for (let y = top; y < H; y++) for (let x = x0; x < x1; x++) {
      if (y < base) {
        const k = (y - top) / slope, l = x0 + (1 - k) * 4, r = x1 - (1 - k) * 4;
        if (x < l || x > r) continue;
        const lit = 1 - k, seam = (x - x0) % 4 === 0;
        put(x, y, seam ? hex("#3a3856") : mix(hex("#504e70"), hex("#8a86a6"), clamp(lit * 0.9)), NEAR);
      } else {
        const fy = y - base;
        let c = fy === 0 ? hex("#4a3846") : fy === 1 ? hex("#221a2a") : hex("#2e2234");
        if (fy > 2 && (fy - 3) % 6 < 3 && (x - x0) % 6 >= 2 && (x - x0) % 6 < 4) c = hash(x >> 1, fy) < 0.45 ? hex("#d89058") : hex("#221a2a");
        if (fy > 2 && (fy - 3) % 6 === 3) c = hex("#3a2c3c"); // balcony rail
        put(x, y, c, NEAR);
      }
    }
    // roof ridge line
    for (let x = x0 + 4; x < x1 - 4; x++) put(x, top, hex("#8a86a6"), NEAR);
    // dormers
    for (let dx = x0 + 7; dx < x1 - 8; dx += 11) {
      const dy = top + Math.floor(slope * 0.35);
      for (let y = dy; y < dy + 5; y++) for (let x = dx; x < dx + 5; x++) put(x, y, hex("#4a3846"), NEAR);
      for (let x = dx - 1; x < dx + 6; x++) put(x, dy - 1, hex("#3a3856"), NEAR);
      put(dx + 2, dy - 2, hex("#3a3856"), NEAR);
      const lit = hash(dx, top) < 0.65;
      for (let y = dy + 1; y < dy + 4; y++) for (let x = dx + 1; x < dx + 4; x++) put(x, y, lit ? (x === dx + 2 ? hex("#a86848") : hex("#f0b468")) : hex("#221a2a"), NEAR);
    }
    // chimney stacks with rows of pots
    for (let cx = x0 + 3 + Math.floor(hash(x0 + 9, 1) * 6); cx < x1 - 6; cx += 17 + Math.floor(hash(cx, 2) * 8)) {
      const ch = 6 + Math.floor(hash(cx, 3) * 5), cw = 6;
      for (let y = top - ch; y < top + 3; y++) for (let x = cx; x < cx + cw; x++) put(x, y, x === cx + cw - 1 ? hex("#221a2a") : hex("#3a2830"), NEAR);
      for (let x = cx; x < cx + cw; x += 2) { put(x, top - ch - 1, hex("#a85a40"), NEAR); put(x, top - ch - 2, hex("#c8704a"), NEAR); }
      stacks.push([cx + 1 + Math.floor(hash(cx, 9) * 4), top - ch - 3]);
    }
  }

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const SMOKE = hex("#8a7a98"), SMOKE2 = hex("#a898b0"), BIRD = hex("#140f20");
  const clouds = [[0.15, 0.3, 30, 1.4, "#c87a8a", 0.5], [0.6, 0.38, 22, 1.2, "#e8a090", 0.35], [0.9, 0.22, 52, 1.6, "#c87a8a", 0.6], [0.4, 0.2, 14, 1, "#8e6090", 0.4]];
  const birds = Array.from({ length: 9 }, (_, i) => ({ dx: (i % 5) * 6 + hash(i, 1) * 3, dy: Math.floor(i / 3) * 3 + hash(i, 2) * 2, ph: i * 1.3 }));

  return (t) => {
    F.begin();
    // low sun, partly behind the far roofs
    for (let y = SUN[1] - SR; y <= SUN[1] + SR; y++) for (let x = SUN[0] - SR; x <= SUN[0] + SR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SR) add(x, y, d < SR - 1.3 ? hex("#fff4d8") : hex("#ffe2a8"), 1, SKY);
    }
    // thin cloud streaks drifting right
    for (const [u, len, cy, th, col, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3, C = hex(col);
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.1 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, C, a * 0.7, SKY);
      }
    }
    // chimney smoke: puffs rising and leaning right with the breeze
    stacks.forEach(([sx, sy], k) => {
      for (let p = 0; p < 9; p++) {
        const age = ((t * 0.35 + p / 9 + k * 0.37) % 1), r = 1 + age * 3.2;
        const px = sx + age * age * 26 + Math.sin(age * 6 + k) * 1.5, py = sy - age * 16;
        const a = (1 - age) * 0.85;
        for (let y = Math.floor(py - r); y <= py + r; y++) for (let x = Math.floor(px - r); x <= px + r; x++) {
          const d = Math.hypot(x - px, y - py) / r;
          if (d < 1) add(x, y, d < 0.5 ? SMOKE2 : SMOKE, a * (1 - d * 0.6), TOWER);
        }
      }
    });
    // pigeons: a small flock crossing every 20 s, flapping
    const bt = (t % 20) / 20, fx = lerp(-40, W + 10, bt), fy = 28 + Math.sin(bt * 5) * 5;
    for (const b of birds) {
      const x = Math.round(fx + b.dx), y = Math.round(fy + b.dy + Math.sin(t * 1.7 + b.ph)), up = Math.sin(t * 10 + b.ph) > 0;
      add(x, y, BIRD, 1, TOWER);
      add(x - 1, y + (up ? -1 : 0), BIRD, 1, TOWER); add(x + 1, y + (up ? -1 : 0), BIRD, 1, TOWER);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"petra-rose-treasury":()=>{
/* petra-rose-treasury: a columned temple front carved in rose cliffs, seen from a canyon, hand-built picture scene. Static: sky slit, cliff, carved front, sand, canyon walls. Per frame: a camel and rider crossing, dust from its feet. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (L !== undefined) layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  return { rgb, layer, put, blend };
}
// Per frame: a working copy, a layer-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a = 1, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, begin, finish };
}

const PAL = buildPal([
  ["#f2cfa8", "#e6b892", 2],
  ["#f2b892", "#e6a080", "#d6886c", "#c0725c", "#a85c50", "#8e4a46", 10],
  ["#76383c", "#5e2c32", "#46202a", "#30161e", "#1e0e14", 6],
  ["#f0bc94", "#e0a47e", "#c88a68", "#a87056", "#86584a", 6],
  ["#4a2a1c", "#30180f", "#1c0e08", 3],
  ["#3a5684", "#c8a070", "#d8c8b0", 3],
  ["#e4bc9c", "#ecc8a8", 2],
  ["#fff2dc", "#ffe4bc", 2],
  ["#b07870", "#cc9488", 2],
]);

const meta = {
  slug: "petra-rose-treasury", name: "Rose Cliff Treasury", category: "cities",
  note: "A columned temple front carved into rose red cliffs, seen from the end of a dark canyon, with a camel and rider plodding across the sand and dust lifting from its feet.",
  tags: ["petra", "jordan", "desert", "camel", "landmark", "ruins", "travel", "wallpaper"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, CLIFF = 1, FACE = 2, SAND = 3, WALL = 5;
const CX = 96, FLOOR = 88;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const stone = (v, n) => ramp([[0, "#f2b892"], [0.25, "#e6a080"], [0.5, "#d6886c"], [0.75, "#c0725c"], [1, "#a85c50"]], v + (n - 0.5) * 0.35);
  // 1. a slit of pale sky, then the rose cliff that holds the carving
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, mix(hex("#f2cfa8"), hex("#e6b892"), y / 20), SKY);
  for (let x = 0; x < W; x++) {
    const top = 3 + 4 * fbm(x / 10, 1, 3, 3) + Math.abs(x - CX) * 0.02;
    for (let y = Math.floor(top); y < FLOOR; y++) {
      const n = fbm(x / 7, y / 14, 4, 5), streak = noise2(x / 1.5, y / 30, 8);
      const v = 0.25 + (y / FLOOR) * 0.45 + (streak - 0.5) * 0.5;
      put(x, y, stone(v, n), CLIFF);
    }
  }
  // 2. the carved front: lower colonnade, pediment, upper pavilions and the round kiosk
  const F = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) put(x, y, typeof c === "function" ? c(x, y) : c, FACE); };
  const lit = (x, y, k = 0) => stone(0.12 + k + (y / FLOOR) * 0.3, noise2(x / 3, y / 5, 2));
  const shade = (x, y) => mix(hex("#a85c50"), hex("#8e4a46"), noise2(x / 3, y / 3, 4));
  const deep = hex("#30161e");
  // recessed facade field
  F(54, 12, 139, FLOOR, (x, y) => mix(lit(x, y, 0.25), hex("#8e4a46"), 0.35));
  // lower storey: steps, six columns, door
  F(52, 84, 141, FLOOR, (x, y) => (y % 2 ? lit(x, y, 0.05) : lit(x, y, 0.3)));
  F(58, 60, 135, 84, shade);
  F(90, 64, 103, 84, deep);
  F(91, 63, 102, 64, hex("#86584a"));
  const COLS = [61, 73, 85, 108, 120, 132];
  for (const cx of COLS) {
    F(cx - 2, 60, cx + 3, 84, (x, y) => lit(x, y, x === cx - 2 ? 0.25 : x === cx + 2 ? 0.35 : 0));
    F(cx - 3, 57, cx + 4, 60, (x, y) => lit(x, y, -0.05));
    F(cx - 3, 83, cx + 4, 84, (x, y) => lit(x, y, 0.2));
  }
  // entablature and frieze
  F(55, 51, 138, 57, (x, y) => (y === 51 || y === 56 ? lit(x, y, -0.08) : y === 53 && x % 5 === 0 ? hex("#8e4a46") : lit(x, y, 0.05)));
  // pediment over the middle four columns
  for (let y = 40; y < 51; y++) {
    const hw = (y - 40) * 2.8 + 3;
    for (let x = Math.floor(CX - hw); x <= CX + hw; x++) {
      const edge = Math.abs(Math.abs(x - CX) - hw) < 2.2 || y === 50;
      put(x, y, edge ? lit(x, y, -0.12) : mix(lit(x, y, 0.3), hex("#5e2c32"), 0.6), FACE);
    }
  }
  // upper storey base
  F(52, 38, 141, 41, (x, y) => lit(x, y, y === 38 ? -0.1 : 0.15));
  // side pavilions, each with two columns and a half pediment rising toward the centre
  for (const s of [-1, 1]) {
    const xo = s < 0 ? 55 : 113, xi = s < 0 ? 80 : 138;
    F(xo, 21, xi, 38, shade);
    for (const c of [xo + 3, xi - 4]) F(c - 2, 22, c + 2, 38, (x, y) => lit(x, y, x === c - 2 ? 0.25 : 0.05));
    F(xo - 1, 18, xi + 1, 21, (x, y) => lit(x, y, -0.05));
    for (let y = 9; y < 18; y++) {
      const reach = (y - 9) / 9;
      for (let x = xo - 1; x <= xi + 1; x++) {
        const u = s < 0 ? (x - (xo - 1)) / (xi - xo + 2) : 1 - (x - (xo - 1)) / (xi - xo + 2);
        if (u > reach) continue;
        put(x, y, Math.abs(u - reach) < 0.08 ? lit(x, y, -0.1) : mix(lit(x, y, 0.25), hex("#76383c"), 0.3), FACE);
      }
    }
  }
  // the round kiosk: a drum of columns under a cone, with an urn on top
  for (let y = 18; y < 38; y++) for (let x = 84; x < 109; x++) {
    const u = (x - 84) / 24, round = Math.sin(u * Math.PI);
    let c = mix(hex("#86584a"), lit(x, y, -0.05), round);
    if ((x - 85) % 6 < 2) c = mix(c, hex("#5e2c32"), 0.55);
    put(x, y, c, FACE);
  }
  F(80, 3, 113, 16, (x, y) => mix(hex("#76383c"), hex("#5e2c32"), (y - 3) / 13));
  F(83, 16, 110, 18, (x, y) => lit(x, y, -0.1));
  for (let y = 7; y < 16; y++) {
    const hw = (y - 6) * 1.35;
    for (let x = Math.floor(CX - hw); x <= CX + hw; x++) put(x, y, lit(x, y, -0.1 + (x - CX) / hw * 0.3), FACE);
  }
  F(84, 21, 109, 22, deep);
  // dark gaps between kiosk and pavilions
  F(80, 18, 84, 38, hex("#46202a")); F(109, 18, 113, 38, hex("#46202a"));
  // 3. the sand floor of the plaza
  for (let y = FLOOR; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - FLOOR) / (H - FLOOR), n = fbm(x / 12, y / 3, 3, 9);
    put(x, y, ramp([[0, "#c88a68"], [0.3, "#e0a47e"], [0.7, "#f0bc94"], [1, "#e0a47e"]], v + (n - 0.5) * 0.4), SAND);
  }
  for (let x = 50; x < 143; x++) blend(x, FLOOR, hex("#86584a"), 0.6);
  // 4. the canyon walls in front, dark, framing the view
  const edge = (y, s) => (s < 0 ? 30 + (1 - y / H) * 26 : 162 - (1 - y / H) * 24) + (fbm(y / 9, s + 5, 3, 13) - 0.5) * 16;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const eL = edge(y, -1), eR = edge(y, 1);
    if (x < eL || x > eR) {
      const dIn = x < eL ? eL - x : x - eR, n = fbm(x / 6, y / 9, 3, 21);
      const c = dIn < 2 ? hex("#d6886c") : mix(hex("#c0725c"), hex("#8e4a46"), clamp(dIn / 34 + (n - 0.5) * 0.9 + (noise2(x / 1.5, y / 12, 4) - 0.5) * 0.5));
      put(x, y, c, WALL);
    }
  }
  // the morning sun: one bright beam point on the urn atop the kiosk
  for (let y = 2; y < 8; y++) for (let x = CX - 3; x <= CX + 3; x++) {
    const d = Math.hypot((x - CX) / 2.2, (y - 4.6) / 2.6);
    if (d < 1) put(x, y, d < 0.6 ? hex("#fff2dc") : hex("#ffe4bc"), FACE);
  }

  const Fr = makeFrame(rgb, layer, PAL);
  const CAMEL = hex("#2a140c"), CAMEL2 = hex("#3a2014"), ROBE = hex("#3a5684"), SCARF = hex("#d8c8b0"), DUST = hex("#ecc8a8");
  const P = 44, BX = (t) => lerp(-50, W + 20, (((t + 16) % P) + P) % P / P);
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) Fr.add(x, y, typeof c === "function" ? c(y) : c); };
  const thick = (x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); for (let k = 0; k < w; k++) Fr.add(x + k - (w - 1) / 2, y, c); } };
  const BASE = 107;
  const foot = (t, leg) => { const ph = t * 2.6 + leg * Math.PI; return BX(t) + [6, 9, 20, 23][leg] + Math.sin(ph) * 2.2; };

  return (t) => {
    Fr.begin();
    const x = BX(t), y = BASE, bob = Math.abs(Math.sin(t * 2.6)) * 0.8;
    // dust puffs from the feet: spawned every 0.3 s, rising, growing, fading
    const now = Math.floor(t / 0.3);
    for (let k = 0; k < 9; k++) {
      const ts = (now - k) * 0.3, a = t - ts;
      if (ts < 0 || a < 0) continue;
      const fx = foot(ts, k % 4) - a * 3.5, fy = y - a * 2.2, r = 1.2 + a * 1.6, al = 0.55 * (1 - a / 2.7);
      if ((((ts + 16) % P) + P) % P / P > 0.98) continue;
      for (let yy = Math.floor(fy - r); yy <= fy + r * 0.6; yy++) for (let xx = Math.floor(fx - r * 1.5); xx <= fx + r * 1.5; xx++) {
        const q = ((xx - fx) / (r * 1.5)) ** 2 + ((yy - fy) / r) ** 2;
        if (q < 1) Fr.add(xx, yy, DUST, al * (1 - q), WALL - 1);
      }
    }
    // soft shadow on the sand, cast toward the viewer
    for (let yy = y; yy < y + 4; yy++) for (let xx = Math.floor(x - 2); xx < x + 34; xx++) {
      const q = ((xx - x - 15) / 18) ** 2 + ((yy - y - 1.5) / 2.5) ** 2;
      if (q < 1) Fr.add(xx, yy, hex("#7a4a3a"), 0.25 + 0.45 * (1 - q), SAND);
    }
    // legs, two pairs swinging opposite
    [[6, 0], [9, 1], [20, 1], [23, 0]].forEach(([lx, s], i) => {
      const sw = Math.sin(t * 2.6 + s * Math.PI) * 2.2, hipx = x + lx, kx = hipx + sw * 0.4, fx = hipx + sw;
      thick(hipx, y - 12 - bob, kx + (i > 1 ? 0.6 : -0.6), y - 6, 2, i % 3 ? CAMEL2 : CAMEL);
      thick(kx + (i > 1 ? 0.6 : -0.6), y - 6, fx, y, 1.6, i % 3 ? CAMEL2 : CAMEL);
      Fr.add(fx + 1, y, CAMEL);
    });
    // body, hump, neck and head
    const coat = (yy) => mix(hex("#5a3424"), hex("#22100a"), clamp((yy - (y - 24 - bob)) / 12));
    ell(x + 14, y - 15 - bob, 11, 4.6, coat);
    ell(x + 13, y - 19.5 - bob, 6, 4, coat);
    thick(x + 3, y - 17 - bob, x + 1, y - 10 - bob, 1, CAMEL);
    const nod = Math.sin(t * 2.6) * 0.6;
    for (let k = 0; k <= 10; k++) { const u = k / 10; ell(x + 24 + u * 6, y - 15 - bob - Math.sin(u * 2.2) * 8 + nod * u, 1.8 - u * 0.4, 1.8, coat); }
    ell(x + 32, y - 22.5 - bob + nod, 3.4, 1.6, coat);
    // rider in a blue robe and pale headscarf, swaying with the stride
    const sway = Math.sin(t * 2.6) * 0.5, rx = x + 13 + sway;
    for (let yy = y - 31 - bob; yy < y - 22 - bob; yy++) for (let xx = rx - 2; xx <= rx + 2; xx++) Fr.add(xx, yy, ROBE);
    thick(rx + 1, y - 23 - bob, rx + 4, y - 17 - bob, 2, ROBE);
    ell(rx, y - 33 - bob, 2, 2, SCARF);
    thick(rx - 1, y - 32 - bob, rx - 4, y - 28 - bob, 1, SCARF);
    return Fr.finish();
  };
}

return {meta,create:makeArtwork};
},
"potala-palace-dawn":()=>{
/* potala-palace-dawn: the white and red palace climbing its hill at dawn, snow peaks behind, hand-built.
 * Painted once: the dawn sky, the snow ranges, the red hill, the white palace's battered walls and rows
 * of windows, the red palace at its heart and the gold roofs on top. Each frame adds strings of prayer
 * flags fluttering across the foreground, drifting cloud and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, HILL = 3, PAL_ = 4;

const base = new Canvas();
base.sky([[0, "#5a7ab8"], [0.5, "#b8a8c8"], [0.8, "#f6c4a8"], [1, "#ffe0c0"]], SKY, 0, 60);
// snow ranges behind, pink in the first light
base.ridge({ base: 0.48, amp: 0.16, f: 3, seed: 4, top: "#fff0ea", bot: "#a8a0c0", depth: 14, m: MTN });
base.ridge({ base: 0.56, amp: 0.08, f: 5, seed: 8, top: "#a898b8", bot: "#7a7098", depth: 10, m: MTN });
// the red hill the palace stands on
base.ridge({ base: 0.72, amp: 0.1, f: 2, seed: 2, top: "#a8705a", bot: "#6a4a42", depth: 20, m: HILL, shape: (u) => Math.exp(-((u - 0.5) ** 2) / 0.08) * 1.4 - 0.2 });
// the white palace: wide, battered walls stepping up, rows of dark trapezoid windows
const tier = (x0, x1, y0, y1, c, cs) => {
  for (let y = y0; y < y1; y++) {
    const batter = (y1 - y) * 0.08; // walls lean inward as they rise
    for (let x = Math.floor(x0 + batter); x < x1 - batter; x++) {
      const n = noise2(x / 2, y / 2, 7) * 0.08;
      base.put(x, y, mix(hex(c), hex(cs), clamp((x - x0) / (x1 - x0) * 0.7 + n)), PAL_);
    }
  }
  // rows of small dark windows, well spaced, wider at the bottom like the real ones
  for (let y = y0 + 3; y < y1 - 3; y += 5) for (let x = Math.floor(x0 + 5); x < x1 - 5; x += 7) { base.rect(x, y, x + 2, y + 2, "#4a3030", PAL_); base.rect(x - 1, y + 2, x + 3, y + 3, "#4a3030", PAL_); }
};
tier(30, 166, 62, 80, "#fffaf2", "#c8bcc0");
tier(46, 150, 46, 62, "#fffaf2", "#c8bcc0");
tier(80, 118, 30, 48, "#ffb09a", "#e07060"); // the red palace at the heart (light coral: red is dark in halftone)
base.rect(80, 28, 118, 31, "#8a4a32", PAL_);
for (const [x, w] of [[84, 8], [96, 10], [109, 7]]) { // gold roofs and finials
  base.poly([[x - 1, 28], [x + w + 1, 28], [x + w - 1, 24], [x + 1, 24]], (xx) => mix(hex("#ffe08a"), hex("#b8862a"), clamp((xx - x) / w)), PAL_);
  base.rect(x + w / 2, 20, x + w / 2 + 1, 24, "#ffd060", PAL_);
}
base.rect(28, 80, 168, 84, "#e8dccc", PAL_);
// the town and trees at the foot
for (let x = 0; x < W; x++) for (let y = 84; y < H; y++) {
  const n = fbm(x / 4, y / 3, 3, 11);
  base.put(x, y, n > 0.55 ? mix(hex("#4a6a3a"), hex("#2e4a2a"), n) : mix(hex("#c8b8a0"), hex("#8a7a6a"), (y - 84) / 24), HILL);
}

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#2a6ad8", "#f4f4f4", "#d83a3a", "#3aa85a", "#f8d040", "#1e1a24"] });

const meta = {
  slug: "potala-palace-dawn",
  name: "Potala Palace Dawn",
  category: "cities",
  note: "The white and red palace climbs its hill at dawn below pink snow peaks while strings of prayer flags flutter across the foreground.",
  tags: ["lhasa", "tibet", "palace", "prayer-flags", "dawn", "landmark", "halftone", "mountains"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const FLAGS = ["#2a6ad8", "#f4f4f4", "#d83a3a", "#3aa85a", "#f8d040"];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.3, 0.14, 1.2, "#ffe4d8", 0.4], [0.75, 0.24, 0.26, 1, "#d8c0d8", 0.35]], SKY, 0.75);
    // two strings of prayer flags sagging across the foreground, each flag fluttering
    for (const [x0, y0, x1, y1, sag] of [[-4, 88, 120, 96, 7], [70, 98, 200, 90, 6]]) {
      const n = 22;
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag;
        f.put(x, y, "#5a4a3a");
        if (i === n) continue;
        const c = FLAGS[i % 5], flut = Math.sin(t * 5 + i * 0.9);
        for (let dy = 1; dy <= 4; dy++) for (let dx = 0; dx < 4; dx++) f.put(x + dx + Math.round(flut * (dy / 4) * 1.2), y + dy, c);
      }
    }
    birds(f, t, { n: 5, y: 16, period: 18, c: "#1e1a24", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"redeemer-statue-clouds":()=>{
/* redeemer-statue-clouds: the great statue with open arms on its peak above a sea of cloud, hand-built.
 * Painted once: the morning sky, the granite peak and its forested shoulders, the plinth and the statue
 * lit by the low sun, the sugarloaf peaks far off. Each frame adds the cloud sea drifting past the
 * summit and frigatebirds circling. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, puffs, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, FAR = 2, PEAK = 3, STATUE = 4;
const CX = 96;

const base = new Canvas();
base.sky([[0, "#2e5a96"], [0.45, "#5a86ba"], [0.8, "#a8c4dc"], [1, "#e6e0d4"]], SKY, 0, 78);

// far off: the sugarloaf peaks standing out of the haze
for (const [cx, bw, h] of [[160, 15, 24], [178, 9, 15], [26, 20, 14]]) {
  for (let y = 0; y < h; y++) {
    const w = bw * Math.sqrt((y + 1) / h);
    for (let x = Math.floor(cx - w); x <= cx + w; x++) base.put(x, 80 - h + y, mix(hex("#a4b2c4"), hex("#7a8aa2"), clamp((x - cx + w) / (2 * w))), FAR);
  }
}
base.rect(0, 80, W, H, (x, y) => mix(hex("#b8c4d4"), hex("#8a9ab4"), (y - 80) / 28), FAR);
// the peak: a steep granite dome lit from the right, forest on its shoulders
const peakTop = (x) => 66 + Math.pow(Math.abs(x - CX) / 42, 1.7) * 38 + fbm(x / 8, 1, 3, 3) * 2;
for (let x = 34; x < 160; x++) for (let y = Math.max(0, Math.floor(peakTop(x))); y < H; y++) {
  const side = (x - CX) / 60, n = fbm(x / 5, y / 5, 3, 6), d = y - peakTop(x);
  const forest = d > 3 + Math.abs(side) * 4 && n > 0.42;
  base.put(x, y, forest ? mix(hex("#8aa860"), hex("#5a7a48"), clamp(n + (CX - x) / 120)) : mix(hex("#f8d4a8"), hex("#b08a7a"), clamp(-side * 0.9 + 0.35 + n * 0.25)), PEAK);
}
// plinth and statue, lit from the right: robe, outstretched arms, head
base.rect(CX - 6, 58, CX + 7, 68, (x) => mix(hex("#a8a2a0"), hex("#f4eee6"), clamp((x - CX + 6) / 13)), PEAK);
const lit = (x, x0, x1) => mix(hex("#d8c8b8"), hex("#fff8ec"), clamp((x - x0) / (x1 - x0)));
base.poly([[CX - 6, 58], [CX + 7, 58], [CX + 5, 22], [CX - 4, 22]], (x) => lit(x, CX - 6, CX + 7), STATUE);   // robe
base.poly([[CX - 38, 22], [CX + 39, 22], [CX + 39, 26], [CX + 9, 29], [CX - 8, 29], [CX - 38, 26]], (x) => lit(x, CX - 38, CX + 39), STATUE); // arms and sleeves
base.rect(CX - 40, 22, CX - 37, 26, "#d8c8b8", STATUE); base.rect(CX + 38, 22, CX + 41, 26, "#fff8ec", STATUE); // hands
base.ellipse(CX + 0.5, 15, 3.6, 4.4, (x) => lit(x, CX - 3, CX + 4), STATUE);                                 // head
base.rect(CX - 2, 19, CX + 3, 22, (x) => lit(x, CX - 2, CX + 3), STATUE);                                    // neck
for (let y = 32; y < 58; y += 6) base.line(CX - 3, y, CX + 4, y + 2, "#d0c0b0", 1, STATUE);                // folds of the robe

balance(base);
const PAL = fitPalette(base, { n: 54, extras: ["#ffffff", "#f6f2ee", "#d4d6e0", "#1c1a22"] });

const meta = {
  slug: "redeemer-statue-clouds",
  name: "Redeemer Statue Clouds",
  category: "cities",
  note: "The great statue with open arms stands on its granite peak above a sea of cloud drifting over the bay, frigatebirds circling in the morning light.",
  tags: ["rio", "statue", "brazil", "clouds", "landmark", "wonder", "halftone", "mountain"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the cloud sea: soft fog over the bay and the lower slopes, big cumulus drifting through it
    mist(f, t, { y0: 70, y1: 108, c: "#f6f2ee", a: 0.9, speed: 0.06, scale: 34, cut: 0.36, seed: 4 });
    puffs(f, t, [[0.05, 0.86, 9, "#ffffff", 1.6, "#e2e2ea"], [0.45, 0.94, 11, "#ffffff", 1.1, "#e2e2ea"], [0.8, 0.88, 8, "#ffffff", 1.9, "#e2e2ea"]], [FAR, PEAK]);
    // frigatebirds circling the statue on long thin wings
    for (let i = 0; i < 3; i++) {
      const a = t * 0.3 + i * 2.1, x = CX + Math.cos(a) * (56 + i * 12), y = 36 + Math.sin(a) * 6 + i * 5;
      const flap = Math.sin(t * 3 + i) > 0.6 ? -1 : 0;
      f.add(x, y, "#1c1a22", 1, SKY);
      for (let k = 1; k <= 3; k++) { const dy = k === 1 ? 0 : k === 3 ? -1 + flap : -1; f.add(x - k, y + dy, "#1c1a22", 1, SKY); f.add(x + k, y + dy, "#1c1a22", 1, SKY); }
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"riverfront-tower-night":()=>{
/* riverfront-tower-night: the skyline across the river at night, the pearl tower and the glass giants lit up, hand-built.
 * Painted once: the night sky, the far skyline of towers with lit windows, the tower with its two
 * glowing spheres, the river with the lights' long reflections and the old stone embankment in front.
 * Each frame adds a lit ferry crossing, a light band climbing a tower, and walkers on the promenade. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, windows, person, across, stars, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CITY = 2, RIVER = 3, BANK = 4;
const SHORE = 68;

const base = new Canvas();
base.sky([[0, "#141a3a"], [0.6, "#2a2a5a"], [1, "#5a3a6a"]], SKY, 0, SHORE);
stars(base, { n: 40, y1: 30, only: SKY, seed: 9 });
// the skyline: towers of every height, the three giants on the right
const R = rng(23), TOWERS = [];
for (let x = 0; x < W; ) {
  const w = 5 + Math.floor(R() * 8), h = 8 + Math.floor(R() * 22);
  TOWERS.push([x, SHORE - h, w, h]); x += w + 1;
}
TOWERS.push([150, 6, 10, SHORE - 6], [164, 14, 9, SHORE - 14], [176, 20, 10, SHORE - 20]);
for (const [x, y, w, h] of TOWERS) {
  base.rect(x, y, x + w, SHORE, (xx) => mix(hex("#3a3a6a"), hex("#1e1e3e"), clamp((xx - x) / w)), CITY);
  windows(base, x + 1, y + 2, x + w - 1, SHORE - 1, { lit: R() < 0.5 ? "#ffe0a0" : "#a8d0ff", dark: "#24244a", gx: 2, gy: 3, on: 0.55, seed: x });
}
base.poly([[176, 20], [186, 20], [181, 6]], "#3a3a6a", CITY);
// the pearl tower: legs, two big spheres and a spire
const PX = 76;
for (const s of [-1, 1]) base.line(PX + s * 7, SHORE, PX + s * 2, 40, "#c8c8e8", 2, CITY);
base.rect(PX - 1, 10, PX + 2, SHORE, "#d8d8f0", CITY);
base.ellipse(PX + 0.5, 46, 8, 7, (x, y) => mix(hex("#ff8ad0"), hex("#a83a8a"), clamp((x - PX + 8) / 16 + (y - 40) / 30)), CITY);
base.ellipse(PX + 0.5, 22, 5, 4.5, (x, y) => mix(hex("#ff9ad8"), hex("#a83a8a"), clamp((x - PX + 5) / 10)), CITY);
base.rect(PX, 0, PX + 1, 10, "#e8e8ff", CITY);
// the river: every light drawn down the water in a long broken streak
const snap = new Canvas().copy(base);
base.rect(0, SHORE, W, 96, (x, y) => {
  const sy = 2 * SHORE - y - 1, br = Math.sin(y * 1.3 + x * 0.05) > -0.1;
  return mix(br ? snap.get(x + Math.round(Math.sin(y * 0.8) * 1.2), sy) : hex("#1a1a3a"), hex("#14142e"), clamp(0.35 + (y - SHORE) / 50));
}, RIVER);
// the embankment and promenade in front
base.rect(0, 96, W, H, (x, y) => mix(hex("#6a6a7a"), hex("#3a3a4a"), clamp((y - 96) / 12 + noise2(x / 3, y, 2) * 0.1)), BANK);
for (let x = 0; x < W; x += 3) base.rect(x, 94, x + 1, 97, "#8a8a9a", BANK);
base.rect(0, 94, W, 95, "#a8a8b8", BANK);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 50, extras: ["#ffe0a0", "#ffffff", "#ff8ad0", "#1a1a3a", "#e84a3a", "#8ae0ff"] });

const meta = {
  slug: "riverfront-tower-night",
  name: "Riverfront Tower Night",
  category: "cities",
  note: "The skyline across the river at night, the pearl tower's spheres glowing among the glass giants, their lights streaking down the water as a ferry crosses.",
  tags: ["shanghai", "skyline", "china", "night", "river", "landmark", "halftone", "city-lights"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // a band of light climbing the tallest tower
    const by = SHORE - ((t * 9) % (SHORE - 6));
    f.rect(150, by, 160, by + 2, "#8ae0ff");
    // a lit ferry crossing, its reflection under it
    const x = across(t, 6, 0.4, W, 30), y = 82;
    f.rect(x, y - 3, x + 18, y, "#e8e8f0"); f.rect(x + 2, y - 6, x + 14, y - 3, "#ffffff");
    for (let k = 0; k < 6; k++) f.put(x + 3 + k * 2, y - 5, "#ffe0a0");
    f.rect(x, y + 1, x + 18, y + 4, "#5a5a7a");
    // walkers on the promenade
    for (const [ph, c, dir] of [[0, "#e84a3a", 1], [0.4, "#ffffff", -1], [0.7, "#ffe0a0", 1]]) {
      const u = across(t, 3, ph), px = dir > 0 ? u : W - u;
      person(f, px, 104, { body: c, head: "#e8c8a8", step: Math.floor(t * 4 + ph * 9) });
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"santorini-blue-domes":()=>{
/* santorini-blue-domes: white houses and blue domes over the caldera at sunset, hand-built.
 * Painted once: the sunset sky, the deep sea and the far island, the white cubes stepping down the
 * cliff, two blue domes with their bell tower and crosses, bougainvillea. Each frame adds a sailboat
 * crossing the caldera, gulls and a cat strolling along a wall. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, dome, arch, across, boat, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, SEA = 2, CLIFF = 3, HOUSE = 4;
const HOR = 50;

const base = new Canvas();
base.sky([[0, "#4a6aa8"], [0.5, "#c88aa0"], [0.8, "#f6a878"], [1, "#ffd090"]], SKY, 0, HOR + 1);
base.glow(150, 46, 5, 34, "#fff0c0", 0.6, SKY);
base.rect(0, HOR, W, H, (x, y) => {
  const u = (y - HOR) / (H - HOR), path = Math.exp(-((x - 150) ** 2) / (30 + u * 600));
  return mix(mix(hex("#6a8ac0"), hex("#3a5a9a"), clamp(u)), hex("#ffc890"), clamp(path * 0.7));
}, SEA);
// the far island across the caldera
for (let x = 90; x < W; x++) { const h = 5 + fbm(x / 10, 2, 3, 6) * 6; base.rect(x, HOR - h, x + 1, HOR + 1, "#6a5a7a", CLIFF); }
// the cliff on the left falling to the sea
const cliffEdge = (y) => 60 + (y - 30) * 0.9 + fbm(y / 6, 3, 3, 4) * 10;
for (let y = 30; y < H; y++) for (let x = 0; x < Math.min(W, cliffEdge(y)); x++) base.put(x, y, mix(hex("#c8886a"), hex("#7a4a42"), clamp(noise2(x / 4, y / 4, 3) * 0.6 + (y - 30) / 120)), CLIFF);
// white houses stepping down: boxes with flat roofs, lit from the right, shadowed undersides
const R = rng(21);
const houses = [];
for (let row = 0; row < 6; row++) for (let i = 0; i < 6; i++) {
  const x = -6 + i * 14 + row * 6 + Math.floor(R() * 5), y = 34 + row * 12 + Math.floor(R() * 3), w = 10 + Math.floor(R() * 6), h = 7 + Math.floor(R() * 4);
  if (x + w > cliffEdge(y) + 8) continue;
  houses.push([x, y, w, h]);
}
houses.sort((a, b) => a[1] - b[1]);
for (const [x, y, w, h] of houses) {
  base.rect(x, y - h, x + w, y, (xx, yy) => mix(hex("#fffaf2"), hex("#c8c0c8"), clamp((x + w - xx) / w * 0.6 + (yy > y - 2 ? 0.25 : 0))), HOUSE);
  base.rect(x - 1, y - h - 1, x + w + 1, y - h, "#ffffff", HOUSE);
  arch(base, x + 2, y - h + 3, 3, 4, R() < 0.5 ? "#3a6ab8" : "#4a3a40", HOUSE);
}
// the church: two blue domes, a bell tower with arches, crosses
base.rect(98, 40, 132, 58, (x) => mix(hex("#fffaf2"), hex("#c8c0cc"), clamp((132 - x) / 34 * 0.6)), HOUSE);
dome(base, 108, 40, 9, { c: "#4a8ae0", shade: "#1e4a9a", finial: "#f4f0e8", m: HOUSE });
dome(base, 124, 41, 6, { c: "#4a8ae0", shade: "#1e4a9a", finial: "#f4f0e8", m: HOUSE });
base.rect(134, 30, 142, 58, (x) => mix(hex("#fffaf2"), hex("#c8c0cc"), clamp((142 - x) / 8 * 0.5)), HOUSE);
arch(base, 136, 34, 4, 6, "#2a3a6a", HOUSE); arch(base, 136, 44, 4, 6, "#2a3a6a", HOUSE);
base.rect(137, 25, 139, 30, "#f4f0e8", HOUSE); base.rect(136, 26, 140, 27, "#f4f0e8", HOUSE);
// bougainvillea spilling over the walls
for (let i = 0; i < 260; i++) { const x = 20 + R() * 120, y = 40 + R() * 60; if (base.maskAt(x, y) === HOUSE && R() < 0.5) base.put(x, y, R() < 0.5 ? "#e84a9a" : "#c8287a"); }

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#f4f0e8", "#1a1a26", "#e84a9a", "#2a2a2a", "#f6a858"] });

const meta = {
  slug: "santorini-blue-domes",
  name: "Santorini Blue Domes",
  category: "cities",
  note: "White houses and blue domes step down the cliff over the caldera at sunset while a sailboat crosses the sea and a cat strolls along a wall.",
  tags: ["santorini", "greece", "domes", "island", "sunset", "landmark", "halftone", "sea"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.3, 0.3, 0.2, 1.2, "#f6b490", 0.45], [0.75, 0.26, 0.32, 1, "#d090a8", 0.35]], SKY, 0.75);
    // a sailboat crossing the caldera, its wake behind it
    const bx = W - across(t, 5, 0.6, W, 30), by = 70;
    for (let k = 2; k < 18; k++) f.add(bx + k, by + 0.5, "#f4f0e8", (1 - k / 18) * 0.5, SEA);
    boat(f, bx, by, 9, { hull: "#1a1a26", sail: "#ffffff", sailH: 10, dir: -1 });
    // a cat walking along the church wall, tail up
    const cx = 100 + ((t * 2.5) % 30), cy = 39;
    f.rect(cx, cy - 2, cx + 4, cy, "#2a2a2a"); f.put(cx + 4, cy - 3, "#2a2a2a"); f.put(cx + 5, cy - 3, "#2a2a2a"); f.put(cx - 1, cy - 3, "#2a2a2a"); f.put(cx - 1, cy - 4, "#2a2a2a");
    birds(f, t, { n: 5, y: 18, period: 14, c: "#1a1a26", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"stonehenge-solstice":()=>{
/* stonehenge-solstice: the stone circle at dawn on the solstice, the sun rising through a gap, hand-built.
 * Painted once: the dawn sky, the low sun, the plain, the outer ring of sarsens with their lintels and the
 * tall inner trilithons. Each frame adds ground mist drifting through the stones, rooks and grazing sheep. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, mist, clouds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, LAND = 2, STONE = 3;
const HOR = 66, SUN = [118, 63];

const base = new Canvas();
base.sky([[0, "#5a5f8e"], [0.3, "#9a7ea0"], [0.55, "#e89a8a"], [0.8, "#ffc684"], [1, "#ffe2a6"]], SKY, 0, HOR + 1);
base.glow(SUN[0], SUN[1], 5, 44, "#fff3cc", 0.7, SKY);
// the plain, gold-green in the low light, darker toward us
base.rect(0, HOR, W, H, (x, y) => {
  const n = fbm(x / 10, y / 3, 3, 4), u = (y - HOR) / (H - HOR);
  return mix(mix(hex("#c8b878"), hex("#6a7a3e"), clamp(u * 1.3)), hex("#4a5a2c"), clamp(n - 0.45) * 0.8);
}, LAND);
// the ring, seen from a little above: back stones high and small, front ones low and big
const N = 22, FALLEN = [5, 13, 17, 19];
const ring = [];
for (let i = 0; i < N; i++) {
  const a = (i / N) * Math.PI * 2 + 0.1;
  ring.push({ i, a, x: 96 + Math.cos(a) * 68, y: 74 + Math.sin(a) * 9, front: Math.sin(a), up: !FALLEN.includes(i) });
}
const stoneCol = (xx, y, x, w) => {
  const rim = xx > x + w / 2 - 1.2 ? 0.45 : 0; // the edge facing the sun catches it
  const n = noise2(xx / 1.6, y / 1.6, 8) * 0.25 + fbm(xx / 4, y / 4, 2, 3) * 0.2;
  return mix(mix(hex("#6e6672"), hex("#a0948a"), n), hex("#ffcf94"), rim);
};
const stone = (x, by, w, h) => {
  for (let y = Math.floor(by - h); y <= by; y++) for (let xx = Math.floor(x - w / 2); xx <= x + w / 2; xx++) base.put(xx, y, stoneCol(xx, y, x, w), STONE);
};
const size = (s) => { const k = (s.front + 1) / 2; return [lerp(4, 7, k), lerp(11, 19, k)]; };
// back half first, with continuous lintels joining neighbours along the top
const back = ring.filter((s) => s.front < 0.25).sort((p, q) => p.y - q.y);
for (const s of back) if (s.up) { const [w, h] = size(s); stone(s.x, s.y, w, h); }
for (let i = 0; i < N; i++) {
  const p = ring[i], q = ring[(i + 1) % N];
  if (p.front >= 0.25 || q.front >= 0.25 || !p.up || !q.up) continue;
  const [, hp] = size(p), [, hq] = size(q);
  for (let k = 0; k <= 1; k++) base.line(p.x - 2, p.y - hp - 1 + k, q.x + 2, q.y - hq - 1 + k, k ? "#7a7068" : "#b8a896", 1, STONE);
}
// the great inner trilithons, the sun between the middle pair, then the front of the ring
for (const [x, w, h] of [[84, 6, 25], [96, 6, 28], [131, 6, 24], [143, 6, 22]]) stone(x, 76, w, h);
for (const [x0, x1, h] of [[81, 99, 28], [128, 146, 24]]) for (let x = x0; x <= x1; x++) for (let y = 76 - h - 3; y < 76 - h; y++) base.put(x, y, mix(hex("#8a8078"), hex("#c0b09c"), noise2(x, y, 4) * 0.5 + (y === 76 - h - 3 ? 0.4 : 0)), STONE);
for (const s of ring.filter((s) => s.front >= 0.25).sort((p, q) => p.y - q.y)) {
  const [w, h] = size(s);
  if (s.up) stone(s.x, s.y, w, h);
  else for (let x = Math.floor(s.x - h / 2); x < s.x + h / 2; x++) for (let y = s.y - 3; y <= s.y; y++) base.put(x, y, stoneCol(x, y, s.x, h), STONE); // fallen, lying in the grass
}
// the heel stone out on the plain, and long shadows toward us
stone(170, 92, 7, 14);
for (let y = 80; y < H; y++) for (let x = 0; x < W; x++) if (base.maskAt(x, y) === LAND && noise2(x / 3, 1, 2) > 0.7 && (x * 7 + y) % 9 === 0) base.add(x, y, "#3e4a24", 0.3);

balance(base);
const PAL = fitPalette(base, { n: 54, extras: ["#f6f0e2", "#1e1a1c", "#efe6d4"] });

const meta = {
  slug: "stonehenge-solstice",
  name: "Stonehenge Solstice Dawn",
  category: "cities",
  note: "The ancient stone circle at dawn on the solstice, the sun rising through its stones while ground mist drifts between them and sheep graze the plain.",
  tags: ["stonehenge", "solstice", "dawn", "england", "landmark", "wonder", "halftone", "mist"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const SHEEP = [[20, 98, 0.0], [44, 102, 1.3], [160, 100, 2.1], [182, 96, 0.7]];

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.15, 0.35, 0.18, 1.2, "#e8a6a0", 0.4], [0.6, 0.28, 0.3, 1, "#b590a8", 0.3], [0.9, 0.22, 0.12, 0.8, "#ffd6a8", 0.5]], SKY, 0.7);
    mist(f, t, { y0: 60, y1: 82, c: "#f6e8d8", a: 0.5, speed: 0.07, scale: 26, cut: 0.46 });
    birds(f, t, { n: 5, y: 22, period: 17, c: "#1e1a1c", only: SKY });
    // sheep grazing: woolly blobs that inch along with their heads down
    for (const [x0, y, ph] of SHEEP) {
      const x = Math.round(x0 + Math.sin(t * 0.08 + ph) * 6), down = Math.sin(t * 0.9 + ph * 3) > 0;
      f.rect(x - 2, y - 2, x + 3, y, "#efe6d4");
      f.put(x - 3, y - (down ? 0 : 1), "#1e1a1c"); f.put(x - 2, y + 1, "#1e1a1c"); f.put(x + 2, y + 1, "#1e1a1c");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"sugarloaf-cable-car":()=>{
/* sugarloaf-cable-car: Rio's bay with the domed granite peak and its cable car at golden hour, hand-built.
 * A static scene (sky, far mountains with the statue peak, the shore city, the low hill, the great
 * domed peak, the cables, the bay, a palm beach) is painted once; each frame adds the sun, drifting
 * cloud, two cable cars climbing and returning, sailboats, a launch with its wake, frigatebirds
 * and palm fronds swaying. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#4a5aa0", "#6a6aae", "#9a7ab0", "#c88aa4", "#f0a088", "#fcc488", 14],
  ["#fff6dc", "#ffe6a8", 2],
  ["#7a6aa4", "#8a78ae", "#a08cb8", 3],
  ["#34405e", "#3e4c68", "#4a5a72", 3],
  ["#c8a8b4", "#a88a9e", 2],
  ["#262a42", "#34384f", "#464866", "#686684", "#8a80a8", 5],
  ["#2a3c48", "#3a5058", 2],
  ["#2a3260", "#3a4074", "#4a4c86", "#62609a", "#8a74a4", 5],
  ["#f8c088", "#e0987a", 2],
  ["#c8bcc4", "#a898aa", 2],
  ["#e8c890", "#c84a3a", 2],
  ["#0e1020", "#161a2c", 2],
  ["#d898a0", "#f0b098", 2],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "sugarloaf-cable-car", name: "Sugarloaf Cable Car", category: "cities",
  note: "Rio's bay at golden hour, with cable cars climbing to the top of the domed granite peak, sailboats crossing, frigatebirds gliding and palms swaying on the beach.",
  tags: ["rio", "brazil", "bay", "cable-car", "sailboats", "golden-hour", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, FAR = 1, HILL = 2, ROCK = 3, WATER = 4, FORE = 5;
const HZ = 76;

const makeArtwork = function create() {
  const { rgb, layer, put, get } = makeCanvas();
  const SUN = [30, 46], SR = 7;
  // 1. sky
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#4a5aa0"], [0.25, "#6a6aae"], [0.48, "#9a7ab0"], [0.68, "#c88aa4"], [0.85, "#f0a088"], [1, "#fcc488"]], y / HZ);
    const d = Math.hypot(x - SUN[0], (y - SUN[1]) * 1.3);
    c = mix(c, hex("#fcc488"), clamp(1 - d / 50) * 0.55);
    put(x, y, c, SKY);
  }
  // 2. far mountains, hazy, with the steep statue peak on the left
  const farTop = (x) => 60 - 6 * fbm(x / 16, 2, 3, 3) - 4 * Math.sin(x / 21) - 30 * Math.exp(-(((x - 60) / 7) ** 2)) - 8 * Math.exp(-(((x - 74) / 10) ** 2));
  for (let x = 0; x < W; x++) for (let y = Math.floor(farTop(x)); y < HZ; y++) put(x, y, mix(hex("#a08cb8"), hex("#7a6aa4"), clamp((y - farTop(x)) / 22)), FAR);
  const STX = 60, STY = Math.floor(farTop(60)) - 1;
  for (let j = 0; j < 5; j++) put(STX, STY - j, hex("#5a5878"), FAR);
  for (let dx = -2; dx <= 2; dx++) put(STX + dx, STY - 3, hex("#5a5878"), FAR);
  // 3. nearer green hills on the left with the shore city at their feet
  const hillTop = (x) => 66 - 5 * Math.exp(-(((x - 22) / 18) ** 2)) - 2 * fbm(x / 6, 4, 3, 7);
  for (let x = 0; x < 92; x++) for (let y = Math.floor(hillTop(x)); y < HZ; y++) put(x, y, mix(hex("#4a5a72"), hex("#34405e"), clamp((y - hillTop(x)) / 8)), HILL);
  for (let x = 0; x < 90; x += 1) {
    const h = 1 + Math.floor(hash(x >> 1, 3) * 4), base = HZ;
    for (let y = base - h; y < base; y++) put(x, y, hash(x, y) < 0.18 ? hex("#e8c890") : x % 4 === 3 ? hex("#a88a9e") : hex("#c8a8b4"), HILL);
  }
  // 4. the low hill and the great domed peak
  const rockAt = (x, y, lit, n) => {
    let c = mix(hex("#34384f"), hex("#8a80a8"), clamp(lit));
    if (n > 0.62) c = mix(c, hex("#262a42"), 0.6);
    return c;
  };
  const UX = 106, UT = 54;
  for (let y = UT; y < HZ; y++) {
    const hw = 20 * Math.pow((y - UT + 1) / (HZ - UT), 0.38);
    for (let x = Math.floor(UX - hw); x <= UX + hw; x++) {
      const n = fbm(x / 4, y / 4, 3, 21), lit = 0.7 - (x - UX + hw) / (2 * hw) * 0.8;
      put(x, y, n > 0.48 ? (n > 0.6 ? hex("#3a5058") : hex("#2a3c48")) : rockAt(x, y, lit, n), ROCK);
    }
  }
  const PX = 148, PT = 16;
  const YC = PT + 24, dome = (y, R) => y < YC ? R * Math.sqrt(Math.max(0, 1 - ((YC - y) / (YC - PT)) ** 2)) : R + (y - YC) * 0.1;
  const hwL = (y) => dome(y, 19) + clamp((y - 62) / 14) * 4, hwR = (y) => dome(y, 15) + clamp((y - 64) / 12) * 3;
  for (let y = PT; y < HZ; y++) {
    const cx = PX + (y - PT) * 0.06;
    for (let x = Math.floor(cx - hwL(y)); x <= cx + hwR(y); x++) {
      const u = (x - (cx - hwL(y))) / Math.max(1, hwL(y) + hwR(y)), n = noise2(x / 1.6, y / 7, 5);
      let c = rockAt(x, y, 0.95 - u * 1.1 + (n - 0.5) * 0.3, 0);
      if (u > 0.12 && u < 0.9 && Math.sin(x * 1.3 + n * 4) > 0.75) c = mix(c, hex("#262a42"), 0.5); // vertical streaks
      const veg = fbm(x / 5, y / 4, 3, 31);
      if (y > 50 && veg > 0.5 - (y - 50) * 0.008) c = veg > 0.6 ? hex("#3a5058") : hex("#2a3c48");
      if (u < 0.08) c = hex("#8a80a8");
      put(x, y, c, ROCK);
    }
  }
  // 5. the cables: shore station to the low hill, the low hill to the summit
  const cables = [[[70, 70], [UX - 6, UT - 1]], [[UX + 6, UT - 1], [PX - 4, PT + 2]]];
  for (const [[x0, y0], [x1, y1]] of cables) {
    for (let s = 0; s <= 1; s += 0.003) { const x = lerp(x0, x1, s), y = lerp(y0, y1, s) + 4 * s * (1 - s) * 4; put(x, y, hex("#161a2c"), ROCK); }
    for (const [x, y] of [[x0, y0], [x1, y1]]) for (let dy = 0; dy < 3; dy++) for (let dx = -2; dx <= 2; dx++) put(x + dx, y + dy, hex("#0e1020"), ROCK);
  }
  // 6. the bay: sky mirrored and darkened, a path of sunlight
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / (H - HZ);
    let c = ramp([[0, "#8a74a4"], [0.15, "#62609a"], [0.45, "#4a4c86"], [0.75, "#3a4074"], [1, "#2a3260"]], v);
    const sy = HZ - 1 - (y - HZ) * 1.4;
    if (sy > 0 && fbm(x / 12, y * 0.9, 3, 9) > 0.5) c = mix(c, get(x, sy), 0.45 - v * 0.25);
    const w = 3 + v * 14;
    if (Math.abs(x - SUN[0]) < w && noise2(x / 3, y * 1.2, 7) > 0.42 + Math.abs(x - SUN[0]) / w * 0.3) c = mix(c, hex(v < 0.35 ? "#f8c088" : "#e0987a"), 0.85 - v * 0.35);
    put(x, y, c, WATER);
  }
  // 7. a dark beach in the bottom left corner
  const beach = (x) => 99 + x * 0.12 + 1.5 * Math.sin(x / 9);
  for (let x = 0; x < 72; x++) for (let y = Math.floor(beach(x)); y < H; y++) put(x, y, y < beach(x) + 1 ? hex("#161a2c") : hex("#0e1020"), FORE);

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const INK = hex("#0e1020"), INK2 = hex("#161a2c"), SAIL = hex("#c8bcc4"), SAIL2 = hex("#a898aa"), CAR = hex("#e8c890"), RED = hex("#c84a3a"), WAKE = hex("#8a74a4");
  const clouds = [[0.15, 0.3, 14, 1.3, "#d898a0", 0.5], [0.6, 0.22, 26, 1.1, "#f0b098", 0.4], [0.9, 0.35, 8, 1.4, "#d898a0", 0.55]];
  const palms = [[14, 26, 0], [30, 20, 1.7], [50, 14, 3.1]];

  return (t) => {
    F.begin();
    for (let y = SUN[1] - SR; y <= SUN[1] + SR; y++) for (let x = SUN[0] - SR; x <= SUN[0] + SR; x++) {
      const d = Math.hypot(x - SUN[0], y - SUN[1]);
      if (d < SR) add(x, y, d < SR - 1.3 ? hex("#fff6dc") : hex("#ffe6a8"), 1, SKY);
    }
    for (const [u, len, cy, th, col, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3, C = hex(col);
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.1 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, C, a * 0.75, SKY);
      }
    }
    // cable cars: each runs up and back, easing at the stations
    cables.forEach(([[x0, y0], [x1, y1]], k) => {
      const p = ((t / (k ? 26 : 20)) + k * 0.3) % 2, s0 = p < 1 ? p : 2 - p, s = 0.06 + 0.88 * (s0 * s0 * (3 - 2 * s0));
      const x = Math.round(lerp(x0, x1, s)), y = Math.round(lerp(y0, y1, s) + 16 * s * (1 - s));
      add(x, y + 1, INK, 1); add(x, y + 2, INK, 1);
      for (let dx = -3; dx <= 3; dx++) for (let dy = 3; dy <= 6; dy++) add(x + dx, y + dy, dy === 3 || dy === 6 || Math.abs(dx) === 3 ? INK : dy === 4 ? CAR : RED, 1);
    });
    // sailboats drifting across the bay, and a launch with a wake
    for (let k = 0; k < 3; k++) {
      const sc = [0.6, 0.8, 1][k], by = [81, 88, 96][k], dir = k === 1 ? -1 : 1;
      const span = W + 40, bx = Math.round(dir > 0 ? ((t * (1 + k * 0.4) + k * 70) % span) - 20 : W + 20 - ((t * 1.2 + 50) % span));
      const hl = Math.round(8 * sc), mh = Math.round(14 * sc);
      for (let x = -hl; x <= hl; x++) { add(bx + x, by, INK2, 1, WATER); if (Math.abs(x) < hl - 1) add(bx + x, by + 1, INK, 1, WATER); }
      for (let j = 1; j <= mh; j++) {
        add(bx, by - j, INK2, 1, WATER);
        const w = Math.round((1 - j / mh) * hl * 0.9);
        for (let x = 1; x <= w; x++) add(bx + x * dir, by - j, x < 2 ? SAIL2 : SAIL, 1, WATER);
        const w2 = Math.round((1 - j / mh) * hl * 0.6);
        if (j > 1) for (let x = 1; x <= w2; x++) add(bx - x * dir, by - j, SAIL2, 1, WATER);
      }
      for (let j = 2; j < 6; j++) add(bx, by + j, SAIL2, 0.35 - j * 0.05, WATER);
    }
    const lx = Math.round(W + 20 - ((t * 5 + 100) % (W + 60))), ly = 101;
    for (let k = 1; k < 26; k++) { const sp = Math.floor(k / 5); add(lx + 7 + k, ly + 1 + sp, WAKE, 0.7 - k / 40, WATER); add(lx + 7 + k, ly - Math.min(sp, 1) + 1, WAKE, 0.4 - k / 70, WATER); }
    for (let x = 0; x < 9; x++) { add(lx + x, ly, INK, 1, WATER); if (x > 0 && x < 8) add(lx + x, ly + 1, INK, 1, WATER); }
    for (let x = 3; x < 7; x++) add(lx + x, ly - 1, SAIL2, 1, WATER);
    // frigatebirds gliding in slow circles, long angled wings
    for (let k = 0; k < 3; k++) {
      const a = t * (0.18 + k * 0.05) + k * 2.1, x = Math.round(120 + k * 18 + Math.cos(a) * (20 + k * 6)), y = Math.round(14 + k * 6 + Math.sin(a) * 5);
      const tilt = Math.round(Math.sin(a) * 1);
      add(x, y, INK, 1);
      for (let j = 1; j <= 4; j++) { const dy = j < 3 ? -1 : 0; add(x - j, y + dy - (j > 2 ? tilt : 0), INK, 1); add(x + j, y + dy + (j > 2 ? tilt : 0), INK, 1); }
      add(x - 5, y + 1, INK, 1); add(x + 5, y + 1, INK, 1);
    }
    // palms on the beach, fronds swaying in the sea breeze
    for (const [px, ph, o] of palms) {
      const base = Math.round(beach(px)), sway = Math.sin(t * 0.9 + o) * 1.5;
      let tx = px, ty = base;
      for (let j = 0; j < ph; j++) { const k = j / ph; tx = px + k * k * (6 + sway); ty = base - j; add(tx, ty, INK, 1); add(tx + 1, ty, INK2, 1); }
      for (let f = 0; f < 7; f++) {
        const ang = -Math.PI + (f / 6) * Math.PI + Math.sin(t * 1.3 + o + f) * 0.08, len = 9 + (f % 2) * 3;
        for (let j = 1; j <= len; j++) {
          const k = j / len, fx = tx + Math.cos(ang) * j, fy = ty + Math.sin(ang) * j * 0.6 + k * k * 5;
          add(fx, fy, INK, 1); if (k > 0.2 && k < 0.8) add(fx, fy + 1, INK2, 1);
        }
      }
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"supertree-grove-night":()=>{
/* supertree-grove-night: a grove of tall lit steel supertrees with a skywalk, a city skyline behind and people strolling below, hand-built picture scene. */
const { fbm, noise2, clamp, lerp, rng, KEYS }=lib_kit;

const W = 192, H = 108;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LEVELS = "▁▂▃▄▅▆▇█";
// each cell -> nearest palette key + a level char for its brightness against that key
function encoder(PAL) {
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const cache = new Map();
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  return (out) => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = out[i], g = out[i + 1], b = out[i + 2];
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
}
// a float RGB canvas with a cell-kind mask: put (opaque), add (blend)
function canvas() {
  const rgb = new Float32Array(W * H * 3), kind = new Uint8Array(W * H);
  const put = (x, y, c, k) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; if (k !== undefined) kind[i] = k; };
  const add = (x, y, c, a) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y * W + x) * 3; rgb[i] += (c[0] - rgb[i]) * a; rgb[i + 1] += (c[1] - rgb[i + 1]) * a; rgb[i + 2] += (c[2] - rgb[i + 2]) * a; };
  const rect = (x0, y0, x1, y1, c, k) => { for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) put(x, y, c, k); };
  return { rgb, kind, put, add, rect };
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const tri = (v) => { const f = v - Math.floor(v); return f < 0.5 ? f * 2 : 2 - f * 2; };

const PAL = buildPal([
  ["#44549a", "#5262aa", "#6468b4", "#7c70bc", "#9a80c4", 8],
  ["#fbf6e4", "#e8e0c8", 2],
  ["#1e2650", "#2a3466", "#4a5890", 3],
  ["#e8c070", "#c89a50", 2],
  ["#0c0e1c", "#161a30", "#22283e", 3],
  ["#f070b8", "#d04a98", "#a03078", 3],
  ["#c090f0", "#9a68d8", "#7448b0", 3],
  ["#70e0e8", "#40b0c8", "#2c84a0", 3],
  ["#f8a860", "#d07838", 2],
  ["#2a4a48", "#3e6a5a", 2],
  ["#8a7468", "#b49478", 2],
  ["#6a6c98", "#8a88b0", 2],
]);

const meta = {
  slug: "supertree-grove-night", name: "Supertree Grove Night", category: "cities",
  note: "Tall steel supertrees glow magenta, violet and teal at night beside a city skyline, while people stroll the garden path and cross the high skywalk.",
  tags: ["city", "night", "garden", "skyline", "people", "halftone", "neon", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 1, CITY = 2, TREE = 3, GROUND = 4;
const TREES = [
  [14, 46, 10, ["#70e0e8", "#40b0c8", "#2c84a0"]],
  [40, 30, 14, ["#c090f0", "#9a68d8", "#7448b0"]],
  [76, 12, 21, ["#f070b8", "#d04a98", "#a03078"]],
  [122, 22, 17, ["#70e0e8", "#40b0c8", "#2c84a0"]],
  [154, 38, 12, ["#c090f0", "#9a68d8", "#7448b0"]],
  [178, 26, 15, ["#f8a860", "#d07838", "#a03078"]],
];
const GY = 92; // where the trunks meet the garden

const makeArtwork = function create() {
  const C = canvas(), { put, rect, kind, rgb } = C;
  const MX = 26, MY = 13;
  // 1. night sky: deep blue, a violet glow from the city near the horizon, the moon
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#44549a"], [0.45, "#5262aa"], [0.7, "#6468b4"], [0.88, "#7c70bc"], [1, "#9a80c4"]], y / 76);
    const d = Math.hypot(x - MX, y - MY);
    c = mix(c, hex("#8a88b0"), clamp(1 - d / 20) ** 2 * 0.5);
    if (d < 4.3) c = d < 3.2 ? hex("#fbf6e4") : hex("#e8e0c8");
    put(x, y, c, SKY);
  }
  // thin clouds lit from below by the city
  for (const [cy, x0, x1] of [[34, 0, 70], [42, 90, 192], [28, 120, 180]]) for (let x = x0; x < x1; x++) {
    const a = Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 0.4 * (0.6 + noise2(x / 6, cy, 2) * 0.6);
    C.add(x, cy, hex("#8a88b0"), a); C.add(x, cy + 1, hex("#7c70bc"), a * 0.6);
  }
  // 2. skyline: towers with steady lit windows, and three towers joined by a long sky deck
  const tower = (x0, x1, top, lit) => {
    for (let y = top; y < GY + 4; y++) for (let x = x0; x <= x1; x++) {
      let c = x > x1 - 2 ? hex("#1e2650") : hex("#2a3466");
      if (y > top + 1 && (y - top) % 3 === 1 && (x - x0) % 2 === 1 && x < x1 - 1 && hash(x * 7 + x0, y) < lit) c = hash(x, y * 3) < 0.7 ? hex("#c89a50") : hex("#e8c070");
      put(x, y, c, CITY);
    }
  };
  for (let x = 0, k = 0; x < W; k++) { const w = 7 + Math.floor(hash(k, 1) * 9), top = 48 + Math.floor(hash(k, 2) * 22); tower(x, x + w, top, 0.35); x += w + 1 + Math.floor(hash(k, 3) * 4); }
  for (const [x0, top] of [[132, 34], [146, 32], [160, 30]]) tower(x0, x0 + 8, top, 0.5);
  for (let x = 128; x < 176; x++) { put(x, 28 + (x < 140 ? 1 : 0), hex("#3c4878"), CITY); put(x, 29 + (x < 140 ? 1 : 0), hex("#1c2448"), CITY); }
  rect(166, 26, 175, 27, hex("#3c4878"), CITY);
  tower(98, 108, 40, 0.4); tower(20, 28, 44, 0.4);
  // 3. the supertrees: a tapering trunk wrapped in vines, a funnel canopy of lit lattice
  for (const [cx, top, R, cols] of TREES) {
    const [L0, L1, L2] = cols.map(hex), cb = top + R * 1.1; // canopy base
    for (let y = Math.floor(cb); y < GY + 2; y++) {
      const hw = lerp(1.2, 3.2, (y - cb) / (GY - cb));
      for (let x = Math.round(cx - hw); x <= cx + hw; x++) {
        let c = L2;
        if (((x - cx) * 2 + y) % 5 === 0 || ((cx - x) * 2 + y) % 5 === 0) c = L1;
        if (x > cx + hw - 1) c = mix(c, L1, 0.5);
        put(x, y, c, TREE);
      }
    }
    for (let y = top; y < cb; y++) {
      const v = (y - top) / (cb - top), hw = lerp(R, 1.5, Math.pow(v, 0.75));
      for (let x = Math.round(cx - hw); x <= cx + hw; x++) {
        const a = Math.atan2(y - cb, x - cx), rr = Math.hypot(x - cx, y - cb);
        let c = mix(L2, L1, 0.6);
        const spoke = Math.abs(((a * 7) / Math.PI) % 1) < 0.18, ring = Math.abs((rr / 3.2) % 1) < 0.25;
        if (spoke || ring) c = v < 0.25 ? L0 : L1;
        if (y <= top + 1) c = L0;
        put(x, y, c, TREE);
      }
    }
  }
  // the skywalk slung between the big tree and its neighbour
  const SW = (x) => 54 + 3 * Math.sin(((x - 76) / (122 - 76)) * Math.PI);
  for (let x = 76; x <= 122; x++) { const y = Math.round(SW(x)); put(x, y, hex("#8a88b0"), TREE); put(x, y + 1, hex("#2a3460"), TREE); if (x % 3 === 0) put(x, y - 1, hex("#6a6c98"), TREE); put(x, y - 2, hex("#6a6c98"), TREE); }
  // 4. the garden: dark foliage, a lit path, lamps
  for (let y = GY - 2; y < H; y++) for (let x = 0; x < W; x++) {
    const top = GY - 2 + Math.round((noise2(x / 5, 1, 4) - 0.5) * 6);
    if (y < top) continue;
    let c;
    if (y >= 94 && y < 107) c = mix(hex("#8a7468"), hex("#b49478"), clamp(0.5 + (noise2(x / 3, y, 5) - 0.5)));
    else { const n = fbm(x / 4, y / 4, 3, 8); c = mix(hex("#2a4a48"), hex("#3e6a5a"), clamp(n * 1.3 - 0.35)); }
    put(x, y, c, GROUND);
  }
  for (let lx = 10; lx < W; lx += 34) { for (let y = 90; y < 98; y++) put(lx, y, hex("#0c0e1c"), GROUND); put(lx, 89, hex("#e8c070"), GROUND); put(lx - 1, 89, hex("#c89a50"), GROUND); put(lx + 1, 89, hex("#c89a50"), GROUND); }

  const base = rgb.slice(), out = rgb, enc = encoder(PAL);
  const PPL = hex("#0c0e1c"), PPL2 = hex("#22283e"), PLANE = hex("#e8c070");
  const walkers = Array.from({ length: 9 }, (_, i) => ({ sp: (2 + hash(i, 4) * 2.2) * (i % 2 ? -1 : 1), ph: hash(i, 9) * 300, y: 103 + (i % 3), h: 10 + (i % 3) }));
  const sky = Array.from({ length: 5 }, (_, i) => ({ sp: (1 + hash(i, 6)) * (i % 2 ? -1 : 1), ph: hash(i, 7) * 100 }));

  return (t) => {
    out.set(base);
    // people strolling the path
    for (const w of walkers) {
      const span = W + 20, p = (((t * w.sp + w.ph) % span) + span) % span, x = Math.round(p - 10), step = Math.floor(t * 4 + w.ph) & 1;
      for (let k = 0; k < w.h - 3; k++) { put(x, w.y - 3 - k, PPL); put(x + 1, w.y - 3 - k, k < w.h - 6 ? PPL : PPL2); }
      put(x, w.y - w.h, PPL); put(x + 1, w.y - w.h, PPL);
      put(x - (step ? 1 : 0), w.y - 1, PPL); put(x - (step ? 1 : 0), w.y - 2, PPL); put(x + 1 + (step ? 1 : 0), w.y - 1, PPL); put(x + 1 + (step ? 0 : 1), w.y - 2, PPL);
    }
    // tiny figures crossing the skywalk
    for (const s of sky) {
      const span = 44, p = (((t * s.sp + s.ph) % span) + span) % span, x = 78 + Math.round(p), y = Math.round(SW(x));
      put(x, y - 1, PPL); put(x, y - 2, PPL); put(x, y - 3, PPL);
    }
    // a plane crossing high up, its light steady
    const px = ((t * 5) % (W + 40)) - 20;
    put(px, 8 + px * 0.04, PLANE); put(px - 1, 8 + px * 0.04, hex("#6a6c98")); put(px - 2, 8 + px * 0.04, hex("#6a6c98"));
    // a slow cloud drifting over the moon
    const cx = ((t * 1.6 + 40) % (W + 80)) - 40;
    for (let y = 8; y < 22; y++) for (let x = Math.max(0, Math.floor(cx - 22)); x < Math.min(W, cx + 22); x++) {
      if (kind[y * W + x] !== SKY) continue;
      const a = clamp(1 - Math.abs(x - cx) / 22) * clamp(1 - Math.abs(y - 15 - Math.sin(x / 5)) / 4) * fbm(x / 6, y / 3, 2, 3);
      C.add(x, y, hex("#8a88b0"), a * 0.9);
    }
    return enc(out);
  };
}

return {meta,create:makeArtwork};
},
"table-mountain-harbour":()=>{
/* table-mountain-harbour: the flat-topped mountain over the city and harbour, its tablecloth of cloud pouring over the edge, hand-built.
 * Painted once: the sky, the long flat mountain with the peaks either side, the city at its foot and
 * the harbour with moored boats. Each frame pours the cloud over the table top and down the face, sails
 * a yacht across the harbour and adds gulls. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, boat, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MTN = 2, CITY = 3, SEA = 4;
const TOP = 30, SEAY = 84;

const base = new Canvas();
base.sky([[0, "#3a7ac8"], [0.6, "#86b4e0"], [1, "#d4e4f0"]], SKY, 0, 64);
// the mountain: a long flat table with a peak at each end, cliffs lit by the morning sun
const mtnTop = (x) => {
  if (x > 46 && x < 150) return TOP + fbm(x / 8, 1, 2, 3) * 1.2;
  if (x <= 46) return TOP + Math.pow((46 - x) / 46, 0.8) * 30 - Math.max(0, 8 - Math.abs(x - 20)) * 1.6;   // devil's peak side
  return TOP + Math.pow((x - 150) / 42, 0.9) * 16 - Math.max(0, 10 - Math.abs(x - 176)) * 1.8;            // lion's head side
};
for (let x = 0; x < W; x++) for (let y = Math.floor(mtnTop(x)); y < 74; y++) {
  const n = fbm(x / 5, y / 5, 3, 6), ribs = Math.sin(x * 0.6 + n * 4) > 0.5 ? 0.12 : 0;
  base.put(x, y, mix(mix(hex("#c8b8b0"), hex("#6a7a6a"), clamp((y - mtnTop(x)) / 40)), hex("#4a5a48"), clamp(ribs + (n - 0.5) * 0.6)), MTN);
}
// the city at the foot: white and pastel blocks, towers at the bay
const R = rng(17);
for (let x = 0; x < W; ) {
  const w = 3 + Math.floor(R() * 6), h = 3 + Math.floor(R() * (x > 80 && x < 140 ? 16 : 6));
  base.rect(x, SEAY - h, x + w, SEAY, (xx) => mix(hex(["#f4f0ea", "#f0dcc8", "#d8e4ec", "#f4e0d8"][Math.floor(R() * 4)] ?? "#f4f0ea"), hex("#9a9aa8"), clamp((xx - x) / w * 0.6)), CITY);
  x += w;
}
for (let x = 0; x < W; x++) for (let y = 70; y < 80; y++) if (base.maskAt(x, y) === MTN && fbm(x / 3, y / 2, 2, 9) > 0.48) base.put(x, y, mix(hex("#6a8a5a"), hex("#4a6a42"), (y - 70) / 10), CITY);
// the harbour
base.rect(0, SEAY, W, H, (x, y) => mix(mix(hex("#7aaad0"), hex("#3a6a98"), clamp((y - SEAY) / 24)), hex("#ffffff"), Math.sin(y * 2.2 + Math.sin(x * 0.15) * 2) > 0.7 ? 0.12 : 0), SEA);
for (let x = 10; x < 100; x += 7) boat(base, x, 88 + (x % 3), 5, { hull: "#f4f0ea", sail: null, mast: "#4a4a5a" }), base.rect(x, 80 + (x % 3), x + 1, 87 + (x % 3), "#4a4a5a", SEA);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#f4f4f8", "#1e1e2a", "#e84a3a"] });

const meta = {
  slug: "table-mountain-harbour",
  name: "Table Mountain Harbour",
  category: "cities",
  note: "The flat-topped mountain stands over the city and harbour as its tablecloth of cloud pours over the edge, a yacht sails across and gulls wheel above the masts.",
  tags: ["cape-town", "south-africa", "mountain", "harbour", "clouds", "landmark", "halftone", "sailing"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the tablecloth: a white blanket rolling over the flat top and pouring down the cliffs
    for (let x = 40; x < 156; x++) {
      const top = mtnTop(x) - 3, fallN = fbm(x / 6 - t * 0.15, t * 0.1, 3, 4);
      const fall = 6 + fallN * 14 + Math.sin(x * 0.3 - t * 0.6) * 2;
      for (let y = Math.floor(top); y < top + fall; y++) {
        const k = (y - top) / fall, a = clamp((1 - k) * 1.4) * clamp(0.4 + fbm(x / 4 + t * 0.2, y / 3 - t * 0.4, 3, 7) * 0.9);
        if (a > 0.05) f.add(x, y, "#ffffff", a * 0.92);
      }
    }
    // a yacht crossing the harbour with a red spinnaker
    const x = across(t, 6, 0.3), y = 96;
    boat(f, x, y, 9, { hull: "#ffffff", sail: "#f4f4f8", sailH: 12, mast: "#1e1e2a", dir: 1 });
    f.ellipse(x + 6, y - 7, 3, 4, "#e84a3a");
    birds(f, t, { n: 5, y: 50, period: 13, c: "#1e1e2a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"thames-clock-tower":()=>{
/* thames-clock-tower: London's gothic clock tower and riverside parliament at dusk, hand-built.
 * A static scene (dusk sky, the floodlit clock tower with its lit face and spire, the long gothic
 * front with pinnacles and the great square tower, the green bridge with its arches and lamps,
 * the river with the golden reflection) is painted once; each frame adds drifting cloud, a red
 * double-decker bus crossing the bridge, a tour boat and a small launch, and birds. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#3a4a9a", "#5a64ae", "#8070b4", "#a880b0", "#d08ea0", "#eca490", "#f6c090", 14],
  ["#fff4d0", "#e8d8a8", 2],
  ["#f0c47a", "#d8a868", "#b88a58", "#94704a", "#6a5040", "#4a3832", 6],
  ["#3a6e5a", "#5a9078", "#78ae94", 3],
  ["#2e3a74", "#3a4682", "#4a5290", "#605e9c", "#7a6aa4", 5],
  ["#ff4a3a", "#b82a26", "#2a1a1a", 3],
  ["#c0b8c0", "#9890a8", 2],
  ["#c890a8", "#e8a8a0", 2],
  ["#141428", 1],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "thames-clock-tower", name: "Thames Clock Tower", category: "cities",
  note: "London's floodlit clock tower and gothic riverside front glow at dusk, as a red double-decker bus crosses the bridge and boats pass on the river below.",
  tags: ["london", "england", "dusk", "clock-tower", "bus", "river", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, BLD = 1, WATER = 2, BRIDGE = 3;
const HZ = 79;
const deckY = (x) => 99 - (x + 2) * 20 / 72;

const makeArtwork = function create() {
  const { rgb, layer, put, get, blend } = makeCanvas();
  const S = ["#f0c47a", "#d8a868", "#b88a58", "#94704a", "#6a5040", "#4a3832"].map(hex);
  // 1. dusk sky
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) put(x, y, ramp([[0, "#3a4a9a"], [0.25, "#5a64ae"], [0.45, "#8070b4"], [0.62, "#a880b0"], [0.78, "#d08ea0"], [0.9, "#eca490"], [1, "#f6c090"]], y / HZ), SKY);
  const box = (x0, y0, x1, y1, f) => { for (let y = Math.round(y0); y <= y1; y++) for (let x = Math.round(x0); x <= x1; x++) put(x, y, f(x, y), BLD); };
  // floodlit gothic stone: vertical ribs, darker on the right of each bay
  const stone = (x0, x1) => (x, y) => { const r = (x - x0) % 4; return r === 0 ? S[0] : r === 3 ? S[3] : (y % 6 === 0 ? S[3] : S[1]); };
  // 2. the long riverside front, pinnacles along the roof
  const FR = 54;
  box(64, FR, W, HZ, (x, y) => { const r = (x - 64) % 5; let c = r === 0 ? S[0] : r === 4 ? S[3] : S[1]; if ((y - FR) % 7 > 2 && (y - FR) % 7 < 5 && r > 0 && r < 4) c = S[4]; return c; });
  for (let x = 64; x < W; x += 5) for (let j = 1; j <= 4; j++) put(x, FR - j, j === 4 ? S[2] : S[0], BLD);
  for (let x = 66; x < W; x += 2) put(x, FR - 1, S[2], BLD);
  // central lantern spire
  for (let y = 36; y < FR; y++) { const w = Math.max(0, Math.round((y - 36) / 6)); for (let x = 120 - w; x <= 120 + w; x++) put(x, y, x === 120 ? S[0] : S[2], BLD); }
  // the great square tower on the right
  const VX0 = 168, VX1 = 186, VT = 18;
  box(VX0, VT, VX1, HZ, stone(VX0, VX1));
  for (let y = VT + 6; y < HZ - 4; y += 9) for (let x = VX0 + 2; x < VX1 - 1; x += 4) { put(x, y, S[5], BLD); put(x, y + 1, S[5], BLD); put(x + 1, y, S[5], BLD); put(x + 1, y + 1, S[5], BLD); }
  for (const cx of [VX0, VX0 + 6, VX1 - 6, VX1]) for (let j = 1; j <= 6; j++) { put(cx, VT - j, S[0], BLD); if (j < 3) put(cx + 1, VT - j, S[2], BLD); }
  for (let x = VX0; x <= VX1; x += 2) put(x, VT - 1, S[1], BLD);
  // 3. the clock tower
  const CX = 50, CW = 7;
  box(CX - CW, 34, CX + CW, HZ, (x, y) => { const r = (x - CX + CW) % 4; let c = r === 0 ? S[0] : r === 3 ? S[3] : S[1]; if (x > CX + CW - 2) c = S[3]; if (y % 8 === 0) c = S[2]; return c; });
  // clock stage, a little wider, with the lit face
  box(CX - CW - 1, 20, CX + CW + 1, 34, (x, y) => (x === CX - CW - 1 ? S[0] : x >= CX + CW ? S[3] : S[2]));
  const FX = CX, FY = 27, FRAD = 5.6;
  for (let y = FY - 7; y <= FY + 7; y++) for (let x = FX - 7; x <= FX + 7; x++) {
    const d = Math.hypot(x - FX, y - FY);
    if (d < FRAD) put(x, y, d > FRAD - 1.2 ? hex("#e8d8a8") : hex("#fff4d0"), BLD);
    else if (d < FRAD + 1) put(x, y, S[4], BLD);
  }
  for (let j = 0; j <= 4; j++) put(FX, FY - j, S[5], BLD); // minute hand
  for (let j = 0; j <= 3; j++) put(FX + j, FY + Math.round(j * 0.4), S[5], BLD); // hour hand
  // belfry with open arches, then the tall pointed roof with corner pinnacles
  box(CX - CW, 12, CX + CW, 19, (x, y) => (((x - CX + CW) % 4 === 2 || (x - CX + CW) % 4 === 1) && y > 13 && y < 19 ? S[4] : S[0]));
  for (let x = CX - CW - 1; x <= CX + CW + 1; x++) { put(x, 11, S[2], BLD); put(x, 19, S[3], BLD); }
  for (let y = 0; y < 11; y++) { const w = Math.round((y / 11) * (CW - 1)); for (let x = CX - w; x <= CX + w; x++) put(x, y, x < CX ? S[1] : S[3], BLD); }
  for (const px of [CX - CW, CX + CW]) for (let j = 0; j < 5; j++) put(px, 10 - j, S[1], BLD);
  // 4. the river: the golden front mirrored, darkened and broken
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / (H - HZ);
    let c = ramp([[0, "#7a6aa4"], [0.2, "#605e9c"], [0.5, "#4a5290"], [0.8, "#3a4682"], [1, "#2e3a74"]], v);
    const sy = HZ - 1 - Math.round((y - HZ) * 1.3);
    if (sy > 0 && layer[sy * W + x] === BLD && noise2(x / 4, y * 0.9, 3) > 0.32 + v * 0.3) c = mix(c, mix(get(x, sy), hex("#2e3a74"), 0.25), 0.75 - v * 0.4);
    put(x, y, c, WATER);
  }
  // embankment wall along the far bank
  for (let x = 0; x < W; x++) { put(x, HZ, hex("#4a3832"), BLD); put(x, HZ + 1, hex("#141428"), BLD); }
  // 5. the bridge: deck, parapet lamps, arches standing in the water
  const lamps = [];
  for (let x = -2; x < 70; x++) {
    const y0 = deckY(x), sc = 1.5 - x / 90;
    for (let y = Math.round(y0); y < y0 + 3 * sc + 1; y++) put(x, y, y === Math.round(y0) ? hex("#78ae94") : hex("#5a9078"), BRIDGE);
    const span = 17 * sc, pos = (x + 4) % 17, arch = Math.abs(pos - 8.5) / 8.5;
    const bot = y0 + 3 * sc + 1 + (1 - Math.sqrt(Math.max(0, 1 - arch * arch))) * 6 * sc;
    for (let y = Math.round(y0 + 3 * sc + 1); y < Math.min(H, bot + (arch > 0.85 ? 30 : 0)); y++) put(x, y, arch > 0.85 ? hex("#3a6e5a") : hex("#5a9078"), BRIDGE);
    if ((x + 4) % 9 === 0) lamps.push([x, Math.round(y0), sc]);
  }
  for (const [x, y, sc] of lamps) {
    const h = Math.round(5 * sc + 1);
    for (let j = 1; j <= h; j++) put(x, y - j, hex("#3a6e5a"), BRIDGE);
    put(x, y - h - 1, hex("#f0c47a"), BRIDGE); put(x - 1, y - h, hex("#d8a868"), BRIDGE); put(x + 1, y - h, hex("#d8a868"), BRIDGE);
  }

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const RED = hex("#ff4a3a"), RED2 = hex("#b82a26"), TYRE = hex("#2a1a1a"), WIN = hex("#e8d8a8"), BOAT = hex("#c0b8c0"), BOAT2 = hex("#9890a8"), INK = hex("#141428"), WAKE = hex("#9890a8");
  const clouds = [[0.2, 0.3, 10, 1.3, "#c890a8", 0.5], [0.65, 0.25, 28, 1.1, "#e8a8a0", 0.4], [0.95, 0.35, 42, 1.4, "#c890a8", 0.55]];
  // the bus, near and big at the left, smaller toward the tower
  const bus = (bx) => {
    const sc = 1.4 - bx / 100, y0 = deckY(bx) - 1, L = Math.round(15 * sc), Hh = Math.round(9 * sc);
    for (let x = 0; x < L; x++) for (let y = 0; y < Hh; y++) {
      const X = bx + x, Y = Math.round(y0 - y);
      let c = RED;
      if (y === 0) c = TYRE;
      else if ((y === Math.round(Hh * 0.35) || y === Math.round(Hh * 0.75)) && x > 0 && x < L - 1) c = x % 2 ? WIN : RED2;
      else if (y === Hh - 1) c = RED2;
      add(X, Y, c, 1, BRIDGE);
    }
    add(bx + 2, y0 + 1, TYRE, 1); add(bx + L - 3, y0 + 1, TYRE, 1);
  };

  return (t) => {
    F.begin();
    for (const [u, len, cy, th, col, sp] of clouds) {
      const L = len * W, cx = ((((u * W + t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3, C = hex(col);
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.1 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, C, a * 0.7, SKY);
      }
    }
    // a red double-decker crossing the bridge toward the tower, every 16 s
    const bp = (t % 16) / 16, bx = Math.round(lerp(-26, 60, bp));
    bus(bx);
    // tour boat heading downstream, a small launch heading up
    const tx = Math.round(W + 10 - ((t * 2.6 + 40) % (W + 60))), ty = 94;
    for (let k = 1; k < 24; k++) { const sp = Math.floor(k / 6); add(tx + 26 + k, ty + 1 + sp, WAKE, 0.7 - k / 36, WATER); }
    for (let x = 0; x < 28; x++) { add(tx + x, ty, INK, 1, WATER); if (x > 1 && x < 27) add(tx + x, ty - 1, BOAT2, 1, WATER); }
    for (let x = 4; x < 24; x++) { add(tx + x, ty - 2, x % 2 ? WIN : BOAT, 1, WATER); add(tx + x, ty - 3, BOAT, 1, WATER); }
    for (let x = 6; x < 20; x++) add(tx + x, ty - 4, BOAT2, 1, WATER);
    const lx = Math.round(((t * 4 + 100) % (W + 40)) - 20), ly = 104;
    for (let k = 1; k < 18; k++) add(lx - k, ly + Math.floor(k / 5), WAKE, 0.6 - k / 30, WATER);
    for (let x = 0; x < 10; x++) { add(lx + x, ly, INK, 1, WATER); if (x < 9) add(lx + x, ly - 1, RED2, 1, WATER); }
    for (let x = 2; x < 6; x++) add(lx + x, ly - 2, BOAT, 1, WATER);
    // birds crossing the sky
    const gt = (t % 20) / 20, gx = lerp(W + 10, -30, gt), gy = 30 + Math.sin(gt * 6) * 5;
    for (let k = 0; k < 5; k++) {
      const x = Math.round(gx + k * 6), y = Math.round(gy + (k % 3) * 2 + Math.sin(t + k)), up = Math.sin(t * 8 + k) > 0;
      add(x, y, INK, 1, SKY); add(x - 1, y + (up ? -1 : 0), INK, 1, SKY); add(x + 1, y + (up ? -1 : 0), INK, 1, SKY);
    }
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"torii-gate-tunnel":()=>{
/* torii-gate-tunnel: a path through hundreds of vermilion shrine gates into the forest, hand-built.
 * Painted once: the green forest light at the far end, the stone path and the gates receding in
 * perspective, each with black-footed pillars and a dark top beam, stone lanterns at the sides. Each frame
 * adds a walker going up the path, falling leaves and a breath of mist at the end. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, mist, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const FOREST = 1, PATH = 2, GATE = 3;
const VX = 100, VY = 46; // vanishing point

const base = new Canvas();
// forest all round: dappled greens, brightest at the far end where the light comes in
base.fill((x, y) => {
  const d = Math.hypot((x - VX) / 1.6, y - VY) / 90, n = fbm(x / 6, y / 6, 4, 3);
  return mix(mix(hex("#e8f0c8"), hex("#6a8a4a"), clamp(d * 2.2)), hex("#2a4a2a"), clamp(d * 1.2 + (n - 0.5) * 0.8));
}, FOREST);
// the stone path running into the light
base.poly([[VX - 3, VY + 4], [VX + 3, VY + 4], [W * 0.82, H], [W * 0.18, H]], (x, y) => {
  const n = noise2(x / 3, y / 2, 4);
  return mix(mix(hex("#e0d8c0"), hex("#8a8070"), clamp((y - VY) / 70)), hex("#6a6458"), n * 0.3 + ((y * 3) % 7 < 1 ? 0.2 : 0));
}, PATH);
// the gates, far to near, so near ones paint over far ones
const N = 18;
for (let i = N - 1; i >= 0; i--) {
  const z = 1 + i * 0.55, s = 1 / z;                     // scale with distance
  const hw = 62 * s + 3, top = VY - 70 * s, foot = VY + 58 * s, pw = Math.max(1, 7 * s);
  const shade = clamp(i / N * 0.6);
  const ver = mix(hex("#ff6a3a"), hex("#b8341e"), shade), dark = mix(hex("#2a2222"), hex("#14121a"), shade);
  for (const sx of [-1, 1]) {
    const px = VX + sx * hw;
    base.rect(px - pw / 2, top, px + pw / 2, foot, (x) => mix(ver, hex("#7a2014"), clamp((x - px + pw / 2) / pw * 0.6 + (sx > 0 ? 0.2 : 0))), GATE);
    base.rect(px - pw / 2 - 0.5, foot - 8 * s, px + pw / 2 + 0.5, foot, dark, GATE); // black feet
  }
  base.rect(VX - hw - 8 * s, top - 6 * s, VX + hw + 8 * s, top, ver, GATE);           // kasagi, the top beam
  base.rect(VX - hw - 9 * s, top - 8 * s, VX + hw + 9 * s, top - 5 * s, dark, GATE);   // its black cap
  base.rect(VX - hw, top + 9 * s, VX + hw, top + 13 * s, ver, GATE);                     // nuki, the tie beam
}
// stone lanterns at the sides of the path
for (const [x, y, s] of [[34, 100, 1], [168, 100, 1], [60, 80, 0.6], [142, 80, 0.6]]) {
  base.rect(x - 2 * s, y - 14 * s, x + 2 * s + 1, y, "#9a9488", PATH);
  base.rect(x - 4 * s, y - 18 * s, x + 4 * s + 1, y - 13 * s, "#b8b2a4", PATH);
  base.rect(x - 2 * s, y - 17 * s, x + 2 * s + 1, y - 15 * s, "#ffd890", PATH);
  base.poly([[x - 5 * s, y - 18 * s], [x + 6 * s, y - 18 * s], [x, y - 23 * s]], "#8a8478", PATH);
}

balance(base);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#2a2228", "#e8c8a0", "#c85a2a", "#e8a040", "#f4f0d8"] });

const meta = {
  slug: "torii-gate-tunnel",
  name: "Torii Gate Tunnel",
  category: "cities",
  note: "A stone path runs through hundreds of vermilion shrine gates into the green forest light while a walker climbs the path and leaves drift down.",
  tags: ["kyoto", "japan", "shrine", "torii", "forest", "landmark", "halftone", "path"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    mist(f, t, { y0: VY - 14, y1: VY + 10, c: "#f4f0d8", a: 0.35, speed: 0.06, scale: 18, cut: 0.45 });
    // a walker going up the path, getting smaller as they go, every 26 s
    const p = (t % 26) / 26, z = 1 + p * 9, s = 1 / z;
    const x = VX + (W * 0.08) * s, y = VY + 58 * s, hgt = Math.max(2, 22 * s), w = Math.max(1, 6 * s);
    if (p < 0.92) {
      f.rect(x - w / 2, y - hgt, x + w / 2, y, "#2a2228");
      f.rect(x - w / 2, y - hgt * 0.75, x + w / 2, y - hgt * 0.55, "#c85a2a");
      f.ellipse(x, y - hgt - w * 0.4, w * 0.45, w * 0.5, "#2a2228");
    }
    // leaves drifting down through the gates
    for (let i = 0; i < 26; i++) {
      const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12543.123;
      const u = r1 - Math.floor(r1), v = r2 - Math.floor(r2);
      const yy = ((u * H + t * (5 + v * 4)) % (H + 6)) - 3, xx = v * W + Math.sin(t * 1.3 + i) * 3;
      f.put(xx, yy, i % 3 ? "#e8a040" : "#c85a2a");
    }
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"tower-bridge-lift":()=>{
/* tower-bridge-lift: the twin-towered bridge at golden hour, its decks lifting to let a tall ship through, hand-built.
 * Painted once: the sky, the far bank, the river, the two stone towers with their turrets and the high
 * walkways, the blue suspension chains to each bank. Each frame raises and lowers the two road decks,
 * sails a tall ship through, and adds gulls and cloud. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, BANK = 2, RIVER = 3, BRIDGE = 4;
const DECK = 64, TL = 64, TR = 128, TW = 13; // deck height, tower centres and half-width of each tower

const base = new Canvas();
base.sky([[0, "#5a6aa0"], [0.45, "#c8909c"], [0.75, "#f6b07a"], [1, "#ffd296"]], SKY, 0, 72);
base.glow(100, 40, 4, 40, "#fff0c4", 0.45, SKY);
// the far bank: low warehouses and trees
for (let x = 0; x < W; x++) { const h = 4 + Math.floor(fbm(x / 6, 1, 3, 8) * 8); base.rect(x, 72 - h, x + 1, 73, (xx, y) => mix(hex("#8a7a8a"), hex("#6a5e74"), (y - 60) / 13), BANK); }
// the river
base.rect(0, 72, W, H, (x, y) => {
  const u = (y - 72) / (H - 72), path = Math.exp(-((x - 100) ** 2) / (50 + u * 700));
  const ripple = Math.sin(y * 1.9 + Math.sin(x * 0.15) * 2) > 0.65 ? 0.07 : 0;
  return mix(mix(hex("#d09a90"), hex("#6a6a8a"), clamp(u * 1.2)), hex("#ffd8a0"), clamp(path * 0.6 + ripple));
}, RIVER);
// the towers: stone, gothic windows, pointed turrets at the corners and a steep roof
const tower = (cx) => {
  base.rect(cx - TW, 28, cx + TW + 1, 78, (x, y) => mix(hex("#f4dcb8"), hex("#9a8078"), clamp((x - cx + TW) / (2 * TW) + noise2(x / 2, y / 2, 5) * 0.12)), BRIDGE);
  for (const dx of [-TW, TW - 3]) { base.rect(cx + dx, 18, cx + dx + 4, 28, (x) => mix(hex("#f0d4b0"), hex("#a08480"), clamp((x - cx + TW) / (2 * TW))), BRIDGE); base.poly([[cx + dx - 1, 18], [cx + dx + 5, 18], [cx + dx + 2, 10]], "#5a6a8a", BRIDGE); }
  base.poly([[cx - TW + 3, 28], [cx + TW - 2, 28], [cx, 14]], (x) => mix(hex("#7a8aa8"), hex("#4a5a7a"), clamp((x - cx + TW) / (2 * TW))), BRIDGE);
  for (const y of [34, 46]) for (const dx of [-6, 3]) { base.rect(cx + dx, y, cx + dx + 3, y + 7, "#5a4a52", BRIDGE); base.put(cx + dx + 1, y - 1, "#5a4a52", BRIDGE); }
  base.rect(cx - TW - 1, 76, cx + TW + 2, 82, "#7a6a6a", BRIDGE); // the pier
};
tower(TL); tower(TR);
// the high walkways between the towers
for (const y of [28, 31]) base.rect(TL + TW, y, TR - TW, y + 2, (x) => (x % 4 < 2 ? hex("#6a8ab8") : hex("#f0ece4")), BRIDGE);
// suspension chains down to each bank, and the side spans
for (const [x0, x1] of [[0, TL - TW], [TR + TW, W]]) {
  const left = x0 === 0;
  for (let x = x0; x < x1; x++) {
    const u = left ? 1 - x / x1 : (x - x0) / (x1 - x0), y = lerp(30, 58, Math.sqrt(u));
    base.rect(x, y, x + 1, y + 2, "#5a7ab0", BRIDGE);
    if (x % 6 === 0) base.rect(x, y + 2, x + 1, DECK, "#4a6a9a", BRIDGE);
  }
  base.rect(x0, DECK, x1, DECK + 3, "#7a6a72", BRIDGE);
}

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#f2ece4", "#3a2a26", "#2a2230", "#7a6a72", "#c8a878"] });

const meta = {
  slug: "tower-bridge-lift",
  name: "Tower Bridge Lift",
  category: "cities",
  note: "The twin-towered bridge at golden hour lifts its two road decks to let a tall ship sail through, then lowers them again as gulls wheel over the river.",
  tags: ["london", "bridge", "thames", "england", "landmark", "golden-hour", "halftone", "ship"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const LOOP = 24;

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.2, 0.3, 0.16, 1.2, "#f2b090", 0.4], [0.75, 0.28, 0.28, 1, "#c48aa0", 0.35]], SKY, 0.7);
    // the bascules: up from 4 s to 18 s, easing, a quarter turn about each tower's inner face
    const ph = t % LOOP, up = ph < 4 ? 0 : ph < 7 ? (ph - 4) / 3 : ph < 15 ? 1 : ph < 18 ? 1 - (ph - 15) / 3 : 0;
    const ang = (Math.PI / 2.4) * (up * up * (3 - 2 * up)), L = (TR - TL - 2 * TW) / 2;
    // the tall ship, passing while the bridge is open
    const sp = clamp((ph - 6.5) / 9.5), sx = lerp(-40, W + 40, sp);
    if (ph > 6.5 && ph < 16) {
      // a tall ship: dark hull with a raked bow, three masts, square sails with gaps between them
      for (let i = -16; i <= 15; i++) { const d = i > 10 ? i - 10 : 0; f.rect(sx + i, 82 + d * 0.5, sx + i + 1, 87, "#3a2a26"); }
      f.line(sx + 15, 82, sx + 24, 78, "#3a2a26", 1); // the bowsprit
      for (const [mx, mh] of [[-9, 30], [1, 36], [10, 26]]) {
        f.rect(sx + mx, 82 - mh, sx + mx + 1, 82, "#3a2a26");
        for (let k = 0; k < 3; k++) { const y0 = 82 - mh + 3 + k * 8; for (let r = 0; r < 6; r++) { const w = (5 - k) * (0.75 + 0.25 * Math.sin((r / 5) * Math.PI)); f.rect(sx + mx - w + 1, y0 + r, sx + mx + w + 1, y0 + r + 1, r === 5 ? "#c8a878" : "#f2ece4"); } }
      }
    }
    for (const [px, dir] of [[TL + TW, 1], [TR - TW, -1]]) {
      for (let s = 0; s <= L; s++) {
        const x = px + dir * Math.cos(ang) * s, y = DECK - Math.sin(ang) * s;
        f.rect(x, y, x + 1, y + 3, s % 5 === 0 ? "#c8a878" : "#7a6a72");
      }
    }
    birds(f, t, { n: 5, y: 22, period: 16, c: "#2a2230", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"twin-spires-night":()=>{
/* twin-spires-night: two silver skyscrapers joined by a sky bridge, lit up at night over the park and fountains, hand-built.
 * Painted once: the night sky, the city around, the twin towers with their stepped silver bands, the sky
 * bridge between them, the spires, the park and the fountain pool. Each frame adds the fountain jets
 * dancing, aircraft lights blinking on the spires, a plane crossing and people at the pool. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, windows, stars, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, CITY = 2, TOWER = 3, PARK = 4, POOL = 5;
const T1 = 76, T2 = 116, GROUND = 86;

const base = new Canvas();
base.sky([[0, "#0e1230"], [0.6, "#1e2450"], [1, "#4a3a6a"]], SKY, 0, GROUND);
stars(base, { n: 50, y1: 40, only: SKY, seed: 4 });
// the city around, lower towers with lit windows
const R = rng(11);
for (let x = 0; x < W; ) {
  const w = 6 + Math.floor(R() * 10), h = 10 + Math.floor(R() * 26);
  base.rect(x, GROUND - h, x + w, GROUND, (xx) => mix(hex("#2e3058"), hex("#1a1c3a"), clamp((xx - x) / w)), CITY);
  windows(base, x + 1, GROUND - h + 2, x + w - 1, GROUND, { lit: R() < 0.6 ? "#ffd890" : "#9ac8ff", dark: "#20224a", gx: 2, gy: 3, on: 0.5, seed: x });
  x += w + 2;
}
// the twin towers: stacked silver tiers narrowing to spires, lit from below
const tower = (cx) => {
  const tiers = [[GROUND, 13], [62, 11.5], [46, 10], [34, 8], [24, 6], [16, 4]];
  for (let k = 0; k < tiers.length - 1; k++) {
    const [y1, hw] = tiers[k], [y0] = tiers[k + 1];
    for (let y = y0; y < y1; y++) for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const u = (x - cx) / hw, band = (y % 3 === 0) ? 0.2 : 0;
      base.put(x, y, mix(hex("#f0f4ff"), hex("#6a7aa8"), clamp((u + 1) * 0.45 + band + (y - 10) / 300)), TOWER);
    }
  }
  base.rect(cx - 0.5, 0, cx + 1, 16, "#e0e8ff", TOWER);
};
tower(T1); tower(T2);
// the sky bridge between them, with its V of struts
base.rect(T1 + 11, 46, T2 - 10, 49, "#d8e0ff", TOWER);
base.line(T1 + 11, 49, 96, 60, "#a8b4e0", 1, TOWER); base.line(T2 - 11, 49, 96, 60, "#a8b4e0", 1, TOWER);
// the park and the fountain pool
base.rect(0, GROUND, W, H, (x, y) => mix(hex("#2a4a3a"), hex("#14281e"), clamp((y - GROUND) / 22 + fbm(x / 4, y / 3, 2, 3) * 0.3)), PARK);
const snap = new Canvas().copy(base);
base.rect(40, 94, 152, 106, (x, y) => mix(snap.get(x, 2 * 94 - y - 10), hex("#1a2a5a"), 0.45), POOL);
base.rect(38, 93, 154, 94, "#a8a8c8", POOL); base.rect(38, 106, 154, 107, "#a8a8c8", POOL);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 50, extras: ["#ffffff", "#ff3a3a", "#8ae0ff", "#ffd890", "#e8c8a8", "#e84a8a"] });

const meta = {
  slug: "twin-spires-night",
  name: "Twin Spires Night",
  category: "cities",
  note: "Two silver skyscrapers joined by a sky bridge glow over the city at night as the fountains dance in the park pool and a plane blinks across the sky.",
  tags: ["kuala-lumpur", "malaysia", "skyscrapers", "night", "fountains", "landmark", "halftone", "city-lights"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // aircraft warning lights on the spires, slow red blinks
    if (Math.floor(t * 0.8) % 2 === 0) { f.put(T1, 0, "#ff3a3a"); f.put(T2, 0, "#ff3a3a"); }
    // a plane crossing high, blinking
    const px = across(t, 10, 0.3, W, 20);
    f.put(px, 8, "#ffffff"); if (Math.floor(t * 3) % 2) f.put(px + 1, 8, "#ff3a3a");
    // the fountain jets: a row of arcs rising and falling in a wave
    for (let i = 0; i < 14; i++) {
      const x = 48 + i * 7.5, h = 4 + (Math.sin(t * 1.6 - i * 0.6) * 0.5 + 0.5) * 12;
      for (let k = 0; k < h; k++) f.add(x + Math.sin(k * 0.2) * 0.5, 99 - k, k > h - 2 ? "#ffffff" : "#8ae0ff", 0.85 - (k / h) * 0.4);
      f.add(x - 1, 99 - h, "#ffffff", 0.5); f.add(x + 1, 99 - h, "#ffffff", 0.5);
    }
    for (const [ph, c] of [[0.2, "#e84a8a"], [0.55, "#ffd890"], [0.8, "#ffffff"]]) person(f, across(t, 2.5, ph), 92, { body: c, head: "#e8c8a8", step: Math.floor(t * 4 + ph * 9) });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"venice-gondola-canal":()=>{
/* venice-gondola-canal: a canal between old palaces in late sun, a gondolier rowing through, hand-built.
 * Painted once: the sky, the stone bridge far down the canal, the palaces on both banks with their arched
 * windows, balconies and striped mooring poles, and the green water with their reflections. Each frame
 * adds the gondola and the gondolier's stroke, a water bus far off, pigeons and drifting cloud. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, clouds, arch, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, WALL = 2, WATER = 3;
const VX = 96;
// perspective along each bank: u = 0 at the near edge of the frame, 1 at the bridge
const L_X = (u) => lerp(-2, 74, u), R_X = (u) => lerp(W + 1, 118, u);
const TOPY = (u) => lerp(0, 40, u), WATY = (u) => lerp(84, 64, u);
const WL = 64; // where the banks meet the bridge

const base = new Canvas();
base.sky([[0, "#86a8d4"], [0.6, "#d4ccd8"], [1, "#f8d8b4"]], SKY, 0, 70);
// the stone bridge across the far end, one wide arch
base.rect(70, 52, 122, 66, (x, y) => mix(hex("#f6e6cc"), hex("#c8ac90"), clamp((x - 70) / 52 * 0.6 + (y - 52) / 30)), WALL);
base.rect(68, 49, 124, 52, "#e8d4b8", WALL);
for (let x = 70; x < 122; x += 4) base.rect(x, 46, x + 2, 49, "#e8d4b8", WALL);
base.each(VX - 16, 56, VX + 17, 67, (x, y) => (((x + 0.5 - VX) / 16) ** 2 + ((y + 0.5 - 67) / 10) ** 2 <= 1 ? hex("#dccad0") : null), WALL); // a low segmental arch, the far canal seen through it
// palaces on both banks, each its own colour, windows following the perspective
const R = rng(12), FACADE = ["#eaa878", "#d88a6a", "#f4cc94", "#cc7e6c", "#ecc8a6", "#dca4a0", "#f2dcc0", "#e8b4a0"];
for (const side of [-1, 1]) {
  const X = side < 0 ? L_X : R_X;
  let u = 0;
  while (u < 0.98) {
    const du = Math.min(0.98 - u, 0.13 + R() * 0.12), c = hex(FACADE[Math.floor(R() * FACADE.length)]);
    const lift = R() * 4, shade = side < 0 ? 0.08 : 0.3;
    // the facade: column by column between its two edges
    const xa = X(u), xb = X(u + du), x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
    for (let x = Math.floor(x0); x <= x1; x++) {
      const uu = lerp(u, u + du, (x - xa) / (xb - xa || 1)), top = TOPY(uu) - lift * (1 - uu), bot = WATY(uu);
      for (let y = Math.max(0, Math.floor(top)); y < bot; y++) {
        const n = noise2(x / 2, y / 2, 4) * 0.08, low = y > bot - 3 ? 0.35 : 0;
        base.put(x, y, mix(c, hex("#6a5058"), clamp(shade + n + low)), WALL);
      }
      base.put(x, Math.floor(top), mix(c, hex("#fff4e4"), 0.4), WALL); // the cornice catches the light
    }
    // windows: three columns, three rows, all on the same perspective
    for (const kx of [0.22, 0.5, 0.78]) for (const ky of [0.18, 0.42, 0.66]) {
      const uu = lerp(u, u + du, kx), x = X(uu), top = TOPY(uu) - lift * (1 - uu), hgt = WATY(uu) - top;
      const ww = Math.max(1, Math.round(4 * (1 - uu))), wh = Math.max(1, Math.round(hgt * 0.13));
      arch(base, x - ww / 2, top + hgt * ky, ww, wh, "#3a2a32", WALL);
      if (ky === 0.42 && ww > 2) base.rect(x - ww / 2 - 1, top + hgt * ky + wh, x + ww / 2 + 1, top + hgt * ky + wh + 1, "#f4ece0", WALL); // a balcony rail
    }
    u += du;
  }
}
// striped mooring poles standing in the water
for (const [u, side] of [[0.08, -1], [0.14, -1], [0.1, 1], [0.17, 1], [0.6, -1], [0.62, 1]]) {
  const x = Math.round((side < 0 ? L_X(u) : R_X(u)) - side * (6 - u * 5)), y0 = WATY(u) - 18 * (1 - u), y1 = WATY(u) + 6 * (1 - u);
  for (let y = Math.floor(y0); y < y1; y++) base.put(x, y, Math.floor(y / 3) % 2 ? "#f4f0e8" : "#2a5a9a", WALL);
}
// the water: every column mirrors what stands above its own water line, darkened, broken by slow ripples
const wl = new Float32Array(W);
for (let x = 0; x < W; x++) {
  let y = WL; while (y < H && base.maskAt(x, y) !== 0) y++;
  wl[x] = x < 70 || x > 122 ? y : 66;
}
const snap = new Canvas().copy(base);
for (let x = 0; x < W; x++) for (let y = Math.floor(wl[x]); y < H; y++) {
  const sy = Math.round(2 * wl[x] - y - 1 + Math.sin(y * 0.9 + x * 0.07) * 1.1);
  const refl = sy >= 0 ? snap.get(x, sy) : hex("#86a8d4");
  base.put(x, y, mix(refl, hex("#3e6a62"), clamp(0.42 + (y - wl[x]) / 70)), WATER);
}

balance(base);
const PAL = fitPalette(base, { n: 50, extras: ["#14121a", "#f4f0e8", "#c83a3a", "#ffffff", "#e8c890", "#2a2a3a"] });

const meta = {
  slug: "venice-gondola-canal",
  name: "Venice Gondola Canal",
  category: "cities",
  note: "A canal between old palaces in late sun, their colours mirrored in the green water as a gondolier rows through and pigeons cross the sky.",
  tags: ["venice", "gondola", "canal", "italy", "landmark", "halftone", "boats", "water"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    clouds(f, t, [[0.3, 0.22, 0.2, 1, "#f2e4d8", 0.5], [0.8, 0.18, 0.35, 0.8, "#e8d0c8", 0.6]], SKY, 0.7);
    // a water bus crossing under the bridge far off
    const vb = VX - 30 + across(t, 4, 0.2, 60, 6);
    f.rect(vb, 68, vb + 6, 70, "#f4f0e8"); f.rect(vb + 1, 67, vb + 4, 68, "#2a2a3a");
    // the gondola: long, black, curling at both ends, gliding toward us and back
    const ph = (t % 30) / 30, gx = lerp(40, 150, 0.5 - 0.5 * Math.cos(ph * Math.PI * 2)), gy = 90, dir = ph < 0.5 ? 1 : -1;
    for (let i = -18; i <= 18; i++) { const lift = Math.pow(Math.abs(i) / 18, 4) * 4; f.put(gx + i, gy - lift, "#14121a"); f.put(gx + i, gy + 1 - lift * 0.6, "#14121a"); }
    f.put(gx + 18 * dir, gy - 5, "#e8c890"); f.put(gx + 18 * dir, gy - 6, "#e8c890"); // the ferro at the prow
    // passengers under a red cover, and the gondolier at the stern working the oar
    f.rect(gx - 4, gy - 4, gx + 4, gy - 1, "#c83a3a");
    const sx = gx - 12 * dir, stroke = Math.sin(t * 1.6);
    f.put(sx, gy - 8, "#e8c8a0"); f.rect(sx - 1, gy - 7, sx + 1, gy - 1, "#f4f0e8"); f.rect(sx - 1, gy - 5, sx + 1, gy - 4, "#2a5a9a");
    f.line(sx + dir * (1 + stroke), gy - 6, sx - dir * (3 - stroke * 3), gy + 3, "#5a3a2a", 1);
    birds(f, t, { n: 5, y: 14, period: 12, c: "#2a2a3a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"victoria-harbour-junk":()=>{
/* victoria-harbour-junk: Hong Kong's harbour at night with a red-sailed junk crossing, hand-built.
 * A static scene (night sky, moon, the peak behind the city, the dense tower skyline with lit
 * windows, a faceted glass tower, the waterfront lights and their reflections) is painted once;
 * each frame adds drifting cloud, the junk with its battened red sails, and two harbour ferries. */
const { fbm, noise2, clamp, lerp, KEYS }=lib_kit;

const W = 192, H = 108;
const HX = new Map();
const hex = (h) => { let v = HX.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); HX.set(h, v); } return v; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ramp = (stops, t) => {
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(hex(stops[i - 1][1]), hex(stops[i][1]), (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0] || 1));
  return hex(stops[stops.length - 1][1]);
};
const toHex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// Palette: hand-picked anchors, filled in with steps between.
function buildPal(anchors) {
  const P = [];
  for (const a of anchors) {
    const n = a[a.length - 1], cs = a.slice(0, -1).map(hex);
    for (let i = 0; i < n; i++) { const t = (i / Math.max(1, n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)); P.push(cs.length === 1 ? cs[0] : mix(cs[k], cs[k + 1], t - k)); }
  }
  return P;
}
function inPoly(x, y, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((Math.imul(h, 2246822519) ^ (h >>> 13)) >>> 0) / 4294967296; };
const LEVELS = "▁▂▃▄▅▆▇█";
// The painted picture: rgb plus a layer id per cell (0 = sky, larger = nearer).
function makeCanvas() {
  const rgb = new Float32Array(W * H * 3), layer = new Uint8Array(W * H);
  const put = (x, y, c, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; rgb[i * 3] = c[0]; rgb[i * 3 + 1] = c[1]; rgb[i * 3 + 2] = c[2]; layer[i] = L; };
  const blend = (x, y, c, a, L) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = y * W + x; rgb[i * 3] = lerp(rgb[i * 3], c[0], a); rgb[i * 3 + 1] = lerp(rgb[i * 3 + 1], c[1], a); rgb[i * 3 + 2] = lerp(rgb[i * 3 + 2], c[2], a); if (L !== undefined) layer[i] = L; };
  const get = (x, y) => { x = clamp(Math.round(x), 0, W - 1); y = clamp(Math.round(y), 0, H - 1); const i = (y * W + x) * 3; return [rgb[i], rgb[i + 1], rgb[i + 2]]; };
  return { rgb, layer, put, blend, get };
}
// Per frame: a working copy, a depth-aware blend, and the conversion to text.
function makeFrame(rgb, layer, PAL) {
  const out = new Float32Array(W * H * 3), cache = new Map();
  const LUM = PAL.map((c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255);
  const nearest = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let hit = cache.get(k);
    if (hit !== undefined) return hit;
    let best = 0, bd = 1e9;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (d < bd) { bd = d; best = i; } }
    cache.set(k, best);
    return best;
  };
  // add: blend colour c by a at x,y, only where the painted layer is at or behind `upTo`
  const add = (x, y, c, a, upTo = 255) => {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = y * W + x;
    if (layer[i] > upTo) return;
    if (a >= 1) { out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2]; return; }
    out[i * 3] = lerp(out[i * 3], c[0], a); out[i * 3 + 1] = lerp(out[i * 3 + 1], c[1], a); out[i * 3 + 2] = lerp(out[i * 3 + 2], c[2], a);
  };
  const rect = (x0, y0, x1, y1, c, upTo) => { for (let y = Math.round(y0); y <= Math.round(y1); y++) for (let x = Math.round(x0); x <= Math.round(x1); x++) add(x, y, c, 1, upTo); };
  const begin = () => out.set(rgb);
  const finish = () => {
    const text = [], color = [];
    for (let y = 0; y < H; y++) {
      let tr = "", cr = "";
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 3, r = clamp(out[i], 0, 255), g = clamp(out[i + 1], 0, 255), b = clamp(out[i + 2], 0, 255);
        const k = nearest(r, g, b), Y = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const lv = Y > 0.86 ? 7 : clamp(Math.round(5 + (Y - LUM[k]) * 12), 3, 6);
        tr += LEVELS[lv]; cr += KEYS[k];
      }
      text.push(tr); color.push(cr);
    }
    return { text: text.join("\n"), color: color.join("\n") };
  };
  return { out, add, rect, begin, finish };
}


const ANCHORS = [
  ["#3a4a9a", "#4a5aa8", "#5a6ab4", "#7076bc", "#8a80c0", "#a88cc4", "#c098c0", 12],
  ["#fff6e0", "#ece0c4", 2],
  ["#8a94d0", 1],
  ["#2e3670", "#363e7a", "#424a88", 3],
  ["#0c0e24", "#141834", "#1e2444", "#2a3056", 4],
  ["#d0b078", "#a88a60", "#8098c8", "#5a70a0", "#d05a98", "#40b0c0", 6],
  ["#1e2858", "#283468", "#34407a", "#46528e", "#5e64a4", 5],
  ["#f45a3c", "#c8402e", "#7a2020", "#6a3020", "#4a2418", 5],
  ["#2a7a5a", "#1e5a44", "#c8c8c0", "#e8d090", 4],
  ["#6a72b4", "#8088c0", 2],
  ["#9aa6d0", 1],
];
const PAL = buildPal(ANCHORS);

const meta = {
  slug: "victoria-harbour-junk", name: "Victoria Harbour Junk", category: "cities",
  note: "Hong Kong's towers glow below the dark peak at night as a junk with red battened sails crosses the harbour and two ferries ply between the shores.",
  tags: ["hong-kong", "night", "harbour", "skyline", "junk", "ferry", "halftone", "hero"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots",
  dots: { tone: { gamma: 0.62, floor: 0.03, sat: 0.82 } },
  palette: Object.fromEntries(PAL.map((c, i) => [KEYS[i], toHex(c)])),
};

const SKY = 0, PEAK = 1, CITY = 2, WATER = 3;
const HZ = 75;

const makeArtwork = function create() {
  const { rgb, layer, put, blend } = makeCanvas();
  const MOON = [164, 15], MR = 5;
  // 1. night sky with the city's glow low down
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let c = ramp([[0, "#3a4a9a"], [0.25, "#4a5aa8"], [0.45, "#5a6ab4"], [0.6, "#7076bc"], [0.72, "#8a80c0"], [0.85, "#a88cc4"], [1, "#c098c0"]], y / HZ);
    const d = Math.hypot(x - MOON[0], y - MOON[1]);
    c = mix(c, hex("#8a94d0"), clamp(1 - (d - MR) / 20) * 0.6);
    if (d < MR) c = d < MR - 1.2 ? hex("#fff6e0") : hex("#ece0c4");
    put(x, y, c, SKY);
  }
  // 2. the peak: a dark ridge behind the city, with a few lights up its slopes
  const ridge = (x) => 50 - 22 * Math.exp(-(((x - 66) / 34) ** 2)) - 10 * Math.exp(-(((x - 140) / 26) ** 2)) - 3 * fbm(x / 8, 2, 3, 6);
  for (let x = 0; x < W; x++) for (let y = Math.floor(ridge(x)); y < HZ; y++) put(x, y, y < ridge(x) + 1 ? hex("#424a88") : fbm(x / 3, y / 3, 2, 8) > 0.6 ? hex("#363e7a") : hex("#2e3670"), PEAK);
  for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 1) * W), y = Math.floor(ridge(x) + 3 + hash(i, 2) * 14); if (y < HZ) put(x, y, hash(i, 3) < 0.6 ? hex("#b89a6a") : hex("#6a80b0"), PEAK); }
  // 3. the tower skyline along the waterfront, back row first
  const WIN = ["#d0b078", "#a88a60", "#8098c8", "#5a70a0"].map(hex);
  const tower = (x0, w, h, seed, back) => {
    const top = HZ - h;
    for (let y = top; y < HZ; y++) for (let x = x0; x < x0 + w; x++) put(x, y, x === x0 ? hex(back ? "#2a3056" : "#1e2444") : hex(back ? "#1e2444" : "#141834"), CITY);
    const cool = hash(seed, 4) < 0.4, gx = hash(seed, 5) < 0.5 ? 2 : 3;
    for (let y = top + 2; y < HZ - 1; y += 2) for (let x = x0 + 1; x < x0 + w - 1; x += gx) if (hash(x * 13 + seed, y) < (back ? 0.35 : 0.55)) put(x, y, WIN[(cool ? 2 : 0) + (hash(x, y * 3) < 0.6 ? 0 : 1)], CITY);
    if (hash(seed, 6) < 0.25 && w > 4) for (let y = top + 3; y < top + 3 + Math.min(14, h - 6); y++) put(x0 + w - 2, y, hash(seed, 7) < 0.5 ? hex("#d05a98") : hex("#40b0c0"), CITY);
  };
  for (let x = -2, i = 0; x < W; i++) { const w = 4 + Math.floor(hash(i, 11) * 6), h = 14 + Math.floor(hash(i, 12) * 22 + 10 * Math.exp(-(((x - 96) / 50) ** 2))); tower(x, w, h, i + 100, true); x += w; }
  for (let x = -1, i = 0; x < W; i++) { const w = 5 + Math.floor(hash(i, 21) * 8), h = 8 + Math.floor(hash(i, 22) * 18); tower(x, w, h, i, false); x += w + 1; }
  // the tall tower on the right and the faceted glass tower in the middle
  tower(150, 9, 58, 777, false);
  for (let y = HZ - 62; y < HZ - 58; y++) for (let x = 152; x < 157; x++) put(x, y, hex("#20264a"), CITY);
  const BX = 88, BW = 14, BT = HZ - 54;
  for (let y = BT; y < HZ; y++) {
    const k = (y - BT) / (HZ - BT), hw = BW / 2;
    // stepped slanted roofline: each quarter ends at a different height
    for (let x = BX - hw; x < BX + hw; x++) {
      const q = Math.floor((x - BX + hw) / (BW / 4)), qTop = BT + [10, 0, 5, 16][q] + ((x - BX + hw) % (BW / 4)) * [1.2, -0.8, 1, -1][q];
      if (y < qTop) continue;
      let c = hex("#10142c");
      const u = ((x - BX + hw) + (y - BT) * 0.6) % 8, v = ((x - BX + hw) - (y - BT) * 0.6 + 80) % 8;
      if (u < 0.9 || v < 0.9) c = hex("#9aa6d0");
      else if ((x + y) % 3 === 0) c = hex("#6a80b0");
      put(x, y, c, CITY);
    }
    if (k < 0.02) { put(BX - 2, y - 6, hex("#9aa6d0"), CITY); }
  }
  for (let j = 1; j < 8; j++) { put(BX - 1, BT - j, hex("#20264a"), CITY); put(BX + 1, BT - j + 2, hex("#20264a"), CITY); }
  // waterfront promenade lights
  for (let x = 0; x < W; x++) put(x, HZ - 1, x % 3 === 0 ? hex("#d0b078") : hex("#181c38"), CITY);
  // 4. the harbour: dark water with long broken reflections of the lights
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (y - HZ) / (H - HZ);
    put(x, y, ramp([[0, "#5e64a4"], [0.15, "#46528e"], [0.45, "#34407a"], [0.8, "#283468"], [1, "#1e2858"]], v), WATER);
  }
  for (let x = 0; x < W; x++) {
    // pick the brightest window colour in the column of the skyline and stretch it into the water
    let best = null, bl = 0;
    for (let y = HZ - 30; y < HZ; y++) { const i = (y * W + x) * 3, l = rgb[i] + rgb[i + 1] + rgb[i + 2]; if (layer[y * W + x] === CITY && l > bl) { bl = l; best = [rgb[i], rgb[i + 1], rgb[i + 2]]; } }
    if (!best || bl < 300) continue;
    for (let y = HZ; y < H; y++) {
      const v = (y - HZ) / (H - HZ);
      if (noise2(x * 0.9, y * 0.7, 3) > 0.42 + v * 0.3) blend(x, y, best, 0.6 * (1 - v), WATER);
    }
  }
  for (let y = HZ; y < H; y++) { const v = (y - HZ) / (H - HZ), w = 1 + v * 4; for (let x = Math.floor(MOON[0] - w); x <= MOON[0] + w; x++) if (noise2(x / 2, y * 1.1, 9) > 0.5) blend(x, y, hex("#ece0c4"), 0.4 - v * 0.25, WATER); }

  const F = makeFrame(rgb, layer, PAL), { add } = F;
  const SAIL = hex("#f45a3c"), SAIL2 = hex("#c8402e"), BATTEN = hex("#7a2020"), HULL = hex("#4a2418"), HULL2 = hex("#6a3020"), MAST = hex("#4a2418");
  const GREEN = hex("#2a7a5a"), GREEN2 = hex("#1e5a44"), WHITE = hex("#c8c8c0"), LAMP = hex("#e8d090"), INK = hex("#0a0c1e"), WAKE = hex("#6a72b4");
  const clouds = [[0.1, 0.4, 8, 1.4, 0.4], [0.5, 0.3, 18, 1.2, 0.3], [0.85, 0.35, 30, 1.6, 0.5]];
  // one battened sail: a fan with a curved leech, battens every few rows
  const sail = (mx, foot, h, w, sway) => {
    for (let j = 0; j < h; j++) {
      const k = j / h, y = foot - j;
      const wide = w * (0.55 + 0.45 * Math.sin(Math.PI * (0.2 + 0.8 * k))) * (k > 0.85 ? (1 - k) / 0.15 * 0.6 + 0.4 : 1);
      const back = Math.round(wide * 0.25 + sway * k), front = Math.round(wide * 0.75 - sway * k);
      for (let x = -back; x <= front; x++) add(mx + x, y, j % 4 === 0 ? BATTEN : x < 0 ? SAIL2 : SAIL, 1, WATER);
    }
  };

  return (t) => {
    F.begin();
    for (const [u, len, cy, th, sp] of clouds) {
      const L = len * W, cx = ((((u * W - t * sp) % (W * 1.6)) + W * 1.6) % (W * 1.6)) - W * 0.3;
      for (let y = Math.floor(cy - th * 3); y <= cy + th * 3; y++) for (let x = Math.floor(cx - L / 2); x < cx + L / 2; x++) {
        const along = 1 - Math.abs((x - cx) / (L / 2)), wob = Math.sin(x * 0.09 + cy) * th;
        const a = clamp(along * 2.5) * clamp(1 - Math.abs(y - cy - wob) / (th * 1.5 * (0.4 + along)));
        if (a > 0.05) add(x, y, a > 0.6 ? hex("#8088c0") : hex("#6a72b4"), a * 0.8, SKY);
      }
    }
    // far ferry heading left
    const fx = Math.round(W + 20 - ((t * 2.4 + 30) % (W + 50))), fy = 82;
    for (let k = 1; k < 18; k++) add(fx + 16 + k, fy + 1 + Math.floor(k / 6), WAKE, 0.7 - k / 30, WATER);
    for (let x = 0; x < 16; x++) { add(fx + x, fy, GREEN2, 1, WATER); if (x > 0 && x < 15) add(fx + x, fy - 1, GREEN, 1, WATER); }
    for (let x = 2; x < 14; x++) { add(fx + x, fy - 2, x % 2 ? LAMP : WHITE, 1, WATER); add(fx + x, fy - 3, WHITE, 1, WATER); add(fx + x, fy - 4, x % 2 ? GREEN : LAMP, 1, WATER); }
    for (let x = 4; x < 12; x++) add(fx + x, fy - 5, WHITE, 1, WATER);
    // near ferry heading right, lower in the frame
    const gx = Math.round(((t * 3.1 + 140) % (W + 60)) - 40), gy = 104;
    for (let k = 1; k < 26; k++) add(gx - k, gy + Math.floor(k / 7), WAKE, 0.7 - k / 40, WATER);
    for (let x = 0; x < 24; x++) { add(gx + x, gy, GREEN2, 1, WATER); add(gx + x, gy + 1, INK, 1, WATER); if (x > 0 && x < 23) add(gx + x, gy - 1, GREEN, 1, WATER); }
    for (let x = 3; x < 21; x++) { add(gx + x, gy - 2, x % 3 ? LAMP : WHITE, 1, WATER); add(gx + x, gy - 3, WHITE, 1, WATER); add(gx + x, gy - 4, x % 3 ? LAMP : GREEN, 1, WATER); add(gx + x, gy - 5, WHITE, 1, WATER); }
    for (let x = 6; x < 18; x++) add(gx + x, gy - 6, GREEN, 1, WATER);
    // the junk crossing right to left, sails leaning with the wind
    const jx = Math.round(W + 40 - ((t * 1.8 + 120) % (W + 90))), jy = 96, sway = Math.sin(t * 0.6) * 1.2;
    for (let k = 1; k < 30; k++) { const sp = Math.floor(k / 6); add(jx + 18 + k, jy + 1 + sp, WAKE, 0.6 - k / 50, WATER); add(jx + 18 + k, jy + 1 - Math.min(sp, 1), WAKE, 0.4 - k / 70, WATER); }
    for (let x = -18; x <= 20; x++) {
      const rise = x > 12 ? Math.round((x - 12) * 0.5) : x < -12 ? Math.round((-12 - x) * 0.3) : 0;
      for (let y = 0; y < 4 + rise; y++) add(jx + x, jy - y + 1, y === 3 + rise ? HULL2 : HULL, 1, WATER);
    }
    for (let j = 0; j < 30; j++) add(jx, jy - 3 - j, MAST, 1, WATER);
    for (let j = 0; j < 20; j++) add(jx - 13, jy - 3 - j, MAST, 1, WATER);
    for (let j = 0; j < 14; j++) add(jx + 13, jy - 3 - j, MAST, 1, WATER);
    sail(jx - 13, jy - 4, 18, 9, sway);
    sail(jx, jy - 4, 27, 12, sway);
    sail(jx + 13, jy - 4, 13, 7, sway);
    for (let y = 2; y < 8; y++) add(jx + 1, jy + y, SAIL2, 0.35 - y * 0.04, WATER);
    return F.finish();
  };
}

return {meta,create:makeArtwork};
},
"walled-city-adriatic":()=>{
/* walled-city-adriatic: the old walled city seen from the sea, orange roofs climbing behind its massive walls, hand-built.
 * Painted once: the sky, the mountain behind, rows of orange roofs stepping up the hill, the bell tower
 * and the dome, the great sea wall with its towers, and the deep blue sea mirroring it. Each frame adds
 * sailboats and a launch crossing with their wakes, a flag on the tower and gulls. */
const { fbm, noise2, clamp, lerp, rng }=lib_kit;
const { W, H, Canvas, hex, mix, birds, boat, flag, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, HILL = 2, SEA = 3, CITY = 4, WALL = 5;

const base = new Canvas();
const SEAY = 84;
base.sky([[0, "#4a8ad4"], [0.6, "#8ab8e4"], [1, "#e0ecf4"]], SKY, 0, 60);
// the mountain behind the town
base.ridge({ base: 0.36, amp: 0.1, f: 2, seed: 4, top: "#a8b49a", bot: "#7a8a72", depth: 30, m: HILL });
// the roofs: rows of orange tiles stepping up the hill inside the walls, pale gable ends, a few greens
const R = rng(19);
for (let row = 0; row < 7; row++) {
  const y = 44 + row * 5;
  for (let x = 30 + row * 2; x < 178 - row; ) {
    const w = 6 + Math.floor(R() * 7), h = 4 + Math.floor(R() * 2);
    base.rect(x, y, x + w, y + h + 6, (xx, yy) => (yy < y + h ? mix(hex(R() < 0.5 ? "#f08a5a" : "#e8724a"), hex("#a84a32"), clamp((xx - x) / w * 0.6 + (yy - y) / (h * 3))) : mix(hex("#f8ecd8"), hex("#b8a890"), clamp((xx - x) / w))), CITY);
    base.poly([[x, y], [x + w, y], [x + w / 2, y - 2]], "#f49a6a", CITY);
    x += w + (R() < 0.15 ? 3 : 0);
  }
}
// the bell tower and the cathedral dome among the roofs
base.rect(108, 30, 114, 52, (x) => mix(hex("#fff4e0"), hex("#b8a888"), clamp((x - 108) / 6)), CITY);
base.poly([[107, 30], [115, 30], [111, 22]], "#3a8a6a", CITY);
base.ellipse(140, 46, 7, 6, (x) => mix(hex("#f4e8d4"), hex("#a8987e"), clamp((x - 133) / 14)), CITY);
// the great sea wall in front with round towers, rising straight out of the water
base.rect(14, 66, 182, SEAY, (x, y) => mix(hex("#f4e4c8"), hex("#a8987e"), clamp(noise2(x / 3, y / 3, 4) * 0.35 + (y - 66) / 40 + (x - 14) / 600)), WALL);
for (let x = 14; x < 182; x += 4) base.rect(x, 64, x + 2, 66, "#e8d8bc", WALL);
for (const [x, w, h] of [[10, 16, 30], [86, 12, 24], [170, 18, 34]]) {
  base.rect(x, SEAY - h, x + w, SEAY, (xx) => mix(hex("#fff4e0"), hex("#a8987e"), clamp((xx - x) / w)), WALL);
  for (let xx = x; xx < x + w; xx += 3) base.rect(xx, SEAY - h - 2, xx + 2, SEAY - h, "#f4e4c8", WALL);
  base.rect(x + w / 2 - 1, SEAY - h + 6, x + w / 2 + 1, SEAY - h + 10, "#5a4a3a", WALL);
}
// the sea: deep blue, the wall's pale reflection broken in it
const snap = new Canvas().copy(base);
base.rect(0, SEAY, W, H, (x, y) => {
  const sy = 2 * SEAY - y - 1 + Math.round(Math.sin(y * 1.1 + x * 0.1) * 1.5);
  return mix(mix(snap.get(x, sy), hex("#2a6ab0"), 0.6), hex("#1e4a8a"), clamp((y - SEAY) / 40));
}, SEA);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 52, extras: ["#ffffff", "#1e2a3a", "#e84a3a", "#2a4aa8"] });

const meta = {
  slug: "walled-city-adriatic",
  name: "Walled City Adriatic",
  category: "cities",
  note: "The old city's orange roofs climb the hill behind its massive pale sea walls and round towers as sailboats cross the deep blue water below and gulls wheel overhead.",
  tags: ["dubrovnik", "croatia", "walls", "old-town", "sea", "landmark", "halftone", "rooftops"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // boats crossing in front of the walls, each with its wake
    for (const [ph, y, sp, sail] of [[0.1, 92, 4, true], [0.5, 100, 5.5, false], [0.8, 104, 3, true]]) {
      const x = across(t, sp, ph);
      for (let k = 2; k < 14; k++) f.add(x - k, y + 0.5, "#ffffff", (1 - k / 14) * 0.55, SEA);
      boat(f, x, y, sail ? 7 : 11, { hull: "#ffffff", sail: sail ? "#ffffff" : null, sailH: sail ? 9 : 0, mast: "#1e2a3a", dir: 1 });
    }
    flag(f, t, 178, 38, 6, 4, "#e84a3a", { c2: "#2a4aa8", pole: "#1e2a3a" });
    birds(f, t, { n: 5, y: 12, period: 14, c: "#1e2a3a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
},
"white-mosque-reflections":()=>{
/* white-mosque-reflections: the great white mosque with its many domes and four minarets mirrored in long pools at blue hour, hand-built.
 * Painted once: the blue-hour sky, the white marble mosque with its main dome, rows of smaller domes and
 * four slender minarets, the colonnade arches, and the reflecting pools in front. Each frame adds the
 * lamps along the colonnade coming on, visitors walking the edge of the pools and birds. */
const { fbm, noise2, clamp, lerp }=lib_kit;
const { W, H, Canvas, hex, mix, birds, dome, arch, person, across, balance, fitPalette, paletteMeta, encoder, DOTS }=lib_scene;

const SKY = 1, MOSQUE = 2, POOL = 3, DECK = 4;
const CX = 96, BASE = 68;

const base = new Canvas();
base.sky([[0, "#2a3a7a"], [0.5, "#5a6ab0"], [0.85, "#c8a0c0"], [1, "#f0c8b8"]], SKY, 0, BASE + 1);
// the colonnade along the front, arches lit from inside
const white = (x, x0, x1) => mix(hex("#ffffff"), hex("#b8bcd8"), clamp((x - x0) / (x1 - x0) * 0.7));
base.rect(20, 54, 172, BASE, (x) => white(x, 20, 172), MOSQUE);
for (let x = 24; x < 168; x += 8) arch(base, x, 57, 5, 10, "#f8d8a0", MOSQUE);
// the domes: rows of small ones, then the great dome in the middle
for (let x = 30; x < 170; x += 14) dome(base, x, 54, 5, { c: "#ffffff", shade: "#a8acc8", finial: "#e8c860", m: MOSQUE });
base.rect(64, 34, 129, 54, (x) => white(x, 64, 129), MOSQUE);
for (const x of [74, 118]) dome(base, x, 34, 9, { c: "#ffffff", shade: "#a8acc8", finial: "#e8c860", m: MOSQUE });
dome(base, CX, 34, 16, { c: "#ffffff", shade: "#9aa0c4", finial: "#e8c860", m: MOSQUE });
// four slender minarets at the corners
for (const x of [16, 44, 148, 176]) {
  const h = x === 16 || x === 176 ? 56 : 48;
  base.rect(x - 2, BASE - h, x + 3, BASE, (xx) => white(xx, x - 2, x + 3), MOSQUE);
  for (const y of [BASE - h + 10, BASE - h + 26]) base.rect(x - 3, y, x + 4, y + 2, "#e8eaf4", MOSQUE);
  base.poly([[x - 2, BASE - h], [x + 3, BASE - h], [x + 0.5, BASE - h - 7]], "#e8c860", MOSQUE);
}
// the deck and the long reflecting pools
base.rect(0, BASE, W, BASE + 4, "#d8d8e8", DECK);
const snap = new Canvas().copy(base);
base.rect(0, BASE + 4, W, H, (x, y) => {
  if ((x > 60 && x < 66) || (x > 126 && x < 132)) return hex("#c8c8dc"); // walkways between the pools
  const sy = 2 * (BASE + 3) - y + Math.round(Math.sin(y * 0.6 + x * 0.02) * 0.5);
  return mix(snap.get(x, sy), hex("#1e2a5a"), clamp(0.3 + (y - BASE) / 70));
}, POOL);

balance(base, 0.5);
const PAL = fitPalette(base, { n: 52, extras: ["#ffd890", "#ffffff", "#1e1a2a", "#e84a8a"] });

const meta = {
  slug: "white-mosque-reflections",
  name: "White Mosque Reflections",
  category: "cities",
  note: "The great white mosque with its many domes and four minarets glows at blue hour, mirrored in long pools as the colonnade lamps come on and visitors stroll by.",
  tags: ["abu-dhabi", "mosque", "domes", "minarets", "reflection", "blue-hour", "landmark", "halftone"],
  cols: W, rows: H, fps: 15, cell: "square", look: "dots", dots: DOTS,
  palette: paletteMeta(PAL),
};

const makeArtwork = function create() {
  const f = new Canvas(), enc = encoder(PAL);
  return (t) => {
    f.copy(base);
    // the lamps along the deck lighting one by one (16 s), then holding
    const lit = Math.min(12, Math.floor((t % 16) * 1.1));
    for (let i = 0; i < 12; i++) { const x = 12 + i * 15; f.rect(x, BASE, x + 1, BASE + 3, "#c8c8dc"); if (i < lit) f.glow(x, BASE - 1, 0.6, 3, "#ffd890", 0.6); }
    for (const [ph, c, dir] of [[0.1, "#ffffff", 1], [0.45, "#e84a8a", -1], [0.7, "#1e1a2a", 1]]) {
      const u = across(t, 3, ph), x = dir > 0 ? u : W - u;
      person(f, x, BASE + 3, { body: c, head: "#e8c8a8", step: Math.floor(t * 4 + ph * 9) });
    }
    birds(f, t, { n: 5, y: 12, period: 15, c: "#1e1a2a", only: SKY });
    return enc(f);
  };
}

return {meta,create:makeArtwork};
}
};
