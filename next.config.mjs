/** @type {import('next').NextConfig} */
const nextConfig = {
  // Emit the self-contained .next/standalone tree the Docker runner stage
  // copies — without it the image has no server.js to run.
  output: 'standalone',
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
