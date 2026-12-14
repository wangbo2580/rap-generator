// App Router treats a leading underscore as a private folder. Escaping it
// exposes /api/_site/events while keeping a single POST implementation.
export { POST } from "@/app/api/_site/events/route";

export const dynamic = "force-dynamic";
