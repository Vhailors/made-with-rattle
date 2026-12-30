import { expect, test } from "@playwright/test";

const MADE_URL = `http://localhost:${process.env.E2E_MADE_PORT ?? 3711}`;

// Journey from the approved plan for rattle.show: the still render shows before
// any 3D loads, the scene starts when a mouse moves over it, the arrow keys reach the next exhibits, and the zlib exhibit's
// link opens zlib's datasheet on madewithrattle.com.
test("still first, then exhibits, then zlib's datasheet", async ({ page }) => {
  let releaseModel = () => {};

  const modelHeld = new Promise<void>((resolve) => {
    releaseModel = resolve;
  });

  await page.route("**/media/maraca.glb", async (route) => {
    await modelHeld;
    await route.continue();
  });

  await page.goto("/");

  const opening = page.locator("#opening");

  await expect(page.getByTestId("opening-still")).toBeVisible();
  await expect(page.getByTestId("opening-still")).toHaveJSProperty("complete", true);
  await expect(opening).toHaveAttribute("data-stage", "still");
  await expect(opening.locator(".opening__live")).toHaveCSS("opacity", "0");

  // Opening performance: the last exhibit and checklist should still skip layout.
  for (const selector of [".ex:last-child h2", "#checklist table"]) {
    const rendered = await page.locator(selector).evaluate((element) => element.checkVisibility({ contentVisibilityAuto: true }));

    expect(rendered, selector).toBe(false);
  }

  await page.mouse.move(600, 300);
  await page.mouse.move(620, 300);
  releaseModel();
  await expect(opening).toHaveAttribute("data-stage", "live");

  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#ray-tracer h2")).toBeInViewport();

  await page.keyboard.press("ArrowDown");
  const zlib = page.locator("#zlib");

  await expect(zlib.locator("h2")).toBeInViewport();

  await zlib.getByTestId("datasheet-zlib").click();
  await expect(page).toHaveURL(`${MADE_URL}/p/zlib`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("zlib");

  // The shell prompt precedes the end of the scripted Linux session.
  await page.goto("/exhibit/programs-on-model");
  const boot = page.getByRole("row").filter({ hasText: "Linux boots to a shell" });

  await expect(boot.getByRole("cell")).toHaveText(["Linux boots to a shell", "28 million", "5"]);
});
