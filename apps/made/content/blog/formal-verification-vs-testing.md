---
title: "Formal verification vs testing: what is the difference?"
description: A test checks some inputs, a proof covers all of them. Two small bugs, counted over 4 billion inputs, show what each method finds and what it misses.
published: 2027-01-01
answer: A test runs a program on some inputs and looks at the results, while formal verification proves a stated rule for every input the rule covers. A test can miss a bad input, and a proof can miss a rule that nobody wrote down.
picture:
  src: /media/blog/formal-verification-vs-testing.webp
  alt: Table of three tests. All 10,201 pairs up to 100 find no failure, all 65,536 pairs find 32,640, and all 4,294,967,296 inputs of a second function find one
  caption: Failures found in two small functions, from our run on 25 December 2026.
  width: 1600
  height: 1000
product:
  name: rattle.show
  url: https://rattle.show
  line: rattle.show follows one proved function from its contract to the machine instructions.
sources:
  - label: Edsger W. Dijkstra, The Humble Programmer (EWD340)
    url: https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html
    date: 2026-12-25
  - label: Anthropic, Rattle repository README
    url: https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md
    date: 2026-12-25
  - label: Anthropic, Rattle guide
    url: https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md
    date: 2026-12-25
  - label: Anthropic, Rattle threat model
    url: https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/THREAT_MODEL.md
    date: 2026-12-25
  - label: AWS Open Source Blog, Lean Into Verified Software Development
    url: https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development/
    date: 2026-12-25
---

## What can a test miss?

Here are two short functions with a bug each. The first finds the middle of two numbers, `a` and `b`, that fit in 8 bits (0 to 255). It adds them and halves the sum. The bug: the sum is kept in 8 bits too, so 200 + 100 becomes 44, and the "middle" is 22.

The second takes the minus sign off a 32-bit number. It works for every number but one. The smallest, -2,147,483,648, has no positive partner in 32 bits. The result wraps round and stays negative.

We wrote both in C, with sums that wrap round, and counted the wrong answers on 25 December 2026:

| Function | Inputs tried | Wrong answers |
|---|---|---|
| Middle, both numbers from 0 to 100 | 10,201 | 0 |
| Middle, every pair of 8-bit numbers | 65,536 | 32,640 |
| Remove the minus sign, every 32-bit number | 4,294,967,296 | 1 |

The first row is the trap. More than ten thousand checks pass, and the function is still wrong for almost half of its inputs. The tester chose friendly numbers.

The third row is the other trap. One million random inputs have a chance of about 0.02% of hitting the single bad one.

## Why not test every input?

For small inputs, do. The whole program above, with all 4 billion cases, ran in 16 seconds. Trying everything is then as good as a proof about that function.

It stops working soon. Two 64-bit numbers have 2<sup>128</sup> possible pairs. At a billion pairs a second, that is about 10<sup>22</sup> years. Text, files and network messages have no fixed size at all.

Edsger Dijkstra put the limit in one line in [a 1972 lecture](https://www.cs.utexas.edu/~EWD/transcriptions/EWD03xx/EWD340.html): testing "can be a very effective way to show the presence of bugs, but is hopelessly inadequate for showing their absence".

## What does a proof do instead?

It works on the rule, not on examples. You state what must hold, and a checker accepts the program only with an argument that covers every case.

In Rattle, the language this site is about, the rule stands next to the code. This function comes from [the official README](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md):

```rattle
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

`requires` is what the caller must prove first: the index lies inside the list. `ensures` is what the function promises back.

Our two bugs would meet such a rule early. [Rattle's guide](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md) says that whoever writes `a + b` or `-a` has to prove that it doesn't overflow. For 200 + 100 in 8 bits that is false, so no proof exists. The author has to change the code, or state in the contract which numbers are allowed.

## Test or proof, side by side

| | Test | Proof |
|---|---|---|
| Covers | The inputs you try | Every input the rule covers |
| You write | Examples and expected results | A rule, and an argument for it |
| A pass means | These cases worked | The rule holds, if the tools and assumptions are right |
| A failure gives you | An input that breaks the program | A step that could not be proved |
| Misses | Inputs nobody tried | Rules nobody stated |

A failed proof is not always a bug. The program may be right and the argument incomplete.

## Do you still need tests after a proof?

Yes, for the parts that the proof takes on trust.

- **The rule may be wrong.** A proof of the wrong rule is still a valid proof. [What a Rattle proof guarantees](/rattle/what-a-proof-guarantees) calls this the most common trap.
- **The tools may be wrong.** Rattle's [threat model](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/THREAT_MODEL.md) says that its front end, which reads the source, silently miscompiles some programs.
- **The world may differ from the model.** Rattle's proofs end at a model of the processor and of Linux. That the model matches the real ones is "tested, not proved".

The two also work as a pair. The authors of Cedar, an open-source language for access rules, [proved properties of a model in Lean](https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development/). They then compare the model with the production code on millions of random inputs.

## Which one should you start with?

Start with tests: they are quick to write, and they run the real program. Try every input when the input is small. Consider a proof when the rule is short, the input is large and one rare failure would cost a lot. To see how much work a small one is, read [how to write a Rattle contract](/rattle/contracts).
