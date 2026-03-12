import { eq, and } from "drizzle-orm";
import { db } from "../../../infrastructure/persistence/db";
import { users } from "../../user";
import { signJwt } from "../../../infrastructure/auth/jwt";
import type { RegisterInput, AuthResponse } from "../auth.types";

export async function register(
  input: RegisterInput
): Promise<AuthResponse | null> {
  // Check if user already exists
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(eq(users.email, input.email), eq(users.platformId, input.platformId))
    )
    .limit(1);

  if (existing) {
    return null;
  }

  const hashedPassword = await Bun.password.hash(input.password);

  const [newUser] = await db
    .insert(users)
    .values({
      email: input.email,
      password: hashedPassword,
      firstName: input.firstName,
      lastName: input.lastName,
      platformId: input.platformId,
    })
    .returning();

  const token = await signJwt({
    userId: newUser.id,
    platformId: newUser.platformId,
    email: newUser.email,
  });

  return {
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      platformId: newUser.platformId,
    },
  };
}
