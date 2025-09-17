"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { LogoSlider } from './LogoSlider';
import { HowItWorks } from './HowItWorks';
import { Faq } from './Faq';
import { useEffect, useState } from 'react';
import { GlassCard } from '../ui/GlassCard';

const SectionWrapper = ({ children, id, className }) => (
  <section
    id={id}
    className={`relative py-20 z-10 ${className}`}
  >
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
  </section>
);

export function LandingPage() {
  const features = [
    { icon: Users, title: 'Team Management', description: 'Easily manage your team members and their roles.' },
    { icon: Zap, title: 'Blazing Fast', description: 'Experience unparalleled speed and responsiveness.' },
    { icon: ShieldCheck, title: 'Secure by Design', description: 'Your data is protected with enterprise-grade security.' },
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Product Manager at TechCorp',
      content: 'This platform transformed how our team collaborates. We\'ve seen a 40% increase in productivity since switching.',
      avatar: 'SC',
    },
    {
      name: 'Marcus Rodriguez',
      role: 'CTO at StartupX',
      content: 'The intuitive design and powerful features make it perfect for both technical and non-technical team members.',
      avatar: 'MR',
    },
    {
      name: 'Emily Watson',
      role: 'Team Lead at DesignStudio',
      content: 'Finally, a collaboration tool that actually works the way creative teams need it to work.',
      avatar: 'EW',
    },
  ];


  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
        setInstallPrompt(null);
      });
    }
  };

  return (
    <main className="relative min-h-screen bg-background overflow-hidden">
      {/* Clean Brand Background */}
      <div className="fixed inset-0 w-full h-full z-0 bg-background">
        {/* Subtle brand gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/3 to-accent/5"></div>
      </div>

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center text-center z-10 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold text-foreground tracking-tight">
              Build Your Best Work, Together.
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Our platform provides everything your team needs to stay aligned, hit deadlines, and achieve results.
            </p>
          </div>

          <div className="flex justify-center gap-4 flex-wrap">
            <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3">
              <Link href="/auth">Get Started for Free</Link>
            </Button>
            {installPrompt && (
                <Button size="lg" variant="outline" onClick={handleInstallClick} className="border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8 py-3">
                    Download App
                </Button>
            )}
          </div>
        </div>
      </div>

      {/* "Trusted By" Section */}
      <div className="relative py-12 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-sm font-semibold text-muted-foreground tracking-wider uppercase">
            Trusted by the world's best companies
          </h2>
        </div>
        <LogoSlider />
      </div>

      {/* Features Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-foreground">Powerful Features, Effortlessly Delivered</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to scale your business, all in one place.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="bg-card border border-border rounded-lg p-8 text-center">
                <div className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <HowItWorks />

      {/* Testimonials Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-foreground">What Our Customers Are Saying</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Real stories from teams who have transformed their workflow with our platform.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.name} className="bg-card border border-border rounded-lg p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{testimonial.name}</h3>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-muted-foreground italic leading-relaxed">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-foreground">Simple, Transparent Pricing</h2>
            <p className="text-lg text-muted-foreground">Choose the plan that's right for you.</p>
          </div>
          <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto">
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground">Free</h3>
              <p className="text-muted-foreground mt-2">$0 / month</p>
              <ul className="space-y-3 text-sm text-muted-foreground mt-8 text-left">
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Access to core features</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Up to 5 team members</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Basic analytics</li>
              </ul>
              <Button className="w-full mt-8 bg-primary hover:bg-primary/90" asChild>
                <Link href="/auth">Get Started</Link>
              </Button>
            </div>

            <div className="bg-card border-2 border-primary rounded-lg p-8 text-center relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                Most Popular
              </div>
              <h3 className="text-2xl font-bold text-foreground">Pro</h3>
              <p className="text-muted-foreground mt-2">$20 / month</p>
              <ul className="space-y-3 text-sm text-muted-foreground mt-8 text-left">
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>All features in Free</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Up to 20 team members</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Advanced collaboration tools</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Priority email support</li>
              </ul>
              <Button className="w-full mt-8 bg-primary hover:bg-primary/90" asChild>
                <Link href="/auth">Choose Pro</Link>
              </Button>
            </div>

            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground">Enterprise</h3>
              <p className="text-muted-foreground mt-2">Custom</p>
              <ul className="space-y-3 text-sm text-muted-foreground mt-8 text-left">
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>All features in Pro</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Dedicated account manager</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Single Sign-On (SSO)</li>
                <li className="flex items-center"><span className="w-2 h-2 bg-primary rounded-full mr-3"></span>Custom integrations</li>
              </ul>
              <Button className="w-full mt-8 bg-primary hover:bg-primary/90" asChild>
                <Link href="/auth">Contact Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <Faq />

      {/* Final CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-primary-foreground mb-6">Ready to Elevate Your Team?</h2>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Join thousands of teams already using our platform to achieve their goals.
          </p>
          <Button size="lg" asChild className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-8 py-3">
            <Link href="/auth">Sign Up Now</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
