import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Animal } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { speciesBadgeClass, statusBadgeClass, SPECIES_EMOJI, formatDate } from "@/lib/utils";

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start gap-3 py-2.5 border-b border-border/50 last:border-0">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide shrink-0">{label}</span>
      <span className="text-sm text-right break-all">{value}</span>
    </div>
  );
}

const SEX_NONE = "__none__";

export default function AnimalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, nav] = useLocation();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  const { data: animal, isLoading, isError } = useQuery<Animal>({
    queryKey: [`/api/animals/${id}`],
  });

  function openEdit() {
    if (animal) {
      // Replace null/empty sex with sentinel so SelectItem never gets empty string
      setForm({ ...animal, sex: animal.sex || SEX_NONE });
      setEditOpen(true);
    }
  }

  function set(k: string, v: any) {
    setForm(f => ({ ...f, [k]: v }));
  }

  const updateMut = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      // Convert empty strings and sentinel values to null
      const clean = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, (v === "" || v === SEX_NONE) ? null : v])
      );
      // Remove id from patch payload
      delete clean.id;
      const res = await apiRequest("PATCH", `/api/animals/${id}`, clean);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/animals"] });
      queryClient.invalidateQueries({ queryKey: [`/api/animals/${id}`] });
      setEditOpen(false);
      toast({ title: "Saved" });
    },
    onError: () => toast({ title: "Failed to save", variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/animals/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/animals"] });
      nav("/");
      toast({ title: "Animal removed" });
    },
    onError: () => toast({ title: "Failed to remove", variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-56 rounded-2xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  if (isError || !animal) {
    return (
      <div className="text-center py-16 text-muted-foreground p-4">
        <p className="mb-4">Animal not found</p>
        <Button variant="outline" onClick={() => nav("/")}>Back to register</Button>
      </div>
    );
  }

  const emoji = SPECIES_EMOJI[animal.species] ?? "🐾";

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-4 space-y-4 pb-8">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => nav("/")}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft size={15} /> Register
          </button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={openEdit} data-testid="button-edit">
              <Pencil size={13} className="mr-1" /> Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={() => setDelOpen(true)}
              data-testid="button-delete"
            >
              <Trash2 size={13} />
            </Button>
          </div>
        </div>

        {/* Hero card */}
        <div className="bg-card border rounded-2xl overflow-hidden">
          <div className="w-full h-44 bg-muted flex items-center justify-center overflow-hidden">
            {animal.imageUrl
              ? <img src={animal.imageUrl} alt={animal.name ?? animal.species} className="w-full h-full object-cover" />
              : <span className="text-6xl">{emoji}</span>
            }
          </div>
          <div className="p-4">
            <h1 className="text-xl font-bold font-display">
              {animal.name || <span className="text-muted-foreground italic font-normal">Unnamed</span>}
            </h1>
            <p className="text-sm text-muted-foreground">
              {animal.breed ? `${animal.species} · ${animal.breed}` : animal.species}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${speciesBadgeClass(animal.species)}`}>
                {animal.species}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${statusBadgeClass(animal.status)}`}>
                {animal.status}
              </span>
              {animal.sex && (
                <span className="text-xs px-2.5 py-1 rounded-full border bg-muted text-muted-foreground border-border">
                  {animal.sex}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="bg-card border rounded-xl px-4 py-1">
          <Row label="Tag Number" value={animal.tagNumber} />
          <Row label="Unique No." value={animal.uniqueNumber} />
          <Row label="Date of Birth" value={formatDate(animal.dob)} />
          <Row label="Location" value={animal.currentLocation} />
          <Row label="Mother's Tag" value={animal.mumsTag} />
          <Row label="Reason for Arrival" value={animal.reasonForArrival} />
          {animal.notes && (
            <div className="py-2.5">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide block mb-1">Notes</span>
              <p className="text-sm whitespace-pre-wrap">{animal.notes}</p>
            </div>
          )}
          {!animal.tagNumber && !animal.uniqueNumber && !animal.dob && !animal.currentLocation && !animal.mumsTag && !animal.reasonForArrival && !animal.notes && (
            <p className="text-sm text-muted-foreground py-3 text-center">No additional details — tap Edit to add some</p>
          )}
        </div>
      </div>

      {/* ── Edit Dialog ── */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto max-w-md">
          <DialogHeader>
            <DialogTitle>Edit {animal.name || animal.species}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Species</label>
                <Select value={form.species ?? "Pig"} onValueChange={v => set("species", v)}>
                  <SelectTrigger className="h-9" data-testid="edit-select-species"><SelectValue /></SelectTrigger>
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
                <Select value={form.sex ?? SEX_NONE} onValueChange={v => set("sex", v)}>
                  <SelectTrigger className="h-9" data-testid="edit-select-sex"><SelectValue placeholder="Unknown" /></SelectTrigger>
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
                <Input className="h-9" value={form.name ?? ""} onChange={e => set("name", e.target.value || null)} data-testid="edit-input-name" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Breed</label>
                <Input className="h-9" value={form.breed ?? ""} onChange={e => set("breed", e.target.value || null)} data-testid="edit-input-breed" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Tag Number</label>
                <Input className="h-9" value={form.tagNumber ?? ""} onChange={e => set("tagNumber", e.target.value || null)} data-testid="edit-input-tag" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Date of Birth</label>
                <Input className="h-9" type="date" value={form.dob ?? ""} onChange={e => set("dob", e.target.value || null)} data-testid="edit-input-dob" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">Status</label>
                <Select value={form.status ?? "Active"} onValueChange={v => set("status", v)}>
                  <SelectTrigger className="h-9" data-testid="edit-select-status"><SelectValue /></SelectTrigger>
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
                <Input className="h-9" value={form.currentLocation ?? ""} onChange={e => set("currentLocation", e.target.value || null)} data-testid="edit-input-location" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Mother's Tag</label>
              <Input className="h-9" value={form.mumsTag ?? ""} onChange={e => set("mumsTag", e.target.value || null)} data-testid="edit-input-mums-tag" />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Reason for Arrival</label>
              <Input className="h-9" placeholder="e.g. Bought, Born on farm..." value={form.reasonForArrival ?? ""} onChange={e => set("reasonForArrival", e.target.value || null)} data-testid="edit-input-arrival" />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Photo URL</label>
              <Input className="h-9" placeholder="https://..." value={form.imageUrl ?? ""} onChange={e => set("imageUrl", e.target.value || null)} data-testid="edit-input-image" />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Notes</label>
              <Textarea rows={3} value={form.notes ?? ""} onChange={e => set("notes", e.target.value || null)} data-testid="edit-textarea-notes" />
            </div>

            <div className="flex gap-3 pt-1">
              <Button variant="outline" className="flex-1" onClick={() => setEditOpen(false)}>Cancel</Button>
              <Button
                className="flex-1"
                disabled={updateMut.isPending}
                onClick={() => updateMut.mutate(form)}
                data-testid="edit-button-save"
              >
                {updateMut.isPending ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm ── */}
      <AlertDialog open={delOpen} onOpenChange={setDelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {animal.name || "this animal"}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the animal from the register and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteMut.mutate()}
              data-testid="button-confirm-delete"
            >
              {deleteMut.isPending ? "Removing…" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
