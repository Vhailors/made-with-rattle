import { ContactButton } from "@rattle/catalogue/contact-panel";

/** The bar above every page. It scrolls away with the page, so nothing floats over the maraca or an exhibit. */
export function Door({ blog }: { blog: boolean }) {
  return (
    <header className="door">
      <div className="wrap door__in">
        <a className="door__name" href="/">
          rattle.show
        </a>
        {blog ? (
          <nav aria-label="Site">
            <a className="door__link" href="/blog">
              Blog
            </a>
          </nav>
        ) : null}
        <ContactButton className="door__contact">Contact</ContactButton>
      </div>
    </header>
  );
}
