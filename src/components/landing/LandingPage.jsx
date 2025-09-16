"use client";

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import LiquidEther from '../LiquidEther';
import { LogoSlider } from './LogoSlider';
import { HowItWorks } from './HowItWorks';
import { Faq } from './Faq';
import { useEffect, useState } from 'react';
import { GlassCard } from '../ui/GlassCard';

const SectionWrapper = ({ children, id, className }) => (
  <motion.section
    id={id}
    className={`relative py-20 z-10 ${className}`}
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 0.6, ease: 'easeOut' }}
  >
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
  </motion.section>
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

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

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
      {/* LiquidEther Background - Full Page */}
      <div className="fixed inset-0 w-full h-full z-0">
        <LiquidEther colors={['#1e293b', '#2563eb', '#3b82f6']} />
      </div>

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center text-center z-10">
        <GlassCard className="relative z-10 p-6 md:p-8 max-w-4xl mx-auto">
            <motion.div
              className="space-y-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={itemVariants}>
                <Badge variant="outline">The Future of Team Collaboration</Badge>
              </motion.div>
              <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tighter text-foreground">
                Build Your Best Work, Together.
              </motion.h1>
              <motion.p variants={itemVariants} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our platform provides everything your team needs to stay aligned, hit deadlines, and achieve results.
              </motion.p>
              <motion.div variants={itemVariants} className="flex justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/auth">Get Started for Free</Link>
                </Button>
                {installPrompt && (
                    <Button size="lg" onClick={handleInstallClick}>
                        Download App
                    </Button>
                )}
              </motion.div>
            </motion.div>
        </GlassCard>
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
      <SectionWrapper id="features">
        <GlassCard className="p-6 md:p-8">
            <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold text-foreground">Powerful Features, Effortlessly Delivered</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to scale your business, all in one place.
            </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
                <motion.div key={feature.title} custom={i} variants={itemVariants}>
                <GlassCard className="text-center h-full p-6">
                    <div className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                        <feature.icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">{feature.title}</h3>
                    <p className="text-muted-foreground mt-2">{feature.description}</p>
                </GlassCard>
                </motion.div>
            ))}
            </div>
        </GlassCard>
      </SectionWrapper>

      {/* How It Works Section */}
      <HowItWorks />

      {/* Testimonials Section */}
      <SectionWrapper id="testimonials">
        <GlassCard className="p-6 md:p-8">
            <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold text-foreground">What Our Customers Are Saying</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Real stories from teams who have transformed their workflow with our platform.
            </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, i) => (
                <motion.div key={testimonial.name} custom={i} variants={itemVariants}>
                <GlassCard className="h-full p-6">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold">
                        {testimonial.avatar}
                        </div>
                        <div>
                        <h3 className="font-bold text-foreground">{testimonial.name}</h3>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                        </div>
                    </div>
                    <p className="text-muted-foreground italic">"{testimonial.content}"</p>
                </GlassCard>
                </motion.div>
            ))}
            </div>
        </GlassCard>
      </SectionWrapper>

      {/* Pricing Section */}
      <SectionWrapper id="pricing">
        <GlassCard className="p-6 md:p-8">
            <div className="text-center space-y-4 mb-12">
                <h2 className="text-4xl font-bold text-foreground">Simple, Transparent Pricing</h2>
                <p className="text-lg text-muted-foreground">Choose the plan that's right for you.</p>
            </div>
            <div className="grid gap-8 lg:grid-cols-3">
                <GlassCard className="p-6">
                    <h3 className="text-2xl font-bold text-foreground">Free</h3>
                    <p className="text-muted-foreground mt-2">$0 / month</p>
                    <ul className="space-y-2 text-sm text-muted-foreground mt-6">
                        <li className="flex items-center">Access to core features</li>
                        <li className="flex items-center">Up to 5 team members</li>
                        <li className="flex items-center">Basic analytics</li>
                    </ul>
                    <Button className="w-full mt-6" asChild>
                        <Link href="/auth">Get Started</Link>
                    </Button>
                </GlassCard>
                <GlassCard className="p-6 border-primary">
                    <h3 className="text-2xl font-bold text-foreground">Pro</h3>
                    <p className="text-muted-foreground mt-2">$20 / month</p>
                    <ul className="space-y-2 text-sm text-muted-foreground mt-6">
                        <li className="flex items-center">All features in Free</li>
                        <li className="flex items-center">Up to 20 team members</li>
                        <li className="flex items-center">Advanced collaboration tools</li>
                        <li className="flex items-center">Priority email support</li>
                    </ul>
                    <Button className="w-full mt-6" asChild>
                        <Link href="/auth">Choose Pro</Link>
                    </Button>
                </GlassCard>
                <GlassCard className="p-6">
                    <h3 className="text-2xl font-bold text-foreground">Enterprise</h3>
                    <p className="text-muted-foreground mt-2">Custom</p>
                    <ul className="space-y-2 text-sm text-muted-foreground mt-6">
                        <li className="flex items-center">All features in Pro</li>
                        <li className="flex items-center">Dedicated account manager</li>
                        <li className="flex items-center">Single Sign-On (SSO)</li>
                        <li className="flex items-center">Custom integrations</li>
                    </ul>
                    <Button className="w-full mt-6" asChild>
                        <Link href="/auth">Contact Us</Link>
                    </Button>
                </GlassCard>
            </div>
        </GlassCard>
      </SectionWrapper>

      {/* FAQ Section */}
      <Faq />

      {/* Final CTA Section */}
      <SectionWrapper>
        <GlassCard className="p-6 md:p-8 text-center">
          <h2 className="text-4xl font-bold text-foreground mb-4">Ready to Elevate Your Team?</h2>
          <Button size="lg" asChild>
            <Link href="/auth">Sign Up Now</Link>
          </Button>
        </GlassCard>
      </SectionWrapper>
    </main>
  );
}
