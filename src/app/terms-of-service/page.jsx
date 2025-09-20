"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TermsOfService() {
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
            <h1 className="text-4xl font-bold tracking-tight mb-4">Terms of Service</h1>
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
                <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  By accessing and using Tavu AI ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Tavu AI is an AI-powered real-time translation service that allows users to communicate across language barriers. The service processes messages through AI models to provide instant translation between over 100 languages.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. AI Model Processing</h2>
                <div className="space-y-4">
                  <p className="text-muted-foreground leading-relaxed">
                    <strong>Important Notice:</strong> By using Tavu AI, you acknowledge and agree that:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>All messages you send will be processed through our AI models for translation purposes</li>
                    <li>This processing is essential for the core functionality of our service</li>
                    <li>Messages are processed in real-time and are not permanently stored</li>
                    <li>We do not use your messages to train our AI models</li>
                    <li>Translation accuracy may vary and should not be relied upon for critical communications</li>
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. User Responsibilities</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">You agree to:</p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Use the service only for lawful purposes</li>
                  <li>Not send harmful, offensive, or inappropriate content</li>
                  <li>Not attempt to reverse engineer or compromise our AI systems</li>
                  <li>Respect the privacy and rights of other users</li>
                  <li>Not use the service for any illegal activities</li>
                  <li>Understand that translations are provided by AI and may contain errors</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">5. Service Availability</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We strive to maintain high service availability, but we do not guarantee uninterrupted access. The service may be temporarily unavailable due to maintenance, updates, or technical issues.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. Limitation of Liability</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Tavu AI is provided "as is" without warranties of any kind. We are not liable for any damages arising from the use of our translation services, including but not limited to:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground mt-4">
                  <li>Translation errors or inaccuracies</li>
                  <li>Miscommunication due to AI processing</li>
                  <li>Service interruptions or downtime</li>
                  <li>Loss of data or messages</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">7. Privacy and Data Protection</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Your privacy is important to us. Please review our Privacy Policy to understand how we handle your information. By using our service, you consent to the processing of your messages through our AI models as described in our Privacy Policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Intellectual Property</h2>
                <p className="text-muted-foreground leading-relaxed">
                  The Tavu AI service, including our AI models, algorithms, and technology, are protected by intellectual property laws. You may not copy, modify, or distribute our technology without permission.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. Termination</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We reserve the right to terminate or suspend your access to the service at any time, with or without notice, for any reason, including violation of these terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">10. Changes to Terms</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We may update these Terms of Service from time to time. We will notify users of any material changes by posting the new terms on this page and updating the "Last updated" date.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">11. Contact Information</h2>
                <p className="text-muted-foreground leading-relaxed">
                  If you have any questions about these Terms of Service, please contact us at:
                </p>
                <p className="text-muted-foreground leading-relaxed mt-2">
                  Email: <a href="mailto:leadershipscars@gmail.com" className="text-primary hover:underline">leadershipscars@gmail.com</a>
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">12. Governing Law</h2>
                <p className="text-muted-foreground leading-relaxed">
                  These terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law principles.
                </p>
              </section>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
