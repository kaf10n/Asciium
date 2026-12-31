import assert from 'node:assert/strict';
import {landscape,drawPlate} from '../plates.js';
import {nocturnes} from '../nocturnes.js';
import meteor from '../vendor/pieces/meteor-shower.js';
for(const [id,[title]] of nocturnes.entries()){
 const frame=landscape(id,0);
 assert.equal(frame.length,320*180);
 assert.ok(frame.every(c=>c<12));
 assert.deepEqual(frame,landscape(id,0));
 assert.notDeepEqual(frame,landscape(id,1.5));
 console.log(title,'pixel motion passed');
}
for(const size of [1,2,3]){
 const rows=meteor(size)(0).text.split('\n');
 assert.equal(rows.length,36*size);
 assert.equal(rows[0].length,104*size);
}

// Identical live frames need no raster work. New palettes and sizes must repaint.
const view={canvas:{width:1280,height:720},save(){},restore(){},fillRect(){},calls:0,fillText(){this.calls++}};
const state={live:true},settings={look:'dense',density:100,palette:'native'};
const draw=()=>drawPlate(view,1,0,settings,'#dddddd',.5,state);
draw();assert.ok(view.calls>0);
view.calls=0;draw();assert.equal(view.calls,0);
settings.palette='mono';draw();assert.ok(view.calls>0);
view.calls=0;view.canvas.width=1440;draw();assert.ok(view.calls>0);
