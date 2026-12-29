import {checkFile,checkDimensions} from './media-checks.js';
// Store one media file locally. Nothing is sent to a server.
const sample=document.createElement('canvas');
const pixels=sample.getContext('2d',{willReadFrequently:true});
let source,url;
export function store(action,file){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('asciium-media',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('slot');
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      const tx=db.transaction('slot',action==='get'?'readonly':'readwrite');
      const slot=tx.objectStore('slot');
      const req=action==='put'?slot.put(file,1):slot[action](1);
      tx.oncomplete=()=>{db.close();resolve(req.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
export const personal={
  get ready(){return !!source},
  get video(){return source instanceof HTMLVideoElement},
  clear(){source?.pause?.();if(url)URL.revokeObjectURL(url);source=url=null},
  async load(file){
    await checkFile(file);
    const video=file.type.startsWith('video');
    const el=document.createElement(video?'video':'img'),u=URL.createObjectURL(file);
    el.muted=true;el.loop=true;el.playsInline=true;
    try{
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>finish(Error('Media took too long to load.')),15000);
        function finish(err){
          clearTimeout(timer);el.onloadedmetadata=el.onloadeddata=el.onload=el.onerror=null;
          if(err)reject(err);else resolve();
        }
        function check(ready){
          try{
            checkDimensions(video?el.videoWidth:el.naturalWidth,video?el.videoHeight:el.naturalHeight);
            if(ready)finish();
          }catch(err){finish(err)}
        }
        if(video)el.onloadedmetadata=()=>check(false);
        el[video?'onloadeddata':'onload']=()=>check(true);
        el.onerror=()=>finish(Error('This browser could not decode that file.'));
        el.src=u;
      });
    }catch(e){el.removeAttribute('src');if(video)el.load();URL.revokeObjectURL(u);throw e}
    this.clear();url=u;source=el;
  },
  play(on,speed){
    if(!this.video)return;
    source.playbackRate=speed;
    if(on)source.play().catch(()=>{});else source.pause();
  },
  draw(ctx,s,ink){
    if(!source)return;
    const w=ctx.canvas.width,h=ctx.canvas.height;
    const step=Math.max(5,w/140,h/200)*100/s.density;
    const cols=Math.ceil(w/step),rows=Math.ceil(h/step/1.75);
    if(sample.width!==cols||sample.height!==rows){sample.width=cols;sample.height=rows}
    const iw=source.videoWidth||source.naturalWidth,ih=source.videoHeight||source.naturalHeight;
    const ratio=Math.max(w/iw,h/ih),sw=w/ratio,sh=h/ratio;
    pixels.clearRect(0,0,cols,rows);
    pixels.drawImage(source,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,cols,rows);
    const data=pixels.getImageData(0,0,cols,rows).data;
    const chars={binary:' 01',dots:' .•●',dense:' .:;i1tfLCG08#%@'}[s.look]||' .:-=+*#%@';
    ctx.font=step*1.65+'px monospace';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=4*(j*cols+i),r=data[k],g=data[k+1],b=data[k+2];
      const v=(r*.21+g*.72+b*.07)/256;
      ctx.fillStyle=s.palette==='native'?'rgb('+r+','+g+','+b+')':ink;
      ctx.fillText(chars[Math.floor(v*chars.length)],i*step,(j+.85)*step*1.75);
    }
  }
};
