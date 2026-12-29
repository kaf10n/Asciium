// Asciium 0.8 adaptation. Render in logical coordinates on a variable resolution grid.
/* train-at-dusk: a lit passenger train crossing a stone viaduct over a misty valley at dusk. */
import { Grid, palette, gradient, KEYS, fbm, clamp } from "../lib/kit.js";

const P = [];
const add = (a) => { const o = P.length; P.push(...a); return o; };
const SKY = add(gradient(["#141a40", "#2e2e6a", "#6a3a7a", "#c45a6a", "#f2945a", "#ffcf7a"], 16));
const HILL = add(["#3a2e5a", "#2a2448", "#1c1a36", "#121226"]);
const STONE = add(gradient(["#1a1424", "#2e2236", "#4a3646", "#6a4e5a"], 5));
const TRAIN = add(["#0c0c16", "#1a1a2a", "#ffd27a", "#fff2c0", "#ff5a3a", "#fffbe8"]);
const MIST = add(["#6a5a8a", "#9a86aa"]);
const RIVER = add(gradient(["#0e1030", "#2a2a5a", "#c47a6a", "#ffc07a"], 5));

export const meta = {
  slug: "train-at-dusk",
  name: "Train at Dusk",
  category: "landscapes",
  note: "A passenger train with glowing windows crosses a stone viaduct over a misty valley at dusk.",
  tags: ["train", "dusk", "bridge", "travel", "wallpaper", "hero"],
  cols: 104, rows: 36, fps: 20,
  palette: palette(P),
};

export default function create(scale=1) {
  const cols=meta.cols*scale, rows=meta.rows*scale;
  const g = new Grid(cols, rows);
  const deck = 19*scale;
  const hills = [0, 1, 2].map((i) => Array.from({ length: cols }, (_, x) => (13 + i * 4)*scale + Math.round(scale * fbm(x / scale * (0.03 + i * 0.015), i * 5, 3, 2 + i) * (7 - i) - 3*scale)));
  const span = 13*scale, pierW = 3*scale;
  return (t) => {
    g.clear();
    // dusk sky
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = fbm(x / scale * 0.025 + t * 0.03, y / scale * 0.3, 3, 7);
      const v = clamp(y / scale / 20 + (c - 0.5) * 0.3 + Math.exp(-(((x / scale - 80) / 30) ** 2)) * 0.1);
      g.set(x, y, c > 0.62 ? "▓" : v > 0.75 ? "█" : "▒", KEYS[SKY + clamp(Math.floor(v * 16), 0, 15)]);
    }
    g.set(18*scale, 3*scale, Math.sin(t * 1.3) > -0.5 ? "*" : "·", KEYS[TRAIN + 5]);
    // layered hills receding into haze
    hills.forEach((h, i) => {
      for (let x = 0; x < cols; x++) for (let y = h[x]; y < rows; y++) g.set(x, y, y === h[x] ? "▄" : "█", KEYS[HILL + i]);
    });
    // valley floor: a river catching the last light, and a band of mist
    for (let y = 29*scale; y < rows; y++) for (let x = 0; x < cols; x++) {
      const w = fbm(x / scale * 0.08 - t * 0.3, y / scale * 0.6, 2, 9);
      const glow = Math.exp(-(((x / scale - 80) / 25) ** 2));
      const v = clamp(0.25 + (w - 0.5) * 0.6 + glow * 0.4 * (w > 0.5 ? 1 : 0.3));
      g.set(x, y, w > 0.6 ? "≈" : v > 0.45 ? "▓" : "▒", KEYS[RIVER + clamp(Math.floor(v * 5), 0, 4)]);
    }
    for (let y = 24*scale; y < 31*scale; y++) for (let x = 0; x < cols; x++) {
      const m = fbm(x / scale * 0.06 + t * 0.15, y / scale * 0.4, 3, 21) * Math.exp(-(((y / scale - 27) / 3) ** 2));
      if (m > 0.42) g.set(x, y, m > 0.55 ? "▒" : "░", KEYS[MIST + (m > 0.55 ? 1 : 0)]);
    }
    // the viaduct: deck, parapet and arches on piers
    for (let y = deck; y < rows; y++) for (let x = 0; x < cols; x++) {
      const lx = ((x + 4*scale) % span);
      const inPier = lx < pierW;
      const ac = pierW + (span - pierW) / 2, hw = (span - pierW) / 2;
      const u = (lx - ac) / hw;
      const crown = deck + 3*scale;
      const archTop = crown + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 4*scale;
      const open = !inPier && y > archTop;
      if (open) continue;
      const brick = (y + (Math.floor(x / 2) % 2)) % 2 === 0;
      const edge = !inPier && y < archTop + 1 && y >= archTop - 0.5;
      const v = y <= deck + 1 ? 3 : edge ? 3 : inPier && lx === 0 ? 3 : brick ? 1 : 2;
      g.set(x, y, y === deck ? "▀" : edge ? "▄" : brick ? "▓" : "█", KEYS[STONE + v]);
    }
    for (let x = 0; x < cols; x++) g.set(x, deck - 1, x % 3 === 0 ? "╥" : "─", KEYS[STONE + 2]);
    // the train: a locomotive and lit carriages, looping across
    const car=14*scale, length=car*6+12*scale;
    const left=Math.round(((t*9+75)*scale)%(cols+length+10*scale)-length);
    const top=deck-4*scale,head=left+car*6;
    function block(x,y,w,h,k){
      for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)g.set(i,j,"█",KEYS[TRAIN+k]);
    }
    for(let c=0;c<6;c++){
      const x=left+c*car;
      block(x,top,car-1,3*scale,0);block(x+1,top+1,car-2,2*scale,1);
      for(let n=0;n<4;n++){
        const u=x+(1+n*3)*scale;
        block(u,top+scale,2*scale-1,scale,Math.sin(.5*t+1.7*c+n)>-.94?2+(c+n)%2:1);
        block(u,deck-scale,scale,1,1);
      }
    }
    block(head,top,9*scale,3*scale,1);block(head+scale,top-scale,4*scale,scale,0);
    block(head+2*scale,top,2*scale,scale,2);block(head+7*scale,top-scale,scale,scale,0);
    block(head+9*scale,top+scale,scale,scale,5);
    for(let i=0;i<7*scale;i++)block(head+10*scale+i,top+scale,1,1,i<2*scale?3:2);
    for(let i=0;i<6;i++){const f=(i/6+t*.4)%1;g.set(head+7*scale-Math.round(f*15*scale),top-scale-Math.round(f*4*scale),"~",KEYS[MIST]);}
    return g.frame();
  };
}

