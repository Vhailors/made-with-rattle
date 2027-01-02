# madewithrattle

Two sites built from one catalogue of projects made with Rattle:

- `apps/made`: madewithrattle.com, the directory. One datasheet per project at `/p/<slug>`.
- `apps/show`: rattle.show, the exhibition. One exhibit per screen, with a three.js opening scene.
- `packages/catalogue`: the catalogue itself. It holds the schema (`src/types.ts`, `src/schema.ts`), the data (`data/projects.json`, `data/meta.json`), the seed and the discovery script.

## Data flow

`data/projects.json` is the source of truth. `pnpm db:seed` validates it and writes it to the Neon Postgres database. Both sites read that database at build time and keep every page cached until something asks for a refresh, so visits do not wake the database and it can sleep. Two things ask:

- A deploy, which reads the whole catalogue again. This is the usual way.
- `pnpm db:seed --refresh`, for a change that should show without a deploy. After seeding it tells both live sites to drop their pages (`/refresh` on each), then opens every page once so they are read in the same wake. The key is made from `DATABASE_URL` (`packages/catalogue/src/refresh.ts`), so it works only with the connection string of the database the live sites read.

Keep it that way: every route that reads the catalogue exports `revalidate = false`, and nothing refreshes on a timer. Route handlers need that line to be cached at all. Turbo does not cache builds, and each build first deletes Next.js's saved database replies, because either would bring back the catalogue from before a seed. Two kinds of visit still read the database, once each: the first to an address under `/p`, `/seal` or `/badge` that no entry has, and one to a page nobody opened for 31 days, because Vercel drops its copy then.

The Neon project has three branches, and each one has its own `DATABASE_URL`:

- `production`: read by the production deployments.
- `preview`: read by Vercel preview deployments.
- `development`: for local work.

Keep connection strings out of the repository. Put them in `.env` files, which git ignores.

To add or change an entry, edit `projects.json`. When you change the words or marks of an entry that is already listed, set its `changed` to that day: the datasheet and the sitemap show it as the day the page changed. Leave it alone when only stars, forks or the last push move. Then run `pnpm db:seed` against each branch and deploy, or add `--refresh` for production. `pnpm discover` (it needs `GITHUB_TOKEN`) refreshes stars, forks and push dates, and prints candidate repositories. It never adds an entry by itself: each candidate is read against its repository before it is listed. It reads every page of each search, so a run takes about ten minutes at GitHub's limit of 10 code searches a minute; give the shell a long time limit. It leaves out private repositories, which the token may see: never list one. `renamed` in its output names listed repositories that moved, whose entry needs the new name. `partial` in its output names any search GitHub did not answer in full, and `NOT_RATTLE_LANG` in the script keeps the repositories already ruled out.

## Weekly activity

The first non-dry `pnpm discover` each week (Monday start, Berlin) appends a reading to `packages/catalogue/data/activity.json`. Commit it with the refresh. It counts listed community projects other than `anthropics/rattle` whose `lastPush` falls in the 24 hours ending at `meta.refreshedAt`. The first two readings use the commit times of `1aa2f65` and `8e043bf`. The directory reads the latest count at build time, so a seed alone does not publish it.

After four consecutive weekly counts below 100, switch the daily catalogue refresh to monthly. The first mate tells the captain before changing the automation.

## The two blogs

madewithrattle.com explains proved programs. rattle.show tells the stories behind the exhibits. Never put one article, or one subject, on both.

An article is one Markdown file, `apps/<app>/content/blog/<slug>.md`, and its page is `/blog/<slug>`. A file in the folder is a published article, so merge it on its day, never earlier. A build refuses a file that was not cleared; see "Releasing an article". The Blog link in the header, the sitemap entry, the `/llms.txt` lines, the feed (`/blog/feed.xml`) and indexing all start by themselves with the first article. After its deploy, run `pnpm indexnow`.

