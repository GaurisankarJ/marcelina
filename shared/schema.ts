import { z } from "zod";

export const ponySchema = z.object({
  id: z.number(),
  name: z.string(),
  x: z.number().default(0),
  y: z.number().default(0),
  color: z.string().default("purple"),
  gender: z.string().default("female"),
  accessory: z.string().default("none"),
});

export const insertPonySchema = z.object({
  name: z.string(),
  x: z.number().default(0),
  y: z.number().default(0),
  color: z.string().default("purple"),
  gender: z.string().default("female"),
  accessory: z.string().default("none"),
});

export type InsertPony = z.infer<typeof insertPonySchema>;
export type Pony = z.infer<typeof ponySchema>;
