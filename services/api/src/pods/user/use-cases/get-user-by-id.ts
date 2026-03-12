import { findById } from "../user.repository";
import type { User } from "..";

export interface GetUserByIdInput {
  id: number;
  platformId: string;
}

export type GetUserByIdOutput = User | null;

export async function getUserById(params: GetUserByIdInput): Promise<GetUserByIdOutput> {
  return findById(params.id, params.platformId);
}
