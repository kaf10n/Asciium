import assert from 'node:assert/strict';
import {catalogue,records,groups,loadArt} from '../catalog.js';
assert.equal(catalogue.length,716);
assert.equal(new Set(catalogue.map(x=>x.slug)).size,catalogue.length);
assert.equal(records.size,catalogue.length);
assert.equal(Object.keys(groups).length,23);
const errors=[];
for(const item of catalogue){
 try {
  assert.ok(groups[item.group]);
  if(item.id<8) continue;
  const {meta,create}=await loadArt(item.id);
  assert.equal(meta.slug,item.slug);
  const render=create();
  for(const t of [0,1.65]){
   const f=render(t);
   const raw=typeof f==='string'?f:f.text;
   assert.ok(typeof raw==='string'&&raw.length>0);
   assert.equal(raw.split('\n').length,meta.rows);
  }
 }catch(e){errors.push([item.slug,e.message.slice(0,70)])}
}
console.log('Checked',records.size,'records and',records.size-8,'new renderers. Failures',errors.length);
if(errors.length){console.error(errors.slice(0,15));process.exitCode=1}
