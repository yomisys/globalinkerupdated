import type { NextConfig } from 'next'

const minioHostname = process.env.MINIO_PUBLIC_URL
  ? (() => { try { return new URL(process.env.MINIO_PUBLIC_URL).hostname } catch { return null } })()
  : null

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      { hostname: 'localhost' },
      ...(minioHostname ? [{ hostname: minioHostname }] : []),
    ],
  },
}

export default nextConfig
