import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import {
  insertAnimalSchema, insertFieldSchema, insertMovementSchema,
  insertMedicineSchema, insertDeathSchema, insertBirthSchema,
} from "@shared/schema";

export async function registerRoutes(httpServer: Server, app: Express) {

  // ── Animals ──────────────────────────────────────────────
  app.get("/api/animals", async (_req, res) => { try { res.json(await storage.getAllAnimals()); } catch(e) { res.status(500).json({ error: String(e) }); } });
  app.get("/api/animals/:id", async (req, res) => {
    try {
      const a = await storage.getAnimal(Number(req.params.id));
      if (!a) return res.status(404).json({ error: "Not found" });
      res.json(a);
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.post("/api/animals", async (req, res) => {
    try {
      const p = insertAnimalSchema.safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      res.status(201).json(await storage.createAnimal(p.data));
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.patch("/api/animals/:id", async (req, res) => {
    try {
      const p = insertAnimalSchema.partial().safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      const u = await storage.updateAnimal(Number(req.params.id), p.data);
      if (!u) return res.status(404).json({ error: "Not found" });
      res.json(u);
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.delete("/api/animals/:id", async (req, res) => {
    try { await storage.deleteAnimal(Number(req.params.id)); res.status(204).end(); }
    catch(e) { res.status(500).json({ error: String(e) }); }
  });

  // ── Fields ───────────────────────────────────────────────
  app.get("/api/fields", async (_req, res) => { try { res.json(await storage.getAllFields()); } catch(e) { res.status(500).json({ error: String(e) }); } });
  app.post("/api/fields", async (req, res) => {
    try {
      const p = insertFieldSchema.safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      res.status(201).json(await storage.createField(p.data));
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.patch("/api/fields/:id", async (req, res) => {
    try {
      const p = insertFieldSchema.partial().safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      const u = await storage.updateField(Number(req.params.id), p.data);
      if (!u) return res.status(404).json({ error: "Not found" });
      res.json(u);
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.delete("/api/fields/:id", async (req, res) => {
    try { await storage.deleteField(Number(req.params.id)); res.status(204).end(); }
    catch(e) { res.status(500).json({ error: String(e) }); }
  });

  // ── Movements ────────────────────────────────────────────
  app.get("/api/movements", async (_req, res) => { try { res.json(await storage.getAllMovements()); } catch(e) { res.status(500).json({ error: String(e) }); } });
  app.post("/api/movements", async (req, res) => {
    try {
      const p = insertMovementSchema.safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      res.status(201).json(await storage.createMovement(p.data));
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.patch("/api/movements/:id", async (req, res) => {
    try {
      const p = insertMovementSchema.partial().safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      const u = await storage.updateMovement(Number(req.params.id), p.data);
      if (!u) return res.status(404).json({ error: "Not found" });
      res.json(u);
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.delete("/api/movements/:id", async (req, res) => {
    try { await storage.deleteMovement(Number(req.params.id)); res.status(204).end(); }
    catch(e) { res.status(500).json({ error: String(e) }); }
  });

  // ── Medicines ────────────────────────────────────────────
  app.get("/api/medicines", async (_req, res) => { try { res.json(await storage.getAllMedicines()); } catch(e) { res.status(500).json({ error: String(e) }); } });
  app.post("/api/medicines", async (req, res) => {
    try {
      const p = insertMedicineSchema.safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      res.status(201).json(await storage.createMedicine(p.data));
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.patch("/api/medicines/:id", async (req, res) => {
    try {
      const p = insertMedicineSchema.partial().safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      const u = await storage.updateMedicine(Number(req.params.id), p.data);
      if (!u) return res.status(404).json({ error: "Not found" });
      res.json(u);
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.delete("/api/medicines/:id", async (req, res) => {
    try { await storage.deleteMedicine(Number(req.params.id)); res.status(204).end(); }
    catch(e) { res.status(500).json({ error: String(e) }); }
  });

  // ── Deaths ───────────────────────────────────────────────
  app.get("/api/deaths", async (_req, res) => { try { res.json(await storage.getAllDeaths()); } catch(e) { res.status(500).json({ error: String(e) }); } });
  app.post("/api/deaths", async (req, res) => {
    try {
      const p = insertDeathSchema.safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      res.status(201).json(await storage.createDeath(p.data));
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.delete("/api/deaths/:id", async (req, res) => {
    try { await storage.deleteDeath(Number(req.params.id)); res.status(204).end(); }
    catch(e) { res.status(500).json({ error: String(e) }); }
  });

  // ── Births ───────────────────────────────────────────────
  app.get("/api/births", async (_req, res) => { try { res.json(await storage.getAllBirths()); } catch(e) { res.status(500).json({ error: String(e) }); } });
  app.post("/api/births", async (req, res) => {
    try {
      const p = insertBirthSchema.safeParse(req.body);
      if (!p.success) return res.status(400).json({ error: p.error });
      res.status(201).json(await storage.createBirth(p.data));
    } catch(e) { res.status(500).json({ error: String(e) }); }
  });
  app.delete("/api/births/:id", async (req, res) => {
    try { await storage.deleteBirth(Number(req.params.id)); res.status(204).end(); }
    catch(e) { res.status(500).json({ error: String(e) }); }
  });
}
