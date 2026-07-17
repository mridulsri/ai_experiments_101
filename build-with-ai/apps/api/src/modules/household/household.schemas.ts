import { z } from "zod";

export const createHouseholdSchema = z.object({
  name: z.string().min(2),
  currency: z.string().length(3),
  timezone: z.string().min(3)
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(["OWNER", "EDITOR", "VIEWER"])
});

export type CreateHouseholdInput = z.infer<typeof createHouseholdSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
