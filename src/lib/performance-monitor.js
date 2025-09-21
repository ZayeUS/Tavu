/**
 * Performance monitoring utilities
 * Tracks and reports performance metrics for optimization
 */

/**
 * Performance metrics collector
 */
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.startTimes = new Map();
  }

  /**
   * Start timing an operation
   */
  startTimer(operationId) {
    this.startTimes.set(operationId, Date.now());
  }

  /**
   * End timing an operation
   */
  endTimer(operationId) {
    const startTime = this.startTimes.get(operationId);
    if (!startTime) return null;

    const duration = Date.now() - startTime;
    this.startTimes.delete(operationId);

    // Store metric
    if (!this.metrics.has(operationId)) {
      this.metrics.set(operationId, []);
    }
    
    const operationMetrics = this.metrics.get(operationId);
    operationMetrics.push(duration);

    // Keep only last 100 measurements
    if (operationMetrics.length > 100) {
      operationMetrics.shift();
    }

    return duration;
  }

  /**
   * Get performance statistics for an operation
   */
  getStats(operationId) {
    const metrics = this.metrics.get(operationId);
    if (!metrics || metrics.length === 0) {
      return null;
    }

    const sorted = [...metrics].sort((a, b) => a - b);
    const count = sorted.length;
    const sum = sorted.reduce((a, b) => a + b, 0);
    const avg = sum / count;
    const min = sorted[0];
    const max = sorted[count - 1];
    const median = sorted[Math.floor(count / 2)];
    const p95 = sorted[Math.floor(count * 0.95)];
    const p99 = sorted[Math.floor(count * 0.99)];

    return {
      count,
      avg: Math.round(avg),
      min,
      max,
      median,
      p95,
      p99,
      total: sum
    };
  }

  /**
   * Get all performance statistics
   */
  getAllStats() {
    const stats = {};
    for (const [operationId] of this.metrics) {
      stats[operationId] = this.getStats(operationId);
    }
    return stats;
  }

  /**
   * Clear metrics for an operation
   */
  clearMetrics(operationId) {
    this.metrics.delete(operationId);
  }

  /**
   * Clear all metrics
   */
  clearAllMetrics() {
    this.metrics.clear();
    this.startTimes.clear();
  }

  /**
   * Log slow operations
   */
  logSlowOperations(threshold = 1000) {
    const stats = this.getAllStats();
    const slowOps = [];

    for (const [operationId, stat] of Object.entries(stats)) {
      if (stat && stat.p95 > threshold) {
        slowOps.push({
          operation: operationId,
          p95: stat.p95,
          avg: stat.avg,
          count: stat.count
        });
      }
    }

    if (slowOps.length > 0) {
      console.warn('Slow operations detected:', slowOps);
    }

    return slowOps;
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * Performance decorator for functions
 */
export function measurePerformance(operationId) {
  return function(target, propertyName, descriptor) {
    const method = descriptor.value;

    descriptor.value = async function(...args) {
      const timerId = `${operationId}:${Date.now()}`;
      performanceMonitor.startTimer(timerId);

      try {
        const result = await method.apply(this, args);
        const duration = performanceMonitor.endTimer(timerId);
        
        if (duration > 1000) {
          console.warn(`Slow operation: ${operationId} took ${duration}ms`);
        }

        return result;
      } catch (error) {
        performanceMonitor.endTimer(timerId);
        throw error;
      }
    };

    return descriptor;
  };
}

/**
 * Database query performance monitor
 */
export class DatabasePerformanceMonitor {
  constructor() {
    this.queryMetrics = new Map();
  }

  /**
   * Monitor database query performance
   */
  async monitorQuery(queryFn, queryName, params = []) {
    const start = Date.now();
    
    try {
      const result = await queryFn();
      const duration = Date.now() - start;
      
      this.recordQuery(queryName, duration, params);
      
      if (duration > 1000) {
        console.warn(`Slow database query: ${queryName}`, {
          duration: `${duration}ms`,
          params: params.slice(0, 5)
        });
      }
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`Database query failed: ${queryName}`, {
        duration: `${duration}ms`,
        error: error.message,
        params: params.slice(0, 5)
      });
      throw error;
    }
  }

  /**
   * Record query performance
   */
  recordQuery(queryName, duration, params = []) {
    if (!this.queryMetrics.has(queryName)) {
      this.queryMetrics.set(queryName, []);
    }
    
    const metrics = this.queryMetrics.get(queryName);
    metrics.push({
      duration,
      timestamp: Date.now(),
      params: params.slice(0, 3) // Store first 3 params
    });

    // Keep only last 100 queries
    if (metrics.length > 100) {
      metrics.shift();
    }
  }

  /**
   * Get query performance statistics
   */
  getQueryStats(queryName) {
    const metrics = this.queryMetrics.get(queryName);
    if (!metrics || metrics.length === 0) {
      return null;
    }

    const durations = metrics.map(m => m.duration).sort((a, b) => a - b);
    const count = durations.length;
    const sum = durations.reduce((a, b) => a + b, 0);
    const avg = sum / count;
    const min = durations[0];
    const max = durations[count - 1];
    const median = durations[Math.floor(count / 2)];
    const p95 = durations[Math.floor(count * 0.95)];

    return {
      query: queryName,
      count,
      avg: Math.round(avg),
      min,
      max,
      median,
      p95,
      total: sum
    };
  }

  /**
   * Get all query statistics
   */
  getAllQueryStats() {
    const stats = [];
    for (const [queryName] of this.queryMetrics) {
      const stat = this.getQueryStats(queryName);
      if (stat) {
        stats.push(stat);
      }
    }
    return stats.sort((a, b) => b.avg - a.avg);
  }

  /**
   * Get slow queries
   */
  getSlowQueries(threshold = 1000) {
    const stats = this.getAllQueryStats();
    return stats.filter(stat => stat.avg > threshold);
  }
}

