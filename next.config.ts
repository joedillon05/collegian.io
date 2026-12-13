import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The story card route reads its fonts and logo from disk at request time.
  outputFileTracingIncludes: {
    "/card": ["./src/assets/fonts/*.ttf", "./brand/logo-horizontal.svg"],
  },
};

export default nextConfig;
