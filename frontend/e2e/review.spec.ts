import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { asAdmin, installMockApi } from "./mockApi";

// Writes a screenshot of every page at 360, 768 and 1440 wide, in both languages, into review/,
// and fails on horizontal scroll, page errors and console errors.
const SIZES = [{ w: 360, h: 740 }, { w: 768, h: 1024 }, { w: 1440, h: 900 }];
const PAGES = ["", "about", "experience", "program", "startups", "investors", "partners", "venue", "tickets", "speakers", "news", "contact", "privacy",
  "apply", "apply/company", "apply/diaspora", "apply/ticket", "apply/status", "no-such-page"];
const OUT = "review";

const settle = async (page: Page) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize()!.height;
  for (let y = 0; y < h; y += Math.round(vh * 0.8)) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(70); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(2800);
};

const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (/Failed to load resource/.test(t) && /(401|404|ERR_FAILED)/.test(t)) return; // refresh-token 401 with no session, mocked 404s
    problems.push(`console: ${t}`);
  });
  return problems;
};

for (const lang of ["en", "ar"] as const) {
  for (const size of SIZES) {
    test(`pages at ${size.w}px in ${lang}`, async ({ browser }) => {
      test.setTimeout(240_000);
      const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, locale: lang === "ar" ? "ar-EG" : "en-US" });
      const page = await ctx.newPage();
      await installMockApi(page);
      // Full-page screenshots of a 3D canvas crash headless GPU; the hero is covered by its own tests below.
      await page.route('**/assets/sailScene-*.js', (r) => r.abort());
      const problems = watch(page);
      mkdirSync(`${OUT}/${lang}/${size.w}`, { recursive: true });
      for (const p of PAGES) {
        await page.goto(`/${lang}/${p}`);
        await page.waitForLoadState("networkidle");
        await settle(page);
        const overflow = await page.evaluate(() => {
          const w = window.innerWidth;
          const wide = [...document.querySelectorAll<HTMLElement>("body *")].filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && (r.right > w + 1 || r.left < -1) && getComputedStyle(e).position !== "fixed" && !e.closest(".wipe,.sr-only,.hp,.skip,.mnav");
          }).slice(0, 4).map((e) => `${e.tagName}.${e.className}`);
          return { scroll: document.documentElement.scrollWidth - w, wide };
        });
        await page.screenshot({ path: `${OUT}/${lang}/${size.w}/${p.replace(/\//g, "-") || "home"}.jpg`, fullPage: true, type: "jpeg", quality: 55 });
        expect(overflow.scroll, `${lang} ${size.w} /${p} scrolls sideways; wide elements: ${overflow.wide.join(", ")}`).toBeLessThanOrEqual(0);
      }
      if (lang === "en") {
        const admin = await ctx.newPage();
        await installMockApi(admin);
        await asAdmin(admin);
        await admin.goto("/admin/applications");
        await admin.waitForLoadState("networkidle");
        await admin.screenshot({ path: `${OUT}/${lang}/${size.w}/admin-applications.jpg`, fullPage: true, type: "jpeg", quality: 55 });
      }
      expect(problems).toEqual([]);
      await ctx.close();
    });
  }
}

for (const size of [SIZES[0], SIZES[2]]) {
  test(`hero start, middle and end at ${size.w}px`, async ({ browser }) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h } });
    const page = await ctx.newPage();
    await installMockApi(page);
    const problems = watch(page);
    mkdirSync(`${OUT}/hero`, { recursive: true });
    await page.goto("/en/");
    await expect(page.locator(".hero.live")).toBeVisible({ timeout: 30_000 });
    const span = await page.evaluate(() => { const h = document.querySelector<HTMLElement>(".hero")!; return h.offsetHeight - window.innerHeight; });
    for (const [name, frac] of [["1-start", 0], ["2-middle", 0.5], ["3-end", 1]] as const) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(span * frac) - (frac === 1 ? 2 : 0));
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}/hero/${size.w}-${name}.jpg`, type: "jpeg", quality: 70 });
    }
    expect(problems).toEqual([]);
    await ctx.close();
  });
}

test("reduced motion shows the finished page with a still picture and visible text", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await installMockApi(page);
  await page.goto("/en/");
  await expect(page.locator(".hero.still")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const hidden = await page.evaluate(() => [...document.querySelectorAll(".rv")].filter((e) => getComputedStyle(e).opacity === "0").length);
  expect(hidden).toBe(0);
  mkdirSync(`${OUT}/hero`, { recursive: true });
  await page.screenshot({ path: `${OUT}/hero/reduced-motion.jpg`, type: "jpeg", quality: 70 });
  await ctx.close();
});

test("with the 3D chunk blocked the hero keeps its picture and text", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await installMockApi(page);
  await page.route("**/assets/sailScene-*.js", (r) => r.abort());
  await page.goto("/en/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await page.locator(".hero.live").count()).toBe(0);
  const bg = await page.locator(".hero").first().evaluate((e) => getComputedStyle(e).backgroundImage);
  expect(bg).toContain("evening");
  await ctx.close();
});
