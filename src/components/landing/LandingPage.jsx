"use client";

import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, Zap, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { LogoSlider } from './LogoSlider';
import { HowItWorks } from './HowItWorks';
import { Faq } from './Faq';
import { motion } from 'framer-motion';

const SectionWrapper = ({ children, className }) => (
  <motion.section
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
    className={`py-24 sm:py-32 ${className}`}
  >
    <div className="container mx-auto px-6 lg:px-8">{children}</div>
  </motion.section>
);

export function LandingPage() {
  const features = [
    { icon: Users, title: 'Collaborate Seamlessly', description: 'Manage your team with intuitive tools that make collaboration a breeze.' },
    { icon: Zap, title: 'Work at Lightspeed', description: 'Experience a new level of performance and responsiveness.' },
    { icon: ShieldCheck, title: 'Trust in Our Security', description: 'Your data is safe with our enterprise-grade security features.' },
  ];

  const testimonials = [
    {
      name: 'Casey Miller',
      role: 'Founder, Tech Innovators',
      content: 'This is the game-changer we’ve been looking for. The performance is incredible, and it has completely streamlined our workflow.',
      avatar: '/avatars/01.png',
    },
    {
      name: 'Jordan Smith',
      role: 'Head of Design, Creative Minds',
      content: 'An interface that’s both powerful and beautiful. It’s rare to find a tool that the whole team genuinely loves to use.',
      avatar: '/avatars/02.png',
    },
    {
      name: 'Taylor Brooks',
      role: 'CTO, Future Systems',
      content: 'From a technical standpoint, it’s flawless. Secure, scalable, and incredibly fast. It integrates perfectly with our stack.',
      avatar: '/avatars/03.png',
    },
  ];

  return (
    <main className="bg-background text-foreground antialiased">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center text-center px-6 pt-24">
        <div className="max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70"
          >
            The New Standard in Collaboration.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            A faster, more intuitive way to get things done. Bring your team together and move your business forward.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="mt-10 flex justify-center gap-4"
          >
            <Button size="lg" asChild className="rounded-full px-8 py-6 text-lg">
              <Link href="/auth">Get Started</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-full px-8 py-6 text-lg">
              <Link href="#features">
                Learn More <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* "Trusted By" Section */}
      <SectionWrapper>
        <div className="text-center">
          <h2 className="text-sm font-semibold text-muted-foreground tracking-wider uppercase">
            Powering the world's best teams
          </h2>
        </div>
        <LogoSlider />
      </SectionWrapper>
      
      {/* Features Section */}
      <SectionWrapper id="features" className="bg-secondary/30">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-bold tracking-tight">Everything you need. Nothing you don’t.</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Our platform is engineered for speed, designed for clarity, and built for teamwork.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="bg-card p-8 rounded-2xl text-center">
              <div className="mx-auto w-16 h-16 text-primary rounded-full flex items-center justify-center mb-6">
                <feature.icon className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* How It Works Section */}
      <HowItWorks />

      {/* Testimonials Section */}
      <SectionWrapper>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-bold tracking-tight">Loved by teams everywhere</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            See how businesses just like yours are finding success with our platform.
          </p>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="bg-card p-8 rounded-2xl">
              <p className="text-lg leading-relaxed text-foreground/80 mb-6">"{testimonial.content}"</p>
              <div className="flex items-center space-x-4">
                {/* <img className="w-12 h-12 rounded-full" src={testimonial.avatar} alt={testimonial.name} /> */}
                <div>
                  <h3 className="font-semibold">{testimonial.name}</h3>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionWrapper>
      
      {/* Pricing Section */}
      <SectionWrapper className="bg-secondary/30">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-bold tracking-tight">Find the right plan for you</h2>
          <p className="mt-4 text-lg text-muted-foreground">Simple pricing. No hidden fees. Advanced features for teams of all sizes.</p>
        </div>
        <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto items-start">
          
          {/* Free Plan */}
          <div className="bg-card border border-border rounded-2xl p-8 text-center flex flex-col h-full">
            <h3 className="text-2xl font-bold">Free</h3>
            <p className="text-4xl font-bold mt-4">$0<span className="text-lg font-medium text-muted-foreground">/mo</span></p>
            <ul className="space-y-4 text-muted-foreground mt-8 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Access to core features</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Up to 5 team members</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Basic analytics</li>
            </ul>
            <Button variant="outline" className="w-full mt-auto rounded-full py-6 text-lg">
              <Link href="/auth">Get Started</Link>
            </Button>
          </div>

          {/* Pro Plan */}
          <div className="bg-card border-2 border-primary rounded-2xl p-8 text-center relative flex flex-col h-full shadow-2xl shadow-primary/10">
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
              Most Popular
            </div>
            <h3 className="text-2xl font-bold">Pro</h3>
            <p className="text-4xl font-bold mt-4">$20<span className="text-lg font-medium text-muted-foreground">/mo</span></p>
            <ul className="space-y-4 text-muted-foreground mt-8 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />All features in Free</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Up to 20 team members</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Advanced collaboration</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Priority support</li>
            </ul>
            <Button className="w-full mt-auto rounded-full py-6 text-lg">
              <Link href="/auth">Choose Pro</Link>
            </Button>
          </div>

          {/* Enterprise Plan */}
          <div className="bg-card border border-border rounded-2xl p-8 text-center flex flex-col h-full">
            <h3 className="text-2xl font-bold">Enterprise</h3>
            <p className="text-4xl font-bold mt-4">Custom</p>
            <ul className="space-y-4 text-muted-foreground mt-8 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />All features in Pro</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Dedicated support</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />SSO & integrations</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Advanced security</li>
            </ul>
            <Button variant="outline" className="w-full mt-auto rounded-full py-6 text-lg">
              <Link href="/auth">Contact Us</Link>
            </Button>
          </div>
        </div>
      </SectionWrapper>

      {/* FAQ Section */}
      <Faq />

      {/* Final CTA Section */}
      <SectionWrapper>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold tracking-tight">Ready to build your best work?</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Start your free trial today. No credit card required. Cancel anytime.
          </p>
          <div className="mt-10">
            <Button size="lg" asChild className="rounded-full px-10 py-7 text-xl">
              <Link href="/auth">Start for Free</Link>
            </Button>
          </div>
        </div>
      </SectionWrapper>
    </main>
  );
}
