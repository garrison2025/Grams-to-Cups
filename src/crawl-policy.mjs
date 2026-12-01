// REP checks for the site's ASCII routes. Match specific crawler groups
// ahead of the wildcard, merge repeated groups and prefer Allow on a tie.
// This evaluates robots.txt, not CDN bot identity or IP-based enforcement.
export const searchBots=['Googlebot','bingbot','OAI-SearchBot','Claude-SearchBot','PerplexityBot'];
export function robotsAllows(text,agent,path){
 const groups=[];let group=null,hasRules=false;
 for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const line=raw.split('#')[0].trim(),m=line.match(/^([^:]+):\s*(.*)$/);
  if(!m)continue;
  const key=m[1].trim().toLowerCase(),value=m[2].trim();
  if(key==='user-agent'){
   if(!group||hasRules){group={agents:[],rules:[]};groups.push(group);hasRules=false;}
   if(value)group.agents.push(value.toLowerCase());
  }else if(group&&(key==='allow'||key==='disallow')){
   hasRules=true;
   if(value)group.rules.push({allow:key==='allow',pattern:value});
  }
 }
 const token=agent.toLowerCase();
 const scores=groups.map(g=>Math.max(-1,...g.agents.map(a=>a==='*'?0:token.startsWith(a)?a.length:-1)));
 const best=Math.max(-1,...scores);if(best<0)return true;
 const rules=groups.flatMap((g,i)=>scores[i]===best?g.rules:[]);
 let winner=null;
 for(const rule of rules){
  const p=rule.pattern,anchored=p.endsWith('$'),literal=anchored?p.slice(0,-1):p;
  const regex='^'+literal.split('*').map(x=>x.replace(/[.*+?^\u0024{}()|[\]\\]/g,'\\$&')).join('.*')+(anchored?'$':'');
  if(!new RegExp(regex).test(path))continue;
  const len=literal.length;
  if(!winner||len>winner.len||(len===winner.len&&rule.allow))winner={...rule,len};
 }
 return winner?.allow??true;
}
