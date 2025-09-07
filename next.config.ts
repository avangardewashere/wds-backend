import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== 'production';

const nextConfig: NextConfig = {
  // Performance optimizations for faster startup
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Disable file system cache to prevent lock issues
    config.cache = false;
    
    // Optimize for faster builds
    if (dev) {
      // Use polling with optimized settings for Windows
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: [
          '**/node_modules/**',
          '**/.next/**',
          '**/dist/**',
          '**/build/**'
        ]
      };
      
      // Optimize module resolution
      config.resolve.extensions = ['.tsx', '.ts', '.js', '.jsx'];
      
      // Enable incremental builds
      config.stats = 'errors-warnings';
      
      // Reduce bundle analysis overhead
      config.optimization = {
        ...config.optimization,
        removeAvailableModules: false,
        removeEmptyChunks: false,
        splitChunks: false,
      };
    }
    
    return config;
  },
  
  // Optimize server components
  serverExternalPackages: [],
  
  // Fast development settings
  onDemandEntries: {
    maxInactiveAge: 25 * 1000, // 25 seconds instead of 60
    pagesBufferLength: 2,
  },
  
  // Optimize images and static assets
  images: {
    unoptimized: dev, // Skip image optimization in development
  },
  
  // Reduce compilation overhead
  transpilePackages: [],
  
  // Skip type checking in development for speed
  typescript: {
    ignoreBuildErrors: dev,
  },
  
  // Skip ESLint in development for speed  
  eslint: {
    ignoreDuringBuilds: dev,
  },
};

export default nextConfig;
