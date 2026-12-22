import { visitPolicy } from './visit-policy'
// @ts-expect-error The OpenNext worker is generated before Cloudflare builds this entrypoint.
import handler from "./.open-next/worker.js";

import type { AppEnv } from "./src/server/env";
import { runRetention } from "./src/server/retention";

export default {
  fetch(request: Request, env: AppEnv, context: ExecutionContext) {
    const url = new URL(request.url);
    if (url.protocol !== "https:" || url.hostname === "www.rapgenerator.tools") {
      url.protocol = "https:";
      url.hostname = "rapgenerator.tools";
      return Response.redirect(url.toString(), 308);
    }
    if (url.pathname === '/__visit-policy' && request.method === 'GET') return visitPolicy(request)
    return handler.fetch(request, env, context);
  },
  scheduled(_controller: ScheduledController, env: AppEnv, context: ExecutionContext) {
    context.waitUntil(
      runRetention(env)
        .then((result) => console.info("retention completed", result))
        .catch((error) => console.error("retention failed", { code: error instanceof Error ? error.message : "UNKNOWN_ERROR" })),
    );
  },
} satisfies ExportedHandler<AppEnv>;
