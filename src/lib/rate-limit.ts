import IORedis from 'ioredis';

const redis = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

// Track if Redis is available (graceful fallback if it's not)
let redisAvailable = true;
redis.on('error', () => {
  redisAvailable = false;
});
redis.on('connect', () => {
  redisAvailable = true;
});

/**
 * Sliding window rate limiter using Redis.
 * @param userId - Unique identifier for the user
 * @param windowSec - Window size in seconds (default 60)
 * @param maxRequests - Max allowed requests in window (default 60)
 * @returns true if request is allowed, false if rate limited
 */
export async function checkRateLimit(
  userId: string,
  windowSec = 60,
  maxRequests = 60
): Promise<boolean> {
  if (!redisAvailable) {
    // If Redis is down, allow requests (fail open)
    return true;
  }

  try {
    const key = `rate_limit:${userId}`;
    const now = Date.now();
    const windowMs = windowSec * 1000;

    // Use a sorted set: score = timestamp, member = unique request id
    const pipeline = redis.pipeline();
    
    // Remove entries outside the window
    pipeline.zremrangebyscore(key, 0, now - windowMs);
    // Count remaining entries
    pipeline.zcard(key);
    // Add current request
    pipeline.zadd(key, now, `${now}:${Math.random()}`);
    // Set TTL on the key
    pipeline.expire(key, windowSec);

    const results = await pipeline.exec();
    
    if (!results) return true;
    
    // zcard result is at index 1
    const count = (results[1]?.[1] as number) || 0;
    
    return count < maxRequests;
  } catch {
    // On error, allow the request (fail open)
    return true;
  }
}
