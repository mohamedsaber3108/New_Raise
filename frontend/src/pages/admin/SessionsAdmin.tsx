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
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";

const empty = { title: "", title_ar: "", description: "", session_type: "keynote", venue: "", day: 1, start_time: "", end_time: "", capacity: 100 };

const SessionsAdmin = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["admin-sessions"],
    queryFn: async () => {
      const { data } = await adminApi.get("/sessions?limit=200");
      return data.data;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (editing) await adminApi.put(`/sessions/${editing.id}`, form);
      else await adminApi.post("/sessions", form);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-sessions"] }); toast({ title: editing ? "Session updated" : "Session created" }); setOpen(false); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/sessions/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-sessions"] }); toast({ title: "Session deleted" }); },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const openEdit = (s: any) => { setEditing(s); setForm({ ...s }); setOpen(true); };
  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };

  const typeColor: Record<string, string> = { keynote: "default", panel: "secondary", workshop: "outline", roundtable: "secondary", showcase: "outline" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Program Sessions</h1>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" /> Add Session</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? "Edit Session" : "Add Session"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1"><Label>Title (EN)</Label><Input value={form.title} onChange={(e) => set("title", e.target.value)} required /></div>
              <div className="space-y-1"><Label>Title (AR)</Label><Input value={form.title_ar} onChange={(e) => set("title_ar", e.target.value)} dir="rtl" /></div>
              <div className="space-y-1"><Label>Description</Label><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Type</Label>
                  <Select value={form.session_type} onValueChange={(v) => set("session_type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["keynote","panel","workshop","roundtable","showcase","meeting","networking"].map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1"><Label>Day</Label><Input type="number" min={1} max={5} value={form.day} onChange={(e) => set("day", +e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Start Time</Label><Input type="time" value={form.start_time} onChange={(e) => set("start_time", e.target.value)} /></div>
                <div className="space-y-1"><Label>End Time</Label><Input type="time" value={form.end_time} onChange={(e) => set("end_time", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Venue</Label><Input value={form.venue} onChange={(e) => set("venue", e.target.value)} /></div>
                <div className="space-y-1"><Label>Capacity</Label><Input type="number" min={1} value={form.capacity} onChange={(e) => set("capacity", +e.target.value)} /></div>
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
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Day / Time</TableHead>
              <TableHead>Venue</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : sessions.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No sessions yet.</TableCell></TableRow>
            ) : sessions.map((s: any) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium max-w-[200px] truncate">{s.title}</TableCell>
                <TableCell><Badge variant={(typeColor[s.session_type] as any) || "outline"}>{s.session_type}</Badge></TableCell>
                <TableCell className="text-sm">Day {s.day} · {s.start_time?.slice(0,5)}–{s.end_time?.slice(0,5)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{s.venue}</TableCell>
                <TableCell className="text-sm">{s.registered_count ?? 0}/{s.capacity}</TableCell>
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

export default SessionsAdmin;
