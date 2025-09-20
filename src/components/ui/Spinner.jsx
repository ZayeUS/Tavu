import { motion } from 'framer-motion';
import { useAnimationVariants } from '@/lib/animation-utils';

export const Spinner = ({ size = "default", className = "" }) => {
  const { shouldAnimate } = useAnimationVariants();
  
  const sizeClasses = {
    small: "w-4 h-4",
    default: "w-6 h-6", 
    large: "w-8 h-8"
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} ${className}`}
      animate={shouldAnimate ? { rotate: 360 } : {}}
      transition={shouldAnimate ? {
        duration: 1,
        ease: "linear",
        repeat: Infinity,
      } : { duration: 0 }}
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.circle
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="60 40"
          initial={shouldAnimate ? { pathLength: 0 } : { pathLength: 1 }}
          animate={{ pathLength: 1 }}
          transition={shouldAnimate ? {
            duration: 1.5,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "reverse",
          } : { duration: 0 }}
        />
      </svg>
    </motion.div>
  );
};

export const PulseLoader = ({ size = "default", className = "" }) => {
  const { shouldAnimate } = useAnimationVariants();
  
  const sizeClasses = {
    small: "w-2 h-2",
    default: "w-3 h-3", 
    large: "w-4 h-4"
  };

  return (
    <div className={`flex space-x-1 ${className}`}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={`${sizeClasses[size]} bg-primary rounded-full`}
          animate={shouldAnimate ? {
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          } : {}}
          transition={shouldAnimate ? {
            duration: 0.8,
            ease: "easeInOut",
            repeat: Infinity,
            delay: index * 0.2,
          } : { duration: 0 }}
        />
      ))}
    </div>
  );
};

export const BounceLoader = ({ size = "default", className = "" }) => {
  const sizeClasses = {
    small: "w-2 h-2",
    default: "w-3 h-3", 
    large: "w-4 h-4"
  };

  return (
    <div className={`flex space-x-1 ${className}`}>
      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className={`${sizeClasses[size]} bg-primary rounded-full`}
          animate={{
            y: [0, -8, 0],
          }}
          transition={{
            duration: 0.6,
            ease: "easeInOut",
            repeat: Infinity,
            delay: index * 0.1,
          }}
        />
      ))}
    </div>
  );
};
