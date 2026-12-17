import { expect, test } from "@playwright/test";
import { featured, formats, studies } from "../lib/catalog";

test("covers follow the catalog and share bookmarks with their cards", async ({ page }) => {
  await page.goto("/synapse");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(featured.title);
  const format = featured.format === "study" ? "study" : formats[featured.format];
  await expect(page.locator(".cover-info p")).toHaveText("Featured " + format);
  const slides = [featured, ...studies.filter(s => s.id !== featured.id)];
  const reel = page.getByRole("group", { name: "Study covers" });
  await expect(reel.locator("[aria-pressed]")).toHaveCount(slides.length);
  for (const item of slides) {
    await expect(page.locator(".cover h1")).toHaveText(item.title);
    await expect(page.locator(".cover .deck")).toHaveText(item.summary);
    await expect(page.locator(".cover .primary")).toHaveAttribute("href", "/studies/" + item.slug);
    await page.locator(".cover .save").click();
    await expect(page.locator(".card").filter({ hasText: item.title }).locator(".save")).toHaveAttribute("aria-pressed", "true");
    await reel.getByRole("button", { name: "Next study" }).press("ArrowRight");
  }
  await expect(page.locator(".cover h1")).toHaveText(featured.title);
});

test("the carousel respects reduced motion and resets the labels when changing covers", async ({ page }) => {
  await page.goto("/");
  const motion = page.locator(".motion");
  await expect(motion).toHaveAccessibleName("Play animation");
  await motion.click();
  await expect(motion).toHaveAccessibleName("Pause animation");
  await motion.click();
  const pin = page.locator(".pin button").first();
  await pin.press("Enter");
  await expect(pin).toHaveAttribute("aria-expanded", "true");
  await pin.press("Escape");
  await expect(pin).toHaveAttribute("aria-expanded", "false");
  await pin.press("Enter");
  await page.getByRole("button", { name: "Next study" }).click();
  await expect(pin).toHaveAttribute("aria-expanded", "false");
  await expect(motion).toHaveAccessibleName("Play animation");
});

