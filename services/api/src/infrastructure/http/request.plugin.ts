import Elysia from "elysia";
import { logger } from "../logger";

export const requestPlugin = new Elysia({ name: "request" })
  .derive({ as: "global" }, () => {
    return {
      requestStartTime: performance.now(),
      requestId: crypto.randomUUID(),
    };
  })
  .onAfterHandle({ as: "global" }, (ctx) => {
    const { request, requestStartTime, requestId, set } = ctx;
    const duration = Math.round(performance.now() - requestStartTime);
    const url = new URL(request.url);
    const isProtected = url.pathname.startsWith("/api");

    const logData: Record<string, unknown> = {
      requestId,
      method: request.method,
      path: url.pathname,
      status: set.status ?? 200,
      duration: `${duration}ms`,
      protected: isProtected,
    };

    const userId = (ctx as Record<string, unknown>).userId;
    const platformId = (ctx as Record<string, unknown>).platformId;

    if (isProtected && userId) {
      logData.userId = userId;
      logData.platformId = platformId;
    }

    logger.info(logData, `${request.method} ${url.pathname}`);
  })
  .onError({ as: "global" }, ({ request, requestStartTime, requestId, error, set }) => {
    const duration = Math.round(performance.now() - (requestStartTime ?? 0));
    const url = new URL(request.url);
    const errorMessage =
      error instanceof Error ? error.message : String(error);

    logger.error(
      {
        requestId,
        method: request.method,
        path: url.pathname,
        status: set.status ?? 500,
        duration: `${duration}ms`,
        error: errorMessage,
      },
      `${request.method} ${url.pathname} - ERROR`
    );
  });
