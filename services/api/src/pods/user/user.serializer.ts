import { createSerializer } from "../../infrastructure/http/serializers/json-api.serializer";
import { platformSerializer } from "../platform/platform.serializer";

export const userSerializer = createSerializer(() => ({
  type: "users",
  attributes: [
    "firstName",
    "lastName",
    "email",
    "createdAt",
    "updatedAt",
  ],
  relationships: {
    platform: {
      config: platformSerializer.serializerConfig,
    },
  },
}));
