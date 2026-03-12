import { eq } from "drizzle-orm";
import { db } from "../../infrastructure/persistence/db";
import { platform } from ".";
import type { NewPlatform } from ".";

export async function upsert(data: NewPlatform): Promise<void> {
  await db
    .insert(platform)
    .values(data)
    .onConflictDoUpdate({ target: platform.id, set: { name: data.name } });
}

export async function findById(id: string) {
  const [item] = await db
    .select()
    .from(platform)
    .where(eq(platform.id, id))
    .limit(1);

  return item ?? null;
}
