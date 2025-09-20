import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  const sections = {
    'Product': [
      { name: 'Features', href: '#features' },
      { name: 'Pricing', href: '#pricing' },
      { name: 'How It Works', href: '#how-it-works' },
    ],
    'Support': [
      { name: 'Contact Us', href: 'mailto:leadershipscars@gmail.com' },
      { name: 'Help Center', href: '/help' },
    ],
    'Legal': [
      { name: 'Privacy Policy', href: '/privacy-policy' },
      { name: 'Terms of Service', href: '/terms-of-service' },
    ],
  };

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 mb-8 md:mb-0">
            <h2 className="text-2xl font-bold">Tavu AI</h2>
            <p className="text-muted-foreground mt-2">Speak Your Language. Understand the World.</p>
          </div>
          {Object.entries(sections).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold text-foreground tracking-wider uppercase">{title}</h3>
              <ul className="mt-4 space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-muted-foreground hover:text-foreground transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 pt-8 border-t flex flex-col sm:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} Tavu AI. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground mt-2 sm:mt-0">
            All messages are processed through AI models for translation services.
          </p>
        </div>
      </div>
    </footer>
  );
}
