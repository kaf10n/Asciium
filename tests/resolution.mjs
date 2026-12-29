import assert from 'node:assert/strict';
for(const name of ['moonlit-sea','train-at-dusk','meteor-shower','black-hole','spiral-galaxy']){
 const {default:create,meta}=await import('../vendor/pieces/'+name+'.js');
 for(const scale of [1,2,3]){
  const factor=scale/(name==='meteor-shower'?2:1);
  const make=create(scale);
  const initial=make(0);
  for(const frame of [initial,make(1.38),make(8.1)]){
   for(const field of ['text','color']){
    const rows=frame[field].split('\n');
    assert.equal(rows.length,meta.rows*factor);
    assert(rows.every(row=>row.length===meta.cols*factor),name);
   }
   for(const c of new Set(frame.color.replace(/\s/g,'')))assert.ok(meta.palette[c],name+' unknown ink '+c);
  }
  assert.notDeepEqual(initial,make(1.7));
 }
 console.log(name,'passed');
}