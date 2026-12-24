import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // onesacredquest.com opens on the public website; every other address opens the app.
  // public/home is built from site/threshold with `npm run build:site`.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: [{ type: "host", value: "(?:www\\.)?onesacredquest\\.com" }], destination: "/home/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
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
