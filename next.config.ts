import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Keep AGENTS.md under project control.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
