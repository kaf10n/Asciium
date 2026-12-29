import assert from 'node:assert/strict';
import {catalogue,loadArt} from '../catalog.js';
import {featured,starter,ranked,originals,styleName,styleFor,recommended} from '../selection.js';
import {layout,artRatio} from '../framing.js';
const ids=[...originals,...catalogue.map(e=>e.id)];
assert.equal(new Set(ids).size,725);
assert.equal(new Set(featured).size,8);
assert.equal(featured.filter(id=>originals.includes(id)).length,4);
assert.ok(originals.includes(starter));
assert.deepEqual(ranked(ids,[]).slice(0,8),featured);
assert.deepEqual(ranked([0,1,11,13],[13,1,13,42]),[13,1,11,0]);
assert.equal(styleName({look:'auto',styles:{}},16),'Dense ASCII');
assert.equal(styleName({look:'auto',styles:{16:'original'}},16),'Pixel art');
for(const id of [5,6,7,12,16,17]){
  assert.equal(recommended(id),'Dense ASCII');
  assert.equal(styleFor({look:'auto',styles:{[id]:'ascii'}},id).look,'ascii');
}
assert.equal(recommended(8),'ASCII');
assert.equal(recommended(11),'Pixel art');
const auto=layout(1920,987,1,{scene:11,framing:'auto'});
assert.equal(auto.w,1920);assert.equal(auto.h,1080);assert.equal(auto.fit,false);
assert.equal(layout(1920,987,1,{scene:11,framing:'fit'}).fit,true);
assert.equal(layout(3440,1440,1,{scene:11,framing:'auto'}).fit,true);
assert.equal(layout(3440,1440,1,{scene:11,framing:'fill'}).fit,false);
assert.equal(layout(1920,987,1,{scene:606,framing:'auto'},{category:'screens',cols:160,rows:50}).fit,true);
const sizes=[[1920,987],[1366,657],[1536,768],[1366,768],[1920,1080],[1920,1200],[2560,1440],[3440,1440],[3840,2160]];
for(const scene of ids){
  const meta=scene>=18?(await loadArt(scene)).meta:null;
  for(const [w,h] of sizes){
    const d=layout(w,h,1,{scene,framing:'auto'},meta);
    if(d.fit)assert.ok(d.w<=w+.01&&d.h<=h+.01);
    else{
      assert.ok(d.w>=w-.01&&d.h>=h-.01);
      assert.ok(w*h/(d.w*d.h)>=.85-1e-6);
    }
    const fit=layout(w,h,1,{scene,framing:'fit'},meta);
    assert.ok(fit.w<=w+.01&&fit.h<=h+.01);
    assert.ok(d.rw>0&&d.rh>0&&d.rw<=3840&&d.rh<=2160);
    if(scene!==8)assert.ok(Math.abs(d.w/d.h-artRatio(meta))<.00001);
    assert.ok(Math.abs(d.w-w)<.01||Math.abs(d.h-h)<.01);
  }
}
console.log('Discover order, styles and '+ids.length*sizes.length+' desktop layouts passed.');
