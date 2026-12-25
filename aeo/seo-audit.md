# SEO audit: madewithrattle.com and rattle.show

Audited on 2026-12-22 against the live sites, against the code that was about to be released, and against the fixes made after it. The rules are those of OpenSEO's audit (github.com/every-app/open-seo) and the areas those of the claude-seo plugin. Scores are by the rubric in `rubric.md`. The audit from before launch is kept below.

## Scores

| Site | | Live, 2026-12-22 | Code about to be released | After this change | Most it can earn |
|---|---|--:|--:|--:|--:|
| madewithrattle.com | SEO without speed | 86.0 | 86.1 | **99.0** | 99.1 |
| | SEO with speed, on a busy computer | not measured | 84.5 | **97.9** | 99.2 |
| | AEO | 68.0 | 65.0 | **91.5** | 92 |
| | AEO, share of what a site can earn itself | 73.9 | 70.6 | **99.5** | 100 |
| rattle.show | SEO without speed | 90.3 | 90.3 | **99.1** | 99.1 |
| | SEO with speed, on a busy computer | not measured | 87.3 | **97.2** | 99.2 |
| | AEO | 67.2 | 67.2 | **92.0** | 92 |
| | AEO, share of what a site can earn itself | 73.1 | 73.1 | **100.0** | 100 |

OpenSEO's hosted audit, keyword and backlink data need a paid data service, so they were not used. Its rules were read from its source and applied by `score.py`.

## Findings of 2026-12-22

| # | Area | Finding | Severity | Fix | Status |
|--:|---|---|---|---|---|
| 1 | Crawling | The directory's home page linked 164 of its 1,379 datasheets. The others hung on a chain of previous and next links, so 976 pages were five or more clicks deep. | High | Nine `/kind/<kind>` pages list every entry as plain links. Every datasheet is two clicks from the home page. | Fixed |
| 2 | Crawling | The directory's home page was 1,969,966 bytes of HTML, close to the 2 MB where Googlebot stops reading. | High | It carries the first 100 lines, 366,926 bytes. The rest is in `/ledger.json`, read on the first search or filter. | Fixed |
| 3 | On-page | 216 datasheets shared a title with another: there are, for example, several projects called rattle-playground. | High | A community title names the project's owner; two of one owner and one name are told apart by repository. | Fixed |
| 4 | Content | 18 of the 30 questions people ask about Rattle had no answer on the directory, and 6 of 10 had none on the exhibition. | High | Eleven guides under `/rattle`, extra questions on four datasheets, 12 exhibit pages and `/machine-code`. | Fixed |
| 5 | Site structure | rattle.show had one address for 13 exhibits, so a search could only land on its top. | High | Each of the 12 works has its own page. The 2038 clock keeps to the home page: its record is empty, and a page about it would be thin. | Fixed |
| 6 | On-page | 13 titles and 20 descriptions were outside 10 to 60 and 70 to 160 characters. | Medium | Both are built to fit. | Fixed |
| 7 | Schema | No picture was described in structured data; the first-proof hub had no breadcrumbs. | Low | `ImageObject` on datasheets and exhibits, `TechArticle` on guides, `BreadcrumbList` on every page below a home page. | Fixed |
| 8 | Technical | Both sites sent `X-Powered-By` and neither sent `nosniff` or `Referrer-Policy`. | Low | Set in each `next.config.ts`. | Fixed |
| 9 | Sitemap | Four first-proof addresses had no date. | Low | Dated by the day their sources were checked. | Fixed |
| 10 | Accessibility | Links on the ledger were smaller to tap on a phone than Lighthouse asks, the exhibition's typed terminals had a label no screen reader was told to read, and one page skipped a heading level. | Low | Taller links, a role on the terminals and an `h2`. | Fixed |
| 11 | Off-site | No entry in Wikipedia or Wikidata, and no mention found on Reddit, YouTube or LinkedIn. | Medium | Needs other people. See `report.md`. | Open |
| 12 | Indexing | The new addresses are unknown to the search engines. | High | Submit both sitemaps again and run `pnpm indexnow` after the deploy. | After release |

## Checked after the change

Production builds of both sites ran on one computer, with the catalogue read from `projects.json` instead of the database.

- `score.py` read every page of both: 1,405 on the directory and 14 on the exhibition. The full results are in `scores/`.
- Open AEO's site check has one finding on each site, before and after: no pricing page.
- In a browser, the directory's home page asks for nothing extra on arrival. The first filter fetches `/ledger.json` once, filters and search then cover all 1,379 entries, and a failed fetch offers a retry.
- No page tried was wider than its window, from 360 to 1,280 pixels.
- Lighthouse on the same computer, the best of up to four runs. Where a page existed before, both numbers are shown.

