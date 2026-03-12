import Elysia from "elysia";
import { requestPlugin } from "./request.plugin";
import { healthController } from "../../pods/shared/health.controller";
import { authController } from "../../pods/auth/auth.controller";
import { authPlugin } from "../../pods/shared/platform-context.plugin";
import { userController } from "../../pods/user/user.controller";

export const app = new Elysia()
  .use(requestPlugin)
  .onParse({ as: "global" }, async ({ request, contentType }) => {
    if (contentType === "application/vnd.api+json") {
      return request.json();
    }
  })
  // Public routes
  .use(healthController)
  .use(authController)
  // Protected routes
  .group("/api", (app) => app.use(authPlugin).use(userController));
