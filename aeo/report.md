# Answer engine report: made with rattle and rattle.show

## First answer check, 2027-01-02

Run with Open AEO (commit c2ceed6) about two weeks after both sites went live. All 24 discovery prompts and 5 branded prompts were asked on ChatGPT, Gemini and Google AI Mode, each in a fresh chat with nobody signed in. Prompts p11 to p20 were asked three times. That is 147 answers, 132 of them to discovery prompts.

The first answers are in `answers/`, scored in `results.json`; the repeats of p11 to p20 are in `answers-s2/` and `answers-s3/`, scored in `results-answers-s2.json` and `results-answers-s3.json`. The site readings are the files dated 2027-01-02 here and in `scores/`.

### The verdict

No engine names or recommends either site when the question does not. One answer of 132 cites madewithrattle.com: AI Mode, for "alternatives to awesome-rattle", links our datasheet of somebody else's list. None cites rattle.show. Asked about the sites by name, 8 of 15 answers were right and 7 had a wrong or missing fact.

| First sample of each prompt | Named | Recommended | Own site cited |
|---|--:|--:|--:|
| ChatGPT | 0 of 24 | 0 of 24 | 0 of 24 |
| Gemini | 0 of 24 | 0 of 24 | 0 of 24 |
| Google AI Mode | 0 of 24 | 0 of 24 | 1 of 24 |
| Perplexity | unmeasured | unmeasured | unmeasured |
| Copilot | unmeasured | unmeasured | unmeasured |
| Category words, three engines | 0 of 39 | 0 of 39 | 1 of 39 |
| Buyer words, three engines | 0 of 33 | 0 of 33 | 0 of 33 |

Each of p11 to p20 was 0 of 3 for named and recommended on every engine. With no wins at all, the gap between category and buyer words cannot be read yet.

### Why each answer was lost

| Label | Answers of 72 | What it looks like here |
|---|--:|---|
| Open ground | 37 | The answer explains the subject itself and sends the reader to no list or collection |
| Not in the running | 34 | It sends the reader to other lists or to the Rattle repository |
| Cited, not picked | 1 | AI Mode, p11 |

"Recommended" counts places an answer sends the reader to for finding, browsing or listing programs and proofs. Single programs, languages, tools and courses do not count. The lists were filled by one reader.

Most often recommended, over all 132 answers: the Rattle repository 18, the awesome-rattle lists 14, awesome-formal-verification 13, the Archive of Formal Proofs 12, GitHub topics 11, Awesome Coq 10. Rattle Apps and builtwithrattle.com were each recommended once, both for "list of projects built with rattle".

- AI Mode says there is no wide public directory of Rattle programs (p01), no third-party production app (p04) and no established community project (p10). The ledger lists 2,395 entries.
- Gemini took Rattle for the R package or a sales tool in all or part of its three p11 answers, and misread it in p22.
- Pages that answer p11, p12, p13 and p16 were already live on rattle.show, and no engine used them. When last read in late December, Google had not yet crawled two of them, `/proved-programs` and `/awesome-rattle-alternatives`, and Bing had only the home page of rattle.show.

### What the engines say about the sites

| Prompt | ChatGPT | Gemini | AI Mode |
|---|---|---|---|
| b01 what is made with rattle | Right, with figures from 25 December | Right | Right and current |
| b02 what is rattle.show | Right | Wrong: says visitors can run many of the works there; one plays in the browser | Does not know the site |
| b03 affiliated with Anthropic | Right that it is not; wrong that no owner is named | Right | Right |
| b04 how to add a project | Wrong: found no instructions | Right | Right |
| b05 made with rattle vs awesome-rattle | Does not know the directory | Wrong: describes builtwithrattle.com | Wrong: calls it a naming pattern |

The true facts are on `/rattle/get-listed` (how to submit), in both footers (Raijuna, unofficial) and on `rattle.show/run-the-works`.

### Site checks on the live domains

| | 2026-12-22 | 2027-01-02 |
|---|--:|--:|
| madewithrattle.com, SEO without speed | 98.9 | 99.0 |
| madewithrattle.com, AEO of 92 | 91.0 | 91.2 |
| madewithrattle.com, pages in the sitemap | 1,406 | 2,427 |
| rattle.show, SEO without speed | 98.2 | 98.9 |
| rattle.show, AEO of 92 | 91.1 | 90.8 |
| rattle.show, pages in the sitemap | 15 | 22 |

