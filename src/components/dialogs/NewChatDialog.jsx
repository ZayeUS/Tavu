"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Users, Globe, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatedDialog } from '@/components/ui/AnimatedDialog';
import { cn } from '@/lib/utils';

export function NewChatDialog({ isOpen, onClose, onCreateGroup, onCreateGuestChat }) {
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
        case 'group':
          onCreateGroup();
          break;
        case 'guest':
          onCreateGuestChat();
          break;
        default:
          break;
      }
      // Don't call handleClose() here - let the parent component handle closing
      // when the new dialog opens
    }, 150);
  };

  const options = [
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
    <AnimatedDialog
      isOpen={isOpen}
      onClose={handleClose}
      title="Start a New Conversation"
      description="Choose how you'd like to connect"
      icon={UserPlus}
      maxWidth="max-w-sm"
    >
      <div className="space-y-3">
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
                        "w-full h-auto p-3 justify-start gap-3 rounded-lg border-2 transition-all duration-300",
                        option.bgColor,
                        option.borderColor,
                        isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                        "hover:shadow-md"
                      )}
                      onClick={() => handleOptionSelect(option.id)}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r flex-shrink-0",
                        option.color
                      )}>
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <h3 className={cn("font-semibold text-sm md:text-base", option.textColor)}>
                          {option.title}
                        </h3>
                        <p className={cn("text-xs md:text-sm mt-0.5", option.descColor)}>
                          {option.description}
                        </p>
                      </div>
                    </Button>
                  </motion.div>
                );
        })}
      </div>
    </AnimatedDialog>
  );
}
