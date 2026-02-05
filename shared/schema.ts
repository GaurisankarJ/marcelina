import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const ponies = pgTable("ponies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  x: integer("x").notNull().default(0),
  y: integer("y").notNull().default(0),
  color: text("color").notNull().default("purple"),
  gender: text("gender").notNull().default("female"),
  accessory: text("accessory").notNull().default("none"),
});

export const insertPonySchema = createInsertSchema(ponies).pick({
  name: true,
  x: true,
  y: true,
  color: true,
  gender: true,
  accessory: true,
});

export type InsertPony = z.infer<typeof insertPonySchema>;
export type Pony = typeof ponies.$inferSelect;
