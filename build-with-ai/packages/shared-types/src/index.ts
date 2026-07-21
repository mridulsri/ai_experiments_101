export type AuthRole = "OWNER" | "EDITOR" | "VIEWER";

export interface AccessTokenClaims {
  sub: string;
  householdId: string;
  role: AuthRole;
  jti: string;
}
