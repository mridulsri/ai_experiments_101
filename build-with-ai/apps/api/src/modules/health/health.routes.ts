import type { FastifyInstance } from "fastify";

export const registerHealthRoutes = async (app: FastifyInstance) => {
  app.get("/", async () => {
    return {
      status: "ok",
      service: "family-expenses-api",
      timestamp: new Date().toISOString()
    };
  });
};
