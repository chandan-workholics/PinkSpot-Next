// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   // images: {
//   //    domains: ["www.cms.org"],
//   // },
//   basePath: '/pinkspot',
//   output: "standalone", // Helps with deployment and build issues
//   webpack: (config) => {
//     config.cache = false; // Disable caching to prevent chunk errors
//     return config;
//   },
// };


// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     remotePatterns: [
//       {
//         protocol: "http",
//         hostname: "206.189.130.102",
//         port: "4000",
//         pathname: "/uploads/**",
//       },
//       {
//         protocol: "https",
//         hostname: "encrypted-tbn0.gstatic.com",
//         pathname: "/**",
//       },
//       {
//         protocol: "https",
//         hostname: "png.pngtree.com",
//         pathname: "/**",
//       },
//     ],
//   },
//   output: "standalone",
//   trailingSlash: true,
//   webpack: (config) => {
//     config.cache = false;
//     return config;
//   },
// };

// export default nextConfig;





// const nextConfig = {
//     images: {
//       domains: ["www.cms.org"],
//     },
//     async headers() {
//       return [
//         {
//           source: "/api/:path*",
//           headers: [
//             { key: "Access-Control-Allow-Origin", value: "*" },
//             {
//               key: "Access-Control-Allow-Methods",
//               value: "GET,OPTIONS,PATCH,DELETE,POST,PUT",
//             },
//             { key: "Access-Control-Allow-Headers", value: "Content-Type" },
//           ],
//         },
//       ];
//     },
//   };



// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     remotePatterns: [
//       {
//         protocol: "http",
//         hostname: "206.189.130.102",
//         port: "4000",
//         pathname: "/uploads/**",
//       },
//       {
//         protocol: "https",
//         hostname: "encrypted-tbn0.gstatic.com",
//         pathname: "/**",
//       },
//       {
//         protocol: "https",
//         hostname: "png.pngtree.com",
//         pathname: "/**",
//       },
//     ],
//   },
//   output: "standalone",
//   trailingSlash: true,
//   webpack: (config) => {
//     config.cache = false;
//     return config;
//   },
// };

// export default nextConfig;



/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "206.189.130.102",
        port: "4000",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "pinkspot.cc",
        pathname: "/api/v1/uploads/**", // Match your actual URL pattern
      },
      {
        protocol: "https",
        hostname: "encrypted-tbn0.gstatic.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "png.pngtree.com",
        pathname: "/**",
      },
    ],
  },
  output: "standalone",
  trailingSlash: false,
  async redirects() {
    return [
      "medecine-hat|medicine-hat",
      "mississuaga|mississauga",
      "niagra-region|niagara-region",
      "orilla|orillia",
      "kitchner|kitchener",
      "nunuvut|nunavut",
      "grand-prairie|grande-prairie",
      "saint-basille-le-grand|saint-basile-le-grand",
      "sainte---marie|sainte-marie",
      "saint---jean-sur--richelieu|saint-jean-sur-richelieu",
    ].map((pair) => {
      const [from, destination] = pair.split("|");
      return { source: `/female-escorts/${from}`, destination: `/female-escorts/${destination}`, statusCode: 301 };
    });
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    config.cache = false;
    if (isServer && config.output) {
      config.output.chunkFilename = "chunks/[name].js";
    }
    return config;
  },
};

export default nextConfig;
