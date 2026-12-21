import { db } from "@/db";
import { Prisma, User } from "@prisma/client";

/**
 * Server-only user lookups. These deliberately do NOT live in a "use server"
 * file: every export there becomes a publicly callable endpoint, which would
 * let anyone fetch user records without signing in.
 */

const SAFE_FIELDS = {
  id: true,
  email: true,
  name: true,
  image: true,
  role: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
  gender: true,
  phone: true,
} satisfies Prisma.UserSelect;

export type SafeUser = Prisma.UserGetPayload<{ select: typeof SAFE_FIELDS }>;

/** User record without the password hash — safe to hand to components. */
export const getUserById = async (id: string): Promise<SafeUser | null> => {
  try {
    return await db.user.findUnique({ where: { id }, select: SAFE_FIELDS });
  } catch (error) {
    console.error("Error fetching user:", error);
    return null;
  }
};

/** Includes the password hash; only for credential checks and sign-up. */
export const getUserWithPasswordByEmail = async (
  email: string,
): Promise<User | null> =>
  db.user.findUnique({ where: { email: email.toLowerCase() } });
