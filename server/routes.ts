import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertPonySchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // GET /api/ponies - List all ponies
  app.get(api.ponies.list.path, async (_req, res) => {
    try {
      const ponies = await storage.getPonies();
      res.json(ponies);
    } catch (error) {
      console.error("Error fetching ponies:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // GET /api/ponies/:id - Get a specific pony
  app.get(api.ponies.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid pony ID" });
      }
      const pony = await storage.getPony(id);
      if (!pony) {
        return res.status(404).json({ message: "Pony not found" });
      }
      res.json(pony);
    } catch (error) {
      console.error("Error fetching pony:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // POST /api/ponies - Create a new pony
  app.post(api.ponies.create.path, async (req, res) => {
    try {
      const parsed = insertPonySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid pony data", errors: parsed.error.errors });
      }
      const pony = await storage.createPony(parsed.data);
      res.status(201).json(pony);
    } catch (error) {
      console.error("Error creating pony:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // PATCH /api/ponies/:id - Update a pony
  app.patch(api.ponies.update.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid pony ID" });
      }
      const parsed = insertPonySchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid update data", errors: parsed.error.errors });
      }
      const pony = await storage.updatePony(id, parsed.data);
      if (!pony) {
        return res.status(404).json({ message: "Pony not found" });
      }
      res.json(pony);
    } catch (error) {
      console.error("Error updating pony:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
