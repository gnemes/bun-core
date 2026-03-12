import { createSerializer } from "../../infrastructure/http/serializers/json-api.serializer";

export const platformSerializer = createSerializer(() => ({
  type: "platforms",
  attributes: ["name"],
}));
