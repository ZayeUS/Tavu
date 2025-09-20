import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";

export function EmptyState({ icon, title, description, action }) {
  const IconComponent = icon;
  return (
    <motion.div 
      className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-muted rounded-lg text-center h-full"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <motion.div 
        className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-primary/10 text-primary"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 20 }}
      >
        <IconComponent className="w-8 h-8" />
      </motion.div>
      <motion.h2 
        className="text-2xl font-semibold tracking-tight"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {title}
      </motion.h2>
      <motion.p 
        className="mt-2 text-muted-foreground"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        {description}
      </motion.p>
      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button className="mt-6" onClick={action.onClick}>
              {action.label}
            </Button>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
