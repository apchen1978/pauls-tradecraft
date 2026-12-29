# TradeRadar | 海外商機雷達

A bilingual, browser-only prototype for choosing which companies deserve research before the first order. All observations, inboxes and example domains are simulated. No live discovery, AI inference, verified buyer intent or automated outreach.

## Product checks before quoting

In either view, open the product-specific link on the green answer card. A worked example changes one buying condition, shows the calculation, and leaves the visitor with a question for the buyer. See [product-study.js](../public/prototype/trade-radar/product-study.js) and [its browser tests](../tests/radar-product-study.spec.js). The modal uses the existing artwork. It stores nothing and cannot modify rankings, scores, quotes, buyer approvals or trial inputs.

For each new product, name the units and measurement method, show the smallest change that affects a real action, and identify what still requires a sample, document or buyer confirmation. Keep both languages, test both views and check an edge case. Use the references below to check terminology. Dimensions, quantities and buying conditions in the exercises are illustrative and do not describe the photographed products or verified buyer requirements.

| Product | Decision and evidence boundary | Reference examples checked 2026-12-30 |
|---|---|---|
| UAE wallcoverings | Paul’s six example widths belong in channel discovery. Preserve the declared roll width. The exercise assumes the selected width is usable, gives drops across the wall, and excludes height, matching and waste. The separate ranking example models only 53 and 106 cm. | [52.5 cm](https://watts1874.co.uk/products/ravenna-wallpaper), [53 and 106 cm](https://rasch.de/eu/Guide/), [27 in / 68.6 cm](https://houstonwallpapering.com/product/rousseau-dove-wallpaper-by-cole-son/), [70 cm](https://cole-and-son.com/en-us/products/acacia-canopy-roll), [roll vs pattern width](https://edge.arte-international.com/media/3bcd24e6-9e80-4fcb-8243-05097f5b379c/Sapphire_DataSheet_WEB.pdf#page=1) |
| German curtains | Round up to whole panels first, then to whole packs. Treat fullness as a choice. Confirm drop and wash results separately. | [Single panel](https://jysk.de/vorhange/vorgefertigte-vorhange/schwere-vorhange/vorhang-roxen-1x140x245-beige), [pair, per-panel width and fullness](https://www.ikea.com/de/de/p/annakajsa-2-gardinenschals-abdunk-weiss-mit-gardinenband-80640909/) |
| US luggage | Compare each external dimension, including wheels and handles. Only height and expanded depth vary here. Check the relevant carrier and physical sizer before promising fit. | [One airline’s limit](https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html), [case vs overall sizes](https://travelpro.com/products/maxlite%C2%AE-air-v2-carry-on-hardside-spinner) |
| Backpack | Straight insertion checks width alone. Use a real device to test corners and zip travel. | [Separate compartment dimensions](https://www.thule.com/en-us/laptop-bags-sleeves/briefcases/thule-crossover-2-backpack-30l-_-3205258) |
| Folding bowl | Folded size informs the pack. Full cartons, colour splits and quantities are separate scenario assumptions, not a minimum order. | [Folded dimensions and materials](https://www.richell-shop.jp/c/pet/156033) |
| Umbrella | Measure packed length against the tray. The sleeve allowance is a sample assumption. | [Open diameter and closed length](https://bluntumbrellas.com/products/blunt-metro) |
| Insulated bottle | Confirm the agreed usable fill line with the actual lid. No certification or performance claims. | [Fill-line guidance](https://store.zojirushi.com/pages/additional-recipes/cold-buster-soothie) |
| Sockets | Drive and opening are distinct fields. Check each item in the set. | [3/8-inch drive with 10 mm opening](https://www.tekton.com/3-8-inch-drive-x-10-mm-shallow-6-point-socket-shd12110) |

## Try it

Run `npm run dev` and open `/prototype/trade-radar/?lang=en` or `?lang=zh`. Vite copies the directory from `public/prototype` to the same URL in the production build. GitHub Pages hosts static files. No homepage registration or change to flagship ordering.

1. In UAE wallpaper, compare Dune Meridian (92, one exhibitor profile) with Oriel Bay (75, two sources). Dune fits the target role better. Oriel has more supporting material. Check the breakdown and next step before committing time.
2. Change the buyer type to Importer, run again and see Oriel rise. Tick the exact-type box to remove alternatives. Clear the country for all sample markets. The limit applies after exclusions, deduplication and ranking, before the result-view filters.
3. Save candidates, switch to German curtains or US luggage and add a second market. Export the shortlist. Remove exclusions via Excluded → Restore. Clear demo data resets only this tool.
4. To explore missing data, inspect the unscored lead at the bottom. Search for ceramic tiles to find an otherwise out-of-category design studio.

The query accepts arbitrary product and country text. The mock index has five product presets. Products use comma-separated OR substring matches including localized aliases. Market is an exact name or alias. Optional employee band and strict role are hard constraints. Advanced terms match all, exclusions match any across name, domain, role, category, tags and channel. An empty result refers only to this sample. The four legacy presets have ten distinct companies plus a repeated www alias; a normal search rejects noise and collapses the duplicate. The fifth preset has two mixed-colour and volume route candidates in Japan.

## Boundaries and reuse

- Reuses the portfolio's local Geist font, light paper and green scorecard palette, static module layout, bilingual URL convention, CSP and existing test stack. No dependency, build configuration or shared scoring change.
- TradeRadar ranks a pool. Overseas Lead Discovery accepts an existing list for qualification, evidence gaps and a research brief. Its gate-based tiers are downstream decisions, not interchangeable with ranking points. The detail link opens its own-input mode with language only. `researchBrief` defines a minimal local candidate record without a recommendation or score. There is no import or transfer today.
- Commercial Decision Desk reviews one opportunity with a human decision. Trade Deal Desk compares RFQ quotes and unresolved evidence. Their datasets and workflows remain separate.
- Store only submitted criteria, saved IDs, first saved search context and local flags in `trade-radar.demo.v1`. The saved view recalculates against that context and current demo model. Excluding hides a company from favorites and shortlist until restored. No cloud sync. Do not enter confidential details.
- CSV exports the visible ordered subset, quotes all fields, prefixes potential formulas, and uses UTF-8 BOM and CRLF. Demo status travels with every row. Source references are illustrative text. No live contact links.

## Model and replaceable ports

`public/prototype/trade-radar/providers.js` exposes four async contracts. Inject replacements as the third argument of `discover(query, excludedIds, ports)` in `model.js`. The same ports resolve saved IDs. The mock UI validates stored IDs against its own catalogue. A new provider needs its own storage namespace and ID validator.

| Responsibility | Method | Return |
| --- | --- | --- |
| SearchProvider | search.find(query) | ordered list of matching opaque IDs |
| CompanyEnrichmentProvider | enrichment.company(id) | id, name, normalized domain or null, bilingual country and aliases, bilingual categories and tags, core flag, type, size, channel, sourcing signal, observation and entry point |
| ContactProvider | contacts.business(id) | shared role inbox or null |
| EvidenceProvider | evidence.sources(id) | array of bilingual labels with source references |

The mock uses trusted static fields. Never substitute arbitrary provider HTML. A real adapter must validate schema, normalize company identifiers, deduplicate sources, escape every displayed field and validate URLs. The in-memory fan-out suits a tiny local dataset only. Bound and batch remote requests on the server.

Weights are centralized in `model.js`. Supply a complete nonnegative override to `assess` to test another profile. Sum earned points, divide by active weight and round once to a 100-point scale. Unspecified target type or country removes that dimension. Missing data earns no confirmed points, shown as ? where appropriate. Missing role or unconfirmed category withholds the overall score.

| Factor | Weight | Demo rule |
| --- | ---: | --- |
| Product | 30 | direct or core alias 100%, adjacent tag 40% |
| Buyer type | 25 | exact target only |
| Market | 15 | exact market or alias |
| Channel | 15 | dealer/import buying desk 100%, plausible indirect channel 60%, retail only 20%, no sourcing signal 0% |
| Contact | 10 | shared role inbox present, deliverability unknown |
| Evidence | 5 | zero, one or two sample sources earn 0%, 50% or 100% |

Confidence is displayed separately as unknown, one source or two sources. This is coverage only. Every record remains pending verification. Scores of 80 and 50 are display bands, not conversion probabilities or approval thresholds. Dedupe normalizes case and leading www, falls back to ID for missing domains and keeps the first sample. Real subsidiaries and conflicting evidence need human review.

## V0.2 decision

Start with one authorized market and company-level discovery only. Measure unique companies that survive human review, duplicate rate, unresolved roles and cost per accepted candidate. Keep contacts out of the first pilot. Pricing observations are indicative, not quotes. No account, licence, purchase or API access is assumed.

| Candidate | Cost basis and fit | Rights and exposure |
| --- | --- | --- |
| [Brave Search API](https://brave.com/search/api/) | Prepaid usage. Budget by query count and token options. Broad web coverage, additional company resolution needed. Confirm current endpoint price before budgeting. | Commercial API terms. Storage rights require separate confirmation. Do not persist or export results without clearance. |
| [Apollo Company Search](https://docs.apollo.io/reference/organization-search) | Published rate of one credit per page of up to 100 companies. Confirm plan access and credit price. Structured company filters. | Commercial account and API terms. Confirm downstream display and CSV rights. No people search. |
| [Hunter](https://hunter.io/pricing) | Separate search and verification credits for data services. Incremental cost per selected domain. Defer until discovery quality is proven. | Commercial API terms. Restrict to permitted role addresses. Exclude personal data. |

For all three, permission for public redistribution, retention and secondary use is UNKNOWN. No provider integrated. Check the applicable contract, market-specific privacy obligations and deletion requirements with the owner before any live pilot.

Use a separate authenticated backend with server-held secrets, tenant isolation, fixed upstream hosts, quotas and a hard spend ceiling. Minimize logs, retain provenance and retrieval times only as permitted, and expire records. Require human review before export. Never send outreach. Keep the public demo isolated. A future similar-company search can start in the selected-company panel using its permitted domain and confirmed categories after owner approval. No placeholder action appears now.

## Verification

- `node --test scripts/verify-trade-radar.mjs` exercises ranking, query semantics, deduplication, uncertainty, port substitution and CSV.
- `npx playwright test tests/trade-radar.spec.js` exercises real browser flows at 390 and 1440 in both languages.
- Run the normal site checks in [SITE_RULES.md](SITE_RULES.md) separately. No new package scripts.

### UAE wallpaper spec scenario

The default UAE wallpaper preset includes a commercial spec simulator (`wallpaper.js`) modeling three real-world export filters: per-colour roll MOQ, roll width (`53 cm` residential vs. `106 cm` contract vinyl, or both), and commercial fire test reports (ASTM E84 / EN 13501). Under the default dual-width, fire-certified 100-roll assumption, baseline UAE scores and order remain unchanged. Switching to `106 cm` contract vinyl at 300 rolls elevates the hospitality project distributor (`Dune Meridian`) to first place and flags residential-width/MOQ conflicts on `Saffron Arch`; switching to `53 cm` without a fire report caps hospitality project routes at 49 and locks their pre-outreach readiness gate to `Hold · Supply gaps open`. All roll caps and rules are synthetic assumptions.

### Backpack scenario ranking

The default backpack preset ranks from the same simulated route comparison as the walkthrough. The default 100-unit case preserves the Singapore search order and scores. If a different route is recommended, its sample buyer is included before the result limit and shown first when sorted by fit. Route conflicts remove channel points and cap fit at 49; tags explain the gap. This does not establish individual acceptance or buying intent. Custom search filters and saved lists keep their search-based ranking and show that distinction.

### Collapsible pet bowl scenario

The Japan preset uses two synthetic retail routes. A mixed-colour 100-unit MOQ prefers the boutique; a 300-unit MOQ moves the chain to the top and flags the boutique as over its assumed 120-unit lot cap. Removing colour mixing also makes the boutique ineligible. Over 600 units, neither route is recommended. The next question changes from mixed-colour trial terms to shelf approval, packaging and replenishment. The simulator applies to the unmodified Japan preset search, not saved views or a different search. All names and terms are fictional.

See [Human–AI co-creation and the manager’s role](TRADE_RADAR_CO_CREATION.md) for the guided experience and its evidence boundaries.

## Lead desk and digital associate

The default route opens the five-product sample list. The counters follow the visible rows. A listed demo inbox does not prove reachability. The separate guided route still opens the backpack list at the buyer stage. The company brief prints through the browser, including evidence, unknowns and a first contact direction.

The digital associate offers an alternative research path and editable internal handoffs for company research, a commercial pack outline, a draft email or quotation follow-up. Templates use sample records and a per-company manager note kept in page memory. They do not research live accounts, send messages, monitor an inbox or run unattended. The AI Lab link opens the company context kit without sending the draft.

## Decision depth (priority lens, readiness gate and shortlist matrix)

- **Priority lens**: Switches between `Balanced` (default 30/25/15/15/10/5), `Evidence-first` (40% source weight, allowing two-source leads such as Oriel Bay to rise above single-source role matches), and `Channel-first` (60% combined role and channel weight). Unknown leads remain unscored under every lens.
- **Pre-outreach readiness gate**: Each company detail panel exposes three market-tailored manual verification checkboxes (company/range, buying authority, and trial/spec requirements). Local progress updates a three-tier readiness gate (`Hold`, `Catalogue only · $0`, `Ready for single-sample approval`), feeds into the digital associate handoff and print brief, and never overrides unresolved supply conflicts or unconfirmed company records.
- **Shortlist decision matrix**: Shortlisting two or more companies unlocks a side-by-side comparison deck in the Shortlist tab (up to four companies) comparing lens scores, six-dimension breakdowns, readiness progress, source strength, main risks and next questions, with a printable A4 comparison table. All state stays inside `trade-radar.demo.v1` and clears on Demo reset.
