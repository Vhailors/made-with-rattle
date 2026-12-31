# made with rattle · rattle.show

An unofficial catalogue of projects made with [Rattle](https://github.com/anthropics/rattle), in two sites:

- **madewithrattle.com** is a ledger. Every project gets a datasheet: its contract quoted verbatim from its source where we have one, how far its proof reaches (contract, MIR, x86 bytes, x86 model), its numbers with their sources, and pictures from its repository. Press Shake it on a datasheet, or shake a phone, to hear the four steps: silence for one that holds, a rattle for one its author does not claim, a thud for one nobody has checked. `/first-proof` takes a pasted function, names the nearest of three proved examples, and gives one small step a day for 14 days to a first proof.
- **rattle.show** is an exhibition: thirteen exhibits, one per screen, opening on a maraca you can turn. Twelve are programs and proofs; the last counts the machines that can still fail when the 2038 clock runs out.

Both sites read one catalogue from a Postgres database on Neon, seeded from `packages/catalogue/data/projects.json`.

```sh
pnpm install
cp .env.example packages/catalogue/.env   # then set DATABASE_URL
pnpm db:push && pnpm db:seed
pnpm dev:made    # http://localhost:3101
pnpm dev:show    # http://localhost:3102
pnpm gate
```

Want a project listed? Write to support@raijuna.com.

Rattle is a research preview from Anthropic. It is not maintained and has not been security audited; read its [threat model](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md). This project is not affiliated with Anthropic.

## New projects subscription (local test only)

With Node 24 and dependencies installed, run `pnpm feed:test` and open
`http://127.0.0.1:3713`. Approve or decline a simulated €9 monthly payment.
No payment provider, credentials, database connection string or mail server is needed.
Neither public site runs the checkout. Both unofficial catalogues remain free.

Approval gives the browser a private JSON feed link and an `example.test` mailbox.
The feed lists the last 30 UTC dates including today, newest first. The first
message covers the seven completed dates before checkout. Each following issue
covers the next seven dates, even if there were no additions. Both use `dateAdded`
in the local `projects.json`, not repository activity or changes to a datasheet.
These are local listings, not confirmation that a refresh has reached either site.

The sandbox checks its local schedule hourly and catches up on restart. Advance
one week moves only this subscription's clock, including simulated renewals.
Cancel to revoke its feed and delete its local messages. A browser cookie holds
the management key. If you lose it, stop the server and remove the ignored
`packages/catalogue/.feed-test/` folder to reset **all** test subscriptions.
