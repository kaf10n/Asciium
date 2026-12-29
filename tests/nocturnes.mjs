import assert from 'node:assert/strict';
import {compose,nocturnes} from '../nocturnes.js';
for(const [i,[name]] of nocturnes.entries()){
  const frame=compose(i,0);
  assert.equal(frame.length,160*50);
  assert.deepEqual(frame,compose(i,0));
  assert.notDeepEqual(frame,compose(i,1.75));
  for(const cell of frame){
    if(!cell)continue;
    assert.ok((cell&127)>=32&&(cell&127)<=126,name);
    assert.ok((cell>>7)>=1&&(cell>>7)<=5,name);
  }
  console.log(name,'passed');
}
