import { SiteFooter } from "@/components/site-footer";
import { upstream } from "@/lib/catalogue";
import { day } from "@/lib/day";

/** The page and the footer with the day the catalogue was refreshed, which it reads from the database. The blog goes without. */
export default async function LedgerFrame({ children }: { children: React.ReactNode }) {
  const meta = await upstream();

  return (
    <>
      <main id="main">{children}</main>
      <SiteFooter threatModelUrl={meta.threatModelUrl} refreshed={day(meta.refreshedAt)} />
    </>
  );
}
