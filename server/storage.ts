import { type Pony, type InsertPony } from "@shared/schema";

export interface IStorage {
  getPonies(): Promise<Pony[]>;
  getPony(id: number): Promise<Pony | undefined>;
  createPony(pony: InsertPony): Promise<Pony>;
  updatePony(id: number, updates: Partial<InsertPony>): Promise<Pony | undefined>;
}

export class MemoryStorage implements IStorage {
  private ponies: Map<number, Pony> = new Map();
  private nextId = 1;

  async getPonies(): Promise<Pony[]> {
    return Array.from(this.ponies.values());
  }

  async getPony(id: number): Promise<Pony | undefined> {
    return this.ponies.get(id);
  }

  async createPony(pony: InsertPony): Promise<Pony> {
    const newPony: Pony = {
      id: this.nextId++,
      name: pony.name,
      x: pony.x ?? 0,
      y: pony.y ?? 0,
      color: pony.color ?? "purple",
      gender: pony.gender ?? "female",
      accessory: pony.accessory ?? "none",
    };
    this.ponies.set(newPony.id, newPony);
    return newPony;
  }

  async updatePony(id: number, updates: Partial<InsertPony>): Promise<Pony | undefined> {
    const existing = this.ponies.get(id);
    if (!existing) {
      return undefined;
    }
    const updatedPony: Pony = {
      ...existing,
      ...(updates.name && { name: updates.name }),
      ...(updates.x !== undefined && { x: updates.x }),
      ...(updates.y !== undefined && { y: updates.y }),
      ...(updates.color && { color: updates.color }),
      ...(updates.gender && { gender: updates.gender }),
      ...(updates.accessory && { accessory: updates.accessory }),
    };
    this.ponies.set(id, updatedPony);
    return updatedPony;
  }
}

export const storage = new MemoryStorage();
