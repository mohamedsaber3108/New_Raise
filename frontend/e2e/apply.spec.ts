import { expect, test, type Page } from "@playwright/test";
import { TRACKS, type Field } from "../src/content/apply";
import { asAdmin, installMockApi, type MockState } from "./mockApi";

const fresh = (): MockState => ({ applications: [], salesOpen: false, calls: [] });

const fillField = async (page: Page, f: Field) => {
  const id = `#fld-${f.key}`;
  if (f.kind === "chips") await page.locator(`${id} button`).first().click();
  else if (f.kind === "select") await page.locator(id).selectOption({ index: 1 });
  else if (f.kind === "url") await page.locator(id).fill("https://example.com");
  else await page.locator(id).fill("Sample answer");
};

const apply = async (page: Page, lang: "en" | "ar", trackId: string, email: string) => {
  const track = TRACKS.find((t) => t.id === trackId)!;
  await page.goto(`/${lang}/apply/${trackId}`);
  await page.locator("#fld-full_name").fill("Mona Ali");
  await page.locator("#fld-email").fill(email);
  await page.locator("#fld-country").fill("Egypt");
  if (!track.personal) await page.locator("#fld-organisation").fill("Nile Co");
  await page.getByRole("button", { name: lang === "ar" ? "التالي" : "Next" }).click();
  for (const f of track.fields) await fillField(page, f);
  await page.getByRole("button", { name: lang === "ar" ? "التالي" : "Next" }).click();
  await page.locator("#consent").check();
  await page.getByRole("button", { name: lang === "ar" ? "أرسل طلبي" : "Send my application" }).click();
  const code = page.locator(".code");
  await expect(code).toBeVisible();
  return (await code.textContent())!.trim();
};

for (const lang of ["en", "ar"] as const) {
  test.describe(`apply in ${lang}`, () => {
    for (const track of TRACKS) {
      test(`${track.id}: send, follow up, see it in admin`, async ({ page, context }) => {
        const state = fresh();
        await installMockApi(page, state);
        const email = `${track.id}-${lang}@example.com`;
        const code = await apply(page, lang, track.id, email);
        expect(code).toMatch(/^[A-Z2-9]{8}$/);
        expect(await page.evaluate(() => document.documentElement.dir)).toBe(lang === "ar" ? "rtl" : "ltr");

        // what the API received
        const sent = state.calls.find((c) => c.path === "/applications")!.body;
        expect(sent).toMatchObject({ type: track.id, email, language: lang, consent: true, company_fax: "" });
        for (const f of track.fields.filter((x) => x.required)) expect(sent.answers[f.key], f.key).toBeTruthy();

        // follow-up code works
        await page.goto(`/${lang}/apply/status?code=${code}`);
        await page.locator("#fld-email").fill(email);
        await page.getByRole("button", { name: lang === "ar" ? "تحقق" : "Check" }).click();
        await expect(page.locator(".banner.ok-banner")).toContainText(lang === "ar" ? "تم الاستلام" : "Received");

        // the staff list shows it
        const admin = await context.newPage();
        await installMockApi(admin, state);
        await asAdmin(admin);
        await admin.goto("/admin/applications");
        await expect(admin.getByRole("cell", { name: code })).toBeVisible();
      });
    }
  });
}

test("errors appear beside the fields, in both languages", async ({ page }) => {
  await installMockApi(page, fresh());
  for (const lang of ["en", "ar"] as const) {
    await page.goto(`/${lang}/apply/company`);
    await page.getByRole("button", { name: lang === "ar" ? "التالي" : "Next" }).click();
    for (const id of ["full_name", "email", "country", "organisation"]) {
      await expect(page.locator(`#fld-${id}`)).toHaveAttribute("aria-invalid", "true");
      await expect(page.locator(`#fld-${id}-err`)).toBeVisible();
    }
  }
});

test("a field error from the server is shown beside that field", async ({ page }) => {
  const state = fresh();
  await installMockApi(page, state);
  state.failNext = { status: 400, errors: [{ field: "answers.goal", message: "goal is too long" }] };
  await apply(page, "en", "company", "x@example.com").catch(() => undefined);
  await expect(page.locator("#fld-goal-err")).toHaveText("goal is too long");
});

test("a wrong follow-up code is refused", async ({ page }) => {
  await installMockApi(page, fresh());
  await page.goto("/en/apply/status");
  await page.locator("#fld-code").fill("AAAAAAAA");
  await page.locator("#fld-email").fill("nobody@example.com");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByRole("alert")).toContainText("No request matches");
});

test("contact form sends a message", async ({ page }) => {
  const state = fresh();
  await installMockApi(page, state);
  await page.goto("/en/contact");
  await page.locator("#fld-full_name").fill("Mona Ali");
  await page.locator("#fld-email").fill("mona@example.com");
  await page.locator("#fld-subject").fill("Hello");
  await page.locator("#fld-message").fill("A question");
  await page.locator("#consent").check();
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message received")).toBeVisible();
  expect(state.calls.find((c) => c.path === "/applications")!.body).toMatchObject({ type: "contact", answers: { subject: "Hello", message: "A question" } });
});

test("ticket reservation works while sales are closed, and the Buy button appears when open", async ({ page, context }) => {
  const state = fresh();
  await installMockApi(page, state);
  await page.goto("/en/tickets");
  await expect(page.getByRole("link", { name: "Reserve" }).first()).toBeVisible();
  await page.getByRole("link", { name: "Reserve" }).first().click();
  await page.locator("#fld-full_name").fill("Mona Ali");
  await page.locator("#fld-email").fill("mona@example.com");
  await page.locator("#fld-country").fill("Egypt");
  await page.locator("#consent").check();
  await page.getByRole("button", { name: "Reserve" }).click();
  await expect(page.locator(".code")).toBeVisible();
  expect(state.calls.find((c) => c.path === "/applications")!.body).toMatchObject({ type: "ticket", answers: { pass: "student", residency: "egypt", quantity: 1 } });

  // staff open sales, with a confirmation first
  const admin = await context.newPage();
  await installMockApi(admin, state);
  await asAdmin(admin);
  await admin.goto("/admin/tickets");
  await admin.getByRole("switch").click();
  await expect(admin.getByRole("alertdialog")).toBeVisible();
  await admin.getByRole("button", { name: "Open sales" }).click();
  await expect.poll(() => state.salesOpen).toBe(true);
  await page.goto("/en/tickets");
  await expect(page.getByRole("button", { name: "Buy" }).first()).toBeVisible();
});