The build stops at a head that does not fit `HeadSchema` in `packages/catalogue/src/blog.ts`:

```markdown
---
title: The question a reader searches for?
description: 70 to 160 characters for search results.
published: 2027-01-13
updated: 2027-01-20 # only after a change
answer: The answer, whole, in the first two sentences. The page and the feed show it under the title.
picture:
  src: /media/blog/the-slug.jpg # in the app's public folder: our own screen or chart
  alt: What the picture shows
  caption: One sentence
  width: 1600
  height: 1000
product:
  name: rattle.show
  url: https://rattle.show
  line: One line that leads to rattle.show from the subject.
sources:
  - label: Who published it, and its title
    url: https://example.com/page
    date: 2026-12-22 # the day it was published or read
corrections: # only after a correction, oldest first
  - date: 2027-01-20
    text: What was wrong, and what is right.
---

## A first heading

The text. Its headings start at two hashes, because the title is the page's first.
```

- `product` is the article's one link to another of our products. The page adds `nofollow` to it, so put no second one in the text.
- The author is Raijuna. Never name a person. The page itself says that the article was written with AI help and checked against its sources, so publish none without that review.
- No page under `/blog` may read the database, also not through a layout: the directory's root layout reads none, and `LedgerFrame` brings the footer that does to every other page.

### Releasing an article

`packages/catalogue/src/blog-release.ts` runs at the start of every Next.js build and stops it unless each article and picture is cleared. The two sites have separate folders and separate releases: `madewithrattle` and `rattle-show`.

