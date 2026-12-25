import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { articleNode, blogArticles } from "@rattle/catalogue/blog";
import { BlogArticle } from "@rattle/catalogue/blog-article";
import meta from "@rattle/catalogue/meta.json";
import { SHOW_URL } from "@rattle/catalogue/sites";

import { JsonLd } from "@/components/json-ld";
import { Crumbs, breadcrumbList } from "@/components/page-parts";
import { Credits } from "@/components/parts";

export const revalidate = false;

export const dynamicParams = false;

const BLOG = { name: "Blog", path: "/blog" };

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
    title,
    description,
    alternates: { canonical: url, types: { "application/atom+xml": [{ url: "/blog/feed.xml", title: "rattle.show: blog" }] } },
    openGraph: {
      title,
      description,
      url,
      siteName: "rattle.show",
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

  return (
    <main className="room">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [articleNode(SHOW_URL, article), breadcrumbList(article.title, `/blog/${article.slug}`, BLOG)],
        }}
      />
      <div className="wrap">
        <Crumbs back="/" name={article.title} parent={BLOG} />
        <BlogArticle article={article} />
        <Credits meta={meta} />
      </div>
    </main>
  );
}
