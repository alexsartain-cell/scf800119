import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Movement } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, AlertTriangle, ArrowDown, ArrowUp, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDate, todayIso, addDays } from "@/lib/utils";

const PURPOSES = ["Purchase", "Sale", "Slaughter", "Breeding", "Show", "Return", "Other"];
const SPECIES = ["Pig", "Sheep", "Goat"];

// Standstill rules: pigs = 20 days from ON movement. Cattle/Sheep/Goats = 6 days.
function calcStandstill(direction: string, species: string, date: string): string | null {
  if (direction !== "ON") return null;
  const days = species === "Pig" ? 20 : 6;
  return addDays(date, days);
}

function isStandstillActive(until: string | null | undefined): boolean {
  if (!until) return false;
  return new Date(until) >= new Date();
}

function MovementCard({ m, onDelete }: { m: Movement; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const standstill = isStandstillActive(m.standstillUntil);

  return (
    <div className="bg-card border rounded-xl overflow-hidden" data-testid={`movement-${m.id}`}>
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Direction icon */}
            <div className={`mt-0.5 p-1.5 rounded-lg flex-shrink-0 ${m.direction === "ON" ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" : "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400"}`}>
              {m.direction === "ON" ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${m.direction === "ON" ? "badge-on" : "badge-off"}`}>
                  {m.direction === "ON" ? "Arrived ON" : "Moved OFF"}
                </span>
                <span className="text-xs text-muted-foreground">{formatDate(m.date)}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">{m.species}</span>
              </div>
              <p className="text-sm font-medium">
                {m.count} {m.species.toLowerCase()}{m.count !== 1 ? "s" : ""}
                {m.purpose && <span className="text-muted-foreground font-normal"> · {m.purpose}</span>}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                {m.direction === "ON"
                  ? `From: ${m.fromAddress || m.fromCph || "—"}`
                  : `To: ${m.toAddress || m.toCph || "—"}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            <button onClick={onDelete} className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" data-testid={`button-delete-movement-${m.id}`}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Standstill warning */}
        {standstill && (
          <div className="mt-2 flex items-center gap-2 standstill-active text-xs px-3 py-2 rounded-lg border">
            <AlertTriangle size={13} className="flex-shrink-0" />
            <span>Standstill active until <strong>{formatDate(m.standstillUntil)}</strong></span>
          </div>
        )}
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t bg-muted/30 px-4 py-3 space-y-1.5 text-xs">
          {m.tagNumbers && <div><span className="font-medium text-muted-foreground">Tags: </span>{m.tagNumbers}</div>}
          {m.fromCph && <div><span className="font-medium text-muted-foreground">From CPH: </span>{m.fromCph}</div>}
          {m.fromAddress && <div><span className="font-medium text-muted-foreground">From: </span>{m.fromAddress}</div>}
          {m.toCph && <div><span className="font-medium text-muted-foreground">To CPH: </span>{m.toCph}</div>}
          {m.toAddress && <div><span className="font-medium text-muted-foreground">To: </span>{m.toAddress}</div>}
          {m.haulierName && <div><span className="font-medium text-muted-foreground">Haulier: </span>{m.haulierName}</div>}
          {m.vehicleReg && <div><span className="font-medium text-muted-foreground">Vehicle: </span>{m.vehicleReg}</div>}
          {m.eamlReference && <div><span className="font-medium text-muted-foreground">eAML2 Ref: </span>{m.eamlReference}</div>}
          {m.standstillUntil && <div><span className="font-medium text-muted-foreground">Standstill until: </span>{formatDate(m.standstillUntil)}</div>}
          {m.notes && <div><span className="font-medium text-muted-foreground">Notes: </span>{m.notes}</div>}
        </div>
      )}
    </div>
  );
}

const BLANK = { date: todayIso(), direction: "ON", species: "Pig", count: 1, tagNumbers: "", fromCph: "", fromAddress: "", toCph: "", toAddress: "", purpose: "", haulierName: "", vehicleReg: "", eamlReference: "", notes: "" };

