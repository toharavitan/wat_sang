import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // The engine is vendored into ./vendor/motion-engine, inside this
    // project, so the workspace root only needs to cover this directory.
    root: __dirname,
  },
  // Lets phones on the LAN load the dev server's HMR/runtime resources
  // (blocked cross-origin by default) when testing via the machine's IP
  // instead of localhost.
  allowedDevOrigins: ["192.168.1.173"],
};

export default nextConfig;
