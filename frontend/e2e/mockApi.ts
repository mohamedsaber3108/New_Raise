import type { Page, Route } from "@playwright/test";

/** In-memory stand-in for the backend, so the browser tests need no database. It keeps what the site sends. */
export interface MockState {
  applications: Record<string, any>[];
  salesOpen: boolean;
  calls: { method: string; path: string; body: any }[];
  failNext?: { status: number; errors?: { field: string; message: string }[]; message?: string };
}

const CODE = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const newCode = (n: number) => Array.from({ length: 8 }, (_, i) => CODE[(n * 7 + i * 3) % CODE.length]).join("");

const PRODUCTS = [
  { id: "p1", tier: "student", name: "Student", name_ar: "طالب", price_cents: 0, price_local_cents: 30000, currency: "USD", features: ["All summit days"], features_ar: ["كل أيام القمة"], is_active: true },
  { id: "p2", tier: "visitor", name: "Visitor", name_ar: "زائر", price_cents: 12000, price_local_cents: 120000, currency: "USD", features: ["Main stage sessions"], features_ar: ["جلسات المسرح الرئيسي"], is_active: true },
  { id: "p3", tier: "business", name: "Business", name_ar: "أعمال", price_cents: 39000, price_local_cents: 490000, currency: "USD", features: ["Deal rooms"], features_ar: ["غرف الصفقات"], is_active: true },
];

const json = (route: Route, status: number, body: unknown, extra: Record<string, string> = {}) =>
  route.fulfill({ status, contentType: "application/json", headers: extra, body: JSON.stringify(body) });

export const installMockApi = async (page: Page, state: MockState = { applications: [], salesOpen: false, calls: [] }) => {
  await page.route("**/api/v1/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^.*\/api\/v1/, "");
    const method = req.method();
    let body: any = null;
    try { body = req.postDataJSON(); } catch { /* no body */ }
    state.calls.push({ method, path, body });

    if (path === "/applications" && method === "POST") {
      if (state.failNext) {
        const f = state.failNext; state.failNext = undefined;
        return json(route, f.status, { success: false, message: f.message ?? "Validation failed", errors: f.errors ?? [] });
      }
      if (body.company_fax) return json(route, 201, { success: true, data: { ref_code: "HONEYPOT1" } });
      const ref_code = newCode(state.applications.length + 1);
      state.applications.push({ id: String(state.applications.length + 1), ref_code, status: "new", created_at: new Date().toISOString(), admin_notes: "", ...body });
      return json(route, 201, { success: true, data: { ref_code } });
    }
    if (path === "/applications/status" && method === "POST") {
      const row = state.applications.find((a) => a.ref_code === String(body.ref_code).toUpperCase() && a.email === String(body.email).toLowerCase());
      return row
        ? json(route, 200, { success: true, data: { type: row.type, status: row.status, submitted_at: row.created_at } })
        : json(route, 404, { success: false, message: "No application matches this code and email" });
    }
    if (path === "/applications" && method === "GET") {
      const t = url.searchParams.get("type"); const s = url.searchParams.get("status"); const q = (url.searchParams.get("search") ?? "").toLowerCase();
      const rows = state.applications.filter((a) => (!t || a.type === t) && (!s || a.status === s) && (!q || [a.full_name, a.email, a.organisation, a.ref_code].some((x) => String(x ?? "").toLowerCase().includes(q))));
      return json(route, 200, { success: true, data: rows, meta: { total: rows.length, page: 1, limit: 20, totalPages: 1 } });
    }
    if (path === "/applications/export") return route.fulfill({ status: 200, contentType: "text/csv", headers: { "content-disposition": 'attachment; filename="applications.csv"' }, body: "\ufeffref_code,type\r\n" });
    if (path.startsWith("/applications/") && method === "PATCH") {
      const row = state.applications.find((a) => String(a.id) === path.split("/")[2]);
      Object.assign(row ?? {}, body);
      return json(route, 200, { success: true, data: row });
    }
    if (path === "/tickets/products") return json(route, 200, { success: true, data: PRODUCTS });
    if (path === "/settings/public") return json(route, 200, { success: true, data: { settings: {}, features: state.salesOpen ? ["ticket_sales"] : [] } });
    if (path === "/admin/feature-flags" && method === "GET") return json(route, 200, { success: true, data: [{ name: "ticket_sales", is_enabled: state.salesOpen }] });
    if (path === "/admin/feature-flags" && method === "PUT") { state.salesOpen = !!body.is_enabled; return json(route, 200, { success: true, data: body }); }
    if (path === "/faq") return json(route, 200, { success: true, data: [{ id: "f1", question: "When is the summit?", question_ar: "متى تقام القمة؟", answer: "Dates are announced soon.", answer_ar: "نعلن المواعيد قريباً." }] });
    if (path === "/speakers" || path === "/news") return json(route, 200, { success: true, data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 0 } });
    if (path === "/auth/providers") return json(route, 200, { success: true, data: [] });
    if (path === "/auth/refresh-token") return json(route, 401, { success: false, message: "No session" });
    return json(route, 404, { success: false, message: `mock: ${method} ${path} not handled` });
  });
  return state;
};

export const asAdmin = (page: Page) => page.addInitScript(() => localStorage.setItem("raise_admin_token", "test-token"));
