import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  const sections = {
    'Product': [
      { name: 'Features', href: '#features' },
      { name: 'Pricing', href: '#pricing' },
      { name: 'How It Works', href: '#how-it-works' },
    ],
    'Company': [
      { name: 'About Us', href: '/about' },
      { name: 'Careers', href: '/careers' },
      { name: 'Contact', href: 'mailto:support@besttemplate.com' },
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
            <h2 className="text-2xl font-bold">Best Template</h2>
            <p className="text-muted-foreground mt-2">The new standard in collaboration.</p>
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
            &copy; {currentYear} Best Template Inc. All rights reserved.
          </p>
          {/* Social links can be added here */}
        </div>
      </div>
    </footer>
  );
}
