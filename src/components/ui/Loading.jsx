import { motion } from 'framer-motion';

export const Loading = ({ text = "Loading..." }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8">
      <motion.div
        className="w-8 h-8 bg-primary rounded-lg relative"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 180, 270, 360],
          borderRadius: ["20%", "50%", "20%", "50%", "20%"],
        }}
        transition={{
          duration: 2,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 0.2,
        }}
      >
        <motion.div
          className="absolute inset-1 bg-primary/30 rounded-lg"
          animate={{
            scale: [1, 0.8, 1],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 1.5,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 0.1,
          }}
        />
      </motion.div>
      <motion.p 
        className="mt-4 text-muted-foreground"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        {text}
      </motion.p>
    </div>
  );
};