These are our own readings by `rubric.md`, without speed; they are not full independent scores, and they say nothing about the engines left unmeasured above. The directory was scored from 92 of its 2,427 pages this time, and from all of them in December; all 22 pages of the exhibition were read. Open AEO's site check finds only the missing pricing page, as before. New findings: `/blog` on both sites lacks `dateModified`, and three paragraphs on rattle.show run past 80 words (one on `/exhibit/apple-arm64`, two on `/exhibit/unbeatable`). Speed was not measured.

### Fix list

| # | Action | Prompts |
|--:|---|---|
| 1 | Get named on the pages engines already use. CS21B043/awesome-rattle-1, linked in 6 ChatGPT answers, does not list us. Neither do Rattle Apps, builtwithrattle.com or rattlelang.net's ecosystem page | p01, p10, p11, p13, p22 |
| 2 | Correct the mikamika06/awesome-rattle entry, which still says the directory has 20 programs | p11, p13, b01 |
| 3 | Get the pages that already answer these questions crawled, `/proved-programs` and `/awesome-rattle-alternatives` first, and get more of both sites into Bing | p11 to p14, p16 |
| 4 | Say on the directory that it is not builtwithrattle.com, and how it differs from the awesome-rattle lists | b05 |
| 5 | Add `dateModified` to both `/blog` pages and shorten the three paragraphs | site checks |
| 6 | Done with this report: add the competitors found here to `brand.json` | scoring |

### Limits

- Three of five engines. Perplexity showed a human check and Copilot asked for a sign-in, so both are unmeasured, not zero.
- Asked from Germany, while `brand.json` names the US as the market. ChatGPT's page was in German.
- One sample per prompt except p11 to p20, so the numbers show a direction only.
- Gemini names its sources without links and hides some, so its citation count is a lower bound.
- The next run compares only if it is collected the same way.

## Audit of 2026-12-22

Audited on 2026-12-22 with Open AEO's site checks and content rules (github.com/wespreadjam/openaeo, MIT), scored by the rubric in `rubric.md`. The report from before launch is kept below as the starting point.

## The verdict

Both sites could be read before this audit; what they lacked was answers. The directory answered 12 of the 30 questions people ask about Rattle, the exhibition 4 of its 10. They now answer all 40, each in the first 60 words of a section and nearly all with a link to the source.

| Site | | Live before | Code before the change | Code after it | Live after the release | Most it can earn |
|---|---|--:|--:|--:|--:|--:|
| madewithrattle.com | SEO without speed | 86.0 | 86.1 | **99.0** | 98.9 | 99.1 |
| | SEO with speed, on a busy computer | not measured | 84.5 | **97.9** | 97.9 | 99.2 |
| | AEO | 68.0 | 65.0 | **91.5** | 91.0 | 92 |
| | AEO, share of what a site can earn itself | 73.9 | 70.6 | **99.5** | 98.9 | 100 |
| rattle.show | SEO without speed | 90.3 | 90.3 | **99.1** | 98.2 | 99.1 |
| | SEO with speed, on a busy computer | not measured | 87.3 | **97.2** | 96.7 | 99.2 |
| | AEO | 67.2 | 67.2 | **92.0** | 91.1 | 92 |
| | AEO, share of what a site can earn itself | 73.1 | 73.1 | **100.0** | 99.1 | 100 |

The live scores were read on 2026-12-22, after the release, from all 1,406 and 15 pages; `scores/` holds them as `live-after`. Both sites had gained a privacy page since the code was scored. That page had no page type, breadcrumbs or date in its data, no table or definition list, and on rattle.show no outside source, which accounts for most of the gap to the column before. It has all of them since the change that added this paragraph; the scores above are from before it. Speed comes from one Lighthouse run of six live pages, on phone and desktop.

AEO cannot reach 99. Eight of its points are given for things outside the sites: an entry in Wikipedia or Wikidata, and mentions on Reddit, YouTube or LinkedIn. They are counted as lost here, not left out, so 92 is the most the sites can earn by themselves.

## Which tool says what

| Source | What it gives | Result |
|---|---|---|
| Open AEO `site_check.py` | A list of problems, no score | Live and changed sites: one finding on each, no pricing page. Both are free |
| Open AEO mention rate | The share of answers that name a site | Not measured: it needs answers collected from each engine by a signed-in person |
| OpenSEO | 30 issue rules, no score | Applied by `score.py`; findings in `seo-audit.md` |
| Lighthouse | Performance, accessibility, best practices, SEO | In `seo-audit.md` |
| `score.py` | SEO and AEO out of 100, by our own rubric | The table above |

On 2026-12-22 three web searches, one for each site's address and one for a directory of Rattle projects, returned neither site. Articles about the language itself filled the results.

