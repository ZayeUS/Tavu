"use client";

import { motion } from 'framer-motion';
import { UserPlus, Users, Zap } from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    title: 'Sign Up',
    description: 'Create your account in seconds with just your email address. No credit card required to get started.',
  },
  {
    icon: Users,
    title: 'Invite Your Team',
    description: 'Send invitations to your team members and set up roles and permissions to match your workflow.',
  },
  {
    icon: Zap,
    title: 'Start Collaborating',
    description: 'Begin working together immediately with our intuitive tools designed for seamless team collaboration.',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

export function HowItWorks() {
  return (
    <motion.section
      id="how-it-works"
      className="relative py-20 bg-background/80 backdrop-blur-sm z-10"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={containerVariants}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <motion.h2 
            className="text-4xl font-bold"
            variants={itemVariants}
          >
            How It Works
          </motion.h2>
          <motion.p 
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            variants={itemVariants}
          >
            Get started with our platform in three simple steps. From signup to collaboration, we've made it effortless.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="text-center"
              variants={itemVariants}
            >
              <div className="relative mb-6">
                <div className="mx-auto w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                  <step.icon className="w-10 h-10" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="text-center mt-12"
          variants={itemVariants}
        >
          <motion.div
            className="inline-flex items-center space-x-2 text-sm text-muted-foreground"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            <span>Ready to get started?</span>
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}
