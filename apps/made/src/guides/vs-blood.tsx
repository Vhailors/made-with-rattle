import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const BLOOD = "https://github.com/anomalyco/blood/blob/91786bc9cc203dec3d3cef5c72b75e278eae434b/README.md";

const RATTLE = upstreamFile("README.md");

export const vsBlood: Guide = {
  slug: "vs-blood",
  name: "Blood vs Rattle",
  heading: "Blood vs Rattle: when should you use each?",
  title: "Blood vs Rattle: when to use each language",
  description:
    "Use the same page-count bug to compare Blood’s search for a failing input with Rattle’s proof that a function keeps its contract.",
  lede: (
    <>
      Try <a href={`${BLOOD}#find-a-pagination-error`}>Blood</a> when you want a test to find a bug and shrink the failing input.
      Choose <a href={`${RATTLE}#overview`}>Rattle</a> when you want to prove a rule for every input your function allows.
    </>
  ),
  sections: [
    {
      id: "blood",
      heading: "How does Blood find a missing page?",
      body: (
        <>
          <p>
            Suppose a directory shows 25 rows per page. With 26 rows you need two pages, but integer division gives you
            just one. In <a href={`${BLOOD}#find-a-pagination-error`}>Blood’s example</a>, the test generates row counts
            and asks whether all the rows fit: <code>pages × 25 ≥ rows</code>.
          </p>
          <p>
            With seed zero, <code>blood test</code> finds a failure at 535 rows and shrinks it to a single row. Now the
            mistake is easy to see: the function gives you zero pages for one row.
          </p>
        </>
      ),
    },
    {
      id: "rattle",
      heading: "What would you prove in Rattle?",
      body: (
        <>
          <p>
            Ask for the fewest pages that fit all the rows. The Blood example’s rule alone would let a function
            return 100 pages for one row. Add a second rule: if you return any pages, one fewer must be too few.
          </p>
          <p>
            In <a href={`${RATTLE}#overview`}>Rattle’s contract notation</a>, the assumptions a caller must meet go in{" "}
            <code>requires</code>. Both rules belong in <code>ensures</code>, where the function must prove them. This is
            a proposed <Link href="/rattle/contracts">contract</Link>, not a proof we’ve run.
          </p>
        </>
      ),
    },
    {
      id: "limits",
      heading: "What if I need to ship the program?",
      body: (
        <p>
          For a service people rely on, keep both experiments separate from the deployed code.{" "}
          <a href={BLOOD}>Anomaly calls Blood early pre-alpha</a> and promises no backward compatibility before 1.0.{" "}
          <a href={RATTLE}>Anthropic warns against deploying Rattle</a>, an unaudited research preview it no longer maintains.
        </p>
      ),
    },
  ],
  sources: [
    { label: "Anomaly, Blood README and pagination test (read 31 Dec 2026)", url: BLOOD },
    { label: "Anthropic, Rattle README and contract example (read 31 Dec 2026)", url: RATTLE },
  ],
  checked: "2026-12-31",
  published: "2027-01-01",
};
