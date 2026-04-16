import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Baby, Skull, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatDate } from "@/lib/utils";
import type { Death, Birth, Animal } from "@shared/schema";

// ── Birth form schema (camelCase matching Drizzle types) ───────────────────────
const birthFormSchema = z.object({
  date: z.string().min(1, "Date required"),
  species: z.string().min(1, "Species required"),
  damId: z.coerce.number().optional().nullable(),
  damTag: z.string().optional().nullable(),
  sireTag: z.string().optional().nullable(),
  totalBorn: z.coerce.number().min(1, "Must be at least 1"),
  bornAlive: z.coerce.number().min(0),
  stillborn: z.coerce.number().min(0),
  male: z.coerce.number().min(0),
  female: z.coerce.number().min(0),
  notes: z.string().optional().nullable(),
});

// ── Death form schema (camelCase matching Drizzle types) ───────────────────────
const deathFormSchema = z.object({
  date: z.string().min(1, "Date required"),
  animalId: z.coerce.number().optional().nullable(),
  tagNumber: z.string().optional().nullable(),
  species: z.string().min(1, "Species required"),
  breed: z.string().optional().nullable(),
  sex: z.string().optional().nullable(),
  cause: z.string().optional().nullable(),
  disposalMethod: z.string().optional().nullable(),
  vetAttended: z.boolean().default(false),
  notes: z.string().optional().nullable(),
});

type BirthFormValues = z.infer<typeof birthFormSchema>;
type DeathFormValues = z.infer<typeof deathFormSchema>;

const SPECIES = ["Pig", "Sheep", "Goat", "Cattle", "Chicken", "Other"];
const DISPOSAL_METHODS = [
  "Hunt kennels", "Licensed renderer", "Burial on farm",
  "Incineration", "Veterinary disposal", "Other"
];

