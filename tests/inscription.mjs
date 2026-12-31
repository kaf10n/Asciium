import assert from 'node:assert/strict';
import {lettering} from '../inscription.js';
for(const face of ['vesper','thorn','relic']){
  const digits=lettering(face,'0123456789').parts.map(x=>x.d);
  assert.equal(new Set(digits).size,10);
  assert.ok(digits.every(d=>d.startsWith('M')&&!/NaN|undefined/.test(d)));
  for(const v of ['00:00','12:59','23:59:59','01:00:00']){
    const {width,parts}=lettering(face,v);
    assert.equal(width,v.length===5?192:304);
    parts.forEach(({divider,x,d},i)=>{
      assert.equal(divider,v[i]===':');
      assert.ok(x>=0&&x<width);
      if(!divider)assert.equal(d,digits[Number(v[i])]);
    });
  }
}
console.log('Clock glyphs and stable digit positions passed.');
