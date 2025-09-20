// Global SWR configuration for consistent caching and performance
export const swrConfig = {
  // Revalidate the data every 5 minutes, or when the window is refocused
  revalidateOnFocus: true,
  refreshInterval: 300000, // 5 minutes in milliseconds
  
  // Keep data fresh but reduce unnecessary requests
  revalidateOnReconnect: true,
  revalidateIfStale: true,
  
  // Error retry configuration
  errorRetryCount: 3,
  errorRetryInterval: 5000,
  
  // Dedupe requests within 2 seconds
  dedupingInterval: 2000,
  
  // Performance optimizations
  shouldRetryOnError: (error) => {
    // Don't retry on 4xx errors (client errors)
    return error.status >= 500;
  },
  
  // Cache configuration
  keepPreviousData: true,
  
  // Loading timeout
  loadingTimeout: 10000, // 10 seconds
};

// Specific configurations for different types of data
export const swrConfigs = {
  // For frequently changing data (like user activity)
  realtime: {
    ...swrConfig,
    refreshInterval: 30000, // 30 seconds
    revalidateOnFocus: true,
  },
  
  // For relatively static data (like user profile, workspace settings)
  static: {
    ...swrConfig,
    refreshInterval: 600000, // 10 minutes
    revalidateOnFocus: false,
  },
  
  // For data that rarely changes (like audit logs)
  cache: {
    ...swrConfig,
    refreshInterval: 0, // No automatic refresh
    revalidateOnFocus: false,
    revalidateIfStale: false,
  },
};
