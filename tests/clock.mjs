import assert from 'node:assert/strict';
import {faceData} from '../home.js';
import {validateSettings,readBackup} from '../settings.js';
const defaults={scene:0,added:[],favs:[],clockStyle:'matrix',searchStyle:'studio'};
const kept={...defaults,scene:1,favs:[1],searchStyle:'compact'};
for(const clockStyle of ['vesper','thorn','relic','dial']){
  const settings={...kept,clockStyle};
  assert.deepEqual(validateSettings(settings,defaults,['Sea','Train']),kept);
  assert.deepEqual(await readBackup(new Blob([JSON.stringify({asciium:2,settings})]),defaults,['Sea','Train']),kept);
}
for(const style of ['matrix','led','swiss']){
  const shape=t=>faceData(style,t);
  const digits=Array.from('0123456789',n=>shape(n).paths[0].d);
  assert.equal(new Set(digits).size,10);
  assert.equal(shape('11:11').box,shape('00:00').box);
  assert.equal(shape('23:59:59').box,shape('00:00:00').box);
  for(const {d} of shape('23:59:59').paths)assert.ok(d.startsWith('M')&&!/NaN|undefined/.test(d));
}
console.log('Clock migration and tabular digits passed.');
