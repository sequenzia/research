import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { bases, featured, formats, programs, studies } from "../lib/catalog";

const deepDive = "ai-agent-software-factories";
const codex = studies.find(study => study.slug === "codex-ecosystem")!;
const tuning = "fine-tuning-open-weight-models";
const autonomy = "what-is-autonomous-research";
const domains = "fine-tuning-specialized-domains";
const trials = "autonomous-rd-for-custom-models-and-agents";
const slugs = [tuning, deepDive, codex.slug, autonomy, domains, trials];
const facts: Record<string, { reviewed: string; sources: number; tables: number }> = {
  [deepDive]: { reviewed: "December 15, 2026", sources: 78, tables: 6 },
  [tuning]: { reviewed: "December 17, 2026", sources: 100, tables: 24 },
  [codex.slug]: { reviewed: "December 16, 2026", sources: 35, tables: 3 },
  [autonomy]: { reviewed: "December 18, 2026", sources: 12, tables: 2 },
  [domains]: { reviewed: "December 18, 2026", sources: 62, tables: 9 },
  [trials]: { reviewed: "December 18, 2026", sources: 24, tables: 7 },
};
const excluded = /research-old|august|deprecated|legacy|changelog|mcp-server|research_topics|\.mdx|private draft|validation notes|diagram direction|\/drafts\//i;

async function checkWidth(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

async function expectCompleteLibrary(page: Page) {
  const links = page.locator("#library .card h3 a");
  await expect(links).toHaveCount(slugs.length);
  expect(await links.evaluateAll(items => items.map(a => a.getAttribute("href"))))
    .toEqual(slugs.map(slug => "/studies/" + slug));
  await expect(page.locator("#library .card-line span:first-child")).toHaveText(
    studies.map(s => s.format === "deep-dive" ? formats[s.format] : s.tags[0]),
  );
  await expect(page.getByRole("combobox", { name: "Filter by format" }))
    .toHaveCount(new Set(studies.map(s => s.format)).size > 1 ? 1 : 0);
  await expect(page.getByRole("navigation", { name: "Study pages" })).toHaveCount(0);
}

test("the featured study stays in the library and shares its bookmark with the hero", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".feature h1")).toHaveText(featured.title);
  await expect(page.locator(".feature a")).toHaveAttribute("href", "/studies/" + featured.slug);
  await expectCompleteLibrary(page);
  const hero = page.locator(".feature .save");
  const card = page.locator("#library .card").filter({hasText: featured.title}).locator(".save");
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
  await expect(page.locator(".card h3")).toHaveText([featured.title]);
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
  await expect(cards).toHaveCount(1);
  await page.getByRole("button",{ name:"Architecture", exact:true }).click();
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
  await expect(cards).toContainText(codex.title);
  await page.getByRole("button",{name:/Remove from saved/}).click();
  await expect(page.getByText("No saved studies yet")).toBeVisible();
});

test("mobile navigation keeps the feature accessible from Saved", async ({page}) => {
  await page.setViewportSize({width: 320, height: 680});
  await page.goto("/");
  await page.locator(".feature .save").click();
  const menu = page.getByRole("button", {name:"Navigation menu"});
  await menu.click();
  await expect(page.getByRole("navigation", {name:"Primary"}).getByRole("link", {name:"Portfolio"}))
    .toHaveAttribute("href", "https://sequenzia.com/");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole("link", {name:"Saved", exact:true}).click();
  await expect(page).toHaveURL(/\/saved$/);
  await expect(page.locator(".card h3")).toHaveText(featured.title);
  await checkWidth(page);
});

test("a Deep Dive can be found by format, topic and source and saved for later", async ({ page }) => {
  await page.goto("/");
  // The format selector appears only while more than one format is published.
  const format = page.getByRole("combobox", {name:"Filter by format"});
  const selectable = new Set(studies.map(s => s.format)).size > 1;
  if (selectable) {
    await format.selectOption("deep-dive");
    await expect(page.locator(".card h3")).toHaveText(studies.filter(s => s.format === "deep-dive").map(s => s.title));
  }
  await page.getByRole("button", {name:"Architecture"}).click();
  await page.getByRole("searchbox").fill("WarpBench");
  await page.reload();
  if (selectable) await expect(format).toHaveValue("deep-dive");
  await expect(page.locator(".card h3")).toHaveText(["AI Agent Software Factories"]);
  await page.locator(".card .save").focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", {name:"Codex", exact:true}).click();
  await page.getByText("Clear search and filters").click();
  if (selectable) await expect(format).toHaveValue("");
  await expectCompleteLibrary(page);
  await page.getByRole("link", {name:"Saved",exact:true}).click();
  await page.getByRole("link", {name:"AI Agent Software Factories"}).click();
  await expect(page).toHaveURL(new RegExp("/studies/" + deepDive + "$"));
  await expect(page.locator(".toolbar .save")).toHaveAttribute("aria-pressed","true");
});

