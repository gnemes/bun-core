import Elysia from "elysia";
import { healthController } from "../../pods/shared/health.controller";
import { userController } from "../../pods/user/user.controller";

export const app = new Elysia()
  .onParse({ as: "global" }, async ({ request, contentType }) => {
    if (contentType === "application/vnd.api+json") {
      return request.json();
    }
  })
  .use(healthController)
  .use(userController);
