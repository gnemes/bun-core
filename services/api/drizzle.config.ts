import { defineConfig } from "drizzle-kit";
import { env } from "./src/infrastructure/config/env";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/pods/*/index.ts",
  out: "./src/infrastructure/persistence/migrations",
  dbCredentials: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
  },
});
