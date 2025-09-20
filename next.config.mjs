/** @type {import('next').NextConfig} */
const nextConfig = {
    // Performance optimizations
    experimental: {
        optimizePackageImports: ['lucide-react', '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
        // Enable modern bundling
        esmExternals: true,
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
            // Split chunks for better caching
            config.optimization.splitChunks = {
                chunks: 'all',
                cacheGroups: {
                    vendor: {
                        test: /[\\/]node_modules[\\/]/,
                        name: 'vendors',
                        chunks: 'all',
                    },
                    common: {
                        name: 'common',
                        minChunks: 2,
                        chunks: 'all',
                        enforce: true,
                    },
                },
            };
        }
        return config;
    },
};

export default nextConfig;
