// src/pages/admin/ContentPagesAdmin.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, getApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { format } from "date-fns";

const empty = { title: "", title_ar: "", slug: "", content: {}, content_ar: {}, published: true };

const ContentPagesAdmin = () => {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(empty);
  // We store content as raw JSON strings for editing
  const [contentJson, setContentJson] = useState("{}");
  const [contentArJson, setContentArJson] = useState("{}");
  const [jsonError, setJsonError] = useState("");
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ["admin-content-pages"],
    queryFn: async () => {
      const { data } = await adminApi.get("/content-pages/admin/all?limit=100");
      return data.data;
    },
  });

  const loadForEdit = async (p: any) => {
    const { data } = await adminApi.get(`/content-pages/admin/id/${p.id}`);
    const full = data.data;
    setEditing(full);
    setForm({ title: full.title, title_ar: full.title_ar || "", slug: full.slug, published: full.published });
    setContentJson(JSON.stringify(full.content || {}, null, 2));
    setContentArJson(JSON.stringify(full.content_ar || {}, null, 2));
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      let content, content_ar;
      try {
        content = JSON.parse(contentJson);
        content_ar = JSON.parse(contentArJson);
      } catch {
        throw new Error("Invalid JSON in content fields");
      }
      const payload = { ...form, content, content_ar };
      if (editing) await adminApi.put(`/content-pages/${editing.id}`, payload);
      else await adminApi.post("/content-pages", payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-content-pages"] });
      toast({ title: editing ? "Page updated" : "Page created" });
      setOpen(false);
      setEditing(null);
      setForm(empty);
      setContentJson("{}");
      setContentArJson("{}");
      setJsonError("");
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/content-pages/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-content-pages"] });
      toast({ title: "Page deleted" });
    },
    onError: (err) => toast({ title: "Error", description: getApiError(err), variant: "destructive" }),
  });

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const validateJson = (val: string, setter: (v: string) => void) => {
    setter(val);
    try { JSON.parse(val); setJsonError(""); } catch { setJsonError("Invalid JSON"); }
  };

  const openNew = () => {
    setEditing(null);
    setForm(empty);
    setContentJson("{}");
    setContentArJson("{}");
    setJsonError("");
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Content Pages</h1>
          <p className="text-sm text-muted-foreground mt-1">Bilingual CMS — content stored as structured JSON</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditing(null); setForm(empty); } }}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" /> New Page</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? `Edit: ${editing.slug}` : "New Content Page"}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Title (EN) *</Label>
                  <Input value={form.title} onChange={(e) => set("title", e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label>Title (AR)</Label>
                  <Input value={form.title_ar} onChange={(e) => set("title_ar", e.target.value)} dir="rtl" />
                </div>
              </div>

              <div className="space-y-1">
                <Label>Slug</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="auto-generated from title if blank"
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">URL path: /content-pages/<strong>{form.slug || "your-slug"}</strong></p>
              </div>

              <Tabs defaultValue="en">
                <TabsList className="mb-2">
                  <TabsTrigger value="en">Content (EN)</TabsTrigger>
                  <TabsTrigger value="ar">Content (AR)</TabsTrigger>
                </TabsList>
                <TabsContent value="en">
                  <div className="space-y-1">
                    <Label>JSON Content (English)</Label>
                    <Textarea
                      value={contentJson}
                      onChange={(e) => validateJson(e.target.value, setContentJson)}
                      rows={10}
                      className="font-mono text-xs"
                      placeholder='{"sections": [{"type": "text", "body": "..."}]}'
                    />
                  </div>
                </TabsContent>
                <TabsContent value="ar">
                  <div className="space-y-1">
                    <Label>JSON Content (Arabic)</Label>
                    <Textarea
                      value={contentArJson}
                      onChange={(e) => validateJson(e.target.value, setContentArJson)}
                      rows={10}
                      className="font-mono text-xs"
                      dir="rtl"
                    />
                  </div>
                </TabsContent>
              </Tabs>

              {jsonError && <p className="text-sm text-destructive">{jsonError}</p>}

              <div className="flex items-center gap-3">
                <Switch checked={form.published} onCheckedChange={(v) => set("published", v)} id="pub" />
                <Label htmlFor="pub">Published (visible publicly)</Label>
              </div>

              <Button
                onClick={() => save.mutate()}
                disabled={save.isPending || !form.title || !!jsonError}
                className="w-full"
              >
                {save.isPending ? "Saving..." : editing ? "Update Page" : "Create Page"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Slug</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="w-28">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : pages.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No pages yet. Create your first content page.</TableCell></TableRow>
            ) : pages.map((p: any) => (
              <TableRow key={p.id}>
                <TableCell>
                  <code className="text-xs bg-muted px-2 py-0.5 rounded font-mono">{p.slug}</code>
                </TableCell>
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell>
                  {p.published
                    ? <Badge>Published</Badge>
                    : <Badge variant="secondary">Draft</Badge>
                  }
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {p.updated_at ? format(new Date(p.updated_at), "MMM d, yyyy") : "—"}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => window.open(`/api/v1/content-pages/${p.slug}`, "_blank")}
                      title="Preview API response"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => loadForEdit(p)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => remove.mutate(p.id)}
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

export default ContentPagesAdmin;
