// The ministry's own folder in the shared Wasabi bucket: the logo and the
// Koivikko rooms video. The rest of the bucket belongs to other sites.
const WASABI_HOST = 's3.ap-southeast-2.wasabisys.com';
const WASABI_FOLDER = '/adventistcommunityservices/wordandsong/';

// What the pages load: their own files, Google Analytics, YouTube embeds and
// the Wasabi folder. Next's inline scripts and the GA snippet need
// 'unsafe-inline'; nonces would make every page render on demand. Dev mode
// also needs 'unsafe-eval' for React Refresh.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://*.googletagmanager.com${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com",
  `media-src 'self' https://${WASABI_HOST}${WASABI_FOLDER}`,
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "frame-src 'self' https://www.youtube-nocookie.com",
  // 'self', not 'none': the handbook viewer frames the site's own PDFs.
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Emit the self-contained .next/standalone tree the Docker runner stage
  // copies — without it the image has no server.js to run.
  output: 'standalone',
  poweredByHeader: false,
  // The site became a single page; these routes were deleted with it. Each old
  // link lands on what replaced the page's content.
  async redirects() {
    return [
      { source: '/about', destination: '/#sabbatical', permanent: true },
      { source: '/contact', destination: '/#contact', permanent: true },
      { source: '/worship', destination: '/sabbatical#worship', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      // Files here carry a content hash in their name, so a new video gets a
      // new URL and the old one never changes.
      {
        source: '/videos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: WASABI_HOST, pathname: `${WASABI_FOLDER}**` },
      { protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' },
    ],
  },
};

export default nextConfig;
