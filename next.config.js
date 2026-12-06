/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The browser calls same-origin /api/*; Next.js forwards it to the
  // ASP.NET Core API (backend/). Set CAMPATH_API_URL in production.
  // Old or never-built addresses send people to the real page instead
  // of an empty placeholder. Order matters: the first match wins.
  async redirects() {
    return [
      { source: "/practice/exams", destination: "/exams", permanent: false },
      { source: "/practice/exams/:exam", destination: "/exams/:exam", permanent: false },
      { source: "/practice/:skill/:level", destination: "/practice", permanent: false },
      // /learn/unit-1..3 are legacy lesson routes the content check expects; keep them.
      { source: "/learn/:skill((?!unit-)[^/]+)/:rest*", destination: "/learn", permanent: false },
      { source: "/resources/:path*", destination: "/learn", permanent: false },
      { source: "/my-journey/certificates", destination: "/my-journey", permanent: false },
      { source: "/writing/:path*", destination: "/learn", permanent: false },
    ];
  },
  async rewrites() {
    const apiUrl = process.env.CAMPATH_API_URL ?? "http://localhost:5080";
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

module.exports = nextConfig;
