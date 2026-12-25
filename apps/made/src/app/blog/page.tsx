import type { Metadata } from "next";

import { blogArticles } from "@rattle/catalogue/blog";
import { BlogList } from "@rattle/catalogue/blog-article";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { SHARE_IMAGES } from "@/lib/share-card";

export const revalidate = false;

const TITLE = "Proved programs, explained";

const DESCRIPTION =
  "Articles on programs proved with Rattle: what a proof says, how it is checked and where it stops. Each one names its sources and their dates.";

export function generateMetadata(): Metadata {
  const out = blogArticles().length > 0;

  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
      canonical: "/blog",
      types: out ? { "application/atom+xml": [{ url: "/blog/feed.xml", title: "made with rattle: blog" }] } : undefined,
    },
    // Search engines are let in with the first article.
    robots: out ? undefined : { index: false },
    openGraph: { title: TITLE, description: DESCRIPTION, url: "/blog", siteName: "made with rattle", type: "website", locale: "en", images: SHARE_IMAGES },
  };
}

const TRAIL = [
  { name: "made with rattle", path: "/" },
  { name: "Blog", path: "/blog" },
];

export default function Blog() {
  return (
    <div className="entry wrap">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [breadcrumbList(TRAIL)] }} />
      <Breadcrumbs trail={TRAIL} />
      <BlogList title={TITLE} lede="What a proof says, how it is checked and where it stops." articles={blogArticles()} />
    </div>
  );
}
