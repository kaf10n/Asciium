// Uniform text cells, with local edge direction and a small amount of hue
// behind each character. Build a glyph sheet lazily to reuse each ink/glyph.
const cache=new WeakMap();
const ramps={ascii:' .:-=+x*#%@',dense:' .;:itX8%M@',binary:' 0101101001'};
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
function sheet(ctx,palette,cw,ch,ink){
 const width=Math.ceil(cw),height=Math.ceil(ch),key=width+'-'+height+ink;
 let data=cache.get(ctx);
 if(data?.key===key&&data.palette===palette)return data;
 const canvas=document.createElement('canvas');
 const across=Math.max(1,Math.floor(2048/width));
 canvas.width=across*width;canvas.height=height*8;
 const g=canvas.getContext('2d'),tiles=new Map(),colors={},tint=ink&&rgb(ink);
 const color=values=>'rgb('+values.map(c=>clamp(Math.round(c),0,255)).join(',')+')';
 for(const [k,c] of Object.entries(palette)){
   const src=rgb(c),l=(src[0]*.26+src[1]*.57+src[2]*.17)/255;
   const a=ink?tint.map(x=>x*Math.sqrt(l)):src;
   colors[k]={l,fg:color(a.map(v=>v*1.28+22)),bg:color(a.map((v,i)=>v*.24+[4,6,13][i]))};
 }
 function tile(k,char){
   const id=k+char;
   if(tiles.has(id))return tiles.get(id);
   const n=tiles.size,x=n%across*width,y=Math.floor(n/across)*height;
   if(y+height>canvas.height){
     const old=document.createElement('canvas');
     old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0);
     canvas.height*=2;g.drawImage(old,0,0);
   }
   g.fillStyle=colors[k].bg;g.fillRect(x,y,width,height);
   g.font='bold '+Math.min(width*1.65,height*1.06)+'px Consolas,monospace';
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=colors[k].fg;
   g.fillText(char,x+width*.5,y+height*.51,width);
   const result=[x,y];tiles.set(id,result);return result;
 }
 data={canvas,tile,colors,width,height,palette,key};
 cache.set(ctx,data);return data;
}

export function letters(ctx,frame,meta,s,ink){
 const {width:w,height:h}=ctx.canvas;
 const rows=frame.color.split('\n'),text=frame.text.split('\n');
 const cols=meta.cols,n=meta.rows,square=meta.cell==='square';
 const count=square?Math.round(cols*s.density/100*(s.look==='dense'?1.32:1)):cols;
 const lines=square?Math.max(1,Math.round(count*h/w/1.64)):n;
 const dx=w/count,dy=h/lines,source=sheet(ctx,meta.palette,dx,dy,s.palette==='native'?null:ink);
 const {tile,colors,canvas,width,height}=source;
 const level=(x,y)=>colors[rows[y]?.[x]]?.l||0;
 const ramp=ramps[s.look]||ramps.ascii;
 ctx.save();ctx.imageSmoothingEnabled=true;
 for(let j=0;j<lines;j++){
   const y=Math.floor(j*n/lines),end=Math.max(y+1,Math.floor((j+1)*n/lines));
   const top=Math.round(j*dy),bottom=Math.round((j+1)*dy);
   for(let i=0;i<count;i++){
     const x=Math.floor(i*cols/count),right=Math.max(x+1,Math.floor((i+1)*cols/count));
     let k=rows[y][x],l=level(x,y),v=l;
     if(square){
       let sum=0;
       for(let b=y;b<end;b++)for(let a=x;a<right;a++){
         const z=level(a,b);sum+=z;
         if(z>l){k=rows[b][a];l=z}
       }
       v=.6*sum/((end-y)*(right-x))+.4*l;
     }
     if(!colors[k])continue;
     const jitter=((Math.imul(i+1,73856093)^Math.imul(j+1,19349663))&255)/255-.5;
     let ch=ramp[clamp(Math.round(Math.pow(v,.71)*10+jitter*.92),v>.035?1:0,10)];
     if(s.look==='ascii'){
       const a=level(x+1,y)-level(x-1,y),b=level(x,y+1)-level(x,y-1);
       if('.*+·•'.includes(text[y][x])&&l>.46)ch=l>.79?'*':'+';
       else if(l>.7&&v<.51)ch='*';
       else if(v>.1&&v<.69&&Math.abs(a)+Math.abs(b)>.29)
         ch=Math.abs(a)>Math.abs(b)*2?'|':Math.abs(b)>Math.abs(a)*2?'=':a*b>0?'/':'\\';
       else if(s.scene===0&&y>n*.55&&v<.62)ch=v<.16?'.':v<.27?'-':v<.46?'~':'=';
     }
     const [sx,sy]=tile(k,ch),left=Math.round(i*dx);
     ctx.drawImage(canvas,sx,sy,width,height,left,top,Math.round((i+1)*dx)-left,bottom-top);
   }
 }
 ctx.restore();
}
