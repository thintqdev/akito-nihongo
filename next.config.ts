import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Không để `next dev` tự tạo AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: __dirname },
};

export default nextConfig;
