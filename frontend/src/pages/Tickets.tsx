import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/site/Layout";
import Seo from "@/components/site/Seo";
import { useLanguage } from "@/i18n";
import { f } from "@/content/forms";
import { useToast } from "@/hooks/use-toast";
import { money, priceOf, useSalesOpen, useTicketProducts, type Pricing, type TicketProduct } from "@/lib/tickets";

// Stripe loads only when someone presses Buy.
const StripeCheckout = lazy(() => import("@/components/StripeCheckout"));

const Tickets = () => {
  const { L, lang, localePath } = useLanguage();
  const { toast } = useToast();
  const [pricing, setPricing] = useState<Pricing>("local");
  const [selected, setSelected] = useState<TicketProduct | null>(null);
  const { data, isLoading, isError, refetch } = useTicketProducts();
  const { open: salesOpen } = useSalesOpen();

  return (
    <Layout>
      <Seo title={f.ticketsTitle} description={f.ticketsLead} />
      <section className="sec paper">
        <div className="wrap">
          <h1>{L(f.ticketsTitle)}</h1>
          <p className="lead">{L(f.ticketsLead)}</p>
          <p className="banner ok-banner" role="status">{L(salesOpen ? f.salesOpen : f.salesClosed)}</p>
          <div className="seg" role="group" aria-label={L(f.residency)}>
            <button type="button" aria-pressed={pricing === "local"} onClick={() => setPricing("local")}>{L(f.local)}</button>
            <button type="button" aria-pressed={pricing === "international"} onClick={() => setPricing("international")}>{L(f.abroad)}</button>
          </div>
          <p className="hint">{L(f.ticketsPending)}</p>

          {isLoading && <p role="status">{L(f.loading)}</p>}
          {isError && (<p role="alert">{L({ en: "This did not load. Check your connection and try again.", ar: "تعذّر التحميل. تأكد من الاتصال وحاول مرة أخرى." })} <button className="btn small" type="button" onClick={() => refetch()}>{L({ en: "Try again", ar: "حاول مرة أخرى" })}</button></p>)}
          {data && !data.length && <p className="empty">{L(f.noProducts)}</p>}

          <div className="passes">
            {(data ?? []).map((p) => {
              const price = priceOf(p, pricing);
              const features = (lang === "ar" && p.features_ar?.length ? p.features_ar : p.features) ?? [];
              const reserve = localePath(`/apply/ticket?pass=${encodeURIComponent(p.tier ?? "")}&from=${pricing === "local" ? "egypt" : "international"}`);
              return (
                <article className="pass on-paper" key={p.id}>
                  <h2 style={{ fontSize: "1.5rem" }}>{lang === "ar" && p.name_ar ? p.name_ar : p.name}</h2>
                  <p className="price">
                    {!price ? L(f.unavailable) : price.cents === 0 ? L(f.free) : <>{money(price.cents, price.currency, lang)} <span className="hint">{L(f.perPass)}</span></>}
                  </p>
                  {features.length > 0 && <><p className="hint">{L(f.includes)}</p><ul>{features.map((x) => <li key={x}>{x}</li>)}</ul></>}
                  {price && price.cents === 0 && <Link className="btn dark" to={localePath("/apply")}>{L(f.applyForFree)}</Link>}
                  {price && price.cents > 0 && (salesOpen
                    ? <button type="button" className="btn dark" onClick={() => setSelected(p)}>{L(f.buy)}</button>
                    : <Link className="btn dark" to={reserve}>{L(f.book)}</Link>)}
                </article>
              );
            })}
          </div>
        </div>
      </section>
      {selected && (
        <Suspense fallback={null}>
          <StripeCheckout product={selected} pricing={pricing} open onClose={() => setSelected(null)}
            onSuccess={() => toast({ title: L(f.paid) })} />
        </Suspense>
      )}
    </Layout>
  );
};

export default Tickets;
