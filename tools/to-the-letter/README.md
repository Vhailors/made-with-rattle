# To the letter

Ten hostile programs. Each keeps a contract quoted in the catalogue, word for word, and does something nobody would want. The datasheet of that entry shows the program and its result.

They test the words of a contract, not the project it comes from. The projects' own programs do more than these words ask.

| Folder | Catalogue entry | Source, copyright and licence of the quoted lines |
|---|---|---|
| `coffee` | rattle-coffee-bench | doxa-labs/rattle-coffee-bench, Apache-2.0 |
| `sort` | rattle-audit | dhruvildarji/rattle-audit, Apache-2.0. It proves the same loophole itself, in `demo-zeros` |
| `wallet` | rattle-bip39 | BuiltByGoat/rattle-bip39, Copyright (c) 2026 Mikey B., MIT |
| `transfer` | az9713-rattle-demos | az9713/rattle-demos, no licence stated: only the contract is quoted |
| `escrow` | katzen24-rattle-escrow | Katzen24/rattle-escrow, no licence stated: only the contract, its types and its three definitions are quoted |
| `tickets` | kaiji123-rattle-bench | kaiji123/rattle-bench, no licence stated: only the contract is quoted |
| `dice` | asdat-games-rattle-arcade | asdat-games/rattle-arcade, Apache-2.0 |
| `month` | papaonlegs-rattle-time | papaonlegs/rattle-time, Copyright (c) 2026 Farouk Umar, MIT |
| `page` | varunchopra261-rattle-markdown | VarunChopra261/rattle-markdown, Copyright 2026 Varun Chopra, Apache-2.0. Its lemmas and examples are left out |
| `margin` | opentick | RitOnchain/opentick, Copyright (c) 2026 RitOnchain, MIT |

The commit of each quote is in the entry's `contract.url` in `packages/catalogue/data/projects.json`.

## Run them

They need Rattle at commit 3237c14, built from source, and Bazel 9.3.1. Link Rattle's own `rattle` folder here once:

```sh
ln -s /path/to/rattle/rattle rattle
export RATTLE_DISK_CACHE=/path/to/saved/results   # optional: skips checking Rattle's library again
```

`./compile.sh` compiles and runs all ten without proofs, in seconds. It says nothing about whether Rattle accepts them.

`pnpm loopholes`, from the repository root, builds each one with its proofs checked, runs it, and writes the program and its output to `packages/catalogue/data/loopholes.json`. It writes nothing for a program that Rattle refuses, and a datasheet shows only what it wrote. Add a folder's name to run just that one. With Rattle's library already checked, reserve 2 GB of memory; without it, 10 GB and about 25 minutes more.
