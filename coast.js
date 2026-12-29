// Last Light — a 320 x 180 indexed-colour landscape. Cache the sky and stonework.
export const width=320, height=180;
const W=width,H=height;
const {sin,cos,abs,floor,min,max,exp}=Math;
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const colours=[];
function add(h){return colours.push(typeof h==='string'?rgb(h):h)-1}
function mix(a,b,f){return a.map((v,i)=>Math.round(v+(b[i]-v)*f))}
function ramp(stops,n){
  const stopsRGB=stops.map(rgb), start=colours.length;
  for(let i=0;i<n;i++){
    const f=i/(n-1)*(stops.length-1),k=min(floor(f),stops.length-2);
    add(mix(stopsRGB[k],stopsRGB[k+1],f-k));
  }
  return start;
}
const sky=ramp(['0d1636','293363','79518a','cf6985','ff9567','ffcb83'],43);
const water=ramp(['09112a','1b2550','433967','92507c','ed8074','ffca83','fff2ae'],26);
const rock=add('10132a'),shade=add('202343'),slate=add('383257'),edge=add('77506a'),
  peach=add('ffb473'),sun=add('fff4bb'),brick=add('993a42'),rust=add('e76049'),
  ivory=add('ffe2b6'),cream=add('e3ac9c'),blue=add('756386'),dark=add('080e24'),
  hill=add('624467'),far=add('a35b78'),glint=add('ffe5bb');
const beam=colours.length;
for(let k=1;k<=3;k++)for(let i=0;i<43;i++)add(mix(colours[i],rgb('ffdb9c'),k*.13));
let seed=2049;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const base=new Uint8Array(W*H),pixels=base.slice(),land=base.slice(),stars=[];
function rect(a,x,y,w,h,c){
  for(let j=max(0,y);j<min(H,y+h);j++)a.fill(c,j*W+max(0,x),j*W+min(W,x+w));
}
for(let y=0;y<116;y++)for(let x=0;x<W;x++){
  const light=exp(-(((x-74)/72)**2+((y-107)/34)**2));
  base[y*W+x]=min(42,floor(y*.326+light*9+rand()*.47));
}
for(let i=0;i<105;i++)stars.push([floor(rand()*W),floor(rand()*64),rand()*6]);
for(let x=0;x<W;x++){
  const a=x-74;
  if(abs(a)<=15){
    const b=floor(Math.sqrt(234-a*a));
    for(let y=98-b;y<=98+b;y++)base[y*W+x]=y>107?peach:sun;
  }
}
// Wind-stretched clouds, in broken bands.
for(let i=0;i<23;i++){
  const x=floor(rand()*360)-30,y=22+floor(rand()*85),size=12+floor(rand()*50);
  for(let j=0;j<11;j++){
    const u=floor(rand()*size),v=floor(rand()*5);
    rect(base,x+u,y+v,4+floor(rand()*size*.52),1,max(0,floor(y*.33)+(v===4?4:-4)));
  }
}
for(let x=0;x<W;x++){
  const ridge=107+floor(4*sin(x*.041)+2*sin(x*.13)+sin(x*.3)+rand()*1.5);
  rect(base,x,ridge,1,116-ridge,far);
  const near=111+floor(3*sin(x*.073)+sin(x*.26)+rand()*1.5);
  if(x<61||x>117)rect(base,x,near,1,116-near,hill);
  if(rand()<.13&&x<208)base[115*W+x]=peach;
}
// The promontory is drawn in front of the water.
for(let x=159;x<W;x++){
  const top=floor(97+max(0,231-x)*.73+3*sin(.115*x)+sin(.48*x)+rand()*2);
  for(let y=top;y<H;y++){
    const v=sin(.34*x+.14*y)+.55*sin(x*.9+y*.28)+rand()*.45;
    land[y*W+x]=y-top<2?(x<257?edge:slate):v>1.43&&y<top+23?slate:v>.46?shade:rock;
  }
}
function box(...args){rect(land,...args)}
for(const [x,y,h] of [[296,99,23],[307,100,30],[286,99,14],[317,102,24],[217,111,12],[225,105,17],[205,120,11]]){
  for(let j=0;j<h;j++){
    const d=floor(j*.21*(.6+j%4*.15));
    box(x-d,y-h+j,d*2+1,1,rock);
  }
  box(x,y-h,1,h+6,rock);
}
// Keeper's cottage and lantern room.
box(264,89,20,13,shade);box(264,89,6,10,cream);
for(let j=0;j<6;j++)box(266-j,83+j,13+2*j,1,j===5?dark:brick);
box(277,80,2,6,rock);box(266,92,2,3,sun);box(273,92,3,3,peach);box(279,92,2,3,sun);
const lx=255,ly=45;
for(let y=52;y<100;y++){
  const d=5+floor((y-52)/12),stripe=y>=65&&y<=75;
  box(lx-d,y,d*2+1,1,stripe?brick:blue);
  box(lx-d,y,d+2,1,stripe?rust:cream);
  box(lx-d,y,3,1,stripe?peach:ivory);
}
for(let y of [57,69,81,92])box(254,y,2,4,shade);
box(245,97,21,3,rock);box(246,50,19,3,dark);box(247,50,10,1,peach);
box(249,41,13,9,rock);box(250,42,11,7,peach);box(252,43,7,5,sun);
for(let x of [251,259])box(x,42,1,7,brick);
for(let j=0;j<=5;j++)box(254-j,35+j,3+2*j,1,rock);
box(247,40,17,2,dark);box(255,30,1,6,dark);box(255,29,1,1,peach);
for(let x of [246,248,262,264])box(x,47,1,3,dark);
box(246,47,4,1,dark);box(261,47,4,1,dark);
const noise=Float32Array.from({length:W*H},()=>rand());
export function frame(t){
  pixels.set(base);
  for(const [x,y,phase] of stars)if(sin(phase+t*.9)>.25)pixels[y*W+x]=sin(phase+t*.9)>.96?ivory:blue;
  const direction=cos(t*.56), reach=abs(direction)*218;
  for(let d=6;d<reach;d++){
    const x=lx+(direction>0?d:-d);if(x<0||x>=W)break;
    const radius=2+d*.073;
    for(let y=floor(ly-radius);y<=ly+radius;y++){
      const i=y*W+x,v=roundLight((1-d/reach)*(1-abs(y-ly)/radius)*abs(direction));
      if(v&&pixels[i]<43)pixels[i]+=beam+43*(v-1);
    }
  }
  for(let y=116;y<H;y++){
    const depth=(y-116)/64;
    const ripple=sin(y*12+t*1.8)*depth*8+sin(y*8-t)*2;
    for(let x=0;x<W;x++){
      const i=y*W+x;
      const wave=sin(x*.18+y*7+t*1.6)+sin(x*.44-y*3-t*2)+sin(x*.085+y*17+t);
      const glow=max(0,1-abs(x-74-ripple)/(16+depth*21));
      const ink=10-10*depth+wave*1.6+noise[i]*1.5+glow*(8+wave*3)+(wave>2.3?4:0);
      pixels[i]=water+min(25,max(0,floor(ink)));
    }
  }
  for(let i=0;i<land.length;i++)if(land[i])pixels[i]=land[i];
  for(let n=0;n<4;n++){
    const x=floor(343-((t*6+n*13+170)%365)),y=floor(47+n*3+4*sin(n*3+t*.4));
    if(x<3||x>=W-3)continue;
    const wing=Math.round(sin(4*t+n));
    rect(pixels,x-1,y,3,1,shade);
    pixels[(y+wing)*W+x-2]=pixels[(y+wing)*W+x+2]=shade;
  }
  return pixels;
}
function roundLight(v){return Math.max(0,Math.round(v*3))}
export const palette=colours;

