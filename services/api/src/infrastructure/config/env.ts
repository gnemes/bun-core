export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3001),
  DB_HOST: process.env.DB_HOST ?? "core-db",
  DB_PORT: Number(process.env.DB_PORT ?? 5432),
  DB_USER: process.env.DB_USER ?? "core",
  DB_PASSWORD: process.env.DB_PASSWORD ?? "core",
  DB_NAME: process.env.DB_NAME ?? "core",
  JWT_SECRET: process.env.JWT_SECRET ?? "change-me-in-production",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "7d",
  LOG_LEVEL: process.env.LOG_LEVEL ?? "info",
} as const;
