// Nocturnes II. Integer scanlines keep the silhouettes crisp at any scale.
const {sin,cos,abs,min,max,round,floor,sqrt}=Math;
const palettes=[
 '090916 18142b 31213e 543151 88445a c36461 f59970 ffdf9c 771f37 c8373b ff6533 fff3ca',
 '05091a 0e1731 1a294c 274373 426798 7ca8d1 bbdaf2 f8fbff 493473 9965c7 ebad67 fff5c7',
 '070c19 101a30 1f2f48 384965 636589 9792ac e2c9ae ffe9c0 762037 c94133 ff832c fff3ad',
 '031320 082333 103840 19534e 2d7670 5ca687 a2d89c ffe3a0 693936 b45a37 ff9939 fff3af',
 '080f23 142542 253b5c 37537e 537ca4 88afd0 c5dded f2fcff 693d46 c37050 ffa94e fff1ae',
 '06051a 12102b 282054 44367b 7461b1 a99ce1 e4ceff fff3fa 964e75 d47883 ffc281 fff0cd',
 '040c1b 0c1b33 143151 245472 368b98 65c7bd b0ede1 fff6cb 632a4c bd4657 ff7355 fffacb'
].map(s=>s.split(' ').map(x=>'#'+x));
const rand=n=>{const a=sin(n*375.91+17)*4273.45;return a-floor(a)};
const W=320,H=180;
export function landscape(id,t){
 const a=new Uint8Array(W*H);
 function p(x,y,c){x=round(x);y=round(y);if(x>=0&&x<W&&y>=0&&y<H)a[y*W+x]=c}
 function rect(x,y,w,h,c){
  x=round(x);y=round(y);
  const l=max(0,x),r=min(W,x+round(w));
  if(l<r)for(let j=max(0,y);j<min(y+round(h),H);j++)a.fill(c,W*j+l,W*j+r);
 }
 function line(x,y,u,v,c){
  const n=max(1,round(max(abs(u-x),abs(v-y))));
  for(let k=0;k<=n;k++)p(x+(u-x)*k/n,y+(v-y)*k/n,c);
 }
 function poly(c,...xy){
  let lo=H,hi=0;
  for(let i=1;i<xy.length;i+=2){lo=min(lo,xy[i]);hi=max(hi,xy[i])}
  for(let y=round(lo);y<hi;y++){
   const xs=[];
   for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
    const b=xy[j+1],d=xy[i+1];
    if((b>y)!==(d>y))xs.push(round(xy[j]+(xy[i]-xy[j])*(y-b)/(d-b)));
   }
   xs.sort((x,y)=>x-y);
   for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,c);
  }
 }
 function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++){const d=round(w*sqrt(1-j*j/h/h));rect(x-d,y+j,d*2+1,1,c)}
 }
 function stars(n){
  for(let i=1;i<n;i++){
   const x=rand(i)*W,y=rand(i+769)*126,k=sin(t*1.4+i*31);
   if(i%29===0){rect(x-2,y,5,1,3);rect(x,y-2,1,5,3)}
   p(x,y,k>.85?7:k>0?4:2);
  }
 }
 function moon(x,y,r,c){
  oval(x,y,r+7,r+7,c-4);oval(x,y,r+3,r+3,c-3);oval(x,y,r,r,c);
  for(let i=1;i<60;i++){
   const d=rand(i)*r*.85;
   rect(x+d*cos(i),y+d*sin(i),1+rand(i)*r*.12,1,c-1);
  }
 }
 function ridge(y,h,c){
  for(let x=0;x<W;x++){
   const z=y+h*(abs(sin(x*.033+c*2))+.27*sin(x*.113)+.09*sin(x*.46))+.9*rand(x);
   rect(x,z,1,H,c);
  }
 }
 function tree(x,y,h,c,snow=false){
  rect(x,y-h,max(1,h/33),h,c);
  for(let j=3;j<h*.93;j++){
   const w=j*.22*(.6+.48*rand(j+x))*(.8+.19*sin(j*.51));
   const z=y-h+j;
   line(x,z,x-w,z+w*.56,c);line(x,z,x+w,z+w*.42,c);
   if(snow&&j%5===0)line(x-w,z+w*.56,x-w*.5,z+w*.25,c+2);
  }
 }
 function trees(y,h,c,n,snow=false){
  for(let i=0;i<n;i++)tree(round((i+rand(i))*W/n),y+round(sin(i)*4),round(h*(.42+.57*rand(i+c*57))),c,snow);
 }
 function sparks(x,y,n){
  for(let i=0;i<n;i++){
   const f=(rand(i)+t*.27)%1;
   p(x+sin(i*5+f*5)*(5+f*15)+f*9,y-f*54,f<.3?11:f<.6?10:9);
  }
 }
 function knight(x,y,d,kneel=false){
  const X=u=>x+d*u,Y=v=>y+v;
  const box=(u,v,w,h,c)=>rect(X(u)-(d<0?w-1:0),Y(v),w,h,c);
  const shape=(c,...z)=>poly(c,...z.map((v,i)=>i%2?Y(v):X(v)));
  const edge=(u,v,r,s,c)=>line(X(u),Y(v),X(r),Y(s),c);
  // Cloth is pinned at the clasp. The free edge trails behind the shoulders.
  for(let i=0;i<49;i++){
   const f=i/48,z=15+i*(kneel?.64:1),left=-9-f*(32+6*sin(t*2+f*5))+f*4*sin(i*.8+t);
   edge(left,z,1-f*5,z,8);
   edge(left,z,left+2+f*3,z,9);
   edge(-6-12*f+sin(f*7+t)*f,z,-4-9*f,z,0);
  }
  if(kneel){
   shape(0,-13,31,11,29,21,37,19,51,-23,51,-18,45,-10,44);
   shape(3,0,32,15,31,21,36,14,39,3,37);edge(13,31,21,35,10);
   box(14,39,5,10,2);box(14,48,10,3,1);
  }else{
   shape(0,-9,33,10,33,15,68,19,72,6,72,0,46,-6,70,-18,70,-14,64);
   shape(2,3,42,10,42,14,66,9,65);edge(11,47,14,65,5);
   box(4,49,9,4,1);edge(4,49,12,49,5);edge(-14,65,-10,48,3);
  }
  shape(1,-11,13,7,12,14,20,8,32,13,43,-12,42,-9,32,-15,19);
  shape(3,-4,17,10,15,12,21,5,31,-2,28);
  edge(10,15,12,22,6);edge(12,22,5,30,5);
  for(let i=0;i<3;i++)edge(-7,31+i*4,9,29+i*4,3);
  box(-9,32,19,3,0);box(3,32,4,3,10);
  shape(2,-16,22,-12,15,-5,13,1,17,0,23,-10,26);
  edge(-12,15,-5,13,5);edge(-5,13,1,17,6);edge(-15,22,-4,23,4);
  shape(1,-15,24,-6,23,-4,31,13,26,16,31,-7,38,-13,35);
  edge(-5,30,13,26,5);
  for(let j=0;j<4;j++)edge(-3+j*4,31-j,-1+j*4,35-j,3);
  // Visor and bevor in profile
  shape(1,-8,5,-5,0,3,-2,9,2,10,12,6,17,-5,13);
  shape(3,-6,4,-3,0,3,-1,8,2,8,6,-4,6);
  edge(-4,0,3,-2,5);edge(3,-2,9,2,7);edge(8,2,9,5,6);
  box(-2,6,13,3,0);box(4,7,6,1,10);
  shape(3,0,10,11,8,8,15,4,16);edge(11,8,8,15,6);
  for(let i=2;i<8;i+=2)box(i,10,1,4,1);
  for(let i=0;i<24;i++){
   const z=-3-5*sin(i*.17)+i*.19+sin(i*.36-t*2)*i*.1;
   box(-1-i,z,1,5-i*.17,8);box(-1-i,z,1,1,9);
  }
  // Sword
  const tip=kneel?51:73;
  box(17,20,2,15,4);box(16,19,4,3,10);box(8,33,20,2,10);
  box(16,35,4,tip-36,4);box(19,35,1,tip-36,7);box(17,36,1,tip-38,1);
  box(13,26,7,6,2);edge(13,26,19,26,6);
 }
 if(id===0){
  for(let y=0;y<136;y++)rect(0,y,W,1,min(5,floor(y/23)));
  stars(125);moon(242,63,44,7);
  for(let i=0;i<46;i++)rect((rand(i)*400+t*(1+i%3))%400-80,45+rand(i+121)*59,rand(i+45)*64,1+i%2,3+i%2);
  ridge(88,24,3);ridge(107,25,2);
  poly(1,161,142,207,95,253,88,273,105,320,122,320,180,160,180);
  for(const [x,y,w] of [[204,82,6],[218,66,7],[254,54,6],[240,44,8],[232,72,9],[268,88,5],[251,80,7],[210,90,9]]){
   rect(x-w,y,w*2,111-y,1);rect(x-w,y,2,108-y,3);
   poly(1,x-w-2,y,x,y-w*3,x+w+2,y);rect(x,y-w*3-6,1,12,1);
   for(let j=y+4;j<100;j+=9)for(let k=0;k<2;k++)rect(x-3+k*5,j,1,4,rand(x+j+k)>.5?10:3);
  }
  for(let i=0;i<8;i++){const x=116+i*8,y=58+sin(i*4+t)*6;line(x-3,y,x,y+2,1);line(x,y+2,x+3,y+sin(t*4+i)*2,1)}
  ridge(134,19,1);knight(65,76,1);
  poly(0,0,139,40,148,113,146,134,155,117,159,143,180,0,180);
  for(let i=0;i<140;i++){const x=rand(i)*115;line(x,149,x+rand(i)*7,149-rand(i+35)*9,0)}
  sparks(110,171,26);
 }else if(id===1){
  stars(120);moon(160,52,41,6);
  for(let i=0;i<16;i++){
   const u=cos(i*.393),v=sin(i*.393);
   line(160+u*10,52+v*10,160+u*41,52+v*41,3);
   oval(160+u*34,52+v*34,3,3,7);
  }
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const x=160+side*(64+j*49);
   rect(x-9,0,19,155,1);rect(x-6,0,3,149,3);rect(x+5,0,2,149,2);
   for(let i=0;i<7;i++)rect(x-12+i,137-i*2,25-2*i,3,2+i%2);
   for(let i=0;i<10;i++)line(x-side*(6+i),67,160+side*j*49,5+i,i%4?1:3);
  }
  for(let i=0;i<7;i++){rect(0,138+i*6,320,6,1);rect(111-17*i,138+i*6,98+34*i,1,4-i%3)}
  for(let i=0;i<27;i++){
   const x=rand(i)*320,y=123+rand(i+43)*28;
   rect(x,y,2,8,5);rect(x,y-3,2,3,10);p(x,y-3+sin(i+t*5),11);
  }
  poly(2,127,140,146,125,170,122,195,140);
  rect(154,71,13,55,1);rect(156,72,8,54,5);rect(160,72,4,54,7);rect(158,72,1,50,3);
  rect(157,39,7,31,1);rect(160,40,1,30,10);oval(160,38,5,5,1);oval(160,38,3,3,10);
  poly(1,130,78,134,66,185,66,191,78,179,72,141,72);
  rect(135,66,51,2,10);oval(160,69,6,6,1);oval(160,69,3,3,11);
  sparks(166,124,22);
 }else if(id===2){
  stars(176);moon(239,32,18,7);oval(232,27,17,17,0);
  ridge(61,38,2);trees(136,78,1,46);trees(150,118,0,16);
  rect(0,148,320,32,0);
  oval(160,152,83,14,1);oval(160,152,45,8,8);
  knight(95,101,1,true);knight(219,79,-1);
  for(let j=0;j<15;j++){
   const h=round(14+9*sin(t*5+j*3)+rand(j)*10),x=148+2*j;
   poly(9,x-5,151,x+sin(j+t*3)*6,149-h,x+5,151);
   poly(10,x-3,151,x+sin(j+t*3)*3,155-h*.8,x+3,151);
  }
  oval(160,148,10,5,11);sparks(160,144,52);
  for(let i=0;i<3;i++)line(144,152+i,177,149+i,0);
 }else if(id<5){
  const snow=id===4,x=snow?94:228,y=132;
  for(let j=0;j<130;j++)rect(0,j,W,1,1+floor(j/32));
  stars(130);moon(320-x,39,22,7);
  ridge(63,21,3);trees(113,70,2,50);trees(125,92,1,28);
  rect(0,122,320,58,snow?4:1);
  for(let i=0;i<190;i++)rect(rand(i)*320,123+rand(i+57)*57,rand(i+540)*19,1,snow?5:2);
  for(let i=0;i<14;i++){
   const f=(i/14+t*.07)%1;
   oval(x+30+f*24+sin(f*11-t)*5,62-f*60,round(2+6*f),4,f>.65?2:3);
  }
  rect(x+25,60,11,37,8);rect(x+23,58,15,4,0);
  rect(x-52,92,104,40,0);
  for(let j=0;j<9;j++)rect(x-50,96+j*4,100,3,8);
  poly(0,x-63,97,x-32,62,x+30,62,x+62,97);
  for(let j=0;j<7;j++)rect(x-30-j*4,62+4*j,61+8*j,4,snow?6-j%2:2+j%2);
  poly(8,x-41,99,x-10,60,x+21,99);
  for(let d of [-1,1])for(let i=0;i<6;i++)line(x-10,53+i,x-10+d*36,96+i,i<3?(snow?7:4):0);
  function windowAt(u,v,w,h){
   rect(u-3,v-3,w+6,h+6,0);rect(u-1,v-1,w+2,h+2,9);
   rect(u,v,w,h,10);rect(u,v+h*.5,w,h*.45,11);
   rect(u+w/2,v,1,h,8);rect(u,v+h*.45,w,1,8);
  }
  windowAt(x-15,79,10,10);windowAt(x-41,106,12,13);windowAt(x+20,104,22,15);
  rect(x-21,101,22,31,0);windowAt(x-17,105,13,13);p(x-4,124,10);
  rect(x-57,131,114,3,snow?6:0);
  if(snow){
   for(let j=0;j<47;j++)rect(x-20-j*.43+sin(j*.13)*9,134+j,21+j,1,j%5===0?3:2);
  }else{
   for(let j=135;j<180;j++)for(let i=0;i<320;i++){
    const u=round(i+sin(j*47+t*2)*3+sin(i*.2+j+t)*2);
    const c=a[(267-j)*320+max(0,min(319,u))];
    p(i,j,c>=9?(sin(j+t+i*.2)>.2?9:3):c>3?2:1);
   }
   for(let i=0;i<94;i++)rect(rand(i)*320+sin(t+i)*3,135+rand(i+215)*44,rand(i+412)*12,1,i%8?3:5);
  }
  for(const u of [6,28,301,319])tree(u,174,round(102+rand(u)*76),0,snow);
  for(let i=0;i<(snow?310:44);i++){
   const u=(rand(i)*320+sin(i+t)*3+320)%320,v=(rand(i+99)*180+t*(snow?8+rand(i)*9:1))%180;
   if(snow||sin(i+t*2)>.1)rect(u,v,1+i%2,1+i%2,snow?7:11);
  }
 }else if(id===5){
  stars(590);
  function rings(front){
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=x-190,v=y-88,q=(u*.93-v*.37),b=(v*.93+u*.37);
    if((b>0)!==front)continue;
    const r=sqrt(q*q+25*b*b);
    if(r<83||r>158||r>127&&r<135)continue;
    if(sin(r*2)+rand(x+y*320)>.04)p(x,y,r<93?10:r<118?5:r<138?9:3);
   }
  }
  rings(false);
  for(let i=-62;i<=62;i++)for(let j=-62;j<=62;j++){
   const r=i*i+j*j;
   if(r>62*62)continue;
   const z=sqrt(62*62-r),v=j*.93+i*.37+z*.23+sin(i*.1+t*.36)*1.6;
   const f=(-i*.85-j*.35+z*.25)/62;
   p(i+190,j+88,r>3740?5:max(1,min(7,floor(2+f*4+sin(v*.42)*.61+sin(v*1.7)*.33))));
  }
  rings(true);moon(46,48,12,6);oval(51,46,11,11,1);
  for(let i=0;i<4;i++){
   const f=(t*.1+i*.25)%1;
   p(190+143*cos(f*6.28),88-57*cos(f*6.28)+28*sin(f*6.28),11);
  }
 }else{
  for(let y=34;y<120;y++)rect(0,y,W,1,y<70?1:2);
  stars(590);moon(250,46,34,7);oval(238,39,33,33,1);
  for(let i=0;i<4;i++){
   const f=(t*.11+i*.25)%1;
   for(let j=0;j<38;j++)p(305-f*140+j,3+f*117-j*.8,j<3?7:j<15?4:2);
  }
  ridge(102,24,3);ridge(121,22,2);ridge(135,25,1);
  
  for(let i=0;i<18;i++)rect(130+rand(i)*71,143-i%5,1,2,i%4?5:10);
  for(let d of [-1,1]){
   for(let i=0;i<5;i++)line(84+i,92,84+d*25+i,150,0);
   for(let j=0;j<5;j++)line(84-d*j*5,95+j*10,84+d*(j+1)*5,105+j*10,0);
   line(84+d*48,78-d*23,64,38,3);
  }
  for(let i=-55;i<=55;i++){
   const y=76-i*.47;
   line(84+i,y,84+i,y+24*(1-i*i/3025),0);p(84+i,y,5);
  }
  line(84,97,64,38,3);rect(61,35,6,6,1);rect(62,34,4,3,sin(t*4)>0?10:8);
  ridge(148,10,0);
 }
 return a;
}
const surfaces=new WeakMap();
function surface(ctx){
 if(!surfaces.has(ctx)){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d'),image=g.createImageData(W,H);
  surfaces.set(ctx,{canvas,g,image});
 }
 return surfaces.get(ctx);
}
const tones=[0,.16,.29,.44,.59,.73,.89,1,.42,.63,.87,1];
const ramps={ascii:' .:+xZ#%WM@',dense:' .:+xX8%W@@',binary:' 0011010101',dots:' ...:ooOO@@'};
// The live canvas retains its last frame. Compare the small source raster
// and redraw only changed tiles plus a margin for glyphs crossing cell edges.
// Thumbnails and first frames always use the complete painting path.
function dirtyTiles(ctx,pixels,previous,cols,lines,dx,dy,scale,ox,oy){
 const across=Math.ceil(cols/12),down=Math.ceil(lines/8);
 const dirty=new Uint8Array(across*down);
 for(let n=0;n<pixels.length;n++){
  if(pixels[n]===previous[n])continue;
  const x=(n%W)/dx,y=floor(n/W)/dy;
  for(let j=max(0,floor((y-2)/8));j<=min(down-1,floor((y+2)/8));j++)
   for(let i=max(0,floor((x-3)/12));i<=min(across-1,floor((x+3)/12));i++)dirty[j*across+i]=1;
 }
 if(!dirty.includes(1))return false;
 if(!dirty.includes(0))return null;
 const paint=new Uint8Array(dirty.length);
 const clip=new Path2D();
 for(let j=0;j<down;j++)for(let i=0;i<across;i++){
  if(!dirty[j*across+i])continue;
  const left=i;
  while(i+1<across&&dirty[j*across+i+1])i++;
  const x=round(ox+left*12*dx*scale),y=round(oy+j*8*dy*scale);
  clip.rect(x,y,round(ox+(i+1)*12*dx*scale)-x,round(oy+(j+1)*8*dy*scale)-y);
  for(let row=max(0,j-1);row<=min(down-1,j+1);row++)
   paint.fill(1,row*across+max(0,left-1),row*across+min(across,i+2));
 }
 ctx.clip(clip);
 return {paint,across};
}
export function drawPlate(ctx,id,t,s,ink,focus,state){
 const pixels=landscape(id,t),w=ctx.canvas.width,h=ctx.canvas.height;
 const scale=max(w/W,h/H),ox=(w-W*scale)*focus,oy=(h-H*scale)/2;
 const rgb=ink.slice(1).match(/../g).map(v=>parseInt(v,16));
 const pal=s.palette==='native'?palettes[id]:tones.map(v=>'#'+rgb.map(k=>round(k*v).toString(16).padStart(2,'0')).join(''));
 ctx.save();
 if(s.look==='original'){
  if(state)state.plate=null;
  const {canvas,g,image}=surface(ctx);
  const lut=pal.map(c=>parseInt(c.slice(1),16));
  for(let i=0;i<pixels.length;i++){
   const n=lut[pixels[i]],j=i*4;
   image.data[j]=n>>16;image.data[j+1]=n>>8&255;image.data[j+2]=n&255;image.data[j+3]=255;
  }
  g.putImageData(image,0,0);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(canvas,ox,oy,W*scale,H*scale);ctx.restore();return;
 }
 const cols=round(min(320,max(100,(s.look==='dense'?280:212)*s.density/100)));
 const dx=W/cols,lines=round(H/(dx*1.77)),dy=H/lines;
 let tiles=null;
 if(state?.live){
  const key=[id,w,h,cols,s.look,s.palette,ink,focus].join('/');
  const last=state.plate;
  state.plate={key,pixels};
  if(last?.key===key&&min(w,h)>=320){
   tiles=dirtyTiles(ctx,pixels,last.pixels,cols,lines,dx,dy,scale,ox,oy);
   if(tiles===false){ctx.restore();return}
  }
 }
 const ramp=ramps[s.look]||ramps.ascii;
 const bright=pal.map(c=>'rgb('+c.slice(1).match(/../g).map(k=>min(255,round(parseInt(k,16)*1.44+21))).join(',')+')');
 ctx.fillStyle=pal[0];ctx.fillRect(0,0,w,h);
 ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='bold '+(dx*scale*1.65)+'px Consolas,monospace';
 // Preserve thin highlights and sample the direction of edges in each cell.
 const lum=(x,y)=>tones[pixels[min(H-1,max(0,y))*W+min(W-1,max(0,x))]];
 for(let j=0;j<lines;j++)for(let i=0;i<cols;i++){
  if(tiles&&!tiles.paint[floor(j/8)*tiles.across+floor(i/12)]){i+=11-i%12;continue}
  const x=floor(i*dx),y=floor(j*dy),u=ox+(i+.5)*dx*scale,v=oy+(j+.5)*dy*scale;
  if(u<-20||u>w+20||v<-20||v>h+20)continue;
  let sum=0,n=0,best=0;
  for(let yy=y;yy<min(H,floor((j+1)*dy));yy++)for(let xx=x;xx<floor((i+1)*dx);xx++){
   const k=pixels[yy*W+xx];sum+=tones[k];n++;
   if(tones[k]>tones[best])best=k;
  }
  if(!best)continue;
  const f=.65*sum/n+.35*tones[best];
  let ch=ramp[min(10,max(1,round(f*10+(rand(j*cols+i)-.5)*1.25)))];
  if(s.look==='ascii'){
   const a=lum(x+1,y)-lum(x-1,y),b=lum(x,y+2)-lum(x,y-1);
   if(f<.42&&tones[best]>.85)ch='*';
   else if(abs(a)+abs(b)>.37&&f<.76)ch=abs(a)>abs(b)*2?'|':abs(b)>abs(a)*2?'=':a*b>0?'/':'\\';
  }
  if(s.look==='ascii'||s.look==='dense'){
   ctx.fillStyle=pal[best];ctx.globalAlpha=.23;
   ctx.fillRect(round(u-dx*scale/2),round(v-dy*scale/2),round(u+dx*scale/2)-round(u-dx*scale/2),round(v+dy*scale/2)-round(v-dy*scale/2));
   ctx.globalAlpha=1;
  }
  ctx.fillStyle=bright[best];ctx.fillText(ch,u,v);
 }
 ctx.restore();
}
