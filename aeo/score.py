#!/usr/bin/env python3
"""Score one site by the rubric in rubric.md. Standard library only.

  python3 aeo/score.py <site> [--base http://localhost:3711] [--sample 60]
                       [--links-from full.json] [--lighthouse file.json ...] [--out score.json]

<site> is madewithrattle.com or rattle.show. --base reads a local build and treats
its links to the real domain as its own. --sample fetches only that many datasheets,
so a live audit does not wake the database for every page; the two checks that need
the whole link graph are then taken from --links-from, a full score of the same code.
"""
import argparse, concurrent.futures, gzip, html, json, pathlib, re, time, urllib.error, urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urldefrag, urljoin, urlsplit

HERE = pathlib.Path(__file__).parent
SKIP = {"script", "style", "noscript", "template", "svg"}
BLOCK = {"p", "div", "li", "td", "th", "dt", "dd", "pre", "figcaption", "section", "article", "header", "footer", "nav", "br", "tr",
         "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "summary", "aside", "main", "ul", "ol", "table", "caption"}
VOID = {"br", "img", "meta", "link", "input", "source", "hr", "wbr", "col", "area", "base", "embed", "track"}
SEARCH_BOTS = ["Googlebot", "bingbot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"]


class Page(HTMLParser):
    """The facts the checks need, read from the HTML a crawler gets without JavaScript."""

    def __init__(self, url):
        super().__init__(convert_charrefs=True)
        self.url, self.title, self.description, self.canonical, self.robots = url, "", None, None, ""
        self.links, self.images, self.headings, self.words, self.paragraphs, self.ld = [], [], [], [], [], []
        self.sections = [{"heading": "", "text": [], "links": []}]
        self.tags, self.labelled_drawing, self.media_links = set(), False, 0
        self._skip, self._in, self._buf, self._ldbuf, self._svg = 0, None, [], None, 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.add(tag)
        if tag == "svg" and (a.get("aria-label") or a.get("role") == "img"):
            self.labelled_drawing = True
        if tag == "script" and a.get("type") == "application/ld+json":
            self._ldbuf = []
        if tag in SKIP:
            self._skip += 1
            return
        if self._skip:
            return
        if tag == "meta" and a.get("name") == "description":
            self.description = a.get("content")
        if tag == "meta" and a.get("name") == "robots":
            self.robots = a.get("content") or ""
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "img":
            self.images.append(a)
        if tag == "a" and a.get("href") and not re.match(r"(mailto|tel|javascript|data):", a["href"]):
            self.links.append(a["href"])
            self.sections[-1]["links"].append(a["href"])
        if tag == "title" and not self.title:
            self._in, self._buf = "title", []
        if re.fullmatch(r"h[1-6]", tag):
            self.headings.append(int(tag[1]))
            self.sections.append({"heading": "", "text": [], "links": []})
            self._in, self._buf = tag, []
        if tag == "p":
            self._in, self._buf = "p", []
        if tag in BLOCK:
            self.words.append(" ")

    def handle_endtag(self, tag):
        if tag == "script" and self._ldbuf is not None:
            self.ld.append("".join(self._ldbuf))
            self._ldbuf = None
        if tag in SKIP:
            self._skip = max(0, self._skip - 1)
            return
        if self._skip:
            return
        if tag == self._in:
            text = " ".join("".join(self._buf).split())
            if tag == "title":
                self.title = text
            elif tag == "p":
                self.paragraphs.append(text)
            else:
                self.sections[-1]["heading"] = text
            self._in = None
        if tag in BLOCK:
            self.words.append(" ")
            self.sections[-1]["text"].append(" ")

    def handle_data(self, data):
        if self._ldbuf is not None:
            self._ldbuf.append(data)
        if self._skip:
            return
        if self._in:
            self._buf.append(data)
        if self._in == "title":
            return
        self.words.append(data)
        if not (self._in or "").startswith("h"):
            self.sections[-1]["text"].append(data)

    @property
    def text(self):
        return " ".join("".join(self.words).split())


def fetch(url, agent="Mozilla/5.0 (compatible; rattle-site-score/1.0)"):
    class Stay(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *_):
            return None

    request = urllib.request.Request(url, headers={"User-Agent": agent, "Accept-Encoding": "gzip"})
    start = time.monotonic()
    try:
        with urllib.request.build_opener(Stay).open(request, timeout=40) as r:
            status, headers, body = r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        status, headers, body = e.code, e.headers, e.read()
    sent = len(body)
    if headers.get("Content-Encoding") == "gzip":
        body = gzip.decompress(body)
    return {"status": status, "headers": headers, "body": body.decode("utf-8", "replace"), "ms": (time.monotonic() - start) * 1000, "sent": sent}


def ld_nodes(page):
    out = []
    for raw in page.ld:
        try:
            data = json.loads(raw)
        except ValueError:
            return None
        stack = [data]
        while stack:
            node = stack.pop()
            if isinstance(node, dict):
                out.append(node)
                stack.extend(node.values())
            elif isinstance(node, list):
                stack.extend(node)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("site")
    ap.add_argument("--base")
    ap.add_argument("--sample", type=int)
    ap.add_argument("--links-from")
    ap.add_argument("--lighthouse", nargs="*", default=[])
    ap.add_argument("--out")
    args = ap.parse_args()
    domain = f"https://{args.site}"
    base = (args.base or domain).rstrip("/")

    def own(url):
        """The path of a link inside this site, else None."""
        full = urldefrag(urljoin(base + "/", url))[0]
        for root in (base, domain, f"https://www.{args.site}"):
            if full == root or full.startswith(root + "/") or full.startswith(root + "?"):
                path = urlsplit(full).path or "/"
                return path if path == "/" else path.rstrip("/")
        return None

    robots = fetch(f"{base}/robots.txt")
    sitemap = fetch(f"{base}/sitemap.xml")
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    listed = {}
    for node in ET.fromstring(sitemap["body"]).findall("s:url", ns):
        path = own(node.findtext("s:loc", "", ns))
        if path:
            listed[path] = node.findtext("s:lastmod", None, ns)

    seen, pages, files, depth = set(), {}, {}, {"/": 0}

    def load(path):
        got = fetch(base + path)
        page = None
        if got["status"] == 200 and "text/html" in (got["headers"].get("Content-Type") or ""):
            page = Page(path)
            page.feed(got["body"])
            page.text_cached = page.text
        got["body"] = "" if page else got["body"][:200]
        return path, got, page

    sheets = [p for p in listed if p.startswith("/p/")]
    allowed = None
    if args.sample and len(sheets) > args.sample:
        step = len(sheets) / args.sample
        allowed = {sheets[int(i * step)] for i in range(args.sample)}
    fits = lambda p: not (allowed is not None and p.startswith("/p/") and p not in allowed)

    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        def visit(paths):
            for path, got, page in pool.map(load, paths):
                files[path] = got
                if page:
                    page.targets = {t for t in map(own, page.links) if t}
                    pages[path] = page
        frontier = ["/"]
        while frontier:  # breadth first, so depth is the fewest clicks from the home page
            seen.update(frontier)
            visit(frontier)
            following = {}
            for path in frontier:
                for target in pages[path].targets if path in pages else ():
                    if target not in seen:
                        following.setdefault(target, depth[path] + 1)
            depth.update({p: d for p, d in following.items() if p not in depth})
            frontier = [p for p in following if fits(p)]
        reached = set(depth)
        visit([p for p in listed if p not in seen and fits(p)])
        bots = dict(zip(SEARCH_BOTS, pool.map(lambda b: fetch(base + "/", f"Mozilla/5.0 (compatible; {b}/1.0)")["status"], SEARCH_BOTS)))
        key = re.search(r'INDEXNOW_KEY = "(\w+)"', (HERE.parent / "packages/catalogue/src/sites.ts").read_text()).group(1)
        indexnow = fetch(f"{base}/{key}.txt")["status"] == 200

    P = list(pages.values())
    findings = []

    def share(test, items, what):
        items = list(items)
        bad = [i for i in items if not test(i)]
        if bad:
            findings.append({"check": what, "count": len(bad), "of": len(items), "examples": [getattr(b, "url", b) for b in bad[:5]]})
        return (len(items) - len(bad)) / len(items) if items else 1.0

    def yes(ok, what):
        if not ok:
            findings.append({"check": what, "count": 1, "of": 1, "examples": []})
        return 1.0 if ok else 0.0

    broken = {p for p, got in files.items() if got["status"] >= 400}
    titles, descriptions, texts = {}, {}, {}
    for p in P:
        titles.setdefault(p.title, []).append(p.url)
        descriptions.setdefault(p.description, []).append(p.url)
        texts.setdefault(p.text_cached, []).append(p.url)
    content = [p for p in P if not p.url.startswith("/p/")]
    nodes = {p.url: ld_nodes(p) for p in P}
    types = lambda p: {t for n in nodes[p.url] or [] for t in ([n["@type"]] if isinstance(n.get("@type"), str) else n.get("@type") or [])}
    home = pages["/"]
    head = files["/"]["headers"]
    skips = lambda hs: any(b > a + 1 for a, b in zip(hs, hs[1:]))
    robots_ok = lambda bot: not re.search(r"(?im)^user-agent:\s*(\*|%s)\s*(?:\n(?!user-agent).*)*?\ndisallow:\s*/\s*$" % re.escape(bot), robots["body"])
    outside = lambda link: link.startswith("http") and own(link) is None and not re.search(r"madewithrattle\.com|rattle\.show|raijuna|polyfork|localhost", link)

    links = {
        "linked": share(lambda p: p in reached, listed, "OpenSEO orphan-page: a sitemap page no page links to"),
        "shallow": share(lambda p: depth.get(p, 99) < 5, listed, "OpenSEO deep-page: five or more clicks from the home page"),
    }
    if allowed is not None:
        findings[:] = [f for f in findings if "orphan" not in f["check"] and "deep-page" not in f["check"]]
        source = json.loads(pathlib.Path(args.links_from).read_text()) if args.links_from else {}
        links = source.get("links", links)
        findings += [{**f, "from": args.links_from} for f in source.get("findings", []) if "orphan" in f["check"] or "deep-page" in f["check"]]

    # --- AEO: questions first, because a page is only quotable where it answers one.
    questions, answered = json.loads((HERE / "questions.json").read_text())[args.site], []
    table = []
    for q in questions:
        hit = None
        for page in sorted(content, key=lambda p: (p.url == "/", p.url)):
            for s in page.sections[1:]:
                opening = s["heading"] + " " + " ".join("".join(s["text"]).split()[:60])
                if all(re.search(n, opening, re.I) for n in q["needs"]) and re.search(q.get("heading", ""), s["heading"], re.I):
                    if hit is None or (not hit["sourced"] and any(map(outside, s["links"]))):
                        hit = {"page": page.url, "heading": s["heading"], "sourced": any(map(outside, s["links"]))}
        table.append({**{k: q[k] for k in ("id", "question")}, "answer": hit})
        if hit:
            answered.append(hit)
    unanswered = [t["question"] for t in table if not t["answer"]]
    if unanswered:
        findings.append({"check": "Questions no section answers in its first 60 words", "count": len(unanswered), "of": len(table), "examples": unanswered})
    unsourced = [t["question"] for t in table if t["answer"] and not t["answer"]["sourced"]]
    if unsourced:
        findings.append({"check": "Answers whose own section links no outside source", "count": len(unsourced), "of": len(answered), "examples": unsourced})
    third = home.text_cached[: int(len(home.text_cached) * 0.3)]
    paragraphs = [t for p in content for t in p.paragraphs]
    all_types = {t for p in P for t in types(p)}

    aeo = {
        "Citability (25)": [
            (15, "Questions answered in the first 60 words of a section", len(answered) / len(table)),
            (5, "Those answers link an outside source", sum(a["sourced"] for a in answered) / len(answered) if answered else 0.0),
            (5, "The home page says what Rattle is in its first third", yes(re.search(r"Rattle(,| is) (a |an )?(Anthropic|programming)", third) is not None, "No definition of Rattle in the first third of the home page")),
        ],
        "Structure (20)": [
            (5, "No heading level is skipped", share(lambda p: not skips(p.headings), P, "OpenSEO heading-order-skip")),
            (5, "Answers sit under headings asked as questions or naming the topic", sum(bool(re.search(r"\?$|rattle|antt|proof", a["heading"], re.I)) for a in answered) / len(answered) if answered else 0.0),
            (5, "Paragraphs of 80 words or fewer", share(lambda t: len(t.split()) <= 80, paragraphs, "Paragraphs over 80 words")),
            (5, "Text pages hold a list or a table in their content", share(lambda p: bool({"ol", "table", "dl"} & p.tags), content, "Text pages without a list or table")),
        ],
        "Multi-modal (15)": [
            (3, "Captioned pictures or code", yes(any("figcaption" in p.tags for p in P), "No captioned figure")),
            (3, "A labelled drawing or chart", yes(any(p.labelled_drawing for p in content), "No labelled drawing on a text page")),
            (3, "Something to use, not only read", yes(any({"input", "button", "textarea", "canvas"} & p.tags for p in content), "Nothing interactive")),
            (3, "Media described in structured data", yes(bool({"ImageObject", "VideoObject"} & all_types), "No ImageObject or VideoObject")),
            (3, "Video, shown or linked", yes("video" in {t for p in P for t in p.tags} or any(re.search(r"youtube\.com/watch|youtu\.be/|vimeo\.com/\d", l) for p in content for l in p.links), "No video")),
        ],
        "Authority (20)": [
            (4, "Text pages show a date and give dateModified", share(lambda p: bool(re.search(r"\b(20\d\d)\b", p.text_cached)) and any("dateModified" in n for n in nodes[p.url] or []), content, "Text pages without a visible date and dateModified")),
            (4, "Text pages cite an outside primary source", share(lambda p: any(map(outside, p.links)), content, "Text pages that link no outside source")),
            (4, "The publisher is named on the page and in the data", share(lambda p: "Raijuna" in p.text_cached and any(n.get("name") == "Raijuna" for n in nodes[p.url] or []), P, "Pages that do not name their publisher")),
            (4, "OFF-SITE: an entry in Wikipedia or Wikidata", 0.0),
            (4, "OFF-SITE: named on Reddit, YouTube or LinkedIn", 0.0),
        ],
        "Access (20)": [
            (5, "The text is in the HTML, without JavaScript", share(lambda p: len(p.text_cached.split()) >= 20 and p.headings, P, "OpenSEO javascript-rendering-suspected")),
            (10, "Search and answer crawlers are allowed and get a 200", share(lambda b: bots[b] == 200 and robots_ok(b), SEARCH_BOTS, "Crawlers refused")),
            (5, "The sitemap lists every page that can be read", share(lambda p: p.url in listed, P, "Pages missing from the sitemap")),
        ],
    }
    offsite = 8
    aeo_points = sum(w * v for rows in aeo.values() for w, _, v in rows)

    performance = []
    for name in args.lighthouse:
        report = json.loads(pathlib.Path(name).read_text())
        performance.append((report["finalDisplayedUrl"], report["configSettings"]["formFactor"], report["categories"]["performance"]["score"]))
    best = {}
    for url, form, score in performance:  # other work on the computer only slows a run, so the best of several is the nearest to true
        best[url, form] = max(score, best.get((url, form), 0))
    speed = sum(best.values()) / len(best) if best else None

    mean = lambda values: sum(values) / len(values)
    site_types = {"WebSite", "Organization", "ComputerLanguage"}
    seo = {
        "Technical (22)": [22, {
            "Pages answer 200": share(lambda p: files[p]["status"] == 200, files, "OpenSEO broken-page or server-error"),
            "No broken internal link": share(lambda p: not (p.targets & broken), P, "OpenSEO broken-internal-link"),
            "Answers within 1.5 s": share(lambda p: files[p.url]["ms"] <= 1500, P, "OpenSEO slow-response"),
            "Indexable": share(lambda p: "noindex" not in p.robots, P, "OpenSEO noindex-page"),
            "Canonical names the page itself": share(lambda p: p.canonical is not None and own(p.canonical) == p.url, P, "OpenSEO canonicalized-page or no canonical"),
            "Linked from a page": links["linked"],
            "Under five clicks deep": links["shallow"],
            "robots.txt allows crawling and names the sitemap": yes(robots["status"] == 200 and "sitemap:" in robots["body"].lower() and robots_ok("Googlebot"), "robots.txt"),
            "Sitemap entries are dated": share(lambda p: bool(listed[p]), listed, "Sitemap entries without lastmod"),
            "Safe headers, and none naming the framework": yes(head.get("X-Content-Type-Options") == "nosniff" and bool(head.get("Referrer-Policy")) and not head.get("X-Powered-By"), "nosniff or Referrer-Policy missing, or X-Powered-By sent"),
            "IndexNow key served": yes(indexnow, "IndexNow key file"),
        }],
        "Content (23)": [23, {
            "150 words or more": share(lambda p: len(p.text_cached.split()) >= 150, P, "OpenSEO thin-content"),
            "No two pages with the same text": share(lambda p: len(texts[p.text_cached]) == 1, P, "OpenSEO duplicate-content"),
            "What people ask is answered": len(answered) / len(table),
            "Sources, dates and publisher shown": mean([v for w, _, v in aeo["Authority (20)"][:3]]),
        }],
        "On-page (20)": [20, {
            "Title of 10 to 60 characters": share(lambda p: 10 <= len(p.title) <= 60, P, "OpenSEO title missing, too short or too long"),
            "Title is its own": share(lambda p: len(titles[p.title]) == 1, P, "OpenSEO duplicate-title"),
            "Description of 70 to 160 characters": share(lambda p: 70 <= len(p.description or "") <= 160, P, "OpenSEO meta-description missing, too short or too long"),
            "Description is its own": share(lambda p: len(descriptions[p.description]) == 1, P, "OpenSEO duplicate-meta-description"),
            "One h1": share(lambda p: p.headings.count(1) == 1, P, "OpenSEO missing-h1 or multiple-h1"),
            "No heading level skipped": share(lambda p: not skips(p.headings), P, "OpenSEO heading-order-skip (on-page)"),
            "Links onward": share(lambda p: bool(p.links), P, "OpenSEO no-outgoing-links"),
        }],
        "Schema (10)": [10, {
            "Valid JSON-LD": share(lambda p: bool(nodes[p.url]), P, "Pages without readable JSON-LD"),
            "A type for the page, beyond the site's": share(lambda p: bool(types(p) - site_types), P, "Pages without a type of their own"),
            "Breadcrumbs below the home page": share(lambda p: "BreadcrumbList" in types(p), [p for p in P if p.url != "/"], "Pages without BreadcrumbList"),
        }],
        "Performance (10)": [10, {"Lighthouse performance, best run of each page and device": speed}],
        "AI readiness (10)": [10, {"The AEO score below": aeo_points / 100}],
        "Images (5)": [5, {
            "Every image has an alt attribute": share(lambda p: all("alt" in i for i in p.images), P, "OpenSEO images-missing-alt"),
            "Every image states its size": share(lambda p: all(i.get("height") or i.get("width") for i in p.images), P, "Images without width or height"),
        }],
    }
    without_speed = sum(weight * mean(list(checks.values())) for name, (weight, checks) in seo.items() if name != "Performance (10)") / 90 * 100
    if speed is None:
        findings.append({"check": "Performance not measured in this run; the SEO score is scaled over the other 90 points", "count": 1, "of": 1, "examples": []})
        seo_points = without_speed
    else:
        seo_points = without_speed * 0.9 + 10 * speed

    result = {
        "site": args.site, "read_from": base, "date": time.strftime("%Y-%m-%d"),
        "pages_read": len(P), "pages_in_sitemap": len(listed), "sampled": allowed is not None,
        "seo": round(seo_points, 1), "seo_without_speed": round(without_speed, 1), "aeo": round(aeo_points, 1), "aeo_on_site": round(aeo_points / (100 - offsite) * 100, 1),
        "seo_checks": {k: {"points": round(w * mean([v for v in c.values() if v is not None] or [0]), 2), "checks": {n: None if v is None else round(v, 4) for n, v in c.items()}} for k, (w, c) in seo.items()},
        "aeo_checks": {k: {"points": round(sum(w * v for w, _, v in rows), 2), "checks": {n: [round(w * v, 2), w] for w, n, v in rows}} for k, rows in aeo.items()},
        "links": links, "lighthouse": [{"url": u, "device": f, "best_performance": s} for (u, f), s in best.items()],
        "home_html_kb": {"sent": round(files["/"]["sent"] / 1024), "words": len(home.text_cached.split())},
        "questions": table, "findings": findings,
    }
    if args.out:
        pathlib.Path(args.out).write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")
    print(f"{args.site} from {base}: SEO {result['seo']} ({result['seo_without_speed']} without speed), AEO {result['aeo']} of 100 ({result['aeo_on_site']} of the points a site can earn by itself); {len(P)} pages read")
    for k, v in {**result["seo_checks"], **result["aeo_checks"]}.items():
        print(f"  {k}: {v['points']}")
    for f in findings:
        print(f"  - {f['check']}: {f['count']} of {f['of']}  {str(f['examples'])[:260]}")


if __name__ == "__main__":
    main()
