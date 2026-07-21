import type { FastifyInstance } from "fastify";
import { toErrorResponse } from "../../common/errors.js";
import { AuthService } from "./auth.service.js";
import { loginSchema, logoutSchema, refreshSchema, signupSchema } from "./auth.schemas.js";

export const registerAuthRoutes = async (app: FastifyInstance) => {
  const service = new AuthService(app);

  app.post("/signup", async (request, reply) => {
    try {
      const input = signupSchema.parse(request.body);
      const result = await service.signup(input);
      return reply.code(201).send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });

  app.post("/login", async (request, reply) => {
    try {
      const input = loginSchema.parse(request.body);
      const result = await service.login(input, {
        userAgent: request.headers["user-agent"],
        ipAddress: request.ip
      });
      return reply.send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });

  app.post("/refresh", async (request, reply) => {
    try {
      const input = refreshSchema.parse(request.body);
      const result = await service.refresh(input);
      return reply.send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });

  app.post("/logout", async (request, reply) => {
    try {
      const input = logoutSchema.parse(request.body);
      const result = await service.logout(input);
      return reply.send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });
};
