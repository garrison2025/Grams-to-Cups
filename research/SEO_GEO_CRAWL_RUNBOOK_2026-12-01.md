# SEO / GEO production crawl acceptance

Production: https://gramstocupscalculator.com. Keep 81 routes / 62 index candidates. No paid service.

The live release workflow runs once a month (first day UTC) and can be run manually. It also runs against current production when the crawl-audit implementation is changed in a PR. It checks every manifest route against its expected index state, canonical and status, compares exact sitemap URLs and probes Googlebot, bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot. UA probes originate from GitHub Actions, not genuine verified crawler IPs; false blocks are possible and a pass is not proof of indexing or AI citations.

If real access is blocked: Cloudflare dashboard > site > AI Crawl Control > Crawlers, verify search crawlers are Allow, not Block or Charge. Inspect Security events for WAF, bot mitigation and challenges; prefer verified crawler identities/published IP ranges, do not blindly allow spoofable user agents or disable all security. Check managed robots.txt and content signals for search restrictions. Keep training policy separate from search. The source robots file explicitly allows search crawlers but cannot override edge blocking.

Search Console: verify ownership and sitemap, URL inspection and inclusion in Search generative AI features if the control is available; Bing Webmaster Tools: inspect URL and AI Performance reports. Search and citation outcomes are external, not guaranteed by this audit. No fabricated lastmod, reviews or FAQ schema. Training permission unchanged by this patch.
