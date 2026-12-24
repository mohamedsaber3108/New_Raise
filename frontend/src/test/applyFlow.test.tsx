import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LanguageProvider } from "@/i18n";
import ApplyTrack from "@/pages/ApplyTrack";

const post = vi.fn();
vi.mock("@/lib/api", () => ({
  default: { post: (...a: unknown[]) => post(...a), get: vi.fn() },
  adminApi: { get: vi.fn() },
  getApiError: (e: unknown) => String(e),
}));

const mount = (path: string) => render(
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/:lang/*" element={<LanguageProvider><Routes><Route path="apply/:track" element={<ApplyTrack />} /></Routes></LanguageProvider>} />
      </Routes>
    </MemoryRouter>
  </QueryClientProvider>,
);

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => { post.mockReset(); localStorage.clear(); });
afterEach(cleanup);

const fillPerson = (en = true) => {
  type(en ? /Full name/ : /الاسم الكامل/, "Mona Ali");
  type(en ? /^Email/ : /البريد الإلكتروني/, "mona@example.com");
  type(en ? /^Country/ : /^الدولة/, "Egypt");
  type(en ? /^Organisation/ : /^الجهة/, "Nile Co");
};

describe("application form", () => {
  it("shows errors beside the fields and stays on the step", () => {
    mount("/en/apply/company");
    click(/^Next$/);
    expect(screen.getByLabelText(/Full name/)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(2);
    expect(post).not.toHaveBeenCalled();
  });

  it("sends the company application and shows the follow-up code", async () => {
    post.mockResolvedValue({ data: { data: { ref_code: "ABCD2345" } } });
    mount("/en/apply/company?offer=Technology&need=Talent");
    fillPerson();
    click(/^Next$/);
    // the match widget choice arrived pre-selected
    expect(screen.getAllByRole("button", { name: "Technology" })[0]).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(screen.getByLabelText(/^Sector/), { target: { value: "Finance" } });
    type(/worth/, "Find a partner");
    click(/^Next$/);
    fireEvent.click(screen.getByLabelText(/I agree/));
    click(/Send my application/);
    await waitFor(() => expect(screen.getByText("ABCD2345")).toBeInTheDocument());
    expect(post).toHaveBeenCalledTimes(1);
    const [url, body] = post.mock.calls[0];
    expect(url).toBe("/applications");
    expect(body).toMatchObject({
      type: "company", email: "mona@example.com", full_name: "Mona Ali", organisation: "Nile Co", language: "en", consent: true, company_fax: "",
      answers: { sector: "Finance", offer: ["Technology"], need: ["Talent"], goal: "Find a partner" },
    });
  });

  it("works in Arabic with a right-to-left page", async () => {
    post.mockResolvedValue({ data: { data: { ref_code: "ZZZZ2222" } } });
    mount("/ar/apply/diaspora");
    expect(document.documentElement.dir).toBe("rtl");
    type(/الاسم الكامل/, "منى علي");
    type(/البريد الإلكتروني/, "mona@example.com");
    type(/^الدولة/, "الإمارات");
    click(/^التالي$/);
    type(/مجال عملك/, "طب");
    fireEvent.click(screen.getByRole("button", { name: "الاستثمار" }));
    type(/ماذا تريد أن تبني/, "مستشفى");
    click(/^التالي$/);
    fireEvent.click(screen.getByLabelText(/أوافق/));
    click(/أرسل طلبي/);
    await waitFor(() => expect(screen.getByText("ZZZZ2222")).toBeInTheDocument());
    expect(post.mock.calls[0][1]).toMatchObject({ type: "diaspora", language: "ar", answers: { field: "طب", interests: ["Invest"], goal: "مستشفى" } });
  });

  it("puts a server error next to its field, on the right step", async () => {
    post.mockRejectedValue(Object.assign(new Error("bad"), {
      isAxiosError: true,
      response: { status: 400, data: { message: "Validation failed", errors: [{ field: "answers.goal", message: "goal is too long" }] } },
    }));
    mount("/en/apply/company");
    fillPerson();
    click(/^Next$/);
    fireEvent.change(screen.getByLabelText(/^Sector/), { target: { value: "Finance" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Technology" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Talent" })[1]);
    type(/worth/, "x");
    click(/^Next$/);
    fireEvent.click(screen.getByLabelText(/I agree/));
    click(/Send my application/);
    await waitFor(() => expect(screen.getByText("goal is too long")).toBeInTheDocument());
    expect(screen.getByLabelText(/worth/)).toHaveAttribute("aria-invalid", "true");
  });

  it("keeps a draft on this device", () => {
    const first = mount("/en/apply/company");
    type(/Full name/, "Mona Ali");
    first.unmount();
    mount("/en/apply/company");
    expect(screen.getByLabelText(/Full name/)).toHaveValue("Mona Ali");
  });

  it("shows the not-found page for an unknown track", () => {
    mount("/en/apply/pirates");
    expect(screen.getByText(/not on the map/i)).toBeInTheDocument();
  });
});
