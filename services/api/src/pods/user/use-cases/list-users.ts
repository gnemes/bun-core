import { findMany } from "../user.repository";
import type { User } from "..";

export interface ListUsersInput {
  platformId: string;
  page?: number;
  limit?: number;
}

export interface ListUsersOutput {
  data: User[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export async function listUsers(params: ListUsersInput): Promise<ListUsersOutput> {
  const page = params.page ?? DEFAULT_PAGE;
  const limit = params.limit ?? DEFAULT_LIMIT;

  const { items, total } = await findMany({ ...params, page, limit });

  return {
    data: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
