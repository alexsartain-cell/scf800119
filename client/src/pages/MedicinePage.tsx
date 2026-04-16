import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Medicine } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDate, todayIso, addDays } from "@/lib/utils";

const ROUTES = ["Oral", "Injection (IM)", "Injection (SC)", "Injection (IV)", "Topical", "Other"];
const SPECIES = ["Pig", "Sheep", "Goat", "All"];

function isWithdrawalActive(end: string | null | undefined) {
  if (!end) return false;
  return new Date(end) >= new Date();
}

function MedCard({ m, onDelete }: { m: Medicine; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const withdrawalActive = isWithdrawalActive(m.withdrawalEnd);

  return (
    <div className="bg-card border rounded-xl overflow-hidden" data-testid={`medicine-${m.id}`}>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <p className="font-semibold text-sm truncate">{m.productName}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
              <span>{formatDate(m.date)}</span>
              {m.species && <span>· {m.species}</span>}
              {m.dose && <span>· {m.dose}</span>}
              {m.route && <span>· {m.route}</span>}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{m.animalDescription || "Animals not specified"}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            {withdrawalActive && (
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-300 dark:border-orange-700">
                <Clock size={11} />WD
              </span>
            )}
            <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded text-muted-foreground hover:bg-muted transition-colors">
              {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            <button onClick={onDelete} className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
      {expanded && (
        <div className="border-t bg-muted/30 px-4 py-3 space-y-1.5 text-xs">
          {m.batchNumber && <div><span className="font-medium text-muted-foreground">Batch: </span>{m.batchNumber}</div>}
          {m.treatmentDays && <div><span className="font-medium text-muted-foreground">Treatment duration: </span>{m.treatmentDays} days</div>}
          {m.withdrawalMeat != null && <div><span className="font-medium text-muted-foreground">Withdrawal (meat): </span>{m.withdrawalMeat} days</div>}
          {m.withdrawalMilk != null && <div><span className="font-medium text-muted-foreground">Withdrawal (milk): </span>{m.withdrawalMilk} days</div>}
          {m.withdrawalEnd && <div><span className="font-medium text-muted-foreground">Withdrawal ends: </span><strong>{formatDate(m.withdrawalEnd)}</strong></div>}
          {m.vetName && <div><span className="font-medium text-muted-foreground">Vet: </span>{m.vetName}</div>}
          {m.prescriptionRef && <div><span className="font-medium text-muted-foreground">Prescription ref: </span>{m.prescriptionRef}</div>}
          {m.notes && <div><span className="font-medium text-muted-foreground">Notes: </span>{m.notes}</div>}
        </div>
      )}
    </div>
  );
}

const BLANK = { date: todayIso(), species: "Pig", productName: "", batchNumber: "", dose: "", route: "", treatmentDays: "", withdrawalMeat: "", withdrawalMilk: "", vetName: "", prescriptionRef: "", animalDescription: "", notes: "" };

export default function MedicinePage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({ ...BLANK });

  const { data: medicines = [], isLoading } = useQuery<Medicine[]>({ queryKey: ["/api/medicines"] });

  const createMut = useMutation({
    mutationFn: (d: any) => apiRequest("POST", "/api/medicines", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/medicines"] }); setOpen(false); setForm({ ...BLANK }); toast({ title: "Treatment recorded" }); },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/medicines/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/medicines"] }); toast({ title: "Deleted" }); },
  });

  function set(k: string, v: any) { setForm((f: any) => ({ ...f, [k]: v })); }

  function handleSubmit() {
    const wdMeat = form.withdrawalMeat ? Number(form.withdrawalMeat) : null;
    const wdMilk = form.withdrawalMilk ? Number(form.withdrawalMilk) : null;
    const maxWd = Math.max(wdMeat ?? 0, wdMilk ?? 0);
    const withdrawalEnd = maxWd > 0 ? addDays(form.date, maxWd) : null;
    createMut.mutate({ ...form, withdrawalMeat: wdMeat, withdrawalMilk: wdMilk, treatmentDays: form.treatmentDays ? Number(form.treatmentDays) : null, withdrawalEnd });
  }

  const activeWithdrawals = medicines.filter(m => isWithdrawalActive(m.withdrawalEnd));

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl">Medicine Log</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{medicines.length} records{activeWithdrawals.length > 0 ? ` · ${activeWithdrawals.length} active withdrawal${activeWithdrawals.length !== 1 ? "s" : ""}` : ""}</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)} data-testid="button-add-medicine"><Plus size={15} className="mr-1" />Record</Button>
      </div>

      {/* Active withdrawals banner */}
      {activeWithdrawals.length > 0 && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-800 dark:text-orange-300 text-sm">
          <Clock size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Withdrawal period{activeWithdrawals.length !== 1 ? "s" : ""} active</p>
            {activeWithdrawals.map(m => (
              <p key={m.id} className="text-xs mt-0.5">{m.productName} · ends {formatDate(m.withdrawalEnd)}</p>
            ))}
          </div>
        </div>
      )}

      {isLoading ? <div className="space-y-2">{Array.from({length:3}).map((_,i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        : medicines.length === 0 ? (
          <div className="text-center py-14 text-muted-foreground">
            <p className="text-4xl mb-2">💊</p>
            <p className="font-medium">No treatments recorded</p>
            <p className="text-sm mt-1">Record all medicines given including product name, batch number, dose and withdrawal period</p>
          </div>
        ) : (
          <div className="space-y-2">{medicines.map(m => <MedCard key={m.id} m={m} onDelete={() => deleteMut.mutate(m.id)} />)}</div>
        )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>Record Treatment</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Date *</label><Input type="date" className="h-9" value={form.date} onChange={e => set("date", e.target.value)} /></div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Species</label>
                <Select value={form.species} onValueChange={v => set("species", v)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{SPECIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><label className="text-xs font-medium text-muted-foreground block mb-1">Animals treated</label><Input className="h-9" placeholder='e.g. "All sows in Lay By" or tag numbers' value={form.animalDescription} onChange={e => set("animalDescription", e.target.value)} /></div>
            <div><label className="text-xs font-medium text-muted-foreground block mb-1">Product Name *</label><Input className="h-9" placeholder="e.g. Penicillin 300 mg/ml" value={form.productName} onChange={e => set("productName", e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Batch Number</label><Input className="h-9" value={form.batchNumber} onChange={e => set("batchNumber", e.target.value)} /></div>
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Dose</label><Input className="h-9" placeholder="e.g. 5 ml" value={form.dose} onChange={e => set("dose", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Route</label>
                <Select value={form.route} onValueChange={v => set("route", v)}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Route" /></SelectTrigger>
                  <SelectContent>{ROUTES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Treatment days</label><Input type="number" min="1" className="h-9" placeholder="e.g. 3" value={form.treatmentDays} onChange={e => set("treatmentDays", e.target.value)} /></div>
            </div>
            <div className="bg-muted/40 rounded-lg p-3 space-y-2.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Withdrawal Periods</p>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-muted-foreground block mb-1">Meat (days)</label><Input type="number" min="0" className="h-9 bg-card" placeholder="e.g. 28" value={form.withdrawalMeat} onChange={e => set("withdrawalMeat", e.target.value)} /></div>
                <div><label className="text-xs font-medium text-muted-foreground block mb-1">Milk (days)</label><Input type="number" min="0" className="h-9 bg-card" placeholder="e.g. 7" value={form.withdrawalMilk} onChange={e => set("withdrawalMilk", e.target.value)} /></div>
              </div>
              <p className="text-xs text-muted-foreground">Withdrawal end date will be calculated automatically</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Vet Name</label><Input className="h-9" value={form.vetName} onChange={e => set("vetName", e.target.value)} /></div>
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Prescription Ref</label><Input className="h-9" value={form.prescriptionRef} onChange={e => set("prescriptionRef", e.target.value)} /></div>
            </div>
            <div><label className="text-xs font-medium text-muted-foreground block mb-1">Notes</label><Textarea rows={2} value={form.notes} onChange={e => set("notes", e.target.value)} /></div>
            <Button className="w-full" disabled={!form.productName || !form.date || createMut.isPending} onClick={handleSubmit} data-testid="button-save-medicine">
              {createMut.isPending ? "Saving…" : "Save Treatment Record"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
