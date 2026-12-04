/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // cheerio es Node-only: no bundlear, usar require() de Node
  serverExternalPackages: ['cheerio', 'htmlparser2', 'entities'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'dcdn-us.mitiendanube.com',
      },
      {
        protocol: 'https',
        hostname: '*.mitiendanube.com',
      },
    ],
  },
};

export default nextConfig;
