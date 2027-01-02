"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ContactButton } from "@rattle/catalogue/contact-panel";
import {
  GROUP_LABEL,
  GROUPS,
  KIND_LABEL,
  KINDS,
  PROVED,
  PROVED_LABEL,
  REACH_LABEL,
  REACH_STEPS,
  type Group,
  type Kind,
  type Proved,
} from "@rattle/catalogue/types";

import { LEDGER_PATH, PAGE, type LedgerEntry } from "@/lib/ledger";
import { WEEKLY_MAIL } from "@/lib/weekly-mail";

import { LegendGlyph, RouteRows, TrackSvg, leadFigure, reachWords } from "./line-track";

/** Counts over the whole ledger, made on the server because the browser starts with only the first lines. */
export type LedgerTotals = {
  counts: Record<Group | "all", number>;
  reach: number[];
  kinds: Kind[];
  /** The day of the launch batch, the earliest an entry was added. */
  launch: string;
};

const SORTS = ["ledger", "listed", "newest", "stars"] as const;

type Sort = (typeof SORTS)[number];

const isGroup = (value: string): value is Group => GROUPS.some((group) => group === value);

const isKind = (value: string): value is Kind => KINDS.some((kind) => kind === value);

const isSort = (value: string): value is Sort => SORTS.some((sort) => sort === value);

const SORT_LABEL: Record<Sort, string> = {
  ledger: "Ledger order",
  listed: "Newest listed",
  newest: "Newest push",
  stars: "Most stars",
};

const DAY_MS = 86_400_000;

const NEW_WINDOW_DAYS = 14;

// An entry counts as new when a refresh added it after the launch batch:
// the launch entries all share the earliest dateAdded, so they never show it.
function newSlugs(entries: LedgerEntry[], launch: string, refreshedAt: string) {
  const since = Date.parse(refreshedAt) - NEW_WINDOW_DAYS * DAY_MS;

  return new Set(
    entries.flatMap((entry) =>
      entry.dateAdded > launch && Date.parse(`${entry.dateAdded}T00:00:00Z`) >= since ? [entry.slug] : [],
    ),
  );
}

