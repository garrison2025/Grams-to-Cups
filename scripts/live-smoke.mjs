/**
 * One-shot live Cloudflare Pages smoke test. No external dependencies.
 * Usage:
 *   LIVE_SITE_URL=https://actual-host LIVE_EXPECT_INDEX=true npm run smoke:live
 *   LIVE_SITE_URL=https://preview-host LIVE_EXPECT_INDEX=false npm run smoke:live
 * Does not submit Search Console, change DNS or deploy.
 */
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {pageEvidence,liveEvidence} from './seo-live-evidence.mjs';
import {isIP} from 'node:net';
import {robotsAllows,searchBots} from '../src/crawl-policy.mjs';

const envUrl=(process.env.LIVE_SITE_URL||'').trim();
const expected=(process.env.LIVE_EXPECT_INDEX||'').trim();
if(!['true','false'].includes(expected))throw new Error('Set LIVE_EXPECT_INDEX=true (public production) or false (unindexed preview).');
if(!/^https:\/\/[a-z0-9.-]+$/i.test(envUrl.replace(/\/$/,'')))throw new Error('Set LIVE_SITE_URL to the exact HTTPS hostname, without a path, query or port.');
const origin=envUrl.replace(/\/$/,'');
const domain=new URL(origin).hostname.toLowerCase();
if(domain==='convertunits.cc'||domain.endsWith('.convertunits.cc'))
 throw new Error('This is not the independent Grams-to-Cups production hostname.');
