import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import type { FastifyInstance } from "fastify";

export const registerSecurity = async (app: FastifyInstance) => {
  await app.register(helmet, {
    global: true
  });

  await app.register(cors, {
    origin: true,
    credentials: true
  });
};
