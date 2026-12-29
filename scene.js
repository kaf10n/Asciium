import {letters} from './letters.js';
import {drawPlate} from './plates.js';
import {nocturnes,drawNocturne} from './nocturnes.js';
import {drawCoast} from './coast.js';
import * as art0 from './vendor/pieces/moonlit-sea.js';
import * as art1 from './vendor/pieces/train-at-dusk.js';
import * as art2 from './vendor/pieces/aurora-cabin-snowfall.js';
import * as art3 from './vendor/pieces/meteor-shower.js';
import * as art4 from './vendor/pieces/starry-ridge.js';
import * as art5 from './vendor/pieces/black-hole.js';
import * as art6 from './vendor/pieces/spiral-galaxy.js';
import * as art7 from './vendor/pieces/orbit-window-earth.js';
import {paint,frameFor,GlyphAtlas} from './vendor/runtime/canvas.js';
import {personal} from './media.js';

const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
const atlas=new GlyphAtlas();
const scenes=[art0,art1,art2,art3,art4,art5,art6,art7];
export const names=[...scenes.map(s=>s.meta.name),'Signal Tide','Personal','Last Light',...nocturnes.map(a=>a[0])];
let gridScale=0,active=-1, make, timer, time=0, last, frames, start;

// Original extra scene. A series of depth-scaled interference waves.
function tide(t,s){
  const w=canvas.width,h=canvas.height;
  const unit=Math.max(4,w/213,h/135)*100/s.density;
  ctx.font='bold '+unit*1.48+'px monospace';
  ctx.fillStyle=s.palette==='native'?'#9bd8d1':colour(s);
  const chars={binary:'01',dots:'··',dense:'+#%@$'}[s.look]||'.:+=*';
  for(let k=0;k<44;k++){
    const depth=k/44;
    ctx.globalAlpha=.17+depth*.8;
    for(let x=0;x<w;x+=unit){
      const u=x/w, wave=Math.sin(u*10+k*.16+t)+.42*Math.cos(u*19-k*.12-t*.63);
      const y=h*(.29+depth*.56+wave*.094);
      ctx.fillText(chars[Math.floor((wave+1.5)/3*chars.length)],x,y);
    }
  }
  ctx.globalAlpha=1;
}
function colour(s){
  return {amber:'#ffbb67',ice:'#9acfff',mono:'#dddde0',custom:s.ink}[s.palette]||'#d2e0ed';
}
const ambient=document.querySelector('#ambient'),glow=ambient.getContext('2d');
let layoutKey='',previous=null;
export function resize(s=previous){
  if(!s)return;
  previous=s;
  const w=innerWidth,h=innerHeight,ratio=w/h;
  const key=[w,h,devicePixelRatio,s.scene,s.framing].join('/');
  if(key===layoutKey)return;
  layoutKey=key;
  const flexible=s.scene===8||s.scene===9;
  const fit=!flexible&&(s.framing==='fit'||s.framing==='auto'&&(ratio<1.52||ratio>2));
  const unit=(fit?Math.min:Math.max)(w/16,h/9);
  const width=flexible?w:unit*16,height=flexible?h:unit*9;
  const d=Math.min(devicePixelRatio,3,3840/width,2160/height);
  const rw=Math.max(1,Math.round(width*d)),rh=Math.max(1,Math.round(height*d));
  if(canvas.width!==rw)canvas.width=rw;
  if(canvas.height!==rh)canvas.height=rh;
  canvas.style.width=width+'px';canvas.style.height=height+'px';
  const anchor=[.66,.5,.37,.5,.5,.5,.5,.5,.5,.5,.79][s.scene]??nocturnes[s.scene-11][2]/160;
  canvas.style.left=(w/2+(fit?0:(w-width)*(anchor-.5)))+'px';
  ambient.hidden=!fit||Math.abs(ratio-16/9)<.001;
  document.body.classList.toggle('framed',fit);
}
function draw(s){
  paintScene(s);
  if(!ambient.hidden)glow.drawImage(canvas,0,0,48,27);
}
function paintScene(s){
  const w=canvas.width,h=canvas.height;
  ctx.fillStyle='#090c13';ctx.fillRect(0,0,w,h);
  if(s.scene>=11&&s.look!=="classic")return drawPlate(ctx,s.scene-11,time,s,colour(s),nocturnes[s.scene-11][2]/160);
  if(s.scene>=11)return drawNocturne(ctx,s.scene-11,time,s,colour(s));
  if(s.scene===10)return drawCoast(ctx,time,s,colour(s));
  if(s.scene===8)return tide(time,s);
  if(s.scene===9)return personal.draw(ctx,s,colour(s));
  let {meta}=scenes[s.scene];
  const text=['ascii','dense','binary'].includes(s.look);
  if(meta.cell!=='square'){
    const detail=Math.max(1,Math.min(3,Math.round((s.look==='dense'?2.65:2)*s.density/100)));
    if(detail!==gridScale){gridScale=detail;make=scenes[s.scene].default(detail)}
    const base=s.scene===3?2:1;
    meta={...meta,cols:meta.cols*detail/base,rows:meta.rows*detail/base};
  }
  const raw=make(time);
  if(text)return letters(ctx,raw,meta,s,colour(s));
  const cw=w/meta.cols,ch=h/meta.rows;
  const look={...meta.dots,look:s.look,mono:s.palette!=='native',ink:colour(s),lift:meta.cell!=='square'};
  const {frame,mode}=frameFor(raw,meta.palette,meta,look);
  const pal=mode==="text"&&look.mono?null:meta.palette;
  look.density=(look.density||1.31)*s.density/100;
  paint(ctx,frame,pal,{...look,mode,noStamp:true,cw,ch,x:0,y:0,atlas,dpr:1});
}
export function run(s,meter){
  clearTimeout(timer);resize(s);
  if(active!==s.scene){
    if(active>=0 && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      canvas.animate?.([{opacity:.45},{opacity:1}],{duration:210,easing:'ease-out'});
    }
    active=s.scene;time=0;
    gridScale=0;make=scenes[active]?.meta.cell==='square'?scenes[active].default():null;
  }
  const stop=s.paused||document.hidden;
  personal.play(!stop&&s.scene===9,s.speed/100);
  canvas.style.filter='brightness('+s.brightness+'%) contrast('+s.contrast+'%)';
  meter.textContent='Paused';
  if(document.hidden)return;
  if(stop||s.scene===9&&!personal.video){draw(s);return}
  const fps=Math.min(24,scenes[active]?.meta.fps||18);
  last=frames=0;start=performance.now();
  meter.textContent='Playing';
  function tick(){
    if(document.hidden)return;
    const now=performance.now();
    if(last)time+=Math.min(200,now-last)*s.speed/100000;
    last=now;draw(s);frames++;
    if(now-start>=1000){
      meter.textContent=Math.round(frames*1000/(now-start))+' fps';
      start=now;frames=0;
    }
    timer=setTimeout(tick,Math.max(4,1000/fps-(performance.now()-now)));
  }
  tick();
}
