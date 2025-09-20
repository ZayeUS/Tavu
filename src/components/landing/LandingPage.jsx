"use client";

import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, Zap, Users, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { LogoSlider } from './LogoSlider';
import HeroGeometric from '@/components/prebuilt/hero-geometric';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

// Dynamically import below-the-fold components
const HowItWorks = dynamic(() => import('./HowItWorks').then(mod => ({ default: mod.HowItWorks })), {
  loading: () => <Skeleton className="h-96 w-full" />,
  ssr: false
});

const Faq = dynamic(() => import('./Faq').then(mod => ({ default: mod.Faq })), {
  loading: () => <Skeleton className="h-96 w-full" />,
  ssr: false
});

const SectionWrapper = ({ children, className, id, ...props }) => (
  <motion.section
    id={id}
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
    className={`py-24 sm:py-32 ${className}`}
    {...props}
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
      {/* Hero Section with Geometric Background */}
      <div className="relative">
        <HeroGeometric 
          badge=""
          title1="The New Standard in"
          title2="Collaboration."
        />
      </div>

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
      <div id="how-it-works">
        <HowItWorks />
      </div>

      {/* Testimonials Section */}
      <SectionWrapper>
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Loved by teams everywhere</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            See how businesses just like yours are finding success with our platform.
          </p>
        </motion.div>
        <motion.div 
          className="grid lg:grid-cols-3 gap-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                when: "beforeChildren",
                staggerChildren: 0.2,
                delayChildren: 0.1,
              },
            },
          }}
        >
          {testimonials.map((testimonial, index) => (
            <motion.div 
              key={testimonial.name} 
              className="bg-card p-8 rounded-2xl group"
              variants={{
                hidden: { opacity: 0, y: 50, scale: 0.9 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 400,
                    damping: 25,
                  },
                },
              }}
              whileHover={{ 
                y: -10,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              }}
            >
              <p className="text-lg leading-relaxed text-foreground/80 mb-6">"{testimonial.content}"</p>
              <div className="flex items-center space-x-4">
                <motion.div 
                  className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center"
                  whileHover={{ 
                    scale: 1.1,
                    rotate: 5,
                    transition: { type: "spring", stiffness: 400, damping: 17 }
                  }}
                >
                  <span className="text-primary font-bold text-lg">{testimonial.name[0]}</span>
                </motion.div>
                <div>
                  <h3 className="font-semibold">{testimonial.name}</h3>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </SectionWrapper>
      
      {/* Pricing Section */}
      <SectionWrapper id="pricing" className="bg-secondary/30">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Find the right plan for you</h2>
          <p className="mt-4 text-lg text-muted-foreground">Simple pricing. No hidden fees. Advanced features for teams of all sizes.</p>
        </motion.div>
        <motion.div 
          className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto items-start"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                when: "beforeChildren",
                staggerChildren: 0.2,
                delayChildren: 0.1,
              },
            },
          }}
        >
          
          {/* Free Plan */}
          <motion.div 
            className="bg-card border border-border rounded-2xl p-8 text-center flex flex-col h-full group"
            variants={{
              hidden: { opacity: 0, y: 50, scale: 0.9 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                },
              },
            }}
            whileHover={{ 
              y: -10,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <h3 className="text-2xl font-bold">Free</h3>
            <p className="text-4xl font-bold mt-4">$0<span className="text-lg font-medium text-muted-foreground">/mo</span></p>
            <ul className="space-y-4 text-muted-foreground mt-8 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Access to core features</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Up to 5 team members</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Basic analytics</li>
            </ul>
            <motion.div className="w-full mt-auto">
              <Button variant="outline" className="w-full rounded-full py-6 text-lg group-hover:border-primary group-hover:text-primary transition-colors duration-200">
                <Link href="/auth">Get Started</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Pro Plan */}
          <motion.div 
            className="bg-card border-2 border-primary rounded-2xl p-8 text-center relative flex flex-col h-full shadow-2xl shadow-primary/10 group"
            variants={{
              hidden: { opacity: 0, y: 50, scale: 0.9 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                },
              },
            }}
            whileHover={{ 
              y: -15,
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <motion.div 
              className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              Most Popular
            </motion.div>
            <h3 className="text-2xl font-bold">Pro</h3>
            <p className="text-4xl font-bold mt-4">$20<span className="text-lg font-medium text-muted-foreground">/mo</span></p>
            <ul className="space-y-4 text-muted-foreground mt-8 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />All features in Free</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Up to 20 team members</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Advanced collaboration</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Priority support</li>
            </ul>
            <motion.div className="w-full mt-auto">
              <Button className="w-full rounded-full py-6 text-lg group-hover:shadow-lg group-hover:shadow-primary/20 transition-shadow duration-200">
                <Link href="/auth">Choose Pro</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Enterprise Plan */}
          <motion.div 
            className="bg-card border border-border rounded-2xl p-8 text-center flex flex-col h-full group"
            variants={{
              hidden: { opacity: 0, y: 50, scale: 0.9 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                },
              },
            }}
            whileHover={{ 
              y: -10,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <h3 className="text-2xl font-bold">Enterprise</h3>
            <p className="text-4xl font-bold mt-4">Custom</p>
            <ul className="space-y-4 text-muted-foreground mt-8 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />All features in Pro</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Dedicated support</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />SSO & integrations</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Advanced security</li>
            </ul>
            <motion.div className="w-full mt-auto">
              <Button variant="outline" className="w-full rounded-full py-6 text-lg group-hover:border-primary group-hover:text-primary transition-colors duration-200">
                <Link href="/auth">Contact Us</Link>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </SectionWrapper>

      {/* FAQ Section */}
      <Faq />

      {/* Final CTA Section */}
      <SectionWrapper>
        <motion.div 
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Ready to build your best work?</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Start your free trial today. No credit card required. Cancel anytime.
          </p>
          <motion.div 
            className="mt-10"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ 
              type: "spring", 
              stiffness: 400, 
              damping: 25,
              delay: 0.2 
            }}
          >
            <motion.div
              whileHover={{ 
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              }}
              whileTap={{ scale: 0.95 }}
            >
              <Button size="lg" asChild className="rounded-full px-10 py-7 text-xl shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-shadow duration-200">
                <Link href="/auth">Start for Free</Link>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </SectionWrapper>
    </main>
  );
}
