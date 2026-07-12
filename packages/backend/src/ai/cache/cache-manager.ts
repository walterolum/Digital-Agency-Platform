import { aiLogger } from '../monitoring/logger';

interface CacheEntry<T = unknown> {
  value: T;
  expiry: number;
  createdAt: number;
}

class AICacheManager {
  private memoryCache: Map<string, CacheEntry> = new Map();
  private maxMemoryEntries = 500;
  private defaultTTL = 300;

  async initialize(): Promise<void> {
    aiLogger.info('AI Cache initialized (memory tier)');
    setInterval(() => this.evictExpired(), 60000);
  }

  async get<T = unknown>(key: string): Promise<T | null> {
    const entry = this.memoryCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      this.memoryCache.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    if (this.memoryCache.size >= this.maxMemoryEntries) {
      const oldest = this.memoryCache.keys().next().value;
      if (oldest) this.memoryCache.delete(oldest);
    }
    this.memoryCache.set(key, {
      value,
      expiry: Date.now() + (ttlSeconds ?? this.defaultTTL) * 1000,
      createdAt: Date.now(),
    });
  }

  async invalidate(key: string): Promise<void> {
    this.memoryCache.delete(key);
  }

  async invalidatePattern(pattern: string): Promise<void> {
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    for (const key of this.memoryCache.keys()) {
      if (regex.test(key)) this.memoryCache.delete(key);
    }
  }

  async computeIfAbsent<T>(
    key: string,
    fn: () => Promise<T>,
    ttlSeconds?: number
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await fn();
    await this.set(key, value, ttlSeconds);
    return value;
  }

  async clear(): Promise<void> {
    this.memoryCache.clear();
    aiLogger.info('AI cache cleared');
  }

  get size(): number {
    return this.memoryCache.size;
  }

  private evictExpired(): void {
    const now = Date.now();
    let count = 0;
    for (const [key, entry] of this.memoryCache) {
      if (now > entry.expiry) {
        this.memoryCache.delete(key);
        count++;
      }
    }
    if (count > 0) aiLogger.debug(`Evicted ${count} expired cache entries`);
  }
}

export const aiCache = new AICacheManager();
