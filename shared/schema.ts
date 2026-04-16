import { pgTable, text, integer, real, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ── Animals ───────────────────────────────────────────────
export const animals = pgTable("animals", {
  id: serial("id").primaryKey(),
  name: text("name"),
  species: text("species").notNull(), // Pig | Sheep | Goat
  breed: text("breed"),
  sex: text("sex"), // Male | Female
  tagNumber: text("tag_number"),
  uniqueNumber: text("unique_number"),
  dob: text("dob"),
  status: text("status").notNull().default("Active"), // Active | Departed | Deceased | Lost
  currentLocation: text("current_location"),
  mumsTag: text("mums_tag"),
  imageUrl: text("image_url"),
  notes: text("notes"),
  reasonForArrival: text("reason_for_arrival"), // Born | Bought
});

export const insertAnimalSchema = createInsertSchema(animals).omit({ id: true });
export type InsertAnimal = z.infer<typeof insertAnimalSchema>;
export type Animal = typeof animals.$inferSelect;

// ── Fields ────────────────────────────────────────────────
export const fields = pgTable("fields", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sizeHectares: real("size_hectares"),
  notes: text("notes"),
});

export const insertFieldSchema = createInsertSchema(fields).omit({ id: true });
export type InsertField = z.infer<typeof insertFieldSchema>;
export type Field = typeof fields.$inferSelect;

// ── Movements ─────────────────────────────────────────────
export const movements = pgTable("movements", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  direction: text("direction").notNull(),            // ON | OFF
  species: text("species").notNull(),
  count: integer("count").notNull(),
  animalIds: text("animal_ids"),
  tagNumbers: text("tag_numbers"),
  fromCph: text("from_cph"),
  fromAddress: text("from_address"),
  toCph: text("to_cph"),
  toAddress: text("to_address"),
  purpose: text("purpose"),
  haulierName: text("haulier_name"),
  vehicleReg: text("vehicle_reg"),
  eamlReference: text("eaml_reference"),
  standstillUntil: text("standstill_until"),
  notes: text("notes"),
});

export const insertMovementSchema = createInsertSchema(movements).omit({ id: true });
export type InsertMovement = z.infer<typeof insertMovementSchema>;
export type Movement = typeof movements.$inferSelect;

// ── Medicine / Treatments ─────────────────────────────────
export const medicines = pgTable("medicines", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  animalIds: text("animal_ids"),
  animalDescription: text("animal_description"),
  species: text("species"),
  productName: text("product_name").notNull(),
  batchNumber: text("batch_number"),
  dose: text("dose"),
  route: text("route"),
  treatmentDays: integer("treatment_days"),
  withdrawalMeat: integer("withdrawal_meat"),
  withdrawalMilk: integer("withdrawal_milk"),
  withdrawalEnd: text("withdrawal_end"),
  vetName: text("vet_name"),
  prescriptionRef: text("prescription_ref"),
  notes: text("notes"),
});

export const insertMedicineSchema = createInsertSchema(medicines).omit({ id: true });
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;
export type Medicine = typeof medicines.$inferSelect;

// ── Deaths ────────────────────────────────────────────────
export const deaths = pgTable("deaths", {
  id: serial("id").primaryKey(),
  animalId: integer("animal_id"),
  date: text("date").notNull(),
  tagNumber: text("tag_number"),
  species: text("species").notNull(),
  breed: text("breed"),
  sex: text("sex"),
  cause: text("cause"),
  disposalMethod: text("disposal_method"),
  vetAttended: integer("vet_attended").default(0),
  notes: text("notes"),
});

export const insertDeathSchema = createInsertSchema(deaths).omit({ id: true });
export type InsertDeath = z.infer<typeof insertDeathSchema>;
export type Death = typeof deaths.$inferSelect;

// ── Births ─────────────────────────────────────────────────
export const births = pgTable("births", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  species: text("species").notNull(),
  damId: integer("dam_id"),
  damTag: text("dam_tag"),
  sireTag: text("sire_tag"),
  totalBorn: integer("total_born").notNull(),
  bornAlive: integer("born_alive"),
  stillborn: integer("stillborn").default(0),
  male: integer("male").default(0),
  female: integer("female").default(0),
  notes: text("notes"),
});

export const insertBirthSchema = createInsertSchema(births).omit({ id: true });
export type InsertBirth = z.infer<typeof insertBirthSchema>;
export type Birth = typeof births.$inferSelect;
