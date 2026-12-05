import type { NextConfig } from "next";
import os from "os";

// Dynamically read local LAN IPv4 addresses at runtime (keeps code 100% IP-free for GitHub)
const localLanOrigins = Object.values(os.networkInterfaces())
  .flat()
  .filter(
    (iface): iface is os.NetworkInterfaceInfo =>
      Boolean(iface && iface.family === "IPv4" && !iface.internal)
  )
  .map((iface) => iface.address);

const envOrigins = process.env.ALLOWED_DEV_ORIGINS
  ? process.env.ALLOWED_DEV_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
  : [];

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: Array.from(new Set([...localLanOrigins, ...envOrigins])),
  experimental: {},
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
