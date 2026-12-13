import {test} from 'node:test';import assert from 'node:assert/strict';import {pageEvidence,liveEvidence} from '../scripts/seo-live-evidence.mjs';
const origin='https://gramstocupscalculator.com',routes=Array.from({length:62},(_,i)=>i?'/tool-'+i+'/':'/');
const rows=new Map(routes.map(p=>[p,pageEvidence(p,{status:200,url:origin+p,headers:new Headers()},'<title>Tool</title><h1>Tool</h1><meta name="robots" content="index,follow"><link rel="canonical" href="'+origin+p+'">')]));
const locations=routes.map(p=>origin+p);
test('complete approved scope only',()=>{assert.equal(liveEvidence(origin,rows,locations).status,'PASS');assert.equal(liveEvidence(origin,new Map(),locations).status,'PARTIAL');});
test('preview or incomplete sitemap cannot form passing baseline',()=>{assert.equal(liveEvidence('https://preview.example.org',rows,locations).status,'PARTIAL');assert.equal(liveEvidence(origin,rows,locations.slice(1)).status,'PARTIAL');});
test('noindex header invalidates baseline',()=>{const changed=new Map(rows);changed.set('/',{...rows.get('/'),robots_meta:['noindex']});assert.equal(liveEvidence(origin,changed,locations).status,'PARTIAL');});
