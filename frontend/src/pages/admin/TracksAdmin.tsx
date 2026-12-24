// src/pages/admin/TracksAdmin.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, getApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";

const empty = { name: "", name_ar: "", description: "", color: "#FF6B35" };

const TracksAdmin = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: tracks = [], isLoading } = useQuery({
    queryKey: ["admin-tracks"],
    queryFn: async () => {
      const { data } = await adminApi.get("/tracks?limit=100");
      return data.data;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) await adminApi.put(`/tracks/${editing.id}`, form);
      else await adminApi.post("/tracks", form);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tracks"] });
      toast({ title: editing ? "Track updated" : "Track created" });
      setOpen(false);
      setEditing(null);
      setForm(empty);
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/tracks/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tracks"] });
      toast({ title: "Track deleted" });
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const openEdit = (t: any) => { setEditing(t); setForm({ ...t }); setOpen(true); };
  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Program Tracks</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" /> Add Track</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>{editing ? "Edit Track" : "Add Track"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Name (EN) *</Label>
                <Input value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="e.g. Main Stage" />
              </div>
              <div className="space-y-1">
                <Label>Name (AR)</Label>
                <Input value={form.name_ar} onChange={(e) => set("name_ar", e.target.value)} dir="rtl" placeholder="المرحلة الرئيسية" />
              </div>
              <div className="space-y-1">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} />
              </div>
              <div className="space-y-1">
                <Label>Color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.color || "#FF6B35"}
                    onChange={(e) => set("color", e.target.value)}
                    className="h-9 w-16 rounded border cursor-pointer"
                  />
                  <Input
                    value={form.color || ""}
                    onChange={(e) => set("color", e.target.value)}
                    placeholder="#FF6B35"
                    className="flex-1"
                  />
                </div>
              </div>
              <Button onClick={() => save.mutate()} disabled={save.isPending || !form.name} className="w-full">
                {save.isPending ? "Saving..." : editing ? "Update Track" : "Create Track"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Color</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Name (AR)</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : tracks.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No tracks yet. Add your first track.</TableCell></TableRow>
            ) : tracks.map((t: any) => (
              <TableRow key={t.id}>
                <TableCell>
                  <div
                    className="w-6 h-6 rounded-full border"
                    style={{ backgroundColor: t.color || "#888" }}
                    title={t.color}
                  />
                </TableCell>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell className="text-muted-foreground" dir="rtl">{t.name_ar || "—"}</TableCell>
                <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{t.description || "—"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(t)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove.mutate(t.id)} className="text-destructive hover:text-destructive">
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

export default TracksAdmin;
