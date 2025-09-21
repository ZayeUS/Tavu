/**
 * Redis caching layer for improved performance
 * Provides caching for frequently accessed data
 */

// Mock Redis client for development
class MockRedisClient {
  constructor() {
    this.cache = new Map();
  }

  async get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    // Check expiration
    if (item.expires && Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  async set(key, value, ttl = 3600) {
    const expires = ttl > 0 ? Date.now() + (ttl * 1000) : null;
    this.cache.set(key, { value, expires });
  }

  async del(key) {
    this.cache.delete(key);
  }

  async exists(key) {
    return this.cache.has(key);
  }

  async expire(key, ttl) {
    const item = this.cache.get(key);
    if (item) {
      item.expires = Date.now() + (ttl * 1000);
    }
  }

  async flushall() {
    this.cache.clear();
  }
}

// Redis client (use real Redis in production)
let redisClient;

if (process.env.REDIS_URL) {
  // Use real Redis in production
  const Redis = require('redis');
  redisClient = Redis.createClient({
    url: process.env.REDIS_URL,
    retry_strategy: (options) => {
      if (options.error && options.error.code === 'ECONNREFUSED') {
        return new Error('The server refused the connection');
      }
      if (options.total_retry_time > 1000 * 60 * 60) {
        return new Error('Retry time exhausted');
      }
      if (options.attempt > 10) {
        return undefined;
      }
      return Math.min(options.attempt * 100, 3000);
    }
  });
} else {
  // Use mock Redis in development
  redisClient = new MockRedisClient();
}

/**
 * Cache service for managing Redis operations
 */
export class CacheService {
  /**
   * Get value from cache
   */
  static async get(key) {
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  /**
   * Set value in cache
   */
  static async set(key, value, ttl = 3600) {
    try {
      await redisClient.set(key, JSON.stringify(value), ttl);
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  /**
   * Delete value from cache
   */
  static async del(key) {
    try {
      await redisClient.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  /**
   * Check if key exists in cache
   */
  static async exists(key) {
    try {
      return await redisClient.exists(key);
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  /**
   * Set expiration for key
   */
  static async expire(key, ttl) {
    try {
      await redisClient.expire(key, ttl);
      return true;
    } catch (error) {
      console.error('Cache expire error:', error);
      return false;
    }
  }

  /**
   * Clear all cache
   */
  static async clear() {
    try {
      await redisClient.flushall();
      return true;
    } catch (error) {
      console.error('Cache clear error:', error);
      return false;
    }
  }
}

/**
 * Caching decorator for functions
 */
export function cacheable(ttl = 3600, keyGenerator = null) {
  return function(target, propertyName, descriptor) {
    const method = descriptor.value;

    descriptor.value = async function(...args) {
      const cacheKey = keyGenerator 
        ? keyGenerator(...args)
        : `${target.constructor.name}:${propertyName}:${JSON.stringify(args)}`;

      // Try to get from cache first
      const cached = await CacheService.get(cacheKey);
      if (cached !== null) {
        return cached;
      }

      // Execute original method
      const result = await method.apply(this, args);

      // Cache the result
      await CacheService.set(cacheKey, result, ttl);

      return result;
    };

    return descriptor;
  };
}

/**
 * User data caching
 */
export class UserCache {
  static async getUser(userId) {
    const key = `user:${userId}`;
    return await CacheService.get(key);
  }

  static async setUser(userId, userData, ttl = 3600) {
    const key = `user:${userId}`;
    return await CacheService.set(key, userData, ttl);
  }

  static async invalidateUser(userId) {
    const key = `user:${userId}`;
    return await CacheService.del(key);
  }

  static async getUserConnections(userId, status = 'accepted') {
    const key = `connections:${userId}:${status}`;
    return await CacheService.get(key);
  }

  static async setUserConnections(userId, connections, status = 'accepted', ttl = 1800) {
    const key = `connections:${userId}:${status}`;
    return await CacheService.set(key, connections, ttl);
  }

  static async invalidateUserConnections(userId) {
    const keys = [
      `connections:${userId}:accepted`,
      `connections:${userId}:pending`,
      `connections:${userId}:sent`
    ];
    
    return await Promise.all(keys.map(key => CacheService.del(key)));
  }
}

/**
 * Message caching
 */
export class MessageCache {
  static async getMessages(conversationId, page = 1, limit = 50) {
    const key = `messages:${conversationId}:${page}:${limit}`;
    return await CacheService.get(key);
  }

  static async setMessages(conversationId, messages, page = 1, limit = 50, ttl = 300) {
    const key = `messages:${conversationId}:${page}:${limit}`;
    return await CacheService.set(key, messages, ttl);
  }

  static async invalidateMessages(conversationId) {
    // Invalidate all message pages for this conversation
    const keys = [];
    for (let page = 1; page <= 10; page++) { // Assume max 10 pages
      keys.push(`messages:${conversationId}:${page}:50`);
    }
    
    return await Promise.all(keys.map(key => CacheService.del(key)));
  }

  static async addMessage(conversationId, message) {
    // Add message to cache if it exists
    const key = `messages:${conversationId}:1:50`;
    const cached = await CacheService.get(key);
    
    if (cached && Array.isArray(cached)) {
      cached.unshift(message);
      if (cached.length > 50) {
        cached.pop();
      }
      await CacheService.set(key, cached, 300);
    }
  }
}

/**
 * Guest chat caching
 */
export class GuestChatCache {
  static async getGuestChats(userId) {
    const key = `guest_chats:${userId}`;
    return await CacheService.get(key);
  }

  static async setGuestChats(userId, chats, ttl = 600) {
    const key = `guest_chats:${userId}`;
    return await CacheService.set(key, chats, ttl);
  }

  static async invalidateGuestChats(userId) {
    const key = `guest_chats:${userId}`;
    return await CacheService.del(key);
  }

  static async getGuestChatMessages(roomId, limit = 50) {
    const key = `guest_messages:${roomId}:${limit}`;
    return await CacheService.get(key);
  }

  static async setGuestChatMessages(roomId, messages, limit = 50, ttl = 300) {
    const key = `guest_messages:${roomId}:${limit}`;
    return await CacheService.set(key, messages, ttl);
  }

  static async invalidateGuestChatMessages(roomId) {
    const key = `guest_messages:${roomId}:50`;
    return await CacheService.del(key);
  }
}

/**
 * Search result caching
 */
export class SearchCache {
  static async getSearchResults(query, type = 'users') {
    const key = `search:${type}:${query}`;
    return await CacheService.get(key);
  }

  static async setSearchResults(query, results, type = 'users', ttl = 300) {
    const key = `search:${type}:${query}`;
    return await CacheService.set(key, results, ttl);
  }

  static async invalidateSearchResults(query, type = 'users') {
    const key = `search:${type}:${query}`;
    return await CacheService.del(key);
  }
}

/**
 * Workspace caching
 */
export class WorkspaceCache {
  static async getWorkspaceMembers(workspaceId) {
    const key = `workspace_members:${workspaceId}`;
    return await CacheService.get(key);
  }

  static async setWorkspaceMembers(workspaceId, members, ttl = 3600) {
    const key = `workspace_members:${workspaceId}`;
    return await CacheService.set(key, members, ttl);
  }

  static async invalidateWorkspaceMembers(workspaceId) {
    const key = `workspace_members:${workspaceId}`;
    return await CacheService.del(key);
  }

  static async getWorkspaceSettings(workspaceId) {
    const key = `workspace_settings:${workspaceId}`;
    return await CacheService.get(key);
  }

  static async setWorkspaceSettings(workspaceId, settings, ttl = 3600) {
    const key = `workspace_settings:${workspaceId}`;
    return await CacheService.set(key, settings, ttl);
  }

  static async invalidateWorkspaceSettings(workspaceId) {
    const key = `workspace_settings:${workspaceId}`;
    return await CacheService.del(key);
  }
}

/**
 * Cache warming utilities
 */
export class CacheWarmer {
  /**
   * Warm up user cache
   */
  static async warmUserCache(userId) {
    // This would typically fetch user data from database
    // and cache it for faster access
    console.log(`Warming cache for user: ${userId}`);
  }

  /**
   * Warm up frequently accessed data
   */
  static async warmFrequentData() {
    // Warm up commonly accessed data
    console.log('Warming up frequent data cache');
  }

  /**
   * Schedule cache warming
   */
  static scheduleCacheWarming() {
    // Schedule periodic cache warming
    setInterval(() => {
      this.warmFrequentData();
    }, 300000); // Every 5 minutes
  }
}

// Initialize cache warming in production
if (process.env.NODE_ENV === 'production') {
  CacheWarmer.scheduleCacheWarming();
}
