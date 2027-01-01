import type { NextConfig } from 'next';
import path from 'node:path';

const config: NextConfig = {
  // Pictures for the YouTube songs
  images: { remotePatterns: [new URL('https://i.ytimg.com/vi/**')] },
  turbopack: { root: path.resolve(__dirname) },
};

export default config;
