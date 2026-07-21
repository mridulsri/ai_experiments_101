import Fastify from "fastify";
import { registerJwt } from "./plugins/jwt.js";
import { registerPrisma } from "./plugins/prisma.js";
import { registerSecurity } from "./plugins/security.js";
import { registerRoutes } from "./modules/index.js";

export const buildApp = () => {
  const app = Fastify({
    logger: true
  });

  app.register(registerSecurity);
  app.register(registerPrisma);
  app.register(registerJwt);
  app.register(registerRoutes, { prefix: "/api/v1" });

  return app;
};
