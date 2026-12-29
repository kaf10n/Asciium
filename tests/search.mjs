import assert from 'node:assert/strict';
import {destination,web} from '../search.js';

assert.equal(destination('   '),null);
assert.equal(destination('github.com/kaf10n'), 'https://github.com/kaf10n');
assert.equal(destination('http://localhost:3000'), 'http://localhost:3000/');
assert.equal(destination('example.org:8080?q=7'), 'https://example.org:8080/?q=7');
for(const [name,base] of [['Google','https://www.google.com/search?q='],['Bing','https://www.bing.com/search?q='],['DuckDuckGo','https://duckduckgo.com/?q=']]){
  for(const query of ['বাংলা & moon','site:github.com','a+b = ?','javascript:alert(1)','data:text/html,x','ftp://example.org','https://me:pass@example.org']){
    assert.equal(web(query),undefined);
    assert.equal(destination(query,name),base+encodeURIComponent(query));
  }
}
console.log('Search routing passed.');
