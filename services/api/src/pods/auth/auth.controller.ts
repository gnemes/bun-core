import Elysia, { t } from "elysia";
import { login } from "./use-cases/login";
import { register } from "./use-cases/register";

export const authController = new Elysia({ prefix: "/auth" })
  .post(
    "/login",
    async ({ body, set }) => {
      const result = await login(body);

      if (!result) {
        set.status = 401;
        return { error: "Invalid credentials" };
      }

      return result;
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 1 }),
        platformId: t.String({ minLength: 1 }),
      }),
    }
  )
  .post(
    "/register",
    async ({ body, set }) => {
      const result = await register(body);

      if (!result) {
        set.status = 409;
        return { error: "User already exists" };
      }

      set.status = 201;
      return result;
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String({ minLength: 8 }),
        firstName: t.String({ minLength: 1 }),
        lastName: t.String({ minLength: 1 }),
        platformId: t.String({ minLength: 1 }),
      }),
    }
  );
