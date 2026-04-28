/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async rewrites() {
    // API_URL is set as a Docker build arg so it's baked in at next build time.
    // Falls back to localhost:8001 for local dev (backend exposed on 8001).
    const backendUrl = process.env.API_URL || 'http://localhost:8001'
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ]
  },
}

export default nextConfig
