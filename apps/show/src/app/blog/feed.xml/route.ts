import { blogArticles } from "@rattle/catalogue/blog";
import { blogFeed } from "@rattle/catalogue/feed";
import { SHOW_URL } from "@rattle/catalogue/sites";

export const revalidate = false;

export function GET() {
  return blogFeed({ url: SHOW_URL, name: "rattle.show", articles: blogArticles() });
}
