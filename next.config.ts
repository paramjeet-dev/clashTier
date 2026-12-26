import type { NextConfig } from "next";

const R2 = "https://pub-d995f9a42f0642c0bdfb721dcb220a5a.r2.dev";

// Static export for Cloudflare Pages. In development, /data is proxied to R2 so no CORS change is needed.
const config: NextConfig = process.env.NODE_ENV === "development"
  ? {
      rewrites: async () => [
        { source: "/data/:path*", destination: `${R2}/:path*` },
        { source: "/api/:path*", destination: "http://127.0.0.1:8788/api/:path*" }, // npx wrangler pages dev
      ],
    }
  : { output: "export" };
export default config;
