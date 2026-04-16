import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Animal } from "@shared/schema";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, SlidersHorizontal, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { speciesBadgeClass, statusBadgeClass, SPECIES_EMOJI } from "@/lib/utils";

function AnimalCard({ a }: { a: Animal }) {
  return (
    <Link href={`/animals/${a.id}`} data-testid={`card-animal-${a.id}`}>
      <div className="group bg-card border rounded-xl p-3.5 flex items-center gap-3 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer active:scale-[0.98]">
        <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden">
          {a.imageUrl
            ? <img src={a.imageUrl} alt={a.name ?? a.species} className="w-full h-full object-cover" />
            : <span>{SPECIES_EMOJI[a.species] ?? "🐾"}</span>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-sm truncate">{a.name || <span className="text-muted-foreground italic">Unnamed</span>}</p>
            <ChevronRight size={15} className="text-muted-foreground flex-shrink-0 group-hover:text-primary transition-colors" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{a.breed ? `${a.species} · ${a.breed}` : a.species}</p>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${speciesBadgeClass(a.species)}`}>{a.species}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusBadgeClass(a.status)}`}>{a.status}</span>
            {a.sex && <span className="text-xs px-2 py-0.5 rounded-full border bg-muted text-muted-foreground">{a.sex}</span>}
          </div>
          <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
            {a.tagNumber && <span>🏷 {a.tagNumber}</span>}
            {a.currentLocation && <span>📍 {a.currentLocation}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}

const SEX_NONE = "__none__";

const emptyForm = () => ({
  name: "", species: "Pig", breed: "", sex: SEX_NONE,
  tagNumber: "", uniqueNumber: "", dob: "",
  status: "Active", currentLocation: "",
  mumsTag: "", imageUrl: "", notes: "", reasonForArrival: "",
});

export default function AnimalsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [speciesF, setSpeciesF] = useState("All");
  const [statusF, setStatusF] = useState("All");
  const [showF, setShowF] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());

  const { data: animals = [], isLoading } = useQuery<Animal[]>({ queryKey: ["/api/animals"] });

  const createMut = useMutation({
    mutationFn: async (data: typeof form) => {
      // Strip empty strings and sentinel values to null before sending
      const payload = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, (v === "" || v === SEX_NONE) ? null : v])
      );
      const res = await apiRequest("POST", "/api/animals", payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/animals"] });
      setOpen(false);
      setForm(emptyForm());
      toast({ title: "Animal added" });
    },
    onError: () => toast({ title: "Failed to add animal", variant: "destructive" }),
  });

  function handleSave() {
    if (!form.species) return;
    createMut.mutate(form);
  }

  const filtered = useMemo(() => animals.filter(a => {
    const q = search.toLowerCase();
    const matchSearch = !q || [a.name, a.species, a.breed, a.tagNumber, a.currentLocation]
      .some(v => v?.toLowerCase().includes(q));
    const matchSpecies = speciesF === "All" || a.species === speciesF;
    const matchStatus = statusF === "All" || a.status === statusF;
    return matchSearch && matchSpecies && matchStatus;
  }), [animals, search, speciesF, statusF]);

  const counts = useMemo(() => ({
    active: animals.filter(a => a.status === "Active").length,
    pigs: animals.filter(a => a.species === "Pig" && a.status === "Active").length,
    sheep: animals.filter(a => a.species === "Sheep" && a.status === "Active").length,
    goats: animals.filter(a => a.species === "Goat" && a.status === "Active").length,
  }), [animals]);

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border/50 flex items-start justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-lg font-bold font-display text-foreground leading-tight">Animal Register</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {counts.active} active · {counts.pigs}🐷 {counts.sheep}🐑 {counts.goats}🐐
          </p>
        </div>
        <Button size="sm" onClick={() => { setForm(emptyForm()); setOpen(true); }} data-testid="button-add-animal">
          <Plus size={15} className="mr-1" />Add
        </Button>
      </div>

      {/* Search + filters */}
      <div className="px-4 pt-3 pb-2 shrink-0 space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Name, tag, breed, location…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
              data-testid="input-search"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            className={`h-9 w-9 shrink-0 ${showF ? "bg-primary/10 border-primary/30 text-primary" : ""}`}
            onClick={() => setShowF(!showF)}
          >
            <SlidersHorizontal size={15} />
          </Button>
        </div>
        {showF && (
          <div className="flex flex-wrap gap-3 p-3 bg-muted/50 rounded-lg text-xs">
            <div>
              <p className="font-medium text-muted-foreground mb-1.5">Species</p>
              <div className="flex flex-wrap gap-1">
                {["All", "Pig", "Sheep", "Goat"].map(s => (
                  <button key={s} onClick={() => setSpeciesF(s)}
                    className={`px-2.5 py-1 rounded-full border transition-colors ${speciesF === s ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-medium text-muted-foreground mb-1.5">Status</p>
              <div className="flex flex-wrap gap-1">
                {["All", "Active", "Departed", "Deceased", "Lost"].map(s => (
                  <button key={s} onClick={() => setStatusF(s)}
                    className={`px-2.5 py-1 rounded-full border transition-colors ${statusF === s ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Animal list */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
          : filtered.length === 0
            ? (
              <div className="text-center py-14 text-muted-foreground">
                <p className="text-4xl mb-2">🐾</p>
                <p className="font-medium">{search ? "No animals match your search" : "No animals yet"}</p>
                <p className="text-xs mt-1">Tap Add to get started</p>
              </div>
            )
            : filtered.map(a => <AnimalCard key={a.id} a={a} />)
        }
      </div>

      {/* Add Animal Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto max-w-md">
          <DialogHeader>
            <DialogTitle>Add Animal</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Species *</label>
                <Select value={form.species} onValueChange={v => set("species", v)}>
                  <SelectTrigger className="h-9" data-testid="select-species"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pig">Pig</SelectItem>
                    <SelectItem value="Sheep">Sheep</SelectItem>
                    <SelectItem value="Goat">Goat</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Sex</label>
                <Select value={form.sex} onValueChange={v => set("sex", v)}>
                  <SelectTrigger className="h-9" data-testid="select-sex"><SelectValue placeholder="Unknown" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SEX_NONE}>Unknown</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Name</label>
                <Input className="h-9" placeholder="e.g. Dolly" value={form.name} onChange={e => set("name", e.target.value)} data-testid="input-animal-name" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Breed</label>
                <Input className="h-9" placeholder="e.g. Saddleback" value={form.breed} onChange={e => set("breed", e.target.value)} data-testid="input-animal-breed" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Tag Number</label>
                <Input className="h-9" placeholder="e.g. UKKJ4000" value={form.tagNumber} onChange={e => set("tagNumber", e.target.value)} data-testid="input-animal-tag" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Date of Birth</label>
                <Input className="h-9" type="date" value={form.dob} onChange={e => set("dob", e.target.value)} data-testid="input-animal-dob" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Status</label>
                <Select value={form.status} onValueChange={v => set("status", v)}>
                  <SelectTrigger className="h-9" data-testid="select-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Departed">Departed</SelectItem>
                    <SelectItem value="Deceased">Deceased</SelectItem>
                    <SelectItem value="Lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Location</label>
                <Input className="h-9" placeholder="e.g. Lay By" value={form.currentLocation} onChange={e => set("currentLocation", e.target.value)} data-testid="input-animal-location" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">How arrived</label>
                <Select value={form.reasonForArrival} onValueChange={v => set("reasonForArrival", v)}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Select…" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Born on farm">Born on farm</SelectItem>
                    <SelectItem value="Bought">Bought</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Mother's Tag</label>
                <Input className="h-9" value={form.mumsTag} onChange={e => set("mumsTag", e.target.value)} data-testid="input-animal-mums-tag" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Notes</label>
              <Textarea rows={2} value={form.notes} onChange={e => set("notes", e.target.value)} data-testid="textarea-animal-notes" />
            </div>

            <div className="flex gap-3 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                disabled={!form.species || createMut.isPending}
                onClick={handleSave}
                data-testid="button-save-animal"
              >
                {createMut.isPending ? "Saving…" : "Save Animal"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
