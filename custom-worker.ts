// @ts-expect-error The OpenNext worker is generated before Cloudflare builds this entrypoint.
import handler from "./.open-next/worker.js";

import type { AppEnv } from "./src/server/env";
import { runRetention } from "./src/server/retention";

export default {
  fetch: handler.fetch,
  scheduled(_controller: ScheduledController, env: AppEnv, context: ExecutionContext) {
    context.waitUntil(
      runRetention(env)
        .then((result) => console.info("retention completed", result))
        .catch((error) => console.error("retention failed", { code: error instanceof Error ? error.message : "UNKNOWN_ERROR" })),
    );
  },
} satisfies ExportedHandler<AppEnv>;
