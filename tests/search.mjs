import assert from 'node:assert/strict';
import {destination,web} from '../search.js';

assert.equal(destination('   '),null);
assert.equal(destination('github.com/kaf10n'), 'https://github.com/kaf10n');
assert.equal(destination('http://localhost:3000'), 'http://localhost:3000/');
assert.equal(destination('example.org:8080?q=7'), 'https://example.org:8080/?q=7');
for(const [name,base] of [['Google','https://www.google.com/search?q='],['Bing','https://www.bing.com/search?q='],['DuckDuckGo','https://duckduckgo.com/?q=']]){
  assert.equal(destination('https://example.org/reset?token=sample',name),'https://example.org/reset?token=sample');
  for(const blocked of ['https://me:pass@example.org','http://me@example.org','me:pass@example.org',
    'javascript:alert(1)','data:text/html,x','file:///local','ftp://example.org','//me:pass@example.org',
    'shared https://demo:demo@example.org/','https://user:pass word@example.org',
    '(https://demo:demo@example.org)','"https://demo:demo@example.org"',
    '<https://demo:demo@example.org>','[x](https://demo:demo@example.org)',
    'see:https://demo:demo@example.org','[reset](https://example.com/reset?token=s3cr3t)',
    'hello\u200bhttps://demo:demo@example.org','x\u200bhttps://user:pass@example.org/path',
    '(https://example.com/reset?token=s3cr3t)','see:https://example.com/?token=s3cr3t',
    '(//demo@example.org)','hello\u2060htt\u200dps://example.com/reset?token=sample',
    '(example.org/reset?token=sample)','[demo](//example.org/reset?token=sample)']){
    assert.equal(destination(blocked,name),null);
  }
  for(const query of ['বাংলা & moon','person@example.org','site:github.com','a+b = ?']){
    assert.equal(web(query),undefined);
    assert.equal(destination(query,name),base+encodeURIComponent(query));
  }
}
console.log('Search routing passed.');
