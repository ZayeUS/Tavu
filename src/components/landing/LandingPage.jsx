"use client";

import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, Heart, Globe, Brain, Users, MessageCircle, Shield, Zap, Languages, Lock } from 'lucide-react';
import Link from 'next/link';
import { LogoSlider } from './LogoSlider';
import HeroGeometric from '@/components/prebuilt/hero-geometric';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { LANGUAGES } from '@/lib/languages';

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
    { icon: Heart, title: 'Connect Generations', description: 'Bridge communication gaps between different generations and relatives. Share stories, traditions, and stay connected without language being a barrier.' },
    { icon: Globe, title: 'Unlock Global Growth', description: 'Enable clear, real-time communication for your international teams, clients, and partners. Build stronger global relationships, effortlessly.' },
    { icon: Brain, title: 'Meaning, Not Just Words', description: 'Our advanced AI preserves the nuance, context, and intent of your conversation, ensuring you\'re not just understood, but truly heard.' },
  ];

  const whyChooseFeatures = [
    { icon: Zap, title: 'Lightning Fast', description: 'Real-time translation that feels instant. No delays, no waiting - just seamless communication.' },
    { icon: Languages, title: '14 Languages', description: 'From Spanish to Japanese, Arabic to Hindi - communicate in any language you need.' },
    { icon: Brain, title: 'AI-Powered', description: 'Advanced artificial intelligence ensures accurate translations that preserve meaning and context.' },
    { icon: Users, title: 'Easy to Use', description: 'Simple interface that anyone can use. Start translating conversations in seconds, not minutes.' },
  ];

  // Use shared language configuration, mapping to the format expected by the landing page
  const supportedLanguages = LANGUAGES.map(lang => ({
    name: lang.name,
    flag: lang.flag,
    code: lang.code.toUpperCase()
  }));


  return (
    <main className="bg-background text-foreground antialiased">
      {/* Hero Section with Geometric Background */}
      <div className="relative">
        <HeroGeometric 
          badge="AI-Powered Translation"
          title1="Speak Your Language."
          title2="Understand the World."
        />
      </div>

      {/* "Trusted By" Section */}
      <SectionWrapper>
        <div className="text-center">
          <h2 className="text-sm font-semibold text-muted-foreground tracking-wider uppercase">
            Connecting Teams and Families Across the Globe
          </h2>
        </div>
        <LogoSlider />
      </SectionWrapper>
      
      {/* Features Section */}
      <SectionWrapper id="features" className="bg-secondary/30">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-bold tracking-tight">Translation is Just the Beginning</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            We don't just translate words; we connect people by preserving the meaning and intent of the conversation.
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

      {/* Why Choose Tavu AI Section */}
      <SectionWrapper>
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Why Choose Tavu AI?</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Experience the future of communication with our cutting-edge AI translation technology.
          </p>
        </motion.div>
        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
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
          {whyChooseFeatures.map((feature) => (
            <motion.div 
              key={feature.title} 
              className="bg-card p-8 rounded-2xl text-center group"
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
              <div className="mx-auto w-16 h-16 text-primary rounded-full flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
                <feature.icon className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </SectionWrapper>

      {/* Supported Languages Section */}
      <SectionWrapper className="bg-secondary/30">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Speak Any Language</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Our AI supports 14 languages and dialects, making global communication effortless.
          </p>
        </motion.div>
        <motion.div 
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6 max-w-6xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                when: "beforeChildren",
                staggerChildren: 0.1,
                delayChildren: 0.1,
              },
            },
          }}
        >
          {supportedLanguages.map((language) => (
            <motion.div 
              key={language.code} 
              className="bg-card p-6 rounded-xl text-center group cursor-pointer"
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.9 },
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
                y: -5,
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              }}
            >
              <div className="text-3xl mb-3">{language.flag}</div>
              <h3 className="font-semibold text-sm mb-1">{language.name}</h3>
              <p className="text-xs text-muted-foreground">{language.code}</p>
            </motion.div>
          ))}
        </motion.div>
        <motion.div 
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25, delay: 0.5 }}
        >
          <p className="text-muted-foreground">
            And many more languages coming soon...
          </p>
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
          <h2 className="text-4xl font-bold tracking-tight">Find the Plan That's Right for You</h2>
          <p className="mt-4 text-lg text-muted-foreground">Choose the perfect plan for your communication needs, from personal use to business growth.</p>
        </motion.div>
        <motion.div 
          className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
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
          {/* Personal Plan */}
          <motion.div 
            className="bg-card border-2 border-border rounded-2xl p-8 text-center relative group"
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
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <h3 className="text-2xl font-bold mb-2">Personal</h3>
            <p className="text-4xl font-bold mb-2">$0</p>
            <p className="text-muted-foreground mb-8">Best for: Individuals and small, informal teams</p>
            <ul className="space-y-4 text-muted-foreground mb-10 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Unlimited Personal & Group Chats</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Anonymous Guest Chat Links</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />3 Workspaces</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Up to 5 Workspace Members</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />30-day Message History</li>
            </ul>
            <motion.div className="w-full">
              <Button size="lg" className="w-full rounded-full py-6 text-xl group-hover:shadow-lg group-hover:shadow-primary/20 transition-shadow duration-200">
                <Link href="/auth">Get Started for Free</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Business Plan */}
          <motion.div 
            className="bg-card border-2 border-primary rounded-2xl p-8 text-center relative shadow-2xl shadow-primary/10 group"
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
              className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-6 py-2 rounded-full text-sm font-semibold"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              Pro
            </motion.div>
            <h3 className="text-2xl font-bold mb-2">Business</h3>
            <p className="text-4xl font-bold mb-2">Coming Soon</p>
            <p className="text-muted-foreground mb-8">Best for: Growing businesses that need advanced features and security</p>
            <ul className="space-y-4 text-muted-foreground mb-10 text-left">
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Everything in Personal, plus:</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Unlimited Workspaces</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Unlimited Workspace Members</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Unlimited Message History</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Team Audit Log</li>
              <li className="flex items-center"><CheckCircle className="w-5 h-5 text-primary mr-3" />Priority Support</li>
            </ul>
            <motion.div className="w-full">
              <Button size="lg" className="w-full rounded-full py-6 text-xl group-hover:shadow-lg group-hover:shadow-primary/20 transition-shadow duration-200" disabled>
                Coming Soon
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
          <h2 className="text-4xl font-bold tracking-tight">Ready to Connect?</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Break down language barriers and start your first global conversation today. No credit card required.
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
