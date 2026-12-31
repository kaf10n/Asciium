import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {outside,tabIndexFor,moveShortcut} from '../layout-controls.js';
import {readout} from '../home.js';

const r={left:12.5,top:20.25,right:90.5,bottom:610.75};
for(const [x,y] of [[12,30],[90.5,30],[20,20],[20,610.75]])assert.ok(outside(r,x,y));
for(const [x,y] of [[12.5,20.25],[90,610]])assert.ok(!outside(r,x,y));
assert.equal(tabIndexFor('ArrowLeft',0,4),3);
assert.equal(tabIndexFor('ArrowRight',3,4),0);
assert.equal(tabIndexFor('Home',2,4),0);
assert.equal(tabIndexFor('End',1,4),3);
assert.equal(tabIndexFor('Enter',1,4),undefined);
const a={name:'One',url:'https://one.example/'},b={name:'Two',url:'https://two.example/'};
const items=[a,b];
assert.equal(moveShortcut(items,1,0,0),1);
assert.deepEqual(items,[b,a]);
assert.equal(moveShortcut(items,0,1,0),1);
assert.equal(moveShortcut(items,0,-1,-1),-1);
assert.equal(moveShortcut(items,1,2,1),1);
assert.deepEqual(items,[a,b]);
for(const locale of ['bn-BD','en-US','de-DE','ja-JP']){
  const now=new Date(2027,0,1,0,0,5),face=readout(now,true,true,locale);
  assert.equal(face.digits,'12:00:05');
  assert.equal(face.date,now.toLocaleDateString(locale,{day:'2-digit',month:'short',year:'numeric'}));
  assert.equal(face.weekday,now.toLocaleDateString(locale,{weekday:'long'}));
}
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.ok(html.lastIndexOf('rel="stylesheet"')<html.indexOf('<script'));
for(const id of ['gallery','discover','edit','prefs']){
  assert.ok(html.includes('role="tab" aria-controls="'+id+'"'));
  assert.ok(html.includes('role="tabpanel" aria-labelledby="tab-'+id+'"'));
}
assert.equal((html.match(/aria-selected="true"/g)||[]).length,1);
console.log('UI boundaries, tab navigation, shortcut editing and local dates passed.');
