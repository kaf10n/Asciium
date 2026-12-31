import {paintScene} from './scene.js';
import {loadArt} from './catalog.js';
import {layout} from './framing.js';
import {GlyphAtlas} from './vendor/runtime/canvas.js';

// Only draw visible thumbnails. Keep one reusable raster surface and a bounded
// cache of small images, independent of the wallpaper's animation state.
const surface=document.createElement('canvas'), ctx=surface.getContext('2d',{alpha:false});
const small=document.createElement('canvas'), g=small.getContext('2d',{willReadFrequently:true});
const cache=new Map(),pending=new WeakMap(),queue=new Set();
const W=576,H=324;
small.width=W;small.height=H;
const asciiLooks=['ascii','dense','binary','classic'];
function miniature(look){
  // Redraw characters on a legible card-sized grid. Averaging the whole
  // wallpaper down to 180px would merge hundreds of glyphs into solid pixels.
  const cols=look==='dense'?89:69,rows=Math.round(cols*9/16/1.68);
  const chars=look==='binary'?' 0101100011':look==='dense'?' .i+txX8%M@':' .:-=+x*#%@';
  const data=g.getImageData(0,0,W,H).data;
  const dx=W/cols,dy=H/rows;
  g.fillStyle='rgba(6,8,15,.63)';g.fillRect(0,0,W,H);
  g.font='bold '+(dx*1.64)+'px Consolas,monospace';
  g.textAlign='center';g.textBaseline='middle';
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x0=Math.round(i*dx),x1=Math.round((i+1)*dx);
    const y0=Math.round(j*dy),y1=Math.round((j+1)*dy);
    let r=0,b=0,v=0,weight=0,peak=0,total=0;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const p=(y*W+x)*4,a=data[p],c=data[p+1],d=data[p+2];
      const l=.26*a+.59*c+.15*d;
      const w=l*l;
      r+=w*a;v+=w*c;b+=w*d;weight+=w;total+=l;peak=Math.max(peak,l);
    }
    const mean=total/((x1-x0)*(y1-y0));
    if(peak<32||!weight)continue;
    const light=Math.min(1,Math.max(0,(mean*.91+peak*.09-12)/109));
    const char=chars[Math.max(1,Math.round(10*Math.sqrt(light)))];
    const gain=Math.min(1.64,.49+light*3.4)/weight;
    g.fillStyle='rgb('+[r,v,b].map(x=>Math.min(255,Math.round(x*gain+6))).join(',')+')';
    g.fillText(char,(i+.5)*dx,(j+.51)*dy,dx);
  }
}
async function coverFrame(s){
  const id=s.scene;
  let art;
  if(id>=18){
    const {meta,create}=await loadArt(id);
    art={meta,frameAt:create()};
  }
  const d=layout(960,540,1,{...s,framing:'fit'},art?.meta);
  if(surface.width!==d.rw)surface.width=d.rw;
  if(surface.height!==d.rh)surface.height=d.rh;
  paintScene(ctx,s,1.55,{},art,new GlyphAtlas());
  g.fillStyle='#090c13';g.fillRect(0,0,W,H);
  g.imageSmoothingQuality='high';
  g.drawImage(surface,(W-d.w*.6)/2,(H-d.h*.6)/2,d.w*.6,d.h*.6);
  if(asciiLooks.includes(s.look))miniature(s.look);
  return new Promise((resolve,reject)=>small.toBlob(blob=>{
    if(blob)resolve(blob);else reject(Error('Thumbnail encoding failed'));
  },'image/webp',.96));
}
// Keep compressed blobs in the cache. Retire each URL on load or removal.
const urls=new WeakMap();
function release(img){
  const url=urls.get(img);
  if(url)URL.revokeObjectURL(url);
  urls.delete(img);
}
function show(img,blob){
  const url=URL.createObjectURL(blob);
  urls.set(img,url);
  img.onload=img.onerror=()=>release(img);
  img.src=url;img.dataset.ready='yes';
}
let busy=false;
async function drain(){
  if(busy)return;
  busy=true;
  while(queue.size&&!document.hidden){
    const img=queue.values().next().value;queue.delete(img);
    if(!img.isConnected||!img.getClientRects().length)continue;
    const {s,key}=pending.get(img);
    try{
      let blob=cache.get(key);
      if(!blob){
        blob=await coverFrame(s);
        if(cache.size>=60)cache.delete(cache.keys().next().value);
        if(s.scene!==9)cache.set(key,blob);
      }
      if(img.isConnected){show(img,blob);observer.unobserve(img)}
    }catch(e){console.error('Thumbnail failed',s.scene,e)}
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  busy=false;
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting){queue.delete(entry.target);continue}
    queue.add(entry.target);
  }
  drain();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drain()});
export function clearCovers(parent){
  for(const img of parent.querySelectorAll('img')){release(img);observer.unobserve(img);queue.delete(img)}
  parent.replaceChildren();
}
export function cover(item,s){
  const img=document.createElement('img');
  img.alt='';img.dataset.look=s.look;
  img.style.filter='brightness('+s.brightness+'%) contrast('+s.contrast+'%)';
  const key=[s.scene,s.look,s.palette,s.ink,s.density].join('/');
  item.append(img);
  if(s.scene!==9&&cache.has(key)){show(img,cache.get(key));return}
  if(s.scene===9)cache.delete(key);
  pending.set(img,{s,key});observer.observe(img);
}
