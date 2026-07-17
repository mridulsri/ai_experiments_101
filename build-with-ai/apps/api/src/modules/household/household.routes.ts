import type { FastifyInstance } from "fastify";
import { toErrorResponse } from "../../common/errors.js";
import { createHouseholdSchema, inviteMemberSchema } from "./household.schemas.js";
import { HouseholdService } from "./household.service.js";

export const registerHouseholdRoutes = async (app: FastifyInstance) => {
  const service = new HouseholdService(app);

  app.get("/me", { preHandler: [app.authenticate] }, async (request, reply) => {
    try {
      const userId = request.auth?.sub;
      if (!userId) {
        return reply.code(401).send({ error: "UNAUTHORIZED", message: "Missing subject claim" });
      }

      const result = await service.getMyHouseholds(userId);
      return reply.send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });

  app.post("/", { preHandler: [app.authenticate] }, async (request, reply) => {
    try {
      const input = createHouseholdSchema.parse(request.body);
      const userId = request.auth?.sub;
      if (!userId) {
        return reply.code(401).send({ error: "UNAUTHORIZED", message: "Missing subject claim" });
      }

      const result = await service.createHousehold(input, userId);
      return reply.code(201).send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });

  app.post("/:householdId/invite", { preHandler: [app.authenticate] }, async (request, reply) => {
    try {
      const params = request.params as { householdId: string };
      const input = inviteMemberSchema.parse(request.body);
      const inviterUserId = request.auth?.sub;

      if (!inviterUserId) {
        return reply.code(401).send({ error: "UNAUTHORIZED", message: "Missing subject claim" });
      }

      const result = await service.inviteMember(params.householdId, input, inviterUserId);
      return reply.code(201).send(result);
    } catch (error) {
      const formatted = toErrorResponse(error);
      return reply.code(formatted.statusCode).send(formatted.payload);
    }
  });
};
