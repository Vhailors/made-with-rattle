import meta from "@rattle/catalogue/meta.json";

import { SiteFooter } from "@/components/site-footer";

// Nothing under /blog reads the database, so this footer goes without the catalogue's date.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main id="main">{children}</main>
      <SiteFooter threatModelUrl={meta.threatModelUrl} />
    </>
  );
}
