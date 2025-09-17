"use client";

import { motion } from 'framer-motion';
import { UserPlus, Users, Zap } from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    title: '1. Sign Up',
    description: 'Create your account in seconds. No credit card required.',
  },
  {
    icon: Users,
    title: '2. Invite Your Team',
    description: 'Easily invite your team members to collaborate on projects.',
  },
  {
    icon: Zap,
    title: '3. Start Creating',
    description: 'Jump right in and start bringing your ideas to life, together.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 sm:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl font-bold tracking-tight">Get started in minutes</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Our platform is designed to be intuitive and easy to use, so you can focus on what matters most.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="text-center"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: 'easeOut', delay: index * 0.1 }}
            >
              <div className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <step.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
