// src/components/StripeCheckout.tsx
// Handles full Stripe payment flow: create PaymentIntent → collect card → confirm.

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/context/AuthContext";
import api, { getApiError } from "@/lib/api";
import { Lock, Ticket } from "lucide-react";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

interface TicketProduct {
  id: string;
  name: string;
  tier: string;
  price_cents: number;
  early_bird_price_cents?: number;
  currency: string;
}

interface Props {
  product: TicketProduct | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

// Inner form rendered inside <Elements> provider
const CheckoutForm = ({
  product,
  clientSecret,
  orderId,
  onSuccess,
  onClose,
}: {
  product: TicketProduct;
  clientSecret: string;
  orderId: string;
  onSuccess: (orderId: string) => void;
  onClose: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (error) {
      toast({ title: "Payment failed", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      toast({ title: "🎉 Payment successful!", description: "Your ticket has been confirmed." });
      onSuccess(orderId);
    }

    setLoading(false);
  };

  const price = product.early_bird_price_cents || product.price_cents;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-muted rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Ticket className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="font-medium">{product.name}</p>
            <p className="text-sm text-muted-foreground capitalize">{product.tier} pass</p>
          </div>
          <div className="ml-auto font-bold">${(price / 100).toFixed(2)}</div>
        </div>
      </div>

      <PaymentElement />

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="h-3 w-3" />
        <span>Secured by Stripe. Your card info is never stored on our servers.</span>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={loading || !stripe}>
          {loading ? "Processing..." : `Pay $${(price / 100).toFixed(2)}`}
        </Button>
      </div>
    </form>
  );
};

const StripeCheckout = ({ product, open, onClose, onSuccess }: Props) => {
  const { user } = useAuthContext();
  const { toast } = useToast();
  const [discountCode, setDiscountCode] = useState("");
  const [discountInfo, setDiscountInfo] = useState<{ discount_cents: number; code: string } | null>(null);
  const [checkingDiscount, setCheckingDiscount] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [creatingOrder, setCreatingOrder] = useState(false);

  const handleApplyDiscount = async () => {
    if (!product || !discountCode.trim()) return;
    setCheckingDiscount(true);
    try {
      const { data } = await api.post("/tickets/validate-discount", {
        code: discountCode.trim(),
        product_id: product.id,
      });
      setDiscountInfo(data.data);
      toast({ title: "Discount applied!", description: `You saved $${(data.data.discount_cents / 100).toFixed(2)}` });
    } catch (err) {
      toast({ title: "Invalid code", description: getApiError(err), variant: "destructive" });
    } finally {
      setCheckingDiscount(false);
    }
  };

  const handleProceedToPayment = async () => {
    if (!product) return;
    setCreatingOrder(true);
    try {
      const { data } = await api.post("/tickets/orders", {
        product_id: product.id,
        quantity: 1,
        discount_code: discountInfo?.code || undefined,
      });
      setClientSecret(data.data.clientSecret);
      setOrderId(data.data.orderId);
    } catch (err) {
      toast({ title: "Could not create order", description: getApiError(err), variant: "destructive" });
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleClose = () => {
    setClientSecret(null);
    setOrderId(null);
    setDiscountCode("");
    setDiscountInfo(null);
    onClose();
  };

  if (!product) return null;

  const price = product.early_bird_price_cents || product.price_cents;
  const finalPrice = Math.max(0, price - (discountInfo?.discount_cents || 0));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Your Purchase</DialogTitle>
        </DialogHeader>

        {!clientSecret ? (
          // Step 1: Discount code + confirm
          <div className="space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <div className="flex justify-between">
                <span className="font-medium">{product.name}</span>
                <span className="font-bold">${(price / 100).toFixed(2)}</span>
              </div>
              {discountInfo && (
                <div className="flex justify-between text-sm text-green-600 mt-1">
                  <span>Discount ({discountInfo.code})</span>
                  <span>-${(discountInfo.discount_cents / 100).toFixed(2)}</span>
                </div>
              )}
              {discountInfo && (
                <div className="flex justify-between font-bold border-t mt-2 pt-2">
                  <span>Total</span>
                  <span>${(finalPrice / 100).toFixed(2)}</span>
                </div>
              )}
            </div>

            {!user && (
              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                Please <a href="/auth" className="underline text-foreground">sign in</a> to purchase a ticket.
              </p>
            )}

            <div className="flex gap-2">
              <Input
                placeholder="Discount code (optional)"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                disabled={!!discountInfo}
              />
              <Button
                variant="outline"
                onClick={handleApplyDiscount}
                disabled={checkingDiscount || !!discountInfo || !discountCode.trim()}
              >
                {checkingDiscount ? "..." : discountInfo ? "✓" : "Apply"}
              </Button>
            </div>

            <Button
              className="w-full"
              onClick={handleProceedToPayment}
              disabled={creatingOrder || !user}
            >
              {creatingOrder ? "Creating order..." : finalPrice === 0 ? "Get Free Ticket" : `Pay $${(finalPrice / 100).toFixed(2)}`}
            </Button>
          </div>
        ) : (
          // Step 2: Stripe payment form
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: { theme: "stripe", variables: { colorPrimary: "#FF6B35" } },
            }}
          >
            <CheckoutForm
              product={product}
              clientSecret={clientSecret}
              orderId={orderId!}
              onSuccess={(id) => { handleClose(); onSuccess(id); }}
              onClose={handleClose}
            />
          </Elements>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default StripeCheckout;
