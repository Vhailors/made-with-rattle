"use client";

import { useState } from "react";

type Part = "setup" | "vector" | "single" | "end";

// add_scaled's machine code as its authors wrote it, in rattle/tests/programs/assembly
// (Apache-2.0). The labels are included. The notes are ours.
const CODE: readonly { part: Part; text: string; does: string }[] = [
  { part: "setup", text: "vmovd 1 r8", does: "put the scale in a vector register" },
  { part: "setup", text: "vpbroadcast size32 1 (vreg 1)", does: "copy it into all eight lanes" },
  { part: "setup", text: "mov rax (imm 0)", does: "start at element 0" },
  { part: "vector", text: "label blocks", does: "start the loop for groups of eight" },
  { part: "vector", text: "lea rcx (at rax 8)", does: "where would eight more end?" },
  { part: "vector", text: "cmp rcx (reg rsi)", does: "compare with the length" },
  { part: "vector", text: "jcc above singles", does: "fewer than eight left: go on below" },
  { part: "vector", text: "vpmull size32 0 1 (vaddress (indexed rdx rax size32 0))", does: "scale × eight elements of from" },
  { part: "vector", text: "vpadd size32 0 0 (vaddress (indexed rdi rax size32 0))", does: "add eight elements of to" },
  { part: "vector", text: "vstore (indexed rdi rax size32 0) 0", does: "write all eight back" },
  { part: "vector", text: "mov rax (reg rcx)", does: "move on by eight" },
  { part: "vector", text: "jmp blocks", does: "and again" },
  { part: "single", text: "label singles", does: "check for leftover elements" },
  { part: "single", text: "cmp rax (reg rsi)", does: "any elements left?" },
  { part: "single", text: "jcc above_or_equal finish", does: "none: finish" },
  { part: "single", text: "narrow (mov rcx (reg r8))", does: "take the scale" },
  { part: "single", text: "narrow (imul rcx (mem (indexed rdx rax size32 0)))", does: "times one element of from" },
  { part: "single", text: "narrow (add rcx (mem (indexed rdi rax size32 0)))", does: "plus one element of to" },
  { part: "single", text: "store size32 (indexed rdi rax size32 0) rcx", does: "write it back" },
  { part: "single", text: "inc rax", does: "move on by one" },
  { part: "single", text: "jmp singles", does: "and again" },
  { part: "end", text: "label finish", does: "end both loops" },
  { part: "end", text: "vzeroupper", does: "leave the vector registers clean" },
  { part: "end", text: "ret", does: "return" },
];

/** The upstream test calls add_scaled on 0 to 10, with eleven fives and a scale of 3. */
const LENGTH = 11;

const FROM = 5;

const SCALE = 3;

const LANES = 8;

/** Pick an element and see which instructions compute it, and the value that the contract allows. */
export function Lanes() {
  const [index, setIndex] = useState(3);
  const inVector = index < LENGTH - (LENGTH % LANES);
  const lit: Part = inVector ? "vector" : "single";

  return (
    <figure className="lanes">
      <div className="lanes__pick" role="group" aria-label="Pick an element of the slice">
        {Array.from({ length: LENGTH }, (_, element) => (
          <button key={element} type="button" aria-pressed={element === index} onClick={() => setIndex(element)}>
            {element}
          </button>
        ))}
      </div>
      <p className="lanes__say" role="status">
        Element {index}: {index} + {SCALE} × {FROM} = <b>{index + SCALE * FROM}</b>.{" "}
        {inVector ? "Computed with seven others at once, in one vector." : "Computed alone, in the loop for the last three."}
      </p>
      <ol className="lanes__code">
        {CODE.map((line) => (
          <li key={line.text} className={line.part === lit ? "is-lit" : undefined}>
            <code>{line.text}</code>
            <span>{line.does}</span>
          </li>
        ))}
      </ol>
      <figcaption>
        The machine code of <code>add_scaled</code>, destination first, with our notes beside it. The numbers are those of the
        upstream test: 0 to 10, eleven fives and a scale of 3.
      </figcaption>
    </figure>
  );
}
