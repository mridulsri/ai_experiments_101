import type { FastifyInstance } from "fastify";
import { registerAuthRoutes } from "./auth/auth.routes.js";
import { registerHealthRoutes } from "./health/health.routes.js";
import { registerHouseholdRoutes } from "./household/household.routes.js";

export const registerRoutes = async (app: FastifyInstance) => {
  await app.register(registerHealthRoutes, { prefix: "/health" });
  await app.register(registerAuthRoutes, { prefix: "/auth" });
  await app.register(registerHouseholdRoutes, { prefix: "/households" });
};
