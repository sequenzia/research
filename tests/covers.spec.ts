import { expect, test } from "@playwright/test";
import { featured, studies } from "../lib/catalog";

const covers = [featured, ...studies.filter(study => study.id !== featured.id)];

test("the cover, card and saved study share the same art and bookmark", async ({ page }) => {
  await page.goto("/");
  const cover = page.locator(".feature");
  const next = cover.getByRole("button", { name: "Next study" });
  const positions = cover.locator(".positions button");
  await expect(positions).toHaveCount(covers.length);
  for (const [index, study] of covers.entries()) {
    await expect(cover.locator("h1")).toHaveText(study.title);
    await expect(cover.locator(".deck")).toHaveText(study.summary);
    await expect(cover.locator("a")).toHaveAttribute("href", "/studies/" + study.slug);
    await expect(positions.nth(index)).toHaveAttribute("aria-pressed", "true");
    await expect(cover.getByRole("img")).toHaveAttribute("src", "/covers/night-" + study.art + ".webp");
    await cover.getByRole("img").evaluate((img: HTMLImageElement) => img.decode());
    const card = page.locator(".card").filter({ hasText:study.title });
    await expect(card.locator(".paper")).toHaveCSS("background-image", new RegExp("/covers/night-" + study.art + "-small\\.webp"));
    await cover.locator(".save").click();
    await expect(card.locator(".save")).toHaveAttribute("aria-pressed", "true");
    await next.press("ArrowRight");
  }
  await expect(cover.locator("h1")).toHaveText(featured.title);
  await next.press("ArrowLeft");
  await expect(cover.locator("h1")).toHaveText(covers.at(-1)!.title);
  await page.goto("/saved");
  await expect(page.locator(".card h3")).toHaveText(studies.map(s => s.title));
});

test("Night Shift articles render with no script and no Studio dependencies", async ({ browser, request }) => {
  const page = await browser.newPage({ javaScriptEnabled:false, viewport:{ width:390, height:844 } });
  for (const study of studies) {
    await page.goto("/studies/" + study.slug);
    const mark = page.locator(".study-mark img");
    await expect(mark).toBeVisible();
    expect(await mark.evaluate((img: HTMLImageElement) => img.currentSrc)).toContain("/covers/night-" + study.art + "-small.webp");
    expect(await mark.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(".study-title .question")).toContainText(study.question);
    await expect(page.locator(".toolbar a[href='#references']")).toContainText(study.sources.length + " sources");
    await expect(page.locator("figure figcaption")).toContainText(study.caption);
    await expect(page.locator(".studio-controls, .studio-toggle, canvas")).toHaveCount(0);
  }
  await page.close();
  for (const path of ["/studio", "/synapse", "/covers/illustrations/print-night-factory.webp"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

for (const width of [320, 1280]) {
  test("fine-tuning keeps late sections in view in the outline at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height:720 });
    await page.goto("/studies/fine-tuning-open-weight-models#section-24");
    const outline = page.locator(width < 961 ? ".mobile-outline" : ".outline-nav");
    const target = outline.locator('a[href="#section-24"]');
    await expect(target).toHaveAttribute("aria-current", "location");
    if (width < 961) await outline.locator("summary").click();
    await expect(target).toBeInViewport({ratio:0.95});
    if (width < 961) await page.keyboard.press("Escape");
    await expect(page.locator("#section-24")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
