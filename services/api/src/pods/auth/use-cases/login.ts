import { eq, and } from "drizzle-orm";
import { db } from "../../../infrastructure/persistence/db";
import { users } from "../../user";
import { signJwt } from "../../../infrastructure/auth/jwt";
import type { LoginInput, AuthResponse } from "../auth.types";

export async function login(input: LoginInput): Promise<AuthResponse | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(
      and(eq(users.email, input.email), eq(users.platformId, input.platformId))
    )
    .limit(1);

  if (!user) {
    return null;
  }

  const isValidPassword = await Bun.password.verify(
    input.password,
    user.password
  );

  if (!isValidPassword) {
    return null;
  }

  const token = await signJwt({
    userId: user.id,
    platformId: user.platformId,
    email: user.email,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      platformId: user.platformId,
    },
  };
}
