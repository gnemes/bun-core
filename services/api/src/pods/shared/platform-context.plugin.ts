import Elysia from "elysia";
import { verifyJwt } from "../../infrastructure/auth/jwt";

export const authPlugin = new Elysia({ name: "auth" })
  .resolve(async ({ headers, set }) => {
    const authHeader = headers["authorization"];

    if (!authHeader?.startsWith("Bearer ")) {
      set.status = 401;
      throw new Error("Missing or invalid Authorization header");
    }

    const token = authHeader.slice(7);
    const payload = await verifyJwt(token);

    if (!payload) {
      set.status = 401;
      throw new Error("Invalid or expired token");
    }

    return {
      userId: payload.userId,
      platformId: payload.platformId,
      email: payload.email,
    };
  })
  .as("scoped");
