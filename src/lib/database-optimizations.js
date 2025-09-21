/**
 * Database optimization utilities
 * Provides query optimization, indexing recommendations, and caching strategies
 */

/**
 * Database indexing recommendations
 * These should be added to your PostgreSQL database
 */
export const DATABASE_INDEXES = [
  // Messages table indexes
  {
    table: 'messages',
    columns: ['conversation_id', 'created_at'],
    name: 'idx_messages_conversation_created',
    type: 'btree'
  },
  {
    table: 'messages',
    columns: ['sender_id', 'created_at'],
    name: 'idx_messages_sender_created',
    type: 'btree'
  },
  {
    table: 'messages',
    columns: ['conversation_id', 'sender_id'],
    name: 'idx_messages_conversation_sender',
    type: 'btree'
  },

  // Conversations table indexes
  {
    table: 'conversations',
    columns: ['user_id', 'created_at'],
    name: 'idx_conversations_user_created',
    type: 'btree'
  },
  {
    table: 'conversations',
    columns: ['type', 'created_at'],
    name: 'idx_conversations_type_created',
    type: 'btree'
  },

  // Users table indexes
  {
    table: 'users',
    columns: ['username'],
    name: 'idx_users_username',
    type: 'btree',
    unique: true
  },
  {
    table: 'users',
    columns: ['email'],
    name: 'idx_users_email',
    type: 'btree',
    unique: true
  },
  {
    table: 'users',
    columns: ['full_name'],
    name: 'idx_users_full_name',
    type: 'btree'
  },

  // Connections table indexes
  {
    table: 'connections',
    columns: ['requester_id', 'status'],
    name: 'idx_connections_requester_status',
    type: 'btree'
  },
  {
    table: 'connections',
    columns: ['recipient_id', 'status'],
    name: 'idx_connections_recipient_status',
    type: 'btree'
  },
  {
    table: 'connections',
    columns: ['requester_id', 'recipient_id'],
    name: 'idx_connections_requester_recipient',
    type: 'btree',
    unique: true
  },

  // Guest chat rooms indexes
  {
    table: 'guest_chat_rooms',
    columns: ['created_at'],
    name: 'idx_guest_chat_rooms_created',
    type: 'btree'
  },
  {
    table: 'guest_chat_rooms',
    columns: ['is_active', 'created_at'],
    name: 'idx_guest_chat_rooms_active_created',
    type: 'btree'
  },

  // Workspace members indexes
  {
    table: 'workspace_members',
    columns: ['workspace_id', 'user_id'],
    name: 'idx_workspace_members_workspace_user',
    type: 'btree',
    unique: true
  },
  {
    table: 'workspace_members',
    columns: ['user_id', 'role'],
    name: 'idx_workspace_members_user_role',
    type: 'btree'
  },

  // Audit log indexes
  {
    table: 'audit_logs',
    columns: ['user_id', 'created_at'],
    name: 'idx_audit_logs_user_created',
    type: 'btree'
  },
  {
    table: 'audit_logs',
    columns: ['action', 'created_at'],
    name: 'idx_audit_logs_action_created',
    type: 'btree'
  },
  {
    table: 'audit_logs',
    columns: ['workspace_id', 'created_at'],
    name: 'idx_audit_logs_workspace_created',
    type: 'btree'
  }
];

/**
 * Query optimization utilities
 */
export class QueryOptimizer {
  /**
   * Optimize message queries with pagination
   */
  static optimizeMessageQuery(conversationId, limit = 50, offset = 0) {
    return {
      query: `
        SELECT m.*, u.full_name as sender_name, u.profile_url as sender_avatar
        FROM messages m
        LEFT JOIN users u ON m.sender_id = u.id
        WHERE m.conversation_id = $1
        ORDER BY m.created_at DESC
        LIMIT $2 OFFSET $3
      `,
      params: [conversationId, limit, offset],
      explain: 'Uses index on conversation_id and created_at for efficient pagination'
    };
  }

  /**
   * Optimize user search queries
   */
  static optimizeUserSearchQuery(searchTerm, limit = 20) {
    return {
      query: `
        SELECT id, username, full_name, profile_url, is_discoverable
        FROM users
        WHERE is_discoverable = true
        AND (
          username ILIKE $1 OR
          full_name ILIKE $1
        )
        ORDER BY 
          CASE 
            WHEN username ILIKE $2 THEN 1
            WHEN full_name ILIKE $2 THEN 2
            ELSE 3
          END,
          full_name
        LIMIT $3
      `,
      params: [`%${searchTerm}%`, `${searchTerm}%`, limit],
      explain: 'Uses indexes on username and full_name with ILIKE for case-insensitive search'
    };
  }