| Page | Device | Performance | Accessibility | Best practices | SEO |
|---|---|--:|--:|--:|--:|
| Directory, home | mobile | 63 → 73 | 97 → 100 | 100 → 100 | 100 → 100 |
| Directory, home | desktop | 58 → 100 | 100 → 100 | 100 → 100 | 100 → 100 |
| Directory, install guide | mobile | 79 | 100 | 100 | 100 |
| Directory, install guide | desktop | 100 | 100 | 100 | 100 |
| Directory, zlib datasheet | mobile | 71 → 76 | 100 → 100 | 100 → 100 | 100 → 100 |
| Directory, zlib datasheet | desktop | 89 → 100 | 100 → 100 | 100 → 100 | 100 → 100 |
| Exhibition, home | mobile | 60 → 64 | 96 → 100 | 100 → 100 | 100 → 100 |
| Exhibition, home | desktop | 65 | 100 | 100 | 100 |
| Exhibition, zlib exhibit | mobile | 71 | 100 | 100 | 100 |
| Exhibition, zlib exhibit | desktop | 100 | 100 | 100 | 100 |
| Exhibition, machine code | mobile | 81 | 100 | 100 | 100 |
| Exhibition, machine code | desktop | 100 | 100 | 100 | 100 |

The performance column is not a visitor's speed. Other work kept that computer several times over its processor count, and a phone reading multiplies that delay by four. In the best runs, paint times and layout shift score near the top on every page; only blocking time loses points. On the exhibition's home page it also counts the 3D scene, which that computer draws without a graphics card. Measure both live sites with PageSpeed Insights after the release: only that can show whether SEO reaches 99 with speed counted. The answer to "How do I get my project listed?" is the one answer without an outside source: it is this site's own rule.

The end-to-end journeys, the lint and a separate type check were not run for this change.

### To check after the release

1. `/rattle`, `/kind/compiler`, `/ledger.json` on the directory and `/exhibit/zlib`, `/machine-code` on the exhibition answer 200, and both sitemaps list the new pages.
2. The directory's home page is well below 2 MB, and its filters reach every entry.
3. Both sites send `X-Content-Type-Options: nosniff` and no `X-Powered-By`.
4. PageSpeed Insights on the home pages, `/rattle/install` and `/exhibit/zlib`, on phone and desktop. Then `score.py` and Open AEO's site check against the live domains, with a sample of datasheets.
5. `pnpm indexnow`, then both sitemaps again in Search Console and Bing Webmaster Tools.

## Before launch, 2026-12-18

Audited 2026-12-18, before either domain served the sites. Both sites ran as local production builds (`next build` and `next start`) reading the development branch of the catalogue, with their public addresses as the canonical origin. The audit follows the claude-seo plugin's areas (technical, on-page, schema, content, images, sitemap, AI search readiness and agent readiness). Its on-page script ran on the saved HTML of the home pages and of datasheets before and after the change, and its agent-readiness script ran on both fixed sites; Open AEO's site check ran on both sites before and after. See `report.md` for the answer-engine side.

No field data exists yet: Search Console, Bing Webmaster Tools, CrUX and server logs start once the domains are live.

### Summary

Both sites were already crawlable and server-rendered: every page answered 200 with its text in the raw HTML, robots.txt allowed every crawler, the directory's sitemap listed all 21 pages with dates, and every page had a title, a description and a canonical URL. What was missing was everything that tells a search or answer engine what the pages are about and who stands behind them:

1. No structured data on any page.
2. No `/llms.txt` on either site.
3. Datasheet titles like "chunks · made with rattle" never said how the entry relates to Rattle, and "Rattle" also names an R package and several other tools.
4. No page said who runs the sites.
5. The home page had no short, quotable answers to the questions people ask about Rattle.
6. Social previews had no `og:url` or `og:locale`, datasheets lost `og:site_name` and `og:type`, and rattle.show's share image had no alt text.
7. The exhibition's sitemap had no last-modified date and its title did not say what it shows.

All seven are fixed in this change. The remaining items need the live domains.

### Findings

Severity follows claude-seo: Critical, High, Medium, Low. Status is where the fix stands after this change.

