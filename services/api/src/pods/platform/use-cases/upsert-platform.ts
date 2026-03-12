import { upsert } from "../platform.repository";

export interface UpsertPlatformInput {
  id: string;
  name: string;
}

export async function upsertPlatform(input: UpsertPlatformInput): Promise<void> {
  await upsert({ id: input.id, name: input.name });
}