  /**
   * Optimize connection queries
   */
  static optimizeConnectionsQuery(userId, status = 'accepted') {
    return {
      query: `
        SELECT c.*, u.full_name, u.username, u.profile_url
        FROM connections c
        JOIN users u ON (
          CASE 
            WHEN c.requester_id = $1 THEN c.recipient_id
            ELSE c.requester_id
          END
        ) = u.id
        WHERE (c.requester_id = $1 OR c.recipient_id = $1)
        AND c.status = $2
        ORDER BY c.updated_at DESC
      `,
      params: [userId, status],
      explain: 'Uses indexes on requester_id and recipient_id for efficient connection lookup'
    };
  }

  /**
   * Optimize guest chat queries
   */
  static optimizeGuestChatQuery(userId, limit = 20) {
    return {
      query: `
        SELECT gcr.*, 
               COUNT(gcm.id) as message_count,
               MAX(gcm.created_at) as last_message_at
        FROM guest_chat_rooms gcr
        LEFT JOIN guest_chat_messages gcm ON gcr.id = gcm.room_id
        WHERE gcr.host_id = $1
        GROUP BY gcr.id
        ORDER BY last_message_at DESC NULLS LAST, gcr.created_at DESC
        LIMIT $2
      `,
      params: [userId, limit],
      explain: 'Uses indexes on host_id and created_at with aggregation for message counts'
    };
  }
}

/**
 * Caching strategies
 */
export class CacheStrategy {
  /**
   * Get cache key for user data
   */
  static getUserCacheKey(userId) {
    return `user:${userId}`;
  }

  /**
   * Get cache key for conversation messages
   */
  static getMessagesCacheKey(conversationId, page = 1, limit = 50) {
    return `messages:${conversationId}:${page}:${limit}`;
  }

  /**
   * Get cache key for user connections
   */
  static getConnectionsCacheKey(userId, status = 'accepted') {
    return `connections:${userId}:${status}`;
  }

  /**
   * Get cache key for guest chats
   */
  static getGuestChatsCacheKey(userId) {
    return `guest_chats:${userId}`;
  }

  /**
   * Get cache key for workspace members
   */
  static getWorkspaceMembersCacheKey(workspaceId) {
    return `workspace_members:${workspaceId}`;
  }

  /**
   * Cache TTL settings (in seconds)
   */
  static getCacheTTL() {
    return {
      user: 3600, // 1 hour
      messages: 300, // 5 minutes
      connections: 1800, // 30 minutes
      guest_chats: 600, // 10 minutes
      workspace_members: 3600, // 1 hour
      search_results: 300 // 5 minutes
    };
  }
}

/**
 * Database connection pooling configuration
 */
export const DATABASE_CONFIG = {
  // Connection pool settings
  pool: {
    min: 2,
    max: 10,
    acquireTimeoutMillis: 30000,
    createTimeoutMillis: 30000,
    destroyTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    reapIntervalMillis: 1000,
    createRetryIntervalMillis: 200
  },

  // Query timeout settings
  query: {
    timeout: 30000, // 30 seconds
    slowQueryThreshold: 1000 // 1 second
  },

  // Connection settings
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'tavu',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  }
};

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  /**
   * Log slow queries
   */
  static logSlowQuery(query, duration, params = []) {
    if (duration > 1000) { // Log queries slower than 1 second
      console.warn(`Slow query detected: ${duration}ms`, {
        query: query.substring(0, 200) + '...',
        duration,
        params: params.slice(0, 5) // Log first 5 params
      });
    }
  }

  /**
   * Monitor query performance
   */
  static async monitorQuery(queryFn, queryName, params = []) {
    const start = Date.now();
    try {
      const result = await queryFn();
      const duration = Date.now() - start;
      
      this.logSlowQuery(queryName, duration, params);
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`Query failed: ${queryName}`, {
        duration,
        error: error.message,
        params: params.slice(0, 5)
      });
      throw error;
    }
  }
}

/**
 * Database maintenance utilities
 */
export class DatabaseMaintenance {
  /**
   * Get database statistics
   */
  static async getDatabaseStats() {
    return {
      // Table sizes
      tableSizes: `
        SELECT 
          schemaname,
          tablename,
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
        FROM pg_tables 
        WHERE schemaname = 'public'
        ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
      `,
      
      // Index usage
      indexUsage: `
        SELECT 
          schemaname,
          tablename,
          indexname,
          idx_tup_read,
          idx_tup_fetch
        FROM pg_stat_user_indexes
        ORDER BY idx_tup_read DESC
      `,
      
      // Slow queries
      slowQueries: `
        SELECT 
          query,
          calls,
          total_time,
          mean_time,
          rows
        FROM pg_stat_statements
        WHERE mean_time > 1000
        ORDER BY mean_time DESC
        LIMIT 10
      `
    };
  }

  /**
   * Vacuum and analyze tables
   */
  static async vacuumTables() {
    const tables = [
      'users',
      'conversations',
      'messages',
      'connections',
      'guest_chat_rooms',
      'guest_chat_messages',
      'workspace_members',
      'audit_logs'
    ];

    return tables.map(table => ({
      vacuum: `VACUUM ANALYZE ${table};`,
      reindex: `REINDEX TABLE ${table};`
    }));
  }
}