test("Studio keeps its artwork across reading, about links, and reloads", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/studio?palette=ember&form=cubes&structure=layers");
  await expect(page.locator(".studio")).toHaveAttribute("data-palette", "ember");
  await expect(page.locator("canvas")).toHaveAttribute("data-model", "layers");
  await page.getByRole("button", { name: "Mix & match" }).click();
  await page.getByRole("group", { name: "Color palette" }).getByRole("button", { name: "pearl" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("button", { name: "Next study" }).click();
  await page.locator(".cover .primary").click();
  await expect(page.locator(".study-hero canvas")).toHaveAttribute("data-model", "layers");
  await page.reload();
  await expect(page.locator(".studio")).toHaveAttribute("data-palette", "pearl");
  await expect(page.locator(".study-hero canvas")).toHaveAttribute("data-model", "layers");
  await page.locator("#made a").click();
  await expect(page.locator("#basis")).toBeInViewport();
  await expect(page.locator(".studio")).toHaveAttribute("data-palette", "pearl");
  await page.locator(".studio-bar").getByRole("button", { name: "Exit Studio" }).click();
  await expect(page).toHaveURL(/\/about#basis$/);
});

test("only published articles and Synapse are served", async ({ request }) => {
  for (const route of ["/original", "/chrome", "/horizon", "/compare/" + featured.slug,
    "/studies/chatkit", "/studies/custom-agents", "/studies/agent-interfaces"]) {
    expect((await request.get(route)).status(), route).toBe(404);
  }
  for (const mode of ["synapse", "studio"]) {
    const result = await request.get("/" + mode + "/studies/" + featured.slug);
    expect(result.status()).toBe(200);
    expect(new URL(result.url()).pathname).toBe("/studies/" + featured.slug);
  }
});

test("Compare shows the new pairs and applies the choice to both covers and Saved", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/studio?gallery=1");
  const dialog = page.getByRole("dialog", { name: "Compare artwork" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".illustration")).toHaveCount(6);
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole("button", { name: "Screen print", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/form=print/);
  await expect(page).not.toHaveURL(/gallery/);
  const cover = page.locator(".cover .illustration");
  await expect(cover).toHaveAttribute("src", /print-cutaway-factory\.webp$/);
  await page.getByRole("button", { name: "Next study" }).click();
  await expect(cover).toHaveAttribute("src", /print-cutaway-codex\.webp$/);
  await page.locator(".cover .save").click();
  await page.getByRole("button", { name: "Navigation menu" }).click();
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  const saved = page.getByRole("region", { name: "Saved studies" });
  await expect(saved.locator(".card .illustration")).toHaveAttribute("src", /print-cutaway-codex\.webp$/);
  const compare = page.getByRole("button", { name: "Compare", exact: true });
  await compare.click();
  await page.keyboard.press("Escape");
  await expect(compare).toBeFocused();
});

test("art follows its article and stays independent of the palette and reading figure", async ({ page }) => {
  await page.goto("/studio");
  const controls = page.getByRole("group", { name: "Cover artwork" });
  await expect(controls.getByRole("button", { name: "Miniature" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".card .illustration")).toHaveCount(studies.length);
  await page.getByRole("button", { name: "Next study" }).click();
  await page.getByRole("group", { name: "Presets" }).getByRole("button", { name: "pearl" }).click();
  await expect(page.locator(".cover img")).toHaveAttribute("src", /miniature-codex.webp$/);
  await page.locator(".cover .primary").click();
  await expect(page.locator(".study-hero img")).toHaveAttribute("src", /miniature-codex.webp$/);
  await controls.getByRole("button", { name: "Route map" }).click();
  await page.reload();
  await expect(page.locator(".study-hero .route-map")).toContainText("Agents API");
  await expect(page.locator(".study-hero .route-map")).toContainText("Your container");
  await expect(page.locator(".figure-art")).toHaveCSS("background-image", /codex-routes/);
  await controls.getByRole("button", { name: "Sculpture" }).click();
  await expect(page.locator(".study-hero canvas")).toHaveAttribute("data-model", "liquid");
});

test("screen prints can be chosen independently and follow the reader across pages", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/studio?form=print&gallery=prints");
  const picker = page.getByRole("dialog", { name: "Compare screen prints" });
  await expect(picker).toBeVisible();
  await expect(picker.locator(".print-pick img")).toHaveCount(8);
  expect(await picker.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await picker.getByRole("button", { name: /Night shift for AI Agent/ }).click();
  await picker.getByRole("button", { name: /Wayfinding for Mapping/ }).click();
  await picker.getByRole("button", { name: "Apply prints" }).click();
  await expect(picker).not.toBeVisible();
  await expect(page).not.toHaveURL(/gallery/);
  await page.reload();
  await expect(page.locator(".cover img")).toHaveAttribute("src", /print-night-factory\.webp$/);
  await expect(page.locator(".card[data-art=codex] img")).toHaveAttribute("src", /print-wayfinding-codex\.webp$/);
  await page.getByRole("button", { name: "Next study" }).click();
  await page.locator(".cover .primary").click();
  await expect(page.locator(".study-hero img")).toHaveAttribute("src", /print-wayfinding-codex\.webp$/);
  await page.getByRole("button", { name: "All prints", exact: true }).click();
  await picker.getByRole("button", { name: /Cutaway for Mapping/ }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "All prints", exact: true })).toBeFocused();
  await expect(page.locator(".study-hero img")).toHaveAttribute("src", /print-wayfinding-codex\.webp$/);
});

test("matching pairs and the original screen prints are available alongside Miniature", async ({ page }) => {
  await page.goto("/studio?gallery=1");
  await page.getByRole("button", { name: "Browse all screen prints" }).click();
  await page.getByRole("button", { name: "Preview pair, Night shift" }).click();
  await expect(page.locator(".cover img")).toHaveAttribute("src", /print-night-factory\.webp$/);
  await page.getByRole("button", { name: "Next study" }).click();
  const pairs = page.getByRole("group", { name: "Screen print pairs" });
  for (const [label, file] of [["Night shift", "night-"], ["Wayfinding", "wayfinding-"], ["Cutaway", "cutaway-"], ["Original", ""]]) {
    await pairs.getByRole("button", { name: label, exact: true }).click();
    await expect(page.locator(".cover img")).toHaveAttribute("src", "/covers/illustrations/print-" + file + "codex.webp");
    await expect(page.locator(".card[data-art=factory] img")).toHaveAttribute("src", "/covers/illustrations/print-" + file + "factory.webp");
  }
  await page.getByRole("button", { name: "Miniature", exact: true }).click();
  await expect(page.locator(".cover img")).toHaveAttribute("src", /miniature-codex\.webp$/);
});
