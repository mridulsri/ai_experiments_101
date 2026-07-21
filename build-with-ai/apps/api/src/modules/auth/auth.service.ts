import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { AppError } from "../../common/errors.js";
import { hashPassword, hashToken, newRefreshToken, verifyPassword } from "../../common/crypto.js";
import { env } from "../../config/env.js";
import type { LoginInput, LogoutInput, RefreshInput, SignupInput } from "./auth.schemas.js";
import { AuthRepository } from "./auth.repository.js";

export class AuthService {
  private readonly repo: AuthRepository;

  constructor(private readonly app: FastifyInstance) {
    this.repo = new AuthRepository(app.prisma);
  }

  async signup(input: SignupInput) {
    const existing = await this.repo.findUserByEmail(input.email);
    if (existing) {
      throw new AppError("Email is already registered", "EMAIL_IN_USE", 409);
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.repo.createUser({
      email: input.email,
      passwordHash,
      displayName: input.displayName
    });

    return { userId: user.id, email: user.email, displayName: user.displayName };
  }

  async login(input: LoginInput, context: { userAgent?: string; ipAddress?: string }) {
    const user = await this.repo.findUserByEmail(input.email);
    if (!user) {
      throw new AppError("Invalid credentials", "INVALID_CREDENTIALS", 401);
    }

    const isValid = await verifyPassword(user.passwordHash, input.password);
    if (!isValid) {
      throw new AppError("Invalid credentials", "INVALID_CREDENTIALS", 401);
    }

    const familyId = randomUUID();
    return this.issueSession(user.id, familyId, undefined, context);
  }

  async refresh(input: RefreshInput) {
    const currentHash = hashToken(input.refreshToken);
    const activeSession = await this.repo.findActiveSessionByTokenHash(currentHash);

    if (!activeSession) {
      throw new AppError("Invalid refresh token", "INVALID_REFRESH_TOKEN", 401);
    }

    await this.repo.revokeSessionById(activeSession.id);

    return this.issueSession(activeSession.userId, activeSession.familyId, activeSession.id, {
      userAgent: input.userAgent,
      ipAddress: input.ipAddress
    });
  }

  async logout(input: LogoutInput) {
    const tokenHash = hashToken(input.refreshToken);
    const activeSession = await this.repo.findActiveSessionByTokenHash(tokenHash);

    if (!activeSession) {
      return { success: true };
    }

    await this.repo.revokeSessionById(activeSession.id);
    return { success: true };
  }

  private async issueSession(
    userId: string,
    familyId: string,
    parentTokenId: string | undefined,
    context: { userAgent?: string; ipAddress?: string }
  ) {
    const memberships = await this.app.prisma.membership.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" }
    });

    const defaultMembership = memberships[0];

    const jti = randomUUID();
    const accessToken = await this.app.jwt.sign({
      sub: userId,
      householdId: defaultMembership?.householdId ?? "",
      role: defaultMembership?.role ?? "VIEWER",
      jti
    });

    const refreshToken = newRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);

    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

    await this.repo.createSessionToken({
      userId,
      tokenHash: refreshTokenHash,
      familyId,
      parentTokenId,
      expiresAt,
      userAgent: context.userAgent,
      ipAddress: context.ipAddress
    });

    return {
      accessToken,
      refreshToken,
      tokenType: "Bearer",
      expiresIn: env.ACCESS_TOKEN_TTL
    };
  }
}
