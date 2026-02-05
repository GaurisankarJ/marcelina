import { z } from "zod";
import { insertPonySchema, ponySchema } from "./schema";

export const api = {
  ponies: {
    list: {
      method: "GET" as const,
      path: "/api/ponies",
      responses: {
        200: z.array(ponySchema),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/ponies/:id",
      responses: {
        200: ponySchema,
        404: z.object({ message: z.string() }),
      },
    },
    update: {
      method: "PATCH" as const,
      path: "/api/ponies/:id",
      input: insertPonySchema.partial(),
      responses: {
        200: ponySchema,
        404: z.object({ message: z.string() }),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/ponies",
      input: insertPonySchema,
      responses: {
        201: ponySchema,
      },
    },
  },
};
