/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    outputFileTracingIncludes: {
      "/api/markdown": ["./content/articles/**/*"],
    },
  },
  async rewrites() {
    return [
      { source: "/.well-known/agent.json", destination: "/agent.json" },
      { source: "/agents.json", destination: "/agent.json" },
    ];
  },
};

export default nextConfig;
