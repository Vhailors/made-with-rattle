import type { Metadata } from "next";

import { blogArticles, blogIndexNode } from "@rattle/catalogue/blog";
import { BlogList } from "@rattle/catalogue/blog-article";
import meta from "@rattle/catalogue/meta.json";
import { SHOW_URL } from "@rattle/catalogue/sites";

import { JsonLd } from "@/components/json-ld";
import { Crumbs, breadcrumbList } from "@/components/page-parts";
import { Credits } from "@/components/parts";

export const revalidate = false;

const TITLE = "Stories behind the exhibits";

const DESCRIPTION =
  "Articles from rattle.show: the bugs, the people and the proofs behind the programs on show. Each one names its sources and their dates.";

export function generateMetadata(): Metadata {
  const out = blogArticles().length > 0;

  return {
    title: `${TITLE} · rattle.show`,
    description: DESCRIPTION,
    alternates: {
      canonical: "/blog",
      types: out ? { "application/atom+xml": [{ url: "/blog/feed.xml", title: "rattle.show: blog" }] } : undefined,
    },
    // Search engines are let in with the first article.
    robots: out ? undefined : { index: false },
    openGraph: { title: TITLE, description: DESCRIPTION, url: "/blog", siteName: "rattle.show", type: "website", locale: "en", images: ["/media/maraca-stage.jpg"] },
  };
}

export default function Blog() {
  const articles = blogArticles();

  return (
    <main className="room">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [blogIndexNode(SHOW_URL, TITLE, articles), breadcrumbList("Blog", "/blog")] }} />
      <div className="wrap">
        <Crumbs back="/" name="Blog" />
        <BlogList title={TITLE} lede="Why each work hangs here: what went wrong before it, and what its proof changes." articles={articles} />
        <Credits meta={meta} />
      </div>
    </main>
  );
}
