import type { NextConfig } from "next";

import { defaultLocale } from "./src/i18n/config";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/", destination: `/${defaultLocale}`, permanent: false },
      {
        source: "/:path((?!pt(?:/|$)|en(?:/|$)|_next/|images/|flags/|icon\\.svg$|favicon\\.ico$).+)",
        destination: `/${defaultLocale}/:path`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
