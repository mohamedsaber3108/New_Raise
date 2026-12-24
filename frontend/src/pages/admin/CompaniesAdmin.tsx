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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";

const empty = { name: "", type: "startup", description: "", sector: "", country: "", website: "", status: "pending", sponsor_tier: "", featured: false };

const CompaniesAdmin = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["admin-companies"],
    queryFn: async () => {
      const { data } = await adminApi.get("/companies?limit=200");
      return data.data;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) await adminApi.put(`/companies/${editing.id}`, form);
      else await adminApi.post("/companies", form);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-companies"] }); toast({ title: editing ? "Updated" : "Created" }); setOpen(false); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/companies/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-companies"] }); toast({ title: "Deleted" }); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const statusColor: Record<string, any> = { approved: "default", pending: "secondary", rejected: "destructive" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Companies</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditing(null); setForm(empty); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Add Company</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? "Edit Company" : "Add Company"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1"><Label>Name</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => set("type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["startup","investor","partner","sponsor"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => set("status", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["pending","approved","rejected"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {[["sector","Sector"],["country","Country"],["website","Website"],["sponsor_tier","Sponsor Tier"]].map(([k,l]) => (
                <div key={k} className="space-y-1"><Label>{l}</Label><Input value={form[k]||""} onChange={(e) => set(k, e.target.value)} /></div>
              ))}
              <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} /></div>
              <div className="flex items-center gap-3">
                <Switch checked={form.featured} onCheckedChange={(v) => set("featured", v)} id="feat" />
                <Label htmlFor="feat">Featured</Label>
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
              <TableHead>Type</TableHead>
              <TableHead>Sector / Country</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : companies.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No companies yet.</TableCell></TableRow>
            ) : companies.map((c: any) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{c.type}</Badge></TableCell>
                <TableCell className="text-sm text-muted-foreground">{[c.sector, c.country].filter(Boolean).join(" · ")}</TableCell>
                <TableCell><Badge variant={statusColor[c.status] || "secondary"}>{c.status}</Badge></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(c); setForm({...c}); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove.mutate(c.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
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

export default CompaniesAdmin;