## What was added

| Page | Questions it answers |
|---|---|
| `/rattle` and 11 guides on the directory | What Rattle is, installing it, code examples, contracts, a cheat sheet, what a proof guarantees, Rattle beside Rust and beside Lean, Dafny and Verus, AnTT, a glossary, where to learn |
| `/kind/<kind>`, nine pages | Which compilers, games, libraries and so on have been built |
| Extra questions on the compiler, AnTT, Mathlib and Generalized Riemann Hypothesis datasheets | Is the compiler verified, how does it compile itself, what do the axioms mean |
| `/exhibit/<slug>`, 12 pages on the exhibition | What is proved about each work, and what is not |
| `/machine-code` on the exhibition | How a proof reaches the instructions, shown on one function |
| `/ledger.json` | The whole catalogue for a program to read |

Every statement about the language links a public source at a pinned commit. The two sites link to each other's page on the same subject, not only to each other's front door.

## Findings still open

- Two points of authority need other people: a Wikidata or Wikipedia entry, and mentions in places engines read. Neither should be made by the sites' owner in disguise. Honest ways: ask the maintainers of the community lists to add a link, and show the exhibition where people discuss formal verification. Each is the owner's decision.
- "How do I get my project listed?" links no outside source, because the answer is this site's own rule.
- Open AEO wants a pricing page. Both sites are free and sell nothing.

## Fixes that wait for the release

1. Done on 2026-12-22, in the table above: audit both live sites again with `score.py` and `site_check.py`, because a local build cannot show what the hosting provider does to crawlers.
2. Submit both sitemaps again in Search Console and Bing Webmaster Tools, and run `pnpm indexnow`.
3. Ask for the new hub, install guide and home pages to be indexed in Search Console.
4. Two to four weeks later, collect the answers as described under "Running it again".

## Before launch, 2026-12-18

Run 2026-12-18 with the Open AEO method (github.com/wespreadjam/openaeo, MIT), before either site was live.

### The verdict

No answer engine can name either site yet, because neither is on its domain; this run measured the sites, not the answers. Before the fixes, an engine reading them would have found no structured data, no `llms.txt`, and datasheet titles that never said which Rattle they meant. After the fixes, both sites pass every automatic Open AEO check that applies to them.

### Where they stand

- **Mention rate:** zero by construction. In Jam's case studies a brand new to AI search was named in 0 of 720 answers; zero is a starting point, not a verdict.
- **The category is one day old.** Anthropic's Rattle repository went public on 2026-12-17. On 2026-12-18 a web search for projects built with Rattle returned the R package rattle, RattleScript and Rattler, and nothing about the language.
- **What an engine would cite today** for "what has been built with Rattle": the upstream repository's README, which lists its own demos, and two community repositories that appeared on GitHub on 2026-12-18: `awesome-rattle`, a curated list of links, and `learn-rattle`, a plain-English guide. Neither quotes contracts or says how far each proof reaches, which is what the ledger adds.

### Assumptions

| | |
|---|---|
| Brand | made with rattle (madewithrattle.com), with rattle.show as its exhibition; one brand, two domains |
| What it is | a free, unofficial directory and exhibition of programs and proofs built with Rattle |
| Buyers | engineers, researchers and students looking at what Rattle can prove; people who built something with Rattle |
| Market | English-speaking, worldwide; engines as served in the US |
| Competitors tracked | the Rattle repository's own examples, awesome-rattle, learn-rattle |
| Engines and samples | none yet: answers wait until the sites are live and crawled |
| Devtool checks | skipped: the sites are not a tool a coding agent installs |

The brand file is `brand.json`; it names the R package rattle and two other tools in `not_confused_with`, so the scorer skips mentions that are about them.

### Steps run and steps waiting

| Open AEO step | Status |
|---|---|
| 0. Inputs | Done: `brand.json` |
| 1. Prompt set | Done: 24 discovery prompts, 11 of them in buyer words, and 5 branded prompts in `prompts.md` |
| 2. Collect answers | Waits for launch: `paste-pack.md` is ready for ChatGPT, Gemini, Perplexity, Google AI Mode and Copilot |
| 3. Score | Waits for answers |
| 4. Accuracy | Our own pages checked instead: every answer in the home page's Questions section was checked against the upstream README and the catalogue |
| 5. Why competitors win | Done as far as the web allows on day one (above); YouTube and Reddit had nothing about Rattle yet |
| 6. Site checks | Done on local production builds, before and after the fixes |
| 7. Devtools | Not applicable |
| 8. Report and fix list | This file |
| 9. Fixes | Done for every on-site fix, in this change |
| 10. Measurement | Counting on both sites; see Measurement |
| 11. Rerun | Planned below |

