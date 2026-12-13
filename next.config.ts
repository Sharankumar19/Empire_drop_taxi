
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  partialPrefetching: false,
  devIndicators: false,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

nextConfig.rewrites = async () => [
  // Public service-location URLs keep the flattened `-` form while the
  // App Router page lives at /taxi-service-in/[location].
  {
    source: "/taxi-service-in-:location",
    destination: "/taxi-service-in/:location",
  },
];

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  {
    key: "Content-Security-Policy",
    value:
      "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' https:; frame-src https://www.youtube.com https://www.youtube-nocookie.com; frame-ancestors 'none';",
  },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

nextConfig.headers = async () => [{ source: "/(.*)", headers: securityHeaders }];

nextConfig.images = {
  dangerouslyAllowSVG: true,
  contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  qualities: [75, 80],
  remotePatterns: [
    { protocol: "https", hostname: "images.unsplash.com" },
    { protocol: "https", hostname: "source.unsplash.com" },
    { protocol: "https", hostname: "res.cloudinary.com" },
  ],
};
nextConfig.serverExternalPackages = ["mysql2", "pg", "pg-hstore", "sequelize", "sequelize-typescript", "reflect-metadata"];
export default nextConfig;
