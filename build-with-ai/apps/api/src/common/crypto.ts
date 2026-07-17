import argon2 from "argon2";
import { createHash, randomBytes } from "node:crypto";

export const hashPassword = async (plainPassword: string): Promise<string> => {
  return argon2.hash(plainPassword, { type: argon2.argon2id });
};

export const verifyPassword = async (hash: string, plainPassword: string): Promise<boolean> => {
  return argon2.verify(hash, plainPassword);
};

export const newRefreshToken = (): string => {
  return randomBytes(48).toString("hex");
};

export const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