// ── Birth card ─────────────────────────────────────────────────────────────────
function BirthCard({ birth }: { birth: Birth }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="overflow-hidden" data-testid={`card-birth-${birth.id}`}>
      <CardContent className="p-0">
        <button
          className="w-full text-left p-4 flex items-start gap-3"
          onClick={() => setOpen(!open)}
          data-testid={`toggle-birth-${birth.id}`}
        >
          <span className="text-xl mt-0.5">🐣</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs">{birth.species}</Badge>
              <span className="text-sm font-semibold text-foreground">{formatDate(birth.date)}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {birth.bornAlive} alive · {birth.stillborn ?? 0} stillborn · {birth.male ?? 0}M / {birth.female ?? 0}F
            </p>
            {birth.damTag && (
              <p className="text-xs text-muted-foreground">Dam: {birth.damTag}</p>
            )}
          </div>
          <div className="flex items-center text-muted-foreground ml-2 shrink-0">
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {open && (
          <div className="px-4 pb-4 border-t border-border/50 pt-3 space-y-1.5 text-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <span className="text-muted-foreground">Total born</span><span>{birth.totalBorn}</span>
              <span className="text-muted-foreground">Born alive</span><span>{birth.bornAlive}</span>
              <span className="text-muted-foreground">Stillborn</span><span>{birth.stillborn ?? 0}</span>
              <span className="text-muted-foreground">Males</span><span>{birth.male ?? 0}</span>
              <span className="text-muted-foreground">Females</span><span>{birth.female ?? 0}</span>
              {birth.damTag && <><span className="text-muted-foreground">Dam tag</span><span>{birth.damTag}</span></>}
              {birth.sireTag && <><span className="text-muted-foreground">Sire tag</span><span>{birth.sireTag}</span></>}
            </div>
            {birth.notes && (
              <p className="mt-2 text-muted-foreground italic">{birth.notes}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Death card ─────────────────────────────────────────────────────────────────
function DeathCard({ death }: { death: Death }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="overflow-hidden" data-testid={`card-death-${death.id}`}>
      <CardContent className="p-0">
        <button
          className="w-full text-left p-4 flex items-start gap-3"
          onClick={() => setOpen(!open)}
          data-testid={`toggle-death-${death.id}`}
        >
          <span className="text-xl mt-0.5">💀</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="text-xs">{death.species}</Badge>
              <span className="text-sm font-semibold text-foreground">{formatDate(death.date)}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {death.tagNumber ? `Tag: ${death.tagNumber}` : "No tag"}
              {death.cause ? ` · ${death.cause}` : ""}
            </p>
            {death.breed && (
              <p className="text-xs text-muted-foreground">{death.breed}{death.sex ? ` · ${death.sex}` : ""}</p>
            )}
          </div>
          <div className="flex items-center text-muted-foreground ml-2 shrink-0">
            {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {open && (
          <div className="px-4 pb-4 border-t border-border/50 pt-3 space-y-1.5 text-sm">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {death.animalId && <><span className="text-muted-foreground">Animal ID</span><span>{death.animalId}</span></>}
              {death.tagNumber && <><span className="text-muted-foreground">Tag</span><span>{death.tagNumber}</span></>}
              {death.breed && <><span className="text-muted-foreground">Breed</span><span>{death.breed}</span></>}
              {death.sex && <><span className="text-muted-foreground">Sex</span><span>{death.sex}</span></>}
              {death.cause && <><span className="text-muted-foreground">Cause</span><span>{death.cause}</span></>}
              {death.disposalMethod && <><span className="text-muted-foreground">Disposal</span><span>{death.disposalMethod}</span></>}
              <span className="text-muted-foreground">Vet attended</span>
              <span>{death.vetAttended ? "Yes" : "No"}</span>
            </div>
            {death.notes && (
              <p className="mt-2 text-muted-foreground italic">{death.notes}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function RecordsPage() {
  const { toast } = useToast();
  const [showBirthForm, setShowBirthForm] = useState(false);
  const [showDeathForm, setShowDeathForm] = useState(false);

  const { data: births = [], isLoading: birthsLoading } = useQuery<Birth[]>({
    queryKey: ["/api/births"],
  });

  const { data: deaths = [], isLoading: deathsLoading } = useQuery<Death[]>({
    queryKey: ["/api/deaths"],
  });

  const { data: animals = [] } = useQuery<Animal[]>({
    queryKey: ["/api/animals"],
  });

  // Birth form
  const birthForm = useForm<BirthFormValues>({
    resolver: zodResolver(birthFormSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      species: "",
      damId: null,
      damTag: "",
      sireTag: "",
      totalBorn: 1,
      bornAlive: 1,
      stillborn: 0,
      male: 0,
      female: 0,
      notes: "",
    },
  });

  const birthMutation = useMutation({
    mutationFn: (data: BirthFormValues) => apiRequest("POST", "/api/births", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/births"] });
      toast({ title: "Birth recorded" });
      setShowBirthForm(false);
      birthForm.reset();
    },
    onError: () => toast({ title: "Failed to save birth", variant: "destructive" }),
  });

  // Death form
  const deathForm = useForm<DeathFormValues>({
    resolver: zodResolver(deathFormSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      animalId: null,
      tagNumber: "",
      species: "",
      breed: "",
      sex: "",
      cause: "",
      disposalMethod: "",
      vetAttended: false,
      notes: "",
    },
  });

  const deathMutation = useMutation({
    mutationFn: (data: DeathFormValues) => apiRequest("POST", "/api/deaths", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deaths"] });
      queryClient.invalidateQueries({ queryKey: ["/api/animals"] });
      toast({ title: "Death recorded" });
      setShowDeathForm(false);
      deathForm.reset();
    },
    onError: () => toast({ title: "Failed to save death", variant: "destructive" }),
  });

  const activeAnimals = animals.filter(a => a.status === "Active");

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border/50 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold font-display text-foreground leading-tight">Records</h1>
          <p className="text-xs text-muted-foreground">Births &amp; Deaths</p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowDeathForm(true)}
            data-testid="button-add-death"
            className="gap-1.5 text-xs"
          >
            <Skull size={14} />
            Death
          </Button>
          <Button
            size="sm"
            onClick={() => setShowBirthForm(true)}
            data-testid="button-add-birth"
            className="gap-1.5 text-xs"
          >
            <Baby size={14} />
            Birth
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="births" className="h-full flex flex-col">
          <TabsList className="w-full rounded-none border-b border-border/50 bg-transparent h-auto px-4 pt-2 pb-0 justify-start gap-0">
            <TabsTrigger
              value="births"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-2 text-sm"
              data-testid="tab-births"
            >
              🐣 Births ({births.length})
            </TabsTrigger>
            <TabsTrigger
              value="deaths"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-2 text-sm"
              data-testid="tab-deaths"
            >
              💀 Deaths ({deaths.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="births" className="flex-1 overflow-y-auto m-0 p-4 space-y-3">
            {birthsLoading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />)}
              </div>
            ) : births.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground" data-testid="empty-births">
                <Baby size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No births recorded yet</p>
                <p className="text-xs mt-1">Tap "Birth" to add a record</p>
              </div>
            ) : (
              births.map(birth => <BirthCard key={birth.id} birth={birth} />)
            )}
          </TabsContent>

          <TabsContent value="deaths" className="flex-1 overflow-y-auto m-0 p-4 space-y-3">
            {deathsLoading ? (
              <div className="space-y-3">
                {[1, 2].map(i => <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />)}
              </div>
            ) : deaths.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground" data-testid="empty-deaths">
                <Skull size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No deaths recorded yet</p>
                <p className="text-xs mt-1">Tap "Death" to add a record</p>
              </div>
            ) : (
              deaths.map(death => <DeathCard key={death.id} death={death} />)
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* ── Birth Dialog ── */}
      <Dialog open={showBirthForm} onOpenChange={setShowBirthForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record Birth</DialogTitle>
          </DialogHeader>
          <Form {...birthForm}>
            <form onSubmit={birthForm.handleSubmit(d => birthMutation.mutate(d))} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField control={birthForm.control} name="date" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Date</FormLabel>
                    <FormControl><Input type="date" {...field} data-testid="input-birth-date" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="species" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Species</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-birth-species">
                          <SelectValue placeholder="Select species" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SPECIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="damTag" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dam tag</FormLabel>
                    <FormControl>
                      <Input placeholder="UK0000..." {...field} value={field.value ?? ""} data-testid="input-dam-tag" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="sireTag" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sire tag</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional" {...field} value={field.value ?? ""} data-testid="input-sire-tag" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="totalBorn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total born</FormLabel>
                    <FormControl><Input type="number" min="1" {...field} data-testid="input-total-born" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="bornAlive" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Born alive</FormLabel>
                    <FormControl><Input type="number" min="0" {...field} data-testid="input-born-alive" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="stillborn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stillborn</FormLabel>
                    <FormControl><Input type="number" min="0" {...field} data-testid="input-stillborn" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="male" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Males</FormLabel>
                    <FormControl><Input type="number" min="0" {...field} data-testid="input-birth-male" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={birthForm.control} name="female" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Females</FormLabel>
                    <FormControl><Input type="number" min="0" {...field} data-testid="input-birth-female" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={birthForm.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="Optional notes..." {...field} value={field.value ?? ""} data-testid="textarea-birth-notes" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="flex gap-3 pt-1">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowBirthForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={birthMutation.isPending} data-testid="button-save-birth">
                  {birthMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* ── Death Dialog ── */}
      <Dialog open={showDeathForm} onOpenChange={setShowDeathForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record Death</DialogTitle>
          </DialogHeader>
          <Form {...deathForm}>
            <form onSubmit={deathForm.handleSubmit(d => deathMutation.mutate(d))} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <FormField control={deathForm.control} name="date" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Date of death</FormLabel>
                    <FormControl><Input type="date" {...field} data-testid="input-death-date" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={deathForm.control} name="species" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Species</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-death-species">
                          <SelectValue placeholder="Select species" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SPECIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* Link to existing animal */}
                {activeAnimals.length > 0 && (
                  <FormField control={deathForm.control} name="animalId" render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Link to animal (optional)</FormLabel>
                      <Select
                        onValueChange={(v) => {
                          const numVal = v === "" ? null : Number(v);
                          field.onChange(numVal);
                          const animal = activeAnimals.find(a => a.id === numVal);
                          if (animal) {
                            deathForm.setValue("tagNumber", animal.tagNumber ?? "");
                            deathForm.setValue("breed", animal.breed ?? "");
                            deathForm.setValue("sex", animal.sex ?? "");
                          }
                        }}
                        value={field.value ? String(field.value) : ""}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-death-animal">
                            <SelectValue placeholder="None" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
                          {activeAnimals.map(a => (
                            <SelectItem key={a.id} value={String(a.id)}>
                              {a.name ?? a.tagNumber ?? `Animal #${a.id}`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )} />
                )}

                <FormField control={deathForm.control} name="tagNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tag number</FormLabel>
                    <FormControl>
                      <Input placeholder="UK0000..." {...field} value={field.value ?? ""} data-testid="input-death-tag" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={deathForm.control} name="breed" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Breed</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional" {...field} value={field.value ?? ""} data-testid="input-death-breed" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={deathForm.control} name="sex" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sex</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger data-testid="select-death-sex">
                          <SelectValue placeholder="Unknown" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">Unknown</SelectItem>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={deathForm.control} name="cause" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Cause of death</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Natural causes, injury..." {...field} value={field.value ?? ""} data-testid="input-death-cause" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={deathForm.control} name="disposalMethod" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Disposal method</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
                      <FormControl>
                        <SelectTrigger data-testid="select-disposal-method">
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">Not specified</SelectItem>
                        {DISPOSAL_METHODS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={deathForm.control} name="vetAttended" render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormLabel className="mb-0">Vet attended</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-vet-attended" />
                  </FormControl>
                </FormItem>
              )} />

              <FormField control={deathForm.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea rows={2} placeholder="Optional notes..." {...field} value={field.value ?? ""} data-testid="textarea-death-notes" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="flex gap-3 pt-1">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowDeathForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={deathMutation.isPending} data-testid="button-save-death">
                  {deathMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
