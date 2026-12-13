import {createHash} from 'node:crypto';
// Use the existing validated public HTTP responses, not a new crawl.
export function pageEvidence(route,response,html){
 const matches=re=>[...html.matchAll(re)].map(m=>m[1]);
 const schema=matches(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
 return {route,http_status:response.status,final_url:response.url,
  title:html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'',
  h1:matches(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi).map(s=>s.trim()),
  description:html.match(/<meta name="description" content="([^"]*)"/i)?.[1]||'',
  canonical:matches(/<link rel="canonical" href="([^"]*)"/gi),
  robots_meta:[...matches(/<meta name="(?:robots|googlebot)" content="([^"]*)"/gi),response.headers.get('x-robots-tag')||''].filter(Boolean),
  schema_count:schema.length,schema_sha256:createHash('sha256').update(JSON.stringify(schema)).digest('hex')};
}
export function liveEvidence(origin,pages,locations){
 const listed=new Set(locations),rows=[...pages.values()].map(p=>({...p,sitemap_listed:listed.has(origin+p.route)})).sort((a,b)=>a.route.localeCompare(b.route));
 const complete=origin==='https://gramstocupscalculator.com'&&locations.length===62&&listed.size===62&&rows.length===62&&rows.every(p=>p.http_status===200&&p.final_url===origin+p.route&&p.canonical.length===1&&p.canonical[0]===origin+p.route&&p.robots_meta.length&&!p.robots_meta.some(x=>/\bnoindex\b/i.test(x))&&p.sitemap_listed);
 return {kind:'seo-live',production:origin,status:complete?'PASS':'PARTIAL',pages:rows,scope:'Completed existing production smoke audit; all 62 approved URLs; deployment revision not established; not actual indexing'};
}
