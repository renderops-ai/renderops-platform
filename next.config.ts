import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.60.7"],
};

export default nextConfig;

// Enables Cloudflare bindings (env, etc.) during `next dev` via the OpenNext adapter.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
