import assert from 'node:assert/strict';
import {landscape} from '../plates.js';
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
