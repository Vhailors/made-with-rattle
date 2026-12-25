/** Requests to GitHub that wait for its rate limits, and searches read past its 1,000-result cap. */
const token = process.env.GITHUB_TOKEN;

if (!token) throw new Error("GITHUB_TOKEN is not set; code search needs an authenticated request");

const ATTEMPTS = 6;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** How long GitHub asks a refused request to wait, or null when waiting does not help. */
function waitFor(response: Response, attempt: number): number | null {
  if (response.status >= 500) return attempt * 2000;

  if (response.status !== 403 && response.status !== 429) return null;
  const retryAfter = response.headers.get("retry-after");

  if (retryAfter) return Number(retryAfter) * 1000;

  // A plain 403 is a refusal, not a limit.
  if (response.headers.get("x-ratelimit-remaining") !== "0") return response.status === 429 ? 60_000 : null;

  return Math.max(0, Number(response.headers.get("x-ratelimit-reset")) * 1000 - Date.now()) + 1000;
}

async function request<T>(path: string, body?: string): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(`https://api.github.com${path}`, {
      method: body ? "POST" : "GET",
      body,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (response.ok) {
      // SAFETY: T names only fields GitHub's API documents for this path.
      return (await response.json()) as T;
    }

    const wait = attempt < ATTEMPTS ? waitFor(response, attempt) : null;

    if (wait === null) throw new Error(`GitHub ${path}: ${response.status} ${await response.text()}`);

    if (wait > 90_000) console.error(`GitHub's limit is used up; waiting ${Math.ceil(wait / 60_000)} minutes`);
    await sleep(wait);
  }
}

export const gh = <T>(path: string) => request<T>(path);

/**
 * One GraphQL query. GitHub answers null for a repository it no longer has and
 * still returns the rest, so only a reply with no data at all is an error.
 */
export async function graphql<T>(query: string): Promise<T> {
  const reply = await request<{ data?: T | null; errors?: unknown }>("/graphql", JSON.stringify({ query }));

  if (!reply.data) throw new Error(`GitHub GraphQL: ${JSON.stringify(reply.errors)}`);

  return reply.data;
}

/** Runs `work` over every item, at most `width` at a time. */
export async function pool<T>(items: T[], width: number, work: (item: T) => Promise<void>): Promise<void> {
  const queue = items.values();

  await Promise.all(
    Array.from({ length: width }, async () => {
      for (const item of queue) await work(item);
    }),
  );
}

/** The most results GitHub serves for one search, and the most on one page. */
const SEARCH_CAP = 1000;

const PAGE = 100;

export type Slicing = {
  /** The whole range the search covers. */
  range: [number, number];
  /** The qualifier that narrows the search to one part of the range. */
  qualifier: (from: number, to: number) => string;
  /** The value a given fraction of the way through a part. */
  at: (from: number, to: number, fraction: number) => number;
};

/**
 * Reads every result of a search. GitHub serves 1,000 results per query, so a
 * query with more is cut into parts of `slicing.range` until each part fits.
 * One request at a time: each search has its own limit per minute, and `gh`
 * waits when it is used up. Returns the queries GitHub did not answer in full.
 */
export async function searchAll<T>(
  kind: "code" | "repositories",
  query: () => string,
  slicing: Slicing,
  each: (item: T) => void,
): Promise<string[]> {
  const partial: string[] = [];

  const read = async (from: number, to: number): Promise<void> => {
    const q = `${query()} ${slicing.qualifier(from, to)}`;
    const pages = SEARCH_CAP / PAGE;

    for (let page = 1; page <= pages; page += 1) {
      const found = await gh<{ total_count: number; incomplete_results: boolean; items: T[] }>(
        `/search/${kind}?q=${encodeURIComponent(q)}&per_page=${PAGE}&page=${page}`,
      );

      for (const item of found.items) each(item);

      // GitHub corrects its count as pages are read, so a part can outgrow the cap on its last page.
      if ((page === 1 || page === pages) && found.total_count > SEARCH_CAP && to > from) {
        const parts = Math.min(Math.ceil(found.total_count / (SEARCH_CAP * 0.8)), to - from + 1);
        let start = from;

        for (let part = 1; part <= parts; part += 1) {
          const end = part === parts ? to : Math.max(start, Math.round(slicing.at(from, to, part / parts)));

          if (start > to) break;
          await read(start, end);
          start = end + 1;
        }

        return;
      }

      if (found.incomplete_results || (page === pages && found.total_count > SEARCH_CAP)) partial.push(q);

      if (found.items.length === 0 || page * PAGE >= found.total_count) return;
    }
  };

  await read(...slicing.range);

  return [...new Set(partial)];
}
