"use client";

import { useEffect, useState } from 'react';
import { onUserStatusChanged } from '@/lib/firebase';
import { cn } from '@/lib/utils';

const StatusIndicator = ({ userId, className, size = "default" }) => {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!userId) return;

    // onUserStatusChanged returns an `unsubscribe` function
    const unsubscribe = onUserStatusChanged(userId, (newStatus) => {
      setStatus(newStatus);
    });

    // Cleanup the listener when the component unmounts
    return () => unsubscribe();
  }, [userId]);

  const isOnline = status?.state === 'online';

  const sizeClasses = {
    small: "w-2 h-2",
    default: "w-3 h-3",
    large: "w-4 h-4"
  };

  return (
    <div
      className={cn(
        'rounded-full transition-colors duration-300 border-2 border-background',
        sizeClasses[size],
        isOnline ? 'bg-green-500' : 'bg-gray-400',
        className
      )}
      title={isOnline ? 'Online' : 'Offline'}
    />
  );
};

export default StatusIndicator;
