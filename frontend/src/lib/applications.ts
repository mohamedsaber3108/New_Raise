import axios from "axios";
import api, { adminApi } from "@/lib/api";

export type ApplicationType =
  | "company" | "startup" | "investor" | "delegation" | "university"
  | "diaspora" | "partner" | "speaker" | "media" | "volunteer"
  | "ticket" | "contact" | "notify";

export const STATUSES = ["new", "reviewing", "accepted", "waitlist", "declined"] as const;
export type ApplicationStatus = (typeof STATUSES)[number];

export interface ApplicationInput {
  type: ApplicationType;
  email: string;
  full_name?: string;
  phone?: string;
  organisation?: string;
  country?: string;
  language: "en" | "ar";
  consent: boolean;
  /** Honeypot. People never see it, so it stays empty. */
  company_fax?: string;
  answers?: Record<string, unknown>;
}

export interface ApplicationRow {
  id: string | number;
  ref_code: string;
  type: ApplicationType;
  status: ApplicationStatus;
  full_name: string | null;
  email: string;
  phone: string | null;
  organisation: string | null;
  country: string | null;
  language: string;
  answers: Record<string, unknown> | string | null;
  admin_notes: string | null;
  created_at?: string;
  createdAt?: string;
}

/** Errors the API attached to single fields, keyed by field path (e.g. "answers.goal"). */
export class FormError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}, public status = 0) {
    super(message);
  }
}

const toFormError = (err: unknown): FormError => {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as { message?: string; errors?: { field: string; message: string }[] } | undefined;
    const fields: Record<string, string> = {};
    for (const e of body?.errors ?? []) if (e.field && !fields[e.field]) fields[e.field] = e.message;
    return new FormError(body?.message || err.message, fields, err.response?.status ?? 0);
  }
  return new FormError("unexpected");
};

/** Sends an application, contact message, ticket reservation or notify sign-up. Resolves with the follow-up code. */
export const submitApplication = async (input: ApplicationInput): Promise<string> => {
  try {
    const { data } = await api.post("/applications", { company_fax: "", ...input });
    return data.data.ref_code as string;
  } catch (err) {
    throw toFormError(err);
  }
};

export const checkStatus = async (ref_code: string, email: string) => {
  try {
    const { data } = await api.post("/applications/status", { ref_code, email });
    return data.data as { type: ApplicationType; status: ApplicationStatus; submitted_at: string };
  } catch (err) {
    throw toFormError(err);
  }
};

export interface ApplicationFilters { type?: string; status?: string; search?: string; page?: number; limit?: number }

const clean = (f: ApplicationFilters) =>
  Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined && v !== "" && v !== "all"));

export const listApplications = async (filters: ApplicationFilters) => {
  const { data } = await adminApi.get("/applications", { params: clean(filters) });
  return { rows: data.data as ApplicationRow[], meta: data.meta as { total: number; page: number; totalPages: number } };
};

export const updateApplication = async (id: ApplicationRow["id"], patch: { status?: ApplicationStatus; admin_notes?: string }) => {
  const { data } = await adminApi.patch(`/applications/${id}`, patch);
  return data.data as ApplicationRow;
};

export const downloadApplicationsCsv = async (filters: ApplicationFilters) => {
  const { page: _p, limit: _l, ...rest } = filters;
  const res = await adminApi.get("/applications/export", { params: clean(rest), responseType: "blob" });
  const url = URL.createObjectURL(res.data as Blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "applications.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const parseAnswers = (row: ApplicationRow): Record<string, unknown> => {
  if (!row.answers) return {};
  if (typeof row.answers === "string") {
    try { return JSON.parse(row.answers); } catch { return {}; }
  }
  return row.answers;
};

// Ticket sales switch (feature flag `ticket_sales`), staff only
export const getTicketSales = async (): Promise<boolean> => {
  const { data } = await adminApi.get("/admin/feature-flags");
  const flag = (data.data as { name: string; is_enabled: boolean }[]).find((f) => f.name === "ticket_sales");
  return !!flag?.is_enabled;
};

export const setTicketSales = async (is_enabled: boolean) => {
  await adminApi.put("/admin/feature-flags", { name: "ticket_sales", is_enabled });
};
