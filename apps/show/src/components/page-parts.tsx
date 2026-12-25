import type { SchemaNode } from "@rattle/catalogue/structured-data";
import { SHOW_URL } from "@rattle/catalogue/sites";

/** A date as the pages print it, such as 22 Dec 2026. */
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** A page between the exhibition and this one, such as the blog above an article. */
type Parent = { name: string; path: string };

/** The exhibition, then this page. */
export const breadcrumbList = (name: string, path: string, parent?: Parent): SchemaNode => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "rattle.show", path: "/" }, ...(parent ? [parent] : []), { name, path }].map((step, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: step.name,
    item: `${SHOW_URL}${step.path}`,
  })),
});

/** The line at the top of an inner page: back to the exhibition, and where this page is. */
export function Crumbs({ back, name, parent }: { back: string; name: string; parent?: Parent }) {
  return (
    <nav className="room__crumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <a href={back}>rattle.show, the exhibition</a>
        </li>
        {parent ? (
          <li>
            <a href={parent.path}>{parent.name}</a>
          </li>
        ) : null}
        <li aria-current="page">{name}</li>
      </ol>
    </nav>
  );
}