function matches(entry: LedgerEntry, query: string) {
  if (!query) return true;

  const haystack = [entry.name, entry.repo, entry.path, entry.summary, entry.contract?.code, entry.kind]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

const date = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "Not known";

const entryNo = (entries: LedgerEntry[], entry: LedgerEntry) => String(entries.indexOf(entry) + 1).padStart(3, "0");

/**
 * The ledger's map and its filters. `first` holds the first lines in ledger
 * order. Every other line comes from LEDGER_PATH the first time a visitor
 * searches, filters, sorts or asks for more, so the page itself stays small.
 */
export function Directory({ first, totals, refreshedAt }: { first: LedgerEntry[]; totals: LedgerTotals; refreshedAt: string }) {
  const [entries, setEntries] = useState(first);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group | "all">("all");
  const [kind, setKind] = useState<Kind | "all">("all");
  const [proved, setProved] = useState<Proved[]>([]);
  const [sort, setSort] = useState<Sort>("ledger");
  const [limit, setLimit] = useState(PAGE);
  const [pinned, setPinned] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const hydrated = useRef(false);
  const asked = useRef(false);
  const { counts } = totals;
  const whole = entries.length >= counts.all;
  const touched = query.trim() !== "" || group !== "all" || kind !== "all" || proved.length > 0 || sort !== "ledger" || limit > PAGE;

  const readWhole = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    setFailed(false);
    fetch(LEDGER_PATH)
      .then(async (response) => {
        if (!response.ok) throw new Error(`${LEDGER_PATH} answered ${response.status}`);
        const all: LedgerEntry[] = await response.json();

        setEntries(all);
      })
      .catch(() => {
        asked.current = false;
        setFailed(true);
      });
  }, []);

  useEffect(() => {
    if (touched && !whole) readWhole();
  }, [touched, whole, readWhole]);

  // Filters live in the address so a filtered ledger can be shared. Each
  // parameter is left out at its default, and a value the lists do not know
  // falls back to that default.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const g = params.get("group");

    if (g && isGroup(g)) setGroup(g);
    const q = params.get("q");

    if (q) setQuery(q);
    const k = params.get("kind");

    if (k && isKind(k)) setKind(k);
    const chosen = new Set(params.get("proved")?.split(","));
    const p = PROVED.filter((value) => chosen.has(value));

    if (p.length > 0) setProved(p);
    const s = params.get("sort");

    if (s && isSort(s)) setSort(s);

    hydrated.current = true;
  }, []);
  useEffect(() => setLimit(PAGE), [group, query, kind, proved, sort]);
  useEffect(() => {
    if (!hydrated.current) return;
    const params = new URLSearchParams(window.location.search);

    const set = (name: string, value: string, fallback: string) =>
      value === fallback ? params.delete(name) : params.set(name, value);

    set("group", group, "all");
    set("q", query, "");
    set("kind", kind, "all");
    // PROVED order, so the same chips always give the same address.
    set("proved", PROVED.filter((value) => proved.includes(value)).join(","), "");
    set("sort", sort, "ledger");
    const search = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${search ? `?${search}` : ""}#ledger`);
  }, [group, query, kind, proved, sort]);

  const fresh = useMemo(() => newSlugs(entries, totals.launch, refreshedAt), [entries, totals.launch, refreshedAt]);

  const shown = useMemo(() => {
    const list = entries.filter(
      (entry) =>
        (group === "all" || entry.group === group) &&
        (kind === "all" || entry.kind === kind) &&
        proved.every((p) => entry.proved.includes(p)) &&
        matches(entry, query.trim()),
    );

    if (sort === "stars") return list.toSorted((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));

    if (sort === "listed")
      return list.toSorted((a, b) => b.dateAdded.localeCompare(a.dateAdded) || a.name.localeCompare(b.name));

    if (sort === "newest")
      return list.toSorted((a, b) => (b.lastPush ?? "").localeCompare(a.lastPush ?? "") || a.name.localeCompare(b.name));

    return list;
  }, [entries, group, kind, proved, query, sort]);

  // Until the whole ledger is here, only the untouched view and the groups have a known total.
  const total = whole ? shown.length : touched ? null : counts.all;

  const drawn = useMemo(() => new Set(shown.slice(0, limit).map((entry) => entry.slug)), [shown, limit]);

  // In ledger order the lines sit in their three groups; any other sort is one list.
  const bands = useMemo(
    () =>
      sort === "ledger"
        ? GROUPS.map((value) => {
            const items = shown.filter((entry) => entry.group === value);

            return { key: value, title: GROUP_LABEL[value], total: whole ? items.length : counts[value], items: items.filter((entry) => drawn.has(entry.slug)) };
          }).filter((band) => band.items.length > 0)
        : [{ key: sort, title: SORT_LABEL[sort], total: shown.length, items: shown.slice(0, limit) }],
    [shown, sort, drawn, limit, whole, counts],
  );

  // The plate shows the line under the pointer or focus, else the one clicked,
  // else the first exhibit; when a filter hides that entry it falls to the first line shown.
  const fallback = entries.find((entry) => entry.exhibit?.order === 1)?.slug ?? entries[0]?.slug;
  const wanted = pointed ?? pinned ?? fallback;
  const current = shown.find((entry) => entry.slug === wanted) ?? shown[0];

  const toggleProved = (value: Proved) =>
    setProved((list) => (list.includes(value) ? list.filter((p) => p !== value) : [...list, value]));

  const clear = () => {
    setQuery("");
    setGroup("all");
    setKind("all");
    setProved([]);
  };

  return (
    <div className="directory">
      <div className="controls" role="search" onFocus={readWhole} onPointerEnter={readWhole}>
        <div className="segs" role="group" aria-label="Group">
          {(["all", ...GROUPS] as const).map((value) => (
            <button key={value} type="button" className="seg" aria-pressed={group === value} onClick={() => setGroup(value)}>
              {value === "all" ? "All" : GROUP_LABEL[value]} <b>{counts[value].toLocaleString("en")}</b>
            </button>
          ))}
        </div>
        <label className="search">
          <span className="search__k">Search</span>
          <input
            type="search"
            value={query}
            placeholder="Name, contract or repository"
            aria-label="Search the ledger by name, contract or repository"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <p className="count" aria-live="polite">
          {total === null ? (
            "Reading the whole ledger"
          ) : (
            <>
              Showing <b>{total.toLocaleString("en")}</b> of {counts.all.toLocaleString("en")}
            </>
          )}
        </p>
      </div>

      <div className="refine" onFocus={readWhole} onPointerEnter={readWhole}>
        <div className="toggles" role="group" aria-label="What is proved">
          {PROVED.map((value) => (
            <button key={value} type="button" className="toggle" aria-pressed={proved.includes(value)} onClick={() => toggleProved(value)}>
              {PROVED_LABEL[value]}
            </button>
          ))}
        </div>
        <div className="selects">
          <label className="select">
            <span>Kind</span>
            <select value={kind} onChange={(event) => setKind(totals.kinds.find((value) => value === event.target.value) ?? "all")}>
              <option value="all">Every kind</option>
              {totals.kinds.map((value) => (
                <option key={value} value={value}>
                  {KIND_LABEL[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="select">
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(SORTS.find((value) => value === event.target.value) ?? "ledger")}>
              {SORTS.map((value) => (
                <option key={value} value={value}>
                  {SORT_LABEL[value]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="weekly-mail">
        <p>We don’t send a weekly email about new projects yet. If you ask, we’ll email you once when it starts.</p>
        <ContactButton className="nav__contact" subject={WEEKLY_MAIL}>
          {WEEKLY_MAIL}
        </ContactButton>
      </div>

      <div className="legend">
        <ul>
          <li>
            <LegendGlyph state="proved" />
            <span>Holds</span>
          </li>
          <li>
            <LegendGlyph state="not" />
            <span>Not claimed by the author</span>
          </li>
          <li>
            <LegendGlyph state="unchecked" />
            <span>Not checked yet</span>
          </li>
        </ul>
        <p>
          <span className="hint-wide">Point at a line to see its datasheet on the plate; click the line to keep it there.</span>
          <span className="hint-narrow">Tap a line to read its datasheet below the map.</span>
        </p>
      </div>

      <div className="mapwrap">
        <div className="map" onPointerLeave={() => setPointed(null)}>
          <div className="heads" aria-hidden="true">
            <span className="heads__entry">Entry</span>
            <ol className="stations">
              {REACH_STEPS.map((step, index) => (
                <li key={step}>
                  <span className="stations__name">{REACH_LABEL[step]}</span>
                  <span className="stations__n">{totals.reach[index]}</span>
                </li>
              ))}
            </ol>
            <span className="heads__fig">Lead figure</span>
          </div>

          {bands.map((band) => (
            <div key={band.key} className="band">
              <h3 className="band__h">
                {band.title}
                <span className="band__n">
                  {band.total.toLocaleString("en")} {band.total === 1 ? "entry" : "entries"}
                </span>
              </h3>
              {band.items.map((entry) => {
                const lead = leadFigure(entry);
                const on = entry.slug === current?.slug;

                return (
                  <article key={entry.slug} className={`sheet sheet--${entry.group} line${lead ? " has-fig" : ""}${on ? " is-on" : ""}`}>
                    <p className="line__name">
                      <span className="line__no">{entryNo(entries, entry)}</span>
                      <Link href={`/p/${entry.slug}`}>{entry.name}</Link>
                      {fresh.has(entry.slug) ? <span className="tag-new">New</span> : null}
                    </p>
                    <button
                      type="button"
                      className="line__track"
                      aria-controls="plate"
                      aria-expanded={on}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse") setPointed(entry.slug);
                      }}
                      onFocus={() => setPointed(entry.slug)}
                      onBlur={() => setPointed(null)}
                      onClick={() => {
                        setPinned(entry.slug);
                        setPointed(null);
                      }}
                    >
                      <span className="sr-only">
                        {entry.name}: {reachWords(entry)}. Show its datasheet.
                      </span>
                      <TrackSvg entry={entry} />
                      <span className="line__fig">{lead ? lead.value : <span className="line__none">No figure</span>}</span>
                    </button>
                  </article>
                );
              })}
            </div>
          ))}

          {failed ? (
            <p className="empty" role="alert">
              The rest of the ledger did not load, so these are only its first {first.length} lines.{" "}
              <button type="button" className="linkish" onClick={readWhole}>
                Try again
              </button>
              , or open <a href="#kinds">a list by kind</a>.
            </p>
          ) : null}

          {(total ?? 0) > limit ? (
            <p className="more">
              <button type="button" className="btn" onClick={() => setLimit((value) => value + PAGE)}>
                Show {Math.min(PAGE, (total ?? 0) - limit)} more
              </button>
              <span>
                {limit.toLocaleString("en")} of {(total ?? 0).toLocaleString("en")} lines drawn. Search and filters cover them all.
              </span>
            </p>
          ) : null}

          {shown.length === 0 && whole ? (
            <p className="empty">
              No entry matches.{" "}
              <button type="button" className="linkish" onClick={clear}>
                Clear the filters
              </button>
              , or <a href="#submit">tell us about a project</a> that belongs here.
            </p>
          ) : null}
        </div>

        {current ? (
          <aside id="plate" className="plate" aria-label="Datasheet of the line you point at" aria-live="polite">
            <Plate entry={current} number={entryNo(entries, current)} />
          </aside>
        ) : null}
      </div>
    </div>
  );
}

function Plate({ entry, number }: { entry: LedgerEntry; number: string }) {
  const lead = leadFigure(entry);
  const rest = entry.numbers.filter((n) => n.value !== lead?.value);
  const pictures = entry.pictures.filter((picture) => picture.src);
  const [first] = pictures;

  return (
    <section className="plate__sheet" aria-label={`Datasheet: ${entry.name}`}>
      <div className="plate__strip">
        <span className="plate__no">No. {number}</span>
        <span>{GROUP_LABEL[entry.group]}</span>
        <span>{KIND_LABEL[entry.kind]}</span>
      </div>
      <div className="plate__body">
        <h3 className="plate__name">{entry.name}</h3>
        <p className="plate__where">
          {entry.repo}
          {entry.branch !== "main" ? ` at ${entry.branch}` : ""}
          {entry.path ? (
            <>
              <br />
              {entry.path}
            </>
          ) : null}
        </p>
        <p className="plate__summary">{entry.summary}</p>
        {entry.status !== "code" ? (
          <div className="nocode">
            <p className="nocode__h">Name only so far</p>
            <p>{entry.description}</p>
          </div>
        ) : null}
        {first ? (
          <figure className="pic pic--lead">
            <img src={first.src!} alt={first.caption} width={first.width ?? undefined} height={first.height ?? undefined} loading="lazy" />
            <figcaption>
              {first.caption} <span className="credit">{first.credit}</span>
            </figcaption>
          </figure>
        ) : null}
        <h4 className="h4">How far its proof reaches</h4>
        <RouteRows entry={entry} />
        {lead ? (
          <div className="figure">
            <p className="figure__v">{lead.value}</p>
            <p className="figure__l">
              {lead.label}. {lead.source ? <a href={lead.source}>Source</a> : null}
            </p>
          </div>
        ) : null}
        {rest.length > 0 ? (
          <ul className="nums">
            {rest.map((n) => (
              <li key={n.value + n.label}>
                <span className="nums__v">{n.value}</span>
                <span className="nums__l">
                  {n.label}. <a href={n.source}>Source</a>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        {entry.contract ? (
          <>
            <h4 className="h4">Contract</h4>
            <p className="file">
              <a href={entry.contract.url}>{entry.contract.file}</a>
            </p>
            <pre className="code">
              <code>{entry.contract.code}</code>
            </pre>
          </>
        ) : null}
        <h4 className="h4">Proved</h4>
        <ul className="tags">
          {entry.proved.length > 0 ? (
            entry.proved.map((p) => <li key={p}>{PROVED_LABEL[p]}</li>)
          ) : (
            <li className="is-none">Not stated</li>
          )}
        </ul>
        <dl className="facts">
          <div>
            <dt>Licence</dt>
            <dd>{entry.license ?? "Not recorded here"}</dd>
          </div>
          <div>
            <dt>Stars</dt>
            <dd>{entry.stars.toLocaleString("en")}</dd>
          </div>
          <div>
            <dt>Last push</dt>
            <dd>{date(entry.lastPush)}</dd>
          </div>
          <div>
            <dt>Listed</dt>
            <dd>{date(entry.dateAdded)}</dd>
          </div>
        </dl>
        <div className="plate__acts">
          <Link className="btn btn--small" href={`/p/${entry.slug}`}>
            Open the datasheet
          </Link>
          <a className="btn btn--small" href={entry.homepage}>
            Open on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
