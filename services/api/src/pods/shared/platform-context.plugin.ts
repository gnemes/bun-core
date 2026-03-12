import Elysia from "elysia";

export const platformContext = new Elysia({ name: "platform-context" })
  .derive(({ headers }) => ({
    platformId: headers["x-go5-platform-id"] ?? null,
    userId: headers["x-go5-user-id"] ?? null,
  }))
  .as("plugin");
