import type { NextConfig } from "next";

import("@opennextjs/cloudflare").then(({ initOpenNextCloudflareForDev }) =>
  initOpenNextCloudflareForDev(),
);

const nextConfig: NextConfig = { poweredByHeader: false, allowedDevOrigins: ["127.0.0.1"] };

export default nextConfig;
