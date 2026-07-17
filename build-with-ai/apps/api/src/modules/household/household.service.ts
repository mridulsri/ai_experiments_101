import type { FastifyInstance } from "fastify";
import { AppError } from "../../common/errors.js";
import type { CreateHouseholdInput, InviteMemberInput } from "./household.schemas.js";
import { HouseholdRepository } from "./household.repository.js";

export class HouseholdService {
  private readonly repo: HouseholdRepository;

  constructor(private readonly app: FastifyInstance) {
    this.repo = new HouseholdRepository(app.prisma);
  }

  async createHousehold(input: CreateHouseholdInput, userId: string) {
    return this.repo.createHouseholdWithOwner({
      name: input.name,
      currency: input.currency,
      timezone: input.timezone,
      ownerUserId: userId
    });
  }

  async inviteMember(householdId: string, input: InviteMemberInput, inviterUserId: string) {
    const membership = await this.repo.findMembership(inviterUserId, householdId);

    if (!membership || (membership.role !== "OWNER" && membership.role !== "EDITOR")) {
      throw new AppError("Forbidden", "FORBIDDEN", 403);
    }

    const invitedMembership = await this.repo.inviteMember({
      householdId,
      email: input.email,
      role: input.role
    });

    if (!invitedMembership) {
      throw new AppError("User not found", "USER_NOT_FOUND", 404);
    }

    return invitedMembership;
  }

  async getMyHouseholds(userId: string) {
    const memberships: Array<{
      id: string;
      role: "OWNER" | "EDITOR" | "VIEWER";
      household: {
        id: string;
        name: string;
        currency: string;
        timezone: string;
      };
    }> = await this.repo.listUserMemberships(userId);
    return {
      memberships: memberships.map((membership) => ({
        membershipId: membership.id,
        role: membership.role,
        household: {
          id: membership.household.id,
          name: membership.household.name,
          currency: membership.household.currency,
          timezone: membership.household.timezone
        }
      }))
    };
  }
}
