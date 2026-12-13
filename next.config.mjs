import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/learn', destination: '/learn/foundations/start-here', permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/learn/:path*.md',
        destination: '/llms.mdx/learn/:path*.md',
      },
      {
        source: '/learn/:path*.txt',
        destination: '/llms.mdx/learn/:path*.txt',
      },
    ];
  },
};

export default withMDX(config);
