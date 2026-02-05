import type { Express } from "express";
import type { Server } from "http";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // This game is purely static - no API routes needed
  // The client files are served by static.ts in production
  // or vite in development
  return httpServer;
}
