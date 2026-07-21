import type { PrismaClient } from "@prisma/client";

export class AuthRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findUserById(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId } });
  }

  createUser(data: { email: string; passwordHash: string; displayName: string }) {
    return this.prisma.user.create({ data });
  }

  createSessionToken(data: {
    userId: string;
    tokenHash: string;
    familyId: string;
    parentTokenId?: string;
    expiresAt: Date;
    userAgent?: string;
    ipAddress?: string;
  }) {
    return this.prisma.sessionToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        familyId: data.familyId,
        parentTokenId: data.parentTokenId,
        expiresAt: data.expiresAt,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress
      }
    });
  }

  findActiveSessionByTokenHash(tokenHash: string) {
    return this.prisma.sessionToken.findFirst({
      where: {
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() }
      }
    });
  }

  revokeSessionById(sessionId: string) {
    return this.prisma.sessionToken.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() }
    });
  }

  revokeTokenFamily(familyId: string): Promise<{ count: number }> {
    return this.prisma.sessionToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }
}
