import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getApiError } from "@/lib/api";
import {
  STATUSES, downloadApplicationsCsv, listApplications, parseAnswers, updateApplication,
  type ApplicationRow, type ApplicationStatus,
} from "@/lib/applications";

const TYPES = ["company", "startup", "investor", "delegation", "university", "diaspora", "partner", "speaker", "media", "volunteer", "ticket", "contact", "notify"];
const PAGE = 20;

const statusStyle = (s: ApplicationStatus) =>
  s === "accepted" ? "default" : s === "declined" ? "destructive" : s === "new" ? "secondary" : "outline";

const when = (r: ApplicationRow) => {
  const d = r.created_at ?? r.createdAt;
  return d ? new Date(d).toLocaleString() : "";
};

const show = (v: unknown) => (Array.isArray(v) ? v.join(", ") : typeof v === "object" && v ? JSON.stringify(v) : String(v ?? ""));

const ApplicationsAdmin = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<ApplicationRow | null>(null);
  const [draftStatus, setDraftStatus] = useState<ApplicationStatus>("new");
  const [notes, setNotes] = useState("");

  useEffect(() => { const t = setTimeout(() => { setTerm(search.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);

  const filters = { type, status, search: term };
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-applications", filters, page],
    queryFn: () => listApplications({ ...filters, page, limit: PAGE }),
  });

  const save = useMutation({
    mutationFn: () => updateApplication(open!.id, { status: draftStatus, admin_notes: notes }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-applications"] }); toast({ title: "Saved" }); setOpen(null); },
    onError: (err) => toast({ title: "Could not save", description: getApiError(err), variant: "destructive" }),
  });

  const csv = useMutation({
    mutationFn: () => downloadApplicationsCsv(filters),
    onError: (err) => toast({ title: "Download failed", description: getApiError(err), variant: "destructive" }),
  });

  const show_ = (r: ApplicationRow) => { setOpen(r); setDraftStatus(r.status); setNotes(r.admin_notes ?? ""); };
  const answers = open ? parseAnswers(open) : {};
  const rows = data?.rows ?? [];
  const totalPages = data?.meta.totalPages ?? 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Applications</h1>
        <Button variant="outline" onClick={() => csv.mutate()} disabled={csv.isPending}><Download className="h-4 w-4 mr-2" /> Download CSV</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <div className="space-y-1">
          <Label htmlFor="app-search">Search</Label>
          <Input id="app-search" placeholder="Name, email, organisation or code" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>Type</Label>
          <Select value={type} onValueChange={(v) => { setType(v); setPage(1); }}>
            <SelectTrigger aria-label="Type"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end text-sm text-muted-foreground">{data ? `${data.meta.total} found` : ""}</div>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead><TableHead>Type</TableHead><TableHead>Name</TableHead><TableHead>Email</TableHead>
              <TableHead>Organisation</TableHead><TableHead>Status</TableHead><TableHead>Sent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>}
            {isError && <TableRow><TableCell colSpan={7} className="text-center py-8 text-destructive">{getApiError(error)}</TableCell></TableRow>}
            {!isLoading && !isError && rows.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No applications match.</TableCell></TableRow>}
            {rows.map((r) => (
              <TableRow key={r.id} className="cursor-pointer" onClick={() => show_(r)} tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") show_(r); }}>
                <TableCell className="font-mono">{r.ref_code}</TableCell>
                <TableCell className="capitalize">{r.type}</TableCell>
                <TableCell>{r.full_name}</TableCell>
                <TableCell>{r.email}</TableCell>
                <TableCell>{r.organisation}</TableCell>
                <TableCell><Badge variant={statusStyle(r.status)} className="capitalize">{r.status}</Badge></TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{when(r)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
        <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
      </div>

      <Dialog open={!!open} onOpenChange={(v) => { if (!v) setOpen(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>{open.full_name || open.email}</DialogTitle>
                <DialogDescription className="capitalize">{open.type} · code {open.ref_code} · {open.language === "ar" ? "Arabic" : "English"}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-[10rem_1fr] gap-x-4 gap-y-2 text-sm">
                {([["Email", open.email], ["Phone", open.phone], ["Organisation", open.organisation], ["Country", open.country], ["Sent", when(open)]] as const).map(([k, v]) => v ? (<div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="break-words">{v}</dd></div>) : null)}
                {Object.entries(answers).map(([k, v]) => (<div key={k} className="contents"><dt className="text-muted-foreground">{k.replace(/_/g, " ")}</dt><dd className="break-words whitespace-pre-wrap">{show(v)}</dd></div>))}
              </dl>
              <div className="grid gap-3 md:grid-cols-[12rem_1fr]">
                <div className="space-y-1">
                  <Label>Status</Label>
                  <Select value={draftStatus} onValueChange={(v) => setDraftStatus(v as ApplicationStatus)}>
                    <SelectTrigger aria-label="Change status"><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="app-notes">Notes (staff only)</Label>
                  <Textarea id="app-notes" rows={3} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
              </div>
              <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApplicationsAdmin;
