import assert from 'node:assert/strict';
import {validateSettings,readBackup} from '../settings.js';
const names=['Sea'],defaults={scene:0,added:[],favs:[],clockStyle:'matrix',searchStyle:'studio',placement:'lower'};
const backup=settings=>readBackup(new Blob([JSON.stringify({asciium:2,settings})]),defaults,names);
assert.deepEqual(await backup({scene:0}),defaults);
for(const clockStyle of ['matrix','swiss','led']){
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
console.log('36 style combinations, legacy settings and invalid values passed.');