export default function MovementsPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({ ...BLANK });
  const [filterDir, setFilterDir] = useState("All");
  const [filterSp, setFilterSp] = useState("All");

  const { data: movements = [], isLoading } = useQuery<Movement[]>({ queryKey: ["/api/movements"] });

  const createMut = useMutation({
    mutationFn: (d: any) => apiRequest("POST", "/api/movements", d),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/movements"] }); setOpen(false); setForm({ ...BLANK }); toast({ title: "Movement recorded" }); },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/movements/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/movements"] }); toast({ title: "Deleted" }); },
  });

  // Check for active standstills across all ON movements
  const activeStandstills = useMemo(() =>
    movements.filter(m => m.direction === "ON" && isStandstillActive(m.standstillUntil))
  , [movements]);

  const filtered = useMemo(() => movements.filter(m =>
    (filterDir === "All" || m.direction === filterDir) &&
    (filterSp === "All" || m.species === filterSp)
  ), [movements, filterDir, filterSp]);

  function set(k: string, v: any) { setForm((f: any) => ({ ...f, [k]: v })); }

  function handleSubmit() {
    const standstillUntil = calcStandstill(form.direction, form.species, form.date);
    createMut.mutate({ ...form, count: Number(form.count), standstillUntil });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl">Movements</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Holding register · {movements.length} records</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)} data-testid="button-add-movement"><Plus size={15} className="mr-1" />Record</Button>
      </div>

      {/* Active standstill banner */}
      {activeStandstills.length > 0 && (
        <div className="standstill-active flex items-start gap-2.5 px-4 py-3 rounded-xl border text-sm">
          <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Standstill{activeStandstills.length > 1 ? "s" : ""} active</p>
            {activeStandstills.map(m => (
              <p key={m.id} className="text-xs mt-0.5">{m.species} · until {formatDate(m.standstillUntil)}</p>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 flex-wrap text-xs">
        {["All","ON","OFF"].map(d => (
          <button key={d} onClick={() => setFilterDir(d)} className={`px-3 py-1.5 rounded-full border transition-colors ${filterDir === d ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:text-foreground"}`}>
            {d === "All" ? "All" : d === "ON" ? "↓ Arrivals" : "↑ Departures"}
          </button>
        ))}
        {SPECIES.map(s => (
          <button key={s} onClick={() => setFilterSp(s === filterSp ? "All" : s)} className={`px-3 py-1.5 rounded-full border transition-colors ${filterSp === s ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:text-foreground"}`}>{s}</button>
        ))}
      </div>

      {isLoading ? <div className="space-y-2">{Array.from({length:4}).map((_,i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        : filtered.length === 0 ? (
          <div className="text-center py-14 text-muted-foreground">
            <p className="text-4xl mb-2">📋</p>
            <p className="font-medium">No movements recorded</p>
            <p className="text-sm mt-1">Record arrivals and departures to keep your holding register up to date</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(m => <MovementCard key={m.id} m={m} onDelete={() => deleteMut.mutate(m.id)} />)}
          </div>
        )}

      {/* Add movement dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>Record Movement</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Direction *</label>
                <Select value={form.direction} onValueChange={v => set("direction", v)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="ON">↓ ON — Arrival</SelectItem><SelectItem value="OFF">↑ OFF — Departure</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Date *</label>
                <Input type="date" className="h-9" value={form.date} onChange={e => set("date", e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Species *</label>
                <Select value={form.species} onValueChange={v => set("species", v)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{SPECIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">No. of Animals *</label>
                <Input type="number" min="1" className="h-9" value={form.count} onChange={e => set("count", e.target.value)} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Purpose</label>
              <Select value={form.purpose} onValueChange={v => set("purpose", v)}>
                <SelectTrigger className="h-9"><SelectValue placeholder="Select purpose" /></SelectTrigger>
                <SelectContent>{PURPOSES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Tag / ID Numbers</label>
              <Textarea rows={2} placeholder="List tag numbers, one per line or comma separated" value={form.tagNumbers} onChange={e => set("tagNumbers", e.target.value)} />
            </div>

            {/* From/To section — labelled based on direction */}
            <div className="bg-muted/40 rounded-lg p-3 space-y-2.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {form.direction === "ON" ? "Origin (where animals came from)" : "Destination (where animals going to)"}
              </p>
              {form.direction === "ON" ? (
                <>
                  <div><label className="text-xs font-medium text-muted-foreground block mb-1">From CPH</label><Input className="h-9 bg-card" value={form.fromCph} onChange={e => set("fromCph", e.target.value)} placeholder="e.g. 20/301/0184" /></div>
                  <div><label className="text-xs font-medium text-muted-foreground block mb-1">From Address / Name</label><Input className="h-9 bg-card" value={form.fromAddress} onChange={e => set("fromAddress", e.target.value)} placeholder="Farm name or address" /></div>
                </>
              ) : (
                <>
                  <div><label className="text-xs font-medium text-muted-foreground block mb-1">To CPH</label><Input className="h-9 bg-card" value={form.toCph} onChange={e => set("toCph", e.target.value)} placeholder="e.g. 20/413/8000 or SLAUGHTER" /></div>
                  <div><label className="text-xs font-medium text-muted-foreground block mb-1">To Address / Name</label><Input className="h-9 bg-card" value={form.toAddress} onChange={e => set("toAddress", e.target.value)} placeholder="Slaughterhouse, farm name, etc." /></div>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Haulier Name</label><Input className="h-9" value={form.haulierName} onChange={e => set("haulierName", e.target.value)} /></div>
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">Vehicle Reg</label><Input className="h-9" value={form.vehicleReg} onChange={e => set("vehicleReg", e.target.value)} /></div>
            </div>

            {form.species === "Pig" && (
              <div><label className="text-xs font-medium text-muted-foreground block mb-1">eAML2 Reference</label><Input className="h-9" value={form.eamlReference} onChange={e => set("eamlReference", e.target.value)} placeholder="eAML2 movement reference" /></div>
            )}

            {form.direction === "ON" && (
              <div className="standstill-active text-xs px-3 py-2 rounded-lg border flex items-center gap-2">
                <AlertTriangle size={13} className="flex-shrink-0" />
                <span>Standstill of <strong>{form.species === "Pig" ? "20" : "6"} days</strong> will be recorded from this date ({form.species === "Pig" ? "eAML2 pig rules" : "sheep/goat rules"})</span>
              </div>
            )}

            <div><label className="text-xs font-medium text-muted-foreground block mb-1">Notes</label><Textarea rows={2} value={form.notes} onChange={e => set("notes", e.target.value)} /></div>

            <Button className="w-full" disabled={!form.date || !form.species || !form.count || createMut.isPending} onClick={handleSubmit} data-testid="button-save-movement">
              {createMut.isPending ? "Saving…" : "Save Movement Record"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
