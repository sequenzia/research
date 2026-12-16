import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { studies } from "../lib/catalog";

const slugs = ["custom-agents", "chatkit", "agent-interfaces", "codex-ecosystem"];
const excluded = /research-old|august|deprecated|legacy|changelog|agent builder|mcp-server|experimental|archive|research_topics|\.mdx/i;

async function checkWidth(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

async function expectCompleteLibrary(page: Page) {
  const links = page.locator("#library .card h3 a");
  await expect(links).toHaveCount(slugs.length);
  expect(await links.evaluateAll(items => items.map(a => a.getAttribute("href"))))
    .toEqual(slugs.map(slug => "/studies/" + slug));
  await expect(page.getByRole("navigation", { name: "Study pages" })).toHaveCount(0);
}

test("the featured study stays in the library and shares its bookmark with the hero", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".feature h1")).toHaveText("Mapping the Codex ecosystem");
  await expect(page.locator(".feature a")).toHaveAttribute("href", "/studies/codex-ecosystem");
  await expectCompleteLibrary(page);
  const hero = page.locator(".feature .save");
  const card = page.locator("#library .card").filter({hasText: "Mapping the Codex ecosystem"}).locator(".save");
  await hero.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await card.click();
  await expect(hero).toHaveAttribute("aria-pressed", "false");
  await card.click();
  await page.reload();
  await expect(hero).toHaveAttribute("aria-pressed", "true");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link",{name:"Saved",exact:true}).click();
  await expect(page).toHaveURL(/\/saved$/);
  await expect(page.locator(".card h3")).toHaveText(["Mapping the Codex ecosystem"]);
});

test("library filters, keyboard search, reset and local bookmarks", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#library .card");
  await expectCompleteLibrary(page);
  await page.getByRole("searchbox").fill("ecosystem");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Mapping the Codex ecosystem");
  await page.getByRole("searchbox").press("Escape");
  await expectCompleteLibrary(page);
  await page.getByRole("button",{ name:"Codex", exact:true }).click();
  await expect(cards).toHaveCount(2);
  await page.getByRole("button",{ name:"Interfaces", exact:true }).click();
  await expect(cards).toHaveCount(2);
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.type("chatkit");
  await expect(cards).toHaveCount(1);
  await cards.getByRole("button",{ name:/Save for later/ }).click();
  await page.getByRole("searchbox").fill("no such study");
  await expect(cards).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Study pages" })).toHaveCount(0);
  await page.getByText("Clear search and filters").click();
  await expectCompleteLibrary(page);
  await page.getByRole("link",{name:"Saved",exact:true}).click();
  await expect(page).toHaveURL(/\/saved$/);
  await page.reload();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("ChatKit");
  await page.getByRole("button",{name:/Remove from saved/}).click();
  await expect(page.getByText("No saved studies yet")).toBeVisible();
});

test("mobile navigation keeps the feature accessible from Saved", async ({page}) => {
  await page.setViewportSize({width: 320, height: 680});
  await page.goto("/");
  await page.locator(".feature .save").click();
  const menu = page.getByRole("button", {name:"Navigation menu"});
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("link", {name:"Saved", exact:true}).click();
  await expect(page).toHaveURL(/\/saved$/);
  await expect(page.locator(".card h3")).toHaveText("Mapping the Codex ecosystem");
  await checkWidth(page);
});

