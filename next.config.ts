import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    "preview-chat-f899617c-89d2-4856-8b86-12deb2b5bba6.space-z.ai",
  ],
};

export default nextConfig;