if(isIP(domain)||domain==='example.com'||domain.endsWith('.example')||domain.endsWith('.test')||domain.endsWith('.invalid')||domain.endsWith('.internal')||domain.endsWith('.local')||domain==='localhost')throw new Error('Cannot smoke-test an IP address, placeholder or local domain.');
const approved=expected==='true';
const fetchText=async (pathname,userAgent='GramsAndCups-LiveReleaseCheck/1.0')=>{
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(origin+pathname,{redirect:'manual',signal:controller.signal,headers:{'user-agent':userAgent}});
  return {response,body:await response.text()};
 }finally{clearTimeout(timeout)}
};
const demand=(response,expectedStatus,where)=>{
 assert.equal(response.status,expectedStatus,where+' returned HTTP '+response.status+' instead of '+expectedStatus);
 if(response.status===200)assert.ok((response.headers.get('content-type')||'').length>0,'Missing content type on '+where);
};
const readMeta=(html,name)=>html.match(new RegExp('<meta name="'+name+'" content="([^"]+)"'))?.[1]||'';
const checks=[],seoPages=new Map();let seoLocations=[];
async function inspect(pathname,{indexed=null}={}){
 const {response,body}=await fetchText(pathname);
 demand(response,200,pathname);
 assert.match(body,/<!doctype html>/i,pathname+' is not an HTML page');
 assert.match(body,/<h1(?:\s|>)/,pathname+' has no H1');
 const shouldIndex=indexed===null?approved:indexed;
 assert.equal(readMeta(body,'robots'),shouldIndex?'index,follow':'noindex,follow',pathname+' robots mismatch');
 const canonical=body.match(/<link rel="canonical" href="([^"]+)"/)?.[1]||'';
 if(shouldIndex)assert.equal(canonical,origin+pathname,pathname+' canonical does not match the requested host');
 else assert.ok(!canonical,'Unexpected canonical on noindex page '+pathname);
 const xRobots=(response.headers.get('x-robots-tag')||'').toLowerCase();
 if(approved)assert.ok(!xRobots.includes('noindex'),'Response headers silently noindex the production site');
 else assert.ok(xRobots.includes('noindex'),'Preview should have X-Robots-Tag: noindex (Cloudflare Pages _headers)');
 assert.equal((response.headers.get('x-content-type-options')||'').toLowerCase(),'nosniff','Expected nosniff header on '+pathname);
 if(approved&&shouldIndex&&origin==='https://gramstocupscalculator.com')seoPages.set(pathname,pageEvidence(pathname,response,body));
 checks.push(pathname);
}
await inspect('/');
await inspect('/cooking/');
await inspect('/contact/');
await inspect('/cooking/ingredients/all-purpose-flour/');
await inspect('/cooking/grams-to-cups/100-grams-to-cups/');
await inspect('/cooking/grams-to-cups/',{indexed:false});
await inspect('/cooking/batch-converter/',{indexed:false});
await inspect('/cooking/grams-to-cups/1000-grams-to-cups/',{indexed:false});
for(const route of ['/cooking/tablespoons-to-grams/','/cooking/ingredients/almond-flour/','/cooking/ingredients/water/'])await inspect(route,{indexed:false});
for(const item of ['/assets/app.js','/assets/core.mjs','/assets/ingredients.json','/assets/styles.css','/favicon.svg']){
 const {response,body}=await fetchText(item);
 demand(response,200,item);
 assert.ok(body.length>150,'Missing or unexpectedly empty asset '+item);
 checks.push(item);
}
const {response:contactResponse,body:contactHtml}=await fetchText('/contact/');
demand(contactResponse,200,'/contact/');
assert.ok(/href="mailto:contact@gramstocupscalculator\.com"/.test(contactHtml)||/data-cfemail=/.test(contactHtml),'Public email contact link is missing (Cloudflare may obfuscate it)');
const {response:robotsResponse,body:robots}=await fetchText('/robots.txt');
demand(robotsResponse,200,'/robots.txt');
if(approved){
 assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'),'robots.txt sitemap host mismatch');
 const {response,body}=await fetchText('/sitemap.xml');
 demand(response,200,'/sitemap.xml');
 const locs=[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
 assert.equal(locs.length,62,'Production sitemap should contain 62 approved index URLs');
 assert.equal(new Set(locs).size,62,'Duplicate sitemap URLs');
 assert.ok(locs.every(x=>x.startsWith(origin+'/')),'Sitemap contains a different hostname');
 assert.ok(!locs.some(x=>['/cooking/grams-to-cups/','/cooking/batch-converter/','/cooking/tablespoons-to-grams/','/cooking/ingredients/almond-flour/','/cooking/ingredients/water/'].some(y=>x.endsWith(y))||x.includes('1000-grams-to-cups')),'Noindex pages leaked into sitemap');
 checks.push('/sitemap.xml');
 const {response:manifestResponse,body:manifestBody}=await fetchText('/site-manifest.json');
 demand(manifestResponse,200,'/site-manifest.json');
 const manifest=JSON.parse(manifestBody);
 assert.equal(manifest.origin,origin);
 assert.equal(manifest.publicIndex,true);
 assert.equal(manifest.pages.length,81);
 const candidates=manifest.pages.filter(p=>p.indexCandidate).map(p=>origin+p.url);
 assert.deepEqual([...locs].sort(),[...candidates].sort(),'Sitemap and manifest disagree');
 seoLocations=locs;
 // Limit concurrency, no high-rate traffic or paid API.
 for(let offset=0;offset<manifest.pages.length;offset+=4){
  await Promise.all(manifest.pages.slice(offset,offset+4).map(p=>inspect(p.url,{indexed:p.indexCandidate})));
 }
 const crawlerReport=[];
 for(const agent of searchBots){
  const botRobots=await fetchText('/robots.txt',agent);
  const allowed=botRobots.response.status===200&&manifest.pages.every(p=>robotsAllows(botRobots.body,agent,p.url));
  const probes=[];
  for(const route of ['/','/cooking/grams-to-cups/200-grams-to-cups/','/assets/app.js']){
   const {response,body}=await fetchText(route,agent);
   const html=!route.startsWith('/assets/');
   const valid=response.status===200&&!response.headers.get('cf-mitigated')&&
    (html?body.includes('<h1')&&readMeta(body,'robots')==='index,follow'&&body.includes('rel="canonical" href="'+origin+route+'"'):body.includes('renderCalculator'))&&
    !(response.headers.get('x-robots-tag')||'').toLowerCase().includes('noindex');
   probes.push({route,status:response.status,valid,robotsAllowed:robotsAllows(botRobots.body,agent,route)});
  }
  crawlerReport.push({agent,robotsStatus:botRobots.response.status,allowed,probes});
 }
 console.log('SEARCH CRAWLER UA PROBES (synthetic user agents, not verified crawler IPs)',JSON.stringify(crawlerReport));
 assert.ok(crawlerReport.every(x=>x.allowed&&x.probes.every(p=>p.valid&&p.robotsAllowed)),'Search crawler access check failed. Check Cloudflare AI Crawl Control, WAF and managed robots.txt; a UA probe alone does not prove genuine crawler access.');
}else{
 assert.ok(!robots.includes('Sitemap:'),'Unindexed preview should not advertise a sitemap');
 const {response}=await fetchText('/sitemap.xml');
 assert.equal(response.status,404,'Preview must not serve a sitemap');
}
const {response:missing}=await fetchText('/_grams_cups_nonexistent_404_probe_2026/');
assert.equal(missing.status,404,'Unknown routes must return HTTP 404, not soft-404 HTTP 200');
checks.push('404 response');
console.log('LIVE SMOKE PASSED',JSON.stringify({origin,mode:approved?'approved production':'private preview',checks}));

// Only the completed original smoke check can produce a candidate live baseline.
if(approved&&origin==='https://gramstocupscalculator.com'){
 try{await mkdir('qa-seo-drift',{recursive:true});await writeFile('qa-seo-drift/seo-live.json',JSON.stringify(liveEvidence(origin,seoPages,seoLocations),null,2)+'\n');}catch(e){console.warn('SEO evidence NOT_RUN: '+e.message);}
}
