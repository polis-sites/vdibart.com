import type { NextConfig } from 'next';

const config: NextConfig = {
  // The tutorial pages show this site's own source, read at build time.
  outputFileTracingIncludes: { '/build/**': ['./app/**', './lib/**', './components/**', './tutorial/**'] },
  images: { unoptimized: true },
};

export default config;
