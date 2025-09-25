"use client";

import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, Heart, Globe, Brain, Users, MessageCircle, Shield, Zap, Languages, Lock, LifeBuoy } from 'lucide-react';
import Link from 'next/link';
import HeroGeometric from '@/components/prebuilt/hero-geometric';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { LANGUAGES } from '@/lib/languages';
import { useIsMobile } from '@/hooks/use-mobile';
import { InteractiveDemo } from '@/components/landing/InteractiveDemo';
import { ContactUs } from '@/components/landing/ContactUs';

// Dynamically import below-the-fold components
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
  const isMobile = useIsMobile();
  
  // Mobile-responsive animation variants
  const getAnimationVariants = (baseVariants) => {
    if (isMobile) {
      return {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            when: "beforeChildren",
            staggerChildren: 0.1,
            delayChildren: 0.05,
          },
        },
      };
    }
    return baseVariants;
  };

  const getCardVariants = (baseVariants) => {
    if (isMobile) {
      return {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            type: "spring",
            stiffness: 200,
            damping: 20,
          },
        },
      };
    }
    return baseVariants;
  };
  
  const features = [
    { icon: Heart, title: 'Connect Generations', description: 'Bridge communication gaps between different generations and relatives. Share stories, traditions, and stay connected without language being a barrier.' },
    { icon: Globe, title: 'Unlock Global Growth', description: 'Enable clear, real-time communication for your international teams, clients, and partners. Build stronger global relationships, effortlessly.' },
    { icon: Brain, title: 'Meaning, Not Just Words', description: 'Our advanced AI preserves the nuance, context, and intent of your conversation, ensuring you\'re not just understood, but truly heard.' },
  ];

  const businessBenefits = [
    { icon: Globe, title: 'Expand Your Market Reach', description: 'Instantly translate your website, marketing materials, and product listings. Enter new international markets and convert global visitors into loyal customers.' },
    { icon: LifeBuoy, title: 'Deliver World-Class Support', description: 'Empower your support team to communicate with customers in any language, in real-time. Resolve issues faster, boost customer satisfaction, and build a global brand reputation.' },
    { icon: Users, title: 'Unify Your Global Team', description: 'Eliminate misunderstandings and boost productivity. Enable your international team members to collaborate seamlessly, each in their own native language, fostering clarity and inclusivity.' },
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

      {/* Interactive Demo Section */}
      <InteractiveDemo />

      {/* Scrolling Languages Section */}
      <SectionWrapper id="languages">
        <motion.div 
          className="text-center max-w-4xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Speak Any Language
          </h2>
          <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">
            Our AI supports 14 languages and dialects, making global communication effortless.
          </p>
        </motion.div>
        
        {/* Language Flags Grid */}
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-4 max-w-5xl mx-auto">
          {supportedLanguages.map((language, index) => (
            <motion.div 
              key={language.code} 
              className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-xl p-3 text-center group cursor-pointer relative overflow-hidden"
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                damping: 25,
                delay: index * 0.05
              }}
              whileHover={{ 
                y: -4,
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-300">{language.flag}</div>
                <h3 className="font-semibold text-foreground text-xs mb-1">{language.name}</h3>
                <p className="text-xs text-muted-foreground font-medium">{language.code}</p>
              </div>
            </motion.div>
          ))}
        </div>
        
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
      
      {/* Features Section */}
      <SectionWrapper id="features" className="bg-secondary/30">
        <motion.div 
          className="text-center max-w-4xl mx-auto mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Translation is Just the Beginning
          </h2>
          <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">
            We don't just translate words; we connect people by preserving the meaning and intent of the conversation.
          </p>
        </motion.div>
        <motion.div 
          className="grid md:grid-cols-3 gap-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={getAnimationVariants({
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                when: "beforeChildren",
                staggerChildren: 0.2,
                delayChildren: 0.1,
              },
            },
          })}
        >
          {features.map((feature, index) => (
            <motion.div 
              key={feature.title} 
              className="bg-card p-8 rounded-2xl text-center group relative overflow-hidden"
              variants={getCardVariants({
                hidden: { opacity: 0, y: 50, scale: 0.95 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 300,
                    damping: 25,
                  },
                },
              })}
              whileHover={!isMobile ? { 
                y: -8,
                scale: 1.02,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              } : {}}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mx-auto w-20 h-20 text-primary rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary/20 transition-colors duration-300">
                  <feature.icon className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </SectionWrapper>

      {/* Business Benefits Section - Bento Grid */}
      <SectionWrapper id="business-benefits">
        <motion.div 
          className="text-center max-w-4xl mx-auto mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Unlock Your Global Potential
          </h2>
          <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">
            Break down language barriers with real-time translation and seamless messaging. Connect with global customers and teams instantly.
          </p>
        </motion.div>
        
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={getAnimationVariants({
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                when: "beforeChildren",
                staggerChildren: 0.15,
                delayChildren: 0.1,
              },
            },
          })}
        >
          {/* Large Feature Card - Market Reach */}
          <motion.div 
            className="lg:col-span-2 lg:row-span-2 bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-3xl p-8 group relative overflow-hidden"
            variants={getCardVariants({
              hidden: { opacity: 0, y: 50, scale: 0.95 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                },
              },
            })}
            whileHover={!isMobile ? { 
              y: -8,
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            } : {}}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-primary/30 transition-colors duration-300">
                <Globe className="w-12 h-12 text-primary" />
              </div>
              <h3 className="text-3xl font-bold mb-4 text-foreground">Real-Time Global Messaging</h3>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Connect with customers and partners worldwide through instant, live-translated conversations. No language barriers, just seamless communication that builds trust and drives business growth.
              </p>
              <Link href="/auth" className="mt-8 inline-flex items-center text-primary font-semibold group-hover:translate-x-2 transition-transform duration-300">
                <span>Start Global Conversations</span>
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </motion.div>

          {/* Support Card */}
          <motion.div 
            className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20 rounded-3xl p-6 group relative overflow-hidden"
            variants={{
              hidden: { opacity: 0, y: 50, scale: 0.95 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                },
              },
            }}
            whileHover={{ 
              y: -8,
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-emerald-500/30 transition-colors duration-300">
                <LifeBuoy className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Live Customer Support</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Provide instant support to customers worldwide through live-translated chat conversations.
              </p>
            </div>
          </motion.div>

          {/* Team Card */}
          <motion.div 
            className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 rounded-3xl p-6 group relative overflow-hidden"
            variants={{
              hidden: { opacity: 0, y: 50, scale: 0.95 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                },
              },
            }}
            whileHover={{ 
              y: -8,
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-500/30 transition-colors duration-300">
                <Users className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">Team Messaging</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Enable seamless team communication across languages with real-time translated group chats.
              </p>
            </div>
          </motion.div>

          {/* Stats Card */}
          <motion.div 
            className="lg:col-span-2 bg-gradient-to-r from-orange-500/10 to-pink-500/10 border border-orange-500/20 rounded-3xl p-6 group relative overflow-hidden"
            variants={{
              hidden: { opacity: 0, y: 50, scale: 0.95 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                },
              },
            }}
            whileHover={{ 
              y: -8,
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 17 }
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold mb-2 text-foreground">Ready to Connect?</h3>
                <p className="text-muted-foreground">
                  Start real-time conversations with global customers and teams through instant translation.
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary mb-1">14+</div>
                <div className="text-sm text-muted-foreground">Languages</div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </SectionWrapper>

      {/* Pricing Section */}
      <SectionWrapper id="pricing" className="bg-gradient-to-br from-background via-secondary/20 to-background">
        <motion.div 
          className="text-center max-w-5xl mx-auto mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-6 text-xl text-muted-foreground max-w-3xl mx-auto">
            Start free, scale as you grow. No hidden fees, no surprises. Just powerful translation tools that work.
          </p>
        </motion.div>
        
        {/* MVP Notice */}
        <motion.div 
          className="text-center mb-8 max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-4">
            <p className="text-primary font-medium">
              All features available for MVP
            </p>
          </div>
        </motion.div>

        {/* Pricing Table */}
        <motion.div 
          className="max-w-6xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: {
              opacity: 1,
              y: 0,
              transition: {
                type: "spring",
                stiffness: 300,
                damping: 25,
              },
            },
          }}
        >
          {/* Desktop Table */}
          <div className="hidden lg:block">
            <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-6 font-semibold text-foreground">Feature</th>
                    <th className="text-center p-6 font-semibold text-foreground">
                      <div className="space-y-1">
                        <div>Free</div>
                        <div className="text-sm text-muted-foreground font-normal">For casual use</div>
                      </div>
                    </th>
                    <th className="text-center p-6 font-semibold text-foreground">
                      <div className="space-y-1">
                        <div>Tavu Pro</div>
                        <div className="text-sm text-muted-foreground font-normal">For individuals without limits</div>
                      </div>
                    </th>
                    <th className="text-center p-6 font-semibold text-foreground">
                      <div className="space-y-1">
                        <div>Tavu Business</div>
                        <div className="text-sm text-muted-foreground font-normal">For collaborative teams</div>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Messages/Day</td>
                    <td className="p-6 text-center text-muted-foreground">50</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Message Length</td>
                    <td className="p-6 text-center text-muted-foreground">150 characters</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Guest Chats</td>
                    <td className="p-6 text-center text-muted-foreground">5 per month</td>
                    <td className="p-6 text-center font-semibold text-foreground">25 per month</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Conversation History</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Guest Chat History</td>
                    <td className="p-6 text-center text-muted-foreground">Resets every 30 days</td>
                    <td className="p-6 text-center font-semibold text-foreground">1 year</td>
                    <td className="p-6 text-center font-semibold text-foreground">Unlimited</td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Priority Support</td>
                    <td className="p-6 text-center">
                      <CheckCircle className="w-5 h-5 mx-auto text-green-500" />
                    </td>
                    <td className="p-6 text-center">
                      <CheckCircle className="w-5 h-5 mx-auto text-green-500" />
                    </td>
                    <td className="p-6 text-center">
                      <CheckCircle className="w-5 h-5 mx-auto text-green-500" />
                    </td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">Team Workspaces</td>
                    <td className="p-6 text-center">
                      <div className="w-5 h-5 mx-auto bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">×</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="w-5 h-5 mx-auto bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">×</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-xs text-muted-foreground">(Coming Soon)</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="border-b border-border/30">
                    <td className="p-6 font-medium text-foreground">User Roles & Permissions</td>
                    <td className="p-6 text-center">
                      <div className="w-5 h-5 mx-auto bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">×</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="w-5 h-5 mx-auto bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">×</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-xs text-muted-foreground">(Coming Soon)</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-6 font-medium text-foreground">Centralized Billing</td>
                    <td className="p-6 text-center">
                      <div className="w-5 h-5 mx-auto bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">×</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="w-5 h-5 mx-auto bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">×</span>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-xs text-muted-foreground">(Coming Soon)</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-6">
            {/* Free Plan Mobile */}
            <motion.div 
              className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">Free</h3>
                <p className="text-muted-foreground text-sm">For casual use</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Messages/Day</span>
                  <span className="text-muted-foreground">50</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Message Length</span>
                  <span className="text-muted-foreground">150 characters</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Guest Chats</span>
                  <span className="text-muted-foreground">5 per month</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Conversation History</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Guest Chat History</span>
                  <span className="text-muted-foreground">Resets every 30 days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Priority Support</span>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
              </div>
            </motion.div>

            {/* Pro Plan Mobile */}
            <motion.div 
              className="bg-card/50 backdrop-blur-sm border border-primary/30 rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">Tavu Pro</h3>
                <p className="text-muted-foreground text-sm">For individuals without limits</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Messages/Day</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Message Length</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Guest Chats</span>
                  <span className="font-semibold text-foreground">25 per month</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Conversation History</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Guest Chat History</span>
                  <span className="font-semibold text-foreground">1 year</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Priority Support</span>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
              </div>
            </motion.div>

            {/* Business Plan Mobile */}
            <motion.div 
              className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">Tavu Business</h3>
                <p className="text-muted-foreground text-sm">For collaborative teams</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Messages/Day</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Message Length</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Guest Chats</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Conversation History</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Guest Chat History</span>
                  <span className="font-semibold text-foreground">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Priority Support</span>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Team Workspaces</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-xs text-muted-foreground">(Coming Soon)</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">User Roles & Permissions</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-xs text-muted-foreground">(Coming Soon)</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Centralized Billing</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-xs text-muted-foreground">(Coming Soon)</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
        

        {/* Additional Info */}
        <motion.div 
          className="text-center mt-16 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25, delay: 0.5 }}
        >
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-2xl p-8 border border-primary/20">
            <h3 className="text-xl font-semibold mb-3 text-foreground">No Credit Card Required</h3>
            <p className="text-muted-foreground">
              Start using Tavu AI immediately with our free plan. Upgrade to Business when you're ready for advanced features.
            </p>
          </div>
        </motion.div>
      </SectionWrapper>

      {/* FAQ Section */}
      <Faq />

      {/* Contact Us Section */}
      <ContactUs />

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
              <Button size="lg" asChild className="rounded-full px-10 py-7 text-xl shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-shadow duration-200 cursor-pointer">
                <Link href="/auth">Start for Free</Link>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </SectionWrapper>
    </main>
  );
}

