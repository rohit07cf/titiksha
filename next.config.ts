import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // In dev, Next 16 blocks cross-origin requests to dev-only assets (HMR,
  // client chunks) by default. This app is previewed through the GitHub
  // Codespaces forwarded domain (…-3000.app.github.dev), a different origin
  // than the server's localhost — without this, client JS never hydrates and
  // every button appears dead. Allow the preview origins here.
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "*.app.github.dev",
    "*.github.dev",
  ],
};

export default nextConfig;
