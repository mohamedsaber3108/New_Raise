// src/pages/admin/DiscountsAdmin.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, getApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, ToggleLeft, Copy } from "lucide-react";
import { format } from "date-fns";

const empty = {
  code: "",
  discount_percent: "",
  discount_fixed_cents: "",
  max_uses: "",
  valid_from: "",
  valid_until: "",
  is_active: true,
};

const DiscountsAdmin = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>(empty);
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: codes = [], isLoading } = useQuery({
    queryKey: ["admin-discounts"],
    queryFn: async () => {
      const { data } = await adminApi.get("/discounts?limit=100");
      return data.data;
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const payload: any = {
        code: form.code,
        is_active: form.is_active,
        ...(form.max_uses && { max_uses: parseInt(form.max_uses) }),
        ...(form.valid_from && { valid_from: form.valid_from }),
        ...(form.valid_until && { valid_until: form.valid_until }),
      };
      if (discountType === "percent") {
        payload.discount_percent = parseFloat(form.discount_percent);
      } else {
        payload.discount_fixed_cents = Math.round(parseFloat(form.discount_fixed_cents) * 100);
      }
      await adminApi.post("/discounts", payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      toast({ title: "Discount code created" });
      setOpen(false);
      setForm(empty);
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const toggle = useMutation({
    mutationFn: (id: string) => adminApi.put(`/discounts/${id}/toggle`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-discounts"] }); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/discounts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-discounts"] });
      toast({ title: "Code removed" });
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: `Copied: ${code}` });
  };

  const formatDiscount = (c: any) => {
    if (c.discount_percent) return `${c.discount_percent}%`;
    if (c.discount_fixed_cents) return `$${(c.discount_fixed_cents / 100).toFixed(2)} off`;
    return "—";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Discount Codes</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setForm(empty); }}>
          <DialogTrigger asChild>
            <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" /> Create Code</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>New Discount Code</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Code *</Label>
                <Input
                  value={form.code}
                  onChange={(e) => set("code", e.target.value.toUpperCase())}
                  placeholder="RAISE2026"
                  className="font-mono uppercase"
                />
                <p className="text-xs text-muted-foreground">Will be uppercased automatically</p>
              </div>

              {/* Discount type toggle */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={discountType === "percent" ? "default" : "outline"}
                  onClick={() => setDiscountType("percent")}
                  className="flex-1"
                >
                  Percentage (%)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={discountType === "fixed" ? "default" : "outline"}
                  onClick={() => setDiscountType("fixed")}
                  className="flex-1"
                >
                  Fixed ($)
                </Button>
              </div>

              {discountType === "percent" ? (
                <div className="space-y-1">
                  <Label>Discount %</Label>
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={form.discount_percent}
                    onChange={(e) => set("discount_percent", e.target.value)}
                    placeholder="20"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <Label>Discount Amount ($)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.discount_fixed_cents}
                    onChange={(e) => set("discount_fixed_cents", e.target.value)}
                    placeholder="50.00"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Max Uses</Label>
                  <Input
                    type="number"
                    min="1"
                    value={form.max_uses}
                    onChange={(e) => set("max_uses", e.target.value)}
                    placeholder="∞ unlimited"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Valid From</Label>
                  <Input type="date" value={form.valid_from} onChange={(e) => set("valid_from", e.target.value)} />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Valid Until</Label>
                <Input type="date" value={form.valid_until} onChange={(e) => set("valid_until", e.target.value)} />
              </div>

              <div className="flex items-center gap-3">
                <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} id="active" />
                <Label htmlFor="active">Active immediately</Label>
              </div>

              <Button
                onClick={() => create.mutate()}
                disabled={create.isPending || !form.code || (!form.discount_percent && !form.discount_fixed_cents)}
                className="w-full"
              >
                {create.isPending ? "Creating..." : "Create Code"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Discount</TableHead>
              <TableHead>Uses</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Expired</TableHead>
              <TableHead className="w-28">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : codes.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No discount codes yet.</TableCell></TableRow>
            ) : codes.map((c: any) => (
              <TableRow key={c.id} className={c.is_expired ? "opacity-50" : ""}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-sm font-bold">{c.code}</code>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyCode(c.code)}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{formatDiscount(c)}</TableCell>
                <TableCell className="text-sm">
                  {c.used_count}{c.max_uses ? `/${c.max_uses}` : ""}
                  {c.uses_remaining === 0 && <Badge variant="destructive" className="ml-2 text-xs">Full</Badge>}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {c.valid_until ? format(new Date(c.valid_until), "MMM d, yyyy") : "No expiry"}
                </TableCell>
                <TableCell>
                  {c.is_active
                    ? <Badge>Active</Badge>
                    : <Badge variant="secondary">Inactive</Badge>
                  }
                </TableCell>
                <TableCell>
                  {c.is_expired
                    ? <Badge variant="destructive" className="text-xs">Expired</Badge>
                    : <span className="text-xs text-muted-foreground">No</span>
                  }
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => toggle.mutate(c.id)}
                      title={c.is_active ? "Deactivate" : "Activate"}
                    >
                      <ToggleLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => remove.mutate(c.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default DiscountsAdmin;
