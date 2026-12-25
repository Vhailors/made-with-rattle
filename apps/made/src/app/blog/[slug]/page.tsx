import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { articleNode, blogArticles } from "@rattle/catalogue/blog";
import { BlogArticle } from "@rattle/catalogue/blog-article";
import { MADE_URL } from "@rattle/catalogue/sites";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return blogArticles().map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

const articleAt = async (params: Props["params"]) => {
  const { slug } = await params;

  return blogArticles().find((article) => article.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await articleAt(params);

  if (!article) return {};
  const { title, description, picture } = article;
  const url = `/blog/${article.slug}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, types: { "application/atom+xml": [{ url: "/blog/feed.xml", title: "made with rattle: blog" }] } },
    openGraph: {
      title,
      description,
      url,
      siteName: "made with rattle",
      type: "article",
      locale: "en",
      publishedTime: article.published,
      modifiedTime: article.updated,
      images: [{ url: picture.src, width: picture.width, height: picture.height, alt: picture.alt }],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await articleAt(params);

  if (!article) notFound();

  const trail = [
    { name: "made with rattle", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: article.title, path: `/blog/${article.slug}` },
  ];

  return (
    <div className="entry wrap">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [articleNode(MADE_URL, article), breadcrumbList(trail)] }} />
      <Breadcrumbs trail={trail} />
      <BlogArticle article={article} />
    </div>
  );
}
