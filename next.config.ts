import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;

// Enables Cloudflare bindings (env, etc.) during `next dev` via the OpenNext adapter.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
