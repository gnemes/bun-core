export const env = {
  DB_HOST: process.env.DB_HOST ?? "core-db",
  DB_PORT: Number(process.env.DB_PORT ?? 5432),
  DB_USER: process.env.DB_USER ?? "core",
  DB_PASSWORD: process.env.DB_PASSWORD ?? "core",
  DB_NAME: process.env.DB_NAME ?? "core",
  PORT: Number(process.env.PORT ?? 3001),
} as const;
