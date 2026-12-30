import { Lexer, type Token } from "marked";

// Keep link labels and image descriptions, never their destinations or rendered HTML.
function inlineText(token: Token): string {
  if (token.type === "br") return " ";

  if ("tokens" in token && token.tokens) return token.tokens.map(inlineText).join("");

  if (!("text" in token)) return "";

  // A quoted globstar is literal, unlike an emphasis marker cut off by an excerpt.
  return token.type === "codespan" ? token.text.replaceAll("**", "[two asterisks]") : token.text;
}

export function readmeText(excerpt: string): string {
  return Lexer.lexInline(excerpt).map(inlineText).join("").replaceAll("**", "").replace(/\]\([^)]*$/, "]").trim();
}
