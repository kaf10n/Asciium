// Nocturnes. Each cell holds a printable ASCII character and an ink colour.
// The same character grid drives the extension, thumbnails and video.
export const nocturnes=[
  ['The Ashen Watch','Dark fantasy',32],
  ['Chapel of Thorns','Dark fantasy',80],
  ['Ember Oath','Dark fantasy',80],
  ['Willowmere','Cottage',121],
  ['First Snow','Cottage',50],
  ['Rings of Iona','Space',103],
  ['The Last Relay','Space',45]
];
const W=160,H=50,{sin,cos,hypot,abs,floor,round,min,max}=Math;
const random=(i,j=0)=>{const n=sin(i*276.9+j*119.3)*13753;return n-floor(n)};
const accents=[
  ['#0c0b17','#664962','#946682','#cea99d','#fe794c','#ffe9ad'],
  ['#080c18','#35476d','#586996','#adcbec','#c899ff','#ffe9c9'],
  ['#0b0d19','#514562','#866568','#e4ae75','#ff6933','#ffedb7'],
  ['#061923','#1d5d62','#358378','#a4d6ae','#ffa55c','#fff5aa'],
  ['#0a1128','#2b4168','#6786b5','#bfddf2','#ffa255','#ffedcb'],
  ['#090918','#323463','#7773b0','#d1c7fc','#efa068','#fff2cc'],
  ['#060f1b','#234d69','#3583a5','#89d9de','#ff7958','#e5faff']
];
const sentinel=[
'        .-^-.        ',
'       /_|||_\\       ',
'       |=====|       ',
'       [--+--]       ',
'       |:|||:|       ',
'    ___.\\_V_/.___    ',
'   /+==/=====\\==+\\   ',
'  /___/|\\   /|\\___\\  ',
'  (===)| \\ / |(===)  ',
'  |:::||  V  ||:::|  ',
'  [===]\\_____/[===]  ',
'   |#|[==[+]==]|#|   ',
'   |_|/|:::::|\\|_|   ',
'  (___)|::|::|(___)  ',
'     /_|__|__|_\\     ',
'      [==] [==]      ',
'      /##| |##\\      ',
'     |===| |===|     ',
'     |:::| |:::|     ',
'     |:::| |:::|     ',
'    /___/   \\___\\    '
];
export function compose(id,t){
 const c=accents[id],cells=new Uint16Array(W*H);
 const dot=(x,y,ch,ink=3)=>{
  x=round(x);y=round(y);
  if(x>=0&&x<W&&y>=0&&y<H)cells[y*W+x]=ch===' '?0:ink*128+ch.charCodeAt(0);
 };
 function text(x,y,str,ink){for(let i=0;i<str.length;i++)dot(x+i,y,str[i],ink)}
 function scatter(n,drift,fall,symbol,ink){
  for(let j=0;j<n;j++){
    const x=(random(j,31)*W+drift*t+W+sin(t+j)*1.5)%W;
    const y=(random(j,69)*H+fall*t*(.6+random(j,58)))%H;
    dot(x,y,symbol[j%symbol.length],j%3?ink:2);
  }
 }
 function sky(n){
  for(let j=0;j<n;j++){
   const x=random(j,6)*W,y=random(j,8)*H,v=sin(t*1.3+j*5);
   dot(x,y,j%21===0&&v>.25?'+':j%9?'.':'*',v>.9?5:v>.1?3:1);
  }
 }
 function moon(cx,cy,r,phase=0,ink=5){
  for(let y=-r;y<=r;y++)for(let x=-2*r;x<=2*r;x++){
   const d=hypot(x/1.85,y);
   if(d<r&&(!phase||hypot(x/1.85+phase,y+1)>r))
     dot(cx+x,cy+y,d>r-.8?'+':random(x,y)>.8?'%':'@',ink);
   else if(d>=r&&d<r+3&&random(x,y)>.52+(d-r)*.15)dot(cx+x,cy+y,'.',2);
  }
 }
 function ridge(base,amp,ink){
  for(let x=0;x<W;x++){
   const y0=floor(base+amp*(sin(x*.079+ink)+.38*cos(x*.24)+.18*sin(x*.52))+random(x,7));
   for(let y=y0;y<H;y++)dot(x,y,y===y0?'^':random(x,y)>.43?' ':'.:/+'[floor(4*random(y,x))],ink);
  }
 }
 function pine(x,y,h,ink,snow=false){
  for(let j=0;j<h;j++){
   const a=floor(j*.48*(.68+.16*(j%3)));
   for(let u=-a;u<=a;u++){
    const rim=abs(u)===a;
    dot(x+u,y-h+j,u===0?'|':rim?(u<0?'/':'\\'):random(u,j)>.5?'#':'+',snow&&rim?3:ink);
   }
  }
 }
 function castle(x,y,h,w){
  for(let j=0;j<h;j++){
   const roof=j<w+2;
   const r=roof?min(w+1,j):w;
   for(let k=-r;k<=r;k++){
    const window=!roof&&j%4===1&&k%3===0;
    dot(x+k,y-h+j,window?'!':abs(k)===r?(roof?(k<0?'/':'\\'):'|'):roof?'#':random(k,j)>.45?':':' ',window?4:k<0?2:1);
   }
  }
  text(x,y-h-2,'|',3);text(x,y-h-1,'|~~',4);
 }
 function knight(x,y,dir){
  for(let j=5;j<20;j++){
   const length=floor(5+(j-4)*.85+2*sin(t*2+j*.44));
   for(let u=0;u<length;u++)dot(x+dir*u,y+j,u===length-1?'~':(u+j)%5===0?'/':'#',u===length-1?4:1);
  }
  sentinel.forEach((line,j)=>{
   for(let u=0;u<line.length;u++){
    const ch=line[u];if(ch===' '&&(u<6||u>14))continue;
    dot(x+u-10,y+j,ch,j===3?4:u<9?2:u===10?5:3);
   }
  });
  // A planted longsword and a long windblown horsehair crest.
  const sx=x-dir*7;
  text(sx-1,y+8,'(o)',5);text(sx,y+9,'!',4);text(sx-4,y+11,'--==+==--',5);
  for(let j=12;j<=20;j++)text(sx-1,y+j,j===20?' V ':'|+|',3);
  for(let j=0;j<15;j++){
   const yy=y-1-round(min(1,j/5)*(1.7*sin(j*.31+t*.8)+1.6));
   dot(x+dir*j,yy,'~',4);if(j<10)dot(x+dir*j,yy+1,'#',4);
  }
  dot(x,y-1,'|',4);
 }
 function flames(x,y){
  for(let j=0;j<7;j++)for(let u=-7;u<=7;u++){
   const f=abs(u+1.5*sin(j-t*4))+j*.85+random(u,floor(t*9)+j)*2;
   if(f<7)dot(x+u,y-j,f<3?'@':f<5?'#':'^',f<4?5:4);
  }
  text(x-7,y+1,'==\\====X====/==',3);
  for(let i=0;i<28;i++){
   const d=(t*4+random(i,3)*18)%18;
   dot(x+sin(i)*4+sin(d*.45)*2,y-3-d,d>12?'.':'+',d>9?2:4);
  }
 }
 function water(start){
  for(let y=start;y<H;y++)for(let x=0;x<W;x++){
   const i=(2*start-y-1)*W+max(0,min(W-1,x+round(3*sin(y*3+t*1.6)+sin(t+x*.5))));
   const v=cells[i]>>7,wave=sin(y*11+x*.3+t*2)+sin(y*7-x*.13+t);
   dot(x,y,v>=3&&wave>-.38?'=':wave>1.1?'~':wave>.52?'-':' ',v>=4?4:v===3?2:1);
  }
 }
 function cabin(cx,y,snow){
  for(let j=0;j<10;j++){
   const a=round(j*1.65);
   text(cx-a,y+j,'/'.repeat(a*2+1),snow?3:2);
   text(cx-a,y+j,'/'.repeat(2),snow?5:3);
   text(cx+a-1,y+j,'\\\\',snow?5:3);
  }
  for(let j=0;j<9;j++){
   text(cx-13,y+10+j,'|-------------------------|',2);
   text(cx-3,y+10+j,'|:::::|',1);
  }
  for(let side of [-9,9]){
    for(let j=0;j<4;j++)text(cx+side-2,y+12+j,j===2?'==+==':'##|##',j===2?4:5);
  }
  text(cx-2,y+5,'[+]',5);text(cx+1,y+15,'o',5);
  text(cx-16,y+9,'='.repeat(33),snow?3:2);
  for(let j=0;j<6;j++)text(cx+8,y+j,'|##|',2);
  for(let j=0;j<16;j++){
    const d=(t*2+j)%16;text(cx+9+d*.64+2*sin(d*.5+t),y-d-1,d>9?'..':')~',d>7?1:2);
  }
 }
 sky(id>=5?380:165);
 if(id===0){
  moon(122,13,10,0,4);
  ridge(31,5,1);ridge(39,4,2);
  for(const [x,h,w] of [[101,13,3],[110,18,4],[119,25,5],[126,17,4],[135,21,4],[143,12,3]])castle(x,36,h,w);
  for(let y=33;y<40;y++)text(94,y,'/##'.repeat(19),1);
  for(let j=0;j<8;j++)text(104+j*5+sin(t+j)*3,36+j,'--~~~~~-----',2);
  for(let i=0;i<13;i++)pine(i*5,47,7+floor(random(i)*13),1);
  knight(32,21,-1);
  for(let i=0;i<130;i++)dot(random(i)*W,42+random(i,2)*6,'/|^'[i%3],2);
  scatter(44,-1,2.3,'.*',4);
 }else if(id===1){
  moon(80,13,8,0,3);
  for(let x of [12,35,125,148]){
   for(let y=1;y<42;y++){
    const d=y<4||y>38?6:4;
    text(x-d,y,'|'.repeat(d*2+1),1);
    dot(x-d,y,'[',2);dot(x+d,y,']',2);dot(x,y,':',2);
   }
  }
  for(let k=0;k<3;k++)for(let x=35;x<=125;x++){
   const d=abs(x-80)/45;
   const y=1+round(34*(1-Math.sqrt(1-d**1.4)))+k*2;
   dot(x,y,k===1?'#':'*',k===1?2:3);
   if(x%4===0)for(let j=0;j<random(x)*13;j++)dot(x+sin(j),y+j,'|*~'[j%3],1);
  }
  for(let j=0;j<10;j++)text(56-j*5,39+j,'_'.repeat(49+10*j),j%2?1:2);
  for(let x of [20,27,45,51,109,115,133,140]){
   const y=34+floor(random(x)*5);text(x-1,y,'|#|',3);dot(x,y-1,sin(x+t*5)>0?'!':'*',5);
  }
  for(let j=0;j<18;j++)text(79,19+j,j<5?'|:|':j===17?' V ':'|+|',j<5?4:3);
  text(68,24,'<=======[{+O+}]=======>',5);
  text(78,18,'<+>',5);
  for(let j=0;j<5;j++)text(74-j,36+j,'#%'.repeat(6+j),2);
  scatter(72,1,1.7,'.+',4);
 }else if(id===2){
  moon(121,11,7,4);
  ridge(27,4,1);
  for(let i=0;i<34;i++)pine(i*5,39,round(8+abs(i-16)*1.2+random(i)*6),1);
  ridge(43,1,2);
  knight(48,20,-1);knight(112,20,1);
  flames(80,41);
  for(let i=0;i<90;i++)dot(random(i)*W,43+random(i,8)*5,'~',1);
 }else if(id===3||id===4){
  const snow=id===4,cx=snow?49:120;
  moon(snow?120:31,11,7,snow?0:-5);
  ridge(25,4,1);
  for(let j=0;j<26;j++)pine(j*7,36,9+floor(random(3,j)*14),1,snow);
  cabin(cx,17,snow);
  if(!snow){
   for(let j=0;j<24;j++)text(j*7,35,'/|^|/!|',2);
   water(36);
   for(let j=0;j<48;j++){
    const x=random(j,25)*W+sin(t+j)*2,y=26+random(j,1)*18+cos(j+t);
    if(sin(t*2+j)>.1)dot(x,y,'*',5);
   }
  }else{
   for(let j=0;j<14;j++){
    const x=cx+round(j*2+sin(j*.4)*8);
    text(x-j,36+j,'~'.repeat(j*2+2),j<5?3:2);
   }
   scatter(200,1.8,3.6,'..+.*',3);
  }
  for(let x of [2,11,150,159])pine(x,49,30+floor(12*random(x)),2,snow);
 }else if(id===5){
  // Tilted rings. Draw the far arc behind the planet and the near arc over it.
  const cx=101,cy=24;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const a=(x-cx)/1.85,b=y-cy,u=.96*a-.28*b,v=.28*a+.96*b;
   const ring=hypot(u,v*4),d=hypot(a,b);
   if(d<15){
    const z=Math.sqrt(225-d*d),light=(-a*.72-b*.45+z*.45)/15;
    const belt=sin(v*1.5+sin(u*.24+t*.4)*.6)+sin(v*3.5+t*.12);
    const shade=max(0,min(8,floor(light*6+2+belt*.6)));
    dot(x,y,' .:;=+*#@'[shade],shade>6?5:shade>4?3:shade>2?2:1);
   }
   if((d>=15||v>0)&&ring>18&&ring<33&&abs(ring-25)>1&&abs(ring-30)>.45){
    const shine=sin(Math.atan2(v*4,u)*7+t*.6)+random(x,y);
    dot(x,y,shine>.7?'=':shine>.1?'-':'.',ring<23?4:shine>.5?3:2);
   }
  }
  moon(25+4*sin(t*.2),14+2*cos(t*.2),3,2);
 }else{
  // Parabolic receiver and its triangular support.
  for(let x=0;x<W;x++){
   const y=round(36+(x-80)**2*.0017);
   for(let j=y;j<H;j++)dot(x,j,j===y?'=':random(x,j)>.6?'+':'.',j<y+2?3:1);
  }
  for(let j=0;j<15;j++){
   const d=round(j*.56);
   text(43-d,29+j,'/'.repeat(2),3);text(43+d,29+j,'\\\\',3);
   if(j%4===2)text(43-d,29+j,'='.repeat(d*2+1),2);
  }
  for(let i=-22;i<=22;i++){
    let x=43+i,y=round(29-i*i*.018+i*.18);
    text(x,y,'#',3);text(x,y+1,'+',2);
    dot(x,20+i*.18,'-',2);
  }
  for(let j=0;j<15;j++)dot(43+j*.53,28-j,'/',3);
  text(49,13,'[+]',4);
  for(let j=0;j<3;j++){
   const rad=3+(t*3+j*4)%12;
   for(let k=-8;k<=8;k++)dot(51+rad*1.8*cos(k*.08-.95),13+rad*sin(k*.08-.95),'.',rad>11?1:3);
  }
  for(let i=0;i<4;i++){
    const f=(t*.08+i*.27)%1;
    for(let j=0;j<10;j++)dot(144-f*65+j,4+f*26-j*.5,j===0?'*':'.',j===0?5:j<5?3:1);
  }
  moon(132,21,8,4);
 }
 return cells;
}
export function drawNocturne(ctx,id,t,s,ink){
 const cells=compose(id,t),w=ctx.canvas.width,h=ctx.canvas.height;
 const step=max(w/W,h/(H*1.8)),dy=step*1.8;
 const ox=(w-W*step)*nocturnes[id][2]/W,oy=(h-H*dy)*.5;
 const c=accents[id],native=s.palette==='native';
 ctx.fillStyle=native?c[0]:'#090c13';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.font='bold '+(step*1.58*(0.5+s.density/200))+'px monospace';ctx.textBaseline='middle';
 const alt={dots:' ..oO@',binary:' 01011',dense:' .+%#@'}[s.look];
 for(let i=0;i<cells.length;i++){
   if(!cells[i])continue;
   const x=ox+i%W*step,y=oy+(floor(i/W)+.5)*dy;
   if(x<-step||x>w||y<-dy||y>h+dy)continue;
   const level=cells[i]>>7;
   ctx.fillStyle=native?c[level]:ink;ctx.globalAlpha=native?1:level/5;
   ctx.fillText(alt?alt[level]:String.fromCharCode(cells[i]&127),x,y);
 }
 ctx.restore();
}
