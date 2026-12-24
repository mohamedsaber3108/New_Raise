// Card payment for a pass: create the order, collect the card with Stripe, confirm.
// Loaded on demand, only after sales are open and the visitor presses Buy, so Stripe never weighs on the first page load.

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/i18n";
import { f, tpl } from "@/content/forms";
import { t2 } from "@/i18n/text";
import api, { getApiError } from "@/lib/api";
import { money, priceOf, type Pricing, type TicketProduct } from "@/lib/tickets";

const secured = t2("Secured by Stripe. Your card details never reach our servers.", "الدفع مؤمَّن عبر Stripe، وبيانات بطاقتك لا تصل إلى خوادمنا.");
const unavailable = t2("Card payment is not set up yet. Please reserve a pass instead.", "الدفع بالبطاقة غير مفعّل بعد. فضلاً احجز تذكرتك بدلاً من ذلك.");

interface Props {
  product: TicketProduct | null;
  pricing: Pricing;
  open: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

const CheckoutForm = ({ amount, orderId, onSuccess, onClose }: { amount: string; orderId: string; onSuccess: (id: string) => void; onClose: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { L } = useLanguage();
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);
    const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: "if_required" });
    setLoading(false);
    if (error) {
      toast({ title: L(f.paymentFailed), description: error.message, variant: "destructive" });
      return;
    }
    if (paymentIntent?.status === "succeeded") onSuccess(orderId);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <PaymentElement />
      <p className="text-xs text-muted-foreground">{L(secured)}</p>
      <div className="flex gap-3">
        <button type="button" className="btn line" onClick={onClose} disabled={loading}>{L(f.cancel)}</button>
        <button type="submit" className="btn" disabled={loading || !stripe}>{loading ? L(f.sending) : tpl(L(f.pay), { amount })}</button>
      </div>
    </form>
  );
};

const StripeCheckout = ({ product, pricing, open, onClose, onSuccess }: Props) => {
  const { user } = useAuthContext();
  const { toast } = useToast();
  const { L, lang } = useLanguage();
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState<{ code: string; cents: number } | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
  const stripePromise = useMemo(() => (key ? loadStripe(key) : null), [key]);

  if (!product) return null;
  const price = priceOf(product, pricing);
  if (!price) return null;
  const name = lang === "ar" && product.name_ar ? product.name_ar : product.name;
  const total = Math.max(0, price.cents - (discount?.cents ?? 0));
  const fmt = (c: number) => money(c, price.currency, lang);

  const reset = () => { setClientSecret(null); setOrderId(null); setCode(""); setDiscount(null); onClose(); };

  const applyCode = async () => {
    if (!code.trim()) return;
    setBusy(true);
    try {
      const { data } = await api.post("/tickets/validate-discount", { code: code.trim(), ticket_product_id: product.id, pricing });
      setDiscount({ code: code.trim(), cents: data.data.discount_amount_cents as number });
    } catch (err) {
      toast({ title: getApiError(err), variant: "destructive" });
    } finally { setBusy(false); }
  };

  const createOrder = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/tickets/orders", { ticket_product_id: product.id, pricing, quantity: 1, discount_code: discount?.code });
      const d = data.data as { orderId: string; requiresPayment: boolean; clientSecret: string | null };
      if (!d.requiresPayment) { reset(); onSuccess(d.orderId); return; }
      setClientSecret(d.clientSecret);
      setOrderId(d.orderId);
    } catch (err) {
      toast({ title: getApiError(err), variant: "destructive" });
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{L(f.checkoutTitle)}</DialogTitle>
          <DialogDescription>{name}: {fmt(price.cents)}</DialogDescription>
        </DialogHeader>

        {!stripePromise ? (
          <p>{L(unavailable)}</p>
        ) : !clientSecret ? (
          <div className="space-y-4">
            {discount && <p className="text-sm">{L(f.total)}: {fmt(total)}</p>}
            {!user && <p className="text-sm">{L(f.signInToBuy)} <Link className="underline" to="/auth">{L({ en: "Sign in", ar: "تسجيل الدخول" })}</Link></p>}
            <div className="flex gap-2">
              <input className="flex-1 border rounded-md px-3 py-2 bg-background text-foreground" aria-label={L(f.discountCode)} placeholder={L(f.discountCode)} value={code} disabled={!!discount} onChange={(e) => setCode(e.target.value)} />
              <button type="button" className="btn line small" onClick={applyCode} disabled={busy || !!discount || !code.trim()}>{L(f.apply)}</button>
            </div>
            <button type="button" className="btn" onClick={createOrder} disabled={busy || !user}>{tpl(L(f.pay), { amount: fmt(total) })}</button>
          </div>
        ) : (
          <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#CC4127" } } }}>
            <CheckoutForm amount={fmt(total)} orderId={orderId!} onSuccess={(id) => { reset(); onSuccess(id); }} onClose={reset} />
          </Elements>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default StripeCheckout;
