export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/dashboard/', '/workspace/', '/billing/', '/profile/', '/connections/', '/chat/', '/guest-chat/'],
    },
    sitemap: 'https://tavu.ai/sitemap.xml',
  };
}
