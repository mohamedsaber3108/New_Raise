import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { usePublicSettings } from "@/hooks/usePublicSettings";

export interface TicketProduct {
  id: string;
  name: string;
  name_ar: string | null;
  description: string | null;
  tier: string | null;
  price_cents: number;
  price_local_cents: number | null;
  early_bird_price_cents: number | null;
  currency: string;
  features: string[] | null;
  features_ar: string[] | null;
  is_active: boolean;
}

export type Pricing = "local" | "international";

export const useTicketProducts = () =>
  useQuery({
    queryKey: ["ticket-products"],
    queryFn: async () => (await api.get("/tickets/products")).data.data as TicketProduct[],
    retry: 1,
  });

/** True once an admin has switched `ticket_sales` on. Until then visitors reserve without paying. */
export const useSalesOpen = () => {
  const { isFeatureEnabled, isLoading } = usePublicSettings();
  return { open: isFeatureEnabled("ticket_sales"), isLoading };
};

/** Price of a pass for one group of buyers. `null` means the pass is not offered to that group. */
export const priceOf = (p: TicketProduct, pricing: Pricing): { cents: number; currency: string } | null => {
  if (pricing === "local") return p.price_local_cents == null ? null : { cents: p.price_local_cents, currency: "EGP" };
  // A zero international price means the pass is for residents only (for example the student pass).
  return p.price_cents > 0 ? { cents: p.price_cents, currency: p.currency || "USD" } : null;
};

export const money = (cents: number, currency: string, lang: "en" | "ar") =>
  new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en", { style: "currency", currency, maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);
