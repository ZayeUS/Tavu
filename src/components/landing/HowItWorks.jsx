"use client";

import { motion } from 'framer-motion';
import { UserPlus, Users, MessageCircle } from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    title: '1. Create Your Free Account',
    description: 'Sign up in seconds. No credit card required. Start connecting immediately.',
    color: '#3B82F6',
  },
  {
    icon: Users,
    title: '2. Invite Your Team or Family',
    description: 'Add family members or colleagues. Everyone can join the conversation.',
    color: '#10B981',
  },
  {
    icon: MessageCircle,
    title: '3. Start a Conversation in Any Language',
    description: 'Type in your native language. Watch as others understand you instantly.',
    color: '#F59E0B',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
}

const stepVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.8 },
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
}

const iconVariants = {
  hidden: { scale: 0, rotate: -180 },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 17,
      delay: 0.2,
    },
  },
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 sm:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Start Connecting in 30 Seconds</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Experience the magic of real-time translation. Break down language barriers and connect with anyone, anywhere.
          </p>
        </motion.div>

        <motion.div 
          className="grid md:grid-cols-3 gap-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="text-center group"
              variants={stepVariants}
              whileHover={{ 
                y: -10,
                transition: { type: "spring", stiffness: 400, damping: 17 }
              }}
            >
              <motion.div 
                className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 relative overflow-hidden group-hover:bg-primary/20 transition-colors duration-300"
                variants={iconVariants}
                whileHover={{ 
                  scale: 1.1,
                  rotate: 5,
                  transition: { type: "spring", stiffness: 400, damping: 17 }
                }}
              >
                <motion.div
                  className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100"
                  style={{ 
                    background: `radial-gradient(circle, ${step.color}20 0%, transparent 70%)`
                  }}
                  transition={{ duration: 0.3 }}
                />
                <step.icon className="w-8 h-8 relative z-10" />
              </motion.div>
              <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