- An article waits in `blog-release/<site>/<YYYY-MM-DD>/`: `manifest.json`, and its files under `files/` at their paths in this repository. Git ignores `files/`. Keep the whole dated folder out of every commit, public copy and preview until its day.
- The manifest holds `date`, `site`, `url`, `draft_sha256`, `facts_sha256`, `review_sha256` (the raw bytes of the review's record) and `files`: each path, `apps/<app>/content/blog/<slug>.md` and its pictures in `apps/<app>/public/media/blog/`, with the SHA-256 of its bytes. The build checks the hashes in `files`. Whoever releases checks the other three against the draft, the facts and the review.
- `RAIJUNA_BLOG_RELEASES` is the comma-separated list of the SHA-256 of each cleared manifest: all that are live, plus at most one new. Unset, a build shows what `blog-release/<site>/released.json` lists and nothing new. An export of one site takes that site's list only; a build of the full repository, such as the gate, takes both sites' hashes in one list.
- Turbo's keys include the variable and `blog-release/`, and Turbo passes the variable on to the build. Keep both in `turbo.json`.

On its day (in Berlin):

1. `pnpm blog:check <site> <article.md>` compares the article with the live site: on the directory the linked datasheets (`--projects 6` when it names six) and the count in its table; on the exhibition the 2038 clock and its three states. It covers no other condition.
2. Merge the article, its pictures and its `manifest.json` on that day.
3. `RAIJUNA_BLOG_RELEASES=<list> pnpm blog:export <site> <new folder>` writes a clean copy of the commit for that one site. It refuses an article merged on another day. Build and deploy from that copy; an article needs no seed and no `--refresh`.
4. Once the page is live, add the manifest's hash to `released.json`. Until then a build without the full list stops, so no other release can take the article down.

A correction is a new dated folder for the same address, with `updated` set to its day. The earlier manifest stays listed.

## Contact panel

Every page of both sites has a Contact button in its header. It opens the panel in `packages/catalogue/src/contact-panel.tsx`; each site sets its colours in `.contact` in its `styles.css`. The panel posts to raijuna.com's message route, which mails `CONTACT_EMAIL`, keeps no copy and limits how often one visitor can send. The route answers only https://madewithrattle.com and https://rattle.show, so on a preview or a local build a message always ends in "not sent". The route compares `site` with its own list, so keep both names as they are.

## Kept to the letter

Ten datasheets show a hostile program: one that keeps the entry's quoted contract word for word and does something nobody would want. It tests the words, not the project, and the page says so.

- The programs are in `tools/to-the-letter`, with how to run them. The words around them are in `packages/catalogue/data/loopholes.json`, which the page reads at build time, so a change shows after a deploy, not a seed.
- Never write `accepted` by hand. `pnpm loopholes` writes it after Rattle has checked the program's proofs, and removes it when Rattle refuses. A program without it is on no page.
- When an entry's quoted contract changes, its program leaves the page by itself. Copy the new words into the program and run it again.

## The 2038 clock

The last exhibit on rattle.show is a failure, not a catalogue entry. Its count comes from `packages/catalogue/data/clock-2038.json`, which both the page and `/llms.txt` read at build time, so a new machine shows after a deploy, not a seed. The record starts empty; never fill it with an example or an estimate. A machine is added only when two people reached the same state from its evidence:

- `living`: it can still jump from 2038 back to 1901.
- `gone`: evidence about the exact program it runs shows it cannot.
- `silent`: it gives no answer, or an answer that settles nothing. Silent never counts as gone.

Name no owner and no place without the owner's agreement, and never describe how to trigger the failure. The picture, `apps/show/public/media/clock-2038.jpg`, has no red vertebra because no machine is counted as living; it has to change with the first one that is.

## Your first proof in 14 days

`/first-proof` on the directory takes a pasted function or a sentence, names the nearest of three proved examples and links to its 14-day path at `/first-proof/<slug>`.

- `apps/made/src/lib/first-proof.ts` holds the three paths: the quoted steps, the licence and author of each source, and the file, command and finish line of each day. Every quote is copied from one pinned commit. When you move a commit, copy each quote and its line numbers again.
- `apps/made/src/lib/nearest-path.ts` matches words in the browser. It calls no model and sends nothing.
- Progress and the Day 1 sentence stay in the visitor's `localStorage`.
- No day can be ticked before the Day 1 sentence is written: a beginner's main risk is proving the wrong thing.
- Each of these pages says that Rattle is an unaudited research preview, and credits its source project and licence. Keep both.
- The proofs and the 14 days' Rattle commands have not been run here, and the pages say so. Change that line only after someone has walked a path to the end.

## Pages that answer questions

Visitors and answer engines land on these. Each statement about the language links its public source at a pinned commit, and each page shows the day it was last read against it. Change that day only after reading every statement again.

- `/rattle` and `/rattle/<guide>` on the directory: one file per guide in `apps/made/src/guides`, listed in `index.ts`, with its day in `checked`.
- `/kind/<kind>` on the directory: every entry of a kind as plain links, so that each datasheet is two clicks from the home page. The words are in `apps/made/src/lib/kinds.ts`.
- Extra questions on a datasheet: `apps/made/src/lib/deeper.tsx`, for the few entries that searches land on. When you change an answer, set `DEEPER_CHANGED` there to that day.
- `/exhibit/<slug>` on the exhibition: `apps/show/src/lib/rooms.tsx`, with its day in `ROOMS_CHECKED`, or in the room's own `checked` when that page alone was read again. A new exhibit needs a room there. The 2038 clock has no page of its own while its record is empty.
- `/machine-code` on the exhibition: one upstream function followed from its contract to its instructions.

The directory's home page carries only the first 100 lines of the ledger, because Googlebot stops reading a page at 2 MB. `/ledger.json` holds the rest, and the browser fetches it when a visitor searches, filters or asks for more. `apps/made/src/lib/ledger.ts` says which texts stay out of both.

## Gate

Run `pnpm gate`: lint (oxlint with the vendored anti-slop rules in `tools/oxlint/anti-slop`), type checks, both builds, and the two Playwright journeys in `e2e/`. The journeys build and start both sites on ports 3711 and 3712, and they need `DATABASE_URL` set. So each site is built twice and the gate runs long: start it in the background with its output in a file and a long time limit. There is no CI; run the gate on your own machine.

## Tests

The only tests are the two end-to-end journeys from the plan. Do not add unit tests.

## Not for you if

Each home page carries one line that sends the wrong visitor to another site: `.not-for` on the directory, `.closing__not-for` on the exhibition. The owner approved the wording, so change it only with their agreement, and read the other site's own page again before you do.

## Search and answer engines

Both sites carry schema.org JSON-LD (`packages/catalogue/src/structured-data.ts` and each app's `components/json-ld.tsx`), a sitemap, robots.txt and an `/llms.txt` built from the catalogue. The questions on the directory's home page feed its FAQPage data, so the page and the data always say the same words; keep each answer true against the upstream README. `aeo/` holds the audits, the Open AEO report, the buyer questions to ask answer engines, and `score.py`, which scores either site by the rubric in `aeo/rubric.md`; `aeo/report.md` says how to run them again. The scores are our own reading: neither audit tool gives one. Never loosen a check or a question to win a point.

Each app's `public/` folder holds the IndexNow key file, named after `INDEXNOW_KEY` in `packages/catalogue/src/sites.ts`. After a production deploy, run `pnpm indexnow`: it checks both key files are live, then sends every URL in both sitemaps to IndexNow, which passes them on to Bing.

## AI visit counts

Each site's `src/proxy.ts` counts visits from AI answer engines and requests from AI and search crawlers, as daily totals in the `ai_visits` table, with no address, browser string or cookie. The day's counts wait in Vercel's Runtime Cache, one tally per site and region, and the first counted visit of the next day writes them, so the table runs a day behind; a tally of 500 rows is written early. The cache can drop a tally, so read the totals as slightly low. The engine and crawler names live in `packages/catalogue/src/ai-traffic.ts`; each proxy's matcher repeats them, because Next.js reads the matcher as literal text, so change both together. `pnpm db:push` adds the table to a branch. `pnpm ai:report` prints the first 30 days as the baseline, or any window with `--from` and `--to`.

## Security headers, privacy and error alerts

- Both sites send the headers in `packages/catalogue/src/security-headers.ts`. The content policy allows only the site itself, error reports and the contact panel's route on raijuna.com, so a script, picture, font or request from another address needs a line there first.
- `/privacy` on each site takes its words from `packages/catalogue/src/privacy.ts` and names Raijuna with `CONTACT_EMAIL`. The business's own details stand only on raijuna.com/seller (`SELLER_URL` in `structured-data.ts`), which both footers link: never copy them here. When the code starts to store or send something new about a visitor, change those words in the same change, with `PRIVACY_UPDATED`.
- Errors on the two live sites go to the Sentry project `madewithrattle`, tagged with `site` and `side`. Previews and local runs send nothing. Sentry's library loads only when the first error happens, so import it only through `browser-errors.ts` and `server-errors.ts`.
- Every printed contact is `CONTACT_EMAIL` in `packages/catalogue/src/types.ts`.
- Neither site has accounts or payments, so there are no terms; add them with the first of those. The only form is the contact panel, and the route it posts to has the rate limit.

## Deploy

There are two Vercel projects, one per app, with root folders `apps/made` and `apps/show`. Each `vercel.json` installs and builds from the repository root. Every branch gets a preview. Production deploys and DNS changes need the owner's explicit go-ahead.

## Assets

The maraca is by Polyfork (https://polyfork.dev/asset/maraca-dc6dce), CC BY 4.0, and its credit must stay on both sites. The stills come from `tools/renders`, scripts for Baku (headless Blender). Those scripts run inside Blender, not Node, so lint skips them. The guilloche seals and the halftone floor follow ThreeUI (MIT).

Each app's `src/app/icon1.png` is its `icon.svg` drawn at 96 by 96, because Google's results need a square icon in a format they support. Draw it again when the SVG changes, and keep the name: an `icon.png` would replace the SVG on the page instead of joining it.
