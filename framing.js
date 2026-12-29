// These source grids compensate for a terminal cell twice as tall as it is wide.
// Text-heavy layouts use the actual monospace advance instead.
const tall=new Set(('campfire cocktail-shake-pour comet diwali-diyas dosa-tawa-spread earth-rotating eclipse film-projector gauge-cluster goal-progress-rings hummingbird-hibiscus hyperspace-jump lemonade-stand-pour mitosis-stages moon-phases orbiting-planets paper-plane-loop polar-clock rangoli-powder-bloom reel-to-reel-drives ringed-planet rotary-phone satellite-orbit snake-slither solar-flare starburst tethered-astronaut vaporwave-sun walking-dog water-cycle-diagram windmill').split(' '));
export function cellRatio(meta){
  if(meta.cell==='square')return 1;
  return tall.has(meta.slug)||['solids','mascots'].includes(meta.category)?2:1/.602;
}
export function artRatio(meta){
  return meta?meta.cols/meta.rows/cellRatio(meta):16/9;
}
export function layout(width,height,dpr,s,meta){
  const flexible=s.scene===8||s.scene===9;
  const ratio=flexible?width/height:artRatio(meta);
  // Narrow strips and dividers must never create a giant offscreen canvas.
  const extreme=ratio>3.25||ratio<.72;
  // A browser loses height to its toolbar and taskbar. Cover ordinary
  // window proportions, but keep the full frame for text, charts and strips.
  const viewport=width/height;
  const retained=Math.min(viewport/ratio,ratio/viewport);
  const scenic=meta?['landscapes','cities','cosmos','weather','demoscene'].includes(meta.category):s.scene<18;
  const autoCover=s.framing==='auto'&&scenic&&retained>=.85;
  const fit=extreme||!(autoCover||s.framing==='fill');
  const h=flexible?height:(fit?Math.min:Math.max)(width/ratio,height);
  const w=h*ratio;
  const scale=Math.min(dpr,3,3840/w,2160/h);
  return {w,h,fit:!flexible&&fit,rw:Math.max(1,Math.round(w*scale)),rh:Math.max(1,Math.round(h*scale))};
}
