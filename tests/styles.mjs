import assert from 'node:assert/strict';
import {angles} from '../home.js';
import {validateSettings,readBackup} from '../settings.js';
const now=new Date(2026,11,31,15,30,30);
assert.deepEqual(angles(now,true),{hours:105.25,minutes:183,sweep:180});
assert.deepEqual(angles(now,false),{hours:105,minutes:180,sweep:0});
const names=['Sea'],defaults={scene:0,added:[],favs:[],clockStyle:'matrix',searchStyle:'studio',placement:'lower'};
const backup=settings=>readBackup(new Blob([JSON.stringify({asciium:2,settings})]),defaults,names);
assert.deepEqual(await backup({scene:0}),defaults);
for(const clockStyle of ['vesper','thorn','relic','matrix','swiss','dial','led']){
  for(const searchStyle of ['studio','glass','terminal','compact']){
    for(const placement of ['upper','centre','lower']){
      const state={...defaults,clockStyle,searchStyle,placement};
      assert.deepEqual(await backup(state),state);
    }
  }
}
for(const k of ['placement','clockStyle','searchStyle']){
  assert.throws(()=>validateSettings({[k]:'bad'},defaults,names));
}
console.log('84 style combinations, legacy settings, invalid values and hand positions passed.');
