import assert from 'node:assert/strict';
import {greetingFor} from '../home.js';
import {validateSettings,readBackup} from '../settings.js';

for(const [hour,period] of [[0,'night'],[4,'night'],[5,'morning'],[11,'morning'],[12,'afternoon'],[16,'afternoon'],[17,'evening'],[23,'evening']]){
  assert.equal(greetingFor(hour),'Good '+period);
}
const defaults={scene:0,favs:[],added:[],greeting:'',showGreeting:true};
const read=settings=>readBackup(new Blob([JSON.stringify({asciium:2,settings})]),defaults,['Sea']);
assert.deepEqual(await read({scene:0,greeting:'Hi'}),{...defaults,greeting:'Hi'});
assert.equal((await read({...defaults,showGreeting:false})).showGreeting,false);
assert.throws(()=>validateSettings({showGreeting:'no'},defaults,['Sea']));
console.log('Greeting boundaries and existing backups passed.');
