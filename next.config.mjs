/** @type {import('next').NextConfig} */
const nextConfig = {
    // Performance optimizations
    experimental: {
        optimizePackageImports: ['lucide-react', '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
    },
    images: {
        formats: ['image/webp', 'image/avif'],
    },
    // Reduce bundle size
    modularizeImports: {
        'lucide-react': {
            transform: 'lucide-react/{{member}}',
        },
    },
};

export default nextConfig;
