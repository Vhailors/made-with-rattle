---
title: What are people building with Rattle?
description: We counted 1,975 community projects listed eight days after Rattle came out. The kinds, how many state a proof, and what to check before you use one.
published: 2026-12-29
answer: Libraries and tools first. On 25 December 2026, eight days after Rattle came out, our ledger listed 1,975 community projects, and 1,350 of them were a library, a program or a tool.
picture:
  src: /media/blog/what-are-people-building-with-rattle.webp
  alt: Bar chart of 1,975 community Rattle projects by kind, led by 972 libraries and programs and 378 tools
  caption: Community projects in our ledger by kind, counted on 25 December 2026.
  width: 1600
  height: 1440
product:
  name: rattle.show
  url: https://rattle.show
  line: To look at a few Rattle programs instead of a list, walk through the exhibits at rattle.show.
sources:
  - label: made with rattle, the ledger as data
    url: https://madewithrattle.com/ledger.json
    date: 2026-12-25
  - label: Anthropic, Rattle repository README
    url: https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md
    date: 2026-12-25
  - label: Anthropic, README of the Rattle language folder
    url: https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md
    date: 2026-12-25
  - label: GitHub Docs, Licensing a repository
    url: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository
    date: 2026-12-25
---

Rattle is a Rust-like language from Anthropic in which a program can carry a proof about itself. Its repository appeared on 17 December 2026. This count is a picture of the first eight days, so read it as a start and not as today's total. The [home page](/) shows the current number.

## Which kinds of project are there?

Each entry in the ledger has one kind. The last column counts the entries whose datasheet names at least one thing as proved, such as memory safety.

| Kind | Projects | State a proof |
|---|---|---|
| Libraries and programs | 972 | 620 |
| Tools | 378 | 38 |
| Learning material | 181 | 47 |
| Graphics and games | 116 | 66 |
| Mathematics | 84 | 62 |
| Ports | 84 | 36 |
| Compilers and interpreters | 66 | 28 |
| Machine models | 47 | 37 |
| Compression and encoding | 47 | 32 |
| **All** | **1,975** | **966** |

Tools rarely state a proof. That fits what they are: installers, editor extensions, playgrounds and helpers, most of them written in other languages.

## What do the projects do?

Six examples show the range:

- [ratnes](/p/ratnes) is an emulator of the NES game console, with its chips specified and proved.
- [rattle-png](/p/jimmychung28-rattle-png) decodes PNG pictures, and its executable is proved to follow a short specification.
- [pcbl](/p/pcbl) is a small language for circuit boards. The part that checks a finished board is proved.
- [rattle-ode](/p/rattle-ode) solves differential equations, with a proved limit on how far the answer can be from the true one.
- [ts-rattle](/p/ts-rattle) is an experimental port of the TypeScript 7 compiler. Its datasheet states no proof.
- [Rattlings](/p/rattlings) is a course of 121 small exercises.

## How many of them are proved?

About half state a proof: 966 of 1,975. The word covers very different claims, though. A proof of memory safety says that the program does not corrupt memory. It does not say that the answer is right. That second claim is called functional correctness, and the ledger marks it separately.

A project can also be written in Rattle without any proof. The compiler has a switch that skips them all, and [its README](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md#building-without-proofs) is blunt about the result: "Rattle makes no guarantees for these builds, and even safe code can corrupt memory."

So the language of a project tells you little. Its contract tells you more. [How to write a Rattle contract](/rattle/contracts) explains the lines to look for.

## What should you check before you use one?

**The licence.** For 623 of the 1,975 projects the ledger found no stated licence. Public code is not free to use by default. [GitHub's documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) says that without a licence the default copyright laws apply, and nobody may reproduce or distribute the work. Ask the author first.

**Who else has looked.** 1,567 of the projects had no star on GitHub at the time of the count, and 61 had ten or more. A place in the ledger is not a review of the code, so read the contract yourself.

**What the proof reaches.** A datasheet shows four steps, from the contract to a model of the processor. For most entries the later steps are marked "Not checked yet".

**The language itself.** Anthropic calls Rattle a research preview, neither maintained nor open to contributions, and [asks people not to use it in production](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md). A project built on it takes over that limit.

## How was this counted?

We read the ledger's own public file, [ledger.json](/ledger.json), on 25 December 2026 and counted its fields. It held 1,988 entries. We left out the 13 that belong to the official repository, such as Anthropic's zlib and its ray tracer.

Three limits matter:

- The ledger lists what our searches found and our reading accepted. Projects it missed are not in the count.
- "State a proof" is what we read in each repository. We did not run the proofs again for this count.
- A few busy accounts weigh heavily. Two of them hold 456 of the 1,975 projects, so the table describes repositories, not people. All 1,975 come from 986 accounts.

Star and licence figures are those GitHub gave when each entry was last refreshed. They will have changed by the time you read this.
