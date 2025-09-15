"use client";

import Link from 'next/link';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Home, Users, Briefcase, User, Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/organization', icon: Users, label: 'Organization' },
  { href: '/billing', icon: Briefcase, label: 'Billing' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function MobileHeader() {
  const pathname = usePathname();
  
  return (
    <header className="md:hidden flex items-center justify-between p-4 bg-card text-card-foreground border-b shadow-sm h-16">
      <h1 className="text-xl font-bold">Acme Inc.</h1>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 flex flex-col p-0">
            <div className="flex items-center p-4 border-b">
                <h1 className="font-bold text-2xl">Acme Inc.</h1>
            </div>
            <nav className="flex-grow p-4 space-y-2">
            {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-2 py-2 text-base font-medium rounded-md transition-colors ${
                    pathname.startsWith(item.href)
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  <item.icon className="h-6 w-6 mr-3" />
                  <span>{item.label}</span>
                </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