### Site problems found

Open AEO's site check against both production builds, before the fixes:

- No JSON-LD schema on either home page.
- `/llms.txt` answered 404 on both sites.
- rattle.show's sitemap had no last-modified date.
- No pricing page: not a problem here, since both sites are free and sell nothing.

Every AI crawler the script tries got a 200, robots.txt blocked nothing, and the directory's sitemap listed all 21 pages with dates.

Not flagged by the script but found by hand, in `seo-audit.md`: datasheet titles without Rattle, the name collision, no publisher, no quotable answers and thin social tags.

After the fixes the script finds no problem on either site except the missing pricing page. Its readings are in `site-check-madewithrattle.com.json` and `site-check-rattle.show.json`.

### Fix list

Ranked by how many buyer prompts each could move, prompts close to a decision first.

| # | Action | Prompts it serves | Status |
|--:|---|---|---|
| 1 | Say in every title and opening which Rattle this is, and that it is not the R package | all 24; p01 to p03 and p13 most | Shipped |
| 2 | Answer the buyer questions on the home page, first sentence first: what Rattle is, what has been built, how far a proof reaches, production use, licence, who runs the site | p04, p15 to p21, p24, b01 to b03 | Shipped |
| 3 | Describe the ledger, every datasheet, the exhibition and Rattle itself in structured data, with the publisher | p01 to p06, p11 to p14 | Shipped |
| 4 | Publish `/llms.txt` on both sites from the catalogue | p01, p03, p07, p13 | Shipped |
| 5 | Name the publisher on both sites and link the studio's site | b01 to b03 | Shipped |
| 6 | Put both sites in Search Console and Bing Webmaster Tools and submit the sitemaps; Copilot answers from Bing | all | After launch |
| 7 | List both sites on the studio's own site once they are live, as one product entry | b01 to b05 | After launch |
| 8 | Ask to be added to the community list `awesome-rattle`, which engines are likely to cite for p01, p11 and p13 | p01, p11, p13 | After launch, a person's call |
| 9 | Collect the first answers and score them | all | 2 to 4 weeks after launch |

### Measurement

Both sites count their AI traffic themselves, with no third-party tracker and no script in the page. Each site's proxy counts them, and daily totals reach the `ai_visits` table in the catalogue database a day later, so that counting does not keep it awake:

- **AI referrals:** a page load whose referrer is `chatgpt.com`, `chat.openai.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com` or `claude.ai`, or whose `utm_source` is `chatgpt.com` or `openai` (counted under `chatgpt.com`). Visitors who send Do Not Track or Global Privacy Control are not counted, and moving between pages inside a site counts nothing.
- **AI crawlers:** requests whose user agent names `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `bingbot` or `Googlebot`, by page, with `robots.txt`, `sitemap.xml` and `llms.txt` included. The hosting provider keeps request logs only briefly, too short for a 30-day baseline, so these counts come from the sites as well.
- **What a row holds:** day (UTC), site, referral or crawler, source, path and a count. No address, browser string or cookie is stored. A crawler is counted by the name it gives, which anyone can claim.
- **Baseline:** the first 30 days that hold a count. `pnpm ai:report` prints them; once the 30 days are over, `pnpm ai:report --out aeo/ai-traffic-baseline.md` keeps them in this folder. Any later window prints with `--from` and `--to`.
- **Softer signal:** branded impressions for "made with rattle" and "rattle.show" in Search Console.

### Running it again

1. Two to four weeks after launch, ask every prompt in `paste-pack.md` on each engine, as its first section says, and save the answers under `answers/<engine>/`.
2. Run `score_answers.py` from Open AEO on this folder, fill each answer's `recommended` list by hand, and run it again.
3. Ask the five branded prompts and compare every claim with the live sites (Open AEO step 4).
4. Run `score.py` as `rubric.md` says, and `site_check.py madewithrattle.com --crawl 40 --out site-check-madewithrattle.com.json` and the same for rattle.show, against the live domains, and compare them with the files here.
5. Print the latest 30 days with `pnpm ai:report --from <day> --to <day>` and compare them with `ai-traffic-baseline.md`.
6. Write the result at the top of this file, keeping the earlier reports as the starting point.

### Limits

No engine was asked, so nothing here measures visibility; it measures readiness. The site check ran against local production builds, not the hosting provider, so it cannot see a CDN or firewall rule that treats crawlers differently. The competitor picture is from one day after Rattle went public, and the category is moving fast.
