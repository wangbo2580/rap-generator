# rap-generator production builds

Use Cloudflare Workers Builds with GitHub `wangbo2580/rap-generator` and production branch `main`. Set the root to `/`. Use Node.js 24 and the committed npm lockfile. Only the production branch may update this Worker.

| Setting | Command |
| --- | --- |
| Build | `node workers-builds.mjs build` |
| Deploy | `node workers-builds.mjs deploy` |

Use the existing custom-worker.ts entry and production bindings. This job does not run migrations, payments or external media jobs.

The build performs a Wrangler dry run. Deployment requires the Workers Builds environment on main. Keep private runtime credentials in Cloudflare. A Git push may change production, so test the exact revision and verify the remote parent before pushing.

Confirm the check for `Workers Builds: rap-generator` matches the pushed SHA and the active deployment. Check https://rapgenerator.tools/ and the changed pages, features and sitemap. A queued suite with no check runs does not prove deployment. If the result is delayed, inspect the build and current version before retrying. Do not deploy a second copy from a workstation.
