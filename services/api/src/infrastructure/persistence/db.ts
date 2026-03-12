import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../config/env";
import * as userSchema from "../../pods/user";
import * as platformSchema from "../../pods/platform";

const schema = { ...userSchema, ...platformSchema };

const queryClient = postgres({
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  max: 10,
});

export const db = drizzle(queryClient, { schema });
