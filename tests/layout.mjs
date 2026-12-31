import assert from 'node:assert/strict';
import {validateSettings,shortcut} from '../settings.js';
const base={scene:0,favs:[],added:[],showShortcuts:false,shortcuts:[],placement:'lower'};
const check=s=>validateSettings(s,base,['Sea']);
assert.deepEqual(check({scene:0}),base);
const sample=shortcut(' Docs ','example.com/docs');
assert.deepEqual(sample,{name:'Docs',url:'https://example.com/docs'});
for(const placement of ['upper','centre','lower'].flatMap(y=>[y,y+'-left',y+'-right'])){
  const v={...base,placement,showShortcuts:true,shortcuts:[sample]};
  assert.deepEqual(check(v),{...v,placement:placement.split('-')[0]});
}
for(const url of ['javascript:alert(1)','https://name:password@example.com','about:blank','file:///tmp/x','bad url','data:text/plain,test']){
  assert.throws(()=>check({shortcuts:[{name:'test',url}]}));
}
for(const shortcuts of [null,[null],{},Array(7).fill(sample),[{...sample,name:''}]])assert.throws(()=>check({shortcuts}));
for(const placement of ['elsewhere','upper-left-right','left','middle-right'])assert.throws(()=>check({placement}));
console.log('Layout, legacy defaults, and shortcut validation passed');
