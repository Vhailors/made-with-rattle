import Link from "next/link";

import LedgerFrame from "@/components/ledger-frame";

export default function NotFound() {
  return (
    <LedgerFrame>
      <section className="wrap notfound" data-no-sticker>
        <h1>No entry by that name.</h1>
        <p>It is not in the ledger.</p>
        <p>
          <Link className="btn" href="/#ledger">
            Back to the ledger
          </Link>
        </p>
      </section>
    </LedgerFrame>
  );
}
