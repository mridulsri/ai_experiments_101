import type { Prisma, PrismaClient } from "@prisma/client";

export class HouseholdRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createHouseholdWithOwner(data: {
    name: string;
    currency: string;
    timezone: string;
    ownerUserId: string;
  }) {
    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const household = await tx.household.create({
        data: {
          name: data.name,
          currency: data.currency.toUpperCase(),
          timezone: data.timezone
        }
      });

      const membership = await tx.membership.create({
        data: {
          userId: data.ownerUserId,
          householdId: household.id,
          role: "OWNER"
        }
      });

      return { household, membership };
    });
  }

  findMembership(userId: string, householdId: string) {
    return this.prisma.membership.findFirst({
      where: { userId, householdId }
    });
  }

  async inviteMember(data: { householdId: string; email: string; role: "OWNER" | "EDITOR" | "VIEWER" }) {
    const user = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (!user) {
      return null;
    }

    return this.prisma.membership.upsert({
      where: {
        userId_householdId: {
          userId: user.id,
          householdId: data.householdId
        }
      },
      update: { role: data.role },
      create: {
        userId: user.id,
        householdId: data.householdId,
        role: data.role
      }
    });
  }

  listUserMemberships(userId: string) {
    return this.prisma.membership.findMany({
      where: { userId },
      include: { household: true },
      orderBy: { createdAt: "asc" }
    });
  }
}
