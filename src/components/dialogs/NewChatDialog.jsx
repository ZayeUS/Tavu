"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Users, Globe, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function NewChatDialog({ isOpen, onClose, onStartDirectChat, onCreateGroup, onCreateGuestChat }) {
  const [selectedOption, setSelectedOption] = useState(null);

  const handleClose = () => {
    setSelectedOption(null);
    onClose();
  };

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
    // Small delay for visual feedback
    setTimeout(() => {
      switch (option) {
        case 'direct':
          onStartDirectChat();
          break;
        case 'group':
          onCreateGroup();
          break;
        case 'guest':
          onCreateGuestChat();
          break;
        default:
          break;
      }
      handleClose();
    }, 150);
  };

  if (!isOpen) return null;

  const options = [
    {
      id: 'direct',
      title: 'Message a Connection',
      description: 'Chat with someone already in your network.',
      icon: MessageCircle,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
      borderColor: 'border-blue-200 dark:border-blue-800',
      textColor: 'text-blue-900 dark:text-blue-100',
      descColor: 'text-blue-700 dark:text-blue-300'
    },
    {
      id: 'group',
      title: 'Start a Group Chat',
      description: 'Collaborate with multiple people.',
      icon: Users,
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20',
      borderColor: 'border-green-200 dark:border-green-800',
      textColor: 'text-green-900 dark:text-green-100',
      descColor: 'text-green-700 dark:text-green-300'
    },
    {
      id: 'guest',
      title: 'Start a Guest Chat',
      description: 'Chat with someone not yet registered.',
      icon: Globe,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
      borderColor: 'border-purple-200 dark:border-purple-800',
      textColor: 'text-purple-900 dark:text-purple-100',
      descColor: 'text-purple-700 dark:text-purple-300'
    }
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <Card className="bg-background/95 backdrop-blur-sm border-border/50 shadow-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Start a New Conversation</CardTitle>
                    <CardDescription>
                      Choose how you'd like to connect
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {options.map((option, index) => {
                const IconComponent = option.icon;
                const isSelected = selectedOption === option.id;
                
                return (
                  <motion.div
                    key={option.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full h-auto p-4 justify-start gap-4 rounded-lg border-2 transition-all duration-300",
                        option.bgColor,
                        option.borderColor,
                        isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                        "hover:shadow-md"
                      )}
                      onClick={() => handleOptionSelect(option.id)}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-r",
                        option.color
                      )}>
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 text-left">
                        <h3 className={cn("font-semibold text-base", option.textColor)}>
                          {option.title}
                        </h3>
                        <p className={cn("text-sm mt-1", option.descColor)}>
                          {option.description}
                        </p>
                      </div>
                    </Button>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
