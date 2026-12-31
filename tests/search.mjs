import assert from 'node:assert/strict';
import {destination,web,searchDefault} from '../search.js';

assert.equal(destination('   '),null);
assert.equal(destination('github.com/kaf10n'), 'https://github.com/kaf10n');
assert.equal(destination('http://localhost:3000'), 'http://localhost:3000/');
assert.equal(destination('example.org:8080?q=7'), 'https://example.org:8080/?q=7');
{
  assert.equal(destination('https://example.org/reset?token=sample'),'https://example.org/reset?token=sample');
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
    assert.equal(destination(blocked),null);
  }
  for(const query of ['বাংলা & moon','person@example.org','site:github.com','a+b = ?']){
    assert.equal(web(query),undefined);
    const calls=[];
    await searchDefault(destination(query),{query:r=>calls.push(r)});
    assert.deepEqual(calls,[{text:query,disposition:'CURRENT_TAB'}]);
  }
}
console.log('Search routing passed.');
await assert.rejects(searchDefault(destination('sample'),{}));
await assert.rejects(searchDefault(destination('sample'),{query:async()=>{throw Error('unavailable')}}));

for(const wrapped of ['(example.org:8080/reset?token=sample)','[dev](localhost:3000/?token=sample)',
  '(example.org/admin)','see (example.org/admin)', '“example.org/admin”','[dev](127.0.0.1:3000/private)',
  '([::1]:3000/admin)','（example。org/admin）','example.org/reset?token=value in text',
  'example.org/admin)', 'see localhost:3000/private', 'example.org/reset#private in text']){
  assert.equal(destination(wrapped),null,wrapped);
}
for(const text of ['what is node.js/express?', 'what is node.js/express', 'বাংলা ভাষা','what is a browser?']){
  assert.deepEqual(destination(text),{text,disposition:'CURRENT_TAB'});
}
assert.equal(destination('example.org:8080/reset?token=sample'),'https://example.org:8080/reset?token=sample');
