import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiError } from "@/lib/api";
import { getTicketSales, setTicketSales } from "@/lib/applications";

/** Turns card payments on or off (feature flag `ticket_sales`). Always asks first. */
const TicketSalesSwitch = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [pending, setPending] = useState<boolean | null>(null);
  const { data: on = false, isLoading } = useQuery({ queryKey: ["admin-ticket-sales"], queryFn: getTicketSales });

  const change = useMutation({
    mutationFn: (next: boolean) => setTicketSales(next),
    onSuccess: (_d, next) => {
      qc.invalidateQueries({ queryKey: ["admin-ticket-sales"] });
      toast({ title: next ? "Ticket sales are open" : "Ticket sales are closed" });
    },
    onError: (err) => toast({ title: "Could not change ticket sales", description: getApiError(err), variant: "destructive" }),
    onSettled: () => setPending(null),
  });

  return (
    <div className="flex items-center gap-3 rounded-lg border p-4">
      <Switch id="ticket-sales" checked={on} disabled={isLoading || change.isPending} onCheckedChange={(v) => setPending(v)} />
      <div>
        <Label htmlFor="ticket-sales" className="font-medium">Card payments for tickets: {on ? "open" : "closed"}</Label>
        <p className="text-sm text-muted-foreground">{on ? "Visitors can buy passes with a card." : "Visitors reserve a pass without paying."}</p>
      </div>
      <AlertDialog open={pending !== null} onOpenChange={(v) => { if (!v) setPending(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending ? "Open ticket sales?" : "Close ticket sales?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {pending
                ? "Visitors will be able to pay by card. Check the prices and that Stripe keys are set before you continue."
                : "The Buy button turns back into Reserve. Orders already paid are not affected."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending !== null && change.mutate(pending)}>{pending ? "Open sales" : "Close sales"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TicketSalesSwitch;
