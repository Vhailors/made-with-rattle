import { blogArticles } from "@rattle/catalogue/blog";
import { blogFeed } from "@rattle/catalogue/feed";
import { MADE_URL } from "@rattle/catalogue/sites";

export const revalidate = false;

export function GET() {
  return blogFeed({ url: MADE_URL, name: "made with rattle", articles: blogArticles() });
}
