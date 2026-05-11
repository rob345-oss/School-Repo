import path from "path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

// Next.js only auto-loads .env* from the repo root; merge web/.env when vars live there.
const rootDir = process.cwd();
const isDev = process.env.NODE_ENV !== "production";
loadEnvConfig(path.join(rootDir, "web"), isDev);

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
