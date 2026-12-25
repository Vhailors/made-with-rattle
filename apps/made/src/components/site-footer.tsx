import Link from "next/link";

import { CONTACT_EMAIL } from "@rattle/catalogue/types";
import { MADE_URL, MARACA_CREDIT, MARACA_URL, SHOW_URL } from "@rattle/catalogue/sites";
import { PUBLISHER_URL, SELLER_URL } from "@rattle/catalogue/structured-data";

export function SiteFooter({ threatModelUrl, refreshed }: { threatModelUrl: string; refreshed?: string }) {
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__mark">
          {/* A still render of the maraca, made with Baku from Polyfork's CC BY 4.0 model. */}
          <img src="/media/maraca-paper.webp" alt="" width={56} height={85} className="foot__maraca" />
          <p className="word word--foot">made with rattle</p>
          {refreshed ? <p>Refreshed {refreshed}</p> : null}
        </div>
        <div>
          <h2 className="foot__h">About this ledger</h2>
          <p>
            Unofficial. Not affiliated with Anthropic. Rattle is a research preview: not maintained, not accepting
            contributions and not security audited. Read its <a href={threatModelUrl}>threat model</a> before trusting a
            proof.
          </p>
          <p>
            New to Rattle? Read <Link href="/rattle">about the language</Link>, or make{" "}
            <Link href="/first-proof">your first proof in 14 days</Link>.
          </p>
          <p>
            Made by <a href={PUBLISHER_URL}>Raijuna</a>. <a href={SELLER_URL}>Seller details</a>. <Link href="/privacy">Privacy</Link>
          </p>
        </div>
        <div>
          <h2 className="foot__h">Contact</h2>
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p>
            The exhibition: <a href={SHOW_URL}>rattle.show</a>
          </p>
          <p>
            <a href={`${MADE_URL}/feed.xml`} type="application/atom+xml">
              Follow new entries
            </a>{" "}
            (Atom feed)
          </p>
        </div>
        <div>
          <h2 className="foot__h">Credits</h2>
          <p>
            <a href={MARACA_URL}>{MARACA_CREDIT}</a>, rendered with Baku. Seals drawn after ThreeUI&apos;s Kinetic Lathe
            (MIT). Project pictures and contracts from their repositories, under their licences.
          </p>
        </div>
      </div>
    </footer>
  );
}
