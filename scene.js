import {layout} from './framing.js';
import {catalogue,loadArt} from './catalog.js';
import {drawMagic} from './magic.js';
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
for(const e of catalogue)if(e.id>=18)names[e.id]=e.name;
let extra=null,revision=0;
const live={live:true};
let active=-1, timer, time=0, last, frames, start;

// Original extra scene. A series of depth-scaled interference waves.
function tide(ctx,t,s){
  const {width:w,height:h}=ctx.canvas;
  const unit=Math.max(2,w/213,h/135)*100/s.density;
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
  const w=innerWidth,h=innerHeight;
  const meta=extra?.id===s.scene?extra.meta:null;
  const key=[w,h,devicePixelRatio,s.scene,s.framing,meta?.slug].join('/');
  if(key===layoutKey)return;
  layoutKey=key;
  const {w:width,h:height,rw,rh,fit}=layout(w,h,devicePixelRatio,s,meta);
  live.plate=null;
  if(canvas.width!==rw)canvas.width=rw;
  if(canvas.height!==rh)canvas.height=rh;
  canvas.style.width=width+'px';canvas.style.height=height+'px';
  const anchor=[.66,.5,.37,.5,.5,.5,.5,.5,.5,.5,.79][s.scene]??(nocturnes[s.scene-11]?.[2]??80)/160;
  canvas.style.left=(w/2+(fit?0:(w-width)*(anchor-.5)))+'px';
  // Leave headroom for high moons and spires. The lower foreground
  // can spare more space. Keep manual Fill and other scenes centered.
  const high=s.framing==='auto'&&[11,12,13,14,15,17].includes(s.scene);
  canvas.style.top=(high&&height>h?'calc(50% + '+((height-h)*.22)+'px)':'50%');
  ambient.hidden=!fit||Math.abs(w-width)+Math.abs(h-height)<1;
  canvas.style.setProperty('--ratio',String(width/height));
  document.body.classList.toggle('framed',fit);
}
// Downsample just the two UI regions together. No continuous readback loop.
let probe,nextSample=0,contrastFrame=0;
// Layout can settle after the paint, especially with a paused scene and an upper dock.
export function refreshContrast(){
  if(contrastFrame||document.hidden)return;
  contrastFrame=requestAnimationFrame(()=>{
    contrastFrame=0;
    if(!previous||document.hidden)return;
    nextSample=0;
    adaptContrast(previous);
  });
}
function adaptContrast(s){
  const now=performance.now();
  if(now<nextSample||(!s.showClock&&!s.showSearch))return;
  nextSample=now+2000;
  if(!probe){
    const surface=document.createElement('canvas');
    surface.width=24;surface.height=4;
    probe=surface.getContext('2d',{willReadFrequently:true});
  }
  const base=canvas.getBoundingClientRect();
  if(!base.width||!base.height)return;
  const x=canvas.width/base.width,y=canvas.height/base.height;
  const regions=[document.querySelector('#clock'),document.querySelector('#search')];
  probe.clearRect(0,0,24,4);
  regions.forEach((el,i)=>{
    const r=el.getBoundingClientRect();
    if(r.width&&r.height)probe.drawImage(canvas,(r.left-base.left)*x,(r.top-base.top)*y,r.width*x,r.height*y,12*i,0,12,4);
  });
  const data=probe.getImageData(0,0,24,4).data;
  regions.forEach((el,i)=>{
    let count=0;
    for(let row=0;row<4;row++)for(let col=0;col<12;col++){
      const k=4*(24*row+12*i+col);
      const luma=.213*data[k]+.715*data[k+1]+.072*data[k+2];
      if((luma*s.brightness/100-128)*s.contrast/100+128>118)count++;
    }
    if(i===0)el.style.setProperty('--shade',String(Math.min(1,count/10)));
    else el.classList.toggle('bright',count>=(el.classList.contains('bright')?4:7));
  });
}
function draw(s){
  paintScene(ctx,s,time,live,extra,atlas);
  adaptContrast(s);
  if(!ambient.hidden)glow.drawImage(canvas,0,0,48,27);
}
export function paintScene(ctx,s,time,state,extra,atlas){
  const canvas=ctx.canvas;
  if(state.id!==s.scene){state.id=s.scene;state.detail=0;state.make=null}
  const w=canvas.width,h=canvas.height;
  if(s.scene>=11&&s.scene<18&&s.look!=="classic")return drawPlate(ctx,s.scene-11,time,s,colour(s),nocturnes[s.scene-11][2]/160,state);
  state.plate=null;
  ctx.fillStyle='#090c13';ctx.fillRect(0,0,w,h);
  if(s.scene>=18)return drawMagic(ctx,extra,time,s,colour(s),atlas);

  if(s.scene>=11)return drawNocturne(ctx,s.scene-11,time,s,colour(s));
  if(s.scene===10)return drawCoast(ctx,time,s,colour(s));
  if(s.scene===8)return tide(ctx,time,s);
  if(s.scene===9)return personal.draw(ctx,s,colour(s));
  let {meta}=scenes[s.scene];
  const text=['ascii','dense','binary'].includes(s.look);
  if(meta.cell!=='square'){
    const detail=Math.max(1,Math.min(3,Math.round((s.look==='dense'?2.65:2)*s.density/100)));
    if(detail!==state.detail){state.detail=detail;state.make=scenes[s.scene].default(detail)}
    const base=s.scene===3?2:1;
    meta={...meta,cols:meta.cols*detail/base,rows:meta.rows*detail/base};
  }
  state.make??=scenes[s.scene].default();
  const raw=state.make(time);
  if(text)return letters(ctx,raw,meta,s,colour(s));
  const cw=w/meta.cols,ch=h/meta.rows;
  const look={...meta.dots,look:s.look,mono:s.palette!=='native',ink:colour(s),lift:meta.cell!=='square'};
  const {frame,mode}=frameFor(raw,meta.palette,meta,look);
  const pal=mode==="text"&&look.mono?null:meta.palette;
  look.density=(look.density||1.31)*s.density/100;
  paint(ctx,frame,pal,{...look,mode,noStamp:true,cw,ch,x:0,y:0,atlas,dpr:1});
}
canvas.addEventListener('contextrestored',()=>{
  live.plate=null;
  if(previous&&!document.hidden)draw(previous);
});
export function run(s,meter){
  clearTimeout(timer);
  const token=++revision;
  if(s.scene>=18&&extra?.id!==s.scene){
    personal.play(false,1);meter.textContent='Loading…';
    loadArt(s.scene).then(({meta,create})=>{
      if(token!==revision)return;
      extra={id:s.scene,meta,frameAt:create()};run(s,meter);
    }).catch(err=>{if(token===revision){meter.textContent='Scene unavailable';console.error(err)}});
    return;
  }
  if(s.scene<18)extra=null;
  // Every run (including placement, visibility and playback changes) samples its first frame.
  if(contrastFrame){cancelAnimationFrame(contrastFrame);contrastFrame=0}
  nextSample=0;
  resize(s);
  if(active!==s.scene){
    if(active>=0 && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      canvas.animate?.([{opacity:.45},{opacity:1}],{duration:210,easing:'ease-out'});
    }
    active=s.scene;time=0;

  }
  const stop=s.paused||document.hidden;
  personal.play(!stop&&s.scene===9,s.speed/100);
  canvas.style.filter='brightness('+s.brightness+'%) contrast('+s.contrast+'%)';
  meter.textContent='Paused';
  if(document.hidden)return;
  if(stop||s.scene===9&&!personal.video){draw(s);return}
  const fps=Math.min(24,extra?.meta.fps||scenes[active]?.meta.fps||18);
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
