// This is an admission filter. The browser's decoder still has to accept the content.
export function checkDimensions(width,height){
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    width>8192||height>8192||width*height>33554432)
    throw Error('Choose media up to 8192 pixels per side and 32 megapixels.');
}
export async function checkFile(file){
  if(!(file instanceof Blob)||file.size<12||file.size>20*1024*1024)
    throw Error('Choose an image or video up to 20 MB.');
  const data=new Uint8Array(await file.slice(0,64).arrayBuffer());
  const matches=(offset,...values)=>values.every((v,i)=>data[offset+i]===v);
  const label=(offset,n)=>String.fromCharCode(...data.slice(offset,offset+n));
  const view=new DataView(data.buffer);
  switch(file.type){
    case 'image/png':
      if(data.length>=33&&matches(0,137,80,78,71,13,10,26,10)&&view.getUint32(8)===13&&label(12,4)==='IHDR'){
        checkDimensions(view.getUint32(16),view.getUint32(20));return;
      }
      break;
    case 'image/jpeg':
      if(matches(0,255,216,255))return;
      break;
    case 'image/webp':
      if(label(0,4)==='RIFF'&&label(8,4)==='WEBP'&&['VP8 ','VP8L','VP8X'].includes(label(12,4)))return;
      break;
    case 'video/mp4':
      if(label(4,4)==='ftyp'&&view.getUint32(0)>=16&&view.getUint32(0)<=file.size)return;
      break;
    case 'video/webm':
      if(matches(0,26,69,223,163)&&label(4,60).includes('webm'))return;
      break;
  }
  throw Error('File type mismatch. Choose a valid PNG, JPEG, WebP, MP4 or WebM.');
}
