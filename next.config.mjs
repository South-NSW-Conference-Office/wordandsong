/** @type {import('next').NextConfig} */
const nextConfig = {
  // Emit the self-contained .next/standalone tree the Docker runner stage
  // copies — without it the image has no server.js to run.
  output: 'standalone',
  // The site became a single page; these routes were deleted with it. Each old
  // link lands on what replaced the page's content.
  async redirects() {
    return [
      { source: '/about', destination: '/#sabbatical', permanent: true },
      { source: '/contact', destination: '/#contact', permanent: true },
      { source: '/worship', destination: '/sabbatical#worship', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 's3.ap-southeast-2.wasabisys.com',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
    ],
  },
};

export default nextConfig;
