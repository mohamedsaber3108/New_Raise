import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, getApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";

const empty = { name: "", role_title: "", company: "", bio: "", photo_url: "", linkedin_url: "", twitter_url: "", category: "speaker", featured: false, status: "active" };

const SpeakersAdmin = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: speakers = [], isLoading } = useQuery({
    queryKey: ["admin-speakers"],
    queryFn: async () => {
      const { data } = await adminApi.get("/speakers?limit=100");
      return data.data;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        await adminApi.put(`/speakers/${editing.id}`, form);
      } else {
        await adminApi.post("/speakers", form);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-speakers"] });
      toast({ title: editing ? "Speaker updated" : "Speaker created" });
      setOpen(false);
      setEditing(null);
      setForm(empty);
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/speakers/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-speakers"] });
      toast({ title: "Speaker deleted" });
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const openEdit = (s: any) => { setEditing(s); setForm({ ...s }); setOpen(true); };
  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Speakers</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" /> Add Speaker</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? "Edit Speaker" : "Add Speaker"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              {[["name","Name",true],["role_title","Title"],["company","Company"],["photo_url","Photo URL"],["linkedin_url","LinkedIn URL"],["twitter_url","Twitter URL"],["category","Category"]].map(([k, label, req]) => (
                <div key={k as string} className="space-y-1">
                  <Label>{label as string}</Label>
                  <Input value={(form as any)[k as string] || ""} onChange={(e) => set(k as string, e.target.value)} required={!!req} />
                </div>
              ))}
              <div className="space-y-1">
                <Label>Bio</Label>
                <Textarea value={form.bio} onChange={(e) => set("bio", e.target.value)} rows={3} />
              </div>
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
              <TableHead>Title / Company</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Loading...</TableCell></TableRow>
            ) : speakers.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No speakers yet.</TableCell></TableRow>
            ) : speakers.map((s: any) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{s.role_title}{s.company ? ` · ${s.company}` : ""}</TableCell>
                <TableCell><Badge variant="outline">{s.category}</Badge></TableCell>
                <TableCell>{s.featured ? <Badge>Yes</Badge> : <span className="text-muted-foreground text-sm">No</span>}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove.mutate(s.id)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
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

export default SpeakersAdmin;
