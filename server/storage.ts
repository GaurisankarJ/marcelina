import { db } from "./db";
import { ponies, type Pony, type InsertPony } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getPonies(): Promise<Pony[]>;
  getPony(id: number): Promise<Pony | undefined>;
  createPony(pony: InsertPony): Promise<Pony>;
  updatePony(id: number, updates: Partial<InsertPony>): Promise<Pony | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getPonies(): Promise<Pony[]> {
    return await db.select().from(ponies);
  }

  async getPony(id: number): Promise<Pony | undefined> {
    const [pony] = await db.select().from(ponies).where(eq(ponies.id, id));
    return pony;
  }

  async createPony(pony: InsertPony): Promise<Pony> {
    const [newPony] = await db.insert(ponies).values(pony).returning();
    return newPony;
  }

  async updatePony(id: number, updates: Partial<InsertPony>): Promise<Pony | undefined> {
    const [updatedPony] = await db
      .update(ponies)
      .set(updates)
      .where(eq(ponies.id, id))
      .returning();
    return updatedPony;
  }
}

export const storage = new DatabaseStorage();
