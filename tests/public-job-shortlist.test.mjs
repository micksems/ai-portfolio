import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshPublicJobs, SHORTLIST_TTL_MS } from '../src/lib/public-job-shortlist.mjs';
const now = Date.parse('2026-12-16T15:00:00.000Z');
const base = { id:'ashby:example:1', company:'Example', position:'AI Analyst', url:'https://jobs.ashbyhq.com/example/1', verifiedAt:new Date(now-60_000).toISOString() };
test('new independently discovered jobs appear without an archive row', () => {
  const out = freshPublicJobs({version:1,jobs:[{...base,privateNotes:'never render'}]}, now);
  assert.equal(out.length,1);
  assert.equal(out[0].position,'AI Analyst');
  assert.equal(out[0].privateNotes,undefined);
});
test('stale, future, and invalid timestamps do not count or show', () => {
  for (const verifiedAt of [new Date(now-SHORTLIST_TTL_MS).toISOString(),new Date(now+1).toISOString(),'recent','2026-13-22T00:00:00Z'])
    assert.deepEqual(freshPublicJobs({version:1,jobs:[{...base,verifiedAt}]},now),[]);
});
test('invalid, credentialed, personalized, and duplicate URLs are rejected', () => {
  const bad=['javascript:alert(1)','http://example.com/job','https://x:y@example.com/job','https://example.com/job?referral=123','https://example.com/job#private'];
  const out=freshPublicJobs({version:1,jobs:[base,{...base,id:'ashby:example:2'},...bad.map((url,i)=>({...base,url,id:'ashby:bad:'+i}))]},now);
  assert.equal(out.length,1);
  assert.deepEqual(freshPublicJobs({keys:['old:legacy:key']},now),[]);
});
