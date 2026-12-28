import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const GUIDE = upstreamFile("rattle/docs/GUIDE.md");

const REFERENCE = upstreamFile("rattle/docs/REFERENCE.md");

export const examples: Guide = {
  slug: "examples",
  name: "Rattle code examples",
  heading: "Rattle by example: real programs and six short code examples",
  title: "Best Rattle program examples and six code walkthroughs",
  description:
    "Start with a verified compiler or a ray tracer written in Rattle, then read six short examples from hello world to two threads.",
  lede: (
    <>
      Start with exprc to follow one input all the way to a printed answer. The six shorter examples below come from Anthropic&apos;s own guide, reference and tests, under Apache-2.0, in order of difficulty.
      The first needs no proof at all. Each one adds a single idea, and says what is proved and what is not.
    </>
  ),
  modified: "2026-12-28",
  sections: [
    {
      id: "programs",
      heading: "What are the best examples of real programs written in Rattle?",
      body: (
        <>
          <p>
            For a first proof, pick <Link href="/p/exprc">exprc</Link>. Its compiler turns <code>1 2 add 7 mul neg</code> into
            a Linux executable that <a href={upstreamFile("rattle/examples/exprc/README.md#L6-L8")}>prints −21</a>.
            You can check the answer by hand: add 1 and 2, multiply by 7 and negate the result. The{" "}
            <a href={upstreamFile("rattle/examples/exprc/src/lib.rt#L33-L37")}>compiler contract</a> connects the output
            to the interpreter for every expression.
          </p>
          <p>
            For performance work, pick the <Link href="/p/ray-tracer">ray tracer</Link>. Its{" "}
            <a href={upstreamFile("rattle/examples/ray_tracer/README.md")}>comparison with Embree</a> separates small scenes
            from scenes with millions of objects. Start with the scene size closest to yours.
          </p>
        </>
      ),
    },
    {
      id: "hello",
      heading: "What does hello world look like in Rattle?",
      body: (
        <>
          <p>
            Hello world in Rattle is nearly Rust. The first line picks the Rust dialect, in which code needs no contract. This
            is <a href={upstreamFile("rattle/tests/programs/hello/src/main.rt")}>the version in Rattle&apos;s tests</a>, without
            its licence header and one comment:
          </p>
          <pre className="code">
            <code>{`#![dialect(Rust)]

use std::io::{self, Write};
use std::process::ExitCode;

fn main() -> io::Result<ExitCode> {
    let text = "hello\\n";
    io::stdout().write_all(text.as_bytes())?;
    Ok(ExitCode::SUCCESS)
}`}</code>
          </pre>
          <p>
            A proof of such a program says only that it is safe. In this dialect it may still panic, run forever or print the
            wrong text.
          </p>
        </>
      ),
    },
    {
      id: "contract",
      heading: "What does a Rattle function with a contract look like?",
      body: (
        <>
          <p>
            Like a Rust function with one more clause between the result type and the body. <code>max</code> promises to return
            the larger number, and <code>#[total]</code> promises that it neither panics nor runs forever. It is{" "}
            <a href={GUIDE}>the guide&apos;s first contract</a>:
          </p>
          <pre className="code">
            <code>{`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}`}</code>
          </pre>
          <p>
            <code>specs.larger</code> is defined in the crate&apos;s own <code>specs</code> folder. Its proof is one line per
            branch of the <code>if</code>; <Link href="/rattle/contracts">How to write a contract</Link> shows both.
          </p>
        </>
      ),
    },
    {
      id: "borrow",
      heading: "How does a Rattle contract describe a change?",
      body: (
        <>
          <p>
            With <code>old</code> and <code>new</code>. For a mutable reference, <code>self.old</code> is the value before the
            call and <code>self.new</code> the value when the borrow ends. So <a href={GUIDE}>this contract</a> on{" "}
            <code>push</code> reads: the new list is the old one with <code>value</code> at the end.
          </p>
          <pre className="code">
            <code>{`pub fn push(&mut self, value: T)
    ensures { self.new ≡ self.old ++ [ value ] }`}</code>
          </pre>
          <p>
            It rules out more than it seems to. A push that lost an element, reordered the list or added the value twice would
            not meet it.
          </p>
        </>
      ),
    },
    {
      id: "loop",
      heading: "What does a proved loop look like in Rattle?",
      body: (
        <>
          <p>
            The code is an ordinary loop; its invariant lives in a separate file. This function from{" "}
            <a href={REFERENCE}>the reference</a> counts the readings above a limit. The contract compares it with a small
            recursive definition of the same count:
          </p>
          <pre className="code">
            <code>{`#[total]
fn count_above(readings: &[u32], limit: u32) -> usize
    ensures { result ≡ specs.above limit readings.now }
{
    let mut count = 0;
    for &x in readings {
        if x > limit {
            count += 1;
        }
    }
    count
}`}</code>
          </pre>
          <p>The invariant has two halves, joined by ×:</p>
          <pre className="code">
            <code>{`loop-x = λ now.
  (now.count + above now.limit now.x-iterator
    ≡ above now.limit now.readings.now)
  × (now.count + length now.x-iterator
    ≤ length now.readings.now);`}</code>
          </pre>
          <p>
            The first half says that what is counted, plus what is left to count, is the answer. When nothing is left, that is
            the contract. The second half shows that <code>count</code> cannot overflow. The default tactic proves the rest.
            Line breaks are ours.
          </p>
        </>
      ),
    },
    {
      id: "invariant",
      heading: "How does a Rattle type keep a promise?",
      body: (
        <>
          <p>
            With a <code>ghost</code> field, which exists only in proofs. Code that makes or changes an <code>Even</code> has to
            prove that <code>n</code> is even, and code that receives one may rely on it. The type is from{" "}
            <a href={GUIDE}>the guide</a>:
          </p>
          <pre className="code">
            <code>{`#[derive(Drop)]
pub struct Even {
    n: u8,
    ghost even: { n % 2 ≡ 0 },
}`}</code>
          </pre>
          <p>
            <code>derive(Drop)</code> matters too. Without it the type is linear, and letting a value go out of scope is an
            error.
          </p>
        </>
      ),
    },
    {
      id: "threads",
      heading: "Can Rattle prove programs with threads?",
      body: (
        <>
          <p>
            Yes. In Rattle&apos;s tests, two threads each count to 50 twice, under a lock and with an atomic, and the contract
            says the total is exactly 200. This is the signature from{" "}
            <a href={upstreamFile("rattle/tests/programs/counter/src/main.rt")}>that program</a>:
          </p>
          <pre className="code">
            <code>{`fn count_on_two_threads<Brand>(tally: Tally<Brand>,
    left: Part<Brand>, right: Part<Brand>) -> u32
    requires { specs.AreNewShares (0, 1) left right }
    ensures { result ≡ 200 }
    total_if { 2 < this-call.lock_limit }
    panics_only_if { ⊥ }`}</code>
          </pre>
          <p>
            So no count is lost. The <code>total_if</code> line adds that no thread waits forever, as long as locks are taken in
            order of their level. <code>panics_only_if {"{ ⊥ }"}</code> means it never panics.
          </p>
        </>
      ),
    },
    {
      id: "more",
      heading: "Where are more Rattle examples?",
      body: (
        <>
          <p>
            Upstream has five larger examples: <Link href="/p/zlib">zlib</Link>, a <Link href="/p/ray-tracer">ray tracer</Link>,
            the compiler <Link href="/p/exprc">exprc</Link>, <Link href="/p/rounding">correct rounding</Link> and{" "}
            <a href={upstreamFile("rattle/examples/chunks/README.md")}>parallel work on chunks</a>. Its{" "}
            <a href="https://github.com/anthropics/rattle/tree/main/rattle/tests/programs">test programs</a> are smaller and
            cover one feature each.
          </p>
          <p>
            From the community, <Link href="/p/rattlebyexample">Rattle by Example</Link> has 78 more, and many entries in{" "}
            <Link href="/#ledger">the ledger</Link> quote their contract.
          </p>
        </>
      ),
    },
  ],
  sources: [
    { label: "exprc sample run", url: upstreamFile("rattle/examples/exprc/README.md#L6-L8") },
    { label: "exprc compiler contract", url: upstreamFile("rattle/examples/exprc/src/lib.rt#L33-L37") },
    { label: "Ray tracer benchmarks", url: upstreamFile("rattle/examples/ray_tracer/README.md") },
    { label: "A guide to Rattle", url: GUIDE },
    { label: "Rattle reference", url: REFERENCE },
    { label: "hello, a test program", url: upstreamFile("rattle/tests/programs/hello/src/main.rt") },
    { label: "counter, a test program with two threads", url: upstreamFile("rattle/tests/programs/counter/src/main.rt") },
  ],
  checked: "2026-12-22",
};
