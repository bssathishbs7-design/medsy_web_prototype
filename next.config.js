import withBundleAnalyzer from "@next/bundle-analyzer";

const isAnalyzeEnabled = process.env.ANALYZE === "true";

const nextConfig = {
  reactStrictMode: false,
  output: "standalone",
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  compress: true,
  trailingSlash: false,
  async redirects() {
    return [
      {
        source: "/login",
        destination: "/signIn",
        permanent: true,
      },
    ];
  },
  images: {
    domains: [
      "dev-application-medsy-s3.s3.ap-south-1.amazonaws.com",
      "lh3.googleusercontent.com",
    ],
    minimumCacheTTL: 86400,
    formats: ["image/webp"],
  },
  experimental: {
    optimizePackageImports: [
      "@mui/material",
      "@mui/icons-material",
      "@emotion/react",
      "@emotion/styled",
    ],
    esmExternals: true,
    reactCompiler: true,
  },
  modularizeImports: {
    "@mui/material": {
      transform: "@mui/material/{{member}}",
    },
    "@mui/icons-material/?(((\\w*)?/?)*)": {
      transform: "@mui/icons-material/{{ matches.[1] }}/{{member}}",
    },
  },

  outputFileTracingExcludes: {
    "*": [
      "node_modules/next/dist/server/route-modules/app-page/vendored/contexts/loadable.js",
      "node_modules/next/dist/server/route-modules/app-page/vendored/contexts/head-manager-context.js",
      "node_modules/next/dist/server/route-modules/app-page/vendored/contexts/router-context.js",
    ],
  },
};

const wrappedConfig = isAnalyzeEnabled
  ? withBundleAnalyzer({ enabled: true })(nextConfig)
  : nextConfig;

export default wrappedConfig;

// import withBundleAnalyzer from "@next/bundle-analyzer";

// const isAnalyzeEnabled = process.env.ANALYZE === "true";

// const nextConfig = {
//   reactStrictMode: false,
//   output: "standalone",
//   poweredByHeader: false,
//   productionBrowserSourceMaps: false,
//   compress: true,
//   trailingSlash: false,

//   // ADD THIS REWRITES CONFIG
//   async rewrites() {
//     return [
//       {
//         source: "/:key/:path*",
//         destination: "/:path*",
//       },
//     ];
//   },

//   images: {
//     domains: [
//       "dev-application-medsy-s3.s3.ap-south-1.amazonaws.com",
//       "lh3.googleusercontent.com",
//     ],
//     minimumCacheTTL: 86400,
//     formats: ["image/webp"],
//   },
//   experimental: {
//     optimizePackageImports: [
//       "@mui/material",
//       "@mui/icons-material",
//       "@emotion/react",
//       "@emotion/styled",
//     ],
//     esmExternals: true,
//     reactCompiler: true,
//   },
//   modularizeImports: {
//     "@mui/material": {
//       transform: "@mui/material/{{member}}",
//     },
//     "@mui/icons-material/?(((\\w*)?/?)*)": {
//       transform: "@mui/icons-material/{{ matches.[1] }}/{{member}}",
//     },
//   },

//   outputFileTracingExcludes: {
//     "*": [
//       "node_modules/next/dist/server/route-modules/app-page/vendored/contexts/loadable.js",
//       "node_modules/next/dist/server/route-modules/app-page/vendored/contexts/head-manager-context.js",
//       "node_modules/next/dist/server/route-modules/app-page/vendored/contexts/router-context.js",
//     ],
//   },
// };

// const wrappedConfig = isAnalyzeEnabled
//   ? withBundleAnalyzer({ enabled: true })(nextConfig)
//   : nextConfig;

// export default wrappedConfig;
