"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'How accurate is the translation?',
    answer: 'Our advanced AI focuses on preserving meaning and intent, not just words. We use context-aware translation that understands nuance, cultural references, and conversation flow to ensure you\'re truly understood.',
  },
  {
    question: 'Are my conversations private and secure?',
    answer: 'Absolutely. All conversations are protected with end-to-end encryption. We never store your personal messages, and our AI processes translations in real-time without retaining conversation data.',
  },
  {
    question: 'Which languages are supported?',
    answer: 'Tavu AI supports over 100 languages including English, Spanish, French, German, Japanese, Korean, Chinese, Arabic, Hindi, Portuguese, and many more. We\'re constantly adding new languages based on user needs.',
  },
  {
    question: 'Can I use this for real-time voice chat?',
    answer: 'Voice translation is coming soon! We\'re working on real-time voice-to-voice translation that will allow you to have natural conversations in different languages. Stay tuned for updates.',
  },
  {
    question: 'How does it work for businesses?',
    answer: 'Business plans include unlimited translations, team management tools, priority support, and advanced features like conversation analytics. Perfect for global teams and international client communication.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const faqVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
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

export function Faq() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 sm:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          <h2 className="text-4xl font-bold tracking-tight">Frequently Asked Questions</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Can't find the answer you're looking for? Reach out to our customer support team.
          </p>
        </motion.div>

        <motion.div 
          className="max-w-3xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                className="border-b border-border group"
                variants={faqVariants}
                whileHover={{ 
                  scale: 1.02,
                  transition: { type: "spring", stiffness: 400, damping: 17 }
                }}
              >
                <motion.button
                  className="w-full py-6 text-left flex items-center justify-between hover:bg-muted/30 rounded-lg px-4 -mx-4 transition-colors duration-200"
                  onClick={() => toggleFaq(index)}
                  whileHover={{ x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <span className="font-semibold text-lg group-hover:text-primary transition-colors duration-200">{faq.question}</span>
                  <motion.div 
                    animate={{ 
                      rotate: openIndex === index ? 180 : 0,
                      scale: openIndex === index ? 1.1 : 1
                    }}
                    transition={{ 
                      type: "spring", 
                      stiffness: 400, 
                      damping: 17 
                    }}
                  >
                    <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
                  </motion.div>
                </motion.button>
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 400, 
                        damping: 25,
                        opacity: { duration: 0.2 }
                      }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 px-4 -mx-4">
                        <motion.p 
                          className="text-muted-foreground leading-relaxed"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1, duration: 0.3 }}
                        >
                          {faq.answer}
                        </motion.p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
