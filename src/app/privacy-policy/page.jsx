"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="mb-12">
            <Link href="/">
              <Button variant="ghost" className="mb-6 -ml-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <h1 className="text-4xl font-bold tracking-tight mb-4">Privacy Policy</h1>
            <p className="text-muted-foreground">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="prose prose-lg max-w-none"
          >
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Tavu AI ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI-powered translation service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-medium mb-2">2.1 Messages and Conversations</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      <strong>Important:</strong> All messages you send through Tavu AI are processed through our AI models for translation services. We do not store your personal conversations or messages permanently. Messages are processed in real-time and are not retained on our servers.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xl font-medium mb-2">2.2 Account Information</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      When you create an account, we collect your email address and any profile information you choose to provide.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xl font-medium mb-2">2.3 Usage Data</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      We collect information about how you use our service, including language preferences, feature usage, and performance metrics to improve our AI models.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>To provide real-time translation services through our AI models</li>
                  <li>To improve the accuracy and performance of our translation AI</li>
                  <li>To communicate with you about your account and our services</li>
                  <li>To ensure the security and integrity of our platform</li>
                  <li>To comply with legal obligations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. AI Model Processing</h2>
                <p className="text-muted-foreground leading-relaxed">
                  <strong>Critical Information:</strong> All messages sent through Tavu AI are processed by our AI models to provide translation services. This processing happens in real-time and is essential for the core functionality of our service. We do not use your messages to train our AI models or for any other purpose beyond providing translation services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">5. Data Security</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We implement industry-standard security measures to protect your information. All data transmission is encrypted, and we use secure protocols to ensure your messages are processed safely through our AI systems.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. Data Retention</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We do not permanently store your conversation messages. Messages are processed by our AI models in real-time and are not retained on our servers. Account information is retained only as long as your account is active.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">7. Your Rights</h2>
                <p className="text-muted-foreground leading-relaxed">
                  You have the right to access, update, or delete your account information. Since we don't store your messages, there are no stored conversations to access or delete.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Contact Us</h2>
                <p className="text-muted-foreground leading-relaxed">
                  If you have any questions about this Privacy Policy or our data practices, please contact us at:
                </p>
                <p className="text-muted-foreground leading-relaxed mt-2">
                  Email: <a href="mailto:leadershipscars@gmail.com" className="text-primary hover:underline">leadershipscars@gmail.com</a>
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. Changes to This Policy</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
                </p>
              </section>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
