/** @type {import('next').NextConfig} */
const config = {
  server: {
    host: "0.0.0.0",
  },
  // Enable WebSocket support
  webpack: (config) => {
    config.resolve.fallback = {
      fs: false,
      net: false,
      tls: false,
      dns: false,
    };
    return config;
  },
  experimental: {
    turbo: {
      resolveAlias: {
        // These aliases help with Turbopack compatibility
        "next-auth/adapters": "",
        "next-auth/providers": "",
      },
    },
    // Enable server actions if needed
    serverActions: {
      bodySizeLimit: "1mb", // Example value
      allowedOrigins: ["*"], // Example value
    },
  },
  // Add logging for Edge Runtime issues
  logging: {
    // Replace with a valid property or remove the logging configuration
  },
};

export default config;

// const withBundleAnalyzer = require("@next/bundle-analyzer")({
//   enabled: process.env.ANALYZE === "true",
// });

// module.exports = withBundleAnalyzer({
//   /* Next.js config */
// });