test("static reading without JavaScript, published routes only", async ({browser, request}) => {
  const page = await browser.newPage({javaScriptEnabled:false});
  for (const path of ["/", "/about", "/saved", ...slugs.map(s=>"/studies/"+s)]) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    const content = await page.locator("body").innerText();
    const metadata = await page.locator("head").innerHTML();
    expect(content+" "+metadata).not.toMatch(excluded);
    if (path === "/") {
      await expectCompleteLibrary(page);
      await expect(page.locator("#library")).toContainText("AI agents prepare new studies from public sources");
      await expect(page.getByRole("link", {name: "How we publish"})).toHaveAttribute("href", "/about#method");
    }
    if (path === "/about") {
      await expect(page.locator("#method")).toHaveText("How we publish");
      expect(content).toContain("only publicly available information");
    }
    if (!path.startsWith("/studies")) continue;
    const study = studies.find(s => path === "/studies/" + s.slug)!;
    expect(study.reviewed).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    await expect(page.locator(".byline")).toContainText("Sources checked " + study.reviewed);
    const credit = page.getByRole("link", {name: "Research by AI agents"});
    if (study.researcher === "ai-agent") await expect(credit).toHaveAttribute("href", "/about#method");
    else await expect(credit).toHaveCount(0);
    expect(content).toContain("KEY FINDING");
    expect(content).toContain("RESEARCH QUESTION");
    await expect(page.locator("figure figcaption")).toHaveCount(1);
    await expect(page.locator("#references h2")).toHaveText("Public sources");
    await expect(page.locator("#references a")).toHaveText(study.sources.map(([label]) => label));
    const citations = await page.locator(".prose sup a").evaluateAll(links => links.map(a => a.getAttribute("href")));
    expect(new Set(citations)).toEqual(new Set(study.sources.map((_, i) => "#ref-" + (i + 1))));
    const ids = await page.locator("[id]").evaluateAll(list=>list.map(item=>item.id));
    for (const hash of await page.locator("a[href^='#']").evaluateAll(list=>list.map(n=>n.getAttribute("href")!.slice(1)))) expect(ids).toContain(hash);
    for (const link of await page.locator(".references a").evaluateAll(list=>list.map(n=>n.getAttribute("href")!))) {
      expect(link).toMatch(/^https:\/\//);
      expect(link).not.toMatch(excluded);
    }
  }
  for (const path of ["/studies/draft","/studies/research-topics","/drafts/RESEARCH_TOPICS.md","/.env.local","/art/invalid"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  await page.close();
});

for (const [width,height] of [[320,680],[390,844],[768,1024],[1024,768],[1152,780],[1280,800],[1440,960]]) {
  test("reading and artwork at width "+width,async ({page})=>{
    const errors: string[] = [];
    page.on("pageerror", e=>errors.push(e.message));
    page.on("response", r=>{ if(r.status()>=400)errors.push(r.url()); });
    await page.setViewportSize({width,height});
    await page.goto("/");
    await page.evaluate(()=>document.fonts.ready);
    await checkWidth(page);
    const columns = await page.locator("#library .grid").evaluate(el =>
      getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(width <= 640 ? 1 : width <= 1150 ? 2 : 4);
    for (const selector of [".brand", ".account"]) {
      const lines = await page.locator(selector).evaluate(el => {
        const text = el.querySelector("span") ?? el;
        const range = document.createRange();
        range.selectNodeContents(text);
        return range.getBoundingClientRect().height / parseFloat(getComputedStyle(text).lineHeight);
      });
      expect(lines).toBeLessThan(1.6);
    }
    await page.getByRole("link",{name:"Read study"}).click();
    await expect(page).toHaveURL(/\/studies\/codex-ecosystem$/);
    await expect(page.locator(".study h1")).toHaveText("Mapping the Codex ecosystem");
    await checkWidth(page);
    if (width > 960) {
      const rightEdge = await page.locator(".outline-nav a").evaluateAll(links => Math.max(...links.map(link => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return range.getBoundingClientRect().right;
      })));
      const figure = await page.locator("figure").boundingBox();
      expect(figure!.x).toBeGreaterThan(rightEdge + 12);
    } else await page.locator("summary").click();
    await page.getByRole("link",{name:"Three runtime choices"}).click();
    await expect(page).toHaveURL(/#section-2$/);
    await expect(page.getByRole("link",{name:"Three runtime choices"})).toHaveAttribute("aria-current","location");
    await page.locator(".prose sup a").first().click();
    await expect(page).toHaveURL(/#ref-1$/);
    await page.getByRole("button",{name:"Sign in"}).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByRole("button",{name:"Sign in"})).toBeFocused();
    await page.locator(".toolbar a[href='#discussion']").click();
    await expect(page.locator("#discussion")).toContainText("Private");
    await expect(page.locator("textarea")).toHaveCount(0);
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}

test("no automated WCAG A/AA violations on reading surfaces", async ({page})=>{
  for (const path of ["/","/studies/codex-ecosystem","/saved","/about"]) {
    await page.goto(path);
    const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    expect.soft(results.violations.map(v=>[path,v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  }
});