| # | Area | Finding before the change | Severity | Fix | Status |
|--:|---|---|---|---|---|
| 1 | Schema | No JSON-LD on any page of either site. | High | `WebSite` and publisher `Organization` on every page; `CollectionPage` with an `ItemList` of all datasheets and a `FAQPage` on the directory home; `SoftwareSourceCode` and `BreadcrumbList` on each datasheet; `CollectionPage` with the exhibits on rattle.show. Rattle is described as a `ComputerLanguage` created by Anthropic. | Fixed |
| 2 | AI readiness | `/llms.txt` answered 404 on both sites. | Medium | Both sites build `/llms.txt` from the catalogue: every datasheet with its one-line summary, grouped as on the home page, and on rattle.show every exhibit linked to its datasheet. | Fixed |
| 3 | On-page | Datasheet titles were the entry name and the site name only ("chunks · made with rattle"), so a result did not say it is about Rattle; claude-seo flagged the shortest, "zlib · made with rattle" (23 characters), as too short. | High | Titles now say how the entry relates to Rattle: "chunks, written in Rattle", "Mathlib in AnTT, in Rattle's proof stack", "Evenstep, built with Rattle". A title that would pass 60 characters with the site name drops the site name and keeps the Rattle phrase. | Fixed |
| 4 | Content, entity | "Rattle" collides with the R package rattle, RattleScript and Rattler; a web search for projects built with Rattle on the audit day returned only those. | High | The home page, rattle.show's opening, the structured data and both `llms.txt` files name Rattle as Anthropic's research-preview language, and the "What is Rattle?" answer says it is not the R package. | Fixed |
| 5 | E-E-A-T | No page named who runs the sites; the only signal was a contact address. | Medium | "A Raijuna product" in both footers, linked to the studio's site, and the same organization as `publisher` in the structured data, with the `@id` its own site declares. | Fixed |
| 6 | Content, AI citability | The home page explained the ledger but held no short answer to "what is Rattle", "can I use it in production" or "is it open source". | Medium | A "Questions" section with six answer-first passages, each checked against the upstream README and the catalogue; the same words feed the `FAQPage` data. | Fixed |
| 7 | Social | No `og:url` or `og:locale` on any page; datasheets dropped `og:site_name` and `og:type` because a page's Open Graph block replaces the layout's; rattle.show's share image had no alt text. Every page already had a `summary_large_image` card. | Low | `og:url` and `og:locale` on every page; datasheets repeat the site name and type; rattle.show's share image has alt text for Open Graph and X. | Fixed |
| 8 | Sitemap | rattle.show's sitemap had no `lastmod`. | Low | It now carries the catalogue's refresh date, like the directory's. | Fixed |
| 9 | On-page | rattle.show's title, "rattle.show — proofs, on show" (29 characters), did not say what the site shows; claude-seo flagged it as too short. | Low | "rattle.show — an exhibition of programs proved with Rattle". | Fixed |
| 10 | Technical | One canonical host per site: `www` must redirect (308) to the apex once the domains are attached, and the old `vercel.app` addresses must redirect too. | High | Part of putting the sites on their domains. | At go-live |
| 11 | Indexing | Neither site is verified in Google Search Console or Bing Webmaster Tools, and no sitemap is submitted. Copilot answers from Bing's index. | High | Verify both domains, submit `/sitemap.xml`, and turn on IndexNow for Bing. | IndexNow on: both sites serve the key and `pnpm indexnow` submits both sitemaps after a deploy. Console verification pending |
| 12 | Performance | Lab only: both home pages render their text without JavaScript, fonts are self-hosted, the exhibition's still loads first and the 3D model (85 KB) only afterwards. No CrUX data before launch. | Info | Read PageSpeed and CrUX once the domains have traffic. | After launch |
| 13 | Images | Project pictures carry their captions as alt text; seals and the maraca still are decorative and empty-alt. No issue found. | Info | None. | — |
| 14 | Agent readiness | claude-seo's agent check passes server rendering, robots.txt, `llms.txt` and real 404s on both sites. It notes four optional items: no robots.txt group per AI crawler, no `Content-Signal` line, no Markdown copy of each page and no WebMCP tools. | Info | None: the `*` group already lets every crawler in, Google says it ignores `Content-Signal`, no agent is known to ask for the Markdown copies, and neither site has a form. A `Content-Signal` line is the owner's policy call. | — |

### What already worked

- Every page is server-rendered; the raw HTML of the directory home holds the whole ledger, so crawlers that do not run JavaScript see all 20 entries and their links.
- Each datasheet has its own canonical URL, a generated share image, one `h1`, and figures that link to their sources.
- The unknown-entry page answers 404 with `noindex`.
- robots.txt allows every crawler, AI search and training bots included, and names the sitemap.

### Checked after the change

The same local builds were checked again after the fixes:

- Open AEO's site check finds no problem on either site except the missing pricing page, which neither free site needs. Its results are in `site-check-madewithrattle.com.json` and `site-check-rattle.show.json`.
- Every page type carries JSON-LD that parses: the directory home (WebSite, Organization, CollectionPage with 20 entries, FAQPage with 6 questions), datasheets (SoftwareSourceCode, BreadcrumbList) and rattle.show (WebSite, Organization, CollectionPage with 8 exhibits). Each FAQPage answer is the text shown on the page.
- `/llms.txt` answers 200 as `text/plain` on both sites: 44 lines on the directory, 23 on rattle.show.
- rattle.show's sitemap carries the catalogue's refresh date.
- claude-seo's on-page script reports no finding on the directory home, three datasheets and rattle.show. Directory titles now run 42 to 61 characters: six long datasheet names drop the site name, and two of them, the Generalized Riemann Hypothesis proof and x86-demo, still pass the script's 60-character rule by one character.
