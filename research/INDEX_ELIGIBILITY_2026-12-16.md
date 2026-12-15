# Index eligibility re-review — 2026-12-16

The production site has 81 existing static routes. Remove the historical index hold from 18 of 19 excluded URLs; retain the duplicate primary calculator at `/cooking/grams-to-cups/`, whose intent and internal links belong to `/`. The production sitemap is now 80 URLs. Preview and pages.dev protections remain. Index eligibility is not actual Google indexing or a ranking forecast. No new routes, formulas, or external services are introduced.

The original Semrush 2,300-row export remains partial; KD and missing sample matches guide priority, never by themselves cause noindex. Review of the held routes used the existing rendered functions, their cited reference pairs, direction/food-state differences, and the static content and link audits. Source: [King Arthur ingredient chart](https://www.kingarthurbaking.com/learn/ingredient-weight-chart), checked 2026-12-16; [flour measuring demonstration](https://www.kingarthurbaking.com/videos/baking-skills/how-to-measure-flour); [Google technical index eligibility](https://developers.google.com/search/docs/essentials/technical).

| Existing route (under `/cooking/`) | Disposition and separate utility |
|---|---|
| `grams-to-cups/` | Hold: duplicate homepage intent. |
| `grams-to-cups/1000-grams-to-cups/` | Index: distinct observed quantity (original KD37); 27-food comparison, practical cup combinations and weight differences. |
| `tablespoons-to-grams/` | Index: reverse ingredient-weight direction and per-ingredient values (original KD31). |
| `cups-to-fluid-ounces/` | Index: fixed US volume direction, 1 US cup = 8 US fl oz. |
| `fluid-ounces-to-cups/` | Index: reverse US volume direction, 8 US fl oz = 1 US cup. |
| `recipe-scaler/` | Index: multiplies original recipe quantities by serving ratio; reviews ambiguous lines. |
| `batch-converter/` | Index: distinct multiline mass/volume conversion with explicit food state, review flags, CSV; add static example. |
| `ingredients/whole-wheat-flour/` | Index: 113 g per US cup for source-specific whole wheat flour. |
| `ingredients/almond-flour/` | Index: toasted reference 96 g per US cup; source also lists ordinary almond flour at 96 g and meal at 84 g; explain distinction before tool. |
| `ingredients/coconut-flour/` | Index: 128 g per US cup; different flour/state. |
| `ingredients/gluten-free-flour/` | Index: 156 g per US cup for the specific all-purpose blend, not all gluten-free products. |
| `ingredients/brown-rice-cooked/` | Index: 170 g per US cup cooked, not raw rice. |
| `ingredients/maple-syrup/` | Index: 156 g per half cup; forward and reverse lookup. |
| `ingredients/olive-oil/` | Index: 50 g per quarter cup recipe reference, not generic oil density. |
| `ingredients/cornstarch/` | Index: 28 g per quarter cup. |
| `ingredients/pumpkin-puree/` | Index: 227 g per cup; purée only. |
| `ingredients/walnuts-chopped/` | Index: 113 g per cup chopped, not whole. |
| `ingredients/water/` | Index: explicitly distinguish 227 g per recipe cup from approx. 236.6 g physical capacity; lower SEO priority (original KD47). |
| `guides/measuring-flour/` | Index: practical dry-cup technique, scale, and directly cited source guide. |

The previously accepted 62-route live SEO evidence is immutable historical evidence; the next successful production smoke will report all 80 current routes. The advisory comparator may identify newly observed routes. Do not create a new accepted live baseline from a local build.
