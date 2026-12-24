import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, getApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import TicketSalesSwitch from "@/components/admin/TicketSalesSwitch";

const empty = { name: "", name_ar: "", description: "", tier: "visitor", price_cents: 0, price_local_cents: null, early_bird_price_cents: 0, capacity: 500, currency: "USD", is_active: true };

const TicketsAdmin = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["admin-tickets"],
    queryFn: async () => {
      const { data } = await adminApi.get("/tickets/products?limit=50");
      return data.data;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) await adminApi.put(`/tickets/products/${editing.id}`, form);
      else await adminApi.post("/tickets/products", form);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-tickets"] }); toast({ title: editing ? "Updated" : "Created" }); setOpen(false); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/tickets/products/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-tickets"] }); toast({ title: "Deleted" }); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <TicketSalesSwitch />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ticket Products</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Add Ticket</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? "Edit Ticket" : "Add Ticket"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Name (EN)</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} required /></div>
                <div className="space-y-1"><Label>Name (AR)</Label><Input value={form.name_ar} onChange={(e) => set("name_ar", e.target.value)} dir="rtl" /></div>
              </div>
              <div className="space-y-1">
                <Label>Tier</Label>
                <Select value={form.tier} onValueChange={(v) => set("tier", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["student","visitor","business","vip","general"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Price (cents)</Label><Input type="number" min={0} value={form.price_cents} onChange={(e) => set("price_cents", +e.target.value)} /></div>
                <div className="space-y-1"><Label>Egypt / resident price (EGP piastres)</Label><Input type="number" min={0} value={form.price_local_cents ?? ""} onChange={(e) => set("price_local_cents", e.target.value === "" ? null : +e.target.value)} /></div>
                <div className="space-y-1"><Label>Early Bird (cents)</Label><Input type="number" min={0} value={form.early_bird_price_cents} onChange={(e) => set("early_bird_price_cents", +e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Capacity</Label><Input type="number" min={1} value={form.capacity} onChange={(e) => set("capacity", +e.target.value)} /></div>
                <div className="space-y-1"><Label>Currency</Label><Input value={form.currency} onChange={(e) => set("currency", e.target.value)} /></div>
              </div>
              <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} /></div>
              <div className="flex items-center gap-3">
                <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active", v)} id="active" />
                <Label htmlFor="active">Active (visible to public)</Label>
              </div>
              <Button onClick={() => save.mutate()} disabled={save.isPending} className="w-full">
                {save.isPending ? "Saving..." : editing ? "Update" : "Create"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Early Bird</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : tickets.map((t: any) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{t.tier}</Badge></TableCell>
                <TableCell>{t.price_cents === 0 ? "FREE" : `$${(t.price_cents / 100).toFixed(2)}`}</TableCell>
                <TableCell className="text-muted-foreground">{t.early_bird_price_cents ? `$${(t.early_bird_price_cents/100).toFixed(2)}` : "—"}</TableCell>
                <TableCell>{t.sold_count ?? 0}/{t.capacity}</TableCell>
                <TableCell>{t.is_active ? <Badge>Yes</Badge> : <span className="text-muted-foreground text-sm">No</span>}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(t); setForm({...t}); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove.mutate(t.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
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

export default TicketsAdmin;
