import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env";

export interface JwtPayload {
  userId: number;
  platformId: string;
  email: string;
}

const secret = new TextEncoder().encode(env.JWT_SECRET);

function parseExpiresIn(expiresIn: string): number {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60; // default 7 days

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case "s":
      return value;
    case "m":
      return value * 60;
    case "h":
      return value * 60 * 60;
    case "d":
      return value * 24 * 60 * 60;
    default:
      return 7 * 24 * 60 * 60;
  }
}

export async function signJwt(payload: JwtPayload): Promise<string> {
  const expiresInSeconds = parseExpiresIn(env.JWT_EXPIRES_IN);

  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + expiresInSeconds)
    .sign(secret);
}

export async function verifyJwt(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return {
      userId: payload.userId as number,
      platformId: payload.platformId as string,
      email: payload.email as string,
    };
  } catch {
    return null;
  }
}
