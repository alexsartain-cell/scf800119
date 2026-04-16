import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq, desc } from "drizzle-orm";
import {
  animals, fields, movements, medicines, deaths, births,
  type Animal, type InsertAnimal,
  type Field, type InsertField,
  type Movement, type InsertMovement,
  type Medicine, type InsertMedicine,
  type Death, type InsertDeath,
  type Birth, type InsertBirth,
} from "@shared/schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
});

const db = drizzle(pool);

// Create tables if they don't exist
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS animals (
      id SERIAL PRIMARY KEY,
      name TEXT, species TEXT NOT NULL, breed TEXT, sex TEXT,
      tag_number TEXT, unique_number TEXT, dob TEXT,
      status TEXT NOT NULL DEFAULT 'Active',
      current_location TEXT, mums_tag TEXT, image_url TEXT,
      notes TEXT, reason_for_arrival TEXT
    );
    CREATE TABLE IF NOT EXISTS fields (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL, size_hectares REAL, notes TEXT
    );
    CREATE TABLE IF NOT EXISTS movements (
      id SERIAL PRIMARY KEY,
      date TEXT NOT NULL, direction TEXT NOT NULL, species TEXT NOT NULL,
      count INTEGER NOT NULL, animal_ids TEXT, tag_numbers TEXT,
      from_cph TEXT, from_address TEXT, to_cph TEXT, to_address TEXT,
      purpose TEXT, haulier_name TEXT, vehicle_reg TEXT,
      eaml_reference TEXT, standstill_until TEXT, notes TEXT
    );
    CREATE TABLE IF NOT EXISTS medicines (
      id SERIAL PRIMARY KEY,
      date TEXT NOT NULL, animal_ids TEXT, animal_description TEXT,
      species TEXT, product_name TEXT NOT NULL, batch_number TEXT,
      dose TEXT, route TEXT, treatment_days INTEGER,
      withdrawal_meat INTEGER, withdrawal_milk INTEGER,
      withdrawal_end TEXT, vet_name TEXT, prescription_ref TEXT, notes TEXT
    );
    CREATE TABLE IF NOT EXISTS deaths (
      id SERIAL PRIMARY KEY,
      animal_id INTEGER, date TEXT NOT NULL, tag_number TEXT,
      species TEXT NOT NULL, breed TEXT, sex TEXT,
      cause TEXT, disposal_method TEXT, vet_attended INTEGER DEFAULT 0, notes TEXT
    );
    CREATE TABLE IF NOT EXISTS births (
      id SERIAL PRIMARY KEY,
      date TEXT NOT NULL, species TEXT NOT NULL, dam_id INTEGER,
      dam_tag TEXT, sire_tag TEXT, total_born INTEGER NOT NULL,
      born_alive INTEGER, stillborn INTEGER DEFAULT 0,
      male INTEGER DEFAULT 0, female INTEGER DEFAULT 0, notes TEXT
    );
  `);
  console.log("[db] Tables ready");
}

initDb().catch(err => console.error("[db] Init error:", err));

export interface IStorage {
  // Animals
  getAllAnimals(): Promise<Animal[]>;
  getAnimal(id: number): Promise<Animal | undefined>;
  createAnimal(data: InsertAnimal): Promise<Animal>;
  updateAnimal(id: number, data: Partial<InsertAnimal>): Promise<Animal | undefined>;
  deleteAnimal(id: number): Promise<void>;
  // Fields
  getAllFields(): Promise<Field[]>;
  createField(data: InsertField): Promise<Field>;
  updateField(id: number, data: Partial<InsertField>): Promise<Field | undefined>;
  deleteField(id: number): Promise<void>;
  // Movements
  getAllMovements(): Promise<Movement[]>;
  createMovement(data: InsertMovement): Promise<Movement>;
  updateMovement(id: number, data: Partial<InsertMovement>): Promise<Movement | undefined>;
  deleteMovement(id: number): Promise<void>;
  // Medicines
  getAllMedicines(): Promise<Medicine[]>;
  createMedicine(data: InsertMedicine): Promise<Medicine>;
  updateMedicine(id: number, data: Partial<InsertMedicine>): Promise<Medicine | undefined>;
  deleteMedicine(id: number): Promise<void>;
  // Deaths
  getAllDeaths(): Promise<Death[]>;
  createDeath(data: InsertDeath): Promise<Death>;
  deleteDeath(id: number): Promise<void>;
  // Births
  getAllBirths(): Promise<Birth[]>;
  createBirth(data: InsertBirth): Promise<Birth>;
  deleteBirth(id: number): Promise<void>;
}

export const storage: IStorage = {
  getAllAnimals: () => db.select().from(animals),
  getAnimal: (id) => db.select().from(animals).where(eq(animals.id, id)).then(r => r[0]),
  createAnimal: (data) => db.insert(animals).values(data).returning().then(r => r[0]),
  updateAnimal: (id, data) => db.update(animals).set(data).where(eq(animals.id, id)).returning().then(r => r[0]),
  deleteAnimal: async (id) => { await db.delete(animals).where(eq(animals.id, id)); },

  getAllFields: () => db.select().from(fields),
  createField: (data) => db.insert(fields).values(data).returning().then(r => r[0]),
  updateField: (id, data) => db.update(fields).set(data).where(eq(fields.id, id)).returning().then(r => r[0]),
  deleteField: async (id) => { await db.delete(fields).where(eq(fields.id, id)); },

  getAllMovements: () => db.select().from(movements).orderBy(desc(movements.date)),
  createMovement: (data) => db.insert(movements).values(data).returning().then(r => r[0]),
  updateMovement: (id, data) => db.update(movements).set(data).where(eq(movements.id, id)).returning().then(r => r[0]),
  deleteMovement: async (id) => { await db.delete(movements).where(eq(movements.id, id)); },

  getAllMedicines: () => db.select().from(medicines).orderBy(desc(medicines.date)),
  createMedicine: (data) => db.insert(medicines).values(data).returning().then(r => r[0]),
  updateMedicine: (id, data) => db.update(medicines).set(data).where(eq(medicines.id, id)).returning().then(r => r[0]),
  deleteMedicine: async (id) => { await db.delete(medicines).where(eq(medicines.id, id)); },

  getAllDeaths: () => db.select().from(deaths).orderBy(desc(deaths.date)),
  createDeath: (data) => db.insert(deaths).values(data).returning().then(r => r[0]),
  deleteDeath: async (id) => { await db.delete(deaths).where(eq(deaths.id, id)); },

  getAllBirths: () => db.select().from(births).orderBy(desc(births.date)),
  createBirth: (data) => db.insert(births).values(data).returning().then(r => r[0]),
  deleteBirth: async (id) => { await db.delete(births).where(eq(births.id, id)); },
};
