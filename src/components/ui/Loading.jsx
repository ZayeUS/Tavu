import { motion } from 'framer-motion';
import { useAnimationVariants } from '@/lib/animation-utils';

export const Loading = ({ text = "Loading...", size = "default" }) => {
  const { shouldAnimate } = useAnimationVariants();
  
  const sizeClasses = {
    small: "w-4 h-4",
    default: "w-8 h-8", 
    large: "w-12 h-12"
  };

  const textSizeClasses = {
    small: "text-sm",
    default: "text-base",
    large: "text-lg"
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      {/* Smooth pulsing dot loader */}
      <div className="relative">
        <motion.div
          className={`${sizeClasses[size]} bg-primary rounded-full`}
          animate={shouldAnimate ? {
            scale: [1, 1.2, 1],
            opacity: [0.7, 1, 0.7],
          } : {}}
          transition={shouldAnimate ? {
            duration: 1.5,
            ease: "easeInOut",
            repeat: Infinity,
          } : { duration: 0 }}
        />
        {/* Subtle glow effect */}
        <motion.div
          className={`absolute inset-0 ${sizeClasses[size]} bg-primary/20 rounded-full blur-sm`}
          animate={shouldAnimate ? {
            scale: [1, 1.4, 1],
            opacity: [0.3, 0.6, 0.3],
          } : {}}
          transition={shouldAnimate ? {
            duration: 1.5,
            ease: "easeInOut",
            repeat: Infinity,
            delay: 0.2,
          } : { duration: 0 }}
        />
      </div>
      
      {/* Smooth text animation */}
      <motion.p 
        className={`mt-4 text-muted-foreground ${textSizeClasses[size]}`}
        initial={shouldAnimate ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={shouldAnimate ? { delay: 0.3, duration: 0.5 } : { duration: 0 }}
      >
        {text}
      </motion.p>
    </div>
  );
};
