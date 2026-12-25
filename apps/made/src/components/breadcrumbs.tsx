import Link from "next/link";

import type { SchemaNode } from "@rattle/catalogue/structured-data";
import { MADE_URL } from "@rattle/catalogue/sites";

/** The pages above this one, then this one. */
export type Trail = readonly { name: string; path: string }[];

export const breadcrumbList = (trail: Trail): SchemaNode => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map((step, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: step.name,
    item: `${MADE_URL}${step.path}`,
  })),
});

export function Breadcrumbs({ trail }: { trail: Trail }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map((step, index) =>
          index === trail.length - 1 ? (
            <li key={step.path} aria-current="page">
              {step.name}
            </li>
          ) : (
            <li key={step.path}>
              <Link href={step.path}>{step.name}</Link>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
