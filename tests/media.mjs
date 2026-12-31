import assert from 'node:assert/strict';
import {checkFile} from '../media-checks.js';
// Minimal headers only. Decoding is tested separately in the browser.
const bytes=(...parts)=>Buffer.concat(parts.map(x=>Buffer.from(x)));
const be=(n,len=4)=>{const b=Buffer.alloc(len);b.writeUIntBE(n,0,len);return b};
const le=(n,len=4)=>be(n,len).reverse();
const box=(name,...parts)=>{const data=bytes(...parts);return bytes(be(data.length+8),name,data)};
const chunk=(name,...parts)=>{const data=bytes(...parts);return bytes(name,le(data.length),data,Buffer.alloc(data.length%2))};
const riff=(...parts)=>chunk('RIFF','WEBP',...parts);
const vp8=(w,h)=>chunk('VP8 ',[0,0,0,157,1,42],le(w,2),le(h,2));
const el=(hex,...parts)=>{const data=bytes(...parts);return bytes(Buffer.from(hex,'hex'),[128+data.length],data)};
function mp4(w,h,cw=w,ch=h){
  const tkhd=box('tkhd',Buffer.alloc(76),be(w*65536),be(h*65536));
  const sample=box('avc1',Buffer.alloc(24),be(cw,2),be(ch,2));
  const table=box('stbl',box('stsd',be(0),be(1),sample));
  const mdia=box('mdia',box('hdlr',Buffer.alloc(8),'vide'),box('minf',table));
  return bytes(box('ftyp','isom',be(0)),box('moov',box('trak',tkhd,mdia)));
}
const fixtures=[
 ['image/jpeg',(w,h)=>bytes([255,216,255,224,0,3,1,255,194,0,11,8],be(h,2),be(w,2),[1,1,17,0])],
 ['image/webp',(w,h)=>riff(vp8(w,h))],
 ['image/webp',(w,h)=>riff(chunk('VP8L',[47],le((h-1)*16384+w-1)))],
 ['image/webp',(w,h)=>riff(chunk('VP8X',be(0),le(w-1,3),le(h-1,3)),vp8(10,10))],
 ['image/webp',(w,h)=>riff(chunk('ANMF',Buffer.alloc(16),vp8(w,h)))],
 ['video/mp4',mp4],['video/mp4',(w,h)=>mp4(640,480,w,h)],
 ['video/webm',(w,h)=>bytes(el('1a45dfa3',el('4282','webm')),
   el('18538067',el('1654ae6b',el('ae',el('83',[1]),el('e0',el('b0',be(w,2)),el('ba',be(h,2)))))))]
];
for(const [type,make] of fixtures){
  const check=buf=>checkFile(new Blob([buf],{type}));
  await check(make(640,480));
  for(const [w,h] of [[8193,1],[1,8193],[7000,5000]])await assert.rejects(check(make(w,h)),/8192/);
  await assert.rejects(check(make(640,480).subarray(0,-1)));
}
console.log('Media header and truncation checks passed');