test("the Autonomous Research Study is searchable, filterable and saved across surfaces", async ({ page }) => {
  await page.goto("/");
  const title = "What is autonomous research?";
  const format = page.getByRole("combobox", { name: "Filter by format" });
  await format.selectOption("study");
  await page.getByRole("searchbox").fill("Autonomous Research Karpathy");
  await page.reload();
  await expect(format).toHaveValue("study");
  const card = page.locator(".card").filter({ hasText: title });
  await expect(page.locator(".card h3")).toHaveText([title]);
  await page.getByRole("button", { name: "Show " + title, exact: true }).click();
  await expect(page.locator(".feature h1")).toHaveText(title);
  await page.locator(".feature .save").click();
  await expect(card.locator(".save")).toHaveAttribute("aria-pressed", "true");
  await card.getByRole("link").click();
  await expect(page).toHaveURL("/studies/" + autonomy);
  await expect(page.locator(".toolbar .save")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".study-title .eyebrow")).toContainText("Study");
  await expect(page.locator("#made")).toContainText("Autonomous Research");
  await page.getByRole("link", {name:"Saved", exact:true}).click();
  await expect(page.locator(".card h3")).toHaveText([title]);
});

test("the About film loads YouTube only after the reader presses play", async ({page}) => {
  const embeds: string[] = [];
  await page.route("https://www.youtube-nocookie.com/**", route => {
    embeds.push(route.request().url());
    return route.fulfill({contentType: "text/html", body: "<title>Video player</title>"});
  });
  await page.goto("/about");
  const video = page.locator(".overview-video");
  await expect(video.locator("iframe")).toHaveCount(0);
  expect(embeds).toEqual([]);
  const play = video.getByRole("link", {name: "Play Before the Click"});
  await play.focus();
  await page.keyboard.press("Enter");
  const player = video.getByTitle("Before the Click | What Is Sequenzia Research?");
  await expect(player).toBeVisible();
  await expect(player).toBeFocused();
  await expect.poll(() => embeds).toEqual(["https://www.youtube-nocookie.com/embed/VbzmG08F_4Q?autoplay=1&playsinline=1"]);
  await expect(video.getByRole("link", {name: "Watch on YouTube"})).toBeVisible();
});

