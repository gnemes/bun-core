import Elysia, { t } from "elysia";
import { authPlugin } from "../shared/platform-context.plugin";
import { listUsers } from "./use-cases/list-users";
import { getUserById } from "./use-cases/get-user-by-id";
import {
  serializeOne,
  serializeMany,
} from "../../infrastructure/http/serializers/json-api.serializer";
import { userSerializer } from "./user.serializer";

function withPlatformRelationship(user: Record<string, unknown>) {
  const { platformId, ...rest } = user;
  return { ...rest, platform: { id: platformId } };
}

export const userController = new Elysia({ prefix: "/users" })
  .use(authPlugin)
  .get(
    "/",
    async ({ query, platformId }) => {
      const result = await listUsers({
        platformId,
        page: query.page ? Number(query.page) : undefined,
        limit: query.limit ? Number(query.limit) : undefined,
      });

      return serializeMany(
        userSerializer,
        result.data.map((user) =>
          withPlatformRelationship(user as Record<string, unknown>)
        ),
        result.meta
      );
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
      }),
    }
  )
  .get(
    "/:id",
    async ({ params, platformId, set }) => {
      const item = await getUserById({ id: Number(params.id), platformId });

      if (!item) {
        set.status = 404;
        return { error: "Not found" };
      }

      return serializeOne(
        userSerializer,
        withPlatformRelationship(item as Record<string, unknown>)
      );
    },
    {
      params: t.Object({
        id: t.String(),
      }),
    }
  );
