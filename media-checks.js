// Parse only dimension-bearing metadata. Checks run before assigning a blob URL.
// Cap both input bytes and metadata iterations. Never recurse into arbitrary data.
export function checkDimensions(width,height){
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    width>8192||height>8192||width*height>33554432)
    throw Error('Choose media up to 8192 pixels per side and 32 megapixels.');
}
function requireHeader(ok){
  if(!ok)throw Error('Invalid or unsupported media header. Choose a PNG, JPEG, WebP, MP4 or WebM file.');
}
export async function checkFile(file){
  if(!(file instanceof Blob)||file.size<12||file.size>20*1024*1024)
    throw Error('Choose an image or video up to 20 MB.');
  const data=new Uint8Array(await file.arrayBuffer()),view=new DataView(data.buffer);
  const size=data.length,u16=i=>view.getUint16(i),u32=i=>view.getUint32(i);
  const text=(i,n=4)=>String.fromCharCode(...data.subarray(i,i+n));
  const le24=i=>data[i]+256*data[i+1]+65536*data[i+2];
  let budget=50000;
  function step(){requireHeader(--budget>=0)}
  function jpeg(){
    requireHeader(u16(0)===0xffd8);
    let p=2;
    while(p<size){
      step();requireHeader(data[p++]===255);
      while(data[p]===255)p++;
      const marker=data[p++];
      requireHeader(marker!==0xda&&marker!==0xd9&&p+2<=size);
      const length=u16(p);
      requireHeader(length>=2&&p+length<=size);
      if(marker>=0xc0&&marker<=0xcf&&![0xc4,0xc8,0xcc].includes(marker)){
        requireHeader(length>=8);
        return checkDimensions(u16(p+5),u16(p+3));
      }
      p+=length;
    }
    requireHeader(false);
  }
  function webp(){
    const end=view.getUint32(4,true)+8;
    requireHeader(text(0)==='RIFF'&&text(8)==='WEBP'&&end<=size);
    let image=false;
    function chunks(start,limit,frame){
      for(let i=start;i<limit;){
        step();requireHeader(i+8<=limit);
        const type=text(i),n=view.getUint32(i+4,true),p=i+8;
        requireHeader(p+n<=limit);
        if(type==='VP8X'){
          requireHeader(n>=10);
          checkDimensions(1+le24(p+4),1+le24(p+7));
        }else if(type==='VP8 '){
          requireHeader(n>=10&&le24(p+3)===0x2a019d);
          checkDimensions(view.getUint16(p+6,true)&16383,view.getUint16(p+8,true)&16383);
          image=true;
        }else if(type==='VP8L'){
          requireHeader(n>=5&&data[p]===47);
          const bits=view.getUint32(p+1,true);
          checkDimensions(1+(bits&16383),1+((bits>>>14)&16383));
          image=true;
        }else if(type==='ANMF'){
          requireHeader(!frame&&n>=16);
          checkDimensions(1+le24(p+6),1+le24(p+9));
          chunks(p+16,p+n,true);
        }
        i=p+n+(n&1);
      }
    }
    chunks(12,end,false);requireHeader(image);
  }
  function mp4(){
    requireHeader(text(4)==='ftyp'&&u32(0)>=16);
    function* boxes(start,end){
      for(let i=start;i<end;){
        step();requireHeader(i+8<=end);
        let n=u32(i),head=8;
        if(n===1){
          requireHeader(i+16<=end&&u32(i+8)===0);
          n=u32(i+12);head=16;
        }else if(!n)n=end-i;
        requireHeader(n>=head&&i+n<=end);
        yield {type:text(i+4),start:i+head,end:i+n};
        i+=n;
      }
    }
    function* children(box,name){
      for(const b of boxes(box.start,box.end))if(b.type===name)yield b;
    }
    let video=false;
    for(const movie of children({start:0,end:size},'moov')){
      for(const track of children(movie,'trak')){
        // tkhd dimensions are 16.16 fixed point. Audio tracks normally declare 0 x 0.
        for(const h of children(track,'tkhd')){
          requireHeader(data[h.start]<=1);
          const pos=h.start+(data[h.start]?88:76);
          requireHeader(pos+8<=h.end);
          const w=u32(pos),height=u32(pos+4);
          if(w||height)checkDimensions(Math.ceil(w/65536),Math.ceil(height/65536));
        }
        for(const media of children(track,'mdia')){
          const handler=children(media,'hdlr').next().value;
          requireHeader(handler&&handler.start+12<=handler.end);
          if(text(handler.start+8)!=='vide')continue;
          let found=false;
          for(const info of children(media,'minf'))
            for(const table of children(info,'stbl'))
              for(const desc of children(table,'stsd')){
                requireHeader(desc.start+8<=desc.end);
                let count=0;
                for(const entry of boxes(desc.start+8,desc.end)){
                  requireHeader(entry.start+28<=entry.end);
                  checkDimensions(u16(entry.start+24),u16(entry.start+26));
                  found=true;count++;
                }
                requireHeader(count===u32(desc.start+4));
              }
          requireHeader(found);video=true;
        }
      }
    }
    requireHeader(video);
  }
  function webm(){
    // EBML IDs retain the length bit. Sizes strip it and can denote an open segment.
    function vint(pos,end,id){
      let mask=128,n=1;
      while(mask&&!(data[pos]&mask)){mask>>=1;n++}
      requireHeader(mask&&pos+n<=end&&(!id||n<=4));
      let v=id?data[pos]:data[pos]-mask;
      let unknown=!id&&v===mask-1;
      for(let j=1;j<n;j++){
        v=v*256+data[pos+j];unknown=unknown&&data[pos+j]===255;
      }
      return [unknown?null:v,pos+n];
    }
    function* elements(start,end){
      while(start<end){
        step();
        const [id,next]=vint(start,end,true),[len,p]=vint(next,end,false);
        requireHeader(len!==null||id===0x18538067||id===0x1f43b675);
        const stop=len===null?end:p+len;
        requireHeader(stop<=end);
        yield {id,p,stop};
        start=stop;
      }
    }
    function integer({p,stop}){
      requireHeader(stop>p&&stop-p<=8);
      let value=0;
      while(p<stop)value=value*256+data[p++];
      return value;
    }
    let header=false,video=false;
    for(const top of elements(0,size)){
      if(top.id===0x1a45dfa3){
        for(const e of elements(top.p,top.stop))
          if(e.id===0x4282)header=e.stop-e.p===4&&text(e.p)==='webm';
      }
      if(top.id!==0x18538067)continue;
      requireHeader(header);
      for(const tracks of elements(top.p,top.stop)){
        if(tracks.id!==0x1654ae6b)continue;
        for(const entry of elements(tracks.p,tracks.stop)){
          if(entry.id!==0xae)continue;
          let isVideo=false,found=false;
          for(const part of elements(entry.p,entry.stop)){
            if(part.id===0x83)isVideo=integer(part)===1;
            if(part.id!==0xe0)continue;
            let w,h;
            for(const field of elements(part.p,part.stop)){
              if(field.id===0xb0){requireHeader(w===undefined);w=integer(field)}
              if(field.id===0xba){requireHeader(h===undefined);h=integer(field)}
            }
            checkDimensions(w,h);found=true;
          }
          if(isVideo){requireHeader(found);video=true}
        }
      }
    }
    requireHeader(video);
  }
  switch(file.type){
    case 'image/png':
      requireHeader(size>=33&&u32(0)===0x89504e47&&u32(4)===0x0d0a1a0a&&u32(8)===13&&text(12)==='IHDR');
      return checkDimensions(u32(16),u32(20));
    case 'image/jpeg':return jpeg();
    case 'image/webp':return webp();
    case 'video/mp4':return mp4();
    case 'video/webm':return webm();
    default:requireHeader(false);
  }
}
