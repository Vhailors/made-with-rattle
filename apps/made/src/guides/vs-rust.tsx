import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const GUIDE = upstreamFile("rattle/docs/GUIDE.md");

const DIALECT = upstreamFile("rattle/tests/dialect/README.md");

export const vsRust: Guide = {
  slug: "vs-rust",
  name: "Rattle and Rust",
  heading: "Rattle vs Rust: what changes, and which to use",
  title: "Rattle vs Rust: the differences and when to use each",
  description:
    "Rattle borrows Rust's syntax and ownership, then asks for proofs where Rust checks at run time or trusts unsafe code. The differences, side by side.",
  lede: (
    <>
      Rattle looks like Rust and keeps its ownership rules. The difference is what happens where types are not enough: Rust
      checks at run time or trusts an <code>unsafe</code> block, and Rattle asks for a proof. Use Rust for software you
      ship. Use Rattle to learn or research how far proofs can go.
    </>
  ),
  sections: [
    {
      id: "difference",
      heading: "What is the difference between Rattle and Rust?",
      body: (
        <>
          <p>
            Both have owners, borrows, traits, generics and pattern matching. Rattle adds a contract to a function and a
            proof that the code keeps it. It also changes several defaults that a Rust programmer relies on. The Rattle
            column is from <a href={GUIDE}>its guide</a>; the Rust column is from{" "}
            <a href="https://doc.rust-lang.org/reference/">the Rust Reference</a> and{" "}
            <a href="https://doc.rust-lang.org/book/">the Rust book</a>.
          </p>
          <div className="tablewrap">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">Topic</th>
                  <th scope="col">Rust</th>
                  <th scope="col">Rattle</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Integer overflow in a + b</th>
                  <td>Panics in debug builds, wraps in release builds by default</td>
                  <td>You prove that it cannot happen</td>
                </tr>
                <tr>
                  <th scope="row">Index out of bounds in a[i]</th>
                  <td>Checked at run time, panics</td>
                  <td>You prove that i is in bounds</td>
                </tr>
                <tr>
                  <th scope="row">unsafe code</th>
                  <td>The programmer vouches for it</td>
                  <td>Proved like the rest</td>
                </tr>
                <tr>
                  <th scope="row">A value going out of scope</th>
                  <td>Dropped</td>
                  <td>An error, unless its type implements Drop</td>
                </tr>
                <tr>
                  <th scope="row">Panic</th>
                  <td>Unwinds by default, can be set to abort</td>
                  <td>Always aborts, with no destructors run</td>
                </tr>
                <tr>
                  <th scope="row">Generics</th>
                  <td>Compiled once per type used</td>
                  <td>May be compiled once and given sizes at run time</td>
                </tr>
                <tr>
                  <th scope="row">Packages</th>
                  <td>Cargo and crates.io</td>
                  <td>Bazel, with no registry</td>
                </tr>
                <tr>
                  <th scope="row">Targets</th>
                  <td>Many systems and processors</td>
                  <td>x86-64 Linux without glibc</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: "existing-rust",
      heading: "Can Rattle compile existing Rust code?",
      body: (
        <>
          <p>
            Some of it. Rattle has a Rust dialect, chosen with <code>#![dialect(Rust)]</code> or by naming the file{" "}
            <code>.rs</code>. There, overflow and bad indices panic as you expect, and Rattle can often prove memory safety
            with no contract. <a href={DIALECT}>The dialect&apos;s README</a> lists where it differs from Rust.
          </p>
          <p>
            Expect gaps. The guide names no procedural macros, build scripts, <code>static mut</code>, <code>union</code> or{" "}
            <code>asm!</code>, and a standard library without the rarer methods. Some differences are silent, so a program
            that compiles can still behave differently. The community has tried it at scale:{" "}
            <Link href="/p/v8-rattle">V8 in Rattle</Link> is written in the dialect and built without proofs.
          </p>
        </>
      ),
    },
    {
      id: "safe-is-not-correct",
      heading: "What does a Rattle proof add to Rust's safety?",
      body: (
        <p>
          Safe Rust rules out memory errors. A Rattle proof can go further and rule out a wrong answer, a panic or a loop
          that never ends, if the contract says so. It also covers <code>unsafe</code> code, and for programs without foreign
          code it carries on through the compiler&apos;s backend to{" "}
          <a href={upstreamFile("rattle/compiler/backend/refinement/README.md")}>the executable</a>. What it does not cover
          is in <Link href="/rattle/what-a-proof-guarantees">what a proof guarantees</Link>.
        </p>
      ),
    },
    {
      id: "rust-is-better",
      heading: "When is Rust the better choice than Rattle?",
      body: (
        <>
          <p>
            For almost any program that people will depend on today, Rust. Rattle is an unaudited research preview that its
            makers <a href={upstreamFile("README.md")}>do not maintain</a>.
          </p>
          <ul className="guide__list">
            <li>You ship to users, or need support, security fixes or a stable language.</li>
            <li>You target macOS, Windows, ARM, WebAssembly or an embedded board.</li>
            <li>You need crates, C libraries or a system interface such as io_uring.</li>
            <li>Nobody has time to write proofs, and tests are enough for the risk.</li>
          </ul>
          <p>
            If you want proofs about Rust that stays Rust, look at <Link href="/rattle/vs-lean-dafny-verus#verus">Verus</Link>.
          </p>
        </>
      ),
    },
    {
      id: "rattle-is-better",
      heading: "When is Rattle worth trying over Rust?",
      body: (
        <>
          <p>
            Try Rattle when the point is the proof. It suits a small, exact piece of code where a wrong answer costs more
            than the time to prove it, and where <a href={upstreamFile("README.md")}>a research preview</a> is acceptable.
          </p>
          <ul className="guide__list">
            <li>You study verification and want to see it reach machine code.</li>
            <li>You want to prove one function: a parser, a codec, an arithmetic routine.</li>
            <li>You let an AI model write code and want a check stronger than its tests.</li>
          </ul>
          <p>
            A good start is <Link href="/first-proof">one proved function in 14 days</Link>.
          </p>
        </>
      ),
    },
  ],
  sources: [
    { label: "A guide to Rattle", url: GUIDE },
    { label: "Rattle's Rust dialect", url: DIALECT },
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
    { label: "The Rust Reference: overflow", url: "https://doc.rust-lang.org/reference/expressions/operator-expr.html#overflow" },
    { label: "The Rust book: unrecoverable errors with panic!", url: "https://doc.rust-lang.org/book/ch09-01-unrecoverable-errors-with-panic.html" },
  ],
  checked: "2026-12-22",
};
