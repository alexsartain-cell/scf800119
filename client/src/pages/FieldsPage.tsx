import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Field } from "@shared/schema";

const fieldFormSchema = z.object({
  name: z.string().min(1, "Name required"),
  sizeHectares: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().positive().nullable().optional()
  ),
  notes: z.string().optional().nullable(),
});

type FieldFormValues = z.infer<typeof fieldFormSchema>;

// Farm info constants
const FARM_INFO = [
  { label: "Farm Name", value: "Stone Cross Farm" },
  { label: "CPH Number", value: "20/326/0213" },
  { label: "Herd Mark (Pigs)", value: "KJ4000" },
  { label: "Flock Mark (Sheep)", value: "UK0277150" },
  { label: "SBI", value: "200692706" },
  { label: "Unique Customer ID", value: "C1329467" },
  { label: "Rural Payments", value: "03000 200 301" },
  { label: "Pig Movements", value: "eAML2 system" },
  { label: "Sheep/Goat Movements", value: "ARAMS / Livestock Inform" },
];

export default function FieldsPage() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [deletingField, setDeletingField] = useState<Field | null>(null);
  const [farmInfoOpen, setFarmInfoOpen] = useState(true);

  const { data: fields = [], isLoading } = useQuery<Field[]>({
    queryKey: ["/api/fields"],
  });

  const form = useForm<FieldFormValues>({
    resolver: zodResolver(fieldFormSchema),
    defaultValues: { name: "", sizeHectares: undefined, notes: "" },
  });

  const openAdd = () => {
    setEditingField(null);
    form.reset({ name: "", sizeHectares: undefined, notes: "" });
    setShowForm(true);
  };

  const openEdit = (field: Field) => {
    setEditingField(field);
    form.reset({
      name: field.name,
      sizeHectares: field.sizeHectares ?? undefined,
      notes: field.notes ?? "",
    });
    setShowForm(true);
  };

  const saveMutation = useMutation({
    mutationFn: (data: FieldFormValues) =>
      editingField
        ? apiRequest("PATCH", `/api/fields/${editingField.id}`, data)
        : apiRequest("POST", "/api/fields", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
      toast({ title: editingField ? "Field updated" : "Field added" });
      setShowForm(false);
      setEditingField(null);
    },
    onError: () => toast({ title: "Failed to save field", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/fields/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
      toast({ title: "Field removed" });
      setDeletingField(null);
    },
    onError: () => toast({ title: "Failed to delete field", variant: "destructive" }),
  });

  const totalHa = fields.reduce((sum, f) => sum + (f.sizeHectares ?? 0), 0);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border/50 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold font-display text-foreground leading-tight">Farm Info</h1>
          <p className="text-xs text-muted-foreground">Fields & holding details</p>
        </div>
        <Button size="sm" onClick={openAdd} data-testid="button-add-field" className="gap-1.5">
          <Plus size={16} />
          Field
        </Button>
      </div>

      <div className="p-4 space-y-4 pb-8">
        {/* Farm details collapsible */}
        <Card>
          <CardContent className="p-0">
            <button
              className="w-full text-left p-4 flex items-center justify-between"
              onClick={() => setFarmInfoOpen(!farmInfoOpen)}
              data-testid="toggle-farm-info"
            >
              <div className="flex items-center gap-2">
                <span className="text-base">🏡</span>
                <span className="font-semibold text-sm">Stone Cross Farm</span>
              </div>
              {farmInfoOpen ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
            </button>
            {farmInfoOpen && (
              <div className="border-t border-border/50 px-4 pb-4 pt-3">
                <dl className="space-y-2">
                  {FARM_INFO.map(({ label, value }) => (
                    <div key={label} className="flex gap-2 text-sm">
                      <dt className="text-muted-foreground shrink-0 w-36">{label}</dt>
                      <dd className="font-medium text-foreground break-words min-w-0" data-testid={`farm-info-${label.replace(/\s/g, "-").toLowerCase()}`}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Fields summary */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Fields</h2>
          {totalHa > 0 && (
            <Badge variant="secondary" className="text-xs" data-testid="badge-total-area">
              {totalHa.toFixed(2)} ha total
            </Badge>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />)}
          </div>
        ) : fields.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground" data-testid="empty-fields">
            <MapPin size={36} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No fields added yet</p>
            <p className="text-xs mt-1">Tap "Field" to add one</p>
          </div>
        ) : (
          <div className="space-y-2">
            {fields.map(field => (
              <Card key={field.id} data-testid={`card-field-${field.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground" data-testid={`text-field-name-${field.id}`}>{field.name}</p>
                        {field.sizeHectares != null && (
                          <p className="text-xs text-muted-foreground" data-testid={`text-field-area-${field.id}`}>{field.sizeHectares} ha</p>
                        )}
                        {field.notes && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{field.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => openEdit(field)}
                        data-testid={`button-edit-field-${field.id}`}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeletingField(field)}
                        data-testid={`button-delete-field-${field.id}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingField ? "Edit Field" : "Add Field"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(d => saveMutation.mutate(d))} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Field name</FormLabel>
                  <FormControl><Input placeholder="e.g. Lay By, Clay Pits..." {...field} data-testid="input-field-name" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="sizeHectares" render={({ field }) => (
                <FormItem>
                  <FormLabel>Area (hectares)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 1.10"
                      {...field}
                      value={field.value ?? ""}
                      onChange={e => field.onChange(e.target.value === "" ? undefined : e.target.value)}
                      data-testid="input-field-area"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="Optional..." {...field} value={field.value ?? ""} data-testid="textarea-field-notes" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="flex gap-3 pt-1">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={saveMutation.isPending} data-testid="button-save-field">
                  {saveMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deletingField} onOpenChange={open => !open && setDeletingField(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete field?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove "{deletingField?.name}" from your farm? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingField && deleteMutation.mutate(deletingField.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-field"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
