import withPWA from 'next-pwa';

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Performance optimizations
    swcMinify: true,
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

export default withPWA({
    dest: 'public',
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === 'development',
})(nextConfig);
