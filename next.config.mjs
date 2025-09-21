/** @type {import('next').NextConfig} */
const nextConfig = {
    // Performance optimizations
    experimental: {
        optimizePackageImports: ['lucide-react', '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', 'framer-motion'],
        // Enable modern bundling
        esmExternals: true,
        // Optimize for mobile performance
        optimizeCss: true,
        // Enable modern bundling for better mobile performance
        modern: true,
        // Enable server components
        serverComponentsExternalPackages: ['firebase-admin'],
        // Optimize bundle
        bundlePagesRouterDependencies: true,
        // Additional mobile optimizations
        optimizeServerReact: true,
        // Enable React 18 features
        reactStrictMode: true,
    },
    images: {
        formats: ['image/webp', 'image/avif'],
        // Enable image optimization
        minimumCacheTTL: 60,
        // Add device sizes for responsive images
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    },
    // Reduce bundle size
    modularizeImports: {
        'lucide-react': {
            transform: 'lucide-react/{{member}}',
        },
    },
    // Compiler optimizations
    compiler: {
        // Remove console.log in production
        removeConsole: process.env.NODE_ENV === 'production',
    },
    // Enable compression
    compress: true,
    // Optimize bundle analysis
    webpack: (config, { dev, isServer }) => {
        if (!dev && !isServer) {
            // Aggressive code splitting for better performance
            config.optimization.splitChunks = {
                chunks: 'all',
                minSize: 20000,
                maxSize: 244000,
                cacheGroups: {
                    // Framework chunks
                    framework: {
                        test: /[\\/]node_modules[\\/](react|react-dom|next)[\\/]/,
                        name: 'framework',
                        chunks: 'all',
                        priority: 40,
                    },
                    // UI library chunks
                    ui: {
                        test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
                        name: 'ui',
                        chunks: 'all',
                        priority: 30,
                    },
                    // Firebase chunks
                    firebase: {
                        test: /[\\/]node_modules[\\/](firebase|@firebase)[\\/]/,
                        name: 'firebase',
                        chunks: 'all',
                        priority: 25,
                    },
                    // Framer Motion chunk
                    framerMotion: {
                        test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
                        name: 'framer-motion',
                        chunks: 'all',
                        priority: 20,
                    },
                    // Other vendor chunks
                    vendor: {
                        test: /[\\/]node_modules[\\/]/,
                        name: 'vendors',
                        chunks: 'all',
                        priority: 15,
                    },
                    // Common chunks
                    common: {
                        name: 'common',
                        minChunks: 2,
                        chunks: 'all',
                        priority: 10,
                        enforce: true,
                    },
                },
            };
            
            // Additional mobile optimizations
            config.optimization.usedExports = true;
            config.optimization.sideEffects = false;
        }
        
        // Mobile-specific optimizations
        // Note: Removed framer-motion alias as it was causing build errors
        // The package already has good tree-shaking and optimization
        
        return config;
    },
};

export default nextConfig;
