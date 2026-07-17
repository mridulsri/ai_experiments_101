import fastifyJwt from "@fastify/jwt";
import fp from "fastify-plugin";
import type { FastifyReply, FastifyRequest } from "fastify";
import { env } from "../config/env.js";

export interface AccessTokenClaims {
  sub: string;
  householdId: string;
  role: "OWNER" | "EDITOR" | "VIEWER";
  jti: string;
}

declare module "fastify" {
  interface FastifyRequest {
    auth?: AccessTokenClaims;
  }

  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

const jwtPlugin = async (app: import("fastify").FastifyInstance) => {
  await app.register(fastifyJwt as any, {
    secret: {
      private: Buffer.from(env.JWT_PRIVATE_KEY, "base64").toString("utf-8"),
      public: Buffer.from(env.JWT_PUBLIC_KEY, "base64").toString("utf-8")
    },
    sign: {
      algorithm: "RS256",
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
      expiresIn: env.ACCESS_TOKEN_TTL
    },
    verify: {
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE
    }
  });

  app.decorate("authenticate", async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const payload = await request.jwtVerify<AccessTokenClaims>();
      request.auth = payload;
    } catch {
      reply.code(401).send({ error: "UNAUTHORIZED", message: "Invalid token" });
    }
  });
};

export const registerJwt = fp(jwtPlugin);
