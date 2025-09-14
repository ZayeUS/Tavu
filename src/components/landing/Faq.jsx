"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
  {
    question: 'How secure is my data?',
    answer: 'We take security seriously. All data is encrypted in transit and at rest using industry-standard encryption. We\'re SOC 2 compliant and regularly undergo security audits to ensure your information is protected.',
  },
  {
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, absolutely! You can cancel your subscription at any time from your account settings. There are no cancellation fees, and you\'ll continue to have access to your data until the end of your billing period.',
  },
  {
    question: 'Do you offer team collaboration features?',
    answer: 'Yes! Our platform is built for teams. You can invite team members, assign roles and permissions, collaborate in real-time, and manage projects together. We support teams of all sizes, from small startups to large enterprises.',
  },
  {
    question: 'What kind of support do you provide?',
    answer: 'We offer comprehensive support including email support for all users, priority support for Pro and Enterprise customers, detailed documentation, and video tutorials. Our support team typically responds within 24 hours.',
  },
  {
    question: 'Is there a free trial available?',
    answer: 'Yes! We offer a free plan that includes core features and supports up to 5 team members. You can also start a 14-day free trial of our Pro plan to explore all features before committing.',
  },
  {
    question: 'Can I integrate with other tools?',
    answer: 'Absolutely! We offer integrations with popular tools like Slack, Google Workspace, Microsoft 365, and many others. Our API also allows for custom integrations to fit your specific workflow needs.',
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
      },
    },
  };

  return (
    <motion.section
      id="faq"
      className="relative py-20 bg-background/80 backdrop-blur-sm z-10"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={containerVariants}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <motion.h2 
            className="text-4xl font-bold"
            variants={itemVariants}
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p 
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            variants={itemVariants}
          >
            Have questions? We've got answers. Find everything you need to know about our platform.
          </motion.p>
        </div>

        <div className="max-w-3xl mx-auto">
          <motion.div 
            className="space-y-4"
            variants={containerVariants}
          >
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                className="border border-border rounded-lg overflow-hidden"
                variants={itemVariants}
              >
                <button
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
                  onClick={() => toggleFaq(index)}
                >
                  <span className="font-semibold text-lg">{faq.question}</span>
                  <motion.div
                    animate={{ rotate: openIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {openIndex === index ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-4">
                        <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div 
          className="text-center mt-12"
          variants={itemVariants}
        >
          <p className="text-muted-foreground mb-4">
            Still have questions? We're here to help!
          </p>
          <motion.a
            href="mailto:support@template.com"
            className="inline-flex items-center text-primary hover:text-primary/80 transition-colors font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Contact Support
          </motion.a>
        </motion.div>
      </div>
    </motion.section>
  );
}
