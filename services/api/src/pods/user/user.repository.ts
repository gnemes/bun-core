import { eq, and, sql, count } from "drizzle-orm";
import { db } from "../../infrastructure/persistence/db";
import { users } from ".";
import type { ListUsersInput } from "./use-cases/list-users";

export async function findMany(params: ListUsersInput & { page: number; limit: number }) {
  const offset = (params.page - 1) * params.limit;

  const conditions = [eq(users.platformId, params.platformId)];

  const where = and(...conditions);

  const [items, [total]] = await Promise.all([
    db
      .select()
      .from(users)
      .where(where)
      .limit(params.limit)
      .offset(offset)
      .orderBy(sql`${users.createdAt} DESC`),
    db.select({ count: count() }).from(users).where(where),
  ]);

  return { items, total: total.count };
}

export async function insert(data: {
  platformId: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) {
  const [result] = await db.insert(users).values(data).returning({ id: users.id });
  return findById(result.id, data.platformId);
}

export async function findById(id: number, platformId: string) {
  const [item] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), eq(users.platformId, platformId)))
    .limit(1);

  return item ?? null;
}