let surface,image;
const hex=palette.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));
const light=palette.map(([r,g,b])=>(r*.21+g*.72+b*.07)/256);
export function drawCoast(ctx,t,s,ink){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  const k=Math.max(w/W,h/H),x=(w-W*k)*.79,y=(h-H*k)*.47;
  const src=frame(t),native=s.palette==='native';
  if(s.look==='original'){
    if(!surface){
      surface=document.createElement('canvas');surface.width=W;surface.height=H;
      image=surface.getContext('2d').createImageData(W,H);
    }
    const tint=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16));
    const table=native?palette:light.map(v=>tint.map(c=>v*c));
    for(let i=0;i<src.length;i++){
      const c=table[src[i]],o=i*4;
      image.data[o]=c[0];image.data[o+1]=c[1];image.data[o+2]=c[2];image.data[o+3]=255;
    }
    surface.getContext('2d').putImageData(image,0,0);
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(surface,x,y,W*k,H*k);ctx.restore();
    return;
  }
  const chars={dense:' .:;i1tLCG08#%@',dots:' ·•●',binary:' 01'}[s.look]||' .:+=*#%@';
  const step=Math.max(2,(s.look==="dense"?1.15:1.53)*k)*100/s.density;
  ctx.save();ctx.font='bold '+step*1.6+'px monospace';ctx.textBaseline='top';
  for(let v=0;v<h;v+=step*1.55)for(let u=0;u<w;u+=step){
    const px=Math.min(W-1,floor((u-x)/k)),py=Math.min(H-1,floor((v-y)/k));
    let index=src[py*W+px];
    for(let j=1;j<=Math.min(H-py-1,floor(step*1.55/k));j++){
      const candidate=src[(py+j)*W+px];
      if(light[candidate]>light[index]+.18)index=candidate;
    }
    if(s.look==='ascii'&&ctx.fillRect){
      ctx.globalAlpha=.26;ctx.fillStyle=native?hex[index]:ink;
      if(!native)ctx.globalAlpha*=light[index];
      ctx.fillRect(u,v,step,step*1.55);ctx.globalAlpha=1;
    }
    ctx.fillStyle=native?hex[index]:ink;
    ctx.fillText(chars[floor(Math.sqrt(light[index])*chars.length)],u,v);
  }
  ctx.restore();
}