test("static reading without JavaScript, published routes only", async ({browser, request}) => {
  const page = await browser.newPage({javaScriptEnabled:false});
  for (const path of ["/", "/about", "/saved", ...slugs.map(s=>"/studies/"+s)]) {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    const content = await page.locator("body").innerText();
    const metadata = await page.locator("head").innerHTML();
    for (const region of [page.getByRole("navigation", { name: "Primary" }), page.getByRole("contentinfo")]) {
      const portfolio = region.getByRole("link", { name: "Portfolio" });
      await expect(portfolio).toHaveAttribute("href", "https://sequenzia.com/");
      await expect(portfolio).not.toHaveAttribute("target");
    }
    expect(content+" "+metadata).not.toMatch(excluded);
    // The Codex piece reports that Agent Builder shut down and cites its migration page.
    if (path !== "/studies/" + codex.slug) expect(content+" "+metadata).not.toMatch(/agent builder/i);
    // Software Factories discusses an experimental backend. Both pieces cite public archives.
    if (path !== "/studies/" + deepDive) expect(content).not.toMatch(/experimental/i);
    if (path !== "/studies/" + deepDive && path !== "/studies/" + trials) expect(content).not.toMatch(/archive/i);
    if (path === "/") {
      await expect(page.locator(".feature a")).toHaveAttribute("href", "/studies/" + tuning);
      await expectCompleteLibrary(page);
      const note = page.locator("#library .grid ~ .publication-note");
      await expect(note).toContainText("Researched with AI agents and checked against public sources");
      await expect(note.getByRole("link", {name: "How I publish"})).toHaveAttribute("href", "/about#method");
    }
    if (path === "/about") {
      await expect(page.getByRole("link", {name: "Stephen Sequenzia"})).toHaveAttribute("href", "https://sequenzia.com/");
      for (const name of ["Play Before the Click", "Watch on YouTube"]) {
        await expect(page.getByRole("link", {name})).toHaveAttribute("href", "https://www.youtube.com/watch?v=VbzmG08F_4Q");
      }
      await expect(page.locator(".overview-video figcaption")).toContainText("AI-generated video · 1:05");
      await expect(page.locator("#method")).toHaveText("How I publish");
      expect(content).toContain("only from sources anyone can open");
      expect(content).toContain("It reports no tests of my own");
      await expect(page.locator("#basis")).toHaveText("What a claim rests on");
      for (const label of Object.values(bases)) expect(content).toContain(label + ".");
    }
    if (!path.startsWith("/studies")) continue;
    const study = studies.find(s => path === "/studies/" + s.slug)!;
    await expect(page.locator("article.study")).toHaveAttribute("data-format", study.format);
    const video = page.getByRole("link", { name: "Watch on YouTube" });
    if (study.video) {
      await expect(video).toHaveAttribute("href", `https://www.youtube.com/watch?v=${study.video.youtubeId}`);
      await expect(page.locator(".study-video")).toContainText(`AI-generated video · ${study.video.duration}`);
    } else {
      await expect(video).toHaveCount(0);
    }
    if (study.format === "deep-dive") await expect(page.locator(".study-title .eyebrow")).toContainText("Deep Dive");
    await expect(page.locator(".prose h2[id]")).toHaveText(study.outline);
    expect(study.reviewed).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    await expect(page.locator(".byline")).toContainText("Sources checked " + study.reviewed);
    await expect(page.locator(".byline").getByRole("link", {name: "Stephen Sequenzia"})).toHaveAttribute("href", "/about");
    const made = page.locator("#made");
    await expect(made.locator("dt")).toHaveText(["AI agents", "My part", "Checks", "Basis", "Program"]);
    await expect(made.locator("dd")).toContainText(Object.values(study.credits));
    await expect(made).toContainText(study.basis.map(basis => bases[basis]).join(", ") + ".");
    await expect(made).toContainText(programs[study.program]);
    await expect(made.getByRole("link")).toHaveAttribute("href", "/about#basis");
    expect(content).toContain("KEY FINDING");
    expect(content).toContain("RESEARCH QUESTION");
    await expect(page.locator("figure figcaption")).toHaveCount(1);
    await expect(page.locator("#references h2")).toHaveText("Public sources");
    await expect(page.locator("#references a")).toHaveText(study.sources.map(([label]) => label));
    expect(await page.locator("#references a").evaluateAll(links=>links.map(a=>a.getAttribute("href"))))
      .toEqual(study.sources.map(([,href])=>href));
    expect(study.reviewed).toBe(facts[study.slug].reviewed);
    expect(study.sources).toHaveLength(facts[study.slug].sources);
    await expect(page.locator(".prose table caption")).toHaveCount(facts[study.slug].tables);
    await page.locator(".prose sup a").first().click();
    await expect(page).toHaveURL(/#ref-1$/);
    await expect(page.locator("#ref-1")).toBeInViewport();
    const citations = await page.locator(".prose sup a").evaluateAll(links => links.map(a => a.getAttribute("href")));
    expect(new Set(citations)).toEqual(new Set(study.sources.map((_, i) => "#ref-" + (i + 1))));
    const ids = await page.locator("[id]").evaluateAll(list=>list.map(item=>item.id));
    for (const hash of await page.locator("a[href^='#']").evaluateAll(list=>list.map(n=>n.getAttribute("href")!.slice(1)))) expect(ids).toContain(hash);
    for (const link of await page.locator(".references a").evaluateAll(list=>list.map(n=>n.getAttribute("href")!))) {
      expect(link).toMatch(/^https:\/\//);
      expect(link).not.toMatch(excluded);
      expect(link).not.toMatch(/experimental|archive/i);
    }
  }
  for (const path of ["/studies/draft","/studies/research-topics","/drafts/RESEARCH_TOPICS.md","/drafts/autonomous-research/PLAN.md","/drafts/autonomous-research/rd-preview.html","/drafts/autonomous-research/platform-02.md","/drafts/fine-tuning-specialized-domains.md","/.env.local","/art/invalid"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  await page.close();
});

for (const width of [320, 390, 768, 1024, 1280, 1440]) {
  test("Deep Dive reading, comparisons and sources at width " + width, async ({page}) => {
    await page.setViewportSize({width, height: width === 320 ? 630 : 800});
    await page.goto("/studies/" + deepDive);
    await page.evaluate(() => document.fonts.ready);
    await checkWidth(page);
    const outline = page.locator(width <= 960 ? ".mobile-outline" : ".outline-nav");
    if (width <= 960) await outline.locator("summary").click();
    const section = outline.getByRole("link", {name:"From ticket to release"});
    await section.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#section-3$/);
    await expect(outline.locator('a[href="#section-3"]')).toHaveAttribute("aria-current","location");
    const figure = await page.locator(".figure-art").boundingBox();
    const nav = await outline.boundingBox();
    if (width > 960) expect(figure!.x).toBeGreaterThan(nav!.x + nav!.width);
    else {
      await expect(outline).not.toHaveAttribute("open");
      await expect(outline.locator("summary")).toContainText("From ticket to release");
      expect(nav!.y + nav!.height).toBeLessThanOrEqual((await page.locator("#section-3").boundingBox())!.y);
      await outline.locator("summary").click();
    }
    await outline.getByRole("link", {name:"Managed services"}).click();
    await expect(page).toHaveURL(/#section-7$/);
    const comparison = page.locator(".comparison").last();
    await expect(comparison.getByText("Warp Factories", {exact:true})).toBeVisible();
    if (width <= 740) {
      for (const row of await page.locator(".comparison tbody tr").all()) {
        const label = await row.locator("th").boundingBox();
        expect(label!.width).toBeCloseTo((await row.boundingBox())!.width, 0);
      }
    }
    const cite = comparison.locator("sup a").first();
    await cite.focus();
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Factory — Workstreams");
    await expect(dialog.getByRole("link")).toHaveAttribute("href","https://docs.factory.com/workstreams/overview");
    await page.keyboard.press("Escape");
    await expect(cite).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    await checkWidth(page);
  });
}

for (const width of [320, 390, 768, 1280]) {
  test("autonomous research figure, tables and keyboard citations at width " + width, async ({page}) => {
    await page.setViewportSize({width, height:800});
    await page.goto("/studies/" + autonomy);
    await page.evaluate(() => document.fonts.ready);
    await checkWidth(page);
    const watch = page.getByRole("link", { name: "Watch on YouTube" });
    await expect(watch).toBeVisible();
    await expect(watch).toHaveAttribute("href", "https://www.youtube.com/watch?v=PO1gosRONdU");
    await expect(page.locator(".study-video")).toContainText("AI-generated video · 11:10");
    await expect(page.locator("iframe")).toHaveCount(0);
    const figure = page.locator(".figure-art");
    await expect(figure).toHaveAccessibleName(/AlphaEvolve uses simulated results/);
    const art = await page.request.get("/art/autonomy");
    expect(art.ok()).toBe(true);
    expect(art.headers()["content-type"]).toContain("image/svg+xml");
    const bounds = await figure.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(640 / 576, 2);
    if (width > 960) {
      const outline = await page.locator(".outline-nav").boundingBox();
      expect(bounds!.x).toBeGreaterThan(outline!.x + outline!.width);
    }
    for (const item of await page.locator(".prose table, .figure-art").all()) {
      expect(await item.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    const cite = page.getByRole("link", { name: "Reference 5", exact: true }).first();
    await cite.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#ref-5$/);
    await expect(page.locator("#ref-5")).toBeInViewport();
    await expect(page.locator("#ref-5 a")).toHaveAttribute("href", /karpathy\/autoresearch\/blob\/[0-9a-f]{40}\/program\.md/);
  });

  test("custom models and agents links, evidence and figure at width " + width, async ({page}) => {
    await page.setViewportSize({width, height:800});
    await page.goto("/studies/" + trials);
    await page.evaluate(() => document.fonts.ready);
    await checkWidth(page);
    const figure = page.locator(".figure-art");
    await expect(figure).toHaveAccessibleName(/A separate evaluator compares the frozen candidate/);
    const bounds = await figure.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(640 / 778, 2);
    const art = await page.request.get("/art/trials");
    expect(art.headers()["content-type"]).toContain("image/svg+xml");
    expect(await art.text()).toContain('viewBox="0 0 640 778"');
    for (const table of await page.locator(".prose table").all()) {
      expect(await table.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await expect(page.locator('.prose a[href="/studies/' + autonomy + '"]')).toBeVisible();
    await expect(page.locator('.prose a[href="/studies/' + tuning + '#section-21"]')).toBeVisible();
    await expect(page.locator("#ref-13 a")).toHaveAttribute("href", /gepa-ai\/gepa-artifact\/blob\/[0-9a-f]{40}\/experiment_runs_data\.tar\.gz$/);
  });

  test("specialized domains figure, comparisons and code fit at width " + width, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.goto("/studies/" + domains);
    await page.evaluate(() => document.fonts.ready);
    await checkWidth(page);
    const figure = page.locator(".figure-art");
    await expect(figure).toHaveAttribute("aria-label", /^Where each field’s training data came from/);
    const art = await page.request.get("/art/domains");
    expect(art.ok()).toBe(true);
    expect(art.headers()["content-type"]).toContain("image/svg+xml");
    const bounds = await figure.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(420 / 358, 2);
    // The two four-column result tables may scroll inside their own box on a phone.
    await expect(page.locator(".prose .comparison")).toHaveCount(7);
    for (const item of await page.locator(".prose .comparison, .figure-art").all()) {
      expect(await item.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await expect(page.locator(".prose aside.note")).toHaveCount(1);
    const code = page.locator(".prose pre");
    await expect(code).toHaveCount(1);
    await expect(code).toHaveAttribute("tabindex", "0");
    expect(await code.evaluate(el => el.getBoundingClientRect().right <= document.documentElement.clientWidth)).toBe(true);
    // The companion piece and this one link to each other.
    await expect(page.locator(".prose a[href^='/studies/" + tuning + "']").first()).toBeVisible();
  });

  test("Fine-tuning Deep Dive code, notes and figure fit at width " + width, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.goto("/studies/" + tuning);
    await page.evaluate(() => document.fonts.ready);
    await checkWidth(page);
    await expect(page.locator(".prose aside.note")).toHaveCount(18);
    const code = page.locator(".prose pre");
    await expect(code).toHaveCount(6);
    for (const block of await code.all()) {
      await expect(block).toHaveAttribute("tabindex", "0");
      expect(await block.evaluate(el => el.getBoundingClientRect().right <= document.documentElement.clientWidth)).toBe(true);
    }
    await expect(page.locator(".figure-art")).toHaveAttribute("aria-label", /^Choosing a first intervention/);
    expect((await page.request.get("/art/tuning-signals")).status()).toBe(200);
    expect((await page.request.get("/art/tuning")).status()).toBe(200);
    await expect(page.locator(".prose a[href='/studies/" + domains + "']")).toBeVisible();
  });
}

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
    // Exactly three cards share one row on wide screens.
    expect(columns).toBe(width <= 640 ? 1 : width <= 1150 ? 2 : studies.length === 3 ? 3 : 4);
    for (const selector of [".brand", ".account"]) {
      const lines = await page.locator(selector).evaluate(el => {
        const text = el.querySelector("span") ?? el;
        const range = document.createRange();
        range.selectNodeContents(text);
        return range.getBoundingClientRect().height / parseFloat(getComputedStyle(text).lineHeight);
      });
      expect(lines).toBeLessThan(1.6);
    }
    await page.locator(".feature a").click();
    await expect(page).toHaveURL(new RegExp("/studies/" + featured.slug + "$"));
    await expect(page.locator(".study h1")).toHaveText(featured.title);
    await checkWidth(page);
    await page.goto("/studies/" + codex.slug);
    await expect(page.locator(".study h1")).toHaveText(codex.title);
    await checkWidth(page);
    const outline = page.locator(width <= 960 ? ".mobile-outline" : ".outline-nav");
    if (width > 960) {
      const rightEdge = await page.locator(".outline-nav a").evaluateAll(links => Math.max(...links.map(link => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return range.getBoundingClientRect().right;
      })));
      const figure = await page.locator("figure").boundingBox();
      expect(figure!.x).toBeGreaterThan(rightEdge + 12);
    } else await outline.locator("summary").click();
    await outline.getByRole("link",{name:codex.outline[1]}).click();
    await expect(page).toHaveURL(/#section-2$/);
    await expect(outline.locator('a[href="#section-2"]')).toHaveAttribute("aria-current","location");
    // A Deep Dive previews the source in a dialog and keeps the reader's place.
    const cite = page.locator(".prose sup a").first();
    await cite.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toContainText(codex.sources[0][0]);
    await page.keyboard.press("Escape");
    await expect(cite).toBeFocused();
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
  for (const path of ["/", ...slugs.map(slug => "/studies/" + slug), "/saved", "/about"]) {
    await page.goto(path);
    const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    expect.soft(results.violations.map(v=>[path,v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  }
});
