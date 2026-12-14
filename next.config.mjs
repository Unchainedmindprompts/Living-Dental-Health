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
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Vary",
            value: "Accept",
          },
          {
            key: "Link",
            value:
              '<https://livingdentalhealth.com/llms.txt>; rel="llms-txt", <https://livingdentalhealth.com/.well-known/agent.json>; rel="describedby"',
          },
        ],
      },
      {
        source: "/:path((?!api|_next|.*\\..*).*)",
        headers: [
          {
            key: "Vary",
            value: "Accept",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/.well-known/agent.json", destination: "/agent.json" },
      { source: "/agents.json", destination: "/agent.json" },
    ];
  },
};

export default nextConfig;
