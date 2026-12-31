import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {validateSettings,readBackup} from '../settings.js';
import {checkFile,checkDimensions} from '../media-checks.js';
import {loadArt} from '../catalog.js';

const root=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,root),'utf8');
const manifest=JSON.parse(read('manifest.json'));
assert.equal(manifest.manifest_version,3);
assert.deepEqual(manifest.chrome_url_overrides,{newtab:'index.html'});
assert.deepEqual(manifest.permissions,['search']);
const allowed=['permissions','manifest_version','version','version_name','name','description','icons','chrome_url_overrides','content_security_policy'];
for(const key of Object.keys(manifest))assert.ok(allowed.includes(key),'Review extension capability '+key);
const policy=manifest.content_security_policy.extension_pages;
assert.deepEqual(policy.split(';').map(x=>x.trim()).filter(Boolean).sort(),[
  "default-src 'none'","script-src 'self'","style-src 'self'","connect-src 'none'",
  "img-src 'self' data: blob:","media-src blob:","object-src 'none'","frame-src 'none'",
  "frame-ancestors 'none'","form-action 'none'","base-uri 'none'",
  "require-trusted-types-for 'script'","trusted-types 'none'"
].sort());
for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.js'))){
  const src=read(file.replaceAll('\\','/'));
  assert.doesNotMatch(src,/\b(?:fetch|WebSocket|XMLHttpRequest|EventSource|sendBeacon|importScripts|eval|Function)\s*\(/,file);
  assert.doesNotMatch(src,/\.(?:innerHTML|outerHTML)\s*=|\.insertAdjacentHTML\(/,file);
  for(const [,target] of src.matchAll(/\bimport\s*\(([^)]*)\)/g)){
    assert.match(target,/^['"]\.\/vendor\/magic\/[a-z-]+\.js['"]$/,file);
  }
}
await assert.rejects(loadArt('unknown'));
const defaults={scene:11,added:[],pins:[],favs:[],styles:{},look:'auto',brightness:100,greeting:''};
const names=Array.from({length:726},(_,i)=>'theme'+i);
const validate=obj=>validateSettings(obj,defaults,names);
assert.deepEqual(validate(defaults),defaults);
for(const engine of ['Google','DuckDuckGo','Bing'])assert.deepEqual(validate({...defaults,engine}),defaults);
assert.doesNotMatch(read('index.html'),/data-engine|id="engine"/);
for(const v of [null,[],{engine:'unlisted'},{styles:[]},{styles:{11:'bad'}},{scene:800},
  {styles:{0:'classic'}},{pins:[9]},{favs:[411]},{added:[1]},{scene:18},{brightness:NaN},
  {greeting:'x'.repeat(33)},JSON.parse('{"__proto__":{}}')])assert.throws(()=>validate(v));
const exported={...defaults,scene:411,added:[411],styles:{411:'dense'},pins:[11,411]};
assert.deepEqual(await readBackup(new Blob([JSON.stringify({asciium:2,settings:exported})]),defaults,names),exported);
for(const backup of ['{}','{"asciium":2,"settings":[]}','x'.repeat(65537)])
  await assert.rejects(readBackup(new Blob([backup]),defaults,names));
checkDimensions(3840,2160);
for(const pair of [[0,0],[8193,1],[8192,8192]])assert.throws(()=>checkDimensions(...pair));
const icon=readFileSync(new URL('icons/128.png',root));
await checkFile(new Blob([icon],{type:'image/png'}));
for(const file of [new Blob([icon],{type:'image/webp'}),new Blob(['plain text only'],{type:'image/png'}),
  new Blob([icon],{type:'image/svg+xml'}),new Blob([new Uint8Array(20*1024*1024+1)],{type:'video/mp4'})])
  await assert.rejects(checkFile(file));
console.log('Permissions, policy, local code checks, imports and media passed.');
