import type { ReactNode } from "react";

import type { Article } from "./blog";
import { ContactButton } from "./contact-panel";
import { PUBLISHER_URL } from "./structured-data";

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** One article. Each site draws the post__ classes in its own look and puts its own breadcrumb above. */
export function BlogArticle({ article }: { article: Article }) {
  const [before, after] = article.product.line.split(article.product.name);

  return (
    <article className="post">
      <header className="post__head">
        <h1 className="post__title">{article.title}</h1>
        <p className="post__answer">{article.answer}</p>
        <p className="post__by">
          By <a href={PUBLISHER_URL}>Raijuna</a>, written with AI help and checked against its sources before publication.{" "}
          <time dateTime={article.published}>{day(article.published)}</time>
          {article.updated === article.published ? null : (
            <>
              , changed on <time dateTime={article.updated}>{day(article.updated)}</time>
            </>
          )}
          .
        </p>
      </header>

      <figure className="post__figure">
        <img src={article.picture.src} alt={article.picture.alt} width={article.picture.width} height={article.picture.height} />
        <figcaption>{article.picture.caption}</figcaption>
      </figure>

      <div className="post__main">
        <div className="post__text" dangerouslySetInnerHTML={{ __html: article.html }} />

        <aside className="post__product" aria-label="Also made by Raijuna">
          <p className="post__k">Also made by Raijuna</p>
          <p>
            {before}
            <a href={article.product.url} rel="nofollow">
              {article.product.name}
            </a>
            {after}
          </p>
        </aside>

        <section aria-labelledby="sources">
          <h2 id="sources">Sources</h2>
          <ul>
            {article.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url}>{source.label}</a>, <time dateTime={source.date}>{day(source.date)}</time>
              </li>
            ))}
          </ul>
          <p className="post__fix">
            Found a mistake?{" "}
            <ContactButton className="post__tell" subject="A correction">
              Tell us
            </ContactButton>
            . Corrections are listed here with their date.
          </p>
          {article.corrections.length > 0 ? (
            <ul className="post__fixes">
              {article.corrections.map((correction) => (
                <li key={correction.date + correction.text}>
                  <time dateTime={correction.date}>{day(correction.date)}</time>: {correction.text}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>
    </article>
  );
}

/** The blog's front page: every article with its answer, newest first. */
export function BlogList({ title, lede, articles }: { title: string; lede: ReactNode; articles: readonly Article[] }) {
  return (
    <div className="posts">
      <header className="post__head">
        <h1 className="post__title">{title}</h1>
        <p className="posts__lede">{lede}</p>
      </header>
      {articles.length > 0 ? (
        <ol className="posts__list">
          {articles.map((article) => (
            <li key={article.slug}>
              <p className="post__k">
                <time dateTime={article.published}>{day(article.published)}</time>
              </p>
              <h2>
                <a href={`/blog/${article.slug}`}>{article.title}</a>
              </h2>
              <p>{article.answer}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="posts__none">The first article is being written.</p>
      )}
    </div>
  );
}
