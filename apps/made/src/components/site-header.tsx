import Link from "next/link";

import { ContactButton } from "@rattle/catalogue/contact-panel";
import { SHOW_URL } from "@rattle/catalogue/sites";

export function SiteHeader({ blog }: { blog: boolean }) {
  return (
    <header className="nav">
      <div className="wrap nav__row">
        <Link href="/" className="word" aria-label="made with rattle, home">
          made with rattle
        </Link>
        <nav aria-label="Sections">
          <ul className="nav__links">
            <li>
              <Link href="/#ledger">Ledger</Link>
            </li>
            <li>
              <Link href="/rattle">Language</Link>
            </li>
            <li className="nav__reach">
              <Link href="/#reach">Proof reach</Link>
            </li>
            <li className="nav__wide">
              <Link href="/first-proof">First proof</Link>
            </li>
            {blog ? (
              <li className="nav__blog">
                <Link href="/blog">Blog</Link>
              </li>
            ) : null}
            <li className="nav__submit">
              <Link href="/#submit">Submit</Link>
            </li>
            <li>
              <a href={SHOW_URL} className="nav__show">
                rattle.show
              </a>
            </li>
          </ul>
        </nav>
        <ContactButton className="nav__contact">Contact</ContactButton>
      </div>
    </header>
  );
}
