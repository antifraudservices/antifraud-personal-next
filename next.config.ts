import type { NextConfig } from 'next'

const config: NextConfig = {
  outputFileTracingIncludes: {
    '/api/documents/**': ['./private-document-authority.cjs'],
  },
  async headers() {
    return [{source: '/:path*', headers: [{key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups'}]}]
  },
}

export default config
