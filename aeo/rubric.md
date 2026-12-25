# How the two sites are scored

Neither Open AEO nor OpenSEO gives a score out of 100. Open AEO's `site_check.py` lists problems, and its mention rate needs answers collected from the engines. OpenSEO's audit lists issues under 30 rules. So the scores in this folder come from `score.py`, which turns those checks into points by this rubric. It is our own reading, not a number any tool or search engine would give.

- **Rules** come from OpenSEO's audit (github.com/every-app/open-seo, MIT) with its own thresholds, and from Open AEO's content rules (github.com/wespreadjam/openaeo, MIT).
- **Weights** come from the claude-seo plugin: its site audit for SEO and its answer-engine audit for AEO.
- **Questions** are ours: `questions.json`, 30 for the directory and 10 for the exhibition. The set was written before the pages that answer it. Do not loosen a pattern to win a point.

Within an SEO category each check counts the same, and a check that looks at many pages earns the share of pages that pass.

## SEO, 100 points

| Points | Category | What is checked |
|--:|---|---|
| 22 | Technical | Every page answers 200, within 1.5 s, can be indexed and names itself as canonical. No broken internal link. Every sitemap page is linked, under five clicks from the home page, and dated. robots.txt, IndexNow key, `nosniff` and `Referrer-Policy`, no `X-Powered-By` |
| 23 | Content | 150 words or more, no two pages with the same text, the questions answered, sources and dates and publisher shown |
| 20 | On-page | Title of 10 to 60 characters and description of 70 to 160, each its own. One `h1`, no heading level skipped, links onward |
| 10 | Schema | JSON-LD that parses, a type for the page itself, breadcrumbs below the home page |
| 10 | Performance | Lighthouse's performance score, the mean over the pages and devices measured |
| 10 | AI readiness | The AEO score below, divided by ten |
| 5 | Images | An `alt` attribute and a stated size on every image |

Lighthouse numbers move with the computer's load, which can only lower them, so the best run of each page and device counts. The score is always printed a second time without speed, with the other 90 points scaled to 100; a run without Lighthouse files has only that one and says so.

## AEO, 100 points

| Points | Category | What is checked |
|--:|---|---|
| 25 | Citability | 15 for questions answered in the first 60 words of a section, 5 for answers that link an outside source, 5 for saying what Rattle is in the first third of the home page |
| 20 | Structure | 5 each: heading order, answers under a heading that asks or names the topic, paragraphs of 80 words or fewer, a list or table on every text page |
| 15 | Multi-modal | 3 each: captioned pictures or code, a labelled drawing, something to use, media in structured data, video shown or linked |
| 20 | Authority | 4 each: dates, primary sources, the publisher named; and two off-site points, below |
| 20 | Access | 10 for search and answer crawlers let in, 5 for text in the HTML without JavaScript, 5 for a complete sitemap |

`/llms.txt` earns nothing: claude-seo gives it no weight, because no engine is known to rank by it. The sites serve it anyway. An RSL licence file, which claude-seo mentions, is not scored either: it states licence terms, which are the owner's decision.

## What the sites cannot earn by themselves

Eight AEO points are off-site: 4 for an entry in Wikipedia or Wikidata, and 4 for being named on Reddit, YouTube or LinkedIn. No change to the code can earn them, so AEO stops at 92. Because AEO feeds a tenth of SEO, SEO stops at 99.2. `score.py` always counts these points as lost, and prints a second AEO figure: the share of the 92 points a site can earn by itself. Quote that figure only next to the full one.

Once such an entry or mention exists, change its `0.0` in `score.py` and link the page here.

## What a score does not say

It measures whether a page can be found, read and quoted. It does not measure rank, traffic, or whether an answer engine names the site. Search Console, Bing Webmaster Tools and the answers collected with `paste-pack.md` measure those.

## Running it

```sh
# A local production build, every page
python3 aeo/score.py madewithrattle.com --base http://localhost:3711 --out score.json

# The live site, a sample of datasheets, so that the database can sleep
python3 aeo/score.py madewithrattle.com --sample 40 --links-from score.json --out live.json

# With Lighthouse reports of the pages you measured
python3 aeo/score.py rattle.show --lighthouse lh-*.json --out live-show.json
```

A sample cannot tell whether an unread page is linked, so those two checks are taken from `--links-from`, a full run over the same code.
