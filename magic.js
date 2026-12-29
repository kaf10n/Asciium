import {cellRatio} from './framing.js';
import {paint,frameFor} from './vendor/runtime/canvas.js';
import {letters} from './letters.js';

// Retain the native aspect ratio of text diagrams. Landscape pieces are square-cell art.
export function drawMagic(ctx,art,time,s,ink,atlas){
  const {meta,frameAt}=art;
  const {width:w,height:h}=ctx.canvas;
  const raw=frameAt(time);
  const square=meta.cell==='square',mono=s.palette!=='native';
  if(square&&['ascii','binary','dense'].includes(s.look)&&raw.color)return letters(ctx,raw,meta,s,ink);
  const aspect=cellRatio(meta);
  const cw=Math.min(w/meta.cols,h/(meta.rows*aspect)),ch=cw*aspect;
  const look={...meta.dots,look:s.look,mono,ink,lift:!square};
  const {frame,mode}=frameFor(raw,meta.palette,meta,look);
  paint(ctx,frame,mode==='text'&&mono?null:meta.palette,{
    ...look,mode,cw,ch,atlas,dpr:1,noStamp:true,
    x:(w-meta.cols*cw)/2,y:(h-meta.rows*ch)/2,
    density:(meta.dots?.density||1.31)*s.density/100
  });
}
