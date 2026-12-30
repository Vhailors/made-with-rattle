import { expect, test } from "@playwright/test";

// Journey from the approved plan for madewithrattle.com: filter the ledger to
// community work, open the Apple arm64 datasheet, and its GitHub link must lead
// to the community fork, not to the upstream repository.
test("community filter leads to the arm64 fork on GitHub", async ({ page }) => {
  await page.goto("/");

  const ledger = page.locator("#ledger");

  await ledger.getByRole("button", { name: /^Community/ }).click();
  await expect(page).toHaveURL(/[?&]group=community/);

  const sheets = ledger.locator("article.sheet");

  await expect(sheets.first()).toBeVisible();
  await expect(ledger.locator("article.sheet:not(.sheet--community)")).toHaveCount(0);

  await sheets.getByRole("link", { name: "Apple arm64 bootstrap" }).click();
  await expect(page).toHaveURL(/\/p\/apple-arm64$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Apple arm64 bootstrap");

  await expect(page.getByTestId("github-link")).toHaveAttribute(
    "href",
    "https://github.com/eugenebokhan/rattle/tree/apple-arm64/rattle/bootstrap/apple",
  );

  // A test command is not a build, and the quoted README is text, not Markdown.
  await page.goto("/p/rattle-lora");
  await expect(page.locator("#build")).toHaveText("Project command");
  const quote = page.locator(".quote blockquote");

  await expect(quote).toContainText("how to write Rattle");
  await expect(quote).toContainText("no docs in the prompt");
  await expect(quote).not.toContainText(/\]\(|\*\*/);
  await expect(quote.locator("*")).toHaveCount(0);
});
