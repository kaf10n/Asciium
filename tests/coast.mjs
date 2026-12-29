import assert from 'node:assert/strict';
import {frame,palette,width,height,drawCoast} from '../coast.js';
const first=frame(0).slice();
assert.equal(first.length,width*height);
assert.notDeepEqual(frame(4),first);
assert.deepEqual(frame(0),first);
for(let t=0;t<16;t+=.25)assert(frame(t).every(i=>palette[i]));
let count=0;
const ctx={save(){},restore(){},fillText(char,x,y){
  assert(char && Number.isFinite(x+y));count++;
}};
for(const [width,height] of [[390,844],[1366,768],[1024,768],[2560,1080]]){
  ctx.canvas={width,height};
  for(const look of ['ascii','dense','dots','binary']){
    drawCoast(ctx,5,{look,palette:'native',density:100},'#ffffff');
  }
}
console.log('Last Light passed',count,'character placements');
