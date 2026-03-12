import { pgTable, varchar } from "drizzle-orm/pg-core";
import type { InferSelectModel, InferInsertModel } from "drizzle-orm";

export const platform = pgTable("platform", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: varchar("name", { length: 500 }).notNull(),
});

export type Platform = InferSelectModel<typeof platform>;
export type NewPlatform = InferInsertModel<typeof platform>;