// Global database performance monitor
export const dbPerformanceMonitor = new DatabasePerformanceMonitor();

/**
 * API endpoint performance monitor
 */
export class APIPerformanceMonitor {
  constructor() {
    this.endpointMetrics = new Map();
  }

  /**
   * Monitor API endpoint performance
   */
  async monitorEndpoint(endpointFn, endpointName, req, res) {
    const start = Date.now();
    
    try {
      const result = await endpointFn(req, res);
      const duration = Date.now() - start;
      
      this.recordEndpoint(endpointName, duration, req.method, res.statusCode);
      
      if (duration > 2000) {
        console.warn(`Slow API endpoint: ${endpointName}`, {
          duration: `${duration}ms`,
          method: req.method,
          status: res.statusCode
        });
      }
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`API endpoint failed: ${endpointName}`, {
        duration: `${duration}ms`,
        method: req.method,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Record endpoint performance
   */
  recordEndpoint(endpointName, duration, method, statusCode) {
    const key = `${method}:${endpointName}`;
    
    if (!this.endpointMetrics.has(key)) {
      this.endpointMetrics.set(key, []);
    }
    
    const metrics = this.endpointMetrics.get(key);
    metrics.push({
      duration,
      timestamp: Date.now(),
      statusCode
    });

    // Keep only last 100 requests
    if (metrics.length > 100) {
      metrics.shift();
    }
  }

  /**
   * Get endpoint performance statistics
   */
  getEndpointStats(endpointName, method = 'GET') {
    const key = `${method}:${endpointName}`;
    const metrics = this.endpointMetrics.get(key);
    
    if (!metrics || metrics.length === 0) {
      return null;
    }

    const durations = metrics.map(m => m.duration).sort((a, b) => a - b);
    const count = durations.length;
    const sum = durations.reduce((a, b) => a + b, 0);
    const avg = sum / count;
    const min = durations[0];
    const max = durations[count - 1];
    const median = durations[Math.floor(count / 2)];
    const p95 = durations[Math.floor(count * 0.95)];

    const statusCodes = metrics.map(m => m.statusCode);
    const statusCounts = statusCodes.reduce((acc, status) => {
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    return {
      endpoint: endpointName,
      method,
      count,
      avg: Math.round(avg),
      min,
      max,
      median,
      p95,
      total: sum,
      statusCodes: statusCounts
    };
  }

  /**
   * Get all endpoint statistics
   */
  getAllEndpointStats() {
    const stats = [];
    for (const [key] of this.endpointMetrics) {
      const [method, endpoint] = key.split(':');
      const stat = this.getEndpointStats(endpoint, method);
      if (stat) {
        stats.push(stat);
      }
    }
    return stats.sort((a, b) => b.avg - a.avg);
  }
}

// Global API performance monitor
export const apiPerformanceMonitor = new APIPerformanceMonitor();

/**
 * Memory usage monitor
 */
export class MemoryMonitor {
  /**
   * Get current memory usage
   */
  static getMemoryUsage() {
    const usage = process.memoryUsage();
    return {
      rss: Math.round(usage.rss / 1024 / 1024), // MB
      heapTotal: Math.round(usage.heapTotal / 1024 / 1024), // MB
      heapUsed: Math.round(usage.heapUsed / 1024 / 1024), // MB
      external: Math.round(usage.external / 1024 / 1024), // MB
      arrayBuffers: Math.round(usage.arrayBuffers / 1024 / 1024) // MB
    };
  }

  /**
   * Log memory usage
   */
  static logMemoryUsage() {
    const usage = this.getMemoryUsage();
    console.log('Memory usage:', usage);
    return usage;
  }

  /**
   * Check for memory leaks
   */
  static checkMemoryLeak() {
    const usage = this.getMemoryUsage();
    
    if (usage.heapUsed > 500) { // More than 500MB
      console.warn('High memory usage detected:', usage);
      return true;
    }
    
    return false;
  }
}

/**
 * Performance reporting utility
 */
export class PerformanceReporter {
  /**
   * Generate performance report
   */
  static generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      memory: MemoryMonitor.getMemoryUsage(),
      operations: performanceMonitor.getAllStats(),
      database: dbPerformanceMonitor.getAllQueryStats(),
      api: apiPerformanceMonitor.getAllEndpointStats()
    };

    return report;
  }

  /**
   * Log performance report
   */
  static logReport() {
    const report = this.generateReport();
    console.log('Performance Report:', JSON.stringify(report, null, 2));
    return report;
  }

  /**
   * Schedule periodic performance reports
   */
  static scheduleReports(intervalMs = 300000) { // 5 minutes
    setInterval(() => {
      this.logReport();
    }, intervalMs);
  }
}

// Schedule performance reports in production
if (process.env.NODE_ENV === 'production') {
  PerformanceReporter.scheduleReports();
}
